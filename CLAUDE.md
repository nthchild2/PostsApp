@AGENTS.md

## Structure

- `src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app.
- `src/app/` mirrors the navigation; each route file is a one-line re-export of its screen.
- `src/screens/` mirrors `src/app/`; a screen orchestrates and passes data and handlers down to mostly dumb components.
- Layers: client → service → screen → components. Services receive the client; screens and components never call HTTP.
- Decisions: `docs/ARCHITECTURE.md`. Rules: `src/components/GUIDELINES.md` and `src/screens/GUIDELINES.md`.
- Use the `component-design` skill for any component, screen or route, and `ui-design-principles` for how it looks.

## Docs

- `docs/` (except `docs/superpowers/`) and both `GUIDELINES.md` files are mirrored to the [PostsApp Confluence space](https://postsapp.atlassian.net/wiki/spaces/POSTS/overview). A doc change is done only when its page matches: use the `confluence-sync` skill in the same task.
