# Screen guidelines

> Also on the [docs site](https://nthchild2.github.io/PostsApp/src/screens/GUIDELINES/). <!-- repo-only -->

How to build the screens in `src/screens/`. A screen is the **orchestrator** for its part of the app. It gathers what its part needs and decides what happens, then passes data and handlers down to components that mostly just render. The reasons behind these rules are in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md). Components follow [`src/components/GUIDELINES.md`](../components/GUIDELINES.md).

The examples below were typechecked and their tests run against this project before being written here. They use a posts service and shared components (`Button`, `PostCard`, `EmptyState`, `PostCardSkeleton`) the app will have.

## Where screens live

`src/app/` holds the navigation and nothing else. Every file there is a route ([ARCHITECTURE §2](../../docs/ARCHITECTURE.md#2-navigation-structure-decided)). Each screen lives in `src/screens/`, in a tree that mirrors `src/app/` ([§3](../../docs/ARCHITECTURE.md#3-screens-mirror-the-routes-decided)):

| Route | Screen |
|---|---|
| `src/app/(main)/index.tsx` | `src/screens/main/Feed/FeedScreen.tsx` |
| `src/app/(main)/favorites.tsx` | `src/screens/main/Favorites/FavoritesScreen.tsx` |
| `src/app/post/[id].tsx` | `src/screens/post/PostDetails/PostDetailsScreen.tsx` |

- Navigator levels keep their route names, and groups drop their parentheses: `(main)` → `main`.
- Dynamic segments (`[id]`) aren't folders. The screen gets its own PascalCase folder, named after the screen.
- The screen file is `<Name>Screen.tsx` and default-exports the screen.
- The route file is one line, and holds nothing else:

```tsx
// src/app/post/[id].tsx
export { default } from '@/screens/post/PostDetails/PostDetailsScreen';
```

Typed routes are on (`app.json`), so after adding a route, run `npx expo start` once to regenerate `.expo/types/router.d.ts`. Until then, `npx tsc --noEmit` rejects `router.push` to the new path.

A screen's folder holds only what that screen needs:

```
src/screens/main/Feed/
  FeedScreen.tsx
  components/        local components (src/components/GUIDELINES.md#shared-and-local-components)
  hooks/             local hooks, including the view-model hook if it has one
  utils/
```

Add `components/`, `hooks/` and `utils/` when they're needed, not up front.

## What a screen does

A screen owns everything its components shouldn't know about:

- **Route params:** `useLocalSearchParams`, converted to the types the screen works with (`Number(id)`).
- **Stores:** read the slices it needs with selectors, and derive what the view needs.
- **Services:** load data and send actions through a service ([ARCHITECTURE §4](../../docs/ARCHITECTURE.md#4-layers-decided)). It never uses `fetch`, axios or the HTTP client directly.
- **Navigation:** `router.push` and friends, from expo-router.
- **States:** loading, error with retry, empty and offline (`docs/UX.md` §7), using the shared state components. Components never decide on their own to show a skeleton.

It passes data and handlers down; shared components get primitives (`title={post.title}`, `onPress={() => handleOpenPost(post.id)}`), local ones may take a `post`. Components don't receive the service, the store or `router`.

A screen that does all this in a few lines keeps it in the screen file:

```tsx
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '@/components/PostCard';
import { PostCardSkeleton } from '@/components/PostCardSkeleton';
import { type Post, usePostsService } from '@/services/posts';

export default function PostDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Number(id);
  const postsService = usePostsService();
  const [post, setPost] = useState<Post | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    postsService.fetchPost(postId).then(
      (loaded) => current && setPost(loaded),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [postsService, postId, attempt]);

  const handleRetry = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };
  const handleFavoritePost = () => postsService.favoritePost(postId);

  if (failed) {
    return <EmptyState title="This post couldn't be loaded" actionLabel="Try again" onAction={handleRetry} />;
  }
  if (!post) return <PostCardSkeleton />;
  return (
    <PostCard title={post.title} body={post.body}>
      <Button label="Favourite" onPress={handleFavoritePost} />
    </PostCard>
  );
}
```

- **Getting the service:** the screen gets its service from a context hook (`usePostsService()`), so tests can provide a fake. **Provisional:** the services layer hasn't been designed yet ([ARCHITECTURE §4, Open](../../docs/ARCHITECTURE.md#4-layers-decided)). Follow this shape until it is.
- **No manual memoisation:** the React Compiler is on (`app.json`), so don't add `useMemo` or `useCallback` by hand.

## Naming handlers

Each layer names things by its own purpose ([ARCHITECTURE §4](../../docs/ARCHITECTURE.md#4-layers-decided)):

```
HeartButton    onPress                           a press happened
FeedScreen     handleFavoritePost(id)            the user favourited a post
postsService   favoritePost(id)                  tell the API
```

- Props that components expose are `onX`.
- Functions a screen or view-model defines are `handleX`, named after what the user did (`handleOpenPost`, `handleRetry`), not after what they call.
- Service methods are verb-noun in camelCase (`fetchPosts`, `favoritePost`).

## When to extract a view-model hook

Logic stays in the screen file until it gets in the way of reading the layout. Move it into a view-model hook (`use<Name>Screen`, in the screen's `hooks/` folder) when one of these is true:

- The screen holds several pieces of state, or more than one data source.
- The handlers outnumber the things rendered, or the JSX is hard to find.
- You'd like to test the logic without rendering the screen.

The hook returns what the view needs: its state and its handlers. The screen is then layout only:

```ts
// src/screens/main/Feed/hooks/useFeedScreen.ts
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { type Post, usePostsService } from '@/services/posts';

type FeedState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; posts: Post[] };

/** Everything FeedScreen needs: its state and the handlers its components call. */
export function useFeedScreen() {
  const postsService = usePostsService();
  const [state, setState] = useState<FeedState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    postsService.fetchPosts().then(
      (posts) => current && setState({ status: 'ready', posts }),
      () => current && setState({ status: 'error', message: "Posts couldn't be loaded." }),
    );
    return () => {
      current = false;
    };
  }, [postsService, attempt]);

  const handleRetry = () => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  };
  const handleOpenPost = (id: number) => router.push({ pathname: '/post/[id]', params: { id } });
  const handleFavoritePost = (id: number) => postsService.favoritePost(id);

  return { state, handleRetry, handleOpenPost, handleFavoritePost };
}
```

```tsx
// src/screens/main/Feed/FeedScreen.tsx
import { FlatList } from 'react-native';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '@/components/PostCard';
import { PostCardSkeleton } from '@/components/PostCardSkeleton';
import { useFeedScreen } from './hooks/useFeedScreen';

export default function FeedScreen() {
  const { state, handleRetry, handleOpenPost, handleFavoritePost } = useFeedScreen();

  if (state.status === 'loading') return <PostCardSkeleton />;
  if (state.status === 'error') {
    return <EmptyState title="Something went wrong" body={state.message} actionLabel="Try again" onAction={handleRetry} />;
  }
  if (state.posts.length === 0) return <EmptyState title="No posts yet" />;

  return (
    <FlatList
      data={state.posts}
      keyExtractor={(post) => String(post.id)}
      renderItem={({ item: post }) => (
        <PostCard title={post.title} body={post.body}>
          <Button label="Read" onPress={() => handleOpenPost(post.id)} />
          <Button label="Favourite" onPress={() => handleFavoritePost(post.id)} />
        </PostCard>
      )}
    />
  );
}
```

- If the view-model hook itself grows, split it the same way you split components: smaller local hooks in the same `hooks/` folder.
- A hook that another screen needs climbs the [promotion ladder](../components/GUIDELINES.md#the-promotion-ladder): to the nearest common parent's `hooks/`, and to `src/hooks/` only once any part of the app could use it.
- Don't add a view-model hook to a screen that doesn't need one ([ARCHITECTURE §5](../../docs/ARCHITECTURE.md#5-screens-orchestrate-decided)).

## Testing screens

**Deferred.** What to test, how and why will be decided later. Don't add tests for now.
