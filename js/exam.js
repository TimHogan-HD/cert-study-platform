// Practice exam: PBQs first, then multiple choice weighted by the official domain weights.
// No feedback until submit; flag and review like the real test; scaled score estimate.
import { store } from './store.js';
import { optOrder, exhibit, confHtml, bindConf } from './ui.js';
import { grade, record } from './ready.js';
import { mountPbq } from './pbq.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEYS = 'ABCDEFG';
const MODES = {
  full: { name: 'Full exam', pbq: 6, sims: 2, mcq: 84, mins: 90 },
  half: { name: 'Half exam', pbq: 3, sims: 1, mcq: 42, mins: 45 },
  sprint: { name: 'Quick 20', pbq: 0, mcq: 20, mins: 20 },
};
const PBQ_PTS = 3; // our estimate: CompTIA says PBQs may be worth more points but does not publish weights
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function bank(cert) {
  const ids = Object.keys(cert.lessons);
  const mods = await Promise.all(ids.map(id => cert.lessons[id]().then(m => m.default)));
  const qs = mods.flatMap(m => (m.quiz || []).map((q, i) => ({ ...q, obj: m.id, dom: +m.id[0], key: `${m.id}#${i}` })));
  const extra = cert.bank ? await cert.bank() : {};
  for (const [id, list] of Object.entries(extra)) if (cert.lessons[id]) list.forEach((q, i) => qs.push({ ...q, obj: id, dom: +id[0], key: `${id}#b${i}` }));
  return qs;
}
// Largest-remainder split of n questions across the domain weights.
function split(n, doms) {
  const tot = doms.reduce((a, d) => a + d.weight, 0), raw = doms.map(d => n * d.weight / tot), base = raw.map(Math.floor);
  let left = n - base.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) base[i]++; });
  return Object.fromEntries(doms.map((d, i) => [d.n, base[i]]));
}
// Pick k questions from a domain, spread across its objectives.
function pickDom(qs, k) {
  const by = {}; shuffle(qs).forEach(q => (by[q.obj] = by[q.obj] || []).push(q));
  const lists = shuffle(Object.values(by)), out = [];
  for (let r = 0; out.length < k && lists.some(l => l.length); r++) for (const l of lists) if (l.length && out.length < k) out.push(l.shift());
  return out;
}

