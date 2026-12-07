"""Point links to repo files that aren't pages of the site (eas.json, workflows,
source files) at GitHub, so they don't break on the site, and drop lines marked
<!-- repo-only --> (such as each doc's link to the site itself)."""
import posixpath
import re

REPO = 'https://github.com/nthchild2/PostsApp/blob/develop/'
LINK = re.compile(r'\]\((?!https?:|mailto:|#)([^)#\s]+)(#[^)\s]*)?\)')
FENCE = re.compile(r'(^```.*?^```)', re.M | re.S)


def on_page_markdown(markdown, page, config, files):
    markdown = '\n'.join(line for line in markdown.split('\n') if '<!-- repo-only -->' not in line)
    pages = {f.src_uri for f in files}
    base = posixpath.dirname(page.file.src_uri)

    def rewrite(match):
        path, anchor = match.group(1), match.group(2) or ''
        target = posixpath.normpath(posixpath.join(base, path))
        if target in pages:
            return match.group(0)
        return f']({REPO}{target}{anchor})'

    parts = FENCE.split(markdown)
    return ''.join(part if i % 2 else LINK.sub(rewrite, part) for i, part in enumerate(parts))
