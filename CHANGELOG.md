# Changelog

> Also on the [docs site](https://nthchild2.github.io/PostsApp/CHANGELOG/). <!-- repo-only -->

What changed in each release, written for the people testing the app. TestFlight shows a version's section as its "What to Test" notes ([how](docs/WORKFLOW.md#what-to-test-notes)).

- Each pull request that changes something testers can see adds an entry under **Unreleased**.
- The release branch renames **Unreleased** to the version number (`## 1.0.1`) and starts a new, empty **Unreleased** above it.
- Entries say what testers will notice and what to try.

## Unreleased

## 1.1.0

- This version is a new build: install it from TestFlight or the APK link.
- A new launch screen: the PostsApp card on lime while the app opens.
- Coming back online reloads whatever failed while offline, with no need to tap **Try again**. Try turning on airplane mode, opening a post, then turning it off.
- Fixes can now arrive without a reinstall. After a release, close and reopen the app to download the update, then close and reopen it once more to run it.

## 1.0.0

- First release: browse posts with their comment counts, search them, favorite them and read each post's comments.
- Try going offline, searching for something that doesn't exist, and switching between light and dark mode in the drawer.
