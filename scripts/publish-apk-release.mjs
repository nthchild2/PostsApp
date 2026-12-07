// Attaches a release's Android APK to the GitHub Release for its tag, so
// https://github.com/<repo>/releases/latest/download/PostsApp.apk always serves the newest APK.
// Run by release.yml's `publish_apk` job after an Android build. See docs/WORKFLOW.md §6.
//
// Environment:
//   BUILD_ID              The EAS build whose APK to attach.
//   TAG                   The release tag, e.g. v1.0.1.
//   REPO                  owner/name on GitHub.
//   GITHUB_RELEASE_TOKEN  A fine-grained token for REPO with "Contents: read and write".
//
// Safe to rerun: it reuses the tag's release and replaces the APK.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const ASSET_NAME = 'PostsApp.apk';
const { BUILD_ID, TAG, REPO, GITHUB_RELEASE_TOKEN } = process.env;

for (const [name, value] of Object.entries({ BUILD_ID, TAG, REPO, GITHUB_RELEASE_TOKEN })) {
  if (!value) throw new Error(`${name} is not set.`);
}

const version = TAG.replace(/^v/, '');
const api = `https://api.github.com/repos/${REPO}`;
const headers = {
  Authorization: `Bearer ${GITHUB_RELEASE_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

async function github(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
  if (!response.ok && response.status !== 404) {
    throw new Error(`${options.method ?? 'GET'} ${url} failed: ${response.status} ${await response.text()}`);
  }
  return response;
}

/** This version's section of CHANGELOG.md, the same notes TestFlight testers get. */
function releaseNotes() {
  const lines = readFileSync('CHANGELOG.md', 'utf8').split('\n');
  const start = lines.indexOf(`## ${version}`);
  if (start === -1) return `PostsApp ${version}. CHANGELOG.md has no notes for this version.`;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

// 1. Download the APK from EAS.
const build = JSON.parse(execFileSync('eas', ['build:view', BUILD_ID, '--json'], { encoding: 'utf8' }));
const apkUrl = build.artifacts?.buildUrl;
if (!apkUrl) throw new Error(`Build ${BUILD_ID} has no artifact.`);
const apkResponse = await fetch(apkUrl);
if (!apkResponse.ok) throw new Error(`Downloading ${apkUrl} failed: ${apkResponse.status}`);
const apk = Buffer.from(await apkResponse.arrayBuffer());
console.log(`Downloaded ${apkUrl} (${apk.length} bytes).`);

// 2. Find or create the tag's release, marked as the latest one.
let release = await github(`${api}/releases/tags/${TAG}`).then((r) => (r.ok ? r.json() : undefined));
if (!release) {
  release = await github(`${api}/releases`, {
    method: 'POST',
    body: JSON.stringify({ tag_name: TAG, name: `PostsApp ${version}`, body: releaseNotes(), make_latest: 'true' }),
  }).then((r) => r.json());
  console.log(`Created release ${release.html_url}.`);
}

// 3. Replace the APK if a rerun already attached one, then upload it.
const existing = release.assets.find((asset) => asset.name === ASSET_NAME);
if (existing) await github(`${api}/releases/assets/${existing.id}`, { method: 'DELETE' });

const uploadUrl = release.upload_url.replace(/\{.*\}$/, '');
const uploaded = await github(`${uploadUrl}?name=${ASSET_NAME}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/vnd.android.package-archive' },
  body: apk,
}).then((r) => r.json());
console.log(`Uploaded ${uploaded.browser_download_url}.`);
