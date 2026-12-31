---
name: token-saver
description: "Reduce token usage in Claude Code sessions. Targeted reads, capped command output, subagents for wide searches, right-sized models, context hygiene. Use when working in a large codebase or when cost or context is a concern."
---

# token-saver

## Reading

- Search with Glob or Grep before reading.
- Read ranges (`offset`/`limit`).
- Never re-read unchanged files.
- Skip `node_modules`, `dist`, lockfiles, generated and minified files.

## Exploring

- Delegate wide exploration to an Explore subagent.
- Ask for conclusions with `file:line` only.

## Commands

- Cap output: `head`, `tail`, `--stat`, `--name-only`, `git log --oneline -n 20`.
- Show only test failures.
- Re-run single failing tests.
- Batch independent tool calls.

## Working style

- Keep replies short.
- Targeted Edits, not full rewrites.
- Stop retry loops after 2 attempts.

## Context hygiene

- `/clear` between tasks.
- `/compact` with a focus hint.
- `/context` and `/cost` to inspect.
- Keep `CLAUDE.md` short.
- Deny heavy folders via `permissions.deny`.

## Models

- Use smaller models for routine work and subagents.
- For headless runs, use `--max-turns`.
