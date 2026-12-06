import { act, renderHook } from '@testing-library/react-native';
import { theme as fixture } from '../__fixtures__/test-theme';
import { makeStyles } from '../makeStyles';
import { useThemePreferences } from '../store';
import type { Theme } from '../types';

jest.mock('../themes', () => ({ themes: [jest.requireActual('../__fixtures__/test-theme').theme] }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: jest.fn() }));

const phoneScheme: jest.Mock = jest.requireMock('react-native/Libraries/Utilities/useColorScheme').default;
const initial = useThemePreferences.getState();
const styles = (t: Theme) => ({ card: { backgroundColor: t.color.surface, padding: t.space['4'] } });
const setMode = (mode: 'light' | 'dark') => act(() => useThemePreferences.getState().setModePreference(mode));

beforeEach(() => {
  useThemePreferences.setState({ ...initial, modePreference: 'light' }, true);
  phoneScheme.mockReturnValue('light');
});

it('builds styles from the current theme', async () => {
  const useStyles = makeStyles(styles);
  const { result } = await renderHook(() => useStyles());
  expect(result.current.card).toEqual({ backgroundColor: fixture.modes.light.color.surface, padding: 16 });
});

it('builds styles once per theme and reuses them', async () => {
  const factory = jest.fn(styles);
  const useStyles = makeStyles(factory);
  const { result, rerender } = await renderHook(() => useStyles());
  const light = result.current;
  await rerender({});
  expect(result.current).toBe(light);

  await setMode('dark');
  const dark = result.current;
  expect(dark).not.toBe(light);
  expect(dark.card.backgroundColor).toBe(fixture.modes.dark.color.surface);

  await setMode('light');
  expect(result.current).toBe(light);
  expect(factory).toHaveBeenCalledTimes(2);
});
