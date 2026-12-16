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
//   one clears the caches and unregisters itself. The next load of a tab gets the page above.
// Every way on to the new address carries a "moved" query: until 2026-12-17 a browser may keep dao's old
// 301 back to here (cached for a day), and that kept redirect matches only the URL without it. The app
// removes the query when it starts.
// - Every other request gets a 301 to the same path and query at the new address.
export const TARGET = 'https://dao.windupworkshop.com';

export const RETIRE = `// The app moved to ${TARGET}. This service worker clears the old copy. It has no fetch handler, so every
// request after it goes to the network, where the old address shows the moving page.
// No skipWaiting(): with it, the browser holds every new page load until the old worker is idle, and an open
// request (a passage's audio) can keep it busy, so a reload hangs. This one takes over once the old tabs close.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys().catch(() => [])) await caches.delete(key).catch(() => {});
    // No clients.claim(): a tab in use keeps its page and its unsaved text. Its next load gets the moving page.
    self.registration.unregister().catch(() => {});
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
    <p><button id="bring" class="primary" type="button">Bring my journal</button> <span class="note">It opens the new address in a new tab.</span></p>
    <p id="status" role="status" aria-live="polite"></p>
    <p id="sync" hidden>You used sync here. A passkey works only on the address where you made it, so at the new
      address turn sync on again with a new passkey. The journal this browser holds goes with you now.</p>
    <p class="quiet"><button id="file" type="button">Save it as a file</button>
      <a id="without" href="${TARGET}/">Go without it</a></p>
    <details id="drafts" hidden>
      <summary>Your unsaved drafts, to copy by hand</summary>
      <div id="draftlist"></div>
    </details>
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
#status:empty { margin: 0; }
pre { white-space: pre-wrap; font: inherit; background: color-mix(in srgb, var(--ink) 6%, transparent); padding: 0.6rem 0.8rem;
  border-radius: 6px; user-select: text; }
summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; }
.note { color: var(--ink-2); font-size: 1rem; }
`;

