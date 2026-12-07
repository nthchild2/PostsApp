import { onlineManager, QueryObserver } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { AppError, type AppErrorKind } from '@/client';
import { queryClient } from './queryClient';

// The listener queryClient gave expo-network when it was imported (jest.setup.js mocks the module).
// Read now, before any test could clear the mock's record of it.
const reportNetworkState = jest.mocked(Network.addNetworkStateListener).mock.calls[0]?.[0];

/** A query function that always fails with this kind of AppError. */
function failingWith(kind: AppErrorKind) {
  return jest.fn(() => Promise.reject(new AppError(kind, `Failed: ${kind}`)));
}

/** Fetches through the app's queryClient and waits out every retry (TanStack waits 1, 2, 4, 8 s). */
async function fetchUntilSettled(queryFn: jest.Mock) {
  const fetching = queryClient.fetchQuery({ queryKey: ['test'], queryFn }).catch(() => undefined);
  await jest.runAllTimersAsync();
  await fetching;
}

beforeEach(() => {
  jest.useFakeTimers();
  queryClient.clear();
  onlineManager.setOnline(true);
});

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

describe('queryClient', () => {
  it("doesn't retry a missing post", async () => {
    const queryFn = failingWith('notFound');
    await fetchUntilSettled(queryFn);
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it("doesn't retry an offline failure while the device is offline", async () => {
    onlineManager.setOnline(false);
    const queryFn = failingWith('offline');
    await fetchUntilSettled(queryFn);
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('keeps retrying an offline failure while the device reports a connection', async () => {
    const queryFn = failingWith('offline');
    await fetchUntilSettled(queryFn);
    // The first try and 4 retries.
    expect(queryFn).toHaveBeenCalledTimes(5);
  });

  it('retries any other failure twice', async () => {
    const queryFn = failingWith('server');
    await fetchUntilSettled(queryFn);
    expect(queryFn).toHaveBeenCalledTimes(3);
  });

  it('refetches a failed query when the connection comes back', async () => {
    onlineManager.setOnline(false);
    const queryFn = jest
      .fn()
      .mockRejectedValueOnce(new AppError('offline', 'The server could not be reached.'))
      .mockResolvedValue('posts');
    queryClient.mount();
    const observer = new QueryObserver(queryClient, { queryKey: ['reconnect'], queryFn });
    const unsubscribe = observer.subscribe(() => {});

    // Unmounted even when an assertion fails, so the next tests start with an unmounted client.
    try {
      await jest.runAllTimersAsync();
      expect(observer.getCurrentResult().error?.kind).toBe('offline');

      onlineManager.setOnline(true);
      await jest.runAllTimersAsync();

      expect(queryFn).toHaveBeenCalledTimes(2);
      expect(observer.getCurrentResult().data).toBe('posts');
    } finally {
      unsubscribe();
      queryClient.unmount();
    }
  });

  it('counts an unknown connection as online', () => {
    onlineManager.setOnline(false);
    reportNetworkState({ isConnected: null } as unknown as Network.NetworkState);
    expect(onlineManager.isOnline()).toBe(true);
  });
});
