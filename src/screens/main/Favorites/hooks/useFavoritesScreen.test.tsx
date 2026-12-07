import { act, waitFor } from 'expo-router/testing-library';
import { AppError } from '@/client';
import { postsQueries } from '@/services/posts';
import { queryClient } from '@/services/queryClient';
import { useFavoritesStore } from '@/stores/favorites';
import { posts } from '@test/fixtures';
import { goOffline } from '@test/network';
import { fakeClient } from '@test/postsServiceMock';
import { renderScreenHook } from '@test/render';
import { resetApp } from '@test/resetApp';
import { useFavoritesScreen } from './useFavoritesScreen';

jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());

afterEach(resetApp);

/** Favorites as the store holds them: oldest first, the order `toggle` adds them. */
const setFavorites = (ids: number[]) => useFavoritesStore.setState({ ids });

const renderFavorites = () => renderScreenHook(useFavoritesScreen, { route: 'favorites', url: '/favorites' });

/** Renders Favorites and waits for every favorite to show, then forgets those requests. */
async function renderLoadedFavorites(ids: number[]) {
  setFavorites(ids);
  const rendered = await renderFavorites();
  await waitFor(() => expect(rendered.result.current.posts).toHaveLength(ids.length));
  fakeClient.reset();
  return rendered;
}

/** The Feed's first page (posts 1–10) in the cache, as after opening the app. */
async function loadFeed() {
  await queryClient.fetchInfiniteQuery(postsQueries.list());
  fakeClient.reset();
}

const ids = (list: { id: number }[]) => list.map(({ id }) => id);
const postRequests = () => fakeClient.calls.filter(({ path }) => path === '/posts');

describe('useFavoritesScreen', () => {
  it('shows the empty state with no favorites', async () => {
    const { result } = await renderFavorites();

    await waitFor(() => expect(result.current.hasNoFavorites).toBe(true));
    expect(result.all.every(({ skeletonCount }) => skeletonCount === 0)).toBe(true);
    expect(result.current.posts).toEqual([]);
    expect(postRequests()).toEqual([]);
  });

  it('lists favorites newest first', async () => {
    const { result } = await renderLoadedFavorites([5, 2, 9]);

    expect(ids(result.current.posts)).toEqual([9, 2, 5]);
  });

  it('shows one skeleton per favorite while loading, at most four', async () => {
    setFavorites([11, 12]);
    const two = await renderFavorites();
    expect(two.result.all[0].skeletonCount).toBe(2);
    await resetApp();

    setFavorites([11, 12, 13, 14, 15, 16]);
    const six = await renderFavorites();
    expect(six.result.all[0].skeletonCount).toBe(4);
  });

  it('serves favorites from the Feed without a request', async () => {
    await loadFeed();
    setFavorites([1, 3]);

    const { result } = await renderFavorites();

    expect(ids(result.all[0].posts)).toEqual([3, 1]);
    expect(result.all.every(({ skeletonCount }) => skeletonCount === 0)).toBe(true);
    expect(postRequests()).toEqual([]);
  });

  it('removes an unfavorited post at once', async () => {
    const { result } = await renderLoadedFavorites([1, 3]);

    await act(() => result.current.handleToggleFavorite(3));

    expect(ids(result.current.posts)).toEqual([1]);
    expect(postRequests()).toEqual([]);
  });

  it('shows the empty state after the last favorite is removed', async () => {
    const { result } = await renderLoadedFavorites([1]);
    const rendersBefore = result.all.length;

    await act(() => result.current.handleToggleFavorite(1));

    await waitFor(() => expect(result.current.hasNoFavorites).toBe(true));
    expect(result.all.slice(rendersBefore).every(({ skeletonCount }) => skeletonCount === 0)).toBe(true);
    expect(result.current.posts).toEqual([]);
    expect(postRequests()).toEqual([]);
  });

  it('filters favorites by title or body, ignoring case', async () => {
    const { result } = await renderLoadedFavorites([3, 7]);

    await act(() => result.current.handleChangeSearch('LIME'));
    expect(result.current.posts).toEqual([posts[6]]);

    await act(() => result.current.handleChangeSearch('POST BODY 3'));
    expect(result.current.posts).toEqual([posts[2]]);

    expect(fakeClient.calls.filter(({ params }) => params?.q !== undefined)).toEqual([]);
  });

  it('reports a search with no matches', async () => {
    const { result } = await renderLoadedFavorites([3, 7]);

    await act(() => result.current.handleChangeSearch('zzz'));

    expect(result.current.hasNoMatches).toBe(true);
    expect(result.current.posts).toEqual([]);
  });

  it('shows the error when favorites fail to load', async () => {
    goOffline();
    fakeClient.failNext(new AppError('offline', 'The server could not be reached.'));
    setFavorites([11]);

    const { result } = await renderFavorites();

    await waitFor(() => expect(result.current.error?.kind).toBe('offline'));
    expect(result.current.skeletonCount).toBe(0);
  });

  it('loads favorites on "Try again"', async () => {
    goOffline();
    fakeClient.failNext(new AppError('offline', 'The server could not be reached.'));
    setFavorites([11]);
    const { result } = await renderFavorites();
    await waitFor(() => expect(result.current.error).not.toBeNull());

    await act(() => result.current.handleRetry());

    await waitFor(() => expect(result.current.posts).toEqual([posts[10]]));
    expect(result.current.error).toBeNull();
  });

  it('opens a post', async () => {
    const { result, router } = await renderLoadedFavorites([4]);

    await act(() => result.current.handleOpenPost(4));

    expect(router.getPathname()).toBe('/post/4');
  });

  it('goes to the Feed from "Browse posts" and from Back with no history', async () => {
    const browse = await renderFavorites();
    await act(() => browse.result.current.handleBrowsePosts());
    expect(browse.router.getPathname()).toBe('/');
    await resetApp();

    const back = await renderFavorites();
    await act(() => back.result.current.handleBack());
    expect(back.router.getPathname()).toBe('/');
  });
});
