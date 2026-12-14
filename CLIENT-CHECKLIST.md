# V2 client information checklist

V2 carries forward the V1 contact details and five trades. The service descriptions and process below still need client review.

## Launch decisions and handoff

- [ ] **Estimate delivery.** Choose who monitors requests and confirm the receiving inbox. The homepage and contact forms currently prepare an email draft. Visitors must send it themselves or use Copy Request. Approve this fallback for launch or arrange direct submission first.
- [ ] **Direct submission, if approved.** Use one client-owned hosted form endpoint for both forms. Require a stored submission inbox, email alerts and spam filtering. Agree on data retention and a privacy notice before collecting details. Show success only after acceptance. Keep entered text, Copy Request and phone contact available on failure. Before enabling, test both forms with invented data and verify storage and notification delivery.
- [ ] **Google Business Profile.** Have the client confirm the correct managed listing, public profile URL and review link. Reconcile the public phone, address visibility, hours and service area with the site. Link the footer to the verified profile and have the owner update the listing's website link to the final domain.
- [ ] **Authentic Google reviews.** Request links to original reviews and approval for any excerpts and attribution. Verify wording against the source. Until cleared, link to reviews on the verified listing and leave quotes, stars and counts off the site.
- [ ] **Domain and hosting.** Confirm the production host and canonical domain. Prepare canonical URLs, Open Graph tags, the sitemap and robots.txt with `python scripts/prepare-seo.py https://<domain>/`. Confirm HTTPS and redirects with the host before launch.

## Confirm before launch (already on the site, needs a yes from the client)

- [ ] **Inspection and estimate process.** The site says Lokal inspects, records what it finds, explains the findings and gives a written estimate (homepage process, storm page, contact page). Confirm this matches how Lokal works.
- [ ] **Comparing estimates with the insurer's scope.** The resource center's claim roadmap says Lokal "can explain how our estimate compares with the insurer’s scope." Confirm or remove.
- [ ] **Final walkthrough.** The homepage process says Lokal walks the homeowner through the finished job. Confirm.
- [ ] **Scope lists on each service page.** Each service page now lists specific work (for example flashing and vents, downspout re-routing, gate installation, trim repair, site review). Confirm every item, and add or remove items.
- [ ] **Storm repairs across all trades.** The storm damage page says Lokal repairs storm damage to roofs, gutters, fences and exterior surfaces. Confirm.
- [ ] **Public use of the street address and the JDtheROOFGUY Gmail address.** These were carried over from V1 and still need approval.
- [ ] **Oklahoma roofing contractor registration.** The resource center tells homeowners to ask any roofer for a CIB registration number. Lokal should be ready to give its number. Provide the number if Lokal wants it shown on the site.

## Information that would strengthen the site (not published; nothing invented)

| Item | Where it would go |
| --- | --- |
| Service area: cities, towns or a mileage radius around Mustang | Homepage FAQ, contact page, About "Where we work", a dedicated Service Areas page, `areaServed` in structured data |
| Year founded or years in business | About page, homepage intro facts |
| Owner name, bio and photo (the "JD" in the email address) | About page, homepage "Why Lokal" |
| Oklahoma CIB roofing registration number, other licenses, bonding, liability insurance and workers' comp | Footer, About page, structured data |
| Manufacturer certifications (GAF, Owens Corning, CertainTeed and so on) | About page, roofing page, a logo strip |
| Workmanship warranty terms and manufacturer warranty options | Roofing page, FAQ |
| Whether inspections or estimates are free | Hero, CTAs, contact page, FAQ |
| Emergency or after-hours help, and tarping | Storm page, header and action bar, FAQ |
| Whether Lokal meets adjusters on site | Storm page, claim roadmap, FAQ |
| Financing partner and terms | A financing section or page, FAQ |
| Business hours | Footer, contact page, `openingHours` in structured data |
| Roofing materials and systems installed (architectural shingles, impact-resistant Class 4, metal and so on) | Roofing page |
| Siding: whether Lokal installs or repairs it | Exteriors page (siding is mentioned only as a place hail damage shows up) |
| Completed project photos with approval (before and after, drone, crew) | A Completed Projects page, service pages, to replace stock photos |
| Social profiles (Facebook, Instagram, Nextdoor) | Footer, `sameAs` in structured data |
| Client promotional materials (flyers, door hangers, truck wraps) | None were found in the repo. Send them so the site's messaging can match |

## Pages deliberately not built yet

- **Service Areas.** Only Mustang is confirmed. A page listing unconfirmed towns would be fabricated, and a page with one town would be thin.
- **Completed Projects or gallery.** There are no authentic project photos. All current photography is licensed stock (see `media-sources.json`).
- **Reviews or testimonials.** None have been provided.
- **Financing.** No offer has been confirmed.
