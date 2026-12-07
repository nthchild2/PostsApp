import { act, waitFor } from 'expo-router/testing-library';
import { AppError } from '@/client';
import { postsQueries } from '@/services/posts';
import { queryClient } from '@/services/queryClient';
import { useFavoritesStore } from '@/stores/favorites';
import { comments, posts } from '@test/fixtures';
import { goOffline } from '@test/network';
import { fakeClient } from '@test/postsServiceMock';
import { renderScreenHook } from '@test/render';
import { resetApp } from '@test/resetApp';
import { usePostDetailsScreen } from './usePostDetailsScreen';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

afterEach(resetApp);

const renderPost = (id: number | string) =>
  renderScreenHook(usePostDetailsScreen, { route: 'post/[id]', url: `/post/${id}` });

/** Makes the device offline and the next request fail as offline (not retried while offline). */
function failNextOffline() {
  goOffline();
  fakeClient.failNext(new AppError('offline', 'The server could not be reached.'));
}

const requestsTo = (path: string) => fakeClient.calls.filter((call) => call.path === path);

describe('usePostDetailsScreen', () => {
  it("shows the Feed's copy of the post at once", async () => {
    await queryClient.fetchInfiniteQuery(postsQueries.list());

    const { result } = await renderPost(3);

    expect(result.all[0].post).toEqual(posts[2]);
    expect(result.all[0].isLoading).toBe(false);
  });

  it("loads a post that isn't in the cache", async () => {
    const { result } = await renderPost(12);

    expect(result.all[0].isLoading).toBe(true);
    await waitFor(() => expect(result.current.post).toEqual(posts[11]));
    expect(result.current.isLoading).toBe(false);
  });

  it("lists only this post's comments", async () => {
    const withComments = await renderPost(1);
    await waitFor(() => expect(withComments.result.current.comments).toBeDefined());
    expect(withComments.result.current.comments).toEqual(comments.filter(({ postId }) => postId === 1));
    await resetApp();

    const withNone = await renderPost(3);
    await waitFor(() => expect(withNone.result.current.comments).toEqual([]));
  });

  it('shows the comments loading until they arrive', async () => {
    const { result } = await renderPost(1);

    expect(result.all[0].isLoadingComments).toBe(true);
    await waitFor(() => expect(result.current.comments).toHaveLength(3));
    expect(result.current.isLoadingComments).toBe(false);
  });

  it('uses comments already loaded by the Feed', async () => {
    await queryClient.fetchQuery(postsQueries.allComments());
    fakeClient.reset();

    const { result } = await renderPost(4);

    await waitFor(() => expect(result.current.comments).toHaveLength(2));
    expect(requestsTo('/comments')).toEqual([]);
  });

  it('reports a missing post without retrying', async () => {
    const { result } = await renderPost(999);

    await waitFor(() => expect(result.current.error?.kind).toBe('notFound'));
    expect(requestsTo('/posts/999')).toHaveLength(1);
  });

  it("reports a link that isn't a post", async () => {
    const { result } = await renderPost('abc');

    await waitFor(() => expect(result.current.error?.kind).toBe('notFound'));
    expect(fakeClient.calls.filter(({ path }) => path.startsWith('/posts/'))).toHaveLength(1);
  });

  it('shows the error and loads the post on "Try again"', async () => {
    failNextOffline();
    const { result } = await renderPost(12);
    await waitFor(() => expect(result.current.error?.kind).toBe('offline'));

    await act(() => result.current.handleRetry());

    await waitFor(() => expect(result.current.post).toEqual(posts[11]));
    expect(result.current.error).toBeNull();
  });

  it('keeps the post when its comments fail', async () => {
    await queryClient.fetchQuery(postsQueries.detail(1));
    failNextOffline();
    const { result } = await renderPost(1);

    await waitFor(() => expect(result.current.commentsFailed).toBe(true));
    expect(result.current.post).toEqual(posts[0]);

    await act(() => result.current.handleRetryComments());

    await waitFor(() => expect(result.current.comments).toHaveLength(3));
    expect(result.current.commentsFailed).toBe(false);
  });

  it('favorites the post', async () => {
    const { result } = await renderPost(3);

    await act(() => result.current.handleToggleFavorite());

    expect(result.current.isFavorite).toBe(true);
    expect(useFavoritesStore.getState().ids).toEqual([3]);
  });

  it('goes to the Feed from Back with no history', async () => {
    const { result, router } = await renderPost(3);

    await act(() => result.current.handleBack());

    expect(router.getPathname()).toBe('/');
  });
});
