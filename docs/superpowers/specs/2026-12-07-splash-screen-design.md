# Splash screen: lime ground

**Status:** approved 2026-12-07 ("A"), from three drafts (A lime ground, B ink ground, C the quiet splash with an animated handoff).

**Why:** the user asked for a designed splash screen. The first one (the icon's card on the page ground) only matched the app; this one announces it.

## Design

- **Background:** lime (`signal.500`, `#c6ff2e`), the same in light and dark mode.
- **iOS:** the post card from the icon, in bone (`bone.50`) with its black border and brick shadow, over the wordmark "POSTSAPP" in JetBrains Mono ExtraBold, the app's mono face, in `ink.950`. 240pt wide, on a square canvas: Expo scales the splash image into a square, so a taller image comes out squashed.
- **Android:** the card alone, without the wordmark. Android 12 and later draw the splash image as an icon cropped to a circle, so text below the card would be cut off. The image is a square with the card sized into that circle, 288dp wide (the system's icon box).

## Approaches considered

| Direction                         | Trade-off                                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| **A. Lime ground (chosen)**       | The loudest and most on-brand; the same lime in dark mode, so it flashes bright before a dark app. |
| B. Ink ground                     | Calm in dark mode; jumps from black to the light feed in light mode.                               |
| C. Quiet splash, animated handoff | Matches each mode and adds motion in the app; the native splash itself stays plain.                |

## Sources

`assets/source/splash-ios.svg` → `assets/images/splash-icon.png` (900px square) and `assets/source/splash-android.svg` → `assets/images/splash-icon-android.png` (1024px), rendered with `rsvg-convert`. The wordmark is live text, so rendering needs JetBrains Mono ExtraBold visible to fontconfig: a `fonts.conf` whose `<dir>` is `node_modules/@expo-google-fonts/jetbrains-mono/800ExtraBold`, passed as `FONTCONFIG_FILE`.

## Builder's calls

- The card is bone rather than lime, so it stands out on the lime ground; everything else is the icon's art.
- No dark-mode variant: the user picked the same lime for both modes, knowing it flashes before a dark app.
