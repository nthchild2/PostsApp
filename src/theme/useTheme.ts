import { useColorScheme } from 'react-native';
import { resolveTheme } from './resolve';
import { useThemePreferences } from './store';
import { themes } from './themes';
import type { Theme } from './types';

/**
 * The theme to render with: the user's preferences (Zustand) plus the phone's
 * light/dark setting. Re-renders when either changes. docs/THEMING.md §6.
 */
export function useTheme(): Theme {
  // Two primitive selectors rather than one object selector, so the hook
  // re-renders only when one of these values actually changes.
  const themeId = useThemePreferences((s) => s.themeId);
  const modePreference = useThemePreferences((s) => s.modePreference);
  const system = useColorScheme();
  return resolveTheme(themes, themeId, modePreference, system);
}
