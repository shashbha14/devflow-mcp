import dotenv from "dotenv";
import { Octokit } from "octokit";
import { fetchOpenIssues, type GitHubIssue } from "./issueService.js";

dotenv.config();

const octokit = new Octokit({
  ...(process.env.GITHUB_TOKEN ? { auth: process.env.GITHUB_TOKEN } : {}),
});

async function main() {
  try {
    const label = process.argv[2]?.trim() || undefined;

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

    console.log("Apache Airflow - Open Issues");
    console.log("------------------------------------");
    console.log("Filter:", label ?? "All issues");

    for (const issue of issues) {
      const labels = issue.labels.map(item =>
        typeof item === "string" ? item : item.name
      );

      console.log(`\n#${issue.number}: ${issue.title}`);
      console.log("Labels:", labels.join(", "));
      console.log("URL:", issue.html_url);
      console.log("Description:", issue.body ?? "No description provided");
    }

    console.log(`\nTotal issues found: ${issues.length}`);
  } catch (error) {
    console.error("Something went wrong:", error);
    process.exitCode = 1;
  }
}

main();