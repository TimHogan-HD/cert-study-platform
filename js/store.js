// Per-person progress. Paints immediately from this browser's copy. In an artifact it then syncs
// with the reader's private db document; on the public site js/sync.js does that job.
// Network+ keeps its progress at the top level. Every other course has the same shape under courses.<key>.
import { merge } from './merge.js';
import { cert, FIRST } from './course.js';
import { CERTS } from '../certs/index.js';
const KEY = 'certstudy.progress.v1';
const fresh = () => ({ done: {}, quiz: {}, cards: {}, drill: {}, labs: {}, pbq: {}, exams: [], plan: null, miss: {}, ans: {}, last: null });
const blank = () => ({ ...fresh(), v: 1 });
let state = blank(), db = null, docRef = null, timer = null, writing = false, pending = false, sync = null;
const subs = new Set();
try { const raw = localStorage.getItem(KEY); if (raw) state = Object.assign(blank(), JSON.parse(raw)); } catch (e) { }

// A course's part of the progress, only to read: empty if the reader has not opened it.
const of = c => (c === CERTS[0] ? state : state.courses?.[c.key]) || {};
// This page's course, ready to change.
function mine() {
  if (FIRST) return state;
  const all = state.courses = state.courses || {}, c = all[cert.key] = all[cert.key] || {};
  for (const [k, v] of Object.entries(fresh())) if (!(k in c)) c[k] = v;
  return c;
}

// The sync record is written with every save, and only after it: a record newer than the progress
// beside it would make the missing items look deleted.
function local() { try { localStorage.setItem(KEY, JSON.stringify(state)); sync?.save(); } catch (e) { } }
async function flush() {
  if (!docRef) return;
  if (writing) { pending = true; return; }
  writing = true;
  try { await docRef.set(JSON.parse(JSON.stringify(state))); } catch (e) { console.warn('progress save failed', e); }
  writing = false;
  if (pending) { pending = false; flush(); }
}
export const store = {
  get: mine,
  of,
  all: () => state,
  set(fn) { fn(mine()); local(); subs.forEach(f => f(mine())); clearTimeout(timer); timer = setTimeout(flush, 1200); sync?.changed(); },
  on(f) { subs.add(f); return () => subs.delete(f); },
  synced: false,
  // js/sync.js: { save(), changed() }, called when progress is written and when the reader changes it.
  attach(s) { sync = s; },
  replace(next) { state = Object.assign(blank(), next); local(); subs.forEach(f => f(mine())); },
  async connect() {
    try {
      for (let i = 0; i < 40 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 250));
      if (!window.claude || !window.claude.use) return;
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id(); if (!id) return;
      db = d; docRef = db.doc(`data/users/${id}/progress`);
      const snap = await docRef.get();
      if (snap.exists) state = Object.assign(blank(), merge(null, state, snap.data()));
      local(); store.synced = true; subs.forEach(f => f(mine()));
      if (!snap.exists || JSON.stringify(snap.data()) !== JSON.stringify(state)) flush();
    } catch (e) { console.warn('progress sync unavailable', e); }
  },
  reset() { state = blank(); local(); subs.forEach(f => f(mine())); flush(); sync?.changed(); },
};
