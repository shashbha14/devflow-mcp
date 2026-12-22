import { describe, it, expect } from "vitest";
import { formatCodeResults, CONTENT_UNAVAILABLE, type CodeSearchResult, type CodeSearchResponse } from "./githubCodeSearch.js";

describe("formatCodeResults", () => {
  it("should format results with file path and content", () => {
    const results: CodeSearchResult[] = [
      { path: "src/main.ts", content: "console.log('hello');" },
    ];

    const output = formatCodeResults(results);

    expect(output).toContain("FILE: src/main.ts");
    expect(output).toContain("console.log('hello');");
  });

  it("should mark unavailable content distinctly instead of showing placeholder as source", () => {
    const results: CodeSearchResult[] = [
      { path: "src/large-file.ts", content: CONTENT_UNAVAILABLE },
    ];

    const output = formatCodeResults(results);

    expect(output).toContain("FILE: src/large-file.ts");
    expect(output).toContain("[Content unavailable");
    expect(output).not.toContain(CONTENT_UNAVAILABLE);
  });

  it("should handle a mix of available and unavailable files", () => {
    const results: CodeSearchResult[] = [
      { path: "src/ok.ts", content: "const x = 1;" },
      { path: "src/broken.ts", content: CONTENT_UNAVAILABLE },
    ];

    const output = formatCodeResults(results);

    expect(output).toContain("const x = 1;");
    expect(output).toContain("FILE: src/broken.ts");
    expect(output).toContain("[Content unavailable");
  });

  it("should join multiple results with a separator", () => {
    const results: CodeSearchResult[] = [
      { path: "a.ts", content: "aaa" },
      { path: "b.ts", content: "bbb" },
    ];

    const output = formatCodeResults(results);

    expect(output).toContain("--- FILE SEPARATOR ---");
  });
});

describe("CodeSearchResponse warning separation", () => {
  it("should keep warning separate from file results", () => {
    const response: CodeSearchResponse = {
      files: [{ path: "src/main.ts", content: "code here" }],
      warning: "Results may be incomplete.",
    };

    const formatted = formatCodeResults(response.files);

    expect(formatted).toContain("code here");
    expect(formatted).not.toContain("incomplete");
    expect(response.warning).toBe("Results may be incomplete.");
  });

  it("should allow warning without any file results", () => {
    const response: CodeSearchResponse = {
      files: [],
      warning: "Tree was truncated.",
    };

    expect(response.files).toHaveLength(0);
    expect(response.warning).toBe("Tree was truncated.");
  });

  it("should omit warning when tree is not truncated", () => {
    const response: CodeSearchResponse = {
      files: [{ path: "a.ts", content: "ok" }],
    };

    expect(response.warning).toBeUndefined();
  });

  it("should not include warning text in formatCodeResults output", () => {
    const response: CodeSearchResponse = {
      files: [{ path: "a.ts", content: "real code" }],
      warning: "Truncated tree warning",
    };

    const formatted = formatCodeResults(response.files);

    expect(formatted).not.toContain("Truncated");
    expect(formatted).toContain("real code");
  });
});
