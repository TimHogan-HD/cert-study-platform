// Practice data for the query console: one made-up week at Contoso Freight, ending Tuesday, December 15, 2026, 09:00 UTC.
// Everything is invented. The same rows come out every time, so a lesson can rely on the counts. Outside addresses
// come from the ranges reserved for documentation, and the attacker's domains end in .example.
import { TABLES } from './schema.js';

const NOW = Date.parse('2026-12-15T09:00:00Z');
const T = s => Date.parse(`2026-12-${s.slice(0, 2)}T${s.slice(3)}Z`);       // '14 08:31:10' is December 14
let seed = 20261215;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
const hex = (s, n) => { let h = 2166136261, o = ''; for (let i = 0; o.length < n; i++) { for (const c of s + i) h = Math.imul(h ^ c.charCodeAt(0), 16777619); o += (h >>> 0).toString(16).padStart(8, '0'); } return o.slice(0, n); };

// Staff: account, name, laptop
const STAFF = [
  ['priya.nair', 'Priya Nair', 'AP-LT-07'], ['sam.ortiz', 'Sam Ortiz', 'IT-LT-02'], ['dana.wolfe', 'Dana Wolfe', 'AP-LT-03'], ['luis.romero', 'Luis Romero', 'OPS-LT-11'],
  ['mei.tanaka', 'Mei Tanaka', 'OPS-LT-14'], ['omar.haddad', 'Omar Haddad', 'FIN-LT-05'], ['grace.kim', 'Grace Kim', 'HR-LT-01'], ['noah.berg', 'Noah Berg', 'OPS-LT-19'],
  ['ana.silva', 'Ana Silva', 'FIN-LT-08'], ['tom.reyes', 'Tom Reyes', 'IT-LT-04'], ['ivy.chen', 'Ivy Chen', 'SAL-LT-06'], ['raj.patel', 'Raj Patel', 'SAL-LT-09'],
];
const MORE = ['ben.cole', 'cara.diaz', 'eli.stone', 'fay.moss', 'gus.lind', 'hana.sato', 'ian.webb', 'jade.fox', 'kofi.mensah', 'lena.vogt', 'milo.hart', 'nina.rossi', 'owen.price', 'pia.lund'];
const upn = a => `${a}@contoso.com`, fqdn = d => `${d.toLowerCase()}.contoso.com`;
const OFFICE = '192.0.2.10', THIEF = '203.0.113.45', SPRAY = '198.51.100.77', HOME = '203.0.113.80';
const lan = d => `10.20.${d.startsWith('OPS') ? 3 : 2}.${10 + parseInt(hex(d, 2), 16) % 200}`;

