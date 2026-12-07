import type { ComponentPropsWithRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { makeStyles, useTheme } from '@/theme';

type OwnProps = {
  isLoading: boolean;
  failed: boolean;
  onRetry: () => void;
};

/** Everything View accepts: the row is the primary element. */
export type ListFooterProps = OwnProps & ComponentPropsWithRef<typeof View>;

/**
 * The bottom of the Feed: "Loading more" while the next page loads, or "Couldn't load more" with a
 * retry when it failed (UX §7). Nothing otherwise, including at the end of the list.
 */
export function ListFooter({ isLoading, failed, onRetry, style, ...rest }: ListFooterProps) {
  const styles = useStyles();
  const theme = useTheme();
  if (!isLoading && !failed) return null;
  return (
    <View {...rest} style={[styles.row, style]}>
      {isLoading ? (
        <>
          <ActivityIndicator size="small" color={theme.color.fgMuted} />
          <Text variant="caption" color="fgMuted">
            Loading more
          </Text>
        </>
      ) : (
        <>
          <Text variant="caption" color="fgMuted">
            Couldn’t load more
          </Text>
          <Button label="Try again" onPress={onRetry} />
        </>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space['2'],
    paddingVertical: t.space['2'],
  },
}));
