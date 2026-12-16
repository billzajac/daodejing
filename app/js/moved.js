// The app's first address, tao.windupworkshop.com, now serves only a page that says the app moved
// (worker/old-address.js). That page can read the journal a reader kept there. "Bring my journal" opens this
// app at #/moved in a new tab, with the old page as its opener; the two talk only with each other:
//   this tab → opener: { type: 'tao-move-ready' }
//   opener → this tab: { type: 'tao-move', journal: <stored journal JSON or null>, drafts: { key: text },
//                        snapshot: <the Replace snapshot JSON or null> }
//   this tab → opener: { type: 'tao-move-done', entries, draws, drafts, failed } or { type: 'tao-move-failed', reason }
// The journal merges through a change stamped when this tab opened (state.editor(): if the sync account
// changes meanwhile, the save is refused, as for an open editor). A passage's draft and its question draft go
// together, and only where this browser has neither; a margin draft only where this browser has none; the
// snapshot only where there is none.
export const OLD = 'https://tao.windupworkshop.com';
const SNAPSHOT_KEY = 'tao.journal.snapshot';
const group = (k) => k.match(/^tao\.draftq?\.(\d{2})$/)?.[1] ?? k; // tao.draft.08 with tao.draftq.08

/**
 * win: the window (opener, addEventListener). change: state.change. gate: syncer.gate. journal: { validate,
 * merge }. state: holds journal. storage: localStorage. toast, finish (called once, when it ends either way).
 */
const ALONE = 'The old address did not reach this tab. Go back to it, choose “Save it as a file”, then use Import here.';

export function receiveMove({ win, state, change, gate, journal, storage, toast, finish, wait = 120000, every = 1500 }) {
  const opener = win.opener;
  if (!opener) {
    toast(ALONE, { warn: true, ms: 12000 });
    return finish();
  }
  let over = false, heard = false;
  const end = () => {
    if (over) return;
    over = true;
    win.removeEventListener('message', on);
    clearTimeout(timer);
    clearInterval(ask);
    finish();
  };
  const fail = (reason) => {
    opener.postMessage({ type: 'tao-move-failed', reason }, OLD);
    toast(`${reason} Nothing changed. On the old address, save the journal as a file and import it here.`, { warn: true, ms: 10000 });
    end();
  };
  function on(e) {
    if (over || heard || e.origin !== OLD || e.source !== opener || e.data?.type !== 'tao-move') return;
    heard = true;
    clearInterval(ask);
    let incoming = null;
    if (e.data.journal != null) {
      let obj;
      try { obj = JSON.parse(e.data.journal); } catch { return fail('The old journal could not be read.'); }
      const r = journal.validate(obj);
      if (!r.ok) return fail(r.reason);
      incoming = r.journal;
    }
    const drafts = Object.entries(e.data.drafts && typeof e.data.drafts === 'object' ? e.data.drafts : {})
      .filter(([k, v]) => k.startsWith('tao.draft') && typeof v === 'string' && v);
    const snapshot = typeof e.data.snapshot === 'string' ? e.data.snapshot : null;
    let written = 0, failed = 0;
    const report = () => {
      const entries = incoming?.entries.length || 0, draws = incoming?.draws?.length || 0;
      opener.postMessage({ type: 'tao-move-done', entries, draws, drafts: written, failed }, OLD);
      const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
      const parts = [entries && n(entries, 'entry', 'entries'), draws && n(draws, 'draw', 'draws'), written && n(written, 'draft', 'drafts')].filter(Boolean);
      toast(parts.length ? `Your journal is here: ${parts.join(', ').replace(/, ([^,]*)$/, ' and $1')} from the old address.`
        : 'Your journal is here. Nothing new came from the old address.', { ms: 8000 });
      end();
    };
    // Drafts and the report wait for the same gate as the journal, so "done" is said only once all is written.
    const putDrafts = () => gate(() => {
      const groups = new Map();
      for (const [k, v] of drafts) groups.set(group(k), [...(groups.get(group(k)) || []), [k, v]]);
      for (const pairs of groups.values()) {
        let here = true;
        try { here = pairs.some(([k]) => storage.getItem(k)); } catch { /* unreadable: leave it */ }
        if (here) continue; // this browser's own draft stays; the old one stays at the old address
        for (const [k, v] of pairs) {
          try { storage.setItem(k, v); written++; } catch { failed++; } // full: the text stays at the old address
        }
      }
      try { if (snapshot && !storage.getItem(SNAPSHOT_KEY)) storage.setItem(SNAPSHOT_KEY, snapshot); } catch { /* the journal itself came */ }
      report();
    });
    if (!incoming) return putDrafts();
    // A save that cannot happen (storage full) says so in its own toast and reports nothing: the old page then
    // offers the file.
    change(() => { state.journal = journal.merge(state.journal, incoming); return true; }, putDrafts,
      'The old journal was not saved here.');
  }
  const timer = setTimeout(() => {
    if (!heard) toast(ALONE, { warn: true, ms: 12000 });
    end();
  }, wait);
  win.addEventListener('message', on);
  // Said again until heard: a phone can pause the old tab while this one is in front.
  const say = () => opener.postMessage({ type: 'tao-move-ready' }, OLD);
  const ask = setInterval(say, every);
  say();
}
