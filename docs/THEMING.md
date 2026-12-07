# Theming

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/THEMING/). <!-- repo-only -->

How the app supports interchangeable themes ("skins"), how design tokens are written and ingested, and how light and dark mode fit in.

> Status markers: **Proposed** = written down, awaiting my sign-off. **Decided** = agreed. **Open** = still to decide.
>
> This document is **Decided** (approved 2026-12-05), except where a section says **Open**.
>
> **Build order:** the app-side infrastructure is done (PR #3): the `dtcg-react-native` build run by Metro, `src/theme` and the Zustand store. Next is getting Brutal-Glass in (§8).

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
| `color` | `bg`, `surface`, `surfaceSunken`, `fg`, `fgMuted`, `fgSubtle`, `border`, `borderStrong`, `borderInk`, `primary`, `onPrimary`, `accent`, `onAccent`, `dangerText`, `scrim`, `skeleton`, `glassTint`, `glassEdge`, `glassHighlight` (a glass panel's fill, edge and top catch-light), `meshA`, `meshB`, `meshC` (the three lights of the mesh background) |
| `type` | `caption`, `bodySmall`, `body` (the default for all text), `title`, `headline`, `label` (buttons; the component uppercases it): each sets family, size, line height, weight and tracking. Five sizes at most, per the design skill. Each theme picks its own sizes (Brutal-Glass: 12, 14, 16, 18, 24). |
| `font` | `body`, `mono` (counts, IDs). A `display` font is added when a screen needs display sizes. |
| `space` | A 4px scale whose keys follow the theme's steps (Brutal-Glass: `0`–`6`, `8`, `10`, `12`, i.e. 0–24, 32, 40, 48px), plus `gutter` |
| `radius` | `control` (inputs, buttons), `card`, `badge`, `pill`, `glass` (glass panels) |
| `elevation` | `card`, `control` (buttons), `focus` (the ring around a focused field), `glass` (glass panels): the theme decides what each means. Brutal-Glass uses a hard offset "brick" shadow; another theme might use a soft shadow or none. |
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
    "bg":      { "$type": "color", "$value": "{palette.ink.950}" },
    "primary": { "$type": "color", "$value": "{palette.signal.500}",
                 "$description": "Where you act: the one primary action per screen." }
  }
}
```

**Colours are hex strings** (`"#f4f4f8"`), not the 2025.10 Colour Module's object form (`{ "colorSpace": "srgb", "components": [...] }`). Hex is what Style Dictionary and most tools also accept, and it stays readable for hand edits, which is how these files are maintained (§8). The cost: a strictly 2025.10 reader would reject them. The package accepts both forms, so converting later changes nothing in the app.

**Why one file per mode:** the stable spec has no "modes" field. Its **Resolver Module** ([2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)) handles theming by combining token *sets* according to *modifiers*, such as mode. Our `theme.json` follows the same idea in a minimal form: for each mode, which files to merge. It can be replaced by a real resolver document once tool support arrives. As of late 2025, Style Dictionary had not shipped resolver support.

---

## 5. Ingesting tokens: build time, typed output

```
tokens/*.tokens.json  ──build──▶  src/theme/generated/<theme>.ts  ──▶  useTheme()  ──▶  components
```

- **A build step** reads each theme's manifest, merges the files per mode, resolves `{references}`, and writes one typed TypeScript module per theme (`{ light?: Theme; dark?: Theme }`).
- **Tool (Decided): [Style Dictionary](https://github.com/style-dictionary/style-dictionary) v5**, which uses DTCG 2025.10 as its base format. Chosen over a script of our own and over writing themes directly in TypeScript (which drops the standard format).
- **Packaged (Decided 2026-12-05): [`dtcg-react-native`](https://www.npmjs.com/package/dtcg-react-native)** ([source](https://github.com/nthchild2/dtcg-react-native)), a dev dependency. It wraps Style Dictionary with the React Native conversions and the typed output. It started as this repo's `scripts/tokens/` and was extracted so the app carries no build code. Its settings are in `dtcg-react-native.config.json`: the contract's groups and `typeImport` (`ThemeDefinition` from `src/theme/types.ts`).
- **No command to run (Decided 2026-12-05):** `metro.config.js` wraps the config with `withDtcgReactNative`. When Metro starts (dev server and release bundles), it builds the themes before bundling; while the dev server runs, editing a token file rebuilds them and the app hot-reloads. Chosen over a Metro transformer that imports DTCG files directly, which loses the typed, committed output and can't tell when a theme's token files change.
- **Type safety:** the generated objects are checked with `satisfies ThemeDefinition`. **A theme that misses a semantic token fails the typecheck**, so an incomplete theme can't ship.
- **Build time, not runtime:** no JSON parsing or reference resolution on the device. Themes are plain objects, so switching costs a re-render.
- **Commands, theme folder format and errors:** the [package README](https://github.com/nthchild2/dtcg-react-native#readme). `npm run tokens:build` and `npm run tokens:check` run its CLI.
- **What the package expects:** standard DTCG in px, ms or s, hex or sRGB colours, typography with a line-height multiplier and the font file's name as `fontFamily`, and shadows as DTCG shadow objects. It rejects anything else (`em`, `rem`, `rgba()` strings, unknown types) rather than guessing. Any top-level group outside the contract's seven (for example `palette`) is private to the theme. A source that isn't DTCG has to be converted to DTCG first (§8).
- Generated files are committed, so TypeScript, Jest and reviewers see them without Metro. `npm run tokens:check` rebuilds and fails if the output changed; CI runs it once CI exists.

### Code layout (Decided)

```
tokens/
  brutal-glass/
    theme.json              the manifest: light and dark, each base + its colour file
    base.tokens.json        palette primitives, type, font, space, radius, motion
    light.tokens.json       colour and elevation, light
    dark.tokens.json        colour and elevation, dark
dtcg-react-native.config.json   the build's settings (the build itself is the npm package)
metro.config.js             runs the build when Metro starts and when tokens change
src/theme/                  the only place components get design values from
  types.ts                  the Theme type: the semantic contract (§3)
  generated/brutal-glass.ts build output (by Metro or tokens:build), committed, never edited by hand
  themes.ts                 the list of available themes
  useTheme.ts, createStyles.ts
  constants.ts              design values with no token (tap target, press offsets, drawer sizes)
src/ui/                     the component library: imports only from src/theme
```

Metro runs the build; `npm run tokens:build` runs it by hand. Brutal-Glass's files live in this repo; nothing links to the `design-systems` repo. How the DTCG files are produced from Brutal-Glass's own format is §8.

### Translating web tokens for React Native

Brutal-Glass was written for CSS, in its own list format. Turning it into what React Native accepts happens in two steps: the conversion to DTCG (§8), then the package. The last column says which.

| Brutal-Glass source | In the generated theme | Done by |
|---|---|---|
| `"16px"`, and unitless `"0"` | `16`, `0` (numbers) | Conversion writes `{ "value": 16, "unit": "px" }`; the package makes it a number |
| `letterSpacing: "-0.02em"` | points: em × font size, e.g. `-0.32` at 16px | Conversion (DTCG dimensions allow only px and rem; the package rejects em) |
| A CSS font stack (`"Inter", system-ui, ...`) plus a weight | The name of one loaded font file per family and weight (e.g. `Inter_600SemiBold`). On Android, `fontWeight` doesn't select a custom font's weight, so each text style names its exact font. | Conversion picks the file name; the package drops `fontWeight` |
| `lineHeight: "24px"` at 16px | `24` | Conversion writes the DTCG multiplier (`1.5`); the package turns it back into points |
| `"3px 3px 0 0 #000000"` (brick shadow) | `{ boxShadow: "3px 3px 0px 0px #000000" }`, which React Native supports on the New Architecture | Conversion parses it into a DTCG shadow object; the package writes the string |
| Colours with `{ light, dark }` values | One value per mode | Conversion splits them into `light.tokens.json` and `dark.tokens.json` |
| Motion (README only: 120ms and 220ms ease-out) | `{ duration: 120, easing: [0, 0, 0.58, 1] }` | Conversion writes DTCG `transition` tokens; the package converts them |

Fonts come from the `@expo-google-fonts` packages, loading only the weights the type tokens use. In Brutal-Glass's source every style up to 32px, headings included, is Inter; Bricolage Grotesque is only for display sizes (40px and up). So only Inter and JetBrains Mono are loaded for now: `Inter_400Regular` (caption, bodySmall, body), `Inter_600SemiBold` (title, label), `Inter_700Bold` (headline) and `JetBrainsMono_500Medium` (`font.mono`).

**Platforms:** iOS and Android only. Web isn't a target (the assignment asks for an app on a device), so there's no server-rendering or first-paint handling for the mode.

### Mapping Brutal-Glass onto the contract

Most semantic colours already exist in Brutal-Glass under close names (`color-fg-muted` → `fgMuted`, `color-primary-fg` → `onPrimary`, `color-accent-fg` → `onAccent`, `color-danger-text` → `dangerText`). Two gaps are filled by the conversion:

- **Motion** isn't in `tokens.json`, only in its README (80ms linear for state changes, 120ms and 220ms ease-out). The conversion adds `motion.feedback` (120ms ease-out) and `motion.object` (220ms ease-out).
- **`skeleton` and `scrim`** don't exist. The conversion defines them from primitives: `skeleton` = the sunken surface colour, `scrim` = `ink-1000` at 60% opacity, written as `#00000099` (the package accepts hex, not `rgba()`).

Radii: `control` → `radius-md` (8), `card` → `radius-lg` (14), `badge` → `radius-xs` (2), `pill` → `radius-full`. `elevation.card` → `shadow-brick-sm`, `elevation.control` → `shadow-brick-md` (6px, Brutal-Glass's button shadow). `elevation.focus` → `shadow-glow-focus`: a 2px lime ring and a soft 16px glow, written as a layered shadow (an array of two, supported from `dtcg-react-native` 0.2.0). `color.borderInk` → `color-border-ink` (black in both modes, the brutal button border). Space keeps Brutal-Glass's `space-N` steps up to 12, plus `gutter`. Each text style in the contract maps to one Brutal-Glass style: `caption` → `caption` (12), `bodySmall` → `body-sm` (14), `body` → `body-md` (16, Brutal-Glass's default body text), `title` → `heading-sm` (18), `headline` → `heading-md` (24), `label` → `label` at Brutal-Glass's small-button size (12, not its usual 13, so the scale stays at five sizes). The marquee and the display sizes (40px and up) are left out until a screen needs them.

**Glass and the mesh** (added for Post details): `glassTint` → `color-glass-tint`, `glassEdge` → `color-glass-edge`, `radius.glass` → `radius-xl` (22), and `meshA`–`meshC` → the three radial lights of Brutal-Glass's `--bg-mesh` (lime, rosa, and orange in light mode or oxblood in dark), at about half strength as in its `--bg-mesh-ambient`, so they stay behind text. `elevation.glass` → `shadow-glass-md` without its inset layer, because the package writes outer shadows only; that inset catch-light becomes `glassHighlight`, which `GlassPanel` draws as a 1px line along its top edge. Glass blur is left out: over the smooth mesh it barely shows, and a tint alone looks the same on iOS and Android.

---

## 6. Consuming tokens in the app

- **No React Context (Decided).** The assignment makes Zustand the client-state tool, so there's no `ThemeProvider`. The chosen theme and the mode preference live in the Zustand store (below). The themes themselves are static objects imported from `generated/`, not state.
- **`useTheme()`** reads the store and the phone's scheme, resolves the mode, and returns the matching `Theme` object. Components build styles with a small helper, `createStyles((theme, params) => ({ ... }))`, in a `styles.ts` beside the component. It returns the `useStyles` hook the component calls. Styles are cached per theme object and per params, so they're rebuilt only when the theme, the mode or a param changes.
- **Plain `StyleSheet`**, with no styling library. NativeWind (which the Boletify app uses) would add a dependency and a compile step this app doesn't need.
- **Fonts:** every theme's fonts are bundled at build time with `expo-font`, so switching themes never downloads anything. The root layout loads them with `useFonts` and keeps the splash screen up until they're ready, so text never renders in the system font first.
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

1. Create `tokens/<theme>/` with a manifest and DTCG token files that fill in the semantic contract.
2. Start Metro (or run `npm run tokens:build`): it writes `src/theme/generated/<theme>.ts`. `npm run typecheck` lists any missing tokens.
3. Check contrast: text at least 4.5:1, large text and control borders at least 3:1, in every mode.
4. Register the theme in `src/theme/themes.ts` (one line) so it appears in the drawer.
5. Load any new font files the theme names.

No component changes.

---

## 8. Getting Brutal-Glass in

Boletify's design system stores tokens in its own list format (`tokens.json`, one list per family), not DTCG, with CSS values. The package reads DTCG only (and, by design, never Brutal-Glass's format), so Brutal-Glass is converted to DTCG first: the "Conversion" column in §5's table, plus the mapping above. The package then does the rest. The conversion writes:

- `base.tokens.json`: a private `palette` group (every primitive colour), and the contract's `type`, `font`, `space`, `radius` and `motion`, referencing primitives where Brutal-Glass does.
- `light.tokens.json` / `dark.tokens.json`: the contract's `color` and `elevation`, one value per mode.
- `theme.json`: id `brutal-glass`, name "Brutal-Glass", default mode `light`, both modes.

Glass tints, the `*-hover`/`*-pressed` states, success/warning/info, display sizes and the marquee are left out until a screen needs them.

**One-off conversion (Decided 2026-12-05).** Brutal-Glass is converted to DTCG once, and only the DTCG files are committed. From then on `tokens/brutal-glass/` is the source of truth for this app and is edited by hand; no import script or copy of `tokens.json` stays in the repo. Chosen over a re-runnable import script: PostsApp is a throwaway app with no need to follow Brutal-Glass's later changes, so a script would be code kept only to be run once. The cost: later Brutal-Glass changes aren't picked up unless someone ports them by hand.

---

## 9. Open decisions

- **The app's default theme.** Not decided, and not Brutal-Glass by default. Until it's decided, the app starts in Brutal-Glass only because it's the only theme that exists.
- **Brand weight inside this app.** Brutal-Glass is built for a ticketing brand: lime call-to-action, brick shadows, Bricolage display type. How much of that a posts reader should carry (for example, whether cards get brick shadows) is a design call per screen, not a token question.
