import { describe, it, expect, vi } from "vitest";
import { fetchOpenIssues, type GitHubIssue } from "./issueService.js";

function createIssue(number: number): GitHubIssue {
  return {
    number,
    title: `Issue ${number}`,
    html_url: `https://github.com/apache/airflow/issues/${number}`,
    labels: ["bug"],
  };
}

describe("fetchOpenIssues", () => {
  it("should remove pull requests from the results", async () => {
    const normalIssue = createIssue(1);

    const pullRequest: GitHubIssue = {
      ...createIssue(2),
      pull_request: {
        url: "https://api.github.com/repos/apache/airflow/pulls/2",
      },
    };

    const fetchPage = vi.fn().mockResolvedValue([
      normalIssue,
      pullRequest,
    ]);

    const result = await fetchOpenIssues(fetchPage);

    expect(result).toEqual([normalIssue]);
  });

  it("should fetch the next page when the current page is full", async () => {
    const firstPage = Array.from(
      { length: 10 },
      (_, index) => createIssue(index + 1)
    );

    const secondPage = [createIssue(11)];

    const fetchPage = vi.fn()
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(secondPage);

    const result = await fetchOpenIssues(fetchPage);

    expect(result).toHaveLength(11);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });
    it("should stop fetching when a page has fewer than 10 issues", async () => {
    const fetchPage = vi.fn().mockResolvedValue([
      createIssue(1),
      createIssue(2),
    ]);

    const result = await fetchOpenIssues(fetchPage);

    expect(result).toHaveLength(2);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("should propagate API errors", async () => {
    const fetchPage = vi.fn().mockRejectedValue(
      new Error("GitHub API failed")
    );

    await expect(fetchOpenIssues(fetchPage)).rejects.toThrow(
      "GitHub API failed"
    );
  });
});