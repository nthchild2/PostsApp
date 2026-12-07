import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ModePreference } from './resolve';

/**
 * The user's appearance choices: client state, so it lives in Zustand (no React Context),
 * saved on the device so it survives restarts. docs/THEMING.md §6.
 */
export type ThemePreferences = {
  /** The chosen theme, or null for the first registered one. */
  themeId: string | null;
  modePreference: ModePreference;
  setThemeId(id: string | null): void;
  setModePreference(preference: ModePreference): void;
};

export const useThemePreferences = create<ThemePreferences>()(
  persist(
    (set) => ({
      themeId: null,
      modePreference: 'system',
      setThemeId: (themeId) => set({ themeId }),
      setModePreference: (modePreference) => set({ modePreference }),
    }),
    {
      name: 'theme-preferences',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ themeId, modePreference }) => ({ themeId, modePreference }),
    },
  ),
);
