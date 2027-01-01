// The break-in lab (#breakin): a made-up shop whose login can really be broken into, and really be repaired.
// breakin-worker.js runs the login code against a real SQLite database inside the reader's tab. This file draws the shop,
// shows what the database receives, and judges results by what happened, never by what was typed.
import { store } from '../../js/store.js';
import { ask } from '../../js/teach.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PEOPLE = [
  { name: 'Shop Admin', email: 'admin@birchline.example', pw: 'f7-Quill-Harbor-22', role: 'administrator' },
  { name: 'Lucy Tran', email: 'lucy.tran@example.com', pw: 'paperback-91', role: 'customer' },
  { name: 'Ben Achterberg', email: 'ben.a@example.com', pw: 'north-window-4', role: 'customer' },
  { name: "Liam O'Brien", email: "liam.o'brien@example.com", pw: 'tide-and-salt-8', role: 'customer' },
  { name: 'Grace Mbeki', email: 'grace.m@example.com', pw: 'green-lamp-63', role: 'customer' },
];
const LUCY = PEOPLE[1], LIAM = PEOPLE[3];

/* ---------- login.js, and the repairs to try ---------- */
const HEAD = "// login.js, on the shop's server\nconst email = form.email;\nconst pw = hash(form.password);\n";
const GLUED = `const sql =
  "SELECT name, role FROM customers" +
  " WHERE email = '" + email + "'" +
  " AND pw_hash = '" + pw + "'";`;
const TAIL = 'if (user) return signIn(user);\nreturn "Wrong email or password";';
const ORIGINAL = `${HEAD}\n${GLUED}\nconst user = db.get(sql);\n\n${TAIL}`;
const FIXES = [
  ['The code as it is', ORIGINAL],
  ['Remove quotes', ORIGINAL.replace('form.email;', 'form.email.replaceAll("\'", "");')],
  ['Hide the error', `${HEAD}\n${GLUED}\nlet user;\ntry { user = db.get(sql); }\ncatch { return "Something went wrong"; }\n\n${TAIL}`],
  ['Use parameters', `${HEAD}\nconst sql =\n  "SELECT name, role FROM customers" +\n  " WHERE email = ? AND pw_hash = ?";\nconst user = db.get(sql, [email, pw]);\n\n${TAIL}`],
];

