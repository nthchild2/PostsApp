import type { ComponentPropsWithRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { makeStyles, useTheme } from '@/theme';

/** The wireframe's row height, above the 44pt minimum tap target (UX.md). The theme has no token for it. */
const ROW_HEIGHT = 48;

type OwnProps = {
  /** How many posts are favorited. The badge hides at 0. */
  favoritesCount: number;
  /** Favorites is the open screen. */
  isFavoritesActive: boolean;
  onPressFavorites: () => void;
};

/** Everything ScrollView accepts: the panel is the primary element. */
export type DrawerContentProps = OwnProps & ComponentPropsWithRef<typeof ScrollView>;

/**
 * The drawer's panel: the app's name, then "Favorite posts" with a count badge (wireframe 2).
 * Its parent, the drawer layout, supplies the count and what a tap does; the panel never sees the
 * store or the router. Later items (theme, settings, about) are added here as they're built.
 */
export function DrawerContent({
  favoritesCount,
  isFavoritesActive,
  onPressFavorites,
  contentContainerStyle,
  ...rest
}: DrawerContentProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const count = favoritesCount === 1 ? '1 favorite' : `${favoritesCount} favorites`;
  return (
    <ScrollView {...rest} contentContainerStyle={[styles.content, { paddingTop: insets.top + theme.space['6'] }, contentContainerStyle]}>
      <Text variant="headline" role="heading" accessibilityRole="header">
        Posts
      </Text>
      <Text variant="caption" color="fgMuted">
        JSONPlaceholder reader
      </Text>
      <View style={styles.divider} />
      <Pressable
        role="button"
        accessibilityRole="button"
        aria-label={favoritesCount > 0 ? `Favorite posts, ${count}` : 'Favorite posts'}
        aria-selected={isFavoritesActive}
        accessibilityState={{ selected: isFavoritesActive }}
        onPress={onPressFavorites}
        style={({ pressed }) => [styles.item, (isFavoritesActive || pressed) && styles.itemActive]}
      >
        <Icon name="favorite" />
        <Text variant="label" style={styles.label}>
          Favorite posts
        </Text>
        {favoritesCount > 0 ? (
          <View style={styles.badge}>
            <Text variant="caption" mono style={styles.badgeText}>
              {favoritesCount}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  content: { paddingHorizontal: t.space.gutter, gap: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border, marginVertical: t.space['1'] },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space['3'],
    minHeight: ROW_HEIGHT,
    paddingHorizontal: t.space['3'],
    borderRadius: t.radius.control,
  },
  itemActive: { backgroundColor: t.color.surfaceSunken },
  label: { flex: 1 },
  badge: {
    minWidth: t.space['6'],
    height: t.space['6'],
    paddingHorizontal: t.space['1'],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.badge,
    backgroundColor: t.color.fg,
  },
  badgeText: { color: t.color.bg },
}));
