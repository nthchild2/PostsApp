# Testing

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/TESTING/). <!-- repo-only -->

What is tested at each layer and why, what isn't, how component tests are written, and how the tests run. Every layer is covered: the client's error mapping, the posts service, the query definitions, the cache's retry and reconnect rules, the favorites store, the view-model hooks, the main path through each screen and each component's contract. What testing could add next is in [FOLLOW-UPS.md](FOLLOW-UPS.md#testing).

The architecture is built for it: services receive their client, query definitions are plain objects, and screen logic lives in view-model hooks ([ARCHITECTURE.md](ARCHITECTURE.md)).

---

## Principles

**Goals:**
- A failing test means a user-visible behavior or a documented contract broke.
- Refactoring a component's internals or styles doesn't break tests.
- Each layer is tested once, at the cheapest level that proves it.
- Tests run on every PR as part of the required check.

**Not aimed for:** coverage targets, snapshot tests, end-to-end tests on a device.

**Avoided:**
- Tests that assert style values, token values or component tree shape.
- Mocking the app's own modules to test another of its modules in isolation.
- A test per file because the file exists.

## What is tested at each layer

**Only the network is faked.** A **fake client** implements the `Client` type's one method, `get`, backed by an in-memory copy of the API's data. Everything above it is real: the service, `postsQueries`, the app's `queryClient` with its retry and reconnect rules, the favorites store, the hooks and the screens.

| Layer | What the tests prove | How |
|---|---|---|
| **Client** (`toAppError`) | Each failure maps to the right `AppError` kind: timeout, no response (offline), canceled, 404, 5xx, other status, non-Axios error; an `AppError` passes through unchanged. | Plain unit tests on hand-built Axios errors. |
| **Service** (`createPostsService`) | The requests it makes: paging params, `q` only for a non-empty search, no request for an empty ID list. | A fake client that records calls. |
| **Queries** (`postsQueries`, `countByPost`) | The Feed stops paging at a short page; each search is its own list; `byIds` sends no request when the cache already holds every post, and the same IDs in any order share one entry; `detail` shows the Feed's copy while it loads; `countByPost` leaves out posts with no comments. | The app's `queryClient`, cleared between tests, and the fake client. |
| **Cache rules** (`queryClient`) | A missing post isn't retried; an offline failure isn't retried while the device is offline, and is retried while it reports a connection; other failures retry twice; coming back online refetches a failed query. | `onlineManager.setOnline` and Jest's fake timers for the backoff. |
| **Favorites store** | Toggle adds and removes, keeping the order favorited; the IDs are saved and restored across a restart. | The store with the AsyncStorage mock in `jest.setup.js`. |
| **View-model hooks** (`useFeedScreen`, `useFavoritesScreen`, `usePostDetailsScreen`) | What each screen can show and do: loading, data, empty, each error state, searching, loading more, refreshing, favoriting. Every state the screen renders gets a case. Each hook runs as a route in Expo Router's test router, with the app's `queryClient` and the fake client, so navigation is real and checked by pathname. |
| **Screens** (Feed, Favorites, Post details) | One test each: the main path a user takes works when everything is wired together (for example, the Feed loads posts and favoriting one shows it as favorited). The app's real routes and layouts (`src/app`), rendered with Expo Router's `renderRouter` and the fake client. |
| **Components** | Their contract, written as a spec (below). | React Native Testing Library. |

## Components as specs

A component's test file reads as its documented contract, not as an exploration of its behavior. Each one covers, where it applies:

- **Renders:** what it shows for its required props (label, title, text).
- **Variants:** each variant or size renders, named after the variant. Not how it looks.
- **Accessibility:** role, label and state (disabled, selected).
- **Interaction it promises:** `onPress` fires; a disabled Button or IconButton doesn't fire; SearchField's clear button empties the field.
- **Defaults, not locks:** a caller's props override the component's defaults (for example, an accessibility label or `hitSlop` passed in wins).

In scope: Badge, Button, EmptyState, Icon, IconButton, SearchField, Text, PostCard, CommentRow, ListFooter, PinnedPostBar.

Out of scope: GlassPanel and MeshBackground (decorative, nothing to promise), the skeletons (visual only), DrawerContent (covered by the screen tests).

## What isn't tested, and why

| Not tested | Why |
|---|---|
| Route files in `src/app/` | One-line re-exports of screens. |
| The component gallery (Showcase) | A development aid, not a user feature. |
| Animations (`useCollapsingPost`, skeleton shimmer, press feedback) | Checked by eye on a device. |
| Styles and tokens | `tokens:check` already guards the tokens; style assertions would break on every visual change. |
| `useDebouncedValue` and `useDelayedFlag` on their own | Covered through the hooks that use them. |

## Conventions

- Test files sit next to the file they test: `Button.test.tsx` beside `Button.tsx`.
- Shared test code lives in a top-level `test/` folder, outside `src/`: the fake client, its data and a render helper with the app's providers. Only test files may import it; ESLint rejects an import of it from app code.
- The fake data is a small hand-written set of posts and comments, sized so the Feed has two full pages and a short one. It is typed with the app's `Post` and `Comment` types, so a type change breaks the fake at compile time.
- Test names are sentences about behavior ("stops paging at a short page"), so a failure reads as what broke.
- Screen and component tests find elements the way a user perceives them: text, role and accessibility label. Test IDs only when nothing else identifies the element.
- A post card's heart is hidden from screen readers, since the card's own accessibility action does the same job. A sighted user still taps it, so screen tests find it with `includeHiddenElements`.
- Expo Router's `renderRouter` turns on Jest's fake timers, and TanStack Query delivers its updates on a timer. Tests wait with `waitFor` or advance the clock (`jest.advanceTimersByTimeAsync`), never with a real `setTimeout`.
- Offline cases go through `goOffline()` in `test/network.ts`, which makes the device itself report offline: the app reads the network state again whenever it mounts.

## How tests run

- **`npm test`** runs Jest with the `jest-expo` preset and Reanimated's Jest resolver, which loads the Jest-ready builds of Reanimated and Worklets so the drawer renders. It runs `tokens:check` first (`pretest`).
- **Pre-push hook:** `npm run typecheck && npm test` ([WORKFLOW §5](WORKFLOW.md#git-hooks)).
- **CI:** the required **Checks** job runs `npx jest --ci` on every PR into `develop` or `main`, after formatting, lint, typecheck and the tokens check (`.github/workflows/checks.yml`).

## Decisions

| Decision | Options considered | Chosen, and why |
|---|---|---|
| What to fake | The client; Axios's adapter; `jest.mock` of each service function | **The client.** It is the seam the architecture already provides (a fake only has to provide `get`), and everything above it runs for real. Faking Axios would test Axios; mocking service functions would skip the query and cache logic, which is where the bugs are. |
| How screens get the fake | `jest.mock` of the module that creates `postsService`, returning `createPostsService(fakeClient)`; a provider at the app root | **`jest.mock` of that one module.** A provider would exist only for tests ([ARCHITECTURE §4](ARCHITECTURE.md#server-data)). |
| Component tests | Behavior tests; specs of the contract; none | **Specs.** Cheap to write and read, they document the API, and they catch the regressions that matter for a shared component: a lost label, a disabled button that still fires. |

## Limits

- `createClient`'s query-string format (`id=1&id=3`, which Favorites depends on) isn't covered: the client doesn't expose its Axios instance, and the fake replaces it. Only a test against the real network would cover it.
- Animations and visual regressions are checked by hand.
