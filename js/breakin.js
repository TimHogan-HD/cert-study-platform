// A break-in lab: a made-up website that can really be broken into, and really be repaired. A course's practice page passes it
// one lab (certs/secplus/breakin.js). js/breakin-worker.js runs the site's code against a real SQLite database inside the
// reader's tab. This file draws the site, shows what the database receives, and judges by what happened, never by what was typed.
//
// lab: { id: prefix for finished tasks, title, lead, by: who asked for the test, site, url, file,
//   db: { create: SQL, insert: SQL, rows: [[value, or { hash: password }]] },
//   plain: what the query asks, in plain words, inside(user): what the visitor can do once signed in,
//   tasks: [{ id, t: short name, q: task, idle: first hint, answer: [text for the email field], tip: why it works, won(out, form), note: text or (out) => text }],
//   hint(out, form): [heading, text] after a try that did not solve it,
//   start: the code with the hole, fixes: [[name, code]], answer: index of the right fix, answerTip,
//   tests: [{ t, f(mem): form, ok(out), bad: true when it should be turned away }], where mem[task id] is the text that solved a task,
//   verdict(outs, ok): [ok, tip or bad, heading, text], ask: a question for js/teach.js, end: HTML below }
// out: { user } or { text } or { dbError } or { codeError }, and log: [{ sql, values, rows, error, glued: the input is a part of the
//   command, at: where the email stands in it, or -1 }].
// The code gets form.email, form.password, db.get(sql, values), hash(text) and signIn(user). Everything but names is HTML.
import { store } from './store.js';
import { ask } from './teach.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- the server ---------- */
let worker, up, seq = 0;
const waiting = new Map();
function boot() {
  worker = new Worker(new URL('./breakin-worker.js', import.meta.url));
  up = new Promise((ok, no) => {
    worker.onmessage = ({ data }) => {
      if (data.ready) return ok();
      if (data.failed) return no(new Error(data.failed));
      waiting.get(data.id)?.(data.out); waiting.delete(data.id);
    };
    worker.onerror = e => no(new Error(e.message || 'the file did not load'));
  });
}
async function serve(db, code, form) {
  if (!worker) boot();
  try { await up; } catch { worker?.terminate(); worker = null; return { failed: 'The practice database did not load. Check your connection, then try again.', log: [] }; }
  const id = ++seq, mine = worker;
  return new Promise(ok => {
    // Jobs run in order, so the first timer to ring belongs to the one that hangs. The jobs behind it start again on a new server.
    const t = setTimeout(() => {
      mine.terminate(); if (mine === worker) worker = null;
      waiting.get(id)({ codeError: 'The code did not finish within 2 seconds', log: [] }); waiting.delete(id);
      for (const [k, f] of [...waiting]) { waiting.delete(k); f(null); }
    }, 2000);
    waiting.set(id, out => { clearTimeout(t); ok(out || serve(db, code, form)); });
    mine.postMessage({ id, job: { code, form, db } });
  });
}

