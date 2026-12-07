# Feed and Favorites screens, with the drawer

**Status:** approved 2026-12-07 ("Plese make sure this is clear in the guides. Then build").

**Why:** these are the app's two list screens. The Feed lists every post and searches them; Favorites lists the posts the user favorited and filters them. Together they cover most of the assignment ("lists all the posts… title, body and count of comments… a search bar… favorite a post and filter them"). The drawer is how you get from one to the other (UX §2). Wireframes: [PostsApp Wireframes](https://www.figma.com/design/zfrvBbGYohyqwE4msFriB8/PostsApp-Wireframes?node-id=0-1), frames 1 (Feed), 2 (Drawer open), 4 (Favorites), 5 (Favorites empty), 6 (Feed loading), 7 (Search, no results) and 8 (Feed error).

## Decisions (user, 2026-12-07)
- **Feed search runs on the server, over every post** ("A, server search"). JSONPlaceholder's `?q=` matches text in any field and pages like the plain list (`?q=dolorem` returns 33 posts, 10 at a time). UX.md says the API has no search; that line is wrong and is corrected here.
- **The drawer comes with this work** ("Yes, build it now").
- **Favorites is in this work too, and a post you unfavorite there leaves the list right away, with no undo.** This settles UX §5's open item.
- **Each screen draws its own header** ("Yes, go with A"). The drawer's built-in header is off. Each screen composes its header from `IconButton`, `Text` and `SearchField` and keeps its search text in its own state.

## Goals
- **Feed:**
  - Pages of 10 posts that load as you scroll, with pull to refresh.
  - Search in the header that waits for typing to pause, searches on the server and pages the same way.
  - Each card shows its comment count and favorite state.
- **Favorites:**
  - The favorited posts, newest favorite first.
  - A search row that filters them on the phone.
  - Hearts that remove a post from the list right away.
- **Every state handled (UX §7):**
  - First load: skeleton cards.
  - Next page: a small "Loading more" footer.
  - Empty, no results, error and offline: `EmptyState`.
- **The drawer opens from the Feed's menu button or by swiping from the left edge.** It holds the app name, a subtitle and "Favorite posts" with a count badge.

## Non-goals
- **Post details.** Tapping a card does nothing until that screen exists (see "Card tap" below).
- **The drawer's later items** (theme switcher, settings, about). The wireframe's "Section label" and three "Drawer Item" rows aren't built.
- **Refetching when the connection comes back.** That needs NetInfo, as already ruled out in the API layer design.
- **Undo after unfavoriting.**
- **Tests** (deferred).

## Anti-goals
- A search result list that changes as you scroll, because it only covered posts loaded so far.
- Skeletons or a blank flash when a favorite is removed or a new search starts.
- A screen writing a query key or calling `postsService` directly. Screens use `postsQueries` (CLAUDE.md).
- A new dependency. Expo SDK 58 bundles the drawer in `expo-router` (`expo-router/drawer`), and its gesture and animation libraries are already installed. No native rebuild is needed.

## Approaches considered

**Search scope**
| Option | Trade-off |
|---|---|
| **Server search with `?q=`, paged (chosen)** | Complete, and it's the pattern a real feed uses. It's one request per search and doesn't work offline. |
| Filter only the loaded pages | Instant and works offline, but misses posts you haven't scrolled to, so results change as you scroll. |
| Fetch all 100 posts when searching, then filter | Complete and instant after one request, but search skips the paging the rest of the feed uses. |

**Header ownership**
| Option | Trade-off |
|---|---|
| **Each screen draws its own header (chosen)** | The search text is plain screen state, and both wireframes match exactly. Feed and Favorites lay out their headers differently, so they don't share a header component yet. |
| The search field in the navigator's header (`navigation.setOptions`) | Keeps the navigator header, but the search text has to be pushed into the header on every keystroke, on both screens. |

**Drawer timing**
| Option | Trade-off |
|---|---|
| **Now, with both screens (chosen)** | The routes land where they'll stay, and the drawer has a destination from day one. |
| Later | Less work now, but the routes move later and the Feed's menu button has nothing to open. |

## Design

