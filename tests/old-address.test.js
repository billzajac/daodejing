// tao.windupworkshop.com only sends readers to the app's one origin (worker/old-address.js, wrangler.tao.jsonc).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import old, { RETIRE } from '../worker/old-address.js';

test('every request but a page and its files gets a 301 to dao.windupworkshop.com with the same path and query', async () => {
  for (const [from, to] of [
    ['https://tao.windupworkshop.com/', 'https://dao.windupworkshop.com/'],
    ['https://tao.windupworkshop.com/about', 'https://dao.windupworkshop.com/about'],
    ['https://tao.windupworkshop.com/data/x.json?x=1&y=two', 'https://dao.windupworkshop.com/data/x.json?x=1&y=two'],
    ['https://tao.windupworkshop.com/api/session', 'https://dao.windupworkshop.com/api/session'],
  ]) {
    const res = await old.fetch(new Request(from));
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get('location'), to);
    assert.equal(await res.text(), '');
  }
  const post = await old.fetch(new Request('https://tao.windupworkshop.com/api/e', { method: 'POST', body: '[]' }));
  assert.equal(post.status, 301);
});

test('/sw.js is a last service worker: once the old tabs close, it clears the caches and unregisters', async () => {
  const res = await old.fetch(new Request('https://tao.windupworkshop.com/sw.js?v=3'));
  assert.equal(res.status, 200, 'a service worker update does not follow a redirect');
  assert.match(res.headers.get('content-type'), /javascript/);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(await res.text(), RETIRE);
  const on = {}, done = [], deleted = [], went = [];
  let skipped = false, unregistered = false, claimed = false;
  const self = {
    addEventListener: (type, fn) => (on[type] = fn),
    skipWaiting: () => (skipped = true),
    registration: { unregister: async () => (unregistered = true) },
    clients: {
      claim: async () => (claimed = true),
      matchAll: async () => [
        { url: 'https://tao.windupworkshop.com/#/p/8', navigate: async (u) => went.push(u) },
        { url: 'https://tao.windupworkshop.com/?s=1#/journal', navigate: async (u) => went.push(u) },
      ],
    },
  };
  const caches = { keys: async () => ['tao-1', 'listen'], delete: async (k) => deleted.push(k) };
  vm.runInNewContext(RETIRE, { self, caches, URL });
  assert.equal(on.install, undefined, 'no skipWaiting: it would hold page loads while an old tab is busy');
  on.activate({ waitUntil: (p) => done.push(p) });
  await Promise.all(done);
  assert.deepEqual(deleted, ['tao-1', 'listen']);
  assert.ok(unregistered);
  assert.ok(!claimed && !skipped, 'it waits for the old tabs to close');
  assert.deepEqual(went, [], 'no tab in use is reloaded: its unsaved text stays');
});

test('the old-address Worker has only the tao domain, no assets, and no bindings', () => {
  const src = readFileSync(new URL('../wrangler.tao.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const c = JSON.parse(src);
  assert.equal(c.main, 'worker/old-address.js');
  assert.deepEqual(c.routes, [{ pattern: 'tao.windupworkshop.com', custom_domain: true }]);
  assert.equal(c.workers_dev, false);
  assert.equal(c.preview_urls, false);
  for (const k of ['assets', 'd1_databases', 'vars', 'ratelimits']) assert.equal(c[k], undefined, k);
});

// The moving page's script, run against a fake page with this origin's storage.
async function runPage({ stored = {}, session = {}, open = () => null, search = '' } = {}) {
  const { MOVED_SCRIPT, MOVED_PAGE } = await import('../worker/old-address.js');
  const ids = {};
  for (const [, id] of MOVED_PAGE.matchAll(/id="([a-z]+)"/g))
    ids[id] = { id, hidden: /hidden/.test(MOVED_PAGE.match(new RegExp(`id="${id}"[^>]*>`))[0]), textContent: '', href: '', disabled: false,
      on: {}, parentNode: {}, kids: [], append(c) { this.kids.push(c); }, querySelector: () => ({}),
      addEventListener(t, f) { this.on[t] = f; } };
  const store = new Map(Object.entries(stored));
  const ls = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)),
    key: (i) => [...store.keys()][i], get length() { return store.size; } };
  const ss = new Map(Object.entries(session));
  const went = [], listeners = {};
  const ctx = {
    localStorage: ls, sessionStorage: { getItem: (k) => ss.get(k) ?? null, setItem: (k, v) => ss.set(k, v) },
    location: { pathname: '/', search, hash: '#/p/8', replace: (u) => went.push(u.replace(/moved=\d+/, 'moved=N')) },
    document: { getElementById: (id) => ids[id], createElement: () => ({ textContent: '' }) }, window: { open }, addEventListener: (t, f) => (listeners[t] = f),
    setTimeout: () => 0, clearTimeout: () => {}, Date, JSON, Object, Array, String, Number, Math, URLSearchParams,
  };
  vm.runInNewContext(MOVED_SCRIPT, ctx);
  return { ids, went, listeners, store };
}

