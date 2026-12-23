// One clock drives the sticks, the figure and the passage change.
import { h, fill, lineNames } from '../ui.js';
import { linesFor } from '../draw.js';
import { drawController, motionEnd, rowDelay, settled, sweep } from '../draw-steps.js';

const part = (t, start, length) => Math.max(0, Math.min(1, (t - start) / length));
const ease = (p) => 1 - (1 - p) ** 3;
const mix = (a, b, p) => a + (b - a) * p;

function line(value) {
  return h('span', { class: 'cast-line' }, Array.from({ length: value + 1 }, () => h('i')));
}

function castRow({ index, piles, total, line: value }, first) {
  const sweepMs = sweep(first);
  const keepAt = 200 + sweepMs + 200;
  const mark = line(value);
  const sum = h('strong', { text: total });
  let offset = 0;
  const groups = piles.map(({ side, size, kept, last }, column) => {
    const start = offset;
    offset += size;
    // Reserve room for the smallest pile's label even in a 62/1/1 split.
    const center = (start + size / 2) * 70 / 64 + column * 10 + 5;
    const count = h('span', { class: 'cast-size', text: size });
    count.style.left = `${center}%`;
    const slot = h('span', { class: 'cast-slot' }, h('b', { text: kept }),
      last === 3 && h('small', {}, 'None left?', h('br'), 'Keep 1.'));
    slot.style.left = `${(column + .5) * 100 / 3}%`;
    const sticks = Array.from({ length: size }, () => h('i', { class: 'reed' }));
    const paths = sticks.map((_, i) => {
      // Stable scatter for this row and stick, including when replayed.
      const hash = Math.imul(index * 64 + start + i + 1, 0x9e3779b1) >>> 0;
      return { start: 280 + (hash & 511), angle: (hash >>> 9 & 255) - 128, arc: 18 + (hash >>> 17 & 31) };
    });
    const el = h('div', { 'data-pile': side, 'data-size': size, 'data-kept': kept }, sticks, count, slot);

    function paint(step, t) {
      const split = step === 1 ? 0 : step === 2 ? ease(part(t, 0, 560)) : 1;
      const keep = step < 3 ? 0 : step === 3 ? ease(part(t, keepAt, 360)) : 1;
      const gap = step < 3 ? 0 : step === 3 ? ease(part(t, 0, 200)) : 1;
      count.style.opacity = step === 2 ? split : step === 3 ? 1 - part(t, 0, 160) : 0;
      slot.style.opacity = part(keep, .85, .15); // Clear the note before it appears.
      sticks.forEach((stick, i) => {
        const k = start + i;
        const path = paths[i];
        const pour = step === 1 ? part(t, path.start, 650) : 1;
        const group = Math.floor(i / 3);
        const groups = Math.ceil(size / 3);
        const spread = (group - (groups - 1) / 2) * .35 + (1 - i % 3) * .2;
        const x = mix(2 + (k + .5) * 96 / 64, center + (i - (size - 1) / 2) * 70 / 64, split) + spread * gap;
        const survivor = i >= size - kept;
        // Leave the last complete three together for a beat before two slip away.
        const away = step < 3 || survivor ? 0 : step > 3 ? 1 :
          part(t, i >= size - last ? keepAt : 200 + group * (sweepMs - 160) / Math.max(1, groups - 2), 160);
        const grow = survivor ? keep : 0;
        const target = (column + .5) * 100 / 3 - 5;
        const shift = (i - size + (kept + 1) / 2) * 8 * grow;
        // All four streams leave the mouth at the second row from the top.
        const y = (1 - pour) ** 2 * (index - 2) * 100 - path.arc * Math.sin(Math.PI * pour) - away * 26 - 8 * grow;
        const opacity = Math.min(1, pour * 6) * (1 - away);
        if (path.opacity !== opacity) {
          stick.style.opacity = opacity;
          path.opacity = opacity;
        }
        if (!opacity || (path.pour === pour && path.x === x && path.away === away && path.grow === grow)) return;
        if (!!path.grow !== (grow > 0)) stick.classList.toggle('saved', grow > 0);
        Object.assign(path, { pour, x, away, grow });
        stick.style.transform = `translate(calc(${mix(mix(96, x, ease(pour)), target, grow)}cqw + ${shift}px), ${y}cqh) rotate(${(1 - pour) * path.angle}deg) scale(${1 + grow * 2}, ${1 - grow * .35})`;
      });
    }
    return { el, paint };
  });
  const math = h('div', { class: 'cast-math' }, ['+', '+', '='].map((text) => h('span', { text })));
  const bed = h('div', { class: 'cast-bed' }, groups.map((g) => g.el), math);
  const el = h('div', { class: 'cast-row', 'data-line': index, 'data-total': total },
    bed, sum, h('div', { class: 'cast-print' }, mark));
  let lastStep, lastTime;
  function paint(step, ms) {
    const delay = step === 1 ? 0 : rowDelay(index);
    const end = motionEnd(step, first) - (step === 1 ? 0 : rowDelay(3));
    const t = Math.max(0, Math.min(end, ms - delay));
    if (step === lastStep && t === lastTime) return;
    if (step !== 4 || lastStep !== 4) groups.forEach((g) => g.paint(step, t));
    lastStep = step;
    lastTime = t;
    const add = step < 4 ? 0 : ease(part(t, 0, 340));
    math.style.opacity = add;
    sum.style.opacity = add;
    mark.parentNode.classList.toggle('unfilled', add < 1);
    mark.style.opacity = add;
    mark.style.transform = `scaleX(${add})`;
  }
  return { el, paint, mark, reset: () => { lastStep = null; } };
}

