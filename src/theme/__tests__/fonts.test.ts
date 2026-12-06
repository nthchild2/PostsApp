import { fonts } from '../fonts';
import { themes } from '../themes';

it('loads exactly the font files the themes use', () => {
  expect(Object.keys(fonts).sort()).toEqual([
    'Inter_400Regular', 'Inter_600SemiBold', 'Inter_700Bold', 'JetBrainsMono_500Medium',
  ]);
});

it('loads every font a registered theme names, so no text falls back to the system font', () => {
  for (const definition of themes) {
    for (const theme of Object.values(definition.modes)) {
      const named = [...Object.values(theme.type).map((t) => t.fontFamily), ...Object.values(theme.font)];
      for (const family of named) expect(Object.keys(fonts)).toContain(family);
    }
  }
});
