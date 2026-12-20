import { readFileSync } from 'node:fs';

export const sourceFile = 'BIOL 2401 _ Anatomy & Physiology I Resource Guide.md';
export const sourceUrl = 'https://docs.google.com/document/d/1GoCfk6nvYFYOBjo7RTolLrW0AgTkrm_aLEIX1Oxa0Nw/edit';
export const source = readFileSync(new URL('../' + sourceFile, import.meta.url), 'utf8').replace(/^\uFEFF/, '');
export const links = text => [...text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g)].map(m => ({ label: m[1].replaceAll('**', ''), url: m[2] }));
export const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function parseCatalog() {
  const chapters = [];
  let chapter, slo, section;
  const globals = [];
  for (const line of source.split(/\r?\n/)) {
    const heading = line.match(/^# Chapter (\d+): (.+)$/);
    if (heading) {
      chapter = { id: Number(heading[1]), number: heading[1], title: heading[2], links: [], extras: [], credits: [], objectives: [] };
      chapters.push(chapter); slo = null; section = null; continue;
    }
    if (line.startsWith('## ')) { section = line.slice(3); slo = null; continue; }
    const found = links(line);
    if (!found.length) continue;
    if (!chapter) { globals.push(...found); continue; }
    if (found[0].label.startsWith('SLO ')) {
      const match = found[0].label.match(/^SLO (\d+): (.+)$/);
      if (!match) throw new Error('Invalid SLO heading: ' + line);
      slo = { id: `${chapter.id}-${Number(match[1])}`, number: match[1], title: match[2], url: found[0].url, resources: [] };
      chapter.objectives.push(slo); continue;
    }
    if (found.some(l => /credits|licenses/i.test(l.label))) { chapter.credits.push(...found); continue; }
    if (slo) {
      slo.resources.push(...found.map(link => ({ ...link, type: /^S\d+$/.test(link.label) ? 'slides' : /protected/i.test(link.label) ? 'class' : /video|youtube/i.test(link.label) ? 'video' : link.label.toLowerCase() })));
    } else if (section === 'Extra activities') { chapter.extras.push(...found); }
    else { chapter.links.push(...found); }
  }
  const all = links(source);
  return { title: 'BIOL 2401 Resource Guide', sourceUrl, globals, chapters, stats: {
    chapters: chapters.length,
    objectives: chapters.reduce((n, c) => n + c.objectives.length, 0),
    extras: chapters.reduce((n, c) => n + c.extras.length, 0),
    links: all.length,
    slides: chapters.flatMap(c => c.objectives).flatMap(o => o.resources).filter(r => r.type === 'slides').length
  }};
}
