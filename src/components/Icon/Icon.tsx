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

/** Props Icon sets itself, so callers can't pass them. */
type Owned =
  | 'size'
  | 'width'
  | 'height'
  | 'color'
  | 'stroke'
  | 'fill'
  | 'strokeWidth'
  | 'absoluteStrokeWidth'
  | 'nonScalingStroke'
  | 'accessible'
  | 'aria-hidden'
  | 'accessibilityElementsHidden'
  | 'importantForAccessibility';

/** Everything a Lucide icon accepts, minus what Icon decides itself. */
export type IconProps = OwnProps & Omit<ComponentPropsWithRef<LucideIcon>, Owned>;

/**
 * A decorative line icon, sized and coloured from the theme. Screen readers
 * skip it: the text or button next to it carries the meaning. For a tappable
 * icon with a label, use IconButton.
 */
export function Icon({ name, size = 'md', color = 'fg', filled = false, ...rest }: IconProps) {
  const theme = useTheme();
  const Glyph = glyphs[name];
  // A raw colour that got past the types isn't a theme key; fall back to the foreground.
  const colour = theme.color[color] ?? theme.color.fg;
  const px = theme.space[size === 'sm' ? '4' : '6'];
  // Lucide lets width/height/stroke override size/color, so set those too.
  return (
    <Glyph
      {...rest}
      size={px}
      width={px}
      height={px}
      color={colour}
      stroke={colour}
      fill={filled ? colour : 'none'}
      strokeWidth={2}
      absoluteStrokeWidth={false}
      nonScalingStroke={false}
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
