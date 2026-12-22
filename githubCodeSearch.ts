import { Buffer } from "node:buffer";
import type { Octokit } from "octokit";

const SOURCE_EXTENSIONS = [".py", ".ts", ".js", ".java", ".sql", ".yaml", ".yml", ".cfg", ".ini"];

export const CONTENT_UNAVAILABLE = "(file content could not be retrieved)";

/** Fetch a repository's default branch name via the GitHub API. */
export async function getDefaultBranch(
  octokit: Octokit,
  owner: string,
  repo: string
): Promise<string> {
  const { data } = await octokit.rest.repos.get({ owner, repo });
  return data.default_branch;
}

export type CodeSearchResult = {
  path: string;
  content: string;
};

export type CodeSearchResponse = {
  files: CodeSearchResult[];
  warning?: string | undefined;
};

/**
 * Search a GitHub repository's file tree by path keyword,
 * then fetch and decode the matching source files.
 *
 * This walks the full repo tree and matches keywords against file paths.
 * Good for finding files by name (e.g. "scheduler", "dag_run").
 */
export async function searchRepositoryFiles(
  octokit: Octokit,
  owner: string,
  repo: string,
  keyword: string,
  maxFiles = 5,
  maxCharsPerFile = 8000
): Promise<CodeSearchResponse> {
  const defaultBranch = await getDefaultBranch(octokit, owner, repo);

  const treeResponse = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: defaultBranch,
    recursive: "1",
  });

  const lowerKeyword = keyword.toLowerCase();

  const matchingFiles = treeResponse.data.tree
    .filter(item =>
      item.type === "blob" &&
      item.path &&
      SOURCE_EXTENSIONS.some(ext => item.path!.endsWith(ext)) &&
      item.path!.toLowerCase().includes(lowerKeyword)
    )
    .slice(0, maxFiles);

  const files = await fetchFileContents(octokit, owner, repo, matchingFiles, maxCharsPerFile);

  const warning = treeResponse.data.truncated
    ? "Warning: The repository file tree was too large to retrieve completely. " +
      "These results may be incomplete. Use authenticated code search (GITHUB_TOKEN) for full coverage."
    : undefined;

  return { files, warning };
}

/**
 * Search a GitHub repository using GitHub's Code Search API.
 * Searches actual file *contents*, not just file paths.
 *
 * Requires a GITHUB_TOKEN (unauthenticated requests are rejected).
 * GitHub's Code Search API has a 10 requests/minute rate limit.
 * Results only include files from the default branch of indexed repos.
 */
export async function searchRepositoryCode(
  octokit: Octokit,
  owner: string,
  repo: string,
  query: string,
  maxFiles = 5,
  maxCharsPerFile = 8000
): Promise<CodeSearchResponse> {
  const searchQuery = `${query} repo:${owner}/${repo}`;

  const response = await octokit.rest.search.code({
    q: searchQuery,
    per_page: maxFiles,
  });

  const files: CodeSearchResult[] = [];

  for (const item of response.data.items) {
    if (!item.sha || !item.path) continue;

    try {
      const blob = await octokit.rest.git.getBlob({
        owner,
        repo,
        file_sha: item.sha,
      });

      const sourceCode = Buffer
        .from(blob.data.content, "base64")
        .toString("utf-8");

      files.push({
        path: item.path,
        content: sourceCode.slice(0, maxCharsPerFile),
      });
    } catch {
      // If a single blob fetch fails (e.g. file too large), keep path visible
      files.push({
        path: item.path,
        content: CONTENT_UNAVAILABLE,
      });
    }
  }

  return { files };
}

/** Fetch and decode blob contents for a list of tree items. */
async function fetchFileContents(
  octokit: Octokit,
  owner: string,
  repo: string,
  files: Array<{ sha?: string | null; path?: string }>,
  maxCharsPerFile: number
): Promise<CodeSearchResult[]> {
  const results: CodeSearchResult[] = [];

  for (const file of files) {
    if (!file.sha || !file.path) continue;

    try {
      const blob = await octokit.rest.git.getBlob({
        owner,
        repo,
        file_sha: file.sha,
      });

      const sourceCode = Buffer
        .from(blob.data.content, "base64")
        .toString("utf-8");

      results.push({
        path: file.path,
        content: sourceCode.slice(0, maxCharsPerFile),
      });
    } catch {
      results.push({
        path: file.path,
        content: CONTENT_UNAVAILABLE,
      });
    }
  }

  return results;
}

/** Format code search results as a readable text block. */
export function formatCodeResults(results: CodeSearchResult[]): string {
  return results
    .map(r =>
      r.content === CONTENT_UNAVAILABLE
        ? `FILE: ${r.path}\n\n[Content unavailable — file could not be retrieved]`
        : `FILE: ${r.path}\n\n${r.content}`
    )
    .join("\n\n--- FILE SEPARATOR ---\n\n");
}
