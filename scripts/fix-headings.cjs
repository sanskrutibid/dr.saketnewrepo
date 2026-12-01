/**
 * fix-headings.cjs  -  heading order theek karta hai (H1 -> H2 -> H3 ... bina level skip kiye)
 *
 * Chalane ka tarika (project root se):
 *    node scripts/fix-headings.cjs --dry     (sirf dikhata hai, kuch badalta nahi)
 *    node scripts/fix-headings.cjs           (asli run, har file ka .bak backup banta hai)
 *
 * Kya karta hai:
 *  1. Knee page ke "Knee Deformity" tab par H1 nahi tha -> H1 laga deta hai.
 *  1b. Knee page: pehla H1 ("Advanced Knee Replacement...") har tab par dikhta tha, isliye baaki tabs par
 *      2 H1 ho jaate the -> ab sirf pehle tab (Knee Replacement) par dikhega.
 *  2. knee + location pages ke templates mein jahan heading level skip hota hai
 *     (jaise h1 -> h3, h1 -> h6, h2 -> h4) wahan tag ko sahi level par laata hai.
 *  3. Dikhne wala size SAME rehta hai (jahan zaroori ho wahan h2/h3.. wali bootstrap class jod deta hai).
 *  4. Sirf tag ka level badalta hai. Text, class, baaki code, .ts files kuch nahi chhuta.
 * Dobara chalane par kuch nahi badlega (safe).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry');

const KNEE = path.join(ROOT, 'src/app/knee/knee.component.html');
const LOC_DIR = path.join(ROOT, 'src/app/location');
const DEFORMITY_H1 = 'Knee Deformity Correction for Better Alignment and Stability';

function listHtml(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(listHtml(p));
    else if (e.name.endsWith('.component.html')) out.push(p);
  }
  return out;
}

const HEAD_RE = /<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;

function fixOrder(html) {
  const opens = (html.match(/<h[1-6]\b/gi) || []).length;
  const found = (html.match(HEAD_RE) || []).length;
  if (opens !== found) throw new Error('heading tags match nahi hue, file skip');

  const stack = []; // { orig, nw }
  let changed = 0;
  const out = html.replace(HEAD_RE, (m, lvl, attrs, inner) => {
    const orig = Number(lvl);
    while (stack.length && stack[stack.length - 1].orig >= orig) stack.pop();
    const nw = stack.length ? stack[stack.length - 1].nw + 1 : orig;
    stack.push({ orig, nw });
    if (nw === orig) return m;
    changed++;

    // size same rakhne ke liye: agar pehle se koi h1..h6 size class nahi hai to purane level ki class jodo
    let a = attrs;
    const hasSizeClass = /class\s*=\s*"[^"]*\bh[1-6]\b[^"]*"/i.test(a);
    if (!hasSizeClass) {
      if (/class\s*=\s*"/i.test(a)) a = a.replace(/class\s*=\s*"([^"]*)"/i, (_, c) => `class="${c.trim()} h${orig}"`);
      else a = ` class="h${orig}"` + a;
    }
    return `<h${nw}${a}>${inner}</h${nw}>`;
  });
  return { out, changed };
}

function fixKneeDeformityH1(html) {
  // "Understanding Knee Deformities" abhi h2 hai aur us tab par koi H1 nahi
  const re = /<h2(\s+class="mb-4 text-primary")>\s*Understanding Knee Deformities\s*<\/h2>/i;
  if (!re.test(html)) return { out: html, changed: 0 };
  return {
    out: html.replace(re, `<h1 class="mb-4 text-primary h2">${DEFORMITY_H1}</h1>`),
    changed: 1
  };
}

function fixKneeTopH1(html) {
  const re = /<h1(\s+class="mb-3 text-danger h3">\s*Advanced Knee Replacement)/;
  if (!re.test(html)) return { out: html, changed: 0 };
  return { out: html.replace(re, '<h1 *ngIf="selectedTab === 0"$1'), changed: 1 };
}

const files = [KNEE, ...listHtml(LOC_DIR)];
let total = 0;
let touched = 0;

for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (!fs.existsSync(f)) { console.log('NOT FOUND:', rel); continue; }
  const src = fs.readFileSync(f, 'utf8');
  let html = src;
  let n = 0;

  try {
    if (f === KNEE) {
      const r = fixKneeDeformityH1(html);
      html = r.out; n += r.changed;
      const r1 = fixKneeTopH1(html);
      html = r1.out; n += r1.changed;
    }
    const r2 = fixOrder(html);
    html = r2.out; n += r2.changed;
  } catch (e) {
    console.log('SKIP (' + e.message + '):', rel);
    continue;
  }

  if (n === 0) { console.log('ok (kuch nahi badla):', rel); continue; }
  touched++;
  total += n;
  console.log(`${DRY ? '[DRY] ' : ''}${rel}  -> ${n} heading badli`);
  if (!DRY) {
    fs.writeFileSync(f + '.bak', src, 'utf8');
    fs.writeFileSync(f, html, 'utf8');
  }
}

console.log(`\n${DRY ? 'DRY RUN - ' : ''}${touched} files, ${total} headings.` + (DRY ? ' Asli run ke liye --dry hatao.' : ' Backup: <file>.bak'));
