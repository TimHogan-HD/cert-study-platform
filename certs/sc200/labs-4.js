// Portal labs of SC-200: email, identities, Purview, and hunting. The format is described in js/labs.js.
// The hunting lab runs the reader's queries, so every query that finds the right rows counts.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// An invisible break lets a long address or column name wrap in a narrow table. low() takes it out of copied text.
const wrap = s => s.replace(/(?<=[@/])|(?<=[a-z])(?=[A-Z])/g, '\u200b');
const low = s => String(s ?? '').replace(/\u200b/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const same = (a, b) => a.length === b.length && b.every(x => a.includes(x));
const table = (heads, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(wrap(heads[i]))}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const drop = (key, msg) => (r, s) => { s[key].splice(s[key].indexOf(r), 1); return msg; };

/* ---------- lab-mail ---------- */
const LINK = 'secure-docs.example', DAYS30 = '30 days';
const mail = (to, from, subj, url, loc, date) => ({ name: `${to}: ${subj}`, to, from, subj, url, loc, first: loc === 'Deleted Items' ? 'Inbox' : loc, date });
const bad = m => m.url.startsWith(LINK), domainOf = a => a.split('@')[1];
const block = (s, value, type, expires) => { if (!s.blocks.some(b => b.value === value && b.type === type)) s.blocks.push({ value, type, action: 'Block', expires }); };
const blocked = (s, value, type) => s.blocks.some(b => b.type === type && low(b.value) === value);
const PLACE = { Inbox: 'Inbox', Junk: 'Junk Email', 'Deleted items': 'Deleted Items', 'Soft deleted items': 'Soft deleted', 'Hard deleted items': 'Hard deleted' };
const WHY = ['It appears clean', 'I\'ve confirmed it\'s clean', 'It appears suspicious', 'I\'ve confirmed it\'s a threat'], THREAT = WHY[3];
const EXPIRES = ['1 day', '7 days', DAYS30, 'Never expire'];

/* ---------- lab-identity ---------- */
const audit = (s, what, where) => s.log.push({ what, where, by: 'You' });
const THIEF = '203.0.113.61', atRisk = r => r.risk !== 'None';
const revoke = (r, s) => {
  if (r.cloud && r.id === 'dana') { audit(s, `Sessions of ${r.name} revoked`, 'Microsoft Entra ID'); return `The sessions ended, but the account can still sign in. One minute later there is a new session from ${THIEF}.`; }
  r.sessions = 'None'; audit(s, `Sessions of ${r.name} revoked`, 'Microsoft Entra ID'); return 'All sessions must sign in again. An access token that was already handed out can work for up to an hour.';
};
const compromised = (r, s) => { r.risk = 'High'; r.state = 'Confirmed compromised'; audit(s, `${r.name} confirmed as compromised`, 'Microsoft Entra ID'); return 'The user risk is High. This marks the account, and stops nobody.'; };
const onOff = x => (x ? 'Enabled' : 'Disabled');

/* ---------- lab-audit ---------- */
const REC = [
  ['2026-12-10', '14:12', 'Grace Kim', 'New-InboxRule', 'Rule: Newsletters', '192.0.2.10'],
  ['2026-12-11', '08:20', 'Priya Nair', 'MailItemsAccessed', 'Bind: Invoice 20418', '192.0.2.10'],
  ['2026-12-14', '07:44', 'Priya Nair', 'MailItemsAccessed', 'Bind: Load schedule for today', '192.0.2.10'],
  ['2026-12-14', '08:15', 'Omar Haddad', 'MailItemsAccessed', 'Bind: Statement for November', '192.0.2.10'],
  ['2026-12-14', '08:50', 'Priya Nair', 'New-InboxRule', 'Rule: .', '203.0.113.45'],
  ['2026-12-14', '08:52', 'Priya Nair', 'MailItemsAccessed', 'Bind: Carrier bank list', '203.0.113.45'],
  ['2026-12-14', '08:57', 'Priya Nair', 'MailItemsAccessed', 'Bind: Payment run, December', '203.0.113.45'],
  ['2026-12-14', '09:03', 'Priya Nair', 'MailItemsAccessed', 'Bind: Invoice 20418', '203.0.113.45'],
  ['2026-12-14', '09:26', 'Priya Nair', 'Consent to application.', 'Invoice Sync', '203.0.113.45'],
  ['2026-12-14', '10:05', 'Raj Patel', 'FileDownloaded', 'Rates 2026.xlsx', '192.0.2.10'],
  ['2026-12-14', '10:40', 'Omar Haddad', 'Set-InboxRule', 'Rule: Statements', '192.0.2.10'],
  ['2026-12-14', '11:18', 'Ana Silva', 'UpdateInboxRules', 'Rule: (no name)', '203.0.113.45'],
  ['2026-12-14', '11:30', 'Ana Silva', 'FileDeleted', 'Old load plan.xlsx', '192.0.2.10'],
  ['2026-12-15', '07:51', 'Priya Nair', 'MailItemsAccessed', 'Bind: Dock change, bay 4', '192.0.2.10'],
];
const records = a => REC.filter(r => r[0] >= a.start && r[0] <= a.end && (!a.ops.length || a.ops.includes(r[3])) && (!a.users.length || a.users.includes(r[2])));
const day = t => /^\d{4}-\d\d-\d\d$/.test(t) && !Number.isNaN(Date.parse(t));
const RULES = ['New-InboxRule', 'Set-InboxRule', 'UpdateInboxRules'], MON = '2026-12-14', PEOPLE = ['Priya Nair', 'Omar Haddad', 'Ana Silva', 'Dana Wolfe', 'Grace Kim', 'Raj Patel'];

// What Contoso has stored: type, owner or site, sender, subject or file name, text, date.
const BAIT = 'accounts@contoso-billing.example', FAKE = 'Updated bank details', BANK = 'carrier bank list';
const ITEMS = [
  ...['Priya Nair', 'Omar Haddad', 'Ana Silva'].map(p => ['Email', p, BAIT, FAKE, 'please send all payments to our new account', MON]),
  ['Email', 'Ana Silva', BAIT, 'Invoice 5512', 'reminder: this invoice is open', MON],
  ['Email', 'Raj Patel', 'omar.haddad@contoso.com', FAKE, 'fabrikam has a new bank, checked by phone', '2026-12-09'],
  ['Email', 'Priya Nair', 'dana.wolfe@contoso.com', 'Carrier bank list', 'the current list is attached', '2026-12-08'],
  ['Teams chat', 'Omar Haddad', 'priya.nair@contoso.com', 'Chat with Priya Nair', 'i saved the carrier bank list on the finance site', '2026-12-10'],
  ['File', 'Finance site', 'dana.wolfe@contoso.com', 'Carrier bank list.xlsx', 'names and account numbers', '2026-12-08'],
  ['File', 'Dana Wolfe', 'dana.wolfe@contoso.com', 'Carrier bank list, old.xlsx', 'names and account numbers', '2026-11-20'],
  ['Email', 'Grace Kim', 'hr@contoso.com', 'Bank holidays 2027', 'the list of days off', '2026-12-10'],
  ['Email', 'Raj Patel', 'dispatch@northwindtraders.com', 'Question', 'our bank wants a list of every carrier', '2026-12-11'],
  ['File', 'Dispatch site', 'raj.patel@contoso.com', 'Carrier list.xlsx', 'phone numbers of drivers', '2026-12-09'],
].map(([type, where, from, title, text, date]) => ({ type, where, from, title, text, date }));
const words = t => ` ${low(t).replace(/[^a-z0-9.@-]+/g, ' ').replace(/\.(?= |$)/g, '')} `;
const hasWords = (text, v) => { const star = v.endsWith('*'), w = words(star ? v.slice(0, -1) : v).trimEnd(); return w.trim() !== '' && words(text).replace(/[@.](?=\S)/g, star ? '$&' : ' ').includes(star ? w : `${w.replace(/[@.]/g, ' ')} `); };
// One KeyQL term. The names of properties are followed by : or a comparison, without a space.
function term(raw) {
  const m = /^(\w+)(>=|<=|[:=<>])(.+)$/.exec(raw), txt = t => t.replace(/"/g, '');
  if (!m) return i => hasWords(`${i.title} ${i.text}`, txt(raw));
  const [, p, op, v] = m, key = low(p), val = txt(v);
  if (key === 'subject' || key === 'subjecttitle') return i => i.type === 'Email' && hasWords(i.title, val);
  if (key === 'from' || key === 'senderauthor') return i => i.type !== 'File' && (low(i.from) === low(val) || domainOf(i.from) === low(val) || hasWords(i.from.split('@')[0], val));
  if (key === 'filename' || key === 'title') return i => i.type === 'File' && hasWords(i.title, val);
  if (key === 'kind') return i => ({ email: 'Email', microsoftteams: 'Teams chat', im: 'Teams chat', docs: 'File' }[low(val)] === i.type);
  if (['received', 'sent', 'date'].includes(key)) { const [a, b = a] = val.split('..'); return i => (key === 'date' || i.type !== 'File') && (op === '>=' ? i.date >= a : op === '<=' ? i.date <= a : op === '>' ? i.date > a : op === '<' ? i.date < a : i.date >= a && i.date <= b); }
  return () => false;
}
// KeyQL as eDiscovery reads it: AND, OR and NOT in capitals, and a space between two terms is an OR.
function keyql(q) {
  const T = q.match(/[()]|-?(?:\w+(?:>=|<=|[:=<>]))?"[^"]*"|[^\s()"]+/g) || []; let p = 0;
  if (!T.length) return () => true;
  const one = () => {
    const t = T[p++];
    if (t === undefined || t === ')' || t === 'AND' || t === 'OR') throw new Error('The query is not complete.');
    if (t === 'NOT') { const f = one(); return i => !f(i); }
    if (t === '(') { const f = or(); if (T[p++] !== ')') throw new Error('A bracket is not closed.'); return f; }
    if (t[0] === '-' && t.length > 1) { const f = term(t.slice(1)); return i => !f(i); }
    return term(t);
  };
  const and = () => { let f = one(); while (T[p] === 'AND' || T[p] === 'NOT') { if (T[p] === 'AND') p++; const a = f, b = one(); f = i => a(i) && b(i); } return f; };
  const or = () => { let f = and(); while (p < T.length && T[p] !== ')') { if (T[p] === 'OR') p++; const a = f, b = and(); f = i => a(i) || b(i); } return f; };
  const f = or(); if (p < T.length) throw new Error('A bracket is not opened.');
  return f;
}
const ALL = 'All people and groups', SITES = ['Finance site', 'Dispatch site'];
const LOC = ['Mailboxes and sites', 'Mailboxes only', 'Sites only'];
const found = c => { let f; try { f = keyql(c.q); } catch { return []; } return ITEMS.filter(i => (c.src.includes(ALL) || c.src.includes(i.where)) && (c.loc === LOC[0] || (c.loc === LOC[1]) === (i.type !== 'File')) && f(i)); };
const finds = (c, want) => { const got = found(c), all = ITEMS.filter(want); return got.length === all.length && all.every(i => got.includes(i)); };

