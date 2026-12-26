---
name: pr-review
description: "CodeRabbit-style PR review. Reads the diff, writes a walkthrough and severity-ranked findings with file:line and suggested fixes, and posts them on the PR with gh. Use for 'review PR', 'review my changes', or when git-ship calls it."
allowed-tools: Bash(gh:*), Bash(git:*), Read, Grep, Glob
---

# pr-review

This skill is **read-only**: it never edits code.

## Gather

- `gh pr view <pr> --json title,body,baseRefName,files,statusCheckRollup,author`.
- With no PR yet, review the local diff against `origin/dev` and report in chat without posting.
- Review the diff file by file.
- Skip lockfiles, generated, vendored and binary files.
- Read only the code around non-trivial hunks. Use Grep for callers.
- For PRs over 1500 changed lines, review by risk and say what was not covered.

## Check, in priority order

1. Correctness
2. Security
3. Data and migrations
4. Reliability and performance
5. API contract changes
6. Tests
7. Maintainability

Ignore formatter-level style.

## Severity

- **Critical** and **Major**: block the merge.
- **Minor**: does not block.
- **Nit**: at most 5.

Report a finding only if you can state the concrete failure scenario. Never invent issues.

## Output

- **Verdict**: BLOCK / APPROVE WITH COMMENTS / APPROVE
- **Risk**: low, medium or high, with one line of reasoning
- **Walkthrough**: table of `File | Change | Notes`
- **Findings**: severity, `path:line`, failure scenario, suggested fix
- **Tests**: what is covered and what is missing
- **Skipped**: what was not reviewed, and why

## Post

- Post the summary with `gh pr review <pr> --comment --body-file <file>`.
- Add inline comments with `gh api repos/{owner}/{repo}/pulls/<pr>/comments` (`commit_id`, `path`, `line`, `side`). Use `suggestion` blocks for one-line fixes.
- If I am the PR author, post as a comment, because self-approval is not allowed.
- On re-review, read existing comments first, avoid duplicates, and reply to mark resolved findings.

End with exactly one line:

`RESULT: blocking=<n> minor=<n> nits=<n>`
