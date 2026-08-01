import { exec } from "node:child_process";
import type { ValidationResult } from "./types.js";

const VALIDATION_TIMEOUT_MS = 120_000;
const VALIDATION_MAX_BUFFER_BYTES = 1024 * 1024;

export function runValidation(command: string, cwd: string): Promise<ValidationResult> {
  return new Promise((resolve) => {
    exec(
      command,
      {
        cwd,
        timeout: VALIDATION_TIMEOUT_MS,
        maxBuffer: VALIDATION_MAX_BUFFER_BYTES,
      },
      (error, stdout, stderr) => {
        const output = [stdout, stderr].filter(Boolean).join("\n").trim();

        if (error) {
          resolve({
            command,
            status: "failed",
            output: output || error.message,
          });
          return;
        }

        resolve({ command, status: "passed", output });
      },
    );
  });
}

export async function runValidations(commands: string[], cwd: string): Promise<ValidationResult[]> {
  const results: ValidationResult[] = [];
  for (const command of commands) {
    results.push(await runValidation(command, cwd));
  }
  return results;
}
