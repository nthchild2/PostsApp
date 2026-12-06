# Component guidelines

> Also on the [docs site](https://nthchild2.github.io/PostsApp/src/components/GUIDELINES/). <!-- repo-only -->

How to design React components. The rules below are written for **shared** components in `src/components/`; [shared and local components](#shared-and-local-components) says which of them also apply to the local components that live next to a screen. These rules are about structure: what a component takes, what it decides and what it leaves to the caller. They're based on SOLID, and above all on **open for extension, closed for modification**: a caller should be able to customise a component without anyone editing it.

How components *look* is covered by the `ui-design-principles` skill, and theming by `docs/THEMING.md`. The `component-design` skill says when to apply these rules and has a review checklist.

The examples below were typechecked against this project (React 19, React Native 0.88) and their behaviour tested before they were written here.

## Shared and local components

There are two kinds of component, built for different reasons:

- **Shared** components live in `src/components/`. They're built for **reuse**: any screen, or another app, can use and customise them without editing them. Everything in this file applies.
- **Local** components live in a `components/` folder next to the screen or component that uses them (`src/screens/main/Feed/components/PostList.tsx`). They're built to **keep that code organised**: a screen or component split into named pieces, not a library.

| Rule | Shared | Local |
|---|---|---|
| [Single responsibility](#single-responsibility) | Yes | Yes |
| [Props extend and spread](#open-closed-and-liskov) | Yes | Optional; use it when the piece wraps one element and callers style it |
| [Interface segregation](#interface-segregation): primitives only | Yes | No: domain props (`post`, `user`) are fine |
| [Dependency inversion](#dependency-inversion) | Yes | Yes |
| [Styling](#styling) | Yes | Yes |
| [Testing](#testing) | Yes | Yes, or covered by the parent's test while the piece is small |

**Both kinds are dumb by default.** They get data and handlers from the screen, and keep their own state only when there's a reason: an open/closed toggle, an input's text before it's submitted. Fetching, store reads and navigation stay in the screen ([screen guidelines](../screens/GUIDELINES.md#what-a-screen-does)).

**Nesting.** A local component's own pieces go in its own `components/` folder:

```
src/screens/main/Feed/
  FeedScreen.tsx
  components/
    PostList.tsx
    WeekCarousel/
      WeekCarousel.tsx
      components/
        Controls.tsx
```

- A piece used by two sibling components **within one screen** moves up to their nearest common parent's `components/`.
- A piece needed by **a second screen** is promoted to `src/components/` (below), even when both screens sit under the same navigator. Screens never share local components.
- Keep it to about three levels. Deeper than that usually means a piece is doing too much, or is really shared.

**Promotion is a rewrite, not a move.** When a second screen needs a local component, lift it to `src/components/` and make it shared:

- rename it away from the domain (`PostList` → `List`)
- replace domain props with primitives, `children` or slot props
- apply every shared rule in the table: extend and spread the outer element's props, and add the full test

**Hooks split the same way.** Local hooks live in the screen's or component's `hooks/` folder. A hook needed by two screens moves to `src/hooks/` and loses its knowledge of this app.

## Single responsibility

**Rule:** a component does one job. Components, shared or local, don't fetch data, read stores or navigate. Screens in `src/screens/` do that, and pass the results down as props. The one exception is the theme: `useStyles` and `useTheme` from `@/theme` are how every component gets its tokens.

**Why:** a component that fetches its own data can't be reused with other data, previewed or tested without mocking the network.

- A component that grows a second job (a card that also loads its post) gets split: the job moves up to the screen, or into a hook the screen calls.
- If a component needs a loading or empty state, it takes that state as a prop; it doesn't work it out itself.

## Open-closed and Liskov

**Rule (shared components; optional for local ones):** a component is closed for modification and open for extension.
- Its props are its own props plus **everything its outermost element accepts**, minus the props it decides itself.
- It spreads the rest onto that element, so it can be used wherever that element could: Liskov substitution.

**Why:** when every customisation (a margin, a `testID`, an accessibility hint, a `ref`) needs a new prop, the component gets edited for every new caller. If it passes through everything its element supports, it never needs to be.

### The props pattern

```tsx
type OwnProps = {
  /** The button's text. Also what screen readers announce. */
  label: string;
};

/** Everything Pressable accepts, minus what Button decides itself. */
export type ButtonProps = OwnProps &
  Omit<ComponentPropsWithRef<typeof Pressable>, 'children' | 'accessibilityRole' | 'role'>;
```

- **Use `ComponentPropsWithRef<typeof Element>`** so the props include `ref`. In React 19 `ref` is a normal prop, so spreading `rest` forwards it; there's no `forwardRef`.
- **`Omit` every prop the component sets itself, under every name it has.** React Native has aliases for its accessibility props, and the `role` and `aria-*` ones win over the `accessibility*` ones:
  - `role` / `accessibilityRole`
  - `aria-label` / `accessibilityLabel` (and `alt` on images)
  - `aria-disabled` / `aria-checked` / … / `accessibilityState`
  
  If Button owns its role, omit both `role` and `accessibilityRole`, or a caller can pass a role that is silently ignored, or worse, wins.
- **Callers type refs as `ComponentRef<typeof Pressable>`**, not `View` or `Pressable`. React Native 0.88 elements are function components, so their names aren't instance types.

### Spread first, then decide

```tsx
export function Button({ label, style, ...rest }: ButtonProps) {
  const styles = useStyles();
  return (
    <Pressable
      {...rest}
      role="button"
      accessibilityRole="button"
      style={(state) => [
        styles.root,
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
```

- **Order:** spread `{...rest}` first, then set the props the component owns. A prop written after the spread wins, so the component's own decisions can't be overridden by mistake.
- **Set every alias you own, after the spread.** Types alone don't protect them: TypeScript never checks hyphenated JSX attributes (`aria-*`, `data-*`), and a caller spreading a wider props object gets past `Omit`. Button sets both `role` and `accessibilityRole`, because a spread `role="link"` would otherwise beat its `accessibilityRole`.
- **Style merges, it doesn't replace:** the component's styles come first and the caller's `style` last, so a caller can adjust a margin without losing the theme.
- **`Pressable` (and anything with a `style` function) gets both forms:** call the caller's `style` with the state when it's a function, and use it directly otherwise. Writing `[styles.root, style]` breaks callers who pass `({ pressed }) => ...`.
- **Destructure only what you use.** Leave the rest in `rest`; don't pick props out one by one to pass them on.

### Extend with composition, not flags

**Don't:**

```tsx
<PostCard post={post} showAuthor showFavorite isFavorite={fav} onToggleFavorite={toggle} />
```

Each new variant adds a flag, and the component has to be edited every time.

**Do:**

```tsx
export type PostCardProps = OwnProps & ComponentPropsWithRef<typeof View>;

export function PostCard({ title, body, children, style, ...rest }: PostCardProps) {
  const styles = useStyles();
  return (
    <View {...rest} style={[styles.root, style]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body} numberOfLines={3}>
        {body}
      </Text>
      {children}
    </View>
  );
}
```

```tsx
<PostCard title={post.title} body={post.body}>
  <FavoriteButton isFavorite={isFavorite} onToggle={toggleFavorite} />
</PostCard>
```

- Extra content goes in `children`. If a component needs content in more than one place, use a named slot prop typed `ReactNode` (`footer`, `trailing`).
- A `variant` prop is fine for a closed set of looks the design defines (primary/secondary button). It isn't fine for adding or removing content.
- Here `children` isn't omitted, because PostCard renders the caller's children. Omit it only when the component fills its own children (like Button).

## Interface segregation

**Rule (shared components):** a component takes the primitives it uses, not the object they come from.

**Why:** an `Avatar` that takes a `user` depends on the whole `User` type. It breaks when that type changes, can't show anyone who isn't a `User`, and needs a full fake user in every test.

**Don't:** `<Avatar user={user} />`

**Do:**

```tsx
type OwnProps = {
  avatarUrl: string;
  /** The person's name, announced by screen readers. */
  name: string;
};

export type AvatarProps = OwnProps &
  Omit<
    ComponentPropsWithRef<typeof Image>,
    'source' | 'accessible' | 'accessibilityLabel' | 'aria-label' | 'alt' | 'accessibilityRole' | 'role'
  >;

export function Avatar({ avatarUrl, name, style, ...rest }: AvatarProps) {
  const styles = useStyles();
  return (
    <Image
      {...rest}
      source={{ uri: avatarUrl }}
      accessible
      role="img"
      accessibilityRole="image"
      aria-label={name}
      accessibilityLabel={name}
      style={[styles.root, style]}
    />
  );
}
```

- The screen maps its data to props: `<Avatar avatarUrl={user.avatarUrl} name={user.name} />`.
- Callbacks are narrow too: `onToggle(): void`, not `onChange(post: Post)`, when the caller already knows which post it is.
- `Image` is from `expo-image`. It isn't announced by screen readers unless it's `accessible`. It reads `accessibilityLabel` itself, while React Native prefers `aria-label` on the native view, so Avatar sets both.

## Dependency inversion

**Rule:** components don't import concrete services: no API clients, `fetch`, stores, storage or navigation. They declare what they need as props, and the screen supplies it.

**Why:** the component stays reusable and testable without mocks, and swapping the service (another API, an offline cache) never touches it.

**Don't:** a `FavoriteButton` that imports `useFavoritesStore` and toggles the post itself.

**Do:** `FavoriteButton` takes `isFavorite: boolean` and `onToggle(): void`; the screen reads the store and passes both.

- **Handler props are the default:** `onPress`, `onSubmit`, `onToggle`.
- **Context is for a service many components deep in a tree need**, such as analytics or sharing. The component depends on an interface through a context hook, and the app root provides the implementation. Fetching data is still the screen's job (single responsibility), so this isn't a way to load posts inside a component.

```tsx
import { createContext, use } from 'react';

export type PostsApi = {
  fetchPosts(): Promise<{ id: number; title: string }[]>;
};

export const PostsApiContext = createContext<PostsApi | null>(null);

export function usePostsApi(): PostsApi {
  const api = use(PostsApiContext);
  if (!api) throw new Error('usePostsApi needs a PostsApiContext provider');
  return api;
}
```

  The interface, context and hook live outside `src/components/` (for example `src/services/`), and so does the implementation. A component may import the hook; it never imports the implementation.

## Styling

- Styles come from `makeStyles((theme) => ({ ... }))` in `@/theme`, defined at the bottom of the component's file. Values come from tokens: `theme.color.*`, `theme.space[...]`, `theme.radius.*`, `theme.type.*`. There are no raw colours or sizes (`docs/THEMING.md` §6).
- If a value has no token, propose adding one rather than hardcoding it.
- The caller's `style` merges after the component's (see above).

## Testing

**Rule (shared components; local ones per the [table](#shared-and-local-components)):** every shared component has a React Native Testing Library test next to it (`Button.test.tsx`). A local component gets its own test once it has behaviour of its own; while it's small, its parent's test covers it. Either way, a test checks what a user gets, not how the component is built.

```tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { Button } from './Button';

it('is a button named by its label that calls onPress', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} />);
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('passes Pressable props and style through to the outer element', async () => {
  await render(<Button label="Save" testID="save" accessibilityHint="Saves the post" style={{ marginTop: 8 }} />);
  const button = screen.getByTestId('save');
  expect(button).toHaveStyle({ marginTop: 8 });
  expect(button).toHaveProp('accessibilityHint', 'Saves the post');
});

it.each(['role', 'accessibilityRole'])('keeps its own role when a caller spreads %s', async (alias) => {
  const props = { [alias]: 'link' } as object;
  await render(<Button label="Save" {...props} />);
  expect(screen.getByRole('button', { name: 'Save' })).toBeOnTheScreen();
});
```

- **Cover three things:**
  - its behaviour, found by role and name the way a screen reader would
  - that `style` and other spread props reach the outer element (when it uses the props pattern)
  - that the props it owns can't be overridden, under each of their names (when it uses the props pattern)
- **`render` is async in this version of RNTL:** `await render(...)`. Use `userEvent` for presses and typing.
- **No snapshots.** They break on every style change and don't say what's wrong.
