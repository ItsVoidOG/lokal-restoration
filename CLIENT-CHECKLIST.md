# Client information checklist

The service descriptions and process still need client review. Items are grouped by what has to happen next.

## 1. Launch blockers

Settle these before the site goes public.

The site now carries these claims because the client advertises them. None has been independently verified. Items marked **Blocker** should be settled before the site goes public.
- [ ] **Blocker — satisfaction guarantee.** Published as “Satisfaction guaranteed” with “ask for the guarantee terms”. Get the written terms: what is covered, the remedy (redo, repair or refund), time limit and exclusions. FTC guidance (16 CFR 239) expects an unqualified “satisfaction guaranteed” to mean a full refund on request unless limits are disclosed. Publish the terms or remove the claim.
- [ ] **Blocker — insurance activities and wording.** Published: “insurance-claim experience”, and that Lokal shares photos, measurements and findings and discusses repair scope with the adjuster when asked, but does not negotiate or adjust claims. Confirm Lokal does this. The flyers say “Insurance Claim Specialists”, “we communicate with insurance” and “fighting for what your policy provides”; the last was not published because negotiating a claim for a homeowner can require a public adjuster license. Have a qualified advisor review the insurance copy under Oklahoma law.
- [ ] **Blocker — no-cost storm assessment.** Confirm it is free with no obligation, what it includes, and any limits (area, property type).
- [ ] **Blocker — registration and insurance.** The flyers call Lokal a “General Contractor”. Confirm the Oklahoma CIB roofing registration number, any other licenses or local registrations, liability insurance and workers' compensation.
- [ ] **Estimate delivery.** Choose who monitors requests and confirm the receiving inbox. The homepage and contact forms currently prepare an email draft. Visitors must send it themselves or use Copy Request. Approve this fallback for launch or arrange direct submission first.
- [ ] **Domain and hosting.** Confirm the production host and canonical domain. Prepare canonical URLs, Open Graph tags, the sitemap and robots.txt with `python scripts/prepare-seo.py https://<domain>/`. Confirm HTTPS and redirects with the host before launch.
- [ ] **Blocker — roofing scope.** The site now leads with roofing and has pages for repair, replacement and materials. Confirm Lokal does both repair and replacement as described, and remove anything it does not do.

- [ ] **Media signoff.** Before launch, open the source and license links on Photo Credits and compare each asset to its original. Check attribution, edits, share-alike terms and visible contractor marks in the full video clips. Keep the illustrative-use notice. The local manifest check does not establish usage rights.
- [ ] **Launch testing.** Check the final contact routes, mobile call and text handling, email draft and copy fallback on real devices, including Safari and Firefox. Confirm the selected service carries through from each estimate link.

## 2. Business information to confirm

The site already says or implies these. Each needs a yes, a correction or removal.

### New with the roofing and service pages

- [ ] **Roofing as the primary trade.** The homepage says “Roofing is our first trade.”
- [ ] **Repair process.** Attic and roof inspection to trace leaks, photos and a written estimate, scope approval, a check of the finished repair.
- [ ] **Shingle products.** The materials page compares three-tab, architectural and Class 4 impact-resistant shingles without saying which Lokal installs. Name the products and brands. Metal, tile and low-slope roofing are described as “ask us”; confirm whether any are offered.
- [ ] **How we work.** The About and roofing pages commit to photos behind recommendations, written findings, scope and price, saying what can wait, keeping the customer informed, a walkthrough and a cleaned-up site.
- [ ] **Gutter options.** Which of seamless or sectional, 5-inch or 6-inch and guards Lokal supplies.
- [ ] **Fence materials.** Which of wood, metal and vinyl Lokal installs, and whether it requests utility locates.
- [ ] **Siding.** The exteriors page asks visitors to check whether their siding type is repaired.
- [ ] **Construction.** Confirm the six stages (including permits), the kinds of projects accepted and that residential building is offered.

### From the client’s promotional graphics

- [ ] **Text messaging.** Confirm (405) 413-4923 receives texts and someone monitors it. Every “text” link depends on this.
- [ ] **Code compliance.** Confirm Lokal works to the applicable building codes and pulls permits where required.
- [ ] **Warranties.** Get manufacturer and workmanship warranty options, terms and length. The site states no terms.
- [ ] **Documentation and final check.** Confirm every storm job gets photos, measurements, written findings, a written repair scope and a final quality check with the homeowner.
- [ ] **“Responsive”.** Confirm expected reply times are realistic. No time is stated on the site.
- [ ] **Unreadable flyer text.** In the screenshots, the phone's message bar hides part of “We communicate with insurance” and “Repair & restore”, and the third “common question” is cut off. Ask for the original image files.
- [ ] **Flyer domain.** A flyer shows LokalRestoration.com. Confirm the client owns it and whether it is the launch domain (see Domain and hosting).
- [ ] **Flyer logo.** The flyers use a flag-style logo that differs from the site logo. Confirm which is official.
- [ ] **Insurance statements the client should not reuse in print.** “RPS” is not recoverable depreciation (it usually means roof payment schedule); RCV does not pay the “full cost” regardless of deductible and policy terms; coverage changes at renewal, not on a reliable 6–8 year cycle; replacing a roof does not “lock in” coverage.

