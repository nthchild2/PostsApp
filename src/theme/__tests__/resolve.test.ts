import { theme as fixture } from '../__fixtures__/test-theme';
import { resolveMode, resolveTheme } from '../resolve';
import type { ThemeDefinition } from '../types';

const lightOnly: ThemeDefinition = { ...fixture, id: 'light-only', modes: { light: fixture.modes.light } };

describe('resolveMode', () => {
  it('follows the phone when the preference is "system"', () => {
    expect(resolveMode(fixture, 'system', 'dark')).toBe('dark');
    expect(resolveMode(fixture, 'system', 'light')).toBe('light');
  });

  it.each([null, undefined, 'unspecified' as const])(
    'uses the theme default when the phone reports no scheme (%p)',
    (system) => {
      expect(resolveMode(fixture, 'system', system)).toBe(fixture.defaultMode);
    },
  );

  it('lets an explicit preference beat the phone', () => {
    expect(resolveMode(fixture, 'dark', 'light')).toBe('dark');
  });

  it('falls back to the default mode when the theme does not support the requested one', () => {
    expect(resolveMode(lightOnly, 'dark', 'dark')).toBe('light');
  });
});

describe('resolveTheme', () => {
  it('returns the very theme object for the resolved mode', () => {
    expect(resolveTheme([fixture], 'test-theme', 'dark', 'light')).toBe(fixture.modes.dark);
  });

  it('uses the first registered theme when the saved id is no longer registered', () => {
    expect(resolveTheme([fixture, lightOnly], 'gone', 'system', 'light')).toBe(fixture.modes.light);
  });

  it('uses the first registered theme when no theme has been chosen', () => {
    expect(resolveTheme([lightOnly, fixture], null, 'system', 'dark')).toBe(lightOnly.modes.light);
  });

  it('fails clearly when no themes are registered', () => {
    expect(() => resolveTheme([], null, 'system', 'light')).toThrow(/No themes registered/);
  });
});
