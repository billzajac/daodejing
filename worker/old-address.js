// tao.windupworkshop.com: the app's first address. Since 2026-12-16 the app lives at dao.windupworkshop.com, the
// pinyin name of the book. Passkeys are bound to one RP ID and each origin has its own localStorage, so the app
// is served from one origin only, and this Worker only sends readers on.
//
// - A page (a document request) gets MOVED_PAGE. Its script (MOVED_SCRIPT) reads this origin's localStorage:
//   with no journal, draws or drafts there, it goes on to the same place at the new address at once. With a
//   journal, it offers to bring it: "Bring my journal" opens the app at #/moved in a new tab, and the two tabs
//   hand it over with postMessage, each only to the other's origin (app/js/moved.js has the protocol). It also
//   offers the journal as a file, for the Journal page's Import.
// - /sw.js is a last service worker. A reader who opened the app here has a service worker that serves every
//   page from its cache and never reaches this Worker; the browser checks /sw.js without that cache. The last
//   one clears the caches, unregisters itself, and reloads each open tab, which then gets the page above.
// - Every other request gets a 301 to the same path and query at the new address.
export const TARGET = 'https://dao.windupworkshop.com';

export const RETIRE = `// The app moved to ${TARGET}. This service worker clears the old copy and reloads each tab from the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      client.navigate(client.url).catch(() => {});
  })());
});
`;

export const MOVED_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>The Daodejing app has moved</title>
<link rel="canonical" href="${TARGET}/">
<link rel="stylesheet" href="/moved.css">
<script type="module" src="/moved.js"></script>
</head>
<body>
<main>
  <h1>The Daodejing app has moved</h1>
  <p>Its new address is <a id="go" href="${TARGET}/">dao.windupworkshop.com</a>, after the book’s name in pinyin.</p>
  <section id="journal" hidden>
    <h2>Your journal is here</h2>
    <p id="holds"></p>
    <p>A browser keeps each address’s saved data apart, so your journal does not follow by itself. Bring it now:
      it merges with any journal you have at the new address, and nothing is removed here.</p>
    <p><button id="bring" class="primary" type="button">Bring my journal</button></p>
    <p id="status" role="status" aria-live="polite"></p>
    <p>If you used sync, turn it on again at the new address. A passkey works only on the address where you made it.</p>
    <p class="quiet"><button id="file" type="button">Save it as a file</button>
      <a id="without" href="${TARGET}/">Go without it</a></p>
  </section>
</main>
</body>
</html>
`;

export const MOVED_STYLE = `:root { color-scheme: light dark; --paper: #f4efe4; --ink: #1d1b18; --ink-2: #4a453d; --rule: #c9bfa9;
  --seal: #a63a2a; --seal-ink: #fff8ef; }
@media (prefers-color-scheme: dark) { :root { --paper: #14120f; --ink: #ece4d4; --ink-2: #c4baa6; --rule: #3a342b;
  --seal: #d0624c; --seal-ink: #1a0e0a; } }
body { margin: 0; background: var(--paper); color: var(--ink);
  font: 1.15rem/1.6 "EB Garamond", "Iowan Old Style", Palatino, Georgia, serif; }
main { max-width: 34rem; margin: 0 auto; padding: 3rem 1.25rem; }
h1 { font-size: 2rem; line-height: 1.2; font-weight: 500; margin: 0 0 1rem; }
h2 { font-size: 1.3rem; font-weight: 500; margin: 2rem 0 0.5rem; border-top: 1px solid var(--rule); padding-top: 1.5rem; }
a { color: var(--seal); }
button { font: inherit; min-height: 44px; padding: 0.4rem 1.1rem; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--rule); background: transparent; color: var(--ink); }
button.primary { background: var(--seal); border-color: var(--seal); color: var(--seal-ink); }
button:disabled { opacity: 0.6; cursor: default; }
button:focus-visible, a:focus-visible { outline: 3px solid var(--seal); outline-offset: 2px; }
.quiet { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; color: var(--ink-2); }
#status:empty { display: none; }
`;

export const MOVED_SCRIPT = `// The app moved to ${TARGET}. Bring this browser's journal there (worker/old-address.js, app/js/moved.js).
const TARGET = ${JSON.stringify(TARGET)};
const KEY = 'tao.journal.v1', MOVED = 'tao.moved';
// Until 2026-12-17 a browser may keep dao's old redirect back to here (a day's cache): a second visit within
// a few seconds goes on with a query that the kept redirect does not match.
let back = false;
try { back = Date.now() - Number(sessionStorage.getItem('tao.left')) < 8000; sessionStorage.setItem('tao.left', String(Date.now())); } catch {}
const there = TARGET + location.pathname + (back ? (location.search ? location.search + '&' : '?') + 'moved' : location.search) + location.hash;
const $ = (id) => document.getElementById(id);
let raw = null;
const drafts = {};
try {
  raw = localStorage.getItem(KEY);
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && /^tao\\.draft[a-z]*\\.\\d{2}$/.test(k) && localStorage.getItem(k)) drafts[k] = localStorage.getItem(k);
  }
} catch { /* storage blocked: nothing can be read, so nothing to bring */ }
let journal = null;
try { journal = JSON.parse(raw); } catch { /* not readable: offer the file */ }
const entries = Array.isArray(journal?.entries) ? journal.entries.length : 0;
const draws = Array.isArray(journal?.draws) ? journal.draws.length : 0;
const kept = Object.keys(drafts).length;
// The same journal brought once already goes on at once; a journal that changed since is offered again.
const sign = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return String(h >>> 0); };
const print = sign((raw || '') + JSON.stringify(drafts));
let brought = null;
try { brought = localStorage.getItem(MOVED); } catch {}
const unreadable = raw != null && !journal;
if ((!entries && !draws && !kept && !unreadable) || brought === print) location.replace(there);
else show();

