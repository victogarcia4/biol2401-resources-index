import { readFileSync } from 'node:fs';
import { sourceFile, parseCatalog as parseTextCatalog } from '../lib/catalog.mjs';
export { sourceFile, sourceUrl, escape, links, indexedLinks, renderFullIndex } from '../lib/catalog.mjs';
export const source=readFileSync(new URL('../'+sourceFile,import.meta.url),'utf8').replace(/^\uFEFF/,'');
export function parseCatalog(text=source){return parseTextCatalog(text);}
