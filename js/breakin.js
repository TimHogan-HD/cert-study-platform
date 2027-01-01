// Break-in labs: a made-up website that can really be broken into, and really be repaired. A course's practice page passes them
// to breakins() (certs/secplus/breakin.js). js/breakin-worker.js runs the site's code inside the reader's tab. This file draws a
// lab and judges by what happened, never by what was typed. What the website is comes from its kind, in js/breakin/:
// login (a database), files (a disk) or forge (a browser with cookies). To add a kind, add a file there and a server in the worker.
//
// lab: { kind, id: prefix for finished tasks, title, short: one line for its button, by: who asked for the test, site, url, file,
//   what its kind needs (see the top of the kind's file), data: what the worker needs,
//   tasks: [{ id, t: short name, q: task, idle: first hint, answer: form that solves it, tip: why it works, won(out, form),
//     note: text or (out) => text, from: form at the start, if not the kind's empty one, code: other code on the server }],
//   hint(out, form, task id): [heading, text] after a try that did not solve it,
//   start: the code with the hole, fixes: [[name, code]], answer: index of the right fix, answerTip,
//   tests: [{ t, f(mem): form, ok(out), bad: true when it should be turned away }], where mem[task id] is the form that solved a task,
//   verdict(outs, ok): [ok, tip or bad, heading, text], ask: a question for js/teach.js, end: HTML below }
// out: what happened (see the kind), or { codeError }. Everything but names is HTML.
import { store } from './store.js';
import { labRow } from './labrow.js';
import { tabHead, pageTabs, halves, halfTabs } from './pages.js';
import { ask } from './teach.js';
import { esc, colourJs, editor, wireEditor } from './breakin/kit.js';
import login from './breakin/login.js';
import files from './breakin/files.js';
import forge from './breakin/forge.js';
const KINDS = { login, files, forge };

/* ---------- the server ---------- */
const servers = {}; // one worker for each kind, started when it is first needed
let seq = 0;
function boot(kind) {
  const worker = new Worker(new URL('./breakin-worker.js', import.meta.url), { name: kind }), waiting = new Map();
  const up = new Promise((ok, no) => {
    worker.onmessage = ({ data }) => {
      if (data.ready) return ok();
      if (data.failed) return no(new Error(data.failed));
      waiting.get(data.id)?.(data.out); waiting.delete(data.id);
    };
    worker.onerror = e => no(new Error(e.message || 'the file did not load'));
  });
  return servers[kind] = { worker, waiting, up };
}
async function serve(kind, job) {
  const mine = servers[kind] || boot(kind), stop = () => { mine.worker.terminate(); if (servers[kind] === mine) delete servers[kind]; };
  try { await mine.up; } catch { stop(); return { failed: 'The practice server did not load. Check your connection, then try again.', log: [] }; }
  if (servers[kind] !== mine) return serve(kind, job); // it was stopped while this job waited for it
  const id = ++seq, { waiting } = mine;
  return new Promise(ok => {
    // Jobs run in order, so the first timer to ring belongs to the one that hangs. The jobs behind it start again on a new server.
    const t = setTimeout(() => {
      stop();
      waiting.get(id)({ codeError: 'The code did not finish within 2 seconds', log: [] }); waiting.delete(id);
      for (const [k, f] of [...waiting]) { waiting.delete(k); f(null); }
    }, 2000);
    waiting.set(id, out => { clearTimeout(t); ok(out || serve(kind, job)); });
    mine.worker.postMessage({ id, job });
  });
}

/* ---------- the page ---------- */
const askBox = (h, a) => `<div class="bi-db"><p class="bi-h">${h}</p><div class="bi-q"><pre class="kc bi-sql"></pre><div class="bi-val"></div></div><p class="bi-key"></p><p class="bi-read" role="status"></p><p class="bi-h">${a}<span class="bi-n"></span></p><div class="bi-ans"></div></div>`;

