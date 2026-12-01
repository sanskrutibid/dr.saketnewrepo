// seo-audit.js  |  Run: node seo-audit.js          (raw HTML, jaisa WhatsApp/SEO tools dekhte hain)
//                      node seo-audit.js --render  (JavaScript chalane ke baad, jaisa Google dekhta hai)
const fs = require('fs');
const SITE = 'https://drsaketmundhada.com';
const RENDER = process.argv.includes('--render');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36';

const attrs = (tag) => {
  const o = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g))
    o[m[1].toLowerCase()] = m[3] ?? m[4];
  return o;
};

function parse(html) {
  const metas = [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => attrs(m[0]));
  const links = [...html.matchAll(/<link\s[^>]*>/gi)].map((m) => attrs(m[0]));
  const get = (k, v) => (metas.find((a) => a[k] === v) || {}).content || '';
  const title = ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  const canonical = (links.find((a) => a.rel === 'canonical') || {}).href || '';
  const types = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (n) => {
        if (Array.isArray(n)) return n.forEach(walk);
        if (n && typeof n === 'object') {
          if (n['@type']) types.push([].concat(n['@type']).join('/'));
          if (n['@graph']) walk(n['@graph']);
        }
      };
      walk(JSON.parse(m[1]));
    } catch { types.push('INVALID-JSON'); }
  }
  return {
    title, description: get('name', 'description'), canonical,
    ogTitle: get('property', 'og:title'), ogDesc: get('property', 'og:description'),
    ogUrl: get('property', 'og:url'), ogImage: get('property', 'og:image'),
    twImage: get('name', 'twitter:image'), schema: types.join(', '),
  };
}

async function getHtml(url, browser) {
  if (RENDER) {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
    const html = await page.content();
    await page.close();
    return { status: 200, html };
  }
  const r = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  return { status: r.status, html: await r.text() };
}

(async () => {
  const sm = await (await fetch(`${SITE}/sitemap.xml`, { headers: { 'User-Agent': UA } })).text();
  const urls = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  console.log(`${urls.length} pages mile. Mode: ${RENDER ? 'RENDERED (JS)' : 'RAW HTML'}\n`);

  let browser;
  if (RENDER) browser = await (require('puppeteer')).launch();

  const rows = [];
  for (const url of urls) {
    try {
      const { status, html } = await getHtml(url, browser);
      const d = parse(html);
      const issues = [];
      if (status !== 200) issues.push('STATUS ' + status);
      if (!d.title) issues.push('title missing');
      if (!d.description) issues.push('desc missing');
      else if (d.description.length > 160) issues.push('desc>160 (' + d.description.length + ')');
      if (d.canonical.replace(/\/$/, '') !== url.replace(/\/$/, '')) issues.push('canonical != page');
      if (d.ogUrl.replace(/\/$/, '') !== url.replace(/\/$/, '')) issues.push('og:url != page');
      if (!d.ogImage) issues.push('og:image missing');
      if (!d.schema) issues.push('schema missing');
      rows.push({ url, status, ...d, issues });
    } catch (e) {
      rows.push({ url, status: 'ERR', issues: [String(e.message)] });
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  if (browser) await browser.close();

  // Duplicate checks (poori site mein)
  const dup = (key) => {
    const c = {};
    rows.forEach((r) => r[key] && (c[r[key]] = (c[r[key]] || 0) + 1));
    return c;
  };
  const dT = dup('title'), dD = dup('description'), dI = dup('ogImage');
  rows.forEach((r) => {
    if (r.title && dT[r.title] > 1) r.issues.push('title duplicate x' + dT[r.title]);
    if (r.description && dD[r.description] > 1) r.issues.push('desc duplicate x' + dD[r.description]);
    if (r.ogImage && dI[r.ogImage] > 1) r.issues.push('same og:image x' + dI[r.ogImage]);
  });

  // OG image sach mein khulti hai ya nahi
  const imgStatus = {};
  for (const img of [...new Set(rows.map((r) => r.ogImage).filter(Boolean))]) {
    try { imgStatus[img] = (await fetch(img, { method: 'HEAD', headers: { 'User-Agent': UA } })).status; }
    catch { imgStatus[img] = 'ERR'; }
  }

  console.table(rows.map((r) => ({
    page: r.url.replace(SITE, '') || '/',
    title: r.title?.slice(0, 35),
    ogUrl_ok: r.ogUrl?.replace(/\/$/, '') === r.url.replace(/\/$/, '') ? 'YES' : 'NO',
    canon_ok: r.canonical?.replace(/\/$/, '') === r.url.replace(/\/$/, '') ? 'YES' : 'NO',
    schema: r.schema || '-',
    issues: r.issues.length,
  })));

  console.log('\nOG IMAGE STATUS:'); console.log(imgStatus);
  const bad = rows.filter((r) => r.issues.length);
  console.log(`\n${bad.length}/${rows.length} pages mein issues:\n`);
  bad.forEach((r) => console.log(r.url.replace(SITE, '') || '/', '->', r.issues.join(' | ')));

  const csv = ['url,status,title,description,canonical,og:title,og:url,og:image,schema,issues']
    .concat(rows.map((r) => [r.url, r.status, r.title, r.description, r.canonical, r.ogTitle, r.ogUrl, r.ogImage, r.schema, r.issues.join(' | ')]
      .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))).join('\n');
  fs.writeFileSync('seo-report.csv', csv);
  console.log('\nPoori report save hui: seo-report.csv');
})();