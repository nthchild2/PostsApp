import type { ComponentPropsWithRef } from 'react';
import { Pressable } from 'react-native';
import { Text } from '@/components/Text';
import { makeStyles } from '@/theme';

/** The smallest comfortable tap target (UX.md). The theme has no token for it. */
const TARGET = 44;
/** How far a press shifts the button: the offset of `elevation.control`, Brutal-Glass's shadow-brick-md. */
const PRESS_OFFSET = 6;

type OwnProps = {
  /** The button's text. Shown uppercase; screen readers get it as written, through the default accessibility label. */
  label: string;
};

/** Everything Pressable accepts, minus `children`, which Button fills with the label. */
export type ButtonProps = OwnProps & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>;

/**
 * Brutal-Glass's primary button: an ink-bordered block with a brick shadow.
 * Pressing it shifts it onto its shadow, which disappears; disabled, it fades
 * and loses the shadow. Any prop a caller passes overrides Button's default.
 */
export function Button({ label, style, ...rest }: ButtonProps) {
  const styles = useStyles();
  // Pressable reads all three spellings for its accessibility state but only `disabled` for touches,
  // so the derived value is passed back as the `disabled` default: an aria-disabled Button can't fire.
  const disabled = rest.disabled ?? rest['aria-disabled'] ?? rest.accessibilityState?.disabled ?? false;
  // role outranks accessibilityRole, so the default applies only when the caller passed neither.
  const defaultRole = rest.role === undefined && rest.accessibilityRole === undefined;
  // React Native uppercases the text itself, so screen readers would get "BROWSE POSTS" and may
  // spell it out. The label as written is the default, unless the caller passed either spelling.
  const defaultLabel = rest['aria-label'] === undefined && rest.accessibilityLabel === undefined;
  return (
    <Pressable
      {...(defaultRole ? { role: 'button', accessibilityRole: 'button' } : {})}
      {...(defaultLabel ? { 'aria-label': label, accessibilityLabel: label } : {})}
      disabled={disabled}
      {...rest}
      style={(state) => [
        styles.button,
        disabled ? styles.disabled : state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Text variant="label" color="onPrimary" style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  button: {
    minHeight: TARGET,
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
    transform: [{ translateX: PRESS_OFFSET }, { translateY: PRESS_OFFSET }],
    boxShadow: [],
  },
  disabled: { opacity: 0.5, boxShadow: [] },
  label: { textAlign: 'center', textTransform: 'uppercase' },
}));
