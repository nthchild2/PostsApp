// Compile-time test for the theme contract: `npm run typecheck` fails if
// a complete theme stops compiling, or if an incomplete one starts to.
import type { Theme } from '../types';

const text = { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 };
const motion = { duration: 120, easing: [0, 0, 0.58, 1] as [number, number, number, number] };

const complete: Theme = {
  mode: 'light',
  color: {
    bg: '#fff', surface: '#fff', surfaceSunken: '#eee', fg: '#000', fgMuted: '#333', fgSubtle: '#555',
    border: '#ccc', borderStrong: '#888', primary: '#00f', onPrimary: '#fff', accent: '#f0f',
    onAccent: '#fff', dangerText: '#900', scrim: '#00000099', skeleton: '#eee',
  },
  type: { caption: text, bodySmall: text, body: text, title: text, headline: text },
  font: { body: 'Inter_400Regular', mono: 'JetBrainsMono_500Medium' },
  space: { '0': 0, '1': 4, '2': 8, '3': 12, '4': 16, '5': 20, '6': 24, '8': 32, '10': 40, '12': 48, gutter: 20 },
  radius: { control: 8, card: 14, badge: 2, pill: 999 },
  elevation: { card: { boxShadow: '3px 3px 0px 0px #000000' } },
  motion: { feedback: motion, object: motion },
};

const { bg: _bg, ...colorWithoutBg } = complete.color;

// @ts-expect-error A theme missing a semantic token must not compile.
const incomplete: Theme = { ...complete, color: colorWithoutBg };

export { complete, incomplete };
