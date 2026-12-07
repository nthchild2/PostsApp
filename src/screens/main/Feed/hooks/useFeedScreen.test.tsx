import { act, waitFor } from 'expo-router/testing-library';
import { AppError } from '@/client';
import { posts } from '@test/fixtures';
import { goOffline } from '@test/network';
import { fakeClient } from '@test/postsServiceMock';
import { renderScreenHook } from '@test/render';
import { resetApp } from '@test/resetApp';
import { useFeedScreen } from './useFeedScreen';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

afterEach(resetApp);

const renderFeed = () => renderScreenHook(useFeedScreen, { route: 'index', url: '/' });

/** Renders the Feed and waits for its first page, then forgets those requests. */
async function renderLoadedFeed() {
  const rendered = await renderFeed();
  await waitFor(() => expect(rendered.result.current.posts).toHaveLength(10));
  await waitFor(() => expect(rendered.result.current.commentCounts).toBeDefined());
  fakeClient.reset();
  return rendered;
}

/** Makes the device offline and the next request fail as offline (not retried while offline). */
function failNextOffline() {
  goOffline();
  fakeClient.failNext(new AppError('offline', 'The server could not be reached.'));
}

const searches = () => fakeClient.calls.filter(({ params }) => params?.q !== undefined);

describe('useFeedScreen', () => {
  it('shows loading until the first page arrives', async () => {
    const { result } = await renderFeed();

    expect(result.all[0].isLoading).toBe(true);
    expect(result.all[0].posts).toEqual([]);
    await waitFor(() => expect(result.current.posts).toHaveLength(10));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('loads comment counts for the cards', async () => {
    const { result } = await renderLoadedFeed();

    expect(result.current.commentCounts).toEqual({ 1: 3, 2: 1, 4: 2 });
  });

  it('shows the error when the first page fails', async () => {
    failNextOffline();
    const { result } = await renderFeed();

    await waitFor(() => expect(result.current.error?.kind).toBe('offline'));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.posts).toEqual([]);
  });

  it('loads the posts on "Try again"', async () => {
    failNextOffline();
    const { result } = await renderFeed();
    await waitFor(() => expect(result.current.error).not.toBeNull());

    await act(() => result.current.handleRetry());

    await waitFor(() => expect(result.current.posts).toHaveLength(10));
    expect(result.current.error).toBeNull();
  });

  it('shows loading while a search is being typed', async () => {
    const { result } = await renderLoadedFeed();

    await act(() => result.current.handleChangeSearch('lime'));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.query).toBe('');
    await waitFor(() => expect(result.current.posts).toEqual([posts[6]]));
    expect(result.current.query).toBe('lime');
    expect(searches().map(({ params }) => params?.q)).toEqual(['lime']);
  });

  it('searches the trimmed text', async () => {
    const { result } = await renderLoadedFeed();

    await act(() => result.current.handleChangeSearch('  lime '));

    await waitFor(() => expect(result.current.query).toBe('lime'));
    await waitFor(() => expect(result.current.posts).toEqual([posts[6]]));
    expect(searches().map(({ params }) => params?.q)).toEqual(['lime']);
  });

  it('goes straight back to the Feed when a finished search is cleared', async () => {
    const { result } = await renderLoadedFeed();
    await act(() => result.current.handleChangeSearch('lime'));
    await waitFor(() => expect(result.current.posts).toEqual([posts[6]]));

    await act(() => result.current.handleClearSearch());

    // At once, without waiting out the search pause.
    expect(result.current.isLoading).toBe(false);
    expect(result.current.posts).toHaveLength(10);
  });

  it("doesn't send a search cleared before the pause ends", async () => {
    const { result } = await renderLoadedFeed();

    await act(() => result.current.handleChangeSearch('li'));
    await act(() => result.current.handleClearSearch());

    expect(result.current.isLoading).toBe(false);
    expect(result.current.posts).toHaveLength(10);
    // Past the search pause (renderRouter runs Jest's fake timers): the abandoned 'li' is never sent.
    await act(() => jest.advanceTimersByTimeAsync(400));
    expect(searches()).toEqual([]);
  });

  it('reports a search with no results', async () => {
    const { result } = await renderLoadedFeed();

    await act(() => result.current.handleChangeSearch('zzz'));

    await waitFor(() => expect(result.current.hasNoResults).toBe(true));
    expect(result.current.posts).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('loads the next page', async () => {
    const { result } = await renderLoadedFeed();
    const release = fakeClient.holdNext();

    await act(() => result.current.handleLoadMore());
    // TanStack delivers updates on a timer, which renderRouter's fake timers hold until waitFor advances them.
    await waitFor(() => expect(result.current.isLoadingMore).toBe(true));
    await act(async () => release());

    await waitFor(() => expect(result.current.posts).toHaveLength(20));
    expect(result.current.isLoadingMore).toBe(false);
    expect(fakeClient.calls.at(-1)?.params).toMatchObject({ _page: 2 });
  });

  it('stops loading more at the end of the Feed', async () => {
    const { result } = await renderLoadedFeed();
    await act(() => result.current.handleLoadMore());
    await waitFor(() => expect(result.current.posts).toHaveLength(20));
    await act(() => result.current.handleLoadMore());
    await waitFor(() => expect(result.current.posts).toHaveLength(25));
    fakeClient.reset();

    await act(() => result.current.handleLoadMore());

    expect(result.current.posts).toHaveLength(25);
    expect(fakeClient.calls).toEqual([]);
  });

  it('keeps the list when a later page fails', async () => {
    const { result } = await renderLoadedFeed();
    failNextOffline();

    await act(() => result.current.handleLoadMore());
    await waitFor(() => expect(result.current.loadMoreFailed).toBe(true));

    expect(result.current.error).toBeNull();
    expect(result.current.posts).toHaveLength(10);
  });

  it("doesn't retry a failed page on its own", async () => {
    const { result } = await renderLoadedFeed();
    failNextOffline();

    await act(() => result.current.handleLoadMore());
    await waitFor(() => expect(result.current.loadMoreFailed).toBe(true));
    await act(() => result.current.handleLoadMore());

    expect(result.current.posts).toHaveLength(10);
    expect(fakeClient.calls.filter(({ params }) => params?._page === 2)).toHaveLength(1);
  });

  it('loads the failed page on "Try again"', async () => {
    const { result } = await renderLoadedFeed();
    failNextOffline();
    await act(() => result.current.handleLoadMore());
    await waitFor(() => expect(result.current.loadMoreFailed).toBe(true));

    await act(() => result.current.handleRetryLoadMore());

    await waitFor(() => expect(result.current.posts).toHaveLength(20));
    expect(result.current.loadMoreFailed).toBe(false);
  });

  it('refreshes the posts and the counts', async () => {
    const { result } = await renderLoadedFeed();
    const release = fakeClient.holdNext();

    let refreshing: Promise<void> | undefined;
    await act(async () => {
      refreshing = result.current.handleRefresh();
    });
    await waitFor(() => expect(result.current.isRefreshing).toBe(true));
    await act(async () => {
      release();
      await refreshing;
    });

    expect(result.current.isRefreshing).toBe(false);
    expect(fakeClient.calls).toEqual(
      expect.arrayContaining([{ path: '/posts', params: { _page: 1, _limit: 10 } }, { path: '/comments' }]),
    );
  });

  it('favorites a post', async () => {
    const { result } = await renderLoadedFeed();

    await act(() => result.current.handleToggleFavorite(3));

    expect(result.current.favoriteIds).toEqual([3]);
  });

  it('opens a post', async () => {
    const { result, router } = await renderLoadedFeed();

    await act(() => result.current.handleOpenPost(4));

    expect(router.getPathname()).toBe('/post/4');
  });
});
