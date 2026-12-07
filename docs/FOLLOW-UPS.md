# Follow-ups

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/FOLLOW-UPS/). <!-- repo-only -->

Improvements and next steps the project's design leaves room for, grouped by area. Each links to the doc that describes the part it would change.

## Testing

- **Implement the test suite.** Write the tests to the design in [TESTING.md](TESTING.md), in three pull requests: the logic layers (client, service, queries, cache rules and favorites store, with the shared `test/` folder); the view-model hooks and the three screen tests; the component specs. The first one removes `passWithNoTests` from `jest.config.js`, so a run that finds no tests fails.
- **End-to-end tests on a device.** Maestro flows against the real API would cover what the unit suite can't, such as the client's `id=1&id=3` query-string format that Favorites depends on ([TESTING.md, Limits](TESTING.md#limits)).

## Releases and distribution

- **Google Play.** If the app were headed to the Play Store, the Android side would mirror the iOS pipeline ([WORKFLOW §6](WORKFLOW.md#6-builds-updates-and-distribution)):
  - **One-time setup:** the Play Console app with the same package name and its store requirements (listing, content rating, privacy policy, data safety, target audience); a Google Cloud service account with Play Console access, its JSON key stored in EAS as a credential; the first AAB uploaded by hand, since the Play API can't create an app's first release. Newer personal accounts also need a closed test with at least 12 testers for 14 days before production access.
  - **Pipeline:** a build profile that produces an AAB; a submit profile for the internal track; an EAS Submit job in `release.yml` after the Android build.
- **Auto-increment Android version codes.** The `preview` profile in `eas.json` has no `autoIncrement`, so every APK keeps the same version code. Adding it makes each APK distinguishable, and Play requires it ([WORKFLOW §6](WORKFLOW.md#6-builds-updates-and-distribution)).
- **Tag protection.** Any `v*` tag pushed by someone with write access starts `release.yml`. A tag ruleset would limit releases to tags on `main`.

## Process

- **Merge queue if the team grows.** GitHub's merge queue removes the manual "Update branch" step that the up-to-date rule causes. It needs the repository to move to an organization ([WORKFLOW §5](WORKFLOW.md#5-pull-requests)).

## Theming and UX

- **Theme picker.** Let the user choose a theme in the drawer. The theme store already holds a `themeId`; the picker becomes useful once a second theme exists ([THEMING.md](THEMING.md), [UX §2](UX.md#2-navigation-side-drawer)).
- **Settings and About.** A settings screen could offer a "Follow system" appearance option (the store already defaults to `system`), and an About screen with the app and license details ([UX §2](UX.md#2-navigation-side-drawer)).
- **Grow the semantic contract when a screen needs it.** Add Brutal-Glass's `display` font (Bricolage Grotesque), display sizes, hover and pressed states, and status colors when a screen first uses them ([THEMING.md](THEMING.md#the-semantic-contract)).
- **DTCG Resolver document.** Replace the minimal `theme.json` manifest with a Resolver Module document once Style Dictionary supports it ([THEMING.md](THEMING.md#4-writing-tokens-the-w3c-format)).
