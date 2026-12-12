# Brutal-Glass Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Brutal-Glass is a registered theme with its fonts loaded, and the app's root uses it in light and dark.

**Architecture:** A throwaway script (outside the repo) converts Brutal-Glass's `tokens.json` to DTCG once; only `tokens/brutal-glass/` is committed. `dtcg-react-native` (via Metro or `tokens:build`) generates `src/theme/generated/brutal-glass.ts`. The root layout loads the fonts and takes its colours from `useTheme()`.

**Tech Stack:** Expo SDK 58, Expo Router, `dtcg-react-native` 0.1, `@expo-google-fonts/inter`, `@expo-google-fonts/jetbrains-mono`, Jest (jest-expo).

**Spec:** `docs/THEMING.md` §3, §5–§8. Source: `/Users/nthchild1/Claude/Projects/design-systems/brutal-glass/system/tokens.json` (read only).

## Global Constraints

- Only the DTCG files are committed: no import script, no copy of `tokens.json` (§8).
- DTCG as the package expects: px/ms dimensions, hex colours (`scrim` = `#00000099`), typography line height as a multiplier, `fontFamily` = font file name, shadows as DTCG shadow objects, motion as `transition` (§5).
- Mapping per §5 "Mapping Brutal-Glass onto the contract": type `caption`/`body-sm`/`body-md`/`heading-sm`/`heading-md`; radius `control`=md, `card`=lg, `badge`=xs, `pill`=full; `elevation.card` = `shadow-brick-sm`; motion 120ms and 220ms ease-out `[0, 0, 0.58, 1]`; `skeleton` = sunken surface.
- Fonts: `Inter_400Regular`, `Inter_600SemiBold`, `Inter_700Bold`, `JetBrainsMono_500Medium` only. Install with `npx expo install`.
- Theme id `brutal-glass`, name "Brutal-Glass", `defaultMode: "light"`, both modes.
- No React Context; plain `StyleSheet`; iOS and Android only.

## Review Focus

1. A theme names a font file the app doesn't load: text silently falls back to the system font. Pinned in Task 2 (every `fontFamily` in every registered theme is a loaded font).
2. A text/background pair below §7's contrast (4.5:1 text, 3:1 control borders) in either mode. Pinned in Task 1.
3. Dark mode not reaching the root: header, background or status bar stay light. Pinned in Task 2 (`rootColors` per mode).
4. Committed generated output going stale after a hand edit to the tokens. Covered by `npm run tokens:check` in each task's verification.
5. Text rendering before the fonts load. Task 2 holds the splash screen until `useFonts` reports loaded or failed.

---

### Task 1: Brutal-Glass as DTCG, generated and registered

**Files:**
- Create: `tokens/brutal-glass/{theme.json,base.tokens.json,light.tokens.json,dark.tokens.json}` (by a scratchpad script, then read by hand), `src/theme/generated/brutal-glass.ts` (generated), `src/theme/__tests__/brutal-glass.test.ts`
- Delete: `tokens/.gitkeep`
- Modify: `src/theme/themes.ts`

**Interfaces:**
- Produces: `themes: readonly ThemeDefinition[]` containing `theme` from `./generated/brutal-glass` (id `brutal-glass`).

- [ ] **Step 1: Write `brutal-glass.test.ts`** against `themes` from `../themes`:
  - `themes.map((t) => t.id)` equals `['brutal-glass']`.
  - light: `color.bg` `#f4f4f8`, `color.primary` `#08080c`, `color.onPrimary` `#c6ff2e`, `color.scrim` `#00000099`, `color.skeleton` `#e8e8f0`; dark: `color.bg` `#08080c`, `color.primary` `#c6ff2e`, `color.dangerText` `#ff6b7a`.
  - `type.body` = `{ fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 }`; `type.title.fontFamily` `Inter_600SemiBold`; `type.headline` = `{ fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 30, letterSpacing: -0.24 }`; `type.caption.letterSpacing` `0.24`.
  - `font.mono` `JetBrainsMono_500Medium`; `space['4']` 16, `space.gutter` 20; `radius` `{ control: 8, card: 14, badge: 2, pill: 9999 }`; `elevation.card.boxShadow` `'3px 3px 0px 0px #000000'` in both modes; `motion.object` `{ duration: 220, easing: [0, 0, 0.58, 1] }`.
  - Contrast (WCAG relative luminance), in each mode: `fg`, `fgMuted` on `bg` and `surface` ≥ 4.5; `onPrimary` on `primary`, `onAccent` on `accent`, `dangerText` on `bg` ≥ 4.5; `borderStrong` on `surface` ≥ 3.
  Run `npx jest brutal-glass`. Expected: FAIL (no themes registered).
