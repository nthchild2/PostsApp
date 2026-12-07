# Drawer: component gallery, dark mode switch and app version

**Status:** approved 2026-12-07 ("Yes, build it").

**Why:** the drawer needs a way to see every component in one place, a light/dark switch, and the app's name and version at the bottom.

## Decisions (user, 2026-12-07)
- **"Showcase" means a component gallery.** There was no showcase route yet; the user chose a gallery over a placeholder screen.
- **The footer shows the app's name and version**, read from `app.json`.
- **Light and Dark only, starting from the phone's setting.** There's no "System" button.

## Design
- **Gallery:**
  - Route `src/app/(main)/showcase.tsx`, screen `src/screens/main/Showcase/`. The drawer calls it "Components".
  - The header has the menu button and the title.
  - One page with a section for each component in each of its states: Text, Icon, IconButton, Button, SearchField, PostCard, PostCardSkeleton and EmptyState.
  - The samples are made up, so the page never waits on the network or touches the favorites store. The search field and the first card's heart work, using local state.
  - Written by hand. A new component gets a section when it's built.
- **Dark mode switch:**
  - A row with a switch near the bottom of the drawer. It shows the mode on screen (`theme.mode`).
  - Changing it stores `light` or `dark` as `modePreference`. Until then the preference stays `system`, so a new install follows the phone.
- **Footer:** "PostsApp · v{version}" in muted caption text. The version comes from `Constants.expoConfig.version` (`expo-constants`, already installed). The name is written in the code because `app.json`'s `name` is "posts-app".
- **Who knows what:** the drawer layout (`src/app/(main)/_layout.tsx`) reads the stores and builds every value and handler. `DrawerContent` gets them as props (`isGalleryActive`, `onPressGallery`, `isDarkMode`, `onChangeDarkMode`, `footer`).

## Builder's calls
- New glyphs: `gallery` (LayoutGrid) and `darkMode` (Moon). `iconNames` is exported from Icon so the gallery can list every glyph.
- The dark mode row is one accessible element with role `switch`; the Switch inside is hidden from screen readers.
- `DrawerContent`'s rows share a local `DrawerItem`.

## Also in this branch
- **The favorite heart is pink** (user, 2026-12-07): PostCard's heart is filled with the theme's `accent`, Brutal-Glass's Rosa Mexicano, once the post is favorited. Until then it stays a plain outline in `fg` (black on light, white on dark). On dark it's the neon `#ff2e88`. On light the theme deepens it to `#d6005f` so it passes contrast on the pale card. A caller can still pass its own `color` through `favoriteButtonProps`.
