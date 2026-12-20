import { mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseCatalog } from './catalog.mjs';
import { renderFullIndex, renderAdditionalResources } from '../lib/catalog.mjs';
import { loadLiveCatalog } from '../lib/live-catalog.mjs';
const data = process.env.NETLIFY === 'true'
  ? await loadLiveCatalog().catch(()=>{console.warn('Live Google Doc unavailable; building the checked-in snapshot.');return parseCatalog();})
  : parseCatalog();
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src/app.js', 'dist/app.js');
cpSync('src/style.css', 'dist/style.css');
writeFileSync('dist/catalog.json', JSON.stringify(data));
writeFileSync('dist/index.html',readFileSync('public/index.html','utf8').replace('<!-- ADDITIONAL_RESOURCES -->',renderAdditionalResources(data.additionalResources)));
writeFileSync('dist/full-index.html',renderFullIndex(data));
function files(dir, prefix = '') { return readdirSync(dir, {withFileTypes:true}).flatMap(f => f.isDirectory() ? files(`${dir}/${f.name}`,`${prefix}${f.name}/`) : [`${prefix}${f.name}`]); }
// Netlify may place deployment config in dist; those reserved files are not public URLs.
const assets = [...new Set([...files('public'),'app.js','style.css','catalog.json','full-index.html'])]
  .filter(p=>!['sw.js','netlify.toml','_headers','_redirects'].includes(p));
const hash = createHash('sha256');
for (const file of assets.sort()) hash.update(file).update(readFileSync('dist/'+file));
const version = hash.digest('hex').slice(0, 12);
writeFileSync('dist/sw.js', readFileSync('src/sw.js','utf8').replace('__VERSION__',version).replace('__ASSETS__', JSON.stringify(assets.map(p=>'./'+p))));
console.log(`Built ${data.stats.chapters} chapters, ${data.stats.objectives} objectives, ${data.stats.extras} extra activities, ${data.stats.links} links.`);
