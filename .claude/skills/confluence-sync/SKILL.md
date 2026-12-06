---
name: confluence-sync
description: Keeps the Confluence mirror of this repo's docs in sync. Use this skill whenever a file in docs/ (other than docs/superpowers/), src/components/GUIDELINES.md or src/screens/GUIDELINES.md is created, changed, renamed or deleted, and whenever the user asks to publish, update or check the Confluence docs - even if the request only says "update the architecture doc" or "tweak the guidelines".
---

# Confluence sync

The repo is the source of truth. A Confluence space will mirror its docs, one page per file, and must never drift from it. Once the space exists, a doc change isn't done until its page matches.

**Not set up yet.** The first mirror, on the Obelisk site, was removed: PostsApp's docs go in a space on another Atlassian account. Until it exists, skip the sync and say so. When it's created, fill in below the site and its cloudId, the space key and id, the home page id, and one row per page; then the steps apply as written.

- **Site:** _to be set_
- **Space:** _to be set_. Never write PostsApp docs to the Obelisk site (`obelisk-software.atlassian.net`), which holds unrelated work.
- **Home page:** _to be set_. Its tables list every page, with a one-line summary and the repo file.

## Page map

| Repo file | Page | Page id |
|---|---|---|
| `docs/ARCHITECTURE.md` | Architecture | |
| `docs/UX.md` | User Experience | |
| `docs/THEMING.md` | Theming | |
| `docs/WORKFLOW.md` | Development Workflow | |
| `src/components/GUIDELINES.md` | Component guidelines | |
| `src/screens/GUIDELINES.md` | Screen guidelines | |

`docs/superpowers/` (specs and plans) isn't mirrored.

## Syncing a changed file

1. Convert it: `python3 .claude/skills/confluence-sync/md2cf.py <repo file> <out.json>` (run from the repo root; write the output to a scratch folder). It drops the `#` title, turns the rest into Confluence HTML, adds the "Mirrored from" panel, points links to other repo files at GitHub (`develop`), and maps same-page anchors to Confluence's heading ids.
2. Check the output for leftover markdown (`**`, `](`) outside code. The converter handles headings, lists, tables, fenced code, blockquotes and inline formatting; extend it if a doc uses something else.
3. Replace the page body with the output's `body`, using the Atlassian connector: read the page's draft (`getConfluenceContent`, `draft: true`, `detail: full`) for its snapshot token, then `updateConfluenceContent` with `body.format: html`. Keep the title unless the doc's `#` title changed. Put the commit's reason in `versionMessage`.
4. Read the page back and spot-check a table and a code block.

**New file:** create the page under the home page (`createConfluenceContent`, `parent: { spaceId, parentContentId: <home page id> }`, `contentType: page`), add it to the map above and to the home page's tables. **Deleted or renamed file:** update or remove the page and both lists; ask before deleting a page.

Do the sync in the same task as the doc change, and say in the summary which pages were updated. If the connector isn't available, say so and list the pages that still need syncing; don't call the task done.
