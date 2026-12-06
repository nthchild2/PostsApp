import type { Theme } from './types';

/**
 * What the root layout takes from the theme: the status bar style, the system background
 * behind the app (seen during transitions, behind the keyboard and around sheets) and the
 * stack's screen colours.
 */
export function rootColors(theme: Theme) {
  return {
    // The status bar's text colour: light text on a dark theme.
    statusBar: theme.mode === 'dark' ? ('light' as const) : ('dark' as const),
    systemBackground: theme.color.bg,
    screen: {
      headerStyle: { backgroundColor: theme.color.bg },
      headerTintColor: theme.color.fg,
      headerTitleStyle: { fontFamily: theme.type.title.fontFamily },
      contentStyle: { backgroundColor: theme.color.bg },
    },
  };
}
