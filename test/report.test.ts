import { describe, expect, it } from "vitest";
import { markdownReport } from "../src/report.js";

describe("markdownReport", () => {
  it("lists changed files and validation output", () => {
    const report = markdownReport({
      repositoryPath: "/work/sample",
      changedFiles: [{ path: "src/index.ts", status: "modified" }],
      validationResults: [{ command: "npm test", status: "passed", output: "ok" }],
    });

    expect(report).toContain("src/index.ts (modified)");
    expect(report).toContain("npm test (passed)");
    expect(report).toContain("ok");
  });

  it("renders empty sections explicitly", () => {
    const report = markdownReport({
      repositoryPath: "/work/sample",
      changedFiles: [],
      validationResults: [],
    });

    expect(report).toContain("No changed files found.");
    expect(report).toContain("No validation commands were run.");
  });

  it("uses a longer markdown fence when validation output contains backticks", () => {
    const report = markdownReport({
      repositoryPath: "/work/sample",
      changedFiles: [],
      validationResults: [{ command: "npm test", status: "failed", output: "```broken```" }],
    });

    expect(report).toContain("````\n```broken```\n````");
  });

  it("truncates very large validation output", () => {
    const report = markdownReport({
      repositoryPath: "/work/sample",
      changedFiles: [],
      validationResults: [{ command: "npm test", status: "failed", output: "x".repeat(8_100) }],
    });

    expect(report).toContain("[output truncated: 100 characters omitted]");
  });
});
