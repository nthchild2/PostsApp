# Post Card and Post Card Skeleton

**Status:** approved 2026-12-06 ("A, one element"; "Yes, build it").

**Why:** Feed and Favorites list posts as cards, and Feed shows skeleton cards while its first page loads (UX §3, §7). The [wireframes](https://www.figma.com/design/zfrvBbGYohyqwE4msFriB8/PostsApp-Wireframes?node-id=46-198) draw both, in the "src/screens/main/components" section.

## Goals
- **Card:** matches the wireframe.
  - A 2-line title, with the favorite heart in a 44pt button on its right.
  - A 3-line body preview ending in "…".
  - A comment icon and "N comments".
- **Look:** Brutal-Glass's Card. That means `surface` fill, a 1px `border`, the `radius.card` corners (14) and the `elevation.card` brick shadow.
- **Press:** like Button. The card shifts onto its shadow and the shadow disappears.
- **Screen readers:** each card is one element. It reads "Title, 5 comments, favorited, button", and favoriting is an accessibility action on the card ("Add to favorites" / "Remove from favorites"). The user chose this over making each piece its own element: one swipe stop per card, as in Mail and Messages.
- **Skeleton:** the card's frame with grey bars in its layout: two for the title, three for the body and one for the count. It pulses slowly, and stays still when the system's Reduce Motion setting is on.

## Non-goals
- Tests (deferred).
- A shared `Card` in `src/components/`. Nothing else needs a card surface yet. The promotion ladder moves it up when something does.
- The Feed and Favorites screens, the favorites store, and Empty State.

## Anti-goals
- A heart that VoiceOver or TalkBack can't reach, or one they reach as a second, separate stop.
- Tapping the heart also opening the post.

## Approaches considered
| Approach | Trade-off |
|---|---|
| **One accessible element, with favoriting as an accessibility action (chosen)** | One swipe stop per card. The heart is hidden from screen readers, so the action is the only way to favorite with one. |
| Each piece is its own element | Simpler to build, but there are four stops per card, the body is read separately, and the title has to act as the link. |

## Design

### Where
`src/screens/main/components/`, shared by Feed and Favorites (promotion ladder). Each component gets a folder with an `index.ts`:
- `PostCard/PostCard.tsx`
- `PostCardSkeleton/PostCardSkeleton.tsx`

### `PostCard`
- **Props:** `OwnProps & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>`. The Pressable card is the primary element, and `{...rest}` goes to it. A local component may take a domain object, so `OwnProps` is:
  - `post: Post`
  - `commentCount?: number`: no count row until it's known.
  - `isFavorite: boolean`
  - `onToggleFavorite: () => void`
  - `favoriteButtonProps?: Partial<IconButtonProps>`
- **Layout:**
  - The title row holds `Text` variant `title` (2 lines) and the `IconButton icon="favorite"`, filled when `isFavorite`.
  - Below it, `Text` variant `body` in `fgMuted` (3 lines). JSONPlaceholder's bodies contain hard line breaks, so the card joins them with spaces; otherwise the preview breaks early instead of filling three lines as the wireframe does.
  - The count row is an `Icon name="comments" size="sm"` and `Text` variant `caption` in `fgMuted`, reading "1 comment" or "N comments".
  - Spacing: padding `space.5` and a gap of `space.2`.
- **Press:** pressed means translated by `elevation.card`'s 3px offset with the shadow gone. The caller's `style` merges last; a function `style` is called with the press state.
- **Accessibility defaults** (each one applies only when the caller passed neither spelling):
  - Role `button`.
  - Label "{title}, {N comments}{, favorited}".
  - `accessibilityActions` with one action, `toggleFavorite`, labelled "Add to favorites" or "Remove from favorites". An `onAccessibilityAction` handler calls `onToggleFavorite` and then the caller's handler.
  - The heart button is hidden from screen readers on both platforms: `accessibilityElementsHidden` on iOS and `importantForAccessibility="no-hide-descendants"` on Android.
- **Heart press:** the heart's own Pressable takes the touch, so the card's `onPress` doesn't fire.

### `PostCardSkeleton`
- **Props:** `ComponentPropsWithRef<typeof View>`. It has the card's frame (same padding, border, radius and shadow) and no press.
- **Bars:**
  - Fill: the theme's `skeleton` colour, which exists for this.
  - Corners: `radius.badge`.
  - Heights: the line heights of the text they stand for.
  - Widths: the wireframe's proportions.
- **Pulse:** Reanimated's opacity runs 1 → 0.5 → 1 on a repeat, 900ms each way. The theme's motion tokens (120 and 220ms) are for reacting to a touch and would flicker. It's still when `useReducedMotion()` is true.
- **Screen readers:** hidden. The screen announces that it's loading.

### Docs
- **[`src/screens/GUIDELINES.md`](../../../src/screens/GUIDELINES.md):** rewrite the examples to match the current design.
  - Import `PostCard` and `PostCardSkeleton` from `../components/` (the route folder), not `@/components/`.
  - Read data with `useQuery(postsQueries.detail(id))` and `useInfiniteQuery(postsQueries.list())`, in place of `usePostsService()` with hand-rolled loading state.
  - Favoriting goes through a favorites store, marked as not designed yet. `EmptyState` is also marked as not built yet.
  - Drop the "Provisional" services note.
- **UX.md §3:** close the "full body or preview?" open item: a 3-line preview, as wireframed. Note in §7 or the accessibility notes that each card is one element with a favorite action.

## Left to the builder
- The exact bar widths and heights.
- How the pulse is wired in Reanimated 4: a shared value plus `useAnimatedStyle`, or a CSS animation.
- Whether Android's TalkBack lists the custom action under its actions menu without extra props. Check on a device or emulator if one is available.
