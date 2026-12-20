import { mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseCatalog, escape as e } from './catalog.mjs';
const data = parseCatalog();
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src/app.js', 'dist/app.js');
cpSync('src/style.css', 'dist/style.css');
writeFileSync('dist/catalog.json', JSON.stringify(data));
const link = l => `<a href="${e(l.url)}">${e(l.label)}</a>`;
const staticBody = data.chapters.map(c => `<section id="chapter-${c.id}"><h2>Chapter ${c.number}: ${e(c.title)}</h2><p>${c.links.map(link).join(' | ')}</p><h3>Optional extra activities</h3><ul>${c.extras.map(l => `<li>${link(l)}</li>`).join('')}</ul><h3>Student learning outcomes</h3>${c.objectives.map(o => `<section><h4><a href="${e(o.url)}">SLO ${o.number}: ${e(o.title)}</a></h4><p>${o.resources.map(link).join(' | ')}</p></section>`).join('')}${c.credits.map(link).join(' ')}</section>`).join('');
writeFileSync('dist/full-index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Complete resource index | BIOL 2401</title><link rel="icon" type="image/png" href="assets/icon-192.png"><link rel="stylesheet" href="assets/lsc-brand.css"><link rel="stylesheet" href="style.css"></head><body class="lsc-product"><a class="lsc-skip" href="#main">Skip to resources</a><main id="main" class="wrap full-index"><a href="./">Return to searchable index</a><h1>Complete BIOL 2401 resource index</h1><p>All ${data.stats.links.toLocaleString('en-US')} source links. Class activities require classroom access. Optional practice does not affect scores.</p><p>${data.globals.map(link).join(' | ')}</p><nav aria-label="Chapters"><ul>${data.chapters.map(c=>`<li><a href="#chapter-${c.id}">Chapter ${c.number}: ${e(c.title)}</a></li>`).join('')}</ul></nav>${staticBody}</main></body></html>`);
function files(dir, prefix = '') { return readdirSync(dir, {withFileTypes:true}).flatMap(f => f.isDirectory() ? files(`${dir}/${f.name}`,`${prefix}${f.name}/`) : [`${prefix}${f.name}`]); }
const assets = files('dist').filter(p => p !== 'sw.js');
const hash = createHash('sha256');
for (const file of assets.sort()) hash.update(file).update(readFileSync('dist/'+file));
const version = hash.digest('hex').slice(0, 12);
writeFileSync('dist/sw.js', readFileSync('src/sw.js','utf8').replace('__VERSION__',version).replace('__ASSETS__', JSON.stringify(assets.map(p=>'./'+p))));
console.log(`Built ${data.stats.chapters} chapters, ${data.stats.objectives} objectives, ${data.stats.extras} extra activities, ${data.stats.links} links.`);
