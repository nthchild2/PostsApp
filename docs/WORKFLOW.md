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

A GitHub ruleset, **"Protect main and develop"**, applies to both long-lived branches:

| Rule | Effect |
|---|---|
| Pull request required | No direct pushes. Every change lands through a PR. |
| 1 approval required | A PR needs an approving review to merge (see §3 for how this works with one developer). |
| Stale approvals dismissed | New commits after an approval reset it, so the reviewed code is the code that merges. |
| Conversations resolved | All review threads must be resolved before merging. |
| No force pushes | History on `main` and `develop` can't be rewritten. |
| No deletion | Neither branch can be deleted. |

**Why protect branches with a single developer:**
- It prevents accidents: no stray pushes, no rewritten history.
- It makes every change go through a PR, where the reasoning is written down and reviewable.

More rules (status checks for lint, typecheck and tests) will be added as the pipeline grows.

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

---

## 5. Builds and distribution (Configured; account setup pending)

**Build service:** [EAS Build](https://docs.expo.dev/build/introduction/) under the `nthchild1` Expo account, project [`@nthchild1/posts-app`](https://expo.dev/accounts/nthchild1/projects/posts-app). The app stays fully managed: `ios/` and `android/` are generated at build time and never committed.

**Trigger: release tags only.** Builds start when a release tag (`v<version>`, e.g. `v1.0.0`) is pushed, via [EAS Workflows](https://docs.expo.dev/eas/workflows/get-started/). Nothing builds on a plain push to a branch.

**Why tags:**
- Store builds are deliberate, reviewed releases, not side effects of a push.
- In Gitflow, a tag marks the moment a release lands on `main`, which is exactly when a build should happen.

**Release flow:**
1. Branch `release/<version>` from `develop`; bump the version and apply final fixes.
2. Merge it into `main` via PR, then tag the merge commit `v<version>`.
3. The tag triggers the EAS workflow: iOS and Android builds.
4. Merge the release branch back into `develop` via PR.

**Distribution: install by link, no Expo Go.**

| Platform | How testers install | Why |
|---|---|---|
| iOS | **TestFlight public link** | The only iOS option where anyone can install from one link. Ad hoc builds need each device registered ahead of time. |
| Android | **EAS internal distribution link** (APK) | Anyone can install from the link; no store or account needed. Play Console testing tracks were considered and rejected for reviewers: each one needs tester sign-up, a Google Group, a hidden setting or a store review (see §6). |

**Versioning:**
- The marketing version stays `1.0.0` while iterating. EAS auto-increments the build number.
- Apple fully reviews only the first TestFlight build of a version. Later builds of the same version are usually approved much faster.
- So the first build goes to TestFlight as soon as the app has a basic working screen, to get the full review out of the way early.

**Configuration (in place):**
- **Identifiers:** iOS bundle ID and Android package name are both `com.nthchild.postsapp`.
- **[`eas.json`](../eas.json):**
  - `production` profile: an iOS store build, with build numbers managed remotely by EAS and auto-incremented.
  - `preview` profile: an Android APK for internal distribution.
- **[`.eas/workflows/release.yml`](../.eas/workflows/release.yml)**, triggered by `v*` tags:
  1. Builds iOS (`production`).
  2. A `testflight` job uploads the build, sends it to Beta App Review and adds it to the external **"Public"** group, whose public link is shared with testers.
  3. In parallel, builds the Android APK (`preview`).

**Still to set up (one-time, needs my Apple and GitHub accounts):**
- Connect the GitHub repo to the Expo project (expo.dev → project settings → GitHub), so tag pushes trigger the workflow.
- Run `eas credentials --platform ios` once, interactively. It creates the distribution certificate, the provisioning profile and the App Store Connect API key that the workflow uses to talk to Apple without a person present.
- Create the app record in App Store Connect and add its `ascAppId` to the `production` submit profile.
- Create the external TestFlight group **"Public"** and turn on its public link.

---

## 6. Follow-up: releasing to Google Play (Not planned for this project)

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

## 7. Future additions

- Required status checks on PRs: lint, typecheck, unit tests.
- A PR workflow (on EAS or GitHub Actions) that runs those checks.
- Tag protection so only release tags from `main` can trigger builds.
