import { StyleSheet } from 'react-native';
import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  // No background: the MeshBackground behind everything is the screen's ground.
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space['3'],
    paddingBottom: t.space['2'],
  },
  title: { flex: 1 },
  // Holds the scroll view and, over its top edge, the pinned post bar.
  body: { flex: 1 },
  content: { padding: t.space.gutter, gap: t.space['6'] },
  // Flush with the scroll view's top edge, so no scrolled text shows above the bar.
  pinned: { position: 'absolute', top: 0, left: t.space.gutter, right: t.space.gutter },
  post: { gap: t.space['2'] },
  comments: { gap: t.space['4'] },
  commentsHeading: { flexDirection: 'row', alignItems: 'center', gap: t.space['2'] },
  // A hairline between comments, with the same space above and below it.
  separated: {
    marginTop: t.space['4'],
    paddingTop: t.space['4'],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.color.border,
  },
  commentsError: { alignItems: 'flex-start', gap: t.space['3'] },
  // Centres the empty state in the space below the header without stretching its glass panel.
  centered: { marginVertical: 'auto' },
}));
