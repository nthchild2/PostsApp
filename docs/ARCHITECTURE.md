# Architecture

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/ARCHITECTURE/). <!-- repo-only -->

How the code is organized: what belongs to this app and what is reusable, how folders follow the navigation, and how data and actions move between layers.

The rules for building things live next to the code: [`src/components/GUIDELINES.md`](../src/components/GUIDELINES.md) for components and [`src/screens/GUIDELINES.md`](../src/screens/GUIDELINES.md) for screens. This document records the decisions behind them.

---

## 1. This app vs reusable code

**`src/app/` and `src/screens/` are this app; everything else in `src/` could be lifted into another app.**

```
src/
  app/          navigation tree (Expo Router): thin route files that mirror the navigation
  screens/      app-specific: screens and their local components and hooks, mirroring app/
  components/   ┐
  services/     │
  client/       │ reusable, app-agnostic
  stores/       │
  hooks/        │
  theme/        ┘
```

**Why:** code that doesn't know which app it's in can be reused, changed and tested on its own. Putting this app's specifics in two clearly named places keeps them from leaking into the rest.

**Options considered:**

| Option | Why not |
|---|---|
| Routes in a custom folder (`src/app/navigation`) via the Expo Router `root` setting | Expo calls a custom root unsupported and won't take bug reports for it. Other tools, typed routes and AI agents assume routes live in `src/app/`. The gain is a folder name. |
| Top-level `app/` and `screens/`, with `src/` only for reusable code | Matches the idea most literally, but works against Expo's default `src/` layout and moves existing code and path aliases. |

## 2. Navigation structure

**`src/app/` mirrors the app's navigation.** Each navigator is a folder with a `_layout.tsx`, and each screen is a route file inside the navigator that shows it.

**A screen reachable from several sections belongs to the navigator that contains them all.** Post details opens from both the feed and favorites, so it sits in the root stack and is pushed over the drawer (UX §2):

```
src/app/
  _layout.tsx        root Stack
  (main)/
    _layout.tsx      Drawer
    index.tsx        Feed
    favorites.tsx    Favorites
    showcase.tsx     Components: the gallery of shared components
  post/[id].tsx      Post details, pushed over the drawer
```

**Why:**
- The post has one route and one URL, so a deep link can only open one thing.
- Details covers the drawer, which is usual for a details screen.
- The folders show how the app navigates.

**Options considered:**

| Option | Why not |
|---|---|
| Expo Router "shared routes": a copy of `post/[id]` inside each section's group | Keeps each section's chrome and back history. But it duplicates the route per section, and a cold deep link opens whichever group sorts first alphabetically, so one URL can show different screens. Worth it only if details must keep the section's tab bar. |

## 3. Screens mirror the routes

**`src/screens/` mirrors `src/app/` folder for folder**, so a route's screen is always in the same place:

- Navigator levels keep their route names; groups drop their parentheses (`(main)` → `main`).
- Dynamic segments aren't folders. Each screen gets its own PascalCase folder named after the screen.
- Each route file is a one-line re-export of its screen.

| Route | Screen |
|---|---|
| `src/app/(main)/index.tsx` | `src/screens/main/Feed/FeedScreen.tsx` |
| `src/app/(main)/favorites.tsx` | `src/screens/main/Favorites/FavoritesScreen.tsx` |
| `src/app/(main)/showcase.tsx` | `src/screens/main/Showcase/ShowcaseScreen.tsx` |
| `src/app/post/[id].tsx` | `src/screens/post/PostDetails/PostDetailsScreen.tsx` |

**Why:** Expo Router treats every file in `src/app/` as a route, so a screen's local components and hooks can't live there. A parallel tree keeps them next to their screen, and the mirroring means nobody has to search for a screen.

## 4. Layers

**Code is layered client → service → screen → components.** Each layer knows only the one below it.

