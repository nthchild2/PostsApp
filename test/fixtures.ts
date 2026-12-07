import type { Comment, Post } from '@/services/posts';

/**
 * 25 posts: two full Feed pages of 10 and a short page of 5. Only post 7 mentions "lime", so a
 * search for it finds exactly one post.
 */
export const posts: Post[] = Array.from({ length: 25 }, (_, index) => {
  const id = index + 1;
  return {
    userId: (id % 3) + 1,
    id,
    title: id === 7 ? 'a lime green title' : `post title ${id}`,
    body: `post body ${id}`,
  };
});

/** Comments on posts 1 (three), 2 (one) and 4 (two). Every other post has none. */
export const comments: Comment[] = [
  { postId: 1, id: 1, name: 'first', email: 'a@example.com', body: 'comment one' },
  { postId: 1, id: 2, name: 'second', email: 'b@example.com', body: 'comment two' },
  { postId: 1, id: 3, name: 'third', email: 'c@example.com', body: 'comment three' },
  { postId: 2, id: 4, name: 'fourth', email: 'd@example.com', body: 'comment four' },
  { postId: 4, id: 5, name: 'fifth', email: 'e@example.com', body: 'comment five' },
  { postId: 4, id: 6, name: 'sixth', email: 'f@example.com', body: 'comment six' },
];
