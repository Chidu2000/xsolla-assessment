# Submission

## What did you investigate first, and why?

I read the README, package scripts, the CLI/MCP adapters, core orchestration, Git inspection, validation execution, report rendering, and the starter test. That path let me trace the production contract from user input through command execution and back to output before changing behavior.

## What did you choose to implement or fix?

I focused on contract correctness, failure reporting, and output safety:

- Fixed the MCP tool contract by using one input name, `repositoryPath`, from schema through core.
- Kept Markdown as the only supported format and made non-Markdown CLI format requests fail explicitly instead of silently producing Markdown.
- Fixed CLI repo path parsing so quoted paths with spaces are preserved.
- Changed validation failures from fatal promise rejections into structured `failed` validation results.
- Added validation timeout and max-buffer limits.
- Made reports explicit for empty changed-file and validation sections.
- Included validation status in report headings.
- Escaped Markdown code fences when validation output itself contains backticks.
- Truncated large validation output to reduce MCP context and report-size risk.
- Made default Git base-ref detection check `origin/main`, `main`, `origin/master`, then `master`, and added a clear error when none exists.
- Added tests for report output, Git name-status parsing, and validation failure behavior.

## What did you intentionally not do?

I did not redesign the tool into a full repository-review engine or add JSON output. JSON was previously present only as an advertised type, not a real contract, so I chose to make the current Markdown-only behavior explicit rather than introduce a second output format under time pressure.

I also did not remove validation command execution from MCP. That is a serious capability, but the README advertises optional validation and a shared core. I documented the trust boundary and constrained execution with timeout and buffer limits instead of making a larger product-policy change.

## Interface decision

- Decision: hybrid, with CLI as the primary execution boundary.
- Primary user and execution environment: a developer or AI coding agent working inside a local checkout with Git and project validation commands available.
- Trust boundary and allowed capabilities: the caller already has local shell access to the repository. Validation commands are explicitly supplied by the caller and run in the repository working directory. The MCP adapter should be used only in trusted local-agent contexts, not as a remotely exposed service.
- Reliability, discoverability, latency/context, and output tradeoffs: CLI is easier to discover, debug, and run in CI-like local workflows. MCP is useful for AI clients because it avoids asking the model to synthesize shell sequences, but it has tighter context and latency constraints. For that reason the shared report now includes bounded validation output and explicit statuses.
- How supported interfaces remain consistent: CLI and MCP both call `reviewRepository`, use the same `repositoryPath`, `baseRef`, and `validationCommands` concepts, and return the same Markdown report.
- Evidence that would change this decision: if most usage came from hosted AI clients or multi-tenant environments, I would make MCP-first changes such as allowlisted validation commands, stricter path sandboxing, pagination, and structured result resources instead of one Markdown blob.

## How did you use an AI coding agent?

I used the agent to inspect the code path, identify contract mismatches, make the focused implementation changes, and add tests/documentation. I reviewed the diff after edits instead of relying on the first generated patch.

## Where did you check, correct, or reject an AI suggestion? (required)

I initially considered removing `--format` entirely because JSON was not implemented. I rejected that because the README shows `--format markdown` in the CLI example, so removing the flag would create unnecessary incompatibility. The implemented correction keeps `--format markdown` valid and rejects unsupported formats explicitly.

I also checked the generated validation patch by reading the file back and fixed callback indentation before continuing.

## Commands used to verify the result, with outcomes

- `npm test`: could not run because `npm` is not installed or not on PATH in this shell (`The term 'npm' is not recognized...`).
- `npm run typecheck`: could not run for the same reason.
- `where.exe node`, `where.exe npm`, and checks of common `C:\Program Files` Node install directories: no Node/npm executable found.

## A blocker you hit and how you approached it

The local environment did not expose Node/npm, so I could not execute the starter verification commands. I still added focused tests for the changed behavior and documented the verification gap directly.

## Known limitations and the next three things you would do

- Validation commands still use shell execution. Next I would add an explicit MCP allowlist or a policy layer for trusted validation commands.
- Reports are still a single Markdown blob. Next I would add structured results and pagination/truncation metadata for MCP clients.
- Git inspection still focuses on committed branch diffs. Next I would add an explicit mode for uncommitted worktree changes and untracked files.

## Approximate focused-work time

- Start: 2026-07-31 14:15 -04:00
- Finish: 2026-08-01 10:54 -04:00
- Note: work happened across multiple short sessions; the timestamps show elapsed assessment work, not continuous focused time.
