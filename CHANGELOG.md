# Changelog

> Also on the [docs site](https://nthchild2.github.io/PostsApp/CHANGELOG/). <!-- repo-only -->

What changed in each release, written for the people testing the app. TestFlight shows a version's section as its "What to Test" notes (see [docs/WORKFLOW.md §6](docs/WORKFLOW.md#6-builds-updates-and-distribution-in-place)).

- Add an entry under **Unreleased** with each pull request that changes something testers can see.
- On the release branch, rename **Unreleased** to the version number (`## 1.0.1`) and start a new, empty **Unreleased** above it.
- Write for testers: what they'll notice, and what to try.

## Unreleased

- PostsApp can now get fixes over the air: after a release, close and reopen the app to load the latest version, with no reinstall.
- A new launch screen: the PostsApp card on lime while the app opens. It needs the new build, so reinstall from TestFlight or the APK link to see it.

## 1.0.0

- First release: browse posts with their comment counts, search them, favourite them and read each post's comments.
- Try going offline, searching for something that doesn't exist, and switching between light and dark mode in the drawer.
