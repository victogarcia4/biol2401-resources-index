import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseCatalog, links, source, indexedLinks } from './catalog.mjs';
import { validateCatalog, additionalResources } from '../lib/catalog.mjs';
const data = parseCatalog();
const indexed = indexedLinks(data);
const sourceUrls = [...links(source),...additionalResources].map(l=>l.url).sort();
assert.deepEqual(indexed.map(l=>l.url).sort(),sourceUrls,'Every source link must be indexed exactly once.');
assert.equal(data.chapters.length,12);
const ids = new Set();
for(const c of data.chapters){
  assert(c.objectives.length > 0);
  assert.equal(c.links.length,3,`Chapter ${c.id} needs overview, review and progress links.`);
  for(const o of c.objectives){
    assert(!ids.has(o.id));ids.add(o.id);
    for(const r of o.resources) assert(['slides','video','audio','infographic','class','resource'].includes(r.type),`Unknown resource type ${r.type}`);
  }
}
const html=readFileSync('dist/full-index.html','utf8');
const builtUrls=[...html.matchAll(/href="(https?:[^\"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')).sort();
const builtData=validateCatalog(JSON.parse(readFileSync('dist/catalog.json','utf8')));
assert.deepEqual(builtUrls,indexedLinks(builtData).map(l=>l.url).sort(),'The no-JavaScript index must preserve every source link.');
if(builtData.sync.mode==='snapshot')assert.deepEqual(builtData,data);
assert.equal(builtData.additionalResources.at(-1).url,'https://aids-to-understand-words.netlify.app/');
assert(html.lastIndexOf('aids-to-understand-words.netlify.app')>html.lastIndexOf('SLO 18'));
assert(!/Extra practice|Optional extra activities/i.test(html));
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest','utf8'));
for(const icon of manifest.icons)assert(existsSync('dist/'+icon.src));
assert(!readFileSync('dist/sw.js','utf8').includes('__ASSETS__'));
const cachedAssets=JSON.parse(readFileSync('dist/sw.js','utf8').match(/const ASSETS = (.*);/)[1]);
assert(!cachedAssets.some(p=>['./netlify.toml','./_headers','./_redirects'].includes(p)),'Host-only deployment files must not break offline installation.');
for(const p of cachedAssets)assert(existsSync('dist/'+p));
assert(readFileSync('dist/index.html','utf8').includes('lang="en-US"'));
console.log('PASS: All '+sourceUrls.length+' indexed links, including the supplemental resource, are preserved in the catalog and full text index.');
console.log('PASS: Chapter structure, resource types, unique outcome IDs, PWA icons and generated offline worker.');
console.log(JSON.stringify(data.stats));
