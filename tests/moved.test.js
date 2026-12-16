// The new address takes the journal from the old address's page (app/js/moved.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { receiveMove, OLD } from '../app/js/moved.js';
import * as journal from '../app/js/journal.js';

const entry = (id, text) => ({ id, passage: 8, text, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' });
const J = (entries) => JSON.stringify({ version: 1, entries, draws: [], tombstones: [] });

function setup({ opener = true, saves = true, stored = {} } = {}) {
  const sent = [], toasts = [];
  let finished = 0, handler = null;
  const opener_ = opener ? { postMessage: (m, o) => sent.push([m, o]) } : null;
  const win = { opener: opener_, addEventListener: (t, f) => (handler = f), removeEventListener: () => (handler = null) };
  const state = { journal: JSON.parse(J([entry('here', 'mine')])) };
  const store = new Map(Object.entries(stored));
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const change = (fn, after) => { if (fn() && saves) after(); };
  receiveMove({ win, state, change, gate: (fn) => fn(), journal, storage, toast: (t) => toasts.push(t), finish: () => finished++, wait: 50, every: 10 });
  return { sent, toasts, state, store, opener: opener_, send: (e) => handler?.(e), done: () => finished };
}

test('without an opener, the page shows the journal and says how to bring it by file', () => {
  const s = setup({ opener: false });
  assert.equal(s.done(), 1);
  assert.deepEqual(s.sent, []);
  assert.match(s.toasts[0], /Save it as a file/);
});

test('it says ready to the old origin, merges a journal from there, adds missing drafts, and reports back', () => {
  const s = setup({ stored: { 'tao.draft.03': 'kept here' } });
  assert.deepEqual(s.sent, [[{ type: 'tao-move-ready' }, OLD]]);
  // From anywhere else, or another window: ignored.
  s.send({ origin: 'https://evil.example', source: s.opener, data: { type: 'tao-move', journal: J([entry('x', 'spam')]) } });
  s.send({ origin: OLD, source: {}, data: { type: 'tao-move', journal: J([entry('x', 'spam')]) } });
  assert.equal(s.state.journal.entries.length, 1);
  s.send({ origin: OLD, source: s.opener, data: { type: 'tao-move', journal: J([entry('old', 'theirs')]),
    drafts: { 'tao.draft.08': 'half', 'tao.draft.03': 'older', 'tao.sync.record': '{}', 'tao.draftq.09': 'why' } } });
  assert.deepEqual(s.state.journal.entries.map((e) => e.id).sort(), ['here', 'old']);
  assert.equal(s.store.get('tao.draft.08'), 'half');
  assert.equal(s.store.get('tao.draft.03'), 'kept here', 'a draft here is not replaced');
  assert.equal(s.store.get('tao.draftq.09'), 'why');
  assert.equal(s.store.has('tao.sync.record'), false, 'only drafts');
  assert.deepEqual(s.sent.at(-1), [{ type: 'tao-move-done', entries: 1, draws: 0, drafts: 2, failed: 0 }, OLD]);
  // A second copy of the message (the old page answered twice) changes nothing more.
  s.send({ origin: OLD, source: s.opener, data: { type: 'tao-move', journal: J([entry('y', 'again')]) } });
  assert.equal(s.state.journal.entries.length, 2);
  assert.equal(s.done(), 1);
  assert.match(s.toasts[0], /1 entry and 2 drafts/);
});

test('a journal that does not validate changes nothing and reports why', () => {
  const s = setup();
  s.send({ origin: OLD, source: s.opener, data: { type: 'tao-move', journal: '{"version":2}' } });
  assert.equal(s.state.journal.entries.length, 1);
  assert.equal(s.sent.at(-1)[0].type, 'tao-move-failed');
  assert.equal(s.done(), 1);
});

test('it says ready again until it hears back; with no answer, it stops and says what to do', async () => {
  const s = setup();
  await new Promise((r) => setTimeout(r, 80));
  assert.ok(s.sent.length >= 3, 'said again: a phone may pause the old tab');
  assert.ok(s.sent.every(([m]) => m.type === 'tao-move-ready'));
  assert.equal(s.done(), 1);
  assert.match(s.toasts[0], /Save it as a file/);
});

test('a draft and its question move together, margin drafts too, and a full storage is reported', () => {
  const s = setup({ stored: { 'tao.draft.08': 'mine', 'tao.journal.snapshot': 'kept' } });
  s.send({ origin: OLD, source: s.opener, data: { type: 'tao-move', journal: null, snapshot: 'old snapshot',
    drafts: { 'tao.draft.08': 'theirs', 'tao.draftq.08': 'q3', 'tao.draft.m8|line:3': 'margin', 'tao.draft.09': 'nine', 'tao.draftq.09': 'q1' } } });
  assert.equal(s.store.get('tao.draft.08'), 'mine');
  assert.equal(s.store.has('tao.draftq.08'), false, "not the old question on this browser's own draft");
  assert.equal(s.store.get('tao.draft.m8|line:3'), 'margin');
  assert.equal(s.store.get('tao.draftq.09'), 'q1');
  assert.equal(s.store.get('tao.journal.snapshot'), 'kept', 'a snapshot here stays');
  assert.deepEqual(s.sent.at(-1)[0], { type: 'tao-move-done', entries: 0, draws: 0, drafts: 3, failed: 0 });
});
