import type { ComponentPropsWithRef } from 'react';
import { View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';
import { GlassPanel } from '@/components/GlassPanel';
import { SKELETON_PULSE } from '@/theme';
import { useStyles } from './styles';

/** One pulse, there and back: the same breathing as PostCardSkeleton. */
const PULSE: CSSAnimationProperties = {
  animationName: { from: { opacity: 1 }, to: { opacity: 0.5 } },
  animationDuration: SKELETON_PULSE,
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
};

/** How many comment placeholders to show: enough to suggest a list without promising a count. */
const COMMENT_ROWS = 2;

/** Everything View accepts. */
export type PostDetailsSkeletonProps = ComponentPropsWithRef<typeof View>;

/**
 * Post details' shape while the post loads: the glass panel with bars for the kicker, title and
 * body, then the comments.
 * Shown only after a short wait (useDelayedFlag), so a post from the cache never flashes it.
 * Screen readers skip it; the screen says that it's loading.
 */
export function PostDetailsSkeleton({ style, ...rest }: PostDetailsSkeletonProps) {
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rest}
      style={[styles.root, style]}
    >
      <GlassPanel>
        <Animated.View style={[styles.lines, !reduceMotion && PULSE]}>
          <Bar line="caption" width="35%" />
          <View style={styles.gap} />
          <Bar line="headline" width="90%" />
          <Bar line="headline" width="60%" />
          <View style={styles.gap} />
          <Bar line="body" width="100%" />
          <Bar line="body" width="96%" />
          <Bar line="body" width="88%" />
          <Bar line="body" width="45%" />
        </Animated.View>
      </GlassPanel>
      <CommentsSkeleton />
    </View>
  );
}

/** Placeholder comment rows, for when the post is showing but its comments are still on the way. */
export function CommentsSkeleton({ style, ...rest }: PostDetailsSkeletonProps) {
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rest}
      style={[styles.comments, !reduceMotion && PULSE, style]}
    >
      {Array.from({ length: COMMENT_ROWS }, (_, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.avatar} />
          <View style={[styles.lines, styles.rowText]}>
            <Bar line="label" width="55%" />
            <Bar line="caption" width="35%" />
            <Bar line="bodySmall" width="100%" />
            <Bar line="bodySmall" width="80%" />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

type Line = 'headline' | 'body' | 'label' | 'caption' | 'bodySmall';

/** A grey bar as tall as one line of the given text style. */
function Bar({ line, width }: { line: Line; width: DimensionValue }) {
  const styles = useStyles();
  return (
    <View style={[styles.line, styles[line]]}>
      <View style={[styles.bar, { width }]} />
    </View>
  );
}
