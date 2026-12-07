# Screens and architecture: design

Approved 2026-12-06. This follows on from `2026-12-06-component-guidelines-design.md` and goes on the same branch (PR #5).

## Intent

The user wants a codebase that separates what is **this app** from what is **reusable**. They also want the code's structure to show how the app is put together. Concretely:

- **Navigation:** the folders mirror the app's navigation.
- **Screens:** they orchestrate. They hold and derive state and talk to stores, services and navigation, then pass data and handlers down to mostly dumb components.
- **Complexity has to pay for itself.** Patterns such as view-model hooks and promoting a component are applied when a screen or component needs them, in the same way each time. They are not applied to everything up front.

The audience is again mainly the AI agent that writes the code. The decisions are also recorded for humans in `docs/`, like THEMING.md and UX.md.

## Decisions (user's, as discussed)

1. **The app/reusable rule:** `src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app. Expo's default `src/app/` stays. The user rejected a custom router root, because Expo calls it unsupported and other tools assume `app/` or `src/app/`.
2. **`src/app/` mirrors the navigation.** A screen reachable from several sections belongs to the navigator that contains them all. PostDetails is a screen in the root stack, pushed over the drawer (UX §2 decided on a drawer). This was chosen over Expo's shared routes, which would mean a duplicate route per section and ambiguous cold deep links.
3. **`src/screens/` mirrors `src/app/` folder for folder.**
   - Navigator levels keep their route names, with group parentheses dropped.
   - Each screen gets its own PascalCase folder: `src/screens/main/Feed/FeedScreen.tsx`, `src/screens/post/PostDetails/PostDetailsScreen.tsx`.
   - Each route file is a one-line re-export.
   - A screen's folder holds its local `components/`, `hooks/` and `utils/` as needed.
4. **Layers: client → service → screen → components.**
   - The client does HTTP. It hides the library used (axios, fetch, GraphQL) and turns every failure into one app error type.
   - Services are specific to an API (`fetchPosts`, `favoritePost`). They **receive the client** rather than import it.
   - Screens call services and pass handlers down.
   - Each layer names things by its own purpose:
     - props are `onX`
     - screen handlers are `handleX`
     - services are verb-noun in camelCase
   - Example: the heart's `onPress` → the screen's `handleFavoritePost` → `favoritePost(id)` → `client.post('/favorites')`.
5. **Screens orchestrate.**
   - **They own:** route params, store reads, service calls, navigation, derived state, and the UX §7 states (loading, error with retry, empty, offline).
   - **Soft MVVM:** the logic stays in the screen file until it gets complex or cluttered. Then it moves into a view-model hook (`useFeedScreen`), and is broken down further as needed.
6. **Shared and local components.**
   - **Shared** (`src/components/`) are built for reuse and customisation, and all of GUIDELINES.md applies.
   - **Local** components sit in nested `components/` folders next to what uses them, and are built to keep that code organised:
     - single responsibility and dependency inversion still apply
     - the props-extend-and-spread pattern is optional
     - domain props are fine
   - A piece used by two siblings moves to their nearest common parent.
   - A piece needed in two screens is promoted to `src/components/` and rewritten as generic, following the shared rules.
   - Components are dumb by default and keep state only with a reason.
   - Hooks split into local and shared the same way.

## Files

- **`docs/ARCHITECTURE.md`** (new): decisions 1–5 with their reasons and the options rejected, written like THEMING.md (sections marked "Decided").
- **`src/screens/GUIDELINES.md`** (new, for the agent): how to build a screen (3, 5): folder and route file, responsibilities, handler naming, when to extract a view-model hook, and testing a screen with a fake service.
- **`src/components/GUIDELINES.md`** (updated): a "Shared and local components" section saying which rules apply to each, plus nesting and promotion (6).
- **`.claude/skills/component-design/SKILL.md`** (updated): its trigger and checklist cover screens as well; it points to both guideline files.
- **`CLAUDE.md`** (updated): the rule in 1, the layers, and pointers.

## Non-goals

- The client and services in detail.
- The caching or server-state layer.
- Building any screens. Moving the existing `src/app/index.tsx` into `src/screens/` waits for the first real screen.
- Lint enforcement, which was deferred earlier.

## Left to the builder

- The wording.
- Examples: they use this app's screens (Feed, Favorites, PostDetails) and are typechecked in a scratch probe, as before.