### Carried over from earlier versions

- [ ] **Inspection and estimate process.** The site says Lokal inspects, records what it finds, explains the findings and gives a written estimate (homepage process, storm page, contact page). Confirm this matches how Lokal works.
- [ ] **Comparing estimates with the insurer's scope.** The resource center's claim roadmap says Lokal "can explain how our estimate compares with the insurer’s scope." Confirm or remove.
- [ ] **Final walkthrough.** The homepage process says Lokal walks the homeowner through the finished job. Confirm.
- [ ] **Scope lists on each service page.** Each service page now lists specific work (for example flashing and vents, downspout re-routing, gate installation, trim repair, site review). Confirm every item, and add or remove items.
- [ ] **Storm repairs across all trades.** The storm damage page says Lokal repairs storm damage to roofs, gutters, fences and exterior surfaces. Confirm.
- [ ] **Public use of the street address and the JDtheROOFGUY Gmail address.** These were carried over from V1 and still need approval.
- [ ] **Oklahoma roofing contractor registration.** The resource center tells homeowners to ask any roofer for a CIB registration number. Lokal should be ready to give its number. Provide the number if Lokal wants it shown on the site.

## 3. Done without client input

- Roofing hub, repair, replacement, materials and roof care pages, with their own navigation menu.
- Photographic storm field guide with licensed, credited images, replacing the line drawing.
- Photo credits page covering every photo and video, linked from the footer.
- Two stock photos retired because they showed other contractors’ logos (`gutter-install` and `roof-detail`; noted in `media-sources.json`).
- Distinct layouts for the gutters, fencing, exteriors and construction pages.
- Contact forms accept roof repair and roof replacement and record the preferred contact method.
- Forms are ready for a hosted submission endpoint (off until one is approved).
- Footer slots for registration number, hours and Google profile link (hidden until filled in).

## 4. Optional enhancements

### Information that would strengthen the site

Nothing here is published or invented.

| Item | Where it would go |
| --- | --- |
| Service area: cities, towns or a mileage radius around Mustang | Homepage FAQ, contact page, About "Where we work", a dedicated Service Areas page, `areaServed` in structured data |
| Year founded or years in business | About page, homepage intro facts |
| Owner name, bio and photo (the "JD" in the email address) | About page, homepage "Why Lokal" |
| Oklahoma CIB roofing registration number, other licenses, bonding, liability insurance and workers' comp | Footer, About page, structured data |
| Manufacturer certifications (GAF, Owens Corning, CertainTeed and so on) | About page, roofing page, a logo strip |
| Workmanship warranty terms, manufacturer warranty options and satisfaction guarantee terms | Roofing page, FAQ, a terms page |
| Whether estimates for non-storm work are free | Contact page, FAQ |
| Emergency or after-hours help, and tarping | Storm page, header and action bar, FAQ |
| Whether Lokal attends adjuster inspections on site | Storm page, claim roadmap, FAQ |
| Financing partner and terms | A financing section or page, FAQ |
| Business hours | Footer, contact page, `openingHours` in structured data |
| Roofing materials and systems installed (architectural shingles, impact-resistant Class 4, metal and so on) | Roofing page |
| Siding: whether Lokal installs or repairs it | Exteriors page (siding is mentioned only as a place hail damage shows up) |
| Completed project photos with approval (before and after, drone, crew) | A Completed Projects page, service pages, to replace stock photos |
| Social profiles (Facebook, Instagram, Nextdoor) | Footer, `sameAs` in structured data |
| Original promotional image files (only phone screenshots were received) | Checking the hidden and cut-off text |

### Photography still needed

- [ ] No suitably licensed, accurate photos were found of hail bruising on shingles, dented roof vents or dented gutters. Lokal’s own inspection photos (with the homeowner’s permission) would fill this gap and could replace the stock images.

### Google, reviews and follow-up

- [ ] **Direct submission, if approved.** Use one client-owned hosted form endpoint for both forms. Require a stored submission inbox, email alerts and spam filtering. Agree on data retention and a privacy notice before collecting details. Show success only after acceptance. Keep entered text, Copy Request and phone contact available on failure. Before enabling, test both forms with invented data and verify storage and notification delivery.
- [ ] **Google Business Profile.** Have the client confirm the correct managed listing, public profile URL and review link. Reconcile the public phone, address visibility, hours and service area with the site. Link the footer to the verified profile and have the owner update the listing's website link to the final domain. To set it up we need: the exact business name on the profile, the Google account that manages it (add a manager rather than sharing a password), verification status, primary and secondary categories, service areas, hours, the public profile link and the “Get more reviews” link. Ask every customer the same way; no paid or incentivized reviews and no screening out unhappy customers first.
- [ ] **Authentic Google reviews.** Request links to original reviews and approval for any excerpts and attribution. Verify wording against the source. Until cleared, link to reviews on the verified listing and leave quotes, stars and counts off the site.

### Pages deliberately not built yet

- **Service Areas.** Only Mustang is confirmed. A page listing unconfirmed towns would be fabricated, and a page with one town would be thin.
- **Completed Projects or gallery.** There are no authentic project photos. All current photography is licensed stock (see `media-sources.json`).
- **Reviews or testimonials.** None have been provided.
- **Financing.** No offer has been confirmed.
