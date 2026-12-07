import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * The posts the user has favorited: client state, saved on the device so it survives restarts
 * (JSONPlaceholder can't save anything). docs/UX.md §5.
 *
 * It starts empty and fills from the device a moment after launch. Posts arrive from the network
 * after that, so no card is drawn before favorites are loaded and there's no hydration gate.
 */
export type FavoritesState = {
  /** Favorited post IDs in the order they were favorited, oldest first. An array, because it's saved as JSON. */
  ids: number[];
  /** Favorites the post if it isn't, unfavorites it if it is. */
  toggle(id: number): void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((favoriteId) => favoriteId !== id) : [...ids, id],
        })),
    }),
    {
      name: 'favorites',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ ids }) => ({ ids }),
    },
  ),
);
