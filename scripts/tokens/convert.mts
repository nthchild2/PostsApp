/**
 * Converters from resolved DTCG token values to React Native values.
 *
 * Style Dictionary merges token files and resolves references; these pure
 * functions do the rest. Anything React Native can't express exactly (rem,
 * non-sRGB colours, unknown token types) throws instead of guessing.
 */

export type Dimension = { value: number; unit: string } | string;
export type Duration = { value: number; unit: string };
export type Color = string | { colorSpace: string; components: number[]; alpha?: number; hex?: string };
export type Typography = {
  fontFamily: string | string[];
  fontSize: Dimension;
  fontWeight?: number | string;
  lineHeight: number;
  letterSpacing?: Dimension;
};
export type Shadow = { color: Color; offsetX: Dimension; offsetY: Dimension; blur: Dimension; spread: Dimension };
export type Transition = { duration: Duration; delay?: Duration; timingFunction: [number, number, number, number] };

export function toNumber(dimension: Dimension): number {
  if (typeof dimension === 'string') {
    const match = /^(-?\d*\.?\d+)(px)?$/.exec(dimension.trim());
    if (!match) throw new Error(`Unsupported dimension "${dimension}": only px values work in React Native`);
    return Number(match[1]);
  }
  if (dimension.unit !== 'px') {
    throw new Error(`Unsupported unit "${dimension.unit}": only px values work in React Native`);
  }
  return dimension.value;
}

export function toMs(duration: Duration): number {
  if (duration.unit === 'ms') return duration.value;
  if (duration.unit === 's') return Math.round(duration.value * 1000);
  throw new Error(`Unsupported duration unit "${duration.unit}"`);
}

const hexByte = (n: number) => Math.round(n).toString(16).padStart(2, '0');

export function toColor(color: Color): string {
  if (typeof color === 'string') {
    // Hex only: React Native's support for other CSS colour syntaxes varies by version and platform.
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) {
      throw new Error(`Unsupported colour "${color}": use a hex value or an srgb colour object`);
    }
    return color.toLowerCase();
  }
  if (color.colorSpace !== 'srgb') {
    throw new Error(`Unsupported colour space "${color.colorSpace}": only srgb is supported`);
  }
  const alpha = color.alpha ?? 1;
  const rgb = color.hex ? color.hex.toLowerCase() : `#${color.components.map((c) => hexByte(c * 255)).join('')}`;
  return alpha < 1 ? `${rgb}${hexByte(alpha * 255)}` : rgb;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** DTCG line height is a multiplier of the font size; React Native wants points. */
export function toTextStyle(typography: Typography) {
  const fontSize = toNumber(typography.fontSize);
  return {
    fontFamily: firstFamily(typography.fontFamily),
    fontSize,
    lineHeight: round2(fontSize * typography.lineHeight),
    letterSpacing: typography.letterSpacing === undefined ? 0 : round2(toNumber(typography.letterSpacing)),
  };
}

export function toShadow(shadow: Shadow): string {
  const { offsetX, offsetY, blur, spread, color } = shadow;
  return `${toNumber(offsetX)}px ${toNumber(offsetY)}px ${toNumber(blur)}px ${toNumber(spread)}px ${toColor(color)}`;
}

export function toMotion(transition: Transition) {
  return { duration: toMs(transition.duration), easing: transition.timingFunction };
}

/** React Native takes one font name; the first entry of a family list wins. */
function firstFamily(family: string | string[]): string {
  return Array.isArray(family) ? family[0] : family;
}

export function convertToken(token: { $type?: string; $value: unknown }): unknown {
  switch (token.$type) {
    case 'color':
      return toColor(token.$value as Color);
    case 'dimension':
      return toNumber(token.$value as Dimension);
    case 'duration':
      return toMs(token.$value as Duration);
    case 'fontFamily':
      return firstFamily(token.$value as string | string[]);
    case 'typography':
      return toTextStyle(token.$value as Typography);
    case 'shadow':
      // A style fragment, so components can spread it: { ...theme.elevation.card }.
      return { boxShadow: toShadow(token.$value as Shadow) };
    case 'transition':
      return toMotion(token.$value as Transition);
    default:
      throw new Error(`Unsupported token type "${token.$type}"`);
  }
}