export const MOVED_SCRIPT = `// The app moved to ${TARGET}. Bring this browser's journal there (worker/old-address.js, app/js/moved.js).
const TARGET = ${JSON.stringify(TARGET)};
const KEY = 'tao.journal.v1', SNAPSHOT = 'tao.journal.snapshot', MOVED = 'tao.moved';
// The "moved" query: the browser's kept 301 from dao back to here (until 2026-12-17) does not match it.
const at = (path, hash) => {
  const q = new URLSearchParams(location.search);
  q.set('moved', String(Date.now()));
  return TARGET + path + '?' + q + hash;
};
const there = at(location.pathname, location.hash);
const $ = (id) => document.getElementById(id);
let raw = null, snapshot = null;
const drafts = {}; // every key the app writes drafts under: passages, questions, margin notes
try {
  raw = localStorage.getItem(KEY);
  snapshot = localStorage.getItem(SNAPSHOT);
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('tao.draft') && localStorage.getItem(k)) drafts[k] = localStorage.getItem(k);
  }
} catch { /* storage blocked: nothing can be read, so nothing to bring */ }
let journal = null;
try { journal = JSON.parse(raw); } catch { /* not readable: offer the file */ }
const entries = Array.isArray(journal?.entries) ? journal.entries.length : 0;
const draws = Array.isArray(journal?.draws) ? journal.draws.length : 0;
// A passage draft and its question draft (tao.draft.08, tao.draftq.08) are one draft.
const kept = new Set(Object.keys(drafts).map((k) => k.replace(/^tao\\.draftq\\./, 'tao.draft.'))).size;
const deletions = Array.isArray(journal?.tombstones) ? journal.tombstones.length : 0;
let synced = false;
try { synced = !!localStorage.getItem('tao.sync'); } catch {}
// The same journal brought once already goes on at once; a journal that changed since is offered again.
const sign = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return String(h >>> 0); };
const print = sign((raw || '') + JSON.stringify(Object.keys(drafts).sort().map((k) => [k, drafts[k]])) + (snapshot || ''));
let brought = null;
try { brought = localStorage.getItem(MOVED); } catch {}
const unreadable = raw != null && !Array.isArray(journal?.entries);
// ?stay shows this page even after the journal was brought, to bring it again or save the file.
const stay = new URLSearchParams(location.search).has('stay');
if ((!entries && !draws && !kept && !deletions && !snapshot && !unreadable && !synced) || (brought === print && !stay)) location.replace(there);
else show();

function show() {
  for (const a of [$('go'), $('without')]) a.href = there;
  const n = (k, one, many) => k + ' ' + (k === 1 ? one : many);
  const parts = [entries && n(entries, 'entry', 'entries'), draws && n(draws, 'draw', 'draws'), kept && n(kept, 'unsaved draft', 'unsaved drafts')].filter(Boolean);
  const nothing = !parts.length && !deletions && !snapshot;
  $('holds').textContent = unreadable
    ? 'This browser holds a journal at this address that could not be read. Save it as a file to keep it.'
    : nothing
      ? 'This browser holds no journal at this address. If you wrote one on another device, open this address there to bring it.'
      : parts.length
        ? 'This browser holds ' + parts.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' at this address.'
        : 'This browser holds a journal at this address (an earlier copy, or its deletions).';
  $('bring').hidden = unreadable || nothing;
  $('bring').parentNode.hidden = unreadable || nothing;
  $('file').hidden = raw == null;
  $('sync').hidden = !synced;
  // Drafts are not part of a journal file: they show here, to copy by hand if the hand-over does not work.
  if (kept) {
    for (const [k, text] of Object.entries(drafts)) {
      if (k.startsWith('tao.draftq.')) continue; // the question it answers, not text
      const pre = document.createElement('pre');
      pre.textContent = text;
      $('draftlist').append(pre);
    }
    $('drafts').hidden = false;
  }
  $('journal').querySelector('h2').textContent = nothing ? 'Your journal' : 'Your journal is here';
  $('journal').hidden = false;
  $('bring').addEventListener('click', bring);
  $('file').addEventListener('click', save);
}

function status(text) { $('status').textContent = text; }

let tab = null, timer;
function bring() {
  tab = window.open(at('/', '#/moved'), 'dao-move');
  if (!tab) return status('The browser did not open the new address. Save the journal as a file, then use Import on the Journal page there.');
  $('bring').disabled = true;
  status('Opening the new address…');
  clearTimeout(timer);
  timer = setTimeout(() => {
    $('bring').disabled = false;
    status('No answer from the new address yet. Try again, or save the journal as a file and use Import on the Journal page there.');
  }, 30000);
}

addEventListener('message', (e) => {
  if (e.origin !== TARGET || !tab || e.source !== tab) return;
  const m = e.data || {};
  if (m.type === 'tao-move-ready') tab.postMessage({ type: 'tao-move', journal: raw, drafts, snapshot }, TARGET);
  else if (m.type === 'tao-move-done') {
    clearTimeout(timer);
    $('bring').disabled = false;
    if (m.failed) return status('The journal is at the new address, and ' + m.failed + ' unsaved draft(s) could not be written there. They stay here: copy them from the list below.');
    try { localStorage.setItem(MOVED, print); } catch {}
    status('Done. Your journal is at the new address, in the other tab. This copy stays here too: tao.windupworkshop.com/?stay shows this page again. You can close this tab.');
  } else if (m.type === 'tao-move-failed') {
    clearTimeout(timer);
    $('bring').disabled = false;
    status('The new address could not take the journal: ' + (m.reason || 'no reason given') + ' Save it as a file instead.');
  }
});

async function save() {
  const d = new Date(), p = (x) => String(x).padStart(2, '0');
  const name = 'tao-journal-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json';
  const blob = new Blob([raw || ''], { type: 'application/json' });
  // An app on the home screen may not download: its share sheet can save the file (as the app's Export does).
  const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  try {
    if (file && standalone && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Tao journal' });
    else {
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: name });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    status('Saved. At the new address, open the Journal page and choose Import.');
  } catch (e) {
    if (e?.name !== 'AbortError') status('The file was not saved: ' + (e?.message || e));
  }
}
`;

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const text = (body, type) =>
  new Response(body, {
    headers: { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': CSP,
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', vary: 'Sec-Fetch-Dest, Accept' },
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
      // Not kept by the browser: the same URL is the moving page when a page asks for it.
      // A stale Library page may still ask here for /data/search/*: the redirect carries CORS too.
      headers: { location: TARGET + url.pathname + url.search, 'cache-control': 'no-store', vary: 'Sec-Fetch-Dest, Accept',
        'access-control-allow-origin': '*' },
    });
  },
};
