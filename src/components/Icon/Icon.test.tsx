import { act, isHiddenFromAccessibility, render, screen } from '@testing-library/react-native';
import { useThemePreferences } from '@/theme';
import { Icon } from './Icon';

jest.mock('@/theme/themes', () => ({ themes: [jest.requireActual('@/theme/__tests__/theme.helper').testTheme] }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
// Host elements that record which glyph rendered and the props it got. Real rendering is tested in glyphs.test.tsx.
jest.mock('lucide-react-native', () => {
  const { createElement } = jest.requireActual('react');
  const names = ['Menu', 'Search', 'X', 'Heart', 'MessageCircle', 'ChevronLeft', 'CircleAlert', 'WifiOff'];
  return Object.fromEntries(names.map((n) => [n, (props: object) => createElement('Glyph', { ...props, glyph: n })]));
});

const icon = () => screen.getByTestId('icon', { includeHiddenElements: true });
const hidden = {
  accessible: false,
  'aria-hidden': true,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
};

beforeEach(() => useThemePreferences.setState({ modePreference: 'light' }));

it('renders the glyph mapped to its name', async () => {
  await render(<Icon name="favorite" testID="icon" />);
  expect(icon()).toHaveProp('glyph', 'Heart');
  await render(<Icon name="comments" testID="icon" />);
  expect(icon()).toHaveProp('glyph', 'MessageCircle');
});

it('defaults to 24pt in the foreground colour, outlined, stroke 2', async () => {
  await render(<Icon name="search" testID="icon" />);
  expect(icon().props).toMatchObject({ size: 24, color: '#000000', fill: 'none', strokeWidth: 2 });
});

it('takes its small size from the theme', async () => {
  await render(<Icon name="search" size="sm" testID="icon" />);
  expect(icon()).toHaveProp('size', 16);
});

it('takes its colour from the theme by name', async () => {
  await render(<Icon name="search" color="primary" testID="icon" />);
  expect(icon()).toHaveProp('color', '#0000ff');
});

it('fills with its own colour when filled', async () => {
  await render(<Icon name="favorite" color="primary" filled testID="icon" />);
  expect(icon().props).toMatchObject({ fill: '#0000ff', color: '#0000ff' });
});

it('follows the mode', async () => {
  await render(<Icon name="menu" testID="icon" />);
  expect(icon()).toHaveProp('color', '#000000');
  await act(() => useThemePreferences.getState().setModePreference('dark'));
  expect(icon()).toHaveProp('color', '#ffffff');
});

it('passes other SVG props through', async () => {
  await render(<Icon name="menu" testID="icon" style={{ marginTop: 8 }} opacity={0.5} />);
  expect(icon()).toHaveStyle({ marginTop: 8 });
  expect(icon()).toHaveProp('opacity', 0.5);
});

it('is hidden from screen readers', async () => {
  await render(<Icon name="menu" testID="icon" />);
  expect(isHiddenFromAccessibility(icon())).toBe(true);
  expect(icon().props).toMatchObject(hidden);
});

it('lets a caller override its defaults', async () => {
  await render(<Icon name="menu" testID="icon" width={40} stroke="#ff0000" accessible aria-hidden={false} />);
  expect(icon().props).toMatchObject({ width: 40, stroke: '#ff0000', accessible: true, 'aria-hidden': false });
});

it('lets a caller unhide it under any spelling', async () => {
  await render(<Icon name="menu" testID="icon" accessibilityElementsHidden={false} importantForAccessibility="auto" />);
  expect(isHiddenFromAccessibility(icon())).toBe(false);
});
