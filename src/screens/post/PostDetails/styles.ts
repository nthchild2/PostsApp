import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    paddingLeft: t.space['3'],
    paddingRight: t.space['3'],
    paddingBottom: t.space['2'],
  },
  title: { flex: 1 },
  content: { padding: t.space.gutter, gap: t.space['6'] },
  post: { gap: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border },
  commentsError: { alignItems: 'flex-start', gap: t.space['3'] },
  centered: { flex: 1, justifyContent: 'center' },
}));
