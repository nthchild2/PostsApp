# Favorites store

**Status:** approved 2026-12-06 ("Yes, build it").

**Why:** Feed, Favorites and Post details all show and change which posts are favorited. JSONPlaceholder can't save anything, so favorites live on the device and survive restarts (UX §5). The assignment names Zustand for client state.

## Decisions (user, 2026-12-06)
- **Persisted.** Favorites survive an app restart ("Yes, persist them").
- **A separate store**, not merged with the theme preferences ("Yes, separate"). Theme preferences stay in `src/theme/store.ts`.
- **It lives in `src/stores/favorites/`** ("Yes, src/stores"). This is a new top-level folder for reusable stores, beside `services/` and `hooks/`.

## Goals
- One place that knows which posts are favorited, readable from any screen.
- Saved on the device with the same setup as the theme store: Zustand `persist` with AsyncStorage. AsyncStorage is already installed, so nothing new is added.

## Non-goals
- Undo after unfavoriting. That's still open in UX §5, and if added it calls `toggle` again.
- Search text and filters. Each belongs to one screen and stays in that screen's `useState`.
- Tests (deferred).

## Anti-goals
- Hearts that flicker from empty to filled on launch.
- Screens reading or writing AsyncStorage directly.

## Approaches considered
| Where | Trade-off |
|---|---|
| **`src/stores/favorites/` (chosen)** | Sits with the other reusable layers. It knows only post IDs, so it's as liftable as the posts service, and the GUIDELINES examples already import `@/stores/favorites`. The cost is one more top-level folder. |
| `src/screens/` | The promotion ladder read literally: it's the nearest folder Feed, Favorites and Post details share. But it puts a store among screen folders. |
| `src/services/posts/` | Mixes Zustand into the services layer, against keeping each required library in one layer. |

## Design
```
src/stores/favorites/
  favoritesStore.ts   useFavoritesStore
  index.ts
```
- **State:** `ids: number[]`, the favorited post IDs in the order they were favorited, oldest first. The Favorites screen can reverse it to show the newest first. It's an array rather than a `Set` because it's saved as JSON.
- **Action:** `toggle(id: number)` adds the ID to the end if it's missing, and removes it if it's there.
- **Persist:**
  - Storage key `favorites`, `version: 1`, `createJSONStorage(() => AsyncStorage)`.
  - Only `ids` is saved (`partialize`), as in the theme store.
- **Reading:** screens use selectors, as `src/screens/GUIDELINES.md` already shows:
  - `useFavoritesStore((s) => s.ids.includes(id))`
  - `useFavoritesStore((s) => s.toggle)`
- **No wait for loading.** The store starts empty and fills from the device a moment later. Posts come from the network after that, so no card is drawn before favorites are loaded. There's no hydration gate.

### Docs
- **ARCHITECTURE §1:** add `stores/` to the reusable block of the `src/` tree.
- **`src/screens/GUIDELINES.md`:** drop the "not designed yet" comments and the note in the intro that says the store isn't built.

## Left to the builder
- JSDoc wording.
- What `index.ts` exports. It must at least export `useFavoritesStore` and the state type, following the index-file rules.
