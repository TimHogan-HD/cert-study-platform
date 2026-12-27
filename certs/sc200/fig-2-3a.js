// Figures for lesson 2.3a. mailread: decide which MailItemsAccessed records are the thief's, then which messages count as
// read. keyql: a small search that follows the KeyQL rules of eDiscovery, over fourteen items.
// store.js is loaded on first use, because tools/check.js reads the lessons without a page.
const save = key => import('../../js/store.js').then(({ store }) => store.set(s => { s.labs[key] ||= Date.now(); }));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nav = (tabs, label) => `<div class="kq-nav" role="tablist" aria-label="${label}">${tabs.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t}</span></button>`).join('')}</div>`;
const tabsOn = (el, cur, done) => el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done(i)); b.setAttribute('aria-selected', i === cur); });
const stack = (el, cur) => el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });

/* ---------- mailread ---------- */
const WEB = 'Client=OWA', APP = 'Client=MSExchangeRPC';
// r: [time, type, folder, address, client, session, message ids, by the thief, why]
export const CASES = [
  { tab: 'Priya', q: 'Five records from Monday morning. Priya works at the office, address <b>192.0.2.10</b>, with Outlook on her laptop. The thief signed in from <b>203.0.113.45</b> with a browser.',
    r: [
      ['07:32', 'Sync', 'Inbox', '192.0.2.10', APP, 'S-41', [], 0, 'It is a Sync, but from Priya\'s own Outlook at the office. That is normal.'],
      ['08:52', 'Bind', 'Inbox', '203.0.113.45', WEB, 'S-88', ['a1', 'a2'], 1, 'This is the thief\'s address.'],
      ['08:58', 'Bind', 'Inbox', '192.0.2.10', APP, 'S-41', ['a4'], 0, 'Office address, Outlook, and the same session as at 07:32. This is Priya.'],
      ['09:03', 'Bind', 'Sent Items', '203.0.113.45', WEB, 'S-88', ['b2'], 1, 'This is the thief\'s address.'],
      ['09:09', 'Bind', 'Inbox', '203.0.113.45', WEB, 'S-88', ['a5'], 1, 'This is the thief\'s address.'],
    ],
    f: [['Inbox', [['a1', 'Bank change form'], ['a2', 'Invoice 2214'], ['a3', 'Team lunch'], ['a4', 'Shift plan'], ['a5', 'Payment run, December']]], ['Sent Items', [['b1', 'Holiday request'], ['b2', 'Supplier list']]], ['Archive', [['c1', 'Contract 2025']]]],
    ok: 'Four messages. The thief only opened single messages (Bind), so the message IDs tell you exactly which ones.' },
  { tab: 'Another mailbox', q: 'Another case. Lena works at the office, address <b>192.0.2.10</b>. A stolen session was first seen from <b>198.51.100.23</b>. Look at every column, not only at the address.',
    r: [
      ['08:05', 'Sync', 'Sent Items', '192.0.2.10', APP, 'S-12', [], 0, 'Lena\'s own Outlook at the office.'],
      ['10:14', 'Bind', 'Inbox', '198.51.100.23', WEB, 'S-77', ['a2'], 1, 'This is the address of the stolen session.'],
      ['10:20', 'Sync', 'Inbox', '198.51.100.23', APP, 'S-78', [], 1, 'A new session, but the same address. The thief has now added the mailbox to Outlook.'],
      ['10:41', 'Bind', 'Sent Items', '198.51.100.61', WEB, 'S-77', ['b1'], 1, 'The address is new, but the session is the stolen one, S-77. The thief changed the network.'],
      ['11:02', 'Bind', 'Archive', '192.0.2.10', WEB, 'S-15', ['c1'], 0, 'Office address. Lena used the browser for once.'],
    ],
    f: [['Inbox', [['a1', 'Offer for a customer'], ['a2', 'Password list'], ['a3', 'Team lunch'], ['a4', 'Price list 2027'], ['a5', 'Meeting notes']]], ['Sent Items', [['b1', 'Contract draft'], ['b2', 'Out of office']]], ['Archive', [['c1', 'Old price list']]]],
    ok: 'The whole Inbox counts as taken, because of one Sync record. It does not list messages. From Sent Items, the thief opened one message.' },
];
export function truth(c) {
  const s = new Set();
  for (const r of c.r) if (r[7]) (r[1] === 'Sync' ? c.f.find(f => f[0] === r[2])[1].map(m => m[0]) : r[6]).forEach(m => s.add(m));
  return s;
}

export function mailread(el, d) {
  const st = CASES.map(() => ({ rec: new Set(), msg: new Set(), ok: false })); let cur = 0;
  el.innerHTML = `<div class="fig l23a"><div class="bar"><b>${d.title}</b></div><div class="kq-task">${nav(CASES.map(c => c.tab), 'Mailboxes')}<div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l23a-c">${CASES.map((c, i) => `<div data-q="${i}"><h5>1. Which records are from the thief? Select them</h5><div class="l23a-r">${c.r.map((r, k) => `<button data-r="${k}" aria-pressed="false"><time>${r[0]}</time><i class="${r[1]}">${r[1]}</i><span><b>${r[2]}</b><small>${r[1] === 'Sync' ? 'Whole folder, no message IDs' : `Message ${r[6].join(', ')}`}</small></span><span><b>${r[3]}</b><small>${r[4]}, <span class="s">${r[5]}</span></small></span></button>`).join('')}</div>
