import { createStyles } from '@/theme';

export const useStyles = createStyles((t) => ({
  panel: {
    padding: t.space['5'],
    borderWidth: 1,
    borderColor: t.color.glassEdge,
    borderRadius: t.radius.glass,
    backgroundColor: t.color.glassTint,
    ...t.elevation.glass,
  },
  // The catch-light: inset from the corners so it stays on the straight part of the top edge.
  highlight: {
    position: 'absolute',
    top: 0,
    left: t.radius.glass,
    right: t.radius.glass,
    height: 1,
    backgroundColor: t.color.glassHighlight,
  },
}));
