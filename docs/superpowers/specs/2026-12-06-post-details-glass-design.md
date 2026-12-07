# Post details: glass panel over a mesh

**Status:** approved 2026-12-06 ("Approve it"). Option C picked the same day ("C"), from three drafts (A card, B tinted band, C glass panel).

**Why:** the screen "looks too flat, no hierarchy" and could use "more color or texture". Today everything sits on the plain background, and three texts compete: the bar title "Post", the headline and "Comments (N)" (the bar title and the comments heading are the same size).

## Decisions (user, 2026-12-06)
- **Glass panel:** the post sits on a translucent glass panel over a colour mesh, Brutal-Glass's register for valued objects.

## Goals
- One clear order: the post first, then the comments, then the chrome.
- Colour and texture come from the design system's own glass and mesh, in both modes.
- No new libraries.

## Non-goals
- Changing what the screen shows or does (data, loading, errors, favorite).
- Glass anywhere else in the app (cards, drawer). The new tokens make that possible later.
- Tests (deferred).

## Anti-goals
- Lime or pink reading as a signal. In the mesh they're ambient light, as in Brutal-Glass's own mesh backgrounds; lime still means *act* and pink still sits on the heart only.
- Text losing contrast over the mesh.
- Brick and glass shadows on one element.

## Approaches considered
| Glass | Trade-off |
|---|---|
| **Tint, edge and glass shadow, no blur (my call)** | Looks the same on iOS and Android. Blurring a smooth mesh barely changes it, so a real blur would hardly show. |
| `GlassView` from `expo-glass-effect` (installed, unused) | Real blur, but iOS 26 only, and Apple's Liquid Glass look rather than Brutal-Glass's frosted tint; Android gets the plain tint anyway. |

## Design
- **Mesh:** a `MeshBackground` in `src/components/` (any screen could use it), drawn with `react-native-svg` radial gradients (installed). Light: lime 10%, pink 10%, orange 8% over `bg`; dark: lime 8%, pink 10%, oxblood 18% over `bg`. These are Brutal-Glass's `--bg-mesh` lights at about half strength, as in its `--bg-mesh-ambient`; the first build used the full `--bg-mesh`, and the user asked for it fainter so it doesn't get in the way of text. It fills the screen behind the header and the scroll view and stays put while the content scrolls.
- **Glass panel** around the post: `glassTint` fill (white 60% light, 5% dark), 1px `glassEdge` border (black 6% light, white 10% dark), radius 22 (Brutal-Glass's glass-panel radius), and the `glass` elevation (Brutal-Glass `shadow-glass-md`: a soft drop shadow plus an inset top catch-light; RN's `boxShadow` takes both).
- **Inside the panel:** a monospaced caption kicker "POST #1 · USER 1" in `fgMuted`, the title as the headline, then the body.
- **Header:** the bar title "Post" drops to the label style, so the headline is the screen's largest text. Back and heart unchanged.
- **Comments heading:** "Comments" in the title style with the count in a badge (`fg` fill, `bg` text, mono, radius 2), like the drawer's favorites badge. The divider goes; the panel's edge separates the post from the comments.
- **Comment Row:** an initial avatar (32pt circle, as tall as the name and email lines, `surfaceSunken`, mono initial of the commenter's name) beside name, email and body; a hairline `border` between rows.
- **Skeleton:** the post skeleton takes the panel's shape, so the screen doesn't jump when the post arrives.

### Tokens (theme contract)
New tokens in `tokens/brutal-glass/` and `Theme`, rebuilt with `npm run tokens:build`:
- `color.glassTint`, `color.glassEdge`
- `color.meshA`, `color.meshB`, `color.meshC` (the mesh's three lights, alpha included)
- `radius.glass` (22)
- `elevation.glass`

The avatar size goes in `src/theme/constants.ts` (`AVATAR_SIZE`).

### Docs
- `docs/THEMING.md` §3: the new tokens.
- UX §4 Post details: the new layout.
- Gallery: `MeshBackground` and the avatar row.

## Left to the builder
- Where each mesh light sits, within Brutal-Glass's positions (top-left lime, top-right pink, bottom orange or oxblood).
- Panel padding and the gap between the panel and the comments, on the 8pt grid.
- JSDoc wording.

## Builder's calls (2026-12-06)
- **`color.glassHighlight`, an extra token:** `dtcg-react-native` writes outer shadows only, so `shadow-glass-md`'s inset catch-light can't go in `elevation.glass`. `GlassPanel` draws it as a 1px line along its top edge, as Brutal-Glass's own React Native GlassCard does.
- **`GlassPanel` and `Badge` are shared components** (`src/components/`): the screen and its skeleton both use the panel, and the drawer already drew the same badge by hand, so it now uses `Badge`.
- **Avatar 32pt, not 28:** as tall as the name and email lines beside it.

## Follow-ups approved the same day
**Glass elsewhere** ("yes", to this list):
- Drawer: a glass sheet. The mesh under the panel's frosted tint, a glass edge and rounded outer corners.
- Feed, Favorites and the gallery: the mesh behind them.
- Empty and error states: on a glass panel. `EmptyState`'s root is now a `GlassPanel`; screens centre it with `marginVertical: 'auto'`, not `flex: 1`, so the panel doesn't stretch.
- Post cards, buttons and the search field keep their brick shadows: they're things you tap.

**Collapsing post** (option A of three; B was the header taking the title, C a fixed panel with only the comments scrolling):
- Scrolling down fades the panel out (fully gone at 80% of its height) and fades and slides in a pinned bar (from 50%): the kicker and a one-line title, flush under the header. Tapping it scrolls back to the top.
- The scroll drives both on the UI thread (Reanimated, `hooks/useCollapsingPost.ts`); with reduce motion on, the bar switches at 50% and the panel doesn't fade.
- Builder's call: the bar (`components/PinnedPostBar`) is opaque (`surface`), because comments scroll beneath it and without blur a see-through bar would show their text through it.

**Fainter mesh** ("Make the colors at the back a bit fainter so it doesn't get too much in the way of text"): the lights are at about half strength (see Design).
