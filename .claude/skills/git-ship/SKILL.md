---
name: git-ship
description: "Ship code end to end. Reviews, verifies, creates a typed branch, commits, pushes, opens a PR into dev, runs pr-review, merges to dev, and releases dev to main only when asked. Use for /git-ship, 'push this', 'raise a PR', 'merge to dev', 'release to main'."
allowed-tools: Bash(git:*), Bash(gh:*), Read, Grep, Glob, Edit
---

# git-ship

`main` <- `dev` <- `feature/*`, `fix/*`, `refactor/*`, `chore/*`, `docs/*`, `test/*`

Normal runs stop at `dev`. Go to section "Release" only when I explicitly ask to release or merge to main.

## 0. Preflight

- `gh auth status` (never print tokens). If `gh` is not found on Windows, try `C:\Program Files\GitHub CLI`. Stop if not signed in.
- `git fetch --prune origin`, `git status`, and `gh pr list` so existing branches and PRs are reused, not duplicated.
- If `origin/dev` does not exist, explain that it should be created from `origin/main` and ask me to run `git push origin origin/main:refs/heads/dev`.
- Stop if there is nothing to commit, push or open.
- Never discard or stash my changes without asking.

## 1. Inspect and classify

Read all changes, including untracked files. Classify them; unrelated changes get separate branches and PRs.

## 2. Review before committing

Review with the `pr-review` checks and severity levels. Scan for secrets (`.env`, keys, tokens, private keys, connection strings) and **STOP** if found, without printing the value. Fix Critical and Major findings.

## 3. Verify

Run, from `package.json` and project config: `npm run lint`, `npx tsc --noEmit`, `npm test` (if a test script exists) and `npm run build`. Max 2 fix attempts, then stop and report. Say plainly when a check does not exist.

## 4. Branch and commit

- Name: `<type>/<kebab-summary>`, max 50 characters, from `origin/dev` with `--no-track`. If already on a suitable feature branch, keep it.
- Stage specific files, never `git add -A` or `git add .`.
- Conventional Commits. Never `--no-verify`.

## 5. Push and open the PR

- `git push -u origin <branch>`. Never `--force`; `--force-with-lease` only on my own feature branch, and say so.
- If no PR exists: `gh pr create --base dev` with Summary, Changes, Type, Testing, Risks, and `Closes #n` only for a real issue.

## 6. Review the PR

- `git fetch origin dev`. If the branch conflicts with `dev`, merge `origin/dev` into it; ask if the resolution is not obvious.
- Run `/pr-review` on the complete PR diff.
- Fix Critical and Major findings, re-verify, commit, push and re-review. Maximum 3 rounds, then stop and report.

## 7. Merge into dev

- `gh pr view --json mergeable,mergeStateStatus` and `gh pr checks <pr> --watch`. Checks can take a few seconds to appear after a push.
- If there are **no checks**, say so and ask before merging. Never report missing checks as passed.
- Merge only with passing checks and no blocking findings: `gh pr merge <pr> --squash --delete-branch`.
- Never merge failing checks, never use `--admin`. If protection blocks the merge, use `--auto` if enabled and report it.
- Confirm the PR shows as merged before deleting any local branch.

## 8. Report

Branch, commits, PR URL, review result, check results, merge status, anything waiting on me.

## Release (dev -> main)

1. `git fetch origin main dev`; compare `origin/main...origin/dev` and check for conflicts.
2. Run `/pr-review` checks on the whole release diff.
3. On an up-to-date `dev` checkout, run lint, typecheck, tests and build. Commit nothing on `dev`; fixes go through a `fix/*` PR into `dev`.
4. `gh pr create --base main --head dev --title "release: <YYYY-MM-DD>"` with a release summary and the merged PRs.
5. Post review findings on the PR and wait for checks.
6. **Ask for my explicit confirmation** before merging.
7. `gh pr merge <pr> --merge` (not squash). Never delete `dev`.
