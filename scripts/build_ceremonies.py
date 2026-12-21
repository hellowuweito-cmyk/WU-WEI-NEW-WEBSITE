"""Write one page per tea ceremony.

For every ceremony in content/ceremonies.json this writes
tea-ceremonies/<slug>/index.html from the template tea-ceremonies/_ceremony.html,
with the ceremony's photo, title, texts and link preview already in the page
(content.js then shows the Japanese texts when the site is in Japanese).
Pages of ceremonies that are no longer in ceremonies.json are removed.
Run from the root of the site:  python scripts/build_ceremonies.py
"""
import html
import json
import os
import re
import shutil
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '.ceremony-page'  # marks folders written by this script, so nothing else is ever removed


def slug_of(c, i):
    s = (c.get('slug') or c.get('title') or 'ceremony-%d' % (i + 1)).strip().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'ceremony-%d' % (i + 1)


def italic_last(t):
    # Every page title ends in italic: Leaves in a Bowl Tea <em>Ceremony</em>
    head, _, last = t.rpartition(' ')
    return html.escape(head + ' ' if head else '') + '<em>%s</em>' % html.escape(last)


def main():
    data = json.load(open(os.path.join(ROOT, 'content/ceremonies.json'), encoding='utf-8'))
    tpl = open(os.path.join(ROOT, 'tea-ceremonies/_ceremony.html'), encoding='utf-8').read()
    tpl = re.sub(r'^<!--.*?-->\n', '', tpl, count=1, flags=re.S)
    keep = set()
    for i, c in enumerate(data.get('items', [])):
        slug = slug_of(c, i)
        keep.add(slug)
        name = (c.get('title') or 'Tea ceremony').strip()
        text = (c.get('text') or '').strip()
        values = {
            '{{SLUG}}': slug,
            '{{TITLE}}': html.escape('%s · Wu Wei Tō' % name),
            '{{DESC}}': html.escape(text or name),
            '{{NAME}}': italic_last(name),
            '{{DETAILS}}': html.escape(c.get('details') or ''),
            '{{TEXT}}': html.escape(text),
            '{{BODY}}': c.get('body') or '',
            '{{IMAGE}}': html.escape(c.get('image') or ''),
            '{{POS}}': html.escape(c.get('page_image_position') or '50% 50%'),
            '{{MAILSUBJ}}': quote('Inquire about tea ceremony – %s' % name),
        }
        page = tpl
        for k, v in values.items():
            page = page.replace(k, v)
        if c.get('image'):
            page = page.replace('content="SITE_URL/img/share.jpg"', 'content="SITE_URL/%s"' % html.escape(c['image'].lstrip('/')))
            page = re.sub(r'\n<meta property="og:image:(width|height)" content="\d+">', '', page)
        folder = os.path.join(ROOT, 'tea-ceremonies', slug)
        os.makedirs(folder, exist_ok=True)
        open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8').write(page)
        open(os.path.join(folder, MARK), 'w').write('written by scripts/build_ceremonies.py\n')
    for name in os.listdir(os.path.join(ROOT, 'tea-ceremonies')):
        folder = os.path.join(ROOT, 'tea-ceremonies', name)
        if os.path.isdir(folder) and name not in keep and os.path.exists(os.path.join(folder, MARK)):
            shutil.rmtree(folder)
    print('%d ceremony page(s)' % len(keep))


if __name__ == '__main__':
    main()
