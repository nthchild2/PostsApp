# Token scripts

These scripts turn design-token files into typed TypeScript themes that the app imports. The design behind them is in [docs/THEMING.md](../../docs/THEMING.md).

## Why a build step

- **One standard format.** Themes are written in the [W3C design-tokens format (DTCG)](https://www.designtokens.org/), so they can come from Figma plugins, Tokens Studio or another design system without custom glue.
- **Typed output.** Every generated theme ends in `satisfies ThemeDefinition`. A theme that misses one of the semantic tokens in [`src/theme/types.ts`](../../src/theme/types.ts) fails `npm run typecheck`, so an incomplete theme can't ship.
- **Nothing to do at runtime.** References are resolved and units converted at build time. On the device a theme is a plain object, and switching themes is just a re-render.
- **Standard tooling.** [Style Dictionary](https://styledictionary.com) v5 merges the files and resolves `{references}`. We only write the part that's specific to React Native: converting values (`convert.mts`) and writing the module (`build.mts`).

## The flow

```
tokens/<theme>/theme.json            which files make up each mode
tokens/<theme>/*.tokens.json         DTCG tokens: primitives + the semantic contract
        │
        │  build.mts: per mode, Style Dictionary merges the files and resolves references,
        │  then convert.mts turns each value into what React Native accepts
        ▼
src/theme/generated/<theme>.ts       export const theme = { id, name, defaultMode, modes: { light, dark } }
        │                            satisfies ThemeDefinition   (committed, never edited by hand)
        ▼
src/theme/themes.ts                  registers the theme (one line); useTheme() picks it up
```

Only the contract's top-level groups (`color`, `type`, `font`, `space`, `radius`, `elevation`, `motion`) are written out. Any other group, such as a `palette` of raw colours, is a primitive: it can be referenced but stays private to the theme.

## Commands

| Command | What it does | When to run it |
|---|---|---|
| `npm run tokens:build` | Builds every theme in `tokens/` into `src/theme/generated/`, and deletes generated files whose theme no longer exists (removed or renamed). | After changing any token file. Commit the generated files with the token change. |
| `npm run tokens:check` | Builds into a temp folder and compares with `src/theme/generated/`. Exits 1 and lists the files that differ. | Before committing, and in CI once CI exists. It catches token edits committed without a rebuild, and hand edits to generated files. |
| `npm run tokens:fixture` | Rebuilds the test theme (`__fixtures__/test-theme`) into `src/theme/__fixtures__/test-theme.ts`. | After changing the test theme or the build. The app's tests import this file, and the typecheck checks it against the contract. |
| `npm run test:scripts` | Runs the build's own tests with Node's built-in test runner. | After changing `convert.mts` or `build.mts`. |

The scripts are TypeScript (`.mts`) run directly by Node 22.18+, which strips the types. There's no compile step.

## A theme folder

```
tokens/my-theme/
  theme.json
  base.tokens.json     everything that doesn't change between light and dark
  light.tokens.json    light-mode colours and elevation
  dark.tokens.json     dark-mode colours and elevation
```

`theme.json` lists, for each mode, the files to merge in order:

```json
{
  "id": "my-theme",
  "name": "My theme",
  "defaultMode": "light",
  "modes": {
    "light": ["base.tokens.json", "light.tokens.json"],
    "dark": ["base.tokens.json", "dark.tokens.json"]
  }
}
```

A theme can support only one mode. `defaultMode` is used whenever the requested mode isn't supported.

## How values are converted

| DTCG `$type` | Becomes |
|---|---|
| `color` (hex string, or an `srgb` colour object) | A lowercase hex string; `#rrggbbaa` when alpha is below 1 |
| `dimension` (`px`) | A number |
| `duration` (`ms` or `s`) | Milliseconds |
| `fontFamily` | The first family in the list. It must be the name of a loaded font file (e.g. `Inter_600SemiBold`), because on Android `fontWeight` doesn't pick a custom font's weight. |
| `typography` | `{ fontFamily, fontSize, lineHeight, letterSpacing }`. Line height is a DTCG multiplier, converted to points. `fontWeight` is dropped (see `fontFamily`). |
| `shadow` | `{ boxShadow: '3px 3px 0px 0px #000000' }`, ready to spread into a style |
| `transition` | `{ duration, easing }` (easing is a cubic-bezier array) |

Anything React Native can't express exactly fails the build instead of being guessed: `rem` or `em` units, colour strings that aren't hex, non-sRGB colour objects, and unknown token types.

## When the build fails

Every error names the theme, and the mode or token where it can:

- `Theme "x": defaultMode "dark" is not one of its modes (light)`: fix `theme.json`.
- `Theme "x": id "My Theme" must be lowercase letters, digits and dashes`: the id becomes the generated file's name.
- `Theme "x": the id is used by both a/ and b/`: two theme folders declare the same id.
- `Theme "x": token file "y.tokens.json" (mode "light") not found`: a path in `theme.json` is wrong.
- `Theme "x" (light): Reference Errors: … tries to reference {color.nope}, which is not defined. Tokens with a broken reference: "color.bg"`: a `{reference}` points at a token that doesn't exist in that mode's files. The last line names the token holding it, even inside a shadow or type style.
- `Theme "x" (dark), token "space.4": Unsupported unit "rem"`: the value can't be converted. Write it in `px`.

## Adding a theme

1. Create `tokens/<theme>/` with a `theme.json` and token files that fill in every token in `src/theme/types.ts`.
2. Run `npm run tokens:build`, then `npm run typecheck`. The typecheck lists any missing tokens.
3. Check contrast in every mode: text at least 4.5:1, large text and control borders at least 3:1.
4. Add the generated theme to `src/theme/themes.ts`.
