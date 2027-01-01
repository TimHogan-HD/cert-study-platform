// The incident desk of SC-200 (#desk, drawn by js/desk.js): one attack, from the first alert to closing the incident.
// It runs on the query console's practice data, where every start gives the people, laptops, addresses, domains, the file and
// the app new names. So a query has to be read from the alerts and the tables, not remembered. Nothing in here touches the page.
//
// incident(seed) returns
//   { db, intro, queue, story, groups, entities, risks, steps, start(): a fresh state }
//   queue:    [{ id, title, sev, last, alerts, facts: [line], check(new values, state): what is wrong, or '' }]
//   story:    [{ t: time, h: text, src: product and severity }] for an alert, or { t, h, need: task id } for what a task finds
//   entities: [{ id, g: group, name, about, now(s): its state in words, acts: [{ l: label, off(s): greyed out, do(s): message }] }]
//             A wrong choice returns { no: why }, and changes nothing. So a reader can always go on.
//   risks:    [{ h, open(s) }], what the attacker can still do
//   steps:    [{ t: name, tasks }]. A task is right when test(s) is true, or when all of `find` has been tapped in query results.
//   task:     { id, t: short name, q: HTML, hint, note: shown when right, tab: where it is done, and
//               find: [[accepted values], ...], a: a query that shows them, or test(s) and how: [['act', entity, label] or ['inc', id, values]] }
// Everything that is text and not marked HTML is escaped by the page.
import { DB, COLS } from './data.js';

const FIRST = 'Abel Alma Boris Carla Dario Edda Emil Farah Goran Hilda Ines Jonas Kira Leon Maya Nils Olga Paolo Rita Selma Theo Uma Viktor Yara'.split(' ');
const LAST = 'Abbott Brandt Castro Dalton Engel Ferris Gomez Hale Ibsen Jansen Keller Lowe Marsh Novak Olsen Parker Quinn Ramos Sander Tate Usher Vargas Wells Young'.split(' ');
const STAFF = ['Priya Nair', 'Sam Ortiz', 'Dana Wolfe', 'Luis Romero', 'Mei Tanaka', 'Omar Haddad', 'Grace Kim', 'Noah Berg', 'Ana Silva', 'Tom Reyes', 'Ivy Chen', 'Raj Patel'];
const LAPTOPS = ['AP-LT-07', 'IT-LT-02', 'AP-LT-03', 'OPS-LT-11', 'OPS-LT-14', 'FIN-LT-05', 'HR-LT-01', 'OPS-LT-19', 'FIN-LT-08', 'IT-LT-04', 'SAL-LT-06', 'SAL-LT-09'];
const account = name => name.toLowerCase().replace(' ', '.');
const MULTI = 'True positive: Multistage attack', NOT = 'Not set';
export const OWNERS = ['Unassigned', 'You'], STATUS = ['Active', 'In progress', 'Resolved'];
export const CLASSES = [NOT, MULTI, 'True positive: Compromised account', 'True positive: Malware', 'True positive: Phishing', 'Informational, expected activity: Line-of-business application', 'Informational, expected activity: Security test', 'False positive: Not malicious', 'False positive: Not enough data to validate'];

// New names for one run. The same seed always gives the same ones, so a reader can come back to a half-finished incident.
function names(seed) {
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }, one = a => mix(a)[0];
  const first = mix(FIRST), last = mix(LAST), nums = mix(Array.from({ length: 70 }, (_, i) => i + 20)), last8 = mix(Array.from({ length: 150 }, (_, i) => i + 95)), to = new Map();
  const people = Object.fromEntries(STAFF.map((n, i) => { const name = `${first[i]} ${last[i]}`; to.set(n, name); to.set(account(n), account(name)); return [n, { name, id: account(name), upn: `${account(name)}@contoso.com` }]; }));
  const swap = (a, b) => { to.set(a, b); return b; }, both = (a, b) => { to.set(a.toLowerCase(), b.toLowerCase()); return swap(a, b); };
  const laptop = LAPTOPS.map((d, i) => both(d, d.replace(/\d+$/, nums[i])))[0];
  const file = both('FILE-01', `FILE-0${2 + Math.floor(rnd() * 7)}`), jump = both('JUMP-02', `JUMP-0${3 + Math.floor(rnd() * 6)}`);
  const ip = (a, k) => swap(a, a.replace(/\d+$/, last8[k])), thief = ip('203.0.113.45', 0); ip('203.0.113.80', 1); ip('203.0.113.12', 2); ip('198.51.100.77', 4);
  const drop = ip('203.0.113.91', 3), word = one(['Billing', 'Invoices', 'Payments', 'Accounts']);
  const lure = swap('contoso-billing.example', `contoso-${word.toLowerCase()}.example`); swap('Contoso Billing', `Contoso ${word}`);
  const relay = swap('support-relay.example', one(['support-relay.example', 'remote-assist.example', 'helpdesk-link.example', 'fast-support.example']));
  const tool = swap('RemoteSupport', one(['RemoteSupport', 'PaymentFix', 'SupportViewer', 'QuickConnect']));
  const app = swap('Invoice Sync', one(['Invoice Sync', 'Mail Archive', 'Ledger Connect', 'Doc Flow'])); to.set('InvoiceSync', app.replace(' ', ''));
  return { to, victim: people['Priya Nair'], helper: people['Sam Ortiz'], admin: people['Tom Reyes'], seller: people['Raj Patel'], kept: ['Priya Nair', 'Omar Haddad', 'Ana Silva'].map(n => people[n]), laptop, file, jump, thief, drop, lure, relay, tool: `${tool}.exe`, app, mix };
}