export async function examPage(el, cert) {
  const [{ PBQS }, BANK] = await Promise.all([import('../certs/netplus/pbq.js'), bank(cert)]);
  const DOM = Object.fromEntries(cert.domains.map(d => [d.n, d]));
  let X = null, timer = 0, mounted = null;

  function start() {
    clearInterval(timer);
    const hist = (store.get().exams || []).slice(-5).reverse();
    el.innerHTML = `<div class="wrap" style="max-width:880px"><div class="head"><h1>Practice exam</h1><p class="lead">Built like N10-009: performance-based questions first, then multiple choice drawn from all five domains in the official proportions (${cert.domains.map(d => `${d.weight}%`).join(' / ')}). No feedback until you submit. Flag anything to come back to.</p></div>
      <div class="ex-modes">${Object.entries(MODES).map(([k, m]) => `<button class="ex-mode" data-m="${k}"><b>${m.name}</b><span>${m.pbq ? `${m.pbq} PBQs + ` : ''}${m.mcq} questions · ${m.mins} minutes</span></button>`).join('')}</div>
      <p class="ex-note">The question bank has ${BANK.length} questions and ${PBQS.filter(q => q.type !== 'lab').length} exam-style PBQs. The scaled score is an estimate on CompTIA's 100 to 900 scale, where 720 passes. CompTIA does not publish how it scales or how much each PBQ is worth, so this app counts each PBQ as 3 questions with partial credit. Treat the score as a guide.</p>
      ${hist.length ? `<h3>Recent attempts</h3><div class="ex-hist">${hist.map(h => `<div><b class="${h.scaled >= 720 ? 'ok' : 'bad'}">${h.scaled}</b><span>${esc(MODES[h.mode]?.name || h.mode)} · ${h.pct}% · ${new Date(h.t).toLocaleDateString()}</span></div>`).join('')}</div>` : ''}</div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => begin(b.dataset.m));
  }

  function begin(mode) {
    const M = MODES[mode], n = split(M.mcq, cert.domains);
    // Exam-style items only: network simulations plus grid and drag-and-drop items. Deep labs stay in the PBQ lab.
    // Items that share a topic never appear in the same exam.
    const used = new Set();
    const draw = (type, n) => shuffle(PBQS.filter(q => q.type === type)).filter(q => { if (n < 1 || used.has(q.topic)) return false; if (q.topic) used.add(q.topic); n--; return true; });
    const sims = draw('sim', M.sims || 0), pb = [...sims, ...draw('grid', M.pbq - sims.length)];
    const mcq = shuffle(cert.domains.flatMap(d => pickDom(BANK.filter(q => q.dom === d.n), n[d.n])));
    X = { mode, i: 0, flags: new Set(), guess: new Set(), ans: {}, end: Date.now() + M.mins * 60000, t0: Date.now(), items: [...pb.map(q => ({ kind: 'pbq', q, st: {} })), ...mcq.map(q => ({ kind: 'mcq', q, ord: optOrder(q) }))] };
    X.handles = {};
    shell(); show(0);
    timer = setInterval(tick, 1000); tick();
  }
  function tick() {
    if (!el.isConnected) return clearInterval(timer);
    const left = Math.max(0, (X.end - Date.now()) / 1000), t = el.querySelector('.ex-time');
    if (t) { t.textContent = fmt(left); t.classList.toggle('low', left < 300); }
    if (left <= 0) submit(true);
  }
  function shell() {
    el.innerHTML = `<div class="ex-shell"><div class="ex-top"><b>${esc(MODES[X.mode].name)}</b><span class="ex-pos"></span><span class="ex-time" aria-label="Time left"></span><button class="btn sm" data-a="flag">Flag</button><button class="btn sm" data-a="review">Review all</button></div><div class="ex-body"></div><div class="ex-foot"><button class="btn" data-a="prev">Previous</button><span style="flex:1"></span><button class="btn pri" data-a="next">Next</button></div></div>`;
    el.querySelector('[data-a=prev]').onclick = () => show(X.i - 1);
    el.querySelector('[data-a=next]').onclick = () => X.i === X.items.length - 1 ? review() : show(X.i + 1);
    el.querySelector('[data-a=flag]').onclick = () => { X.flags.has(X.i) ? X.flags.delete(X.i) : X.flags.add(X.i); bar(); };
    el.querySelector('[data-a=review]').onclick = review;
  }
  function bar() {
    el.querySelector('.ex-pos').innerHTML = `<span class="ex-qw">Question </span>${X.i + 1} of ${X.items.length}`;
    const f = el.querySelector('[data-a=flag]'); f.classList.toggle('on', X.flags.has(X.i)); f.textContent = X.flags.has(X.i) ? 'Flagged' : 'Flag';
    el.querySelector('[data-a=prev]').disabled = X.i === 0;
    el.querySelector('[data-a=next]').textContent = X.i === X.items.length - 1 ? 'Review and submit' : 'Next';
  }
  function show(i) {
    if (i < 0 || i >= X.items.length) return;
    X.i = i; const it = X.items[i], body = el.querySelector('.ex-body');
    if (!body) { shell(); return show(i); }
    if (it.kind === 'pbq') {
      // Keep each PBQ's DOM alive so a live lab keeps its state when you move around.
      body.innerHTML = '';
      if (!X.handles[i]) { const host = document.createElement('div'); host.className = 'ex-pbq'; host.innerHTML = `<div class="ex-qk">Performance-based question · ${esc(it.q.title)}</div><div class="ex-pbqh"></div>`; X.handles[i] = { host, h: mountPbq(host.querySelector('.ex-pbqh'), it.q, { exam: true, state: it.st }) }; }
      body.appendChild(X.handles[i].host);
    } else {
      const q = it.q, multi = Array.isArray(q.a), a = X.ans[i] || [];
      body.innerHTML = `<div class="q ex-q"><div class="qhd"><div class="ex-qk">Multiple choice${multi ? ` · Choose ${q.a.length}` : ''}</div>${confHtml(X.guess.has(i))}</div><div class="qt">${esc(q.q)}</div>${exhibit(q)}${it.ord.map((k, n) => `<button class="opt${a.includes(k) ? ' sel' : ''}" data-k="${k}" data-n="${n}"><span class="k">${KEYS[n]}</span><span>${esc(q.o[k])}</span></button>`).join('')}</div>`;
      bindConf(body, g => { g ? X.guess.add(i) : X.guess.delete(i); });
      body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const k = +b.dataset.k; let cur = X.ans[i] || [];
        if (multi) { cur = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k]; if (cur.length > q.a.length) cur.shift(); } else cur = [k];
        X.ans[i] = cur; body.querySelectorAll('.opt').forEach(o => o.classList.toggle('sel', cur.includes(+o.dataset.k)));
      });
    }
    bar(); el.querySelector('.ex-shell').scrollIntoView({ block: 'start' });
  }
  const done = i => X.items[i].kind === 'pbq' ? (X.handles[i] ? X.handles[i].h.answered() : false) : (X.ans[i] || []).length > 0;
  function review() {
    const body = el.querySelector('.ex-body'), un = X.items.filter((_, i) => !done(i)).length;
    body.innerHTML = `<div class="ex-rev"><h2>Review</h2><p>${un ? `<b>${un} unanswered.</b> ` : 'Everything is answered. '}${X.flags.size ? `${X.flags.size} flagged. ` : ''}Tap a number to go back to it.</p><div class="ex-grid">${X.items.map((it, i) => `<button data-g="${i}" class="${done(i) ? 'done' : ''}${X.flags.has(i) ? ' flag' : ''}${it.kind === 'pbq' ? ' pbq' : ''}">${i + 1}</button>`).join('')}</div><div class="ex-legend"><span><i class="done"></i>Answered</span><span><i></i>Unanswered</span><span><i class="flag"></i>Flagged</span><span><i class="pbq"></i>PBQ</span></div><button class="btn pri" data-a="submit">Submit exam</button></div>`;
    body.querySelectorAll('[data-g]').forEach(b => b.onclick = () => show(+b.dataset.g));
    body.querySelector('[data-a=submit]').onclick = () => { if (!un || confirm(`${un} questions are unanswered and will be marked wrong. Submit anyway?`)) submit(false); };
    el.querySelector('.ex-pos').textContent = 'Review'; el.querySelector('[data-a=next]').textContent = 'Review and submit';
  }

  function submit(timeUp) {
    clearInterval(timer);
    const res = X.items.map((it, i) => {
      if (it.kind === 'pbq') { const h = X.handles[i]; const g = h ? h.h.grade() : { earned: 0, total: 1 }; return { it, i, pts: PBQ_PTS * g.earned / g.total, max: PBQ_PTS, g }; }
      const a = [].concat(it.q.a), got = X.ans[i] || [], ok = a.length === got.length && a.every(x => got.includes(x));
      return { it, i, pts: ok ? 1 : 0, max: 1, ok, lucky: ok && X.guess.has(i) };
    });
    // Unanswered questions are left out: running out of time says nothing about what you know.
    const told = res.filter(r => r.it.kind === 'mcq' && (X.ans[r.i] || []).length), back = told.filter(r => !r.ok || r.lucky).length, nLucky = told.filter(r => r.lucky).length;
    record(told.map(r => [r.it.q.key, grade(r.ok, r.lucky)]));
    const pts = res.reduce((s, r) => s + r.pts, 0), max = res.reduce((s, r) => s + r.max, 0), frac = pts / max;
    const scaled = Math.round(100 + 800 * frac), pct = Math.round(frac * 100);
    const dom = {}; for (const r of res) { const d = r.it.q.dom; dom[d] = dom[d] || [0, 0]; dom[d][0] += r.pts; dom[d][1] += r.max; }
    const obj = {}; for (const r of res.filter(r => r.it.kind === 'mcq')) { const o = r.it.q.obj; obj[o] = obj[o] || [0, 0]; obj[o][0] += r.pts; obj[o][1]++; }
    const mins = Math.round((Date.now() - X.t0) / 60000);
    store.set(s => { s.exams = s.exams || []; s.exams.push({ t: Date.now(), mode: X.mode, scaled, pct, dom: Object.fromEntries(Object.entries(dom).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])), obj: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])) }); s.exams = s.exams.slice(-30); });
    const weak = Object.entries(obj).map(([o, v]) => [o, v[0] / v[1], v[1]]).filter(x => x[1] < .75).sort((a, b) => a[1] - b[1]).slice(0, 6);
    const pass = scaled >= 720;
    el.innerHTML = `<div class="wrap" style="max-width:920px"><div class="ex-res ${pass ? 'pass' : 'fail'}"><div class="ex-big">${scaled}</div><div><b>${pass ? 'Pass' : 'Below passing'}</b><span>${pct}% of points · ${mins} minutes${timeUp ? ' · time ran out' : ''} · passing is 720</span></div></div>
      <h3>By domain</h3><div class="ex-doms">${cert.domains.map(d => { const v = dom[d.n]; if (!v) return ''; const p = Math.round(v[0] / v[1] * 100); return `<div class="ex-dom"><span>${d.n}.0 ${esc(d.name)}</span><div class="ex-db"><i style="width:${p}%" class="${p >= 75 ? 'ok' : p >= 60 ? 'mid' : 'bad'}"></i></div><b>${p}%</b></div>`; }).join('')}</div>
      ${weak.length ? `<h3>Study next</h3><div class="ex-weak">${weak.map(([o, f, n]) => { const t = cert.objectives.find(x => x.id === o)?.title || ''; return `<a href="#obj-${o}"><b>${o.replace('-', '.')}</b> ${esc(t)}<span>${Math.round(f * 100)}% of ${n}</span></a>`; }).join('')}</div>` : ''}
      <h3>Review answers</h3>${back ? `<p class="ex-back">${back} multiple choice question${back === 1 ? '' : 's'} you missed or guessed ${back === 1 ? 'is' : 'are'} now waiting in <a href="#review">Mixed review</a>.</p>` : ''}<div class="seg ex-filter"><button data-f="miss" class="on">Missed</button>${nLucky ? `<button data-f="lucky">Guessed right</button>` : ''}<button data-f="all">All</button></div><div class="ex-list"></div>
      <div style="margin-top:24px;display:flex;gap:8px"><button class="btn pri" data-a="again">Take another exam</button></div></div>`;
    const list = el.querySelector('.ex-list');
    const draw = f => {
      el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f));
      list.innerHTML = res.filter(r => f === 'all' || (f === 'lucky' ? r.lucky : r.pts < r.max)).map(r => {
        if (r.it.kind === 'pbq') return `<div class="q ex-rq"><div class="ex-qk">Q${r.i + 1} · PBQ · ${esc(r.it.q.title)}</div><div>${r.g.earned} of ${r.g.total} parts correct (${(r.pts).toFixed(1)} of ${PBQ_PTS} points). <a href="#pbq">Redo it in the PBQ lab</a> to see the answers.</div></div>`;
        const q = r.it.q, a = [].concat(q.a), got = X.ans[r.i] || [];
        return `<div class="q ex-rq"><div class="ex-qk">Q${r.i + 1} · <a href="#obj-${q.obj}">Objective ${q.obj.replace('-', '.')}</a>${r.lucky ? ' · Guessed' : ''}</div><div class="qt">${esc(q.q)}</div>${exhibit(q)}<div class="ex-ans"><div class="${r.ok ? 'ok' : 'bad'}"><span>Your answer</span>${got.length ? got.map(k => esc(q.o[k])).join(', ') : '<i>none</i>'}</div>${r.ok ? '' : `<div class="ok"><span>Correct</span>${a.map(k => esc(q.o[k])).join(', ')}</div>`}</div><div class="why">${esc(q.why)}</div></div>`;
      }).join('') || '<p>Nothing missed. Well done.</p>';
    };
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => draw(b.dataset.f));
    draw('miss');
    el.querySelector('[data-a=again]').onclick = start;
    scrollTo(0, 0);
  }
  start();
}
