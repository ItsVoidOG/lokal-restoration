# Lokal Restoration LLC

Nine-page static website for a roofing and exterior construction company in Mustang, Oklahoma. The site uses plain HTML, CSS and JavaScript. Assets, fonts and videos are included. There is no install or build step.

## Preview

Extract the ZIP. On Windows, double-click `Preview.cmd` if Python is installed, or run the command below from the project directory. Open <http://127.0.0.1:8000/>.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Serve the parent directory and open `/lokal-restoration/` to preview GitHub Pages project-site paths. The site uses relative links for pages, scripts, styles and media.

## Project layout

- `index.html` — Homepage and five-service video carousel.
- `services/` — Service directory and five detail pages.
- `about/` and `contact/` — Company information and estimate requests.
- `styles.css` and `script.js` — Shared layouts and interactions.
- `assets/` — Lokal branding, licensed photography and video derivatives, and self-hosted fonts.
- `media-sources.json` — Source URLs, usage, transformations, and license references.

V14 is the baseline on `main`. Review the final polish branch before a merge or deployment.

## Estimate requests

The form validates the fields and opens a prefilled draft using the visitor’s email handler. The visitor sends the draft from their own email app. **Copy Request** works for visitors using webmail and shows selectable text when clipboard access is unavailable. Direct email and click-to-call links are available. The site stores no submissions and has no submission endpoint. If a web submission endpoint is added later, test actual delivery and update the form instructions.

Service estimate links use `?service=roofing#estimate` (or the corresponding service key). An unrecognized query value leaves the choice blank.

## SEO and publishing

Canonical URLs, Open Graph URLs, JSON-LD, and the sitemap currently use the expected GitHub Pages project URL, `https://itsvoidog.github.io/lokal-restoration/`. Once the final public URL is confirmed, regenerate those values together.

```sh
python scripts/prepare-seo.py https://itsvoidog.github.io/lokal-restoration/
```

Use the confirmed custom domain in that command if applicable. The generator is optional for local review and requires only Python’s standard library. Check share previews and the sitemap after deployment. Crawlers read `robots.txt` from the hostname root. On GitHub Pages project hosting, submit the project sitemap directly in Search Console or add its URL to the owner site’s root robots.txt if that site is managed separately. The project-level file is ready for hosting at a custom-domain root after regenerating the URLs.

The site uses illustrative stock photography. Use verified company photos with approval if adding completed projects or staff images. Confirm public use of the business address and logo before launch. See the media manifest for license and source details.
