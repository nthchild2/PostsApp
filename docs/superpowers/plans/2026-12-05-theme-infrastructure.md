# Theme Infrastructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the app-side theming infrastructure (token build, typed theme contract, theme resolution, Zustand preferences, `useTheme`, `makeStyles`) with no real theme in it yet.

**Architecture:** Style Dictionary v5 reads each theme's DTCG files, merges them per mode and resolves `{references}`. Our own pure converters turn the resolved values into React Native values, and our own formatter writes one typed module per theme that `satisfies ThemeDefinition`. In the app, a pure `resolveTheme()` picks the theme and mode from the Zustand preferences and the phone's scheme; `useTheme()` is a thin hook over it, and `makeStyles()` memoizes styles per theme object. A small fixture theme exercises everything; Brutal-Glass comes later.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript 6, Style Dictionary 5.8, Zustand 5, AsyncStorage, Jest (`jest-expo`) + React Native Testing Library for app code, Node 22's built-in test runner for the build script.

**Spec:** `docs/THEMING.md` (approved 2026-12-05). Read §3, §5 and §6 before starting.

## Global Constraints

- No React Context for theming. Theme id and mode preference live in a Zustand store (THEMING §6).
- Components get design values only from `src/theme`. Nothing in this plan touches `src/app` or `src/ui`.
- Generated files live in `src/theme/generated/`, are committed, and are never edited by hand.
- iOS and Android only; no web handling.
- Dependencies are installed with `npx expo install` (AGENTS.md). Run `npm run lint` and `npm run typecheck` before calling any task done.
- Do not create `tokens/brutal-glass/`, the import script or `generated/brutal-glass.ts`. Not in scope.
- **My call, flagged for the user:** preferences persist with `@react-native-async-storage/async-storage` through Zustand's `persist`. Favorites will reuse the same storage.

## Review Focus

1. **A theme missing a semantic token:** the typecheck must fail. Pinned by `contract.typecheck.ts` in Task 1.
2. **A broken reference (`{color.nope}`) or a manifest naming a missing file / a `defaultMode` it doesn't define:** the build must exit non-zero with the theme id and the token path or file in the message. Pinned in Task 1.
3. **Units React Native can't take (`rem`, `em`, `s` durations converted wrongly):** px → number, ms → number, `s` → ms; anything else throws. Pinned in Task 1.
4. **The phone reports no scheme** (`null` / `'unspecified'`): use the theme's `defaultMode`. Pinned in Task 2.
5. **A persisted theme id that's no longer registered:** fall back to the first registered theme, don't crash. Pinned in Task 2.

---

## Prerequisite

