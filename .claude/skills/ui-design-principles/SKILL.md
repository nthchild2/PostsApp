---
name: ui-design-principles
description: Design principles that keep AI-built mobile UI from looking generic or "AI-made" - visual hierarchy, whitespace, an 8-point grid, a type scale, one accent colour, contrast, optical alignment, empty states, skeleton screens, micro-interactions, affordance and restraint. Use this skill whenever building, styling, reviewing or refactoring any screen, component, design token, theme, loading state, empty state or animation in this app, even if the request only says "make it look better", "add a loading state", "style this card", "add animations" or "clean up the UI".
---

# UI Design Principles

Twelve principles for building UI that looks intentional. AI-generated UI tends to fail in predictable ways: everything the same weight, crowded layouts, random spacing, too many font sizes, colour everywhere, faint grey text, spinners on blank pages and effects piled on effects. Each principle below names one of those failures and how to avoid it.

Vague requests produce generic UI. When a request is vague ("make it clean", "add animations"), translate it into the specific principle before writing code, and say which principle you applied.

## How to use this skill

1. **Before building:** check which principles apply to the screen or component. Use the app's design tokens (spacing, type, colour) rather than raw values. If a token you need doesn't exist, propose adding one instead of hardcoding it.
2. **While building:** apply the relevant principles. Each one lists how it maps to React Native and Expo.
3. **Before calling the work done:** run the review checklist at the end and fix what fails.

---

## 1. Visual hierarchy

**Rule:** the most important thing on the screen looks the most important. One headline, one primary action; everything else is quieter.

**Why:** when every element has the same weight, nothing leads and the eye doesn't know where to start.

**Apply:**
- Decide the single most important element on each screen before styling anything.
- Create hierarchy with size, weight and colour contrast from the type scale, not with extra boxes, borders or badges.
- Secondary information (metadata, counts, timestamps) uses a smaller size and the muted text colour.

## 2. Whitespace

**Rule:** empty space is a design element, not leftover room.

**Why:** crowded layouts feel cheap and are harder to read. Generous space feels calm and premium.

**Apply:**
- Give sections more space between them than elements get within them, so groups read as groups.
- Keep consistent screen margins (one spacing token, e.g. 16) on every screen.
- When a layout feels cluttered, add space before adding dividers or borders.

## 3. 8-point grid

**Rule:** every margin, padding, gap and fixed size is a multiple of 8 (8, 16, 24, 32, ...). Use 4 only as a half-step for tight internal gaps, such as an icon next to its label.

**Why:** values picked one at a time (13px here, 17px there) each look fine but are messy together. One rule makes the whole screen line up.

**Apply:**
- Spacing comes only from the spacing tokens. Never write a raw number in `padding`, `margin` or `gap`.
- Icon sizes and touch targets follow the same scale (16, 24, 48).

## 4. Type scale

**Rule:** a fixed set of text sizes, each a set ratio larger than the last (about 1.25), with at most five sizes in the app.

**Why:** inventing a new size every time one is needed produces pages with nine font sizes. Few sizes, used consistently, look professional.

**Apply:**
- Text uses named typography tokens (e.g. `caption`, `body`, `title`, `headline`, `display`) that set size, line height and weight together.
- Never set `fontSize` directly in a component.
- Create emphasis with weight or colour before reaching for a new size.

## 5. One accent colour

**Rule:** neutral greys for the interface, plus one accent colour used only for actions and active states.

**Why:** colour is a signal. Spread everywhere, it stops meaning anything and the UI looks generated (the classic purple gradient).

**Apply:**
- Use the accent for things the user can act on: primary buttons, links, the active favorite state, the selected drawer item.
- Text, surfaces, borders and icons use the neutral palette.
- No gradients unless the brand explicitly calls for one.
- Status colours (error, success) are the exception: use them only for status.

## 6. Contrast ratio

**Rule:** body text meets WCAG AA: a contrast ratio of at least **4.5:1** against its background. Large text (about 18pt and up, or 14pt bold) and meaningful icons or UI boundaries need at least **3:1**.

**Why:** pale grey text looks elegant in a mockup and fails real users, especially on a phone in sunlight. If it can't be read, it isn't minimal; it's broken.

**Apply:**
- Check the muted text token against every surface it's used on, in light and dark themes.
- Placeholder and disabled text still need to be legible.
- When adding a colour token, note its contrast against the surfaces it will sit on.

## 7. Optical alignment