<h5>2. Which messages must you treat as read by the thief?</h5><div class="l23a-m">${c.f.map(f => `<div><b>${f[0]}</b>${f[1].map(m => `<button data-m="${m[0]}" aria-pressed="false"><code>${m[0]}</code>${m[1]}</button>`).join('')}</div>`).join('')}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const say = (k, h, t) => { const m = el.querySelector('.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Mark the records first. They tell you which messages count.');
  const pane = i => el.querySelectorAll('.l23a-c>div')[i];
  function draw() {
    tabsOn(el, cur, i => st[i].ok);
    el.querySelectorAll('.dstk').forEach(s => stack(s, cur));
    CASES.forEach((_, i) => {
      pane(i).querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', st[i].rec.has(+b.dataset.r)));
      pane(i).querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', st[i].msg.has(b.dataset.m)));
    });
  }
  const flip = (s, k) => s.has(k) ? s.delete(k) : s.add(k);
  CASES.forEach((_, i) => {
    pane(i).querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { flip(st[i].rec, +b.dataset.r); idle(); draw(); }; });
    pane(i).querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { flip(st[i].msg, b.dataset.m); idle(); draw(); }; });
  });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; idle(); draw(); }; });
  el.querySelector('[data-a=reset]').onclick = () => { st[cur] = { rec: new Set(), msg: new Set(), ok: false }; idle(); draw(); };
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], s = st[cur], bad = c.r.findIndex((r, i) => !!r[7] !== s.rec.has(i));
    if (bad >= 0) return say('bad', `Look again at the record from ${c.r[bad][0]}`, c.r[bad][8]);
    const t = truth(c), miss = [...t].find(m => !s.msg.has(m)), extra = [...s.msg].find(m => !t.has(m));
    if (miss) {
      const f = c.f.find(x => x[1].some(m => m[0] === miss)), sync = c.r.some(r => r[7] && r[1] === 'Sync' && r[2] === f[0]);
      return say('bad', 'The records are right, but a message is missing', sync ? `The thief synced the folder ${f[0]}. A Sync record covers every message in the folder.` : `Read the message IDs in the thief's Bind records again: ${miss} is one of them.`);
    }
    if (extra) return say('bad', 'The records are right, but one message is too many', `Nothing shows that the thief opened ${extra}. ${c.r.some(r => !r[7] && (r[6].includes(extra))) ? 'It was the owner of the mailbox who read it.' : 'The thief has no Sync record for that folder, and no Bind record names the message.'}`);
    s.ok = true; save(`mailread:23a-${cur}`); draw(); say('ok', 'That is your list', c.ok);
  };
  idle(); draw();
}

