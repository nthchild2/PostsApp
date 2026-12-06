import { Text, View } from 'react-native';
import { makeStyles } from '@/theme';

export default function Index() {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Edit src/app/index.tsx to edit this screen.</Text>
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.gutter,
  },
  text: { ...theme.type.body, color: theme.color.fg },
}));
