import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadLiveCatalog } from './live-catalog.mjs';
import { renderFullIndex } from './catalog.mjs';

export async function catalogResponse(request,view='json',{fetcher=fetch}={}) {
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  let data;
  try{data=await loadLiveCatalog(fetcher);}
  catch {
    if(view==='json')return Response.json({error:'Live source unavailable. The saved index remains available.'},{status:503,headers:{'Cache-Control':'no-store'}});
    try{data=JSON.parse(await readFile(resolve('dist/catalog.json'),'utf8'));data.sync={...data.sync,mode:'snapshot'};}
    catch{return new Response('The index is temporarily unavailable. Please return to the resource guide.',{status:503});}
  }
  return new Response(request.method==='HEAD'?null:view==='html'?renderFullIndex(data):JSON.stringify(data),{headers:{
    'Content-Type':view==='html'?'text/html; charset=utf-8':'application/json; charset=utf-8',
    'Cache-Control':'public, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control':data.sync.mode==='google-doc'?'public, max-age=60, must-revalidate':'no-store',
    'X-Catalog-Source':data.sync.mode,'X-Content-Type-Options':'nosniff'
  }});
}