**Rule:** align things so they *look* right to the eye, not so the numbers match.

**Why:** mathematically centred shapes often look off. A triangle's visual weight sits off-centre, and icons with uneven shapes (a heart, a chevron) can look misaligned next to text.

**Apply:**
- Check icons next to text and inside buttons visually, not just by their boxes.
- Small nudges (1–2pt) are fine. Leave a short comment explaining an optical offset so nobody "fixes" it later.

## 8. Empty states

**Rule:** every list or screen that can be empty has a designed empty state: what will appear here, and one action to get started.

**Why:** the empty screen is often the first one a new user sees. A blank page gives them nothing to do.

**Apply:**
- Structure: a simple icon or illustration, a short title, one sentence of explanation, and at most one action.
- Example for Favorites: "No favorites yet" / "Tap the heart on any post to save it here." / a "Browse posts" button.
- Search with no results is an empty state too: say nothing matched and offer to clear the search.

## 9. Skeleton screens

**Rule:** while content loads, show grey shapes in the layout of the real content instead of a spinner on a blank page.

**Why:** a skeleton shows what's coming, so the wait feels shorter and the screen doesn't jump when data arrives.

**Apply:**
- Build skeletons from the same layout as the real component (e.g. a Post Card skeleton with a title bar, two body lines and a meta line).
- Show enough skeleton items to fill the visible screen.
- Keep any shimmer or pulse subtle, and turn it off when the user has Reduce Motion enabled.
- Spinners are still fine for small inline waits, such as loading the next page at the end of a list.

## 10. Micro-interactions

**Rule:** motion answers the user's action; it doesn't perform for them. One subtle response per interaction, around **150ms with an ease-out curve**.

**Why:** asked for "animations", AI animates everything: things bounce, slide and fade at once. That's noise, not polish.

**Apply:**
- Good candidates: a button press, toggling a favorite (a small scale on the heart), a drawer opening.
- Use Reanimated for animations, with ease-out timing around 150ms for feedback (screen transitions can be longer).
- Respect Reduce Motion (`useReducedMotion` in Reanimated): reduce or skip non-essential motion.
- Don't animate items on first render just because they appeared.

## 11. Affordance

**Rule:** interactive elements look interactive: a button looks pressable, a link looks tappable.

**Why:** flat designs often leave people guessing what they can tap. If people have to guess, the design failed.

**Apply:**
- Use `Pressable` with a visible pressed state (opacity, background or scale).
- Touch targets are at least 44×44pt (Apple) / 48×48dp (Android). Use `hitSlop` when the visible element is smaller, such as an icon button.
- Give icon-only buttons an `accessibilityLabel` and `accessibilityRole="button"`.

## 12. Restraint

**Rule:** choose what *not* to add. When in doubt, remove one effect from every component.

**Why:** piling on shadows, gradients, glows and badges is exactly what makes UI look AI-made. Premium design is mostly what's left out.

**Apply:**
- One elevation style at most (a subtle border or a soft shadow, not both).
- No decoration without a job: every badge, divider and icon must communicate something.
- Before adding an effect, ask what it tells the user. If the answer is "nothing", leave it out.

---

## Review checklist

Run this before considering any UI work done. Fix failures, or explain why a principle doesn't apply.

- [ ] **Hierarchy:** one element clearly leads on each screen.
- [ ] **Whitespace:** sections are separated more than the elements inside them.
- [ ] **Grid:** no raw spacing numbers; all spacing comes from tokens on the 8-point scale.
- [ ] **Type:** no raw `fontSize`; only typography tokens, at most five sizes.
- [ ] **Colour:** the accent appears only on actions and active states; no stray colours or gradients.
- [ ] **Contrast:** text meets 4.5:1 (3:1 for large text and icons) in every theme.
- [ ] **Alignment:** icons next to text and inside buttons look centred to the eye.
- [ ] **Empty states:** every list has a designed empty state, including "no search results".
- [ ] **Loading:** first loads use skeletons shaped like the content.
- [ ] **Motion:** at most one subtle response per interaction, ~150ms ease-out, Reduce Motion respected.
- [ ] **Affordance:** everything tappable has a pressed state, a 44pt/48dp target and an accessibility label.
- [ ] **Restraint:** no effect without a job.

---

*Principles adapted from a post by [Vineer Pasam on X](https://x.com/vineerpasam/status/2128862314304823655) on the words that stop AI from building ugly UIs, rewritten as rules for this React Native / Expo app.*
