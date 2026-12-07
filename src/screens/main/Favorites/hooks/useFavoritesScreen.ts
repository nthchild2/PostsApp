import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { countByPost, postsQueries, type Post } from '@/services/posts';
import { useFavoritesStore } from '@/stores/favorites';

/** Everything FavoritesScreen needs: its data, its states and the handlers its components call. */
export function useFavoritesScreen() {
  const router = useRouter();
  const ids = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const [searchText, setSearchText] = useState('');

  // Usually served from the cache with no request (postsQueries.byIds). When it does fetch, the
  // previous list stays up meanwhile.
  const posts = useQuery({ ...postsQueries.byIds(ids), placeholderData: keepPreviousData });
  const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });

  // The store decides what's listed and in what order: newest favorite first. A post unfavorited a
  // moment ago leaves at once, whatever the query still holds.
  const byId = new Map((posts.data ?? []).map((post) => [post.id, post]));
  const favorites = ids
    .slice()
    .reverse()
    .map((id) => byId.get(id))
    .filter((post): post is Post => post !== undefined);

  // Filtering happens on the phone: favorites are few and already loaded, and it works offline.
  const query = searchText.trim().toLowerCase();
  const matches = query
    ? favorites.filter((post) => `${post.title}\n${post.body}`.toLowerCase().includes(query))
    : favorites;

  return {
    searchText,
    query: searchText.trim(),
    posts: matches,
    hasNoFavorites: ids.length === 0,
    /** Loading, with nothing to show yet. One skeleton per favorite, at most four. */
    skeletonCount: posts.isPending ? Math.min(ids.length, 4) : 0,
    error: posts.data ? null : posts.error,
    hasNoMatches: query !== '' && favorites.length > 0 && matches.length === 0,
    commentCounts: counts.data,
    handleChangeSearch: setSearchText,
    handleClearSearch: () => setSearchText(''),
    handleBack: () => (router.canGoBack() ? router.back() : router.navigate('/')),
    handleBrowsePosts: () => router.navigate('/'),
    handleRetry: () => posts.refetch(),
    handleOpenPost: (id: number) => router.push({ pathname: '/post/[id]', params: { id } }),
    handleToggleFavorite: (id: number) => toggleFavorite(id),
  };
}
