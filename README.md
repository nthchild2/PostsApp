# Posts App

A React Native (Expo) app that lists posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com), shows each post's comments, and supports search, favorites and filtering.

> This README is a work in progress. Architecture, setup and design sections will be added as the project takes shape.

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

### Why work this way

- **The judgment is what's being evaluated.** Choosing the right architecture, rejecting the wrong abstraction and knowing when something is "done" are the skills that matter. Typing speed isn't one of them.
- **It's how modern teams ship.** Directing and reviewing AI-written code well is now a core tech-lead skill. This project shows that skill directly.
- **Transparency beats pretending.** Hiding AI involvement would make the work harder to trust. Showing it makes the decisions easy to inspect.