const out = Object.fromEntries(Object.keys(TABLES).map(k => [k, []]));
const put = (table, row) => { if ((row.Timestamp ?? row.TimeGenerated) <= NOW) out[table].push(row); };
let report = 41200;
const device = (d, t) => ({ Timestamp: t, DeviceId: hex(d, 40), DeviceName: fqdn(d), ReportId: ++report });
const DIR = { 'powershell.exe': 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\', 'winword.exe': 'C:\\Program Files\\Microsoft Office\\root\\Office16\\', 'excel.exe': 'C:\\Program Files\\Microsoft Office\\root\\Office16\\', 'outlook.exe': 'C:\\Program Files\\Microsoft Office\\root\\Office16\\', 'msedge.exe': 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\', 'explorer.exe': 'C:\\Windows\\' };
const folder = f => DIR[f.toLowerCase()] || 'C:\\Windows\\System32\\';
const MS = 'Microsoft Corporation';
const who = (a, p = '') => ({ [`${p}AccountDomain`]: 'contoso', [`${p}AccountName`]: a, [`${p}AccountUpn`]: upn(a) });
function process(d, t, user, file, line, parent, parentLine, extra = {}) {
  const dir = extra.dir || folder(file); delete extra.dir;
  put('DeviceProcessEvents', { ...device(d, t), ActionType: 'ProcessCreated', FileName: file, FolderPath: dir + file, SHA1: hex(file.toLowerCase(), 40), ProcessVersionInfoCompanyName: MS, ProcessId: int(900, 21000), ProcessCreationTime: t, ProcessCommandLine: line, ProcessIntegrityLevel: 'Medium', ...who(user), ...who(user, 'InitiatingProcess'), InitiatingProcessFileName: parent, InitiatingProcessCommandLine: parentLine || parent, ...extra });
}
const connect = (d, t, user, file, ip, port, url) => put('DeviceNetworkEvents', { ...device(d, t), ActionType: 'ConnectionSuccess', RemoteIP: ip, RemotePort: port, RemoteUrl: url, LocalIP: lan(d), LocalPort: int(49200, 65000), Protocol: 'Tcp', LocalIPType: 'Private', RemoteIPType: ip.startsWith('10.') ? 'Private' : 'Public', InitiatingProcessFileName: file, ...who(user, 'InitiatingProcess') });
const file = (d, t, user, action, name, dir, by, extra = {}) => put('DeviceFileEvents', { ...device(d, t), ActionType: action, FileName: name, FolderPath: dir + name, SHA1: hex(name, 40), FileSize: int(20, 9000) * 1024, InitiatingProcessFileName: by, ...who(user, 'InitiatingProcess'), ...extra });
const logon = (d, t, user, ok, type, ip, from = '', extra = {}) => put('DeviceLogonEvents', { ...device(d, t), ActionType: ok ? 'LogonSuccess' : 'LogonFailed', LogonType: type, AccountDomain: 'contoso', AccountName: user, Protocol: type === 'Interactive' ? 'Negotiate' : pick(['Kerberos', 'NTLM']), FailureReason: ok ? '' : 'InvalidUserNameOrPassword', IsLocalAdmin: ok ? false : null, RemoteDeviceName: from, RemoteIP: ip, RemoteIPType: ip ? 'Private' : '', ...extra });
const PLACE = { US: ['US', 'Minneapolis', 'Minnesota'], CA: ['CA', 'Winnipeg', 'Manitoba'], NL: ['NL', 'Amsterdam', 'Noord-Holland'], BR: ['BR', 'Sao Paulo', 'Sao Paulo'] };
const nameOf = a => a.split('.').map(x => x[0].toUpperCase() + x.slice(1)).join(' ');
function signin(t, user, ip, place, app, bad, extra = {}) {
  const [c, city, state] = PLACE[place];
  put('SigninLogs', { TimeGenerated: t, UserPrincipalName: upn(user), UserDisplayName: nameOf(user), UserType: 'member', AppDisplayName: app, ClientAppUsed: 'Browser', IPAddress: ip, Location: c, LocationDetails: { city, state, countryOrRegion: c }, ResultType: bad || '0', ResultDescription: bad ? 'Error validating credentials due to invalid username or password.' : '', ConditionalAccessStatus: bad ? 'notApplied' : 'success', AuthenticationRequirement: bad ? 'singleFactorAuthentication' : 'multiFactorAuthentication', DeviceDetail: { operatingSystem: 'Windows', browser: 'Edge', isManaged: true }, RiskLevelDuringSignIn: 'none', RiskState: 'none', IsInteractive: true, ...extra });
}
let mailNo = 0;
function mail(t, from, name, to, subject, extra = {}) {
  const dom = from.split('@')[1], id = `${hex('m' + subject + t, 8)}-0000-4000-8000-${hex('n' + ++mailNo, 12)}`;
  put('EmailEvents', { Timestamp: t, NetworkMessageId: id, SenderMailFromAddress: from, SenderFromAddress: from, SenderDisplayName: name, SenderMailFromDomain: dom, SenderFromDomain: dom, SenderIPv4: '192.0.2.25', RecipientEmailAddress: to, RecipientDomain: to.split('@')[1], Subject: subject, EmailDirection: from.endsWith('@contoso.com') ? (to.endsWith('@contoso.com') ? 'Intra-org' : 'Outbound') : 'Inbound', DeliveryAction: 'Delivered', DeliveryLocation: 'Inbox/folder', LatestDeliveryAction: 'Delivered', LatestDeliveryLocation: 'Inbox/folder', AttachmentCount: 0, UrlCount: 0, EmailLanguage: 'en', ReportId: `${id}-${mailNo}`, ...extra });
  return id;
}
const click = (t, user, url, action, id = '', extra = {}) => put('UrlClickEvents', { Timestamp: t, TimeGenerated: t, Url: url, ActionType: action, AccountUpn: upn(user), Workload: 'Email', NetworkMessageId: id, IPAddress: OFFICE, IsClickedThrough: false, ReportId: hex(url + t, 16), ...extra });

/* ---------- an ordinary week ---------- */
const DAYS = [8, 9, 10, 11, 14, 15], PARTNERS = [['dispatch@northwindtraders.com', 'Northwind Dispatch', ['Load schedule for today', 'Dock change, bay 4', 'Proof of delivery']], ['billing@fabrikam.com', 'Fabrikam Billing', ['Invoice 20418', 'Statement for November', 'Payment received']], ['news@tailspintoys.com', 'Tailspin Toys', ['Winter catalogue', 'Last chance to order']], ['orders@wingtiptoys.com', 'Wingtip Orders', ['Order confirmation', 'Your shipment is on its way']]];
for (const day of DAYS) for (const [a, , d] of STAFF) {
  const at = (h1, h2) => T(`${pad(day)} ${pad(int(h1, h2))}:${pad(int(0, 59))}:${pad(int(0, 59))}`), last = day === 15 ? 8 : 16;
  const start = T(`${pad(day)} 07:${pad(int(5, 55))}:${pad(int(0, 59))}`);
  if (rnd() < .12) logon(d, start - 25e3, a, false, 'Interactive', '');
  logon(d, start, a, true, 'Interactive', '');
  process(d, start + 2e4, a, 'explorer.exe', 'C:\\Windows\\Explorer.EXE', 'userinit.exe');
  process(d, start + 6e4, a, 'OUTLOOK.EXE', '"C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE"', 'explorer.exe');
  if (rnd() < .1) signin(start + 7e4, a, OFFICE, 'US', 'Office 365 Exchange Online', '50126');
  signin(start + 8e4, a, OFFICE, 'US', 'Office 365 Exchange Online');
  connect(d, start + 9e4, a, 'outlook.exe', '192.0.2.40', 443, 'outlook.office365.com');
  for (let i = 0; i < 3; i++) {
    const t = at(8, last); let r = rnd();
    if (r < .35) { process(d, t, a, 'msedge.exe', '"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" --single-argument https://portal.contoso.com/', 'explorer.exe'); connect(d, t + 3e3, a, 'msedge.exe', '192.0.2.60', 443, 'portal.contoso.com'); } else if (r < .6) { process(d, t, a, 'EXCEL.EXE', '"C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE" "C:\\Users\\' + a + '\\Documents\\Loads.xlsx"', 'explorer.exe'); file(d, t + 4e5, a, 'FileModified', 'Loads.xlsx', `C:\\Users\\${a}\\Documents\\`, 'excel.exe'); } else if (r < .8) process(d, t, a, 'WINWORD.EXE', '"C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE" /n', 'explorer.exe'); else { signin(t, a, OFFICE, 'US', pick(['Microsoft Teams', 'Office 365 SharePoint Online', 'Dynamics 365'])); connect(d, t, a, 'ms-teams.exe', '192.0.2.41', 443, 'teams.microsoft.com'); }
    if (rnd() < .3) { const n = pick(['Manifest.pdf', 'Rate sheet.pdf', 'Timesheet.xlsx', 'Bill of lading.pdf']); file(d, t + 9e4, a, 'FileCreated', n, `C:\\Users\\${a}\\Downloads\\`, 'msedge.exe'); }
  }
  for (let i = 0, n = day === 15 ? 1 : 2; i < n; i++) { const [f, n2, s] = pick(PARTNERS), t = at(7, last), url = rnd() < .35, id = mail(t, f, n2, upn(a), pick(s), { UrlCount: url ? 1 : 0, AttachmentCount: rnd() < .4 ? 1 : 0 }); if (url && rnd() < .6) click(t + int(2, 50) * 6e4, a, `https://www.${f.split('@')[1]}/track`, 'ClickAllowed', id); }
  if (rnd() < .4) mail(at(8, last), upn(a), nameOf(a), rnd() < .6 ? upn(pick(STAFF)[0]) : 'dispatch@northwindtraders.com', pick(['Re: Load schedule', 'Lunch?', 'Updated rota', 'Question about bay 4']));
}
function pad(n) { return String(n).padStart(2, '0'); }
// Filtered junk, so ThreatTypes and DeliveryAction have some variety before the attack.
for (let i = 0; i < 26; i++) {
  const t = T(`${pad(int(8, 14))} ${pad(int(0, 23))}:${pad(int(0, 59))}:${pad(int(0, 59))}`), k = i % 3;
  mail(t, ['win@prizes.example', 'hr@payroll-update.example', 'scan@docs-share.example'][k], ['Prize Desk', 'Payroll', 'Scanner'][k], upn(pick(STAFF)[0]), ['You have been selected', 'Action needed: payroll form', 'Scanned document'][k], [{ ThreatTypes: 'Spam', DeliveryAction: 'Junked', DeliveryLocation: 'Junk folder', LatestDeliveryAction: 'Junked', LatestDeliveryLocation: 'Junk folder' }, { ThreatTypes: 'Phish', DeliveryAction: 'Blocked', DeliveryLocation: 'Quarantine', LatestDeliveryAction: 'Blocked', LatestDeliveryLocation: 'Quarantine' }, { ThreatTypes: 'Malware, Phish', DeliveryAction: 'Blocked', DeliveryLocation: 'Quarantine', LatestDeliveryAction: 'Blocked', LatestDeliveryLocation: 'Quarantine', AttachmentCount: 1 }][k]);
}
// IT work that looks like an attack until you read it: a daily inventory script and an encoded backup job.
for (const day of DAYS) {
  STAFF.slice(0, 8).forEach(([, , d], i) => process(d, T(`${pad(day)} 06:${pad(10 + i)}:00`), 'svc-inventory', i % 3 ? 'powershell.exe' : 'PowerShell.exe', `${i % 3 ? 'powershell.exe' : 'PowerShell.exe'} -NoProfile -File C:\\IT\\inventory.ps1`, 'taskeng.exe'));
  process('FILE-01', T(`${pad(day)} 01:30:00`), 'svc-backup', 'powershell.exe', 'powershell.exe -NoProfile -EncodedCommand UwB0AGEAcgB0AC0AQgBhAGMAawB1AHAA', 'BackupAgent.exe', '"C:\\Program Files\\Backup\\BackupAgent.exe" /nightly');
  logon('FILE-01', T(`${pad(day)} 01:29:50`), 'svc-backup', true, 'Batch', '');
}
// A warehouse scanner with an old password fails at the file server every hour or so. Loud, and harmless.
for (let t = T('13 06:04:00'); t < NOW; t += 45 * 6e4 + int(0, 200) * 1e3) logon('FILE-01', t, 'svc-scanner', false, 'Network', '10.20.9.31', 'dock-scan-01');
// Mei works from Winnipeg on Thursday, so a second country is not always a problem.
signin(T('11 13:20:00'), 'mei.tanaka', '192.0.2.77', 'CA', 'Microsoft Teams'); signin(T('11 15:02:00'), 'mei.tanaka', '192.0.2.77', 'CA', 'Office 365 Exchange Online');

/* ---------- Sunday night: one address tries one password on many accounts ---------- */
[...STAFF.map(x => x[0]), ...MORE].forEach((a, i) => { for (let k = 0; k < (i % 5 ? 1 : 2); k++) signin(T('13 02:10:00') + (i * 83 + k * 1700) * 1e3, a, SPRAY, 'BR', 'Azure Portal', '50126', { DeviceDetail: { operatingSystem: '', browser: '', isManaged: false } }); });

/* ---------- Monday: the case ---------- */
const LURE = 'https://contoso-billing.example/bank/confirm', KEPT = ['priya.nair', 'omar.haddad', 'ana.silva'];
let bait; // 14 copies. Zero-hour auto purge later removed 11 and missed 3.
[...STAFF.slice(0, 11).map(x => x[0]), ...MORE.slice(0, 3)].forEach((a, i) => { const missed = KEPT.includes(a), id = mail(T('14 08:12:04') + i * 700, 'accounts@contoso-billing.example', 'Contoso Billing', upn(a), 'Updated bank details', { SenderIPv4: '203.0.113.12', UrlCount: 1, ThreatTypes: 'Phish', DetectionMethods: '{"Phish":["URL detonation"]}', LatestDeliveryLocation: missed ? 'Inbox/folder' : 'Quarantine' }); if (a === 'priya.nair') bait = id; });
click(T('14 08:31:10'), 'priya.nair', LURE, 'ClickAllowed', bait, { ThreatTypes: 'Phish' });
click(T('14 09:47:32'), 'ana.silva', LURE, 'ClickBlocked', '', { ThreatTypes: 'Phish' });
signin(T('14 08:34:21'), 'priya.nair', THIEF, 'NL', 'Office 365 Exchange Online', '', { RiskLevelDuringSignIn: 'high', RiskState: 'atRisk', DeviceDetail: { operatingSystem: 'Linux', browser: 'Chrome', isManaged: false } });
signin(T('14 09:18:40'), 'priya.nair', THIEF, 'NL', 'Microsoft Graph Command Line Tools', '', { RiskLevelDuringSignIn: 'high', RiskState: 'atRisk', DeviceDetail: { operatingSystem: 'Linux', browser: 'Chrome', isManaged: false } });
mail(T('14 13:02:15'), upn('priya.nair'), 'Priya Nair', upn('sam.ortiz'), 'Remote support tool for the payment issue', { AttachmentCount: 1 });
// Sam borrows Priya's laptop and runs the file.
const DL = 'C:\\Users\\sam.ortiz\\Downloads\\', RS = 'RemoteSupport.exe';
logon('AP-LT-07', T('14 13:01:30'), 'sam.ortiz', true, 'Interactive', '');
file('AP-LT-07', T('14 13:04:41'), 'sam.ortiz', 'FileCreated', RS, DL, 'outlook.exe');
process('AP-LT-07', T('14 13:05:02'), 'sam.ortiz', RS, `"${DL}${RS}"`, 'explorer.exe', '', { dir: DL, ProcessVersionInfoCompanyName: '', ProcessIntegrityLevel: 'High' });
const PS = 'PowerShell.exe -NoP -W Hidden -enc VAByAGEAaQBuAGkAbgBnACAAcwBhAG0AcABsAGUA';
process('AP-LT-07', T('14 13:05:20'), 'sam.ortiz', 'PowerShell.exe', PS, RS, `"${DL}${RS}"`, { ProcessIntegrityLevel: 'High' });
[['whoami.exe', 'whoami /all'], ['net.exe', 'net group "Domain Admins" /domain'], ['nltest.exe', 'nltest /dclist:contoso'], ['net.exe', 'net user svc-backup /domain']].forEach(([f, l], i) => process('AP-LT-07', T('14 13:06:10') + i * 41e3, 'sam.ortiz', f, l, 'PowerShell.exe', PS, { ProcessIntegrityLevel: 'High' }));
for (let t = T('14 13:06:00'); t < T('14 18:00:00'); t += 3e5 + int(-4, 4) * 1e3) connect('AP-LT-07', t, 'sam.ortiz', RS, HOME, 443, 'support-relay.example');
// The backup account, with its password cracked, moves from server to server.
logon('JUMP-02', T('14 16:10:12'), 'svc-backup', true, 'RemoteInteractive', lan('AP-LT-07'), 'ap-lt-07');
process('JUMP-02', T('14 16:12:40'), 'svc-backup', 'cmd.exe', 'cmd.exe /c net view \\\\FILE-01', 'explorer.exe');
logon('FILE-01', T('14 16:21:05'), 'svc-backup', true, 'RemoteInteractive', lan('JUMP-02'), 'jump-02');
process('FILE-01', T('14 18:02:11'), 'svc-backup', 'cmd.exe', 'cmd.exe /c C:\\ProgramData\\u.bat', 'explorer.exe', '', { ProcessIntegrityLevel: 'High' });
process('FILE-01', T('14 18:02:14'), 'svc-backup', 'vssadmin.exe', 'vssadmin.exe delete shadows /all /quiet', 'cmd.exe', 'cmd.exe /c C:\\ProgramData\\u.bat', { ProcessIntegrityLevel: 'High' });
for (let i = 0; i < 48; i++) file('FILE-01', T('14 18:03:00') + i * 1400, 'svc-backup', 'FileRenamed', `Load-${2100 + i}.xlsx.locked`, 'D:\\Shares\\Dispatch\\', 'u.exe', { PreviousFileName: `Load-${2100 + i}.xlsx` });

/* ---------- objects to rows ---------- */
export const COLS = Object.fromEntries(Object.entries(TABLES).map(([k, t]) => [k, t.cols.split(' ').map(c => { const [n, ty = 'string'] = c.split(':'); return [n, ty]; })]));
// Rows sit in a mixed order, as in the real service, so `take` does not hand back the newest ones.
export const DB = {
  now: NOW,
  tables: Object.fromEntries(Object.entries(out).map(([k, rows]) => [k, {
    cols: COLS[k],
    rows: rows.map((r, i) => [hex(k + i, 8), r]).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, r]) => { for (const c in r) if (!COLS[k].some(x => x[0] === c)) throw new Error(`${k} has no column ${c}`); return COLS[k].map(([n, t]) => r[n] ?? (t === 'string' ? '' : null)); }),
  }])),
};
