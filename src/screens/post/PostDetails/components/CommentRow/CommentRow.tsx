import type { ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/Text';
import type { Comment } from '@/services/posts';
import { useStyles } from './styles';

type OwnProps = {
  comment: Comment;
};

/** Everything View accepts: the row is the primary element. */
export type CommentRowProps = OwnProps & ComponentPropsWithRef<typeof View>;

/**
 * One comment under a post (wireframe 3): the commenter's initial in a circle, then who wrote it,
 * their email and what they said. A screen reader reads it as one element, without the initial.
 */
export function CommentRow({ comment, style, ...rest }: CommentRowProps) {
  const styles = useStyles();
  // JSONPlaceholder's bodies contain hard line breaks; joined, the text wraps to the screen.
  const body = comment.body.replace(/\s*\n\s*/g, ' ');
  const initial = comment.name.trim().charAt(0).toUpperCase();
  return (
    <View accessible aria-label={`${comment.name}, ${comment.email}. ${body}`} {...rest} style={[styles.row, style]}>
      <View style={styles.avatar}>
        <Text variant="label" mono>
          {initial}
        </Text>
      </View>
      <View style={styles.text}>
        <Text variant="label">{comment.name}</Text>
        <Text variant="caption" color="fgMuted" mono>
          {comment.email}
        </Text>
        <Text variant="bodySmall" style={styles.body}>
          {body}
        </Text>
      </View>
    </View>
  );
}
