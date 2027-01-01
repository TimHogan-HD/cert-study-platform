// Practice exam, weighted by the official domain weights. No feedback until submit; flag and
// review like the real test; scaled score estimate.
// CompTIA style: PBQs first, then multiple choice. Microsoft style (a course with `cases`): a case
// study, then single questions with answer grids among them, then a yes or no set. A finished part
// is closed, and in a yes or no set every answer is final, as on the real exam.
import { store } from './store.js';
import { optOrder, exhibit, confHtml, bindConf } from './ui.js';
import { grade, record } from './ready.js';
import { mountPbq } from './pbq.js';
import { pages } from './pages.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEYS = 'ABCDEFG';
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function bank(cert) {
  const ids = Object.keys(cert.lessons);
  const mods = await Promise.all(ids.map(id => cert.lessons[id]().then(m => m.default)));
  const qs = mods.flatMap(m => (m.quiz || []).map((q, i) => ({ ...q, obj: m.id, dom: +m.id[0], key: `${m.id}#${i}` })));
  const extra = cert.bank ? await cert.bank() : {};
  for (const [id, list] of Object.entries(extra)) list.forEach((q, i) => qs.push({ ...q, obj: id, dom: +id[0], key: `${id}#b${i}` }));
  return qs;
}
// A case study or a yes or no set as exam items. `ctx` is what the reader sees beside each question.
// The result key keeps the lesson in front of the #, so readiness counts these answers too.
const caseItems = c => c.qs.map((q, i) => ({ ...q, dom: +q.obj[0], key: `${q.obj}#c-${c.id}-${i}`, ctx: c }));
const setItems = s => s.items.map((x, i) => ({ q: x.s, o: ['Yes', 'No'], a: x.ok ? 0 : 1, why: x.why, fixed: true, obj: s.obj, dom: +s.obj[0], key: `${s.obj}#s-${s.id}-${i}`, ctx: s }));
const PARTS = { case: 'Case study', main: 'Single questions', set: 'Yes or no set' };
// Largest-remainder split of n questions across the domain weights.
function split(n, doms) {
  const tot = doms.reduce((a, d) => a + d.weight, 0), raw = doms.map(d => n * d.weight / tot), base = raw.map(Math.floor);
  let left = n - base.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) base[i]++; });
  return Object.fromEntries(doms.map((d, i) => [d.n, base[i]]));
}
// Pick k questions from a domain, spread across its objectives. Questions the reader has never answered come first, then
// the ones answered longest ago: a score made of remembered questions says little about the real exam.
function pickDom(qs, k, seen) {
  const by = {}; shuffle(qs).sort((a, b) => (seen[a.key]?.t || 0) - (seen[b.key]?.t || 0)).forEach(q => (by[q.obj] = by[q.obj] || []).push(q));
  const lists = shuffle(Object.values(by)), out = [];
  for (let r = 0; out.length < k && lists.some(l => l.length); r++) for (const l of lists) if (l.length && out.length < k) out.push(l.shift());
  return out;
}

