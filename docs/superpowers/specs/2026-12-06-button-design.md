# Button

**Status:** approved 2026-12-06 ("Yes, build Button"; "leverage as much of the existing Boletify Design System … while not breaking the rules we have already set").

**Why:** Empty State's single action ("Browse posts", "Clear search", "Try again", UX.md §4) needs a button. It's app-wide: any screen could use one.

**Source of truth:** Brutal-Glass `system/components/src/core/Button.jsx`, its `primary` variant. Take its colours and behaviour wherever our rules allow.

## Goals
- One look: Brutal-Glass `primary`. Fill `color.primary`, text `color.onPrimary`, a 1.5px `color.borderInk` border, `radius.control`, the `elevation.control` brick shadow.
- Press like Brutal-Glass: shift 6pt right and down, shadow gone, instantly.
- Disabled like Brutal-Glass: half opacity, no shadow.
- Label: the theme's `label` style, uppercase.
- 44pt tall (the wireframe and the tap minimum), 24pt side padding (`space.6`).
- Defaults, not locks: every Pressable prop passes through; `role` / `accessibilityRole` default to button only when the caller passed neither.

## Non-goals
- Other variants (accent, danger, secondary, ghost, glass), sizes, icons, loading state: not until a screen needs one.
- Hover weight ramp and the focus glow: web only; web isn't a target.
- Tests: deferred.

## Theme additions (contract + Brutal-Glass tokens)
| Token | Value | Brutal-Glass source |
|---|---|---|
| `color.borderInk` | `{palette.ink.1000}` (#000) in both modes | `color-border-ink` |
| `elevation.control` | 6px 6px 0 0 `{palette.ink.1000}` | `shadow-brick-md` |
| `type.label` | Inter SemiBold 600, 12/16, +0.48px (4%) | `label` at the `sm` button size |

**Why 12px and not 13px:** THEMING.md caps the type scale at five sizes (12, 14, 16, 18, 24). Brutal-Glass's own small button uses 12px with the label's weight and tracking, so 12px is the closest match that keeps the rule. Uppercase isn't a DTCG typography property, so the Button applies it.

## Approaches considered
- **Theme tokens for the ink border and brick-md shadow (chosen):** the contract grows by what a component needs, as THEMING.md allows; another theme can fill them differently.
- Hardcoding #000 and 6px in Button: faster, but components may read only semantic tokens.
- Reusing `borderStrong` and `elevation.card`: no contract change, but not Brutal-Glass's button (grey border, 3px shadow).

## Left to the builder
- `Button` props: `label: string` plus Pressable's props minus `children`. `aria-label` / `accessibilityLabel` default to `label` as written (when the caller passed neither), because React Native hands screen readers the uppercased text. `disabled` defaults to whichever of `disabled`, `aria-disabled`, `accessibilityState.disabled` the caller set, since Pressable only blocks touches on `disabled`.
- The press offset is a constant matching `elevation.control`'s offset; a caller's `style` merges last.
