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
// Mei works from Winnipeg on Friday, so a second country is not always a problem.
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

/* ---------- the other products' view of the same week ---------- */
// A second seed, so the rows above stay exactly as the lessons quote them.
seed = 5150;
const guid = s => hex(s, 32).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'), oid = a => guid('user ' + a);
export const IDS = { oid, graphTools: '14d82eec-204b-4c2f-b7e8-296a70dab67e', invoiceSync: guid('app invoice sync'), invoiceSyncSp: guid('sp invoice sync') };
for (const r of out.SigninLogs) r.UserId = oid(r.UserPrincipalName.split('@')[0]);
for (const r of [...out.DeviceFileEvents, ...out.DeviceProcessEvents]) if (r.FileName === RS) r.SHA256 = hex('sha256 ' + RS, 64);

// Email: links, attachments, and what zero-hour auto purge did later.
const LINKS = { 'contoso-billing.example': LURE, 'northwindtraders.com': 'https://www.northwindtraders.com/track', 'fabrikam.com': 'https://www.fabrikam.com/track', 'tailspintoys.com': 'https://www.tailspintoys.com/track', 'wingtiptoys.com': 'https://www.wingtiptoys.com/track' };
for (const m of out.EmailEvents) {
  const link = LINKS[m.SenderFromDomain];
  if (m.UrlCount && link) put('EmailUrlInfo', { Timestamp: m.Timestamp, NetworkMessageId: m.NetworkMessageId, Url: link, UrlDomain: new URL(link).hostname, UrlLocation: 'Body', ReportId: m.ReportId });
  if (m.AttachmentCount) {
    const n = m.Subject.startsWith('Remote support') ? RS : m.SenderFromDomain.endsWith('.example') ? 'Scan_0412.html' : pick(['Manifest.pdf', 'Rate sheet.pdf', 'Statement.pdf', 'Loads.xlsx']);
    put('EmailAttachmentInfo', { Timestamp: m.Timestamp, NetworkMessageId: m.NetworkMessageId, SenderFromAddress: m.SenderFromAddress, SenderDisplayName: m.SenderDisplayName, RecipientEmailAddress: m.RecipientEmailAddress, FileName: n, FileType: n.split('.').at(-1), FileExtension: n.split('.').at(-1), SHA256: hex('sha256 ' + n, 64), FileSize: int(20, 4000) * 1024, ThreatTypes: m.ThreatTypes || '', ReportId: m.ReportId });
  }
  if (m.SenderFromDomain === 'contoso-billing.example' && m.LatestDeliveryLocation === 'Quarantine') put('EmailPostDeliveryEvents', { Timestamp: T('14 08:41:20') + int(0, 90) * 1e3, NetworkMessageId: m.NetworkMessageId, Action: 'Moved to quarantine', ActionType: 'Phish ZAP', ActionTrigger: 'SystemAction', ActionResult: 'Success', RecipientEmailAddress: m.RecipientEmailAddress, DeliveryLocation: 'Quarantine', ThreatTypes: 'Phish', SenderFromAddress: m.SenderFromAddress, EmailDirection: 'Inbound', SourceLocation: 'Inbox/folder', ReportId: m.ReportId + '-z' });
}

