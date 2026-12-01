// check-project.js
// Run from your Angular project ROOT (the folder that has package.json):
//     node check-project.js
// It checks the SOURCE FILES (no website needed) and tells you which SEO changes are done / missing.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', '.git', '.angular', 'dist', '.vscode']);
const results = [];
const ok = (m) => results.push(['PASS', m]);
const bad = (m) => results.push(['FAIL', m]);
const warn = (m) => results.push(['WARN', m]);

function walk(dir, out = []) {
  let items = [];
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const it of items) {
    if (SKIP.has(it.name)) continue;
    const p = path.join(dir, it.name);
    it.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

if (!fs.existsSync(path.join(ROOT, 'package.json'))) {
  console.log('package.json nahi mila. Is script ko Angular project ke root folder mein chalao.');
  process.exit(1);
}
const files = walk(ROOT);
const src = files.filter((f) => /\.(ts|html)$/.test(f));

// ---------- 1. SEO files present ----------
const pagesFile = files.find((f) => /seo-pages\.ts$/.test(f));
const svcFile = files.find((f) => /seo\.service\.ts$/.test(f));
pagesFile ? ok('seo-pages.ts mila: ' + rel(pagesFile)) : bad('seo-pages.ts project mein NAHI hai (src/app/seo/ mein copy karo)');
svcFile ? ok('seo.service.ts mila: ' + rel(svcFile)) : bad('seo.service.ts project mein NAHI hai (src/app/seo/ mein copy karo)');

// ---------- 2. Page data ----------
let pages = {};
if (pagesFile) {
  const txt = read(pagesFile);
  for (const m of txt.matchAll(/^\s*["']([^"']*)["']\s*:\s*\{(.*)\}\s*,?\s*$/gm)) {
    const body = m[2];
    const g = (k) => ((body.match(new RegExp(k + '\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"')) || [])[1] || '').replace(/\\"/g, '"');
    pages[m[1]] = { title: g('title'), description: g('description'), image: g('image'), kind: g('kind') };
  }
  const n = Object.keys(pages).length;
  n >= 55 ? ok(`SEO_PAGES mein ${n} pages hain`) : bad(`SEO_PAGES mein sirf ${n} pages hain (55 hone chahiye)`);

  const dup = (f) => { const c = {}; Object.values(pages).forEach((p) => (c[p[f]] = (c[p[f]] || 0) + 1)); return Object.entries(c).filter(([k, v]) => k && v > 1); };
  ['title', 'description', 'image'].forEach((f) => {
    const d = dup(f);
    d.length ? bad(`Duplicate ${f}: ${d.length} jagah (jaise "${d[0][0].slice(0, 50)}...")`) : ok(`Saare ${f} unique hain`);
  });
  const longD = Object.entries(pages).filter(([, p]) => p.description.length > 160 || p.description.length < 70);
  longD.length ? bad('Description length galat (70-160 chahiye): ' + longD.map(([k]) => '/' + k).slice(0, 5).join(', ')) : ok('Saari descriptions 70-160 characters ki hain');
  const longT = Object.entries(pages).filter(([, p]) => p.title.length > 65 || !p.title);
  longT.length ? bad('Title length galat: ' + longT.map(([k]) => '/' + k).slice(0, 5).join(', ')) : ok('Saare titles 65 characters ke andar hain');

  const clinic = (txt.match(/CLINIC\s*=\s*\{([\s\S]*?)\n\};/) || [])[1] || '';
  ['telephone', 'streetAddress', 'postalCode'].forEach((k) => {
    const v = (clinic.match(new RegExp(k + "\\s*:\\s*['\"]([^'\"]*)['\"]")) || [])[1];
    v ? ok('CLINIC.' + k + ' bhara hai') : warn('CLINIC.' + k + ' khali hai (schema mein address/phone nahi jayega)');
  });
  /sameAs\s*:\s*\[\s*['"]/.test(clinic) ? ok('CLINIC.sameAs bhara hai') : warn('CLINIC.sameAs khali hai (Google Business Profile / Practo links daalo)');
}

// ---------- 3. Service wired in the app ----------
const wired = src.filter((f) => f !== svcFile && /SeoService/.test(read(f)) && /\.update\s*\(/.test(read(f)));
wired.length ? ok('SeoService use ho rahi hai: ' + wired.map(rel).join(', ')) : bad('SeoService kahin call nahi ho rahi (app.component.ts mein seo.update(...) add karo)');
const nav = src.some((f) => /NavigationEnd/.test(read(f)) && /SeoService/.test(read(f)));
nav ? ok('NavigationEnd par seo.update lagi hai') : bad('NavigationEnd par seo.update nahi lagi, isliye har page par tags nahi badlenge');

// ---------- 4. Routes vs SEO pages ----------
const routeFile = files.find((f) => /app\.routes\.ts$/.test(f)) || files.find((f) => /routing\.module\.ts$/.test(f));
if (routeFile && Object.keys(pages).length) {
  const rt = read(routeFile);
  const paths = [...rt.matchAll(/path\s*:\s*['"]([^'"]*)['"]/g)].map((m) => m[1]).filter((p) => p !== '**');
  const dyn = paths.filter((p) => p.includes(':'));
  const stat = paths.filter((p) => !p.includes(':'));
  ok(`Routes file: ${rel(routeFile)} (${stat.length} static, ${dyn.length} dynamic routes)`);
  const missing = stat.filter((p) => p && !(p in pages));
  missing.length ? bad(`${missing.length} routes ka SEO data NAHI hai: ` + missing.slice(0, 8).map((p) => '/' + p).join(', ')) : ok('Har static route ka SEO data hai');
  const extra = Object.keys(pages).filter((p) => p && !stat.includes(p));
  if (extra.length && !dyn.length) warn(`${extra.length} SEO pages ka route app.routes.ts mein nahi mila: ` + extra.slice(0, 5).join(', '));
  if (dyn.length) warn('Dynamic routes mile (' + dyn.join(', ') + '). Check karo ki in URLs ke liye SEO_PAGES mein key bani hai.');
  /path\s*:\s*['"]\*\*['"]/.test(rt) ? ok('Wildcard (404) route hai') : warn('Wildcard ** route nahi mila (galat URL par 404 page nahi dikhega)');
} else warn('app.routes.ts nahi mila, routes ka match nahi check hua');

// ---------- 5. OG images ----------
const ogDirs = ['public/assets/og', 'src/assets/og'].map((d) => path.join(ROOT, d)).filter((d) => fs.existsSync(d));
if (!ogDirs.length) bad('assets/og folder nahi hai (node gen-og-images.js chalao)');
else {
  const have = new Set(fs.readdirSync(ogDirs[0]));
  const need = [...new Set(Object.values(pages).map((p) => p.image).filter(Boolean))];
  const miss = need.filter((i) => !have.has(i));
  if (!need.length) bad('OG images ka naam seo-pages.ts se nahi mila, isliye images check nahi hui');
  else miss.length ? bad(`${miss.length}/${need.length} OG images file mein nahi hain: ` + miss.slice(0, 5).join(', ')) : ok(`Saari ${need.length} OG images ${rel(ogDirs[0])} mein hain`);
  const small = [...have].filter((f) => fs.statSync(path.join(ogDirs[0], f)).size > 1024 * 1024);
  small.length ? warn('1 MB se badi OG images: ' + small.join(', ')) : ok('Koi OG image 1 MB se badi nahi');
}

// ---------- 6. index.html leftovers ----------
const idx = files.find((f) => /src[\\/]index\.html$/.test(f));
if (idx) {
  const h = read(idx);
  /name=["']keywords["']/.test(h) ? warn('index.html mein meta keywords abhi bhi hai (hata do)') : ok('meta keywords hata diya');
  /YOUR_ZOHO_WIDGET_CODE/.test(h) ? bad('index.html mein Zoho placeholder (YOUR_ZOHO_WIDGET_CODE) abhi bhi hai') : ok('Zoho placeholder nahi hai');
  /bootstrap@5\.0\.2/.test(h) && /bootstrap@5\.3/.test(h) ? warn('Bootstrap CSS 5.0.2 aur JS 5.3.x mismatch') : ok('Bootstrap version mismatch nahi');
  const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  d.length > 160 ? warn(`index.html ki default description ${d.length} characters ki hai (chhoti karo)`) : ok('index.html ki default description theek hai');
} else warn('src/index.html nahi mila');

// ---------- 7. Prerendering ----------
const pkg = read(path.join(ROOT, 'package.json'));
/@angular\/ssr|@nguniversal|prerender/.test(pkg + read(path.join(ROOT, 'angular.json'))) ? ok('Prerender/SSR setup mila') : bad('Prerendering NAHI hai: bina iske WhatsApp/Facebook aur zyada tar SEO tools ko raw HTML mein purane tags hi dikhenge');
const ver = (pkg.match(/"@angular\/core"\s*:\s*"[^\d]*([\d.]+)/) || [])[1];
if (ver) console.log('Angular version:', ver);

// ---------- 8. Built output (if exists) ----------
const dist = path.join(ROOT, 'dist');
if (fs.existsSync(dist)) {
  const dfiles = walk(dist);
  // walk() skips 'dist' by name only inside tree; re-walk manually
  const all = (function w(d, o = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? w(p, o) : o.push(p); } return o; })(dist);
  const og = all.filter((f) => /assets[\\/]og[\\/].*\.jpg$/.test(f));
  og.length >= 55 ? ok(`dist mein ${og.length} OG images hain`) : bad(`dist mein sirf ${og.length} OG images hain: upload se pehle ng build dobara chalao`);
  const aboutIdx = all.find((f) => /about[\\/]index\.html$/.test(f));
  if (aboutIdx) {
    const a = read(aboutIdx);
    /<title>About/i.test(a) && /canonical" href="https:\/\/drsaketmundhada\.com\/about"/.test(a) ? ok('dist/about/index.html mein page ka apna title+canonical hai (prerender kaam kar raha hai)') : bad('dist/about/index.html mein homepage ke tags hain');
  } else bad('dist mein about/index.html nahi hai, matlab pages prerender nahi hue');
} else warn('dist folder nahi mila (ng build abhi nahi chalaya)');

// ---------- print ----------
const icon = { PASS: '[PASS]', FAIL: '[FAIL]', WARN: '[WARN]' };
console.log('\n===== SEO PROJECT CHECK =====\n');
results.forEach(([s, m]) => console.log(icon[s], m));
const c = (s) => results.filter((r) => r[0] === s).length;
console.log(`\nPASS: ${c('PASS')}  |  FAIL: ${c('FAIL')}  |  WARN: ${c('WARN')}`);
console.log(c('FAIL') === 0 ? '\nSab zaroori changes ho gaye hain. Ab ng build karke upload karo, phir node seo-audit.js --render chalao.' : '\nPehle saare [FAIL] theek karo, phir audit chalao.');
