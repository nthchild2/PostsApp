import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { GlassPanel } from '@/components/GlassPanel';
import { Icon, iconNames } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { MeshBackground } from '@/components/MeshBackground';
import { SearchField } from '@/components/SearchField';
import { Text } from '@/components/Text';
import type { Post } from '@/services/posts';
import { type Theme, useTheme } from '@/theme';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '../components/PostCard';
import { PostCardSkeleton } from '../components/PostCardSkeleton';
import { useShowcaseScreen } from './hooks/useShowcaseScreen';
import { useStyles } from './styles';

/** A made-up post, so the gallery never waits on the network. */
const SAMPLE_POST: Post = {
  userId: 1,
  id: 0,
  title: 'A sample post with a title long enough to wrap onto a second line',
  body: 'This is a made-up body. It runs past three lines on purpose, so the card shows how it cuts a long preview short with an ellipsis instead of growing taller than its neighbours in the list.',
};

/** The Text variants, smallest first. */
const TEXT_VARIANTS: (keyof Theme['type'])[] = ['caption', 'bodySmall', 'body', 'label', 'title', 'headline'];

/**
 * The component gallery: every component in the app, in each of its states, on one page.
 * It's for checking how they look in light and dark mode without hunting through screens.
 * Written by hand: a new component or state gets a section here when it's built.
 */
export default function ShowcaseScreen() {
  const showcase = useShowcaseScreen();
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <MeshBackground />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <IconButton icon="menu" label="Open menu" onPress={showcase.handleOpenDrawer} />
        <Text variant="title" role="heading" accessibilityRole="header">
          Components
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + theme.space.gutter }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Section title="Text">
          {TEXT_VARIANTS.map((variant) => (
            <Text key={variant} variant={variant}>
              {variant}
            </Text>
          ))}
          <Text variant="body" color="fgMuted">
            body · fgMuted
          </Text>
          <Text variant="caption" mono>
            caption · mono
          </Text>
        </Section>

        <Section title="Icon">
          <View style={styles.wrapRow}>
            {iconNames.map((name) => (
              <View key={name} style={styles.iconCell}>
                <Icon name={name} />
                <Text variant="caption" color="fgMuted" mono>
                  {name}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.row}>
            <Icon name="favorite" size="sm" />
            <Icon name="favorite" filled />
            <Icon name="error" color="dangerText" />
            <Text variant="caption" color="fgMuted">
              sm · filled · coloured
            </Text>
          </View>
        </Section>

        <Section title="IconButton">
          <View style={styles.row}>
            <IconButton icon="favorite" label="Sample: favorite" onPress={showcase.handleSamplePress} />
            <IconButton icon="favorite" label="Sample: favorited" filled onPress={showcase.handleSamplePress} />
            <IconButton icon="clear" label="Sample: small" size="sm" onPress={showcase.handleSamplePress} />
            <IconButton icon="favorite" label="Sample: disabled" disabled />
          </View>
          <Text variant="caption" color="fgMuted">
            normal · filled · sm · disabled
          </Text>
        </Section>

        <Section title="Button">
          <Button label="Sample button" onPress={showcase.handleSamplePress} />
          <Button label="Disabled" disabled />
        </Section>

        <Section title="Badge">
          <View style={styles.row}>
            <Badge label="5" />
            <Badge label="128" />
            <Badge label="NEW" />
          </View>
        </Section>

        <Section title="MeshBackground · GlassPanel">
          <View style={styles.meshSample}>
            <MeshBackground />
            <GlassPanel style={styles.glassSample}>
              <Text variant="caption" color="fgMuted" mono>
                KICKER · MONO
              </Text>
              <Text variant="title">A glass panel over the mesh</Text>
              <Text variant="bodySmall">For the objects people value, such as a post read in full.</Text>
            </GlassPanel>
          </View>
        </Section>

        <Section title="SearchField">
          <SearchField
            value={showcase.searchText}
            onChangeText={showcase.handleChangeSearch}
            placeholder="Type to see the clear button"
            aria-label="Sample search field"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <SearchField value="Filled in" aria-label="Sample filled search field" editable={false} />
        </Section>

        <Section title="PostCard">
          <PostCard
            post={SAMPLE_POST}
            commentCount={5}
            isFavorite={showcase.isSampleFavorite}
            onToggleFavorite={showcase.handleToggleSampleFavorite}
          />
          <PostCard
            post={{ ...SAMPLE_POST, title: 'One comment, not favorited' }}
            commentCount={1}
            isFavorite={false}
            onToggleFavorite={showcase.handleSamplePress}
          />
          <PostCard
            post={{ ...SAMPLE_POST, title: 'Comment count still loading' }}
            isFavorite={false}
            onToggleFavorite={showcase.handleSamplePress}
          />
        </Section>

        <Section title="PostCardSkeleton">
          <PostCardSkeleton />
        </Section>

        <Section title="EmptyState">
          <EmptyState
            icon="search"
            title="With an action"
            message="One sentence that says what happened or what to do next."
            action={{ label: 'Sample action', onPress: showcase.handleSamplePress }}
          />
          <EmptyState icon="offline" title="Without an action" message="Some states need no button." />
        </Section>
      </ScrollView>
    </View>
  );
}

/** A titled block of samples. Local to the gallery. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="label" color="fgMuted" role="heading" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}
