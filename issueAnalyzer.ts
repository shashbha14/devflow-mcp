type GitHubIssue = {
  number: number;
  title: string;
  state: "open" | "closed";
  labels: string[];
};

const issues: GitHubIssue[] = [
  {
    number: 101,
    title: "Fix login bug",
    state: "open",
    labels: ["bug"],
  },
  {
    number: 102,
    title: "Improve documentation",
    state: "closed",
    labels: ["documentation"],
  },
  {
    number: 103,
    title: "Fix API error",
    state: "open",
    labels: ["bug", "backend"],
  },
];

const openIssues = issues.filter(issue => issue.state === "open");
const bugIssues = issues.filter(issue => issue.labels.includes("bug"));

console.log("Bug Issues:");

for (const issue of bugIssues) {
  console.log(`#${issue.number}: ${issue.title}`);
}

console.log("Open GitHub Issues:");

for (const issue of openIssues) {
  console.log(`#${issue.number}: ${issue.title}`);
}