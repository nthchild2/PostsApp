import { createClient, type Client } from '@/client';
import type { Comment, Post } from './types';

/** The API this service speaks to. */
export const POSTS_API_URL = 'https://jsonplaceholder.typicode.com';

/**
 * Speaks to the posts API. It receives the client rather than importing it, so a
 * test can hand it a fake. Every method rejects with an AppError.
 */
export function createPostsService(client: Client) {
  return {
    /**
     * One page of posts, oldest first. `page` starts at 1. A non-empty `query` keeps only posts
     * with that text in any field (the API's full-text `q`), paged the same way.
     */
    fetchPosts: ({ page, limit, query = '' }: { page: number; limit: number; query?: string }) =>
      client.get<Post[]>('/posts', { _page: page, _limit: limit, ...(query ? { q: query } : {}) }),

    fetchPost: (id: number) => client.get<Post>(`/posts/${id}`),

    /** The posts with these IDs, whichever pages they're on. No IDs means no request. */
    fetchPostsByIds: (ids: readonly number[]) =>
      // An empty filter would make the API return every post.
      ids.length === 0 ? Promise.resolve<Post[]>([]) : client.get<Post[]>('/posts', { id: ids }),

    /** All comments on all posts (500), in one request rather than one per post. */
    fetchAllComments: () => client.get<Comment[]>('/comments'),
  };
}

export type PostsService = ReturnType<typeof createPostsService>;

/** The instance the app uses. */
export const postsService = createPostsService(createClient({ baseURL: POSTS_API_URL }));
