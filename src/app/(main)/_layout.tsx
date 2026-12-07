import Constants from 'expo-constants';
import { Drawer } from 'expo-router/drawer';
import { MeshBackground } from '@/components/MeshBackground';
import { DrawerContent } from '@/screens/main/components/DrawerContent';
import { useFavoritesStore } from '@/stores/favorites';
import { DRAWER_SWIPE_EDGE, DRAWER_WIDTH, useTheme, useThemePreferences } from '@/theme';

/** The app's display name, from app.json's `name` (the home-screen label). */
const APP_NAME = Constants.expoConfig?.name ?? 'PostsApp';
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
        swipeEdgeWidth: DRAWER_SWIPE_EDGE,
        // A glass sheet: the mesh under the panel's tint, a glass edge and rounded outer corners.
        drawerStyle: {
          width: DRAWER_WIDTH,
          overflow: 'hidden',
          backgroundColor: theme.color.bg,
          borderRightWidth: 1,
          borderColor: theme.color.glassEdge,
          borderTopRightRadius: theme.radius.glass,
          borderBottomRightRadius: theme.radius.glass,
          ...theme.elevation.glass,
        },
        overlayColor: theme.color.scrim,
        sceneStyle: { backgroundColor: theme.color.bg },
      }}
      drawerContent={({ state, navigation }) => {
        const activeRoute = state.routes[state.index]?.name;
        return (
          <>
            <MeshBackground />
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
          </>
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
