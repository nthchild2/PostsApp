/**
 * The semantic theme contract (docs/THEMING.md §3).
 *
 * Every theme fills in exactly these tokens, and components read only these.
 * Generated themes are checked against `ThemeDefinition` with `satisfies`, so
 * a theme that misses a token fails the typecheck instead of shipping.
 */

export type Mode = 'light' | 'dark';

/** A complete text style. `fontFamily` names one loaded font file (family + weight). */
export type TextStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
};

/** Duration in milliseconds and a cubic-bezier easing curve. */
export type Motion = {
  duration: number;
  easing: [number, number, number, number];
};

export type Theme = {
  mode: Mode;
  color: Record<
    | 'bg'
    | 'surface'
    | 'surfaceSunken'
    | 'fg'
    | 'fgMuted'
    | 'fgSubtle'
    | 'border'
    | 'borderStrong'
    | 'borderInk'
    | 'primary'
    | 'onPrimary'
    | 'accent'
    | 'onAccent'
    | 'dangerText'
    | 'scrim'
    | 'skeleton'
    | 'glassTint'
    | 'glassEdge'
    | 'glassHighlight'
    | 'meshA'
    | 'meshB'
    | 'meshC',
    string
  >;
  type: Record<'caption' | 'bodySmall' | 'body' | 'title' | 'headline' | 'label', TextStyle>;
  font: Record<'body' | 'mono', string>;
  space: Record<'0' | '1' | '2' | '3' | '4' | '5' | '6' | '8' | '10' | '12' | 'gutter', number>;
  radius: Record<'control' | 'card' | 'badge' | 'pill' | 'glass', number>;
  elevation: Record<'card' | 'control' | 'focus' | 'glass', { boxShadow: string }>;
  motion: Record<'feedback' | 'object', Motion>;
};

/** One theme with the modes it supports. `defaultMode` is used when the requested mode isn't. */
export type ThemeDefinition = {
  id: string;
  name: string;
  defaultMode: Mode;
  modes: Partial<Record<Mode, Theme>>;
};
