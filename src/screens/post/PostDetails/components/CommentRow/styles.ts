import { AVATAR_SIZE, createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  row: { flexDirection: 'row', gap: t.space['3'] },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.pill,
    backgroundColor: t.color.surfaceSunken,
  },
  text: { flex: 1, gap: t.space['1'] },
  body: { marginTop: t.space['1'] },
}));
