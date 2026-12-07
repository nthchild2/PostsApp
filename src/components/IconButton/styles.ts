import { createStyles, PRESS_OFFSET } from '@/theme';

export const useStyles = createStyles(() => ({
  pressed: { transform: [{ translateX: PRESS_OFFSET.sm }, { translateY: PRESS_OFFSET.sm }] },
}));
