# Post details screen

**Status:** approved 2026-12-07 ("Yes, build it"). Loading and search changes approved the same day ("Yes delayed skeleton", "Clear the list and show skeletons on each search. Same PR").

**Why:** the assignment asks to open a post and see its full text and its comments, and to favorite it from there (UX §4). Tapping a card in the Feed or Favorites did nothing until now.

## Decisions (user, 2026-12-07)
- **Layout:** a header with a back button, the title "Post" and the favorite heart on the right. Below it the full title (headline) and body, a divider, "Comments (N)", then one Comment Row per comment (name in bold, email muted and monospaced, body).
- **No spinners. Skeletons show only after 400ms of waiting.** The API is quick, so a skeleton that flashes for a moment looks worse than a short blank frame.
- **Search clears the list and shows skeletons on each search, in this PR.** This reverses the Feed spec's anti-goal "skeletons … when a new search starts": old results stayed on screen while the next ones loaded and looked like answers to the new text.

## Goals
- The post shows at once when opened from a list, from the posts the list already loaded.
- A cold deep link (`/post/42`) loads the post and shows a skeleton if it takes longer than 400ms.
- Comments load on their own: their own skeleton, error with **Try again**, and "No comments yet."
- A post that doesn't exist says so ("This post doesn't exist") with a **Back** button; other errors use the shared error wording with **Try again**.
- The heart works as on the cards: outlined in `fg`, filled in `accent` when favorited.

## Non-goals
- Adding a comment (JSONPlaceholder can't save one).
- Swipe between posts.
- Tests (deferred).

## Anti-goals
- A skeleton that flashes for a frame on a fast network.
- A failed comments request hiding the post.
- The screen writing a query key or calling the service directly.

## Approaches considered
| Loading state | Trade-off |
|---|---|
| **Delayed skeleton (chosen)** | Nothing for the first 400ms, which is usually all it takes. A slow network still gets the skeleton. Costs one small hook. |
| Skeleton at once | Flashes on almost every open. |
| Spinner | Says "wait" without showing what's coming; the app has no spinners elsewhere. |

| Search while typing | Trade-off |
|---|---|
| **Clear and show skeletons (chosen)** | Clear that a new search is running; no stale results. The list empties on each search. |
| Dim the old list, spinner in the field | Keeps the screen steady, but the old results are still readable and tappable. |

## Design
```
src/app/post/[id].tsx                 one-line re-export
src/screens/post/PostDetails/
  PostDetailsScreen.tsx
  hooks/usePostDetailsScreen.ts
  components/CommentRow/
  components/PostDetailsSkeleton/     PostDetailsSkeleton, CommentsSkeleton
src/hooks/useDelayedFlag.ts           true once a flag has stayed true for N ms
```
- **Route:** the root Stack declares `post/[id]` with its header off; the screen draws its own.
- **Data:** `postsQueries.detail(id)`, whose placeholder is the post from the loaded lists. Comments come from `postsQueries.allComments()` with `select` filtering by `postId`, so the count on the card and the list here come from one request.
- **Opening:** Feed and Favorites push `/post/[id]` from their hooks (`handleOpenPost`); the cards only call `onPress`.
- **Back:** goes back when there's history, otherwise to the Feed (a deep link opened cold).
- **Search (Feed):** `keepPreviousData` is gone. While the text differs from the query that was sent, the Feed counts as loading and shows skeletons; errors and "no results" wait for the real answer.

### Moves (promotion ladder)
- **`EmptyState` → `src/components/`:** Post details uses it and it knows nothing about posts.
- **`errorCopy` → `src/screens/utils/`:** shared by screens in different route folders, and it's the app's wording, so it stays out of `src/components/`.

### Docs
- UX §1 intro line (where components live), §3 search, §4 Post details, §7 loading.

## Left to the builder
- The skeleton's bar sizes and the comment row's spacing.
- JSDoc wording.
