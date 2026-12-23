// One clock drives the sticks, the figure and the passage change.
import { h, fill, lineNames } from '../ui.js';
import { linesFor } from '../draw.js';
import { getIndex } from '../data.js';
import { counting, drawController, durations, motionEnd, pace, rowDelay, settled, threes } from '../draw-steps.js';

const part = (t, start, length) => Math.max(0, Math.min(1, (t - start) / length));
const ease = (p) => 1 - (1 - p) ** 3;
const mix = (a, b, p) => a + (b - a) * p;

function line(value) {
  return h('span', { class: 'cast-line' }, Array.from({ length: value + 1 }, () => h('i')));
}

function castRow({ index, piles, total, line: value }, first) {
  const time = counting(first);
  const RED = 130, LIFT = 330; // a three turns red, then lifts off and fades
  // While counting, the threes open over the whole row (161cqw: the beds and the empty line column).
  const cells = piles.map((p) => Math.ceil(p.size / 3));
  const cell = (158 - 2 * 9) / (cells[0] + cells[1] + cells[2]);
  const mark = line(value);
  const sum = h('strong', { text: total });
  let offset = 0;
  const groups = piles.map(({ side, size, kept, last }, column) => {
    const start = offset;
    offset += size;
    // Reserve room for the smallest pile's label even in a 62/1/1 split.
    const leaves = threes(size, time.sweep).map((ms) => time.sweepAt + ms);
    const left = cells.slice(0, column).reduce((a, b) => a + b, 0) * cell + column * 9 + 1;
    const openX = (i) => left + (Math.floor(i / 3) + .5) * cell + (i % 3 - 1) * 1.45;
    const center = (start + size / 2) * 70 / 64 + column * 10 + 5;
    const count = h('span', { class: 'cast-size', text: size });
    const slot = h('b', { class: 'cast-slot', text: kept });
    slot.style.left = `${(column + .5) * 100 / 3}%`;
    const sticks = Array.from({ length: size }, () => h('i', { class: 'reed' }));
    const paths = sticks.map((_, i) => {
      // Stable scatter for this row and stick, including when replayed.
      const hash = Math.imul(index * 64 + start + i + 1, 0x9e3779b1) >>> 0;
      return { start: 280 + (hash & 511), angle: (hash >>> 9 & 255) - 128, arc: 18 + (hash >>> 17 & 31) };
    });
    const el = h('div', { 'data-pile': side, 'data-size': size, 'data-kept': kept }, sticks, count, slot);

    let shown;
    function paint(step, t) {
      const split = step === 1 ? 0 : step === 2 ? ease(part(t, 0, 560)) : 1;
      const keep = step < 3 ? 0 : step === 3 ? ease(part(t, time.keepAt, time.keep)) : 1;
      const open = step < 3 ? 0 : step === 3 ? ease(part(t, 0, time.open)) : 1;
      const target = (column + .5) * 100 / 3;
      // The number under the pile counts down by three, over the sticks that are still there.
      const gone = step < 3 ? 0 : 3 * leaves.filter((at) => t >= at + RED).length;
      const text = String(keep ? kept : size - gone);
      if (shown !== text) count.textContent = shown = text;
      count.style.left = `${mix(mix(center, (openX(gone) + openX(size - 1)) / 2, open), target, keep)}%`;
      count.style.opacity = step === 2 ? split : step === 3 ? 1 - part(keep, .7, .15) : 0;
      slot.style.opacity = part(keep, .85, .15); // The pile size is gone before it appears.
      sticks.forEach((stick, i) => {
        const k = start + i;
        const path = paths[i];
        const pour = step === 1 ? part(t, path.start, 650) : 1;
        const x = mix(mix(2 + (k + .5) * 96 / 64, center + (i - (size - 1) / 2) * 70 / 64, split), openX(i), open);
        const survivor = i >= size - kept;
        // Leave the last complete three together for a beat before two slip away.
        const leaveAt = i >= size - last ? time.keepAt - RED : leaves[Math.floor(i / 3)];
        const taken = step === 3 && !survivor && t >= leaveAt;
        const away = step < 3 || survivor ? 0 : step > 3 ? 1 : part(t, leaveAt + RED, LIFT);
        const grow = survivor ? keep : 0;
        const shift = (i - size + (kept + 1) / 2) * 12 * grow;
        // All four streams leave the mouth at the second row from the top.
        const y = (1 - pour) ** 2 * (index - 2) * 100 - path.arc * Math.sin(Math.PI * pour) - ease(away) * 18 - 4 * grow;
        const opacity = Math.min(1, pour * 6) * (1 - part(away, .25, .75));
        if (path.opacity !== opacity) {
          stick.style.opacity = opacity;
          path.opacity = opacity;
        }
        if (path.taken !== taken) { stick.classList.toggle('taken', taken); path.taken = taken; }
        if (!opacity || (path.pour === pour && path.x === x && path.away === away && path.grow === grow)) return;
        if (!!path.grow !== (grow > 0)) stick.classList.toggle('saved', grow > 0);
        Object.assign(path, { pour, x, away, grow });
        stick.style.transform = `translate(calc(${mix(mix(96, x, ease(pour)), target, grow)}cqw + ${shift}px), ${y}cqh) rotate(${(1 - pour) * path.angle}deg) scale(${1 + grow * 2.4}, 1)`;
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
    const end = motionEnd(step, first) / pace(step) - (step === 1 ? 0 : rowDelay(3));
    const t = Math.max(0, Math.min(end, ms - delay));
    if (step === lastStep && t === lastTime) return;
    if (step !== 4 || lastStep !== 4) groups.forEach((g) => g.paint(step, t));
    lastStep = step;
    lastTime = t;
    const add = step < 4 ? 0 : ease(part(t, 0, 340));
    math.style.opacity = add;
    sum.style.opacity = add;
    mark.parentNode.classList.toggle('unfilled', add < 1);
    mark.parentNode.style.opacity = step !== 3 ? 1 : 1 - part(t, 0, 200) + part(t, time.keepAt, time.keep); // the threes need its room
    bed.classList.toggle('counting', step === 3 && t > 0);
    mark.style.opacity = add;
    mark.style.transform = `scaleX(${add})`;
  }
  return { el, paint, mark, reset: () => { lastStep = null; } };
}

function scene(result, rows, first, onPick) {
  const casts = rows.map((row) => castRow(row, first));
  const tube = h('div', { class: 'cast-tube' }, h('i'));
  const field = h('div', { class: 'cast-field' }, casts.map((c) => c.el), tube);
  let picked;
  const grid = h('div', { class: 'cast-grid' }, Array.from({ length: 81 }, (_, i) => {
    const n = i + 1;
    const cell = h('div', {}, h('div', {}, linesFor(n).map(line)), h('span', { text: n }));
    if (n === result.n) {
      picked = cell;
      cell.className = 'picked';
      cell.onclick = () => { if (cell.classList.contains('landed')) onPick(); }; // the same as Read, which a keyboard and a screen reader have
      // It is shown larger: grow toward the inside of the grid, away from the tray's edge.
      cell.style.transformOrigin = `${Math.floor(i / 9) * 12.5}% ${(i % 9) * 12.5}%`;
    }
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
    picked.classList.toggle('landed', landed);
    grid.style.opacity = part(ms, 0, 440);
    grid.style.setProperty('--rest', 1 - .62 * part(ms, 1160, 500)); // the other 80 step back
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

/**
 * practice: { again, play } for the How section. Nothing is recorded by it: `record` only gives the link, the
 * stage waits for Play (or plays at once with play: true) and offers another draw at the end.
 */
export function drawStage(root, result, first, record, practice = null) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const picture = scene(result, settled(result, 1).rows, first, () => update(draw.read));
  const caption = h('div', { class: 'cast-caption', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const key = h('div', { class: 'cast-key' }, ['solid', 'one break', 'two breaks'].map((name, i) =>
    h('span', {}, i + 3, line(i), h('span', { class: 'sr-title', text: name }))));
  caption.onclick = () => { if (caption.classList.contains('opens')) update(draw.read); }; // "Your figure is number N."
  const button = (text, onclick) => h('button', { type: 'button', class: 'btn quiet', text, onclick });
  const back = button('Back', () => move(-1));
  const play = button('', () => update(draw.playing ? draw.pause : draw.play));
  const next = button('Next', () => move(1));
  const skip = button('Skip', () => update(draw.skip));
  const read = button(`Read passage ${result.n}`, () => update(draw.read));
  read.className = 'btn red';
  play.className = 'cast-play';
  const again = button('Draw again', () => practice.again());
  again.hidden = true;
  // One part per step; the part of the step on screen fills as it plays. A tap goes to
  // that step; a keyboard has Back, Next and the arrows, and the caption tells a screen reader the step.
  const bars = ['Cast', 'Split', 'Count', 'Add', 'Find'].map((name, i) => h('span', { onclick: () => update(() => draw.go(i + 1)) }, h('i'), name));
  const steps = h('div', { class: 'cast-steps', 'aria-hidden': 'true' }, bars);
  const times = durations(first);
  const stage = h('section', { class: 'stage', 'aria-label': 'Four casts of 64 sticks, one for each line' },
    h('div', { class: 'cast-tray' }, steps, caption, picture.el, key),
    h('div', { class: 'cast-controls' }, back, play, next, read),
    h('div', { class: 'cast-more' },
      practice ? h('span', { class: 'small', text: 'Practice: nothing is saved.' }) : h('a', { class: 'small', href: '#/about?s=how', text: 'How the draw works' }), skip, again));
  const hash = location.hash;
  const events = new AbortController();
  const { signal } = events;
  const stop = () => events.abort();
  const draw = drawController({ first, reduced, record, practice: !!practice, navigate(link) { stop(); location.hash = link; } });
  let frame, shown, running, said;
  let title = ''; // the passage's title, under its number at the end; loaded long before, except on a slow first visit
  let placed = false; // the How section builds its stage before the page is on screen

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
    }
    const aside = { 1: 'This is how we pick a random number from 1 to 81.', 3: 'None left over? Keep 1.' }[step];
    // A new step is read out whole. Later in the same step (the title came late, or playback stopped) only the
    // added part is: the parts already there stay as they are.
    const fresh = said !== step;
    said = step;
    caption.setAttribute('aria-atomic', String(fresh));
    if (fresh) fill(caption, h('span', {}, h('span', { class: 'sr-title', text: `Step ${step} of 5. ` }), text), aside && h('small', { text: aside }));
    const spoken = caption.querySelector('.cast-detail');
    if (spoken && spoken.textContent !== detail) spoken.remove();
    if (picked && title && !caption.querySelector('.cast-title')) caption.firstChild.after(h('small', { class: 'cast-title', text: title }));
    if (detail && !caption.querySelector('.cast-detail')) caption.append(h('span', { class: 'sr-title cast-detail', text: detail }));
  }

  function move(delta) {
    const fromRead = document.activeElement === read;
    update(() => draw.move(delta));
    if (draw.step === 5) read.focus({ preventScroll: true });
    else if (draw.step === 1) next.focus({ preventScroll: true });
    else if (fromRead) back.focus({ preventScroll: true });
  }

  function update(action, resize = false) {
    placed ||= stage.isConnected;
    if (signal.aborted || (placed && !stage.isConnected) || location.hash !== hash) return stop();
    cancelAnimationFrame(frame);
    const before = draw.elapsed;
    action();
    if (signal.aborted) return;
    const { step, elapsed, playing } = draw;
    const end = motionEnd(step, first);
    if (shown !== step || running !== playing) {
      stage.dataset.step = step;
      announce(step, playing);
      play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      play.classList.toggle('playing', playing);
      bars.forEach((bar, i) => {
        bar.classList.toggle('now', i === step - 1);
        bar.firstChild.style.transform = `scaleX(${i < step - 1 ? 1 : 0})`;
      });
      back.disabled = step === 1 && !playing;
    }
    bars[step - 1].firstChild.style.transform = `scaleX(${Math.min(1, elapsed / times[step - 1])})`;
    if (resize || shown !== step || before < end) picture.paint(step, elapsed / pace(step));
    if (shown !== step || (before < end && elapsed >= end)) {
      const done = step === 5 && elapsed >= end;
      const held = [play, next, skip, read, again].find((b) => b === document.activeElement);
      const waiting = document.activeElement === stage; // nothing pressed since the draw began
      read.hidden = !done;
      next.hidden = done;
      play.hidden = skip.hidden = reduced || done;
      again.hidden = !(practice && done);
      caption.classList.toggle('opens', done);
      if (held?.hidden || (done && waiting)) (done ? read : next).focus({ preventScroll: true }); // the button in use went away
    }
    shown = step;
    running = playing;
    if (playing && !document.hidden) frame = requestAnimationFrame((now) => update(() => draw.tick(now)));
  }

  fill(root, stage);
  if (!practice) window.scrollTo(0, 0);
  signal.addEventListener('abort', () => { draw.stop(); cancelAnimationFrame(frame); }, { once: true });
  addEventListener('hashchange', stop, { signal });
  addEventListener('pagehide', (e) => e.persisted ? update(draw.pause) : stop(), { signal });
  addEventListener('resize', () => update(picture.resize, true), { signal });
  document.addEventListener('visibilitychange', () => update(() => draw.hide(document.hidden)), { signal });
  (practice ? stage : window).addEventListener('keydown', (e) => { // on the About page, only while the stage has focus
    if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }, { signal });
  getIndex().then((idx) => { title = idx.passages?.[result.n]?.title || ''; if (shown === 5 && !signal.aborted) announce(5, running); }).catch(() => {});
  update(() => draw.hide(document.hidden));
  stage.tabIndex = -1;
  if (practice?.play) update(draw.play);
  if (!practice || practice.play) (reduced && !practice ? read : stage).focus({ preventScroll: true }); // the pressed button is gone; keep the reader's place
  return events;
}
