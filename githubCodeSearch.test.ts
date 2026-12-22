import { describe, it, expect } from "vitest";
import { formatCodeResults, CONTENT_UNAVAILABLE, type CodeSearchResult } from "./githubCodeSearch.js";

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
