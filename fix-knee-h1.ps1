const fs = require('fs');
const path = require('path');

const ROOT = process.argv[2] || 'src/app';

const checks = {
  title:     /setTitle\(|og:title/,
  'og:desc': /og:description/,
  'og:image':/og:image/,
  'og:url':  /og:url/,
  canonical: /canonical/,
  schema:    /ld\+json|application\/ld|schema\.org|@context/,
};

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.component\.ts$/.test(f)) out.push(p);
  }
  return out;
}

const getVal = (src, prop) => {
  const m = src.match(new RegExp(`['"]${prop}['"]\\s*,\\s*content:\\s*(['"\`])([\\s\\S]*?)\\1`));
  return m ? m[2].trim() : null;
};

const rows = [];
const seen = { 'og:title': {}, 'og:description': {}, 'og:image': {} };

for (const ts of walk(ROOT)) {
  const html = ts.replace(/\.ts$/, '.html');
  const src = fs.readFileSync(ts, 'utf8') + (fs.existsSync(html) ? fs.readFileSync(html, 'utf8') : '');
  const row = { page: path.relative(ROOT, ts) };
  for (const [k, re] of Object.entries(checks)) row[k] = re.test(src) ? '✅' : '❌';

  for (const prop of Object.keys(seen)) {
    const v = getVal(src, prop);
    if (v) (seen[prop][v] = seen[prop][v] || []).push(row.page);
  }
  rows.push(row);
}

console.table(rows);

console.log('\n❌ Pages jisme kuch missing hai:');
rows.filter(r => Object.values(r).includes('❌')).forEach(r => {
  const miss = Object.keys(checks).filter(k => r[k] === '❌');
  console.log(` - ${r.page}  →  ${miss.join(', ')}`);
});

console.log('\n⚠️ Duplicate values:');
for (const [prop, map] of Object.entries(seen))
  for (const [val, pages] of Object.entries(map))
    if (pages.length > 1) console.log(` [${prop}] "${val.slice(0, 60)}" → ${pages.join(', ')}`);