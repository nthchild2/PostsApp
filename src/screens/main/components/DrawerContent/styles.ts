import { createStyles, DRAWER_ROW_HEIGHT } from '@/theme';

export const useStyles = createStyles((t) => ({
  content: { flexGrow: 1, paddingHorizontal: t.space.gutter, gap: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border, marginVertical: t.space['1'] },
  spacer: { flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    minHeight: DRAWER_ROW_HEIGHT,
    paddingHorizontal: t.space['3'],
    borderRadius: t.radius.control,
  },
  itemActive: { backgroundColor: t.color.surfaceSunken },
  label: { flex: 1 },
  badge: {
    minWidth: t.space['6'],
    height: t.space['6'],
    paddingHorizontal: t.space['1'],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.badge,
    backgroundColor: t.color.fg,
  },
  badgeText: { color: t.color.bg },
  footer: { paddingHorizontal: t.space['3'] },
}));
