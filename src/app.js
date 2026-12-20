/* Instructor-created index. All external destinations come from the source MD. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const e = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {slides:'Slides',video:'Video',audio:'Audio',infographic:'Infographic',class:'Class activity (protected)'};
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  let data, chapter = 'all', query = '', type = 'all', timer;
  const link = (l, cls = '') => `<a class="${cls}" href="${e(l.url)}">${e(l.label)}<span class="external-arrow" aria-hidden="true"> ↗</span></a>`;
  const matches = text => normalize(text).includes(normalize(query.trim()));
  const selected = () => chapter === 'all' ? data.chapters : data.chapters.filter(c=>String(c.id)===chapter);

  function readState() {
    const params = new URLSearchParams(location.hash.slice(1));
    chapter = data.chapters.some(c=>String(c.id)===params.get('chapter')) ? params.get('chapter') : 'all';
    query = (params.get('q') || '').slice(0, 250);
    type = ['all',...Object.keys(labels),'extra'].includes(params.get('type')) ? params.get('type') : 'all';
    $('search').value = query; $('format').value = type;
  }
  function writeState() {
    const params = new URLSearchParams();
    if(chapter !== 'all') params.set('chapter',chapter);
    if(query) params.set('q',query);
    if(type !== 'all') params.set('type',type);
    const hash = params.toString();
    history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
  }
  function nav() {
    $('chapters').innerHTML = `<a class="chapter-nav all-chapters" data-chapter="all" href="#" ${chapter==='all'?'aria-current="page"':''}><span>All chapters</span><span class="nav-count">12</span></a>` + data.chapters.map(c=>`<a class="chapter-nav" data-chapter="${c.id}" href="#chapter=${c.id}" ${chapter===String(c.id)?'aria-current="page"':''}><span class="nav-number">${c.number}</span><span>${e(c.title)}</span></a>`).join('');
    if(chapter==='all') $('chapters').scrollLeft=0;
  }
  function objective(o, c) {
    const resources = o.resources.filter(r=>type==='all'||r.type===type);
    const slides = resources.filter(r=>r.type==='slides');
    const media = resources.filter(r=>r.type!=='slides');
    return `<details class="objective" id="slo-${o.id}" ${query||type!=='all'?'open':''}><summary><span class="slo-number">SLO ${o.number}</span><span class="objective-title">${e(o.title)}</span><span class="disclosure" aria-hidden="true">+</span></summary><div class="objective-body"><p class="objective-context">Chapter ${c.number}: ${e(c.title)}</p><a class="outcome-link" href="${e(o.url)}">Open learning outcome <span aria-hidden="true">↗</span></a>${media.length?`<div class="media-links">${media.map(r=>link({...r,label:r.label},r.type==='class'?'resource-link protected':'resource-link')).join('')}</div>`:''}${slides.length?`<div class="slides"><span>Individual slides</span><div>${slides.map(r=>`<a href="${e(r.url)}" aria-label="Chapter ${c.number}, SLO ${o.number}, slide ${Number(r.label.slice(1))}">${e(r.label)}</a>`).join('')}</div></div>`:''}</div></details>`;
  }
  function overview() {
    return `<div class="results-heading"><h2>Explore the chapters</h2><p>Your course materials, organized from foundations to the senses.</p></div><div class="chapter-grid">${data.chapters.map(c=>`<a class="chapter-card" data-chapter="${c.id}" href="#chapter=${c.id}"><span class="chapter-card-number">${c.number}</span><div><h3>${e(c.title)}</h3><p>${c.objectives.length} learning outcomes <span aria-hidden="true">·</span> ${c.extras.length} extra activities</p></div><span class="card-arrow" aria-hidden="true">→</span></a>`).join('')}</div>`;
  }
  function render() {
    if(!data)return;
    nav();
    const isHome = chapter==='all' && !query.trim() && type==='all';
    if(isHome) {
      $('results').innerHTML=overview();
      $('result-status').textContent=`Showing all ${data.stats.chapters} chapters.`;
      document.title='BIOL 2401 Resource Guide | Dr. Garcia';
      return;
    }
    let count=0;
    const sections=selected().map(c=>{
      const chapterMatch=matches(`Chapter ${c.number} ${c.title}`);
      const extras=(type==='all'||type==='extra')?c.extras.filter(l=>chapterMatch||matches(l.label)):[];
      const outcomes=type==='extra'?[]:c.objectives.filter(o=>(chapterMatch||matches(`SLO ${o.number} ${o.title}`))&&(type==='all'||o.resources.some(r=>r.type===type)));
      count+=extras.length+outcomes.length;
      if(!extras.length&&!outcomes.length) return '';
      return `<section class="chapter-section" aria-labelledby="chapter-title-${c.id}"><div class="chapter-heading"><span class="chapter-badge">CH ${c.number}</span><h2 id="chapter-title-${c.id}">${e(c.title)}</h2></div><div class="chapter-links">${c.links.map(l=>link(l)).join('')}</div>${extras.length?`<section class="extras" aria-labelledby="extras-${c.id}"><h3 id="extras-${c.id}">Extra practice <span>Optional</span></h3><div class="extra-grid">${extras.map(l=>link(l,'extra-link')).join('')}</div></section>`:''}${outcomes.length?`<div class="objectives-heading"><h3>Learning outcomes</h3><p>${outcomes.length} shown</p></div><p class="outcome-hint">Expand an outcome to choose its study resources.</p><div class="objectives">${outcomes.map(o=>objective(o,c)).join('')}</div>`:''}${c.credits.length?`<p class="chapter-credits">${c.credits.map(l=>link(l)).join(' ')}</p>`:''}</section>`;
    }).join('');
    const filtering=Boolean(query.trim())||type!=='all';
    $('results').innerHTML = `${filtering?`<div class="results-heading"><h2>${count} ${count===1?'result':'results'}${query.trim()?` for “${e(query.trim())}”`:''}</h2><p>Matching learning outcomes and extra activities${chapter!=='all'?` in Chapter ${String(chapter).padStart(2,'0')}`:' across the course'}.</p></div>`:''}${sections || `<div class="empty"><h2>No matching resources</h2><p>Try a broader term such as “cells,” choose another resource type, or reset the filters.</p><button class="primary-link" data-reset>Reset filters</button></div>`}`;
    $('result-status').textContent=`${count} matching learning outcomes and extra activities${query.trim()?` for ${query.trim()}`:''}.`;
    document.title=chapter==='all'?'Search resources | BIOL 2401':`Chapter ${String(chapter).padStart(2,'0')} resources | BIOL 2401`;
  }
  function reset() {chapter='all';query='';type='all';$('search').value='';$('format').value='all';writeState();render();}
  function chooseChapter(id) {
    if(!data)return;
    chapter=id; writeState();render();
    $('results').setAttribute('tabindex','-1'); $('results').focus({preventScroll:true});
    $('library').scrollIntoView({block:'start',behavior:'instant'});
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-chapter]');
    if(target){event.preventDefault();clearTimeout(timer);chooseChapter(target.dataset.chapter);}
    if(event.target.closest('[data-reset]')) reset();
  });
  $('search-form').addEventListener('submit',event=>{event.preventDefault();clearTimeout(timer);query=$('search').value.slice(0,250);writeState();render();});
  $('search').addEventListener('input',()=>{
    clearTimeout(timer); chapter='all';
    timer=setTimeout(()=>{query=$('search').value.slice(0,250);writeState();render();},180);
  });
  $('format').addEventListener('change',()=>{clearTimeout(timer);query=$('search').value.slice(0,250);type=$('format').value;writeState();render();});
  $('reset').addEventListener('click',reset);
  window.addEventListener('hashchange',()=>{if(data && !['#main','#library'].includes(location.hash)){readState();render();}});
  function network() {
    $('network-status').hidden=navigator.onLine;
    $('network-status').textContent='You are offline. You can browse this saved index. Open linked resources when your connection returns.';
  }
  window.addEventListener('online',network); window.addEventListener('offline',network);network();
  fetch('catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json();}).then(value=>{
    data=value;readState();render();$('results').setAttribute('aria-busy','false');
    $('facts').innerHTML=`<p><strong>${data.stats.chapters}</strong> chapters</p><p><strong>${data.stats.objectives}</strong> learning outcomes</p><p><strong>${data.stats.extras}</strong> extra activities</p><p><strong>${data.stats.links.toLocaleString('en-US')}</strong> resource links</p>`;
  }).catch(()=>{
    $('results').setAttribute('aria-busy','false');
    $('results').innerHTML='<div class="empty"><h2>The library could not load</h2><p>Please reload this page or use the <a href="full-index.html">complete text index</a>.</p></div>';
    $('chapters').innerHTML='<a href="full-index.html">Browse the complete text index</a>';
    $('facts').innerHTML='<p>BIOL 2401 study resources</p>';
    $('result-status').textContent='Resource library unavailable. Use the complete text index.';
  });
  let deferredInstall;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstall=event;$('install').hidden=false;});
  $('install').addEventListener('click',async()=>{
    if(!deferredInstall)return;
    await deferredInstall.prompt(); await deferredInstall.userChoice;deferredInstall=null;$('install').hidden=true;
  });
  window.addEventListener('appinstalled',()=>{$('install').hidden=true;deferredInstall=null;});
  if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