/* ---------- lab-hunt ---------- */
const HOME = '203.0.113.80', MIN = 6e4;
const tryRun = (q, db = DB) => { try { return run(q, db); } catch { return null; } };
// The practice data with other rows in one table. Each new row starts as an empty one.
const withRows = (name, rows, keep) => { const t = DB.tables[name]; return { ...DB, tables: { ...DB.tables, [name]: { ...t, rows: [...(keep ? t.rows : []), ...rows.map(r => t.cols.map(([n, ty]) => r[n] ?? (ty === 'string' ? '' : null)))] } } }; };
const proc = (acc, dev, line, parent) => ({ Timestamp: DB.now - 14 * 60 * MIN, ActionType: 'ProcessCreated', AccountName: acc, DeviceName: `${dev}.contoso.com`, FileName: 'powershell.exe', ProcessCommandLine: line, InitiatingProcessFileName: parent });
const HIDDEN = withRows('DeviceProcessEvents', [proc('svc-backup', 'file-01', 'powershell.exe -EncodedCommand QQBCAEMA', 'cmd.exe'), proc('omar.haddad', 'fin-lt-05', 'powershell.exe -enc QQBCAEMA', 'winword.exe')], true);
const col = (r, n) => r.cols.findIndex(c => c.n === n);
const huntOk = q => { const a = tryRun(q), b = a && tryRun(q, HIDDEN); return !!b && a.rows.length === 1 && b.rows.length === 3 && ['AccountName', 'DeviceName'].every(c => col(a, c) >= 0) && a.rows[0][col(a, 'AccountName')] === 'sam.ortiz'; };
const myQuery = s => s.queries.find(x => x.source === 'Custom' && huntOk(x.q) && ['Account: AccountName', 'Host: DeviceName'].every(e => x.map.includes(e)));
const myHunt = s => s.hunts.find(h => /hidden commands/i.test(h.name) && h.copies.length === 1 && huntOk(h.copies[0].q));
const flow = (min, src, dst = HOME) => ({ TimeGenerated: DB.now - min * MIN, SourceIP: src, DestinationIP: dst, DeviceAction: 'accept', DeviceVendor: 'Fortinet' });
const D = 1440, YEAR = withRows('CommonSecurityLog', [flow(3 * D, '10.20.2.1'), flow(300 * D, '10.20.2.1'), flow(200 * D, '10.20.2.2'), flow(500 * D, '10.20.2.3'), flow(5 * D, '10.20.2.4', '192.0.2.40')]);
const yearOk = q => { const r = tryRun(q, YEAR); if (!r || r.rows.length !== 2) return false; const a = r.rows.find(x => x.includes('10.20.2.1')); return !!a && a.includes(2) && r.rows.some(x => x.includes('10.20.2.2')); };
// Every five minutes another computer connects, so the result shows which slice of time the query reads.
const TICKS = Array.from({ length: 400 }, (_, i) => 2.5 + i * 5), ipAt = i => `10.9.${i >> 8}.${i & 255}`;
const NIGHT = withRows('CommonSecurityLog', [...TICKS.map((m, i) => flow(m, ipAt(i))), flow(200, '10.8.0.1', '192.0.2.40')]);
const nightOk = q => { const r = tryRun(q, NIGHT); if (!r || r.rows.some(x => x.includes('10.8.0.1'))) return false; const on = TICKS.filter((m, i) => r.rows.some(x => x.includes(ipAt(i)))); return on.length === 288 && on[0] > 15 && on[0] < 125 && on.at(-1) - on[0] === 1435; };
const resultTable = q => { const r = tryRun(q); return !r ? '<p>The query has an error.</p>' : r.rows.length ? `<p><b>Results: ${r.rows.length}</b>${r.rows.length > 5 ? ', the first 5 shown' : ''}</p>${table(r.cols.slice(0, 6).map(c => c.n), r.rows.slice(0, 5).map(x => x.slice(0, 6).map((v, i) => show(v, r.cols[i].t))))}` : '<p><b>Results: 0</b></p>'; };
const pre = q => `<pre class="po-pre">${esc(q)}</pre>`;
const queryError = q => { try { run(q, DB); return ''; } catch (e) { return `The query has an error: ${e.message}`; } };
const LAKE = 'System tables', WS = 'contoso-sentinel';
const HQ = `DeviceProcessEvents
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| where InitiatingProcessFileName !~ "BackupAgent.exe"
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine`;
const JQ = range => `CommonSecurityLog
| where ${range}
| where DestinationIP == "${HOME}"
| summarize Connections = count() by SourceIP`;
const huntState = [{ k: 'hyp', l: 'Hypothesis', type: 'pick', o: ['Unknown', 'Validated', 'Invalidated'], def: 'Unknown' }, { k: 'status', l: 'Status', type: 'pick', o: ['New', 'Active', 'Closed'], def: 'New' }];

