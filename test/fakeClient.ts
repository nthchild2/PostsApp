import { AppError, type Client, type QueryParams } from '@/client';
import type { Comment, Post } from '@/services/posts';
import { comments as defaultComments, posts as defaultPosts } from './fixtures';

/** A client that answers like JSONPlaceholder from in-memory data, and records every request. */
export type FakeClient = Client & {
  /** Every request, in order. */
  calls: { path: string; params?: QueryParams }[];
  /** Makes the next request reject with this error. */
  failNext(error: AppError): void;
  /** Forgets recorded calls and pending failures. */
  reset(): void;
};

/** The only fake in the suite: everything above the client runs for real (docs/TESTING.md). */
export function createFakeClient(
  data: { posts: Post[]; comments: Comment[] } = { posts: defaultPosts, comments: defaultComments },
): FakeClient {
  const calls: FakeClient['calls'] = [];
  const failures: AppError[] = [];

  function answer(path: string, params: QueryParams = {}): unknown {
    if (path === '/comments') return data.comments;

    const postMatch = /^\/posts\/(\d+)$/.exec(path);
    if (postMatch) {
      const post = data.posts.find(({ id }) => id === Number(postMatch[1]));
      if (!post) throw new AppError('notFound', 'Not found.', { status: 404 });
      return post;
    }

    if (path === '/posts') {
      let result = data.posts;
      if (params.id !== undefined) {
        const ids = new Set((Array.isArray(params.id) ? params.id : [params.id]).map(Number));
        result = result.filter(({ id }) => ids.has(id));
      }
      if (typeof params.q === 'string') {
        const query = params.q.toLowerCase();
        result = result.filter((post) =>
          Object.values(post).some((value) => String(value).toLowerCase().includes(query)),
        );
      }
      if (params._page !== undefined && params._limit !== undefined) {
        const limit = Number(params._limit);
        const start = (Number(params._page) - 1) * limit;
        result = result.slice(start, start + limit);
      }
      return result;
    }

    throw new AppError('unknown', `The fake client has no route for ${path}.`);
  }

  return {
    calls,
    failNext: (error) => {
      failures.push(error);
    },
    reset: () => {
      calls.length = 0;
      failures.length = 0;
    },
    get: <T>(path: string, params?: QueryParams): Promise<T> => {
      calls.push(params === undefined ? { path } : { path, params });
      const failure = failures.shift();
      if (failure) return Promise.reject(failure);
      try {
        // A copy, so a test can't change the shared data.
        return Promise.resolve(structuredClone(answer(path, params)) as T);
      } catch (error) {
        return Promise.reject(error);
      }
    },
  };
}
