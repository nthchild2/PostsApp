import { onlineManager } from '@tanstack/react-query';
import * as Network from 'expo-network';

const CONNECTED = { isConnected: true, isInternetReachable: true } as Network.NetworkState;
const OFFLINE = { isConnected: false, isInternetReachable: false } as Network.NetworkState;

/**
 * Makes the device report it's offline. The app reads the network state again whenever its
 * QueryClientProvider mounts (jest.setup.js mocks expo-network as connected), so setting
 * `onlineManager` alone wouldn't last past the next render.
 */
export function goOffline() {
  jest.mocked(Network.getNetworkStateAsync).mockResolvedValue(OFFLINE);
  onlineManager.setOnline(false);
}

/** Makes the device report it's connected again, as it does by default. */
export function goOnline() {
  jest.mocked(Network.getNetworkStateAsync).mockResolvedValue(CONNECTED);
  onlineManager.setOnline(true);
}
