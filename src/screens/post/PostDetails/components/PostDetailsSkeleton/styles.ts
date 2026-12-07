import { AVATAR_SIZE, createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  root: { gap: t.space['6'] },
  lines: { gap: t.space['1'] },
  // Matches the real rows: 16 above and 16 below each hairline.
  comments: { gap: t.space['8'] },
  row: { flexDirection: 'row', gap: t.space['3'] },
  rowText: { flex: 1 },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: t.radius.pill, backgroundColor: t.color.skeleton },
  gap: { height: t.space['2'] },
  // Each line is as tall as its text; the bar inside it is a little shorter, like the text's x-height.
  line: { justifyContent: 'center' },
  headline: { height: t.type.headline.lineHeight },
  body: { height: t.type.body.lineHeight },
  label: { height: t.type.label.lineHeight },
  caption: { height: t.type.caption.lineHeight },
  bodySmall: { height: t.type.bodySmall.lineHeight },
  bar: { height: '65%', borderRadius: t.radius.badge, backgroundColor: t.color.skeleton },
}));
