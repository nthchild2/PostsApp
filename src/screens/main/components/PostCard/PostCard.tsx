import type { ComponentPropsWithRef } from 'react';
import { Platform, Pressable, View, type AccessibilityActionEvent } from 'react-native';
import { Icon } from '@/components/Icon';
import { IconButton, type IconButtonProps } from '@/components/IconButton';
import { Text } from '@/components/Text';
import type { Post } from '@/services/posts';
import { makeStyles } from '@/theme';

/** How far a press shifts the card: the offset of `elevation.card`, Brutal-Glass's shadow-brick-sm. */
const PRESS_OFFSET = 3;
/** The screen-reader action that stands in for the heart. */
const TOGGLE_FAVORITE = 'toggleFavorite';

type OwnProps = {
  post: Post;
  /** How many comments the post has. Leave it out while it's unknown, and the count row isn't shown. */
  commentCount?: number;
  isFavorite: boolean;
  /** Called by the heart, and by the card's screen-reader action. */
  onToggleFavorite: () => void;
  /** Props for the heart button. Its `onPress` replaces `onToggleFavorite` for taps. */
  favoriteButtonProps?: Partial<IconButtonProps>;
};

/** Everything Pressable accepts, minus `children`, which the card fills. The card is the primary element. */
export type PostCardProps = OwnProps & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>;

/**
 * A post in a list: its title, a three-line preview of its body, its comment
 * count and a favorite heart, on Brutal-Glass's card. Pressing the card shifts
 * it onto its shadow; `onPress` is the caller's (usually opening the post).
 *
 * Screen readers get the card as one element ("Title, 5 comments, favorited")
 * and favorite it through an action on the card, so the heart is hidden from them.
 */
export function PostCard({
  post,
  commentCount,
  isFavorite,
  onToggleFavorite,
  favoriteButtonProps,
  style,
  ...rest
}: PostCardProps) {
  const styles = useStyles();
  // The API's bodies have hard line breaks; joined, the preview fills its three lines like the wireframe.
  const preview = post.body.replace(/\s*\n\s*/g, ' ');
  const count = commentCount === undefined ? undefined : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`;
  const label = [post.title, count, isFavorite ? 'favorited' : undefined].filter(Boolean).join(', ');

  // role and aria-label outrank the accessibility* spellings, so each default applies only when the caller passed neither.
  const defaultRole = rest.role === undefined && rest.accessibilityRole === undefined;
  const defaultLabel = rest['aria-label'] === undefined && rest.accessibilityLabel === undefined;

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName === TOGGLE_FAVORITE) onToggleFavorite();
    rest.onAccessibilityAction?.(event);
  }

  return (
    <Pressable
      {...(defaultRole ? { role: 'button', accessibilityRole: 'button' } : {})}
      {...(defaultLabel ? { 'aria-label': label, accessibilityLabel: label } : {})}
      accessibilityActions={[
        { name: TOGGLE_FAVORITE, label: isFavorite ? 'Remove from favorites' : 'Add to favorites' },
      ]}
      {...rest}
      onAccessibilityAction={handleAccessibilityAction}
      style={(state) => [styles.card, state.pressed && styles.pressed, typeof style === 'function' ? style(state) : style]}
    >
      <View style={styles.titleRow}>
        <Text variant="title" numberOfLines={2} style={styles.title}>
          {post.title}
        </Text>
        {/* Hidden from screen readers: the card's action does the same job, so the card stays one stop. */}
        <View
          accessibilityElementsHidden
          importantForAccessibility={Platform.OS === 'android' ? 'no-hide-descendants' : undefined}
        >
          <IconButton
            icon="favorite"
            label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            filled={isFavorite}
            // Favorited, it's Brutal-Glass's Rosa Mexicano, the accent for "save" (deepened on light for
            // contrast). Otherwise it's the plain outline in the text colour.
            color={isFavorite ? 'accent' : 'fg'}
            onPress={onToggleFavorite}
            {...favoriteButtonProps}
          />
        </View>
      </View>
      <Text color="fgMuted" numberOfLines={3}>
        {preview}
      </Text>
      {count === undefined ? null : (
        <View style={styles.countRow}>
          <Icon name="comments" size="sm" color="fgMuted" />
          <Text variant="caption" color="fgMuted" mono>
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  card: {
    gap: t.space['2'],
    padding: t.space['5'],
    backgroundColor: t.color.surface,
    borderWidth: 1,
    borderColor: t.color.border,
    borderRadius: t.radius.card,
    boxShadow: t.elevation.card.boxShadow,
  },
  pressed: {
    transform: [{ translateX: PRESS_OFFSET }, { translateY: PRESS_OFFSET }],
    boxShadow: [],
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space['3'] },
  title: { flex: 1 },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: t.space['1'], marginTop: t.space['1'] },
}));