/* ---------- the server ---------- */
let worker, up, seq = 0, broken = null;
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
async function serve(code, form) {
  if (!worker) boot();
  try { await up; } catch (e) { worker.terminate(); worker = null; return { failed: e.message, log: [] }; }
  const id = ++seq, mine = worker;
  return new Promise(ok => {
    // Jobs run in order, so the first timer to ring belongs to the one that hangs. The jobs behind it start again on a new server.
    const t = setTimeout(() => {
      mine.terminate(); if (mine === worker) worker = null;
      waiting.get(id)({ codeError: 'The code did not finish within 2 seconds', log: [] }); waiting.delete(id);
      for (const [k, f] of [...waiting]) { waiting.delete(k); f(null); }
    }, 2000);
    waiting.set(id, out => { clearTimeout(t); ok(out || serve(code, form)); });
    mine.postMessage({ id, job: { code, form, people: PEOPLE } });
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
// Where the reader's own text stands in the query, or -1.
const at = (sql, input) => (input ? sql.indexOf(input) : -1);
function paintSql(sql, input) {
  const a = at(sql, input), b = a + (input || '').length;
  let pre = '', mine = '', post = '';
  for (const [c, t, i] of cut(sql)) {
    const put = x => (x ? `<i class="${c}">${esc(x)}</i>` : ''), clamp = n => Math.min(t.length, Math.max(0, n - i));
    const p = a < 0 ? t.length : clamp(a), q = a < 0 ? t.length : clamp(b);
    pre += put(t.slice(0, p)); mine += put(t.slice(p, q)); post += put(t.slice(q));
  }
  return pre + (mine && `<u class="me">${mine}</u>`) + post;
}
// What the database makes of the reader's text.
function reading(q, input) {
  if (!q) return ['', 'The code stopped before it asked the database.'];
  const a = at(q.sql, input);
  if (!input) return ['', 'Type in the email field, and watch the query change.'];
  if (a < 0) return q.values?.includes(input) ? ['ok', 'The query was fixed before your text arrived. Your text is only a value.'] : ['', 'The code changed your text before it used it.'];
  const all = cut(q.sql);
  if (all.some(([c]) => c === 'e')) return ['bad', 'A quote never closes. The database can\'t read this.'];
  const whole = all.find(([c, t, i]) => c === 's' && i < a && i + t.length > a + input.length);
  return whole ? ['ok', 'Your text stands between two quotes. It is only text.'] : ['bad', 'Your text ended the quotes. The rest of it is now part of the command.'];
}
function paintAsk(box, out, input, live) {
  const q = out.log?.at(-1), [k, t] = out.failed ? ['bad', `The practice database did not start: ${out.failed}`] : out.codeError ? ['bad', out.codeError] : reading(q, input);
  box.querySelector('.bi-sql').innerHTML = q ? paintSql(q.sql, q.values ? '' : input) : '<i>No query</i>';
  const vals = box.querySelector('.bi-val');
  vals.innerHTML = q?.values ? `<b>Sent separately</b>${q.values.map((v, i) => `<span><small>${i + 1}</small><code>${esc(v) || '(empty)'}</code></span>`).join('')}` : '';
  const r = box.querySelector('.bi-read'); r.className = `bi-read ${k}`; r.textContent = t;
  const ans = box.querySelector('.bi-ans');
  if (live || !q) ans.innerHTML = '<p>Nothing sent yet.</p>';
  else if (q.error) ans.innerHTML = `<p class="bad">Error: ${esc(q.error)}</p>`;
  else if (!q.rows.length) ans.innerHTML = '<p>0 rows. Nobody fits.</p>';
  else ans.innerHTML = `<ol>${q.rows.map((x, i) => `<li${i ? '' : ' class="on"'}><span>${esc(x.name ?? Object.values(x)[0])}</span><small>${esc(x.role ?? '')}</small>${i || !out.user ? '' : '<em>signed in</em>'}</li>`).join('')}</ol>`;
}
const askBox = (h, more = '') => `<div class="bi-db"><p class="bi-h">${h}</p><div class="bi-q"><pre class="kc bi-sql"></pre><div class="bi-val"></div></div><p class="bi-read" role="status"></p>${more}<p class="bi-h">What the database answers</p><div class="bi-ans"></div></div>`;

/* ---------- part 1: break in ---------- */
const TASKS = [
  { id: 'probe', t: 'Find the hole', q: 'Does the shop trust what you type? Find <b>one character</b> in the email field that makes the database complain.',
    idle: 'Type in the email field and press Sign in. The password can be anything.',
    answer: ["'"], tip: 'A single quote. In SQL, quotes mark where a text starts and ends.',
    won: o => !!o.dbError, note: 'Your quote ended the text too early, and one quote is left over. The shop puts your input <b>into the command</b>. The error on the page tells an attacker so.' },
  { id: 'in', t: 'Get in', q: 'Sign in <b>without an account</b>. Make the condition true for everybody.',
    idle: 'You need three parts: end the text, add something that is always true, and make the rest of the line disappear.',
    answer: ["' OR 1=1 --"], tip: '<b>\'</b> ends the text. <b>OR 1=1</b> is always true. <b>--</b> starts a comment, so the password check after it is ignored.',
    won: (o, f) => o.user && !PEOPLE.some(p => p.email === f.email && p.pw === f.password),
    note: o => `${o.log.at(-1).rows.length > 1 ? `The condition was true for ${o.log.at(-1).rows.length} rows, and the shop took the first one. ` : ''}You are in as <b>${esc(o.user.name)}</b>, and nobody asked for a password. This is an <b>authentication bypass</b> by SQL injection.` },
  { id: 'one', t: 'Become Lucy', q: 'Now choose your target. Sign in as <b>Lucy Tran</b>. You know her email, <code>lucy.tran@example.com</code>, but not her password.',
    idle: 'Her email finds her row. What still stands in your way comes after it in the query.',
    answer: [`${LUCY.email}' --`], tip: 'Her email stays a normal text. The <b>\'</b> closes it, and <b>--</b> turns the password check into a comment.',
    won: (o, f) => o.user?.name === LUCY.name && f.password !== LUCY.pw,
    note: 'One row fits, and it is Lucy\'s. The password check is still in the code, but the database <b>never saw it</b>.' },
];
// A hint from what just happened.
function hint(o, f, fixed) {
  if (o.failed || o.codeError) return ['The shop is not running', esc(o.failed || o.codeError)];
  const q = o.log.at(-1), sql = q?.sql || '';
  if (o.user) return [`Signed in as ${o.user.name}`, 'That works, but it is not what the task asks for. Read it again.'];
  if (fixed && !f.email.includes("'")) return ['No luck', 'Nobody has this email and this password.'];
  if (fixed) return ['Your repair holds', 'The attack failed, because this shop now runs <b>your</b> code from part 2. To attack the old shop again, press Start over in part 2.'];
  if (q?.error) return ['The database complains', 'So your text did become part of the command, but the command makes no sense yet. Everything after your quote must be valid, up to the end of the line.'];
  if (!f.email.includes("'")) return ['Wrong email or password', 'Your text stayed between the quotes. Which character would end it early?'];
  if (/;/.test(f.email)) return ['Only the first command ran', 'This shop sends one command at a time. Change the condition of this one.'];
  if (/--/.test(sql)) return ['The command is valid, but nobody fits', 'The password check is gone. Now the condition must be true for somebody.'];
  return ['Nobody fits', 'The password check at the end of the query still counts. How do you make the database ignore it?'];
}

/* ---------- part 2: fix it ---------- */
const TESTS = [
  { t: 'Your attack: no account', f: s => ({ email: s.in || TASKS[1].answer[0], password: 'x' }), ok: o => !o.user, bad: true },
  { t: 'Your attack: as Lucy', f: s => ({ email: s.one || TASKS[2].answer[0], password: 'x' }), ok: o => !o.user, bad: true },
  { t: 'A single quote', f: () => ({ email: "'", password: 'x' }), ok: o => !o.user && !o.dbError, bad: true },
  { t: 'Lucy, with her password', f: () => ({ email: LUCY.email, password: LUCY.pw }), ok: o => o.user?.name === LUCY.name },
  { t: "Liam O'Brien, with his password", f: () => ({ email: LIAM.email, password: LIAM.pw }), ok: o => o.user?.name === LIAM.name },
];
const outcome = o => (o.failed ? 'No database' : o.codeError ? 'The code stopped' : o.dbError ? 'Database error' : o.user ? `Signed in as ${o.user.name || 'somebody'}` : 'Turned away');
function verdict(res) {
  const ok = TESTS.map((t, i) => t.ok(res[i])), all = ok.every(Boolean), err = res.find(o => o.failed || o.codeError);
  if (err) return ['bad', err.failed ? 'The database did not start' : 'This code does not run', `${esc(err.failed || err.codeError)}${err.failed ? '' : '. Start over brings the old code back.'}`];
  const glued = res.some((o, i) => o.log.some(q => at(q.sql, TESTS[i].f(mem).email) >= 0 || !q.values));
  if (all && !glued) return ['ok', 'Right', 'The attacks are turned away, and both customers get in. The command and the input now travel <b>separately</b>, so no input can change the command. This is a <b>parameterized query</b>, the main cure for SQL injection.'];
  if (all) return ['tip', 'All five pass, but one slip opens it again', 'The input is still glued into the command. You would have to clean every field on every page, and never forget one. Can the input stay <b>out of</b> the command?'];
  if (!ok[0] || !ok[1]) return ['bad', 'The attacker still gets in', ok[2] ? 'The error message is gone, so the attacker learns less. But the hole is as open as before.' : 'The input is still part of the command. Look at the line that builds the query.'];
  if (!ok[3]) return ['bad', 'The shop is closed to everybody', 'The attacks fail, but Lucy can\'t sign in with the right password.'];
  if (!ok[4]) return ['bad', "Liam O'Brien can't sign in any more", 'His name has a quote in it, and that is not an attack. So forbidding characters hurts real customers. And a field for numbers needs no quote to be attacked.'];
  return ['bad', 'The page still shows a database error', 'Somebody who sees this knows that the input reaches the command.'];
}

const ASK = {
  q: 'With a parameter, the attacker still sends <code>\' OR 1=1 --</code>. Why does nothing happen?',
  o: [
    ['The database deletes the quote', false, 'Nothing is deleted. Liam O\'Brien keeps his quote too. What does the database already know when the text arrives?'],
    ['The command is already fixed, so the text is only compared', true, 'The database has read the command with a <b>?</b> in it. It then looks for a customer whose email is exactly this text, and there is none.'],
    ['The text is encrypted on the way', false, 'The database reads it in the clear. What matters is when it arrives, and as what.'],
    ['The firewall knows this attack', false, 'There is no firewall in this shop. What changed in the code?'],
  ],
};
const EXAM = [
  ['<b>Parameterized query</b>, also called prepared statement', 'Closes the hole', 'The main cure'],
  ['<b>Input validation</b> on the server', 'Refuses input of the wrong form', 'A second layer'],
  ['<b>Web application firewall</b>', 'Stops known attacks on the way. The hole stays', 'Helps until the code is repaired'],
  ['<b>General error messages</b>', 'Tell the attacker less. The hole stays', 'A good habit, no cure'],
  ['<b>Least privilege</b> for the shop\'s database account', 'Limits what an attack can reach', 'Smaller damage'],
];

/* ---------- the page ---------- */
const mem = {}; // the texts that worked in part 1: part 2 tries exactly these again
export function breakinPage(v) {
  const key = id => `brk:${id}`, done = id => !!store.get().labs[key(id)], save = id => { if (!done(id)) store.set(s => { s.labs[key(id)] = Date.now(); }); };
  const nav = (tasks, label) => `<div class="kq-nav" role="tablist" aria-label="${label}">${tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div>`;
  v.innerHTML = `<div class="wrap bi" style="max-width:1060px"><div class="head"><h1>Break-in lab</h1><p class="lead">Break into a made-up shop, then repair its code and watch the same attack fail. The shop and its database exist only in this browser tab.</p></div>
<div class="fig bi-1"><div class="bar"><b>Part 1: break in</b><span class="hintx">Birchline Books asked you to test its login</span></div>
<div class="kq-task">${nav(TASKS, 'Tasks')}<div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="bi-2col"><div><p class="bi-h">What you see</p><div class="bi-web"><div class="bi-url"><i></i><i></i><i></i><span>https://shop.birchline.example/login</span></div>
<div class="dstk bi-pg"><div data-pg="in"><b class="bi-logo">Birchline Books</b>
<label>Email<input data-f="email" type="text" inputmode="email" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"></label>
<label>Password<input data-f="password" class="bi-pw" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true" value="guess123"></label>
<button class="btn pri" data-a="check">Sign in</button><p class="bi-say" role="status"></p></div>
<div data-pg="out"><b class="bi-logo">Birchline Books</b><p class="bi-hi"></p><p class="bi-can"></p><button class="btn" data-a="leave">Sign out</button></div></div></div></div>
${askBox('Behind the scenes: what the database receives')}</div>
<div class="bi-leg"><span><i class="o">WORD</i>command</span><span><i class="s">'text'</i>only text</span><span><i class="n">-- comment</i>ignored</span><span><i><u class="me">abc</u></i>typed by you</span></div>
<div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Clear the fields</button></div><div class="kq-msg" role="status"></div></div>

<div class="fig bi-fix"><div class="bar"><b>Part 2: repair it</b><span class="hintx">The shop above runs this code</span></div>
<div class="kq-task"><div class="kq-q"><p>Change the code until the attacks fail <b>and</b> the customers still get in. Try a repair below, or write your own.</p></div></div>
<div class="bi-2col"><div><p class="bi-h">Repairs to try</p><div class="bi-try" role="group" aria-label="Repairs to try">${FIXES.map(([t], i) => `<button class="chip" data-x="${i}" aria-pressed="false">${t}</button>`).join('')}</div>
<p class="bi-h">The code</p><div class="kq-ed" style="--rows:15"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="Code of login.js"></textarea></div></div>
<div><p class="bi-h">Five sign-ins to test</p><div class="bi-t">${TESTS.map((t, i) => `<button data-t="${i}" aria-pressed="false"><span>${esc(t.t)}</span><b></b></button>`).join('')}</div>${askBox('What the database receives')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Run the tests</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="again" disabled>Attack the repaired shop</button></div><div class="kq-msg" role="status"></div></div>
<div data-ask></div>
<h2 class="bi-h2">What the exam wants to hear</h2><div class="scroll"><table class="t stk"><thead><tr><th>Control</th><th>What it does</th><th>Role</th></tr></thead><tbody>${EXAM.map(r => `<tr><td>${r[0]}</td><td data-l="What it does">${r[1]}</td><td data-l="Role">${r[2]}</td></tr>`).join('')}</tbody></table></div>
<p class="bi-end">The attack is real, so use it only where you have written permission. Lessons <a href="#obj-2-5b">2.5b</a> and <a href="#obj-4-1d">4.1d</a> explain the background.</p></div>`;
  ask(v.querySelector('[data-ask]'), ASK);

  const A = v.querySelector('.bi-1'), B = v.querySelector('.bi-fix'), $a = s => A.querySelector(s), $b = s => B.querySelector(s);
  const say = (fig, k, h, t) => { const m = fig.querySelector(':scope>.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  let live = ORIGINAL, cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), turn = 0;

  // Part 1
  const email = $a('[data-f=email]'), pw = $a('[data-f=password]'), form = () => ({ email: email.value, password: pw.value });
  const page = (k) => A.querySelectorAll('[data-pg]').forEach(x => { const on = x.dataset.pg === k; x.classList.toggle('on', on); x.inert = !on; });
  const tabs = () => {
    A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    A.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
  };
  const site = (t, k = '') => { const s = $a('.bi-say'); s.className = `bi-say ${k}`; s.textContent = t; };
  async function preview() {
    const mine = ++turn, f = form(), out = await serve(live, f);
    if (mine === turn) paintAsk(A, out, f.email, true);
  }
  const start = i => { cur = i; tabs(); page('in'); site(''); email.value = ''; say(A, '', 'Your move', TASKS[i].idle); preview(); };
  async function signIn() {
    const mine = ++turn, f = form(), o = await serve(live, f), t = TASKS[cur];
    if (mine !== turn) return;
    paintAsk(A, o, f.email);
    if (o.user) { page('out'); $a('.bi-hi').textContent = `Welcome, ${o.user.name}`; $a('.bi-can').textContent = o.user.role === 'administrator' ? 'You can see all customers, change prices, and pay out refunds.' : 'You can see past orders, the home address, and the saved card.'; $a('[data-a=leave]').focus({ preventScroll: true }); }
    else { page('in'); site(o.dbError ? `Database error: ${o.dbError}` : o.failed || o.codeError ? 'The shop is closed' : o.text || 'Nothing happened', 'bad'); }
    if (t.won(o, f)) { mem[t.id] = f.email; save(t.id); tabs(); say(A, 'ok', 'Right', typeof t.note === 'function' ? t.note(o) : t.note); }
    else { const h = hint(o, f, live !== ORIGINAL); say(A, h[0] === 'Your repair holds' ? 'ok' : 'bad', ...h); };
  }
  for (const i of [email, pw]) { i.oninput = () => { site(''); preview(); }; i.onkeydown = e => { if (e.key === 'Enter') signIn(); }; }
  A.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => start(i); });
  $a('[data-a=check]').onclick = signIn;
  $a('[data-a=leave]').onclick = () => { page('in'); site(''); preview(); };
  $a('[data-a=reset]').onclick = () => start(cur);
  $a('[data-a=show]').onclick = () => { page('in'); site(''); email.value = TASKS[cur].answer[0]; preview(); say(A, 'tip', 'One way to do it', `${TASKS[cur].tip} Now press Sign in.`); };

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
    if (res) paintAsk($b('.bi-db'), res[pick], TESTS[pick].f(mem).email);
    else { $b('.bi-sql').innerHTML = '<i>Run the tests, then tap one to see its query.</i>'; $b('.bi-val').innerHTML = $b('.bi-read').textContent = ''; $b('.bi-read').className = 'bi-read'; $b('.bi-ans').innerHTML = '<p>Nothing sent yet.</p>'; }
  };
  const put = s => { code.value = s; code.scrollTop = pre.scrollTop = 0; typed(); stale(); };
  let run = 0;
  const stale = () => { run++; res = null; rows(); $b('[data-a=again]').disabled = true; say(B, '', 'Not tested yet', 'Run the tests to see what this code does.'); };
  async function test() {
    const mine = ++run, text = code.value, out = [];
    say(B, '', 'Testing', 'Five people try to sign in.');
    for (const t of TESTS) { out.push(await serve(text, t.f(mem))); if (mine !== run) return; if (out.at(-1).codeError || out.at(-1).failed) break; }
    while (out.length < TESTS.length) out.push(out.at(-1)); // code that stops once is not tried again
    res = out; if (!out.some(o => o.codeError || o.failed)) live = text; // the shop never runs code that stops
    const [k, h, t] = verdict(res);
    const miss = TESTS.findIndex((x, i) => !x.ok(res[i])); pick = Math.max(0, miss);
    rows(); say(B, k, h, t); $b('[data-a=again]').disabled = k !== 'ok';
    if (k === 'ok') save('fix');
    page('in'); site(''); preview();
  }
  code.oninput = () => { typed(); stale(); };
  code.onscroll = () => { pre.scrollTop = code.scrollTop; };
  B.querySelectorAll('[data-x]').forEach((b, i) => { b.onclick = () => put(FIXES[i][1]); });
  B.querySelectorAll('[data-t]').forEach((b, i) => { b.onclick = () => { pick = i; rows(); }; });
  $b('[data-a=check]').onclick = test;
  $b('[data-a=show]').onclick = () => { put(FIXES[3][1]); say(B, 'tip', 'One way to do it', 'Each <b>?</b> keeps a place free. The values follow separately, in the square brackets. Now run the tests.'); };
  $b('[data-a=reset]').onclick = () => { live = ORIGINAL; pick = 0; put(ORIGINAL); page('in'); preview(); };
  $b('[data-a=again]').onclick = () => {
    start(1); email.value = mem.in || TASKS[1].answer[0]; signIn();
    A.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  put(ORIGINAL); start(cur);
}
