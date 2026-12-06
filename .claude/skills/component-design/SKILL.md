---
name: component-design
description: How to structure React components in this app so they're extended, not modified - props that extend the wrapped element's and are spread through, composition over boolean flags, primitives instead of whole objects, no service or store imports, themed styles and a test per component. Use this skill whenever creating, changing, reviewing or refactoring anything in src/components/ - a button, card, avatar, list item, row, input, header, badge, sheet or any other reusable UI piece - and whenever a screen's JSX is being pulled out into a component, even if the request only says "make a card for posts", "add a prop", "this component needs a variant" or "clean up this component".
---

# Component design

The rules live in [`src/components/GUIDELINES.md`](../../../src/components/GUIDELINES.md). Read that file before working on a component; this skill only says when to apply each rule and how to check the result. For how components look (hierarchy, spacing, colour), use the `ui-design-principles` skill as well.

## Before writing code

1. Read `src/components/GUIDELINES.md` in full. Its examples are checked against this project's React, React Native and testing-library versions; follow them over what you remember.
2. Decide the component's one job ([single responsibility](../../../src/components/GUIDELINES.md#single-responsibility)). Anything that fetches, reads a store or navigates stays in the screen.
3. Pick the outermost element (`View`, `Pressable`, `Text`, `Image` from `expo-image`, or another component of ours). Its props are the base of this component's props.
4. List the props the component decides itself; those get omitted from the base.

## While writing

- **Props and spreading:** follow [open-closed and Liskov](../../../src/components/GUIDELINES.md#open-closed-and-liskov).
  - `OwnProps & Omit<ComponentPropsWithRef<typeof Element>, owned keys>`
  - spread `rest` first, then set the owned props, then merge `style` last
- **Something optional to show:** add `children` or a slot prop, not a boolean flag.
- **Data in:** take primitives, not whole objects ([interface segregation](../../../src/components/GUIDELINES.md#interface-segregation)).
- **Effects out:** take handler props; never import a concrete service ([dependency inversion](../../../src/components/GUIDELINES.md#dependency-inversion)).
- **Styling:** `makeStyles` and tokens only ([styling](../../../src/components/GUIDELINES.md#styling)).
- **Test:** a test file next to the component ([testing](../../../src/components/GUIDELINES.md#testing)).

If a rule doesn't fit a case, say so and explain why rather than quietly breaking it. If the guidelines are wrong or missing something, propose a change to `GUIDELINES.md`.

## Before calling it done

Check each line, and fix what fails:

- [ ] One job; no data fetching, store reads or navigation inside the component.
- [ ] Props are `OwnProps & Omit<ComponentPropsWithRef<typeof Element>, ...>`, and every prop the component sets itself is in the `Omit` under all its names (`role`/`accessibilityRole`, `aria-label`/`accessibilityLabel`).
- [ ] `{...rest}` is spread onto the outermost element **before** the props the component owns, and every alias of an owned prop is set after it.
- [ ] The caller's `style` merges after the component's, and a function `style` (Pressable) is called with the state.
- [ ] Optional content comes in through `children` or slot props, not boolean flags.
- [ ] Props are primitives or narrow callbacks; no domain objects (`user`, `post`).
- [ ] No imports of API clients, `fetch`, stores (other than the theme), storage or `expo-router` navigation; a service needed deep in the tree comes through a context hook typed by an interface.
- [ ] Styles come from `makeStyles` and tokens; no raw colours or sizes.
- [ ] A test next to the component (`await render`, found by role and name) that covers behaviour, pass-through of `style` and spread props, and that owned props can't be overridden.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npm test` pass.
