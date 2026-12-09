import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { Post } from '@/services/posts';
import { PostCard } from './PostCard';

const post: Post = { userId: 1, id: 1, title: 'A post', body: 'First line\nsecond line' };

describe('PostCard', () => {
  it('is one button named by its title, comment count and favorite state', async () => {
    await render(<PostCard post={post} commentCount={5} isFavorite onToggleFavorite={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'A post, 5 comments, favorited' })).toBeOnTheScreen();
  });

  it('says "1 comment" for one', async () => {
    await render(<PostCard post={post} commentCount={1} isFavorite={false} onToggleFavorite={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'A post, 1 comment' })).toBeOnTheScreen();
    expect(screen.getByText('1 comment')).toBeOnTheScreen();
  });

  it('leaves out the count while it is unknown', async () => {
    await render(<PostCard post={post} isFavorite={false} onToggleFavorite={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'A post' })).toBeOnTheScreen();
    expect(screen.queryByText(/comment/)).toBeNull();
  });

  it('shows the body as one line of text', async () => {
    await render(<PostCard post={post} isFavorite={false} onToggleFavorite={jest.fn()} />);

    expect(screen.getByText('First line second line')).toBeOnTheScreen();
  });

  it('calls onPress when the card is pressed', async () => {
    const onPress = jest.fn();
    await render(<PostCard post={post} isFavorite={false} onToggleFavorite={jest.fn()} onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'A post' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('toggles the favorite from the heart', async () => {
    const onToggleFavorite = jest.fn();
    await render(<PostCard post={post} isFavorite={false} onToggleFavorite={onToggleFavorite} />);

    const card = screen.getByRole('button', { name: 'A post' });
    await fireEvent.press(within(card).getByRole('button', { name: 'Add to favorites', includeHiddenElements: true }));

    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  });

  it('hides the heart from screen readers', async () => {
    await render(<PostCard post={post} isFavorite={false} onToggleFavorite={jest.fn()} />);

    expect(screen.queryByRole('button', { name: 'Add to favorites' })).toBeNull();
  });

  it.each([
    [false, 'Add to favorites'],
    [true, 'Remove from favorites'],
  ])('offers screen readers an action to toggle the favorite (favorited: %s)', async (isFavorite, label) => {
    const onToggleFavorite = jest.fn();
    await render(<PostCard post={post} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />);

    const card = screen.getByRole('button', { name: /^A post/ });
    expect(card).toHaveProp('accessibilityActions', [{ name: 'toggleFavorite', label }]);
    await fireEvent(card, 'accessibilityAction', { nativeEvent: { actionName: 'toggleFavorite' } });

    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  });

  it("uses favoriteButtonProps' onPress for taps on the heart", async () => {
    const onToggleFavorite = jest.fn();
    const onHeart = jest.fn();
    await render(
      <PostCard
        post={post}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
        favoriteButtonProps={{ onPress: onHeart }}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Add to favorites', includeHiddenElements: true }));

    expect(onHeart).toHaveBeenCalledTimes(1);
    expect(onToggleFavorite).not.toHaveBeenCalled();
  });

  it("uses a caller's accessibility label over its own", async () => {
    await render(
      <PostCard post={post} isFavorite={false} onToggleFavorite={jest.fn()} accessibilityLabel="Open A post" />,
    );

    expect(screen.getByRole('button', { name: 'Open A post' })).toBeOnTheScreen();
  });
});
