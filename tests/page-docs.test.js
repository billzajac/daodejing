// The parts of the index that a page's own code gives (scripts/build-search.mjs pageDocs), the character stories and
// Legge: each address the Library links to opens the text that it found.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { browserFor } from '../scripts/page-docs.mjs';
import { placeOn, reveal } from '../app/js/page-place.js';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const index = read('app/data/search/index.json');
const lib = read('app/data/search/library.json');
const hrefOf = (type) => index.docs.flatMap((d, i) => (d.type === type ? [[d, lib.docs[i].href]] : []));
const found = (word) => lib.docs.filter((_, i) => index.text[i].includes(word)).map((d) => d.href);

test('each part of the pages has its own address, and the page holds that part there', async () => {
  const pages = hrefOf('page');
  assert.equal(new Set(pages.map(([, href]) => href)).size, pages.length);
  const { settle, close } = browserFor(new URL('app/', root));
  try {
    const shown = {};
    for (const name of new Set(pages.map(([, href]) => href.match(/^#\/(\w+)/)[1]))) {
      shown[name] = await (await import(`../app/js/views/${name}.js`))[`${name}View`]();
    }
    await settle();
    for (const [d, href] of pages) {
      const [, name, id] = href.match(/^#\/(about|how)(?:\?s=([\w-]+))?$/) || assert.fail(href);
      const at = id ? placeOn(shown[name], id, 's-') : shown[name].querySelector('h1');
      assert.ok(at, `${href}: no such part`);
      if (at.matches('details, [data-title]')) {
        assert.equal(at.dataset.title || at.querySelector('summary').textContent, d.title, href);
        reveal(at);
        assert.ok(at.matches('details') ? at.open : !at.querySelector('[hidden]'), `${href} unfolds`);
        continue;
      }
      const first = /^H[1-4]$/.test(at.tagName) ? at : at.querySelector('h1, h2, h3, h4');
      assert.equal(first.textContent.replace(/\s+/g, ' ').trim(), d.title, href);
    }
    assert.ok(!pages.some(([, href]) => /\(, | , |\s\.(?:\s|$)/.test(index.text[lib.docs.findIndex((x) => x.href === href)])), 'no word fell out of a sentence');
  } finally { close(); }
});

test('the globals of the page are gone after the build', () => {
  assert.equal(typeof document, 'undefined');
});

test('the index finds the words of the pages, the character stories and Legge', () => {
  assert.ok(found('mawangdui').some((href) => href.startsWith('#/about')));
  assert.ok(found('derek walters').includes('#/about?s=how-origin'), 'a fold has its own address');
  assert.ok(found('home of confucius').includes('#/about?s=map'));
  assert.ok(found('sense of defeat').some((href) => href.endsWith(`?c=${encodeURIComponent('下')}`)), 'For English readers');
  assert.ok(found('指事造形').includes('#/p/1?t=wangbi'));
  assert.ok(found('上善若水').includes('#/p/8'));
  assert.ok(found('a lamp with its flame').some((href) => href.endsWith(`?c=${encodeURIComponent('主')}`)));
  assert.ok(found('originator of heaven and earth').includes('#/p/1?t=legge'));
});

test('a character story opens over a page that holds the character; each Legge doc opens his translation', () => {
  const lexicon = read('app/data/lexicon.json');
  const text = read('app/data/text.json');
  for (const [d, href] of hrefOf('char')) {
    const [, n, c] = href.match(/^#\/p\/(\d+)\?c=(.+)$/) || assert.fail(href);
    assert.equal(decodeURIComponent(c), d.key);
    assert.ok(lexicon[d.key].story, href);
    assert.ok((JSON.stringify(text[n - 1]) + readFileSync(new URL(`app/data/passages/${n.padStart(2, '0')}.json`, root), 'utf8')).includes(d.key), href);
  }
  const legge = hrefOf('legge').map(([, href]) => href);
  assert.deepEqual(legge, text.map((t) => `#/p/${t.n}?t=legge`));
  assert.deepEqual(hrefOf('wangbi').map(([, href]) => href), text.filter((t) => t.wangbi.some(Boolean)).map((t) => `#/p/${t.n}?t=wangbi`));
  assert.equal(hrefOf('char').length, Object.values(lexicon).filter((e) => e.story).length, 'every story');
});

test('these docs answer word search only: chapter search keeps its docs', () => {
  const { units } = read('app/data/search/deep.json');
  index.docs.forEach((d, i) => { if (['char', 'legge', 'wangbi', 'zh', 'page'].includes(d.type)) assert.equal(units[i], 0, d.title); });
});

test('an address opens its part, moves the focus there, and leaves a returning reader alone', async () => {
  const { settle, close } = browserFor(new URL('app/', root));
  try {
    const { passageView } = await import('../app/js/views/passage.js');
    const { aboutView } = await import('../app/js/views/about.js');
    const { restore, stopRestore } = await import('../app/js/trail.js');
    const main = document.getElementById('view');
    for (const id of ['legge', 'wangbi']) {
      location.hash = `#/p/1?t=${id}`;
      const view = await passageView(1, null, { kind: 'text', id }, { live: () => true });
      const box = view.querySelector(`details[data-mark="sec:${id}"]`);
      assert.ok(box.open, 'unfolded before the page is shown');
      main.replaceChildren(view);
      document.activeElement.blur();
      restore(() => {}, { root: main });
      view.afterShow();
      assert.equal(document.activeElement, document.body, 'a return keeps its place');
      stopRestore();
      view.afterShow();
      assert.equal(document.activeElement, box.querySelector('summary'));
    }
    location.hash = '#/about?s=how-origin';
    await settle(); // hashchange comes first, as in the app
    const about = await aboutView('how-origin', { live: () => true });
    main.replaceChildren(about);
    await settle();
    assert.equal(document.activeElement.closest('details').id, 's-how-origin');
    assert.ok(document.activeElement.closest('details').open);
  } finally { close(); }
});
