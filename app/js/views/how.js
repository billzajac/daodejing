// "How the draw works": a practice draw on the Draw page's own stage, the five steps in words, and three folds.
import { h, tetragram, lineNames } from '../ui.js';
import { drawTetragram } from '../draw.js';
import { openSheet } from '../sheet.js';
import { hanIn } from '../notes.js';
import { drawStage } from './draw-stage.js';

/** One line on its own (not a whole tetragram). */
export function lineGlyph(v, width = 72) {
  const svg = tetragram([v], { size: width, ghostFrom: 1 });
  svg.querySelectorAll('g').forEach((g) => { if (g.getAttribute('data-line') !== '0') g.remove(); });
  const r = svg.querySelector('rect');
  const y = Number(r?.getAttribute('y') || 0);
  const lh = Number(r?.getAttribute('height') || 6);
  svg.setAttribute('viewBox', `0 ${y} ${width} ${lh}`);
  svg.setAttribute('height', lh);
  svg.classList.add('line-glyph');
  return svg;
}

/** The "why?" sheet's words (the search index reads them too). */
export const WHY_THREE_TO_FIVE = [
  ['Never less than 3. ', 'Every pile gives at least 1 stick. If a pile leaves 1 or 2, you set those aside. If it comes out even (nothing left), the rule says to take one stick out anyway. So three piles always give at least 1 + 1 + 1 = 3. That is why 0, 1, or 2 can never happen.'],
  ['Never more than 5. ', 'Every pile gives at most 2, so the most you could imagine is 2 + 2 + 2 = 6. But for all three piles to leave 2, each pile must be a multiple of 3 plus 2. Add three of those and you get a multiple of 3 plus 6 — which is a multiple of 3. 64 is not: it is 63 + 1. So 6 can never happen.'],
  ['Why 64 matters. ', 'The three remainders (before the take-one rule) must add up to what 64 leaves when divided by 3 — that is 1, or 1 + 3 = 4. With 63 sticks they would have to add up to 0, 3, or 6, and all three piles could come out even at once. The 64th stick is what tilts every cast into 3, 4, or 5.'],
];

function whyThreeToFive() {
  openSheet({
    kind: 'Why?', title: 'Why the total is always 3, 4, or 5',
    build: () => h('div', {},
      WHY_THREE_TO_FIVE.map(([b, t]) => h('p', {}, h('b', { text: b }), t)),
      h('div', { class: 'how-key' },
        h('div', {}, lineGlyph(0, 64), h('span', { text: '3 → solid' })),
        h('div', {}, lineGlyph(1, 64), h('span', { text: '4 → broken once' })),
        h('div', {}, lineGlyph(2, 64), h('span', { text: '5 → broken twice' })))),
  });
}

/** Two stacked lines: [lower, upper], bottom→top. */
function bigramGlyph(pair, width = 40) {
  const svg = tetragram([pair[0], pair[1], 0, 0], { size: width });
  svg.querySelectorAll('g').forEach((g) => { if (Number(g.getAttribute('data-line')) > 1) g.remove(); });
  const rects = [...svg.querySelectorAll('rect')];
  const ys = rects.map((r) => Number(r.getAttribute('y')));
  const lh = Number(rects[0].getAttribute('height'));
  const top = Math.min(...ys);
  const bottom = Math.max(...ys) + lh;
  svg.setAttribute('viewBox', `0 ${top} ${width} ${bottom - top}`);
  svg.setAttribute('height', bottom - top);
  svg.classList.add('bigram');
  return svg;
}

/** All 81 figures: column = top two lines, row = bottom two lines. n = 1 + 9·(column) + (row). */
function figureTable() {
  const pairs = [];
  for (let hi = 0; hi < 3; hi++) for (let lo = 0; lo < 3; lo++) pairs.push([lo, hi]); // index = 3·hi + lo
  const head = h('tr', {}, h('th', { class: 'corner', scope: 'col' }, h('span', { text: 'top two →' }), h('br'), h('span', { text: 'bottom two ↓' })),
    ...pairs.map((p) => h('th', { scope: 'col', title: `top two lines: ${lineNames(p).replace(', ', ' below ')}` }, bigramGlyph(p))));
  const rows = pairs.map((low, l) => h('tr', {},
    h('th', { scope: 'row' }, bigramGlyph(low)),
    ...pairs.map((up, u) => {
      const n = 1 + 9 * u + l;
      const lines = [low[0], low[1], up[0], up[1]];
      return h('td', {}, h('a', { href: `#/p/${n}`, class: 'fig-cell', 'aria-label': `Passage ${n}: ${lineNames(lines)}` },
        tetragram(lines, { size: 40 }), h('span', { text: String(n) })));
    })));
  return h('div', { class: 'fig-wrap' }, h('table', { class: 'fig-table' }, h('thead', {}, head), h('tbody', {}, ...rows)));
}