/* ---------- SQL in colour ---------- */
const WORDS = /^(select|from|where|and|or|not|union|all|like|is|null|in|between|limit|order|by|insert|into|values|update|set|delete|drop|table|true|false|exists|as)$/i;
// Cuts a query into [class, text, start]: s text in quotes, n comment, o command word, d number, e a quote that never closes, '' the rest.
function cut(sql) {
  const out = [], re = /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:[^']|'')*'|'[\s\S]*$|[A-Za-z_]\w*|\d+|\s+|[^\s\w']/g;
  for (let m; (m = re.exec(sql));) {
    const t = m[0];
    out.push([/^(--|\/\*)/.test(t) ? 'n' : t[0] === "'" ? (/^'(?:[^']|'')*'$/.test(t) ? 's' : 'e') : WORDS.test(t) ? 'o' : /^\d/.test(t) ? 'd' : '', t, m.index]);
  }
  return out;
}
function paintSql(sql, input, a) {
  const b = a + (input || '').length;
  let pre = '', mine = '', post = '';
  for (const [c, t, i] of cut(sql)) {
    const put = x => (x ? `<i class="${c}">${esc(x)}</i>` : ''), clamp = n => Math.min(t.length, Math.max(0, n - i));
    const p = a < 0 ? t.length : clamp(a), q = a < 0 ? t.length : clamp(b);
    pre += put(t.slice(0, p)); mine += put(t.slice(p, q)); post += put(t.slice(q));
  }
  return pre + (mine && `<u class="me">${mine}</u>`) + post;
}
// What the database makes of the reader's text.
function reading(q, input, plain) {
  if (!q) return ['', 'The code stopped before it asked the database.'];
  const a = q.at;
  if (!input) return ['', plain];
  if (a < 0) return q.values?.includes(input) ? ['ok', 'The query was fixed before your text arrived. Your text is only a value.'] : ['', 'The code changed your text before it used it.'];
  const all = cut(q.sql);
  if (all.some(([c]) => c === 'e')) return ['bad', 'A quote never closes. The database can\'t read this.'];
  const whole = all.find(([c, t, i]) => c === 's' && i < a && i + t.length > a + input.length);
  return whole ? ['ok', 'Your text stands between two quotes. It is only text.'] : ['bad', 'Your text ended the quotes. The rest of it is now part of the command.'];
}
function paintAsk(box, out, input, plain, live) {
  const q = out.log?.at(-1), [k, t] = out.failed ? ['bad', out.failed] : out.codeError ? ['bad', out.codeError] : reading(q, input, plain);
  box.querySelector('.bi-sql').innerHTML = q ? paintSql(q.sql, input, input ? q.at : -1) : '<i>No query</i>';
  // Says what the marks in the query mean, and only those that are there.
  box.querySelector('.bi-key').innerHTML = q ? [box.querySelector('.bi-sql .me') && '<span><u class="me">outlined</u> = typed by you</span>', box.querySelector('.bi-sql .n') && '<span><s>crossed out</s> = ignored</span>'].filter(Boolean).join(' ') : '';
  const vals = box.querySelector('.bi-val');
  vals.innerHTML = q?.values ? `<b>Sent separately</b>${q.values.map((v, i) => `<span><small>${i + 1}</small><code>${esc(v) || '(empty)'}</code></span>`).join('')}` : '';
  const r = box.querySelector('.bi-read'); r.className = `bi-read ${k}`; r.textContent = t;
  const ans = box.querySelector('.bi-ans');
  if (live || !q) ans.innerHTML = '<p>Nothing sent yet.</p>';
  else if (q.error) ans.innerHTML = `<p class="bad">Error: ${esc(q.error)}</p>`;
  else if (!q.rows.length) ans.innerHTML = '<p>Nobody fits.</p>';
  else ans.innerHTML = `<ol>${q.rows.map((x, i) => `<li${!i && out.user ? ' class="on"' : ''}>${esc(x.name ?? Object.values(x)[0])}${!i && x.role ? `<small>${esc(x.role)}</small>` : ''}</li>`).join('')}${q.rows.length > 1 ? `<li class="more">and ${q.rows.length - 1} more</li>` : ''}</ol>`;
  box.querySelector('.bi-n').textContent = live || !q?.rows.length ? '' : `${q.rows.length} ${q.rows.length > 1 ? `fit${out.user ? ', the first gets in' : ''}` : 'fits'}`;
}
const askBox = h => `<div class="bi-db"><p class="bi-h">${h}</p><div class="bi-q"><pre class="kc bi-sql"></pre><div class="bi-val"></div></div><p class="bi-key"></p><p class="bi-read" role="status"></p><p class="bi-h">Its answer<span class="bi-n"></span></p><div class="bi-ans"></div></div>`;

const outcome = o => (o.failed ? 'No database' : o.codeError ? 'The code stopped' : o.dbError ? 'Database error' : o.user ? `In as ${o.user.name || 'somebody'}` : 'Turned away');
// The small signs of a browser window.
const svg = d => `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { page: svg('M3 3.5h4a1.5 1.5 0 0 1 1 .5 1.5 1.5 0 0 1 1-.5h4v9H9a1.5 1.5 0 0 0-1 .5 1.5 1.5 0 0 0-1-.5H3zM8 4v9'), close: svg('M4.5 4.5l7 7M11.5 4.5l-7 7'), plus: svg('M8 3.5v9M3.5 8h9'), min: svg('M4 8h8'), max: svg('M4.5 4.5h7v7h-7z'), back: svg('M13 8H3.5M7.5 4L3.5 8l4 4'), next: svg('M3 8h9.5M8.5 4l4 4-4 4'), reload: svg('M12.5 8a4.5 4.5 0 1 1-1.4-3.2L12.5 6M12.5 3v3h-3'), lock: svg('M4.5 7.5h7v5h-7zM6 7.5V5.5a2 2 0 0 1 4 0v2') };

/* ---------- the page ---------- */
export function breakin(v, lab) {
  const { tasks: TASKS, tests: TESTS, fixes: FIXES, start: ORIGINAL } = lab, mem = {}; // mem: the texts that worked in part 1. Part 2 tries exactly these again
  const send = (code, form) => serve(lab.db, code, form);
  const key = id => `${lab.id}:${id}`, done = id => !!store.get().labs[key(id)], save = id => { if (!done(id)) store.set(s => { s.labs[key(id)] = Date.now(); }); };
  const nav = (tasks, label) => `<div class="kq-nav" role="tablist" aria-label="${label}">${tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div>`;
  v.innerHTML = `<div class="wrap bi" style="max-width:1060px"><div class="head"><h1>${esc(lab.title)}</h1><p class="lead">${lab.lead}</p></div>
<div class="fig bi-1"><div class="bar"><b>Part 1: break in</b><span class="hintx">${esc(lab.by)}</span></div>
<div class="kq-task"><div class="bi-top">${nav(TASKS, 'Tasks')}<div class="kq-bar"><button class="btn sm" data-a="show">Show answer</button><button class="btn sm" data-a="reset">Start over</button></div></div><div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="bi-2col"><div><p class="bi-h">What you see</p><div class="bi-web"><div class="bi-tabs" aria-hidden="true"><span>${ICON.page}<em>${esc(lab.site)}</em>${ICON.close}</span>${ICON.plus}<i></i>${ICON.min}${ICON.max}${ICON.close}</div><div class="bi-url"><span aria-hidden="true">${ICON.back}${ICON.next}${ICON.reload}</span><b>${ICON.lock}<em>${esc(lab.url)}</em></b></div>
<div class="dstk bi-pg"><div data-pg="in"><b class="bi-logo">${esc(lab.site)}</b>
<label>Email<input data-f="email" type="text" inputmode="email" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"></label>
<label>Password<input data-f="password" class="bi-pw" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" value="guess123"></label>
<div class="bi-go"><button class="btn pri" data-a="check">Sign in</button><p class="bi-say" role="status"></p></div></div>
<div data-pg="out"><b class="bi-logo">${esc(lab.site)}</b><p class="bi-hi"></p><p class="bi-can"></p><button class="btn" data-a="leave">Sign out</button></div></div></div></div>
${askBox('Behind the scenes: what the database receives')}</div>
<div class="kq-msg" role="status"></div></div>

<div class="fig bi-fix"><div class="bar"><b>Part 2: repair it</b><span class="hintx">The shop above runs this code</span></div>
<div class="kq-task"><div class="kq-q"><p>Change the code until the attacks fail <b>and</b> the customers still get in. Try a repair below, or write your own.</p></div></div>
<div class="bi-try" role="group" aria-label="Repairs to try"><b>Repairs to try</b>${FIXES.map(([t], i) => `<button class="chip" data-x="${i}" aria-pressed="false">${t}</button>`).join('')}</div>
<div class="bi-2col bi-3col"><div><p class="bi-h">The code</p><div class="kq-ed"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="Code of ${esc(lab.file)}"></textarea></div></div>
<div><p class="bi-h">Sign-ins to test</p><div class="bi-t">${TESTS.map((t, i) => `<button data-t="${i}" aria-pressed="false"><span>${esc(t.t)}</span><b></b></button>`).join('')}</div></div>${askBox('What the database receives')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Run the tests</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="again" disabled>Attack the repaired shop</button></div><div class="kq-msg" role="status"></div></div>
<div data-ask></div>
${lab.end}</div>`;
  ask(v.querySelector('[data-ask]'), lab.ask);

  const A = v.querySelector('.bi-1'), B = v.querySelector('.bi-fix'), $a = s => A.querySelector(s), $b = s => B.querySelector(s);
  const say = (fig, k, h, t) => { const m = fig.querySelector(':scope>.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  let live = ORIGINAL, cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), turn = 0;

  // What the reader typed and did in every step stays until Start over, also after a reload. The results are worked out again from it.
  const workKey = `${lab.id}-work`, fresh = () => ({ email: '', password: 'guess123', sent: false, out: null, msg: null });
  const old = store.get().labs[workKey], steps = TASKS.map((t, i) => ({ ...fresh(), ...old?.steps?.[i] }));
  let tested = !!old?.tested, later;
  if (TASKS[old?.cur]) cur = old.cur;
  const keep = () => { clearTimeout(later); later = null; store.set(s => { s.labs[workKey] = { t: Date.now(), cur, steps: steps.map(({ email, password, sent }) => ({ email, password, sent })), code: code.value, tested }; }); };
  const keepSoon = () => { clearTimeout(later); later = setTimeout(keep, 400); };

  // Part 1
  const email = $a('[data-f=email]'), pw = $a('[data-f=password]'), form = () => ({ email: email.value, password: pw.value });
  const page = (k) => A.querySelectorAll('[data-pg]').forEach(x => { const on = x.dataset.pg === k; x.classList.toggle('on', on); x.inert = !on; });
  const tabs = () => {
    A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    A.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
  };
  const site = (t, k = '') => { const s = $a('.bi-say'); s.className = `bi-say ${k}`; s.textContent = t; };
  async function preview() {
    const mine = ++turn, f = form(), out = await send(live, f);
    if (mine === turn) paintAsk(A, out, f.email, lab.plain, true);
  }
  // Shows a step the way the reader left it.
  function show() {
    const st = steps[cur], o = st.out;
    tabs(); email.value = st.email; pw.value = st.password;
    say(A, ...(st.msg || ['', 'Your move', TASKS[cur].idle]));
    page(o?.user ? 'out' : 'in'); site('');
    if (!o) return preview();
    turn++; paintAsk(A, o, st.email, lab.plain);
    if (o.user) { $a('.bi-hi').textContent = `Welcome, ${o.user.name}`; $a('.bi-can').textContent = lab.inside(o.user); }
    else site(o.dbError ? `Database error: ${o.dbError}` : o.failed || o.codeError ? 'The shop is closed' : o.text || 'Nothing happened', 'bad');
  }
  const change = x => { Object.assign(steps[cur], form(), { sent: false, out: null }, x); keepSoon(); };
  function comment(o, f) {
    if (o.failed || o.codeError) return ['bad', 'The shop is not running', esc(o.failed || o.codeError)];
    const safe = live !== ORIGINAL && !o.user && !o.dbError && o.log.at(-1)?.values && f.email.includes("'");
    return safe ? ['ok', 'Your repair holds', 'The attack failed, because this shop now runs <b>your</b> code from part 2. To attack the old shop again, press Start over in part 2.'] : ['bad', ...lab.hint(o, f)];
  }
  async function attempt(i, code) {
    const st = steps[i], t = TASKS[i], f = { email: st.email, password: st.password }, o = await send(code, f), won = t.won(o, f);
    if (won) mem[t.id] = f.email;
    return { won, out: o, msg: won ? ['ok', 'Right', typeof t.note === 'function' ? t.note(o) : t.note] : comment(o, f) };
  }
  async function signIn() {
    const i = cur, st = steps[i], mine = ++turn;
    Object.assign(st, form());
    const { won, out, msg } = await attempt(i, live);
    if (mine !== turn && i === cur) return; // the reader typed on
    Object.assign(st, { sent: true, out, msg });
    if (won) save(TASKS[i].id);
    keep(); if (i !== cur) return tabs();
    show(); if (out.user) $a('[data-a=leave]').focus({ preventScroll: true });
  }
  for (const i of [email, pw]) { i.oninput = () => { site(''); change(); preview(); }; i.onkeydown = e => { if (e.key === 'Enter') signIn(); }; }
  A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; show(); keep(); }; });
  $a('[data-a=check]').onclick = signIn;
  $a('[data-a=leave]').onclick = () => { change(); show(); };
  $a('[data-a=reset]').onclick = () => {
    steps.forEach(st => Object.assign(st, fresh())); TASKS.forEach(t => delete mem[t.id]);
    store.set(s => { for (const t of TASKS) delete s.labs[key(t.id)]; });
    cur = 0; show(); keep();
  };
  $a('[data-a=show]').onclick = () => { email.value = TASKS[cur].answer[0]; change({ msg: ['tip', 'One way to do it', `${TASKS[cur].tip} Now press Sign in.`] }); show(); };

  // Part 2
  const code = $b('textarea'), pre = $b('.kq-ed pre');
  let res = null, pick = 0;
  const colour = s => esc(s).replace(/(\/\/[^\n]*)|(&quot;.*?&quot;)|\b(const|let|if|return|try|catch)\b/g, (m, c, q, w) => `<i class="${c ? 'n' : q ? 's' : 'o'}">${m}</i>`);
  const typed = () => {
    pre.innerHTML = `${colour(code.value)}\n`;
    B.querySelectorAll('[data-x]').forEach((b, i) => { const on = FIXES[i][1] === code.value; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
  };
  const rows = () => {
    B.querySelectorAll('[data-t]').forEach((b, i) => {
      const ok = res && TESTS[i].ok(res[i]);
      b.className = `${i === pick ? 'on' : ''} ${res ? (ok ? 'ok' : 'bad') : ''}`; b.setAttribute('aria-pressed', i === pick);
      b.querySelector('b').textContent = res ? outcome(res[i]) : `Should ${TESTS[i].bad ? 'fail' : 'work'}`;
    });
    if (res) paintAsk($b('.bi-db'), res[pick], TESTS[pick].f(mem).email, lab.plain);
    else { $b('.bi-sql').innerHTML = '<i>Run the tests, then tap one to see its query.</i>'; $b('.bi-val').innerHTML = $b('.bi-key').innerHTML = $b('.bi-n').textContent = $b('.bi-read').textContent = ''; $b('.bi-read').className = 'bi-read'; $b('.bi-ans').innerHTML = '<p>Nothing sent yet.</p>'; }
  };
  const put = s => { code.value = s; code.scrollTop = pre.scrollTop = 0; typed(); stale(); };
  let run = 0;
  const stale = () => { run++; tested = false; keepSoon(); res = null; rows(); $b('[data-a=again]').disabled = true; say(B, '', 'Not tested yet', 'Run the tests to see what this code does.'); };
  async function test() {
    const mine = ++run, text = code.value, out = [];
    say(B, '', 'Testing', 'The sign-ins run one after the other.');
    for (const t of TESTS) { out.push(await send(text, t.f(mem))); if (mine !== run) return; if (out.at(-1).codeError || out.at(-1).failed) break; }
    while (out.length < TESTS.length) out.push(out.at(-1)); // code that stops once is not tried again
    res = out; if (!out.some(o => o.codeError || o.failed)) live = text; // the shop never runs code that stops
    const stop = out.find(o => o.failed || o.codeError), [k, h, t] = stop
      ? ['bad', stop.failed ? 'The database did not start' : 'This code does not run', stop.failed ? esc(stop.failed) : `${esc(stop.codeError)}. Start over brings the old code back.`]
      : lab.verdict(res, TESTS.map((x, i) => x.ok(res[i])));
    const miss = TESTS.findIndex((x, i) => !x.ok(res[i])); pick = Math.max(0, miss);
    rows(); say(B, k, h, t); $b('[data-a=again]').disabled = k !== 'ok';
    if (k === 'ok') save('fix');
    tested = true; keep();
  }
  code.oninput = () => { typed(); stale(); };
  code.onscroll = () => { pre.scrollTop = code.scrollTop; };
  B.querySelectorAll('[data-x]').forEach((b, i) => { b.onclick = () => put(FIXES[i][1]); });
  B.querySelectorAll('[data-t]').forEach((b, i) => { b.onclick = () => { pick = i; rows(); }; });
  $b('[data-a=check]').onclick = test;
  $b('[data-a=show]').onclick = () => { put(FIXES[lab.answer][1]); say(B, 'tip', 'One way to do it', lab.answerTip); };
  $b('[data-a=reset]').onclick = () => { live = ORIGINAL; pick = 0; put(ORIGINAL); store.set(s => { delete s.labs[key('fix')]; }); };
  $b('[data-a=again]').onclick = () => {
    page('in'); email.value = mem[TASKS[cur].id] || TASKS[cur].answer[0]; signIn();
    A.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  // At the start: what was there last time, or the first step.
  const again = tested, left = old?.code;
  put(typeof left === 'string' ? left : ORIGINAL); clearTimeout(later);
  (async () => {
    for (const [i, st] of steps.entries()) if (st.sent) { const { out, msg } = await attempt(i, ORIGINAL); if (st.sent && !st.out) Object.assign(st, { out, msg }); }
    if (!v.contains(A)) return;
    show(); if (again && code.value === left) test();
  })();
  tabs(); $a('.bi-sql').innerHTML = '<i>Starting the database…</i>'; say(A, '', 'Your move', TASKS[cur].idle);
}
