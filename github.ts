
import { Octokit } from "octokit";

const octokit = new Octokit();

async function fetchAirflowIssues() {
  try {
    const response = await octokit.rest.issues.listForRepo({
      owner: "apache",
      repo: "airflow",
      state: "open",
      per_page: 10,
    });

    const issues = response.data.filter(
      issue => !issue.pull_request
    );

    console.log("Apache Airflow - Latest Open Issues");
    console.log("------------------------------------");

  for (const issue of issues) {
  console.log(`\n#${issue.number}: ${issue.title}`);

  const labels = issue.labels.map(label =>
    typeof label === "string" ? label : label.name
  );

  console.log("Labels:", labels.join(", "));
  console.log("URL:", issue.html_url);
  console.log("Description:", issue.body ?? "No description provided");
  if (issue.title.toLowerCase().includes("log")) {
  console.log("Category: Logging Issue");
}
}
  } catch (error) {
    console.log("Something went wrong:", error);
  }
}

fetchAirflowIssues();
