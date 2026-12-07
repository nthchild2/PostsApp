import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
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
}));
