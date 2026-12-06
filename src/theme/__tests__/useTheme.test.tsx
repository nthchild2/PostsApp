import { act, renderHook } from '@testing-library/react-native';
import { theme as fixture } from '../__fixtures__/test-theme';
import { useThemePreferences } from '../store';
import { useTheme } from '../useTheme';

jest.mock('../themes', () => ({ themes: [jest.requireActual('../__fixtures__/test-theme').theme] }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: jest.fn() }));

const phoneScheme: jest.Mock = jest.requireMock('react-native/Libraries/Utilities/useColorScheme').default;
const initial = useThemePreferences.getState();

beforeEach(() => {
  useThemePreferences.setState(initial, true);
  phoneScheme.mockReturnValue('dark');
});

it("follows the phone's scheme by default", async () => {
  const { result } = await renderHook(() => useTheme());
  expect(result.current).toBe(fixture.modes.dark);
});

it('switches when the user picks a mode', async () => {
  const { result } = await renderHook(() => useTheme());
  await act(() => useThemePreferences.getState().setModePreference('light'));
  expect(result.current).toBe(fixture.modes.light);
});

it('updates when the phone switches between light and dark', async () => {
  phoneScheme.mockReturnValue('light');
  const { result, rerender } = await renderHook(() => useTheme());
  expect(result.current).toBe(fixture.modes.light);

  phoneScheme.mockReturnValue('dark');
  await rerender({});
  expect(result.current).toBe(fixture.modes.dark);
});
