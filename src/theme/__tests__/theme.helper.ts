// A theme for the tests, written directly in TypeScript. The values are
// arbitrary; light and dark differ so tests can tell the modes apart.
import type { Mode, Theme, ThemeDefinition } from '../types';

const text = { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 };
const motion = { duration: 120, easing: [0, 0, 0.58, 1] as [number, number, number, number] };

export function makeTheme(mode: Mode): Theme {
  const light = mode === 'light';
  const ink = light ? '#000000' : '#ffffff';
  const paper = light ? '#ffffff' : '#000000';
  return {
    mode,
    color: {
      bg: paper, surface: light ? '#fafafa' : '#111111', surfaceSunken: light ? '#eeeeee' : '#1a1a1a',
      fg: ink, fgMuted: light ? '#333333' : '#cccccc', fgSubtle: light ? '#555555' : '#aaaaaa',
      border: light ? '#cccccc' : '#444444', borderStrong: light ? '#888888' : '#888888',
      primary: '#0000ff', onPrimary: '#ffffff', accent: '#ff00ff', onAccent: '#ffffff',
      dangerText: light ? '#990000' : '#ff6666', scrim: '#00000099', skeleton: light ? '#eeeeee' : '#222222',
    },
    type: { caption: text, bodySmall: text, body: text, title: text, headline: text },
    font: { body: 'Inter_400Regular', mono: 'JetBrainsMono_500Medium' },
    space: { '0': 0, '1': 4, '2': 8, '3': 12, '4': 16, '5': 20, '6': 24, '8': 32, '10': 40, '12': 48, gutter: 20 },
    radius: { control: 8, card: 14, badge: 2, pill: 999 },
    elevation: { card: { boxShadow: `3px 3px 0px 0px ${ink}` } },
    motion: { feedback: motion, object: motion },
  };
}

export const testTheme = {
  id: 'test-theme',
  name: 'Test theme',
  defaultMode: 'light',
  modes: { light: makeTheme('light'), dark: makeTheme('dark') },
} satisfies ThemeDefinition;
