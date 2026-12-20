import { createHash } from 'node:crypto';
import { exportUrl, parseCatalog } from './catalog.mjs';

// Fixed public, read-only source. Requests cannot select another document.
export async function loadLiveCatalog(fetcher=fetch) {
  const response=await fetcher(exportUrl,{signal:AbortSignal.timeout(12000),headers:{Accept:'text/markdown, text/plain;q=0.9'}});
  if(!response.ok)throw Error('The course Google Doc could not be read.');
  if(/text\/html/i.test(response.headers.get('content-type')||''))throw Error('The Google Doc requires sign-in or has an invalid export.');
  if(Number(response.headers.get('content-length'))>3_000_000)throw Error('Source export is too large.');
  const text=await response.text();
  if(text.length>3_000_000)throw Error('Source export is too large.');
  const data=parseCatalog(text);
  data.sync={mode:'google-doc',checkedAt:new Date().toISOString(),revision:createHash('sha256').update(text.replace(/\r\n/g,'\n')).digest('hex')};
  return data;
}
