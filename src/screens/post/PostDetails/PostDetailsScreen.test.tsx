import { fireEvent, screen } from 'expo-router/testing-library';
import { renderApp } from '@test/render';
import { resetApp } from '@test/resetApp';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

// renderApp loads the whole app, which Jest transforms on first use. On a cold cache (a fresh CI
// runner) that alone can pass the default 5 s.
jest.setTimeout(30_000);

afterEach(resetApp);

describe('PostDetailsScreen', () => {
  it('opens a post from the Feed with its comments and favorites it', async () => {
    await renderApp('/');

    await fireEvent.press(await screen.findByRole('button', { name: 'post title 1, 3 comments' }));

    expect(await screen.findByRole('heading', { name: 'post title 1' })).toBeOnTheScreen();
    expect(await screen.findByRole('heading', { name: 'Comments, 3' })).toBeOnTheScreen();
    for (const body of ['comment one', 'comment two', 'comment three']) {
      expect(screen.getByText(body)).toBeOnTheScreen();
    }

    await fireEvent.press(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(screen.getByRole('button', { name: 'Remove from favorites' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('button', { name: 'post title 1, 3 comments, favorited' })).toBeOnTheScreen();
  });
});
