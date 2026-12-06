# Screens and Architecture Guidelines Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Record the app/reusable rule, the navigation-mirroring folder structure, the client → service → screen → components layers and the screen orchestrator role. This goes in a decisions doc for humans and guidelines for the agent, and it extends the component guidelines with shared vs local components.

**Architecture:** Each file has one job:
- `docs/ARCHITECTURE.md` holds the decisions and their reasons.
- `src/screens/GUIDELINES.md` has the agent's rules for screens.
- `src/components/GUIDELINES.md` gains a shared vs local section.
- The `component-design` skill and `CLAUDE.md` point to the guidelines and don't restate them.

**Tech Stack:** Expo SDK 58, Expo Router (`src/app/`), React 19.3, RN 0.88, Zustand 5, RNTL 14, `expo-router/testing-library`.

**Spec:** `docs/superpowers/specs/2026-12-06-screens-architecture-design.md`. It continues `2026-12-06-component-guidelines-design.md`.

## Global Constraints

- The rule, verbatim: "`src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app."
- Keep Expo's default `src/app/`: no custom router root.
- PostDetails is a root stack screen, pushed over the drawer. The drawer is UX §2's decision; the user's tabs example was only an example.
- `src/screens/` mirrors `src/app/`:
  - groups drop their parentheses
  - each screen gets its own PascalCase folder (`FeedScreen.tsx`)
  - each route file is a one-line re-export
- Naming: props `onX`, screen handlers `handleX`, services verb-noun in camelCase.
- Services receive the client. The client turns every failure into one app error type.
- Soft MVVM: a view-model hook only when the screen's logic gets complex or cluttered.
- Non-goals:
  - the client and services in detail, and the caching layer
  - building any screens, or moving `src/app/index.tsx`
  - lint rules
  - new dependencies
- The audience is the agent. Every "Do" example is typechecked, and the test examples are run, in a scratch probe that is deleted afterwards.

## Review Focus

1. **Dynamic segments in the mirror.** `src/app/post/[id].tsx` has no folder for `[id]`. The rule must say dynamic segments aren't folders in `src/screens/`, and that the screen folder is named after the screen (`src/screens/post/PostDetails/`). This is pinned by the mapping table in Task 2 Step 1.
2. **Screens that read route params need a router in tests.** `useLocalSearchParams` outside a router fails. The screen testing section must show `renderRouter` from `expo-router/testing-library`, and a probe test must render a param-reading screen with it (Task 2 Step 2).
3. **How a screen gets a service is not designed yet**, but the testing example needs a fake. Ruling for this plan: the examples get the service through a context hook (`usePostsService()`), as the component guidelines' dependency inversion section describes. Tests wrap the screen in a provider holding a fake service. The guide marks this as provisional until the services layer is designed (Task 2 Step 1).
4. **Local components contradicting the shared rules.** Local components may take domain props and skip the spread pattern, but interface segregation still applies to shared ones. Neither the component guidelines nor the skill checklist may state a rule without saying which kind it applies to (Task 3 Step 3).
5. **Route file re-exports.** `export { default } from '@/screens/...'` must typecheck, and the route must still render. A probe test renders it through `renderRouter` (Task 2 Step 2).

---

### Task 1: docs/ARCHITECTURE.md

**Files:**
- Create: `docs/ARCHITECTURE.md`

**Interfaces:**
- Produces section anchors: `#1-this-app-vs-reusable-code-decided`, `#2-navigation-structure-decided`, `#3-screens-mirror-the-routes-decided`, `#4-layers-decided`, `#5-screens-orchestrate-decided`.

