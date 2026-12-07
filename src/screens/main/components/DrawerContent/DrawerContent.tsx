import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/Icon';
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
  /** The component gallery is the open screen. */
  isGalleryActive: boolean;
  onPressGallery: () => void;
  /** The app is showing its dark colours, whether the user chose them or the phone did. */
  isDarkMode: boolean;
  onChangeDarkMode: (isDark: boolean) => void;
  /** The footer's caption, such as "PostsApp · v1.0.0". Hidden when empty. */
  footer?: string;
};

/** Everything ScrollView accepts: the panel is the primary element. */
export type DrawerContentProps = OwnProps & ComponentPropsWithRef<typeof ScrollView>;

/**
 * The drawer's panel: the app's name, the sections (Favorite posts with a count badge, the component
 * gallery), and at the bottom a dark mode switch and the app's name and version (wireframe 2).
 * Its parent, the drawer layout, supplies every value and what each tap does; the panel never sees
 * the stores or the router.
 */
export function DrawerContent({
  favoritesCount,
  isFavoritesActive,
  onPressFavorites,
  isGalleryActive,
  onPressGallery,
  isDarkMode,
  onChangeDarkMode,
  footer,
  contentContainerStyle,
  ...rest
}: DrawerContentProps) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const count = favoritesCount === 1 ? '1 favorite' : `${favoritesCount} favorites`;
  return (
    <ScrollView
      {...rest}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + theme.space['6'], paddingBottom: insets.bottom + theme.space['4'] },
        contentContainerStyle,
      ]}
    >
      <Text variant="headline" role="heading" accessibilityRole="header">
        Posts
      </Text>
      <Text variant="caption" color="fgMuted">
        JSONPlaceholder reader
      </Text>
      <View style={styles.divider} />
      <DrawerItem
        icon="favorite"
        label="Favorite posts"
        accessibleLabel={favoritesCount > 0 ? `Favorite posts, ${count}` : 'Favorite posts'}
        isActive={isFavoritesActive}
        onPress={onPressFavorites}
      >
        {favoritesCount > 0 ? (
          <View style={styles.badge}>
            <Text variant="caption" mono style={styles.badgeText}>
              {favoritesCount}
            </Text>
          </View>
        ) : null}
      </DrawerItem>
      <DrawerItem icon="gallery" label="Components" isActive={isGalleryActive} onPress={onPressGallery} />

      {/* Pushes the switch and the footer to the bottom when the panel is taller than its items. */}
      <View style={styles.spacer} />
      <View style={styles.divider} />
      <Pressable
        role="switch"
        accessibilityRole="switch"
        aria-label="Dark mode"
        aria-checked={isDarkMode}
        accessibilityState={{ checked: isDarkMode }}
        onPress={() => onChangeDarkMode(!isDarkMode)}
        style={styles.item}
      >
        <Icon name="darkMode" />
        <Text variant="label" style={styles.label}>
          Dark mode
        </Text>
        {/* The row is the accessible element; the Switch is only its picture and a second tap target. */}
        <Switch
          value={isDarkMode}
          onValueChange={onChangeDarkMode}
          trackColor={{ false: theme.color.borderStrong, true: theme.color.primary }}
          ios_backgroundColor={theme.color.borderStrong}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      </Pressable>
      {footer ? (
        <Text variant="caption" color="fgMuted" style={styles.footer}>
          {footer}
        </Text>
      ) : null}
    </ScrollView>
  );
}

type DrawerItemProps = {
  icon: IconName;
  label: string;
  /** What a screen reader says, when it should say more than `label`. */
  accessibleLabel?: string;
  isActive: boolean;
  onPress: () => void;
  /** Shown after the label, such as a count badge. */
  children?: ReactNode;
};

/** One section in the drawer: an icon and a label, shaded while it's the open screen or pressed. */
function DrawerItem({ icon, label, accessibleLabel = label, isActive, onPress, children }: DrawerItemProps) {
  const styles = useStyles();
  return (
    <Pressable
      role="button"
      accessibilityRole="button"
      aria-label={accessibleLabel}
      aria-selected={isActive}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={({ pressed }) => [styles.item, (isActive || pressed) && styles.itemActive]}
    >
      <Icon name={icon} />
      <Text variant="label" style={styles.label}>
        {label}
      </Text>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  content: { flexGrow: 1, paddingHorizontal: t.space.gutter, gap: t.space['2'] },
  divider: { height: 1, backgroundColor: t.color.border, marginVertical: t.space['1'] },
  spacer: { flex: 1 },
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
  footer: { paddingHorizontal: t.space['3'] },
}));
