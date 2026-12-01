// audit-seo-service.js
// seo.service.ts (PAGE_SEO / SERVICE_SEO / slug lists) ko app.routes.ts se match karta hai.
// Chalao:  node audit-seo-service.js
const fs = require('fs');
const path = require('path');

const svcPath = process.argv[2] || 'src/app/seo.service.ts';
const routesPath = process.argv[3] || 'src/app/app.routes.ts';
if (!fs.existsSync(svcPath)) { console.log('Nahi mila:', svcPath); process.exit(1); }

const read = (p) => fs.readFileSync(p, 'utf8');
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== 'node_modules') walk(p, out); } else out.push(p);
  }
  return out;
};
const unesc = (s) => s.replace(/\\'/g, "'");
const last = (s) => s.replace(/^\/+|\/+$/g, '').split('/').pop();

const svc = read(svcPath);

// ---- 1. entries (PAGE_SEO + SERVICE_SEO) ----
const entryRe = /'([^']+)'\s*:\s*\{\s*title:\s*'((?:[^'\\]|\\.)*)'\s*,\s*description:\s*'((?:[^'\\]|\\.)*)'/g;
const entries = [...svc.matchAll(entryRe)].map((m) => ({
  key: m[1], title: unesc(m[2]), desc: unesc(m[3]), kind: m[1].startsWith('/') ? 'PAGE' : 'SERVICE',
}));
const pageKeys = new Set(entries.filter((e) => e.kind === 'PAGE').map((e) => e.key));
const svcKeys = new Set(entries.filter((e) => e.kind === 'SERVICE').map((e) => e.key));
console.log(`\nseo.service.ts me ${entries.length} entries mili (PAGE: ${pageKeys.size}, SERVICE: ${svcKeys.size})`);

// ---- 2. slug lists ----
const slugLists = {};
for (const m of svc.matchAll(/const\s+(\w+_SLUGS)\s*:\s*string\[\]\s*=\s*\[([\s\S]*?)\]/g))
  slugLists[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);

