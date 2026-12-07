import { createStyles, PRESS_OFFSET } from '@/theme';

export const useStyles = createStyles((t) => ({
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
    transform: [{ translateX: PRESS_OFFSET.sm }, { translateY: PRESS_OFFSET.sm }],
    boxShadow: [],
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space['3'] },
  title: { flex: 1 },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: t.space['1'], marginTop: t.space['1'] },
}));
