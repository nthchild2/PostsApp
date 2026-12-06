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
  FeedScreen.test.tsx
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
- A hook that another screen needs moves to `src/hooks/` and is rewritten so it doesn't depend on this screen ([shared and local components](../components/GUIDELINES.md#shared-and-local-components)).
- Don't add a view-model hook to a screen that doesn't need one ([ARCHITECTURE §5](../../docs/ARCHITECTURE.md#5-screens-orchestrate-decided)).

## Testing screens

Every screen has a test next to it. It renders the screen with a **fake service** in the context provider (provisional, like the context hook itself), and checks what the user sees and what the screen asks the service to do:

```tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { type PostsService, PostsServiceContext } from '@/services/posts';
import FeedScreen from './FeedScreen';

function fakePostsService(overrides: Partial<PostsService> = {}): PostsService {
  return {
    fetchPosts: jest.fn().mockResolvedValue([
      { id: 1, title: 'First post', body: 'One' },
      { id: 2, title: 'Second post', body: 'Two' },
    ]),
    fetchPost: jest.fn(),
    favoritePost: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function renderFeed(service: PostsService) {
  return render(
    <PostsServiceContext value={service}>
      <FeedScreen />
    </PostsServiceContext>,
  );
}

it('shows the posts the service returns', async () => {
  await renderFeed(fakePostsService());
  expect(await screen.findByText('First post')).toBeOnTheScreen();
  expect(screen.getByText('Second post')).toBeOnTheScreen();
});

it('favorites a post through the service', async () => {
  const user = userEvent.setup();
  const service = fakePostsService();
  await renderFeed(service);
  const favoriteButtons = await screen.findAllByRole('button', { name: 'Favourite' });
  await user.press(favoriteButtons[1]);
  expect(service.favoritePost).toHaveBeenCalledWith(2);
});

it('offers a retry when the posts fail to load', async () => {
  const user = userEvent.setup();
  const service = fakePostsService();
  jest.mocked(service.fetchPosts).mockRejectedValueOnce(new Error('offline'));
  await renderFeed(service);
  await user.press(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('First post')).toBeOnTheScreen();
});
```

- **Cover:**
  - the data shown
  - each action reaching the service with the right arguments
  - each UX §7 state the screen renders
- **Rendering:** `await render(...)`. Use `findBy…` for anything that appears after loading.
- **Fakes:** build them from the service's type, so they break when the service changes.

**A screen that reads route params needs a router.** Render it through its real route file with `renderRouter` from `expo-router/testing-library`, which also checks the one-line re-export:

```tsx
import { renderRouter, screen } from 'expo-router/testing-library';
import type { ReactNode } from 'react';
import PostRoute from '@/app/post/[id]';
import { type PostsService, PostsServiceContext } from '@/services/posts';

it('reads the post id from the route', async () => {
  const service: PostsService = {
    fetchPosts: jest.fn(),
    fetchPost: jest.fn().mockResolvedValue({ id: 7, title: 'Seventh post', body: 'Seven' }),
    favoritePost: jest.fn(),
  };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <PostsServiceContext value={service}>{children}</PostsServiceContext>
  );
  await renderRouter({ 'post/[id]': PostRoute }, { initialUrl: '/post/7', wrapper });
  expect(await screen.findByText('Seventh post')).toBeOnTheScreen();
  expect(service.fetchPost).toHaveBeenCalledWith(7);
});
```

A view-model hook can also be tested on its own with `renderHook`, wrapped in the same provider, when its logic is worth testing apart from the layout.
