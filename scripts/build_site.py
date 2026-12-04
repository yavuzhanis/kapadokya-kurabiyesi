#!/usr/bin/env python3
"""Package the static website for GitHub Pages without publishing source-only files."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '_site'
if OUTPUT.exists():
    shutil.rmtree(OUTPUT)
OUTPUT.mkdir()

for directory in ['assets', 'img', 'data', 'tr', 'qr']:
    shutil.copytree(ROOT / directory, OUTPUT / directory)
for file in ROOT.glob('*.html'):
    shutil.copy2(file, OUTPUT / file.name)
for name in ['qr_kpdk-kurabiyesi.svg', 'qr_kpdk-kurabiyesi.jpg', 'photo-sources.json']:
    shutil.copy2(ROOT / name, OUTPUT / name)
(OUTPUT / '.nojekyll').touch()

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.ids = set()
    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        for key in ['href', 'src', 'poster']:
            if attrs.get(key):
                self.refs.append(attrs[key])
        if attrs.get('srcset'):
            self.refs.extend(item.strip().split()[0] for item in attrs['srcset'].split(','))

pages = {}
for path in OUTPUT.rglob('*.html'):
    page = Page()
    page.feed(path.read_text())
    pages[path] = page
errors = []
for path, page in pages.items():
    for ref in page.refs:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        if url.path.startswith('/'):
            errors.append(f'{path.relative_to(OUTPUT)}: absolute path fails under a repository URL: {ref}')
            continue
        target = ((path.parent / unquote(url.path)) if url.path else path).resolve()
        if target.is_dir():
            target = target / 'index.html'
        if not target.is_relative_to(OUTPUT) or not target.exists():
            errors.append(f'{path.relative_to(OUTPUT)}: missing local resource: {ref}')
        elif url.fragment and target in pages and url.fragment not in pages[target].ids:
            errors.append(f'{path.relative_to(OUTPUT)}: missing anchor: {ref}')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'Built {len(pages)} HTML pages with verified local links and assets in {OUTPUT.name}/')
