# Styles in their own file, and createStyles with params

**Status:** approved 2026-12-07 ("I meant their own file in the same folder", then "Yes, open both PRs" so this could start from develop).

**Why:** component files mixed layout and styles, and `makeStyles` couldn't take values from the component, so styles that depend on a prop had to be picked in the JSX (`isActive && styles.itemActive`).

## Decisions (user, 2026-12-07)
- **Styles live in their own file in the component's folder:** `styles.ts` beside `PostCard.tsx`, not a `styles/` folder.
- **`makeStyles` is renamed `createStyles`** (it mirrors `StyleSheet.create`), and still returns the `useStyles` hook the component calls.
- **`useStyles` can take params**, as in `useStyles(isDarkMode)` or `useStyles({ isActive })`.
- **Design values with no token go in one constants file** that the whole app imports, not ad hoc in each styles file ("Things like these should live in a constants file where we can reference it across the app").

## Goals
- Every component and screen that has styles gets a `styles.ts` exporting `useStyles`.
- Params are typed from the factory: a factory without params gives `useStyles()`, one with params makes them required.
- Styles stay cached: rebuilt only when the theme, the mode or a param changes.

## Non-goals
- Rewriting existing conditional styles (`pressed && styles.pressed`) to use params. They work; new code can use params where it reads better.
- Components with no styles of their own (Icon, Text, IconButton) get no `styles.ts`.
- Tests (deferred).

## Anti-goals
- Rebuilding a stylesheet on every render.
- Needing a param for light and dark mode: the theme already follows the mode.

## Approaches considered
| Params | Trade-off |
|---|---|
| **Cache per theme, then per params' JSON (chosen)** | Shared across every instance and survives remounts. Params must be plain values, and each distinct value adds an entry, so continuous values belong in inline styles. |
| `useMemo` in each component | No shared cache, and an object param is a new object every render, so it would rebuild unless callers memoize it. |
| No cache, rely on the React Compiler | Each instance rebuilds its stylesheet; the compiler only memoizes within one component. |

## Design
- `src/theme/createStyles.ts` (renamed from `makeStyles.ts`): `createStyles<T, P = never>(factory: (theme, params: P) => T)` returns `useStyles(...params)`, where the argument list is empty when `P` is `never`. A param is a string, number, boolean, null or undefined, or an object of those (`StyleParams`, exported).
- Each component's `const useStyles = makeStyles(...)` moves to `styles.ts` as `export const useStyles = createStyles(...)`. IconButton's inline `StyleSheet` moves to a `styles.ts` too.
- `src/theme/constants.ts`, exported from `@/theme`: `TAP_TARGET` (44, was in Button and IconButton), `PRESS_OFFSET` (`sm` 3 for card and IconButton, `md` 6 for Button), `DRAWER_WIDTH`, `DRAWER_ROW_HEIGHT`, `DRAWER_SWIPE_EDGE`, `READABLE_WIDTH` (Empty State) and `SKELETON_PULSE` (both skeletons). They sit in the theme because the theme is already "the only place components get design values from".
- Behaviour values (search delay, skeleton delay, page size, retries, skeleton counts) stay with their code.
- `styles.ts` is internal: not in the component's index.

### Docs
- `src/components/GUIDELINES.md`: Styling, and the folder example.
- `src/screens/GUIDELINES.md`: the screen folder example.
- `docs/THEMING.md` §6 and the file tree (adds `constants.ts`).

## Left to the builder
- JSDoc wording.
