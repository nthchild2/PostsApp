import { createFakeClient } from './fakeClient';

/**
 * The fake client behind the app's `postsService` in a test file. Jest gives each test file its own
 * module registry, so each file gets its own fake.
 */
export const fakeClient = createFakeClient();

/**
 * The posts service module with the app's `postsService` speaking to `fakeClient`: the suite's one
 * module mock (docs/TESTING.md). Use it in a test file as
 * `jest.mock('@/services/posts/postsService', () => require('@test/postsServiceMock').mockPostsService());`
 */
export function mockPostsService() {
  const actual = jest.requireActual<typeof import('@/services/posts/postsService')>('@/services/posts/postsService');
  return { ...actual, postsService: actual.createPostsService(fakeClient) };
}
