import test from 'node:test';
import assert from 'node:assert/strict';
import { source } from './catalog.mjs';
import { parseCatalog, indexedLinks, renderFullIndex } from '../lib/catalog.mjs';
import { loadLiveCatalog } from '../lib/live-catalog.mjs';
import { catalogResponse } from '../lib/catalog-response.mjs';
import { config as catalogConfig } from '../netlify/functions/catalog.mjs';
import { config as fullIndexConfig } from '../netlify/functions/full-index.mjs';
const response=text=>async()=>new Response(text,{headers:{'Content-Type':'text/x-markdown'}});

test('Netlify routes serve the live index before the bundled static HTML',()=>{
  assert.equal(catalogConfig.path,'/api/catalog');
  assert.deepEqual(fullIndexConfig.path,['/full-index.html','/full-index']);
  assert.equal(fullIndexConfig.preferStatic,false);
});

test('public source edits update titles, destinations and counts without a build',async()=>{
  const original=await loadLiveCatalog(response(source));
  const changed=source.replace('Levels of Organization of the Human Body','Updated organization lesson')
    .replace('https://dr-garcia-human-levels-of-organization.netlify.app/','https://example.org/updated-lesson')
    .replace(/## Extra activities\r?\n/,'## Pre-assessment activities\n\n[New course resource](https://example.org/new-lesson)\n');
  const updated=await loadLiveCatalog(response(changed));
  assert.notEqual(original.sync.revision,updated.sync.revision);
  assert.equal(updated.stats.links,original.stats.links+1);
  assert.equal(updated.chapters[0].extras[0].label,'New course resource');
  assert(indexedLinks(updated).some(l=>l.url==='https://example.org/updated-lesson'&&l.label==='Updated organization lesson'));
  assert.equal(updated.additionalResources.at(-1).url,'https://aids-to-understand-words.netlify.app/');
  const html=renderFullIndex(updated);
  assert(html.includes('https://example.org/new-lesson'));
  assert(html.lastIndexOf('aids-to-understand-words.netlify.app')>html.lastIndexOf('SLO 18'));
});
test('deleted links disappear and identical exports retain their revision',async()=>{
  const initial=await loadLiveCatalog(response(source));
  const same=await loadLiveCatalog(response(source));
  assert.equal(initial.sync.revision,same.sync.revision);
  const changed=source.replace(/\[Levels of Organization of the Human Body\]\([^)]*\)/,'');
  const removed=await loadLiveCatalog(response(changed));
  assert.equal(removed.stats.links,initial.stats.links-1);
  assert(!indexedLinks(removed).some(l=>l.label==='Levels of Organization of the Human Body'));
});
test('invalid exports and ambiguous source structure are rejected',async()=>{
  await assert.rejects(loadLiveCatalog(async()=>new Response('Sign in',{status:403})));
  await assert.rejects(loadLiveCatalog(async()=>new Response('<html>Sign in</html>',{headers:{'Content-Type':'text/html'}})));
  assert.throws(()=>parseCatalog('No course structure'));
  assert.throws(()=>parseCatalog(source.replace('# Chapter 02:','# Chapter 01:')));
});
test('upstream failure preserves the fallback HTML and returns a retryable API error',async()=>{
  const fetcher=async()=>{throw Error('Network unavailable');};
  const json=await catalogResponse(new Request('https://index.example/api/catalog'),'json',{fetcher});
  assert.equal(json.status,503);
  assert.equal(json.headers.get('Cache-Control'),'no-store');
  const html=await catalogResponse(new Request('https://index.example/full-index.html'),'html',{fetcher});
  assert.equal(html.status,200);
  assert.equal(html.headers.get('X-Catalog-Source'),'snapshot');
  assert((await html.text()).includes('Aids to Understanding Words'));
});
test('server response reflects changed source and safely escapes source titles',async()=>{
  const changed=source.replace('Origins of medical science','Origins <script>alert(1)</script>');
  const res=await catalogResponse(new Request('https://index.example/full-index.html'),'html',{fetcher:response(changed)});
  assert.equal(res.status,200);
  const html=await res.text();
  assert(html.includes('&lt;script&gt;'));
  assert(!html.includes('<script>alert'));
  const method=await catalogResponse(new Request('https://index.example/api/catalog',{method:'POST'}));
  assert.equal(method.status,405);
});
