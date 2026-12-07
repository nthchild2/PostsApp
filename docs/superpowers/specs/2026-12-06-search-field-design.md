# Search Field

**Status:** approved 2026-12-06 ("Yes, Search Field"; "Yes, add the ×"; props may go to a primary element that isn't the outermost, and to sub-components).

**Why:** Feed and Favorites search posts from a field in the header (UX.md). A search field could appear anywhere, so it's app-wide.

**Source of truth:** Brutal-Glass `system/components/src/core/Input.jsx` (solid ground), within our rules. The wireframe adds the search icon.

## Goals
- Brutal-Glass Input look: 48pt tall (`space.12`), 16pt side padding, `surfaceSunken` trough, 1px `borderStrong` border, `radius.control`, body text in `fg`, placeholder in `fgSubtle`.
- Focus: border turns `primary` and the `elevation.focus` ring appears.
- Search icon on the left (`Icon` `search`, `sm`, `fgMuted`).
- A clear (×) button on the right, built from `IconButton` (`clear` glyph, `sm`), shown only when there's text. It empties the field, tells the caller through `onChangeText('')` and keeps focus.
- Works controlled (`value` + `onChangeText`) and uncontrolled.
- Props: the `TextInput` is the primary element (`{...rest}`, `ref`, `style`). `containerProps`, `iconProps`, `clearButtonProps` reach the other pieces, each spread after that piece's defaults.
- Defaults on the input: placeholder "Search", `returnKeyType` "search", no autocorrect or autocapitalise, iOS's own clear button off (we draw ours), role searchbox / accessibilityRole search, and the accessibility label defaults to the placeholder (each alias only when the caller passed neither).

## Non-goals
- Filtering, debouncing, search scope: the screen's job.
- Brutal-Glass's label, hint, error and glass ground: not needed by the header field.
- The focus ring's soft glow: `dtcg-react-native` can't build layered shadows yet.
- Tests: deferred.

## Theme addition
| Token | Value | Source |
|---|---|---|
| `elevation.focus` | 0 0 0 2px `{palette.signal.500}` in both modes | `shadow-glow-focus`, ring only |

## Approaches considered
- **TextInput as the primary element, props objects for the other pieces (chosen):** callers write `<SearchField value={q} onChangeText={setQ} />` like a TextInput and can still reach the frame, icon and ×.
- Frame as the primary element with `inputProps`: every caller writes the clumsier form.
- iOS's built-in clear button: Android has none.