- [ ] **Step 2: Convert.** A Python script in the session scratchpad reads `tokens.json` and writes the four files per Global Constraints and THEMING §8 (`palette` group of primitives in `base`; contract colours as references to `palette` where Brutal-Glass's value equals a primitive, otherwise hex). Read the four files by hand.
- [ ] **Step 3:** `npm run tokens:build`, register the theme in `themes.ts`, delete `tokens/.gitkeep`. Run `npx jest && npm run typecheck && npm run tokens:check`. Expected: PASS. If a contrast pair fails, stop and report it: Brutal-Glass's colours are the user's design, not changed silently.
- [ ] **Step 4:** Commit: `Add the Brutal-Glass theme`.

### Task 2: Fonts and the themed root

**Files:**
- Create: `src/theme/fonts.ts`, `src/theme/rootColors.ts`, `src/theme/__tests__/fonts.test.ts`, `src/theme/__tests__/rootColors.test.ts`
- Modify: `src/app/_layout.tsx`, `src/theme/index.ts` (export the new modules), `package.json` (fonts)

**Interfaces:**
- Consumes: `themes` (Task 1), `useTheme()`.
- Produces:
  ```ts
  export const fonts: Record<string, number>;           // fonts.ts: font file name → asset, for useFonts
  export function rootColors(theme: Theme): {           // rootColors.ts
    statusBar: 'light' | 'dark';                        // 'light' text on dark themes
    screen: { headerStyle: { backgroundColor: string }; headerTintColor: string;
              headerTitleStyle: { fontFamily: string }; contentStyle: { backgroundColor: string } };
  };
  ```

- [ ] **Step 1: Tests.**
  - `fonts.test.ts`: for every registered theme and mode, every `type.*.fontFamily` and every `font.*` is a key of `fonts`; `Object.keys(fonts)` equals the four Global Constraint names.
  - `rootColors.test.ts` with `makeTheme` from `theme.helper`: light → `statusBar: 'dark'`, dark → `'light'`; `contentStyle.backgroundColor` = `color.bg`; `headerStyle.backgroundColor` = `color.bg`; `headerTintColor` = `color.fg`; `headerTitleStyle.fontFamily` = `type.title.fontFamily`.
  Run: FAIL (modules missing).
- [ ] **Step 2:** `npx expo install @expo-google-fonts/inter @expo-google-fonts/jetbrains-mono`. Implement `fonts.ts` and `rootColors.ts`. Run `npx jest`: PASS.
- [ ] **Step 3: `_layout.tsx`.** `SplashScreen.preventAutoHideAsync()` at module scope; `useFonts(fonts)`; hide the splash and render once loaded or errored (`null` before); `<StatusBar style={statusBar} />` from `expo-status-bar` and `<Stack screenOptions={screen} />`, from `rootColors(useTheme())`.
- [ ] **Step 4:** `npx jest && npm run typecheck && npm run lint && npm run tokens:check`. Expected: all pass. Commit: `Load Brutal-Glass's fonts and theme the root`.

### Task 3: See it on a device

- [ ] **Step 1:** Build and launch in the iOS Simulator; screenshot in light, switch the simulator to dark, screenshot. Expected: background `#f4f4f8` / `#08080c`, header and status bar follow, title in Inter SemiBold.
- [ ] **Step 2:** Push `feature/brutal-glass`, open a PR into `develop` with the THEMING update, this plan and both screenshots described.
