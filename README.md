# DevFlow MCP

An AI-powered GitHub Developer Assistant built using TypeScript, Node.js, and the Model Context Protocol (MCP).

## Overview

DevFlow MCP aims to help developers understand and analyze GitHub issues using AI-powered tools.

The project currently integrates with the GitHub REST API to fetch real issues from public repositories.

## Current Features

- Fetch open issues from GitHub repositories.
- Retrieve issue titles, descriptions, labels, and URLs.
- Filter issues based on their status.
- Basic issue analysis and classification.

## Tech Stack

- TypeScript
- Node.js
- Octokit
- GitHub REST API
- Model Context Protocol (planned)

## Current Demo

The project currently fetches open issues from the Apache Airflow repository.

Repository: https://github.com/apache/airflow

## Project Roadmap

- [x] Initialize TypeScript project
- [x] Integrate GitHub API using Octokit
- [x] Fetch real GitHub issues
- [x] Retrieve issue descriptions
- [ ] Improve issue classification
- [ ] Build MCP server and expose GitHub tools
- [ ] Integrate an AI model for issue analysis
- [ ] Add automated tests

## Getting Started

Clone the repository:

```bash
git clone https://github.com/shashbha14/devflow-mcp.git
cd devflow-mcp
```

Install dependencies:

```bash
npm install
```

Run the GitHub issue fetcher:

```bash
npx tsx github.ts
```

## License

This project is licensed under the MIT License.
