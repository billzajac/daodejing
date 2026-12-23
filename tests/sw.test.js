// The service worker, run in a sandbox with in-memory caches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { lazySums } from '../scripts/build-precache.mjs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

const ORIGIN = 'https://app.example';
const RECORDING = '/audio/passages/01.zh.mp3';
// In a service worker a relative URL resolves against the worker's own address.
class SwRequest extends Request { constructor(input, init) { super(typeof input === 'string' ? new URL(input, `${ORIGIN}/`).href : input, init); } }
/** store: the CacheStorage, shared by two worker versions in one test; src: the worker's code. */
function loadSw(fetchLog, { store = new Map(), src = read('app/sw.js'), clients = [], release = 'net', old = new Map(), active = false, oldLazy = new Map() } = {}) {
  const on = {};
  let online = true;
  const tries = [];
  const activated = [];
  const keyOf = (r, ignoreSearch) => { const u = new URL(typeof r === 'string' ? r : r.url, `${ORIGIN}/`); if (ignoreSearch) u.search = ''; return u.href; };
  const open = (name) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name);
    return {
      match: async (r, o) => m.get(keyOf(r, o?.ignoreSearch))?.clone(),
      put: async (r, res) => { m.set(keyOf(r), res); },
      keys: async () => [...m.keys()].map((u) => new Request(u)),
      delete: async (r) => m.delete(keyOf(r)),
    };
  };
  const sandbox = {
    self: { navigator: { get onLine() { return online; } }, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() { activated.push(store.get(names.CACHE)?.size); }, clients: { claim: async () => {}, matchAll: async () => clients }, registration: { scope: `${ORIGIN}/`, active: active ? {} : null } },
    caches: { open: async (n) => open(n), has: async (n) => store.has(n), keys: async () => [...store.keys()], delete: async (n) => store.delete(n) },
    fetch: async (req) => {
      tries.push(req.url);
      if (!online) throw new TypeError('Failed to fetch');
      if (req.cache === 'no-cache') { // the install; the browser refuses bytes that do not match the checksum
        const left = old.get(req.url) || 0;
        if (left) old.set(req.url, left - 1);
        if (left || req.integrity !== sums.get(req.url)) throw new TypeError('integrity');
        return new Response(`file ${req.url}`);
      }
      fetchLog.push(new URL(req.url).pathname);
      const before = oldLazy.get(req.url) || 0; // the server sends the file of the release before this many times
      if (before) { oldLazy.set(req.url, before - 1); return new Response(`before ${req.url}`, { status: 200 }); }
      return new Response(`${release} ${req.url}`, { status: 200 });
    },
    location: new URL(`${ORIGIN}/`), URL, Request: SwRequest, Response, console, crypto, btoa, Uint8Array, setTimeout: (f) => queueMicrotask(f),
  };
  // As in a worker: the scripts run in the worker's own global scope, paths relative to the worker (app/).
  sandbox.importScripts = (...paths) => { for (const p of paths) vm.runInContext(read(`app/${p}`), ctx); };
  const ctx = vm.createContext(sandbox);
  // The files loaded on first use are made up here: the checksum of each is that of its text in this release.
  sandbox.lazySums = new Proxy({}, { get: (_, path) => createHash('sha256').update(`${release} ${ORIGIN}/${String(path)}`).digest('base64').slice(0, 12) });
  vm.runInContext(src.replace(/const LAZY_SUMS = \{[\s\S]*?\};/, 'const LAZY_SUMS = lazySums;'), ctx);
  const names = vm.runInContext('({ CACHE, MODEL_CACHE, BGE_CACHE, SEARCH_CACHE, AUDIO_CACHE, ART_CACHE, LISTEN_CACHE })', ctx);
  const sums = new Map(vm.runInContext('FILES.map((f, i) => [f, `sha256-${SUMS[i]}`])', ctx).map(([f, sum]) => [keyOf(f), sum]));
  const run = async (type, extra = {}) => { const waits = []; on[type]({ waitUntil: (p) => waits.push(p), ...extra }); await Promise.all(waits); };
  async function get(path, headers = {}, init = {}, clientId = '') {
    let answer = null;
    const waits = [];
    on.fetch({ clientId, request: new Request(`${ORIGIN}${path}`, { headers, ...init }), respondWith: (p) => { answer = Promise.resolve(p); }, waitUntil: (p) => waits.push(p) });
    const res = answer && await answer;
    await Promise.all(waits);
    return res;
  }
  return { store, names, activated, tries, run, get, setOnline: (v) => { online = v; } };
}