/* ---------- keyql ---------- */
const LURE = 'accounts@contoso-billing.example', C = '@contoso.com';
// [kind, from, to, title, text]
export const ITEMS = [
  ['email', LURE, 'mei.tanaka' + C, 'Updated bank details', 'Please review and confirm today'],
  ['email', LURE, 'omar.haddad' + C, 'Updated bank details', 'Please review and confirm today'],
  ['email', LURE, 'priya.nair' + C, 'Updated bank details', 'Please review and confirm today'],
  ['email', 'priya.nair' + C, 'grace.kim' + C, 'Re: Updated bank details', 'Is this real? I will call them'],
  ['email', LURE, 'raj.patel' + C, 'Invoice copy', 'Second try, see the link'],
  ['email', 'priya.nair' + C, 'sam.ortiz' + C, 'Remote support tool', 'Run the file and call me'],
  ['email', 'sam.ortiz' + C, 'ivy.chen' + C, 'New laptop', 'Ready for you on Friday'],
  ['email', 'ivy.chen' + C, 'sam.ortiz' + C, 'Printer', 'Paper is stuck again'],
  ['email', 'grace.kim' + C, 'all staff', 'Salaries 2027', 'The list is attached'],
  ['email', 'tom.reyes' + C, 'raj.patel' + C, 'Roof and gate repair', 'Dates for January'],
  ['chat', 'tom.reyes' + C, 'raj.patel' + C, 'Chat with Raj', 'Did you see the salary list?'],
  ['chat', 'sam.ortiz' + C, 'priya.nair' + C, 'Chat with Priya', 'Did you really send me that tool?'],
  ['file', 'grace.kim' + C, '', 'Salary-plan.xlsx', 'Finance site'],
  ['file', 'raj.patel' + C, '', 'Loads and routes.docx', 'Dispatch site'],
].map((r, i) => ({ i, kind: r[0], from: r[1], to: r[2], subject: r[3], text: r[4] }));

