import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '@/theme';

/** How far the post panel has scrolled, as a share of its height, when the pinned bar starts to show. */
const BAR_START = 0.5;
/** …and when the panel has faded out and the bar is fully in. */
const BAR_END = 0.8;

/**
 * The post panel's collapse into a pinned bar as the comments scroll (UX §4). Runs on the UI
 * thread: the scroll position drives the panel's fade and the bar's fade and slide. With reduce
 * motion on, the bar switches in and out at the threshold instead, and the panel doesn't fade.
 */
export function useCollapsingPost() {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const panelHeight = useSharedValue(0);
  // On the JS side too, so the bar only takes taps and screen-reader focus while it shows.
  const [isPinned, setIsPinned] = useState(false);
  const slide = theme.space['2'];

  const handleScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  useAnimatedReaction(
    () => panelHeight.value > 0 && scrollY.value > panelHeight.value * BAR_START,
    (pinned, previous) => {
      if (pinned !== previous) scheduleOnRN(setIsPinned, pinned);
    },
  );

  const panelStyle = useAnimatedStyle(() => {
    if (reduceMotion || panelHeight.value === 0) return { opacity: 1 };
    return {
      opacity: interpolate(scrollY.value, [0, panelHeight.value * BAR_END], [1, 0], Extrapolation.CLAMP),
    };
  });

  const barStyle = useAnimatedStyle(() => {
    const height = panelHeight.value;
    if (height === 0) return { opacity: 0 };
    if (reduceMotion) return { opacity: scrollY.value > height * BAR_START ? 1 : 0 };
    const shown = interpolate(scrollY.value, [height * BAR_START, height * BAR_END], [0, 1], Extrapolation.CLAMP);
    return { opacity: shown, transform: [{ translateY: (shown - 1) * slide }] };
  });

  function handlePanelLayout(event: LayoutChangeEvent) {
    panelHeight.value = event.nativeEvent.layout.height;
  }

  function handleScrollToPost() {
    scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion });
  }

  return { scrollRef, handleScroll, panelStyle, barStyle, isPinned, handlePanelLayout, handleScrollToPost };
}
