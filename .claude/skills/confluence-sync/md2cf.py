"""Convert this repo's markdown docs to Confluence page HTML (subset: headings, lists,
tables, fenced code, blockquotes, hr, inline code/bold/italic/links)."""
import html, json, os, re, sys

REPO = 'https://github.com/nthchild2/PostsApp/blob/develop/'


def gh_slug(text):
    t = re.sub(r'[`*_]', '', text).strip().lower()
    t = re.sub(r'[^\w\s-]', '', t)
    return t.replace(' ', '-')


def cf_anchor(text):
    return re.sub(r'\s+', '-', re.sub(r'[`*_]', '', text).strip())


def make_inline(src_path, headings):
    def link(m):
        label, target = m.group(1), m.group(2)
        if target.startswith('http'):
            url = target
        elif target.startswith('#'):
            url = '#' + headings.get(target[1:], target[1:])
        else:
            path, _, anchor = target.partition('#')
            full = os.path.normpath(os.path.join(os.path.dirname(src_path), path))
            url = REPO + full + ('#' + anchor if anchor else '')
        return '\x00A' + html.escape(url, quote=True) + '\x00B' + label + '\x00C'

    def inline(text):
        codes = []
        text = re.sub(r'`([^`]+)`', lambda m: codes.append(m.group(1)) or f'\x00K{len(codes)-1}\x00', text)
        text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, text)
        text = html.escape(text, quote=False)
        text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
        text = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', text)
        text = text.replace('\x00A', '<a href="').replace('\x00B', '">').replace('\x00C', '</a>')
        text = re.sub(r'\x00K(\d+)\x00', lambda m: '<code>' + html.escape(codes[int(m.group(1))], quote=False) + '</code>', text)
        return text
    return inline


def convert(src_path, note):
    lines = open(src_path).read().split('\n')
    headings = {}
    for l in lines:
        m = re.match(r'#{2,6} (.*)', l)
        if m:
            headings[gh_slug(m.group(1))] = cf_anchor(m.group(1))
    inline = make_inline(src_path, headings)
    out, i, title = [note], 0, None

    def list_block(i):
        """Parse a (possibly nested) list starting at line i."""
        items, base = [], None
        while i < len(lines):
            m = re.match(r'^(\s*)([-*]|\d+\.) (.*)', lines[i])
            if not m:
                if lines[i].strip() == '' or base is None:
                    break
                if len(lines[i]) - len(lines[i].lstrip()) > base:  # continuation line
                    items[-1][1].append(lines[i].strip()); i += 1; continue
                break
            ind = len(m.group(1))
            if base is None:
                base, ordered = ind, m.group(2)[0].isdigit()
            if ind < base:
                break
            if ind > base:
                sub, i = list_block(i)
                items[-1][2].append(sub); continue
            items.append([m.group(3), [], []]); i += 1
        tag = 'ol' if ordered else 'ul'
        body = ''.join('<li><p>' + inline(' '.join([t] + c)) + '</p>' + ''.join(s) + '</li>' for t, c, s in items)
        return f'<{tag}>{body}</{tag}>', i

    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1
        elif l.startswith('```'):
            lang = l[3:].strip() or 'text'
            j = i + 1
            while not lines[j].startswith('```'):
                j += 1
            code = html.escape('\n'.join(lines[i+1:j]), quote=False)
            out.append(f'<pre><code class="language-{lang}">{code}</code></pre>'); i = j + 1
        elif re.match(r'^# ', l):
            title = l[2:].strip(); i += 1
        elif re.match(r'^#{2,6} ', l):
            n = len(l) - len(l.lstrip('#')); n = n - 1  # ## -> h1
            out.append(f'<h{n}>{inline(l[n+1:].strip())}</h{n}>'); i += 1
        elif l.strip() in ('---', '***'):
            out.append('<hr>'); i += 1
        elif l.startswith('>'):
            paras, cur = [], []
            while i < len(lines) and lines[i].startswith('>'):
                t = lines[i][1:].strip()
                if t: cur.append(t)
                elif cur: paras.append(cur); cur = []
                i += 1
            if cur: paras.append(cur)
            out.append('<blockquote>' + ''.join('<p>' + inline(' '.join(p)) + '</p>' for p in paras) + '</blockquote>')
        elif l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-+:?', c) for c in cells):
                    rows.append(cells)
                i += 1
            head = '<tr>' + ''.join(f'<th><p>{inline(c)}</p></th>' for c in rows[0]) + '</tr>'
            body = ''.join('<tr>' + ''.join(f'<td><p>{inline(c)}</p></td>' for c in r) + '</tr>' for r in rows[1:])
            out.append(f'<table><thead>{head}</thead><tbody>{body}</tbody></table>')
        elif re.match(r'^\s*([-*]|\d+\.) ', l):
            block, i = list_block(i); out.append(block)
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r'^(#|```|>|\||\s*([-*]|\d+\.) )', lines[i]):
                para.append(lines[i].strip()); i += 1
            out.append('<p>' + inline(' '.join(para)) + '</p>')
    return title, ''.join(out)


if __name__ == '__main__':
    src, dest = sys.argv[1], sys.argv[2]
    note = ('<div data-type="panel-info"><p>Mirrored from <a href="' + REPO + src + '">' + html.escape(src)
            + '</a> in the PostsApp repo. The repo is the source of truth; links to other docs point there.</p></div>')
    title, body = convert(src, note)
    json.dump({'title': title, 'body': body}, open(dest, 'w'))
    print(title, len(body))
