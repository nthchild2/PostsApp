import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { postsQueries, type Comment } from '@/services/posts';
import { useFavoritesStore } from '@/stores/favorites';

/** Everything PostDetailsScreen needs: the post, its comments, their states and the handlers. */
export function usePostDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Number(id);

  // Opened from a list, the post shows at once from the cache while its own fetch runs (postsQueries.detail).
  const post = useQuery(postsQueries.detail(postId));
  // The Feed loads every comment for its counts, so this is usually already cached: no request.
  const comments = useQuery({
    ...postsQueries.allComments(),
    select: (all: Comment[]) => all.filter((comment) => comment.postId === postId),
  });
  const isFavorite = useFavoritesStore((state) => state.ids.includes(postId));
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  return {
    post: post.data,
    isLoading: post.isPending,
    /** The post couldn't load and there's nothing to show instead. */
    error: post.data ? null : post.error,
    comments: comments.data,
    isLoadingComments: comments.isPending,
    /** The comments couldn't load. The post stays on screen. */
    commentsFailed: !comments.data && comments.isError,
    isFavorite,
    handleBack: () => (router.canGoBack() ? router.back() : router.navigate('/')),
    handleRetry: () => post.refetch(),
    handleRetryComments: () => comments.refetch(),
    handleToggleFavorite: () => toggleFavorite(postId),
  };
}
