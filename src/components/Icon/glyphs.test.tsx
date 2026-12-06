import { render, screen } from '@testing-library/react-native';
import { glyphs } from './glyphs';

it.each(Object.keys(glyphs))('renders the real %s glyph', async (name) => {
  const Glyph = glyphs[name as keyof typeof glyphs];
  await render(<Glyph testID="glyph" />);
  expect(screen.getByTestId('glyph', { includeHiddenElements: true })).toBeOnTheScreen();
});

it('names exactly the icons the app uses', () => {
  expect(Object.keys(glyphs).sort()).toEqual([
    'back',
    'clear',
    'comments',
    'error',
    'favorite',
    'menu',
    'offline',
    'search',
  ]);
});
