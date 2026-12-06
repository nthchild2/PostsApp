---
name: confluence-sync
description: Keeps the Confluence mirror of this repo's docs in sync. Use this skill whenever a file in docs/ (other than docs/superpowers/), src/components/GUIDELINES.md or src/screens/GUIDELINES.md is created, changed, renamed or deleted, and whenever the user asks to publish, update or check the Confluence docs - even if the request only says "update the architecture doc" or "tweak the guidelines".
---

# Confluence sync

The repo is the source of truth. The **PostsApp** space on Confluence mirrors its docs, one page per file, and must never drift from it. A doc change isn't done until its page matches.

- **Site:** `obelisk-software.atlassian.net` (cloudId `170399a6-df50-4135-bd98-da78b7df2818`)
- **Space:** PostsApp, key `POSTS`, id `25853954`. It is unrelated to the Dany / YaQuedó docs in the `SD` space; never write there.
- **Home page:** `25854130` ([PostsApp](https://obelisk-software.atlassian.net/wiki/spaces/POSTS/overview)). Its tables list every page, with a one-line summary and the repo file.

## Page map

| Repo file | Page | Page id |
|---|---|---|
| `docs/ARCHITECTURE.md` | Architecture | `25919490` |
| `docs/UX.md` | User Experience | `25952257` |
| `docs/THEMING.md` | Theming | `25985025` |
| `docs/WORKFLOW.md` | Development Workflow | `26017794` |
| `src/components/GUIDELINES.md` | Component guidelines | `26050561` |
| `src/screens/GUIDELINES.md` | Screen guidelines | `26083329` |

`docs/superpowers/` (specs and plans) isn't mirrored.

## Syncing a changed file

1. Convert it: `python3 .claude/skills/confluence-sync/md2cf.py <repo file> <out.json>` (run from the repo root; write the output to a scratch folder). It drops the `#` title, turns the rest into Confluence HTML, adds the "Mirrored from" panel, points links to other repo files at GitHub (`develop`), and maps same-page anchors to Confluence's heading ids.
2. Check the output for leftover markdown (`**`, `](`) outside code. The converter handles headings, lists, tables, fenced code, blockquotes and inline formatting; extend it if a doc uses something else.
3. Replace the page body with the output's `body`, using the Atlassian connector: read the page's draft (`getConfluenceContent`, `draft: true`, `detail: full`) for its snapshot token, then `updateConfluenceContent` with `body.format: html`. Keep the title unless the doc's `#` title changed. Put the commit's reason in `versionMessage`.
4. Read the page back and spot-check a table and a code block.

**New file:** create the page under the home page (`createConfluenceContent`, `parent: { spaceId, parentContentId: "25854130" }`, `contentType: page`), add it to the map above and to the home page's tables. **Deleted or renamed file:** update or remove the page and both lists; ask before deleting a page.

Do the sync in the same task as the doc change, and say in the summary which pages were updated. If the connector isn't available, say so and list the pages that still need syncing; don't call the task done.
