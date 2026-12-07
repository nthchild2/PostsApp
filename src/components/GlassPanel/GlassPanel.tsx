import type { ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import { useStyles } from './styles';

/** Everything View accepts: the panel is the primary element. */
export type GlassPanelProps = ComponentPropsWithRef<typeof View>;

/**
 * Brutal-Glass's glass, for the objects people value (a post read in full, a ticket): a
 * translucent tint, a hairline edge, a catch-light along the top and a soft shadow. Put it over
 * colour, such as MeshBackground; over a plain ground it reads as a pale card.
 *
 * It has no backdrop blur: Brutal-Glass's glass blurs what's behind it, but over a smooth mesh a
 * blur barely shows, and this keeps one look on every platform. Never give it a brick shadow too.
 */
export function GlassPanel({ style, children, ...rest }: GlassPanelProps) {
  const styles = useStyles();
  return (
    <View {...rest} style={[styles.panel, style]}>
      <View style={styles.highlight} />
      {children}
    </View>
  );
}
