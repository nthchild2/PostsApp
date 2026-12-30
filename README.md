# PostsApp

A React Native (Expo) app that lists posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com), shows each post's comments, and supports search, favorites and filtering.

**Docs site:** [nthchild2.github.io/PostsApp](https://nthchild2.github.io/PostsApp/), the decisions and guidelines below as a browsable site, published from these files on every merge to `develop`. <!-- repo-only -->

## Install

Both links install standalone builds made by EAS from a release tag; Expo Go isn't needed.

| Platform | Link | How |
|---|---|---|
| iOS | [TestFlight public link](https://testflight.apple.com/join/RUn31SMz) | Open it on an iPhone, install TestFlight if asked, then install PostsApp. |
| Android | [Download the APK](https://github.com/nthchild2/PostsApp/releases/latest/download/PostsApp.apk) | Open it on an Android phone and allow installing from your browser when asked. |

Both links always serve the newest build: every TestFlight build joins the same public group, and every new APK is attached to the newest [GitHub Release](https://github.com/nthchild2/PostsApp/releases), which the Android link downloads from.

The 1.0.0 build can't receive over-the-air updates; builds from later releases can, so a release that changes only JavaScript or assets reaches installed apps with no reinstall ([Releases and updates](#releases-and-updates)).

## What it does

- **Feed:** every post with its title, body and comment count, loaded 10 at a time as you scroll.
- **Search:** the Feed searches every post on the server as you type (debounced), with skeletons while each search loads.
- **Favorites:** a heart on every post. Favorites has its own screen in the drawer, listing only favorited posts, and its search filters them. It works offline when every favorited post is already in the cache, for example after the Feed has shown them. Favorites are saved on the device.
- **Post details:** the full post and its comments.
- **Every state is designed:** loading skeletons, errors with retry, empty results and offline.
- **Light and dark mode:** follows the phone's setting until you pick one with the switch in the drawer.
- **Component gallery:** a drawer screen showing every shared component and its variants.

## Screenshots

|  | Feed | Post details | Favorites | Drawer |
|---|---|---|---|---|
| **Light** | <img src="docs/images/feed-light.jpg" width="180" alt="Feed in light mode"> | <img src="docs/images/details-light.jpg" width="180" alt="Post details in light mode"> | <img src="docs/images/favorites-light.jpg" width="180" alt="Favorites in light mode"> | <img src="docs/images/drawer-light.jpg" width="180" alt="Drawer in light mode"> |
| **Dark** | <img src="docs/images/feed-dark.jpg" width="180" alt="Feed in dark mode"> | <img src="docs/images/details-dark.jpg" width="180" alt="Post details in dark mode"> | <img src="docs/images/favorites-dark.jpg" width="180" alt="Favorites in dark mode"> | <img src="docs/images/drawer-dark.jpg" width="180" alt="Drawer in dark mode"> |

| iOS icon | Android icon | iOS splash | Android splash |
|---|---|---|---|
| <img src="docs/images/icon-ios.png" width="90" alt="iOS app icon"> | <img src="docs/images/icon-android.png" width="90" alt="Android app icon"> | <img src="docs/images/splash-ios.jpg" width="180" alt="iOS splash screen"> | <img src="docs/images/splash-android.jpg" width="180" alt="Android splash screen"> |

Screens captured on an iPhone 17 Pro simulator. The splash is the same in light and dark mode: the brand's lime with the app icon.

## Run it locally

You need Node 22, and Xcode (iOS) or Android Studio (Android): the app runs as a native build, not in Expo Go.

```bash
npm install
npx expo run:ios       # or: npx expo run:android
```

This builds the native app, installs it on a simulator or emulator and starts Metro. After the first build, `npx expo start` is enough until a native dependency changes.

Checks (the same ones a pull request must pass):

```bash
npm run format:check   # Prettier; `npm run format` fixes it
npm run lint
npm run typecheck
npm run tokens:check   # fails if the compiled themes are out of date with the token files
npm test               # Jest
```

`npm install` also sets up Git hooks: each commit formats and lints its staged files, and each push runs the typecheck and Jest ([Git hooks](docs/WORKFLOW.md#git-hooks)).

## Architecture

Full decisions and the options I rejected: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**. Screens, navigation and interaction: [docs/UX.md](docs/UX.md). The rules for writing code live next to it: [components](src/components/GUIDELINES.md) and [screens](src/screens/GUIDELINES.md).

**This app vs reusable code.** `src/app/` and `src/screens/` are this app. Everything else in `src/` knows nothing about this app's screens or navigation, and could be lifted into another app.

```
src/
  app/          navigation tree (Expo Router): one-line route files that mirror the navigation
  screens/      this app's screens, with their local components and hooks; mirrors app/
  components/   shared UI: Text, Button, IconButton, Icon, SearchField, GlassPanel, ...
  services/     one API each (posts), plus the query cache settings
  client/       the HTTP client: the only code that knows about Axios
  stores/       client state (favorites)
  hooks/        shared hooks
  theme/        themes compiled from design tokens, light and dark modes
```

**Navigation.** A root stack holds a drawer with Feed, Favorites and the component gallery. Post details sits in the root stack, pushed over the drawer, because both sections open it: one route and one URL per post.

**Layers: client → service → screen → components.** Each knows only the one below it.

- The **client** makes HTTP requests and turns every failure into one `AppError` with a `kind` (`offline`, `timeout`, `notFound`, `server`, `unknown`), so a screen knows which state to show.
- A **service** speaks to one API. It receives the client instead of importing it, so a test can hand it a fake.
- **Screens** orchestrate: they read route params and stores, fetch through query definitions, handle navigation and render every state. Once a screen's logic outgrows the screen file, it moves into a view-model hook (`useFeedScreen`). Every screen has one; the component gallery's holds the state of its live samples, so its long layout file stays layout only.
- **Components** are dumb by default: they get data and `onX` handlers passed in.

**Server state** lives in TanStack Query. Screens pass the service's query definitions (`postsQueries.list`, `detail`, `byIds`, `allComments`) to TanStack's hooks and never write a query key, so screens showing the same data share one cache. All comments are fetched once and counted per post, so the whole app makes a single comments request. Opening a post or the Favorites screen reuses posts already in the cache.

**Client state** lives in Zustand stores, persisted with AsyncStorage: favorites and the chosen theme mode.

**Required libraries.** The assignment requires Expo Router, TanStack Query, Zustand and Axios. I wouldn't have chosen the last three together, because they overlap: TanStack caches whatever a function returns, so the built-in `fetch` could do Axios's job, and TanStack and Zustand are both stores the UI reads from. Axios and Zustand are each confined to one layer (`src/client/` and the stores), so replacing either touches only that layer. TanStack reaches into screens by choice: they pass the query definitions to its hooks. Full reasoning: [Required libraries](docs/ARCHITECTURE.md#7-required-libraries).

**Theming.** Colors, type, spacing, radii, elevation and motion are W3C design tokens, compiled into typed themes; light and dark are modes within a theme. Components read them through `createStyles`, so nothing hard-codes a color. The compiler is [`dtcg-react-native`](https://github.com/nthchild2/dtcg-react-native#readme), a dev dependency: Metro builds the themes when it starts and whenever a token file changes, and `npm run tokens:check` fails if the committed output is stale. Details: [docs/THEMING.md](docs/THEMING.md).

## Decisions I made

Each decision is recorded with the options considered and their trade-offs, in the doc linked from its row.

| Area | My decision | Record |
|---|---|---|
| Code structure | App-specific code in `src/app` and `src/screens`; everything else reusable | [Architecture §1](docs/ARCHITECTURE.md#1-this-app-vs-reusable-code) |
| Navigation | A side drawer for Favorites and the gallery; Post details in the root stack, not duplicated per section | [UX §2](docs/UX.md#2-navigation-side-drawer), [Architecture §2](docs/ARCHITECTURE.md#2-navigation-structure) |
| Data layer | Query definitions next to the service, no custom hook layer | [Architecture: server data](docs/ARCHITECTURE.md#server-data) |
| Screens | Screens orchestrate; view-model hooks only when complexity pays for them | [Architecture §5](docs/ARCHITECTURE.md#5-screens-orchestrate) |
| Required libraries | Axios and Zustand each confined to one layer; TanStack reaches into screens by choice | [Architecture §7](docs/ARCHITECTURE.md#7-required-libraries) |
| Favorites | A persisted Zustand store of ids; Favorites is its own screen, and its search filters the saved posts | [UX §5](docs/UX.md#5-favorites) |
| Components | Defaults, not locks: callers can override any default; components move to the nearest common parent | [Component guidelines](src/components/GUIDELINES.md) |
| Visual language | Brutal-Glass: brick-shadowed cards for things you tap, glass for what you read | [UX §6](docs/UX.md#6-visual-design), [Theming](docs/THEMING.md) |
| Post details | The post on a glass panel over the mesh background, its comments below | [UX §4](docs/UX.md#4-post-details) |
| Loading | Skeletons, no full-screen spinners: Post details shows them after 400ms, the Feed at once, on first load and on each search | [UX §7](docs/UX.md#7-states-every-screen-handles) |
| Testing | A test design that fakes only the network and tests each layer once, at the cheapest level that proves it | [Testing](docs/TESTING.md) |
| Process | Gitflow, protected branches, builds on release tags only | [Workflow](docs/WORKFLOW.md) |
| Releases | Each tag ships a new build or an over-the-air update, chosen by the fingerprint; TestFlight notes come from `CHANGELOG.md` | [Release flow](docs/WORKFLOW.md#release-flow) |

## Tests

The test design is in **[docs/TESTING.md](docs/TESTING.md)**: only the network is faked, and each layer is tested once, at the cheapest level that proves it. Jest runs in the required **Checks** job on every pull request and in the pre-push hook ([The required check](docs/WORKFLOW.md#the-required-check)). The suite covers the client's error mapping, the posts service, the query definitions, the cache's retry and reconnect rules, the favorites store, the screens' view-model hooks, the main path through each screen, and a spec of each component's contract.

## How this app is built: AI-assisted engineering

The code in this repository is written by an AI coding agent ([Claude Code](https://claude.com/claude-code)) under my direction. Every decision that matters is made, reviewed and signed off by me.

### Division of responsibilities

| I own | The AI agent does |
|---|---|
| Interpreting the requirements and deciding scope | Writing code to the decisions I've made |
| Architecture: structure, boundaries, data flow | Boilerplate, wiring and repetitive work |
| Library and tooling choices, and their trade-offs | Drafting docs and comments for my review |
| Design: theme, tokens, screens and UX | Researching options when I ask for them |
| Code review and final sign-off on every change | Making the changes I ask for in review |

### Workflow

1. **Decide first, then build.** Each significant decision is written down with its reasoning before code is written, so the "why" lives in this repo.
2. **Small, reviewed steps.** The agent works in small increments. I review each change before it's committed, and reject or redirect anything that doesn't meet the bar.
3. **Attributed history.** Commits made with the agent carry a `Co-Authored-By` trailer, so the git history shows how the work was done.
4. **Same quality gates.** AI-written code passes the same required check and review as any other code.

### Why I work this way

- **The reasoning is inspectable.** Each decision is recorded with the options considered and why they were rejected, so a reviewer can judge the choices, not only the code.
- **No change skips review.** Every change goes through a pull request, the required check and my review, whoever wrote it.
- **AI involvement is visible.** The `Co-Authored-By` trailers and each PR's *Decisions* section show what the agent wrote and decided.

## Releases and updates

Pushing a `v<version>` tag to `main` starts the release. For each platform, EAS compares the app's fingerprint, a hash of everything that affects the native app, with existing builds:

- **Same fingerprint:** only JavaScript or assets changed, so the release ships as an over-the-air update. Installed apps download it on their next launch and run it on the one after.
- **New fingerprint:** native code changed, so EAS makes a new build. A new iOS build reaches TestFlight with that version's [CHANGELOG.md](CHANGELOG.md) section as its "What to Test" notes; a new APK is attached to a GitHub Release, which the Android install link serves.

I chose this so fixes reach testers in minutes, without a build or Apple's review, and so an update never reaches a build whose native code can't run it. Full specification: [Build or over-the-air update](docs/WORKFLOW.md#build-or-over-the-air-update-the-fingerprint).

## Development workflow

Full specification: **[docs/WORKFLOW.md](docs/WORKFLOW.md)**

- **Gitflow:** `main` holds releases, `develop` is the default integration branch, and work happens on `feature/*`, `release/*` and `hotfix/*` branches.
- **Protected branches:** `main` and `develop` accept changes only through pull requests. Force pushes and deletion are blocked.
- **Pull requests:** small, one change each, described with a template that records the decisions made. The required **Checks** job runs formatting, lint, typecheck, the tokens check and Jest, so everything merged is formatted the same way whatever editor wrote it; Git hooks run the same checks locally. Features are squashed into `develop`; releases and hotfixes merge with merge commits.
- **Review:** I review every PR and merge it myself. GitHub doesn't allow approving your own PR, so I merge with an admin override that works only through a PR.
- **Releases on tags only:** nothing builds or ships on a plain branch push ([Releases and updates](#releases-and-updates)).
- **Changelog:** each PR that changes something testers can see adds a line to [CHANGELOG.md](CHANGELOG.md) under Unreleased.

## Follow-ups

Improvements I'd make next, and known limits worth fixing: [docs/FOLLOW-UPS.md](docs/FOLLOW-UPS.md).

## License

[MIT](LICENSE)
