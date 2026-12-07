import type { ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import { Text, type TextProps } from '@/components/Text';
import { useStyles } from './styles';

type OwnProps = {
  /** What the badge says, usually a count. */
  label: string;
  /** Props for the label's Text. They override the badge's own. */
  labelProps?: Partial<TextProps>;
};

/** Everything View accepts: the badge is the primary element. */
export type BadgeProps = OwnProps & ComponentPropsWithRef<typeof View>;

/**
 * A small brutal tag for a count or a short label: monospaced, inverted (`fg` fill, `bg` text),
 * square corners. Screen readers skip it unless it's given a label; say the count in the
 * element it belongs to ("Comments, 5") instead.
 */
export function Badge({ label, labelProps, style, ...rest }: BadgeProps) {
  const styles = useStyles();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...rest}
      style={[styles.root, style]}
    >
      <Text variant="caption" mono {...labelProps} style={[styles.label, labelProps?.style]}>
        {label}
      </Text>
    </View>
  );
}
