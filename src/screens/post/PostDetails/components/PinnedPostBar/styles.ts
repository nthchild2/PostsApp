import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  panel: {
    gap: t.space['1'],
    paddingVertical: t.space['3'],
    paddingHorizontal: t.space['4'],
    backgroundColor: t.color.surface,
  },
  pressed: { backgroundColor: t.color.surfaceSunken },
}));
