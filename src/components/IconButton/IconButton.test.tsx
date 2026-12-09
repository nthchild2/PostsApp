import { fireEvent, render, screen } from '@testing-library/react-native';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('is a button named by its label', async () => {
    await render(<IconButton icon="menu" label="Open menu" />);

    expect(screen.getByRole('button', { name: 'Open menu' })).toBeOnTheScreen();
  });

  it.each(['sm', 'md'] as const)('renders at size %s', async (size) => {
    await render(<IconButton icon="menu" label="Open menu" size={size} />);

    expect(screen.getByRole('button', { name: 'Open menu' })).toBeOnTheScreen();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="menu" label="Open menu" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("is disabled and doesn't fire when disabled", async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="menu" label="Open menu" disabled onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Open menu' });
    await fireEvent.press(button);

    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("uses a caller's accessibility label and hitSlop over its defaults", async () => {
    await render(<IconButton icon="menu" label="Open menu" aria-label="Show sections" hitSlop={4} />);

    expect(screen.getByRole('button', { name: 'Show sections' })).toHaveProp('hitSlop', 4);
  });
});
