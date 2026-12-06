import type { ComponentPropsWithRef } from 'react';
import { Text as RNText } from 'react-native';
import { useTheme, type Theme } from '@/theme';

type OwnProps = {
  /** A theme type style. Defaults to `body`. */
  variant?: keyof Theme['type'];
  /** A theme colour by name. Defaults to `fg`. */
  color?: keyof Theme['color'];
  /** Uses the theme's mono font, keeping the variant's size, line height and spacing. */
  mono?: boolean;
};

/** Everything React Native's Text accepts. */
export type TextProps = OwnProps & ComponentPropsWithRef<typeof RNText>;

/**
 * Text in one of the theme's type styles and colours. The caller's `style`
 * and props override any default.
 */
export function Text({ variant = 'body', color = 'fg', mono = false, style, ...rest }: TextProps) {
  const theme = useTheme();
  // A raw colour that got past the types isn't a theme key; fall back to the foreground.
  const colour = theme.color[color] ?? theme.color.fg;
  return (
    <RNText
      {...rest}
      style={[theme.type[variant], { color: colour }, mono && { fontFamily: theme.font.mono }, style]}
    />
  );
}