- [ ] **Step 1: Write the doc**, in THEMING.md's style. It opens with a short intro, then five numbered `## N. Title (Decided)` sections matching the anchors. Each section has the decision, why, and the options considered with why they lost:
  - **§1:** the custom router root (unsupported by Expo, and tools assume `src/app`), and top-level `app/` + `screens/` (fights Expo's default, moves existing code).
  - **§2:** shared routes (a duplicate route per section, and cold deep links open the first group alphabetically).
  - **§4:** screens and components importing axios or fetch directly.
  - **§5:** a view-model hook for every screen (boilerplate on simple screens).
  
  §2 includes the route tree from the spec. §4 includes the heart-button chain from the spec. Close with links to the two GUIDELINES files.
- [ ] **Step 2: Check the anchors.** Run: `grep -c "^## [1-5]\. .*(Decided)$" docs/ARCHITECTURE.md`. Expected: `5`.
- [ ] **Step 3: Commit.** `git add docs/ARCHITECTURE.md && git commit -m "Record the architecture decisions"`

### Task 2: src/screens/GUIDELINES.md

**Files:**
- Create: `src/screens/GUIDELINES.md`
- Scratch (not committed): `src/screens/__probe__/`, plus a temporary probe route at `src/app/__probe__/[id].tsx`

**Interfaces:**
- Consumes: ARCHITECTURE.md's anchors (Task 1), and `src/components/GUIDELINES.md#dependency-inversion`.
- Produces anchors: `#where-screens-live`, `#what-a-screen-does`, `#naming-handlers`, `#when-to-extract-a-view-model-hook`, `#testing-screens`.

- [ ] **Step 1: Write the guide.** Sections match the anchors.
  - **Where screens live:**
    - A mapping table with at least these rows:
      - `src/app/(main)/index.tsx` → `src/screens/main/Feed/FeedScreen.tsx`
      - `src/app/(main)/favorites.tsx` → `src/screens/main/Favorites/FavoritesScreen.tsx`
      - `src/app/post/[id].tsx` → `src/screens/post/PostDetails/PostDetailsScreen.tsx`
    - The rule that groups drop their parentheses and dynamic segments aren't folders.
    - The one-line route file.
    - A screen folder's possible children: `components/`, `hooks/`, `utils/`, and the test.
  - **What a screen does:** params, stores (selectors, derived state), services, navigation, and the UX §7 states. It passes primitives and handlers down.
  - **Naming handlers:** the heart-button chain.
  - **When to extract a view-model hook:** a small "before" example (handlers in the screen), the signs it's time, and an "after" example with `useFeedScreen()` returning what the view needs.
  - **Testing screens:**
    - The service comes from a context hook (`usePostsService()`), marked "provisional: the services layer isn't designed yet".
    - Tests wrap the screen in a provider with a fake.
    - Screens that read params are rendered with `renderRouter`.
    
    The test examples come from Step 2.
- [ ] **Step 2: Probe.** In `src/screens/__probe__/`, put:
  - `postsService.tsx`: the `PostsService` type, the context and `usePostsService`
  - `FeedScreen.tsx` and `useFeedScreen.ts`, as in the guide
  - `PostDetailsScreen.tsx`, which reads `id` with `useLocalSearchParams`
  - the guide's tests
  
  Add a temporary route `src/app/__probe__/[id].tsx` containing the one-line re-export. The tests:
  - `it('shows the posts the service returns')`: a fake `fetchPosts` resolves two posts; both titles appear.
  - `it('favorites a post through the service')`: pressing a post's favourite button calls the fake `favoritePost` with its id.
  - `it('reads the post id from the route')`: `renderRouter` at `/__probe__/7` shows the details for post 7.
  
  Run: `npx tsc --noEmit && npx jest src/screens/__probe__`. Expected: tsc exits 0 and the tests pass. Watch each test fail before writing the code it covers.
- [ ] **Step 3: Delete the probe and the probe route, run the checks, commit.**
  - Run: `rm -r src/screens/__probe__ src/app/__probe__`, then `npx expo lint && npx tsc --noEmit && npm test`. Expected: all pass.
  - Commit: `git add src/screens/GUIDELINES.md && git commit -m "Add screen guidelines"`

### Task 3: Shared vs local components, the skill and CLAUDE.md

**Files:**
- Modify: `src/components/GUIDELINES.md`, adding a section after the intro
- Modify: `.claude/skills/component-design/SKILL.md`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: the anchors from Tasks 1–2.
- Produces: `src/components/GUIDELINES.md#shared-and-local-components`.

- [ ] **Step 1: Add the "Shared and local components" section to the component guidelines.** It goes right after the intro and contains:
  - The two kinds and the purpose of each.
  - A table of which rules apply to each kind:
    - **Both:** single responsibility, dependency inversion, styling, testing.
    - **Shared only:** props extend and spread; primitives only.
    - **Local:** domain props allowed.
  - Dumb by default; state only with a reason.
  - Nesting: nearest common parent for siblings, about three levels at most.
  - Promotion is a rewrite (rename away from the domain, primitives or children, shared rules).
  - The same split for hooks.
  
  The intro's first sentence changes to say these rules are for shared components unless the table says otherwise.
- [ ] **Step 2: Extend the skill.**
  - **Description:** add screens, routes and view-model hooks under `src/screens/` and `src/app/`.
  - **Body:** "Before" decides the kind (shared, local or screen) and reads the matching guide. The checklist splits into "All", "Shared components" and "Screens" groups.
  - **Links:** to all three docs' anchors.
- [ ] **Step 3: Update CLAUDE.md.**
  - Replace the Components section with `## Structure`, at most 8 lines:
    - the rule, verbatim
    - `src/app/` mirrors navigation, with one-line routes
    - `src/screens/` mirrors `src/app/`
    - client → service → screen → components
    - pointers to ARCHITECTURE.md, both GUIDELINES files and the skill
  - Check that no line in any of the three files states a component rule without its kind. Run: `grep -n "domain\|primitives" src/components/GUIDELINES.md .claude/skills/component-design/SKILL.md CLAUDE.md` and read each hit.
- [ ] **Step 4: Check the links, then commit.**
  - Run a loop over every `](…#anchor)` link in the skill and `CLAUDE.md` that checks the target file has the matching heading. Expected: no misses.
  - Commit: `git add src/components/GUIDELINES.md .claude/skills/component-design/SKILL.md CLAUDE.md docs/superpowers/plans/2026-12-06-screens-architecture.md && git commit -m "Cover screens and local components in the guidelines"`

### Task 4: Review and PR

- [ ] **Step 1:** A fresh whole-branch review covering only the commits after `02f9263`, against the spec and this Review Focus.
- [ ] **Step 2:** Push, and update PR #5's title ("Component, screen and architecture guidelines") and body.
