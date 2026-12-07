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

/**
 * Retries for a request that failed as offline while the device reports a connection. Android
 * reports "connected" a few seconds before requests get through, so the refetch that reconnecting
 * starts can fail. With TanStack's backoff (1, 2, 4, 8 seconds) these cover about 15 seconds.
 */
const MAX_RETRIES_WHILE_CONNECTING = 4;

function shouldRetry(failureCount: number, error: AppError) {
  // Retrying can't make a missing post appear.
  if (error.kind === 'notFound') return false;
  // Offline for real: show the offline state now. Reconnecting refetches (below).
  if (error.kind === 'offline') return onlineManager.isOnline() && failureCount < MAX_RETRIES_WHILE_CONNECTING;
  return failureCount < MAX_RETRIES;
}

/** The app's cache of server data. Every screen reads through it. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // JSONPlaceholder's data never changes. Pull to refresh fetches whatever this says.
      staleTime: 5 * 60_000,
      retry: shouldRetry,
      // Fetch even while offline, so the request fails with an `offline` AppError and the screen
      // shows its offline state. TanStack's default pauses the query instead, leaving skeletons up.
      networkMode: 'always',
      // TanStack turns this off when `networkMode` is 'always', so it has to be asked for: coming
      // back online refetches every query that failed or went stale.
      refetchOnReconnect: true,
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
  // recovers by itself. An unknown `isConnected` counts as online.
  onlineManager.setEventListener((setOnline) => {
    const update = (state: Network.NetworkState) => setOnline(state.isConnected !== false);
    // The listener only reports changes. Without the current state, an app opened offline would
    // still count as online, and coming back online wouldn't be a change that triggers a refetch.
    Network.getNetworkStateAsync().then(update, () => {});
    const subscription = Network.addNetworkStateListener(update);
    return () => subscription.remove();
  });
}

