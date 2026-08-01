import { describe, expect, it } from "vitest";
import { parseNameStatus } from "../src/git.js";

describe("parseNameStatus", () => {
  it("maps common name-status rows to changed files", () => {
    expect(parseNameStatus("A\tsrc/new.ts\nM\tsrc/edit.ts\nD\tsrc/old.ts")).toEqual([
      { path: "src/new.ts", status: "added" },
      { path: "src/edit.ts", status: "modified" },
      { path: "src/old.ts", status: "deleted" },
    ]);
  });

  it("reports the destination path for renames", () => {
    expect(parseNameStatus("R100\tsrc/old.ts\tsrc/new.ts")).toEqual([
      { path: "src/new.ts", status: "modified" },
    ]);
  });
});
