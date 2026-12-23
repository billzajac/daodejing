// The Chinese characters on the About and How pages and in the glossary open the dictionary: each needs an entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isHan } from '../app/js/markup.js';

const read = (p) => readFileSync(new URL(`../app/${p}`, import.meta.url), 'utf8');

test('every Chinese character on About, How, and in the glossary has a dictionary entry with a reading', () => {
  const lex = JSON.parse(read('data/lexicon.json'));
  for (const f of ['js/views/about.js', 'js/views/how.js', 'data/glossary.json']) {
    const missing = [...new Set(read(f))].filter((c) => isHan(c) && !(lex[c]?.py?.length && lex[c].def));
    assert.deepEqual(missing, [], `${f}: run scripts/build-unihan.mjs, then scripts/build-lexicon-base.mjs`);
  }
});
