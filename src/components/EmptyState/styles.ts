import { createStyles, READABLE_WIDTH } from '@/theme';

export const useStyles = createStyles((t) => ({
  root: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: t.space['2'],
    maxWidth: READABLE_WIDTH,
    padding: t.space.gutter,
  },
  center: { textAlign: 'center' },
  action: { marginTop: t.space['3'] },
}));
