import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { AppState, Platform } from 'react-native';
import { AppError } from '@/client';

// Queries fail with the client's AppError, so `error` in a screen is typed as one.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AppError;
  }
}

/** Retries after a failure, on top of the first try. */
const MAX_RETRIES = 2;

/** The app's cache of server data. Every screen reads through it. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // JSONPlaceholder's data never changes. Pull to refresh fetches whatever this says.
      staleTime: 5 * 60_000,
      // Retrying can't make a missing post appear.
      retry: (failureCount, error) =>
        !(error instanceof AppError && error.kind === 'notFound') && failureCount < MAX_RETRIES,
      // Fetch even while offline, so the request fails with an `offline` AppError and the screen
      // shows its offline state. TanStack's default pauses the query instead, leaving skeletons up.
      networkMode: 'always',
    },
  },
});

// TanStack refetches stale data when the app regains focus or the connection comes back. On the
// web it watches the tab and the browser's online events; in a native app the signals are AppState
// and the device's network state, which it doesn't know about until it's told.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
    return () => subscription.remove();
  });

  // Coming back online refetches every query that failed or went stale, so an offline screen
  // recovers by itself. `isConnected` is unknown for a moment at launch; that counts as online.
  onlineManager.setEventListener((setOnline) => {
    const subscription = Network.addNetworkStateListener((state) => setOnline(state.isConnected !== false));
    return () => subscription.remove();
  });
}
