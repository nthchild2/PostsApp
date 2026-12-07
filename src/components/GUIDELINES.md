# Component guidelines

> Also on the [docs site](https://nthchild2.github.io/PostsApp/src/components/GUIDELINES/). <!-- repo-only -->

How to design React components. The rules below are written for **shared** components in `src/components/`; [shared and local components](#shared-and-local-components) says which of them also apply to the local components that live next to a screen. These rules are about structure: what a component takes, what it decides and what it leaves to the caller. They're based on SOLID, and above all on **open for extension, closed for modification**: a caller should be able to customize a component without anyone editing it.

How components *look* is covered by [`docs/UX.md`](../../docs/UX.md), and theming by [`docs/THEMING.md`](../../docs/THEMING.md).

The examples target this project's React 19 and React Native 0.88. Examples that name a component the app doesn't have (`Card`, `Avatar`) are illustrative.

## Shared and local components

There are two kinds of component, built for different reasons:

- **Shared** components live in `src/components/`, the top of the [promotion ladder](#the-promotion-ladder). They're built for **reuse**: any part of the app can use and customize them without editing them (Icon, Button). Everything in this file applies.
- **Local** components live in a `components/` folder next to what uses them: a screen or component (`src/screens/main/Feed/components/ListFooter/`), or the route folder above the screens that use them (`src/screens/main/components/`). They're built to **keep that code organized**, not as a library, so they can know about posts and users.

| Rule | Shared | Local |
|---|---|---|
| [Single responsibility](#single-responsibility) | Yes | Yes |
| [Props extend and spread](#open-closed-and-liskov) | Yes | Optional; use it when callers style or configure the piece |
| [Interface segregation](#interface-segregation): primitives only | Yes | No: domain props (`post`, `user`) are fine |
| [Dependency inversion](#dependency-inversion) | Yes | Yes |
| [Styling](#styling) | Yes | Yes |
| [Testing](#testing): spec tests | Yes | Yes |

**Both kinds are dumb by default.** They get data and handlers from their parent, and keep their own state only when there's a reason: an open/closed toggle, an input's text before it's submitted. Fetching, store reads and navigation stay in the parent: usually the screen ([screen guidelines](../screens/GUIDELINES.md#what-a-screen-does)), or a navigator's layout for the navigator's own UI, such as the drawer menu.

**What "doesn't read stores or navigate" means:** a component's own code never imports a store, the router, a service or `fetch`. It can still show store data and cause navigation, through its props:
- The parent reads the store and passes the value: `favoritesCount={ids.length}`.
- The parent passes a handler whose body writes to the store or navigates: `onPressFavorites={() => navigation.navigate('favorites')}`.

The component calls `onPressFavorites()` without knowing what happens next.

**Nesting.** A screen's local components go in its `components/` folder, and a local component's own pieces go in a `components/` folder inside that component's folder:

```
src/screens/post/PostDetails/
  PostDetailsScreen.tsx
  components/
    CommentRow/
      index.ts
      CommentRow.tsx
      styles.ts
      components/       CommentRow's own pieces (illustrative: CommentRow has none)
        CommentInitial/
    PinnedPostBar/
    PostDetailsSkeleton/
```

- Keep it to about three levels. Deeper than that usually means a piece is doing too much, or belongs higher up the ladder.

### The promotion ladder

A component starts next to what uses it and climbs one rung when a new place needs it, only as far as the nearest common parent of everything that uses it:

1. **A component's** `components/`: a piece of that component.
2. **A screen's** `components/`: used by two pieces of one screen.
3. **A route folder's** `components/`: used by the screens under it. Feed and Favorites (`src/screens/main/Feed`, `src/screens/main/Favorites`) share `src/screens/main/components/`.
4. **`src/components/`**: it could be used anywhere in the app.

Rungs 1–3 are local. The top rung is decided by where a component *could* be used, not by how many screens happen to use it: a card two screens share stays in their route folder; an icon belongs in `src/components/` from the start.

**Reaching the top rung is a rewrite, not a move.** When a local component becomes something any part of the app could use, lift it to `src/components/` and make it shared:

- rename it away from the domain (`PostCard` → `Card`)
- replace domain props with primitives, `children` or slot props
- apply every shared rule in the table: extend and spread the outer element's props

**Hooks climb the same ladder.** A hook lives in the `hooks/` folder next to what uses it, moves up to the nearest common parent when another place needs it, and reaches `src/hooks/` once any part of the app could use it.

### A component's folder and its index

Every shared component, and any local one with pieces of its own, gets a folder with an `index.ts` that re-exports what the rest of the app may use:

```
src/components/Icon/
  index.ts      export { Icon, type IconProps } from './Icon'; export { iconNames, type IconName } from './glyphs';
  Icon.tsx
  glyphs.ts     the glyph map stays internal; only iconNames and IconName are exported
src/components/Button/
  index.ts
  Button.tsx
  styles.ts     internal: Button's useStyles (see Styling)
```

- **Code outside the folder imports only through the index:** `import { Icon } from '@/components/Icon'`, never `'@/components/Icon/Icon'` or `'@/components/Icon/glyphs'`. Lint enforces it for `src/components/`.
- **Files inside the folder import each other directly** (`'./Icon'`, `'./glyphs'`, `'./styles'`), never through their own index (`'.'`, `'./index'`). That makes an import cycle, which can break fast refresh. Lint enforces it.
- **There is no `src/components/index.ts`** listing every component. Each import names its component's folder.

**Why keep the index files:** the index is the component's public surface. What it doesn't list (Icon's glyph map) is internal and can change freely, and the files behind it can be split without changing anyone's imports. Imports also stay short.

**Why no folder-wide index:** importing one thing from a file that re-exports everything loads everything it lists, slows builds and is the usual source of import cycles ([TkDodo](https://tkdodo.eu/blog/please-stop-using-barrel-files), [Atlassian](https://www.atlassian.com/blog/how-we-build/faster-builds-when-removing-barrel-files)). A per-component index lists one component and its types, so it costs almost nothing.

**Trade-off accepted:** one extra file per component, and "go to definition" lands on the index first.

## Single responsibility

**Rule:** a component does one job. Components, shared or local, don't fetch data, read stores or navigate in their own code. Their parent does that (a screen in `src/screens/`, or a navigator's layout for its own UI), and passes the results and handlers down as props. The one exception is the theme: `useStyles` and `useTheme` from `@/theme` are how every component gets its tokens.

**Why:** a component that fetches its own data can't be reused with other data, previewed or tested without mocking the network.

- A component that grows a second job (a card that also loads its post) gets split: the job moves up to the screen, or into a hook the screen calls.
- If a component needs a loading or empty state, it takes that state as a prop; it doesn't work it out itself.

## Open-closed and Liskov

**Rule (shared components; optional for local ones):** a component is closed for modification and open for extension.
- Its props are its own props plus **everything its primary element accepts**, minus the ones it redefines.
- It spreads the rest onto that element, so it can be used wherever that element could: Liskov substitution.
- **The primary element is the one callers mostly want to configure, not necessarily the outermost one.** For Button it's the `Pressable`, which is also the outermost. For a search field it's the `TextInput`, even though a `View` frame wraps it: callers want `value`, `onChangeText` and `placeholder`, not the frame's props.
- **Props can go to more than one element.** Other sub-components get their own props object, named after the piece: `containerProps` for a frame, `clearButtonProps` for a button inside. Each is spread onto its piece after that piece's defaults, so a caller can override anything in any piece.
- This is guidance for keeping components extensible, not a fixed shape. Pick whatever split lets callers reach every piece they could reasonably need.
- **Defaults, not locks.** What the component sets (a role, a size, a color) is its default. A caller who passes something else gets it. These are best practices, not laws: misusing an override is the caller's responsibility, and a component never closes off a possibility to stop a mistake nobody makes by accident.

**Why:** when every customization (a margin, a `testID`, an accessibility hint, a `ref`) needs a new prop, the component gets edited for every new caller. If it passes through everything its element supports, and lets callers override its defaults, it never needs to be.

### The props pattern

The one-element case, where the primary element is also the outermost:

```tsx
type OwnProps = {
  /** The button's text. Also what screen readers announce. */
  label: string;
};

/** Everything Pressable accepts, minus what Button redefines. */
export type ButtonProps = OwnProps & Omit<ComponentPropsWithRef<typeof Pressable>, 'children'>;
```

- **Use `ComponentPropsWithRef<typeof Element>`** so the props include `ref`. In React 19 `ref` is a normal prop, so spreading `rest` forwards it; there's no `forwardRef`.
- **`Omit` only what the component redefines:** a prop it replaces with its own (Button's `label` replaces `children`), or one it keeps the name of but gives a different type (Icon's `size` takes `'sm' | 'md'`, not a number). Don't omit a prop just because the component sets a default for it.
- **Callers type refs as `ComponentRef<typeof Pressable>`**, not `View` or `Pressable`. React Native 0.88 elements are function components, so their names aren't instance types.

When the primary element sits inside a frame, the rest goes to it and each other piece gets a props object:

```tsx
type OwnProps = {
  /** Props for the frame around the input: margins, width, a testID. */
  containerProps?: ComponentPropsWithRef<typeof View>;
  /** Props for the clear (×) button; override its label, icon or onPress. */
  clearButtonProps?: Partial<IconButtonProps>;
};

/** Everything TextInput accepts: the input is the primary element. */
export type SearchFieldProps = OwnProps & ComponentPropsWithRef<typeof TextInput>;
```

- `ref`, `style` and the rest go to the `TextInput`. The frame's style comes in through `containerProps.style`.
- The app's `PostCard` works the same way: the card's `Pressable` takes the rest, and its heart button takes `favoriteButtonProps`.

### Defaults first, then the caller

```tsx
export function Button({ label, style, ...rest }: ButtonProps) {
  const styles = useStyles();
  // The default role applies only when the caller passed neither spelling (see below).
  const defaultRole = rest.role === undefined && rest.accessibilityRole === undefined;
  return (
    <Pressable
      {...(defaultRole ? { role: 'button', accessibilityRole: 'button' } : {})}
      {...rest}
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

- **Order:** set the component's defaults, then spread `{...rest}`. A prop written after the spread wins, so a caller's value beats the default.
- **Set every alias of a default, and only when the caller set neither.** React Native has aliases for its accessibility props, and the `role` and `aria-*` ones win over the `accessibility*` ones (`role` / `accessibilityRole`, `aria-label` / `accessibilityLabel`). Button sets both so the default holds on every platform. Setting them unconditionally would make Button's `role` beat a caller's `accessibilityRole`, so the defaults apply only when the caller passed neither spelling.
- **Style merges, it doesn't replace:** the component's styles come first and the caller's `style` last, so a caller can adjust a margin without losing the theme.
- **`Pressable` (and anything with a `style` function) gets both forms:** call the caller's `style` with the state when it's a function, and use it directly otherwise. Writing `[styles.root, style]` breaks callers who pass `({ pressed }) => ...`.
- **Destructure only what you use.** Leave the rest in `rest`; don't pick props out one by one to pass them on.
- **When the component needs the element or a handler too, merge, don't replace.** If it needs its own `ref` (to focus or clear an input), take the caller's `ref` out of `rest` and give the element one callback ref that sets both. If it needs a handler the caller may also pass (`onFocus`, `onChangeText`), put its wrapper after the spread and call the caller's inside it. SearchField does both.

### Extend with composition, not flags

**Don't:**

```tsx
<Card title={title} body={body} showAuthor showFavorite isFavorite={fav} onToggleFavorite={toggle} />
```

Each new variant adds a flag, and the component has to be edited every time.

**Do:**

```tsx
type OwnProps = {
  title: string;
  body: string;
};

export type CardProps = OwnProps & ComponentPropsWithRef<typeof View>;

export function Card({ title, body, children, style, ...rest }: CardProps) {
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
<Card title={post.title} body={post.body}>
  <IconButton
    icon="favorite"
    label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    filled={isFavorite}
    onPress={handleToggleFavorite}
  />
</Card>
```

- Extra content goes in `children`. If a component needs content in more than one place, use a named slot prop typed `ReactNode` (`footer`, `trailing`).
- A `variant` prop is fine for a closed set of looks the design defines (primary/secondary button). It isn't fine for adding or removing content.
- Content that every instance shows isn't a variant. The app's `PostCard` is local, so it takes a `post`; the heart is on every card, so the card takes `isFavorite` and `onToggleFavorite` instead of a slot.
- Here `children` isn't omitted, because Card renders the caller's children. Omit it only when the component fills its own children (like Button).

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

export type AvatarProps = OwnProps & Omit<ComponentPropsWithRef<typeof Image>, 'source'>;

export function Avatar({ avatarUrl, name, style, ...rest }: AvatarProps) {
  const styles = useStyles();
  return (
    <Image
      source={{ uri: avatarUrl }}
      accessible
      {...(rest.role === undefined && rest.accessibilityRole === undefined
        ? { role: 'img', accessibilityRole: 'image' }
        : {})}
      {...(rest['aria-label'] === undefined && rest.accessibilityLabel === undefined && rest.alt === undefined
        ? { 'aria-label': name, accessibilityLabel: name }
        : {})}
      {...rest}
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

**Don't:** a `PostCard` that imports `useFavoritesStore` and toggles the post itself.

**Do:** `PostCard` takes `isFavorite: boolean` and `onToggleFavorite(): void`; the screen reads the store and passes both.

- **Handler props are the default:** `onPress`, `onSubmit`, `onToggle`. A handler's body, written in the parent, may write to a store or navigate; the component only calls it.
- **Don't pass the tool itself:** a component gets `onPressFavorites`, not `navigation` or `router`; `isFavorite`, not the store.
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

- **Styles live in their own file, `styles.ts`, in the component's folder.** It exports a `useStyles` hook made with `createStyles` from `@/theme`, and the component imports it from `'./styles'`. Screens follow the same rule.
- **Values come from tokens:** `theme.color.*`, `theme.space[...]`, `theme.radius.*`, `theme.type.*`. There are no raw colors or sizes ([THEMING §6](../../docs/THEMING.md#6-consuming-tokens-in-the-app)).
- **Styles can take params** when they depend on a prop or state: declare the param in the factory, and the hook requires it.

  ```ts
  // DrawerItem/styles.ts (illustrative)
  import { createStyles } from '@/theme';

  export const useStyles = createStyles((t, { isActive }: { isActive: boolean }) => ({
    item: { backgroundColor: isActive ? t.color.surfaceSunken : t.color.bg },
  }));

  // DrawerItem.tsx
  const styles = useStyles({ isActive });
  ```

  A param is a value or an object of values (string, number, boolean). Styles are cached per theme and per params, so keep params to a small set of values, such as flags and variant names. A value that changes continuously, such as a width while dragging, goes in an inline style instead.
- **The mode isn't a param.** `t.mode` and the theme's colors already follow light and dark mode.
- **A design value with no token lives in `src/theme/constants.ts`**, imported from `@/theme`: the tap target (`TAP_TARGET`), press offsets (`PRESS_OFFSET.sm`, `.md`), the drawer's sizes, the readable width, the skeleton pulse. Never define one in a component or its `styles.ts`, even if only one component uses it: the next one that needs it should find it. If the value belongs to the design system, propose a token instead.
- **Behavior values stay with their code:** a search delay, a page size, how many skeleton rows to show. They aren't design values, and only that code uses them.
- The caller's `style` merges after the component's (see above).

## Testing

Write component tests, shared and local, as specs of their contract: what a spec covers is in [`docs/TESTING.md`](../../docs/TESTING.md#components-as-specs).

Conventions:

- **Next to the component:** `Button.test.tsx` beside `Button.tsx`.
- **Query what a user perceives:** text, role and accessibility label, with React Native Testing Library. A test ID only when nothing else identifies the element.
- **No assertions on styles, token values or tree shape, and no snapshots.** Refactoring a component's internals or styles doesn't break its spec.
- **Purely visual components get no spec:** GlassPanel, MeshBackground and the skeletons promise nothing a test can check. A local component that only a screen's flow exercises (DrawerContent) is left to that screen's test.
