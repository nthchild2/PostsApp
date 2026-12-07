/* global jest */ // Jest provides it to setup files; ESLint lints this file as plain Node.
// AsyncStorage has no native module under Jest; use the in-memory mock it ships.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// jest-expo's automatic mock of expo-network resolves the network state as undefined, which the
// app's queryClient can't read. Report a connected device, and keep the listener a jest.fn so
// tests can call it with other states.
jest.mock('expo-network', () => ({
  ...jest.requireActual('expo-network'),
  getNetworkStateAsync: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })),
  addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
}));
