// The login of the break-in labs: a form with email and password in front of a real SQLite database.
// lab, besides what js/breakin.js needs: db: { create: SQL, insert: SQL, rows: [[value, or { hash: password }]] },
//   plain: what the query asks, in plain words, inside(user): what the visitor can do once signed in.
// form: { email, password }. The code gets form, db.get(sql, values), hash(text) and signIn(user).
// out: { user } or { text } or { dbError }, and log: [{ sql, values, rows, error, glued: the input is a part of the command,
//   at: where the email stands in it, or -1 }].
import { esc, browser, turnTo, OUTLINED } from './kit.js';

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
function paint(box, out, form, lab, live) {
  const q = out.log?.at(-1), input = form.email, [k, t] = out.failed ? ['bad', out.failed] : out.codeError ? ['bad', out.codeError] : reading(q, input, lab.plain);
  box.querySelector('.bi-sql').innerHTML = q ? paintSql(q.sql, input, input ? q.at : -1) : '<i>No query</i>';
  // Says what the marks in the query mean, and only those that are there.
  box.querySelector('.bi-key').innerHTML = q ? [box.querySelector('.bi-sql .me') && OUTLINED, box.querySelector('.bi-sql .n') && '<span><s>crossed out</s> = ignored</span>'].filter(Boolean).join(' ') : '';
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

const text = o => (o.dbError ? `Database error: ${o.dbError}` : o.failed || o.codeError ? 'The shop is closed' : o.text || 'Nothing happened');
const field = (k, label, more) => `<label>${label}<input data-f="${k}" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"${more}></label>`;

export default {
  sqlite: true, // the worker needs the database
  empty: { email: '', password: 'guess123' },
  press: 'Now press Sign in.', attack: 'Sign-ins to test',
  heads: ['Behind the scenes: what the database receives', 'What the database receives', 'Its answer'],
  idle: ['Run the tests, then tap one to see its query.', 'Nothing sent yet.'],
  paint,
  outcome: o => (o.dbError ? 'Database error' : o.user ? `In as ${o.user.name || 'somebody'}` : 'Turned away'),
  held: (o, f) => !o.user && !o.dbError && o.log.at(-1)?.values && f.email.includes("'"),
  html: lab => `<p class="bi-h">What you see</p>${browser([['shop', lab.site]], `<em>${esc(lab.url)}</em>`, `<div class="dstk bi-pg"><div data-pg="in"><b class="bi-logo">${esc(lab.site)}</b>
${field('email', 'Email', ' inputmode="email"')}${field('password', 'Password', ' class="bi-pw"')}
<div class="bi-go"><button class="btn pri" data-a="check">Sign in</button><p class="bi-say" role="status"></p></div></div>
<div data-pg="out"><b class="bi-logo">${esc(lab.site)}</b><p class="bi-hi"></p><p class="bi-can"></p><button class="btn" data-a="leave">Sign out</button></div></div>`)}`,
  // on: { type(): the reader changed something, go(): send it, leave(): back to the empty page }
  wire(box, lab, on) {
    const $ = s => box.querySelector(s), email = $('[data-f=email]'), pw = $('[data-f=password]'), say = $('.bi-say');
    for (const i of [email, pw]) { i.oninput = () => { say.textContent = ''; on.type(); }; i.onkeydown = e => { if (e.key === 'Enter') on.go(); }; }
    $('[data-a=check]').onclick = on.go; $('[data-a=leave]').onclick = on.leave;
    return {
      form: () => ({ email: email.value, password: pw.value }),
      show(form, out) {
        if (email.value !== form.email) email.value = form.email;
        if (pw.value !== form.password) pw.value = form.password;
        turnTo(box, out?.user ? 'out' : 'in');
        if (out?.user) { $('.bi-hi').textContent = `Welcome, ${out.user.name}`; $('.bi-can').textContent = lab.inside(out.user); }
        say.className = `bi-say ${out ? 'bad' : ''}`; say.textContent = out && !out.user ? text(out) : '';
      },
      sent: out => { if (out.user) $('[data-a=leave]').focus({ preventScroll: true }); },
    };
  },
};