### Files
```
src/app/
  _layout.tsx              root Stack: the (main) group, header off
  (main)/
    _layout.tsx            Drawer; custom drawer content; header off on both screens
    index.tsx              re-exports FeedScreen   (replaces src/app/index.tsx)
    favorites.tsx          re-exports FavoritesScreen
src/screens/main/
  Feed/
    FeedScreen.tsx
    hooks/useFeedScreen.ts
  Favorites/
    FavoritesScreen.tsx
    hooks/useFavoritesScreen.ts
  components/
    EmptyState/            new, shared by Feed and Favorites
    DrawerContent/         new; only the drawer uses it, see "Drawer"
    PostCard/  PostCardSkeleton/   exist
src/hooks/
  useDebouncedValue.ts     new; reusable, nothing app-specific
src/services/posts/        list() and fetchPosts take the search text
```
Each new component folder has an `index.ts` that follows the index-file rules.

### Data
- **`postsService.fetchPosts({ page, limit, query? })`** sends `q` only when `query` isn't empty.
- **`postsQueries.list(query = '')`:**
  - Key `['posts', 'list', query]`.
  - The plain feed is `query === ''`. Each search gets its own cached, paged list.
- **`findLoadedPost(id)`** (the placeholder for `detail`) looks through every `['posts', 'list', …]` entry. `queryClient.getQueriesData({ queryKey: ['posts', 'list'] })` matches all of them, so a post opened from search results is found too.
- **Comment counts** come from `useQuery({ ...postsQueries.allComments(), select: countByPost })` on both screens. That's one request, shared.
- **Favorites' posts** come from `postsQueries.byIds(ids)`. It gains `initialData`, built from posts already in the cache:
  - The cache it reads is every `['posts', 'list', …]` page, every other `['posts', 'byIds', …]` entry and every `['posts', 'detail', …]`.
  - If every ID is found there, those posts are the query's data and no request is sent. The app's 5-minute `staleTime` treats them as fresh.
  - If any ID is missing, it fetches.
  - **Why** (builder check, my call): without it, every unfavorite changes the key and refetches all the remaining favorites. Offline, that request fails and the whole list turns into the error screen. With `initialData`:
    - Unfavoriting never sends a request, because the smaller set is always in the previous entry.
    - Opening Favorites after favoriting from the Feed uses the Feed's pages, online or off.
  - **The screen** also uses `placeholderData: keepPreviousData`, for the one case that does fetch: favorites the cache doesn't hold, after a restart. It shows only posts whose ID is still in the store.
  - **Order:** the screen follows the store's `ids`, reversed so the newest favorite comes first.

### Feed screen
- **Header**, one row under the safe area (wireframe frame 1):
  - A menu `IconButton` opens the drawer (`navigation.openDrawer()` / `DrawerActions.openDrawer()`).
  - A `SearchField` fills the rest, placeholder "Search posts", controlled by `useState`.
- **Search:**
  - `useDebouncedValue(text, 300)`, trimmed, becomes the `query` passed to `postsQueries.list(query)`.
  - It uses `placeholderData: keepPreviousData`, so the current results stay on screen while the next search loads.
  - Clearing the field (× or deleting the text) goes back to the plain feed, whose cache is still warm.
- **List:**
  - A `FlatList` of `PostCard`s with `onEndReached` to fetch the next page, and `RefreshControl` to refetch.
  - Padding 20, gap 16 (wireframe).
  - `keyboardShouldPersistTaps="handled"`, and the keyboard closes on drag.
- **States, in this order:**
  1. **First load** (`isPending` and no data): four `PostCardSkeleton`s (frame 6).
  2. **Error with no data:** `EmptyState`. The copy depends on `error.kind`:
     - `offline`: icon `offline`, "You're offline", "Check your connection and try again.", **Try again**
     - anything else: icon `error`, "Couldn't load posts", one plain line on the cause, **Try again**
     - **Try again** calls `refetch`.
  3. **Search with no results** (`query !== ''` and zero posts): icon `search`, "No posts match "{query}"", **Clear search**, which empties the field (frame 7).
  4. **Otherwise the list.** Its footer:
     - a small `ActivityIndicator` with "Loading more" while the next page loads
     - "Couldn't load more" with **Try again** if the next page fails
     - nothing at the end
- **Card tap:** `onPress` is left off until Post details exists. The `post/[id]` route doesn't exist yet, and with typed routes `router.push('/post/1')` wouldn't typecheck.
- **Favoriting:** `isFavorite={ids.includes(post.id)}`, and `onToggleFavorite` calls the store's `toggle(post.id)`.

