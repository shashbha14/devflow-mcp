#!/usr/bin/env node
import dotenv from "dotenv";
import { generatePatchProposal } from "./groq.js";
import { analyzeWithGroq } from "./groq.js";
import { Octokit } from "octokit";
import { fetchOpenIssues, type GitHubIssue } from "./issueService.js";
import { searchRepositoryFiles, searchRepositoryCode, formatCodeResults, type CodeSearchResponse } from "./githubCodeSearch.js";
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

dotenv.config({ debug: false });

const DEFAULT_OWNER = "apache";
const DEFAULT_REPO = "airflow";

const server = new McpServer({
  name: "devflow-mcp",
  version: "1.0.0",
});
const octokit = new Octokit({
  ...(process.env.GITHUB_TOKEN ? { auth: process.env.GITHUB_TOKEN } : {}),
});

server.registerTool(
  "search_issues",
  {
    description: "Search open GitHub issues by label or keyword. Defaults to apache/airflow.",
    inputSchema: {
      owner: z.string().optional().describe("GitHub owner or org (default: apache)"),
      repo: z.string().optional().describe("GitHub repository name (default: airflow)"),
      label: z.string().optional(),
      keyword: z.string().optional(),
    },
  },
  async ({ owner, repo, label, keyword }) => {
    const targetOwner = owner ?? DEFAULT_OWNER;
    const targetRepo = repo ?? DEFAULT_REPO;

    try {
      const issues = await fetchOpenIssues(
        async (page, issueLabel) => {
          const response = await octokit.rest.issues.listForRepo({
            owner: targetOwner,
            repo: targetRepo,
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
    description: "Get complete details of a GitHub issue. Defaults to apache/airflow.",
    inputSchema: {
      owner: z.string().optional().describe("GitHub owner or org (default: apache)"),
      repo: z.string().optional().describe("GitHub repository name (default: airflow)"),
      issue_number: z.number().int().positive(),
    },
  },
  async ({ owner, repo, issue_number }) => {
    try {
      const response = await octokit.rest.issues.get({
        owner: owner ?? DEFAULT_OWNER,
        repo: repo ?? DEFAULT_REPO,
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
      "Analyze a GitHub issue using AI and suggest possible root causes, debugging steps, and solutions. Defaults to apache/airflow.",
    inputSchema: {
      owner: z.string().optional().describe("GitHub owner or org (default: apache)"),
      repo: z.string().optional().describe("GitHub repository name (default: airflow)"),
      issue_number: z.number().int().positive(),
    },
  },
  async ({ owner, repo, issue_number }) => {
    try {
      const response = await octokit.rest.issues.get({
        owner: owner ?? DEFAULT_OWNER,
        repo: repo ?? DEFAULT_REPO,
        issue_number,
      });

      const issue = response.data;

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
    description: "List repositories from a GitHub organization. Defaults to apache.",
    inputSchema: {
      org: z.string().optional().describe("GitHub organization name (default: apache)"),
    },
  },
  async ({ org }) => {
    try {
      const response = await octokit.rest.repos.listForOrg({
        org: org ?? DEFAULT_OWNER,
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
    description:
  "Search source code or matching file paths in a GitHub repository. Defaults to apache/airflow.",
    inputSchema: {
      owner: z.string().optional().describe("GitHub owner (default: apache)"),
      repo: z.string().optional().describe("Repository name (default: airflow)"),
      keyword: z.string().min(2),
    },
  },
  async ({ owner, repo, keyword }) => {
    try {
      const { files, warning } = process.env.GITHUB_TOKEN
        ? await searchRepositoryCode(
            octokit,
            owner ?? DEFAULT_OWNER,
            repo ?? DEFAULT_REPO,
            keyword
          )
        : await searchRepositoryFiles(
            octokit,
            owner ?? DEFAULT_OWNER,
            repo ?? DEFAULT_REPO,
            keyword
          );

      if (files.length === 0) {
        const text = warning
          ? `No code matches found for "${keyword}".\n\n${warning}`
          : `No code matches found for "${keyword}".`;

        return { content: [{ type: "text" as const, text }] };
      }

      const content: Array<{ type: "text"; text: string }> = [
        { type: "text", text: formatCodeResults(files) },
      ];

      if (warning) {
        content.push({ type: "text", text: warning });
      }

      return { content };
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
      "Analyze a GitHub issue and generate an AI-powered code fix proposal. Defaults to apache/airflow.",
    inputSchema: {
      owner: z.string().optional().describe("GitHub owner or org (default: apache)"),
      repo: z.string().optional().describe("GitHub repository name (default: airflow)"),
      issue_number: z.number().int().positive(),
      file_keyword: z.string().min(2),
    },
  },
  async ({ owner, repo, issue_number, file_keyword }) => {
    const targetOwner = owner ?? DEFAULT_OWNER;
    const targetRepo = repo ?? DEFAULT_REPO;

    try {
      // 1. Fetch the GitHub issue
      const issueResponse = await octokit.rest.issues.get({
        owner: targetOwner,
        repo: targetRepo,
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

      // 2. Find relevant source files
      const { files: codeFiles, warning } = process.env.GITHUB_TOKEN
        ? await searchRepositoryCode(
            octokit,
            targetOwner,
            targetRepo,
            file_keyword
          )
        : await searchRepositoryFiles(
            octokit,
            targetOwner,
            targetRepo,
            file_keyword
          );

      if (codeFiles.length === 0) {
        const text = warning
          ? `No source files found for keyword: ${file_keyword}\n\n${warning}`
          : `No source files found for keyword: ${file_keyword}`;

        return { content: [{ type: "text" as const, text }] };
      }

      // 3. Ask Groq AI to propose a fix (warning excluded from AI context)
      const proposal = await generatePatchProposal(
        issueText,
        formatCodeResults(codeFiles),
        `${targetOwner}/${targetRepo}`
      );

      const content: Array<{ type: "text"; text: string }> = [
        { type: "text", text: proposal },
      ];

      if (warning) {
        content.push({ type: "text", text: warning });
      }

      return { content };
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

server.registerTool(
  "devflow_status",
  {
    description: "Check whether DevFlow MCP server is running",
    inputSchema: {},
  },
  async () => ({
    content: [
      {
        type: "text" as const,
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
