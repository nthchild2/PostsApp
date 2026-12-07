import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { SearchField } from '@/components/SearchField';
import { makeStyles, useTheme } from '@/theme';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '../components/PostCard';
import { PostCardSkeleton } from '../components/PostCardSkeleton';
import { errorCopy } from '@/screens/utils/errorCopy';
import { ListFooter } from './components/ListFooter';
import { useFeedScreen } from './hooks/useFeedScreen';

/** Skeleton cards on first load: enough to fill a phone screen (wireframe 6). */
const SKELETON_COUNT = 4;

/**
 * Every post, ten at a time as you scroll, with server-side search in the header
 * (UX §3; wireframes 1, 6, 7 and 8).
 */
export default function FeedScreen() {
  const feed = useFeedScreen();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  function renderContent() {
    if (feed.isLoading) {
      return (
        <View style={styles.skeletons} accessible aria-label="Loading posts" aria-busy>
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <PostCardSkeleton key={index} />
          ))}
        </View>
      );
    }
    if (feed.error) {
      return (
        <EmptyState
          {...errorCopy(feed.error.kind, 'posts')}
          action={{ label: 'Try again', onPress: feed.handleRetry }}
          style={styles.centered}
        />
      );
    }
    if (feed.hasNoResults) {
      return (
        <EmptyState
          icon="search"
          title={`No posts match “${feed.query}”`}
          message="Try other words, or clear the search to see every post."
          action={{ label: 'Clear search', onPress: feed.handleClearSearch }}
          style={styles.centered}
        />
      );
    }
    return (
      <FlatList
        data={feed.posts}
        keyExtractor={(post) => String(post.id)}
        renderItem={({ item: post }) => (
          <PostCard
            post={post}
            commentCount={feed.commentCounts ? (feed.commentCounts[post.id] ?? 0) : undefined}
            isFavorite={feed.favoriteIds.includes(post.id)}
            onToggleFavorite={() => feed.handleToggleFavorite(post.id)}
            onPress={() => feed.handleOpenPost(post.id)}
          />
        )}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + theme.space.gutter }]}
        onEndReached={feed.handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          <ListFooter isLoading={feed.isLoadingMore} failed={feed.loadMoreFailed} onRetry={feed.handleRetryLoadMore} />
        }
        refreshControl={
          <RefreshControl refreshing={feed.isRefreshing} onRefresh={feed.handleRefresh} tintColor={theme.color.fgMuted} />
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <IconButton icon="menu" label="Open menu" onPress={feed.handleOpenDrawer} />
        <SearchField
          value={feed.searchText}
          onChangeText={feed.handleChangeSearch}
          placeholder="Search posts"
          aria-label="Search posts"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          containerProps={{ style: styles.search }}
        />
      </View>
      {renderContent()}
    </View>
  );
}

function Separator() {
  const styles = useStyles();
  return <View style={styles.separator} />;
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space.gutter,
    paddingBottom: t.space['2'],
  },
  search: { flex: 1 },
  skeletons: { padding: t.space.gutter, gap: t.space['4'] },
  list: { padding: t.space.gutter },
  separator: { height: t.space['4'] },
  centered: { flex: 1, justifyContent: 'center' },
}));
