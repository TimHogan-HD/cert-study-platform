// Quiz and flashcard components shared by lessons and practice pages.
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEYS = 'ABCDEFG';
// Display order for a question's options: shuffled, so the answer is not always in the same
// slot. Options that refer to the others ("All of the above", "Both") keep the authored order.
export function optOrder(q) {
  const idx = q.o.map((_, k) => k);
  if (q.fixed || q.o.some(o => /\b(all|none|both|neither) of the above\b|^both\b|^all of these/i.test(o))) return idx;
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}

// Optional exhibit under a question: command output or a small table, as plain text in q.x.
export const exhibit = q => q.x ? `<pre class="exh" tabindex="0">${esc(q.x)}</pre>` : '';

export function quiz(el, qs, key, opts = {}) {
  let order = qs.map((_, i) => i), i = 0, pick = new Set(), score = 0, missed = [], locked = false;
  const shuffle = () => { order = qs.map((_, k) => k).sort(() => Math.random() - .5); };
  function start() { shuffle(); i = 0; score = 0; missed = []; show(); }
  function show() {
    if (i >= order.length) return finish();
    const q = qs[order[i]]; const multi = Array.isArray(q.a); pick = new Set(); locked = false;
    el.innerHTML = `<div class="q"><div class="qn">Question ${i + 1} of ${order.length}${multi ? ` · Choose ${q.a.length}` : ''}</div><div class="meter" style="margin-bottom:14px"><i style="width:${i / order.length * 100}%"></i></div><div class="qt">${esc(q.q)}</div>${exhibit(q)}${optOrder(q).map((k, n) => `<button class="opt" data-k="${k}" data-n="${n}"><span class="k">${KEYS[n]}</span><span>${esc(q.o[k])}</span></button>`).join('')}<div class="qa" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${multi ? '<button class="btn pri" data-a="check" disabled>Check answer</button>' : ''}</div><div class="fbk"></div></div>`;
    el.querySelectorAll('.opt').forEach(b => b.onclick = () => choose(+b.dataset.k));
    const c = el.querySelector('[data-a=check]'); if (c) c.onclick = grade;
  }
  function choose(k) {
    if (locked) return; const q = qs[order[i]];
    if (Array.isArray(q.a)) { pick.has(k) ? pick.delete(k) : pick.add(k); if (pick.size > q.a.length) pick.delete([...pick][0]); el.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', pick.has(+b.dataset.k))); el.querySelector('[data-a=check]').disabled = pick.size !== q.a.length; }
    else { pick = new Set([k]); grade(); }
  }
  function grade() {
    locked = true; const q = qs[order[i]]; const ans = Array.isArray(q.a) ? q.a : [q.a];
    const ok = ans.length === pick.size && ans.every(a => pick.has(a));
    if (ok) score++; else missed.push(order[i]);
    // Missed questions are remembered until answered right, and feed the Mixed review page.
    const mid = opts.ids ? opts.ids[order[i]] : key + '#' + order[i];
    store.set(s => { s.miss = s.miss || {}; const m = s.miss[mid]; if (ok) { if (m && !m.ok) m.ok = Date.now(); } else s.miss[mid] = { t: Date.now(), n: ((m && m.n) || 0) + 1 }; const ks = Object.keys(s.miss); if (ks.length > 400) ks.sort((x, y) => s.miss[x].t - s.miss[y].t).slice(0, ks.length - 400).forEach(k => delete s.miss[k]); });
    el.querySelectorAll('.opt').forEach(b => { const k = +b.dataset.k; b.classList.remove('sel'); if (ans.includes(k)) b.classList.add('right'); else if (pick.has(k)) b.classList.add('wrong'); b.disabled = true; });
    el.querySelector('.fbk').innerHTML = `<div class="why"><b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? 'Correct.' : 'Incorrect.'}</b> ${esc(q.why)}${opts.src ? opts.src(order[i]) : ''}</div><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="next">${i + 1 < order.length ? 'Next question' : 'See results'}</button>${ok ? '' : '<button class="btn tutor-only" data-a="why">Ask the tutor why</button>'}</div>`;
    const c = el.querySelector('[data-a=check]'); if (c) c.remove();
    const n = el.querySelector('[data-a=next]'); n.onclick = () => { i++; show(); }; n.focus({ preventScroll: true });
    const w = el.querySelector('[data-a=why]'); if (w) w.onclick = () => { const mine = [...pick].map(x => q.o[x]).join(', '), right = ans.map(x => q.o[x]).join(', '); window.dispatchEvent(new CustomEvent('tutor:ask', { detail: { question: opts.ids ? opts.ids[order[i]] : key + '#' + order[i], text: `I got this practice question wrong. Help me understand why my answer is wrong and why the right one is right.\nQuestion: ${q.q}\nOptions: ${q.o.join(' | ')}\nMy answer: ${mine}\nCorrect answer: ${right}` } })); };
  }
  function finish() {
    const pct = Math.round(score / order.length * 100);
    if (!opts.noSave) store.set(s => { const o = s.quiz[key] || { best: 0, runs: 0 }; s.quiz[key] = { best: Math.max(o.best, pct), last: pct, runs: o.runs + 1, t: Date.now() }; });
    el.innerHTML = `<div class="score"><b>${pct}%</b><div><div style="font-weight:550">${score} of ${order.length} correct</div><div style="color:var(--mut);font-size:14px">${pct >= 85 ? 'Exam ready on this objective.' : pct >= 70 ? 'Close. Review the misses below, then run it again.' : 'Reread the lesson sections tied to the misses, then retry.'}${opts.noSave ? '' : ` Best: ${store.get().quiz[key].best}%`}</div></div><span style="flex:1"></span><button class="btn pri" data-a="again">${opts.againLabel || 'Retake'}</button>${missed.length ? '<button class="btn" data-a="miss">Retry missed only</button>' : ''}</div>` +
      (missed.length ? `<h3>Review</h3>` + missed.map(k => { const q = qs[k]; const a = Array.isArray(q.a) ? q.a : [q.a]; return `<div class="q"><div class="qt">${esc(q.q)}</div>${exhibit(q)}<div style="font-size:14.5px"><b>Answer:</b> ${a.map(x => esc(q.o[x])).join(', ')}</div><div class="why">${esc(q.why)}</div></div>`; }).join('') : '');
    el.querySelector('[data-a=again]').onclick = opts.again || start;
    const m = el.querySelector('[data-a=miss]'); if (m) m.onclick = () => { order = missed.slice(); i = 0; score = 0; missed = []; show(); };
    opts.onDone && opts.onDone(pct);
  }
  el.addEventListener('keydown', e => { const n = KEYS.indexOf(e.key.toUpperCase()), b = n >= 0 && el.querySelector(`.opt[data-n="${n}"]`); if (b && !locked) choose(+b.dataset.k); });
  start();
}

// Leitner-style flashcards: box 0..4, due dates in days 0,1,3,7,16.
const GAP = [0, 1, 3, 7, 16];
export function flashcards(el, cards, deck) {
  const now = () => Date.now();
  const id = c => deck + ':' + c[0];
  let mode = 'due', list = [], k = 0, flipped = false;
  function build() {
    const st = store.get().cards;
    const due = cards.filter(c => !st[id(c)] || st[id(c)].due <= now());
    list = (mode === 'due' ? (due.length ? due : cards) : cards).slice().sort(() => Math.random() - .5); k = 0; flipped = false;
  }
  function counts() { const st = store.get().cards; const known = cards.filter(c => st[id(c)] && st[id(c)].box >= 3).length; const due = cards.filter(c => !st[id(c)] || st[id(c)].due <= now()).length; return { known, due }; }
  function draw() {
    const c = list[k]; const ct = counts();
    if (!c) { el.innerHTML = `<div class="score"><b>Done</b><div>${ct.due ? ct.due + ' still due.' : 'Nothing due. Come back tomorrow for spaced review.'}</div><span style="flex:1"></span><button class="btn pri" data-a="all">Study all ${cards.length}</button></div>`; el.querySelector('[data-a=all]').onclick = () => { mode = 'all'; build(); draw(); }; return; }
    el.innerHTML = `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px;font-size:14px;color:var(--mut)"><span>Card ${k + 1} of ${list.length}</span><span>·</span><span>${ct.known} of ${cards.length} known</span><span>·</span><span>${ct.due} due</span><span style="flex:1"></span><div class="seg"><button data-m="due" class="${mode === 'due' ? 'on' : ''}">Due</button><button data-m="all" class="${mode === 'all' ? 'on' : ''}">All</button></div></div>
<div class="meter"><i style="width:${ct.known / cards.length * 100}%;background:var(--ok)"></i></div>
<div class="fc${flipped ? ' flip' : ''}"><div class="in" tabindex="0" role="button" aria-label="Flip card"><div class="face"><b>${esc(c[0])}</b><div class="hint">Click or press Space to flip</div></div><div class="face back"><span>${esc(c[1])}</span><div class="hint">How well did you know it?</div></div></div></div>
<div class="fcbar"></div>`;
    el.querySelector('.in').onclick = flip;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; build(); draw(); });
    bar();
  }
  function bar() {
    const fb = el.querySelector('.fcbar');
    fb.innerHTML = flipped ? `<button class="btn" data-r="0">Again <kbd>1</kbd></button><button class="btn" data-r="1">Hard <kbd>2</kbd></button><button class="btn pri" data-r="2">Good <kbd>3</kbd></button><button class="btn ok" data-r="3">Easy <kbd>4</kbd></button>` : `<button class="btn" data-a="prev">Previous</button><button class="btn pri" data-a="flip">Show answer</button><button class="btn" data-a="skip">Skip</button>`;
    fb.querySelectorAll('[data-r]').forEach(b => b.onclick = () => rate(+b.dataset.r));
    const a = fb.querySelector('[data-a=flip]'); if (a) a.onclick = flip;
    const p = fb.querySelector('[data-a=prev]'); if (p) p.onclick = () => { k = Math.max(0, k - 1); flipped = false; draw(); };
    const s = fb.querySelector('[data-a=skip]'); if (s) s.onclick = () => { k++; flipped = false; draw(); };
  }
  function flip() { flipped = !flipped; el.querySelector('.fc').classList.toggle('flip', flipped); bar(); }
  function rate(r) {
    const c = list[k]; const key = id(c);
    store.set(s => { const o = s.cards[key] || { box: 0 }; const box = r === 0 ? 0 : r === 1 ? Math.max(0, o.box) : r === 2 ? Math.min(4, o.box + 1) : Math.min(4, o.box + 2); s.cards[key] = { box, due: now() + GAP[box] * 864e5 - 6e4 }; });
    k++; flipped = false; draw();
  }
  el.tabIndex = -1;
  el.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === ' ') { e.preventDefault(); flip(); } else if (flipped && '1234'.includes(e.key)) rate(+e.key - 1); });
  build(); draw();
}
