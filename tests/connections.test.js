import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { artUses, sortTitle, workKey, works } from '../app/js/connections.js';

const data = (f) => JSON.parse(readFileSync(new URL(`../app/data/${f}.json`, import.meta.url)));

test('a work under two passages is one work, also when a title has a note in brackets', () => {
  const a = { title: 'Think Small' }, b = { title: 'Think Small (Volkswagen Beetle advertisement)' }, c = { title: 'Ikiru' };
  assert.equal(workKey(a), workKey(b));
  const all = works({ passages: { 48: [a], 7: [c], 11: [b] } });
  assert.deepEqual(all.get('think small').map(([n]) => n), [11, 48]);
  assert.equal(all.size, 2);
});

test('titles sort without an opening bracket or article', () => {
  assert.deepEqual(["(I Can't Get No) Satisfaction", 'The Good Place', 'A Quiet Place', 'Anthem', '4′33″'].map(sortTitle), ["I Can't Get No) Satisfaction", 'Good Place', 'Quiet Place', 'Anthem', '4′33″']);
});

test('the works in the data: every entry is in exactly one work, and one work has one link and one kind', () => {
  const culture = data('culture');
  const all = works(culture);
  assert.equal([...all.values()].flat().length, Object.values(culture.passages).flat().length);
  for (const [key, uses] of all) {
    assert.equal(new Set(uses.map(([, c]) => c.link)).size, 1, key);
    assert.equal(new Set(uses.map(([, c]) => c.kind)).size, 1, key);
    assert.equal(new Set(uses.map(([n]) => n)).size, uses.length, `${key}: twice under one passage`);
  }
});

test('every picture that a passage shows is found again from the picture; every story names real passages', () => {
  const art = data('art');
  const uses = artUses(art);
  for (const [n, list] of Object.entries(art.passages)) for (const e of list) assert.ok(uses[e.id].some(([m]) => m === Number(n)));
  for (const st of Object.values(art.stories)) assert.ok(st.passages.length && st.passages.every((n) => n >= 1 && n <= 81));
});
