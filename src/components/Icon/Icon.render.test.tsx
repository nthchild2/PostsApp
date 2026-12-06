// Icon rendered through the real Lucide and react-native-svg, to check what
// actually reaches the native SVG view (Icon.test.tsx checks what Icon hands Lucide).
import { render, screen } from '@testing-library/react-native';
import { Icon } from './Icon';

jest.mock('@/theme/themes', () => ({ themes: [jest.requireActual('@/theme/__tests__/theme.helper').testTheme] }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

const svg = () => screen.getByTestId('icon', { includeHiddenElements: true });

it('draws 24pt, outlined in the foreground colour', async () => {
  await render(<Icon name="search" testID="icon" />);
  expect(svg().props).toMatchObject({ width: 24, height: 24, stroke: '#000000', fill: 'none', strokeWidth: 2 });
});

it('fills the glyph with its own colour when filled', async () => {
  await render(<Icon name="favorite" color="primary" filled testID="icon" />);
  expect(svg().props).toMatchObject({ stroke: '#0000ff', fill: '#0000ff' });
});

it('keeps its theme size and colour against their SVG aliases', async () => {
  const aliases = { width: 40, height: 40, stroke: '#ff0000' };
  await render(<Icon name="menu" testID="icon" {...(aliases as object)} />);
  expect(svg().props).toMatchObject({ width: 24, height: 24, stroke: '#000000' });
});
