import type { Theme } from './types';

/**
 * What the root layout takes from the theme: the system background behind the app (seen
 * during transitions, behind the keyboard and around sheets) and the stack's screen options.
 */
export function rootColors(theme: Theme) {
  return {
    systemBackground: theme.color.bg,
    screen: {
      headerStyle: { backgroundColor: theme.color.bg },
      headerTintColor: theme.color.fg,
      headerTitleStyle: { fontFamily: theme.type.title.fontFamily },
      contentStyle: { backgroundColor: theme.color.bg },
      // The status bar's text colour: light text on a dark theme. Set per screen rather than
      // with <StatusBar>, because on iOS the screen's view controller decides (Info.plist
      // UIViewControllerBasedStatusBarAppearance), and otherwise follows the phone, not the theme.
      statusBarStyle: theme.mode === 'dark' ? ('light' as const) : ('dark' as const),
    },
  };
}