### Favorites screen
- **Header** (wireframe frame 4):
  - The first row has a back `IconButton` (`icon="back"`, label "Back") that returns to the Feed, and `Text` "Favorite posts" (variant `headline` or whichever matches the wireframe; the builder checks).
  - The second row is a `SearchField` with the placeholder "Search favorites".
- **Filter:** the text, trimmed and lower-cased, matches posts whose title or body contains it. It runs on the phone, with no debounce.
- **States:**
  1. **No favorites:** `EmptyState` with icon `favorite`, "No favorites yet", "Tap the heart on a post to save it here.", and **Browse posts**, which goes to the Feed (frame 5).
  2. **Loading with no data:** skeletons, one per favorite, at most four.
  3. **Error with no data:** the same copy as the Feed's.
  4. **No matches:** "No favorites match "{query}"" and **Clear search**.
  5. **Otherwise the list**, the same as the Feed's, without paging or pull to refresh.
- **Unfavoriting** removes the card right away. If that empties the list, the "No favorites yet" state shows.

### `EmptyState` (`src/screens/main/components/EmptyState/`)
- **Props:**
  - `icon: IconName`
  - `title: string`
  - `message: string`
  - `action?: { label: string; onPress: () => void }`
  - `actionProps?: Partial<ButtonProps>`
  - plus everything `View` accepts (`{...rest}` to the root, whose `style` merges last)
- **Layout** (wireframe symbol "Empty State"):
  - Centred column: the icon at `lg`, then `Text` variant `title`, then `Text` in `fgMuted`, then the `Button`.
  - Max width 310.
- **Accessibility:** the title is a header (`role="heading"`), so a screen reader can jump to it.

### Drawer (`src/app/(main)/_layout.tsx` and `DrawerContent`)
- **`<Drawer>`:**
  - `screenOptions={{ headerShown: false, swipeEdgeWidth }}`.
  - Drawer colours from the theme.
  - `drawerContent={(props) => <DrawerContent favoritesCount={count} isFavoritesActive={…} onPressFavorites={…} />}`.
  - The layout reads `count` with `useFavoritesStore((s) => s.ids.length)` and works out `isFavoritesActive` from the drawer's `state` prop. `onPressFavorites` calls `props.navigation.navigate('favorites')` and closes the drawer. It's the parent that renders the drawer menu, so it passes values and handlers down. Components don't import stores or the router in their own code, but they can be handed data and handlers (user, 2026-12-07; now spelled out in both GUIDELINES files).
- **`DrawerContent`** (wireframe frame 2):
  - The app name, a subtitle and a divider.
  - A "Favorite posts" row: a heart icon, the label and a count badge showing `favoritesCount`. It's hidden when the count is 0.
  - The row is active while `isFavoritesActive`, and tapping it calls `onPressFavorites`. `DrawerContent` never sees the store, `router` or `navigation`.
  - The builder takes the copy from the wireframe.
- **Location:** `DrawerContent` lives in `src/screens/main/components/`. It belongs to the `main` navigator, and that's the folder for `main`'s local pieces. UX.md says the drawer uses Expo Router's own item; the wireframe's row with a badge needs a custom row, so UX.md is updated to say so.
- **Back from Favorites:** `router.back()`. The drawer's default back behaviour returns to its first route, the Feed.

### Root layout
- The root `Stack` declares the `(main)` group with `headerShown: false`.
- `src/app/index.tsx` is deleted; `(main)/index.tsx` is the new `/`.

### Docs
- **UX.md:**
  - §3: close "search scope" (server search with `?q=`) and remove the "no search endpoint" sentence.
  - §5: close the undo item (no undo).
  - §7: close "How offline shows" (the error state with offline copy).
  - The intro: the drawer uses a custom content component.
- **`src/screens/GUIDELINES.md`:** the Feed example matches what's built (the `useFeedScreen` hook and `EmptyState` are real now).
- **ARCHITECTURE §1:** `src/hooks/` gets its first file.

## Left to the builder
- Exact copy where the wireframe has text: the drawer's app name and subtitle, the error line's wording per `kind`.
- The exact drawer swipe area and drawer width (wireframe: 300).
- Whether the `ActivityIndicator` uses the theme's `fgMuted`.
- JSDoc wording.
