import { Buffer } from "node:buffer";
import { generatePatchProposal } from "./groq.js";
import { analyzeWithGroq } from "./groq.js";
import { Octokit } from "octokit";
import { fetchOpenIssues, type GitHubIssue } from "./issueService.js";
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";


const server = new McpServer({
  name: "devflow-mcp",
  version: "1.0.0",
});
const octokit = new Octokit();

server.registerTool(
  "search_issues",
  {
    description: "Search open Apache Airflow GitHub issues by label or keyword",
   inputSchema: {
  label: z.string().optional(),
  keyword: z.string().optional(),
},
  },
  async ({ label, keyword }) => {
    try {
      const issues = await fetchOpenIssues(
        async (page, issueLabel) => {
          const response = await octokit.rest.issues.listForRepo({
            owner: "apache",
            repo: "airflow",
            state: "open",
            per_page: 10,
            page,
            ...(issueLabel ? { labels: issueLabel } : {}),
          });

          return response.data as GitHubIssue[];
        },
        label
      );

      const filteredIssues = keyword
        ? issues.filter(issue =>
            `${issue.title} ${issue.body ?? ""}`
              .toLowerCase()
              .includes(keyword.toLowerCase())
          )
        : issues;

      const result = filteredIssues.map(issue => {
        const labels = issue.labels.map(item =>
          typeof item === "string" ? item : item.name
        );

        return `#${issue.number}: ${issue.title}
URL: ${issue.html_url}
Labels: ${labels.join(", ")}`;
      });

      return {
        content: [
          {
            type: "text" as const,
            text: result.length
              ? result.join("\n\n")
              : "No matching issues found.",
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: error instanceof Error ? error.message : "GitHub API request failed",
          },
        ],
      };
    }
  }
);
server.registerTool(
  "get_issue_details",
  {
    description: "Get complete details of a GitHub issue",
    inputSchema: {
      issue_number: z.number().int().positive(),
    },
  },
  async ({ issue_number }) => {
    try {
      const response = await octokit.rest.issues.get({
        owner: "apache",
        repo: "airflow",
        issue_number,
      });

      const issue = response.data;

      return {
        content: [
          {
            type: "text" as const,
            text: `Issue #${issue.number}
Title: ${issue.title}
State: ${issue.state}
URL: ${issue.html_url}
Description: ${issue.body ?? "No description"}
Labels: ${issue.labels.map(label =>
              typeof label === "string" ? label : label.name
            ).join(", ")}`,
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: error instanceof Error ? error.message : "GitHub API request failed",
          },
        ],
      };
    }
  }
);

server.registerTool(
  "analyze_issue",
  {
    description:
      "Analyze an Apache Airflow GitHub issue using AI and suggest possible root causes, debugging steps, and solutions.",
    inputSchema: {
      issue_number: z.number().int().positive(),
    },
  },
  async ({ issue_number }) => {
    try {
      // Fetch the actual GitHub issue
      const response = await octokit.rest.issues.get({
        owner: "apache",
        repo: "airflow",
        issue_number,
      });

      const issue = response.data;

      // Prepare issue information for AI
      const issueText = `
GitHub Issue: #${issue.number}
Title: ${issue.title}
URL: ${issue.html_url}
State: ${issue.state}
Labels: ${issue.labels.map(label =>
  typeof label === "string" ? label : label.name
).join(", ")}

Description:
${issue.body ?? "No description provided."}
`;

      // Ask Groq AI to analyze the issue
      const analysis = await analyzeWithGroq(issueText);

      return {
        content: [
          {
            type: "text" as const,
            text: `AI Analysis of Issue #${issue.number}

Title: ${issue.title}
URL: ${issue.html_url}

${analysis}`,
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text:
              error instanceof Error
                ? error.message
                : "Failed to analyze GitHub issue",
          },
        ],
      };
    }
  }
);

server.registerTool(
  "list_repositories",
  {
    description: "List repositories from the Apache GitHub organization",
    inputSchema: {},
  },
  async () => {
    try {
      const response = await octokit.rest.repos.listForOrg({
        org: "apache",
        per_page: 20,
        sort: "updated",
      });

      const repositories = response.data.map(repo =>
        `${repo.full_name} - ${repo.description ?? "No description"}`
      );

      return {
        content: [
          {
            type: "text" as const,
            text: repositories.join("\n"),
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: error instanceof Error
              ? error.message
              : "Failed to fetch repositories",
          },
        ],
      };
    }
  }
);

