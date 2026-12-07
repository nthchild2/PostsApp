# PostsApp

A React Native (Expo) app that lists posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com), shows each post's comments, and supports search, favorites and filtering.

**Docs site:** [nthchild2.github.io/PostsApp](https://nthchild2.github.io/PostsApp/), the decisions and guidelines below as a browsable site, built from these files on every merge to `develop`. <!-- repo-only -->

## Install

No Expo Go: both are standalone builds made by EAS from a release tag. Once installed, the app keeps itself up to date: later releases that don't change native code arrive as over-the-air updates, so there's nothing to reinstall ([Releases and updates](#releases-and-updates)).

| Platform | Link | How |
|---|---|---|
| iOS | [TestFlight public link](https://testflight.apple.com/join/RUn31SMz) | Open it on an iPhone, install TestFlight if asked, then install PostsApp. |
| Android | [Download the APK](https://github.com/nthchild2/PostsApp/releases/latest/download/PostsApp.apk) | Open it on an Android phone and allow installing from your browser when asked. |

Both links always install the newest build, so they never need updating: every TestFlight build joins the same public group, and every new APK is attached to the newest [GitHub Release](https://github.com/nthchild2/PostsApp/releases), which the Android link downloads from.

## What it does

- **Feed:** every post with its title, body and comment count, loaded 10 at a time as you scroll.
- **Search:** searches posts on the server as you type (debounced), with skeletons while each search loads.
- **Favorites:** a heart on every post. The Favorites screen in the drawer is the filter: it lists only favourited posts, and works offline once the Feed has loaded. Favorites are saved on the device.
- **Post details:** the full post and its comments.
- **Every state is designed:** loading skeletons, errors with retry, empty results and offline.
- **Light and dark mode**, following the system or chosen in the drawer.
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

You need Node 22, and Xcode (iOS) or Android Studio (Android), because the app runs as a native build rather than in Expo Go.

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
npm test
```

`npm install` also sets up Git hooks: each commit formats and lints its staged files, and each push runs the typecheck and tests ([WORKFLOW §5](docs/WORKFLOW.md#git-hooks)).

## Architecture

Full decisions and the options I rejected: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**. The rules for writing code live next to it: [components](src/components/GUIDELINES.md) and [screens](src/screens/GUIDELINES.md).

**This app vs reusable code.** `src/app/` and `src/screens/` are this app. Everything else in `src/` knows nothing about posts screens or navigation and could be lifted into another app.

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

**Navigation.** A root stack holds a drawer with Feed, Favorites and a gallery of the shared components. Post details sits in the root stack, pushed over the drawer, because both sections open it: one route and one URL per post.

**Layers: client → service → screen → components.** Each knows only the one below it.

- The **client** makes HTTP requests and turns every failure into one `AppError` with a `kind` (`offline`, `timeout`, `notFound`, `server`, `unknown`), so a screen knows which state to show.
- A **service** speaks to one API. It receives the client instead of importing it, so a test can hand it a fake.
- **Screens** orchestrate: they read route params and stores, fetch through query definitions, handle navigation and render every state. When a screen's logic grows, it moves into a view-model hook (`useFeedScreen`), not before.
- **Components** are dumb by default: they get data and `onX` handlers passed in.

**Server state** lives in TanStack Query. Screens pass the service's query definitions (`postsQueries.list`, `detail`, `byIds`, `allComments`) to TanStack's hooks and never write a query key, so screens showing the same data share one cache. All comments are fetched once and counted per post, so the whole app makes a single comments request. Opening a post or the Favorites screen reuses posts already in the cache.

**Client state** lives in Zustand stores, persisted with AsyncStorage: favorites and the chosen theme mode.

**Theming.** Colours, type, spacing and radii are W3C design tokens, compiled into typed themes. Components read them through `createStyles`, so nothing hard-codes a colour. Details: [docs/THEMING.md](docs/THEMING.md).

## Decisions I made

Each significant decision was written up before it was built: the options, the trade-offs and the one I picked. The full records are in the repo, in [`docs/`](docs/) and [`docs/superpowers/specs/`](https://github.com/nthchild2/PostsApp/tree/develop/docs/superpowers/specs). Specs quote the words I approved them with.

| Area | My decision | Record |
|---|---|---|
| Code structure | App-specific code in `src/app` and `src/screens`; everything else reusable | [Architecture §1](docs/ARCHITECTURE.md#1-this-app-vs-reusable-code-decided) |
| Navigation | Post details in the root stack, not duplicated per section | [Architecture §2](docs/ARCHITECTURE.md#2-navigation-structure-decided) |
| Data layer | Query definitions next to the service, no custom hook layer ("the middle ground") | [API layer spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-06-api-layer-design.md) |
| Screens | Screens orchestrate; view-model hooks only when complexity pays for them | [Architecture §5](docs/ARCHITECTURE.md#5-screens-orchestrate-decided) |
| Required libraries | Each confined to one layer, so any can be dropped later | [Below](#required-libraries-i-wouldnt-have-chosen) |
| Favorites | A persisted Zustand store of ids; the Favorites screen is the filter | [Favorites store spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-06-favorites-store-design.md), [Feed and Favorites spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-07-feed-and-favorites-design.md) |
| Components | Defaults, not locks: callers can override any default; components move to the nearest common parent | [Component guidelines](src/components/GUIDELINES.md) |
| Visual language | Brutal-Glass: brick-shadowed cards for things you tap, glass for chrome | [Theming](docs/THEMING.md), [Post card spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-06-post-card-design.md) |
| Post details | A glass panel over the mesh background (option C of three) | [Post details spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-06-post-details-glass-design.md) |
| Loading | Delayed skeletons; each search clears the list and shows skeletons | [Post details spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-07-post-details-design.md) |
| App icon | The brick post card (option A of three) | [App icon spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-07-app-icon-design.md) |
| Process | Gitflow, protected branches, builds on release tags only | [docs/WORKFLOW.md](docs/WORKFLOW.md) |
| Releases | Each tag ships a new build or an over-the-air update, chosen by the fingerprint; TestFlight notes come from `CHANGELOG.md` | [WORKFLOW §6](docs/WORKFLOW.md#6-builds-updates-and-distribution-in-place), [Release spec](https://github.com/nthchild2/PostsApp/blob/develop/docs/superpowers/specs/2026-12-07-release-notes-and-ota-updates-design.md) |

## Tests

There are no tests yet, and that's deliberate. Jest and React Native Testing Library are installed (`npm test`), but I'd rather decide what is worth testing, at which layer and why, than let the agent generate a suite that pins implementation details and adds noise to every change.

The code is built to be tested when that decision is made:

- Services receive their client, so they can be tested against a fake with no network mocking.
- Query definitions are plain objects, testable without rendering.
- Screen logic moves into view-model hooks once it's complex enough to need testing.

`npm test` runs in the required check on every PR ([WORKFLOW §5](docs/WORKFLOW.md#what-github-enforces)).

## How this app is built: AI-assisted engineering

The assignment asks to see *my* craft and thinking, not an agent's. I take that seriously, and I want to be upfront about how I work.

In 2026, writing every line by hand is no longer the best use of an engineer's time. So the code in this repository is written by an AI coding agent ([Claude Code](https://claude.com/claude-code)). **The engineering is mine.** Every decision that matters is made, reviewed and signed off by me.

### Division of responsibilities

| I own | The AI agent does |
|---|---|
| Interpreting the requirements and deciding scope | Writing code to the decisions I've made |
| Architecture: structure, boundaries, data flow | Boilerplate, wiring and repetitive work |
| Library and tooling choices, and their trade-offs | Drafting tests, docs and comments for my review |
| Design: theme, tokens, screens and UX | Researching options when I ask for them |
| Code review and final sign-off on every change | Making the changes I ask for in review |

### Workflow

1. **Decide first, then build.** Each significant decision is written down with its reasoning *before* code is written. The "why" is meant to live in this repo, not in a chat log.
2. **Small, reviewed steps.** The agent works in small increments. I review each change before it's committed, and I reject or redirect anything that doesn't meet the bar.
3. **Honest history.** Commits made with the agent carry a `Co-Authored-By` trailer, so the git history shows exactly how the work was done.
4. **Quality gates apply to everyone.** AI-written code gets the same treatment as human-written code: types, linting and review.

**See it for yourself:** the [Claude Code session this app is being built in](https://claude.ai/code/cshk_013gNYxyiKjh7LwDtcfwhBxK7QRjb9RtnZVsxQbCQWwSHs) shows every decision, question and review as it happened.

### Why work this way

- **The judgment is what's being evaluated.** Choosing the right architecture, rejecting the wrong abstraction and knowing when something is "done" are the skills that matter. Typing speed isn't one of them.
- **It's how modern teams ship.** Directing and reviewing AI-written code well is now a core tech-lead skill. This project shows that skill directly.
- **Transparency beats pretending.** Hiding AI involvement would make the work harder to trust. Showing it makes the decisions easy to inspect.

## Releases and updates

Full specification: **[docs/WORKFLOW.md §6](docs/WORKFLOW.md#6-builds-updates-and-distribution-in-place)**. What changed in each release: **[CHANGELOG.md](CHANGELOG.md)**.

A release starts when a `v<version>` tag is pushed to `main`. EAS Workflows then decides, separately for iOS and Android, whether the release needs a new build or can ship as an over-the-air update:

- **The fingerprint decides.** Expo computes a hash of everything that affects the native app: native modules, config plugins and the native settings in `app.json`. It's also the app's runtime version, so an update only ever reaches builds whose native code can run it.
- **Same fingerprint as an existing build: over-the-air update.** Only JavaScript or assets changed, so the release is published with [EAS Update](https://docs.expo.dev/eas-update/introduction/) to the `production` channel. Installed apps download it on their next launch and run it on the launch after. No store upload, no Apple review.
- **New fingerprint: new build.** Native code changed, so EAS builds the app. The iOS build is uploaded to App Store Connect, and a second workflow adds it to the TestFlight group with that version's [CHANGELOG.md](CHANGELOG.md) section as the "What to Test" notes, then sends it to Beta App Review. The Android build is a new APK, attached to a GitHub Release for the tag, so the README's download link serves it from then on.

Why it's built this way:
- **Fixes reach testers in minutes,** without waiting for a build or Apple's review.
- **An update can't crash an older build,** because the fingerprint keeps native changes away from builds that can't run them, without anyone remembering to bump a version.
- **It runs on Expo's free plan.** The free plan's TestFlight job only accepts builds already in App Store Connect, so uploading and distributing are two workflows linked by App Store Connect's upload event.
- **Testers read notes written for them.** Each PR that changes something visible adds a line to the changelog, and the release turns those lines into the TestFlight notes.

## Development workflow

Full specification: **[docs/WORKFLOW.md](docs/WORKFLOW.md)**

- **Gitflow:** `main` holds releases, `develop` is the default integration branch, and work happens on `feature/*`, `release/*` and `hotfix/*` branches.
- **Protected branches:** `main` and `develop` accept changes only through pull requests. Force pushes and deletion are blocked.
- **Pull requests:** small, one change each, described with a template that records the decisions made. A required check runs formatting, lint, typecheck, the tokens check and the unit tests, so everything merged is formatted the same way whatever editor wrote it. Git hooks run the same checks locally. Features are squashed into `develop`; releases and hotfixes merge with merge commits.
- **Review:** I review every PR and merge it myself. GitHub doesn't allow approving your own PR, so I merge with an admin override that works only through a PR.
- **Releases on tags only:** pushing a `v<version>` tag ships a new build or an over-the-air update ([Releases and updates](#releases-and-updates)). Nothing builds or ships on a plain branch push.
- **Changelog:** each PR that changes something testers can see adds a line to [CHANGELOG.md](CHANGELOG.md) under Unreleased.
- **Install by link, no Expo Go:** a TestFlight public link on iOS and an APK on the newest GitHub Release on Android, both links that never change ([Install](#install)). The spec also outlines how the Android side would move to Google Play for a store release.

## Required libraries I wouldn't have chosen

The assignment requires **Axios** for networking, **TanStack Query** for server state and **Zustand** for client state. I use them because they're required. Left to me, I wouldn't have picked them, because they overlap a lot:

- **Axios and TanStack Query.** TanStack's `QueryClient` sounds like an HTTP client but never makes a request: it caches whatever a function you hand it returns. React Native's built-in `fetch` could be that function, so Axios adds a dependency for a few conveniences (timeouts, interceptors, errors on 4xx/5xx) that take a few lines with `fetch`.
- **TanStack Query and Zustand.** Both are stores the UI reads and re-renders from. The app ends up with two, split by where the data came from: the server (TanStack) or the user (Zustand).
- **TanStack Query and the layers.** It has to sit between screens and data, so either screens import it or the app adds a layer of data hooks to hide it. I let screens import it, which leaks a caching detail into screens.

To limit the cost, each one is confined to one layer: Axios to `src/client/`, TanStack to the posts query definitions and the screens' hook calls, and Zustand to its stores. Dropping any of them later touches only its layer. Details: [docs/ARCHITECTURE.md §4](docs/ARCHITECTURE.md#server-data-decided).

## Design

- **[docs/UX.md](docs/UX.md):** screens, navigation and interaction decisions, with links to the wireframes.
- **[docs/THEMING.md](docs/THEMING.md):** interchangeable themes. Tokens are written in the W3C design-tokens format and compiled into typed themes; light and dark are modes within a theme.
- **Token build:** [`dtcg-react-native`](https://github.com/nthchild2/dtcg-react-native#readme), a dev dependency. Metro builds the themes when it starts and whenever a token file changes, so there's no command to run. `npm run tokens:check` fails if the committed output is stale.
