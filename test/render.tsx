import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, renderRouter, screen, within, type RenderRouterResult } from 'expo-router/testing-library';
import { useEffect, type ReactNode } from 'react';
import { Text } from 'react-native';
import { queryClient } from '@/services/queryClient';

/** The routes a screen's hook can run in, and navigate between. */
type ScreenRoute = 'index' | 'favorites' | 'post/[id]';

const STUB_ROUTES: Record<ScreenRoute, () => ReactNode> = {
  index: () => <Text>Feed route</Text>,
  favorites: () => <Text>Favorites route</Text>,
  'post/[id]': () => <Text>Post route</Text>,
};

function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

/**
 * Runs a screen's view-model hook inside Expo Router's test router, at `route`, opened at `url`, with
 * the app's queryClient. Navigation is real: check where a handler went with `router.getPathname()`.
 *
 * `result.current` is the latest value; `result.all` holds every rendered value. The fake client
 * answers at once, so states that only last until then (loading, skeletons, a placeholder) are read
 * from `result.all`.
 */
export async function renderScreenHook<T>(
  useHook: () => T,
  { route, url }: { route: ScreenRoute; url: string },
): Promise<{ result: { current: T; all: T[] }; router: RenderRouterResult }> {
  const result = { all: [] as T[] } as { current: T; all: T[] };
  function Probe() {
    const value = useHook();
    // After each commit, so it records what the screen would have shown.
    useEffect(() => {
      result.current = value;
      result.all.push(value);
    });
    return null;
  }
  const router = await renderRouter({ ...STUB_ROUTES, [route]: Probe }, { initialUrl: url, wrapper: QueryProvider });
  return { result, router };
}

/**
 * Renders the app's real routes and layouts, opened at `url`. The folder is relative to the project
 * root, where Jest runs.
 */
export function renderApp(url: string) {
  return renderRouter('./src/app', { initialUrl: url });
}

/**
 * Taps the heart on the post card with this accessibility label. The heart is hidden from screen
 * readers (the card's own action does the same job), but a sighted user taps it.
 */
export async function pressPostHeart(cardLabel: string, heartLabel: 'Add to favorites' | 'Remove from favorites') {
  const card = await screen.findByRole('button', { name: cardLabel });
  await fireEvent.press(within(card).getByRole('button', { name: heartLabel, includeHiddenElements: true }));
}
