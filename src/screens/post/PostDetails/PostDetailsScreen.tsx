import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { GlassPanel } from '@/components/GlassPanel';
import { IconButton } from '@/components/IconButton';
import { MeshBackground } from '@/components/MeshBackground';
import { Text } from '@/components/Text';
import { useDelayedFlag } from '@/hooks/useDelayedFlag';
import { errorCopy } from '@/screens/utils/errorCopy';
import { useTheme } from '@/theme';
import { CommentRow } from './components/CommentRow';
import { PinnedPostBar } from './components/PinnedPostBar';
import { CommentsSkeleton, PostDetailsSkeleton } from './components/PostDetailsSkeleton';
import { useCollapsingPost } from './hooks/useCollapsingPost';
import { usePostDetailsScreen } from './hooks/usePostDetailsScreen';
import { useStyles } from './styles';

/** How long a load may take before a skeleton shows. Shorter waits show nothing (UX §7). */
const SKELETON_DELAY = 400;

/**
 * One post in full, then its comments (UX §4; wireframe 3). Opened from a card in Feed or
 * Favorites, it usually shows at once from the cache. The heart in the header favorites it.
 * The post sits on glass over the mesh, so it reads first; the comments sit on the mesh below.
 * Scrolling down fades the post into a pinned bar (its kicker and title) that leads back to it.
 */
export default function PostDetailsScreen() {
  const details = usePostDetailsScreen();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const showPostSkeleton = useDelayedFlag(details.isLoading, SKELETON_DELAY);
  const showCommentsSkeleton = useDelayedFlag(details.isLoadingComments, SKELETON_DELAY);
  const collapse = useCollapsingPost();

  function renderComments() {
    if (details.comments) {
      if (details.comments.length === 0) {
        return (
          <Text color="fgMuted" variant="bodySmall">
            No comments yet.
          </Text>
        );
      }
      return (
        <View>
          {details.comments.map((comment, index) => (
            <CommentRow key={comment.id} comment={comment} style={index > 0 && styles.separated} />
          ))}
        </View>
      );
    }
    if (details.commentsFailed) {
      return (
        <View style={styles.commentsError}>
          <Text color="fgMuted" variant="bodySmall">
            Couldn’t load comments.
          </Text>
          <Button label="Try again" onPress={details.handleRetryComments} />
        </View>
      );
    }
    return showCommentsSkeleton ? <CommentsSkeleton /> : null;
  }

  function renderContent() {
    if (details.post) {
      const count = details.comments?.length;
      const kicker = `POST #${details.post.id} · USER ${details.post.userId}`;
      return (
        <View style={styles.body}>
          <Animated.ScrollView
            ref={collapse.scrollRef}
            onScroll={collapse.handleScroll}
            scrollEventThrottle={16}
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.space.gutter }]}
          >
            <Animated.View onLayout={collapse.handlePanelLayout} style={collapse.panelStyle}>
              <GlassPanel style={styles.post}>
                <Text
                  variant="caption"
                  color="fgMuted"
                  mono
                  aria-label={`Post ${details.post.id}, by user ${details.post.userId}`}
                >
                  {kicker}
                </Text>
                <Text variant="headline" role="heading" accessibilityRole="header">
                  {details.post.title}
                </Text>
                <Text>{details.post.body.replace(/\s*\n\s*/g, ' ')}</Text>
              </GlassPanel>
            </Animated.View>
            <View style={styles.comments}>
              <View
                accessible
                role="heading"
                accessibilityRole="header"
                aria-label={count === undefined ? 'Comments' : `Comments, ${count}`}
                style={styles.commentsHeading}
              >
                <Text variant="title">Comments</Text>
                {count === undefined ? null : <Badge label={String(count)} />}
              </View>
              {renderComments()}
            </View>
          </Animated.ScrollView>
          <Animated.View
            pointerEvents={collapse.isPinned ? 'box-none' : 'none'}
            accessibilityElementsHidden={!collapse.isPinned}
            importantForAccessibility={collapse.isPinned ? 'auto' : 'no-hide-descendants'}
            style={[styles.pinned, collapse.barStyle]}
          >
            <PinnedPostBar kicker={kicker} title={details.post.title} onPress={collapse.handleScrollToPost} />
          </Animated.View>
        </View>
      );
    }
    if (details.error) {
      if (details.error.kind === 'notFound') {
        return (
          <EmptyState
            icon="error"
            title="This post doesn’t exist"
            message="It may have been removed, or the link is wrong."
            action={{ label: 'Back', onPress: details.handleBack }}
            style={styles.centered}
          />
        );
      }
      return (
        <EmptyState
          {...errorCopy(details.error.kind, 'this post')}
          action={{ label: 'Try again', onPress: details.handleRetry }}
          style={styles.centered}
        />
      );
    }
    // Still loading. Nothing for the first moment, then the skeleton.
    return (
      <View style={styles.content} accessible aria-label="Loading post" aria-busy>
        {showPostSkeleton ? <PostDetailsSkeleton /> : null}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <MeshBackground />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <IconButton icon="back" label="Back" onPress={details.handleBack} />
        <Text variant="label" role="heading" accessibilityRole="header" style={styles.title}>
          Post
        </Text>
        {details.post ? (
          <IconButton
            icon="favorite"
            label={details.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            filled={details.isFavorite}
            color={details.isFavorite ? 'accent' : 'fg'}
            onPress={details.handleToggleFavorite}
          />
        ) : null}
      </View>
      {renderContent()}
    </View>
  );
}
