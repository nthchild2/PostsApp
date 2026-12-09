import type { LucideIcon } from 'lucide-react-native';
import type { ComponentPropsWithRef } from 'react';
import { useTheme, type Theme } from '@/theme';
import { glyphs, type IconName } from './glyphs';

type OwnProps = {
  /** What the icon means. Each name maps to one glyph in `glyphs.ts`. */
  name: IconName;
  /** `sm` is 16pt, `md` (default) is 24pt, both from the theme's space scale. */
  size?: 'sm' | 'md';
  /** A theme colour by name. Defaults to `fg`. */
  color?: keyof Theme['color'];
  /** Fills the glyph with its colour, such as a favourited heart. */
  filled?: boolean;
};

/** Everything a Lucide icon accepts; `size` and `color` take theme names instead. */
export type IconProps = OwnProps & Omit<ComponentPropsWithRef<LucideIcon>, 'size' | 'color'>;

/**
 * A decorative line icon, sized and coloured from the theme. Screen readers
 * skip it by default: the text or button next to it carries the meaning. For a
 * tappable icon with a label, use IconButton. Any prop a caller passes, such as
 * `width` or `stroke`, overrides Icon's default.
 */
export function Icon({ name, size = 'md', color = 'fg', filled = false, ...rest }: IconProps) {
  const theme = useTheme();
  const Glyph = glyphs[name];
  // A raw colour that got past the types isn't a theme key; fall back to the foreground.
  const colour = theme.color[color] ?? theme.color.fg;
  // aria-hidden outranks the platform spellings, so the hidden default applies only when the
  // caller passed none of them; otherwise a caller's accessibilityElementsHidden would lose.
  const defaultHidden =
    rest['aria-hidden'] === undefined &&
    rest.accessibilityElementsHidden === undefined &&
    rest.importantForAccessibility === undefined;
  // Lucide adds aria-hidden itself unless it gets an aria-* prop, and aria-hidden outranks the
  // platform spellings. So a caller who sets only those gets a matching aria-hidden, or Lucide's would win.
  const matchingAriaHidden =
    !defaultHidden && rest['aria-hidden'] === undefined
      ? {
          'aria-hidden': rest.accessibilityElementsHidden ?? rest.importantForAccessibility === 'no-hide-descendants',
        }
      : {};
  return (
    <Glyph
      size={theme.space[size === 'sm' ? '4' : '6']}
      color={colour}
      fill={filled ? colour : 'none'}
      strokeWidth={2}
      accessible={false}
      {...(defaultHidden
        ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' }
        : {})}
      {...matchingAriaHidden}
      {...rest}
    />
  );
}
