// check-unique.js  ->  PROJECT ROOT se chalao:   node check-unique.js        (poori list ke liye: node check-unique.js --all)
// Har page ke liye OG title, OG description, OG image, og:url aur schema generate karke check karta hai ki sab UNIQUE hain ya nahi,
// aur homepage kisi dusre page se same to nahi.
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = process.cwd();
const SHOW_ALL = process.argv.includes('--all');
const abs = p => path.join(ROOT, p).replace(/\\/g, '/');

if (!fs.existsSync(path.join(ROOT, 'src/app/services/seo.service.ts'))) { console.log('ERROR: project root se chalao.'); process.exit(1); }
let esbuild;
try { esbuild = require(path.join(ROOT, 'node_modules', 'esbuild')); }
catch (e) { console.log('ERROR: node_modules nahi mila. Pehle chalao:  npm install'); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-uniq-'));
const stubs = path.join(tmp, 'stubs.js');
fs.writeFileSync(stubs, `
export const Injectable=()=>c=>c; export const Inject=()=>()=>{}; export const DOCUMENT='DOC';
export class Title{} export class Meta{} export class Router{} export class NavigationEnd{}
export const filter=()=>x=>x;`);

const entry = path.join(tmp, 'run.ts');
fs.writeFileSync(entry, `
import { SeoService } from ${JSON.stringify(abs('src/app/services/seo.service'))};
import { SchemaService } from ${JSON.stringify(abs('src/app/services/schema.service'))};
import { BLOG_POSTS } from ${JSON.stringify(abs('src/app/blog/blog.data'))};
const fs = require('fs');
const doc:any = { title:'', tags:[] as any[], scripts:[] as any[] };
doc.head = {
  querySelectorAll:(sel:string)=>{
    if(sel.startsWith('script')) return {forEach:(f:any)=>{doc.scripts.length=0}};
    const m = sel.match(/\\[(name|property)="([^"]+)"\\]/);
    return {forEach:(f:any)=>{doc.tags = doc.tags.filter((t:any)=>!(t[m![1]]===m![2]))}};
  },
  querySelector:(sel:string)=>{ const t=doc.tags.find((t:any)=>t.name==='description'); return t?{getAttribute:()=>t.content}:null; },
  appendChild:(s:any)=>doc.scripts.push(s)
};
doc.createElement = ()=>({setAttribute(){}});
const fakeRouter:any = { events:{pipe(){return{subscribe(){}}}}, url:'/' };
const seo:any = new (SeoService as any)({setTitle:(t:string)=>{doc.title=t}}, {addTag:(t:any)=>doc.tags.push(t)}, fakeRouter, doc);
const sch:any = new (SchemaService as any)(fakeRouter, doc);
const read = (p:string)=>fs.readFileSync(p,'utf8');
const routes = read(${JSON.stringify(abs('src/app/app.routes.ts'))});
const slugs = read(${JSON.stringify(abs('src/app/service-slugs.ts'))});
const svc = [...slugs.matchAll(/'([a-z0-9-]+-in-nagpur)'/g)].map((m:any)=>'/'+m[1]);
const loc = [...routes.matchAll(/path: '((?:location\\/)?knee-replacement-specialist[a-z-]*)'/g)].map((m:any)=>'/'+m[1]);
const main = ['/','/services','/about','/location','/gallery','/blog','/contact','/appointment'];
const get = (k:string,v:string)=>{ const t=doc.tags.find((t:any)=>t[k]===v); return t?t.content:''; };
const rows:any[] = [];
const grab = (p:string)=>{
  const g = JSON.parse(doc.scripts[0].text)['@graph'];
  rows.push({ path:p, ogTitle:get('property','og:title'), ogDesc:get('property','og:description'),
    ogImage:get('property','og:image'), ogUrl:get('property','og:url'),
    schemaTypes:g.map((n:any)=>[].concat(n['@type']).join('+')).join(', '), schema:doc.scripts[0].text });
};
[...main,...svc,...loc].forEach(p=>{ seo.updateSeo(p); sch.update(p); grab(p); });
BLOG_POSTS.forEach((b:any)=>{
  const img='https://drsaketmundhada.com/'+encodeURI(b.image);
  seo.setBlogSeo({slug:b.slug,title:b.metaTitle||b.title,description:b.metaDescription||b.shortDescription,image:img});
  sch.blogPost({title:b.title,description:b.metaDescription||b.shortDescription,image:img,slug:b.slug,datePublished:'2026-09-01',category:b.category,tags:b.tags,faqs:b.faqs});
  grab('/blog/'+b.slug);
});
fs.writeFileSync(${JSON.stringify(path.join(tmp, 'rows.json').replace(/\\/g, '/'))}, JSON.stringify(rows));
`);

esbuild.buildSync({
  entryPoints: [entry], bundle: true, platform: 'node', outfile: path.join(tmp, 'out.js'), logLevel: 'error',
  alias: { '@angular/core': stubs, '@angular/common': stubs, '@angular/platform-browser': stubs, '@angular/router': stubs, 'rxjs/operators': stubs }
});
require(path.join(tmp, 'out.js'));
const all = JSON.parse(fs.readFileSync(path.join(tmp, 'rows.json'), 'utf8'));

// /location/xyz aur /xyz ek hi page hain (canonical same) -> ek hi baar ginte hain
const seen = new Set(); const rows = [];
all.forEach(r => { if (!seen.has(r.ogUrl)) { seen.add(r.ogUrl); rows.push(r); } });

const fields = [['ogTitle', 'OG title'], ['ogDesc', 'OG description'], ['ogImage', 'OG image'], ['schema', 'Schema (JSON-LD)']];
const short = u => decodeURIComponent(u.replace('https://drsaketmundhada.com', ''));
let bad = 0;
console.log('\nTotal alag pages checked: ' + rows.length + '  (/location/... aur uska twin ek hi page ginte hain)\n');

fields.forEach(([k, label]) => {
  const groups = {};
  rows.forEach(r => (groups[r[k]] = groups[r[k]] || []).push(r.path));
  const dups = Object.values(groups).filter(a => a.length > 1);
  const n = Object.keys(groups).length;
  if (dups.length) {
    bad += dups.length;
    console.log(' \u2718 ' + label + ': ' + n + '/' + rows.length + ' unique  -> DUPLICATE:');
    dups.forEach(d => console.log('      same: ' + d.join('  ==  ')));
  } else console.log(' \u2714 ' + label + ': ' + n + '/' + rows.length + ' unique');
});

const home = rows.find(r => r.path === '/');
console.log('\nHomepage vs baaki pages:');
fields.forEach(([k, label]) => {
  const same = rows.filter(r => r.path !== '/' && r[k] === home[k]).map(r => r.path);
  if (same.length) { bad++; console.log(' \u2718 ' + label + ' homepage jaisa hi hai: ' + same.join(', ')); }
  else console.log(' \u2714 ' + label + ': homepage se koi page same nahi');
});
console.log('   Homepage OG image: ' + short(home.ogImage));

if (SHOW_ALL) {
  console.log('\n--- Har page ka OG image aur schema types ---');
  rows.forEach(r => console.log(r.path.padEnd(62) + short(r.ogImage) + '\n' + ' '.repeat(62) + '[' + r.schemaTypes + ']'));
} else console.log('\n(poori list dekhne ke liye:  node check-unique.js --all )');

console.log('\n' + (bad === 0 ? 'RESULT: SAB PAGES UNIQUE HAIN \u2714  (schema, OG title, OG description, OG image)' : 'RESULT: ' + bad + ' problem mili \u2718 (upar dekho)'));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
process.exit(bad === 0 ? 0 : 1);
