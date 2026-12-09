import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from './Button';

describe('Button', () => {
  it('is a button named by its label as written', async () => {
    await render(<Button label="Browse posts" />);

    expect(screen.getByRole('button', { name: 'Browse posts' })).toBeOnTheScreen();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("is disabled and doesn't fire when disabled", async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" disabled onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Try again' });
    await fireEvent.press(button);

    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("doesn't fire when disabled through aria-disabled", async () => {
    const onPress = jest.fn();
    await render(<Button label="Try again" aria-disabled onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it("uses a caller's accessibility label and role over its defaults", async () => {
    await render(<Button label="Go" accessibilityLabel="Go to the feed" role="link" />);

    expect(screen.getByRole('link', { name: 'Go to the feed' })).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