- **Client:** makes HTTP requests. It hides the library (Axios, `fetch`, GraphQL), interceptors and headers, and turns every failure into one app error type.
- **Service:** speaks to one API (`fetchPosts`, `fetchPost`, `fetchPostsByIds`, `fetchAllComments`). It **receives the client** rather than importing it, so a test can hand it a fake.
- **Screen:** reads server data through the service's query definitions and passes data and handlers down.
- **Components:** call the handlers they are given.

Each layer names things by its own purpose, not by what happens underneath:

```
Button             onPress                      a press happened
PostDetailsScreen  handleRetry()                the user asked to try again
postsService       fetchPost(id)                ask the API for the post
client             get('/posts/1')              an HTTP request
```

Props are `onX`, screen handlers are `handleX`, and services are verb-noun in camelCase.

**Why:** swapping Axios for `fetch`, adding an interceptor or changing an endpoint touches one layer. Screens and components never know how data is fetched, so they can be tested with fakes.

**Options considered:**

| Option | Why not |
|---|---|
| Screens or components calling Axios or `fetch` directly | Every screen depends on the HTTP library and the endpoints; changing either means editing screens, and tests need network mocks. |

### Server data

**Screens reach the API through query definitions kept next to the service, and call TanStack Query's hooks themselves.**

```
src/client/              createClient({ baseURL }): the only code that knows about Axios; AppError
src/services/queryClient.ts   the app's cache: retries, staleness, refetch when the app or the connection returns
src/services/posts/      createPostsService(client), postsService, postsQueries, types
```

