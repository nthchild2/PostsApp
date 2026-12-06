import type { ComponentPropsWithRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName, type IconProps } from '@/components/Icon';
import { useTheme } from '@/theme';

/** The smallest comfortable tap target (UX.md). The theme has no token for it. */
const TARGET = 44;
/** How far a press shifts the button: the offset of Brutal-Glass's brick shadow. */
const PRESS_OFFSET = 3;

type OwnProps = {
  /** Which icon to show. */
  icon: IconName;
  /** What the button does, for screen readers ("Favorite", "Open menu"). */
  label: string;
  size?: IconProps['size'];
  color?: IconProps['color'];
  filled?: IconProps['filled'];
};

/** Everything Pressable accepts, minus `children`, which IconButton fills. */
export type IconButtonProps = OwnProps & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>;

/**
 * A tappable icon. The icon keeps its size and the tap area reaches 44pt
 * invisibly. While pressed it shifts slightly, like Brutal-Glass buttons.
 */
export function IconButton({ icon, label, size = 'md', color, filled, style, ...rest }: IconButtonProps) {
  const theme = useTheme();
  const iconSize = theme.space[size === 'sm' ? '4' : '6'];
  // React Native ranks aria-label over accessibilityLabel and role over accessibilityRole, so a
  // default under one spelling would beat the caller's other one. Defaults apply only when the
  // caller passed neither.
  const defaultRole = rest.role === undefined && rest.accessibilityRole === undefined;
  const defaultLabel = rest['aria-label'] === undefined && rest.accessibilityLabel === undefined;
  return (
    <Pressable
      {...(defaultRole ? { role: 'button', accessibilityRole: 'button' } : {})}
      {...(defaultLabel ? { 'aria-label': label, accessibilityLabel: label } : {})}
      hitSlop={(TARGET - iconSize) / 2}
      {...rest}
      style={(state) => [state.pressed && styles.pressed, typeof style === 'function' ? style(state) : style]}
    >
      <Icon name={icon} size={size} color={color} filled={filled} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { transform: [{ translateX: PRESS_OFFSET }, { translateY: PRESS_OFFSET }] },
});