// Microsoft 365 activity. Raj copies a lot on Friday evening, which may be a leaver, or a long trip.
const app = (t, a, type, what, extra = {}) => put('CloudAppEvents', { Timestamp: t, ActionType: type, Application: 'Microsoft SharePoint Online', ApplicationId: 20892, AccountObjectId: oid(a), AccountId: upn(a), AccountDisplayName: nameOf(a), AccountType: 'Regular', IsAdminOperation: false, IsExternalUser: false, DeviceType: 'Desktop', OSPlatform: 'Windows 11', IPAddress: OFFICE, CountryCode: 'US', City: 'Minneapolis', Isp: 'Example Fiber', IsAnonymousProxy: false, UserAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/143.0', ObjectName: what, ObjectType: 'File', RawEventData: { Operation: type, UserId: upn(a), Workload: 'SharePoint' }, ReportId: hex(a + t + what, 16), ...extra });
const DOCS = ['Rates 2026.xlsx', 'Carrier list.xlsx', 'Load plan.xlsx', 'Safety guide.pdf', 'Holiday rota.docx', 'Dock map.pdf'];
for (const day of DAYS) for (const [a] of STAFF) for (let i = 0, n = day === 15 ? 2 : int(4, 9); i < n; i++) app(T(`${pad(day)} ${pad(int(7, day === 15 ? 8 : 16))}:${pad(int(0, 59))}:${pad(int(0, 59))}`), a, pick(['FileAccessed', 'FileAccessed', 'FileModified', 'FileDownloaded']), pick(DOCS));
for (let i = 0; i < 64; i++) app(T('11 21:04:00') + i * 23e3, 'raj.patel', 'FileDownloaded', `Customer ${100 + i}.xlsx`, { IPAddress: '192.0.2.140', City: 'Saint Paul' });
const NLAPP = { Application: 'Microsoft Exchange Online', ApplicationId: 20893, IPAddress: THIEF, CountryCode: 'NL', City: 'Amsterdam', Isp: 'Example Hosting', OSPlatform: 'Linux', UserAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143.0', ObjectType: '' };
app(T('14 08:50:12'), 'priya.nair', 'New-InboxRule', '.', { ...NLAPP, RawEventData: { Operation: 'New-InboxRule', UserId: upn('priya.nair'), Workload: 'Exchange', ClientIP: THIEF, Parameters: [{ Name: 'Name', Value: '.' }, { Name: 'SubjectOrBodyContainsWords', Value: 'bank' }, { Name: 'MoveToFolder', Value: 'RSS Subscriptions' }, { Name: 'MarkAsRead', Value: 'True' }] } });
app(T('10 14:12:00'), 'grace.kim', 'New-InboxRule', 'Newsletters', { Application: 'Microsoft Exchange Online', ApplicationId: 20893, ObjectType: '', RawEventData: { Operation: 'New-InboxRule', UserId: upn('grace.kim'), Workload: 'Exchange', ClientIP: OFFICE, Parameters: [{ Name: 'Name', Value: 'Newsletters' }, { Name: 'From', Value: 'news@tailspintoys.com' }, { Name: 'MoveToFolder', Value: 'Reading' }] } });
for (let i = 0; i < 23; i++) app(T('14 08:52:00') + i * 47e3, 'priya.nair', 'MailItemsAccessed', '', { ...NLAPP, RawEventData: { Operation: 'MailItemsAccessed', UserId: upn('priya.nair'), Workload: 'Exchange', ClientIPAddress: THIEF, OperationProperties: [{ Name: 'MailAccessType', Value: 'Bind' }] } });
app(T('14 09:26:44'), 'priya.nair', 'Consent to application.', 'Invoice Sync', { ...NLAPP, Application: 'Microsoft 365', ApplicationId: 11161, ObjectType: 'ServicePrincipal', ObjectId: IDS.invoiceSyncSp, OAuthAppId: IDS.invoiceSync, RawEventData: { Operation: 'Consent to application.', UserId: upn('priya.nair'), Workload: 'AzureActiveDirectory' } });
// Mail.Read as an application permission needs an administrator. Tom approved the request without asking anyone.
app(T('14 09:28:10'), 'tom.reyes', 'Add app role assignment to service principal.', 'Invoice Sync', { Application: 'Microsoft 365', ApplicationId: 11161, IsAdminOperation: true, ObjectType: 'ServicePrincipal', ObjectId: IDS.invoiceSyncSp, OAuthAppId: IDS.invoiceSync, RawEventData: { Operation: 'Add app role assignment to service principal.', UserId: upn('tom.reyes'), Workload: 'AzureActiveDirectory' } });

// Calls to Microsoft Graph: the usual apps, then the thief's tools, then the app that keeps the access.
const graph = (t, uri, extra = {}) => put('MicrosoftGraphActivityLogs', { TimeGenerated: t, ApiVersion: 'v1.0', RequestMethod: 'GET', RequestUri: `https://graph.microsoft.com/v1.0${uri}`, ResponseStatusCode: 200, IPAddress: OFFICE, ClientAuthMethod: 0, DurationMs: int(30, 900), ResponseSizeBytes: int(400, 90000), RequestId: guid('req' + uri + t), Type: 'MicrosoftGraphActivityLogs', ...extra });
const TEAMS = '1fec8e78-bce4-4aaf-ab1b-5451cc387264', HRSYNC = guid('app hr sync');
for (const day of DAYS) {
  for (const [a] of STAFF) graph(T(`${pad(day)} 08:${pad(int(0, 50))}:${pad(int(0, 59))}`), pick(['/me/calendarView', '/me/joinedTeams', '/me/drive/recent', '/me/presence']), { AppId: TEAMS, UserId: oid(a), UserAgent: 'Teams/24', Scopes: 'User.Read Calendars.Read Files.Read' });
  for (let i = 0; i < 4; i++) graph(T(`${pad(day)} 02:0${i}:10`), `/users?$top=100&$skiptoken=${i}`, { AppId: HRSYNC, ServicePrincipalId: guid('sp hr sync'), ClientAuthMethod: 2, IPAddress: '192.0.2.21', UserAgent: 'HR-Sync/3.1', Roles: 'User.Read.All' });
}
const STOLEN = { AppId: IDS.graphTools, UserId: oid('priya.nair'), IPAddress: THIEF, UserAgent: 'python-requests/2.32', Scopes: 'User.Read Directory.Read.All Mail.Read' };
[...Array.from({ length: 9 }, (_, i) => `/users?$top=100&$skiptoken=${i}`), '/groups?$filter=securityEnabled eq true', '/directoryRoles', '/servicePrincipals', '/me/memberOf', '/me/messages?$search="bank"', '/me/messages?$search="invoice"'].forEach((u, i) => graph(T('14 09:19:30') + i * 21e3, u, STOLEN));
graph(T('14 09:25:20'), '/directoryRoles/roleTemplateId=62e90394-69f5-4237-9190-012177145e10/members/$ref', { ...STOLEN, RequestMethod: 'POST', ResponseStatusCode: 403 });
for (let t = T('14 09:30:00'); t < NOW; t += 18e5) graph(t, `/users/${oid('priya.nair')}/messages?$filter=receivedDateTime gt ${new Date(t - 18e5).toISOString()}`, { AppId: IDS.invoiceSync, ServicePrincipalId: IDS.invoiceSyncSp, UserId: '', ClientAuthMethod: 1, IPAddress: '203.0.113.91', UserAgent: 'InvoiceSync/1.0', Roles: 'Mail.Read' });

// Active Directory, seen by the sensor on the domain controller.
const DC = { DestinationDeviceName: fqdn('DC-01'), DestinationIPAddress: '10.20.1.5' }, ad = (a, d) => ({ AccountName: a, AccountDomain: 'contoso.com', AccountUpn: upn(a), AccountObjectId: oid(a), AccountDisplayName: nameOf(a), DeviceName: fqdn(d), IPAddress: lan(d), ReportId: hex(a + d + ++report, 16), ...DC });
const adLogon = (t, a, d, extra = {}) => put('IdentityLogonEvents', { Timestamp: t, ActionType: 'LogonSuccess', Application: 'Active Directory', LogonType: 'Credentials validation', Protocol: 'Kerberos', DestinationPort: 88, ...ad(a, d), ...extra });
for (const day of DAYS) { for (const [a, , d] of STAFF) adLogon(T(`${pad(day)} 07:${pad(int(5, 55))}:${pad(int(0, 59))}`), a, d); adLogon(T(`${pad(day)} 01:29:48`), 'svc-backup', 'FILE-01'); }
for (let i = 0; i < 6; i++) adLogon(T('14 14:48:00') + i * 700, 'sam.ortiz', 'AP-LT-07', { LogonType: 'Resource access', AdditionalFields: { Spns: [['MSSQLSvc/sql-01.contoso.com:1433', 'HTTP/intranet.contoso.com', 'BackupSvc/file-01.contoso.com', 'MSSQLSvc/sql-02.contoso.com:1433', 'HTTP/wms.contoso.com', 'FTP/edi.contoso.com'][i]], EncryptionType: 'RC4' } });
adLogon(T('14 16:10:09'), 'svc-backup', 'AP-LT-07', { LogonType: 'Resource access', TargetDeviceName: fqdn('JUMP-02') }); adLogon(T('14 16:21:02'), 'svc-backup', 'JUMP-02', { LogonType: 'Resource access', TargetDeviceName: fqdn('FILE-01') });
const lookup = (t, a, d, type, target, query, extra = {}) => put('IdentityQueryEvents', { Timestamp: t, ActionType: 'LDAP query', Application: 'Active Directory', QueryType: type, QueryTarget: target, Query: query, Protocol: 'Ldap', DestinationPort: 389, ...ad(a, d), ...extra });
for (const day of DAYS) for (let i = 0; i < 5; i++) { const [a, , d] = pick(STAFF); lookup(T(`${pad(day)} ${pad(int(7, 8))}:${pad(int(0, 59))}:00`), a, d, 'QueryUser', nameOf(pick(STAFF)[0]), '(&(objectClass=user)(sAMAccountName=*))'); }
lookup(T('14 14:40:18'), 'sam.ortiz', 'AP-LT-07', 'EnumerateUsers', 'contoso.com', '(&(objectClass=user)(servicePrincipalName=*))');
lookup(T('14 14:41:02'), 'sam.ortiz', 'AP-LT-07', 'QueryGroup', 'Domain Admins', '(&(objectClass=group)(cn=Domain Admins))');
const change = (t, type, a, d, extra = {}) => put('IdentityDirectoryEvents', { Timestamp: t, ActionType: type, Application: 'Active Directory', Protocol: 'Ldap', DestinationPort: 389, ...ad(a, d), ...extra });
[['8 10:05', 'eli.stone'], ['9 13:40', 'nina.rossi'], ['11 09:15', 'ana.silva']].forEach(([t, a]) => change(T(`${t.padStart(8, '0')}:00`), 'Account Password changed', a, 'DC-01', { TargetAccountUpn: upn(a), TargetAccountDisplayName: nameOf(a) }));
change(T('10 15:22:00'), 'Group Membership changed', 'tom.reyes', 'IT-LT-04', { TargetAccountUpn: upn('fay.moss'), TargetAccountDisplayName: 'Fay Moss', AdditionalFields: { 'TO.GROUP': 'Dispatch Editors' } });
for (const day of DAYS) change(T(`${pad(day)} 03:00:00`), 'Directory Services replication', 'dc-02$', 'DC-02', { Protocol: 'Drsr', DestinationPort: 135, AccountUpn: '', AccountDisplayName: 'DC-02' });
change(T('14 17:25:33'), 'Directory Services replication', 'svc-backup', 'JUMP-02', { Protocol: 'Drsr', DestinationPort: 135 });

// Devices: one full record a day each, as DeviceInfo keeps sending the current state.
const SERVERS = ['FILE-01', 'JUMP-02', 'DC-01', 'DC-02', 'SQL-01'], DEVICES = [...STAFF.map(s => [s[2], s[0]]), ...SERVERS.map(s => [s, ''])];
for (const day of DAYS) for (const [d, a] of DEVICES) { const srv = !a, old = d === 'OPS-LT-19'; put('DeviceInfo', { ...device(d, T(`${pad(day)} 06:30:00`)), OSPlatform: srv ? 'WindowsServer2022' : old ? 'Windows10' : 'Windows11', OSBuild: srv ? 20348 : old ? 19045 : 26200, OSArchitecture: '64-bit', JoinType: srv ? 'AD Joined' : 'Hybrid Azure AD Join', IsAzureADJoined: !srv, PublicIP: OFFICE, LoggedOnUsers: a ? JSON.stringify([{ UserName: a, DomainName: 'CONTOSO' }]) : '[]', MachineGroup: srv ? 'Servers' : d.startsWith('IT') ? 'IT' : 'Staff laptops', OnboardingStatus: d === 'SQL-01' ? 'Can be onboarded' : 'Onboarded', SensorHealthState: d === 'SQL-01' ? '' : 'Active', DeviceType: srv ? 'Server' : 'Workstation', DeviceCategory: 'Endpoint', ExposureLevel: old || d === 'SQL-01' ? 'High' : pick(['Low', 'Low', 'Medium']), AssetValue: ['DC-01', 'DC-02', 'FILE-01'].includes(d) ? 'High' : 'Normal', IsInternetFacing: false, DeviceManualTags: d.startsWith('FIN') || d.startsWith('AP') ? '["Finance"]' : '' }); }
const RUN = 'HKEY_CURRENT_USER\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run', LMRUN = 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run';
const reg = (d, t, a, key, name, data, by) => put('DeviceRegistryEvents', { ...device(d, t), ActionType: 'RegistryValueSet', RegistryKey: key, RegistryValueType: 'String', RegistryValueName: name, RegistryValueData: data, InitiatingProcessFileName: by, ...who(a, 'InitiatingProcess') });
STAFF.forEach(([a, , d], i) => { reg(d, T(`${pad(DAYS[i % 5])} 07:58:00`) + i * 1e3, a, RUN, 'com.squirrel.Teams.Teams', `C:\\Users\\${a}\\AppData\\Local\\Microsoft\\Teams\\Update.exe`, 'ms-teams.exe'); reg(d, T(`${pad(DAYS[(i + 2) % 5])} 12:10:00`) + i * 1e3, 'system', 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\Edge', 'HomepageLocation', 'https://portal.contoso.com', 'svchost.exe'); });
reg('AP-LT-07', T('14 13:05:41'), 'sam.ortiz', LMRUN, 'RemoteSupport', DL + RS, RS);

// Alerts, and what each one is about.
const alert = (t, title, category, severity, source, detect, attack, ev) => { const AlertId = `${{ 'Microsoft Defender for Office 365': 'fa', 'Microsoft Defender for Endpoint': 'da', 'Microsoft Defender for Identity': 'aa', 'Microsoft Defender XDR': 'ma' }[source] || 'ca'}${hex(title + t, 18)}`; put('AlertInfo', { Timestamp: t, AlertId, Title: title, Category: category, Severity: severity, ServiceSource: source, DetectionSource: detect, AttackTechniques: attack ? JSON.stringify([attack]) : '' }); ev.forEach(([EntityType, EvidenceRole, x]) => put('AlertEvidence', { Timestamp: t, AlertId, Title: title, Categories: JSON.stringify([category]), Severity: severity, ServiceSource: source, DetectionSource: detect, EntityType, EvidenceRole, ...x })); };
const uE = (a, role = 'Impacted') => ['User', role, { AccountName: a, AccountUpn: upn(a), AccountObjectId: oid(a), AccountDomain: 'contoso' }], dE = (d, role = 'Impacted') => ['Machine', role, { DeviceName: fqdn(d), DeviceId: hex(d, 40), LocalIP: lan(d) }], iE = ip => ['Ip', 'Related', { RemoteIP: ip }], M = n => `Microsoft Defender ${n}`;
alert(T('9 11:20:00'.padStart(11, '0')), 'Suspicious PowerShell command line', 'Execution', 'Medium', M('for Endpoint'), 'EDR', 'PowerShell (T1059.001)', [dE('FILE-01'), uE('svc-backup'), ['Process', 'Related', { FileName: 'powershell.exe', ProcessCommandLine: 'powershell.exe -NoProfile -EncodedCommand UwB0AGEAcgB0AC0AQgBhAGMAawB1AHAA' }]]);
alert(T('14 08:33:02'), 'A potentially malicious URL click was detected', 'InitialAccess', 'High', M('for Office 365'), M('for Office 365'), 'Spearphishing Link (T1566.002)', [uE('priya.nair'), ['Url', 'Related', { RemoteUrl: LURE }], ['MailMessage', 'Related', { NetworkMessageId: bait, EmailSubject: 'Updated bank details', AccountUpn: upn('priya.nair') }]]);
alert(T('14 08:36:40'), 'Stolen session cookie replay detected', 'CredentialAccess', 'High', M('XDR'), M('XDR'), 'Steal Web Session Cookie (T1539)', [uE('priya.nair'), iE(THIEF)]);
alert(T('14 08:42:55'), 'Email messages containing malicious URL removed after delivery', 'InitialAccess', 'Informational', M('for Office 365'), M('for Office 365'), 'Spearphishing Link (T1566.002)', [['Url', 'Related', { RemoteUrl: LURE }]]);
alert(T('14 08:58:30'), 'Possible BEC-related inbox rule', 'Persistence', 'Medium', M('XDR'), M('XDR'), 'Email Hiding Rules (T1564.008)', [uE('priya.nair'), iE(THIEF)]);
alert(T('14 13:07:15'), 'Suspicious PowerShell command line', 'Execution', 'Medium', M('for Endpoint'), 'EDR', 'PowerShell (T1059.001)', [dE('AP-LT-07'), uE('sam.ortiz'), ['File', 'Related', { FileName: RS, FolderPath: DL, SHA1: hex(RS, 40), SHA256: hex('sha256 ' + RS, 64), DeviceName: fqdn('AP-LT-07') }], ['Process', 'Related', { FileName: 'PowerShell.exe', ProcessCommandLine: PS, DeviceName: fqdn('AP-LT-07') }], iE(HOME)]);
alert(T('14 14:53:00'), 'Possible Kerberoasting attack', 'CredentialAccess', 'High', M('for Identity'), M('for Identity'), 'Kerberoasting (T1558.003)', [uE('sam.ortiz', 'Related'), uE('svc-backup'), dE('AP-LT-07', 'Related'), dE('DC-01')]);
alert(T('14 17:28:10'), 'DCSync attack (replication of directory services)', 'CredentialAccess', 'High', M('for Identity'), M('for Identity'), 'DCSync (T1003.006)', [uE('svc-backup'), dE('JUMP-02', 'Related'), dE('DC-01')]);
alert(T('14 18:03:20'), 'Suspicious Volume Shadow Copy Activity', 'Impact', 'High', M('for Cloud'), M('for Servers'), 'Inhibit System Recovery (T1490)', [dE('FILE-01'), uE('svc-backup'), ['Process', 'Related', { FileName: 'vssadmin.exe', ProcessCommandLine: 'vssadmin.exe delete shadows /all /quiet', DeviceName: fqdn('FILE-01') }]]);

// Firewall, in Common Event Format. FILE-01 sends 3.9 GB out before the encryption starts.
const fw = (t, src, dst, port, act, sent, got, extra = {}) => put('CommonSecurityLog', { TimeGenerated: t, DeviceVendor: 'Fortinet', DeviceProduct: 'Fortigate', DeviceVersion: '7.6', DeviceEventClassID: act === 'deny' ? '0000000014' : '0000000013', Activity: `traffic:forward ${act}`, LogSeverity: act === 'deny' ? '5' : '3', DeviceAction: act, SourceIP: src, SourcePort: int(49200, 65000), DestinationIP: dst, DestinationPort: port, Protocol: 'TCP', SentBytes: sent, ReceivedBytes: got, CommunicationDirection: src.startsWith('10.') ? 'Outbound' : 'Inbound', DeviceName: 'FW-EDGE-01', Computer: 'LOG-01', ...extra });
for (const day of DAYS) { for (const [, , d] of STAFF) for (let i = 0; i < 3; i++) fw(T(`${pad(day)} ${pad(int(7, day === 15 ? 8 : 16))}:${pad(int(0, 59))}:${pad(int(0, 59))}`), lan(d), pick(['192.0.2.40', '192.0.2.41', '192.0.2.60']), 443, 'accept', int(20, 4000) * 1024, int(200, 30000) * 1024); fw(T(`${pad(day)} 01:42:00`), lan('FILE-01'), '192.0.2.90', 443, 'accept', int(800, 1100) * 1048576, 2097152); }
for (let i = 0; i < 40; i++) fw(T(`${pad(int(8, 14))} ${pad(int(0, 23))}:${pad(int(0, 59))}:00`), pick([SPRAY, '198.51.100.23', '198.51.100.140']), OFFICE, pick([22, 23, 445, 3389]), 'deny', 60, 0);
for (let t = T('14 13:06:00'), i = 0; t < T('14 18:00:00'); t += 9e5, i++) fw(t, lan('AP-LT-07'), HOME, 443, 'accept', int(3, 9) * 1024, int(1, 4) * 1024);
for (let i = 0; i < 5; i++) fw(T('14 17:34:00') + i * 27e4, lan('FILE-01'), '203.0.113.91', 443, 'accept', int(780, 820) * 1048576, int(2, 6) * 1048576);

// A Linux web server gets the usual guesses from the internet. Nobody gets in.
const sys = (t, sev, proc, msg, fac = 'auth') => put('Syslog', { TimeGenerated: t, EventTime: t, Computer: 'web-01', HostName: 'web-01', HostIP: '10.20.5.20', CollectorHostName: 'log-01', Facility: fac, SeverityLevel: sev, ProcessName: proc, ProcessID: int(700, 32000), SyslogMessage: msg, SourceSystem: 'Linux', Type: 'Syslog' });
for (let i = 0; i < 90; i++) { const u = pick(['root', 'root', 'invalid user admin', 'invalid user oracle', 'invalid user test', 'deploy']); sys(T('14 22:15:00') + i * 13e3, 'info', 'sshd', `Failed password for ${u} from ${i % 6 ? SPRAY : '198.51.100.140'} port ${int(30000, 65000)} ssh2`); }
for (const day of DAYS) { sys(T(`${pad(day)} 07:12:00`), 'info', 'sshd', `Accepted publickey for deploy from 10.20.2.14 port ${int(30000, 65000)} ssh2`); for (let h = 0; h < 8; h += 2) sys(T(`${pad(day)} ${pad(h)}:17:01`), 'info', 'CRON', '(root) CMD (run-parts /etc/cron.hourly)', 'cron'); }

// The Windows security log of two servers.
const win = (t, c, id, act, extra = {}) => put('SecurityEvent', { TimeGenerated: t, Computer: fqdn(c), EventID: id, Activity: `${id} - ${act}`, Channel: 'Security', AccountType: 'User', ...extra });
const who2 = (a, ip, type) => ({ TargetUserName: a, TargetDomainName: 'CONTOSO', TargetAccount: `CONTOSO\\${a}`, Account: `CONTOSO\\${a}`, IpAddress: ip, LogonType: type });
for (const r of out.DeviceLogonEvents) { const s = SERVERS.find(x => fqdn(x) === r.DeviceName); if (!s) continue; const ok = r.ActionType === 'LogonSuccess'; win(r.Timestamp + 400, s, ok ? 4624 : 4625, ok ? 'An account was successfully logged on.' : 'An account failed to log on.', { ...who2(r.AccountName, r.RemoteIP || '-', { Network: 3, Batch: 4, RemoteInteractive: 10 }[r.LogonType] || 2), SubStatus: ok ? '' : '0xc000006a' }); }
win(T('10 15:22:01'), 'DC-01', 4728, 'A member was added to a security-enabled global group.', { SubjectUserName: 'tom.reyes', SubjectDomainName: 'CONTOSO', TargetUserName: 'Dispatch Editors', MemberName: 'CN=Fay Moss,OU=Staff,DC=contoso,DC=com', Account: 'CONTOSO\\tom.reyes' });
for (const c of ['tasklist', 'net view', 'whoami']) win(T('14 16:12:40') + c.length * 9e3, 'JUMP-02', 4688, 'A new process has been created.', { SubjectUserName: 'svc-backup', SubjectDomainName: 'CONTOSO', Account: 'CONTOSO\\svc-backup', NewProcessName: `C:\\Windows\\System32\\${c.split(' ')[0]}.exe`, ParentProcessName: 'C:\\Windows\\System32\\cmd.exe', CommandLine: c === 'net view' ? 'net view \\\\FILE-01' : c });
win(T('14 18:06:02'), 'FILE-01', 1102, 'The audit log was cleared.', { SubjectUserName: 'svc-backup', SubjectDomainName: 'CONTOSO', Account: 'CONTOSO\\svc-backup' });

// Threat intelligence. Indicators change, so one Id can have several rows: take the newest.
const ti = (t, key, value, conf, active, extra = {}) => put('ThreatIntelIndicators', { TimeGenerated: t, Id: `indicator--${guid(value)}`, ObservableKey: key, ObservableValue: value, Pattern: `[${key} = '${value}']`, Confidence: conf, IsActive: active, IsDeleted: false, Revoked: false, ValidFrom: T('01 00:00:00'), ValidUntil: Date.parse('2027-01-31T00:00:00Z'), Created: T('01 00:00:00'), Modified: t, SourceSystem: 'Contoso threat feed', Type: 'ThreatIntelIndicators', ...extra });
const IPK = 'ipv4-addr:value', DMK = 'domain-name:value';
ti(T('08 05:00:00'), IPK, HOME, 60, true); ti(T('14 05:00:00'), IPK, HOME, 90, true); ti(T('12 05:00:00'), IPK, SPRAY, 80, true); ti(T('08 05:00:00'), IPK, '192.0.2.60', 40, true); ti(T('10 05:00:00'), IPK, '192.0.2.60', 40, false, { Revoked: true });
ti(T('09 05:00:00'), IPK, '198.51.100.23', 70, true); ti(T('09 05:00:00'), DMK, 'support-relay.example', 85, true); ti(T('15 05:00:00'), DMK, 'contoso-billing.example', 95, true); ti(T('08 05:00:00'), DMK, 'prizes.example', 50, true, { ValidUntil: T('12 00:00:00') }); ti(T('11 05:00:00'), "file:hashes.'SHA-256'", hex('sha256 other.exe', 64), 75, true);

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
