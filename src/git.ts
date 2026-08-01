import { execFileSync } from "node:child_process";
import type { ChangedFile } from "./types.js";

function git(repositoryPath: string, args: string[]): string {
  return execFileSync("git", args, {
    cwd: repositoryPath,
    encoding: "utf8",
  }).trim();
}

function hasGitRef(repositoryPath: string, ref: string): boolean {
  try {
    git(repositoryPath, ["rev-parse", "--verify", "--quiet", ref]);
    return true;
  } catch {
    return false;
  }
}

function defaultBaseRef(repositoryPath: string): string {
  const candidates = ["origin/main", "main", "origin/master", "master"];
  const base = candidates.find((candidate) => hasGitRef(repositoryPath, candidate));
  if (!base) {
    throw new Error(
      "Could not find a default base ref. Pass --base-ref explicitly, for example --base-ref main.",
    );
  }
  return base;
}

export function parseNameStatus(output: string): ChangedFile[] {
  return output
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [code, ...pathParts] = line.split("\t");
      const status = code === "A" ? "added" : code === "D" ? "deleted" : "modified";
      const path = code.startsWith("R") || code.startsWith("C")
        ? pathParts[pathParts.length - 1]
        : pathParts.join("\t");
      return { path, status };
    });
}

export function changedFiles(repositoryPath: string, baseRef?: string): ChangedFile[] {
  const base = baseRef ?? defaultBaseRef(repositoryPath);
  const output = git(repositoryPath, ["diff", "--name-status", `${base}...HEAD`]);

  return parseNameStatus(output);
}
