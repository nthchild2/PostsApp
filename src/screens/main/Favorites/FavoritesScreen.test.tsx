import { fireEvent, screen } from 'expo-router/testing-library';
import { pressPostHeart, renderApp } from '@test/render';
import { resetApp } from '@test/resetApp';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

// renderApp loads the whole app, which Jest transforms on first use. On a cold cache (a fresh CI
// runner) that alone can pass the default 5 s.
jest.setTimeout(30_000);

afterEach(resetApp);

describe('FavoritesScreen', () => {
  it('shows a post favorited on the Feed and removes it when unfavorited', async () => {
    const app = await renderApp('/');
    await pressPostHeart('post title 1, 3 comments', 'Add to favorites');

    await fireEvent.press(screen.getByRole('button', { name: 'Open menu' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Favorite posts, 1 favorite' }));
    expect(app.getPathname()).toBe('/favorites');
    await pressPostHeart('post title 1, 3 comments, favorited', 'Remove from favorites');

    expect(await screen.findByText('No favorites yet')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Browse posts' }));
    expect(await screen.findByRole('button', { name: 'post title 2, 1 comment' })).toBeOnTheScreen();
  });
});
