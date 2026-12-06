# IconButton — design

**Status:** approved 2026-12-06

## Intent

A tappable Icon with a label for screen readers: the favourite heart, the header menu button, the search field's clear button. App-wide (`src/components/IconButton`).

## Design

- Wraps `Pressable`. Defaults: `role="button"` / `accessibilityRole="button"`, and the required `label` as `aria-label` / `accessibilityLabel`.
- `icon` (an Icon name), `size`, `color`, `filled` go to Icon.
- Tap target 44pt: the icon keeps its own box, and `hitSlop` adds `(44 - icon size) / 2` on each side (UX.md: icons stay 24pt, the extra area is invisible).
- **Press:** while pressed it shifts 3pt down and right, instantly, like the Boletify site's buttons (the brick shadow's offset).
- Defaults, not locks: the caller's props win, and `style` merges last (a function `style` is called with the pressed state).

## Approaches

- **Press shift** (picked by the user, from boletify-web.vercel.app).
- Fade, or a sunken circle behind the icon: not how Brutal-Glass presses.

## Calls

- 44 (tap target) and 3 (press offset) are named constants: the theme has no token for either.
- Light tests only.