test('a failed update never deletes the shell cache that the running worker serves', async () => {
  const store = new Map();
  const v1 = loadSw([], { store });
  await v1.run('install');
  const shell = v1.names.CACHE;
  const before = [...store.get(shell).keys()];
  assert.ok(before.length > 50, `${before.length} files in the shell`);
  // A release that changes only a lazy folder: sw.js has new bytes, so the browser installs it, under the same shell name.
  const src = read('app/sw.js').replace(/const MODEL_VERSION = '[0-9a-f]+';/, "const MODEL_VERSION = '00000000';");
  const v2 = loadSw([], { store, src });
  assert.equal(v2.names.CACHE, shell);
  assert.notEqual(v2.names.MODEL_CACHE, v1.names.MODEL_CACHE);
  v2.setOnline(false); // the update fails half way: the phone went offline
  await assert.rejects(v2.run('install'));
  assert.deepEqual([...(store.get(shell)?.keys() ?? [])], before, 'the old shell keeps every file');
  v1.setOnline(false);
  assert.equal(await (await v1.get('/')).text(), `file ${ORIGIN}/`, 'and the app still opens offline');
});

test('a failed first install deletes the cache it made', async () => {
  const sw = loadSw([]);
  sw.setOnline(false);
  await assert.rejects(sw.run('install'));
  assert.equal(sw.store.has(sw.names.CACHE), false);
  assert.deepEqual(sw.activated, [], 'a failed install never takes control');
});

test('a lazy file asked for with cache reload comes from the network and replaces the cached copy', async () => {
  const log = [];
  const sw = loadSw(log);
  await sw.run('install');
  const path = '/data/search/index.json';
  const first = await sw.get(path);
  assert.equal(await first.text(), `net ${ORIGIN}${path}`);
  const cache = sw.store.get(sw.names.SEARCH_CACHE);
  cache.set(`${ORIGIN}${path}`, new Response('stale copy'));
  log.length = 0;
  assert.equal(await (await sw.get(path)).text(), 'stale copy', 'a plain request is answered from the cache');
  assert.deepEqual(log, []);
  const fresh = await sw.get(path, {}, { cache: 'reload' });
  assert.equal(await fresh.text(), `net ${ORIGIN}${path}`, 'reload goes to the network');
  assert.deepEqual(log, [path]);
  assert.equal(await cache.get(`${ORIGIN}${path}`).text(), `net ${ORIGIN}${path}`, 'and replaces the cached copy');
});

test('an update can take control immediately after every shell file is stored', async () => {
  const sw = loadSw([]);
  await sw.run('install');
  const files = sw.store.get(sw.names.CACHE).size;
  assert.ok(files > 50);
  assert.deepEqual(sw.activated, [files]);
});

test('an old tab can still seek in its downloaded recording after a newer manifest activates', async () => {
  const clients = [{ id: 'old-reader' }];
  const sw = loadSw([], { clients });
  await sw.run('install');
  const path = '/audio/passages/01.zh.aaaaaaaa.mp3';
  await sw.get(path);
  sw.store.get(sw.names.CACHE).set(ORIGIN + '/data/listen.json', new Response(JSON.stringify({ zh: {} })));
  await sw.run('activate');
  sw.setOnline(false);
  const seek = await sw.get(path, { Range: 'bytes=0-2' });
  assert.equal(seek.status, 206);
  assert.equal(await seek.text(), 'net');
  clients.length = 0; // the next cold launch can discard files older than file/prev
  await sw.run('fetch', { request: { url: ORIGIN + '/', method: 'GET', mode: 'navigate' }, respondWith() {} });
  assert.equal(sw.store.get(sw.names.LISTEN_CACHE).has(ORIGIN + path), false);
});

