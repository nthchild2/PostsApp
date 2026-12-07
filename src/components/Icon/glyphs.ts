// The only file that imports Lucide. Icons are named by what they mean, so a
// theme could swap the set by swapping this map. Add an icon with one line here.
import {
  ChevronLeft,
  CircleAlert,
  Heart,
  LayoutGrid,
  Menu,
  MessageCircle,
  Moon,
  Search,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react-native';

export const glyphs = {
  menu: Menu,
  search: Search,
  clear: X,
  favorite: Heart,
  comments: MessageCircle,
  back: ChevronLeft,
  error: CircleAlert,
  offline: WifiOff,
  gallery: LayoutGrid,
  darkMode: Moon,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof glyphs;

/** Every icon name, in the order above. For lists such as the component gallery. */
export const iconNames = Object.keys(glyphs) as IconName[];
