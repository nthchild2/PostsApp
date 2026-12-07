import type { ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/Text';
import type { Comment } from '@/services/posts';
import { makeStyles } from '@/theme';

type OwnProps = {
  comment: Comment;
};

/** Everything View accepts: the row is the primary element. */
export type CommentRowProps = OwnProps & ComponentPropsWithRef<typeof View>;

/**
 * One comment under a post (wireframe 3): who wrote it, their email, then what they said.
 * A screen reader reads it as one element.
 */
export function CommentRow({ comment, style, ...rest }: CommentRowProps) {
  const styles = useStyles();
  // JSONPlaceholder's bodies contain hard line breaks; joined, the text wraps to the screen.
  const body = comment.body.replace(/\s*\n\s*/g, ' ');
  return (
    <View accessible {...rest} style={[styles.row, style]}>
      <Text variant="label">{comment.name}</Text>
      <Text variant="caption" color="fgMuted" mono>
        {comment.email}
      </Text>
      <Text variant="bodySmall" style={styles.body}>
        {body}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { gap: t.space['1'] },
  body: { marginTop: t.space['1'] },
}));
