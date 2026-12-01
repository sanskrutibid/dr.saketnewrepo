
const fs = require('fs');
const path = require('path');

const dir = 'dist/dr.saket/browser';

const excluded = [
  'index.html',
  'about.html',
  'services.html',
  'contact.html',
  'gallery.html',
  'blog.html',
  'appointment.html',
  'location.html'
];

const files = fs.readdirSync(dir).filter(file =>
  file.endsWith('.html') && !excluded.includes(file)
);

function get(html, regex) {
  const match = html.match(regex);
  return match ? match[1] : 'MISSING';
}

for (const file of files) {
  const html = fs.readFileSync(path.join(dir, file), 'utf8');

  const schema = get(
    html,
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/
  );

  console.log('\n================================');
  console.log('SERVICE:', file);
  console.log('TITLE:', get(html, /<title>(.*?)<\/title>/s));
  console.log('META DESCRIPTION:', get(html, /<meta name="description" content="(.*?)"/s));
  console.log('CANONICAL:', get(html, /<link rel="canonical" href="(.*?)"/s));
  console.log('OG TITLE:', get(html, /<meta property="og:title" content="(.*?)"/s));
  console.log('OG DESCRIPTION:', get(html, /<meta property="og:description" content="(.*?)"/s));
  console.log('OG IMAGE:', get(html, /<meta property="og:image" content="(.*?)"/s));

  try {
    const data = JSON.parse(schema);
    const types = data['@graph']
      ? data['@graph'].map(item => item['@type']).flat()
      : [data['@type']];

    console.log('SCHEMA TYPES:', types.join(', '));
    console.log('MEDICAL PROCEDURE:', types.includes('MedicalProcedure') ? 'PRESENT' : 'MISSING');
  } catch {
    console.log('SCHEMA: MISSING OR INVALID JSON');
  }
}

console.log('\nTOTAL HTML FILES:', files.length);
