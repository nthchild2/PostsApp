import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space['2'],
    paddingVertical: t.space['2'],
  },
}));
