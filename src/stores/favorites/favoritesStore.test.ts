import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFavoritesStore } from './favoritesStore';

/** Where the store saves favorites on the device (Zustand's persist, version 1). */
const STORAGE_KEY = 'favorites';

const ids = () => useFavoritesStore.getState().ids;
const toggle = (id: number) => useFavoritesStore.getState().toggle(id);

beforeEach(async () => {
  await AsyncStorage.clear();
  useFavoritesStore.setState({ ids: [] });
});

describe('favorites store', () => {
  it('favorites a post and unfavorites it on a second toggle', () => {
    toggle(3);
    expect(ids()).toEqual([3]);

    toggle(3);
    expect(ids()).toEqual([]);
  });

  it('keeps favorites in the order they were favorited', () => {
    toggle(5);
    toggle(2);
    toggle(9);
    expect(ids()).toEqual([5, 2, 9]);

    toggle(2);
    expect(ids()).toEqual([5, 9]);
  });

  it('saves favorites on the device', async () => {
    toggle(4);

    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    expect(JSON.parse(saved ?? 'null')).toEqual({ state: { ids: [4] }, version: 1 });
  });

  it('restores saved favorites after a restart', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { ids: [7, 1] }, version: 1 }));

    await useFavoritesStore.persist.rehydrate();

    expect(ids()).toEqual([7, 1]);
  });

  it("starts empty when the saved favorites can't be read", async () => {
    // Zustand reports the unreadable value; that report isn't what this test is about.
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    await AsyncStorage.setItem(STORAGE_KEY, 'not json');

    await expect(useFavoritesStore.persist.rehydrate()).resolves.not.toThrow();

    expect(ids()).toEqual([]);
    consoleError.mockRestore();
  });
});
