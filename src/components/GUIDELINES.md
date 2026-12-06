# Component guidelines

How to design the components in `src/components/`. These rules are about structure: what a component takes, what it decides and what it leaves to the caller. They're based on SOLID, and above all on **open for extension, closed for modification**: a caller should be able to customise a component without anyone editing it.

How components *look* is covered by the `ui-design-principles` skill, and theming by `docs/THEMING.md`. The `component-design` skill says when to apply these rules and has a review checklist.

The examples below were typechecked against this project (React 19, React Native 0.88) and their behaviour tested before they were written here.

## Single responsibility

**Rule:** a component does one job. Components in `src/components/` don't fetch data, read stores or navigate. Screens in `src/app/` do that, and pass the results down as props. The one exception is the theme: `useStyles` and `useTheme` from `@/theme` are how every component gets its tokens.

**Why:** a component that fetches its own data can't be reused with other data, previewed or tested without mocking the network.

- A component that grows a second job (a card that also loads its post) gets split: the job moves up to the screen, or into a hook the screen calls.
- If a component needs a loading or empty state, it takes that state as a prop; it doesn't work it out itself.

## Open-closed and Liskov

**Rule:** a component is closed for modification and open for extension.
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

**Rule:** a component takes the primitives it uses, not the object they come from.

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

**Rule:** every component has a React Native Testing Library test next to it (`Button.test.tsx`). It checks what a user gets, not how the component is built.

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
  - that `style` and other spread props reach the outer element
  - that the props it owns can't be overridden, under each of their names
- **`render` is async in this version of RNTL:** `await render(...)`. Use `userEvent` for presses and typing.
- **No snapshots.** They break on every style change and don't say what's wrong.
