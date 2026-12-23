// Five steps: pour, split, count, add, find the figure.
import { bundleRemainder } from './draw.js';

// Each step moves, then holds still long enough to look (Billy, 2026-12-22: slower from Count on).
export function durations(first) {
  return first ? [3200, 2600, 6200, 3900, 2700] : [2000, 1600, 5500, 3000, 2700];
}

/** How much slower a step's movement runs than the times written in draw-stage.js. */
export const pace = (step) => [1, 1, 1, 1.25, 1.25][step - 1];

export function rowDelay(index) {
  return [0, 300, 400, 500][index];
}

// The Count step, in ms: the piles open into threes, hold, lose their threes, hold, and keep what is left.
export function counting(first) {
  const sweep = first ? 2300 : 1700;
  return { open: 450, sweepAt: 800, sweep, keepAt: 800 + sweep + 750, keep: 450 };
}

/** When each full three of a pile leaves (from the start of the sweep): the first ones slowly, then faster. */
export function threes(size, sweep) {
  const count = Math.ceil(size / 3) - 1; // the last one, two or three sticks stay for the end
  return Array.from({ length: count }, (_, g) => sweep * (1 - (1 - g / count) ** 1.4));
}

// Time for the last moving part to settle, before the reading pause.
export function motionEnd(step, first) {
  return pace(step) * [1470, 560 + rowDelay(3), counting(first).keepAt + counting(first).keep + rowDelay(3), 340 + rowDelay(3), 1920][step - 1];
}

export function manualStep(step, elapsed, delta, first) {
  if (delta > 0 && elapsed < motionEnd(step, first)) return step;
  return Math.max(1, Math.min(5, step + delta));
}

/** Rows start at the bottom. Only the order of the piles changes for display. */
export function settled(result, step) {
  const caption = [
    '64 sticks, cast four times. Here, all at once.',
    'Split each row into three piles by chance.',
    'Take away threes. Keep what is left.',
    'Add each row to make one line.',
    `Your figure is number ${result.n}.`,
  ][step - 1];
  const rows = result.casts.map(({ bundles, total, line }, index) => ({
    index, total, line,
    piles: [...bundles].reverse().map((size, i) => ({
      side: ['left', 'middle', 'right'][i],
      size,
      last: size % 3 || 3, // An even pile pauses at three before two leave.
      kept: bundleRemainder(size),
    })),
  }));
  return { caption, rows, summed: step >= 4, picked: step === 5 ? result.n : null };
}

/** Record on entry to the grid, even when the reader skips straight there. */
export function visit(previous, step) {
  const record = step === 5 && !previous?.recorded;
  return { step, recorded: record || !!previous?.recorded, record };
}

// The view supplies frame timestamps. Only visible, playing time counts.
// It ends on the figure and waits: only read() opens the passage. practice (the How section) also waits for Play.
export function drawController({ first = false, reduced = false, practice = false, record, navigate }) {
  const times = durations(first);
  const last = times.length;
  let current, elapsed, playing, previous, hidden, stopped, link;

  function show(step, auto, start = auto ? 0 : times[step - 1]) {
    if (stopped) return;
    current = visit(current, step);
    elapsed = start;
    playing = auto;
    previous = undefined;
    if (current.record) link = record();
  }
  function stop() { stopped = true; playing = false; }
  function read() {
    if (stopped || current.step !== last) return;
    stop();
    navigate(link);
  }
  function pause() { playing = false; previous = undefined; }
  function play() {
    if (stopped || reduced || playing) return;
    if (elapsed < times[current.step - 1]) playing = true;
    else if (current.step < last) show(current.step + 1, true);
    // At the end there is nothing left to play.
  }
  function move(delta) {
    show(manualStep(current.step, elapsed, delta, first), false);
  }
  function go(step) { show(step, false); }
  function skip() {
    if (!reduced) show(last, true, Math.max(current.step === last ? elapsed : 0, times[last - 1] - 650));
  }
  function hide(value) { hidden = value; previous = undefined; }
  function tick(now) {
    if (!playing || hidden) return;
    elapsed += now - (previous ?? now);
    previous = now;
    if (elapsed < times[current.step - 1]) return;
    if (current.step === last) pause();
    else show(current.step + 1, true, elapsed - times[current.step - 1]);
    previous = now;
  }

  if (practice) show(1, false, reduced ? undefined : 0);
  else show(reduced ? last : 1, !reduced);
  return {
    get step() { return current.step; },
    get elapsed() { return elapsed; },
    get playing() { return playing; },
    play, pause, move, go, skip, tick, stop, hide, read,
  };
}
