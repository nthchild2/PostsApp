import type { ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import { Button, type ButtonProps } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import { makeStyles } from '@/theme';

/** The wireframe's width: short lines read better than a full-width paragraph. */
const MAX_WIDTH = 310;

type OwnProps = {
  icon: IconName;
  title: string;
  /** One sentence: what happened, or what to do next. */
  message: string;
  /** At most one action, such as "Try again" or "Clear search". */
  action?: { label: string; onPress: () => void };
  /** Props for the action's Button. They override `action`'s label and handler. */
  actionProps?: Partial<ButtonProps>;
};

/** Everything View accepts: the root is the primary element. */
export type EmptyStateProps = OwnProps & ComponentPropsWithRef<typeof View>;

/**
 * What a list shows instead of items: no favorites, no search results, an error or no connection.
 * An icon, a title, one sentence and at most one action, centred (UX §7). The title is a heading,
 * so a screen reader can jump to it.
 */
export function EmptyState({ icon, title, message, action, actionProps, style, ...rest }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View {...rest} style={[styles.root, style]}>
      <Icon name={icon} />
      <Text variant="title" role="heading" accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text variant="bodySmall" color="fgMuted" style={styles.center}>
        {message}
      </Text>
      {action || actionProps ? (
        <Button label={action?.label ?? ''} onPress={action?.onPress} style={styles.action} {...actionProps} />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: t.space['2'],
    maxWidth: MAX_WIDTH,
    padding: t.space.gutter,
  },
  center: { textAlign: 'center' },
  action: { marginTop: t.space['3'] },
}));
