import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space.gutter,
  },
  searchRow: {
    paddingHorizontal: t.space.gutter,
    paddingVertical: t.space['2'],
  },
  skeletons: { padding: t.space.gutter, gap: t.space['4'] },
  list: { padding: t.space.gutter },
  separator: { height: t.space['4'] },
  centered: { flex: 1, justifyContent: 'center' },
}));
