export const sourceFile = 'BIOL 2401 _ Anatomy & Physiology I Resource Guide.md';
export const sourceUrl = 'https://docs.google.com/document/d/1GoCfk6nvYFYOBjo7RTolLrW0AgTkrm_aLEIX1Oxa0Nw/edit';
export const exportUrl = 'https://docs.google.com/document/d/1GoCfk6nvYFYOBjo7RTolLrW0AgTkrm_aLEIX1Oxa0Nw/export?format=md';
export const additionalResources = [{label:'Aids to Understanding Words',url:'https://aids-to-understand-words.netlify.app/',description:'Explore word parts and healthcare terminology.'}];
export const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const links = text => [...text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g)].map(m => ({label:m[1].replaceAll('**',''),url:m[2]}));
export const indexedLinks = data => [...data.globals,...data.chapters.flatMap(c=>[...c.links,...c.extras,...c.credits,...c.objectives.flatMap(o=>[{url:o.url},...o.resources])]),...data.additionalResources];

export function validateCatalog(data) {
  if(!data.chapters.length || !data.stats.objectives)throw Error('The source has no usable chapters or learning outcomes.');
  const ids=new Set();
  for(const c of data.chapters) {
    if(ids.has(`ch-${c.id}`))throw Error('Duplicate chapter ID.');
    ids.add(`ch-${c.id}`);
    if(!c.objectives.length)throw Error(`Chapter ${c.number} has no learning outcomes.`);
    for(const o of c.objectives) {
      if(ids.has(o.id))throw Error('Duplicate learning outcome ID.');
      ids.add(o.id);
    }
  }
  for(const l of indexedLinks(data)) {
    if(!['https:','http:'].includes(new URL(l.url).protocol))throw Error('Unsupported resource URL.');
  }
  if(indexedLinks(data).length!==data.stats.links)throw Error('The catalog does not preserve all source links.');
  return data;
}

export function parseCatalog(markdown) {
  const source=markdown.replace(/^\uFEFF/,'');
  const chapters=[],globals=[];
  let chapter,slo,section;
  for(const line of source.split(/\r?\n/)) {
    const heading=line.match(/^# Chapter (\d+): (.+)$/);
    if(heading) {
      chapter={id:Number(heading[1]),number:heading[1],title:heading[2],links:[],extras:[],credits:[],objectives:[]};
      chapters.push(chapter);slo=null;section=null;continue;
    }
    if(line.startsWith('## ')){section=line.slice(3).trim();slo=null;continue;}
    const found=links(line);
    if(!found.length)continue;
    if(!chapter){globals.push(...found);continue;}
    if(found[0].label.startsWith('SLO ')) {
      const match=found[0].label.match(/^SLO (\d+): (.+)$/);
      if(!match||found.length!==1)throw Error('Invalid SLO heading.');
      slo={id:`${chapter.id}-${Number(match[1])}`,number:match[1],title:match[2],url:found[0].url,resources:[]};
      chapter.objectives.push(slo);continue;
    }
    if(found.some(l=>/credits|licenses/i.test(l.label))){chapter.credits.push(...found);continue;}
    if(slo) {
      slo.resources.push(...found.map(l=>({...l,type:/^S\d+$/.test(l.label)?'slides':/protected/i.test(l.label)?'class':/video|youtube/i.test(l.label)?'video':/^(audio|infographic)$/i.test(l.label)?l.label.toLowerCase():'resource'})));
    } else if(/^(Extra activities|Extra practice|Pre-assessment activities)$/i.test(section))chapter.extras.push(...found);
    else chapter.links.push(...found);
  }
  const sourceLinks=links(source);
  const data={title:'BIOL 2401 Resource Guide',sourceUrl,globals,chapters,additionalResources:additionalResources.map(l=>({...l})),sync:{mode:'snapshot',checkedAt:null,revision:null},stats:{
    chapters:chapters.length,objectives:chapters.reduce((n,c)=>n+c.objectives.length,0),extras:chapters.reduce((n,c)=>n+c.extras.length,0),sourceLinks:sourceLinks.length,links:sourceLinks.length+additionalResources.length,
    slides:chapters.flatMap(c=>c.objectives).flatMap(o=>o.resources).filter(r=>r.type==='slides').length
  }};
  validateCatalog(data);
  const parsed=indexedLinks(data).slice(0,-additionalResources.length).map(l=>l.url).sort();
  if(JSON.stringify(parsed)!==JSON.stringify(sourceLinks.map(l=>l.url).sort()))throw Error('Source link preservation failed.');
  return data;
}

const link=l=>`<a href="${escape(l.url)}">${escape(l.label)}</a>`;
export function renderAdditionalResources(resources) {
  return `<section class="wrap additional-resources" id="additional-resources" aria-labelledby="additional-title"><h2 id="additional-title">Additional study resource</h2>${resources.map(l=>`<a class="additional-link" href="${escape(l.url)}">${escape(l.label)} <span aria-hidden="true">↗</span></a><p>${escape(l.description)}</p>`).join('')}</section>`;
}
export function renderFullIndex(data) {
  const body=data.chapters.map(c=>`<section id="chapter-${c.id}"><h2>Chapter ${c.number}: ${escape(c.title)}</h2><p>${c.links.map(link).join(' | ')}</p><h3>Pre-assessment activities</h3><ul>${c.extras.map(l=>`<li>${link(l)}</li>`).join('')}</ul><h3>Student learning outcomes</h3>${c.objectives.map(o=>`<section><h4><a href="${escape(o.url)}">SLO ${o.number}: ${escape(o.title)}</a></h4><p>${o.resources.map(link).join(' | ')}</p></section>`).join('')}${c.credits.map(link).join(' ')}</section>`).join('');
  return `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Complete resource index | BIOL 2401</title><link rel="icon" type="image/png" href="assets/icon-192.png"><link rel="stylesheet" href="assets/lsc-brand.css"><link rel="stylesheet" href="style.css"></head><body class="lsc-product"><a class="lsc-skip" href="#main">Skip to resources</a><main id="main" class="wrap full-index"><a href="./">Return to searchable index</a><h1>Complete BIOL 2401 resource index</h1><p>All ${data.stats.links.toLocaleString('en-US')} indexed resource links. Class activities require classroom access. Pre-assessment activities are optional and do not affect scores.</p><p>${data.sync.mode==='google-doc'?'Updated automatically from the course Google Doc.':'Saved index. Live updates are temporarily unavailable or this is an offline copy.'}</p><p>${data.globals.map(link).join(' | ')}</p><nav aria-label="Chapters"><ul>${data.chapters.map(c=>`<li><a href="#chapter-${c.id}">Chapter ${c.number}: ${escape(c.title)}</a></li>`).join('')}</ul></nav>${body}${renderAdditionalResources(data.additionalResources)}</main></body></html>`;
}
