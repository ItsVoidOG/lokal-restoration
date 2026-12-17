# Lokal Restoration

The production website for Lokal Restoration LLC, a roofing, storm restoration and exterior construction contractor in Mustang, Oklahoma.

**Live site:** <https://lokalrestoration.com>

## Overview

An 18-page static website that presents Lokal's services, helps homeowners recognize storm damage and understand the insurance process, and takes estimate requests. It covers roofing (repair, replacement and materials), storm damage, gutters, fencing, exteriors and construction, along with homeowner resources, an FAQ, and company and contact pages.

## Features

- Homepage service carousel with video, and a pause control
- Photographic storm damage guide and an interactive roof cutaway
- The Lokal Standard: what goes into a full roof replacement
- Homeowner resources on roof care, insurance policies and claims
- Estimate form that opens a prefilled email draft; the site stores no submissions
- Responsive layouts with call, text and estimate buttons on mobile
- Keyboard navigation, visible focus and reduced-motion support
- Canonical URLs, Open Graph tags, JSON-LD structured data, a sitemap and `robots.txt`

## Technology

- HTML, CSS and JavaScript, with no framework, dependencies or build step
- Self-hosted fonts (Barlow Condensed and Manrope) and optimized WebP and MP4 media
- Python scripts (standard library only) in `scripts/` for the shared layout, SEO data, photo credits and link checks

## Hosting

The site is hosted on GitHub Pages from the `main` branch. The `CNAME` file sets the custom domain, `lokalrestoration.com`. Changes pushed to `main` are published automatically.

## Licensing and attribution

- **Photography and video:** Sourced from Pexels, Unsplash, Wikimedia Commons and Flickr under their respective licenses. Images are illustrative and do not depict Lokal projects or staff.
- **Credits:** Authors, sources and licenses are listed on the [photo credits page](https://lokalrestoration.com/photo-credits/). Full records are in `media-sources.json`. Creative Commons photographs require attribution, so keep their on-page credits and license links.
- **Fonts:** Licensed under the SIL Open Font License 1.1. The license texts are in `assets/fonts/`.
- **Branding:** The Lokal Restoration name and logo belong to Lokal Restoration LLC.
