import { theme as brutalGlass } from './generated/brutal-glass';
import type { ThemeDefinition } from './types';

/**
 * The themes the app can use, in order; the first is used when none is chosen.
 * Adding a theme is one import and one entry here (docs/THEMING.md §7).
 */
export const themes: readonly ThemeDefinition[] = [brutalGlass];