- **Client:** `get(path, params)` resolves with the response body. Every failure becomes an `AppError` whose `kind` is `offline`, `timeout`, `notFound`, `server` or `unknown`, so a screen knows which state to show.
- **Service:** `createPostsService(client)` receives the client. `postsService` is the one instance the app uses, built with JSONPlaceholder's URL.
- **Queries:** `postsQueries.list(query)`, `detail(id)`, `byIds(ids)` and `allComments()` are plain option objects holding each query key and fetch function. A screen writes `useInfiniteQuery(postsQueries.list(query))` and never writes a key itself, so screens showing the same data share one cache.
- **Search** runs on the server: `list(query)` sends JSONPlaceholder's full-text `q`, paged like the plain feed, and each search is its own cached list (`''` is the plain feed).
- **Reusing the cache:** `detail(id)` and `byIds(ids)` first look for the posts in every list, favorites list and opened post already cached. `byIds` sends no request when it finds them all, so unfavoriting never refetches, and Favorites opens offline when every favorited post is already cached, for example after the Feed has shown them.
- **Comment counts:** all comments are fetched once and derived per screen with `select` (`countByPost`, or one post's comments). The whole app makes one comments request.
- **Cache defaults:** data stays fresh for 5 minutes. Failed requests are retried twice, except `notFound` (never) and `offline`. An `offline` failure isn't retried while the device reports no connection, so the offline state shows at once; while it reports one, it's retried up to 4 times, because Android reports "connected" a few seconds before requests get through. Stale or failed data refetches when the app returns to the foreground or the connection comes back (the device's network state comes from `expo-network`). Queries run even while offline (`networkMode: 'always'`), so they fail with an `offline` error the screen can show, rather than pausing behind skeletons. That setting turns off TanStack's refetch on reconnect by default, so `refetchOnReconnect` is set explicitly.

**Why:** keys and fetch settings are written once, and there's no custom hook layer between screens and TanStack. A screen whose logic grows moves it into a view-model hook (§5), not into a shared data-hook layer.

The assignment requires Expo Router, TanStack Query, Zustand and Axios. Their roles, reach and trade-offs: [§7](#7-required-libraries).

**Options considered:**

| Option | Why not |
|---|---|
| Custom hooks (`usePosts`) in the service folder | Screens never see TanStack, but it adds a hook layer the app doesn't need. |
| Each screen writes its own queries | A typo or a different page size in a key splits the cache and fetches twice. |
| Services handed to screens through a provider at the app root | Fakes need no module mocking, but it's a whole provider for one service, used only by tests. [TESTING.md](TESTING.md) specifies replacing the module that creates `postsService` with `jest.mock`, returning `createPostsService(fakeClient)`. |

### Client state

**What the user chooses lives in small Zustand stores, persisted on the device with AsyncStorage.** Server data stays in TanStack Query.

- **Favorites** (`src/stores/favorites/`): the favorited post IDs, in the order they were favorited.
- **Theme preferences** (`src/theme/store.ts`): the chosen theme and the light/dark preference.

### Design values

**Components get every color, size and font from the theme, never from literals.** Themes are written as W3C design tokens (DTCG) in `tokens/`, compiled at build time into typed objects in `src/theme/generated/`, and read through `useTheme()` and `createStyles`. Metro runs the build when it starts and whenever a token file changes, through the [`dtcg-react-native`](https://github.com/nthchild2/dtcg-react-native#readme) dev dependency; `npm run tokens:check` fails if the committed output is stale. Light and dark are modes within a theme. Details: [THEMING.md](THEMING.md).

## 5. Screens orchestrate

**A screen is the orchestrator for its part of the app**, like a container in the old container/component split. It:

- reads route params
- reads slices of stores, and derives and organizes state
- calls services and navigates
- renders the loading, error, empty and offline states (UX §7)
- passes data and handlers down: primitives to shared components, domain objects allowed for local ones

**Components stay dumb by default.** They get state passed in, and keep their own state only when there's a reason (an open/closed toggle, an input's text before it's submitted).

**Soft MVVM: complexity has to pay for itself.**
- A screen's logic lives in the screen file while it's small: a few handlers, one or two data sources.
- When it gets complex or cluttered, it moves into a view-model hook that returns what the view needs, and is broken down further as needed. Feed, Favorites and Post details have reached that point (`useFeedScreen`, `useFavoritesScreen`, `usePostDetailsScreen`). The component gallery's `useShowcaseScreen` holds the state of its live samples (the search text and the sample card's heart) and the drawer button, so its long layout file stays layout only.
- Hooks follow the same split as components: local hooks for encapsulation, shared ones in `src/hooks/` for reuse.

**Why:** a fixed shape for every screen adds files that simple screens don't need. Applying the same pattern when it's needed keeps screens consistent without making them heavier.

**Options considered:**

| Option | Why not |
|---|---|
| A view-model hook for every screen | Predictable, but two files per screen even when the logic is three lines. |
| No view-model hooks | Large screens end up mixing logic and layout, and the logic can only be tested by rendering. |

## 6. Testing

The test design builds on these seams (services receive their client, query definitions are plain objects, screen logic lives in view-model hooks): [TESTING.md](TESTING.md).

## 7. Required libraries

The assignment requires four libraries. Axios and Zustand are each confined to one layer; the table gives each library's reach.

| Library | Role here | Trade-off, and the alternative |
|---|---|---|
| **Expo Router** | File-based navigation: the route tree in `src/app/` (§2), typed routes and deep links. | None: it is Expo's own router. |
| **TanStack Query** | The cache of server data: `queryClient` and the posts query definitions, called from screens and view-model hooks (§4). | A good fit for server state. Its cost is placement: it has to sit between screens and data, so either screens import it or the app adds a layer of data hooks to hide it. Screens import it here, which lets a caching detail into screens. |
| **Axios** | The HTTP client, inside `src/client/` only. | React Native's built-in `fetch`. `QueryClient` never makes a request itself: it caches whatever a function returns, and `fetch` could be that function. Axios adds a dependency for a few conveniences (timeouts, interceptors, errors on 4xx/5xx) that take a few lines with `fetch`. |
| **Zustand** | Client state: favorites and theme preferences, persisted with AsyncStorage. | It overlaps with TanStack Query: both are stores the UI reads and re-renders from, so the app holds state in two places, split by where it came from: the server (TanStack) or the user (Zustand). |
