// check-seo-changes.js  ->  run from PROJECT ROOT:   node check-seo-changes.js
const fs = require('fs');
const path = require('path');
const ROOT = process.cwd();
const read = p => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch (e) { return null; } };

const seo = read('src/app/services/seo.service.ts');
const sch = read('src/app/services/schema.service.ts');
const blog = read('src/app/blog/blog-detail/blog-detail.component.ts');
const idx = read('src/index.html');

if (!seo || !sch || !idx) { console.log('ERROR: project root se chalao (jaha package.json aur src/ hai).'); process.exit(1); }

const checks = [
  ['seo.service: har page ki alag OG image (ogImageFor)',        seo.includes('export function ogImageFor')],
  ['seo.service: SERVICE_OG_IMAGE (29 service images)',          seo.includes('SERVICE_OG_IMAGE')],
  ['seo.service: LOCATION_OG_IMAGE (15 area images)',            seo.includes('LOCATION_OG_IMAGE')],
  ['seo.service: og:url = canonical (canonicalPathFor)',         seo.includes('canonicalPathFor(path)')],
  ['seo.service: knee-arthroscopy ka apna title/description',    seo.includes("'knee-arthroscopy-in-nagpur': {\n    title")],
  ['seo.service: description me "in Nagpur" theek (double space nahi)', !/replacement  Nagpur/.test(seo)],
  ['seo.service: default OG image ab dr.png (file exist karti hai)', seo.includes('/assets/images/dr.png')],
  ['schema.service: alag schema har page type ka',               sch.includes('AboutPage') && sch.includes('ContactPage') && sch.includes('ImageGallery')],
  ['schema.service: service page = MedicalProcedure',            sch.includes("'MedicalProcedure'")],
  ['schema.service: FAQPage schema',                             sch.includes("'FAQPage'")],
  ['schema.service: blog list / services list (ItemList)',       sch.includes("'ItemList'")],
  ['schema.service: area page = Service + areaServed',           sch.includes('areaServed') && sch.includes("'Service'")],
  ['blog-detail: datePublished + tags + faqs schema me ja rahe', !!blog && blog.includes('datePublished: this.toIsoDate') && blog.includes('faqs: this.blog.faqs')],
  ['index.html: purani missing OG image hat gayi',               !idx.includes('assets/og/dr-saket-mundhada.jpg')],
  ['index.html: fixed og:image:width/height hat gaye',           !/og:image:(width|height)/.test(idx)]
];

let ok = 0;
checks.forEach(([name, pass]) => { console.log((pass ? ' \u2714 ' : ' \u2718 ') + name); if (pass) ok++; });
console.log('\n' + ok + '/' + checks.length + ' changes laage hue hain.');
console.log(ok === checks.length ? 'SAB THEEK HAI \u2714' : 'Kuch changes missing hain -> pehle "node apply-seo-changes.js" chalao.');
process.exit(ok === checks.length ? 0 : 1);
