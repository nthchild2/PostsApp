import { screen } from 'expo-router/testing-library';
import { pressPostHeart, renderApp } from '@test/render';
import { resetApp } from '@test/resetApp';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

// renderApp loads the whole app, which Jest transforms on first use. On a cold cache (a fresh CI
// runner) that alone can pass the default 5 s.
jest.setTimeout(30_000);

afterEach(resetApp);

describe('FeedScreen', () => {
  it('loads posts and favorites one', async () => {
    await renderApp('/');

    await pressPostHeart('post title 1, 3 comments', 'Add to favorites');

    expect(await screen.findByRole('button', { name: 'post title 1, 3 comments, favorited' })).toBeOnTheScreen();
  });
});
