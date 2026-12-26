---
name: git-ship
description: "Ship code end to end. Creates a typed branch (feature/fix/refactor/chore/docs/test), commits, pushes, opens a PR into dev, runs pr-review, merges to dev, and promotes dev to main only when asked. Use for /git-ship, 'push this', 'raise a PR', 'merge to dev', 'release to main'."
allowed-tools: Bash(git:*), Bash(gh:*), Read, Grep, Glob, Edit
---

# git-ship

## Branch model

`main` <- `dev` <- `feature/*`, `fix/*`, `refactor/*`, `chore/*`, `docs/*`, `test/*`

Never commit or push directly to `main` or `dev`.

## 1. Preflight

- Run `gh auth status`. Stop if not authenticated.
- Confirm a remote exists (`git remote -v`), then `git fetch origin`.
- Confirm `dev` and `main` exist on origin (`git ls-remote --heads origin dev main`). If `dev` is missing, ask before creating it from `origin/main`.
- Scan the diff, including untracked files, for secrets (`.env` files, API keys, tokens, private keys, connection strings with passwords). **STOP** if any are found. Report file and line without printing the value.
- Stop if there is nothing to commit and there are no unpushed commits.

## 2. Branch

- Classify the change: feature, fix, refactor, chore, docs or test.
- Name the branch `<type>/<kebab-summary>`, 50 characters at most.
- Create it from `origin/dev` (`git switch -c <branch> origin/dev`), carrying the working changes over. If they conflict, stop and ask.

## 3. Verify

- Auto-detect lint, typecheck, test and build commands (`package.json` scripts, `tsconfig.json`, Makefile and so on) and run them.
- Make at most 2 fix attempts, then stop and report.
- Say which checks do not exist instead of reporting them as passed.

## 4. Commit

Before committing, review the whole change (the diff against `origin/dev`, including untracked files, and the code that calls it) using the `pr-review` checks and severity levels. Report in chat. Fix Critical and Major findings and run step 3 again, 3 rounds at most. Do not commit or push while any remain.

- Use Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`).
- Stage specific files. Never blind `git add -A` or `git add .`.
- Split unrelated changes.
- Never use `--no-verify`.

## 5. Push

- `git push -u origin <branch>`.
- Never `--force`. `--force-with-lease` only on my own feature branch, and say that you used it.

## 6. Open the PR

`gh pr create --base dev --title "<conventional title>" --body "<body>"`

Body sections: **Summary**, **Changes**, **Type**, **Testing**, **Risks**, and `Closes #<issue>` (omit if there is no issue; never invent a number).

Print the PR URL.

## 7. Review

Invoke the `pr-review` skill. If there are Critical or Major findings: fix, commit, push, re-review, 3 rounds at most. If blocking findings remain, stop and report.

## 8. Merge into dev

- Merge only when checks are green (`gh pr checks <pr> --watch`) and there are no blocking findings.
- If the PR reports no checks at all, do not treat that as green: tell me and ask before merging.
- `gh pr merge <pr> --squash --delete-branch`.
- If branch protection blocks the merge, use `--auto` and report it. Never bypass protections (no `--admin`).

## 9. Release: dev -> main

Do this **only** when I explicitly say release, promote or merge to main.

1. `gh pr create --base main --head dev --title "release: <YYYY-MM-DD>"`, with a body listing the merged PRs.
2. Run `pr-review`.
3. Wait for green checks.
4. Ask me to confirm, unless I said automatic.
5. `gh pr merge <pr> --merge` (not squash). Never delete `dev`.

## Hard rules

- No `--no-verify`.
- No force-push to shared branches.
- Never merge with failing checks or open Critical findings.
- Stop and ask when risky or ambiguous.

## Final report

Short: branch, commits, PR URL, review result, merge status.
