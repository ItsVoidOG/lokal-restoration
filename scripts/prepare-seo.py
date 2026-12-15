"""Regenerate absolute SEO metadata for the final HTTPS deployment URL."""

import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
SERVICES = {
    "storm-damage": "Storm damage restoration",
    "roofing": "Roof repair and replacement",
    "roofing/repair": "Roof repair",
    "roofing/replacement": "Roof replacement",
    "gutters": "Gutter repair and replacement",
    "fencing": "Fence repair and replacement",
    "exteriors": "Exterior repairs and improvements",
    "construction": "Residential construction and property improvements",
}
PAGES = {
    "": "Home",
    "about/": "About",
    "services/": "Services",
    **{f"services/{slug}/": slug.split("/")[-1].replace("-", " ").title() for slug in SERVICES},
    "services/roofing/repair/": "Roof Repair",
    "services/roofing/replacement/": "Roof Replacement",
    "services/roofing/materials/": "Roofing Materials",
    "resources/": "Homeowner Resources",
    "resources/insurance-policy/": "Understanding Your Policy",
    "resources/roof-care/": "Roof Care",
    "faq/": "FAQ",
    "contact/": "Contact",
    "photo-credits/": "Photo Credits",
}
COMPANY_PAGES = ("", "about/", "contact/", "faq/")
START = "<!-- Deployment SEO -->"
END = "<!-- End deployment SEO -->"


def business(base):
    return {
        "@type": ["RoofingContractor", "GeneralContractor"],
        "@id": base + "#lokal-restoration",
        "name": "Lokal Restoration LLC",
        "url": base,
        "logo": base + "assets/lokal-logo.svg",
        "telephone": "+14054134923",
        "email": "JDtheROOFGUY@gmail.com",
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "2241 West Earl Drive",
            "addressLocality": "Mustang",
            "addressRegion": "OK",
            "postalCode": "73064",
            "addressCountry": "US",
        },
        "areaServed": {"@type": "City", "name": "Mustang, Oklahoma"},
    }


def breadcrumbs(base, route):
    parts = route.strip("/").split("/")
    path = [""] + ["/".join(parts[: i + 1]) + "/" for i in range(len(parts))]
    return {
        "@type": "BreadcrumbList",
        "@id": base + route + "#breadcrumbs",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": PAGES[path], "item": base + path}
            for i, path in enumerate(path, 1)
        ],
    }


def metadata(base, route):
    url = base + route
    company = business(base)
    slug = route[len("services/"):].strip("/")
    is_service = route.startswith("services/") and slug in SERVICES
    nodes = [company] if route in COMPANY_PAGES or is_service else []
    if route:
        nodes.append(breadcrumbs(base, route))
    if is_service:
        nodes.append({
            "@type": "Service",
            "@id": url + "#service",
            "url": url,
            "name": SERVICES[slug],
            "serviceType": SERVICES[slug],
            "provider": {"@id": company["@id"]},
            "areaServed": company["areaServed"],
        })
    schema = json.dumps({"@context": "https://schema.org", "@graph": nodes}, indent=2)
    schema = "\n".join("    " + line for line in schema.splitlines())
    page_url = html.escape(url, quote=True)
    image_url = html.escape(base + "assets/social-card.jpg", quote=True)
    return f"""{START}
    <link rel="canonical" href="{page_url}" />
    <meta property="og:url" content="{page_url}" />
    <meta property="og:image" content="{image_url}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Lokal Restoration LLC. Built Lokal. Built to Last." />
    <script type="application/ld+json">
{schema}
    </script>
    {END}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base_url", help="HTTPS site root, including any hosting subdirectory")
    url = parser.parse_args().base_url.strip().rstrip("/") + "/"
    parts = urlparse(url)
    if (
        parts.scheme != "https" or not parts.hostname or parts.username
        or parts.password or parts.params or parts.query or parts.fragment
        or re.search(r'["<>\s]', url)
    ):
        parser.error("Supply an HTTPS site URL without credentials, query or fragment.")

    for route in PAGES:
        path = ROOT / route / "index.html"
        page = path.read_text(encoding="utf-8")
        if START in page:
            page = re.sub(f"{START}.*?{END}", lambda _: metadata(url, route), page, flags=re.S)
        else:
            page = page.replace("</head>", "    " + metadata(url, route) + "\n  </head>", 1)
        path.write_text(page, encoding="utf-8")

    entries = "\n".join(f"  <url><loc>{escape(url + route)}</loc></url>" for route in PAGES)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}\n</urlset>\n", encoding="utf-8"
    )
    (ROOT / "robots.txt").write_text(
        f"User-agent: *\nAllow: /\n\nSitemap: {url}sitemap.xml\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
