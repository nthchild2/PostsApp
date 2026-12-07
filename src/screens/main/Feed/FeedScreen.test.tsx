import { screen } from 'expo-router/testing-library';
import { pressPostHeart, renderApp } from '@test/render';
import { resetApp } from '@test/resetApp';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

afterEach(resetApp);

describe('FeedScreen', () => {
  it('loads posts and favorites one', async () => {
    await renderApp('/');

    await pressPostHeart('post title 1, 3 comments', 'Add to favorites');

    expect(await screen.findByRole('button', { name: 'post title 1, 3 comments, favorited' })).toBeOnTheScreen();
  });
});
