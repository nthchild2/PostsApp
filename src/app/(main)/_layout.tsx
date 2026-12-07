import { Drawer } from 'expo-router/drawer';
import { DrawerContent } from '@/screens/main/components/DrawerContent';
import { useFavoritesStore } from '@/stores/favorites';
import { useTheme } from '@/theme';

/** The wireframe's drawer width. */
const DRAWER_WIDTH = 300;
/** How far from the left edge a swipe opens the drawer. */
const SWIPE_EDGE_WIDTH = 32;

/**
 * The main sections in a drawer (UX §2). Each screen draws its own header, so the drawer's is off.
 * This layout is the drawer menu's parent: it reads the favorites count and decides what a tap does,
 * and DrawerContent only shows them (src/screens/GUIDELINES.md, "Navigator layouts are parents too").
 */
export default function MainLayout() {
  const theme = useTheme();
  const favoritesCount = useFavoritesStore((state) => state.ids.length);
  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        swipeEdgeWidth: SWIPE_EDGE_WIDTH,
        drawerStyle: { width: DRAWER_WIDTH, backgroundColor: theme.color.bg },
        overlayColor: theme.color.scrim,
        sceneStyle: { backgroundColor: theme.color.bg },
      }}
      drawerContent={({ state, navigation }) => (
        <DrawerContent
          favoritesCount={favoritesCount}
          isFavoritesActive={state.routes[state.index]?.name === 'favorites'}
          onPressFavorites={() => {
            navigation.navigate('favorites');
            navigation.closeDrawer();
          }}
        />
      )}
    >
      {/* Expo Router shows only the screens a layout declares. */}
      <Drawer.Screen name="index" options={{ title: 'Posts' }} />
      <Drawer.Screen name="favorites" options={{ title: 'Favorite posts' }} />
    </Drawer>
  );
}
