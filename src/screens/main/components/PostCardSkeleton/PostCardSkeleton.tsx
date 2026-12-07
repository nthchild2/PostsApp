import type { ComponentPropsWithRef } from 'react';
import { View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';
import { SKELETON_PULSE } from '@/theme';
import { useStyles } from './styles';

/**
 * Reanimated's CSS animation. It isn't in styles.ts because React Native's style types don't
 * know CSS animations; only Animated.View's style prop does. It uses no theme values.
 */
const PULSE: CSSAnimationProperties = {
  animationName: { from: { opacity: 1 }, to: { opacity: 0.5 } },
  animationDuration: SKELETON_PULSE,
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
