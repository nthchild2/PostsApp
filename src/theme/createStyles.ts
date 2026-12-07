import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import type { Theme } from './types';
import { useTheme } from './useTheme';

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** A value styles can depend on: a flag, a variant name or a number from a small set. */
type StyleParam = string | number | boolean | null | undefined;

/** What a `useStyles` hook can take: one value, or an object of them. */
export type StyleParams = StyleParam | Readonly<Record<string, StyleParam>>;

/**
 * Declares styles as a function of the theme, and optionally of params, and returns the
 * `useStyles` hook a component calls. Styles live in a `styles.ts` beside the component:
 *
 *   // styles.ts
 *   export const useStyles = createStyles((t, { isActive }: { isActive: boolean }) => ({
 *     item: { backgroundColor: isActive ? t.color.surfaceSunken : t.color.bg },
 *   }));
 *   // DrawerItem.tsx
 *   const styles = useStyles({ isActive });
 *
 * Without params, the hook takes nothing: `createStyles((t) => ...)` gives `useStyles()`.
 *
 * Styles are cached per theme object, and per params within it, so they're rebuilt only when
 * the theme, the mode or a param changes, not on every render. Params are keyed by their values,
 * so keep them to a small set (flags, variant names); a value that changes continuously, such as
 * a width while dragging, belongs in an inline style instead.
 *
 * The mode isn't a param: `t.mode` and the theme's colours already follow it.
 */
export function createStyles<T extends NamedStyles, P extends StyleParams = never>(
  factory: (theme: Theme, params: P) => T,
): (...params: [P] extends [never] ? [] : [params: P]) => Readonly<T> {
  // Keyed on the theme object itself; resolveTheme always returns the same object for a theme and mode.
  const cache = new WeakMap<Theme, Map<string, Readonly<T>>>();
  return function useStyles(...args: [P] extends [never] ? [] : [params: P]) {
    const params = args[0] as P;
    const theme = useTheme();
    let byParams = cache.get(theme);
    if (!byParams) {
      byParams = new Map();
      cache.set(theme, byParams);
    }
    // JSON.stringify(undefined) is undefined, so no params share the '' key.
    const key = JSON.stringify(params) ?? '';
    let styles = byParams.get(key);
    if (!styles) {
      styles = StyleSheet.create(factory(theme, params));
      byParams.set(key, styles);
    }
    return styles;
  };
}
