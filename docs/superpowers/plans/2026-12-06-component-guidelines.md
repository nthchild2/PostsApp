# Component Guidelines Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the AI agent the rules for designing React components (SOLID, composition-first), in one guideline file. A skill applies the rules, and `CLAUDE.md` points to both.

**Architecture:** Three files, each with one job:
- `src/components/GUIDELINES.md` holds the rules and their examples.
- `.claude/skills/component-design/SKILL.md` holds when and how to apply them, plus a review checklist. It links to the guidelines instead of copying them.
- `CLAUDE.md` imports `AGENTS.md` and adds the pointers.

**Tech Stack:** React 19.3, React Native 0.88, Expo SDK 58, TypeScript 6 (strict), `makeStyles` from `@/theme`, React Native Testing Library 14.

**Spec:** `docs/superpowers/specs/2026-12-06-component-guidelines-design.md`

## Global Constraints

- No lint rules and no new dependencies ("hold on lints for now").
- No components are built; `src/components/` gets only `GUIDELINES.md`.
- GUIDELINES.md is the single source of the rules. The skill and `CLAUDE.md` link to it and don't restate rules beyond one-line checklist items.
- Every "good" example must typecheck against the real project: React 19.3, RN 0.88, `makeStyles` from `@/theme`, the `@/` path alias.
- Examples use components the app will need: Avatar, Button, PostCard.
- Styling follows THEMING.md: `makeStyles((theme) => ...)` and tokens, with no raw colours or sizes.

## Review Focus

1. **Spread order.** If `{...rest}` comes after the props the component owns, a caller silently overrides them, such as a Button's `accessibilityRole`. The rule must say: spread `rest` first, then set the owned props and the merged style. Each example must follow it, and it's a checklist item (Task 1 Step 1, Task 2 Step 1).
2. **Pressable's function-style `style`.** `Pressable` accepts `style` as `(state) => style`, which `[styles.root, style]` breaks. The Button example must merge both forms; its type is checked in Task 1 Step 2.
3. **`ref` typing.** In React 19, `ref` is a normal prop, but `ComponentProps<typeof View>` may not include it. Examples must use a type that carries `ref`, and a caller passing `ref` must typecheck (Task 1 Step 2).
4. **Owned props left in the type.** If a component sets `children` or `accessibilityRole` itself but doesn't `Omit` it from the wrapped props, callers can pass a value that's ignored. The probe file in Task 1 Step 2 checks that one owned key is rejected with `@ts-expect-error`.
5. **The skill not loading.** If the skill's description misses wording like "card", "list item" or "refactor this component", the agent never reads the rules. The description must name build, change, review and refactor, plus common component nouns (Task 2 Step 1).

---

### Task 1: The guidelines file

**Files:**
- Create: `src/components/GUIDELINES.md`
- Scratch (not committed): `src/components/__probe__.tsx`

**Interfaces:**
- Produces:
  - **Section anchors** that the skill links to: `#single-responsibility`, `#open-closed-and-liskov`, `#interface-segregation`, `#dependency-inversion`, `#styling`, `#testing`.
  - **The props pattern**, for an outermost element `X`: `type FooProps = OwnProps & Omit<ComponentPropsWithRef<typeof X>, OwnedKeys>`.

- [ ] **Step 1: Write `src/components/GUIDELINES.md`.**
  - **Order:**
    1. A short intro: who it's for, and that it complements `ui-design-principles`, which covers the look.
    2. One `##` section per anchor above. Each has the rule, a why line, and a "Do" example. A "Don't" example is added where it teaches something.
  - **Open/closed and Liskov** must include:
    - the props pattern
    - spread `rest` first, then owned props, then `style={[styles.x, style]}`
    - Button's merge for function-style `style`
    - composition over boolean flags (PostCard with `children`, or header/footer slots, instead of `showFavorite`)
    - `ref` passing through
  - **Single responsibility:** components under `src/components/` don't fetch data or read stores; screens do and pass the data down.
  - **Dependency inversion:** a handler prop (`onSubmit`) is the default; use context only when a service is needed deep in the tree.
  - **Testing:** one RNTL test per component. It renders the component, asserts on what the user sees or the accessibility role, and checks that `style` and other spread props reach the outer element.

- [ ] **Step 2: Typecheck the "Do" examples.**
  1. Copy every "Do" code block into `src/components/__probe__.tsx`, renaming duplicates.
  2. Add the Review Focus probes:
     - `<Button ref={buttonRef} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })} />` compiles.
     - `<Button accessibilityRole="link" />` is rejected, marked with `// @ts-expect-error`.
  3. Run: `npx tsc --noEmit`
  
  Expected: no errors. An unused `@ts-expect-error` counts as an error.

- [ ] **Step 3: Delete the probe, run lint, and commit.**
  - Run: `rm src/components/__probe__.tsx && npx expo lint && npx tsc --noEmit`
  - Expected: exit 0.
  
  ```bash
  git add src/components/GUIDELINES.md
  git commit -m "Add component guidelines"
  ```

### Task 2: The skill and CLAUDE.md

**Files:**
- Create: `.claude/skills/component-design/SKILL.md`
- Create: `CLAUDE.md`

**Interfaces:**
- Consumes: the section anchors from Task 1.

- [ ] **Step 1: Write the skill.**
  - **Frontmatter:** `name: component-design`. The `description` names building, changing, reviewing and refactoring components under `src/components/`, and lists component nouns (button, card, avatar, list item, input, header, row).
  - **Body:**
    1. Before: read GUIDELINES.md and pick the outermost element.
    2. While: apply each section, and link to its anchor.
    3. Before calling it done: a review checklist, one line per rule, including spread order and owned keys omitted.
  - It points to `ui-design-principles` for the visual rules and doesn't restate the rules.

- [ ] **Step 2: Write `CLAUDE.md`.**
  - The first line is `@AGENTS.md`.
  - Then a `## Components` section of at most 5 lines:
    - components live in `src/components/`
    - follow `src/components/GUIDELINES.md`
    - use the `component-design` skill when building or reviewing a component
    - screens in `src/app/` own data and pass primitives down

- [ ] **Step 3: Check the links and frontmatter.**
  - Run: `for a in single-responsibility open-closed-and-liskov interface-segregation dependency-inversion styling testing; do grep -q "#$a" .claude/skills/component-design/SKILL.md || echo "missing $a"; done; head -4 .claude/skills/component-design/SKILL.md; head -1 CLAUDE.md`
  - Expected:
    - no `missing` lines
    - frontmatter between `---` lines, with `name: component-design`
    - `@AGENTS.md`
  
  ```bash
  git add .claude/skills/component-design/SKILL.md CLAUDE.md docs/superpowers/plans/2026-12-06-component-guidelines.md
  git commit -m "Add the component-design skill and CLAUDE.md"
  ```

### Task 3: Review and PR

- [ ] **Step 1:** Final review of the branch against the spec and this Review Focus.
- [ ] **Step 2:** Push `feature/component-guidelines` and open a PR into `develop`.
