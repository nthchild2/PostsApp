import type { ComponentPropsWithRef } from 'react';
import { View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';
import { makeStyles } from '@/theme';

/** One pulse, there and back. Slower than any theme motion: a skeleton breathes, it doesn't react. */
const PULSE_DURATION = 900;

/**
 * Reanimated's CSS animation. It's outside makeStyles because React Native's style types don't
 * know CSS animations; only Animated.View's style prop does. It uses no theme values.
 */
const PULSE: CSSAnimationProperties = {
  animationName: { from: { opacity: 1 }, to: { opacity: 0.5 } },
  animationDuration: PULSE_DURATION,
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
};

/** Everything View accepts. */
export type PostCardSkeletonProps = ComponentPropsWithRef<typeof View>;

/**
 * A Post Card's shape while its post loads: the card's frame with bars where
 * the title, body and comment count go. It pulses slowly, and holds still when
 * the system asks for reduced motion. Screen readers skip it; the screen says
 * that it's loading.
 */
export function PostCardSkeleton({ style, ...rest }: PostCardSkeletonProps) {
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rest}
      style={[styles.card, style]}
    >
      <Animated.View style={[styles.bars, !reduceMotion && PULSE]}>
        <Bar line="title" width="85%" />
        <Bar line="title" width="55%" />
        <View style={styles.gap} />
        <Bar line="body" width="100%" />
        <Bar line="body" width="92%" />
        <Bar line="body" width="70%" />
        <View style={styles.gap} />
        <Bar line="caption" width="30%" />
      </Animated.View>
    </View>
  );
}

/** A grey bar as tall as one line of the given text style. */
function Bar({ line, width }: { line: 'title' | 'body' | 'caption'; width: DimensionValue }) {
  const styles = useStyles();
  return (
    <View style={[styles.line, styles[line]]}>
      <View style={[styles.bar, { width }]} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // The same frame as PostCard.
  card: {
    padding: t.space['5'],
    backgroundColor: t.color.surface,
    borderWidth: 1,
    borderColor: t.color.border,
    borderRadius: t.radius.card,
    boxShadow: t.elevation.card.boxShadow,
  },
  bars: { gap: t.space['1'] },
  gap: { height: t.space['1'] },
  // Each line is as tall as its text; the bar inside it is a little shorter, like the text's x-height.
  line: { justifyContent: 'center' },
  title: { height: t.type.title.lineHeight },
  body: { height: t.type.body.lineHeight },
  caption: { height: t.type.caption.lineHeight },
  bar: { height: '65%', borderRadius: t.radius.badge, backgroundColor: t.color.skeleton },
}));
