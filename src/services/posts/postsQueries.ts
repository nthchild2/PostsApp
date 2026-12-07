import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { queryClient } from '@/services/queryClient';
import { postsService } from './postsService';
import type { Comment } from './types';

/** Posts per Feed page. */
const PAGE_SIZE = 10;

/**
 * What every screen passes to TanStack's hooks, so a key is written once and
 * screens showing the same data share one cache:
 *
 *     const posts = useInfiniteQuery(postsQueries.list());
 *     const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });
 *
 * Spread a definition to add or override options.
 */
export const postsQueries = {
  /** The Feed: pages of PAGE_SIZE posts. It ends at the first short page. */
  list: () =>
    infiniteQueryOptions({
      queryKey: ['posts', 'list'] as const,
      queryFn: ({ pageParam }) => postsService.fetchPosts({ page: pageParam, limit: PAGE_SIZE }),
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

  /** Posts by ID (Favorites). The same IDs in any order share one entry. */
  byIds: (ids: readonly number[]) => {
    const sorted = [...new Set(ids)].sort((a, b) => a - b);
    return queryOptions({
      queryKey: ['posts', 'byIds', sorted] as const,
      queryFn: () => postsService.fetchPostsByIds(sorted),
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

/** The post from the Feed's loaded pages, if it's there. */
function findLoadedPost(id: number) {
  return queryClient
    .getQueryData(postsQueries.list().queryKey)
    ?.pages.flat()
    .find((post) => post.id === id);
}