const words = it => [it.from, it.to, it.subject, it.text].join(' ').toLowerCase();
function hit(text, v) {
  const pre = v.endsWith('*'), t = v.toLowerCase().replace(/\*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return !!t && new RegExp(`(^|[^a-z0-9])${t}${pre ? '' : '(?![a-z0-9])'}`).test(text.toLowerCase());
}
// A search in KeyQL: { fn, read } where read says in words how the text was understood.
export function parse(src) {
  const tk = src.replace(/[“”]/g, '"').match(/-?[a-z]+:"[^"]*"|-?[a-z]+:[^\s()"]+|-?"[^"]*"|\(|\)|[^\s()]+/gi) || []; let p = 0;
  if (!tk.length) return { fn: () => true, read: 'Nothing. An empty search returns everything.' };
  const term = raw => {
    let t = raw, neg = t[0] === '-' && t.length > 1; if (neg) t = t.slice(1);
    const m = /^([a-z]+):(.*)$/i.exec(t); let fn, read;
    if (m && !m[2]) return { skip: true };
    if (m) {
      const k = m[1].toLowerCase(), v = m[2].replace(/"/g, '');
      if (!['from', 'to', 'subject', 'kind'].includes(k)) throw Error(`This small search knows from:, to:, subject:, and kind:. It does not know ${m[1]}:`);
      fn = it => k === 'kind' ? it.kind === v.toLowerCase() || (v.toLowerCase() === 'microsoftteams' && it.kind === 'chat') : k === 'subject' && it.kind !== 'email' ? false : hit(it[k], v);
      read = `${k} is "${v}"`;
    } else { const v = t.replace(/"/g, ''); if (/^\*/.test(v)) throw Error('A star works only at the end of a word, as in sal*'); fn = it => hit(words(it), v); read = `the word "${v}"`; if (/\s/.test(v)) read = `the words "${v}" together`; if (v.endsWith('*')) read = `words that start with "${v.slice(0, -1)}"`; }
    return neg ? { fn: it => !fn(it), read: `not ${read}` } : { fn, read };
  };
  const unit = () => {
    const t = tk[p++];
    if (t === undefined || t === ')' || t === 'AND' || t === 'OR') throw Error('Something is missing next to a bracket, AND, or OR');
    if (t === 'NOT') { const a = unit(); return { fn: it => !a.fn(it), read: `not ${a.read}` }; }
    if (t === '(') { const a = or(); if (tk[p++] !== ')') throw Error('A bracket is not closed'); return { fn: a.fn, read: `(${a.read})` }; }
    const r = term(t); return r.skip ? (tk[p] && !/^(AND|OR|\))$/.test(tk[p]) ? unit() : (() => { throw Error('A property needs a value after the colon'); })()) : r;
  };
  const and = () => { let a = unit(); while (tk[p] === 'AND' || tk[p] === 'NOT') { if (tk[p] === 'AND') p++; const x = a, b = unit(); a = { fn: it => x.fn(it) && b.fn(it), read: `${x.read} AND ${b.read}` }; } return a; };
  const or = () => { let a = and(); while (p < tk.length && tk[p] !== ')') { if (tk[p] === 'OR') p++; const x = a, b = and(); a = { fn: it => x.fn(it) || b.fn(it), read: `${x.read} OR ${b.read}` }; } return a; };
  const r = or(); if (p < tk.length) throw Error('There is a bracket too many'); return r;
}
export const search = src => { const q = parse(src); return ITEMS.filter(q.fn).map(x => x.i); };

const TASKS = [
  { tab: 'The lure', q: 'Find the <b>three lure emails</b> "Updated bank details" from <code>accounts@contoso-billing.example</code>. This search finds too much. Run it, read how it was understood, and repair it.', s: `from:${LURE} and subject:"Updated bank details"`, want: [0, 1, 2], a: `from:${LURE} AND subject:"Updated bank details"`, hint: 'Operators count only in capitals.', ok: 'In capitals, AND asks for both. Written small, it was just another word, and every space meant OR.' },
  { tab: 'Mail to Sam', q: 'Find the <b>two emails sent to Sam</b>, and nothing else.', s: 'to: sam.ortiz', want: [5, 7], a: 'to:sam.ortiz', hint: 'What stands between the colon and the name?', ok: 'With a space after the colon, the search looked for the name anywhere, also in the sender and in chats.' },
  { tab: 'The salary list', q: 'A salary list was sent to all staff by mistake. Find <b>everything about it: the email, the chat, and the file</b>. What does an empty search give you?', s: '', want: [8, 10, 12], a: 'salar*', hint: 'The items say Salaries, salary, and Salary-plan. A star at the end of a word stands for any ending.', ok: 'One search found an email, a chat, and a file. Threat Explorer would show you only the email.' },
];
export function keyql(el, d) {
  const st = TASKS.map(t => ({ src: t.s, hits: null, ok: false, read: '' })); let cur = 0;
  el.innerHTML = `<div class="fig l23a"><div class="bar"><b>${d.title}</b></div><div class="kq-task">${nav(TASKS.map(t => t.tab), 'Tasks')}<div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l23a-s"><label>KeyQL<textarea rows="2" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></label></div>
<div class="kq-bar"><button class="btn pri" data-a="run">Run query</button><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div>
<div class="kq-msg" role="status"></div><div class="l23a-u"><b>Understood as</b><span></span></div>
<div class="l23a-i">${ITEMS.map(x => `<div data-x="${x.i}"><i>${{ email: 'Email', chat: 'Chat', file: 'File' }[x.kind]}</i><span><b>${esc(x.subject)}</b><small>${esc(x.from.replace(C, ''))}${x.to ? ` to ${esc(x.to.replace(C, ''))}` : ''}</small><small>${esc(x.text)}</small></span></div>`).join('')}</div></div>`;
  const $ = s => el.querySelector(s), ta = $('textarea');
  const say = (k, h, t) => { $('.kq-msg').className = `kq-msg ${k}`; $('.kq-msg').innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw() {
    const s = st[cur]; tabsOn(el, cur, i => st[i].ok); stack(el, cur);
    $('.l23a-u span').textContent = s.hits ? s.read : 'Run the query to see how it is read.';
    el.querySelectorAll('[data-x]').forEach(x => { x.classList.toggle('hit', !!s.hits?.includes(+x.dataset.x)); });
  }
  const idle = () => say('', 'Not run yet', 'Found items light up in the list below.');
  function go(i) { cur = i; ta.value = st[i].src; st[i].hits = null; idle(); draw(); }
  ta.oninput = () => { st[cur].src = ta.value; };
  $('[data-a=run]').onclick = () => {
    const t = TASKS[cur], s = st[cur]; let q;
    try { q = parse(ta.value); } catch (e) { s.hits = null; draw(); return say('bad', 'This does not run', esc(e.message)); }
    s.hits = ITEMS.filter(q.fn).map(x => x.i); s.read = q.read;
    const miss = t.want.filter(x => !s.hits.includes(x)).length, extra = s.hits.filter(x => !t.want.includes(x)).length, n = `${s.hits.length} of ${ITEMS.length} items found`;
    if (!miss && !extra) { s.ok = true; save(`keyql:23a-${cur}`); say('ok', `${n}. Right`, t.ok); } else say('bad', n, [extra ? `${extra} too many` : '', miss ? `${miss} missing` : ''].filter(Boolean).join(', ') + '. Read below how your search was understood.');
    draw();
  };
  $('[data-a=hint]').onclick = () => say('', 'Hint', TASKS[cur].hint);
  $('[data-a=show]').onclick = () => { ta.value = st[cur].src = TASKS[cur].a; say('', 'This works', 'Run it, and see what it finds.'); };
  $('[data-a=reset]').onclick = () => { st[cur] = { src: TASKS[cur].s, hits: null, ok: false, read: '' }; go(cur); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  go(0);
}
export const KQ = TASKS;
