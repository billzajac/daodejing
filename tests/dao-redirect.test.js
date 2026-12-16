// dao.windupworkshop.com only redirects to the app's one origin (worker/dao.js, wrangler.dao.jsonc).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import dao from '../worker/dao.js';

test('every request gets a 301 to tao.windupworkshop.com with the same path and query', async () => {
  for (const [from, to] of [
    ['https://dao.windupworkshop.com/', 'https://tao.windupworkshop.com/'],
    ['https://dao.windupworkshop.com/about', 'https://tao.windupworkshop.com/about'],
    ['https://dao.windupworkshop.com/sw.js?x=1&y=two', 'https://tao.windupworkshop.com/sw.js?x=1&y=two'],
    ['https://dao.windupworkshop.com/api/session', 'https://tao.windupworkshop.com/api/session'],
  ]) {
    const res = await dao.fetch(new Request(from));
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get('location'), to);
    assert.equal(await res.text(), '');
  }
  const post = await dao.fetch(new Request('https://dao.windupworkshop.com/api/e', { method: 'POST', body: '[]' }));
  assert.equal(post.status, 301);
});

test('the redirect Worker has only the dao domain, no assets, and no bindings', () => {
  const src = readFileSync(new URL('../wrangler.dao.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const c = JSON.parse(src);
  assert.equal(c.main, 'worker/dao.js');
  assert.deepEqual(c.routes, [{ pattern: 'dao.windupworkshop.com', custom_domain: true }]);
  assert.equal(c.workers_dev, false);
  assert.equal(c.preview_urls, false);
  for (const k of ['assets', 'd1_databases', 'vars', 'ratelimits']) assert.equal(c[k], undefined, k);
});
