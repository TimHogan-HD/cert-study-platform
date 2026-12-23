// Per-person progress. Paints immediately from this browser's copy, then syncs with
// the artifact's private per-user db document so progress follows the person.
const KEY = 'certstudy.progress.v1';
const blank = () => ({ done: {}, quiz: {}, cards: {}, drill: {}, labs: {}, pbq: {}, exams: [], plan: null, miss: {}, ans: {}, last: null, v: 1 });
let state = blank(), db = null, docRef = null, timer = null, writing = false, pending = false;
const subs = new Set();
try { const raw = localStorage.getItem(KEY); if (raw) state = Object.assign(blank(), JSON.parse(raw)); } catch (e) { }

function merge(a, b) {
  const m = blank();
  m.done = { ...a.done, ...b.done };
  for (const k of new Set([...Object.keys(a.quiz), ...Object.keys(b.quiz)])) { const x = a.quiz[k] || {}, y = b.quiz[k] || {}; m.quiz[k] = (x.best || 0) >= (y.best || 0) ? x : y; }
  m.cards = { ...a.cards, ...b.cards }; m.labs = { ...a.labs, ...b.labs };
  m.pbq = { ...(a.pbq || {}) }; for (const [k, v] of Object.entries(b.pbq || {})) if (!m.pbq[k] || v.best > m.pbq[k].best) m.pbq[k] = v;
  const ex = new Map(); for (const e of [...(a.exams || []), ...(b.exams || [])]) ex.set(e.t, e); m.exams = [...ex.values()].sort((x, y) => x.t - y.t).slice(-30);
  m.drill = { ...a.drill }; for (const [k, v] of Object.entries(b.drill || {})) { const o = m.drill[k] || { r: 0, w: 0 }; m.drill[k] = { r: Math.max(o.r, v.r), w: Math.max(o.w, v.w) }; }
  // Plan: settings from the newer copy, finished tasks from both.
  const pa = a.plan, pb = b.plan; m.plan = pa && pb ? { ...((pa.t || 0) >= (pb.t || 0) ? pa : pb), done: { ...(pa.done || {}), ...(pb.done || {}) } } : (pa || pb || null);
  const stamp = x => Math.max(x.t || 0, x.ok || 0); m.miss = { ...(a.miss || {}) }; for (const [k, v] of Object.entries(b.miss || {})) if (!m.miss[k] || stamp(v) > stamp(m.miss[k])) m.miss[k] = v;
  m.ans = { ...(a.ans || {}) }; for (const [k, v] of Object.entries(b.ans || {})) if (!m.ans[k] || v.t > m.ans[k].t) m.ans[k] = v;
  m.last = (a.last && b.last) ? (a.last.t > b.last.t ? a.last : b.last) : (a.last || b.last);
  return m;
}
function local() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
async function flush() {
  if (!docRef) return;
  if (writing) { pending = true; return; }
  writing = true;
  try { await docRef.set(JSON.parse(JSON.stringify(state))); } catch (e) { console.warn('progress save failed', e); }
  writing = false;
  if (pending) { pending = false; flush(); }
}
export const store = {
  get: () => state,
  set(fn) { fn(state); local(); subs.forEach(f => f(state)); clearTimeout(timer); timer = setTimeout(flush, 1200); },
  on(f) { subs.add(f); return () => subs.delete(f); },
  synced: false,
  async connect() {
    try {
      for (let i = 0; i < 40 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 250));
      if (!window.claude || !window.claude.use) return;
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id(); if (!id) return;
      db = d; docRef = db.doc(`data/users/${id}/progress`);
      const snap = await docRef.get();
      if (snap.exists) state = merge(state, snap.data());
      local(); store.synced = true; subs.forEach(f => f(state));
      if (!snap.exists || JSON.stringify(snap.data()) !== JSON.stringify(state)) flush();
    } catch (e) { console.warn('progress sync unavailable', e); }
  },
  reset() { state = blank(); local(); subs.forEach(f => f(state)); flush(); },
};
