import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  // No background: the MeshBackground behind everything is the screen's ground.
  screen: { flex: 1 },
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
  // Centres the empty state in the space below the header without stretching its glass panel.
  centered: { marginVertical: 'auto' },
}));
