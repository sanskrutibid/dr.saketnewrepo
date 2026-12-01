// seo-report.js  -  har page ki SEO list (OK / WARN / FAIL) + seo-report.csv
// Chalao:  node seo-report.js
// Optional: node seo-report.js src/app/services/seo.service.ts
const fs = require('fs');
const path = require('path');

const SVC = process.argv[2] || 'src/app/services/seo.service.ts';
const ROUTES = 'src/app/app.routes.ts';
const SLUGS = 'src/app/service-slugs.ts';
const CANON = 'src/app/canonical.service.ts';
const BLOG = 'src/app/blog/blog-detail/blog-detail.component.ts';

for (const f of [SVC, ROUTES]) if (!fs.existsSync(f)) { console.log('Nahi mila:', f); process.exit(1); }
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const unesc = (s) => s.replace(/\\'/g, "'");
const svc = read(SVC);

// ---------- data from seo.service.ts ----------
const PAGE = {}, SERVICE = {};
for (const m of svc.matchAll(/'([^']+)'\s*:\s*\{\s*title:\s*'((?:[^'\\]|\\.)*)'\s*,\s*description:\s*'((?:[^'\\]|\\.)*)'/g))
  (m[1].startsWith('/') ? PAGE : SERVICE)[m[1]] = { title: unesc(m[2]), desc: unesc(m[3]) };

const DEFAULT = (() => {
  const m = svc.match(/DEFAULT_SEO\s*:\s*PageSeo\s*=\s*\{\s*title:\s*'((?:[^'\\]|\\.)*)'\s*,\s*description:\s*'((?:[^'\\]|\\.)*)'/);
  return m ? { title: unesc(m[1]), desc: unesc(m[2]) } : { title: '(DEFAULT_SEO nahi mila)', desc: '' };
})();
const PHONE = (svc.match(/PHONE\s*=\s*'([^']+)'/) || [, ''])[1];
const UNIQUE_TITLES = /UNIQUE_SERVICE_TITLES\s*=\s*true/.test(svc);
const SHORT_LOC_TITLE = /Specialist Near \$\{area\}/.test(svc); // aapne location title chhota kiya ho to

// slug lists (service-slugs.ts + seo.service.ts)
const lists = {};
for (const src of [read(SLUGS), svc])
  for (const m of src.matchAll(/const\s+(\w+)\s*(?::\s*string\[\])?\s*=\s*\[([\s\S]*?)\]/g)) {
    const items = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    if (items.length && /SLUGS/.test(m[1])) lists[m[1]] = items;
  }
const categoryDesc = {};
for (const m of svc.matchAll(/slugs:\s*(\w+)\s*,\s*seo:\s*\{\s*title:\s*'((?:[^'\\]|\\.)*)'\s*,\s*description:\s*'((?:[^'\\]|\\.)*)'/g))
  categoryDesc[m[1]] = unesc(m[3]);

// ---------- URL list from routes ----------
const urls = new Set();
const redirects = [];
for (const line of read(ROUTES).split('\n')) {
  const m = line.match(/\bpath\s*:\s*['"`]([^'"`]*)['"`]/);
  if (!m) continue;
  if (m[1].includes(':') || m[1] === '**') continue;
  if (/redirectTo/.test(line)) { redirects.push('/' + m[1]); continue; }
  urls.add('/' + m[1].replace(/^\/+|\/+$/g, ''));
}
// buildServiceRoutes(...) se bane routes
const slugArrays = [...read(ROUTES).matchAll(/buildServiceRoutes\(\s*(\w+)\s*,/g)].map((m) => m[1]);
slugArrays.forEach((n) => (lists[n] || []).forEach((s) => urls.add('/' + s)));
const pages = [...urls].sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));

// ---------- same logic jo SeoService.getSeo me hai ----------
const nameFromSlug = (s) => s.replace(/-in-nagpur$/, '').replace(/-treatment$/, '').split('-')
  .map((w) => (/^(acl|pcl|hto|prp|gfc|avn|slap|goldic)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

function getSeo(p) {
  if (p === '/') return { ...DEFAULT, src: 'DEFAULT_SEO (home)', ok: true };
  if (PAGE[p]) return { ...PAGE[p], src: 'PAGE_SEO', ok: true };
  const slug = p.replace(/^\//, '');
  const last = slug.split('/').pop();
  if (SERVICE[last]) return { ...SERVICE[last], src: 'SERVICE_SEO', ok: true };
  const name = nameFromSlug(last);
  if (/specialist/.test(last)) {
    const m = last.match(/near-(.+)-nagpur$/);
    const area = m ? m[1].split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
    const title = SHORT_LOC_TITLE && area ? `Knee Replacement Specialist Near ${area}, Nagpur` : `${name} | Dr. Saket Mundhada`;
    const desc = area
      ? `Knee replacement specialist for patients near ${area}, Nagpur. Dr. Saket Mundhada, 13+ years and 2,000+ joint replacements. Call ${PHONE}.`
      : `Knee replacement specialist in Nagpur. Dr. Saket Mundhada, 13+ years and 2,000+ joint replacements. Call ${PHONE}.`;
    return { title, desc, src: 'location (auto)', ok: true };
  }
  const cat = Object.keys(lists).find((k) => lists[k].includes(slug) || lists[k].includes(last));
  if (cat && categoryDesc[cat])
    return { title: UNIQUE_TITLES ? `${name} in Nagpur | Dr. Saket Mundhada` : '(category title)', desc: categoryDesc[cat], src: 'CATEGORY fallback (apna entry nahi)', ok: false };
  return { ...DEFAULT, src: 'DEFAULT fallback (apna entry nahi)', ok: false };
}

// ---------- global checks ----------
const globals = [];
const img = (svc.match(/DEFAULT_OG_IMAGE\s*=\s*`\$\{SITE\}([^`]+)`/) || [])[1];
let imgOk = false;
if (img) {
  const rel = img.replace(/^\/+/, '');
  imgOk = ['src/' + rel, 'public/' + rel].some(fs.existsSync);
  if (!imgOk) globals.push(`og:image file nahi hai (${img}) -> sab pages ka og:image + schema image 404`);
  globals.push('sab pages ek hi og:image use karte hain (unique og image kisi page ki nahi)');
} else globals.push('DEFAULT_OG_IMAGE nahi mila');

const canon = read(CANON);
if (!canon) globals.push('canonical.service.ts nahi mila');
const blog = read(BLOG);
const blogSeo = /setBlogSeo\s*\(/.test(blog), blogSchema = /blogPost\s*\(/.test(blog);
if (!blogSeo) globals.push('blog-detail me setBlogSeo() call nahi mila -> blog posts ka title/og generic rahega');
if (!blogSchema) globals.push('blog-detail me schema.blogPost() call nahi mila -> BlogPosting schema nahi banega');

// ---------- per-page rows ----------
const rows = pages.map((p) => ({ url: p, ...getSeo(p) }));
const canonKey = (u) => u.replace(/^\/location\//, '/');
const dupOf = (field) => {
  const g = {};
  rows.forEach((r) => { const k = r[field].toLowerCase(); (g[k] = g[k] || new Set()).add(canonKey(r.url)); });
  return (r) => g[r[field].toLowerCase()].size > 1;
};
const dupTitle = dupOf('title'), dupDesc = dupOf('desc');
const hasPair = (u) => pages.includes(u.startsWith('/location/') ? canonKey(u) : '/location' + u) && /specialist/.test(u);

let n = 0;
for (const r of rows) {
  n++;
  r.no = n;
  const last = r.url.split('/').pop();
  const isService = !r.url.startsWith('/blog') && last.endsWith('-in-nagpur');
  r.schema = (isService ? 'MedicalWebPage' : 'WebPage') + (r.url === '/' ? '' : ' + Breadcrumb');
  r.titleLen = r.title.length;
  r.descLen = r.desc.length;
  r.tu = dupTitle(r) ? 'DUP' : 'ok';
  r.du = dupDesc(r) ? 'DUP' : 'ok';
  r.img = imgOk ? 'default' : 'MISSING';
  const f = [], w = [];
  if (!r.ok) f.push('apna SEO entry nahi');
  if (r.titleLen > 60) w.push(`title ${r.titleLen}>60`);
  if (r.titleLen < 20) w.push('title chhota');
  if (r.descLen > 160) w.push(`desc ${r.descLen}>160`);
  if (r.descLen < 70) w.push(`desc ${r.descLen}<70`);
  if (r.tu === 'DUP') f.push('title duplicate');
  if (r.du === 'DUP') f.push('description duplicate');
  if (!imgOk) f.push('og:image file missing');
  if (hasPair(r.url)) w.push('2 URLs same page (canonical check)');
  r.status = f.length ? 'FAIL' : w.length ? 'WARN' : 'OK';
  r.issues = [...f, ...w].join('; ');
}

// ---------- print ----------
const pad = (s, l) => String(s).padEnd(l).slice(0, l);
console.log('\n===== GLOBAL ISSUES (sab pages par asar) =====');
globals.forEach((g) => console.log(' *', g));

console.log('\n===== PAGE-WISE LIST =====');
console.log(pad('#', 3), pad('URL', 68), pad('SRC', 22), pad('T', 4), pad('D', 4), pad('T-uniq', 6), pad('D-uniq', 6), pad('STATUS', 6), 'ISSUES');
rows.forEach((r) =>
  console.log(pad(r.no, 3), pad(r.url, 68), pad(r.src, 22), pad(r.titleLen, 4), pad(r.descLen, 4), pad(r.tu, 6), pad(r.du, 6), pad(r.status, 6), r.issues));
console.log(`\n(Blog posts /blog/:slug dynamic hain, upar list me nahi hain. Redirect routes ignore kiye: ${redirects.join(', ')})`);

const c = { OK: 0, WARN: 0, FAIL: 0 };
rows.forEach((r) => c[r.status]++);
console.log(`\nTOTAL ${rows.length} pages  |  OK: ${c.OK}  WARN: ${c.WARN}  FAIL: ${c.FAIL}`);

const failing = rows.filter((r) => r.status !== 'OK');
const nonImg = failing.filter((r) => r.issues.replace('og:image file missing', '').replace(/[; ]/g, '') !== '');
console.log('\n===== SIRF PAGE-LEVEL PROBLEM (og:image ko chhod kar) =====');
if (!nonImg.length) console.log(' Koi nahi.');
nonImg.forEach((r) => console.log(` ${r.status}  ${r.url}  ->  ${r.issues.replace('og:image file missing; ', '').replace('; og:image file missing', '').replace('og:image file missing', '')}`));

// ---------- CSV ----------
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
const head = ['no', 'url', 'source', 'title', 'titleLen', 'description', 'descLen', 'titleUnique', 'descUnique', 'ogImage', 'schema', 'status', 'issues'];
const csv = [head.join(',')].concat(rows.map((r) =>
  [r.no, r.url, r.src, r.title, r.titleLen, r.desc, r.descLen, r.tu, r.du, r.img, r.schema, r.status, r.issues].map(q).join(','))).join('\n');
fs.writeFileSync('seo-report.csv', '\ufeff' + csv);
console.log('\nseo-report.csv bana di (Excel me khol lo).');
