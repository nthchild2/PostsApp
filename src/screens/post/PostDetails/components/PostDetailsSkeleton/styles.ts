import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  root: { gap: t.space['6'] },
  lines: { gap: t.space['1'] },
  comments: { gap: t.space['6'] },
  gap: { height: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border },
  // Each line is as tall as its text; the bar inside it is a little shorter, like the text's x-height.
  line: { justifyContent: 'center' },
  headline: { height: t.type.headline.lineHeight },
  body: { height: t.type.body.lineHeight },
  label: { height: t.type.label.lineHeight },
  caption: { height: t.type.caption.lineHeight },
  bodySmall: { height: t.type.bodySmall.lineHeight },
  bar: { height: '65%', borderRadius: t.radius.badge, backgroundColor: t.color.skeleton },
}));
