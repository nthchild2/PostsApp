import { render, screen, userEvent } from '@testing-library/react-native';
import { IconButton } from './IconButton';

jest.mock('@/theme/themes', () => ({ themes: [jest.requireActual('@/theme/__tests__/theme.helper').testTheme] }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));

const button = () => screen.getByRole('button', { name: 'Favorite' });

it('is a button named by its label that calls onPress', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  await render(<IconButton icon="favorite" label="Favorite" onPress={onPress} />);
  await user.press(button());
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('reaches 44pt with hit slop', async () => {
  await render(<IconButton icon="favorite" label="Favorite" />);
  expect(button()).toHaveProp('hitSlop', 10);
  await render(<IconButton icon="favorite" label="Favorite" size="sm" />);
  expect(button()).toHaveProp('hitSlop', 14);
});

it('shifts 3pt while pressed', async () => {
  await render(<IconButton icon="favorite" label="Favorite" testOnly_pressed />);
  expect(button()).toHaveStyle({ transform: [{ translateX: 3 }, { translateY: 3 }] });
});

it('lets the caller override its defaults', async () => {
  await render(<IconButton icon="favorite" label="Favorite" hitSlop={20} style={{ marginTop: 8 }} />);
  expect(button()).toHaveProp('hitSlop', 20);
  expect(button()).toHaveStyle({ marginTop: 8 });
});

it('lets a caller rename and re-role it under either spelling', async () => {
  await render(
    <IconButton icon="favorite" label="Favorite" accessibilityLabel="Remove from favorites" accessibilityRole="link" />,
  );
  expect(screen.getByRole('link', { name: 'Remove from favorites' })).toBeOnTheScreen();
});