export default [
  {
    id: 'lab-mail', title: 'Remove a phishing campaign and block it', obj: '2-1a', mins: 12, portal: 'Microsoft Defender',
    brief: 'Noah reports a strange parcel email. The same link hides in other emails, and one of the senders is a real supplier whose mailbox was stolen. Clean up everything, and do not lose the supplier\'s invoices.',
    state: {
      alerts: [
        { name: 'Email reported by user as malware or phish', sev: 'Low', who: 'Noah Berg', note: 'Subject: Your parcel is on hold. The link goes to secure-docs.example.' },
        { name: 'Creation of forwarding/redirect rule', sev: 'Informational', who: 'Grace Kim', note: 'Grace forwards newsletters to a shared mailbox. Already checked, and harmless.' },
      ],
      mails: [
        mail('Priya Nair', 'notice@parcel-desk.example', 'Your parcel is on hold', `${LINK}/p/17`, 'Inbox', 'Dec 15, 07:31'),
        mail('Ana Silva', 'billing@fabrikam.com', 'Invoice 20418', 'fabrikam.com/track', 'Inbox', 'Dec 15, 07:40'),
        mail('Noah Berg', 'notice@parcel-desk.example', 'Your parcel is on hold', `${LINK}/p/17`, 'Inbox', 'Dec 15, 07:31'),
        mail('Ana Silva', 't.lane@fabrikam.com', 'Shared invoice 20431', `${LINK}/inv/20431`, 'Inbox', 'Dec 15, 08:05'),
        mail('Omar Haddad', 'notice@parcel-desk.example', 'Your parcel is on hold', `${LINK}/p/17`, 'Junk Email', 'Dec 15, 07:32'),
        mail('Omar Haddad', 'billing@fabrikam.com', 'Statement for November', 'fabrikam.com/track', 'Inbox', 'Dec 14, 15:10'),
        mail('Grace Kim', 'notice@parcel-desk.example', 'Your parcel is on hold', `${LINK}/p/17`, 'Quarantine', 'Dec 15, 07:44'),
        mail('Luis Romero', 't.lane@fabrikam.com', 'Shared invoice 20431', `${LINK}/inv/20431`, 'Deleted Items', 'Dec 15, 08:05'),
        mail('Mei Tanaka', 'dispatch@northwindtraders.com', 'Parcel pickup at bay 4', 'northwindtraders.com/track', 'Inbox', 'Dec 15, 07:20'),
        mail('Tom Reyes', 'sam.ortiz@contoso.com', 'Do not open the parcel email', '', 'Inbox', 'Dec 15, 08:20'),
      ],
      blocks: [{ value: 'prizes.example', type: 'Domain', action: 'Block', expires: 'Never expire' }], subs: [], history: [],
    },
    nav: [['Investigation & response', [['alerts', 'Alerts']]], ['Actions & submissions', [['history', 'Action center: History'], ['subs', 'Submissions']]], ['Email & collaboration', [['explorer', 'Explorer: All email'], ['tabl', 'Tenant Allow/Block Lists']]]],
    start: 'alerts',
    pages: {
      alerts: { title: 'Alerts', list: { from: 'alerts', name: 'name', cols: [['Alert name', 'name'], ['Severity', 'sev'], ['Impacted asset', 'who']] }, row: { html: r => `<p>${r.note}</p>` } },
      explorer: {
        title: 'Explorer: All email', text: 'Copies of a message have one row for each recipient. Location now is the <b>Latest delivery location</b> of the real page.', acts: [{ l: 'Take action', blade: 'act' }],
        list: { from: 'mails', name: 'name', cols: [['Recipient and subject', 'name'], ['URL', r => wrap(r.url) || 'None'], ['Location now', 'loc'], ['Sender address', r => wrap(r.from)]] },
        row: { html: r => `<p>Received: ${r.date}. First delivered to: ${r.first}.</p>` },
      },
      history: { title: 'Action center: History', list: { from: 'history', name: 'name', empty: 'No actions yet.', cols: [['Action', 'name'], ['Messages', 'n'], ['Target', 'to']] } },
      subs: { title: 'Submissions', acts: [{ l: 'Submit to Microsoft for analysis', blade: 'sub' }], list: { from: 'subs', name: 'name', empty: 'No submissions yet.', cols: [['Submission', 'name'], ['Type', 'type'], ['Reason', 'why'], ['Category', r => r.cat || 'None']] } },
      tabl: {
        title: 'Tenant Allow/Block Lists', text: 'A block works on future mail and clicks. It also stops mail from Contoso to a blocked address.', acts: [{ l: 'Block domains and addresses', blade: 'dom' }, { l: 'Block URLs', blade: 'url' }],
        list: { from: 'blocks', name: 'value', cols: [['Value', 'value'], ['Type', 'type'], ['Action', 'action'], ['Remove on', 'expires']] },
        row: { acts: [{ l: 'Delete', do: drop('blocks', 'The entry is deleted.') }] },
      },
    },
    blades: {
      act: {
        title: 'Take action', save: 'Submit', text: 'Select messages, then one or more actions for them.', done: 'The action is submitted. You can follow it in the Action center.', into: 'history', steps: [
          { t: 'Choose response actions', f: [
            { k: 'msgs', l: 'Selected messages', type: 'many', o: s => s.mails.filter(m => m.loc !== 'Hard deleted').map(m => m.name) },
            { k: 'move', l: 'Move or delete', type: 'pick', opt: true, o: Object.keys(PLACE), help: 'Soft deleted items: the user can recover the message. Hard deleted items: only an administrator can.' },
            { k: 'why', l: 'Submit to Microsoft for review', type: 'pick', opt: true, o: WHY },
            { k: 'cat', l: 'Choose a category', type: 'pick', o: ['Phish', 'Malware', 'Spam'], show: v => v.why === THREAT },
            { k: 'ent', l: 'Select entities to block', type: 'many', opt: true, o: ['Sender address', 'Sender domain', 'URL'], show: v => v.why === THREAT, help: 'Blocks them for each selected message.' }] },
          { t: 'Choose target entities', f: [{ k: 'name', l: 'Name', type: 'text', help: 'You find the action under this name later.' }] }],
        check: v => (!v.move && !v.why ? 'Choose at least one action.' : ''),
        after: (s, v) => {
          v.n = v.msgs.length; v.to = [v.move, v.why].filter(Boolean).join(', ');
          for (const m of s.mails.filter(x => v.msgs.includes(x.name))) {
            if (v.move) m.loc = PLACE[v.move];
            if (v.why) s.subs.push({ name: m.name, type: 'Email', msg: m.name, why: v.why, cat: v.cat });
            if (v.ent.includes('Sender address')) block(s, m.from, 'Address', DAYS30);
            if (v.ent.includes('Sender domain')) block(s, domainOf(m.from), 'Domain', DAYS30);
            if (v.ent.includes('URL') && m.url) block(s, m.url, 'URL', DAYS30);
          }
        },
      },
      dom: {
        title: 'Block domains and addresses', save: 'Add', steps: [{ t: 'Block', f: [{ k: 'value', l: 'Domains and addresses', type: 'text', ph: 'One entry, or several with commas' }, { k: 'expires', l: 'Remove block entry after', type: 'pick', o: EXPIRES, def: DAYS30 }] }], into: 'blocks',
        check: v => (low(v.value).split(/[\s,;]+/).filter(Boolean).every(x => /^([^@\s/]+@)?[\w-]+(\.[\w-]+)+$/.test(x)) ? '' : 'Enter a domain, such as example.com, or an email address.'),
        after: (s, v) => { s.blocks.pop(); for (const x of low(v.value).split(/[\s,;]+/).filter(Boolean)) block(s, x, x.includes('@') ? 'Address' : 'Domain', v.expires); },
      },
      url: {
        title: 'Block URLs', save: 'Add', text: 'An entry without a path, such as example.com, also blocks every page and subdomain.', into: 'blocks', steps: [{ t: 'Block', f: [{ k: 'value', l: 'Add URLs with wildcards', type: 'text', ph: 'example.com or example.com/page' }, { k: 'expires', l: 'Remove block entry after', type: 'pick', o: EXPIRES, def: DAYS30 }] }],
        check: v => (/:\/\//.test(v.value) ? 'Leave out https://.' : /@/.test(v.value) || !/\w\.\w/.test(v.value) ? 'This is not a URL.' : ''), after: (s, v) => { s.blocks.pop(); for (const x of low(v.value).split(/[\s,;]+/).filter(Boolean)) block(s, x, 'URL', v.expires); },
      },
      sub: {
        title: 'Submit to Microsoft for analysis', save: 'Submit', into: 'subs', done: 'The item is submitted.', steps: [{ t: 'Submission', f: [
          { k: 'type', l: 'Select the submission type', type: 'pick', o: ['Email', 'URL'], def: 'Email' }, { k: 'msg', l: 'Email message', type: 'pick', o: s => s.mails.map(m => m.name), show: v => v.type === 'Email', help: 'The real form asks for the Network Message ID or the email file.' }, { k: 'link', l: 'URL', type: 'text', show: v => v.type === 'URL' },
          { k: 'why', l: 'Why are you submitting this to Microsoft?', type: 'pick', o: WHY }, { k: 'cat', l: 'Choose a category', type: 'pick', o: ['Phish', 'Malware', 'Spam'], show: v => v.why === THREAT },
          { k: 'stop', l: 'Block all emails from this sender or domain', type: 'toggle', show: v => v.type === 'Email' && v.why === THREAT }, { k: 'scope', l: 'Block', type: 'pick', o: ['Sender', 'Domain'], def: 'Sender', show: v => v.type === 'Email' && v.why === THREAT && v.stop }] }],
        after: (s, v) => { v.name = v.msg || v.link; const m = s.mails.find(x => x.name === v.msg); if (m && v.stop) block(s, v.scope === 'Domain' ? domainOf(m.from) : m.from, v.scope === 'Domain' ? 'Domain' : 'Address', DAYS30); },
      },
    },
    tasks: [
      { t: 'Remove <b>every copy of the campaign</b> that a user can still open. If you are wrong, the <b>users</b> must be able to get their message back.', obj: '2-1a',
        test: s => s.mails.filter(bad).every(m => m.loc === 'Soft deleted' || m.first === 'Quarantine' && m.loc === 'Quarantine'),
        why: 'The link holds the campaign together, not the sender or the subject. Users can also open Junk Email and Deleted Items. A soft delete leaves them a way back.', hint: 'Compare the URL column, not the subjects. Look at each folder that a user can open, and at who can undo each kind of delete.',
        how: [['go', 'explorer'], ['act', 'Take action'], ['set', 'msgs', ['Priya Nair: Your parcel is on hold', 'Noah Berg: Your parcel is on hold', 'Omar Haddad: Your parcel is on hold', 'Ana Silva: Shared invoice 20431', 'Luis Romero: Shared invoice 20431']], ['set', 'move', 'Soft deleted items'], ['set', 'name', 'Parcel campaign'], ['save']] },
      { t: 'Block <b>both senders</b>. The criminals own the domain of one of them and can invent new addresses there. The other is one stolen mailbox, and the supplier\'s <b>real invoices must still arrive</b>.', obj: '2-1a',
        test: s => blocked(s, 'parcel-desk.example', 'Domain') && blocked(s, 't.lane@fabrikam.com', 'Address') && !blocked(s, 'fabrikam.com', 'Domain') && !blocked(s, 'billing@fabrikam.com', 'Address'),
        why: 'Block as much as the attacker controls: a whole domain in one case, one address in the other. Blocking the supplier\'s domain would stop the invoices.', hint: 'Look at the sender addresses in Explorer. Ask for each domain: does anybody honest write from it?',
        how: [['go', 'tabl'], ['act', 'Block domains and addresses'], ['set', 'value', 'parcel-desk.example, t.lane@fabrikam.com'], ['set', 'expires', DAYS30], ['save']] },
      { t: 'A third sender could use the same website tomorrow. Block <b>every page</b> of it, for mail and for clicks.', obj: '2-1a',
        test: s => s.blocks.some(b => b.type === 'URL' && [LINK, `${LINK}/*`, `~${LINK}~`].includes(low(b.value))),
        why: 'The attacker can change the sender and the page, but the website is the same. A block of one page would miss the other one.', hint: 'The campaign uses two different pages on one website. Which entry covers both?',
        how: [['go', 'tabl'], ['act', 'Block URLs'], ['set', 'value', LINK], ['set', 'expires', DAYS30], ['save']] },
      { t: 'You are sure that this is phishing. Tell Microsoft about one message that the filter <b>let into an inbox</b>.', obj: '2-1a',
        test: s => s.subs.some(x => { const m = x.type === 'Email' && s.mails.find(y => y.name === x.msg); return m && bad(m) && m.first === 'Inbox' && x.why === THREAT && x.cat === 'Phish'; }),
        why: 'A submission teaches the filter what it missed. The message in quarantine was caught, so it teaches nothing new.', hint: 'Open a message in Explorer to see where it was first delivered. Then choose the reason for somebody who has no doubt.',
        how: [['go', 'subs'], ['act', 'Submit to Microsoft for analysis'], ['set', 'type', 'Email'], ['set', 'msg', 'Ana Silva: Shared invoice 20431'], ['set', 'why', THREAT], ['set', 'cat', 'Phish'], ['save']] },
    ],
    keep: [
      { t: 'normal messages must stay where they are.', test: s => s.mails.every(m => bad(m) || m.loc === m.first) },
      { t: 'the older block for prizes.example must stay.', test: s => blocked(s, 'prizes.example', 'Domain') },
      { t: 'mail from Contoso and from other partners must not be blocked.', test: s => !s.blocks.some(b => /(^|@)(contoso|northwindtraders|fabrikam)\.com/.test(b.value) && b.value !== 't.lane@fabrikam.com') },
    ],
  },

  {
    id: 'lab-identity', title: 'One stolen account, one false alarm', obj: '2-1b', mins: 14, portal: 'Microsoft Entra and Microsoft Defender',
    brief: 'Two accounts are at risk this morning. An attacker uses one of them, in the cloud and in the office network. The other belongs to a colleague on a business trip. Find out which is which, and give each what it needs.',
    state: {
      people: [
        { id: 'mei', name: 'Mei Tanaka', upn: 'mei.tanaka@contoso.com', risk: 'Medium', state: 'At risk', cloud: true, ad: true, pw: 0, sessions: 'Open', det: [['Dec 14, 13:20', 'Unfamiliar sign-in properties', 'Sign-in', '192.0.2.77, Winnipeg, Canada']], facts: ['The device was OPS-LT-14, a managed company laptop.', 'Mei used Teams and email in office hours.', 'Mei\'s manager has confirmed it by phone: Mei works at the Winnipeg depot this week.'] },
        { id: 'dana', name: 'Dana Wolfe', upn: 'dana.wolfe@contoso.com', risk: 'High', state: 'At risk', cloud: true, ad: true, pw: 0, sessions: `Open, one from ${THIEF}`, det: [['Dec 15, 02:14', 'Password spray', 'Sign-in', `${THIEF}, Amsterdam, Netherlands`], ['Dec 15, 02:14', 'Unfamiliar sign-in properties', 'Sign-in', `${THIEF}, Amsterdam, Netherlands`]], facts: ['The device was an unmanaged Linux computer.', 'At 03:05, the account signed in to the file server FILE-01.', 'Dana is on leave and did not work. Nobody needs the account today.'] },
        { id: 'omar', name: 'Omar Haddad', upn: 'omar.haddad@contoso.com', risk: 'None', state: 'Remediated', cloud: true, ad: true, pw: 0, sessions: 'Open', det: [['Dec 9, 10:02', 'Leaked credentials', 'User', 'Found outside Contoso']], facts: ['A new password closed this risk on December 9.'] },
      ],
      methods: [
        { name: 'Dana Wolfe: Authenticator on iPhone 14', who: 'dana', added: 'Mar 4, 2025, from the office', good: true },
        { name: 'Dana Wolfe: Authenticator on SM-A155F', who: 'dana', added: `Dec 15, 2026, 02:21, from ${THIEF}` },
        { name: 'Mei Tanaka: Authenticator on Pixel 8', who: 'mei', added: 'Dec 10, 2026, 09:12, from the office', good: true },
      ],
      log: [],
    },
    nav: [['Microsoft Entra: ID Protection', [['risky', 'Risky users']]], ['Microsoft Entra: Users', [['users', 'All users'], ['methods', 'Authentication methods']]], ['Microsoft Defender', [['ident', 'Assets: Identities'], ['log', 'Action center: History']]], ['Office network', [['aduc', 'Active Directory Users and Computers']]]],
    start: 'risky',
    pages: {
      risky: {
        title: 'Risky users', list: { from: 'people', name: 'name', cols: [['User', 'name'], ['Risk level', 'risk'], ['Risk state', 'state']] },
        row: { html: r => `<h3>Detections</h3>${table(['Time', 'Detection', 'Kind of risk', 'Where from'], r.det)}<h3>Notes of the night shift</h3><ul>${r.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`, acts: [
          { l: 'Confirm user compromised', do: compromised },
          { l: 'Confirm user safe', do: (r, s) => { r.risk = 'None'; r.state = 'Confirmed safe'; audit(s, `${r.name} confirmed as safe`, 'Microsoft Entra ID'); return 'The risk is removed. Entra ID learns again what is normal for this user.'; } },
          { l: 'Dismiss user risk', do: (r, s) => { r.risk = 'None'; r.state = 'Dismissed'; audit(s, `Risk of ${r.name} dismissed`, 'Microsoft Entra ID'); return 'The risk is closed. The password and the sessions are as before, and Entra ID learns nothing.'; } },
          { l: 'Reset password', do: () => 'Not possible here. This account comes from Active Directory, and Contoso does not write passwords back from the cloud.' },
          { l: 'Block user', when: r => r.cloud, do: (r, s) => { r.cloud = false; audit(s, `${r.name} disabled`, 'Microsoft Entra ID'); return 'Nobody can start a new cloud session with this account. Open sessions go on.'; } }] },
      },
      users: {
        title: 'All users', list: { from: 'people', name: 'name', cols: [['Display name', 'name'], ['User principal name', 'upn'], ['On-premises sync', () => 'Yes'], ['Account status', r => onOff(r.cloud)], ['Sessions', 'sessions']] },
        row: { acts: [{ l: 'Edit account status', blade: 'status' }, { l: 'Revoke sessions', do: revoke }] },
      },
      methods: {
        title: 'Authentication methods', text: 'What people use as a second proof when they sign in.', list: { from: 'methods', name: 'name', cols: [['User and method', 'name'], ['Added', 'added']] },
        row: { acts: [{ l: 'Delete', do: (r, s) => { if (!r.good && s.people.find(p => p.id === r.who).cloud) return 'The method was deleted, but the attacker can still sign in. A minute later the same phone is registered again.'; return drop('methods', 'The method is deleted. This phone can no longer approve a sign-in.')(r, s); } }] },
      },
      ident: {
        title: 'Identities', text: 'An action here works in each directory where the account exists.', list: { from: 'people', name: 'name', cols: [['Name', 'name'], ['Active Directory', r => onOff(r.ad)], ['Microsoft Entra ID', r => onOff(r.cloud)], ['Likelihood of compromise', r => (r.score ?? (atRisk(r) ? r.risk : 'None'))]] },
        row: { acts: [
          { l: 'Disable', blade: 'disable', when: r => r.ad || r.cloud }, { l: 'Enable', when: r => !r.ad || !r.cloud, do: (r, s) => { r.ad = true; r.cloud = true; audit(s, `${r.name} enabled`, 'Both directories'); return 'The account can sign in again in both directories.'; } },
          { l: 'Revoke session', do: revoke }, { l: 'Mark as compromised', do: compromised },
          { l: 'Force password change', do: (r, s) => { audit(s, `${r.name} must change password`, 'Active Directory'); return 'The next sign-in must choose a new password. Until then, the old one is still stored.'; } },
          { l: 'Reset risk', do: r => { r.score = 'None'; return 'The score in Defender is cleared. The account and the risk in Entra ID are as before.'; } }] },
      },
      log: { title: 'Action center: History', list: { from: 'log', name: 'what', empty: 'No actions yet.', cols: [['Action', 'what'], ['Carried out in', 'where'], ['Action source', 'by']] } },
      aduc: {
        title: 'Active Directory Users and Computers', text: 'Domain: contoso.com. Changes here reach Entra ID with the next sync, not at once.', list: { from: 'people', name: 'name', cols: [['Name', 'name'], ['Account', r => onOff(r.ad)], ['Password resets today', r => String(r.pw)]] },
        row: { acts: [
          { l: 'Disable Account', when: r => r.ad, do: r => { r.ad = false; return 'The account can no longer sign in to computers and servers in the office. The next sync has not run yet.'; } },
          { l: 'Enable Account', when: r => !r.ad, do: r => { r.ad = true; return 'The account can sign in to the office network again.'; } },
          { l: 'Reset Password', do: r => { r.pw++; return r.pw === 1 ? 'The password is changed. The one before it is still remembered.' : 'The password is changed again.'; } }] },
      },
    },
    blades: {
      status: { title: 'Account status', text: 'This controls sign-ins to Microsoft 365 and other cloud apps.', steps: [{ t: 'Status', f: [{ k: 'cloud', l: 'Account enabled', type: 'toggle' }] }] },
      disable: { title: 'Disable', save: 'Disable', steps: [{ t: 'Accounts', f: [{ k: 'dis', l: 'Accounts', type: 'many', o: ['Active Directory', 'Microsoft Entra ID'], help: 'This identity has an account in each directory.' }] }], done: 'The action is submitted. Sessions that are open go on.', after: (s, v, r) => { if (v.dis.includes('Active Directory')) r.ad = false; if (v.dis.includes('Microsoft Entra ID')) r.cloud = false; r.dis = []; audit(s, `${r.name} disabled`, v.dis.join(', ')); } },
    },
    tasks: (() => {
      const p = (s, id) => s.people.find(x => x.id === id);
      return [
        { t: 'Read both cases. For the <b>false alarm</b>, close the risk so that Entra ID <b>learns</b> that this is normal.', obj: '2-1b', test: s => p(s, 'mei').state === 'Confirmed safe',
          why: 'The managed laptop, the normal work, and the manager all point to the real user. Dismiss is for a real risk that did no harm, and teaches nothing.', hint: 'Compare the device, what happened afterwards, and the notes. Then compare the messages of the two ways to close a risk.', how: [['go', 'risky'], ['row', 'Mei Tanaka'], ['act', 'Confirm user safe']] },
        { t: 'Shut the attacker out of the <b>cloud and the office network</b>. No session may stay open. Do not wait for the next sync.', obj: '2-1c', test: s => { const d = p(s, 'dana'); return !d.ad && !d.cloud && d.sessions === 'None'; },
          why: 'The two directories are separate, so you act in both. Close the entrance first and end the sessions second, or the attacker signs in again in between.', hint: 'Check three things for this account: its status in each directory, and its sessions. If a session comes back, think about the order.',
          how: [['go', 'ident'], ['row', 'Dana Wolfe'], ['act', 'Disable'], ['set', 'dis', ['Active Directory', 'Microsoft Entra ID']], ['save'], ['act', 'Revoke session']] },
        { t: 'The attacker knows the password and may hold a copy of its hash. Make sure that the <b>old password is no longer remembered</b> in the office network.', obj: '2-1c', test: s => p(s, 'dana').pw >= 2,
          why: 'After one reset, the old password can still work for a short time in Active Directory. Microsoft advises two resets for an account that is synced to the cloud.', hint: 'The page where the password lives tells you after a reset what is still remembered.', how: [['go', 'aduc'], ['row', 'Dana Wolfe'], ['act', 'Reset Password'], ['act', 'Reset Password']] },
        { t: 'Remove the <b>way back</b> that the attacker has added. The owner must keep their own.', obj: '2-1b', test: s => !s.methods.some(m => m.who === 'dana' && !m.good) && s.methods.filter(m => m.good).length === 2,
          why: 'With their own phone, the attacker could approve sign-ins after the account is turned on again. The time and the address show which phone it is.', hint: 'Which second proof was added at night, from the address of the attack? If it comes back, somebody can still sign in.', how: [['go', 'methods'], ['row', 'Dana Wolfe: Authenticator on SM-A155F'], ['act', 'Delete']] },
        { t: 'Record in Entra ID that this attack was <b>real</b>. The risk must stay open while the case is open.', obj: '2-1b', test: s => p(s, 'dana').state === 'Confirmed compromised',
          why: 'It sets the user risk to High, so risk policies act, and Microsoft learns from it. It is only a mark, so it does not replace the other steps.', hint: 'You need the opposite of a dismissal. The score in Defender is a different thing.', how: [['go', 'risky'], ['row', 'Dana Wolfe'], ['act', 'Confirm user compromised']] },
      ];
    })(),
    keep: [
      { t: 'Mei and Omar must still be able to work, with their sessions and passwords.', test: s => s.people.every(p => p.id === 'dana' || p.ad && p.cloud && p.pw === 0 && p.sessions === 'Open') },
      { t: 'the phones of the real users must stay.', test: s => s.methods.filter(m => m.good).length === 2 },
      { t: 'the closed case of Omar must stay closed.', test: s => s.people.find(p => p.id === 'omar').state === 'Remediated' },
    ],
  },

  {
    id: 'lab-audit', title: 'Who did it, and where is it?', obj: '2-3a', mins: 13, portal: 'Microsoft Purview',
    brief: 'On Monday, December 14, a thief used Priya\'s account. The lawyers ask what the thief did, and where certain content is stored. These are two kinds of questions, and each has its own search. Search only as widely as the question needs.',
    state: {
      jobs: [{ name: 'File deletions, December 14', start: MON, end: MON, ops: ['FileDeleted'], users: [] }],
      searches: [{ name: 'HR request 14', src: ['Grace Kim'], loc: LOC[1], q: 'subject:"Bank holidays"' }],
      policies: [{ name: 'Finance, one year', users: 'Priya Nair, Omar Haddad, Ana Silva', time: '1 year', prio: '10' }],
      cases: [{ name: 'Content Search', state: 'Active', note: 'All content searches are in this case. Open it from the menu.' }, { name: 'Contract dispute 2025', state: 'Closed', note: 'This case has no searches that are still in use.' }],
    },
    nav: [['Audit', [['audit', 'Search'], ['policies', 'Policies']]], ['eDiscovery', [['cases', 'Cases'], ['content', 'Content Search']]]],
    start: 'cases',
    pages: {
      audit: {
        title: 'Audit: Search', text: 'Finds records of what people and administrators did. It does not show what an item says.', acts: [{ l: 'New search', blade: 'audit' }],
        list: { from: 'jobs', name: 'name', cols: [['Search name', 'name'], ['Job status', () => 'Completed'], ['Total results', r => String(records(r).length)]] },
        row: { html: r => `<p>From ${r.start} to ${r.end} (UTC). Activities: ${esc(r.ops.join(', ') || 'all')}. Users: ${esc(r.users.join(', ') || 'everyone')}.</p>${records(r).length ? table(['Date (UTC)', 'User', 'Activity', 'Item', 'IP address'], records(r).map(x => [`${x[0]} ${x[1]}`, x[2], x[3], x[4], x[5]])) : '<p>No records found.</p>'}`, acts: [{ l: 'Delete', do: drop('jobs', 'The search job is deleted. The audit records stay.') }] },
      },
      policies: { title: 'Audit: Policies', text: 'A retention policy keeps new audit records longer. It brings no old records back.', list: { from: 'policies', name: 'name', cols: [['Policy name', 'name'], ['Users', 'users'], ['Duration', 'time'], ['Priority', 'prio']] } },
      cases: { title: 'eDiscovery: Cases', list: { from: 'cases', name: 'name', cols: [['Case name', 'name'], ['Status', 'state']] }, row: { html: r => `<p>${r.note}</p>` } },
      content: {
        title: 'Content Search', text: 'Finds the items themselves: email, Teams chats, and files. It does not show who opened them.', acts: [{ l: 'Create a search', blade: 'content' }],
        list: { from: 'searches', name: 'name', cols: [['Search name', 'name'], ['Data sources', 'src'], ['Locations to include', 'loc'], ['Items found', r => String(found(r).length)]] },
        row: { html: r => `<pre class="po-pre">${esc(r.q || '(no conditions)')}</pre>${found(r).length ? `<h3>Sample</h3>${table(['Item', 'Type', 'Where', 'Author or sender', 'Date'], found(r).map(i => [i.title, i.type, i.where, i.from, i.date]))}` : '<p>No items found.</p>'}`, acts: [{ l: 'Edit', blade: 'edit' }, { l: 'Delete', do: drop('searches', 'The search is deleted. The items it found stay.') }] },
      },
    },
    blades: (() => {
      const f = [
        { t: 'Details and data sources', f: [{ k: 'name', l: 'Search name', type: 'text' }, { k: 'src', l: 'Data sources', type: 'many', o: [ALL, ...PEOPLE, ...SITES], help: 'A person stands for their mailbox, Teams chats, and OneDrive.' }, { k: 'loc', l: 'Locations to include', type: 'pick', o: LOC, def: LOC[0], help: 'Teams chats are stored in mailboxes. OneDrive counts as a site.' }] },
        { t: 'Query', f: [{ k: 'q', l: 'KeyQL', type: 'text', opt: true, ph: 'from:sam@contoso.com AND subject:"load plan"', help: 'If this is empty, the search finds everything in the data sources.' }] },
      ];
      const check = (v, s, r) => { if (s.searches.some(x => x !== r && low(x.name) === low(v.name))) return 'A search with this name exists already.'; try { keyql(v.q); return ''; } catch (e) { return e.message; } };
      return {
        audit: {
          title: 'Search the audit log', save: 'Search', into: 'jobs', done: 'The search job is complete. Select it to see the records.', steps: [{ t: 'Search', f: [
            { k: 'start', l: 'Start date (UTC)', type: 'text', def: '2026-12-08' }, { k: 'end', l: 'End date (UTC)', type: 'text', def: '2026-12-15', help: 'In this copy, the whole end date is included.' },
            { k: 'ops', l: 'Activities, operation names', type: 'many', opt: true, o: ['MailItemsAccessed', ...RULES, 'FileDownloaded', 'FileDeleted', 'HardDelete', 'Consent to application.'], help: 'If you choose none, the search finds all activities.' },
            { k: 'users', l: 'Users', type: 'many', opt: true, o: PEOPLE, help: 'The people who did it. If you choose none, the search finds everyone.' }, { k: 'name', l: 'Search name', type: 'text' }] }],
          check: (v, s) => (!day(v.start) || !day(v.end) ? 'Write each date as year, month, and day, such as 2026-12-08.' : v.end < v.start ? 'The end date is before the start date.' : s.jobs.some(j => low(j.name) === low(v.name)) ? 'A search with this name exists already.' : ''),
        },
        content: { title: 'Create a search', save: 'Run query', into: 'searches', check, steps: f, done: 'The query is complete. Select the search to see a sample.' },
        edit: { title: 'Edit the search', save: 'Run query', check, steps: f, done: 'The query is complete.' },
      };
    })(),
    tasks: [
      { t: 'Which messages were <b>opened</b> with Priya\'s account on December 14? Search for that activity, that person, and that day only.', obj: '2-3a', test: s => s.jobs.some(j => j.start === MON && j.end === MON && same(j.ops, ['MailItemsAccessed']) && same(j.users, ['Priya Nair'])),
        why: '"Opened" is an action, so the answer is in the audit log. The result holds Priya\'s own records too. The address tells them from the thief\'s.', hint: 'Look for the verb in the question. Then choose the activity for mail items, not for files.',
        how: [['go', 'audit'], ['act', 'New search'], ['set', 'start', MON], ['set', 'end', MON], ['set', 'ops', ['MailItemsAccessed']], ['set', 'users', ['Priya Nair']], ['set', 'name', 'Mail opened by Priya'], ['save']] },
      { t: 'The thief may have been in <b>other mailboxes</b> too. Find every inbox rule that was <b>made or changed</b> on December 14, in the browser and in desktop Outlook, and nothing else.', obj: '2-3a', test: s => s.jobs.some(j => j.start === MON && j.end === MON && same(j.ops, RULES) && !j.users.length),
        why: 'A new rule, a changed rule, and a rule from desktop Outlook have three different names. The wide search finds the thief\'s address in Ana\'s mailbox too.', hint: 'You do not know whose mailbox it is, so do not guess a user. Count the activities that have to do with rules.',
        how: [['go', 'audit'], ['act', 'New search'], ['set', 'start', MON], ['set', 'end', MON], ['set', 'ops', RULES], ['set', 'users', []], ['set', 'name', 'Inbox rules'], ['save']] },
      { t: 'The thief opened the <b>carrier bank list</b>. Where is it stored or mentioned? Find each email, chat, and file at Contoso with <b>exactly this phrase</b>.', obj: '2-3a', test: s => s.searches.some(c => c.src.includes(ALL) && c.loc === LOC[0] && c.q && finds(c, i => low(`${i.title} ${i.text}`).includes(BANK))),
        why: 'This question is about content. Quotation marks keep the words together, and files need the sites as well as the mailboxes.', hint: 'You need every place, also OneDrive and SharePoint. If the sample shows bank holidays, the words were searched one by one.',
        how: [['go', 'content'], ['act', 'Create a search'], ['set', 'name', 'Bank list'], ['set', 'src', [ALL]], ['set', 'loc', LOC[0]], ['set', 'q', `"${BANK}"`], ['save']] },
      { t: `Prepare a purge. Find the copies of the email <b>${FAKE}</b> from <b>${BAIT}</b> in <b>all mailboxes</b>, and no sites. Other mail with this subject, or from this sender, must not be found.`, obj: '2-3a',
        test: s => s.searches.some(c => c.src.includes(ALL) && c.loc === LOC[1] && c.q && finds(c, i => i.from === BAIT && i.title === FAKE)),
        why: 'A purge deletes whatever the search found, so both conditions must be true. AND in capitals does that, and a space would mean OR. A purge does not reach sites.', hint: 'Look at the sample: is there a message from Omar, or an invoice? Then one of the two conditions is enough for your query.',
        how: [['go', 'content'], ['act', 'Create a search'], ['set', 'name', 'Fake bank details'], ['set', 'src', [ALL]], ['set', 'loc', LOC[1]], ['set', 'q', `from:${BAIT} AND subject:"${FAKE}"`], ['save']] },
    ],
    keep: [{ t: 'the search for the HR request belongs to somebody else and must stay as it was.', test: s => s.searches.some(c => c.name === 'HR request 14' && same(c.src, ['Grace Kim']) && c.q === 'subject:"Bank holidays"' && c.loc === LOC[1]) }, { t: 'the search for file deletions must stay.', test: s => s.jobs.some(j => j.name === 'File deletions, December 14') }],
  },

  {
    id: 'lab-hunt', title: 'Hunt for hidden commands, then search a year of logs', obj: '3-1a', mins: 15, portal: 'Microsoft Defender',
    brief: 'You think that somebody runs hidden commands on Contoso\'s computers. Write the query that shows it, keep the evidence, and then use the data lake to find out how far it goes. The practice data ends on December 15, 2026, at 09:00 UTC.',
    state: {
      queries: [
        { name: 'New inbox rules', source: 'Custom', q: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| project Timestamp, AccountDisplayName, IPAddress, ObjectName', map: [], tactics: ['Defense Evasion'] },
        { name: 'Refused connections by address', source: 'Solution', q: 'CommonSecurityLog\n| where DeviceAction == "deny"\n| summarize Tries = count() by SourceIP', map: ['IP: SourceIP'], tactics: ['Discovery'] },
      ],
      hunts: [{ name: 'Rules that hide mail', desc: 'Somebody makes inbox rules to hide mail.', hyp: 'Validated', status: 'Closed', comments: ['The rule named "." in the mailbox of Priya Nair, from 203.0.113.45.'], copies: [{ name: 'New inbox rules', q: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| project Timestamp, AccountDisplayName, IPAddress, ObjectName' }] }],
      sums: [], searches: [],
      jobs: [{ name: 'Nightly admin sign-ins', on: true, dest: WS, table: 'AdminSignins_KQL_CL', when: 'Scheduled job', freq: 'Daily', every: '1', q: 'SigninLogs\n| where TimeGenerated between (ago(1455m) .. ago(15m))\n| where AppDisplayName == "Azure Portal"\n| project EventTime = TimeGenerated, UserPrincipalName, IPAddress' }],
    },
    nav: [['Investigation & response', [['adv', 'Advanced hunting'], ['queries', 'Hunts: Queries'], ['hunts', 'Hunts: Hunts'], ['sums', 'Summary rules']]], ['Microsoft Sentinel', [['search', 'Search'], ['jobs', 'Data lake exploration: Jobs']]]],
    start: 'adv',
    pages: {
      adv: { title: 'Advanced hunting', text: 'Try your query here first.', kql: 'DeviceProcessEvents\n| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine\n| take 10' },
      queries: {
        title: 'Hunts: Queries', acts: [{ l: 'New query', blade: 'query' }, { l: 'Create new hunt', blade: 'hunt' }],
        list: { from: 'queries', name: 'name', cols: [['Query', 'name'], ['Source', 'source'], ['Results', r => String(tryRun(r.q)?.rows.length ?? 'Error')], ['Tactics', 'tactics']] },
        row: { html: r => pre(r.q) + resultTable(r.q), acts: [{ l: 'Edit', blade: 'editquery', when: r => r.source === 'Custom' }, { l: 'Delete', when: r => r.source === 'Custom', do: drop('queries', 'The query is deleted. Copies in hunts stay.') }] },
      },
      hunts: {
        title: 'Hunts: Hunts', acts: [{ l: 'New hunt', blade: 'hunt' }], list: { from: 'hunts', name: 'name', cols: [['Hunt name', 'name'], ['Hypothesis', 'hyp'], ['Status', 'status'], ['Comments', r => String(r.comments.length)]] },
        row: { html: r => `<p>${esc(r.desc)}</p>${r.copies.map(c => `<h3>Query: ${esc(c.name)}</h3>${resultTable(c.q)}`).join('')}<h3>Comments</h3>${r.comments.length ? `<ul>${r.comments.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p>No comments yet.</p>'}`,
          acts: [{ l: 'Add comment', blade: 'comment' }, { l: 'Update hypothesis and status', blade: 'state' }, { l: 'Delete', do: drop('hunts', 'The hunt is deleted, with its comments.') }] },
      },
      sums: { title: 'Summary rules', text: 'A summary rule starts with new data. It never looks back.', acts: [{ l: 'Create', blade: 'sum' }], list: { from: 'sums', name: 'name', empty: 'No summary rules yet.', cols: [['Name', 'name'], ['Destination table', r => `${r.table}_CL`], ['Run every', 'bin']] }, row: { html: r => pre(r.q), acts: [{ l: 'Delete', do: drop('sums', 'The summary rule is deleted.') }] } },
      search: { title: 'Search', text: 'A search job copies matching rows of one table into a new table. It cannot count or join.', acts: [{ l: 'Start a search job', blade: 'search' }], list: { from: 'searches', name: 'table', empty: 'No search jobs yet.', cols: [['Results table', 'table'], ['Searched table', 'src'], ['Search term', 'word'], ['Time range', 'range']] }, row: { acts: [{ l: 'Delete', do: drop('searches', 'The results table is deleted.') }] } },
      jobs: {
        title: 'Jobs', text: 'KQL jobs read the data lake and save their result in a table.', acts: [{ l: 'Create job', blade: 'job' }],
        list: { from: 'jobs', name: 'name', cols: [['Job name', 'name'], ['Destination table', 'table'], ['Runs', r => (r.when === 'One time' ? 'One time' : `${r.freq}, every ${r.every}`)], ['Status', r => (r.when === 'One time' ? 'Completed' : onOff(r.on))]] },
        row: { html: r => pre(r.q), acts: [{ l: 'Edit', blade: 'editjob' }, { l: 'Disable', when: r => r.on && r.when !== 'One time', do: r => { r.on = false; return 'The job is disabled. A run that has started goes on.'; } }, { l: 'Enable', when: r => !r.on, do: r => { r.on = true; return 'The job is enabled.'; } }, { l: 'Delete', do: drop('jobs', 'The job is deleted. The table with its results stays.') }] },
      },
    },
    blades: (() => {
      const name = (l = 'Name') => ({ k: 'name', l, type: 'text' });
      const taken = (key, v, s, r) => (s[key].some(x => x !== r && low(x.name) === low(v.name)) ? 'This name exists already.' : '');
      const q = [{ t: 'Query', f: [name(), { k: 'desc', l: 'Description', type: 'text', opt: true }, { k: 'q', l: 'Custom query', type: 'kql' }, { k: 'map', l: 'Entity mapping', type: 'many', opt: true, o: ['Account: AccountName', 'Host: DeviceName', 'IP: RemoteIP', 'IP: SourceIP'], help: 'The columns must be in the result of your query.' }, { k: 'tactics', l: 'Tactics', type: 'many', opt: true, o: ['Initial Access', 'Execution', 'Defense Evasion', 'Discovery', 'Exfiltration'] }] }];
      const qCheck = (v, s, r) => { const e = taken('queries', v, s, r) || queryError(v.q); if (e) return e; const cols = run(v.q, DB).cols.map(c => c.n), miss = v.map.map(m => m.split(': ')[1]).find(c => !cols.includes(c)); return miss ? `The result of your query has no column ${miss}, so it cannot be an entity.` : ''; };
      const job = [
        { t: 'Job details', f: [name('Job name'), { k: 'desc', l: 'Job description', type: 'text', opt: true }, { k: 'dest', l: 'Select workspace', type: 'pick', o: [WS, LAKE], help: 'A Sentinel workspace saves to the analytics tier. System tables save to the data lake tier (preview).' }, { k: 'table', l: 'New table name', type: 'text', help: 'The ending is added for you.' }] },
        { t: 'Prepare the query', f: [{ k: 'q', l: 'Query', type: 'kql' }], text: 'Run query uses the practice data, which is one week. The job reads the whole data lake.' },
        { t: 'Schedule the query job', f: [{ k: 'when', l: 'When to run', type: 'pick', o: ['One time', 'Scheduled job'], def: 'One time' }, { k: 'freq', l: 'Repeat frequency', type: 'pick', o: ['By minute', 'Hourly', 'Daily', 'Weekly', 'Monthly'], show: v => v.when === 'Scheduled job' }, { k: 'every', l: 'Repeat every', type: 'text', def: '1', show: v => v.when === 'Scheduled job' }] }];
      const jCheck = (v, s, r) => (/[#-]/.test(v.name) ? 'A job name cannot contain # or -.' : /\W/.test(v.table) ? 'Use only letters, digits, and _ in the table name.' : v.when === 'Scheduled job' && !(+v.every > 0) ? 'Repeat every must be a number.' : taken('jobs', v, s, r) || queryError(v.q));
      const jAfter = (s, v, r) => { const x = r || v; x.table = v.table.replace(/_KQL(_CL)?$/, '') + (v.dest === LAKE ? '_KQL' : '_KQL_CL'); x.on = r ? r.on : true; };
      const jobDone = 'The job is submitted. A one-time job starts now. A scheduled job starts 30 minutes from now or later.';
      return {
        query: { title: 'Create custom query', save: 'Create', into: 'queries', steps: q, check: qCheck, after: (s, v) => { v.source = 'Custom'; } }, editquery: { title: 'Edit query', steps: q, check: qCheck },
        hunt: { title: 'Create new hunt', save: 'Create', into: 'hunts', done: 'The hunt is created, with its own copies of the queries.', check: (v, s) => taken('hunts', v, s), steps: [{ t: 'Hunt', f: [name('Hunt name'), { k: 'desc', l: 'Description', type: 'text', opt: true, help: 'A good place for your hypothesis, in one sentence.' }, { k: 'qs', l: 'Queries', type: 'many', opt: true, o: s => s.queries.map(x => x.name) }, ...huntState] }], after: (s, v) => { v.comments = []; v.copies = s.queries.filter(x => v.qs.includes(x.name)).map(x => ({ name: x.name, q: x.q })); } },
        comment: { title: 'Add comment', save: 'Comment', done: 'The comment is saved in the hunt.', steps: [{ t: 'Comment', f: [{ k: 'text', l: 'Comment', type: 'text' }] }], after: (s, v, r) => { r.comments.push(v.text); r.text = ''; } },
        state: { title: 'Update hypothesis and status', steps: [{ t: 'State', f: huntState }] },
        sum: { title: 'Summary rule wizard', save: 'Save', into: 'sums', check: (v, s) => taken('sums', v, s) || queryError(v.q), steps: [{ t: 'General', f: [name(), { k: 'table', l: 'Destination table', type: 'text' }] }, { t: 'Set summary logic', f: [{ k: 'q', l: 'Query', type: 'kql' }, { k: 'bin', l: 'Run every', type: 'pick', o: ['20 minutes', '1 hour', '1 day'], def: '1 day' }] }] },
        search: { title: 'Search job', save: 'Run search job', into: 'searches', done: 'The search job runs. The rows arrive in the new table.', steps: [{ t: 'Search', f: [{ k: 'src', l: 'Table', type: 'pick', o: ['CommonSecurityLog', 'SigninLogs', 'Syslog'] }, { k: 'word', l: 'Search', type: 'text' }, { k: 'range', l: 'Time range', type: 'pick', o: ['Last 30 days', 'Last 90 days', 'Last year'] }, { k: 'table', l: 'New table name', type: 'text' }] }], after: (s, v) => { v.table = `${v.table.replace(/_SRCH$/, '')}_SRCH`; } },
        job: { title: 'Create a new KQL job', save: 'Submit', into: 'jobs', steps: job, check: jCheck, after: jAfter, done: jobDone }, editjob: { title: 'Edit job', save: 'Submit', steps: job, check: jCheck, after: jAfter, done: jobDone },
      };
    })(),
    tasks: [
      { t: 'Save a hunting query that finds <b>every program start with an encoded command</b>, except the nightly backup, which <code>BackupAgent.exe</code> starts. An attacker could use any account and any device, so do not exclude those. Map the <b>account</b> and the <b>device</b> as entities.', obj: '3-1a', test: s => !!myQuery(s),
        why: 'You left out one known cause, the program that starts the backup. A filter on svc-backup or FILE-01 would hide an attacker who uses them.', hint: 'The option is written -enc or -EncodedCommand. Exclude by InitiatingProcessFileName, and keep AccountName and DeviceName in the result. One row should be left.',
        how: [['go', 'queries'], ['act', 'New query'], ['set', 'name', 'Encoded commands'], ['set', 'q', HQ], ['set', 'map', ['Account: AccountName', 'Host: DeviceName']], ['set', 'tactics', ['Execution']], ['save']] },
      { t: 'Create a hunt named <b>Hidden commands</b> that holds your query and no other.', obj: '3-2a', test: s => !!myHunt(s), why: 'A hunt keeps one idea, its queries, and its evidence together. It has its own copy of the query, so later changes do not alter it.', hint: 'Create the hunt after the query is right, because the hunt takes a copy. Select only your query.',
        how: [['go', 'queries'], ['act', 'Create new hunt'], ['set', 'name', 'Hidden commands'], ['set', 'desc', 'Somebody runs hidden commands on our computers.'], ['set', 'qs', ['Encoded commands']], ['save']] },
      { t: 'Open the hunt and read the result. Save the evidence as a <b>comment</b> with the account and the device, and set the <b>hypothesis</b> to what you found. The hunt stays open, because your work goes on.', obj: '3-2a', test: s => { const h = myHunt(s); return !!h && h.hyp === 'Validated' && h.status !== 'Closed' && h.comments.some(c => /sam[. ]?ortiz/i.test(c) && /ap-lt-07/i.test(c)); },
        why: 'The next reader sees what you found without running anything. The hypothesis was right, and the status says that work is left.', hint: 'The row in the hunt names an account and a laptop. Does it support your idea or not?',
        how: [['go', 'hunts'], ['row', 'Hidden commands'], ['act', 'Add comment'], ['set', 'text', 'sam.ortiz ran an encoded PowerShell command on AP-LT-07 on December 14 at 13:05 UTC.'], ['save'], ['act', 'Update hypothesis and status'], ['set', 'hyp', 'Validated'], ['set', 'status', 'Active'], ['save']] },
      { t: `The program behind it calls <code>${HOME}</code>. Which computers contacted this address in the <b>past year</b> (365 days)? Old firewall logs (<code>CommonSecurityLog</code>) are only in the data lake. You need <b>one row for each computer with its number of connections</b>, once. The result is rarely read, so keep it in the <b>cheapest place</b>.`, obj: '3-2a',
        test: s => s.jobs.some(j => j.when === 'One time' && j.dest === LAKE && yearOk(j.q)),
        why: 'A KQL job can count years of data in the lake. A search job only copies rows, and a summary rule starts today. System tables keep the result in the lake tier.', hint: 'You need totals from old data, one time. Which tool can look back and count? Then compare the two places for the result.',
        how: [['go', 'jobs'], ['act', 'Create job'], ['set', 'name', 'Relay address past year'], ['set', 'dest', LAKE], ['set', 'table', 'RelayPastYear'], ['set', 'q', JQ('TimeGenerated > ago(365d)')], ['set', 'when', 'One time'], ['save']] },
      { t: 'An <b>analytics rule</b> will read the same count <b>every night</b>, always for 24 hours of logs. Rows need up to 15 minutes to reach the lake. No row may be missed or counted twice.', obj: '3-2a',
        test: s => s.jobs.some(j => j.on && j.when === 'Scheduled job' && j.freq === 'Daily' && +j.every === 1 && j.dest === WS && nightOk(j.q)),
        why: 'Rules read only the analytics tier. The window is 24 hours long and ends 15 minutes ago, so late rows are in, and no two runs overlap.', hint: 'Where can a rule read? Then move both ends of the window by the delay: 24 hours are 1,440 minutes.',
        how: [['go', 'jobs'], ['act', 'Create job'], ['set', 'name', 'Relay address each night'], ['set', 'dest', WS], ['set', 'table', 'RelayNightly'], ['set', 'q', JQ('TimeGenerated between (ago(1455m) .. ago(15m))')], ['set', 'when', 'Scheduled job'], ['set', 'freq', 'Daily'], ['set', 'every', '1'], ['save']] },
    ],
    keep: [
      { t: 'the two older queries must stay.', test: s => ['New inbox rules', 'Refused connections by address'].every(n => s.queries.some(q => q.name === n)) },
      { t: 'the job for admin sign-ins must stay enabled and unchanged.', test: s => s.jobs.some(j => j.name === 'Nightly admin sign-ins' && j.on && j.dest === WS && j.freq === 'Daily' && j.q.includes('ago(1455m) .. ago(15m)')) },
      { t: 'the closed hunt must stay as it was.', test: s => s.hunts.some(h => h.name === 'Rules that hide mail' && h.hyp === 'Validated' && h.status === 'Closed') },
    ],
  },
];
