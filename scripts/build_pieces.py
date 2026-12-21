"""Write one page per piece of The Archive.

For every piece in content/archive.json this writes archive/<number>/index.html
from the template archive/_piece.html, with the piece's own title and link preview.
Pages of pieces that are no longer in archive.json are removed.
Run from the root of the site:  python scripts/build_pieces.py
"""
import html
import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '.piece-page'  # marks folders written by this script, so nothing else is ever removed


def slug_of(piece, i):
    n = str(piece.get('number') or str(i + 1).zfill(3)).strip().lower()
    return re.sub(r'[^a-z0-9-]+', '-', n).strip('-') or str(i + 1).zfill(3)


def main():
    data = json.load(open(os.path.join(ROOT, 'content/archive.json'), encoding='utf-8'))
    tpl = open(os.path.join(ROOT, 'archive/_piece.html'), encoding='utf-8').read()
    pieces = data.get('pieces', [])
    keep = set()
    for i, p in enumerate(pieces):
        slug = slug_of(p, i)
        keep.add(slug)
        name = (p.get('title') or 'Piece %s' % slug).strip()
        title = html.escape('%s · The Archive · Wu Wei Tō' % name)
        page = tpl.replace('{{SLUG}}', slug).replace('{{TITLE}}', title)
        img = next((im.get('image') for im in p.get('images', []) if im and im.get('image')), None)
        if img:
            page = page.replace('content="SITE_URL/img/share.jpg"', 'content="SITE_URL/%s"' % html.escape(img.lstrip('/')))
            page = re.sub(r'\n<meta property="og:image:(width|height)" content="\d+">', '', page)
        folder = os.path.join(ROOT, 'archive', slug)
        os.makedirs(folder, exist_ok=True)
        open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8').write(page)
        open(os.path.join(folder, MARK), 'w').write('written by scripts/build_pieces.py\n')
    for name in os.listdir(os.path.join(ROOT, 'archive')):
        folder = os.path.join(ROOT, 'archive', name)
        if os.path.isdir(folder) and name not in keep and os.path.exists(os.path.join(folder, MARK)):
            shutil.rmtree(folder)
    print('%d piece page(s)' % len(keep))


if __name__ == '__main__':
    main()
