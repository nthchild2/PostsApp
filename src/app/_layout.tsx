import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { queryClient } from '@/services/queryClient';
import { fonts, rootColors, useTheme } from '@/theme';

// Keep the splash screen up until the theme's fonts are loaded, so no text renders in the system font first.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);
  const { systemBackground, screen } = rootColors(useTheme());

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(systemBackground);
  }, [systemBackground]);

  if (!loaded && !error) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={screen}>
        <Stack.Screen name="(main)" options={{ headerShown: false }} />
        {/* Pushed over the drawer from Feed and Favorites (ARCHITECTURE §2). It draws its own header. */}
        <Stack.Screen name="post/[id]" options={{ headerShown: false }} />
      </Stack>
    </QueryClientProvider>
  );
}
