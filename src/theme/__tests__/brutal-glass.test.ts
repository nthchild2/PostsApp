import { themes } from '../themes';
import type { Mode, Theme } from '../types';

const brutalGlass = themes.find((t) => t.id === 'brutal-glass');
const mode = (m: Mode): Theme => {
  const theme = brutalGlass?.modes[m];
  if (!theme) throw new Error(`brutal-glass has no ${m} mode`);
  return theme;
};

it('registers Brutal-Glass as the only theme', () => {
  expect(themes.map((t) => t.id)).toEqual(['brutal-glass']);
  expect(brutalGlass).toMatchObject({ name: 'Brutal-Glass', defaultMode: 'light' });
});

it('carries Brutal-Glass colours per mode', () => {
  expect(mode('light').color).toMatchObject({
    bg: '#f4f4f8', primary: '#08080c', onPrimary: '#c6ff2e', scrim: '#00000099', skeleton: '#e8e8f0',
  });
  expect(mode('dark').color).toMatchObject({ bg: '#08080c', primary: '#c6ff2e', dangerText: '#ff6b7a' });
});

it('maps type, font, space, radius, elevation and motion', () => {
  const light = mode('light');
  expect(light.type.body).toEqual({ fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, letterSpacing: 0 });
  expect(light.type.title.fontFamily).toBe('Inter_600SemiBold');
  expect(light.type.headline).toEqual({ fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 30, letterSpacing: -0.24 });
  expect(light.type.caption.letterSpacing).toBe(0.24);
  expect(light.font.mono).toBe('JetBrainsMono_500Medium');
  expect(light.space['4']).toBe(16);
  expect(light.space.gutter).toBe(20);
  expect(light.radius).toEqual({ control: 8, card: 14, badge: 2, pill: 9999 });
  expect(light.motion.object).toEqual({ duration: 220, easing: [0, 0, 0.58, 1] });
  for (const m of ['light', 'dark'] as const) {
    expect(mode(m).elevation.card.boxShadow).toBe('3px 3px 0px 0px #000000');
  }
});

// WCAG 2 contrast, per THEMING §7: text 4.5:1, control borders 3:1.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each(['light', 'dark'] as const)('contrast in %s mode', (m) => {
  const c = () => mode(m).color;
  const grounds = ['bg', 'surface', 'surfaceSunken'] as const;
  const onGrounds = <T extends string>(names: readonly T[]) =>
    names.flatMap((name) => grounds.map((ground) => [name, ground] as const));

  it.each([
    ...onGrounds(['fg', 'fgMuted', 'fgSubtle', 'dangerText'] as const),
    ['onPrimary', 'primary'], ['onAccent', 'accent'],
  ] as const)('%s on %s is at least 4.5:1', (text, background) => {
    expect(contrast(c()[text], c()[background])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(onGrounds(['borderStrong'] as const))('%s on %s is at least 3:1', (border, background) => {
    expect(contrast(c()[border], c()[background])).toBeGreaterThanOrEqual(3);
  });
});