function scene(result, rows, first) {
  const casts = rows.map((row) => castRow(row, first));
  const tube = h('div', { class: 'cast-tube' }, h('i'));
  const field = h('div', { class: 'cast-field' }, casts.map((c) => c.el), tube);
  let picked;
  const grid = h('div', { class: 'cast-grid' }, Array.from({ length: 81 }, (_, i) => {
    const n = i + 1;
    const cell = h('div', {}, h('div', {}, linesFor(n).map(line)), h('span', { text: n }));
    if (n === result.n) { picked = cell; cell.className = 'picked'; }
    return cell;
  }));
  const el = h('div', { class: 'cast-scene', 'aria-hidden': 'true' }, field, grid);
  // Measure only on entry or resize. Each bar lands on its matching bar in the grid.
  let paths;
  function measure() {
    paths = casts.map(({ mark }, i) => {
      const from = mark.parentNode.getBoundingClientRect();
      const to = picked.firstChild.children[i].getBoundingClientRect();
      return { x: to.left - from.left, y: to.top - from.top + (to.height - from.height) / 2, w: to.width / from.width, h: to.height / from.height };
    });
  }
  function paint(step, ms) {
    grid.hidden = step !== 5;
    tube.hidden = step !== 1;
    if (step === 1) {
      const tip = ease(part(ms, 0, 480));
      tube.style.transform = `rotate(${35 - tip * 154}deg)`;
      tube.style.opacity = 1 - part(ms, 1010, 300);
    }
    if (step !== 5) {
      paths = null;
      field.classList.remove('landing');
      casts.forEach((c) => c.paint(step, ms));
      return;
    }
    field.classList.add('landing');
    if (!paths) { measure(); casts.forEach((c) => c.reset()); }
    const landed = ms >= 1160;
    grid.style.opacity = part(ms, 0, 440);
    casts.forEach(({ mark }, i) => {
      const fly = ease(part(ms, 60 + rowDelay(i), 600));
      const { x, y, w, h } = paths[i];
      mark.style.opacity = landed ? 0 : 1;
      mark.style.transform = `translate(${x * fly}px, ${y * fly}px) scale(${mix(1, w, fly)}, ${mix(1, h, fly)})`;
    });
    picked.style.opacity = !landed ? 0 : 1 - .65 * Math.sin(part(ms, 1160, 760) * Math.PI * 2) ** 2;
  }
  return { el, paint, resize: () => { paths = null; } };
}

