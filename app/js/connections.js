// Which passages a painting, a story, or a modern work goes with, and the links to them (Art, Stories, In our
// time, and the sheets).
import { h, fill, tetragram } from './ui.js';
import { linesFor } from './draw.js';
import { getIndex } from './data.js';

/** artId -> [[passage, entry], ...] in passage order. Pure. */
export function artUses(art) {
  const uses = {};
  for (const [n, list] of Object.entries(art.passages || {})) for (const e of list) (uses[e.id] ||= []).push([Number(n), e]);
  for (const v of Object.values(uses)) v.sort((a, b) => a[0] - b[0]);
  return uses;
}

/** One key for a work under each of its entries: the title without a note in brackets at its end. Pure. */
export const workKey = (c) => String(c.title).replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();

/** The title for sorting: no opening bracket, quote, or article. Pure. */
export const sortTitle = (t) => String(t).replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(the|an?) /i, '');

/** Every modern work once: key -> [[passage, entry], ...] in passage order. Pure. */
export function works(culture) {
  const out = new Map();
  const pages = Object.entries(culture.passages || {}).map(([n, list]) => [Number(n), list]).sort((a, b) => a[0] - b[0]);
  for (const [n, list] of pages) for (const c of list) { const k = workKey(c); (out.get(k) || out.set(k, []).get(k)).push([n, c]); }
  return out;
}

/** A link to a passage: its figure, number, and title (the title comes with the index, which is loaded once). */
export function passageLink(n) {
  const text = h('span', { text: `Passage ${n}` });
  getIndex().then((idx) => { const t = idx.passages?.[n]?.title; if (t) fill(text, `${n} · ${t}`); });
  return h('a', { class: 'p-link', href: `#/p/${n}` }, tetragram(linesFor(n), { size: 22 }), text);
}

/** Links to passages in order, each once; null when there are none. `except`: the passage on screen. */
export function passageLinks(passages, { label = '', except = null } = {}) {
  const list = [...new Set(passages || [])].filter((n) => n !== except).sort((a, b) => a - b);
  if (!list.length) return null;
  return h('div', { class: 'p-links' }, label ? h('p', { class: 'p-links-label', text: label }) : null,
    h('ul', { 'aria-label': label ? null : 'Passages it goes with' }, list.map((n) => h('li', {}, passageLink(n)))));
}