// The practice data with the new names, and the alerts of two more incidents.
function rename({ to, seller }) {
  const find = new RegExp([...to.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.-]/g, '\\$&') + (/\d$/.test(k) ? '(?!\\d)' : '')).join('|'), 'g');
  const fix = v => (typeof v === 'string' ? v.replace(find, x => to.get(x)) : v && typeof v === 'object' ? JSON.parse(fix(JSON.stringify(v))) : v);
  const tables = Object.fromEntries(Object.entries(DB.tables).map(([k, t]) => [k, { cols: t.cols, rows: t.rows.map(r => r.map(fix)) }]));
  const add = (table, x) => tables[table].rows.push(COLS[table].map(([n, t]) => x[n] ?? (t === 'string' ? '' : null)));
  const alert = (time, AlertId, Title, category, ServiceSource, DetectionSource, technique, who) => {
    const a = { Timestamp: Date.parse(time), AlertId, Title, Severity: 'Medium', ServiceSource, DetectionSource };
    add('AlertInfo', { ...a, Category: category, AttackTechniques: JSON.stringify([technique]) });
    for (const x of who) add('AlertEvidence', { ...a, Categories: JSON.stringify([category]), ...x });
  };
  alert('2026-12-11T21:32:00Z', 'ca5f20c1b7e94d1a8830', 'Mass download by a single user', 'Exfiltration', 'Microsoft Defender for Cloud Apps', 'Microsoft Defender for Cloud Apps', 'Data from Cloud Storage (T1530)', [{ EntityType: 'User', EvidenceRole: 'Impacted', AccountName: seller.id, AccountUpn: seller.upn, AccountDomain: 'contoso' }]);
  alert('2026-12-13T02:55:00Z', 'sn81d4e60a2c7745b9f3', 'One address fails to sign in to many accounts', 'CredentialAccess', 'Microsoft Sentinel', 'Scheduled alerts', 'Password Spraying (T1110.003)', [{ EntityType: 'Ip', EvidenceRole: 'Related', RemoteIP: to.get('198.51.100.77') }]);
  return { now: DB.now, tables };
}

