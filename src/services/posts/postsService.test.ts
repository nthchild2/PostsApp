import { AppError } from '@/client';
import { createFakeClient } from '@test/fakeClient';
import { posts } from '@test/fixtures';

// Each test checks the request the service sends. What comes back is the fake's answer, so results
// are checked only where the service itself decides them.
import { createPostsService } from './postsService';

describe('postsService', () => {
  const client = createFakeClient();
  const service = createPostsService(client);

  beforeEach(() => client.reset());

  it('asks for one page by number and size', async () => {
    await service.fetchPosts({ page: 2, limit: 10 });

    expect(client.calls).toEqual([{ path: '/posts', params: { _page: 2, _limit: 10 } }]);
  });

  it('sends a search only when there is one', async () => {
    await service.fetchPosts({ page: 1, limit: 10, query: '' });
    await service.fetchPosts({ page: 1, limit: 10, query: 'lime' });

    expect(client.calls[0].params).not.toHaveProperty('q');
    expect(client.calls[1].params).toMatchObject({ q: 'lime' });
  });

  it('fetches favorites by ID in one request', async () => {
    await service.fetchPostsByIds([4, 2]);

    expect(client.calls).toEqual([{ path: '/posts', params: { id: [4, 2] } }]);
  });

  it('sends no request for an empty favorites list', async () => {
    await expect(service.fetchPostsByIds([])).resolves.toEqual([]);
    expect(client.calls).toEqual([]);
  });

  it('fetches one post by ID', async () => {
    await expect(service.fetchPost(3)).resolves.toEqual(posts[2]);
    expect(client.calls).toEqual([{ path: '/posts/3' }]);
  });

  it('rejects a missing post as `notFound`', async () => {
    const error = await service.fetchPost(999).catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).kind).toBe('notFound');
  });

  it('fetches every comment in one request', async () => {
    await service.fetchAllComments();

    expect(client.calls).toEqual([{ path: '/comments' }]);
  });
});
