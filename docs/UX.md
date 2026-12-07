# User Experience

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/UX/). <!-- repo-only -->

Screens, navigation and interaction decisions, with the reasoning behind each. The aim is to meet the assignment's requirements with a structure that can grow beyond them.

> Status markers: **Decided** = agreed. **Open** = still to decide.

**Wireframes:** [PostsApp Wireframes (Figma)](https://www.figma.com/design/zfrvBbGYohyqwE4msFriB8/PostsApp-Wireframes?node-id=0-1). Low-fidelity screens for the Feed, the open drawer, Post details, Favorites, and the empty, loading, no-results and error states, built from components. Reusable ones in `src/components/`: Icon, IconButton, Button, Search Field, Empty State (Post details uses it too), Badge, Glass Panel and Mesh Background. Post Card with its skeleton is shared by Feed and Favorites from their route folder (`src/screens/main/components/`). Comment Row and the details skeleton are local to Post details. The drawer's panel is a custom Drawer Content, also in that folder, because its Favorites row carries a count badge. Spacing, radii and type follow the Brutal-Glass (Boletify) scale; colour comes later.

---

## 1. Screens (Decided)

| Screen | Purpose | Requirement it covers |
|---|---|---|
| **Feed** | Scrollable list of all posts, with a search bar in the header. | List posts with `title`, `body` and comment count; search posts. |
| **Post details** | The selected post in full, followed by its comments. | Navigate to a detail screen showing the post and its comments. |
| **Favorites** | The posts the user has favorited, with the same search. | Favorite posts and filter them. |

---

## 2. Navigation: side drawer (Decided)

The app's main navigation is a **draggable side drawer**, opened from a menu button in the header or by swiping from the edge.

**Drawer contents:**
- **Now:**
  - Favorite posts, with a count badge.
  - Components: a gallery of every component in each of its states, for checking how they look in light and dark mode.
  - At the bottom: a Dark mode switch, then the app's name and version ("PostsApp · v1.0.0").
- **Later:** theme / brand switcher, settings, about.

**Look:** a glass sheet: the mesh under a frosted tint, with a glass edge and rounded outer corners (§6).

**Dark mode switch (Decided):** the app follows the phone's light or dark setting until the switch is first used. From then on it stays on what the user picked, even when the phone changes. There's no "follow the phone" option in the drawer: the switch always shows the mode on screen, so it's never wrong, and one control is simpler than three. The store still keeps `system` as the default ([THEMING.md](THEMING.md)), so a settings screen could offer it again later.

**Options considered:**

| Option | For | Against |
|---|---|---|
| Favorites filter on the feed ("All / Favorites") | The most literal reading of "filter them"; no extra screen. | Mixes two different lists in one place. Apps with saved items, such as X/Twitter, give them their own destination instead. Doesn't grow beyond favorites. |
| Bottom tabs (Feed / Favorites) | One tap away and very discoverable. | Tabs suit a few equally important, frequently used destinations. Favorites is visited occasionally, and every future section would need its own tab. |
| **Side drawer** | Proven pattern for occasional destinations (X uses it for Bookmarks and Lists). Grows naturally as sections are added. | One extra tap to reach favorites, and less discoverable than tabs. |

**Decision: side drawer.**
- Favorites is a place you visit occasionally, not a mode of the feed. It deserves its own screen.
- The drawer gives the app a home for future sections without redesigning navigation. Building for growth, not just the requirements, is a goal of this project.

**Implementation note:** Expo Router provides a drawer layout, with its own drawer item styled from the theme. Its gesture and animation libraries are already installed.

---

## 3. Feed (Decided)

- **Infinite scroll:** posts load in pages as the user scrolls. JSONPlaceholder supports pagination (`_page` / `_limit`). It only has 100 posts, so the feed ends quickly, but the pattern is what a real feed needs.
- **Post card:** title (2 lines), a 3-line preview of the body and the comment count, plus a favorite toggle. The preview follows the wireframe; the full body is on Post details.
- **Tap a card** to open Post details.
- **Screen readers** get each card as one element ("Title, 5 comments, favorited, button") and favorite it through an action on the card ("Add to favorites"), the way Mail and Messages handle actions on list rows. The heart is hidden from them, so each card is one swipe stop.
- **Pull to refresh.**
- **Search:** searches every post on the server, not just the loaded ones. JSONPlaceholder's full-text `q` parameter pages like the plain feed. The request goes out once typing pauses (300ms); each search starts from an empty list: the old results go as soon as you type, and skeleton cards show until the new ones arrive. Results already in the cache show straight away, and clearing the field returns to the feed at once. Keeping the old results on screen was rejected because they look like answers to the new text. Filtering only loaded posts was rejected because results would change as you scroll.

---

## 4. Post details (Decided)

- The full post (title and body) at the top, followed by its comments (name, email, body).
- **Hierarchy:** the post sits on a glass panel over Brutal-Glass's colour mesh, with a monospaced kicker ("POST #1 · USER 1") above its title, so it reads first. The comments sit on the mesh below, under "Comments" and a count badge; each has the commenter's initial in a circle and a hairline above the next. The header's "Post" is label-sized, so the post's title is the largest text on the screen.
- **Scrolling to the comments** fades the post out and fades in a pinned bar under the header: the kicker and the title on one line. Tapping it scrolls back to the full post. The bar is opaque because comments scroll beneath it. With reduce motion on, the bar switches in and out without fading.
- The favorite toggle is available here too, in the header beside the back button.
- **Opened by tapping a card** in the Feed or Favorites. The post shows at once from what the list already loaded; only a deep link to a post that isn't loaded waits for it.
- **Comments load on their own:** they get their own skeleton, error ("Couldn't load comments." with **Try again**) and empty ("No comments yet.") states, so a failed comments request never hides the post.
- **A post that doesn't exist** shows "This post doesn't exist" with a **Back** button, not a generic error.

---

## 5. Favorites (Decided)

- Reached from the drawer.
- Reuses the feed's list and search, from the folder the two screens share (`src/screens/main/components/`), scoped to favorited posts. Searching within favorites is what covers "filter them" in the requirements.
- Favorites are stored on the device and survive app restarts. JSONPlaceholder can't save anything, so they can't live on the server.

**Empty state (Decided):** a heart icon, "No favorites yet", one line on how to add one, and a **Browse posts** button back to the feed.
- **Unfavoriting here:** the post leaves the list right away, with no undo. Favoriting it again is one tap from the Feed, and undo would need a snackbar the app doesn't have.
- **Search here filters on the phone:** favorites are few and already loaded, so it's instant and works offline.

---

## 6. Visual design (Decided, with open details)

- **Design tokens** for colors, typography, spacing and radii, as the assignment requires.
- **Built for multiple themes:** the token system supports swapping brand themes. That makes a brand switcher in the drawer a small addition later. How tokens are written, built and consumed, and how light and dark mode fit in: [THEMING.md](THEMING.md).

- **Light and dark mode:** both are supported, with a switch in the drawer (§2).
- **Glass and brick (Decided):** every screen sits on Brutal-Glass's colour mesh, kept faint so it never competes with text. What you tap (post cards, buttons, the search field) keeps its hard black brick shadow. What you read or hold (the post in Post details, empty and error states, the drawer) is glass. Glass here has no blur; [THEMING.md](THEMING.md) says why.

**Open:**
- Brand direction, palette and fonts.

---

## 7. States every screen handles (Decided)

Loading, error with retry, empty, and offline. A production app has to get these right; the assignment asks for close to production quality.

Wireframed (screens 5–8):
- **Loading:** skeleton cards in the shape of a Post Card on first load. A small inline indicator only for the next page. Post details has its own skeleton in the shape of the post and its comments.
- **No spinners, and skeletons wait:** the API usually answers in well under half a second, so a skeleton that flashes for a moment is worse than a blank frame. Post details shows its skeletons only after 400ms of waiting. A search is the exception: it clears the list at once, so skeletons show straight away (§3).
- **Empty:** one Empty State component (icon, title, one sentence, at most one action), reused for no favorites and for a search with no results ("Clear search").
- **Error:** the same component with the cause in plain words and **Try again**.
- Every tappable control has a 44pt target; icons stay 24pt and the extra area is invisible.
- **Offline:** the Empty State, with its own icon and wording ("You're offline") and **Try again**. Without a network listener the app only learns it's offline when a request fails, so offline is a kind of error.
