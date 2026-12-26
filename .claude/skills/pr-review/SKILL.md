---
name: pr-review
description: "CodeRabbit-style PR review. Reads the complete diff, writes a walkthrough and severity-ranked findings with file:line and suggested fixes, and posts them on the PR with gh. Use for 'review PR', 'review my changes', or when git-ship calls it."
allowed-tools: Bash(gh:*), Bash(git:*), Read, Grep, Glob
---

# pr-review

Running `/pr-review` on its own **never modifies code**. Reviews happen in this local session; no API key or GitHub App is involved.

## 1. Identify what to review

- `gh pr view <pr> --json number,title,body,author,baseRefName,headRefName,headRefOid,files,statusCheckRollup` (no number: the PR for the current branch).
- `git fetch origin <base> <head>`, then diff `origin/<base>...<headRefOid>`. Use the PR's real base and head, not assumptions.
- With no PR, review the local changes against `origin/dev`, including untracked files, and report in chat only.

## 2. Read

- Go file by file through the complete diff.
- Read the code around non-trivial hunks, and use Grep to inspect callers and dependencies.
- Skip generated files, lockfiles, vendored and binary files, and formatting-only changes. If `package.json` changed, do check that the lockfile changed with it.
- Over 1500 changed lines: review by risk and say what was not covered.

## 3. Check, in priority order

1. Correctness and race conditions
2. Security: auth, input validation, secrets, data exposure
3. Data and migrations (`prisma/`)
4. Error handling and reliability
5. Performance
6. API contracts
7. React anti-patterns (effects, state, keys, server/client boundary)
8. TypeScript errors and unsafe types
9. Architecture and maintainability
10. Whether tests cover the changes

## 4. Severity

- **Critical**: security breach, data loss or severe production failure. Blocks merge.
- **Major**: significant functional or reliability issue. Blocks merge.
- **Minor**: non-blocking issue.
- **Nit**: optional improvement, at most 5.

Report a finding only if you can state how to reproduce it or the concrete failure. Never invent findings; zero is a valid result. Mark problems that were there before this PR as pre-existing; they do not block.

## 5. Report

- **Verdict**: BLOCK / APPROVE WITH COMMENTS / APPROVE
- **Risk**: low, medium or high, with a reason
- **Walkthrough**: `File | Change | Notes`
- **Findings**: severity, `path:line`, reproduction, suggested fix
- **Tests** and **Skipped**

## 6. Post to GitHub

- Summary: `gh pr review <pr> --comment --body-file -` with the text on stdin. Use `--comment`, since authors cannot approve their own PR.
- Inline: `gh api repos/{owner}/{repo}/pulls/<pr>/comments -f body=... -f commit_id=<headRefOid> -f path=... -F line=... -f side=RIGHT`. Use `suggestion` blocks for one-line fixes.
- On re-review, read existing comments first, do not duplicate them, and reply on resolved ones.

End with exactly one line:

`RESULT: blocking=<n> minor=<n> nits=<n>`
