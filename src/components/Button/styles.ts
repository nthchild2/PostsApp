import { createStyles, PRESS_OFFSET, TAP_TARGET } from '@/theme';

export const useStyles = createStyles((t) => ({
  button: {
    minHeight: TAP_TARGET,
    paddingHorizontal: t.space['6'],
    paddingVertical: t.space['3'],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: t.color.borderInk,
    borderRadius: t.radius.control,
    backgroundColor: t.color.primary,
    boxShadow: t.elevation.control.boxShadow,
  },
  pressed: {
    transform: [{ translateX: PRESS_OFFSET.md }, { translateY: PRESS_OFFSET.md }],
    boxShadow: [],
  },
  disabled: { opacity: 0.5, boxShadow: [] },
  label: { textAlign: 'center', textTransform: 'uppercase' },
}));
