import type { ChangedFile, ValidationResult } from "./types.js";

const MAX_VALIDATION_OUTPUT_CHARS = 8_000;

type ReportInput = {
  repositoryPath: string;
  changedFiles: ChangedFile[];
  validationResults: ValidationResult[];
};

function truncate(value: string, maxChars: number): string {
  if (value.length <= maxChars) {
    return value;
  }

  const omitted = value.length - maxChars;
  return `${value.slice(0, maxChars)}\n\n[output truncated: ${omitted} characters omitted]`;
}

function fenceFor(value: string): string {
  const longestBacktickRun = Math.max(
    2,
    ...Array.from(value.matchAll(/`+/g), (match) => match[0].length),
  );
  return "`".repeat(longestBacktickRun + 1);
}

export function markdownReport(input: ReportInput): string {
  const lines = [`# Review Report: ${input.repositoryPath}`, "", "## Changed files"];
  if (input.changedFiles.length === 0) {
    lines.push("- No changed files found.");
  } else {
    for (const file of input.changedFiles) {
      lines.push(`- ${file.path} (${file.status})`);
    }
  }

  lines.push("", "## Validation output");
  if (input.validationResults.length === 0) {
    lines.push("- No validation commands were run.");
  } else {
    for (const result of input.validationResults) {
      const output = truncate(result.output || "(no output)", MAX_VALIDATION_OUTPUT_CHARS);
      const fence = fenceFor(output);
      lines.push(`### ${result.command} (${result.status})`, fence, output, fence);
    }
  }

  return lines.join("\n");
}