// ---- 3. routes ----
const routes = new Set();
if (fs.existsSync(routesPath)) {
  for (const m of read(routesPath).matchAll(/\bpath\s*:\s*['"`]([^'"`]*)['"`]/g))
    if (m[1] && m[1] !== '**' && !m[1].includes(':')) routes.add(m[1].replace(/^\/+|\/+$/g, ''));
} else console.log('app.routes.ts nahi mila:', routesPath);

const allFiles = walk('src');
// slug files (service-slugs.ts jaisi) se bhi slugs lo
const slugFileSlugs = new Set();
for (const f of allFiles.filter((f) => /slug/i.test(path.basename(f)) && f.endsWith('.ts'))) {
  for (const m of read(f).matchAll(/['"`]([a-z0-9]+(?:-[a-z0-9]+)+)['"`]/g)) slugFileSlugs.add(m[1]);
}
// location folders
const locDir = 'src/app/location';
const locFolders = fs.existsSync(locDir)
  ? fs.readdirSync(locDir).filter((d) => fs.statSync(path.join(locDir, d)).isDirectory()) : [];

const known = new Set([...routes, ...slugFileSlugs, ...Object.values(slugLists).flat()]);
console.log(`Routes: ${routes.size}, slug-file slugs: ${slugFileSlugs.size}, location folders: ${locFolders.length}`);

// ---- A. har route ka SEO status ----
console.log('\n=== A) ROUTES KA SEO STATUS ===');
const rows = [];
for (const r of [...routes].sort()) {
  const l = last(r);
  let src;
  if (r === '') src = 'DEFAULT_SEO (home)';
  else if (pageKeys.has('/' + r)) src = 'PAGE_SEO';
  else if (svcKeys.has(l)) src = 'SERVICE_SEO';
  else if (/specialist/.test(l)) src = 'location (auto)';
  else if (r.startsWith('blog/')) src = 'blog (component set karta hai)';
  else src = 'FALLBACK  <-- apna entry nahi';
  rows.push({ route: '/' + r, seo: src });
}
console.table(rows);

// ---- B. slugs jinka SERVICE_SEO nahi ----
console.log('\n=== B) SLUG LISTS ME HAIN PAR SERVICE_SEO ENTRY NAHI ===');
let b = 0;
for (const [name, list] of Object.entries(slugLists))
  list.filter((s) => !svcKeys.has(s)).forEach((s) => { b++; console.log(` [${name}] ${s}`); });
if (!b) console.log(' Sab slugs ka entry hai.');

// ---- C. dead / galat slug keys ----
console.log('\n=== C) SERVICE_SEO KEYS JO KISI ROUTE/SLUG FILE SE MATCH NAHI HUE (slug galat ho sakta hai) ===');
const knownLast = new Set([...known].map(last));
let c = 0;
[...svcKeys].filter((k) => !knownLast.has(k)).forEach((k) => { c++; console.log(' -', k); });
if (!c) console.log(' Sab keys match hui.');

// ---- D. length + duplicates + typos ----
console.log('\n=== D) LENGTH / DUPLICATE / TYPO ===');
const issues = [];
for (const e of entries) {
  if (e.title.length > 60) issues.push(`[title ${e.title.length}ch >60] ${e.key}`);
  if (e.desc.length > 160) issues.push(`[desc ${e.desc.length}ch >160] ${e.key}`);
  if (e.desc.length < 70) issues.push(`[desc ${e.desc.length}ch <70] ${e.key}`);
  if (/[,;][A-Za-z]/.test(e.desc)) issues.push(`[comma ke baad space nahi] ${e.key}`);
  if (/nagpur[a-z]/i.test(e.desc + ' ' + e.title)) issues.push(`[Nagpur se chipka word] ${e.key}`);
}
issues.forEach((i) => console.log(' ', i));
if (!issues.length) console.log(' Koi issue nahi.');
for (const prop of ['title', 'desc']) {
  const map = {};
  entries.forEach((e) => (map[e[prop]] = (map[e[prop]] || []).concat(e.key)));
  Object.entries(map).filter(([, k]) => k.length > 1)
    .forEach(([v, k]) => console.log(`  DUPLICATE ${prop}: "${v.slice(0, 50)}" -> ${k.join(', ')}`));
}

// ---- E. location pages (auto-generated) ----
console.log('\n=== E) LOCATION PAGES (auto title) ===');
const nameFromSlug = (s) => s.replace(/-in-nagpur$/, '').replace(/-treatment$/, '').split('-')
  .map((w) => (/^(acl|pcl|hto|prp|gfc|avn|slap|goldic)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');
const locRows = locFolders.map((f) => {
  const title = `${nameFromSlug(f)} | Dr. Saket Mundhada`;
  const m = f.match(/near-(.+)-nagpur$/);
  return { folder: f.slice(0, 55), area: m ? m[1] : '(main)', titleLen: title.length, inRoutes: routes.has(f) || routes.has('location/' + f) || known.has(f) ? 'yes' : 'NO' };
});
if (locRows.length) console.table(locRows); else console.log(' Location folders nahi mile.');

// ---- F. og image ----
console.log('\n=== F) OG IMAGE ===');
const im = svc.match(/DEFAULT_OG_IMAGE\s*=\s*`\$\{SITE\}([^`]+)`/);
if (im) {
  const rel = im[1].replace(/^\/+/, '');
  const found = ['src/' + rel, 'public/' + rel].find(fs.existsSync);
  console.log(` Default og:image: ${im[1]} -> ${found ? 'file mili' : 'FILE NAHI MILI (404 aayega)'}`);
}
console.log(' Note: service sab pages (blog ke alawa) ko ek hi og:image deti hai.');

// ---- G. schema ----
console.log('\n=== G) STRUCTURED DATA (schema) ===');
const schemaFiles = allFiles.filter((f) => /\.(ts|html)$/.test(f) && /ld\+json|schema\.org|"@context"|'@context'/.test(read(f)));
if (schemaFiles.length) schemaFiles.forEach((f) => console.log(' ', f));
else console.log(' Kahin bhi schema nahi mila.');
console.log(' (seo.service.ts khud schema set nahi karti.)');

console.log('\nKhatam.');
