# DevFlow MCP — AI-Powered GitHub Developer Assistant

DevFlow MCP is an AI-powered GitHub Developer Assistant built using TypeScript, Node.js, the Model Context Protocol (MCP), and Groq AI.

It helps developers discover GitHub issues, retrieve issue details, explore relevant repository source files, and generate AI-powered issue analyses and code-fix proposals.

The project currently integrates with the Apache GitHub organization, using Apache Airflow as the primary repository for issue investigation and source-file retrieval.

## Features

- **GitHub Issue Search:** Search open Apache Airflow issues using labels and keywords.
- **Issue Details:** Retrieve issue descriptions, labels, state, and GitHub URLs.
- **Repository Listing:** Fetch repositories from the Apache GitHub organization.
- **AI-Powered Issue Analysis:** Analyze real GitHub issues using Groq AI.
- **Root Cause Analysis:** Generate possible root causes and debugging approaches.
- **Repository Source Retrieval:** Find source files by matching keywords in file paths and retrieve their contents.
- **AI Code-Fix Proposals:** Generate suggested code changes and unified diff proposals using issue details and retrieved source context.
- **Pagination:** Fetch issues across multiple pages with bounded API requests.
- **Error Handling:** Handle GitHub API and AI request errors.
- **Automated Testing:** Validate issue fetching and pagination logic using Vitest.
- **CI Integration:** Run TypeScript checks and automated tests through GitHub Actions.

## MCP Tools

DevFlow currently exposes seven MCP tools:

| Tool | Description |
|---|---|
| `search_issues` | Search open Apache Airflow issues by label or keyword. |
| `get_issue_details` | Retrieve details of a specific GitHub issue. |
| `list_repositories` | List repositories from the Apache organization. |
| `devflow_status` | Check whether the MCP server is running. |
| `analyze_issue` | Generate AI-powered analysis of a GitHub issue. |
| `search_repository_code` | Find source files using file-path keyword matching and retrieve their contents. |
| `propose_fix` | Generate an AI-powered code-fix proposal using issue details and retrieved source context. |

## AI-Powered Issue Analysis

1. The developer provides a GitHub issue number.
2. DevFlow fetches the actual issue using the GitHub REST API.
3. Issue details are passed to Groq AI.
4. The AI generates a structured analysis containing:
   - Issue explanation
   - Possible root causes
   - Debugging steps
   - Suggested solutions

## AI-Powered Code-Fix Proposal Workflow

1. The developer provides a GitHub issue number and a source-file keyword.
2. DevFlow retrieves the issue details from GitHub.
3. Relevant source files are located using repository file-path matching.
4. Source code and issue context are passed to Groq AI.
5. The AI generates:
   - Potentially affected files and functions
   - Root cause hypotheses
   - Proposed solution
   - Unified diff patch proposal
   - Suggested tests

**Important:** Generated patches are proposals only. They are not automatically applied, committed, or tested against the target repository. All suggestions require developer review and validation.

## Architecture

```text
             Developer / MCP Client
                       |
                       v
                  MCP Server
                       |
          +------------+------------+
          |                         |
          v                         v
      GitHub API                 Groq AI
      (Octokit)                   (LLM)
          |                         |
     +----+------+                  |
     |           |                  |
     v           v                  v
 Issue Search  Repository       AI Analysis
 Issue Details Source Retrieval  Fix Proposals
     |           |                  |
     +-----------+------------------+
                       |
                       v
                Structured Results
```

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

### 6. Connect using MCP Inspector

Use STDIO transport with the following configuration:

- **Command:** `npx`
- **Arguments:** `tsx mcpServer.ts`
- **Working directory:** Project root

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
├── package-lock.json
├── tsconfig.json
├── README.md
├── LICENSE
└── .gitignore
```

## Current Project Status

- [x] TypeScript project initialization
- [x] GitHub REST API integration
- [x] GitHub issue fetching
- [x] Label and keyword filtering
- [x] Pagination and issue filtering
- [x] MCP server implementation
- [x] Seven MCP tools
- [x] Groq AI integration
- [x] AI-powered issue analysis
- [x] Repository source-file retrieval
- [x] AI-generated code-fix proposals
- [x] Automated tests
- [x] GitHub Actions CI

## Current Limitations

- Repository source retrieval currently matches keywords in file paths, not arbitrary code contents.
- AI-generated root causes and patches may be inaccurate and require developer verification.
- Generated patches are not automatically applied or tested.
- Branch creation and pull request creation are not implemented.

## Future Enhancements

- Semantic code search across repository contents
- Improved affected-file identification
- Automated patch validation and test execution
- Human-approved branch creation and pull request workflows
- Support for additional GitHub repositories

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