`docs/THEMING.md` has uncommitted design changes on `feature/ux-and-theming-docs` (PR #2). With the user's OK, commit them there, then create `feature/theme-infrastructure` from that branch (or from `develop` once PR #2 is merged).

---

### Task 1: Theme contract and the Style Dictionary build

**Files:**
- Create: `src/theme/types.ts`
- Create: `src/theme/__tests__/contract.typecheck.ts`
- Create: `scripts/tokens/convert.mts`, `scripts/tokens/build.mts`, `scripts/tokens/tsconfig.json`
- Create: `scripts/tokens/__tests__/convert.test.mts`, `scripts/tokens/__tests__/build.test.mts`
- Create: `scripts/tokens/__fixtures__/test-theme/{theme.json,base.tokens.json,light.tokens.json,dark.tokens.json}`
- Create: `scripts/tokens/__fixtures__/broken-reference/…`, `scripts/tokens/__fixtures__/bad-manifest/…` (minimal, one problem each)
- Create (generated, committed): `src/theme/__fixtures__/test-theme.ts`
- Modify: `package.json` (scripts, dev dependency `style-dictionary`)

**Interfaces:**
- Produces, in `src/theme/types.ts`:
  ```ts
  export type Mode = 'light' | 'dark';
  export type TextStyle = { fontFamily: string; fontSize: number; lineHeight: number; letterSpacing: number };
  export type Motion = { duration: number; easing: [number, number, number, number] };
  export type Theme = {
    mode: Mode;
    color: Record<'bg'|'surface'|'surfaceSunken'|'fg'|'fgMuted'|'fgSubtle'|'border'|'borderStrong'|'primary'|'onPrimary'|'accent'|'onAccent'|'dangerText'|'scrim'|'skeleton', string>;
    type: Record<'caption'|'bodySmall'|'body'|'title'|'headline', TextStyle>;
    font: Record<'body'|'mono', string>;
    space: Record<'0'|'1'|'2'|'3'|'4'|'5'|'6'|'8'|'10'|'12'|'gutter', number>;
    radius: Record<'control'|'card'|'badge'|'pill', number>;
    elevation: { card: { boxShadow: string } };
    motion: Record<'feedback'|'object', Motion>;
  };
  export type ThemeDefinition = { id: string; name: string; defaultMode: Mode; modes: Partial<Record<Mode, Theme>> };
  ```
- Produces, in `scripts/tokens/build.mts`: `buildThemes(opts: { tokensDir: string; outDir: string }): Promise<string[]>` (returns written file paths) and a CLI: `node scripts/tokens/build.mts [--check]`.
- Manifest format (`theme.json`): `{ "id": string, "name": string, "defaultMode": "light"|"dark", "modes": { "light"?: string[], "dark"?: string[] } }`, where each mode lists the token files to merge, in order.

- [ ] **Step 1: Install and wire scripts.** `npx expo install style-dictionary -- --save-dev` (or `npm i -D style-dictionary@^5.8`). Add scripts: `"typecheck": "tsc --noEmit && tsc --noEmit -p scripts/tokens"`, `"test:scripts": "node --test scripts/tokens/__tests__/"`, `"tokens:build": "node scripts/tokens/build.mts"`, `"tokens:check": "node scripts/tokens/build.mts --check"`. `scripts/tokens/tsconfig.json` extends the root config with `module`/`moduleResolution` `nodenext`, `allowImportingTsExtensions: true`, `noEmit: true`, `include: ["**/*.mts"]`. Node 22.18+ runs `.mts` directly (type stripping), so no build tool is needed.

- [ ] **Step 2: Write the contract type test** `src/theme/__tests__/contract.typecheck.ts`: build a valid `Theme` literal (it must compile), then a copy with `color.bg` removed assigned to `Theme` under `// @ts-expect-error`. Run `npm run typecheck`: FAIL (types don't exist yet).

- [ ] **Step 3: Create `src/theme/types.ts`** exactly as in Interfaces. Run `npm run typecheck`: PASS.

- [ ] **Step 4: Write converter tests** `convert.test.mts` (node:test + `node:assert/strict`) for `convert.mts`'s exports:
  - `toNumber({ value: 16, unit: 'px' }) === 16`; `toNumber('16px') === 16`; `toNumber({ value: 1, unit: 'rem' })` throws `/rem/`.
  - `toMs({ value: 120, unit: 'ms' }) === 120`; `toMs({ value: 0.2, unit: 's' }) === 200`.
  - `toColor('#FFFFFF') === '#ffffff'`; `toColor({ colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.6 }) === '#00000099'`; `toColor({ colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' }) === '#ffffff'`; any other `colorSpace` throws.
  - `toTextStyle({ fontFamily: ['Inter_400Regular', 'system-ui'], fontSize: { value: 16, unit: 'px' }, fontWeight: 400, lineHeight: 1.5, letterSpacing: { value: 0.16, unit: 'px' } })` deep-equals `{ fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0.16 }` (first family wins; `fontWeight` is dropped; `lineHeight` is a DTCG multiplier → points, rounded to 2 decimals).
  - `toShadow({ color: '#000000', offsetX: {value:3,unit:'px'}, offsetY: {value:3,unit:'px'}, blur: {value:0,unit:'px'}, spread: {value:0,unit:'px'} }) === '3px 3px 0px 0px #000000'`.
  - `toMotion({ duration: {value:120,unit:'ms'}, delay: {value:0,unit:'ms'}, timingFunction: [0, 0, 0.58, 1] })` deep-equals `{ duration: 120, easing: [0, 0, 0.58, 1] }`.
  - `convertToken({ $type, $value })` dispatches by `$type`: `color`→`toColor`, `dimension`→`toNumber`, `duration`→`toMs`, `typography`→`toTextStyle`, `shadow`→`toShadow`, `transition`→`toMotion`, `fontFamily`→first family string; unknown `$type` throws naming it.

  Run `npm run test:scripts`: FAIL.

- [ ] **Step 5: Implement `scripts/tokens/convert.mts`.** Pure functions, no Style Dictionary import. Run: PASS.

- [ ] **Step 6: Write the fixture theme** `__fixtures__/test-theme/`: manifest `{ id: 'test-theme', name: 'Test theme', defaultMode: 'light', modes: { light: ['base.tokens.json','light.tokens.json'], dark: ['base.tokens.json','dark.tokens.json'] } }`. `base` holds two primitives (`palette.white` `#ffffff`, `palette.black` `#000000`) plus every non-colour group of the contract; `light`/`dark` hold `color.*` (by reference to the primitives, plus `scrim` as an srgb object with alpha 0.6) and `elevation.card`. Fill every contract key; values are arbitrary but must include `type.body` = the `toTextStyle` example above and `motion.feedback` = the `toMotion` example.

- [ ] **Step 7: Write build tests** `build.test.mts`, each calling `buildThemes` into a fresh `fs.mkdtemp` dir:
  - `test-theme` writes one file, `test-theme.ts`; importing it gives `theme.id === 'test-theme'`, `theme.modes.light.color.bg === '#ffffff'`, `theme.modes.dark.color.bg === '#000000'`, `theme.modes.light.mode === 'light'`, `theme.modes.light.type.body.lineHeight === 24`, `theme.modes.dark.color.scrim === '#00000099'`.
  - The file's text starts with a `// Generated by scripts/tokens/build.mts. Do not edit.` header and contains `satisfies ThemeDefinition`.
  - `broken-reference` rejects with a message containing `broken-reference` and the token path.
  - `bad-manifest` (a `defaultMode` not in `modes`, and a missing file) rejects with a message naming the theme and the problem.
  - Running twice gives byte-identical output (stable key order, so `--check` is reliable).

  Run: FAIL.

- [ ] **Step 8: Implement `buildThemes` and the CLI in `build.mts`.** For each `tokensDir/*/theme.json`: validate the manifest; per mode, `new StyleDictionary({ source: <files>, usesDtcg: true, log: { verbosity: 'silent', errors: { brokenReferences: 'throw' } }, platforms: { rn: { transforms: [] } } })`, then `getPlatformTokens('rn')` for resolved values; run `convertToken` over each token and nest by path into a `Theme`; set `mode`. Emit `import type { ThemeDefinition } from '<relative path to src/theme/types>';` and `export const theme = { … } satisfies ThemeDefinition;` with keys in a fixed order. Prefix every error with the theme id. CLI: default `tokensDir` = `tokens/`, `outDir` = `src/theme/generated/`; a missing `tokens/` dir builds nothing and exits 0. `--check` builds into a temp dir, compares with `outDir` (extra, missing or changed files), prints the differing paths and exits 1 on any difference. Run: PASS.

- [ ] **Step 9: Generate the committed fixture** into `src/theme/__fixtures__/` (`buildThemes({ tokensDir: 'scripts/tokens/__fixtures__', outDir: 'src/theme/__fixtures__' })` limited to `test-theme`; add a `tokens:fixture` script for it). Run `npm run typecheck`: PASS, which proves the generated module satisfies the contract.

- [ ] **Step 10: Verify and commit.** `npm run test:scripts && npm run typecheck && npm run lint && npm run tokens:check` all pass (`tokens:check` passes with no `tokens/` dir).
  ```bash
  git add package.json package-lock.json scripts/tokens src/theme
  git commit -m "Add the theme contract and the Style Dictionary token build"
  ```

---

### Task 2: Theme resolution and the preferences store

**Files:**
- Create: `src/theme/resolve.ts`, `src/theme/themes.ts`, `src/theme/store.ts`
- Create: `src/theme/__tests__/resolve.test.ts`, `src/theme/__tests__/store.test.ts`
- Create: `jest.config.js`
- Modify: `package.json` (test deps and `"test": "jest"`)

**Interfaces:**
- Consumes: `Theme`, `ThemeDefinition`, `Mode` from `src/theme/types.ts`; the fixture `theme` export from `src/theme/__fixtures__/test-theme.ts`.
- Produces:
  ```ts
  // resolve.ts
  export type ModePreference = 'system' | Mode;
  export type SystemScheme = 'light' | 'dark' | 'unspecified' | null | undefined;
  export function resolveMode(def: ThemeDefinition, preference: ModePreference, system: SystemScheme): Mode;
  export function resolveTheme(registry: readonly ThemeDefinition[], themeId: string | null, preference: ModePreference, system: SystemScheme): Theme;
  // themes.ts
  export const themes: readonly ThemeDefinition[]; // empty until a theme is generated; adding one is one line
  // store.ts
  export type ThemePreferences = { themeId: string | null; modePreference: ModePreference; setThemeId(id: string | null): void; setModePreference(p: ModePreference): void };
  export const useThemePreferences: UseBoundStore<StoreApi<ThemePreferences>>; // persisted
  ```

- [ ] **Step 1: Install test tooling and storage.** `npx expo install jest-expo jest @types/jest @testing-library/react-native -- --save-dev`; `npx expo install zustand @react-native-async-storage/async-storage`. `jest.config.js`: `preset: 'jest-expo'`, `testPathIgnorePatterns` for `/scripts/` and `contract.typecheck.ts`, `moduleNameMapper` for `^@/(.*)$` → `<rootDir>/src/$1`, and the AsyncStorage jest mock (`@react-native-async-storage/async-storage/jest/async-storage-mock`). Script `"test": "jest"`.

- [ ] **Step 2: Write `resolve.test.ts`** using the fixture (light and dark) and a light-only copy (`{ ...fixture, id: 'light-only', modes: { light: fixture.modes.light } }`):
  - `resolveMode(fixture, 'system', 'dark') === 'dark'`; `('system', 'light') === 'light'`.
  - `('system', null)`, `('system', 'unspecified')` and `('system', undefined)` all `=== fixture.defaultMode`.
  - `('dark', 'light') === 'dark'` (an explicit preference beats the phone).
  - `resolveMode(lightOnly, 'dark', 'dark') === 'light'` (unsupported mode → `defaultMode`).
  - `resolveTheme([fixture], 'test-theme', 'dark', 'light') === fixture.modes.dark` (same object, so `makeStyles` can cache on identity).
  - `resolveTheme([fixture, lightOnly], 'gone', 'system', 'light') === fixture.modes.light` (unknown id → first registered).
  - `resolveTheme([fixture], null, …)` uses the first registered theme.
  - `resolveTheme([], null, 'system', 'light')` throws `/No themes registered/`.

  Run `npm test`: FAIL.

- [ ] **Step 3: Implement `resolve.ts` and `themes.ts`** (`export const themes: readonly ThemeDefinition[] = [];` with a comment pointing at THEMING §7). Run: PASS.

- [ ] **Step 4: Write `store.test.ts`:** defaults are `{ themeId: null, modePreference: 'system' }`; the setters update state; after `setModePreference('dark')` the persisted JSON (read through the AsyncStorage mock under key `theme-preferences`) contains `"modePreference":"dark"`; only `themeId` and `modePreference` are persisted (`partialize`), with `version: 1`. Reset the store between tests (`useThemePreferences.setState(initial, true)` and `AsyncStorage.clear()`). Run: FAIL.

- [ ] **Step 5: Implement `store.ts`** with Zustand `create` + `persist` + `createJSONStorage(() => AsyncStorage)`, name `theme-preferences`. Run: PASS.

- [ ] **Step 6: Verify and commit.** `npm test && npm run typecheck && npm run lint` pass.
  ```bash
  git add package.json package-lock.json jest.config.js src/theme
  git commit -m "Add theme resolution and the persisted theme preferences store"
  ```

---

### Task 3: `useTheme` and `makeStyles`

**Files:**
- Create: `src/theme/useTheme.ts`, `src/theme/makeStyles.ts`, `src/theme/index.ts`
- Create: `src/theme/__tests__/useTheme.test.tsx`, `src/theme/__tests__/makeStyles.test.tsx`

**Interfaces:**
- Consumes: `resolveTheme`, `ModePreference` (Task 2), `themes` (Task 2), `useThemePreferences` (Task 2), `Theme` (Task 1).
- Produces:
  ```ts
  export function useTheme(): Theme;  // reads the store + useColorScheme() from 'react-native', calls resolveTheme(themes, …)
  export function makeStyles<T extends StyleSheet.NamedStyles<T>>(factory: (theme: Theme) => T): () => T;
  // index.ts re-exports: useTheme, makeStyles, useThemePreferences, types (Theme, Mode, ModePreference, ThemeDefinition)
  ```

- [ ] **Step 1: Write `useTheme.test.tsx`.** `jest.mock('@/theme/themes', () => ({ themes: [fixture] }))`; mock `useColorScheme` (`jest.spyOn(ReactNative, 'useColorScheme')`). With `renderHook(useTheme)`:
  - system `'dark'`, preference `'system'` → returns `fixture.modes.dark`.
  - `act(() => useThemePreferences.getState().setModePreference('light'))` → rerenders and returns `fixture.modes.light`.
  - system scheme changes from `'light'` to `'dark'` with preference `'system'` → result updates on rerender.

  Run `npm test`: FAIL.

- [ ] **Step 2: Implement `useTheme.ts`.** Select the two preference fields with separate selectors (no object selector, to avoid re-render loops). Run: PASS.

- [ ] **Step 3: Write `makeStyles.test.tsx`:**
  - `const useStyles = makeStyles(t => ({ card: { backgroundColor: t.color.surface, padding: t.space['4'] } }))`; inside a hook render with the light fixture, `card.backgroundColor === fixture.modes.light.color.surface`.
  - The factory runs once per theme object: render twice with the same mode → `factory` called once and the returned object is the same reference; switch mode → called again and returns a different object; switch back → cached object again (no new call).

  Run: FAIL.

- [ ] **Step 4: Implement `makeStyles.ts`:** returns a hook that calls `useTheme()` and looks the theme up in a `WeakMap<Theme, T>` local to that `makeStyles` call, creating with `StyleSheet.create(factory(theme))` on a miss. Add `index.ts`. Run: PASS.

- [ ] **Step 5: Verify and commit.** `npm test && npm run test:scripts && npm run typecheck && npm run lint && npm run tokens:check` all pass.
  ```bash
  git add src/theme
  git commit -m "Add useTheme and makeStyles"
  ```

---

## Not in this plan (next, per THEMING.md)

- `import-brutal-glass.ts`, `tokens/brutal-glass/`, the generated Brutal-Glass theme and registering it in `themes.ts`.
- Font loading, and wiring the navigation theme, status bar and system background in `src/app/_layout.tsx`. Those need a registered theme; until then nothing in the app calls `useTheme()`, because it throws with no themes.
