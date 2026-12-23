// Five steps: pour, split, count, add, find the figure.
import { bundleRemainder } from './draw.js';

export function durations(first) {
  return first ? [3200, 2600, 3600, 2800, 2800] : [2000, 1600, 2200, 1800, 2000];
}

export function rowDelay(index) {
  return [0, 300, 400, 500][index];
}

// Time for the last moving part to settle, before the reading pause.
export function motionEnd(step) {
  return [1470, 560 + rowDelay(3), 1080 + rowDelay(3), 340 + rowDelay(3), 1920][step - 1];
}

export function manualStep(step, elapsed, delta) {
  if (delta > 0 && elapsed < motionEnd(step)) return step;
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
  return { caption, rows, split: step >= 2, counted: step >= 3, summed: step >= 4, picked: step === 5 ? result.n : null };
}

/** Record on entry to the grid, even when the reader skips straight there. */
export function visit(previous, step) {
  const record = step === 5 && !previous?.recorded;
  return { step, recorded: record || !!previous?.recorded, record };
}
