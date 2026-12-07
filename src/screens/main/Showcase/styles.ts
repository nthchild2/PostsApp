import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  // No background: the MeshBackground behind everything is the screen's ground.
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space.gutter,
    paddingBottom: t.space['2'],
  },
  content: { padding: t.space.gutter, gap: t.space['8'] },
  section: { gap: t.space['3'] },
  sectionTitle: { textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space['3'] },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space['4'] },
  iconCell: { alignItems: 'center', gap: t.space['1'], minWidth: t.space['12'] },
  // A window onto the mesh, so the gallery shows the glass the way a screen uses it.
  meshSample: { overflow: 'hidden', borderRadius: t.radius.card, padding: t.space.gutter },
  glassSample: { gap: t.space['2'] },
}));
