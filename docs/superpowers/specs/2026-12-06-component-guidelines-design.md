# Component guidelines: design

Approved 2026-12-06.

## Intent

The app is about to get its component library, and the AI agent writes the code. These guidelines tell the agent how to design React components so they can be extended without being modified. They follow SOLID, with the emphasis the user set:

- **Open/closed and Liskov:** components are extended through composition and customisation, not edited. A component's props extend the props of the component it wraps (its outermost element), and the rest are spread onto that element. That way `style`, accessibility props and everything else the wrapped element accepts keep working.
- **Interface segregation:** components take the primitives they use (`avatarUrl`, `name`), not whole objects (`user`).
- **Dependency inversion:** components don't import services. They take handlers (`onSubmit`) through props, or get services injected through React Context.
- **Single responsibility** (filling the user's "etc."; the user didn't object): one job per component; data fetching belongs to screens.

**Audience:** the AI agent, not human readers.

## Goals, non-goals

- **Goal:** the agent applies these rules whenever it builds, changes or reviews a component, without being reminded.
- **Non-goal:** enforcing the rules with lint or type checks. The user deferred that ("hold on lints for now").
- **Non-goal:** building any components. This work only writes the guidelines.

## Approaches

1. **Skill only.** Cheap and matches the existing `ui-design-principles` skill, but advisory.
2. **Skill plus lint and type checks.** I recommended this; the user deferred the checks.
3. **Rules in an always-loaded `CLAUDE.md`.** Always in front of the agent, but it costs context on every task and leaves little room for examples.

**Chosen:** a skill, a guideline file under `src/components/`, and short context in `CLAUDE.md`.

## Design

1. **`src/components/GUIDELINES.md` is the single source of truth.** Each rule has a short why and a good/bad example. The rules:
   - **Single responsibility:** a component does one job. Components under `src/components/` don't fetch data; screens do.
   - **Open/closed and Liskov:**
     - The props type is `OwnProps & Omit<WrappedProps, keys the component owns>`.
     - The rest of the props are spread onto the outermost element.
     - Style merges the theme's style first, then the caller's `style`.
     - Components are extended through `children` and composition, not boolean flags.
     - `ref` is passed through as a normal prop (React 19).
   - **Interface segregation:** components take primitives, not domain objects.
   - **Dependency inversion:** components import no services. Handlers come through props; context is used only for injected services.
   - **Styling:** through `makeStyles` and tokens (THEMING.md).
   - **Testing:** one React Native Testing Library test per component.
2. **`.claude/skills/component-design/SKILL.md`** is triggered when the agent builds, changes or reviews a component. It holds the steps (before, while, before calling it done) and a review checklist. It points to GUIDELINES.md and doesn't copy the rules.
3. **`CLAUDE.md`** (new). Claude Code reads `CLAUDE.md`, not `AGENTS.md`, so the file imports `@AGENTS.md`. It then adds a few lines: components live in `src/components/`, follow GUIDELINES.md, use the `component-design` skill.

## Left to the builder

- The wording.
- The examples, using components the app will need (Avatar, Button, PostCard).
