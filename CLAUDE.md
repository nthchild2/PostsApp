@AGENTS.md

## Structure

- `src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app.
- `src/app/` mirrors the navigation; each route file is a one-line re-export of its screen.
- `src/screens/` mirrors `src/app/`; a screen orchestrates and passes data and handlers down to mostly dumb components.
- Layers: client → service → screen → components. Services receive the client; screens and components never call HTTP.
- Decisions: `docs/ARCHITECTURE.md`. Rules: `src/components/GUIDELINES.md` and `src/screens/GUIDELINES.md`.
- Use the `component-design` skill for any component, screen or route, and `ui-design-principles` for how it looks.
