import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import type { Theme } from './types';
import { useTheme } from './useTheme';

/**
 * Declares a component's styles as a function of the theme, and returns a hook
 * that gives the styles for the current theme:
 *
 *   const useStyles = makeStyles((t) => ({ card: { backgroundColor: t.color.surface } }));
 *   function PostCard() { const styles = useStyles(); ... }
 *
 * Styles are built once per theme object and cached, so they're only rebuilt
 * when the theme or mode actually changes, not on every render.
 */
type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function makeStyles<T extends NamedStyles>(factory: (theme: Theme) => T): () => Readonly<T> {
  // Keyed on the theme object itself; resolveTheme always returns the same object for a theme and mode.
  const cache = new WeakMap<Theme, Readonly<T>>();
  return function useStyles() {
    const theme = useTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = StyleSheet.create(factory(theme));
      cache.set(theme, styles);
    }
    return styles;
  };
}