export function incident(seed) {
  const N = names(seed), db = rename(N), { victim: V, helper: H } = N, cols = Object.fromEntries(COLS.AlertInfo.map(([n], i) => [n, i]));
  const own = db.tables.AlertInfo.rows.filter(r => r[cols.Timestamp] >= Date.parse('2026-12-14T00:00:00Z'));
  const lan = { file: db.tables.AlertEvidence.rows.map(r => Object.fromEntries(COLS.AlertEvidence.map(([n], i) => [n, r[i]]))).find(r => r.LocalIP && r.DeviceName.startsWith(N.file.toLowerCase())).LocalIP };
  const no = text => ({ no: text });

  /* ---------- what the attacker can still do ---------- */
  const cut = d => d.iso || d.clean;
  const risks = [
    { h: `Sign in as ${V.name}`, open: s => !(s.victim.revoked && (s.victim.pw || !s.victim.on)) },
    { h: `Read mail through the app ${N.app}`, open: s => s.app.on },
    { h: `Control ${N.laptop} through ${N.tool}`, open: s => !(cut(s.laptop) || s.tool.quar) },
    { h: 'Sign in to servers as svc-backup', open: s => s.svc.on && !s.svc.pw },
    { h: `Work on ${N.jump} and ${N.file}`, open: s => !(cut(s.jump) && cut(s.file)) },
    { h: 'Forge tickets with the krbtgt key', open: s => !s.krbtgt.reset },
  ];

  /* ---------- what can be done ---------- */
  const user = (id, p, role) => ({
    id, g: 'Accounts', name: p.name, about: role,
    now: s => [s[id].on ? 'Enabled' : 'Disabled', s[id].revoked ? 'sessions ended' : 'sessions active', s[id].pw ? 'new password' : 'old password', ...(s[id].risk ? [s[id].risk] : [])].join(', '),
    acts: [
      { l: 'Revoke session', off: s => s[id].revoked, do: s => { s[id].revoked = true; return `Every app asks ${p.name} to sign in again. An access token that is already out can work for up to an hour. The password is still the same.`; } },
      { l: 'Force password change', off: s => s[id].pw, do: s => { s[id].pw = true; return `The old password is worthless. ${s[id].revoked ? '' : 'A session that was stolen earlier can go on, so revoke the sessions too.'}`; } },
      { l: 'Mark as compromised', off: s => s[id].risk, do: s => { s[id].risk = 'high risk'; return 'The user risk in Microsoft Entra ID is High now. This marks the account for policies, and stops nobody by itself.'; } },
      { l: 'Dismiss user risk', do: () => no('Not done. It tells Microsoft Entra ID that the sign-in was safe. It ends no session and changes no password.') },
      { l: 'Disable user', off: s => !s[id].on, do: s => { s[id].on = false; return `${p.name} can't sign in any more. Sessions that are open go on until they are revoked or run out.`; } },
      { l: 'Enable user', off: s => s[id].on, do: s => { s[id].on = true; return `${p.name} can sign in again.${s[id].pw ? '' : ' The password is still the one that the attacker may know.'}`; } },
    ],
  });
  const dev = { laptop: N.laptop, jump: N.jump, file: N.file };
  const early = s => (s.pkg ? null : no('Not yet. This wipes the traces. Collect the investigation package first, because after this step there is nothing left to collect.'));
  const device = (id, about, clean) => ({
    id, g: 'Devices', name: dev[id], about,
    now: s => [s[id].iso ? 'Isolated' : 'On the network', s[id].pkg ? 'package collected' : 'no package yet', s[id].clean ? 'clean' : 'not clean'].join(', '),
    acts: [
      { l: 'Isolate device', off: s => s[id].iso, do: s => { s[id].iso = true; return `${dev[id]} talks only to Microsoft Defender now. It stays on, so you can still collect evidence.`; } },
      { l: 'Collect investigation package', off: s => s[id].pkg, do: s => { s[id].pkg = true; return 'The package is in the Action center: running processes, connections, autoruns, scheduled tasks, and the security log.'; } },
      ...(id === 'file' ? [] : [{ l: 'Contain device', do: () => no(`Not done. Contain device is for a device without the Defender sensor. ${dev[id]} is onboarded, so it can be isolated.`) }]),
      { l: 'Switch off', do: () => no('Not done. Everything in memory would be lost, and it is evidence. An isolated device is just as harmless, and stays on.') },
      ...clean,
      { l: 'Release from isolation', off: s => !s[id].iso, do: s => { s[id].iso = false; return s[id].clean ? `${dev[id]} is clean, and back on the network.` : `${dev[id]} is back on the network, but it is not clean. Look at what the attacker can do now.`; } },
    ],
  });
  const rebuild = id => ({ l: 'Rebuild from a clean image', off: s => s[id].clean, do: s => early(s[id]) || (s[id].clean = true, `${dev[id]} is installed from scratch. Nothing of the attacker is left on it.`) });
  const address = (id, name, about) => ({
    id, g: 'Apps and addresses', name, about, now: s => ({ Block: 'Blocked', Audit: 'Audit only, not blocked' }[s[id].ind] || 'No indicator'),
    acts: [
      { l: 'Add indicator: Block', off: s => s[id].ind === 'Block', do: s => { s[id].ind = 'Block'; return 'No device with Microsoft Defender can reach it any more.'; } },
      { l: 'Add indicator: Audit', off: s => s[id].ind, do: s => { s[id].ind = 'Audit'; return 'Audit raises an alert, and lets the traffic through. It doesn\'t stop anybody.'; } },
      { l: 'Add indicator: Allow', do: () => no('Not done. Allow would switch off the protection for an address that the attacker uses.') },
    ],
  });
  const remove = (where, text) => s => { s.mails.at = where; return text; };
  const entities = [
    user('victim', V, `Accounts payable. Opened the phishing link, and the attacker took over the session`),
    user('helper', H, `Help desk. Ran ${N.tool} on ${N.laptop}`),
    { id: 'svc', g: 'Accounts', name: 'svc-backup', about: 'Service account of the nightly backup, in Active Directory. Its password was cracked (Kerberoasting)', now: s => `${s.svc.on ? 'Enabled' : 'Disabled'}, ${s.svc.pw ? 'new password' : 'old password'}`, acts: [
      { l: 'Disable user', off: s => !s.svc.on, do: s => { s.svc.on = false; return 'The attacker can\'t sign in with svc-backup any more. The nightly backup can\'t run either, so it needs a new password soon.'; } },
      { l: 'Contain user', do: () => no('Not done. Only attack disruption contains a user, by itself. An analyst has no button for it, and disables the user instead.') },
      { l: 'Set a long random password', off: s => s.svc.pw, do: s => { s.svc.pw = true; return 'The cracked password is worthless. With a long random one, asking for the ticket again gains nothing.'; } },
      { l: 'Exclude it from alerts', do: () => no('Not done. The next attack with this account would stay silent.') },
      { l: 'Enable user', off: s => s.svc.on, do: s => { s.svc.on = true; return s.svc.pw ? 'The nightly backup can run again.' : 'It is enabled with the password that the attacker cracked.'; } }] },
    { id: 'krbtgt', g: 'Accounts', name: 'krbtgt', about: 'The account whose key signs every Kerberos ticket of the domain. DCSync gave the attacker that key', now: s => (s.krbtgt.reset ? 'Reset twice, 10 hours apart' : 'Old key still valid'), acts: [
      { l: 'Reset once', do: () => no('Not enough. The domain accepts tickets made with the current key and the one before it, so a single reset leaves the stolen key valid.') },
      { l: 'Reset twice right away', do: () => no('Not done. Tickets that are in use right now would fail all at once. Wait at least 10 hours, which is how long a ticket lasts by default.') },
      { l: 'Reset twice, 10 hours apart', off: s => s.krbtgt.reset, do: s => { s.krbtgt.reset = true; return 'The stolen key is two keys old, and no domain controller accepts a ticket made with it. (The 10 hours pass at once here.)'; } },
      { l: 'Disable user', do: () => no('Nothing changes. krbtgt is always disabled, because nobody signs in with it. The domain uses only its key.') }] },
    device('laptop', `Laptop of ${V.name}. ${N.tool} ran here`, [rebuild('laptop')]),
    device('jump', 'Jump server. The attacker signed in with svc-backup and asked for password hashes from here', [rebuild('jump')]),
    device('file', 'File server. Files were copied out, then encrypted on Dec 14 at 18:03', [
      { l: 'Restore: Dec 14, 01:30', off: s => s.file.clean, do: s => early(s.file) || (s.file.clean = true, 'The server and its files are back as they were before the attack.') },
      { l: 'Restore: Dec 15, 01:30', off: s => s.file.clean, do: () => no('Not done. This backup ran after the files were encrypted on December 14 at 18:03, so it holds the encrypted files.') }]),
    { id: 'dc', g: 'Devices', name: 'DC-01', about: 'Domain controller. It was asked for the password hashes, and answered', now: () => 'On the network', acts: [
      { l: 'Isolate device', do: () => no(`Not done. Nobody at Contoso could sign in. The attacker sits on ${N.jump}, and only sent requests to DC-01.`) },
      { l: 'Collect investigation package', off: s => s.dc.pkg, do: s => { s.dc.pkg = true; return 'The package is in the Action center.'; } }] },
    { id: 'mails', g: 'Mail and files', name: 'Updated bank details', about: 'The phishing email. Automatic purge removed 11 of 14 copies. Three are left', now: s => ({ inbox: '3 copies in inboxes', junk: '3 copies in Junk Email' }[s.mails.at] || 'Removed'), acts: [
      { l: 'Move to Junk', off: s => s.mails.at !== 'inbox', do: remove('junk', 'The three copies are in Junk Email. People can still open them there, and click the link.') },
      { l: 'Soft delete', off: s => s.mails.at === 'gone', do: remove('gone', 'The three copies are in Recoverable Items. People no longer see them, and could get them back from there.') },
      { l: 'Hard delete', off: s => s.mails.at === 'gone', do: remove('gone', 'The three copies are purged. Only an administrator could bring them back.') }] },
    { id: 'rule', g: 'Mail and files', name: 'Inbox rule "."', about: `In the mailbox of ${V.name}. It hides every message with the word "bank" in the folder RSS Subscriptions`, now: s => (s.rule.gone ? 'Removed' : 'Active'), acts: [
      { l: 'Remove inbox rule', off: s => s.rule.gone, do: s => { s.rule.gone = true; return `${V.name} sees messages about bank details again.`; } }] },
    { id: 'tool', g: 'Mail and files', name: N.tool, about: `Gave the attacker control of ${N.laptop}, and starts again with Windows`, now: s => [s.tool.quar ? 'In quarantine' : `On ${N.laptop}`, s.tool.ind ? 'blocked' : 'not blocked'].join(', '), acts: [
      { l: 'Stop and quarantine file', off: s => s.tool.quar, do: s => early(s.laptop) || (s.tool.quar = true, 'The program is stopped, its file is in quarantine, and its start entry in the registry is gone, on every device that has it.') },
      { l: 'Add indicator: Block', off: s => s.tool.ind, do: s => { s.tool.ind = true; return 'The file can\'t start on any device from now on. The copy that runs already is not touched.'; } }] },
    { id: 'app', g: 'Apps and addresses', name: N.app, about: `${V.name} gave it consent in the attacker's session, and ${N.admin.name} approved it. It reads the mailbox with its own secret`, now: s => (s.app.on ? 'On, reads mail every 30 minutes' : 'Disabled'), acts: [
      { l: 'Disable app', off: s => !s.app.on, do: s => { s.app.on = false; return 'The app gets no new token, so it can\'t read mail any more.'; } },
      { l: `Reset the user's password`, do: () => no('That doesn\'t reach the app. It signs in as itself, with its own secret, and needs no user.') }] },
    address('lure', N.lure, 'The link in the phishing email leads here'),
    address('relay', N.relay, `${N.tool} reports to this address every five minutes`),
    address('drop', N.drop, `Received 3.9 GB from ${N.file}. ${N.app} calls from here too`),
  ];

  /* ---------- the queue ---------- */
  const open = s => risks.filter(r => r.open(s)), later = text => (v, s, was) => (v.status === 'Resolved' ? 'Not saved. Nobody has looked into it yet, so nobody can say how it ends.' : v.owner === 'You' && was.owner !== 'You' ? text : '');
  const queue = N.mix([
    { id: 'main', no: 731, sev: 'High', last: 'Dec 14, 18:03', alerts: own.length, title: 'Multi-stage incident involving Initial access & Impact on multiple endpoints',
      facts: [`People: ${V.name}, ${H.name}, svc-backup`, `Devices: ${N.laptop}, ${N.jump}, ${N.file}, DC-01`, 'Sources: Office 365, Endpoint, Identity, Cloud', 'Last alert: backups of a file server deleted'],
      check: (v, s) => {
        if (v.status !== 'Resolved') return '';
        if (open(s).length) return `Not saved. The attacker can still: ${open(s)[0].h.replace(/^./, c => c.toLowerCase())}. Resolving would also resolve all ${own.length} alerts.`;
        if (!s.done.give) return 'Not saved. Devices or accounts still wait for you in step 5.';
        if (v.cls === NOT) return 'Not saved. Choose a classification first. It feeds reports and the tuning of alerts.';
        return v.cls === MULTI ? '' : v.cls.startsWith('True') ? 'Not saved. That was one part of it. The attack went from an email to an account, a laptop, and two servers.' : 'Not saved. This attack was real.';
      } },
    { id: 'backup', no: 702, sev: 'Medium', last: 'Dec 9, 11:20', alerts: 1, title: 'Suspicious PowerShell command line on one endpoint',
      facts: [`Device: ${N.file}`, 'Account: svc-backup', 'Process: powershell.exe -EncodedCommand ...', 'Started by: BackupAgent.exe'],
      check: v => {
        if (v.status !== 'Resolved') return '';
        if (v.cls === NOT) return 'Not saved. Choose a classification first.';
        if (v.cls.startsWith('False')) return 'Not saved. The alert was right: a hidden PowerShell command did run. A false positive is an alert about something that did not happen.';
        if (v.cls.startsWith('True')) return 'Not saved. Look at what started the command, and how often it runs.';
        return v.cls.endsWith('test') ? 'Not saved. Nobody was testing. A program that the company uses did its daily work.' : '';
      } },
    { id: 'files', no: 718, sev: 'Medium', last: 'Dec 11, 21:32', alerts: 1, title: 'Mass download by a single user',
      facts: [`Person: ${N.seller.name}, sales`, '64 customer files on Friday evening', 'Source: Cloud Apps', 'Nothing since then'], check: later('Saved, but it can wait. Nothing has happened here since Friday, and another incident reaches servers.') },
    { id: 'spray', no: 724, sev: 'Medium', last: 'Dec 13, 02:55', alerts: 1, title: 'One address fails to sign in to many accounts',
      facts: ['26 accounts, one address', 'Every sign-in failed', 'Source: a Sentinel rule', 'Nothing since then'], check: later('Saved, but it can wait. Every sign-in failed, and another incident reaches servers.') },
  ]);

  /* ---------- the attack, in order ---------- */
  const time = ms => new Date(ms).toISOString().slice(11, 16), short = { 'Microsoft Defender for Office 365': 'Office 365', 'Microsoft Defender for Endpoint': 'Endpoint', 'Microsoft Defender for Identity': 'Identity', 'Microsoft Defender for Cloud': 'Cloud', 'Microsoft Defender XDR': 'Defender XDR' };
  const story = [
    ...own.map(r => ({ t: time(r[cols.Timestamp]), h: r[cols.Title], src: short[r[cols.ServiceSource]], sev: r[cols.Severity] })),
    { t: '08:12', need: 'mails', h: 'The phishing email reaches 14 mailboxes. Three copies are still there' }, { t: '08:34', need: 'ip', h: `Someone signs in as ${V.name} from ${N.thief}, in the Netherlands` },
    { t: '09:26', need: 'app', h: `The app ${N.app} gets access to the mailbox, and still reads it` }, { t: '13:02', need: 'file', h: `${H.name} gets ${N.tool} by email from ${V.name}` }, { t: '17:34', need: 'drop', h: `${N.file} starts to send 3.9 GB to ${N.drop}` },
  ].sort((a, b) => a.t.localeCompare(b.t));

  /* ---------- the steps ---------- */
  const act = (id, ...l) => l.map(x => ['act', id, x]), q = (...l) => l.join('\n'), iso = ['laptop', 'jump', 'file'];
  const appIds = (() => { const t = db.tables.CloudAppEvents, i = n => COLS.CloudAppEvents.findIndex(c => c[0] === n), r = t.rows.find(x => x[i('ActionType')].startsWith('Consent')); return [r[i('ObjectName')], r[i('OAuthAppId')], r[i('ObjectId')]]; })();
  const steps = [
    { t: 'Triage: take the right incident first', tasks: [
      { id: 'take', t: 'Take the most urgent incident', tab: 0, q: 'Four incidents wait. Choose the one that can do the most harm now. Assign it to <b>You</b>, and set it to <b>In progress</b>.',
        hint: 'Compare how many alerts, devices and products each one has, and when it was last active.', note: 'The most alerts, from four products, and it has reached servers. High severity alone is not the reason: look at reach and at how recent it is.',
        test: s => s.inc.main.owner === 'You' && s.inc.main.status === 'In progress', how: [['inc', 'main', { owner: 'You', status: 'In progress' }]] },
      { id: 'normal', t: 'Resolve the harmless incident', tab: 0, q: 'One incident is a program doing its normal work. Resolve it with the right classification.',
        hint: `Run this in the query console: DeviceProcessEvents | where FileName =~ "powershell.exe" and DeviceName startswith "${N.file.toLowerCase()}". Which program starts the command, and how often?`, note: 'BackupAgent.exe starts the same command every night at 01:30. The alert is correct, and the activity is expected.',
        test: s => s.inc.backup.status === 'Resolved', how: [['inc', 'backup', { status: 'Resolved', cls: CLASSES[5] }]] }] },
    { t: 'Investigate: find what the alerts miss', tasks: [
      { id: 'mails', t: 'Find the emails that are left', tab: 2, q: `A phishing email from <b>${N.lure}</b> reached 14 people. Who still has it in the inbox? Find all three, and tap their addresses.`,
        hint: 'EmailEvents has a row per copy. LatestDeliveryLocation says where the copy is now.', note: 'Zero-hour auto purge moved 11 copies to quarantine, and missed these three.', find: N.kept.map(p => [p.upn, p.id]),
        a: q('EmailEvents', `| where SenderFromDomain == "${N.lure}"`, '| where LatestDeliveryLocation == "Inbox/folder"', '| project RecipientEmailAddress, Subject, LatestDeliveryLocation') },
      { id: 'ip', t: 'Find the attacker\'s address', tab: 2, q: `<b>${V.upn}</b> opened the link on December 14 at 08:31. From which address did the attacker sign in to the account after that?`,
        hint: 'SigninLogs has the address, the country and the risk of every sign-in. Compare them with the other days of the same user.', note: 'Another country, three minutes after the click, at high risk. The sign-in passed multifactor authentication, because the session was stolen after it.', find: [[N.thief]],
        a: q('SigninLogs', `| where UserPrincipalName == "${V.upn}"`, '| where TimeGenerated > datetime(2026-12-14 08:31)', '| project TimeGenerated, IPAddress, Location, AppDisplayName, RiskLevelDuringSignIn', '| sort by TimeGenerated asc') },
      { id: 'app', t: 'Find the app that reads mail', tab: 2, q: `Something has read the mailbox of ${V.name} every 30 minutes since Monday, without a user. Which app is it? Its name or its AppId counts.`,
        hint: 'MicrosoftGraphActivityLogs shows calls to /messages with an AppId. CloudAppEvents shows who gave an app consent, and the name of the app.', note: 'An app with its own permission needs no session and no password. Revoking the user\'s session would not stop it.', find: [appIds],
        a: q('MicrosoftGraphActivityLogs', '| where TimeGenerated > ago(2h) and RequestUri has "messages"', '| distinct AppId', '| join kind=inner (CloudAppEvents | where ActionType has "Consent")', '    on $left.AppId == $right.OAuthAppId', '| project Timestamp, AccountId, ObjectName, AppId') },
      { id: 'file', t: 'Find how the laptop was infected', tab: 2, q: `At 13:05 ${H.name} ran a harmful program on ${N.laptop}. It came by email from <b>${V.upn}</b>. What is the name of the file?`,
        hint: 'EmailAttachmentInfo lists every attached file, with sender and recipient.', note: `The attacker wrote from the stolen mailbox, so ${H.name} trusted it. This email joins the account part and the device part into one attack.`, find: [[N.tool]],
        a: q('EmailAttachmentInfo', `| where SenderFromAddress == "${V.upn}"`, '| project Timestamp, RecipientEmailAddress, FileName, FileSize') },
      { id: 'drop', t: 'Find where the files went', tab: 2, q: `${N.file} (<b>${lan.file}</b>) sent 3.9 GB out on December 14, between 17:00 and 18:00. To which address?`,
        hint: 'CommonSecurityLog has the firewall\'s lines. Add up SentBytes by DestinationIP, and limit the time: the nightly backup sends a lot as well.', note: 'Files were copied out before they were encrypted. So a backup brings the files back, but not the secret.', find: [[N.drop]],
        a: q('CommonSecurityLog', `| where SourceIP == "${lan.file}"`, '| where TimeGenerated between (datetime(2026-12-14 17:00) .. datetime(2026-12-14 18:00))', '| summarize Sent = sum(SentBytes) by DestinationIP', '| sort by Sent desc') }] },
    { t: 'Contain: stop the attacker', tasks: [
      { id: 'session', t: 'Take back the stolen account', tab: 3, q: `The attacker has the session <b>and</b> the password of ${V.name}. Make both worthless.`, hint: 'One action ends sessions, another changes the password. Neither does the work of the other.', note: 'Ending the session and changing the password go together. Passing multifactor authentication proves nothing here.', test: s => !risks[0].open(s), how: act('victim', 'Revoke session', 'Force password change') },
      { id: 'oauth', t: 'Stop the app', tab: 3, q: `${N.app} still reads the mailbox. Stop it.`, hint: 'The app has its own secret. Look under Apps and addresses.', note: 'The app lost its access, no matter what happens to the user.', test: s => !s.app.on, how: act('app', 'Disable app') },
      { id: 'service', t: 'Stop the service account', tab: 3, q: 'Make sure that nobody signs in as <b>svc-backup</b> until this is over.', hint: 'You can disable a user yourself. Contain user is something only attack disruption does.', note: 'Disabled in Active Directory. The sensor on the domain controller carries this out.', test: s => !s.svc.on, how: act('svc', 'Disable user') },
      { id: 'isolate', t: 'Cut off the devices', tab: 3, q: 'Cut every device that the attacker controls off the network. Keep them running, and keep the company working.', hint: 'Three devices. Attack story and the evidence say where the attacker signed in or ran something, and where a request only arrived.', note: 'The three devices talk only to Defender, and the evidence in memory is safe. DC-01 was a target, not a foothold.', test: s => iso.every(d => s[d].iso), how: iso.flatMap(d => act(d, 'Isolate device')) },
      { id: 'block', t: 'Block the attacker\'s addresses', tab: 3, q: 'Make sure that no other device can reach the two domains and the address of the attacker.', hint: 'Under Apps and addresses. An indicator can allow, audit or block.', note: 'The next person who finds the link can\'t open it.', test: s => ['lure', 'relay', 'drop'].every(d => s[d].ind === 'Block'), how: ['lure', 'relay', 'drop'].flatMap(d => act(d, 'Add indicator: Block')) }] },
    { t: 'Clean up: remove what is left', tasks: [
      { id: 'proof', t: 'Save the evidence', tab: 3, q: 'Save the state of the three devices before anything on them is changed.', hint: 'An investigation package can be collected while a device is isolated.', note: 'Evidence first, cleaning second. The other way round there is nothing left to collect.', test: s => iso.every(d => s[d].pkg), how: iso.flatMap(d => act(d, 'Collect investigation package')) },
      { id: 'mailbox', t: 'Clean the mailboxes', tab: 3, q: `Remove the three emails from step 2, and the rule that the attacker left in the mailbox of ${V.name}.`, hint: 'People must not find the email in any folder. Both are under Mail and files.', note: 'A new password would have removed neither of them.', test: s => s.mails.at === 'gone' && s.rule.gone, how: [...act('mails', 'Soft delete'), ...act('rule', 'Remove inbox rule')] },
      { id: 'quarantine', t: 'Remove the harmful file', tab: 3, q: `Remove ${N.tool} from the devices, and make sure it can't start anywhere again.`, hint: 'One action deals with the copies that exist, the other with the next one.', note: 'Quarantine works where the file is now. The indicator works where it shows up next.', test: s => s.tool.quar && s.tool.ind, how: act('tool', 'Stop and quarantine file', 'Add indicator: Block') },
      { id: 'passwords', t: 'Change the other passwords', tab: 3, q: 'The attacker used two more accounts on the devices. Give them new passwords.', hint: `${H.name} signed in to the infected laptop. The other account moved between the servers.`, note: 'Every account that was used on an infected device counts as known to the attacker.', test: s => s.helper.pw && s.svc.pw, how: [...act('helper', 'Force password change'), ...act('svc', 'Set a long random password')] },
      { id: 'ticket', t: 'Replace the stolen domain key', tab: 3, q: 'The DCSync attack gave the attacker the key of <b>krbtgt</b>. Make that key worthless without breaking sign-in.', hint: 'The domain remembers the current key and the one before it.', note: 'Two resets, at least 10 hours apart. Until then, disabling users does not stop a forged ticket.', test: s => s.krbtgt.reset, how: act('krbtgt', 'Reset twice, 10 hours apart') }] },
    { t: 'Recover, then close the incident', tasks: [
      { id: 'rebuild', t: 'Bring the devices back clean', tab: 3, q: `Rebuild ${N.laptop} and ${N.jump}, and restore ${N.file} from a backup that is safe.`, hint: 'When were the files encrypted? The backup runs every night at 01:30.', note: 'The newest backup is not always the right one. It has to be older than the attack.', test: s => iso.every(d => s[d].clean), how: [...act('laptop', 'Rebuild from a clean image'), ...act('jump', 'Rebuild from a clean image'), ...act('file', 'Restore: Dec 14, 01:30')] },
      { id: 'give', t: 'Let people work again', tab: 3, q: 'Everything is clean. Release the devices, and enable every account that you disabled.', hint: 'Look through all three devices, and through Accounts.', note: 'In this order: the domain and the accounts are safe first, and only then the devices come back.', test: s => iso.every(d => s[d].clean && !s[d].iso) && ['victim', 'helper', 'svc'].every(a => s[a].on) && !open(s).length, how: [...iso.flatMap(d => act(d, 'Release from isolation')), ...act('svc', 'Enable user')] },
      { id: 'close', t: 'Resolve the incident', tab: 0, q: 'Resolve the incident, with the classification that describes the whole attack.', hint: 'It began with an email, and ended on a file server.', note: `All ${own.length} alerts are resolved with it. The classification and your note help the next analyst who sees the same signs.`, test: s => s.inc.main.status === 'Resolved', how: [['inc', 'main', { status: 'Resolved', cls: MULTI }]] }] },
  ];
  const start = () => ({
    inc: Object.fromEntries(queue.map(i => [i.id, { owner: 'Unassigned', status: 'Active', cls: NOT }])), victim: { on: true }, helper: { on: true }, svc: { on: true }, krbtgt: {},
    laptop: {}, jump: {}, file: {}, dc: {}, mails: { at: 'inbox' }, rule: {}, tool: {}, app: { on: true }, lure: {}, relay: {}, drop: {}, found: {}, text: {}, done: {},
  });
  return { db, queue, story, entities, groups: [...new Set(entities.map(e => e.g))], risks, steps, start };
}

// Which tasks a state solves. A task that was right once stays right. check.js uses the same function as the page.
export function settle(I, s) {
  for (const t of I.steps.flatMap(x => x.tasks)) if (!s.done[t.id] && (t.find ? t.find.every((_, i) => s.found[t.id]?.includes(i)) : t.test(s))) s.done[t.id] = 1;
}
