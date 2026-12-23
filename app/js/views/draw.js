// The draw: 64 sticks, four casts, one tetragram.
import { h, tetragram, fmtDate } from '../ui.js';
import { drawTetragram } from '../draw.js';
import { drawStage } from './draw-stage.js';
import { recordDraw } from '../journal.js';
import { track } from '../track.js';
import { state } from '../app.js';
import { getIndex, getArt } from '../data.js';
import { openArt } from './passage.js';
import { onSyncNews } from './sync-ui.js';

let activeDraw;

export async function drawView({ live = () => true } = {}) {
  activeDraw?.abort();
  const [idx, art] = await Promise.all([getIndex(), getArt()]);
  if (!live()) return null;
  const root = h('section', { class: 'draw' });
  const start = h('div', {},
    h('header', { class: 'home-head' },
      h('h1', {}, 'Daodejing ', h('span', { class: 'zh', lang: 'zh-Hant', text: '道德經' })),
      h('p', { class: 'sub', text: 'Eighty-one ancient passages about how life moves, and how to move with it' }),
      h('p', { class: 'intro' }, 'An interactive tool for exploring the Daodejing (also spelled Tao Te Ching). Draw a passage by chance, read it slowly, look into the Chinese, and write what arises. ',
        h('a', { href: '#/about', text: 'About: the how and the why' }))),
    homeArt(art),
    h('p', { class: 'lede', text: 'Settle. Bring a question or an idea, held lightly, or nothing at all. Then let the sticks fall.' }),
    h('div', { class: 'row actions' }, h('button', { class: 'btn red', type: 'button', text: 'Draw', onclick: () => run(root) })),
    h('p', { class: 'small how-link' }, h('a', { href: '#/about?s=how', class: 'muted', text: 'How does the draw work?' })),
  );
  let recent = recentList(idx);
  root.append(start, recent);
  onSyncNews(root, () => { if (!recent.isConnected) return; const next = recentList(idx); recent.replaceWith(next); recent = next; }, { onlyWhenChanged: true });
  return root;
}

/** Laozi on his water buffalo, leaving through the pass. */
function homeArt(art) {
  const id = 'lao-buffalo-disciple';
  const a = art.catalog?.[id];
  if (!a) return null;
  const used = Object.entries(art.passages || {}).flatMap(([n, l]) => l.filter((e) => e.id === id).map((e) => [Number(n), e]));
  return h('figure', { class: 'home-art' },
    h('button', { class: 'art-btn', type: 'button', 'aria-label': `Look closer: ${a.title}`, onclick: () => openArt(a, used[0]?.[1] || {}, {}, { passages: used.map(([n]) => n) }) },
      h('img', { src: a.file, alt: a.alt || a.title, width: a.w, height: a.h, loading: 'eager', decoding: 'async' })),
    h('figcaption', { class: 'small' }, h('a', { href: '#/about?s=ox', text: 'Why an ox?' })));
}

function recentList(idx) {
  const draws = [...state.journal.draws].reverse().slice(0, 6);
  if (!draws.length) return h('div');
  return h('div', { class: 'recent' }, h('h2', { text: 'Recent draws' }), h('ul', {},
    draws.map((d) => h('li', {}, h('a', { href: `#/p/${d.passage}` },
      tetragram(d.lines || [], { size: 26 }),
      h('span', {}, h('b', { text: `${d.passage}` }), ' ', h('span', { class: 'muted', text: idx.passages?.[d.passage]?.title || '' })),
      h('span', { class: 'muted small', text: fmtDate(d.at) }))))));
}

function run(root) {
  activeDraw?.abort();
  const change = state.editor(); // Use the account signed in when the draw began.
  const result = drawTetragram();
  activeDraw = drawStage(root, result, !state.journal.draws.length, () => {
    // Allocate the id now, even if a removal in another tab delays the save.
    const d = recordDraw({ draws: [] }, { passage: result.n, lines: result.lines, bundles: result.casts.map((x) => x.bundles) });
    change(() => { state.journal.draws.push(d); return true; });
    track('draw', result.n);
    return `#/p/${result.n}?d=${d.id}`;
  });
}