const J = (entries, draws = []) => JSON.stringify({ version: 1, entries, draws, tombstones: [] });
const entry = { id: 'a', passage: 8, text: 'water', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' };

test('with nothing kept here, the moving page goes on at once to the same place at the new address', async () => {
  // Always with a "moved" query: a browser's kept 301 from dao back to here does not match it.
  assert.deepEqual((await runPage()).went, ['https://dao.windupworkshop.com/?moved=N#/p/8']);
  assert.deepEqual((await runPage({ stored: { 'tao.journal.v1': J([]) } })).went, ['https://dao.windupworkshop.com/?moved=N#/p/8']);
  // Deletions alone, or a sync record, are worth a word: the page shows.
  const gone = await runPage({ stored: { 'tao.journal.v1': JSON.stringify({ version: 1, entries: [], draws: [], tombstones: [{ id: 'a', at: '2026-01-01T00:00:00Z' }] }) } });
  assert.deepEqual(gone.went, []);
  assert.equal(gone.ids.bring.hidden, false);
  const synced = await runPage({ stored: { 'tao.sync': '{"account":"x"}' } });
  assert.deepEqual(synced.went, []);
  assert.equal(synced.ids.sync.hidden, false);
  assert.equal(synced.ids.bring.hidden, true, 'nothing here to bring');
  assert.equal(synced.ids.file.hidden, true, 'no file of nothing');
});

test('with a journal here, the page offers to bring it and hands it only to the tab it opened, at the new origin', async () => {
  const sent = [];
  const tab = { postMessage: (m, origin) => sent.push([m, origin]) };
  const opened = [];
  const page = await runPage({ stored: { 'tao.journal.v1': J([entry], [{ id: 'd', passage: 8, at: '2026-01-01T00:00:00Z' }]), 'tao.draft.08': 'half a thought', 'tao.sync.record': '{}' },
    open: (u, name) => (opened.push(u), tab) });
  assert.deepEqual(page.went, []);
  assert.equal(page.ids.journal.hidden, false);
  assert.equal(page.ids.holds.textContent, 'This browser holds 1 entry, 1 draw and 1 unsaved draft at this address.');
  assert.equal(page.ids.drafts.hidden, false);
  assert.deepEqual(page.ids.draftlist.kids.map((k) => k.textContent), ['half a thought'], 'drafts show, to copy by hand');
  page.ids.bring.on.click();
  assert.match(opened[0], /^https:\/\/dao\.windupworkshop\.com\/\?moved=\d+#\/moved$/, 'a new query each time: a full load, so Try again works');
  page.listeners.message({ origin: 'https://evil.example', source: tab, data: { type: 'tao-move-ready' } });
  page.listeners.message({ origin: 'https://dao.windupworkshop.com', source: {}, data: { type: 'tao-move-ready' } });
  assert.equal(sent.length, 0, 'only the opened tab, at the new origin');
  page.listeners.message({ origin: 'https://dao.windupworkshop.com', source: tab, data: { type: 'tao-move-ready' } });
  assert.equal(sent.length, 1);
  assert.equal(sent[0][1], 'https://dao.windupworkshop.com');
  assert.equal(sent[0][0].journal, page.store.get('tao.journal.v1'));
  assert.equal(JSON.stringify(sent[0][0].drafts), JSON.stringify({ 'tao.draft.08': 'half a thought' }), 'drafts only, never the sync record');
  page.listeners.message({ origin: 'https://dao.windupworkshop.com', source: tab, data: { type: 'tao-move-done' } });
  assert.match(page.ids.status.textContent, /^Done/);
  // Once brought, the same journal goes on at once next time.
  const again = await runPage({ stored: Object.fromEntries(page.store) });
  assert.deepEqual(again.went, ['https://dao.windupworkshop.com/?moved=N#/p/8']);
  // ?stay shows the page again.
  assert.deepEqual((await runPage({ stored: Object.fromEntries(page.store), search: '?stay' })).went, []);
});

test('a document request gets the moving page with a strict CSP; its script and style are served here', async () => {
  const doc = await old.fetch(new Request('https://tao.windupworkshop.com/#/p/8', { headers: { 'sec-fetch-dest': 'document' } }));
  assert.equal(doc.status, 200);
  assert.match(doc.headers.get('content-security-policy'), /script-src 'self'/);
  assert.match(await doc.text(), /The Daodejing app has moved/);
  const html = await old.fetch(new Request('https://tao.windupworkshop.com/journal', { headers: { accept: 'text/html,*/*' } }));
  assert.equal(html.status, 200);
  for (const [path, type] of [['/moved.js', /javascript/], ['/moved.css', /css/]]) {
    const r = await old.fetch(new Request('https://tao.windupworkshop.com' + path));
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type'), type);
  }
});
