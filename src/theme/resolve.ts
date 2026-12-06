import type { Mode, Theme, ThemeDefinition } from './types';

/** What the user chose: follow the phone, or force a mode. */
export type ModePreference = 'system' | Mode;

/** What `useColorScheme()` can report. Anything but light/dark means "unknown". */
export type SystemScheme = 'light' | 'dark' | 'unspecified' | null | undefined;

/**
 * The mode to show (docs/THEMING.md §6):
 * the preference, or the phone's scheme when the preference is "system";
 * the theme's default mode when that's unknown or the theme doesn't support it.
 */
export function resolveMode(def: ThemeDefinition, preference: ModePreference, system: SystemScheme): Mode {
  const requested = preference === 'system' ? system : preference;
  if ((requested === 'light' || requested === 'dark') && def.modes[requested]) return requested;
  return def.defaultMode;
}

/**
 * The theme object to render with. Returns the registered object itself (never a copy),
 * so `makeStyles` can cache styles on its identity.
 * An unknown or unset theme id falls back to the first registered theme.
 */
export function resolveTheme(
  registry: readonly ThemeDefinition[],
  themeId: string | null,
  preference: ModePreference,
  system: SystemScheme,
): Theme {
  const def = registry.find((t) => t.id === themeId) ?? registry[0];
  if (!def) throw new Error('No themes registered. Add one to src/theme/themes.ts (see scripts/tokens/README.md).');
  // The manifest guarantees defaultMode is one of the theme's modes, so this is always defined.
  return def.modes[resolveMode(def, preference, system)]!;
}
