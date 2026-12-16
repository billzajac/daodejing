// tao.windupworkshop.com only sends readers to the app's one origin (worker/old-address.js, wrangler.tao.jsonc).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import old, { RETIRE } from '../worker/old-address.js';

test('every request but /sw.js gets a 301 to dao.windupworkshop.com with the same path and query', async () => {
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

test('/sw.js is a last service worker: it clears the caches, unregisters, and sends each tab to the new address', async () => {
  const res = await old.fetch(new Request('https://tao.windupworkshop.com/sw.js?v=3'));
  assert.equal(res.status, 200, 'a service worker update does not follow a redirect');
  assert.match(res.headers.get('content-type'), /javascript/);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(await res.text(), RETIRE);
  const on = {}, done = [], deleted = [], went = [];
  let skipped = false, unregistered = false;
  const self = {
    addEventListener: (type, fn) => (on[type] = fn),
    skipWaiting: () => (skipped = true),
    registration: { unregister: async () => (unregistered = true) },
    clients: {
      matchAll: async () => [
        { url: 'https://tao.windupworkshop.com/#/p/8', navigate: async (u) => went.push(u) },
        { url: 'https://tao.windupworkshop.com/?s=1#/journal', navigate: async (u) => went.push(u) },
      ],
    },
  };
  const caches = { keys: async () => ['tao-1', 'listen'], delete: async (k) => deleted.push(k) };
  vm.runInNewContext(RETIRE, { self, caches, URL });
  on.install();
  assert.ok(skipped);
  on.activate({ waitUntil: (p) => done.push(p) });
  await Promise.all(done);
  assert.deepEqual(deleted, ['tao-1', 'listen']);
  assert.ok(unregistered);
  assert.deepEqual(went, ['https://dao.windupworkshop.com/#/p/8', 'https://dao.windupworkshop.com/?s=1#/journal']);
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
