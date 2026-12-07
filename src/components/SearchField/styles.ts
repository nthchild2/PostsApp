import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['2'],
    minHeight: t.space['12'],
    paddingHorizontal: t.space['4'],
    backgroundColor: t.color.surfaceSunken,
    borderWidth: 1,
    borderColor: t.color.borderStrong,
    borderRadius: t.radius.control,
  },
  focused: {
    borderColor: t.color.primary,
    boxShadow: t.elevation.focus.boxShadow,
  },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: t.type.body.fontFamily,
    fontSize: t.type.body.fontSize,
    letterSpacing: t.type.body.letterSpacing,
    color: t.color.fg,
  },
}));
