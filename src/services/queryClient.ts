import { focusManager, QueryClient } from '@tanstack/react-query';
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
    },
  },
});

// TanStack refetches stale data when the app regains focus. On the web it watches the tab;
// in a native app the signal is AppState, which it doesn't know about until it's told.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
    return () => subscription.remove();
  });
}
