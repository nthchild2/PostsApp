import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  // The same frame as PostCard.
  card: {
    padding: t.space['5'],
    backgroundColor: t.color.surface,
    borderWidth: 1,
    borderColor: t.color.border,
    borderRadius: t.radius.card,
    boxShadow: t.elevation.card.boxShadow,
  },
  bars: { gap: t.space['1'] },
  gap: { height: t.space['1'] },
  // Each line is as tall as its text; the bar inside it is a little shorter, like the text's x-height.
  line: { justifyContent: 'center' },
  title: { height: t.type.title.lineHeight },
  body: { height: t.type.body.lineHeight },
  caption: { height: t.type.caption.lineHeight },
  bar: { height: '65%', borderRadius: t.radius.badge, backgroundColor: t.color.skeleton },
}));
