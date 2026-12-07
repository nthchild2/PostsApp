import { createContext, useContext, type ComponentPropsWithRef } from 'react';
import { Text as RNText } from 'react-native';
import { useTheme, type Theme } from '@/theme';

type OwnProps = {
  /** A theme type style. Defaults to `body`; a nested Text keeps its parent's. */
  variant?: keyof Theme['type'];
  /** A theme colour by name. Defaults to `fg`; a nested Text keeps its parent's. */
  color?: keyof Theme['color'];
  /** Uses the theme's mono font, keeping the variant's size, line height and spacing. */
  mono?: boolean;
};

/** Everything React Native's Text accepts. */
export type TextProps = OwnProps & ComponentPropsWithRef<typeof RNText>;

// Set inside a Text, so a nested Text inherits what it doesn't set itself, the way React Native text does.
const Nested = createContext(false);

/**
 * Text in one of the theme's type styles and colours. The caller's `style`
 * and props override any default.
 */
export function Text({ variant, color, mono = false, style, ...rest }: TextProps) {
  const nested = useContext(Nested);
  const theme = useTheme();
  const type = variant ? theme.type[variant] : nested ? undefined : theme.type.body;
  const colourName = color ?? (nested ? undefined : 'fg');
  // A raw colour that got past the types isn't a theme key; fall back to the foreground.
  const colour = colourName && (theme.color[colourName] ?? theme.color.fg);
  return (
    <Nested value>
      <RNText
        {...rest}
        style={[type, colour && { color: colour }, mono && { fontFamily: theme.font.mono }, style]}
      />
    </Nested>
  );
}
