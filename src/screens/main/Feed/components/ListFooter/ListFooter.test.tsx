import { fireEvent, render, screen } from '@testing-library/react-native';
import { ListFooter } from './ListFooter';

describe('ListFooter', () => {
  it('shows nothing when not loading and nothing failed', async () => {
    await render(<ListFooter isLoading={false} failed={false} onRetry={jest.fn()} />);

    expect(screen.toJSON()).toBeNull();
  });

  it('says it is loading more', async () => {
    await render(<ListFooter isLoading failed={false} onRetry={jest.fn()} />);

    expect(screen.getByText('Loading more')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('offers a retry when loading more failed', async () => {
    const onRetry = jest.fn();
    await render(<ListFooter isLoading={false} failed onRetry={onRetry} />);

    expect(screen.getByText('Couldn’t load more')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows loading, not the failure, while a retry runs', async () => {
    await render(<ListFooter isLoading failed onRetry={jest.fn()} />);

    expect(screen.getByText('Loading more')).toBeOnTheScreen();
    expect(screen.queryByText('Couldn’t load more')).toBeNull();
  });
});
