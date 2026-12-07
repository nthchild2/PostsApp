import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { useDelayedFlag } from '@/hooks/useDelayedFlag';
import { errorCopy } from '@/screens/utils/errorCopy';
import { makeStyles, useTheme } from '@/theme';
import { CommentRow } from './components/CommentRow';
import { CommentsSkeleton, PostDetailsSkeleton } from './components/PostDetailsSkeleton';
import { usePostDetailsScreen } from './hooks/usePostDetailsScreen';

/** How long a load may take before a skeleton shows. Shorter waits show nothing (UX §7). */
const SKELETON_DELAY = 400;

/**
 * One post in full, then its comments (UX §4; wireframe 3). Opened from a card in Feed or
 * Favorites, it usually shows at once from the cache. The heart in the header favorites it.
 */
export default function PostDetailsScreen() {
  const details = usePostDetailsScreen();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const showPostSkeleton = useDelayedFlag(details.isLoading, SKELETON_DELAY);
  const showCommentsSkeleton = useDelayedFlag(details.isLoadingComments, SKELETON_DELAY);

  function renderComments() {
    if (details.comments) {
      if (details.comments.length === 0) {
        return (
          <Text color="fgMuted" variant="bodySmall">
            No comments yet.
          </Text>
        );
      }
      return details.comments.map((comment) => <CommentRow key={comment.id} comment={comment} />);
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
      return (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.space.gutter }]}>
          <View style={styles.post}>
            <Text variant="headline" role="heading" accessibilityRole="header">
              {details.post.title}
            </Text>
            <Text>{details.post.body.replace(/\s*\n\s*/g, ' ')}</Text>
          </View>
          <View style={styles.divider} />
          <Text variant="title" role="heading" accessibilityRole="header">
            {count === undefined ? 'Comments' : `Comments (${count})`}
          </Text>
          {renderComments()}
        </ScrollView>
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
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <IconButton icon="back" label="Back" onPress={details.handleBack} />
        <Text variant="title" role="heading" accessibilityRole="header" style={styles.title}>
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

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space['3'],
    paddingBottom: t.space['2'],
  },
  title: { flex: 1 },
  content: { padding: t.space.gutter, gap: t.space['6'] },
  post: { gap: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border },
  commentsError: { alignItems: 'flex-start', gap: t.space['3'] },
  centered: { flex: 1, justifyContent: 'center' },
}));
