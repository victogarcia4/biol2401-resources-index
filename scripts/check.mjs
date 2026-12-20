import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseCatalog, links, source } from './catalog.mjs';
const data = parseCatalog();
const indexed = [...data.globals, ...data.chapters.flatMap(c=>[...c.links,...c.extras,...c.credits,...c.objectives.flatMap(o=>[{url:o.url},...o.resources])])];
const sourceUrls = links(source).map(l=>l.url).sort();
assert.deepEqual(indexed.map(l=>l.url).sort(),sourceUrls,'Every source link must be indexed exactly once.');
assert.equal(data.chapters.length,12);
const ids = new Set();
for(const c of data.chapters){
  assert(c.objectives.length > 0);
  assert.equal(c.links.length,3,`Chapter ${c.id} needs overview, review and progress links.`);
  for(const o of c.objectives){
    assert(!ids.has(o.id));ids.add(o.id);
    for(const r of o.resources) assert(['slides','video','audio','infographic','class'].includes(r.type),`Unknown resource type ${r.type}`);
  }
}
const html=readFileSync('dist/full-index.html','utf8');
const builtUrls=[...html.matchAll(/href="(https?:[^\"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')).sort();
assert.deepEqual(builtUrls,sourceUrls,'The no-JavaScript index must preserve every source link.');
assert.deepEqual(JSON.parse(readFileSync('dist/catalog.json','utf8')),data);
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest','utf8'));
for(const icon of manifest.icons)assert(existsSync('dist/'+icon.src));
assert(!readFileSync('dist/sw.js','utf8').includes('__ASSETS__'));
assert(readFileSync('dist/index.html','utf8').includes('lang="en-US"'));
console.log('PASS: Every one of '+sourceUrls.length+' source links is preserved in both catalog and full text index.');
console.log('PASS: Chapter structure, resource types, unique outcome IDs, PWA icons and generated offline worker.');
console.log(JSON.stringify(data.stats));
