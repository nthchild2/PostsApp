# Theming

How the app supports interchangeable themes ("skins"), how design tokens are written and ingested, and how light and dark mode fit in.

> Status markers: **Proposed** = written down, awaiting my sign-off. **Decided** = agreed. **Open** = still to decide.
>
> This whole document is **Proposed**.

---

## 1. Goals

- **Swap the whole look at runtime:** colour, type, shape, depth and motion, with no rebuild.
- **Add themes without touching components.** A new theme is new token files, nothing else.
- **Follow the phone's light/dark setting** where a theme supports it.
- **Use a standard token format,** so tokens can come from Figma, a design system or another team without custom glue.

**Current scope (Decided): Brutal-Glass only.** Brutal-Glass, Boletify's design system ([artifact](https://claude.ai/artifact/5RBwZhgFatNHpXvqyFk7La)), is one of the app's themes, not its default or reference theme. It's the only one being built for now. It has light and dark versions. The pipeline and the semantic contract are designed for many themes, so nothing in them depends on Brutal-Glass. The theme picker ("Brand theme" in the drawer) stays "coming later".

---

## 2. Theme and mode are two separate settings

| Setting | What it is | Examples | Who picks it |
|---|---|---|---|
| **Theme** | A brand: palette, type, radii, depth, motion | Brutal-Glass (the only one built so far) | The user, in the drawer (later) |
| **Mode** | Light or dark: changes **colour only** | `light`, `dark` | The phone's setting by default; the user can override it |

**Decision (proposed): dark is a mode inside a theme, not a separate theme.**

**Options considered:**

| Option | For | Against |
|---|---|---|
| Separate themes ("Brutal-Glass Light", "Brutal-Glass Dark") | One concept, so the model is simpler | Duplicates every token that isn't colour, and the copies drift. "Follow the phone" needs a hand-kept map from each light theme to its dark twin. |
| **Mode within a theme** | Shared type, spacing, radii, shadows and motion are written once. Following the phone is just a mode switch. Matches how Brutal-Glass is already built: one token set, with a light and a dark value per colour. | Two settings instead of one. |

**Themes declare the modes they support.** A theme can be light-only, dark-only or both. When the requested mode isn't supported, the theme's default mode is used.

---

## 3. Token layers

Components never see raw values. There are two layers:

1. **Primitives** are a theme's raw palette and scales, for example `ink-950`, `signal-500` or `radius-lg`. They are private to the theme.
2. **Semantic tokens** are the contract every theme fills in, for example `color.bg`, `color.fgMuted`, `radius.card` or `motion.feedback`. **Components use only these.**

A theme maps its primitives onto the semantic contract. Adding a theme means filling in the same contract with different values.

### The semantic contract (first draft)

Kept to what this app needs; it grows when a screen needs something new, never speculatively.

| Group | Tokens |
|---|---|
| `color` | `bg`, `surface`, `surfaceSunken`, `fg`, `fgMuted`, `fgSubtle`, `border`, `borderStrong`, `primary`, `onPrimary`, `accent`, `onAccent`, `dangerText`, `scrim`, `skeleton` |
| `type` | `caption`, `body`, `bodyLarge`, `title`, `headline`: each sets family, size, line height, weight and tracking. Five sizes at most, per the design skill. Each theme picks its own sizes (Brutal-Glass: 12, 14, 16, 18, 24). |
| `font` | `body`, `mono` (prices, counts, IDs), `display` (optional) |
| `space` | A 4px scale (`1`–`10`), plus `gutter` |
| `radius` | `control` (inputs, buttons), `card`, `badge`, `pill` |
| `elevation` | `card`: the theme decides what that means. Brutal-Glass uses a hard offset "brick" shadow; another theme might use a soft shadow or none. |
| `motion` | `feedback` (press and toggle), `object` (sheets, the drawer): a duration and an easing curve each |

Mode-dependent tokens are **only** in `color` (and the colour part of `elevation`). Everything else is shared across modes.

---

## 4. Writing tokens: the W3C format

Tokens are written in the **Design Tokens Community Group (DTCG) format**, the W3C community standard. It reached its first stable version, 2025.10, in October 2025 ([announcement](https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)). Figma plugins, Tokens Studio and Style Dictionary all read it.

