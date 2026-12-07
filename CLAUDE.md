@AGENTS.md

## Structure

- `src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app.
- `src/app/` mirrors the navigation; each route file is a one-line re-export of its screen.
- `src/screens/` mirrors `src/app/`; a screen orchestrates and passes data and handlers down to mostly dumb components.
- Layers: client → service → screen → components. Services receive the client; screens and components never call HTTP.
- Screens get server data by passing `postsQueries` (`@/services/posts`) to TanStack's hooks. Never write a query key in a screen.
- Decisions: `docs/ARCHITECTURE.md`. Rules: `src/components/GUIDELINES.md` and `src/screens/GUIDELINES.md`.
- Use the `component-design` skill for any component, screen or route, and `ui-design-principles` for how it looks.

## Pull requests

- Rules: `docs/WORKFLOW.md` §5. Fill in `.github/pull_request_template.md`; delete sections that don't apply.
- Feature PRs are squashed, so the title (imperative, 72 characters or fewer) and the description become the commit on `develop`.
- List the agent's decisions under *Decisions*, and end the description with the `Co-Authored-By` trailer so the squash commit keeps it.

## Docs

- `docs/` (except `docs/superpowers/`), both `GUIDELINES.md` files and the README are published to GitHub Pages by `.github/workflows/docs.yml`, built with MkDocs from `docs-site/`. The site reads the files themselves, so there's nothing to sync.
- `docs-site/content/` mirrors the repo's paths with symlinks. A new doc gets a symlink there at its repo path, an entry in `docs-site/mkdocs.yml`'s `nav`, and a link to its page under its title (`> Also on the [docs site](<url>). <!-- repo-only -->`; the site build drops `repo-only` lines). A renamed or deleted doc updates all three.
- `mkdocs build --strict -f docs-site/mkdocs.yml` must pass (CI runs it on PRs): it fails on broken links and anchors.
