import { AppError, type Client, type QueryParams } from '@/client';
import type { Comment, Post } from '@/services/posts';
import { comments as defaultComments, posts as defaultPosts } from './fixtures';

/** A client that answers like JSONPlaceholder from in-memory data, and records every request. */
export type FakeClient = Client & {
  /** Every request, in order. */
  calls: { path: string; params?: QueryParams }[];
  /** Makes the next request reject with this error. */
  failNext(error: AppError): void;
  /** Keeps the next request waiting until the returned function is called, to see a loading state. */
  holdNext(): () => void;
  /** Forgets recorded calls, pending failures and holds. */
  reset(): void;
};

/** The only fake in the suite: everything above the client runs for real (docs/TESTING.md). */
export function createFakeClient(
  data: { posts: Post[]; comments: Comment[] } = { posts: defaultPosts, comments: defaultComments },
): FakeClient {
  const calls: FakeClient['calls'] = [];
  const failures: AppError[] = [];
  const holds: Promise<void>[] = [];

  /** Rejects a parameter the fake doesn't implement, so a test can't pass on unfiltered data. */
  function allowOnly(path: string, params: QueryParams, allowed: readonly string[]) {
    const unknown = Object.keys(params).filter((name) => !allowed.includes(name));
    if (unknown.length > 0) {
      throw new AppError('unknown', `The fake client doesn't support ${unknown.join(', ')} on ${path}.`);
    }
  }

  function answer(path: string, params: QueryParams = {}): unknown {
    if (path === '/comments') {
      allowOnly(path, params, []);
      return data.comments;
    }

    // Like JSONPlaceholder: any ID that isn't a post's, `abc` or `NaN` included, is a 404.
    const postMatch = /^\/posts\/([^/]+)$/.exec(path);
    if (postMatch) {
      allowOnly(path, params, []);
      const post = data.posts.find(({ id }) => id === Number(postMatch[1]));
      if (!post) throw new AppError('notFound', 'Not found.', { status: 404 });
      return post;
    }

    if (path === '/posts') {
      allowOnly(path, params, ['id', 'q', '_page', '_limit']);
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
      if (params._page !== undefined || params._limit !== undefined) {
        // Like JSONPlaceholder: a page without a limit has 10 posts; a limit without a page starts at page 1.
        const limit = Number(params._limit ?? 10);
        const start = (Number(params._page ?? 1) - 1) * limit;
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
    holdNext: () => {
      let release = () => {};
      holds.push(new Promise<void>((resolve) => (release = resolve)));
      return () => release();
    },
    reset: () => {
      calls.length = 0;
      failures.length = 0;
      holds.length = 0;
    },
    get: async <T>(path: string, params?: QueryParams): Promise<T> => {
      // A copy, so a caller changing its params object afterwards doesn't change the record.
      calls.push(params === undefined ? { path } : { path, params: structuredClone(params) });
      const failure = failures.shift();
      const hold = holds.shift();
      if (hold) await hold;
      if (failure) throw failure;
      // A copy, so a test can't change the shared data.
      return structuredClone(answer(path, params)) as T;
    },
  };
}
