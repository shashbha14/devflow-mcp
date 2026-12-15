# DevFlow MCP — AI-Powered GitHub Developer Assistant

DevFlow MCP is an AI-powered GitHub Developer Assistant built with TypeScript, Node.js, and the Model Context Protocol (MCP). It helps developers discover GitHub issues, retrieve issue details, and understand potential root causes and debugging approaches using AI.

## Overview

DevFlow MCP connects the GitHub REST API with an AI model through MCP tools. It currently integrates with the Apache GitHub organization and uses Groq AI to analyze real GitHub issues.

The goal is to make issue investigation faster by providing developers with structured explanations, possible root causes, debugging steps, and suggested solutions.

## Features

- **GitHub Issue Search:** Search open Apache Airflow issues by label or keyword.
- **Issue Details:** Retrieve complete issue information, including title, description, labels, state, and URL.
- **Repository Listing:** Fetch repositories from the Apache GitHub organization.
- **AI-Powered Issue Analysis:** Analyze real GitHub issues using Groq AI.
- **Root Cause Suggestions:** Generate possible explanations for reported issues.
- **Debugging Guidance:** Get structured debugging steps and potential solutions.
- **Pagination:** Fetch issues across multiple pages with bounded API requests.
- **Error Handling:** Handle GitHub API and AI request errors.
- **Automated Testing:** Validate issue fetching and pagination logic using Vitest.
- **CI Integration:** Run TypeScript checks and automated tests through GitHub Actions.

## MCP Tools

DevFlow currently exposes five MCP tools:

| Tool | Description |
|---|---|
| `search_issues` | Search open Apache Airflow issues by label or keyword. |
| `get_issue_details` | Retrieve complete details of a GitHub issue. |
| `list_repositories` | List repositories from the Apache organization. |
| `devflow_status` | Check whether the MCP server is running. |
| `analyze_issue` | Fetch a GitHub issue and generate AI-powered analysis. |

## AI Analysis Workflow

1. The developer provides a GitHub issue number.
2. DevFlow fetches the actual issue using the GitHub REST API.
3. The issue title, description, labels, and URL are passed to Groq AI.
4. The AI generates a structured analysis containing:
   - Issue explanation
   - Possible root causes
   - Debugging steps
   - Suggested solutions

AI-generated suggestions are hypotheses and should be validated against the actual codebase.

## Tech Stack

- **Language:** TypeScript
- **Runtime:** Node.js
- **GitHub Integration:** Octokit, GitHub REST API
- **MCP:** Model Context Protocol SDK
- **AI Provider:** Groq API
- **AI Model:** `openai/gpt-oss-20b`
- **Validation:** Zod
- **Testing:** Vitest
- **Environment Management:** dotenv
- **CI/CD:** GitHub Actions

## Architecture

```text
Developer / MCP Client
        |
        v
    MCP Server
        |
        +-------------------+
        |                   |
        v                   v
   GitHub API             Groq AI
   (Octokit)              (LLM)
        |                   |
        v                   v
  Issue Details       AI Analysis
        |                   |
        +---------+---------+
                  |
                  v
           Structured Result
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/shashbha14/devflow-mcp.git
cd devflow-mcp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
```

Obtain an API key from [Groq Console](https://console.groq.com/keys).

Never commit your `.env` file or expose your API key.

### 4. Run the GitHub issue fetcher

```bash
npx tsx github.ts
```

### 5. Start the MCP server

```bash
npx tsx mcpServer.ts
```

You can also connect the server through MCP Inspector using STDIO transport:

- Command: `npx`
- Arguments: `tsx mcpServer.ts`

## Testing

Run TypeScript validation:

```bash
npx tsc --noEmit
```

Run automated tests:

```bash
npm test
```

## Project Structure

```text
devflow-mcp/
├── .github/
│   └── workflows/
│       └── ci.yml
├── github.ts
├── issueAnalyzer.ts
├── issueService.ts
├── issueService.test.ts
├── groq.ts
├── mcpServer.ts
├── package.json
├── tsconfig.json
├── README.md
└── .gitignore
```

## Current Project Status

- [x] TypeScript project initialization
- [x] GitHub REST API integration
- [x] GitHub issue fetching
- [x] Label and keyword filtering
- [x] Pagination and issue filtering
- [x] MCP server implementation
- [x] Five MCP tools
- [x] Groq AI integration
- [x] AI-powered GitHub issue analysis
- [x] Automated tests
- [x] GitHub Actions CI

## Future Enhancements

- Repository-level source code search
- Identify potentially affected files
- Generate code patch proposals
- Automated test recommendations
- Human-approved branch and pull request creation

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
