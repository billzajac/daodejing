// Index pages: every painting and object (#/art), every story (#/stories), and every modern work (#/culture),
// each with links to the passages it goes with.
import { h, fill, visitChoice } from '../ui.js';
import { linkRefs } from '../notes.js';
import { getArt, getCulture, getIndex } from '../data.js';
import { artUses, passageLink, passageLinks, sortTitle, workKey, works } from '../connections.js';
import { openArt, openStory, CULTURE_KIND, cultureLinks } from './passage.js';

export function libraryLinks(current) {
  const link = (href, text, key) => (key === current ? h('span', { class: 'chip', 'aria-current': 'page', text })
    : h('a', { class: 'chip', href, text }));
  return h('nav', { class: 'lib-links', 'aria-label': 'Library' },
    link('#/browse', 'Passages', 'browse'), link('#/art', 'Art', 'art'), link('#/stories', 'Stories', 'stories'), link('#/culture', 'In our time', 'culture'), link('#/search', 'Search', 'search'));
}

export async function galleryView() {
  const [art] = await Promise.all([getArt(), getIndex()]); // the index: the links have their titles from the start
  const u = artUses(art);
  const items = Object.entries(art.catalog).map(([id, a]) => ({ id, a, used: u[id] || [] }))
    .filter((x) => x.used.length)
    .sort((x, y) => x.used[0][0] - y.used[0][0] || x.a.title.localeCompare(y.a.title));
  const grid = h('ul', { class: 'gallery' }, items.map(({ id, a, used }) => {
    const [n, entry] = used[0];
    const passages = used.map(([p]) => p);
    return h('li', {},
      h('button', { class: 'g-tile', type: 'button', 'aria-label': `Look closer: ${a.title}`, onclick: () => openArt(a, entry, {}, { passages }) },
        h('img', { src: a.file.replace(/^art\//, 'art/thumbs/'), alt: a.alt || a.title, loading: 'lazy', decoding: 'async' }),
        h('span', { class: 'g-title', text: a.title }),
        a.artist ? h('span', { class: 'g-meta', text: a.artist }) : null),
      passageLinks(passages));
  }));
  return h('section', { class: 'library' },
    libraryLinks('art'),
    h('h1', { text: 'Art' }),
    h('p', { class: 'muted', text: `${items.length} paintings, prints, rubbings, and objects, in passage order. Tap one to look closer, or go to a passage it goes with.` }),
    grid);
}

/** "Zhuangzi, chapter 19 (…)" -> "Zhuangzi". */
const work = (src) => (String(src).split(/[,;(]|\s(?:ch\.?|chapter|book)\s?\d|\s\d/i)[0] || 'Other').trim();

/** A row of buttons, one pressed. The buttons stay, so the keyboard keeps its place; `changed` redraws the list. */
function chooser(name, choice, options, changed) {
  const buttons = options.map(([k, label]) => h('button', { type: 'button', class: 'chip', text: label, onclick: () => { choice.set(k); mark(); changed(); } }));
  const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === choice.value)));
  mark();
  return h('div', { class: 'filters', role: 'group', 'aria-label': name }, buttons);
}

export async function storiesView() {
  const order = visitChoice('order', 'work', ['work', 'passage']);
  const [art, idx] = await Promise.all([getArt(), getIndex()]);
  const all = Object.entries(art.stories || {}).map(([id, st]) => ({ id, st, w: work(st.source) }));
  const list = h('div');
  const item = ({ st }, except = null) => h('li', { class: 'story-card' },
    h('button', { class: 'story-btn', type: 'button', onclick: () => openStory(st) },
      h('span', { class: 'kind', text: st.source }), h('span', { text: st.title })),
    passageLinks(st.passages, { label: except ? 'Also goes with' : '', except }));
  const render = () => {
    const groups = new Map();
    if (order.value === 'work') {
      for (const x of [...all].sort((a, b) => a.st.title.localeCompare(b.st.title))) (groups.get(x.w) || groups.set(x.w, []).get(x.w)).push(x);
      fill(list, ...[...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
        .map(([w, xs]) => h('section', {}, h('h2', { text: `${w} (${xs.length})` }), h('ul', { class: 'story-list' }, xs.map((x) => item(x))))));
    } else {
      for (const x of all) for (const p of x.st.passages || []) (groups.get(p) || groups.set(p, []).get(p)).push(x);
      fill(list, ...[...groups].sort((a, b) => a[0] - b[0])
        .map(([p, xs]) => h('section', {}, h('h2', {}, h('a', { href: `#/p/${p}`, text: `${p} · ${idx.passages?.[p]?.title || `Passage ${p}`}` })), h('ul', { class: 'story-list' }, xs.map((x) => item(x, p))))));
    }
  };
  render();
  return h('section', { class: 'library' },
    libraryLinks('stories'),
    h('h1', { text: 'Stories' }),
    h('p', { class: 'muted', text: `${all.length} stories from the old books, retold from the originals. Each one sheds light on one or more passages: follow the links under it.` }),
    chooser('Order', order, [['work', 'By source'], ['passage', 'By passage']], render), list);
}

const KIND_GROUPS = [
  ['all', 'All', null], ['film', 'Films', ['film']], ['tv', 'TV', ['tv', 'episode']], ['song', 'Music', ['song', 'music', 'album']],
  ['book', 'Books', ['novel', 'book', 'short-story', 'poem']], ['anime', 'Anime & comics', ['anime', 'manga', 'comic']],
  ['game', 'Games & ads', ['game', 'ad']],
];

export async function cultureView() {
  const order = visitChoice('order', 'passage', ['passage', 'work']);
  const kind = visitChoice('kind', 'all', KIND_GROUPS.map(([k]) => k));
  const [culture, idx] = await Promise.all([getCulture(), getIndex()]);
  const entries = Object.entries(culture.passages || {}).map(([n, l]) => [Number(n), l]).sort((a, b) => a[0] - b[0]);
  const total = entries.reduce((s, [, l]) => s + l.length, 0);
  const all = works(culture);
  const shared = [...all.values()].filter((uses) => uses.length > 1).length;
  const list = h('div');
  const render = () => {
    const kinds = KIND_GROUPS.find(([k]) => k === kind.value)[2];
    if (order.value === 'work') { byWork(kinds); return; }
    fill(list, ...entries.map(([n, l]) => {
      const shown = l.filter((c) => !kinds || kinds.includes(c.kind));
      if (!shown.length) return null;
      return h('section', {},
        h('h2', {}, h('a', { href: `#/p/${n}`, text: `${n} · ${idx.passages?.[n]?.title || `Passage ${n}`}` })),
        h('ul', { class: 'culture-list' }, shown.map((c) => h('li', {},
          head(c, c.contrast),
          h('p', { class: 'c-why' }, linkRefs(c.why)),
          cultureLinks(c),
          passageLinks(all.get(workKey(c)).map(([m]) => m), { label: 'Also goes with', except: n })))));
    }));
  };
  const head = (c, contrast) => h('p', { class: 'c-head' },
    h('span', { class: 'kind', text: `${CULTURE_KIND[c.kind] || c.kind}${contrast ? ' · by contrast' : ''}` }),
    h('a', { href: c.link, target: '_blank', rel: 'noopener noreferrer', class: 'c-title', text: c.title }),
    h('span', { class: 'muted small', text: [c.creator, c.year].filter(Boolean).join(', ') }));
  // Each work once, with every passage it goes with and why. The works that join several passages come first.
  const byWork = (kinds) => {
    const shown = [...all.values()].filter((uses) => !kinds || uses.some(([, c]) => kinds.includes(c.kind)))
      .sort((a, b) => sortTitle(a[0][1].title).localeCompare(sortTitle(b[0][1].title), 'en', { numeric: true }));
    const group = (title, xs) => (xs.length ? h('section', {}, h('h2', { text: `${title} (${xs.length})` }),
      h('ul', { class: 'culture-list' }, xs.map((uses) => h('li', {}, head(uses[0][1], false),
        uses.map(([n, c]) => h('div', { class: 'c-use' }, passageLink(n),
          h('p', { class: 'c-why' }, c.contrast ? h('span', { class: 'muted', text: 'By contrast: ' }) : null, linkRefs(c.why)))),
        cultureLinks(uses[0][1]))))) : null);
    fill(list, group('With several passages', shown.filter((u) => u.length > 1)), group('With one passage', shown.filter((u) => u.length === 1)));
  };
  render();
  return h('section', { class: 'library' },
    libraryLinks('culture'),
    h('h1', { text: 'In our time' }),
    h('p', { class: 'muted', text: `${total} pairings of a passage with a song, film, show, book, poem, game, or ad. Some works share an idea with the passage; others show its opposite. ${shared} works go with more than one passage: “By work” shows them together. “Watch” and “Listen” open a YouTube search for the work; “Play” opens a game that runs in the browser; titles link to Wikipedia.` }),
    chooser('Order', order, [['passage', 'By passage'], ['work', 'By work']], render), chooser('Kind', kind, KIND_GROUPS, render), list);
}
