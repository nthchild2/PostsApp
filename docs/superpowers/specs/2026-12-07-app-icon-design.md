# App icon: brick post card

**Status:** approved 2026-12-07 ("A, brick post card"), from three drafts (A brick post card, B glass over the mesh, C P monogram).

**Why:** the app still had Expo's template icon and blue splash, and the first TestFlight build is next.

## Design

- A lime (`signal.500`) post card with a black (`ink.950`) border and a hard black brick shadow, on the light page ground (`#f4f4f8`). Inside: a black title bar, two muted body lines and a rosa (`rosa.500`) heart. It reads as "a post you can favourite", in the brick register Brutal-Glass uses for things you tap.
- **iOS:** an Icon Composer bundle, `assets/postsapp.icon`: a solid `#f4f4f8` fill and the card as one SVG layer, with translucency, shadow and specular off so the brick stays flat. iOS draws its own dark and tinted versions from it.
- **Android:** adaptive icon with the card scaled into the safe zone over a `#f4f4f8` background colour; the monochrome (themed) icon is the card's silhouette with the bars and heart cut out.
- **Everywhere else:** `icon.png` (1024, opaque, for the App Store and Expo), the 48px favicon.
- **Splash:** the card alone, 200pt wide, on `#f4f4f8`, or on `ink.950` in dark mode. Replaced the same day by the lime splash (`2026-12-07-splash-screen-design.md`).
- **Name** ("Rename to PostsApp first"): `app.json`'s `name` is now "PostsApp", the label under the icon and the App Store Connect record's name. The slug stays `posts-app`, so the EAS project is unchanged. The drawer footer now reads the name from the config instead of writing it in the code.

## Sources

`assets/source/*.svg` are the masters. The PNGs are rendered from them with `rsvg-convert` (`icon-full` → `icon.png` and the favicon, `android-fg` → the adaptive foreground at 512, `android-mono` → the monochrome at 432, and `card.svg` is the `.icon` bundle's layer.

## Builder's calls

- The art is centred on its own bounds (the card plus its shadow), not on the card, so the shadow doesn't push it off-centre.
- One SVG layer in the `.icon` rather than separate card, shadow and heart layers: separate layers would get Liquid Glass depth between them, which fights the flat brick look.
