import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemePreferences } from '../store';

const initial = useThemePreferences.getState();

const persisted = async () => JSON.parse((await AsyncStorage.getItem('theme-preferences')) ?? 'null');

beforeEach(async () => {
  useThemePreferences.setState(initial, true);
  await AsyncStorage.clear();
});

it('starts with no theme chosen and the mode following the phone', () => {
  const { themeId, modePreference } = useThemePreferences.getState();
  expect(themeId).toBeNull();
  expect(modePreference).toBe('system');
});

it('updates the preferences through its setters', () => {
  useThemePreferences.getState().setThemeId('test-theme');
  useThemePreferences.getState().setModePreference('dark');
  expect(useThemePreferences.getState()).toMatchObject({ themeId: 'test-theme', modePreference: 'dark' });
});

it('saves only the two preferences to the device, versioned', async () => {
  useThemePreferences.getState().setModePreference('dark');
  await new Promise<void>((resolve) => setTimeout(resolve, 0)); // let persist finish writing
  expect(await persisted()).toEqual({ state: { themeId: null, modePreference: 'dark' }, version: 1 });
});
