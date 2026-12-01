# drsaketmundhada.com

Angular 19.2 site, prerendered to static HTML and served by Apache on Hostinger.

## Build and deploy

```bash
npm install
npm run build        # ng build (prerenders every page) + scripts/postbuild.cjs
```

Upload everything inside `dist/dr.saket/browser/` to `public_html/`, including `.htaccess`.
Run `bash verify.sh` afterwards (or `bash verify.sh https://staging...` on a staging copy).

`postbuild.cjs` fails the build if a sitemap URL lacks its own HTML file, title, canonical, one H1 or body text.
A new Angular route is prerendered automatically (`src/app/app.routes.server.ts`); add it to `public/sitemap.xml`.

## SEO status (28 November 2026)

| Stage | State |
|---|---|
| 1. Sitemap, redirects, head tags, phone link, footer links, counters, headings, alt text, stylesheets | Done |
| 2. Every address answers as itself (blog guides, terms, privacy, real 404) | Done |
| 3. Page text in the HTML (full prerender, hydration) | Done |
| 4. Content that needs the doctor | Waiting, see below |

## Waiting on Dr. Saket (do not fill these in yourself)

- Confirm 13+ years, 2,000+ joint replacements, 800+ arthroscopies; real Google review count (the badge still says 100+).
- Cost, insurance, hospital-stay and recovery answers; Hindi FAQ answers; three "How Dr. Saket works" sentences.
- Which robotic and spine operations he performs, where, with which system. The robotic and spine pages are not built until then.
- Seven shoulder and five hip pages are under 170 words and need his content.
- Medical council number, MBBS college, what FARS stands for, a clinic-domain email.
- Fourteen area pages: check Search Console clicks, then uncomment the redirect rule in `.htaccess`.

## Not tested on a live server

The `.htaccess` rules and `verify.sh` have not been run against the live host. Apply on staging first.
