"""Check every relative link, asset and #fragment across the site's pages. Exits non-zero on failure."""

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.refs, self.jsonld = set(), [], []
        self._in_ld = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        for key in ("href", "src", "data-src", "data-poster"):
            if a.get(key):
                self.refs.append(a[key])
        if a.get("srcset"):
            self.refs += [part.split()[0] for part in a["srcset"].split(",") if part.strip()]
        self._in_ld = tag == "script" and a.get("type") == "application/ld+json"

    def handle_data(self, data):
        if self._in_ld:
            self.jsonld.append(data)

    def handle_endtag(self, tag):
        self._in_ld = False


pages = {p: Page() for p in ROOT.rglob("index.html") if "node_modules" not in p.parts}
for path, parser in pages.items():
    parser.feed(path.read_text(encoding="utf-8"))

errors = []
for path, parser in pages.items():
    rel = path.relative_to(ROOT)
    for block in parser.jsonld:
        try:
            json.loads(block)
        except ValueError as exc:
            errors.append(f"{rel}: invalid JSON-LD ({exc})")
    for ref in parser.refs:
        url = urlparse(ref)
        if url.scheme or ref.startswith("//"):
            continue
        target = path.parent if not url.path else (path.parent / unquote(url.path)).resolve()
        # Hero carousel data-src values are resolved from the page directory by the browser.
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            errors.append(f"{rel}: missing {ref}")
            continue
        if url.fragment and target.suffix == ".html":
            ids = pages[target].ids if target in pages else set()
            if url.fragment not in ids:
                errors.append(f"{rel}: missing anchor {ref}")

print("\n".join(errors) or f"OK: {len(pages)} pages, all internal links, assets and anchors resolve.")
sys.exit(1 if errors else 0)
