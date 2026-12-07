import { infiniteQueryOptions, queryOptions, type InfiniteData } from '@tanstack/react-query';
import { queryClient } from '@/services/queryClient';
import { postsService } from './postsService';
import type { Comment, Post } from './types';

/** Posts per Feed page. */
const PAGE_SIZE = 10;

/**
 * What every screen passes to TanStack's hooks, so a key is written once and
 * screens showing the same data share one cache:
 *
 *     const posts = useInfiniteQuery(postsQueries.list(query));
 *     const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });
 *
 * Spread a definition to add or override options.
 */
export const postsQueries = {
  /**
   * The Feed: pages of PAGE_SIZE posts, ending at the first short page. A non-empty `query` searches
   * every post on the server; each search is its own cached list, and '' is the plain feed.
   */
  list: (query = '') =>
    infiniteQueryOptions({
      queryKey: ['posts', 'list', query] as const,
      queryFn: ({ pageParam }) => postsService.fetchPosts({ page: pageParam, limit: PAGE_SIZE, query }),
      initialPageParam: 1,
      getNextPageParam: (lastPage, _pages, lastPageParam) =>
        lastPage.length < PAGE_SIZE ? undefined : lastPageParam + 1,
    }),

  /** One post. Shows the copy already in the Feed while its own fetch runs. */
  detail: (id: number) =>
    queryOptions({
      queryKey: ['posts', 'detail', id] as const,
      queryFn: () => postsService.fetchPost(id),
      placeholderData: () => findLoadedPost(id),
    }),

  /**
   * Posts by ID (Favorites). The same IDs in any order share one entry. When every post is already
   * in the cache (the Feed's pages, another favorites list, an opened post), those are the data and
   * no request is sent: unfavoriting never refetches, and Favorites works offline after the Feed.
   */
  byIds: (ids: readonly number[]) => {
    const sorted = [...new Set(ids)].sort((a, b) => a - b);
    return queryOptions({
      queryKey: ['posts', 'byIds', sorted] as const,
      queryFn: () => postsService.fetchPostsByIds(sorted),
      initialData: () => findLoadedPosts(sorted),
    });
  },

  /** Every comment, fetched once. Derive counts or one post's comments with `select`. */
  allComments: () =>
    queryOptions({
      queryKey: ['comments'] as const,
      queryFn: postsService.fetchAllComments,
    }),
};

/** Comment counts by post ID, for `select`. A post with no comments is missing, not 0. */
export function countByPost(comments: readonly Comment[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const { postId } of comments) counts[postId] = (counts[postId] ?? 0) + 1;
  return counts;
}

/** Every post the cache holds, from any list (plain or searched), favorites list or opened post. */
function loadedPosts(): Map<number, Post> {
  const posts = new Map<number, Post>();
  for (const [, data] of queryClient.getQueriesData<InfiniteData<Post[]>>({ queryKey: ['posts', 'list'] })) {
    for (const post of data?.pages.flat() ?? []) posts.set(post.id, post);
  }
  for (const [, data] of queryClient.getQueriesData<Post[]>({ queryKey: ['posts', 'byIds'] })) {
    for (const post of data ?? []) posts.set(post.id, post);
  }
  for (const [, post] of queryClient.getQueriesData<Post>({ queryKey: ['posts', 'detail'] })) {
    if (post) posts.set(post.id, post);
  }
  return posts;
}

/** The post, if the cache already holds it. */
function findLoadedPost(id: number) {
  return loadedPosts().get(id);
}

/** All of these posts, in ID order, but only if the cache holds every one; otherwise undefined, so it fetches. */
function findLoadedPosts(sortedIds: readonly number[]) {
  const posts = loadedPosts();
  const found = sortedIds.map((id) => posts.get(id));
  return found.every((post) => post !== undefined) ? found : undefined;
}