export function drawStage(root, result, first, record) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const picture = scene(result, settled(result, 1).rows, first);
  const caption = h('div', { class: 'cast-caption', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const key = h('div', { class: 'cast-key' }, ['solid', 'one break', 'two breaks'].map((name, i) =>
    h('span', {}, i + 3, line(i), h('span', { class: 'sr-title', text: name }))));
  const button = (text, onclick) => h('button', { type: 'button', class: 'btn quiet', text, onclick });
  const back = button('Back', () => move(-1));
  const play = button('Pause', () => update(draw.playing ? draw.pause : draw.play));
  const next = button('Next', () => move(1));
  const skip = button('Skip', () => update(draw.skip));
  const read = button(`Read passage ${result.n}`, () => update(draw.read));
  read.className = 'btn primary';
  const stage = h('section', { class: 'stage', 'aria-label': 'Four casts of 64 sticks, one for each line' },
    caption, picture.el, key, h('div', { class: 'cast-controls' }, back, play, next, skip, read),
    h('a', { class: 'small', href: '#/about?s=how', text: 'How the draw works' }));
  const hash = location.hash;
  const events = new AbortController();
  const { signal } = events;
  const stop = () => events.abort();
  const draw = drawController({ first, reduced, record, navigate(link) { stop(); location.hash = link; } });
  let frame, shown, running;

  function announce(step, playing) {
    const { caption: text, rows, picked, summed } = settled(result, step);
    let detail = '';
    if (!playing && picked) detail = `Lines from the bottom: ${lineNames(result.lines)}.`;
    else if (!playing && step > 1) {
      const counts = rows.map(({ piles, total }) => {
        const values = piles.map((p) => step === 2 ? p.size : p.kept);
        return summed ? values.join(' + ') + ' = ' + total : values.join(', ');
      });
      detail = (step === 2 ? 'Pile sizes' : summed ? 'Sums' : 'Kept sticks') + ' from the bottom: ' + counts.join('. ') + '.';
      if (step === 3) detail += ' If a pile leaves none, keep 1.';
    }
    fill(caption, h('small', { 'aria-hidden': 'true', text: step === 1 ? 'This is how we pick a random number from 1 to 81.' : `Step ${step} of 5` }),
      h('span', { text }), detail && h('span', { class: 'sr-title', text: detail }));
  }

  function move(delta) {
    const fromRead = document.activeElement === read;
    update(() => draw.move(delta));
    if (draw.step === 5) read.focus();
    else if (draw.step === 1) next.focus();
    else if (fromRead) back.focus();
  }

  function update(action, resize = false) {
    if (signal.aborted || !stage.isConnected || location.hash !== hash) return stop();
    cancelAnimationFrame(frame);
    const before = draw.elapsed;
    action();
    if (signal.aborted) return;
    const { step, elapsed, playing } = draw;
    const end = motionEnd(step, first);
    if (shown !== step || running !== playing) {
      stage.dataset.step = step;
      announce(step, playing);
      play.textContent = playing ? 'Pause' : 'Play';
      back.disabled = step === 1 && !playing;
    }
    if (resize || shown !== step || before < end) picture.paint(step, elapsed);
    if (shown !== step || (before < end && elapsed >= end)) {
      const done = step === 5 && elapsed >= end;
      read.hidden = !done;
      next.hidden = done;
      play.hidden = skip.hidden = reduced || done;
    }
    shown = step;
    running = playing;
    if (playing && !document.hidden) frame = requestAnimationFrame((now) => update(() => draw.tick(now)));
  }

  fill(root, stage);
  window.scrollTo(0, 0);
  signal.addEventListener('abort', () => { draw.stop(); cancelAnimationFrame(frame); }, { once: true });
  addEventListener('hashchange', stop, { signal });
  addEventListener('pagehide', (e) => e.persisted ? update(draw.pause) : stop(), { signal });
  addEventListener('resize', () => update(picture.resize, true), { signal });
  document.addEventListener('visibilitychange', () => update(() => draw.hide(document.hidden)), { signal });
  addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }, { signal });
  update(() => draw.hide(document.hidden));
  stage.tabIndex = -1;
  (reduced ? read : stage).focus({ preventScroll: true }); // the Draw button is gone; keep the reader's place
  return events;
}
