/**
 * postbuild.cjs
 * -------------
 * Runs after `ng build` (npm run build does both).
 *
 * Angular prerenders every page into  <route>/index.html  with its own head
 * (title, description, canonical, Open Graph, schema) AND its full body text.
 * Apache serves a flat  <route>.html  file for each address (see .htaccess),
 * so this script:
 *   1. moves  about/index.html  ->  about.html   (the homepage stays index.html)
 *   2. uses the prerendered 404 page as 404.html (the ErrorDocument)
 *   3. adds <lastmod> to the blog guides in sitemap.xml (dates come from blog.data.ts)
 *   4. checks every URL in sitemap.xml: own file, own title, own canonical, one H1,
 *      real text in the HTML. The build fails if any check fails.
 *
 * Adding a NEW Angular route needs no change here: it is prerendered by
 * src/app/app.routes.server.ts ('**').
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://drsaketmundhada.com';

function findDist() {
  for (const c of [path.join(ROOT, 'dist', 'dr.saket', 'browser'), path.join(ROOT, 'dist', 'dr.saket')]) {
    if (fs.existsSync(path.join(c, 'index.html'))) return c;
  }
  console.error('dist/dr.saket/browser/index.html not found. Run "ng build" first.');
  process.exit(1);
}

const dist = findDist();

// ---------- 1. flatten  x/index.html -> x.html ----------
function flatten(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (dir === dist && entry.name === 'assets') continue;
    const sub = path.join(dir, entry.name);
    flatten(sub); // children first
    const idx = path.join(sub, 'index.html');
    if (fs.existsSync(idx)) {
      const target = path.join(dir, entry.name + '.html');
      fs.copyFileSync(idx, target);
      fs.unlinkSync(idx);
    }
    if (fs.readdirSync(sub).length === 0) fs.rmdirSync(sub);
  }
}
flatten(dist);

// ---------- 2. 404 page: no canonical, keep noindex ----------
const f404 = path.join(dist, '404.html');
if (fs.existsSync(f404)) {
  let h = fs.readFileSync(f404, 'utf8');
  h = h.replace(/<link\b[^>]*rel="canonical"[^>]*>\s*/i, '');
  if (!/name="robots"[^>]*noindex/i.test(h)) {
    h = h.replace('</head>', '<meta name="robots" content="noindex, nofollow"></head>');
  }
  fs.writeFileSync(f404, h, 'utf8');
}

// ---------- 3. sitemap lastmod for blog guides ----------
const sitemapPath = path.join(dist, 'sitemap.xml');
try {
  const data = fs.readFileSync(path.join(ROOT, 'src', 'app', 'blog', 'blog.data.ts'), 'utf8');
  const posts = [];
  const re = /slug:\s*'([^']+)'[\s\S]*?date:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(data))) posts.push({ slug: m[1], date: m[2] });
  let xml = fs.readFileSync(sitemapPath, 'utf8');
  posts.forEach(p => {
    const d = new Date(p.date + ' 12:00:00');
    if (isNaN(d.getTime())) return;
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    xml = xml.replace(
      new RegExp(`<url><loc>${SITE}/${p.slug}</loc></url>`),
      `<url><loc>${SITE}/${p.slug}</loc><lastmod>${iso}</lastmod></url>`
    );
  });
  fs.writeFileSync(sitemapPath, xml, 'utf8');
} catch (e) {
  console.warn('sitemap lastmod skipped:', e.message);
}

// ---------- 4. checks ----------
const xml = fs.readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1]);
const titles = new Map();
const problems = [];

const textWords = html =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

urls.forEach(u => {
  const p = u.replace(SITE, '') || '/';
  const file = path.join(dist, p === '/' ? 'index.html' : p.replace(/^\//, '') + '.html');
  if (!fs.existsSync(file)) return problems.push(`${p}: no HTML file`);
  const h = fs.readFileSync(file, 'utf8');
  const title = (h.match(/<title>([^<]*)<\/title>/i) || [])[1];
  const canon = (h.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i) || [])[1];
  const h1s = (h.match(/<h1[\s>]/gi) || []).length;
  const expectCanon = p === '/' ? `${SITE}/` : u;
  if (!title) problems.push(`${p}: no <title>`);
  if (titles.has(title)) problems.push(`${p}: same title as ${titles.get(title)}`);
  titles.set(title, p);
  if (canon !== expectCanon) problems.push(`${p}: canonical is ${canon}, expected ${expectCanon}`);
  if (h1s !== 1) problems.push(`${p}: ${h1s} <h1> elements`);
  if (textWords(h) < 150) problems.push(`${p}: only ${textWords(h)} words in the HTML`);
  if (/YOUR_ZOHO_WIDGET_CODE|maps\/undefined/.test(h)) problems.push(`${p}: placeholder text found`);
});

console.log(`\nPostbuild: ${urls.length} sitemap URLs checked in ${dist}`);
if (problems.length) {
  console.error('\nSEO CHECK FAILED:');
  problems.forEach(x => console.error('  - ' + x));
  process.exit(1);
}
console.log('All sitemap URLs have their own HTML file, title, canonical, one H1 and body text.');
