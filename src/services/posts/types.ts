/** A post, as JSONPlaceholder returns it. */
export type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

/** A comment on a post, as JSONPlaceholder returns it. */
export type Comment = {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
};
