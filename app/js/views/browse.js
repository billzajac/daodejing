// All 81 tetragrams in the grid the draw ends on (nine columns, read down), filterable by theme.
import { h, tetragram, visitChoice } from '../ui.js';
import { linesFor } from '../draw.js';
import { getIndex } from '../data.js';
import { libraryLinks } from './library.js';

const THEMES = [
  ['all', 'All'], ['way', 'The Way'], ['seeing', 'Seeing'], ['self', 'Self'], ['leading', 'Leading'],
  ['yielding', 'Yielding'], ['conflict', 'Conflict'], ['simplicity', 'Simplicity'],
];

export async function browseView() {
  const theme = visitChoice('theme', 'all', THEMES.map(([k]) => k));
  const idx = await getIndex();
  const chips = THEMES.map(([k, label]) => h('button', {
    type: 'button', class: 'chip', text: label, onclick: () => { theme.set(k); show(); },
  }));
  const titles = Array.from({ length: 81 }, (_, i) => idx.passages?.[i + 1]?.title || '');
  const name = (i) => `Passage ${i + 1}${titles[i] ? `: ${titles[i]}` : ''}`;
  const cells = titles.map((_, i) => {
    const n = i + 1;
    return h('a', {
      class: 'cell', href: `#/p/${n}`, 'aria-label': name(i),
    }, tetragram(linesFor(n), { size: 34 }), h('span', { class: 'n', text: `${n}` }));
  });
  // The line above the grid: what a tap does, or the theme shown; for a figure under the pointer or in focus, its
  // title (hidden from a screen reader, which reads the same title on the link).
  const status = h('span', { role: 'status' });
  const hint = h('span', { 'aria-hidden': 'true' });
  const point = (e) => {
    // When the pointer or the focus leaves: back to the figure that has the focus, if any.
    const at = e.type === 'pointerleave' ? document.activeElement : e.type === 'focusout' ? null : e.target.closest('.cell');
    const i = cells.indexOf(at);
    hint.textContent = i < 0 ? '' : `${i + 1}${titles[i] ? ` · ${titles[i]}` : ''}`;
    status.classList.toggle('sr-title', !!hint.textContent);
  };
  const grid = h('div', { class: 'grid', onpointerover: (e) => { if (e.pointerType === 'mouse') point(e); }, onpointerleave: point, onfocusin: point, onfocusout: point }, cells);
  const show = () => {
    chips.forEach((chip, i) => chip.setAttribute('aria-pressed', String(THEMES[i][0] === theme.value)));
    const label = THEMES.find(([k]) => k === theme.value)[1];
    const lit = cells.filter((cell, i) => {
      const on = theme.value !== 'all' && idx.passages?.[i + 1]?.theme === theme.value;
      cell.classList.toggle('lit', on);
      cell.setAttribute('aria-label', on ? `${name(i)}. Theme: ${label}` : name(i));
      return on;
    });
    grid.classList.toggle('themed', theme.value !== 'all');
    status.textContent = theme.value === 'all' ? 'Tap a figure to read its passage.' : `${label}: ${lit.length} passages`;
  };
  show();
  return h('section', {}, libraryLinks('browse'), h('h1', { text: 'The 81 passages' }),
    h('p', { class: 'muted', text: 'Choose a theme to light up its passages.' }),
    h('div', { class: 'filters themes', role: 'group', 'aria-label': 'Filter by theme' }, chips),
    h('div', { class: 'cast-tray browse-tray' }, h('p', { class: 'browse-line' }, status, hint), grid),
    h('p', { class: 'muted', text: 'This is the grid that ends the draw. The numbers run down each column: figures in a column share their top two lines, and figures in a row share their bottom two.' }));
}