server.registerTool(
  "search_repository_code",
  {
    description: "Find and retrieve relevant source files from the Apache Airflow repository",
    inputSchema: {
      keyword: z.string().min(2),
    },
  },
  async ({ keyword }) => {
    try {
      const treeResponse = await octokit.rest.git.getTree({
        owner: "apache",
        repo: "airflow",
        tree_sha: "main",
        recursive: "1",
      });

      const extensions = [".py", ".ts", ".js", ".java", ".sql"];

      const matchingFiles = treeResponse.data.tree
        .filter(item =>
          item.type === "blob" &&
          item.path &&
          extensions.some(ext => item.path!.endsWith(ext)) &&
          item.path!.toLowerCase().includes(keyword.toLowerCase())
        )
        .slice(0, 3);

      if (matchingFiles.length === 0) {
        return {
          content: [{
            type: "text" as const,
            text: `No source files found with "${keyword}" in their file path.`,
          }],
        };
      }

      const results = [];

      for (const file of matchingFiles) {
        if (!file.sha || !file.path) continue;

        const blob = await octokit.rest.git.getBlob({
          owner: "apache",
          repo: "airflow",
          file_sha: file.sha,
        });

        const sourceCode = Buffer
          .from(blob.data.content, "base64")
          .toString("utf-8");

        results.push(
          `FILE: ${file.path}\n\n${sourceCode.slice(0, 5000)}`
        );
      }

      return {
        content: [{
          type: "text" as const,
          text: results.join("\n\n--- FILE SEPARATOR ---\n\n"),
        }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{
          type: "text" as const,
          text: error instanceof Error
            ? error.message
            : "Repository code search failed",
        }],
      };
    }
  }
);

server.registerTool(
  "propose_fix",
  {
    description:
      "Analyze a GitHub issue and generate an AI-powered code fix proposal",
    inputSchema: {
      issue_number: z.number().int().positive(),
      file_keyword: z.string().min(2),
    },
  },
  async ({ issue_number, file_keyword }) => {
    try {
      // 1. Fetch the GitHub issue
      const issueResponse = await octokit.rest.issues.get({
        owner: "apache",
        repo: "airflow",
        issue_number,
      });

      const issue = issueResponse.data;

      const issueText = `
Issue #${issue.number}: ${issue.title}
URL: ${issue.html_url}
State: ${issue.state}
Labels: ${issue.labels.map(label =>
  typeof label === "string" ? label : label.name
).join(", ")}

Description:
${issue.body ?? "No description provided."}
`;

      // 2. Find relevant source files by file path
      const treeResponse = await octokit.rest.git.getTree({
        owner: "apache",
        repo: "airflow",
        tree_sha: "main",
        recursive: "1",
      });

      const extensions = [".py", ".ts", ".js", ".java", ".sql"];

      const matchingFiles = treeResponse.data.tree
        .filter(
          item =>
            item.type === "blob" &&
            item.path &&
            extensions.some(ext => item.path!.endsWith(ext)) &&
            item.path!.toLowerCase().includes(file_keyword.toLowerCase())
        )
        .slice(0, 3);

      if (matchingFiles.length === 0) {
        return {
          content: [{
            type: "text" as const,
            text: `No source files found for keyword: ${file_keyword}`,
          }],
        };
      }

      // 3. Retrieve source code
      const codeFiles: string[] = [];

      for (const file of matchingFiles) {
        if (!file.sha || !file.path) continue;

        const blob = await octokit.rest.git.getBlob({
          owner: "apache",
          repo: "airflow",
          file_sha: file.sha,
        });

        const sourceCode = Buffer
          .from(blob.data.content, "base64")
          .toString("utf-8");

        codeFiles.push(
          `FILE: ${file.path}\n${sourceCode.slice(0, 5000)}`
        );
      }

      // 4. Ask Groq AI to propose a fix
      const proposal = await generatePatchProposal(
        issueText,
        codeFiles.join("\n\n--- FILE SEPARATOR ---\n\n")
      );

      return {
        content: [{
          type: "text" as const,
          text: proposal,
        }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{
          type: "text" as const,
          text: error instanceof Error
            ? error.message
            : "Failed to generate fix proposal",
        }],
      };
    }
  }
);



// First MCP tool
server.registerTool(
  "devflow_status",
  {
    description: "Check whether DevFlow MCP server is running",
    inputSchema: z.object({}),
  },
  async () => ({
    content: [
      {
        type: "text",
        text: "DevFlow MCP server is running successfully!",
      },
    ],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("MCP server failed:", error);
  process.exit(1);
});
