# Icon component: design

**Status:** approved 2026-12-06.

## Intent

The first and smallest shared component. Screens need line icons (menu, search, clear, favourite, comments, back, error, offline) in Brutal-Glass's style: Lucide-like strokes, rounded ends, no fill. One component sets their size, colour and accessibility, so no screen repeats it and the icon set can be swapped in one place.

## Approaches

| Approach | Trade-off |
|---|---|
| **`Icon` wrapping `lucide-react-native`** (chosen) | One small component and a `react-native-svg` dependency. Size, theme colour and screen-reader hiding live in one place, and the library is imported in one file. |
| Lucide icons inline in screens | No wrapper, but every use repeats size, colour and accessibility, and swapping the library means editing every screen. |
| Native symbols (`expo-symbols`) | Already installed, but SF Symbols don't match Brutal-Glass's line style. |

Chosen by the user on 2026-12-06: `Icon` on Lucide.

## Goals

- `<Icon name="favorite" />` renders the right glyph at 24pt in the theme's foreground colour, with no other props.
- Size and colour come from the theme; there are no raw values at the call site.
- Decorative: screen readers skip it. The text or button next to it carries the meaning.
- Follows the shared-component rules in `src/components/GUIDELINES.md`.

## Non-goals

- **IconButton**, the tappable icon with the 44pt target and label. It's the next component and builds on this one.
- Brand or social glyphs, per-theme icon sets, animated icons, right-to-left mirroring.

## Design

- **Dependencies:** `lucide-react-native` and `react-native-svg`, added with `npx expo install`.
- **Names are what the icon means, not what it shows** (my call): `menu`, `search`, `clear`, `favorite`, `comments`, `back`, `error`, `offline`. A closed map in the component's folder pairs each name with its Lucide glyph (`favorite` → `Heart`, `comments` → `MessageCircle`, …). That map is the only file that imports Lucide, so only the glyphs used are bundled, and a theme could swap the set later by swapping the map. `name` is typed as the map's keys, so an unknown name fails the typecheck. Adding an icon means adding one line to the map.
- **Props:**
  - `name`: one of the names above (required).
  - `size`: `'sm'` (16) or `'md'` (24), default `'md'`. The sizes come from the theme's space scale (`space[4]`, `space[6]`) rather than new tokens, matching the UI rule "icon sizes follow the scale (16, 24)" (my call; a dedicated icon-size token can be added if a theme ever needs different sizes).
  - `color`: a key of `theme.color`, default `'fg'`. Raw colours aren't accepted.
  - `filled`: fills the glyph with its colour (the favourited heart). Default `false`.
  - Everything else the Lucide/SVG element accepts, spread onto it, per the props pattern. `Icon` owns and omits `size`, `color`, `fill`, `strokeWidth`, and every accessibility alias it sets.
- **Stroke:** 2 at both sizes (Lucide's default, inside Brutal-Glass's 1.5–2 range).
- **Accessibility:** always hidden from screen readers, set after the spread under every alias so a caller can't undo it. There's no `label` prop; a meaningful icon on its own is an IconButton's job.
- **Files:** `src/components/Icon/` with the component, the name map and its test.
- **Tests (RNTL):** it renders the mapped glyph for a name; `size` and `color` resolve to the theme's values; `filled` fills it; spread props (`testID`, `style`) reach the element; it stays hidden from screen readers even when a caller passes the accessibility props.

## Left to the builder

- Whether `react-native-svg` needs a Jest mock or setup under `jest-expo`.
- The exact Lucide glyph for each name, picked to match the wireframes.
