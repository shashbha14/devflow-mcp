# DevFlow MCP — AI-Powered GitHub Developer Assistant

DevFlow MCP is an AI-powered GitHub developer assistant built with TypeScript, Node.js, the Model Context Protocol (MCP), and Groq AI.

It helps developers discover GitHub issues, retrieve issue details, explore repository files, analyze issues using AI, and generate suggested code-fix proposals.

The project currently uses the Apache organization and Apache Airflow as its primary example repository.

## Features

- **GitHub Issue Search:** Search open issues using labels and keywords.
- **Issue Details:** Retrieve issue descriptions, labels, state, and URLs.
- **Repository Listing:** List repositories from a GitHub organization.
- **AI Issue Analysis:** Generate possible root causes, debugging steps, and suggested solutions using Groq.
- **Repository Search:** Locate relevant files using keyword matching.
- **AI Code-Fix Proposals:** Generate suggested changes and unified diff proposals.
- **Pagination:** Fetch issues across multiple pages with bounded API requests.
- **Error Handling:** Handle GitHub API and AI request errors.
- **Automated Testing:** Validate issue-fetching and pagination logic using Vitest.

## MCP Tools

DevFlow exposes seven MCP tools:

| Tool | Description |
|---|---|
| `search_issues` | Search open GitHub issues by label or keyword. |
| `get_issue_details` | Retrieve details of a specific GitHub issue. |
| `list_repositories` | List repositories from a GitHub organization. |
| `devflow_status` | Check whether the MCP server is running. |
| `analyze_issue` | Generate AI-powered issue analysis. |
| `search_repository_code` | Search repository code or matching file paths, depending on GitHub authentication. |
| `propose_fix` | Generate an AI-powered code-fix proposal. |

## AI-Powered Issue Analysis

1. The developer provides a GitHub issue number.
2. DevFlow retrieves the issue using the GitHub REST API.
3. Issue details are passed to Groq AI.
4. The AI generates a structured response containing:
   - Issue explanation
   - Possible root causes
   - Debugging steps
   - Suggested solutions

## AI-Powered Code-Fix Proposal

1. The developer provides a GitHub issue number and a file keyword.
2. DevFlow retrieves the issue details.
3. Relevant repository files are located.
4. The issue context and retrieved source context are passed to Groq AI.
5. The AI generates:
   - Potentially affected files and functions
   - Root-cause hypotheses
   - Proposed solution
   - Unified diff proposal
   - Suggested tests

**Important:** Generated patches are proposals only. They are not automatically applied, committed, or tested against the target repository. Developer review and validation are required.

## Architecture

```text
              Developer / MCP Client
                        |
                        v
                   MCP Server
                        |
             +----------+----------+
             |                     |
             v                     v
         GitHub API              Groq AI
          (Octokit)               (LLM)
             |                     |
       +-----+------+              |
       |            |              |
       v            v              v
   Issue Search  Repository    AI Analysis
   Issue Details File Search   Fix Proposals
       |            |              |
       +------------+--------------+
                        |
                        v
                 Structured Results
```

## Tech Stack

- **Language:** TypeScript
- **Runtime:** Node.js
- **GitHub Integration:** Octokit and GitHub REST API
- **MCP:** Model Context Protocol SDK
- **AI Provider:** Groq API
- **AI Model:** `openai/gpt-oss-20b`
- **Validation:** Zod
- **Testing:** Vitest
- **Environment Management:** dotenv
- **CI:** GitHub Actions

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

# Optional: enables authenticated GitHub code search
# GITHUB_TOKEN=your_github_token
```

Get a Groq API key from [Groq Console](https://console.groq.com/keys).

The GitHub token is optional. Without it, DevFlow uses its unauthenticated fallback file-path search. Authenticated GitHub code search has additional capabilities.

Never commit your `.env` file or expose API keys.

### 4. Build the project

```bash
npm run build
```

### 5. Run the GitHub issue fetcher (optional demo)

```bash
npx tsx github.ts
```

### 6. Start the MCP server

```bash
npm start
```

### 7. Connect using MCP Inspector

Run:

```bash
npx @modelcontextprotocol/inspector
```

Configure the Inspector with:

- **Transport:** STDIO
- **Command:** `node`
- **Arguments:** `dist/mcpServer.js`
- **Working directory:** Project root

The seven tools should appear after the server connects.

## Testing

Run TypeScript validation:

```bash
npm run typecheck
```

Run automated tests:

```bash
npm test
```

Build the project:

```bash
npm run build
```

## Project Structure

```text
devflow-mcp/
├── .github/
│   └── workflows/
│       └── ci.yml
├── dist/                  # Compiled output (generated by npm run build)
├── github.ts              # Standalone issue-fetching CLI demo
├── githubCodeSearch.ts    # Repository file and code search
├── groq.ts                # Groq AI integration
├── issueService.ts        # Issue pagination and filtering
├── issueService.test.ts   # Tests for issueService
├── mcpServer.ts           # MCP server entry point (all 7 tools)
├── package.json
├── tsconfig.json
├── README.md
├── LICENSE
└── .gitignore
```

## Current Project Status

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
- [x] TypeScript validation
- [x] MCP Inspector testing

## Current Limitations

- Without a GitHub token, repository search uses file-path matching rather than arbitrary code-content search.
- AI-generated root causes and patches may be inaccurate and require developer verification.
- Generated patches are not automatically applied or tested.
- Branch creation and pull-request creation are not implemented.

## Future Enhancements

- Semantic code search across repository contents
- Improved affected-file identification
- Automated patch validation and test execution
- Human-approved branch creation and pull-request workflows
- Support for additional GitHub repositories

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
