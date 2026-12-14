"""Stamp the shared header, footer, mobile action bar and related-service links into every page.

Run after editing navigation or footer content:

    python scripts/sync-layout.py

Each page keeps its own <head> and <main>. Only these shared blocks are replaced:
<header class="site-header">, <footer class="site-footer"> (plus the action bar after it)
and, on service detail pages, <nav class="related-services">.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PHONE_LINK = "tel:+14054134923"
PHONE = "(405) 413-4923"
EMAIL = "JDtheROOFGUY@gmail.com"

PAGES = [
    "",
    "about/",
    "services/",
    "services/storm-damage/",
    "services/roofing/",
    "services/gutters/",
    "services/fencing/",
    "services/exteriors/",
    "services/construction/",
    "resources/",
    "resources/insurance-policy/",
    "faq/",
    "contact/",
]

SERVICES = [
    ("services/storm-damage/", "Storm damage restoration"),
    ("services/roofing/", "Roofing"),
    ("services/gutters/", "Gutters"),
    ("services/fencing/", "Fencing"),
    ("services/exteriors/", "Exteriors"),
    ("services/construction/", "Construction"),
]
RESOURCES = [
    ("resources/", "Homeowner resource center"),
    ("resources/insurance-policy/", "Understanding your policy"),
    ("faq/", "Frequently asked questions"),
]

PHONE_ICON = (
    '<svg aria-hidden="true" fill="none" height="18" stroke="currentColor" stroke-width="1.8" '
    'width="18" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 '
    "19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3.6a2 2 0 0 1-.6 "
    '2.1L7.8 10.7a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.6l3.6.6a2 2 0 0 1 1.2 1.5Z"></path></svg>'
)


def link(prefix, route, current, label, extra=""):
    href = prefix + route if route else (prefix or "./")
    mark = ' aria-current="page"' if route == current else ""
    return f'<a href="{href}"{mark}{extra}>{label}</a>'


def menu(prefix, current, label, items, all_item=None):
    entries = ([all_item] if all_item else []) + items
    active = " data-current" if any(route == current for route, _ in entries) else ""
    links = "".join(link(prefix, route, current, text) for route, text in entries)
    return (
        f'<details class="service-menu"{active}>\n'
        f"            <summary>{label}</summary>\n"
        f'            <div class="service-menu-panel">{links}</div>\n'
        f"          </details>"
    )


def header(prefix, current):
    home = prefix or "./"
    return f"""<header class="site-header">
      <div class="shell header-inner">
        <a aria-label="Lokal Restoration home" class="brand" href="{home}"
          ><img alt="Lokal Restoration" height="693" src="{prefix}assets/lokal-logo.svg" width="1400"
        /></a>
        <nav aria-label="Main navigation" class="desktop-nav" id="nav">
          {link(prefix, "about/", current, "About")}
          {menu(prefix, current, "Services", SERVICES, ("services/", "All services"))}
          {menu(prefix, current, "Homeowner Help", RESOURCES)}
          {link(prefix, "contact/", current, "Contact")}<a class="mobile-call" href="{PHONE_LINK}">Call {PHONE}</a>
        </nav>
        <a class="header-phone" href="{PHONE_LINK}">{PHONE}</a
        ><a class="button small header-cta" href="{prefix}contact/#estimate">Get an Estimate</a
        ><button aria-controls="nav" aria-expanded="false" aria-label="Open menu" class="menu-button" type="button">
          <span></span><span></span>
        </button>
      </div>
    </header>"""


def footer(prefix, current):
    home = prefix or "./"

    def items(entries):
        return "".join(f"<li>{link(prefix, route, current, text)}</li>" for route, text in entries)

    estimate = "#estimate" if current == "contact/" else f"{prefix}contact/#estimate"
    return f"""<footer class="site-footer">
      <div class="shell footer-grid">
        <div class="footer-brand">
          <a aria-label="Lokal Restoration home" class="brand" href="{home}"
            ><img alt="Lokal Restoration" height="693" src="{prefix}assets/lokal-logo-inverse.svg" width="1400"
          /></a>
          <p>Storm damage restoration, roofing and exterior work from Mustang, Oklahoma.</p>
          <a class="footer-phone" href="{PHONE_LINK}">{PHONE}</a>
          <a href="mailto:{EMAIL}">{EMAIL}</a>
        </div>
        <nav aria-label="Services">
          <p class="eyebrow">Services</p>
          <ul>{items(SERVICES + [("services/", "All services")])}</ul>
        </nav>
        <nav aria-label="Homeowner help">
          <p class="eyebrow">Homeowner help</p>
          <ul>{items(RESOURCES)}</ul>
        </nav>
        <div>
          <p class="eyebrow">Company</p>
          <ul>{items([("about/", "About Lokal"), ("contact/", "Contact")])}<li><a href="{estimate}">Request an estimate</a></li></ul>
          <address>2241 West Earl Drive<br />Mustang, OK 73064</address>
        </div>
      </div>
      <div class="shell footer-bottom">
        <span>© 2026 Lokal Restoration LLC</span>
        <span>Insurance information on this site is general. Your policy and your insurance company decide coverage.</span>
        <span>Photography is illustrative and does not show Lokal projects.</span>
      </div>
    </footer>
    <nav aria-label="Quick contact" class="action-bar">
      <a href="{PHONE_LINK}">{PHONE_ICON}<span>Call Lokal</span></a
      ><a href="{estimate}">Get an Estimate</a>
    </nav>"""


def related(prefix, current):
    links = "".join(
        f'<a href="{prefix}{route}"><span>{text}</span><span aria-hidden="true">↗</span></a>'
        for route, text in SERVICES
        if route != current
    )
    return f"""<nav aria-label="Other services" class="related-services">
        <div class="shell related-services-inner">
          <p class="eyebrow">Explore other services</p>
          <div class="related-services-links">{links}</div>
        </div>
      </nav>"""


def main():
    for route in PAGES:
        path = ROOT / route / "index.html"
        page = path.read_text(encoding="utf-8")
        prefix = "../" * route.count("/")
        page, headers = re.subn(
            r'<header class="site-header">.*?</header>', lambda _: header(prefix, route), page, flags=re.S
        )
        page, footers = re.subn(
            r'<footer class="site-footer">.*?</footer>(?:\s*<nav aria-label="Quick contact" class="action-bar">.*?</nav>)?',
            lambda _: footer(prefix, route),
            page,
            flags=re.S,
        )
        if headers != 1 or footers != 1:
            raise SystemExit(f"{path}: expected one header and one footer")
        if route.startswith("services/") and route != "services/":
            page = re.sub(
                r'<nav aria-label="Other services" class="related-services">.*?</nav>',
                lambda _: related(prefix, route),
                page,
                flags=re.S,
            )
        path.write_text(page, encoding="utf-8")


if __name__ == "__main__":
    main()