export async function examPage(el, cert) {
  const [PBQS, BANK, { CASES, SETS }] = await Promise.all([cert.pbqs ? cert.pbqs() : [], bank(cert), cert.cases ? cert.cases() : { CASES: [], SETS: [] }]);
  const MS = cert.exam.vendor === 'Microsoft';
  // The lesson of an objective. In the AZ-900 cram, it is a part of a day.
  const page = id => `#${cert.objectives.find(o => o.id === id)?.day || `obj-${id}`}`;
  // Vendors say these items may be worth more but publish no weights, so both numbers are our estimate.
  const PBQ_PTS = MS ? 2 : 3;
  const MODES = cert.exam.modes, { passing, scale: [low, high], vendor } = cert.exam;
  const DOM = Object.fromEntries(cert.domains.map(d => [d.n, d]));
  let X = null, timer = 0, mounted = null;

  function start() {
    clearInterval(timer);
    const hist = (store.get().exams || []).slice(-5).reverse();
    const all = ['', 'one', 'two', 'three', 'four', 'five'][cert.domains.length], shares = cert.domains.map(d => `${d.weight}%`).join(' / ');
    const size = m => MS ? [m.cases && 'case study', m.mcq && 'single questions', m.pbq && !m.cases && 'answer grids', m.sets && 'yes or no set'].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + ` · ${m.of} questions · ${m.mins} minutes` : `${m.pbq ? `${m.pbq} PBQs + ` : ''}${m.mcq} questions · ${m.mins} minutes`;
    el.innerHTML = `<div class="wrap ex-start" style="max-width:880px"><div class="one-h"><h1>Practice exam</h1></div><p class="lead">${MS ? `Built like ${cert.code}, with questions from all ${all} domains in about the official proportions (${shares}). No feedback until you submit.` : `Built like ${cert.code}: performance-based questions first, then multiple choice drawn from all ${all} domains in the official proportions (${shares}). No feedback until you submit. Flag anything to come back to.`}</p>
      <div class="ex-modes">${Object.entries(MODES).map(([k, m]) => `<button class="ex-mode" data-m="${k}"><b>${m.name}</b><span>${size(m)}</span></button>`).join('')}</div>
      ${CASES.length ? `<ul class="ex-rules"><li><b>Case study:</b> read the company's situation in the tabs, then answer. Once you finish it, you can't go back.</li><li><b>Single questions:</b> flag any of them and return until you finish this part.</li><li><b>Yes or no set:</b> one situation with a different fix each time. Every answer is final.</li></ul>
      <p class="ex-note">${BANK.length} single questions, ${PBQS.length} answer grids, ${CASES.length} case studies and ${SETS.length} yes or no sets, all written for this site. The score is an estimate on ${vendor}'s ${low} to ${high} scale, where ${passing} passes. ${vendor} does not publish how it scales, so treat it as a guide.</p>` : MS ? `<p class="ex-note">${BANK.length} questions and ${PBQS.length} answer grids, all written for this site. Answer every question: a wrong answer costs nothing. The score is an estimate on ${vendor}'s ${low} to ${high} scale, where ${passing} passes. ${vendor} does not publish how it scales, so treat it as a guide.</p>` : `<p class="ex-note">The question bank has ${BANK.length} questions and ${PBQS.filter(q => q.type !== 'lab').length} exam-style PBQs. The scaled score is an estimate on ${vendor}'s ${low} to ${high} scale, where ${passing} passes. ${vendor} does not publish how it scales or how much each PBQ is worth, so this app counts each PBQ as 3 questions with partial credit. Treat the score as a guide.</p>`}
      ${hist.length ? `<h3>Recent attempts</h3><div class="ex-hist">${hist.map(h => `<div><b class="${h.scaled >= passing ? 'ok' : 'bad'}">${h.scaled}</b><span>${esc(MODES[h.mode]?.name || h.mode)} · ${h.pct}% · ${new Date(h.t).toLocaleDateString()}</span></div>`).join('')}</div>` : ''}</div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => begin(b.dataset.m));
  }

  function begin(mode) {
    const M = MODES[mode];
    // Take the case and the set the reader has seen least recently, so attempts differ.
    const seen = store.get().ans || {}, oldest = (list, items, k) => shuffle(list).map(x => [seen[items(x)[0].key]?.t || 0, x]).sort((a, b) => a[0] - b[0]).slice(0, k || 0).map(x => x[1]);
    const cases = oldest(CASES, caseItems, M.cases).flatMap(caseItems), sets = oldest(SETS, setItems, M.sets).flatMap(setItems);
    // Those questions count towards their domain's share, and the single questions fill up the rest.
    const n = split(M.mcq + cases.length + sets.length, cert.domains);
    [...cases, ...sets].forEach(q => n[q.dom]--);
    for (const d of cert.domains) while (n[d.n] < 0) { n[Object.keys(n).sort((a, b) => n[b] - n[a])[0]]--; n[d.n]++; }
    // Exam-style items only: network simulations plus grid and drag-and-drop items. Deep labs stay in the PBQ lab.
    // Items that share a topic never appear in the same exam.
    const used = new Set();
    // Tasks from the latest exams come last.
    const recent = (store.get().exams || []).flatMap(e => e.pbq || []);
    const draw = (type, n) => shuffle(PBQS.filter(q => q.type === type)).sort((a, b) => recent.lastIndexOf(a.id) - recent.lastIndexOf(b.id)).filter(q => { if (n < 1 || used.has(q.topic)) return false; if (q.topic) used.add(q.topic); n--; return true; });
    const sims = draw('sim', M.sims || 0), pb = [...sims, ...draw('grid', M.pbq - sims.length)];
    const mcq = shuffle(cert.domains.flatMap(d => pickDom(BANK.filter(q => q.dom === d.n), n[d.n], seen)));
    X = { mode, i: 0, flags: new Set(), guess: new Set(), ans: {}, end: Date.now() + M.mins * 60000, t0: Date.now(), floor: 0, old: [...cases, ...mcq, ...sets].filter(q => seen[q.key]).length };
    const single = part => q => ({ kind: 'mcq', part, q, ord: optOrder(q) }), grids = pb.map(q => ({ kind: 'pbq', part: 'main', q, st: {} })), main = mcq.map(single('main'));
    X.items = [...cases.map(single('case')), ...(MS ? shuffle([...grids, ...main]) : [...grids, ...main]), ...sets.map(single('set'))];
    X.parts = [...new Set(X.items.map(it => it.part))];
    X.handles = {};
    shell(); show(0);
    timer = setInterval(tick, 1000); tick();
  }
  function tick() {
    if (!X.shell.isConnected) return clearInterval(timer); // the reader has left, or started another exam
    const left = Math.max(0, (X.end - Date.now()) / 1000), t = el.querySelector('.ex-time');
    if (t) { t.textContent = fmt(left); t.classList.toggle('low', left < 300); }
    if (left <= 0) submit(true);
  }
  function shell() {
    el.innerHTML = `<div class="wrap one ex-shell"><div class="ex-top"><b>${esc(MODES[X.mode].name)}</b><span class="ex-pos"></span><span class="ex-time" aria-label="Time left"></span><button class="btn sm" data-a="flag">Flag</button><button class="btn sm" data-a="review">${X.parts.length > 1 ? 'Review part' : 'Review all'}</button></div><div class="ex-body"></div><div class="ex-foot"><button class="btn" data-a="prev">Previous</button><span style="flex:1"></span><button class="btn pri" data-a="next">Next</button></div></div>`;
    X.shell = el.firstElementChild;
    el.querySelector('[data-a=prev]').onclick = () => show(X.i - 1);
    el.querySelector('[data-a=next]').onclick = () => {
      if (X.reviewing) return el.querySelector('[data-a=submit]').click();
      if (part() === 'set') { if (!done(X.i) && !confirm('You cannot come back to this one. Leave it unanswered?')) return; X.floor = X.i + 1; }
      partEnd(X.i) ? review() : show(X.i + 1);
    };
    el.querySelector('[data-a=flag]').onclick = () => { X.flags.has(X.i) ? X.flags.delete(X.i) : X.flags.add(X.i); bar(); };
    el.querySelector('[data-a=review]').onclick = review;
  }
  const part = () => X.items[X.i].part;
  const partEnd = i => i === X.items.length - 1 || X.items[i + 1].part !== X.items[i].part;
  const lastPart = () => part() === X.parts[X.parts.length - 1];
  function bar() {
    X.reviewing = false;
    const set = part() === 'set';
    el.querySelectorAll('.ex-top [data-a]').forEach(b => { b.hidden = set; });
    el.querySelector('.ex-pos').innerHTML = `<span class="ex-qw">Question </span>${X.i + 1} of ${X.items.length}${X.parts.length > 1 ? `<span class="ex-part"> · ${PARTS[part()]}</span>` : ''}`;
    const f = el.querySelector('[data-a=flag]'); f.classList.toggle('on', X.flags.has(X.i)); f.textContent = X.flags.has(X.i) ? 'Flagged' : 'Flag';
    el.querySelector('[data-a=prev]').disabled = X.i === X.floor || set;
    el.querySelector('[data-a=next]').textContent = !partEnd(X.i) ? 'Next' : lastPart() ? (set ? 'Finish' : 'Review and submit') : 'Review this part';
  }
  function show(i) {
    if (i < X.floor || i >= X.items.length) return;
    X.i = i; const it = X.items[i], body = el.querySelector('.ex-body');
    if (!body) { shell(); return show(i); }
    if (it.kind === 'pbq') {
      // Keep each PBQ's DOM alive so a live lab keeps its state when you move around.
      body.innerHTML = '';
      if (!X.handles[i]) { const host = document.createElement('div'); host.className = 'ex-pbq'; host.innerHTML = `<div class="ex-qk">${MS ? 'Answer grid' : 'Performance-based question'} · ${esc(it.q.title)}</div><div class="ex-pbqh"></div>`; X.handles[i] = { host, h: mountPbq(host.querySelector('.ex-pbqh'), it.q, { exam: true, state: it.st }) }; }
      body.appendChild(X.handles[i].host);
    } else {
      const q = it.q, multi = Array.isArray(q.a), a = X.ans[i] || [];
      const c = q.ctx, set = it.part === 'set';
      // What to read stands beside the question. Where the page is too narrow for both, the two are tabs (one.css).
      const name = c ? set ? 'Situation' : 'Case study' : 'Exhibit';
      const side = c ? set ? `<div class="ex-ctx"><div class="ex-ch"><div class="ex-qk">Situation</div><div class="ex-cn"></div></div><div class="ex-cb">${c.stem}<p class="ex-goal"><b>Goal:</b> ${c.goal}</p></div></div>` : `<div class="ex-ctx"><div class="ex-ch"><div class="ex-qk">Case study · ${esc(c.title)}</div><div class="ex-cn"></div></div><div class="seg ex-tabs" role="tablist">${c.tabs.map(([t], n) => `<button role="tab" data-t="${n}">${esc(t)}</button>`).join('')}</div><div class="ex-cb">${c.tabs.map(([, h], n) => `<div class="ex-tab" role="tabpanel" data-p="${n}">${h}</div>`).join('')}</div></div>`
        : q.x ? `<div class="ex-ctx"><div class="ex-ch"><div class="ex-qk">Exhibit</div><div class="ex-cn"></div></div><div class="ex-cb">${exhibit(q)}</div></div>` : '';
      body.innerHTML = `<div class="ex-two${side ? '' : ' alone'}${c ? ' tabbed' : ''}" data-show="${c && !X.read?.has(c.id) ? 'side' : 'ask'}">${side ? `<div class="ex-sw seg" role="tablist"><button role="tab" data-v="side">${name}</button><button role="tab" data-v="ask">Question</button></div>${side}` : ''}<div class="q ex-q"><div class="qhd"><div class="ex-qk">${set ? 'Yes or no' : 'Multiple choice'}${multi ? ` · Choose ${q.a.length}` : ''}</div>${confHtml(X.guess.has(i))}</div><div class="qt">${esc(q.q)}</div>${it.ord.map((k, n) => `<button class="opt${a.includes(k) ? ' sel' : ''}" data-k="${k}" data-n="${n}"><span class="k">${KEYS[n]}</span><span>${esc(q.o[k])}</span></button>`).join('')}</div></div>`;
      const two = body.firstElementChild, ask = two.querySelector('.ex-q'), cp = side && pages(two.querySelector('.ex-cb'), two.querySelector('.ex-cn'));
      const view = to => { two.dataset.show = to; if (to === 'ask' && c) (X.read ||= new Set()).add(c.id); two.querySelectorAll('[data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === to); b.setAttribute('aria-selected', b.dataset.v === to); }); };
      two.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => view(b.dataset.v); }); view(two.dataset.show);
      // A long question gets smaller steps between its parts, and an exhibit that does not fit above it becomes a tab.
      const fit = () => { const over = e => e.scrollHeight > e.clientHeight + 1; two.classList.remove('tight'); if (!c) two.classList.remove('tabbed'); if (over(ask)) two.classList.add('tight'); if (q.x && two.clientWidth < 900 && (over(two) || over(ask))) { two.classList.remove('tight'); two.classList.add('tabbed'); if (over(ask)) two.classList.add('tight'); } };
      fit(); new ResizeObserver(fit).observe(body);
      const tab = n => { X.tab = n; body.querySelectorAll('[data-t]').forEach(b => { b.classList.toggle('on', +b.dataset.t === n); b.setAttribute('aria-selected', +b.dataset.t === n); }); body.querySelectorAll('[data-p]').forEach(p => { p.hidden = +p.dataset.p !== n; }); cp.draw(); };
      if (c && !set) { body.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => tab(+b.dataset.t); }); tab(X.tab || 0); }
      bindConf(body, g => { g ? X.guess.add(i) : X.guess.delete(i); });
      body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const k = +b.dataset.k; let cur = X.ans[i] || [];
        if (multi) { cur = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k]; if (cur.length > q.a.length) cur.shift(); } else cur = [k];
        X.ans[i] = cur; body.querySelectorAll('.opt').forEach(o => o.classList.toggle('sel', cur.includes(+o.dataset.k)));
      });
    }
    bar(); scrollTo(0, 0);
  }
  const done = i => X.items[i].kind === 'pbq' ? (X.handles[i] ? X.handles[i].h.answered() : false) : (X.ans[i] || []).length > 0;
  function review() {
    const body = el.querySelector('.ex-body'), last = lastPart(), set = part() === 'set', mine = X.items.map((it, i) => i).filter(i => X.items[i].part === part() && i >= X.floor);
    const un = mine.filter(i => !done(i)).length, flags = mine.filter(i => X.flags.has(i)).length, close = last ? 'Submit exam' : 'Finish this part';
    body.innerHTML = set ? `<div class="ex-rev"><h2>All done</h2><p>Yes or no answers are final, so there is nothing to review here.</p><button class="btn pri" data-a="submit">${close}</button></div>`
      : `<div class="ex-rev"><h2>Review${X.parts.length > 1 ? `: ${PARTS[part()].toLowerCase()}` : ''}</h2><p>${un ? `<b>${un} unanswered.</b> ` : 'Everything is answered. '}${flags ? `${flags} flagged. ` : ''}Tap a number to go back to it.${last ? '' : ' After you finish this part, you cannot return to it.'}</p><div class="ex-gb"><div class="ex-grid">${mine.map(i => `<button data-g="${i}" class="${done(i) ? 'done' : ''}${X.flags.has(i) ? ' flag' : ''}${X.items[i].kind === 'pbq' ? ' pbq' : ''}">${i + 1}</button>`).join('')}</div></div><div class="ex-gn"></div><div class="ex-legend"><span><i class="done"></i>Answered</span><span><i></i>Unanswered</span><span><i class="flag"></i>Flagged</span>${mine.some(i => X.items[i].kind === 'pbq') ? `<span><i class="pbq"></i>${MS ? 'Answer grid' : 'PBQ'}</span>` : ''}</div><button class="btn pri" data-a="submit">${close}</button></div>`;
    if (!set) pages(body.querySelector('.ex-gb'), body.querySelector('.ex-gn'));
    body.querySelectorAll('[data-g]').forEach(b => b.onclick = () => show(+b.dataset.g));
    body.querySelector('[data-a=submit]').onclick = () => {
      if (un && !confirm(`${un} question${un === 1 ? ' is' : 's are'} unanswered and will be marked wrong. ${last ? 'Submit' : 'Go on'} anyway?`)) return;
      if (last) return submit(false);
      X.floor = X.items.findIndex((it, i) => i > X.i && it.part !== part()); show(X.floor);
    };
    X.reviewing = true;
    el.querySelector('[data-a=prev]').disabled = true;
    el.querySelector('.ex-pos').textContent = set ? 'Finished' : 'Review'; el.querySelector('[data-a=next]').textContent = close;
  }

  function submit(timeUp) {
    clearInterval(timer);
    const res = X.items.map((it, i) => {
      if (it.kind === 'pbq') {
        let h = X.handles[i];
        // A course without a PBQ lab has nowhere to redo a grid, so its answers show in the results.
        if (!h && MS) { const host = document.createElement('div'); h = { host, h: mountPbq(host, it.q, { exam: true, state: it.st }) }; }
        const g = h ? h.h.grade() : { earned: 0, total: 1 };
        if (MS) h.h.reveal();
        return { it, i, pts: PBQ_PTS * g.earned / g.total, max: PBQ_PTS, g, fix: MS ? h.host.querySelector('.pbq-fbb').innerHTML : '' };
      }
      const a = [].concat(it.q.a), got = X.ans[i] || [], ok = a.length === got.length && a.every(x => got.includes(x));
      return { it, i, pts: ok ? 1 : 0, max: 1, ok, lucky: ok && X.guess.has(i) };
    });
    // Unanswered questions are left out: running out of time says nothing about what you know.
    const told = res.filter(r => r.it.kind === 'mcq' && (X.ans[r.i] || []).length), back = told.filter(r => !r.it.q.ctx && (!r.ok || r.lucky)).length, nLucky = told.filter(r => r.lucky).length;
    record(told.map(r => [r.it.q.key, grade(r.ok, r.lucky), !!r.it.q.ctx]));
    const pts = res.reduce((s, r) => s + r.pts, 0), max = res.reduce((s, r) => s + r.max, 0), frac = pts / max;
    const scaled = Math.round(low + (high - low) * frac), pct = Math.round(frac * 100);
    const dom = {}; for (const r of res) { const d = r.it.q.dom; dom[d] = dom[d] || [0, 0]; dom[d][0] += r.pts; dom[d][1] += r.max; }
    const obj = {}; for (const r of res.filter(r => r.it.kind === 'mcq')) { const o = r.it.q.obj; obj[o] = obj[o] || [0, 0]; obj[o][0] += r.pts; obj[o][1]++; }
    const mins = Math.round((Date.now() - X.t0) / 60000);
    store.set(s => { s.exams = s.exams || []; s.exams.push({ t: Date.now(), mode: X.mode, scaled, pct, pbq: X.items.filter(it => it.kind === 'pbq').map(it => it.q.id), dom: Object.fromEntries(Object.entries(dom).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])), obj: Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Math.round(v[0] / v[1] * 100)])) }); s.exams = s.exams.slice(-30); });
    const weak = Object.entries(obj).map(([o, v]) => [o, v[0] / v[1], v[1]]).filter(x => x[1] < .75).sort((a, b) => a[1] - b[1]).slice(0, 6);
    const pass = scaled >= passing;
    el.innerHTML = `<div class="wrap" style="max-width:920px"><div class="ex-res ${pass ? 'pass' : 'fail'}"><div class="ex-big">${scaled}</div><div><b>${pass ? 'Pass' : 'Below passing'}</b><span>${pct}% of points · ${mins} minutes${timeUp ? ' · time ran out' : ''} · passing is ${passing}</span></div></div>${X.old ? `<p class="ex-back">You had answered ${X.old} of these questions before, so the real exam may feel harder than this score suggests.</p>` : ''}
      <h3>By domain</h3><div class="ex-doms">${cert.domains.map(d => { const v = dom[d.n]; if (!v) return ''; const p = Math.round(v[0] / v[1] * 100); return `<div class="ex-dom"><span>${d.n}.0 ${esc(d.name)}</span><div class="ex-db"><i style="width:${p}%" class="${p >= 75 ? 'ok' : p >= 60 ? 'mid' : 'bad'}"></i></div><b>${p}%</b></div>`; }).join('')}</div>
      ${weak.length ? `<h3>Study next</h3><div class="ex-weak">${weak.map(([o, f, n]) => { const t = cert.objectives.find(x => x.id === o)?.title || ''; return `<a href="${page(o)}"><b>${o.replace('-', '.')}</b> ${esc(t)}<span>${Math.round(f * 100)}% of ${n}</span></a>`; }).join('')}</div>` : ''}
      <h3>Review answers</h3>${back ? `<p class="ex-back">${back} ${MS ? 'single' : 'multiple choice'} question${back === 1 ? '' : 's'} you missed or guessed ${back === 1 ? 'is' : 'are'} now waiting in <a href="#${cert.lessons[cert.objectives[0].id] ? 'review">Mixed review' : 'practice">Practice questions'}</a>.</p>` : ''}<div class="seg ex-filter"><button data-f="miss" class="on">Missed</button>${nLucky ? `<button data-f="lucky">Guessed right</button>` : ''}<button data-f="all">All</button></div><div class="ex-list"></div>
      <div style="margin-top:24px;display:flex;gap:8px"><button class="btn pri" data-a="again">Take another exam</button></div></div>`;
    const list = el.querySelector('.ex-list');
    const draw = f => {
      el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f));
      list.innerHTML = res.filter(r => f === 'all' || (f === 'lucky' ? r.lucky : r.pts < r.max)).map(r => {
        if (r.it.kind === 'pbq' && MS) return `<div class="q ex-rq"><div class="ex-qk">Q${r.i + 1} · Answer grid · ${esc(r.it.q.title)}</div><div>${r.it.q.brief}</div><p>${r.g.earned} of ${r.g.total} parts correct.</p>${r.fix}</div>`;
        if (r.it.kind === 'pbq') return `<div class="q ex-rq"><div class="ex-qk">Q${r.i + 1} · PBQ · ${esc(r.it.q.title)}</div><div>${r.g.earned} of ${r.g.total} parts correct (${(r.pts).toFixed(1)} of ${PBQ_PTS} points). <a href="#pbq">Redo it in the PBQ lab</a> to see the answers.</div></div>`;
        const q = r.it.q, a = [].concat(q.a), got = X.ans[r.i] || [];
        return `<div class="q ex-rq"><div class="ex-qk">Q${r.i + 1} · <a href="${page(q.obj)}">Objective ${q.obj.replace('-', '.')}</a>${q.ctx ? ` · ${PARTS[r.it.part]}: ${esc(q.ctx.title)}` : ''}${r.lucky ? ' · Guessed' : ''}</div>${r.it.part === 'set' ? `<div class="ex-ctx">${q.ctx.stem}<p class="ex-goal"><b>Goal:</b> ${q.ctx.goal}</p></div>` : ''}<div class="qt">${esc(q.q)}</div>${exhibit(q)}<div class="ex-ans"><div class="${r.ok ? 'ok' : 'bad'}"><span>Your answer</span>${got.length ? got.map(k => esc(q.o[k])).join(', ') : '<i>none</i>'}</div>${r.ok ? '' : `<div class="ok"><span>Correct</span>${a.map(k => esc(q.o[k])).join(', ')}</div>`}</div><div class="why">${esc(q.why)}</div></div>`;
      }).join('') || '<p>Nothing missed. Well done.</p>';
    };
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => draw(b.dataset.f));
    draw('miss');
    el.querySelector('[data-a=again]').onclick = start;
    scrollTo(0, 0);
  }
  start();
}
