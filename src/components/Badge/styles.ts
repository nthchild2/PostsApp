import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  root: {
    minWidth: t.space['6'],
    height: t.space['6'],
    paddingHorizontal: t.space['1'],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.badge,
    backgroundColor: t.color.fg,
  },
  label: { color: t.color.bg },
}));
