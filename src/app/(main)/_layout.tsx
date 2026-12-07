import Constants from 'expo-constants';
import { Drawer } from 'expo-router/drawer';
import { DrawerContent } from '@/screens/main/components/DrawerContent';
import { useFavoritesStore } from '@/stores/favorites';
import { useTheme, useThemePreferences } from '@/theme';

/** The wireframe's drawer width. */
const DRAWER_WIDTH = 300;
/** How far from the left edge a swipe opens the drawer. */
const SWIPE_EDGE_WIDTH = 32;
/** The app's display name. app.json's `name` is the slug-style "posts-app", so it's written here. */
const APP_NAME = 'PostsApp';
const APP_VERSION = Constants.expoConfig?.version;

/**
 * The main sections in a drawer (UX §2). Each screen draws its own header, so the drawer's is off.
 * This layout is the drawer menu's parent: it reads the stores and decides what each tap does,
 * and DrawerContent only shows them (src/screens/GUIDELINES.md, "Navigator layouts are parents too").
 */
export default function MainLayout() {
  const theme = useTheme();
  const favoritesCount = useFavoritesStore((state) => state.ids.length);
  const setModePreference = useThemePreferences((state) => state.setModePreference);
  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        swipeEdgeWidth: SWIPE_EDGE_WIDTH,
        drawerStyle: { width: DRAWER_WIDTH, backgroundColor: theme.color.bg },
        overlayColor: theme.color.scrim,
        sceneStyle: { backgroundColor: theme.color.bg },
      }}
      drawerContent={({ state, navigation }) => {
        const activeRoute = state.routes[state.index]?.name;
        return (
          <DrawerContent
            favoritesCount={favoritesCount}
            isFavoritesActive={activeRoute === 'favorites'}
            onPressFavorites={() => {
              navigation.navigate('favorites');
              navigation.closeDrawer();
            }}
            isGalleryActive={activeRoute === 'showcase'}
            onPressGallery={() => {
              navigation.navigate('showcase');
              navigation.closeDrawer();
            }}
            // The resolved mode, so the switch is right while the app still follows the phone.
            // The first change stores an explicit choice, and the app stops following the phone (UX §2).
            isDarkMode={theme.mode === 'dark'}
            onChangeDarkMode={(isDark) => setModePreference(isDark ? 'dark' : 'light')}
            footer={APP_VERSION ? `${APP_NAME} · v${APP_VERSION}` : APP_NAME}
          />
        );
      }}
    >
      {/* Expo Router shows only the screens a layout declares. */}
      <Drawer.Screen name="index" options={{ title: 'Posts' }} />
      <Drawer.Screen name="favorites" options={{ title: 'Favorite posts' }} />
      <Drawer.Screen name="showcase" options={{ title: 'Components' }} />
    </Drawer>
  );
}
