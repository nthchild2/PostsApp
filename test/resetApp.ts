import AsyncStorage from '@react-native-async-storage/async-storage';
import { onlineManager } from '@tanstack/react-query';
import { cleanup } from 'expo-router/testing-library';
import { queryClient } from '@/services/queryClient';
import { useFavoritesStore } from '@/stores/favorites';
import { fakeClient } from './postsServiceMock';

/**
 * Puts the app back as a fresh install would find it, for the next test: no screens, an empty cache,
 * a connected device and no favorites. Call it in `afterEach`.
 */
export async function resetApp() {
  // Unmount first, so nothing still on screen refetches into the cleared cache.
  await cleanup();
  queryClient.clear();
  fakeClient.reset();
  onlineManager.setOnline(true);
  useFavoritesStore.setState({ ids: [] });
  await AsyncStorage.clear();
}
