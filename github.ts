
import { Octokit } from "octokit";
type GitHubIssue = {
  number: number;
  title: string;
  html_url: string;
  body?: string | null;
  pull_request?: {
   url: string | null;
};
  labels: Array<
    | string
    | {
        name?: string;
      }
  >;
};

const octokit = new Octokit();

async function fetchAirflowIssues(label?: string) {
  try {
    const allIssues: GitHubIssue[] = [];
    const perPage = 10;
    const maxPages = 3;

    for (let page = 1; page <= maxPages; page++) {
      const response = await octokit.rest.issues.listForRepo({
        owner: "apache",
        repo: "airflow",
        state: "open",
        per_page: perPage,
        page: page,
        ...(label ? { labels: label } : {}),
      });

      const issues = response.data.filter(
        issue => !issue.pull_request
      );

      allIssues.push(...issues);

      // If fewer than 10 results are returned,
      // there are no more pages to fetch.
      if (response.data.length < perPage) {
        break;
      }
    }

    console.log("Apache Airflow - Open Issues");
    console.log("------------------------------------");
    console.log("Filter:", label ?? "All issues");

    for (const issue of allIssues) {
      console.log(`\n#${issue.number}: ${issue.title}`);

      const labels = issue.labels.map(item =>
        typeof item === "string" ? item : item.name
      );

      console.log("Labels:", labels.join(", "));
      console.log("URL:", issue.html_url);
      console.log("Description:", issue.body ?? "No description provided");
    }

    console.log(`\nTotal issues found: ${allIssues.length}`);

  } catch (error) {
    console.error("Something went wrong:", error);
  }
}

const label = process.argv[2]?.trim() || undefined;
fetchAirflowIssues(label);
