// The app's first address, tao.windupworkshop.com, now serves only a page that says the app moved
// (worker/old-address.js). That page can read the journal a reader kept there. "Bring my journal" opens this
// app at #/moved in a new tab, with the old page as its opener; the two talk only with each other:
//   this tab → opener: { type: 'tao-move-ready' }
//   opener → this tab: { type: 'tao-move', journal: <the stored journal JSON, or null>, drafts: { key: text } }
//   this tab → opener: { type: 'tao-move-done', entries, draws } or { type: 'tao-move-failed', reason }
// The journal merges through state.change (the sync gate, as an import does); a draft goes in only where this
// browser has none under that key.
export const OLD = 'https://tao.windupworkshop.com';
const DRAFT_KEY = /^tao\.draft[a-z]*\.\d{2}$/;

/**
 * win: the window (opener, addEventListener). change: state.change. gate: syncer.gate. journal: { validate,
 * merge }. state: holds journal. storage: localStorage. toast, finish (called once, when it ends either way).
 */
export function receiveMove({ win, state, change, gate, journal, storage, toast, finish, wait = 60000 }) {
  const opener = win.opener;
  if (!opener) return finish();
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    win.removeEventListener('message', on);
    clearTimeout(timer);
    finish();
  };
  const fail = (reason) => {
    opener.postMessage({ type: 'tao-move-failed', reason }, OLD);
    toast(`${reason} Nothing changed. On the old address, save the journal as a file and import it here.`, { warn: true, ms: 10000 });
    end();
  };
  function on(e) {
    if (over || e.origin !== OLD || e.source !== opener || e.data?.type !== 'tao-move') return;
    let incoming = null;
    if (e.data.journal != null) {
      let obj;
      try { obj = JSON.parse(e.data.journal); } catch { return fail('The old journal could not be read.'); }
      const r = journal.validate(obj);
      if (!r.ok) return fail(r.reason);
      incoming = r.journal;
    }
    const drafts = Object.entries(e.data.drafts && typeof e.data.drafts === 'object' ? e.data.drafts : {})
      .filter(([k, v]) => DRAFT_KEY.test(k) && typeof v === 'string' && v);
    let written = 0;
    const report = () => {
      const entries = incoming?.entries.length || 0, draws = incoming?.draws?.length || 0;
      opener.postMessage({ type: 'tao-move-done', entries, draws, drafts: written }, OLD);
      toast(`Your journal is here: ${entries} ${entries === 1 ? 'entry' : 'entries'} and ${draws} ${draws === 1 ? 'draw' : 'draws'} from the old address.`, { ms: 8000 });
      end();
    };
    const putDrafts = () => gate(() => {
      for (const [k, v] of drafts)
        try { if (!storage.getItem(k)) { storage.setItem(k, v); written++; } } catch { /* full: the text is still on the old address */ }
    });
    if (!incoming) { putDrafts(); return report(); }
    change(() => { state.journal = journal.merge(state.journal, incoming); return true; }, () => { putDrafts(); report(); },
      'The old journal was not saved here.');
  }
  // A save that cannot happen (storage full) says so in its own toast; the old page offers the file then.
  const timer = setTimeout(end, wait);
  win.addEventListener('message', on);
  opener.postMessage({ type: 'tao-move-ready' }, OLD);
}
