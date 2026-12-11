export type GitHubIssue = {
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

type FetchIssuePage = (
  page: number,
  label?: string
) => Promise<GitHubIssue[]>;

export async function fetchOpenIssues(
  fetchPage: FetchIssuePage,
  label?: string,
  perPage = 10,
  maxPages = 3
): Promise<GitHubIssue[]> {
  const allIssues: GitHubIssue[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const pageIssues = await fetchPage(page, label);

    const issues = pageIssues.filter(
      issue => !issue.pull_request
    );

    allIssues.push(...issues);

    if (pageIssues.length < perPage) {
      break;
    }
  }

  return allIssues;
}