// The page of a course: its labs, one at a time. The last one is open again next time.
export function breakins(v, { title, labs }) {
  const pick = 'breakin-open';
  const stack = (cls, html) => `<div class="bi-all ${cls}">${labs.map(l => `<div data-of="${l.id}">${html(l)}</div>`).join('')}</div>`;
  v.innerHTML = `<div class="wrap one bi">${tabHead(esc(title), ['Part 1: break in', 'Part 2: repair it', 'Question and notes'])}
<div class="bi-labs"></div><div class="one-b one-t"><div class="bi-p1"></div><div class="bi-p2"></div><div class="bi-learn" data-t="0">${halves('Question', 'Exam notes')}${stack('bi-ask', () => '')}${stack('bi-notes', l => l.end)}</div></div></div>`;
  const tab = pageTabs(v), parts = ['.bi-p1', '.bi-p2'].map(s => v.querySelector(s));
  // The question and the notes of every lab lie on top of each other, row by row, so they stay in place from lab to lab.
  labs.forEach(l => ask(v.querySelector(`.bi-ask [data-of="${l.id}"]`), l.ask));
  const deep = [...v.querySelectorAll('.bi-all details')]; deep.forEach(d => { d.ontoggle = () => deep.forEach(x => { x.open = d.open; }); });
  const byId = id => labs.find(l => l.id === id), row = labRow(v.querySelector('.bi-labs'), [{ t: title, labs: labs.map(l => ({ id: l.id, t: `${l.title}: ${l.short}` })) }], {
    open: id => { store.set(s => { s.labs[pick] = { t: Date.now(), id }; }); open(byId(id)); }, done: id => [...byId(id).tasks.map(t => t.id), 'fix'].every(t => store.get().labs[`${id}:${t}`]),
  }), ticks = () => row.marks();
  let leave = () => { };
  const open = l => {
    leave(); row.show(l.id);
    v.querySelectorAll('[data-of]').forEach(x => { const on = x.dataset.of === l.id; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    tab(0); leave = breakin(parts, l, ticks, tab); ticks();
  };
  open(labs.find(l => l.id === store.get().labs[pick]?.id) || labs[0]);
}

// Draws one lab into its two parts, and returns a function that saves what the reader typed last. changed: runs when a task is
// finished or cleared. tab(n): opens a part.
function breakin([one, two], lab, changed, tab) {
  const { tasks: TASKS, tests: TESTS, fixes: FIXES, start: ORIGINAL } = lab, mem = {}; // mem: what worked in part 1. Part 2 tries exactly this again
  const kind = KINDS[lab.kind], send = (code, form) => serve(lab.kind, { code, form: kind.prepare ? kind.prepare(form, lab) : form, data: lab.data });
  const key = id => `${lab.id}:${id}`, done = id => !!store.get().labs[key(id)], save = id => { if (!done(id)) store.set(s => { s.labs[key(id)] = Date.now(); }); changed(); };
  one.innerHTML = `<div class="fig bi-1 k-${lab.kind}"><div class="bar"><b>Part 1: break in</b><span class="hintx">${esc(lab.by)}</span></div>
<div class="kq-task"><div class="bi-top"><div class="kq-nav" role="tablist" aria-label="Tasks">${TASKS.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="kq-bar"><button class="btn sm" data-a="show">Show answer</button><button class="btn sm" data-a="reset">Start over</button></div></div><div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="bi-2col" data-t="0">${halves('The shop', 'Behind the scenes')}<div class="bi-site">${kind.html(lab)}</div>
${askBox(kind.heads[0], kind.heads[2])}</div>
<div class="kq-msg" role="status"></div></div>`;
  two.innerHTML = `<div class="fig bi-fix k-${lab.kind}"><div class="bar"><b>Part 2: repair it</b><span class="hintx">The shop of part 1 runs this code</span></div>
<div class="kq-task"><div class="kq-q"><p>Change the code until the attacks fail <b>and</b> customers can still work. Pick a repair, or write your own.</p></div></div>
<div class="bi-try" role="group" aria-label="Repairs to try"><b>Repairs to try</b>${FIXES.map(([t], i) => `<button class="chip" data-x="${i}" aria-pressed="false">${t}</button>`).join('')}</div>
<div class="bi-2col bi-3col" data-t="0">${halves('The code', 'Tests', 'Result')}<div><p class="bi-h">The code</p>${editor(`Code of ${lab.file}`)}</div>
<div><p class="bi-h">${kind.attack}</p><div class="bi-t">${TESTS.map((t, i) => `<button data-t="${i}" aria-pressed="false"><span>${esc(t.t)}</span><b></b></button>`).join('')}</div></div>${askBox(kind.heads[1], kind.short || kind.heads[2])}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Run the tests</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="again" disabled>Attack the repaired shop</button></div><div class="kq-msg" role="status"></div></div>`;

  const A = one.firstElementChild, B = two.firstElementChild; halfTabs(A); halfTabs(B);
  const $a = s => A.querySelector(s), $b = s => B.querySelector(s);
  const say = (fig, k, h, t) => { const m = fig.querySelector(':scope>.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  let live = ORIGINAL, cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), turn = 0;

  // What the reader typed and did in every step stays until Start over, also after a reload. The results are worked out again from it.
  const workKey = `${lab.id}-work`, fresh = t => ({ form: { ...kind.empty, ...t.from }, sent: false, out: null, msg: null });
  const old = store.get().labs[workKey], steps = TASKS.map((t, i) => { const st = fresh(t), was = old?.steps?.[i]; for (const k in st.form) if (typeof was?.[k] === 'string') st.form[k] = was[k]; return { ...st, sent: !!was?.sent }; });
  let tested = !!old?.tested, later;
  if (TASKS[old?.cur]) cur = old.cur;
  const keep = () => { clearTimeout(later); later = null; store.set(s => { s.labs[workKey] = { t: Date.now(), cur, steps: steps.map(({ form, sent }) => ({ ...form, sent })), code: code.get(), tested }; }); };
  const keepSoon = () => { clearTimeout(later); later = setTimeout(keep, 400); };

  // Part 1
  const tabs = () => {
    A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    A.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
  };
  const codeOf = t => (live === ORIGINAL && t.code) || live;
  async function preview() {
    const mine = ++turn, { form } = steps[cur], out = await send(codeOf(TASKS[cur]), form);
    if (mine === turn) kind.paint($a('.bi-db'), out, form, lab, true);
  }
  // Shows a step the way the reader left it.
  function show() {
    const st = steps[cur];
    tabs(); site.show(st.form, st.out); say(A, ...(st.msg || ['', 'Your move', TASKS[cur].idle]));
    if (!st.out) return preview();
    turn++; kind.paint($a('.bi-db'), st.out, st.form, lab);
  }
  const change = x => { Object.assign(steps[cur], { form: site.form(), sent: false, out: null }, x); keepSoon(); };
  function comment(o, f, t) {
    if (o.failed || o.codeError) return ['bad', 'The shop is not running', esc(o.failed || o.codeError)];
    return live !== ORIGINAL && kind.held(o, f) ? ['ok', 'Your repair holds', 'The attack failed, because this shop now runs <b>your</b> code from part 2. To attack the old shop again, press Start over in part 2.'] : ['bad', ...lab.hint(o, f, t.id)];
  }
  async function attempt(i, code) {
    const { form } = steps[i], t = TASKS[i], o = await send(code, form), won = !o.failed && !o.codeError && t.won(o, form);
    if (won) mem[t.id] = form;
    return { won, out: o, msg: won ? ['ok', 'Right', typeof t.note === 'function' ? t.note(o) : t.note] : comment(o, form, t) };
  }
  async function go() {
    const i = cur, st = steps[i], mine = ++turn;
    st.form = site.form();
    const { won, out, msg } = await attempt(i, codeOf(TASKS[i]));
    if (mine !== turn && i === cur) return; // the reader typed on
    Object.assign(st, { sent: true, out, msg });
    if (won) save(TASKS[i].id);
    keep(); if (i !== cur) return tabs();
    show(); site.sent?.(out);
  }
  const site = kind.wire($a('.bi-site'), lab, { type() { change(); preview(); }, go, leave() { change(); show(); } });
  A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; show(); keep(); }; });
  $a('[data-a=reset]').onclick = () => {
    steps.forEach((st, i) => Object.assign(st, fresh(TASKS[i]))); TASKS.forEach(t => delete mem[t.id]);
    store.set(s => { for (const t of TASKS) delete s.labs[key(t.id)]; });
    cur = 0; show(); keep(); changed();
  };
  $a('[data-a=show]').onclick = () => { const t = TASKS[cur]; Object.assign(steps[cur], { form: { ...fresh(t).form, ...t.answer }, sent: false, out: null, msg: ['tip', 'One way to do it', `${t.tip} ${kind.press}`] }); keepSoon(); show(); };

  // Part 2
  const code = wireEditor($b('.kq-ed'), colourJs, () => { marks(); stale(); });
  let res = null, pick = 0, run = 0;
  const marks = () => B.querySelectorAll('[data-x]').forEach((b, i) => { const on = FIXES[i][1] === code.get(); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
  const rows = () => {
    B.querySelectorAll('.bi-t button').forEach((b, i) => {
      const ok = res && TESTS[i].ok(res[i]);
      b.className = `${i === pick ? 'on' : ''} ${res ? (ok ? 'ok' : 'bad') : ''}`; b.setAttribute('aria-pressed', i === pick);
      b.querySelector('b').textContent = res ? (res[i].failed ? 'No server' : res[i].codeError ? 'The code stopped' : kind.outcome(res[i])) : `Should ${TESTS[i].bad ? 'fail' : 'work'}`;
    });
    if (res) kind.paint($b('.bi-db'), res[pick], TESTS[pick].f(mem), lab);
    else { $b('.bi-sql').innerHTML = `<i>${kind.idle[0]}</i>`; $b('.bi-val').innerHTML = $b('.bi-key').innerHTML = $b('.bi-n').textContent = $b('.bi-read').textContent = ''; $b('.bi-read').className = 'bi-read'; $b('.bi-ans').innerHTML = `<p>${kind.idle[1]}</p>`; }
  };
  const put = s => { code.set(s); marks(); stale(); };
  const stale = () => { run++; tested = false; keepSoon(); res = null; rows(); $b('[data-a=again]').disabled = true; say(B, '', 'Not tested yet', 'Run the tests to see what this code does.'); };
  async function test() {
    const mine = ++run, text = code.get(), out = [];
    say(B, '', 'Testing', 'The tests run one after the other.');
    for (const t of TESTS) { out.push(await send(text, t.f(mem))); if (mine !== run) return; if (out.at(-1).codeError || out.at(-1).failed) break; }
    while (out.length < TESTS.length) out.push(out.at(-1)); // code that stops once is not tried again
    res = out; if (!out.some(o => o.codeError || o.failed)) live = text; // the shop never runs code that stops
    const stop = out.find(o => o.failed || o.codeError), [k, h, t] = stop
      ? ['bad', stop.failed ? 'The server did not start' : 'This code does not run', stop.failed ? esc(stop.failed) : `${esc(stop.codeError)}. Start over brings the old code back.`]
      : lab.verdict(res, TESTS.map((x, i) => x.ok(res[i])));
    const miss = TESTS.findIndex((x, i) => !x.ok(res[i])); pick = Math.max(0, miss);
    rows(); say(B, k, h, t); $b('[data-a=again]').disabled = k !== 'ok';
    if (k === 'ok') save('fix');
    tested = true; keep();
  }
  B.querySelectorAll('[data-x]').forEach((b, i) => { b.onclick = () => put(FIXES[i][1]); });
  B.querySelectorAll('.bi-t button').forEach((b, i) => { b.onclick = () => { pick = i; rows(); }; });
  $b('[data-a=check]').onclick = test;
  $b('[data-a=show]').onclick = () => { put(FIXES[lab.answer][1]); say(B, 'tip', 'One way to do it', lab.answerTip); };
  $b('[data-a=reset]').onclick = () => { live = ORIGINAL; pick = 0; put(ORIGINAL); store.set(s => { delete s.labs[key('fix')]; }); changed(); };
  $b('[data-a=again]').onclick = () => {
    const t = TASKS[cur]; Object.assign(steps[cur], { form: mem[t.id] || { ...fresh(t).form, ...t.answer }, out: null }); show(); go(); tab(0);
  };
  // At the start: what was there last time, or the first step.
  const again = tested, left = old?.code;
  put(typeof left === 'string' ? left : ORIGINAL); clearTimeout(later); later = null; tested = again;
  (async () => {
    for (const [i, st] of steps.entries()) if (st.sent) { const { out, msg } = await attempt(i, TASKS[i].code || ORIGINAL); if (st.sent && !st.out) Object.assign(st, { out, msg }); }
    if (!A.isConnected) return;
    show(); if (again && code.get() === left) test();
  })();
  site.show(steps[cur].form); tabs(); $a('.bi-sql').innerHTML = '<i>Starting the server…</i>'; say(A, '', 'Your move', TASKS[cur].idle);
  return () => { if (later) keep(); };
}
