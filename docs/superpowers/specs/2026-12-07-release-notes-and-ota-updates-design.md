# Release notes and over-the-air updates

**Status:** approved 2026-12-07 ("Approve both"): `CHANGELOG.md` notes; fingerprint runtime version, one `production` channel, tag-triggered build-or-update. The user asked for both after the gap scan ("TestFlight "What to Test" notes, filled in automatically from the release" and "Over-the-air updates (EAS Update)").

**Why:** TestFlight builds reached testers without notes, and every fix, even a one-line JavaScript change, needed a new build and a new Beta App Review.

## Goals

- Each TestFlight build carries "What to Test" notes for its version, with no manual step in App Store Connect.
- JavaScript-only releases reach installed apps without a new build or Apple review.
- An update never reaches a build that can't run it.
- Everything runs on Expo's free plan and from release tags only, as before.

## Design

### "What to Test" notes

- A `CHANGELOG.md` at the repo root, one `## <version>` section per release and an **Unreleased** section on `develop`, written for testers.
- The release branch renames **Unreleased** to the version.
- `testflight.yml` (started by App Store Connect's upload event) gets a custom job before the `testflight` job: it checks out the repo, reads `CHANGELOG.md` from `origin/main`, and extracts the section whose heading matches the event's `cf_bundle_short_version_string`. The `testflight` job passes it as `changelog`.
- No matching section: the note says so ("PostsApp <version>. CHANGELOG.md has no notes for this version.") rather than being empty.

### Over-the-air updates

- `expo-updates`, with `updates.url` pointing at the project's EAS Update server.
- **Runtime version: the fingerprint policy.** Changes exactly when the native app changes; nobody has to bump it. Checked: bumping `version` in `app.json` doesn't change it.
- **One channel, `production`,** on both build profiles (`production` for iOS, `preview` for the Android APK), since both are the release testers use.
- **`release.yml`, on `v*` tags:** a `fingerprint` job, then per platform a `get-build` for that fingerprint and profile. Found: an `update` job publishes to `production` with "Release <tag>" as the message. Not found: build, and on iOS `submit` to App Store Connect, which starts `testflight.yml`. This is the pattern in Expo's "Deploy to production" example, with our profiles and the free-plan upload.
- Default update behaviour: check on launch, download in the background, run on the next launch.

## Approaches considered

| Decision | Options | Chosen and why |
|---|---|---|
| Source of the notes | `CHANGELOG.md`; PR titles merged since the last tag | `CHANGELOG.md`: PR titles are written for developers, not testers. Writing it is a deliberate release step and doubles as the history. |
| Runtime version | Fingerprint; app version | Fingerprint: the app-version policy crashes old builds if a native change ships without a version bump. |
| When updates ship | Every tag, by fingerprint; a separate hotfix workflow | Every tag: one release flow, and the fingerprint picks build or update without a person deciding. |

## Builder's calls

- `CHANGELOG.md` is read from `main` because the App Store Connect event doesn't say which commit the build came from, and the merge back into `develop` may not have happened when the upload completes.
- The `fingerprint` job uses the `production` environment for both platforms. The project has no EAS environment variables, so the Android `preview` profile's fingerprint is the same.
- Notes and OTA updates ship in one PR: both rewrite the release workflows and WORKFLOW §6, so two PRs would conflict.
- `CHANGELOG.md` is published on the docs site as its own page.

## Limits

- Build 1 of `1.0.0` has no `expo-updates`, so it never receives updates. The first release after this change always builds.
- The custom notes job and the `submit` job haven't run on the free plan yet; the next release tag is their first run.
