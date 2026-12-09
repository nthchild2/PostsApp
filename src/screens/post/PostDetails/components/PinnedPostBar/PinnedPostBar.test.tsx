import { fireEvent, render, screen } from '@testing-library/react-native';
import { PinnedPostBar } from './PinnedPostBar';

describe('PinnedPostBar', () => {
  it('shows the kicker and the title', async () => {
    await render(<PinnedPostBar kicker="POST #2 · USER 1" title="A post" />);

    expect(screen.getByText('POST #2 · USER 1')).toBeOnTheScreen();
    expect(screen.getByText('A post')).toBeOnTheScreen();
  });

  it('is a button that says it goes back to the full post', async () => {
    const onPress = jest.fn();
    await render(<PinnedPostBar kicker="POST #2 · USER 1" title="A post" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'A post. Back to the full post' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("uses a caller's accessibility label over its own", async () => {
    await render(<PinnedPostBar kicker="POST #2 · USER 1" title="A post" aria-label="Scroll to the top" />);

    expect(screen.getByRole('button', { name: 'Scroll to the top' })).toBeOnTheScreen();
  });
});
