# Text — design

**Status:** approved 2026-12-06

## Intent

Every screen shows text, and every component that shows text would otherwise map the theme's type styles itself. Text does that once. It's app-wide (`src/components/Text`), and Button will use it for its label.

## Design

- Wraps React Native's `Text`.
- `variant`: a key of `theme.type` (`caption`, `bodySmall`, `body`, `title`, `headline`). Default `body`.
- `color`: a key of `theme.color`. Default `fg`.
- A Text nested inside another Text keeps its parent's style and colour, and applies only what it's given, the way React Native text inherits.
- `mono`: uses `theme.font.mono` and keeps the variant's size, line height and spacing. For lines like "5 comments".
- Defaults, not locks: everything React Native's `Text` takes passes through, and the caller's `style` merges last, so a caller can override any default.

## Approaches

- **One Text with a `variant` prop** (picked): one name, styles come from the theme.
- **One component per style** (`Title`, `Body`, `Caption`): five names doing the same job.
- **No component:** each component maps the theme's type styles itself, which repeats and drifts.

## Non-goals

- A `label` style for Button. The theme doesn't have one yet; it's added with Button.
- Headings' accessibility role. A caller passes `role="header"` when it needs one.
- Light tests only, for now.
