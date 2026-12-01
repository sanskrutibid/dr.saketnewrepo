// audit-pages.js  -  Angular per-page SEO audit
// Chalao:  node audit-pages.js            (default: src/app)
//          node audit-pages.js src/app
const fs = require('fs');
const path = require('path');

const ROOT = process.argv[2] || 'src/app';
if (!fs.existsSync(ROOT)) {
  console.log('Folder nahi mila:', ROOT);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const read = (p) => fs.readFileSync(p, 'utf8');
const norm = (s) => (s || '').replace(/^\/+|\/+$/g, '').toLowerCase();
const str = (re, src) => { const m = src.match(re); return m ? m[2].trim() : null; };

const files = walk(ROOT);
const tsFiles = files.filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'));

// ---------- PART A: component-level tags ----------
console.log('\n=== A) COMPONENT-LEVEL TAGS ===');
const compChecks = {
  title: /setTitle\(|<title/,
  'og:title': /og:title/,
  'og:desc': /og:description/,
  'og:image': /og:image/,
  'og:url': /og:url/,
  canonical: /canonical/,
  schema: /ld\+json|schema\.org|@context/,
};
const compRows = [];
for (const ts of tsFiles.filter((f) => /\.component\.ts$/.test(f))) {
  const html = ts.replace(/\.ts$/, '.html');
  const src = read(ts) + (fs.existsSync(html) ? read(html) : '');
  const row = { page: path.relative(ROOT, ts) };
  for (const [k, re] of Object.entries(compChecks)) row[k] = re.test(src) ? 'OK' : '--';
  compRows.push(row);
}
if (compRows.length) console.table(compRows);
else console.log('Koi component nahi mila.');

// ---------- PART B: central config (seo-pages.ts etc.) ----------
console.log('\n=== B) CENTRAL SEO CONFIG (har route ka entry) ===');
const cfgFiles = tsFiles.filter((f) => /seo/i.test(path.basename(f)) && !/service|spec/i.test(path.basename(f)));
const entries = [];
const keyRe = /(?:path|url|route|slug)\s*:\s*(['"`])([^'"`]*)\1/g;

for (const f of cfgFiles) {
  const src = read(f);
  const hits = [...src.matchAll(keyRe)];
  hits.forEach((m, i) => {
    const block = src.slice(m.index, i + 1 < hits.length ? hits[i + 1].index : src.length);
    entries.push({
      file: path.basename(f),
      route: norm(m[2]) || '(home)',
      title: str(/\btitle\s*:\s*(['"`])([\s\S]*?)\1/, block),
      description: str(/\b(?:description|desc)\s*:\s*(['"`])([\s\S]*?)\1/, block),
      image: str(/\b(?:ogImage|og_image|image|img)\s*:\s*(['"`])([\s\S]*?)\1/, block),
      schema: /\b(?:schema|jsonLd|structuredData|ldJson)\b/.test(block),
    });
  });
}

if (!cfgFiles.length) {
  console.log('Koi seo config file nahi mili (file naam me "seo" hona chahiye, jaise seo-pages.ts).');
} else if (!entries.length) {
  console.log('Config files mili:', cfgFiles.map((f) => path.basename(f)).join(', '),
    '\nLekin unme path/url/route/slug key wale entries nahi mile. File bhejo, script adjust kar dunga.');
} else {
  const rows = entries.map((e) => ({
    route: e.route,
    title: e.title ? (e.title.length > 60 ? 'LONG' : 'OK') : '--',
    desc: e.description ? (e.description.length > 160 ? 'LONG' : e.description.length < 50 ? 'SHORT' : 'OK') : '--',
    'og:image': e.image ? 'OK' : '--',
    schema: e.schema ? 'OK' : '--',
  }));
  console.table(rows);

  console.log('\nDuplicates:');
  let dup = false;
  for (const prop of ['title', 'description', 'image']) {
    const map = {};
    entries.forEach((e) => e[prop] && (map[e[prop]] = (map[e[prop]] || []).concat(e.route)));
    for (const [v, r] of Object.entries(map)) {
      if (r.length > 1) { dup = true; console.log(` [${prop}] "${v.slice(0, 50)}" -> ${r.join(', ')}`); }
    }
  }
  if (!dup) console.log(' Koi duplicate nahi.');
}

// ---------- PART C: routes vs config ----------
console.log('\n=== C) ROUTES JINKA SEO ENTRY NAHI HAI ===');
const routeFiles = tsFiles.filter((f) => /rout/i.test(path.basename(f)));
const routes = new Set();
for (const f of routeFiles) {
  for (const m of read(f).matchAll(/\bpath\s*:\s*(['"`])([^'"`]*)\1/g)) {
    const r = norm(m[2]);
    if (m[2] !== '**' && !r.includes(':')) routes.add(r || '(home)');
  }
}
if (!routeFiles.length) {
  console.log('Routes file nahi mili (app.routes.ts / app-routing.module.ts). Routes kis file me hain?');
} else if (!entries.length) {
  console.log('Config entries nahi hain, isliye match nahi ho paya.');
} else {
  const have = new Set(entries.map((e) => e.route));
  const missing = [...routes].filter((r) => !have.has(r));
  if (missing.length) missing.forEach((r) => console.log(' -', r));
  else console.log(' Sab routes covered hain.');
}

// ---------- PART D: og images on disk ----------
console.log('\n=== D) OG IMAGES FILES ===');
const ogDirs = ['src/assets/og', 'public/og', 'public/assets/og', 'src/assets/images/og'].filter(fs.existsSync);
if (!ogDirs.length) console.log(' og images ka folder nahi mila.');
else ogDirs.forEach((d) => console.log(' ', d, '->', fs.readdirSync(d).length, 'files'));
const imgs = entries.filter((e) => e.image && !/^https?:/.test(e.image));
const lost = imgs.filter((e) => {
  const clean = e.image.replace(/^\/+/, '');
  return ![`src/${clean}`, `public/${clean}`, clean].some(fs.existsSync);
});
lost.forEach((e) => console.log(`  file nahi mili: ${e.image} (route: ${e.route})`));

console.log('\nKhatam.');
