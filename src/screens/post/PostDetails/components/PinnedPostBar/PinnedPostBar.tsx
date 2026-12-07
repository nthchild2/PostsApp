import type { ComponentPropsWithRef } from 'react';
import { Pressable } from 'react-native';
import { GlassPanel } from '@/components/GlassPanel';
import { Text } from '@/components/Text';
import { useStyles } from './styles';

type OwnProps = {
  /** The line above the title, such as "POST #2 · USER 1". */
  kicker: string;
  title: string;
};

/** Everything Pressable accepts: the bar is the primary element. */
export type PinnedPostBarProps = OwnProps & ComponentPropsWithRef<typeof Pressable>;

/**
 * The post, shrunk to its kicker and a one-line title, pinned above the comments once the full post
 * has scrolled away. Tapping it goes back to the full post (its parent decides how).
 *
 * Opaque, unlike the post's glass panel: comments scroll beneath it, and with no blur a see-through
 * bar would show their text through it.
 */
export function PinnedPostBar({ kicker, title, ...rest }: PinnedPostBarProps) {
  const styles = useStyles();
  return (
    <Pressable role="button" accessibilityRole="button" aria-label={`${title}. Back to the full post`} {...rest}>
      {({ pressed }) => (
        <GlassPanel style={[styles.panel, pressed && styles.pressed]}>
          <Text variant="caption" color="fgMuted" mono>
            {kicker}
          </Text>
          <Text variant="title" numberOfLines={1}>
            {title}
          </Text>
        </GlassPanel>
      )}
    </Pressable>
  );
}
