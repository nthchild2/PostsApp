import { render, screen } from '@testing-library/react-native';
import { Text } from './Text';

jest.mock('@/theme/themes', () => {
  const { testTheme } = jest.requireActual('@/theme/__tests__/theme.helper');
  const light = testTheme.modes.light;
  const title = { ...light.type.body, fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 34 };
  return { themes: [{ ...testTheme, modes: { ...testTheme.modes, light: { ...light, type: { ...light.type, title } } } }] };
});
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

const text = () => screen.getByText('Hello');

it('shows its children in the body style and foreground colour', async () => {
  await render(<Text>Hello</Text>);
  expect(text()).toHaveStyle({ fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, color: '#000000' });
});

it('takes its style from the variant', async () => {
  await render(<Text variant="title">Hello</Text>);
  expect(text()).toHaveStyle({ fontFamily: 'Inter_700Bold', fontSize: 28 });
});

it('takes its colour from the theme by name', async () => {
  await render(<Text color="primary">Hello</Text>);
  expect(text()).toHaveStyle({ color: '#0000ff' });
});

it('mono swaps only the font', async () => {
  await render(
    <Text variant="title" mono>
      Hello
    </Text>,
  );
  expect(text()).toHaveStyle({ fontFamily: 'JetBrainsMono_500Medium', fontSize: 28, lineHeight: 34 });
});

it('falls back to the foreground for an unknown colour', async () => {
  await render(<Text {...({ color: '#ff0000' } as object)}>Hello</Text>);
  expect(text()).toHaveStyle({ color: '#000000' });
});

it('lets the caller override its defaults', async () => {
  await render(
    <Text style={{ color: '#ff0000', marginTop: 8 }} numberOfLines={2}>
      Hello
    </Text>,
  );
  expect(text()).toHaveStyle({ color: '#ff0000', marginTop: 8 });
  expect(text()).toHaveProp('numberOfLines', 2);
});

it("keeps its parent's style and colour when nested, unless it sets its own", async () => {
  await render(
    <Text variant="title" color="fgMuted">
      Hello <Text color="primary">there</Text> and <Text mono>more</Text>
    </Text>,
  );
  expect(screen.getByText('there')).toHaveStyle({ color: '#0000ff' });
  expect(screen.getByText('there')).not.toHaveStyle({ fontSize: 16 });
  expect(screen.getByText('more')).not.toHaveStyle({ color: '#000000' });
});