function show() {
  for (const a of [$('go'), $('without')]) a.href = there;
  const n = (k, one, many) => k + ' ' + (k === 1 ? one : many);
  const parts = [entries && n(entries, 'entry', 'entries'), draws && n(draws, 'draw', 'draws'), kept && n(kept, 'unsaved draft', 'unsaved drafts')].filter(Boolean);
  $('holds').textContent = unreadable
    ? 'This browser holds a journal at this address that could not be read. Save it as a file to keep it.'
    : 'This browser holds ' + parts.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' at this address.';
  $('bring').hidden = unreadable;
  $('journal').hidden = false;
  $('bring').addEventListener('click', bring);
  $('file').addEventListener('click', save);
}

function status(text) { $('status').textContent = text; }

let tab = null, timer;
function bring() {
  tab = window.open(TARGET + '/#/moved', 'dao-move');
  if (!tab) return status('The browser did not open the new address. Save the journal as a file, then use Import on the Journal page there.');
  $('bring').disabled = true;
  status('Opening the new address…');
  clearTimeout(timer);
  timer = setTimeout(() => {
    $('bring').disabled = false;
    status('No answer from the new address yet. Try again, or save the journal as a file and use Import on the Journal page there.');
  }, 60000);
}

addEventListener('message', (e) => {
  if (e.origin !== TARGET || !tab || e.source !== tab) return;
  const m = e.data || {};
  if (m.type === 'tao-move-ready') tab.postMessage({ type: 'tao-move', journal: raw, drafts }, TARGET);
  else if (m.type === 'tao-move-done') {
    clearTimeout(timer);
    try { localStorage.setItem(MOVED, print); } catch {}
    $('bring').disabled = false;
    status('Done. Your journal is at the new address, in the other tab. This copy stays here too. You can close this tab.');
  } else if (m.type === 'tao-move-failed') {
    clearTimeout(timer);
    $('bring').disabled = false;
    status('The new address could not take the journal: ' + (m.reason || 'no reason given') + ' Save it as a file instead.');
  }
});

function save() {
  const d = new Date(), p = (x) => String(x).padStart(2, '0');
  const url = URL.createObjectURL(new Blob([raw || ''], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'tao-journal-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  status('Saved. At the new address, open the Journal page and choose Import.');
}
`;

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const text = (body, type) =>
  new Response(body, {
    headers: { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': CSP,
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' },
  });

export default {
  fetch(request) {
    const url = new URL(request.url);
    const get = request.method === 'GET' || request.method === 'HEAD';
    if (get && url.pathname === '/sw.js') return text(RETIRE, 'text/javascript');
    if (get && url.pathname === '/moved.js') return text(MOVED_SCRIPT, 'text/javascript');
    if (get && url.pathname === '/moved.css') return text(MOVED_STYLE, 'text/css');
    const page = request.headers.get('sec-fetch-dest') === 'document' || /text\/html/.test(request.headers.get('accept') || '');
    if (get && page) return text(MOVED_PAGE, 'text/html');
    return new Response(null, {
      status: 301,
      headers: { location: TARGET + url.pathname + url.search, 'cache-control': 'public, max-age=86400' },
    });
  },
};
