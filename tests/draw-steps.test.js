import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bundleRemainder, drawTetragram, passageNumber } from '../app/js/draw.js';
import { drawController, manualStep, motionEnd, durations, rowDelay, settled, visit } from '../app/js/draw-steps.js';

const casts = [
  { bundles: [21, 22, 21], total: 3, line: 0 },
  { bundles: [1, 2, 61], total: 4, line: 1 },
  { bundles: [17, 30, 17], total: 5, line: 2 },
  { bundles: [1, 1, 62], total: 4, line: 1 },
];
const lines = casts.map((c) => c.line);
const result = { casts, lines, n: passageNumber(lines) };

test('an even pile reaches its last three before it keeps one', () => {
  const { rows } = settled(result, 3);
  assert.deepEqual(rows[0].piles.map((p) => [p.size, p.last, p.kept]), [[21, 3, 1], [22, 1, 1], [21, 3, 1]]);
  assert.deepEqual(rows[2].piles.map((p) => p.kept), [2, 1, 2]);
});

test('piles run left to right and keep small piles intact', () => {
  const { rows } = settled(result, 3);
  assert.deepEqual(rows[1].piles.map((p) => [p.side, p.size, p.last, p.kept]), [
    ['left', 61, 1, 1], ['middle', 2, 2, 2], ['right', 1, 1, 1],
  ]);
  assert.deepEqual(rows[3].piles.map((p) => p.size), [62, 1, 1]);
  assert.deepEqual(casts[1].bundles, [1, 2, 61]);
});

test('sums give the four lines from bottom to top', () => {
  const { rows } = settled(result, 4);
  assert.deepEqual(rows.map((r) => [r.index, r.total, r.line]), [[0, 3, 0], [1, 4, 1], [2, 5, 2], [3, 4, 1]]);
  for (const row of rows) assert.equal(row.piles.reduce((n, p) => n + p.kept, 0), row.total);
});

test('each step settles independently of the previous step', () => {
  for (const step of [5, 2, 4, 1, 3, 5]) {
    const scene = settled(result, step);
    assert.equal(scene.picked, step === 5 ? result.n : null);
    assert.equal(scene.summed, step >= 4);
    assert.ok(scene.caption);
  }
});

test('first draw lasts 15 seconds and later draws last 9.9 seconds', () => {
  assert.deepEqual(durations(true), [3200, 2600, 3600, 2800, 2800]);
  assert.deepEqual(durations(false), [2000, 1600, 2500, 1800, 2000]);
  assert.deepEqual([0, 1, 2, 3].map(rowDelay), [0, 300, 400, 500]);
});

test('only the first grid visit records a draw, including Skip and reduced motion', () => {
  for (const path of [[1, 2, 3, 4, 5, 4, 5], [1, 5, 5], [5, 4, 3, 5]]) {
    let state = null;
    const records = path.map((step) => {
      state = visit(state, step);
      return state.record;
    });
    assert.deepEqual(records, path.map((_, i) => i === path.indexOf(5)));
  }
});

test('Next finishes motion first and advances during the reading pause', () => {
  const end = motionEnd(3, false);
  assert.equal(motionEnd(3, true) - end, 400);
  assert.equal(manualStep(3, end, 1, true), 3);
  assert.equal(manualStep(3, end, 1, false), 4);
  assert.equal(manualStep(2, 100, 1), 2);
  assert.equal(manualStep(2, 1300, 1), 3);
  assert.equal(manualStep(4, 100, -1), 3);
  assert.equal(manualStep(5, 2500, 1), 5);
  assert.equal(manualStep(1, 0, -1), 1);
});

test('random casts show the kept sticks and their total in display order', () => {
  for (let i = 0; i < 100; i++) {
    const draw = drawTetragram();
    for (const row of settled(draw, 4).rows) {
      const kept = draw.casts[row.index].bundles.map(bundleRemainder).reverse();
      assert.deepEqual(row.piles.map((p) => p.kept), kept);
      assert.equal(row.total, kept.reduce((a, b) => a + b));
    }
  }
});

function player(options = {}) {
  const events = [];
  const draw = drawController({
    ...options,
    record() { events.push('record'); return '#/p/7?d=id'; },
    navigate(link) { events.push(link); },
  });
  let now = 0;
  draw.tick(now);
  function advance(ms) {
    const end = now + ms;
    while (now < end) draw.tick(now += 50);
  }
  return { draw, advance, events };
}

test('autoplay records once and opens the saved link once', () => {
  for (const first of [true, false]) {
    const { advance, events } = player({ first });
    advance(20000);
    assert.deepEqual(events, ['record', '#/p/7?d=id']);
  }
});

test('Back, Next and Pause each stop autoplay', () => {
  for (const action of [(d) => d.move(-1), (d) => d.move(1), (d) => d.pause()]) {
    const { draw, advance, events } = player();
    advance(2400);
    action(draw);
    advance(20000);
    assert.equal(draw.playing, false);
    assert.deepEqual(events, []);
    draw.play();
    advance(20000);
    assert.deepEqual(events, ['record', '#/p/7?d=id']);
  }
});

test('leaving mid-step cancels recording and navigation', () => {
  const { draw, advance, events } = player();
  advance(4300);
  draw.stop();
  advance(20000);
  assert.deepEqual(events, []);
});

test('hidden time does not count toward the next step', () => {
  const { draw, advance, events } = player();
  advance(750);
  draw.hide(true);
  advance(20000);
  draw.hide(false);
  advance(50);
  assert.equal(draw.step, 1);
  assert.equal(draw.elapsed, 750);
  assert.deepEqual(events, []);
  advance(20000);
  assert.deepEqual(events, ['record', '#/p/7?d=id']);
});

test('reduced motion waits for Read, including after a manual grid return', () => {
  const { draw, advance, events } = player({ reduced: true });
  assert.equal(draw.step, 5);
  draw.play();
  draw.skip();
  advance(20000);
  assert.deepEqual(events, ['record']);
  draw.move(-1);
  draw.move(1);
  advance(20000);
  assert.deepEqual(events, ['record']);
  draw.read();
  assert.deepEqual(events, ['record', '#/p/7?d=id']);
});
