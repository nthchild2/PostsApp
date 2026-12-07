import { StyleSheet } from 'react-native';
import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  root: { ...StyleSheet.absoluteFill, backgroundColor: t.color.bg },
}));
