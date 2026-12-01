// local-test.js  ->  PROJECT ROOT se chalao (ng build + node prerender-seo.js ke BAAD)
//   node local-test.js           -> automatic check: har page ka raw HTML (bina JavaScript) unique hai ya nahi
//   node local-test.js --serve   -> site http://localhost:8080 par chalao (browser / curl.exe se khud dekhne ke liye)
// Ye Apache jaisa hi kaam karta hai: file mile to wahi, nahi to  <url>.html, nahi to index.html.
const fs = require('fs');
const path = require('path');
const http = require('http');
const ROOT = process.cwd();
const OUT = ['dist/dr.saket/browser', 'dist/dr.saket'].map(d => path.join(ROOT, d)).find(d => fs.existsSync(path.join(d, 'index.html')));
if (!OUT) { console.log('ERROR: dist nahi mila. Pehle: ng build  aur  node prerender-seo.js'); process.exit(1); }
const PORT = 8080;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.length > 1 && p.endsWith('/')) { res.writeHead(301, { Location: p.slice(0, -1) }); return res.end(); } // trailing slash hatao
  const rel = p.replace(/^\/+/, '');
  const isFile = f => fs.existsSync(f) && fs.statSync(f).isFile();
  let file = path.join(OUT, rel);
  if (!rel || !isFile(file)) {
    if (rel && isFile(file + '.html')) file = file + '.html';   // prerendered page
    else file = path.join(OUT, 'index.html');                   // Angular fallback
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const get = url => new Promise((resolve, reject) => {
  http.get('http://localhost:' + PORT + url, r => {
    let d = ''; r.on('data', c => d += c); r.on('end', () => resolve({ status: r.statusCode, body: d }));
  }).on('error', reject);
});

server.listen(PORT, async () => {
  if (process.argv.includes('--serve')) {
    console.log('Site chal rahi hai:  http://localhost:' + PORT + '   (band karne ke liye Ctrl+C)');
    console.log('Test:  curl.exe -s http://localhost:' + PORT + '/knee-replacement-in-nagpur | Select-String "og:image","canonical"');
    return;
  }
  // ---- sab .html files ke URL banao ----
  const urls = [];
  (function walk(d, base) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      if (e.isDirectory()) return walk(path.join(d, e.name), base + e.name + '/');
      if (!e.name.endsWith('.html')) return;
      if (['404.html'].includes(e.name) || e.name.startsWith('google')) return;
      urls.push(e.name === 'index.html' && base === '' ? '/' : '/' + base + e.name.replace(/\.html$/, ''));
    });
  })(OUT, '');

  const rows = [];
  let problems = 0;
  for (const u of urls) {
    const r = await get(u);
    const h = r.body;
    const g = re => { const m = h.match(re); return m ? m[1] : ''; };
    const row = {
      url: u, status: r.status,
      title: g(/<title>([^<]*)<\/title>/),
      canonical: g(/rel="canonical" href="([^"]*)"/),
      ogTitle: g(/property="og:title" content="([^"]*)"/),
      ogDesc: g(/property="og:description" content="([^"]*)"/),
      ogImage: g(/property="og:image" content="([^"]*)"/),
      schema: g(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/),
      nDesc: (h.match(/name="description"/g) || []).length,
      nCanon: (h.match(/rel="canonical"/g) || []).length,
      nLd: (h.match(/application\/ld\+json/g) || []).length
    };
    if (r.status !== 200 || row.nDesc !== 1 || row.nCanon !== 1 || row.nLd !== 1 || !row.schema || !row.ogImage) {
      problems++; console.log(' \u2718 ' + u + '  status=' + r.status + ' description=' + row.nDesc + ' canonical=' + row.nCanon + ' schema=' + row.nLd);
    }
    rows.push(row);
  }

  // /location/xyz aur /xyz ek hi page -> canonical se ek baar ginte hain
  const seen = new Set(); const uniq = [];
  rows.forEach(r => { if (!seen.has(r.canonical)) { seen.add(r.canonical); uniq.push(r); } });
  console.log('\nHTML files check ki (bina JavaScript chalaye): ' + rows.length + '   alag pages: ' + uniq.length + '\n');

  const fields = [['title', 'Title'], ['ogTitle', 'OG title'], ['ogDesc', 'OG description'], ['ogImage', 'OG image'], ['canonical', 'Canonical'], ['schema', 'Schema (JSON-LD)']];
  fields.forEach(([k, label]) => {
    const groups = {}; uniq.forEach(r => (groups[r[k]] = groups[r[k]] || []).push(r.url));
    const dups = Object.values(groups).filter(a => a.length > 1);
    if (dups.length) { problems += dups.length; console.log(' \u2718 ' + label + ': ' + Object.keys(groups).length + '/' + uniq.length + ' unique'); dups.forEach(d => console.log('      same: ' + d.join(' == '))); }
    else console.log(' \u2714 ' + label + ': ' + uniq.length + '/' + uniq.length + ' unique');
  });

  const home = uniq.find(r => r.url === '/');
  const sameAsHome = uniq.filter(r => r.url !== '/' && (r.title === home.title || r.ogImage === home.ogImage || r.canonical === home.canonical || r.schema === home.schema));
  console.log(sameAsHome.length ? ' \u2718 Homepage jaisa hi: ' + sameAsHome.map(r => r.url).join(', ') : ' \u2714 Koi bhi page homepage jaisa nahi (title, image, canonical, schema)');
  if (sameAsHome.length) problems++;

  // unknown URL par bhi site (index.html fallback) chalni chahiye + trailing slash redirect
  const t = await get('/about'); console.log(' ' + (t.status === 200 ? '\u2714' : '\u2718') + ' /about  -> ' + t.status + ' (redirect nahi)');
  console.log('\n' + (problems === 0 ? 'RESULT: LOCAL PAR SAB THEEK HAI \u2714  Ab live par upload kar sakte ho.' : 'RESULT: ' + problems + ' problem mili \u2718'));
  server.close(); process.exit(problems === 0 ? 0 : 1);
});
