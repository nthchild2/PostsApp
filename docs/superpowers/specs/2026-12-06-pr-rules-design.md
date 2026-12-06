# Pull request rules and template

**Status:** approved 2026-12-06.

**Why:** PRs are the one place every change is explained and reviewed (WORKFLOW.md §2–3). Rules make that consistent, for the AI agent today and a team later.

**Decisions (the user's):**
- For both authors and reviewers.
- Written down and enforced by GitHub where it can.
- Feature PRs are squashed into `develop`; release and hotfix branches use merge commits.

**Approaches considered:** written only (cheap, but nothing stops a broken PR merging); enforced only (checks with no reasons behind them); written and enforced (chosen).

**What gets built:**
- `.github/pull_request_template.md`: What and why, Changes, Decisions, How to check it, Known gaps and follow-ups, Checklist.
- `.github/workflows/checks.yml`: lint, typecheck and `tokens:check` on every PR into `develop` and `main`, as the required check "Lint, typecheck and tokens".
- `docs/WORKFLOW.md` §5 "Pull requests", with each rule's reason, and §2 updated. A pointer in `CLAUDE.md`, a bullet in the README.
- GitHub: the ruleset is split into "Protect develop" (squash or merge commit) and "Protect main" (merge commit only), both requiring the check. Repository: rebase merging off, squash commits take the PR title and description, branches deleted after merge.

**My calls:**
- Node 22 in CI, the current LTS, which local work also uses.
- The required check is strict: a PR must be up to date with its target branch. Changed by the user from my first call (not strict), since two PRs that pass alone can break `develop` together.
- The check requires GitHub Actions as its source, so nothing else can report it.
- Comment labels are `Blocking:` / `Non-blocking:` prefixes, not GitHub labels.
