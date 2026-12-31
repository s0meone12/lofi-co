## Workflow

- PRs go into `dev`. Never commit or push to `main` or `dev` directly.
- Use `/git-ship` to review, commit, push and merge into `dev`. Releases to `main` only on explicit request.
- Claude reviews run locally (`/pr-review`); no API key. CI is `.github/workflows/ci.yml`.
- Use Conventional Commits.
- Run `npm run lint`, `npx tsc --noEmit` and `npm run build` before pushing. There are no tests yet.
