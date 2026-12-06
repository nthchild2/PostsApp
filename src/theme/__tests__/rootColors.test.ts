import { rootColors } from '../rootColors';
import { makeTheme } from './theme.helper';

it.each([
  ['light', 'dark'],
  ['dark', 'light'],
] as const)('uses %s-mode colours with %s status bar text', (mode, statusBar) => {
  const theme = makeTheme(mode);
  expect(rootColors(theme)).toEqual({
    systemBackground: theme.color.bg,
    screen: {
      headerStyle: { backgroundColor: theme.color.bg },
      headerTintColor: theme.color.fg,
      headerTitleStyle: { fontFamily: theme.type.title.fontFamily },
      contentStyle: { backgroundColor: theme.color.bg },
      // On the screen, not a <StatusBar>: iOS lets the screen's view controller decide (Info.plist).
      statusBarStyle: statusBar,
    },
  });
});
