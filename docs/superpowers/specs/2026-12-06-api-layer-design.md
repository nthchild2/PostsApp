# API layer: client, posts service and queries

**Status:** built for review 2026-12-06. The user chose the approach ("Let's go with the middle ground and I'll review") and asked for the files directly ("Build the files and I'll review them").

**Why:** the Feed, Favorites and Post details screens need posts and comments from JSONPlaceholder. The requirements say "Axios for networking", TanStack Query for server state and REST only. ARCHITECTURE §4 leaves open how the client and services work, and whether screens reach them through a caching layer. This design settles both.

## Goals
- Axios appears in one file. Every failure reaches screens as one app error type that says what went wrong.
- One posts service that receives the client, as ARCHITECTURE §4 requires, plus one ready-made instance the app uses.
- Query keys and fetch settings are written once, so every screen that shows posts or comments shares one cache.
- Screens call TanStack's hooks themselves. There's no custom hook layer.

## Non-goals
- **Tests:** deferred.
- **Refetching on reconnect:** needs NetInfo, a new native dependency.
- **Keeping the cache across launches:** this is TanStack's AsyncStorage persister.
- **Writes (mutations):** JSONPlaceholder is read-only, and favorites live in Zustand.
- **Search:** designed with the Feed screen, because it decides whether to search on the server (`?q=`) or filter loaded pages.

## Anti-goals
- A screen or component imports Axios, a URL or an endpoint path.
- A screen writes a query key inline. Two spellings of one key make two caches and fetch twice.

## Approaches considered
| Approach | Trade-off |
|---|---|
| **Query definitions in the service folder; screens call `useQuery` / `useInfiniteQuery` (chosen)** | Keys live in one place and there's no custom hook layer. Screens import TanStack, so they know a cache exists, but not how data is fetched. |
| Custom hooks (`usePosts`) in the service folder | Screens never see TanStack, but it adds a hook layer the user doesn't want. A screen's own logic already moves into a view-model hook when it grows (ARCHITECTURE §5). |
| Screens write their own queries | No shared definitions; key typos and differing page sizes split the cache. |
| Services injected through a provider at the app root | Swapping in fakes needs no module mocking, but that's a whole provider to hand over one service. Tests are deferred, and `jest.mock` covers the case when they come. |

## Design

```
src/
  client/
    client.ts         createClient({ baseURL, timeout? }): Client
    AppError.ts       AppError and how Axios failures map to it
    index.ts
  services/
    queryClient.ts    the app's QueryClient: retry and staleness defaults, app-focus refetch
    posts/
      types.ts        Post, Comment
      postsService.ts createPostsService(client) and postsService, the instance the app uses
      postsQueries.ts postsQueries: query definitions; countByPost helper
      index.ts
```

### Client (`src/client/`)
- `createClient({ baseURL, timeout = 10_000 })` returns `{ get<T>(path, params?): Promise<T> }`.
  - It's only a GET, because the API is read-only. Add other verbs when a service needs them.
  - Callers get the response body, never an Axios response.
- An interceptor turns every failure into `AppError`, an `Error` with `kind` and an optional `status`:
  | Failure | `kind` |
  |---|---|
  | No response (network down, DNS failure) | `offline` |
  | Timed out (`ECONNABORTED` / `ETIMEDOUT`) | `timeout` |
  | 404 | `notFound` |
  | 5xx | `server` |
  | Anything else | `unknown` |
- `Client` is the type `createClient` returns, so a fake only needs a `get`.

### Posts service (`src/services/posts/`)
- `types.ts` holds the JSONPlaceholder shapes:
  - `Post { userId, id, title, body }`
  - `Comment { postId, id, name, email, body }`
- `createPostsService(client)` returns:
  - `fetchPosts({ page, limit })`: `GET /posts?_page&_limit`
  - `fetchPost(id)`: `GET /posts/:id`
  - `fetchPostsByIds(ids)`: `GET /posts?id=1&id=5…`. Favorites needs posts the Feed may not have paged in yet.
  - `fetchAllComments()`: `GET /comments`. That's all 500 comments, fetched once so Feed doesn't send one request per post (ARCHITECTURE).
- `postsService = createPostsService(createClient({ baseURL: 'https://jsonplaceholder.typicode.com' }))`. The URL belongs to this service, because the service is what talks to that API.

### Queries (`postsQueries.ts`)
Plain objects built with TanStack's `queryOptions` / `infiniteQueryOptions` helpers. They contain no hooks.

| Definition | Key | Notes |
|---|---|---|
| `postsQueries.list()` | `['posts', 'list']` | Infinite. Starts at page 1, 10 posts per page. There's no next page when a page comes back with fewer than 10 posts. |
| `postsQueries.detail(id)` | `['posts', 'detail', id]` | Shows the post from the list cache as `placeholderData` while its own fetch runs, so opening details from the Feed is instant. |
| `postsQueries.byIds(ids)` | `['posts', 'byIds', sortedIds]` | Sorts and de-duplicates the IDs so the same favorites in any order share a cache entry. No IDs resolves to `[]` without a request (an empty filter would return every post). |
| `postsQueries.allComments()` | `['comments']` | Shared by Feed, Favorites and Post details. |

- `countByPost(comments): Record<number, number>` is a plain function.
- Screens derive from `allComments()` with TanStack's `select` option:
  - Feed and Favorites: `select: countByPost`
  - Post details: `select: (c) => c.filter((x) => x.postId === id)`

  Either way, the app makes one comments request.

How a screen uses it:
```tsx
const posts = useInfiniteQuery(postsQueries.list());
const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });
```

### Query client (`src/services/queryClient.ts`) and root layout
- **Retry:** up to 2 retries, none for `notFound`.
- **`staleTime`:** 5 minutes. JSONPlaceholder's data never changes, and pull to refresh fetches regardless.
- **Refetch on focus:** TanStack's `focusManager` is wired to React Native's `AppState`, so data refreshes when the app returns to the foreground. This is TanStack's documented React Native setup and needs no new dependency.
- **Root layout:** `src/app/_layout.tsx` wraps the `Stack` in `QueryClientProvider`.

### Docs
- **ARCHITECTURE §4:** replace "Open" with this decision: query definitions next to the service, and screens call the hooks.
- **ARCHITECTURE §1:** `src/hooks/` stays as the home for shared hooks; it isn't needed for data.
- **On the tools:** ARCHITECTURE §4 records that the assignment requires Axios, TanStack Query and Zustand, that we wouldn't have chosen them, and where they overlap (user, 2026-12-06).
- **CLAUDE.md:** add a line: screens get server data through `postsQueries`, never by writing query keys.

### Dependencies
`axios` and `@tanstack/react-query`, both installed with `npx expo install` as runtime dependencies.

## Left to the builder
- How the interceptor tells a timeout from no response, depending on the Axios version's error codes.
- Whether `fetchPostsByIds` builds repeated `id` params with Axios's `paramsSerializer` or by hand. Check that JSONPlaceholder honours repeated `id` (json-server does).
- File-level JSDoc and export names inside `index.ts`.
