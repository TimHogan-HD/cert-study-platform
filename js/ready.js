// Answer records and readiness. Every graded question keeps its latest result, and each
// objective's readiness is worked out from those, so a score is always explainable.
import { store } from './store.js';
import { groups } from './course.js';

export const READY = 85;            // the same bar the lesson quizzes use
export const PASS = 800;            // a full practice exam at this score or better, the same bar as in the study plans
export const FLOOR = 70;            // no single objective below this when booking the exam
export const WINDOW = 8;            // answers that count per objective; the shortest lesson quiz has 7
const DAY = 864e5, GRACE = 7, HALF = 60; // full value for a week, then half is lost every 60 days

// v: 1 right and sure, 0.5 right but guessed, 0 wrong.
export const grade = (ok, guess) => ok ? (guess ? .5 : 1) : 0;

// Save results as [question id, v] pairs. Wrong answers and lucky guesses open an entry in
// `miss`, which feeds Mixed review; a right, sure answer closes it. A third value of true keeps a
// result out of `miss`: a case study question makes no sense in Mixed review without its case.
export function record(results) {
  store.set(s => {
    const t = Date.now(); s.ans = s.ans || {}; s.miss = s.miss || {};
    for (const [id, v, alone] of results) {
      const m = s.miss[id];
      s.ans[id] = { t, v };
      if (alone) continue;
      if (v === 1) { if (m && !m.ok) m.ok = t; }
      else if (v) s.miss[id] = { t, n: (m && m.n) || 0, g: 1 };
      else s.miss[id] = { t, n: ((m && m.n) || 0) + 1 };
    }
    // Keep the list bounded. Closed entries go first, then the oldest.
    const ks = Object.keys(s.miss);
    if (ks.length > 400) ks.sort((x, y) => !!s.miss[y].ok - !!s.miss[x].ok || s.miss[x].t - s.miss[y].t).slice(0, ks.length - 400).forEach(k => delete s.miss[k]);
  });
}

// Questions waiting in Mixed review, split by why they are there.
export function waiting(st) {
  const open = Object.values(st.miss || {}).filter(m => !m.ok), guessed = open.filter(m => m.g).length;
  return { total: open.length, missed: open.length - guessed, guessed };
}
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export function waitingText({ missed, guessed }) {
  if (!guessed) return `${count(missed, 'missed question', 'missed questions')} waiting`;
  if (!missed) return `${count(guessed, 'lucky guess', 'lucky guesses')} waiting`;
  return `${missed} missed and ${count(guessed, 'lucky guess', 'lucky guesses')} waiting`;
}

const fade = age => Math.pow(.5, Math.max(0, age / DAY - GRACE) / HALF);

// Readiness for every objective, plus one overall figure weighted like the exam.
//   score  0 to 100 now      peak  the same answers before fading
//   n      answers counted   t     when the objective was last practiced
export function readiness(cert, st, now = Date.now()) {
  const by = {};
  for (const [k, a] of Object.entries(st.ans || {})) { const id = k.split('#')[0]; (by[id] = by[id] || []).push(a); }
  const objs = cert.objectives.map(o => {
    const got = (by[o.id] || []).sort((a, b) => b.t - a.t), used = got.slice(0, WINDOW);
    // Quizzes taken before single answers were saved fill the empty slots with their score.
    const q = (st.quiz || {})[o.id], first = got.length ? got[got.length - 1].t : Infinity;
    if (q && q.t < first) while (used.length < WINDOW) used.push({ t: q.t, v: (q.last ?? q.best) / 100 });
    const sum = f => Math.round(used.reduce((s, a) => s + a.v * f(a), 0) / WINDOW * 100);
    const score = sum(a => fade(now - a.t)), peak = sum(() => 1), n = used.length;
    const state = !n ? 'none' : score >= READY ? 'ready' : peak >= READY ? 'fading' : n < WINDOW ? 'few' : score >= FLOOR ? 'close' : 'weak';
    return { id: o.id, o, n, score, peak, state, t: n ? used[0].t : 0 };
  });
  const domains = cert.domains.map(d => { const l = objs.filter(r => r.o.d === d.n); return { d, objs: l, score: l.reduce((s, r) => s + r.score, 0) / l.length }; });
  const tot = domains.reduce((s, x) => s + x.d.weight, 0);
  const overall = Math.round(domains.reduce((s, x) => s + x.score * x.d.weight, 0) / tot);
  // What moves the overall figure most: the gap, times the objective's share of the exam.
  const gain = r => { const x = domains.find(y => y.d === cert.domains.find(d => d.n === r.o.d)); return (100 - r.score) * x.d.weight / x.objs.length; };
  const next = objs.filter(r => r.score < READY && cert.lessons[r.id]).sort((a, b) => gain(b) - gain(a));
  // Knowing each objective is one thing, and ninety mixed questions against the clock another, so booking needs both.
  const known = overall >= READY && objs.every(r => r.score >= FLOOR), full = (st.exams || []).filter(e => e.mode === 'full').slice(-1)[0];
  return { objs, domains, overall, next, known, full, book: known && full?.scaled >= PASS, byId: Object.fromEntries(objs.map(r => [r.id, r])) };
}

