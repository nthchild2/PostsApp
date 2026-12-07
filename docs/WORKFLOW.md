# Development Workflow

> Also on the [docs site](https://nthchild2.github.io/PostsApp/docs/WORKFLOW/). <!-- repo-only -->

How code moves from an idea to a build in a reviewer's hands. Each section records the decision and the reasoning behind it.

> Status markers: **In place** = configured and working. **Planned** = decided, not yet set up.

---

## 1. Branching model: Gitflow (In place)

| Branch | Purpose | Created from | Merges into |
|---|---|---|---|
| `main` | Released code only. Every commit on `main` is a tagged release. | n/a | n/a |
| `develop` | Integration branch; the next release takes shape here. **Default branch.** | `main` | n/a |
| `feature/<name>` | One feature or change. | `develop` | `develop` |
| `release/<version>` | Stabilizing a release: version bump, final fixes, no new features. | `develop` | `main` **and** `develop` |
| `hotfix/<version>` | Urgent fix to a released version. | `main` | `main` **and** `develop` |

**Why Gitflow:**
- Releases are explicit events, separate from everyday integration.
- That maps cleanly onto store builds, where every release goes through Apple's review.
- `main` always reflects what testers can actually install.

**Why `develop` is the default branch:** new pull requests target it automatically, and the repo shows the latest integrated work.

---

## 2. Branch protection (In place)

Two GitHub rulesets, **"Protect develop"** and **"Protect main"**, apply the same rules to each long-lived branch. They differ only in how a pull request may merge:

| Rule | Effect |
|---|---|
| Pull request required | No direct pushes. Every change lands through a PR. |
| 1 approval required | A PR needs an approving review to merge (see §3 for how this works with one developer). |
| Stale approvals dismissed | New commits after an approval reset it, so the reviewed code is the code that merges. |
| Conversations resolved | All review threads must be resolved before merging. |
| Required check: **Checks** (formatting, lint, typecheck, tokens, tests) | The [Checks workflow](../.github/workflows/checks.yml) must pass before a PR can merge (see §5). |
| Allowed merge methods | `develop`: squash, or a merge commit. `main`: a merge commit only (see §5). |
| No force pushes | History on `main` and `develop` can't be rewritten. |
| No deletion | Neither branch can be deleted. |

**Why protect branches with a single developer:**
- It prevents accidents: no stray pushes, no rewritten history.
- It makes every change go through a PR, where the reasoning is written down and reviewable.

**Why two rulesets:** a ruleset sets one list of allowed merge methods for every branch it targets, and `develop` and `main` need different lists.

---

## 3. Approvals and the AI agent (In place)

Code is written by an AI coding agent and reviewed by me (see the [README](../README.md#how-this-app-is-built-ai-assisted-engineering)). The agent pushes branches and opens PRs **using my GitHub account**.

**The constraint:** GitHub doesn't allow an author to approve their own pull request. Since the PRs come from my account, I can't record a formal approval on them.

**Options considered:**
1. A separate GitHub account for the agent, so I can formally approve its PRs.
2. Keep one account, and let the repository admin (me) merge PRs with an override of the approval requirement.

**Decision: option 2.**
- The ruleset lets the admin role bypass the approval requirement **only when merging a pull request** (bypass mode: "pull request").
- Direct pushes stay blocked for everyone, including me.
- My review happens on the PR itself, through review comments, requested changes and resolved threads, before I merge with the override.

**Why:** It keeps the setup simple for a one-person project while preserving what matters: every change goes through a PR, and nothing merges without me. Option 1 adds a second account and token to manage for little practical gain.

**Trade-off accepted:** my approval isn't recorded as a formal GitHub review. The merge itself, by me, is the sign-off.

---

## 4. Commits (In place)

- Commit messages explain **why**, not just what.
- Commits written with the AI agent carry a `Co-Authored-By` trailer, so the history shows how the work was done.
- A feature PR lands on `develop` as one squash commit, whose message is the PR's description (§5). Branch commits can be as small as the work needs.

---

## 5. Pull requests (In place)

How a change gets from a branch into `develop`. The rules are for whoever writes the change (today the AI agent, later a team) and whoever reviews it. They are written here, and GitHub enforces the ones it can.

### Authors

- **One change per PR, small enough to review in one sitting.** A reviewer who has to hold three changes in their head at once misses things in all three.
- **Branch from `develop`**, named as in §1: `feature/<name>`.
- **Title: plain, imperative, 72 characters or fewer**, such as "Add IconButton". Feature PRs are squashed, so the title becomes the commit title on `develop`. 72 characters is where git tools start cutting titles off.
- **Fill in the [template](../.github/pull_request_template.md).** The description becomes the squash commit's message, so it's written for someone reading the history a year from now, not just for today's reviewer.
- **Review your own diff first, and wait for the checks to pass** before asking for review. A reviewer's time goes on judgment, not on catching a lint error.
- **Let the hooks run.** `npm install` sets up the Git hooks below; they catch most check failures before a push.
- **Say when the agent wrote it.** List the agent's decisions under *Decisions*, so the reviewer can judge the choices and not only the code. End the description with the `Co-Authored-By` trailer: the squash commit takes its message from the description, so that's how the trailer reaches `develop` (see §4).

### The template

GitHub fills in every new PR's description from [`.github/pull_request_template.md`](../.github/pull_request_template.md). A section that doesn't apply gets deleted.

| Section | Why it's there |
|---|---|
| What and why | The reason for the change, in a line or two, with a link to its spec. |
| Changes | Where to look, so the reviewer can find their way around the diff. |
| Decisions | Each choice made along the way, and what it costs if it's wrong. This is where the reviewer's judgment counts most. |
| How to check it | Steps to try it, with screenshots or a recording for UI. Reading a diff doesn't show how something looks or feels. |
| Known gaps and follow-ups | What's left out on purpose, so a gap reads as a decision and not a mistake. |
| Checklist | The few things that are easy to forget: checks, docs, guidelines, secrets, AI involvement. |

### Reviewers

- **Label each comment as blocking or non-blocking**, by starting it with `Blocking:` or `Non-blocking:`. The author then knows what has to change before the merge and what's only a suggestion.
- **Whoever opened a thread resolves it.** The author replies or pushes a fix, and the reviewer resolves the thread once satisfied. Every thread must be resolved before merging (§2), so a resolved thread means the reviewer agreed.
- How approval and merging work with one developer: §3.

### Merging

| From → into | Method | Why |
|---|---|---|
| `feature/*` → `develop` | **Squash** | One commit per change. Work-in-progress commits disappear, and `develop`'s history reads as a list of PRs, each easy to revert on its own. |
| `release/*` and `hotfix/*` → `main` and `develop` | **Merge commit** | Keeps one shared history between `main` and `develop`. Squashing a release would give `main` new commits that `develop` never had, and the next merge between them would conflict. |

- **Rebase merging is turned off.** It rewrites each commit, so the commits on `develop` no longer match the ones that were reviewed, and it adds nothing that squashing doesn't already give.
- **Squash commits take the PR's title and description.** That's why the title and description rules above matter.
- **GitHub can't make feature PRs squash.** A ruleset allows the same merge methods for every PR into its branch, and `develop` has to allow merge commits for release and hotfix branches. So a feature PR can still be merged with a merge commit by mistake, as #11 was. Whoever merges picks **Squash and merge** from the merge button's dropdown; the button remembers the last method used, so it only needs choosing once. A feature merged with a merge commit loses nothing (its commits and their trailers stay in the history), but `develop` gets its work-in-progress commits.
- **Branches are deleted after merging.** Old branches pile up and hide the work that's still open. A deleted branch can be restored from its PR page.

### What GitHub enforces

| Setting | Where | Value |
|---|---|---|
| PR rules, approvals and threads | Rulesets "Protect develop" and "Protect main" | As in §2. |
| Required check | Both rulesets | **Checks**, reported by GitHub Actions. The PR must be up to date with its target branch. |
| Merge methods | Both rulesets | `develop`: squash and merge commit. `main`: merge commit. |
| Squash commit title and message | Repository settings | The PR's title and description. |
| Rebase merging | Repository settings | Off. |
| Delete branch after merge | Repository settings | On. |

**How the check works:** the [Checks workflow](../.github/workflows/checks.yml) runs on every PR into `develop` or `main`. It installs dependencies with `npm ci`, then runs, in order:

1. `npm run format:check`: every file is formatted by Prettier.
2. `npm run lint`: ESLint with Expo's config.
3. `npm run typecheck`: TypeScript, strict.
4. `npm run tokens:check`: fails if the generated themes are out of date with the token files.
5. `npx jest --ci`: the unit tests.

- **It runs on every PR, whatever the PR touches.** A required check that never runs leaves the PR waiting forever. That's also why the [docs workflow](../.github/workflows/docs.yml) is not required: it only runs when docs change.
- **Its job name, "Checks", is the check's name.** The rulesets require the check by name, so renaming the job means updating both rulesets at once, or every PR waits for a check that never reports. A generic name means adding a step never needs a rename.
- **A PR must be up to date with its target branch to merge.** Two PRs can each pass on their own and still break `develop` together. For example, one renames a function and the other, branched earlier, adds a call to the old name. Neither conflicts with the other, so without this rule both would merge and `develop` would fail typecheck. With it, once the first merges, the second shows an "Update branch" button; updating brings in the first PR's changes and reruns the check on both together.
  - **The cost:** each merge makes every other open PR update and rerun the check, about a minute each. With one developer and PRs landing one at a time, that's close to nothing.
  - **If the team grows:** GitHub's merge queue does the same job without the manual updates, but it needs the repo to belong to an organization.

**Written but not enforced:** PR size, the title format, using the template, labelling comments, noting AI involvement and squashing feature PRs. The reviewer checks these, and whoever merges picks the merge method.

### Formatting and linting

- **[Prettier](https://prettier.io/) formats; [ESLint](https://eslint.org/) finds bugs.** ESLint runs Expo's config (`eslint-config-expo`, what `expo lint` runs), which covers React, the rules of hooks, imports and Expo specifics, plus the project's import rules. `eslint-config-prettier` turns off every ESLint rule about style, so the two never disagree.
- **Prettier's settings match the code written before it:** single quotes, lines up to 120 characters ([`.prettierrc.json`](../.prettierrc.json)). Everything else is Prettier's default, so there's nothing to argue about.
- **Left out of formatting** ([`.prettierignore`](../.prettierignore)): Markdown, which keeps its hand-written compact tables; the token files, which keep the layout of their conversion from the Brutal-Glass design system; the generated themes, which `tokens:check` guards; and generated or third-party files.
- **Format a branch:** `npm run format`. Check it without changing anything: `npm run format:check`.

**Why both a formatter and a check:** whatever editor or settings a developer uses, the code that reaches `develop` and `main` is formatted the same way, so diffs show changes, not whitespace. Biome was considered: one fast tool for both jobs, but weaker coverage of React Native and the rules of hooks than Expo's ESLint config, and a step away from Expo's own tooling.

### Git hooks

[Husky](https://typicode.github.io/husky/) installs Git hooks when `npm install` runs (the `prepare` script):

| Hook | Runs | Why |
|---|---|---|
| Before each commit ([`.husky/pre-commit`](../.husky/pre-commit)) | [lint-staged](https://github.com/lint-staged/lint-staged): Prettier, then `eslint --fix`, on the staged files only | Fast enough to never notice, and it formats only what's being committed. lint-staged sets aside unstaged changes while it works, so a partly staged file isn't committed with the rest. |
| Before each push ([`.husky/pre-push`](../.husky/pre-push)) | `npm run typecheck && npm test` | Slower checks that need the whole project, run once per push rather than per commit. |

**Why the hooks aren't enough on their own:** they can be skipped (`git commit --no-verify`), and they don't run for edits made on GitHub. The required check is the guarantee; the hooks catch problems earlier.

**Why CI doesn't format for you:** a workflow that commits formatting fixes back to a PR branch needs a token that can write to the repo, rewrites the author's branch under them and can trigger itself again. A failing check that says "run `npm run format`" is simpler.

---

## 6. Builds, updates and distribution (In place)

**Build service:** [EAS Build](https://docs.expo.dev/build/introduction/) under the `nthchild1` Expo account, project [`@nthchild1/posts-app`](https://expo.dev/accounts/nthchild1/projects/posts-app). The app stays fully managed: `ios/` and `android/` are generated at build time and never committed.

**Trigger: release tags only.** Everything that reaches testers starts when a release tag (`v<version>`, e.g. `v1.0.1`) is pushed, via [EAS Workflows](https://docs.expo.dev/eas/workflows/get-started/). Nothing builds or ships on a plain push to a branch.

**Why tags:**
- Releases are deliberate and reviewed, not side effects of a push.
- In Gitflow, a tag marks the moment a release lands on `main`, which is exactly when testers should get it.

### Release flow

1. Branch `release/<version>` from `develop`. Bump `version` in `app.json`, and in [`CHANGELOG.md`](../CHANGELOG.md) rename **Unreleased** to the version (`## 1.0.1`) with a new, empty **Unreleased** above it. Apply final fixes.
2. Merge it into `main` via PR, then tag the merge commit `v<version>`.
3. The tag starts `release.yml`. For each platform it ships either a **new build** or an **over-the-air update** (below).
4. A new iOS build is uploaded to App Store Connect, which starts `testflight.yml`: the build joins "External Group" with that version's changelog as its "What to Test" notes, and goes to Beta App Review.
5. A new Android APK is attached to a GitHub Release for the tag, with the same changelog section as its notes. The README's download link always serves the newest one.
6. Merge the release branch back into `develop` via PR.

### Build or over-the-air update: the fingerprint

Not every release needs a new build. A build is the native app: the compiled iOS and Android code, the native modules and their configuration. Most changes only touch the JavaScript bundle and assets that run inside it. Those can be sent to installed apps directly as an **over-the-air (OTA) update** with [EAS Update](https://docs.expo.dev/eas-update/introduction/): no new build, no store upload, no Apple review, and testers get it in minutes.

The risk is sending JavaScript to a build that can't run it, for example code that calls a native module the installed build doesn't have. That crashes the app. **Runtime versions** prevent it: every build is stamped with one, and an update only goes to builds with the same runtime version.

**Our runtime version is the fingerprint** (`"runtimeVersion": { "policy": "fingerprint" }` in `app.json`): a hash that Expo computes from everything that affects the native app, including native dependencies, config plugins and the native parts of `app.json`. It changes exactly when the native app changes, so nobody has to remember to bump it. The `version` field isn't part of it: bumping `1.0.0` to `1.0.1` alone doesn't change the fingerprint.

`release.yml` uses it to choose, separately for each platform:

| Fingerprint of the tagged commit | What `release.yml` does |
|---|---|
| A build with this fingerprint already exists | Only JavaScript or assets changed. Publishes an update to the `production` channel. |
| No build has this fingerprint | Native code changed. Builds the app (and on iOS uploads it to App Store Connect). |

**How testers get an update:** the app checks for one each time it starts. If there is one, it downloads it in the background and runs it **the next time the app starts**. So after a release, testers close and reopen the app once to download it, then once more to run it. A build always starts with the JavaScript it was built with, and replaces it with the newest compatible update once downloaded.

**What testers see:** an update doesn't change the build. TestFlight and Android still show the build's version and number. The drawer shows the version from `app.json` as shipped in the update, so after an OTA release it shows the new version.

**Channels:** both build profiles in `eas.json` (`production` for iOS, `preview` for the Android APK) use the `production` channel, so every installed copy of a release gets the same updates.

**Rolling back a bad update:** republish the previous update group (`npx eas-cli@latest update:republish --group <id>`, IDs from `update:list`), or send installed apps back to the JavaScript inside their build (`npx eas-cli@latest update:roll-back-to-embedded --channel production`). Either way, apps pick it up the same way as an update. A fix then goes out as a normal release.

**Limits:**
- Builds made before EAS Update was added (`1.0.0`, build 1) can't receive updates. The first release after it always makes new builds.
- An update can't change native code, permissions, the app icon or the splash screen. Changing those changes the fingerprint, so the release builds instead.

### "What to Test" notes

TestFlight shows testers a "What to Test" note for each build. They come from [`CHANGELOG.md`](../CHANGELOG.md):
- Each PR that changes something testers can see adds a line under **Unreleased**, written for testers.
- The release branch renames **Unreleased** to the version (step 1 of the release flow).
- When a build's upload completes, `testflight.yml` first runs a small job that reads `CHANGELOG.md` from `main` and takes the section whose heading matches the build's version, which App Store Connect sends with the event. The `testflight` job passes it as the notes.
- If there's no section for the version, the note says so instead of being empty, so a missed step shows up in TestFlight.

**Why `CHANGELOG.md`:** notes generated from PR titles would need no extra step, but PR titles are written for developers ("Add createStyles with params"), not testers. Writing the changelog is a deliberate part of each release, and it doubles as the project's history of user-visible changes.

**Why read it from `main`:** the App Store Connect event doesn't say which commit the build came from. When the upload completes, the release is already merged and tagged on `main`; the merge back into `develop` may not have happened yet.

### Distribution: install by link, no Expo Go

| Platform | How testers install | Why |
|---|---|---|
| iOS | **TestFlight public link** | The only iOS option where anyone can install from one link. Ad hoc builds need each device registered ahead of time. |
| Android | **APK on the newest GitHub Release**: [`releases/latest/download/PostsApp.apk`](https://github.com/nthchild2/PostsApp/releases/latest/download/PostsApp.apk) | Anyone can install from the link; no store or account needed. Play Console testing tracks were considered and rejected for reviewers: each one needs tester sign-up, a Google Group, a hidden setting or a store review (see §7). |

**Why links that never change:** the TestFlight public link belongs to the group, not to a build, so it always offers the newest build. An EAS build's own download link points at that one build and goes stale with the next, so the README would need editing on every Android build. Instead, `release.yml` attaches each new APK to a GitHub Release for its tag, and GitHub's `releases/latest/download/<file>` URL always serves the file from the newest release. A release that ships only as an over-the-air update creates no GitHub Release, so the link stays on the last APK, which is still the one to install.

### Versioning

- The marketing version (`version` in `app.json`) goes up with each release. EAS auto-increments the build number for each new build.
- Apple fully reviews only the first TestFlight build of a version. Later builds of the same version are usually approved much faster.
- So the first build went to TestFlight as soon as the app had a basic working screen, to get the full review out of the way early.

### Configuration

- **Identifiers:** iOS bundle ID and Android package name are both `com.nthchild.postsapp`.
- **[`app.json`](../app.json):** `runtimeVersion` uses the fingerprint policy; `updates.url` points at the project's EAS Update server.
- **Export compliance:** `app.json` sets `ios.config.usesNonExemptEncryption: false` (the app only uses HTTPS), so App Store Connect doesn't hold each build at "Missing Compliance". Build 1 of 1.0.0 predates it, so its compliance question is answered by hand in App Store Connect.
- **[`eas.json`](../eas.json):**
  - `production` profile: the iOS store build, with build numbers managed remotely by EAS and auto-incremented. Channel `production`.
  - `preview` profile: the Android APK for internal distribution. Channel `production`.
  - `production` submit profile: the App Store Connect app (`ascAppId`) that uploads go to.
- **[`.eas/workflows/release.yml`](../.eas/workflows/release.yml)**, started by `v*` tags:
  1. Computes the fingerprint.
  2. For each platform, looks for an existing build with that fingerprint (`get-build`).
  3. Found: publishes an update to the `production` channel, with "Release v<version>" as its message.
  4. Not found: builds. On iOS, a `submit` job uploads the build to App Store Connect. On Android, `publish_apk` runs [`scripts/publish-apk-release.mjs`](../scripts/publish-apk-release.mjs): it downloads the APK from EAS and attaches it as `PostsApp.apk` to the tag's GitHub Release, creating the release (marked latest, with the version's changelog section as its notes) if needed. Rerunning it replaces the APK.
- **[`.eas/workflows/testflight.yml`](../.eas/workflows/testflight.yml)**, started by App Store Connect when an upload completes: reads the version's notes from `CHANGELOG.md`, adds the build to the external **"External Group"** with them, and sends it to Beta App Review.

**Why two workflows:** on Expo's free plan, the `testflight` job can't take an EAS build (`build_id`), only a build already in App Store Connect (`asc_build_id`). So `release.yml` uploads with a plain `submit` job, and App Store Connect's upload event starts `testflight.yml` with the new build's ID. A paid plan would let one `testflight` job do both.

### One-time setup (needs my Apple, Expo and GitHub accounts)

- Done 2026-12-07: `eas credentials --platform ios`, run once interactively. It created the distribution certificate, the App Store provisioning profile and the App Store Connect API key that the workflows use to talk to Apple without a person present.
- Done 2026-12-07: the App Store Connect app record; its `ascAppId` is in the `production` submit profile.
- Done 2026-12-07: the GitHub repo is connected to the Expo project, so tag pushes start the workflow.
- Done 2026-12-07: TestFlight's Test Information (beta description, feedback email, contact details), which external testing and Beta App Review require.
- Done 2026-12-07: the App Store Connect app is connected to the Expo project (expo.dev → posts-app → Project settings → General → Connections), so uploads start `testflight.yml`.
- **To do:** a fine-grained GitHub token for this repo only, with "Contents: read and write", saved in Expo as the secret `GITHUB_RELEASE_TOKEN` in the `production` environment (expo.dev → posts-app → Environment variables). `publish_apk` uses it to create releases and upload APKs. Until it exists, `publish_apk` fails after the Android build; the build itself is unaffected.
- Done 2026-12-07: the external TestFlight group **"External Group"**, with build 1 of `1.0.0` in it and its public link turned on: [testflight.apple.com/join/RUn31SMz](https://testflight.apple.com/join/RUn31SMz).

### What `v1.0.0` taught us

- Apple only offers external groups once the app has a build, so the `v1.0.0` workflow uploaded without a group.
- On Expo's free plan, a `testflight` job can't submit an EAS build (`build_id`); it needs a paid plan or an `asc_build_id`. So the `v1.0.0` build was sent with `npx eas-cli@latest submit -p ios --id <build id> --profile production`, using the API key above. From `v1.0.1` on, the two workflows replace that manual step.
- **Android link:** the APK from the `preview` build of `v1.0.0`, linked from the README's Install section. The next native release makes a new APK with a new link, which replaces it there.

---

## 7. Follow-up: releasing to Google Play (Not planned for this project)

The APK link is the right choice for reviewers. If this app were headed to the Play Store, the Android side would mirror the iOS pipeline.

**Setup (one time):**
1. **Create the app in Play Console** with the same Android package name used by EAS.
2. **Complete the store requirements:** store listing, content rating, privacy policy URL, data safety form and target audience.
3. **Create a Google Cloud service account** with access to the Play Console developer account. Upload its JSON key to EAS as a credential so EAS Submit can publish. The key never goes into the repo.
4. **Upload the first build manually.** The Google Play API can't create an app's first release, so the first app bundle (AAB) goes up through the Play Console UI.
5. **Production access for newer personal accounts:** Google requires a closed test with at least 12 testers for 14 days before production access is granted.

**Pipeline changes:**
- Add a `production` build profile that produces an **app bundle (AAB)** instead of an APK. Play only accepts bundles.
- Add an Android submit profile to `eas.json` targeting the **internal** track first. Builds are promoted to closed, open and production tracks from Play Console after testing.
- Extend the release-tag workflow: after the Android build, an EAS Submit job uploads the bundle to the internal track, just as the iOS job submits to TestFlight.
- Keep the EAS-managed build number auto-increment. Play rejects a bundle whose version code isn't higher than the last one.

**Release path:** release tag → EAS builds iOS and Android → iOS to TestFlight, Android to the Play internal track → promote both to production after testing.

---

## 8. Future additions

- Tag protection so only release tags from `main` can trigger builds.
