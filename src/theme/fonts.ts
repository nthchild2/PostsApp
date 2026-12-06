// The font files the registered themes name, for expo-font's useFonts.
// Imported per weight, so only these files are bundled (docs/THEMING.md §5).
// A test checks that every fontFamily a theme names is loaded here.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';

export const fonts = { Inter_400Regular, Inter_600SemiBold, Inter_700Bold, JetBrainsMono_500Medium };
