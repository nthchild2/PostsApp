import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows its title as a heading, and its message', async () => {
    await render(<EmptyState icon="favorite" title="No favorites yet" message="Tap the heart on a post." />);

    expect(screen.getByRole('heading', { name: 'No favorites yet' })).toBeOnTheScreen();
    expect(screen.getByText('Tap the heart on a post.')).toBeOnTheScreen();
  });

  it('has no button without an action', async () => {
    await render(<EmptyState icon="favorite" title="No favorites yet" message="Tap the heart on a post." />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows its action as a button that calls its handler', async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState
        icon="error"
        title="Couldn’t load posts"
        message="Check your connection."
        action={{ label: 'Try again', onPress }}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("uses actionProps over the action's label and handler", async () => {
    const onPress = jest.fn();
    const onRetry = jest.fn();
    await render(
      <EmptyState
        icon="error"
        title="Couldn’t load posts"
        message="Check your connection."
        action={{ label: 'Try again', onPress }}
        actionProps={{ label: 'Retry now', onPress: onRetry }}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Retry now' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });
});
