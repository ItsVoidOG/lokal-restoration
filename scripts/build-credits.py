"""Regenerate the photo credits list from media-sources.json.

Run after adding, replacing or removing a photograph or video:

    python scripts/build-credits.py

Only media that a page, the stylesheet or the script actually uses is listed. Everything between
the two "Credits" comments in photo-credits/index.html is replaced.
"""

import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "photo-credits" / "index.html"
START, END = "<!-- Credits -->", "<!-- End credits -->"


def link(url, text):
    return f'<a href="{escape(url, quote=True)}">{escape(text)}</a>'


def changes(item):
    """A short public disclosure. media-sources.json keeps the full technical record."""
    cropped = "crop" in item["transforms"].lower()
    return "Cropped and adapted for web use" if cropped else "Adapted for web use"


def main():
    media = json.loads((ROOT / "media-sources.json").read_text(encoding="utf-8"))["media"]
    site = "".join(
        path.read_text(encoding="utf-8") for path in ROOT.rglob("index.html") if path != PAGE
    )
    used = {
        key: item
        for key, item in media.items()
        if any(name in site for name in [item["file"], *item.get("variants", [])])
    }

    attributed, stock = [], {}
    # Originals first, so a clip is described by its own entry and not by a still taken from it.
    for key, item in sorted(used.items(), key=lambda entry: "derived_from" in entry[1]):
        if item["license_name"].startswith("CC "):
            thumb = item["variants"][0]
            title = item.get("title", item["alt"])
            attributed.append(
                f'            <li id="{key}"><img alt="" loading="lazy" decoding="async" width="360" height="240" src="../{thumb}" />'
                f'<div><strong>{escape(title)}</strong><p>{escape(item["author"])} · {link(item["source"], "Original photograph")}<br />'
                f'{link(item["license"], item["license_name"])} · {changes(item)}</p></div></li>'
            )
        else:
            # Stills exported from a clip share that clip's source, so list each source once.
            stock.setdefault(item["source"], item)
    rows = "\n".join(
        f'            <li>{link(source, item["alt"])} · '
        f'{escape(item["creator"]) + " · " if item.get("creator") else ""}{link(item["license"], item["license_name"])}</li>'
        for source, item in sorted(stock.items(), key=lambda entry: entry[1]["alt"])
    )
    block = f"""{START}
      <section class="section section-white is-credits" aria-labelledby="cc-title">
        <div class="shell">
          <div class="section-head">
            <h2 id="cc-title">Storm damage and wear</h2>
            <p>Shared by their photographers under Creative Commons licenses, with no endorsement of Lokal implied. Our adapted ShareAlike (BY-SA) photographs carry the same license as the original.</p>
          </div>
          <ul class="credit-list">
{chr(10).join(attributed)}
          </ul>
        </div>
      </section>
      <section class="section section-paper is-credits" aria-labelledby="stock-title">
        <div class="shell">
          <div class="section-head">
            <h2 id="stock-title">Photography and video</h2>
            <p>Licensed from Pexels and Unsplash, and adapted for web use.</p>
          </div>
          <ul class="stock-list">
{rows}
          </ul>
        </div>
      </section>
      {END}"""
    page = PAGE.read_text(encoding="utf-8")
    page, count = re.subn(f"{START}.*?{END}", lambda _: block, page, flags=re.S)
    if count != 1:
        raise SystemExit("photo-credits/index.html: credits markers not found")
    PAGE.write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
