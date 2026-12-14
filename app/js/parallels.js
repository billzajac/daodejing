// "In Meditations": passages of Marcus Aurelius' Meditations that sit beside this passage.
// The data file is written by the Meditations app (scripts/reverse-links.mjs there). Do not edit it by hand.
import { h } from './ui.js';

export const SHOWN = 5;
// The only origin a link may point to. The data file's source.origin must equal it.
export const ORIGIN = 'https://meditations.windupworkshop.com';
const LICENCE = 'https://creativecommons.org/licenses/by-sa/4.0/';

/** One link: the chapter (ref and title) opens the Meditations app; the phrase says what the texts share. */
function item(p) {
  return h('li', {},
    h('a', { class: 'par-link', href: p.href },
      h('span', { class: 'par-ref', text: p.ref }), ' ', h('span', { class: 'par-title', text: p.title })),
    p.on ? h('span', { class: 'par-on muted small', text: p.on }) : null);
}

/** The section for passage n, or null when there is nothing (no file, no links, or a bad shape). */
export function parallelsSection(n, data) {
  const raw = data?.source?.origin === ORIGIN ? data?.units?.[n] : null;
  const prefix = `${ORIGIN}/#/m/`;
  const text = (v) => typeof v === 'string' && v.trim() !== '';
  const list = (Array.isArray(raw) ? raw : []).filter((p) => p && text(p.ref) && text(p.title) && typeof p.href === 'string' && p.href.startsWith(prefix));
  if (!list.length) return null;
  const rest = list.slice(SHOWN);
  return h('section', { class: 'parallels', 'aria-label': 'In Meditations' },
    h('h2', { text: 'In Meditations' }),
    h('p', { class: 'muted small', text: 'Chapters of Marcus Aurelius’ Meditations that share a thought with this passage.' }),
    h('ul', { class: 'par-list' }, list.slice(0, SHOWN).map(item)),
    rest.length ? h('details', { class: 'par-more' },
      h('summary', { text: `${rest.length} more in Meditations` }),
      h('ul', { class: 'par-list' }, rest.map(item))) : null,
    h('p', { class: 'muted small par-credit' }, 'From the Meditations app’s notes. ',
      h('a', { href: LICENCE, rel: 'noopener noreferrer', text: 'CC BY-SA 4.0' }), '.'));
}
