import { useId, type ComponentPropsWithRef } from 'react';
import { View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme';
import { useStyles } from './styles';

/** Everything View accepts: the root is the primary element. */
export type MeshBackgroundProps = ComponentPropsWithRef<typeof View>;

/**
 * Brutal-Glass's mesh: three soft lights over the page ground (lime top left, rosa top right, and
 * orange in light mode or oxblood in dark at the bottom). It fills its parent and ignores touches,
 * so it sits behind a screen's content; glass panels drawn over it pick up its colour.
 *
 * The lights are ambient colour, not signals: lime still means "act" only on a primary action.
 */
export function MeshBackground({ style, ...rest }: MeshBackgroundProps) {
  const styles = useStyles();
  const theme = useTheme();
  // Gradient ids must be unique per mesh; useId's colons aren't valid in url(#…).
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const lights = [
    { key: 'a', color: theme.color.meshA, cx: '15%', cy: '8%', rx: '95%', ry: '45%' },
    { key: 'b', color: theme.color.meshB, cx: '85%', cy: '18%', rx: '85%', ry: '45%' },
    { key: 'c', color: theme.color.meshC, cx: '50%', cy: '105%', rx: '90%', ry: '50%' },
  ];
  return (
    <View
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      {...rest}
      style={[styles.root, style]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          {lights.map((light) => {
            const { color, opacity } = splitAlpha(light.color);
            return (
              <RadialGradient
                key={light.key}
                id={`${id}${light.key}`}
                cx={light.cx}
                cy={light.cy}
                rx={light.rx}
                ry={light.ry}
                fx={light.cx}
                fy={light.cy}
              >
                <Stop offset="0" stopColor={color} stopOpacity={opacity} />
                {/* Fading to the same colour, not to "transparent", avoids a grey rim. */}
                <Stop offset="0.6" stopColor={color} stopOpacity={0} />
              </RadialGradient>
            );
          })}
        </Defs>
        {lights.map((light) => (
          <Rect key={light.key} width="100%" height="100%" fill={`url(#${id}${light.key})`} />
        ))}
      </Svg>
    </View>
  );
}

/** Splits `#rrggbbaa` into `#rrggbb` and an opacity, which SVG stops take separately. */
function splitAlpha(hex: string): { color: string; opacity: number } {
  if (hex.length !== 9) return { color: hex, opacity: 1 };
  return { color: hex.slice(0, 7), opacity: parseInt(hex.slice(7), 16) / 255 };
}
