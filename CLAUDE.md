@AGENTS.md

## Components

- Reusable components live in `src/components/`; screens (routes) live in `src/app/`.
- Follow `src/components/GUIDELINES.md` for every component: props extend the wrapped element's and are spread through, composition over flags, primitives over objects, no concrete service imports.
- Use the `component-design` skill when creating, changing or reviewing a component, and `ui-design-principles` for how it looks.
- Screens own data, stores and navigation, and pass primitives and handlers down to components.
