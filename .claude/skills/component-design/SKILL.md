---
name: component-design
description: How to structure React components and screens in this app - shared components that are extended, not modified (props that extend the wrapped element's and are spread through, composition over boolean flags, primitives instead of whole objects), local components next to the screen that uses them, screens in src/screens/ that orchestrate params, stores, services and navigation, one-line route files in src/app/, view-model hooks when a screen gets complex, themed styles and tests. Use this skill whenever creating, changing, reviewing or refactoring anything in src/components/, src/screens/ or src/app/ - a button, card, avatar, list item, input, header, a screen, a route, a view-model hook - and whenever JSX is being pulled out into a component or a component is promoted to shared, even if the request only says "make a card for posts", "add a favorites screen", "add a prop", "this screen is getting messy" or "clean up this component".
---

# Component and screen design

The rules live in three files; this skill says which to read and how to check the result:

- [`src/components/GUIDELINES.md`](../../../src/components/GUIDELINES.md): shared and local components.
- [`src/screens/GUIDELINES.md`](../../../src/screens/GUIDELINES.md): screens, route files and view-model hooks.
- [`docs/ARCHITECTURE.md`](../../../docs/ARCHITECTURE.md): the decisions behind them.

For how things look (hierarchy, spacing, colour), use the `ui-design-principles` skill as well.

## Before writing code

1. **Decide what you're building** ([shared and local components](../../../src/components/GUIDELINES.md#shared-and-local-components)):
   - **Shared component:** could be used anywhere in the app; goes in `src/components/`, the top of the [promotion ladder](../../../src/components/GUIDELINES.md#the-promotion-ladder).
   - **Local component:** goes in the `components/` folder of the nearest common parent of what uses it: a component, a screen, or the route folder above the screens that share it.
   - **Screen:** a route's orchestrator; goes in `src/screens/`, mirroring `src/app/` ([where screens live](../../../src/screens/GUIDELINES.md#where-screens-live)).
2. Read the matching guide in full. Its examples are checked against this project's React, React Native and testing-library versions; follow them over what you remember.
3. **Components:** decide the one job ([single responsibility](../../../src/components/GUIDELINES.md#single-responsibility)). Anything that fetches, reads a store or navigates stays in the screen. For a shared component, pick the outermost element and list the props the component decides itself; those get omitted from the base.
4. **Screens:** list what the screen gathers (params, store slices, service calls) and what it hands down ([what a screen does](../../../src/screens/GUIDELINES.md#what-a-screen-does)).

If a rule doesn't fit a case, say so and explain why rather than quietly breaking it. If the guidelines are wrong or missing something, propose a change to them.

## Before calling it done

Check each line that applies, and fix what fails.

**All components**

- [ ] One job; no data fetching, store reads or navigation inside.
- [ ] No imports of API clients, `fetch`, stores (other than the theme), storage or `expo-router` navigation; a service needed deep in the tree comes through a context hook typed by an interface ([dependency inversion](../../../src/components/GUIDELINES.md#dependency-inversion)).
- [ ] State only with a reason (a toggle, an input's text before submit).
- [ ] Styles come from `makeStyles` and tokens; no raw colours or sizes ([styling](../../../src/components/GUIDELINES.md#styling)).
- [ ] A local component sits in the nearest common parent's `components/` of what uses it: a screen's folder, or the route folder above the screens that share it (`src/screens/main/components/`). No more than about three levels deep.
- [ ] A local component with behaviour of its own has a test next to it; a small one is covered by its parent's test.

**Shared components** (`src/components/`)

- [ ] Props are `OwnProps & Omit<ComponentPropsWithRef<typeof Element>, ...>`, omitting only the props the component redefines ([open-closed and Liskov](../../../src/components/GUIDELINES.md#open-closed-and-liskov)).
- [ ] Defaults, not locks: the component's defaults are set first (every alias, `role`/`accessibilityRole`), then `{...rest}`, so a caller can override any of them.
- [ ] The caller's `style` merges after the component's, and a function `style` (Pressable) is called with the state.
- [ ] Optional content comes in through `children` or slot props, not boolean flags.
- [ ] Props are primitives or narrow callbacks; no domain objects (`user`, `post`) ([interface segregation](../../../src/components/GUIDELINES.md#interface-segregation)).
- [ ] It's here because any part of the app could use it, not because several screens use it today. A local component made shared was rewritten, not moved: generic name, no domain props.
- [ ] A test next to the component (`await render`, found by role and name) that covers behaviour and pass-through of `style` and spread props ([testing](../../../src/components/GUIDELINES.md#testing)).

**Screens** (`src/screens/`, `src/app/`)

- [ ] The route file in `src/app/` is the one-line re-export, and the screen's path mirrors it (groups without parentheses, no folder for dynamic segments).
- [ ] Handlers are named `handleX` and passed to `onX` props; services are called by their verb-noun names, never through HTTP calls in the screen ([naming handlers](../../../src/screens/GUIDELINES.md#naming-handlers)).
- [ ] Loading, error with retry, empty and offline states are rendered (`docs/UX.md` §7).
- [ ] Logic stays in the screen until it's complex or cluttered, then moves to a view-model hook in `hooks/` ([when to extract a view-model hook](../../../src/screens/GUIDELINES.md#when-to-extract-a-view-model-hook)).
- [ ] A screen test with a fake service in a provider (provisional until the services layer is designed); screens that read params are rendered with `renderRouter` ([testing screens](../../../src/screens/GUIDELINES.md#testing-screens)).

**Everything**

- [ ] `npx tsc --noEmit`, `npx expo lint` and `npm test` pass.