export const LABEL = { none: 'Not started', ready: 'Ready', fading: 'Fading', few: 'More answers needed', close: 'Close', weak: 'Needs work' };
export function ago(t, now = Date.now()) {
  const d = Math.round((new Date(new Date(now).toDateString()) - new Date(new Date(t).toDateString())) / DAY);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// "24%", or the range where the vendor publishes one.
export const share = d => d.range || `${d.weight}%`;
const num = id => id.replace('-', '.');
const bar = r => `<span class="rd-bar" aria-hidden="true"><u style="width:${r.peak}%"></u><i class="${r.state}" style="width:${r.score}%"></i></span>`;
const note = r => r.state === 'none' ? 'No answers yet' : `${r.state === 'fading' ? `Was ${r.peak}%, last` : r.state === 'few' ? `${r.n} of ${WINDOW} answers, last` : 'Last'} practiced ${ago(r.t)}`;

export function readyPage(cert) {
  const R = readiness(cert, store.get()), c = s => R.objs.filter(r => r.state === s).length;
  const started = R.objs.some(r => r.n), low = R.objs.filter(r => r.score < FLOOR).length;
  const verdict = !started ? ['Nothing to score yet', `Take any lesson quiz${cert.exam.modes ? ' or the Quick 20 exam' : ''} and this page fills in.`]
    : R.book ? ['Ready to book', `Every objective is solid, and you scored ${R.full.scaled} on your last full practice exam. Pick a date.`]
    : R.known ? ['One step left', R.full ? `Your last full practice exam scored ${R.full.scaled}. Reach ${PASS} on a full one before you book.` : `Now take a full practice exam with the clock running. Book when you reach ${PASS}.`]
      : R.overall >= READY ? ['Almost there', `${low} objective${low === 1 ? ' is' : 's are'} still under ${FLOOR}%.`]
        : ['Not ready to book yet', `Aim for ${READY}% overall with no objective under ${FLOOR}%.`];
  return `<div class="wrap" style="max-width:980px"><div class="head"><h1>Readiness</h1><p class="lead">How well you know each objective right now. Scores fade when you stop practicing, so this shows what to study next and when to book.</p></div>
<div class="rd-top"><div class="rd-big">${R.overall}%</div><div class="rd-v"><b>${verdict[0]}</b><span>${verdict[1]}</span></div>
<dl class="rd-n"><div><dt>Ready</dt><dd>${c('ready')}</dd></div><div><dt>Fading</dt><dd>${c('fading')}</dd></div><div><dt>In progress</dt><dd>${c('few') + c('close') + c('weak')}</dd></div><div><dt>Not started</dt><dd>${c('none')}</dd></div></dl></div>
${started && R.next.length ? `<h2>Study next</h2><p class="rd-p">These would raise your overall score the most, given how much of the exam each one is worth.</p><div class="ex-weak">${R.next.slice(0, 5).map(r => `<a href="#obj-${r.id}"><b>${num(r.id)}</b> ${esc(r.o.title)}<span>${r.n ? `${r.score}%` : 'Not started'}</span></a>`).join('')}</div>` : ''}
<h2>All ${R.objs.length} objectives</h2>
<div class="rd-key"><span><i class="now"></i>Score now</span><span><i class="lost"></i>Lost to fading</span><span><i class="goal"></i>${READY}% goal</span></div>
${R.domains.map(x => `<h3 class="domh" style="--dc:var(--${x.d.color})"><span class="n">${x.d.n}.0</span><span>${esc(x.d.name)}</span><small>${share(x.d)} of the exam</small><b>${Math.round(x.score)}%</b></h3><div class="objlist">${groups(x.objs).map(([head, list]) => head + list.map(r => `<a class="rd" href="#obj-${r.id}"><span class="n">${num(r.id)}</span><span class="rd-t">${esc(r.o.title)}<small>${note(r)}</small></span>${bar(r)}<b>${r.n ? r.score + '%' : ''}</b><span class="rd-s ${r.state}">${LABEL[r.state]}</span></a>`).join('')).join('')}</div>`).join('')}
<details class="deep" style="margin-top:28px"><summary>How the score works</summary><div><p>Each objective uses your latest answers to ${WINDOW} different questions, from lesson quizzes, Mixed review and practice exams. Right and sure counts in full, a lucky guess counts half, and wrong counts zero. Fewer than ${WINDOW} answers keeps the score low until you have shown more.</p><p>An answer holds its full value for a week. After that it loses half its value every ${HALF} days, so a perfect score drops below ${READY}% about three weeks after you last practiced. A few new right answers bring it back up.</p><p>The overall figure weights each domain the way the exam does. The page says you are ready to book when every mark is reached and your latest full practice exam is at ${PASS} or better. The exam passes at ${cert.exam.passing}, and the rest is a margin for nerves and unfamiliar questions. The ${READY}%, ${FLOOR}% and ${PASS} marks are this guide's own targets, not ${cert.exam.vendor}'s. Performance-based questions, flashcards and reading do not count toward it.</p></div></details></div>`;
}
