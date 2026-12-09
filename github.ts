
import { Octokit } from "octokit";

const octokit = new Octokit();

async function fetchAirflowIssues(label?: string) {
try {
  // Step 1: Fetch available labels
  const labelsResponse = await octokit.rest.issues.listLabelsForRepo({
    owner: "apache",
    repo: "airflow",
    per_page: 100,
  });

  console.log(
    "Available labels:",
    labelsResponse.data.map(label => label.name)
  );

  // Step 2: Fetch issues using selected label
  const response = await octokit.rest.issues.listForRepo({
    owner: "apache",
    repo: "airflow",
    state: "open",
    per_page: 10,
    labels: label,
  });
  const issues = response.data.filter(
  issue => !issue.pull_request
);

   

    console.log("Apache Airflow - Open Issues");
    console.log("------------------------------------");
    console.log("Filter:", label ?? "All issues");

    for (const issue of issues) {
      console.log(`\n#${issue.number}: ${issue.title}`);

      const labels = issue.labels.map(item =>
        typeof item === "string" ? item : item.name
      );

      console.log("Labels:", labels.join(", "));
      console.log("URL:", issue.html_url);
      console.log("Description:", issue.body ?? "No description provided");
      
    }

    console.log(`\nTotal issues found: ${issues.length}`);

  } catch (error) {
    console.log("Something went wrong:", error);
  }
}

// Try fetching issues with a label
const label = process.argv[2];
fetchAirflowIssues(label);