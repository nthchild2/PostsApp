import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/IconButton";
import { SearchField } from "@/components/SearchField";
import { Text } from "@/components/Text";
import { makeStyles, useTheme } from "@/theme";
import { EmptyState } from "@/components/EmptyState";
import { PostCard } from "../components/PostCard";
import { PostCardSkeleton } from "../components/PostCardSkeleton";
import { errorCopy } from "@/screens/utils/errorCopy";
import { useFavoritesScreen } from "./hooks/useFavoritesScreen";

/**
 * The posts the user favorited, newest first, with a search that filters them on the phone
 * (UX §5; wireframes 4 and 5). Unfavoriting a post here removes it at once.
 */
export default function FavoritesScreen() {
  const favorites = useFavoritesScreen();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  function renderContent() {
    if (favorites.hasNoFavorites) {
      return (
        <EmptyState
          icon="favorite"
          title="No favorites yet"
          message="Tap the heart on a post to save it here."
          action={{
            label: "Browse posts",
            onPress: favorites.handleBrowsePosts,
          }}
          style={styles.centered}
        />
      );
    }
    if (favorites.skeletonCount > 0) {
      return (
        <View
          style={styles.skeletons}
          accessible
          aria-label="Loading favorites"
          aria-busy
        >
          {Array.from({ length: favorites.skeletonCount }, (_, index) => (
            <PostCardSkeleton key={index} />
          ))}
        </View>
      );
    }
    if (favorites.error) {
      return (
        <EmptyState
          {...errorCopy(favorites.error.kind, "favorites")}
          action={{ label: "Try again", onPress: favorites.handleRetry }}
          style={styles.centered}
        />
      );
    }
    if (favorites.hasNoMatches) {
      return (
        <EmptyState
          icon="search"
          title={`No favorites match “${favorites.query}”`}
          message="Try other words, or clear the search to see all your favorites."
          action={{
            label: "Clear search",
            onPress: favorites.handleClearSearch,
          }}
          style={styles.centered}
        />
      );
    }
    return (
      <FlatList
        data={favorites.posts}
        keyExtractor={(post) => String(post.id)}
        renderItem={({ item: post }) => (
          <PostCard
            post={post}
            commentCount={
              favorites.commentCounts
                ? (favorites.commentCounts[post.id] ?? 0)
                : undefined
            }
            isFavorite
            onToggleFavorite={() => favorites.handleToggleFavorite(post.id)}
            onPress={() => favorites.handleOpenPost(post.id)}
          />
        )}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + theme.space.gutter },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.titleRow, { paddingTop: insets.top }]}>
        <IconButton icon="back" label="Back" onPress={favorites.handleBack} />
        <Text variant="title" role="heading" accessibilityRole="header">
          Favorite posts
        </Text>
      </View>
      {/* Nothing to search until there are favorites (wireframe 5). */}
      {favorites.hasNoFavorites ? null : (
        <View style={styles.searchRow}>
          <SearchField
            value={favorites.searchText}
            onChangeText={favorites.handleChangeSearch}
            placeholder="Search favorites"
            aria-label="Search favorites"
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      )}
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: t.space["3"],
    paddingLeft: t.space["3"],
    paddingRight: t.space.gutter,
  },
  searchRow: {
    paddingHorizontal: t.space.gutter,
    paddingVertical: t.space["2"],
  },
  skeletons: { padding: t.space.gutter, gap: t.space["4"] },
  list: { padding: t.space.gutter },
  separator: { height: t.space["4"] },
  centered: { flex: 1, justifyContent: "center" },
}));
