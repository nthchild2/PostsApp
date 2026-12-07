// Design values the theme has no token for. Import them from '@/theme', never define them in a component.
// A value used by one component still lives here, so the next component that needs it finds it.

/** The smallest comfortable tap target, in points (UX §7). Smaller controls make it up with `hitSlop`. */
export const TAP_TARGET = 44;

/**
 * How far a press shifts an element, in points: the offset of its brick shadow, so the element
 * lands on its shadow. `sm` matches Brutal-Glass's shadow-brick-sm (`elevation.card`), `md` its
 * shadow-brick-md (`elevation.control`).
 */
export const PRESS_OFFSET = { sm: 3, md: 6 } as const;

/** The drawer's width (wireframe 2). */
export const DRAWER_WIDTH = 300;

/** A drawer row's height: the wireframe's, above the tap target. */
export const DRAWER_ROW_HEIGHT = 48;

/** How far from the left edge a swipe opens the drawer. */
export const DRAWER_SWIPE_EDGE = 32;

/** The widest a block of centred text gets (Empty State): short lines read better than a full-width paragraph. */
export const READABLE_WIDTH = 310;

/** One skeleton pulse, there and back, in ms. Slower than any theme motion: a skeleton breathes, it doesn't react. */
export const SKELETON_PULSE = 900;

/** An initials avatar's diameter, in points: as tall as a label line and a caption line together, so it sits beside a name and an email. */
export const AVATAR_SIZE = 32;
