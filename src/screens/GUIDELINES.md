# Screen guidelines

> Also on the [docs site](https://nthchild2.github.io/PostsApp/src/screens/GUIDELINES/). <!-- repo-only -->

How to build the screens in `src/screens/`. A screen is the **orchestrator** for its part of the app. It gathers what its part needs and decides what happens, then passes data and handlers down to components that mostly just render. The reasons behind these rules are in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md). Components follow [`src/components/GUIDELINES.md`](../components/GUIDELINES.md).

The examples below use the app's real data layer (`postsQueries`, [ARCHITECTURE §4](../../docs/ARCHITECTURE.md#server-data)) and its components (`IconButton`, `Text`, the Feed and Favorites cards `PostCard` and `PostCardSkeleton`, and Post details' `PostDetailsSkeleton`). They also read favorites from the favorites store (`@/stores/favorites`) and show states with `EmptyState`. The Feed examples are trimmed versions of the real files in `src/screens/main/Feed/`, which also handle search, pull to refresh and a failed next page.

## Where screens live

`src/app/` holds the navigation and nothing else. Every file there is a route ([ARCHITECTURE §2](../../docs/ARCHITECTURE.md#2-navigation-structure)). Each screen lives in `src/screens/`, in a tree that mirrors `src/app/` ([§3](../../docs/ARCHITECTURE.md#3-screens-mirror-the-routes)):

| Route | Screen |
|---|---|
| `src/app/(main)/index.tsx` | `src/screens/main/Feed/FeedScreen.tsx` |
| `src/app/(main)/favorites.tsx` | `src/screens/main/Favorites/FavoritesScreen.tsx` |
| `src/app/(main)/showcase.tsx` | `src/screens/main/Showcase/ShowcaseScreen.tsx` |
| `src/app/post/[id].tsx` | `src/screens/post/PostDetails/PostDetailsScreen.tsx` |

- Navigator levels keep their route names, and groups drop their parentheses: `(main)` → `main`.
- Dynamic segments (`[id]`) aren't folders. The screen gets its own PascalCase folder, named after the screen.
- The screen file is `<Name>Screen.tsx` and default-exports the screen.
- The route file is one line, and holds nothing else:

```tsx
// src/app/post/[id].tsx
export { default } from '@/screens/post/PostDetails/PostDetailsScreen';
```

Typed routes are on (`app.json`), so after adding a route, run `npx expo start` once to regenerate `.expo/types/router.d.ts`. Until then, `npm run typecheck` rejects `router.push` to the new path.

A screen's folder holds only what that screen needs:

```
src/screens/main/Feed/
  FeedScreen.tsx
  styles.ts          the screen's useStyles (components/GUIDELINES.md#styling)
  components/        local components (src/components/GUIDELINES.md#shared-and-local-components)
  hooks/             local hooks, including the view-model hook if it has one
  utils/
```

Add `components/`, `hooks/` and `utils/` when they're needed, not up front.

## What a screen does

A screen owns everything its components shouldn't know about:

- **Route params:** `useLocalSearchParams`, converted to the types the screen works with (`Number(id)`).
- **Stores:** read the slices it needs with selectors, and derive what the view needs.
- **Server data:** pass a definition from `postsQueries` to TanStack Query's hooks (`useQuery(postsQueries.detail(id))`), and never write a query key in the screen ([ARCHITECTURE §4](../../docs/ARCHITECTURE.md#server-data)). It never uses `fetch`, Axios or the client directly. A failed query's `error` is an `AppError`; its `kind` (`offline`, `notFound`, …) picks the message.
- **Navigation:** `router.push` and friends, from expo-router.
- **States:** loading, error with retry, empty and offline ([UX §7](../../docs/UX.md#7-states-every-screen-handles)), using the shared state components. Components never decide on their own to show a skeleton.

It passes data and handlers down; shared components get primitives (`title={post.title}`, `onPress={() => handleOpenPost(post.id)}`), local ones may take a `post`. Components don't receive the service, the store or `router`. They receive values and handlers, and a handler's body, written here, is where the store gets written or navigation happens.

**Navigator layouts are parents too.** A navigator's `_layout.tsx` renders that navigator's own UI, such as the drawer menu. It may read the store slices that UI shows and pass them down with handlers, the same way a screen does: `src/app/(main)/_layout.tsx` passes the drawer menu `favoritesCount` and `onPressFavorites`. It does nothing else: screens still live in `src/screens/`.

A screen that does all this in a few lines keeps it in the screen file. A simplified Post details screen:

```tsx
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { errorCopy } from '@/screens/utils/errorCopy';
import { postsQueries } from '@/services/posts';
import { useFavoritesStore } from '@/stores/favorites';
import { PostDetailsSkeleton } from './components/PostDetailsSkeleton';

export default function PostDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = Number(id);
  const post = useQuery(postsQueries.detail(postId));
  const isFavorite = useFavoritesStore((state) => state.ids.includes(postId));
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  const handleBack = () => router.back();
  const handleRetry = () => post.refetch();
  const handleToggleFavorite = () => toggleFavorite(postId);

  if (post.isPending) return <PostDetailsSkeleton />;
  if (post.isError) {
    if (post.error.kind === 'notFound') {
      return (
        <EmptyState
          icon="error"
          title="This post doesn’t exist"
          message="It may have been removed, or the link is wrong."
          action={{ label: 'Back', onPress: handleBack }}
        />
      );
    }
    return (
      <EmptyState
        {...errorCopy(post.error.kind, 'this post')}
        action={{ label: 'Try again', onPress: handleRetry }}
      />
    );
  }
  return (
    <ScrollView>
      <IconButton
        icon="favorite"
        label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        filled={isFavorite}
        onPress={handleToggleFavorite}
      />
      <Text variant="headline">{post.data.title}</Text>
      <Text>{post.data.body}</Text>
    </ScrollView>
  );
}
```

- **Loading, errors and retries come from the query:** `isPending`, `isError`, `error` and `refetch()`. Don't keep your own loading state next to a query.
- **The real screen does more:** it waits 400ms before showing the skeleton, so a fast load shows nothing; it shows the comments with their own states; and the post collapses into a pinned bar on scroll. With that much logic, it moves into a view-model hook, `usePostDetailsScreen` ([below](#when-to-extract-a-view-model-hook)).
- **No manual memoization:** the React Compiler is on (`app.json`), so don't add `useMemo` or `useCallback` by hand.

## Naming handlers

Each layer names things by its own purpose ([ARCHITECTURE §4](../../docs/ARCHITECTURE.md#4-layers)):

```
PostCard       onToggleFavorite                  the heart was pressed
FeedScreen     handleToggleFavorite(id)          the user favorited a post
favorites      toggle(id)                        remember it on the device
postsService   fetchPost(id)                     ask the API
```

- Props that components expose are `onX`.
- Functions a screen or view-model defines are `handleX`, named after what the user did (`handleOpenPost`, `handleRetry`), not after what they call.
- Service methods are verb-noun in camelCase (`fetchPosts`, `fetchAllComments`).

## When to extract a view-model hook

Logic stays in the screen file until it gets in the way of reading the layout. Move it into a view-model hook (`use<Name>Screen`, in the screen's `hooks/` folder) when one of these is true:

- The screen holds several pieces of state, or more than one data source.
- The handlers outnumber the things rendered, or the JSX is hard to find.
- The logic is worth testing without rendering the screen.

The hook returns what the view needs: its state and its handlers. The screen is then layout only:

```ts
// src/screens/main/Feed/hooks/useFeedScreen.ts
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { countByPost, postsQueries } from '@/services/posts';
import { useFavoritesStore } from '@/stores/favorites';

/** Everything FeedScreen needs: its data, its states and the handlers its components call. */
export function useFeedScreen() {
  const posts = useInfiniteQuery(postsQueries.list());
  const counts = useQuery({ ...postsQueries.allComments(), select: countByPost });
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  const handleRetry = () => posts.refetch();
  const handleLoadMore = () => posts.hasNextPage && !posts.isFetchingNextPage && posts.fetchNextPage();
  const handleOpenPost = (id: number) => router.push({ pathname: '/post/[id]', params: { id } });
  const handleToggleFavorite = (id: number) => toggleFavorite(id);

  return {
    posts: posts.data?.pages.flat() ?? [],
    isPending: posts.isPending,
    error: posts.error,
    commentCounts: counts.data,
    favoriteIds,
    handleRetry,
    handleLoadMore,
    handleOpenPost,
    handleToggleFavorite,
  };
}
```

```tsx
// src/screens/main/Feed/FeedScreen.tsx
import { FlatList, View } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { PostCard } from '../components/PostCard';
import { PostCardSkeleton } from '../components/PostCardSkeleton';
import { useFeedScreen } from './hooks/useFeedScreen';

export default function FeedScreen() {
  const feed = useFeedScreen();

  if (feed.isPending) {
    return (
      <View>
        <PostCardSkeleton />
        <PostCardSkeleton />
        <PostCardSkeleton />
      </View>
    );
  }
  if (feed.error) {
    return (
      <EmptyState
        icon="error"
        title="Couldn’t load posts"
        message="Something went wrong."
        action={{ label: 'Try again', onPress: feed.handleRetry }}
      />
    );
  }

  return (
    <FlatList
      data={feed.posts}
      keyExtractor={(post) => String(post.id)}
      onEndReached={feed.handleLoadMore}
      renderItem={({ item: post }) => (
        <PostCard
          post={post}
          commentCount={feed.commentCounts?.[post.id] ?? (feed.commentCounts ? 0 : undefined)}
          isFavorite={feed.favoriteIds.includes(post.id)}
          onPress={() => feed.handleOpenPost(post.id)}
          onToggleFavorite={() => feed.handleToggleFavorite(post.id)}
        />
      )}
    />
  );
}
```

- `PostCard` and `PostCardSkeleton` come from `../components/`, the route folder Feed and Favorites share, not from `@/components/` ([promotion ladder](../components/GUIDELINES.md#the-promotion-ladder)).
- If the view-model hook itself grows, split it the same way you split components: smaller local hooks in the same `hooks/` folder.
- A hook that another screen needs climbs the [promotion ladder](../components/GUIDELINES.md#the-promotion-ladder): to the nearest common parent's `hooks/`, and to `src/hooks/` only once any part of the app could use it.
- Don't add a view-model hook to a screen that doesn't need one ([ARCHITECTURE §5](../../docs/ARCHITECTURE.md#5-screens-orchestrate)).

## Testing screens

Test screens and view-model hooks with only the network faked: a fake client stands in for the real one, and everything above it runs for real. What each layer's tests cover, and what isn't tested: [`docs/TESTING.md`](../../docs/TESTING.md#what-is-tested-at-each-layer).

- **Don't mock the app's own modules** to test another one in isolation.
- **Query what a user perceives:** text, role and accessibility label. A test ID only when nothing else identifies the element.
- **Put tests next to what they test:** `useFeedScreen.test.tsx` beside `useFeedScreen.ts`.
- **Use the shared helpers in `test/`:** `renderScreenHook` runs a hook as a route in Expo Router's test router; `renderApp` renders the real `src/app`; `resetApp` in `afterEach` starts each test from a fresh install.
