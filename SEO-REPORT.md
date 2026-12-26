# Organic discovery · 26 December 2026

The sitemap now exposes 17 public URLs on https://www.prepago.site/ including Contact. Nine new guides cover CPGE Maroc, preparation for the CNC and CNAEM, CNC papers, organisation, revision planning, revision sheets, TIPE and oral practice. Search results for CNC and CNAEM highlighted subject, paper, track and correction queries. This is a qualitative prioritisation without a search-volume estimate.

The pages reuse the existing brand, share links, include a French call to action and expose a single canonical URL. Public pages carry Open Graph and Twitter card metadata using the existing logo. JSON-LD describes the organisation, website and application on the homepage and breadcrumbs elsewhere. There are no invented reviews or ratings. The HTML title, description, canonical, local destinations, sitemap and JSON syntax are checked by tests/qa/public_pages.py. Rich-result eligibility was not established.

Auth entry pages keep noindex. Crawlers may read it via robots.txt. The shared root adds noindex on leaving the public view. Private data still relies on authentication and RLS. Auth redirect targets remain unchanged to preserve the configured allowlist.

Search Console displayed the add-site screen. Select a verified property or verify the URL prefix https://www.prepago.site/ using Google's HTML tag in the homepage head. Submit sitemap.xml under Sitemaps, inspect the homepage and guide URLs and review indexing and Web Vitals after processing. No indexing or rankings are claimed.
