import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { useState } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { countByPost, postsQueries } from '@/services/posts';
import { useFavoritesStore } from '@/stores/favorites';

/** How long typing has to pause before a search is sent. */
const SEARCH_DELAY = 300;

/** Everything FeedScreen needs: its data, its states and the handlers its components call. */
export function useFeedScreen() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const debounced = useDebouncedValue(searchText.trim(), SEARCH_DELAY);
  // Clearing the field goes straight back to the plain feed; only typing waits.
  const query = searchText.trim() === '' ? '' : debounced;

  // While a new search loads, the current results stay on screen instead of skeletons.
  const posts = useInfiniteQuery({ ...postsQueries.list(query), placeholderData: keepPreviousData });
  const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loaded = posts.data?.pages.flat() ?? [];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([posts.refetch(), counts.refetch()]);
    setIsRefreshing(false);
  };

  const handleLoadMore = () => {
    if (posts.hasNextPage && !posts.isFetchingNextPage && !posts.isFetchNextPageError) posts.fetchNextPage();
  };

  return {
    searchText,
    query,
    posts: loaded,
    /** First load: nothing to show yet. */
    isLoading: posts.isPending,
    /** The list couldn't load and there's nothing to show instead. */
    error: posts.data ? null : posts.error,
    /** A search finished with no posts. */
    hasNoResults: query !== '' && posts.isSuccess && !posts.isPlaceholderData && loaded.length === 0,
    isRefreshing,
    isLoadingMore: posts.isFetchingNextPage,
    loadMoreFailed: posts.isFetchNextPageError,
    /** Comment counts by post ID, once they've loaded. A post that isn't there has none. */
    commentCounts: counts.data,
    favoriteIds,
    handleChangeSearch: setSearchText,
    handleClearSearch: () => setSearchText(''),
    handleOpenDrawer: () => navigation.dispatch(DrawerActions.openDrawer()),
    handleRetry: () => posts.refetch(),
    handleRefresh,
    handleLoadMore,
    handleRetryLoadMore: () => posts.fetchNextPage(),
    handleToggleFavorite: (id: number) => toggleFavorite(id),
  };
}