test('open windows keep their lazy files across two releases and a worker restart; closed windows release them', async () => {
  const store = new Map();
  const clients = [];
  const version = (n) => {
    const hash = String(n).repeat(8);
    const src = read('app/sw.js').replace(/(const (?:MODEL|BGE|SEARCH|ART|AUDIO)_VERSION = ')[0-9a-f]+/g, (match, prefix) => prefix + hash);
    return loadSw([], { store, clients, src, release: 'release-' + n });
  };
  const publish = async (n) => {
    const worker = version(n);
    await worker.run('install');
    await worker.run('activate');
    return worker;
  };
  const paths = ['/art/picture.jpg', '/model/model.bin', '/model/bge/model.000.bin', '/ort/ort.wasm.min.mjs', '/data/search/index.json', '/audio/ba1.mp3'];
  const file = async (worker, id, path, init) => (await worker.get(path, {}, init, id)).text();
  const content = (n, path) => `release-${n} ${ORIGIN}${path}`;
  const first = await publish(1);
  clients.push({ id: 'A', url: ORIGIN + '/' });
  for (const path of paths) assert.equal(await file(first, 'A', path), content(1, path));

  const second = await publish(2);
  clients.push({ id: 'B', url: ORIGIN + '/' });
  for (const path of paths) assert.equal(await file(second, 'B', path), content(2, path));
  second.setOnline(false);
  for (const path of paths) assert.equal(await file(second, 'A', path), content(1, path));
  const audio = await second.get('/audio/ba1.mp3', { Range: 'bytes=0-8' }, {}, 'A');
  assert.equal(audio.status, 206);
  assert.equal(await audio.text(), 'release-1');

  const third = await publish(3);
  const restart = version(3); // same Cache Storage; no activation and no in-memory state
  restart.setOnline(false);
  for (const path of paths) {
    assert.equal(await file(restart, 'A', path), content(1, path));
    assert.equal(await file(restart, 'B', path), content(2, path));
    await assert.rejects(file(restart, 'reloaded-B', path), /Failed to fetch/);
  }
  restart.setOnline(true);
  assert.equal(await file(restart, 'A', paths[4], { cache: 'reload' }), content(3, paths[4]));
  assert.equal(await file(restart, 'A', paths[4]), content(1, paths[4]), 'a reload cannot write new bytes into an old cache');
  const missed = '/model/unseen.bin';
  assert.equal(await file(restart, 'A', missed), content(3, missed));
  assert.equal(store.get(first.names.MODEL_CACHE).has(ORIGIN + missed), false);
  assert.equal(store.get(third.names.MODEL_CACHE).has(ORIGIN + missed), true);

  clients.splice(0, clients.length, { id: 'reloaded-B', url: ORIGIN + '/' });
  await publish(4);
  for (const old of [first, second]) {
    for (const name of ['MODEL_CACHE', 'BGE_CACHE', 'SEARCH_CACHE', 'ART_CACHE', 'AUDIO_CACHE']) assert.equal(store.has(old.names[name]), false);
  }
});

test('an upgrade from a worker without a generation record keeps its populated lazy cache for the open window', async () => {
  const store = new Map();
  const clients = [{ id: 'old', url: ORIGIN + '/' }];
  const old = loadSw([], { store, clients, release: 'old' });
  const path = '/model/model.bin';
  await old.get(path); // a legacy worker populated this cache without saving a generation record
  const src = read('app/sw.js').replace(/const MODEL_VERSION = '[0-9a-f]+';/, "const MODEL_VERSION = '00000000';");
  const newer = loadSw([], { store, clients, src });
  await newer.run('install');
  await newer.run('activate');
  newer.setOnline(false);
  assert.equal(await (await newer.get(path, {}, {}, 'old')).text(), `old ${ORIGIN}${path}`);
  await assert.rejects(newer.get(path, {}, {}, 'new'));
});

test('a file of the release before is refused and asked for again; the offline copy is not a mix', async () => {
  const old = new Map([[`${ORIGIN}/js/app.js`, 2], [`${ORIGIN}/`, 1]]); // the server sends the old copy this many times
  const sw = loadSw([], { old });
  await sw.run('install');
  assert.equal(sw.activated.length, 1);
  for (const [url, left] of old) assert.equal(left, 0, url);
  assert.equal(await sw.store.get(sw.names.CACHE).get(`${ORIGIN}/js/app.js`).text(), `file ${ORIGIN}/js/app.js`);
});

test('a file that stays old fails the install: the running version keeps its own copy', async () => {
  const store = new Map();
  const v1 = loadSw([], { store });
  await v1.run('install');
  const src = read('app/sw.js').replace(/const VERSION = '[0-9a-f]+';/, "const VERSION = '000000000000';");
  const v2 = loadSw([], { store, src, old: new Map([[`${ORIGIN}/js/app.js`, 99]]) });
  await assert.rejects(v2.run('install'), /1 files missing or not of this release/);
  assert.deepEqual(v2.activated, []);
  assert.equal(store.has(v2.names.CACHE), false, 'nothing is left of the failed one');
  assert.ok(store.has(v1.names.CACHE));
});

test('an update that fails half way leaves the bytes of the running copy as they were, and says nothing', async () => {
  const store = new Map();
  const v1 = loadSw([], { store });
  await v1.run('install');
  const said = [];
  // The same shell name (only a lazy folder changed); the page and one script stay old.
  const src = read('app/sw.js').replace(/const MODEL_VERSION = '[0-9a-f]+';/, "const MODEL_VERSION = '00000000';");
  const v2 = loadSw([], { store, src, active: true, clients: [{ postMessage: (m) => said.push(m) }], old: new Map([[`${ORIGIN}/`, 99], [`${ORIGIN}/js/app.js`, 99]]) });
  assert.equal(v2.names.CACHE, v1.names.CACHE);
  await assert.rejects(v2.run('install'), /2 files missing/);
  for (const [url, res] of store.get(v1.names.CACHE)) assert.equal(await res.clone().text(), `file ${url}`);
  assert.deepEqual(said, [], 'the reader still has a whole offline copy');
});

test('an offline phone asks once for each file, and does not wait for more tries', async () => {
  const sw = loadSw([]);
  sw.setOnline(false);
  await assert.rejects(sw.run('install'));
  assert.equal(new Set(sw.tries).size, sw.tries.length);
});

test('the checksums are those of the files, in the same order', () => {
  const block = read('app/sw.js').match(/\/\/ <precache>[\s\S]*?\/\/ <\/precache>/)[0];
  const { FILES, SUMS } = new Function(`${block}\nreturn { FILES, SUMS };`)();
  assert.equal(SUMS.length, FILES.length);
  FILES.forEach((f, i) => assert.equal(SUMS[i], createHash('sha256').update(readFileSync(new URL(`app/${f === './' ? 'index.html' : f}`, root))).digest('base64'), f));
});

test('a file loaded on first use is kept only when it is of this release; an old one is shown, then asked for again', async () => {
  for (const path of ['/data/search/index.json', '/audio/ba1.mp3']) {
    const log = [];
    const sw = loadSw(log, { oldLazy: new Map([[`${ORIGIN}${path}`, 1]]) });
    await sw.run('install');
    const texts = [];
    for (let i = 0; i < 3; i++) texts.push(await (await sw.get(path)).text());
    assert.deepEqual(texts, [`before ${ORIGIN}${path}`, `net ${ORIGIN}${path}`, `net ${ORIGIN}${path}`]);
    assert.equal(log.filter((p) => p === path).length, 2, 'the third answer is the kept file');
  }
});

test('a recording is kept without a checksum: its address names its bytes', async () => {
  const sw = loadSw([], { oldLazy: new Map([[`${ORIGIN}${RECORDING}`, 1]]) });
  await sw.run('install');
  await sw.get(RECORDING);
  assert.ok(sw.store.get(sw.names.LISTEN_CACHE).has(`${ORIGIN}${RECORDING}`));
});

test('every file loaded on first use has a checksum, except the recordings', () => {
  const sums = lazySums();
  const block = read('app/sw.js').match(/\/\/ <precache>[\s\S]*?\/\/ <\/precache>/)[0];
  assert.deepEqual(new Function(`${block}\nreturn LAZY_SUMS;`)(), sums);
  for (const [f, sum] of Object.entries(sums)) {
    assert.equal(sum, createHash('sha256').update(readFileSync(new URL(`app/${f}`, root))).digest('base64').slice(0, 12), f);
    assert.ok(!`/${f}`.startsWith(RECORDING.slice(0, RECORDING.lastIndexOf('/') + 1)), f);
    assert.equal(encodeURI(f), f, 'the address of the file is its path');
  }
});

test('files kept unchecked by an earlier worker are checked once, on a page load; the old ones go', async () => {
  const sw = loadSw([]);
  await sw.run('install');
  const good = `${ORIGIN}/data/search/index.json`, old = `${ORIGIN}/data/search/vecs.bin`, recording = `${ORIGIN}${RECORDING}`;
  const kept = new Map([[good, new Response(`net ${good}`)], [old, new Response(`before ${old}`)]]);
  sw.store.set(sw.names.SEARCH_CACHE, kept);
  sw.store.set(sw.names.LISTEN_CACHE, new Map([[recording, new Response('any')]]));
  const open = () => sw.run('fetch', { request: { url: `${ORIGIN}/`, method: 'GET', mode: 'navigate' }, respondWith() {} });
  await open();
  assert.deepEqual([...kept.keys()], [good]);
  assert.ok(sw.store.get(sw.names.LISTEN_CACHE).has(recording), 'recordings are not checked');
  kept.set(old, new Response(`before ${old}`));
  await open();
  assert.ok(kept.has(old), 'once is enough: every later file is checked before it is kept');
});
