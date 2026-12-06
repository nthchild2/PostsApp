import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { fonts, rootColors, useTheme } from '@/theme';

// Keep the splash screen up until the theme's fonts are loaded, so no text renders in the system font first.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);
  const { statusBar, systemBackground, screen } = rootColors(useTheme());

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(systemBackground);
  }, [systemBackground]);

  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style={statusBar} />
      <Stack screenOptions={screen} />
    </>
  );
}