/** The Draw page's own stage, to try here. Nothing is saved: the link has no draw id. */
function practiceDraw() {
  const box = h('div', { class: 'how-try' });
  let running;
  const cast = (play) => {
    running?.abort();
    const result = drawTetragram();
    running = drawStage(box, result, !play, () => `#/p/${result.n}`, { play, again: () => cast(true) });
  };
  cast(false);
  return box;
}

/** A fold. Its open state is kept in the history entry, so Back from a figure in the table finds the figure again. */
function fold(id, title, ...body) {
  const el = h('details', { class: 'legge how-more', id: `s-how-${id}` }, h('summary', { text: title }), ...body);
  el.open = !!history.state?.howOpen?.[id];
  el.addEventListener('toggle', () => {
    const open = history.state?.howOpen;
    if (el.isConnected && !!open?.[id] !== el.open) history.replaceState({ ...history.state, howOpen: { ...open, [id]: el.open } }, '');
  });
  return el;
}

export function howSection({ standalone = false } = {}) {
  return h('section', { class: 'how', id: 's-how' },
    standalone ? h('h1', { text: 'How the draw works' }) : h('h3', { text: 'How the draw works' }),
    h('p', { text: '64 sticks make one line at a time. Four lines make a figure, and the figure names one of the 81 passages. Try it here as often as you like.' }),
    practiceDraw(),
    // The five steps carry the names on the stage's progress bar.
    h('ol', { class: 'how-steps' },
      h('li', {}, h('b', { text: 'Cast. ' }), 'By hand, you gather the same 64 sticks four times, once for each line, from the bottom line up. The animation shows all four casts at once.'),
      h('li', {}, h('b', { text: 'Split. ' }), 'Divide the sticks at random into three piles.'),
      h('li', {}, h('b', { text: 'Count. ' }), 'Take sticks from each pile three at a time. Keep the one or two left over. If none are left, keep one.'),
      h('li', {}, h('b', { text: 'Add. ' }), 'Add what you kept from the three piles. ',
        h('button', { type: 'button', class: 'mark', 'aria-haspopup': 'dialog', onclick: whyThreeToFive }, 'The total is always 3, 4, or 5.'),
        h('sup', { class: 'fn-q', 'aria-hidden': 'true', text: ' why?' }), ' 3 makes a solid line, 4 a line broken once, and 5 a line broken twice.'),
      h('li', {}, h('b', { text: 'Find. ' }), 'Look up the four lines among the 81 figures.')),
    fold('origin', 'Where the method comes from',
      h('p', { text: 'The tube comes from temple fortune sticks (求籤, asking by drawing a stick): people shake a bamboo tube until one stick falls out. The counting comes from another practice, dividing plant stalks into piles by hand. Yang Xiong’s Taixuan jing (太玄經), an old book of 81 figures, starts with 36 stalks. It sets a few apart, divides the rest and counts by threes. In the sources we found, the version with 64 sticks and three piles is modern; Russell Cottrell credits it to Derek Walters.' })),
    fold('table', 'Find a figure in the table of 81',
      h('p', { text: 'Three kinds of line in four places make 3 × 3 × 3 × 3 = 81 figures: every possible combination, one per passage. Take the top two lines to choose the column and the bottom two lines to choose the row. The order follows the Taixuan jing (太玄經), from about 2 BCE: the bottom line changes fastest, so the numbers run down each column. Tap any figure to open its passage.' }),
      figureTable()),
    fold('chance', 'Is the chance fair?',
      h('p', { text: 'The app splits the sticks with your device’s cryptographic random generator. The method itself is not perfectly even, and the app keeps that: a line with one break has an 11 in 31 chance, and a solid line and a line with two breaks each have a 10 in 31 chance.' })));
}

export function howView() {
  return hanIn(howSection({ standalone: true }));
}
