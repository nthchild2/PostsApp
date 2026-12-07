# Testing strategy

**Status:** approved 2026-12-07 ("Approve, rename"), including renaming the required check to "Checks". Scope agreed in conversation on 2026-12-07: the logic layers, view-model hooks and one behaviour test per screen, as suggested; presentational components "more as a spec file" than behaviour tests.

**Why:** testing was deferred until we'd decided what is worth testing. The code was structured to be easy to test (services receive their client, query definitions are plain objects, screen logic lives in view-model hooks). The goal now is tests that catch real regressions and document intent, not a suite that pins implementation details and adds noise to every change.

## Goals

- A failing test means a user-visible behaviour or a documented contract broke.
- Refactoring a component's internals or styles doesn't break tests.
- Each layer is tested once, at the cheapest level that proves it.
- Tests run on every PR as part of the required check.

## Non-goals

- Coverage targets.
- Snapshot tests.
- End-to-end tests on a device (Maestro comes later; see Limits).

## Anti-goals

- Tests that assert style values, token values or component tree shape.
- Mocking our own modules to test another of our modules in isolation. Only the network is faked.
- A test per file because the file exists.

## What gets tested, and how

Only the network is faked: a **fake client** (the `Client` type's one method, `get`) backed by an in-memory copy of the API's data. Everything above it is real: the service, `postsQueries`, the app's `queryClient` with its retry and reconnect rules, the favorites store, the hooks and the screens.

| Layer | What the tests prove | How |
|---|---|---|
| **Client** (`toAppError`) | Each failure maps to the right `AppError` kind: timeout, no response (offline), cancelled, 404, 5xx, other status, non-Axios error, and an `AppError` passes through unchanged. | Plain unit tests on hand-built Axios errors. |
| **Service** (`createPostsService`) | The requests it makes: paging params, `q` only for a non-empty search, no request for an empty ID list. | Fake client that records calls. |
| **Queries** (`postsQueries`, `countByPost`) | The Feed stops paging at a short page; each search is its own list; `byIds` sends no request when the cache already holds every post, and the same IDs in any order share one entry; `detail` shows the Feed's copy while it loads; `countByPost` leaves out posts with no comments. | The app's `queryClient`, cleared between tests, and the fake client. |
| **Cache rules** (`queryClient`) | A missing post isn't retried; an offline failure isn't retried while the device is offline, and is retried while it reports a connection; other failures retry twice; coming back online refetches a failed query. | `onlineManager.setOnline` and Jest's fake timers for the backoff. |
| **Favorites store** | Toggle adds and removes, keeping the order favorited; the IDs are saved and restored across a restart. | The store with the AsyncStorage mock already in `jest.setup.js`. |
| **View-model hooks** (`useFeedScreen`, `useFavoritesScreen`, `usePostDetailsScreen`) | What each screen can show and do: loading, data, empty, each error state, searching, loading more, refreshing, favoriting. | `renderHook` with the app's providers and the fake client. |
| **Screens** (Feed, Favorites, Post details) | One test each: the main path a user takes works when everything is wired together (e.g. the Feed loads posts and favoriting one shows it as favorited). | Rendered with Expo Router's testing helpers and the fake client. |
| **Components** | Their contract, written as a spec (below). | React Native Testing Library. |

### Components: tests as specs

A component's test file reads as its documented contract, not as an exploration of its behaviour. Each one covers, where it applies:

- **Renders:** what it shows for its required props (label, title, text).
- **Variants:** each variant or size renders, named after the variant. Not how it looks.
- **Accessibility:** role, label, and state (disabled, selected).
- **Interaction it promises:** `onPress` fires; a disabled Button or IconButton doesn't fire; SearchField's clear button empties the field.
- **Defaults, not locks:** a caller's props override the component's defaults (e.g. an accessibility label or `hitSlop` passed in wins).

In scope: Badge, Button, EmptyState, Icon, IconButton, SearchField, Text, PostCard, CommentRow, ListFooter, PinnedPostBar.
Left out: GlassPanel and MeshBackground (decorative, nothing to promise), the skeletons (visual only), DrawerContent (covered by the screen tests).

## Not tested

- Route files in `src/app/`: one-line re-exports.
- The component gallery (Showcase): a development tool.
- Animations (`useCollapsingPost`, skeleton shimmer, press feedback): checked by eye on device.
- Styles and tokens: `tokens:check` already guards the tokens.
- `useDebouncedValue` and `useDelayedFlag` on their own: covered through the hooks that use them.

## Conventions

- Test files sit next to the file they test: `Button.test.tsx` beside `Button.tsx`.
- Shared test code lives in a top-level `test/` folder, outside `src/`: the fake client, its data (a small hand-written set of posts and comments, sized so the Feed has two full pages and a short one), and a render helper with the app's providers. Nothing in `src/` imports it.
- Test names are sentences about behaviour ("stops paging at a short page"), so a failure reads as what broke.
- Queries in screen and component tests go through what a user perceives: text, role and accessibility label. No test IDs unless nothing else identifies the element.

## CI

- `npm test` runs in the required check on every PR.
- `passWithNoTests` comes out of `jest.config.js`, so a misconfigured run that finds no tests fails.
- The required check is named "Lint, typecheck and tokens", and both rulesets require it by that name. Decided: rename the job to **"Checks"**, so the name never has to change again, and update both rulesets to require it in the same change (approved).

## Docs

- New `docs/TESTING.md`, published on the docs site: what is tested at each layer and why, what isn't, the component spec format, conventions, how to run the tests.
- Both GUIDELINES "Testing" sections: replace "Deferred" with the rules that apply there, linking to `docs/TESTING.md`.
- `docs/WORKFLOW.md`: §2's "Testing is deferred" line and the §8 bullet, now that tests are in the required check; §8 gains Maestro end-to-end tests.
- README "Tests": rewritten to say what is tested and why, and what deliberately isn't.

## Approaches considered

| Decision | Options | Chosen and why |
|---|---|---|
| What to fake | The client; Axios's adapter; `jest.mock` of each service function | The client: it's the seam the architecture already provides ("a fake only has to provide these methods"), and everything above it runs for real. Faking Axios would test Axios; mocking service functions would skip the query and cache logic, which is where the bugs are. |
| How screens get the fake | `jest.mock` the module that creates `postsService`, returning `createPostsService(fakeClient)`; a provider at the app root | `jest.mock` of that one module, as ARCHITECTURE §4 already anticipates. A provider would exist only for tests. |
| Component tests | Behaviour tests; specs of the contract; none | Specs, as you asked: cheap to write and read, they document the API, and they catch the regressions that matter for a shared component (a lost label, a disabled button that still fires). |

## Delivery

Three PRs, each green on its own:

1. Test setup (`test/` folder, CI step, `jest.config.js`), the client, service, queries, cache rules and favorites store, and all the docs above.
2. View-model hooks and the three screen tests.
3. Component specs.

## Builder's calls

- Whether `expo-network` needs a manual mock depends on what `jest-expo` provides; mock it in `jest.setup.js` only if it doesn't.
- The exact list of states each hook test covers comes from reading the hook; every state the screen renders gets a case.
- Fake data is typed with the app's `Post` and `Comment` types, so a type change breaks the fake at compile time.

## Limits

- `createClient`'s query-string format (`id=1&id=3`, which Favorites depends on) isn't covered: the client doesn't expose its Axios instance, and the fake replaces it. Maestro end-to-end tests, later, cover the real network.
- Animations and visual regressions stay manual.
