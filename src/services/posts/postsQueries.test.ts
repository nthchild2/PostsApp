import { QueryObserver, type InfiniteData } from '@tanstack/react-query';
import { queryClient } from '@/services/queryClient';
import type { FakeClient } from '@test/fakeClient';
import { comments, posts } from '@test/fixtures';
import { countByPost, postsQueries } from './postsQueries';
import type { Post } from './types';

// postsQueries uses the app's postsService. This is the one module the suite mocks: it hands the
// app's real service the fake client, so everything above the network runs for real.
jest.mock('@/services/posts/postsService', () => {
  const actual = jest.requireActual('@/services/posts/postsService');
  // jest.mock factories can't use `import`.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createFakeClient } = require('@test/fakeClient');
  const client = createFakeClient();
  return { ...actual, postsService: actual.createPostsService(client), fakeClient: client };
});

const { fakeClient } = jest.requireMock('@/services/posts/postsService') as { fakeClient: FakeClient };

/** Loads the Feed's first page (posts 1–10) into the cache, then forgets that request. */
async function loadFeedFirstPage() {
  await queryClient.fetchInfiniteQuery(postsQueries.list());
  fakeClient.reset();
}

// After each test, not before: a query left in the app's cache keeps a five-minute garbage-collection
// timer that stops Jest from exiting.
afterEach(() => {
  queryClient.clear();
  fakeClient.reset();
});

describe('postsQueries.list', () => {
  it('pages through the Feed and stops at a short page', async () => {
    const data = await queryClient.fetchInfiniteQuery({ ...postsQueries.list(), pages: 4 });

    expect(data.pages.map((page) => page.length)).toEqual([10, 10, 5]);
    expect(fakeClient.calls.map(({ params }) => params?._page)).toEqual([1, 2, 3]);
  });

  it('stops after an exactly full last page once the next one comes back empty', () => {
    const { getNextPageParam } = postsQueries.list();
    const fullPage = posts.slice(0, 10);

    // Three full pages loaded: ask for a fourth.
    expect(getNextPageParam(fullPage, [fullPage, fullPage, fullPage], 3, [1, 2, 3])).toBe(4);
    // The fourth came back empty: stop.
    expect(getNextPageParam([], [fullPage, fullPage, fullPage, []], 4, [1, 2, 3, 4])).toBeUndefined();
  });

  it('caches each search as its own list', async () => {
    expect(postsQueries.list('lime').queryKey).not.toEqual(postsQueries.list().queryKey);

    await queryClient.fetchInfiniteQuery(postsQueries.list());
    const search = await queryClient.fetchInfiniteQuery(postsQueries.list('lime'));

    expect(queryClient.getQueriesData<InfiniteData<Post[]>>({ queryKey: ['posts', 'list'] })).toHaveLength(2);
    expect(search.pages[0]).toEqual([posts[6]]);
  });
});

describe('postsQueries.detail', () => {
  it("shows the Feed's copy of a post while its own fetch runs", async () => {
    await loadFeedFirstPage();

    const result = new QueryObserver(queryClient, postsQueries.detail(3)).getOptimisticResult(
      queryClient.defaultQueryOptions(postsQueries.detail(3)),
    );

    expect(result.data).toEqual(posts[2]);
    expect(result.isPlaceholderData).toBe(true);
  });
});

describe('postsQueries.byIds', () => {
  it('shares one cache entry for the same IDs in any order or repeated', () => {
    expect(postsQueries.byIds([3, 1]).queryKey).toEqual(postsQueries.byIds([1, 3, 3]).queryKey);
    expect(postsQueries.byIds([3, 1]).queryKey).toEqual(['posts', 'byIds', [1, 3]]);
  });

  it('sends no request when the cache holds every post', async () => {
    await loadFeedFirstPage();

    const favorites = await queryClient.fetchQuery(postsQueries.byIds([3, 1]));

    expect(favorites).toEqual([posts[0], posts[2]]);
    expect(fakeClient.calls).toEqual([]);
  });

  it('serves favorites from an earlier favorites list without a request', async () => {
    await queryClient.fetchQuery(postsQueries.byIds([3, 15]));
    fakeClient.reset();

    const favorites = await queryClient.fetchQuery(postsQueries.byIds([15]));

    expect(favorites).toEqual([posts[14]]);
    expect(fakeClient.calls).toEqual([]);
  });

  it('asks for every favorite when any one is missing', async () => {
    await loadFeedFirstPage();

    const favorites = await queryClient.fetchQuery(postsQueries.byIds([15, 3, 15]));

    expect(fakeClient.calls).toEqual([{ path: '/posts', params: { id: [3, 15] } }]);
    expect(favorites).toEqual([posts[2], posts[14]]);
  });
});

describe('countByPost', () => {
  it('counts comments by post and leaves out posts with none', () => {
    const counts = countByPost(comments);

    expect(counts).toEqual({ 1: 3, 2: 1, 4: 2 });
    expect(3 in counts).toBe(false);
  });
});