```
tokens/
  brutal-glass/
    theme.json            # manifest: id, name, supported modes, default mode
    base.tokens.json      # primitives + everything that doesn't change by mode
    light.tokens.json     # semantic colours for light mode
    dark.tokens.json      # semantic colours for dark mode
  <future-theme>/
    ...
```

```jsonc
// brutal-glass/dark.tokens.json (excerpt)
{
  "color": {
    "bg":      { "$type": "color", "$value": "{ink.950}" },
    "primary": { "$type": "color", "$value": "{signal.500}",
                 "$description": "Where you act: the one primary action per screen." }
  }
}
```

**Why one file per mode:** the stable spec has no "modes" field. Its **Resolver Module** ([2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)) handles theming by combining token *sets* according to *modifiers*, such as mode. Our `theme.json` follows the same idea in a minimal form: for each mode, which files to merge. It can be replaced by a real resolver document once tool support arrives. As of late 2025, Style Dictionary had not shipped resolver support.

---

## 5. Ingesting tokens: build time, typed output

```
tokens/*.tokens.json  ──build──▶  src/theme/generated/<theme>.ts  ──▶  ThemeProvider  ──▶  components
```

- **A build step** reads each theme's manifest, merges the files per mode, resolves `{references}`, and writes one typed TypeScript module per theme (`{ light?: Theme; dark?: Theme }`).
- **Tool:** [Style Dictionary](https://github.com/style-dictionary/style-dictionary) v5, which uses DTCG 2025.10 as its base format, with a small custom formatter for the TypeScript output. Alternative: a ~100-line script of our own (see Open decisions).
- **Type safety:** the generated objects are checked with `satisfies Theme`. **A theme that misses a semantic token fails the typecheck**, so an incomplete theme can't ship.
- **Build time, not runtime:** no JSON parsing or reference resolution on the device. Themes are plain objects, so switching costs a re-render.
- Generated files are committed, so the app builds without running the token step. CI checks they're up to date.

---

## 6. Consuming tokens in the app

- **`ThemeProvider`** at the root resolves the active theme and mode and provides a single `Theme` object.
- **`useTheme()`** returns it. Components build styles with a small helper, `makeStyles(theme => ({ ... }))`, memoized on the theme object, so styles are rebuilt only when the theme or mode actually changes.
- **Plain `StyleSheet`**, with no styling library. NativeWind (which the Boletify app uses) would add a dependency and a compile step this app doesn't need.
- **Fonts:** every theme's fonts are bundled at build time with `expo-font`, so switching themes never downloads anything.
- **Outside React components:** the navigation theme (header and background colours for Expo Router), the status bar style, and the system background behind the app all read from the same `Theme`.

### Mode resolution

```
preference  = 'system' | 'light' | 'dark'            (persisted, default 'system')
requested   = preference === 'system' ? phone scheme : preference
mode        = theme supports requested ? requested : theme.defaultMode
```

- The phone's scheme comes from React Native's `useColorScheme()`. `app.json` already sets `userInterfaceStyle: "automatic"`, which this requires.
- **Client state:** the chosen theme id and the mode preference live in a small **Zustand** store, persisted on the device. This is the kind of state the assignment assigns to Zustand.

---

## 7. Adding a theme

1. Create `tokens/<theme>/` with a manifest and token files that fill in the semantic contract.
2. Run the token build. The typecheck lists any missing tokens.
3. Check contrast: text at least 4.5:1, large text and control borders at least 3:1, in every mode.
4. Register the theme in the theme list (one line) so it appears in the drawer.

No component changes.

---

## 8. Getting Brutal-Glass in

Boletify's design system stores tokens in its own list format (`tokens.json`, one list per family), not DTCG. A one-time conversion script maps its primitives and semantic colours into the files above. That conversion is also the first real test of the ingest pipeline. The script stays in the repo so the theme can be re-synced if the design system changes.

---

## 9. Open decisions

- **The app's default theme.** Not decided, and not Brutal-Glass by default. Until it's decided, the app starts in Brutal-Glass only because it's the only theme that exists.
- **Style Dictionary or our own script.** Style Dictionary is the standard and handles DTCG edge cases. A script is ~100 lines with no dependency. I lean Style Dictionary.
- **Brand weight inside this app.** Brutal-Glass is built for a ticketing brand: lime call-to-action, brick shadows, Bricolage display type. How much of that a posts reader should carry (for example, whether cards get brick shadows) is a design call per screen, not a token question.
