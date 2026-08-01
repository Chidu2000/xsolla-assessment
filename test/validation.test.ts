import { describe, expect, it } from "vitest";
import { runValidation } from "../src/validation.js";

describe("runValidation", () => {
  it("returns a failed validation result instead of rejecting", async () => {
    const command = `"${process.execPath}" -e "process.exit(2)"`;
    const result = await runValidation(command, process.cwd());

    expect(result.command).toBe(command);
    expect(result.status).toBe("failed");
    expect(result.output.length).toBeGreaterThan(0);
  });
});
