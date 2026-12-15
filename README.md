# Lokal Restoration LLC

Static website (17 content pages plus a photo credits page) for a storm restoration, roofing and exterior construction company in Mustang, Oklahoma. The site uses plain HTML, CSS and JavaScript. Assets, fonts and videos are included. There is no install or build step.

## Preview

Extract the ZIP. On Windows, double-click `Preview.cmd` if Python is installed, or run the command below from the project directory. Open <http://127.0.0.1:8000/>.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Serve the parent directory and open `/lokal-restoration/` to preview GitHub Pages project-site paths. The site uses relative links for pages, scripts, styles and media.

## Project layout

- `index.html` — Homepage: video carousel, roofing lead, other trades, company strengths, storm restoration, the photographic field guide, the job process, FAQ and an estimate form.
- `services/` — Service directory, storm damage restoration and five trade pages (roofing, gutters, fencing, exteriors, construction).
- `services/roofing/repair/`, `replacement/` and `materials/` — Roofing subpages.
- `resources/roof-care/` — Seasonal roof care and warning signs.
- `resources/` — Homeowner resource center (claim roadmap, choosing a contractor) and `resources/insurance-policy/` (policy guide).
- `faq/` — Grouped FAQ with FAQPage structured data.
- `about/` and `contact/` — Company information, "why choose Lokal" and estimate requests.
- `styles.css` and `script.js` — Shared layouts and interactions. `styles.css` is ordered as tokens, shared pieces, homepage, interior pages, motion, then breakpoints.
- `photo-credits/` — Author, source, license and changes for every photo and video. Linked from the footer and from each Creative Commons photo.
- `assets/` — Lokal branding, licensed photography and video derivatives, and self-hosted fonts.
- `media-sources.json` — Source URLs, usage, transformations, and license references.
- `CLIENT-CHECKLIST.md` — Client facts and assets still needed. Nothing on that list is published.

## Maintenance scripts (Python standard library only)

- `python scripts/sync-layout.py` — Writes the shared header, navigation, footer, mobile call bar and related-service links into every page. Edit navigation here, not in each page.
- `python scripts/prepare-seo.py <https-url>` — Regenerates canonical URLs, Open Graph URLs, JSON-LD, `sitemap.xml` and `robots.txt`.
- `python scripts/build-credits.py` — Rebuilds the lists on `photo-credits/` from `media-sources.json`. Run it after changing any photo or video.
- `python scripts/check-links.py` — Checks that every internal link, asset and `#anchor` resolves and that all JSON-LD parses.

When you add a page, add its route to both `sync-layout.py` and `prepare-seo.py`, then run `sync-layout.py`, `prepare-seo.py` and `check-links.py`.

## Estimate requests

The form validates the fields and opens a prefilled draft using the visitor’s email handler. The visitor sends the draft from their own email app. **Copy Request** works for visitors using webmail and shows selectable text when clipboard access is unavailable. Direct email and click-to-call links are available. The site stores no submissions and has no submission endpoint configured.

To post requests to a hosted form service instead, set `data-endpoint="https://..."` on the `form` in `index.html` and `contact/index.html`. The button then reads **Send Request**, the email-draft instructions hide, and a failed send keeps the typed details. Approve the provider and privacy notice first, then confirm actual delivery with invented data.

## Business facts

`ROOFING_REGISTRATION`, `BUSINESS_HOURS` and `GOOGLE_PROFILE_URL` at the top of `scripts/sync-layout.py` appear in the footer once filled in. Run the script after editing them.

## Field guide

The photographic storm guide appears on the homepage and storm damage page with the same markup. Change both together. Each Creative Commons photo shows its author and links to its entry on `photo-credits/`, where the license, source and changes are listed. Keep both: the licenses require them.

## Motion and design rules

- The 30-degree line comes from the rafter in the logo. Use it on photographs (`.pitch`) and the yellow closing band only.
- Barlow Condensed capitals are for brand statements and page titles. Section headings use sentence case, and body text uses Manrope.
- Timings live in the `--quick`, `--medium` and `--slow` tokens. Add `data-wipe` to a photo that should be revealed once; use it sparingly.
- `prefers-reduced-motion` turns off video, rotation and reveals. If `script.js` does not load, the `js` class is removed and all content and navigation stay visible.

Service estimate links use `?service=roofing#estimate` (or the corresponding service key). An unrecognized query value leaves the choice blank.

## SEO and publishing

Canonical URLs, Open Graph URLs, JSON-LD, and the sitemap currently use the expected GitHub Pages project URL, `https://itsvoidog.github.io/lokal-restoration/`. Once the final public URL is confirmed, regenerate those values together.

```sh
python scripts/prepare-seo.py https://itsvoidog.github.io/lokal-restoration/
```

Use the confirmed custom domain in that command if applicable. The generator is optional for local review and requires only Python’s standard library. Check share previews and the sitemap after deployment. Crawlers read `robots.txt` from the hostname root. On GitHub Pages project hosting, submit the project sitemap directly in Search Console or add its URL to the owner site’s root robots.txt if that site is managed separately. The project-level file is ready for hosting at a custom-domain root after regenerating the URLs.

The site uses illustrative stock photography, which the photo credits page states. Use verified company photos with approval if adding completed projects or staff images. Confirm public use of the business address and logo before launch. See the media manifest for license and source details.
