# Posts App

A React Native (Expo) app that lists posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com), shows each post's comments, and supports search, favorites and filtering.

> This README is a work in progress. Architecture, setup and design sections will be added as the project takes shape.

**Docs site:** [nthchild2.github.io/PostsApp](https://nthchild2.github.io/PostsApp/), the decisions and guidelines below as a browsable site, built from these files on every merge to `develop`. <!-- repo-only -->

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
4. **Quality gates apply to everyone.** AI-written code gets the same treatment as human-written code: types, linting, tests and review.

**See it for yourself:** the [Claude Code session this app is being built in](https://claude.ai/code/cshk_013gNYxyiKjh7LwDtcfwhBxK7QRjb9RtnZVsxQbCQWwSHs) shows every decision, question and review as it happened.

### Why work this way

- **The judgment is what's being evaluated.** Choosing the right architecture, rejecting the wrong abstraction and knowing when something is "done" are the skills that matter. Typing speed isn't one of them.
- **It's how modern teams ship.** Directing and reviewing AI-written code well is now a core tech-lead skill. This project shows that skill directly.
- **Transparency beats pretending.** Hiding AI involvement would make the work harder to trust. Showing it makes the decisions easy to inspect.

## Development workflow

Full specification: **[docs/WORKFLOW.md](docs/WORKFLOW.md)**

- **Gitflow:** `main` holds releases, `develop` is the default integration branch, and work happens on `feature/*`, `release/*` and `hotfix/*` branches.
- **Protected branches:** `main` and `develop` accept changes only through pull requests. Force pushes and deletion are blocked.
- **Pull requests:** small, one change each, described with a template that records the decisions made. A required check runs lint, typecheck and the tokens check. Features are squashed into `develop`; releases and hotfixes merge with merge commits.
- **Review:** I review every PR and merge it myself. GitHub doesn't allow approving your own PR, so I merge with an admin override that works only through a PR.
- **Builds on release tags only:** pushing a `v<version>` tag triggers EAS builds. Nothing builds on a plain branch push.
- **Install by link, no Expo Go:** a TestFlight public link on iOS and an EAS internal distribution link on Android. The spec also outlines how the Android side would move to Google Play for a store release.

## Design

- **[docs/UX.md](docs/UX.md):** screens, navigation and interaction decisions, with links to the wireframes.
- **[docs/THEMING.md](docs/THEMING.md):** interchangeable themes. Tokens are written in the W3C design-tokens format and compiled into typed themes; light and dark are modes within a theme.
- **Token build:** [`dtcg-react-native`](https://github.com/nthchild2/dtcg-react-native#readme), a dev dependency. Metro builds the themes when it starts and whenever a token file changes, so there's no command to run. `npm run tokens:check` fails if the committed output is stale.
