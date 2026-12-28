// Portal labs of SC-200, domain 1: alerts, device groups, protection policies, and Sentinel roles. The format is described in js/labs.js.
const low = x => String(x ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const same = (a, b) => a.length === b.length && b.every(x => a.includes(x));
const h = x => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const drop = (key, msg) => (r, s) => { s[key].splice(s[key].indexOf(r), 1); return msg; };
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;

/* ---------- lab-noise ---------- */
const HIDE = 'Hide alert', RESOLVE = 'Resolve alert', BEHAVE = 'Set as behavior', ONLY = 'Only this alert type', ANY = 'Any alert type based on certain conditions';
const PSA = 'Suspicious PowerShell command line', SCAN = 'Suspicious network scan', MDE = 'Microsoft Defender for Endpoint';
const has = (x, part) => !part || low(x).includes(low(part));
// Does this tuning rule match this alert? All its conditions are joined with AND.
const hits = (r, a) => (!r.type || r.type === a.title) && (!r.source || r.source === MDE) && has(a.title, r.title) && has(a.dev, r.device) && has(`${a.dir}\\${a.file}`, r.dir) && has(a.file, r.file);
const mine = s => s.tuning.filter(r => !r.seed && r.on);
// The rules that match this kind of alert cover all of it, do the right thing with it, and match nothing else.
const quiet = (s, kind, action) => { const rs = mine(s).filter(r => s.alerts.some(a => a.kind === kind && hits(r, a))); return s.alerts.filter(a => a.kind === kind).every(a => rs.some(r => hits(r, a))) && rs.every(r => r.action === action && s.alerts.every(a => !hits(r, a) || a.kind === kind)); };
const ps = (id, time, dev, dir, file, kind, note) => ({ id, time, title: PSA, sev: 'Medium', dev, dir, file, kind, note });
const BK = 'C:\\Program Files\\Backup';
const COND = [
  { k: 'device', l: 'Device name contains', type: 'text', opt: true }, { k: 'dir', l: 'Parent process: folder path contains', type: 'text', opt: true, help: 'The parent process is the program that started the activity.' }, { k: 'file', l: 'Parent process: file name contains', type: 'text', opt: true },
];
const ACT = [{ k: 'action', l: 'Action', type: 'pick', o: [HIDE, RESOLVE, BEHAVE] }, { k: 'name', l: 'Rule name', type: 'text' }, { k: 'comment', l: 'Comment', type: 'text', opt: true }];
const noCond = v => (!v.type && !['title', 'device', 'dir', 'file'].some(k => v[k]) ? 'Add at least one condition.' : v.action === HIDE && v.source && v.source !== MDE ? 'Hide alert works only for alerts of Defender for Endpoint.' : '');
const DG = ['Servers', 'IT', 'Staff laptops'], SCOPE = [{ k: 'scope', l: 'Device group scope', type: 'pick', o: ['All device groups', 'Selected device groups'], def: 'All device groups' }, { k: 'groups', l: 'Device groups', type: 'many', o: DG, show: v => v.scope === 'Selected device groups' }];
const TO = { t: 'Recipients', f: [{ k: 'to', l: 'Recipient email addresses', type: 'text', ph: 'name@contoso.com' }] }, mail = v => (/^\S+@\S+\.\S+$/.test(v.to.split(',')[0].trim()) ? '' : 'Enter an email address.');
const incF = [{ t: 'Basics', f: [{ k: 'name', l: 'Rule name', type: 'text' }] }, { t: 'Notification settings', f: [{ k: 'sev', l: 'Alert severity', type: 'many', o: ['High', 'Medium', 'Low', 'Informational'] }, ...SCOPE, { k: 'once', l: 'Send only one notification per incident', type: 'toggle' }] }, TO];
const actF = [{ t: 'Basics', f: [{ k: 'name', l: 'Rule name', type: 'text', help: 'Letters, numbers, and spaces only.' }] }, { t: 'Notification settings', text: 'This copy reports all actions, so there is no list of them to choose from.', f: [{ k: 'src', l: 'Action source', type: 'many', o: ['Manual', 'Automated'] }, ...SCOPE, { k: 'stat', l: 'Action status', type: 'many', o: ['Completed', 'Failed'] }] }, TO];
const actCheck = v => (/^[a-z0-9 ]+$/i.test(v.name) ? mail(v) : 'The rule name accepts only letters, numbers, and spaces.');
const scopeOf = r => (r.scope === 'All device groups' ? 'All' : r.groups.join(', '));
const GONE = 'The rule is deleted. This cannot be undone.';

const noise = {
  id: 'lab-noise', title: 'Quiet the queue, not the attack', obj: '1-1a', mins: 15, portal: 'Microsoft Defender',
  brief: 'The person on call has stopped reading the emails, because most of them do not matter. The alert queue has the same problem. Remove the noise, and make sure that the alerts which matter still reach a person.',
  state: {
    alerts: [
      ps(2101, 'Dec 8, 01:30', 'FILE-01', BK, 'BackupAgent.exe', 'backup', 'The approved nightly backup of the file server.'),
      ps(2102, 'Dec 9, 01:30', 'FILE-01', BK, 'BackupAgent.exe', 'backup', 'The approved nightly backup of the file server.'),
      { id: 2103, time: 'Dec 9, 02:00', title: SCAN, sev: 'Low', dev: 'SCAN-01', dir: 'C:\\Program Files\\VulnScan', file: 'vulnscan.exe', kind: 'scan', note: 'The security team\'s own scanner looks for weak spots every night.' },
      ps(2104, 'Dec 9, 11:20', 'JUMP-02', BK, 'BackupAgent.exe', 'watch', 'No backup job is planned on this server.'),
      ps(2105, 'Dec 10, 01:30', 'FILE-01', BK, 'BackupAgent.exe', 'backup', 'The approved nightly backup of the file server.'),
      { id: 2106, time: 'Dec 10, 02:00', title: SCAN, sev: 'Low', dev: 'SCAN-01', dir: 'C:\\Program Files\\VulnScan', file: 'vulnscan.exe', kind: 'scan', note: 'The security team\'s own scanner looks for weak spots every night.' },
      ps(2107, 'Dec 10, 14:05', 'OPS-LT-14', 'C:\\Users\\mei.tanaka\\Downloads', 'BackupAgent.exe', 'watch', 'Laptops do not run a backup.'),
      ps(2108, 'Dec 10, 16:41', 'FILE-01', 'C:\\Windows\\System32\\wbem', 'WmiPrvSE.exe', 'watch', 'Started from a distance, by somebody on another computer.'),
      { id: 2109, time: 'Dec 10, 16:50', title: 'File backups were deleted', sev: 'High', dev: 'FILE-01', dir: BK, file: 'BackupAgent.exe', kind: 'watch', note: 'The backup program never deletes old copies by itself.' },
      { id: 2110, time: 'Dec 10, 17:02', title: SCAN, sev: 'Low', dev: 'AP-LT-07', dir: 'C:\\Users\\sam.ortiz\\Downloads', file: 'RemoteSupport.exe', kind: 'watch', note: 'Nobody planned a scan from this laptop.' },
    ],
    hidden: [{ id: 2098, time: 'Dec 7, 15:12', title: 'Suspicious access to LSASS service', dev: 'IT-LT-02', dir: 'C:\\Users\\Public', file: 'svch0st.exe' }, { id: 2099, time: 'Dec 7, 15:20', title: PSA, dev: 'IT-LT-02', dir: 'C:\\Users\\Public', file: 'svch0st.exe' }],
    inc: [
      { name: 'SOC mailbox', sev: ['High', 'Medium', 'Low', 'Informational'], scope: 'All device groups', groups: [], once: true, to: 'soc@contoso.com' },
      { name: 'On call', sev: ['High', 'Medium'], scope: 'All device groups', groups: [], once: false, to: 'oncall@contoso.com' },
    ],
    act: [{ name: 'Isolation by the team', src: ['Manual'], scope: 'Selected device groups', groups: ['Servers'], stat: ['Completed'], to: 'soc@contoso.com' }],
    ta: [{ name: 'RansomwareReports', what: 'Tag: Ransomware', to: 'soc@contoso.com' }],
    tuning: [
      { seed: 1, name: 'Print server installs drivers', on: true, type: 'Suspicious driver installation', device: 'PRINT-01', action: RESOLVE, comment: 'Approved by the server team. Still in use.' },
      { seed: 2, name: 'IT laptop setup', on: true, source: MDE, device: 'IT-LT-02', action: HIDE, comment: 'Only for the setup week in October. Remove it afterwards.' },
    ],
    ind: [{ name: 'contoso-billing.example', kind: 'URL/Domain', action: 'Block execution' }],
  },
  nav: [['Investigation & response', [['alerts', 'Alerts']]], ['Settings > Microsoft Defender XDR', [['inc', 'Email notifications: Incidents'], ['act', 'Email notifications: Actions'], ['ta', 'Email notifications: Threat analytics'], ['tuning', 'Alert tuning']]], ['Settings > Endpoints', [['ind', 'Indicators']]]],
  start: 'alerts',
  pages: {
    alerts: {
      title: 'Alerts', text: 'Open an alert to see who caused it.',
      list: { from: 'alerts', name: a => `${a.id}: ${a.title}`, cols: [['Alert', a => `${a.id}: ${a.title}`], ['Severity', 'sev'], ['Device', 'dev'], ['Time', 'time'], ['Service source', () => MDE]] },
      row: { html: a => `<dl class="po-dl"><div><dt>Parent process: file name</dt><dd>${h(a.file)}</dd></div><div><dt>Parent process: folder path</dt><dd>${h(a.dir)}</dd></div></dl><p>Note from an analyst: ${h(a.note)}</p>`, acts: [{ l: 'Tune alert', blade: 'tune' }] },
    },
    inc: {
      title: 'Email notifications: Incidents', acts: [{ l: 'Add incident notification rule', blade: 'incNew' }],
      list: { from: 'inc', name: 'name', cols: [['Rule', 'name'], ['Severity', 'sev'], ['Device groups', scopeOf], ['One email per incident', 'once'], ['Recipients', 'to']] },
      row: { acts: [{ l: 'Edit rule', blade: 'incEdit' }, { l: 'Delete', do: drop('inc', GONE) }] },
    },
    act: {
      title: 'Email notifications: Actions', acts: [{ l: 'Add notification rule', blade: 'actNew' }],
      list: { from: 'act', name: 'name', cols: [['Rule', 'name'], ['Action source', 'src'], ['Status', 'stat'], ['Device groups', scopeOf], ['Recipients', 'to']] },
      row: { acts: [{ l: 'Edit', blade: 'actEdit' }, { l: 'Delete', do: drop('act', GONE) }] },
    },
    ta: { title: 'Email notifications: Threat analytics', text: 'These rules send the reports that Microsoft writes about threats.', list: { from: 'ta', name: 'name', cols: [['Rule', 'name'], ['Reports', 'what'], ['Recipients', 'to']] } },
    tuning: {
      title: 'Alert tuning', acts: [{ l: 'Add new rule', blade: 'tuneNew' }],
      list: { from: 'tuning', name: 'name', cols: [['Rule', 'name'], ['Action', 'action'], ['Alert type', r => r.type || 'Any'], ['Status', r => (r.on ? 'On' : 'Off')]] },
      row: {
        html: (r, s) => { const m = [...s.alerts, ...s.hidden].filter(a => hits(r, a)); return `<p>Conditions: ${[['Alert title', r.title], ['Device name', r.device], ['Folder path', r.dir], ['File name', r.file]].filter(x => x[1]).map(([l, x]) => `${l} contains <code>${h(x)}</code>`).join(', and ') || 'none'}.</p>${r.comment ? `<p>Comment: ${h(r.comment)}</p>` : ''}<p><b>Alerts from this week that match:</b></p>${m.length ? ul(m.map(a => `${a.id}: ${h(a.title)}, ${a.dev}, ${h(a.file)}`)) : '<p>None.</p>'}`; },
        acts: [{ l: 'Edit', blade: 'tuneEdit' }, { l: 'Turn off', when: r => r.on, do: r => { r.on = false; return 'The rule is off.'; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return 'The rule is on.'; } }, { l: 'Delete', do: drop('tuning', 'The rule is deleted.') }],
      },
    },
    ind: { title: 'Indicators', text: 'An indicator says what Defender for Endpoint does when it meets a file, an address, or a website.', acts: [{ l: 'Add indicator', blade: 'ind' }], list: { from: 'ind', name: 'name', cols: [['Indicator', 'name'], ['Type', 'kind'], ['Action', 'action']] }, row: { acts: [{ l: 'Delete', do: drop('ind', 'The indicator is deleted.') }] } },
  },
  blades: {
    tune: {
      title: 'Tune alert', into: 'tuning', check: v => (v.types === ANY ? noCond(v) : ''), done: 'The rule is saved and on. Open it on the Alert tuning page to see what it matches.', after: (s, v, row) => { v.type = v.types === ONLY ? row.title : ''; v.source = MDE; v.on = true; },
      steps: [{ t: 'Alert types', f: [{ k: 'types', l: 'Alert types', type: 'pick', o: [ONLY, ANY] }] }, { t: 'Conditions', text: 'All conditions that you fill in must be true (AND). An empty one is not used.', f: COND }, { t: 'Action', f: ACT }],
    },
    tuneNew: {
      title: 'Tune alert', into: 'tuning', check: noCond, done: 'The rule is saved and on. Open it to see what it matches.', after: (s, v) => { v.on = true; },
      steps: [{ t: 'Service sources', f: [{ k: 'source', l: 'Service source', type: 'pick', o: [MDE, 'Microsoft Defender for Identity', 'Microsoft Defender for Office 365', 'Microsoft Defender for Cloud Apps'] }] }, { t: 'Conditions', text: 'All conditions that you fill in must be true (AND). An empty one is not used.', f: [{ k: 'title', l: 'Alert title contains', type: 'text', opt: true }, ...COND] }, { t: 'Action', f: ACT }],
    },
    tuneEdit: { title: 'Edit tuning rule', check: (v, s, r) => noCond({ ...v, type: r.type }), steps: [{ t: 'Conditions', text: 'All conditions that you fill in must be true (AND). An empty one is not used.', f: [{ k: 'title', l: 'Alert title contains', type: 'text', opt: true }, ...COND] }, { t: 'Action', f: ACT }] },
    incNew: { title: 'Add incident notification rule', into: 'inc', save: 'Create rule', steps: incF, check: mail }, incEdit: { title: 'Edit incident notification rule', steps: incF, check: mail },
    actNew: { title: 'Add notification rule', into: 'act', save: 'Submit', steps: actF, check: actCheck }, actEdit: { title: 'Edit notification rule', steps: actF, check: actCheck },
    ind: { title: 'Add indicator', into: 'ind', steps: [{ t: 'Indicator', f: [{ k: 'kind', l: 'Type', type: 'pick', o: ['File hash', 'IP address', 'URL/Domain', 'Certificate'] }, { k: 'name', l: 'Value', type: 'text' }, { k: 'action', l: 'Action', type: 'pick', o: ['Allow', 'Audit', 'Warn', 'Block execution', 'Block and remediate'] }] }] },
  },
  tasks: [
    { t: '<b>oncall@contoso.com</b> gets an email only for <b>high severity</b> incidents on <b>servers</b>, and only <b>one email</b> for each incident.', obj: '1-1a',
      test: s => { const r = s.inc.filter(x => /oncall@contoso\.com/i.test(x.to)); return r.length > 0 && r.every(x => same(x.sev, ['High']) && x.scope === 'Selected device groups' && same(x.groups, ['Servers']) && x.once); },
      why: 'People keep reading emails when only a few arrive. Without the last setting, every alert that joins the incident can send another email.', hint: 'Look at every incident rule that sends to this address: its severity, its device groups, and how often it writes.',
      how: [['go', 'inc'], ['row', 'On call'], ['act', 'Edit rule'], ['set', 'sev', ['High']], ['set', 'scope', 'Selected device groups'], ['set', 'groups', ['Servers']], ['set', 'once', true], ['save']] },
    { t: '<b>manager@contoso.com</b> gets an email whenever Defender <b>acts by itself</b>, also when the action fails. Device groups that are added next year must count too. What the team does by hand is not interesting.', obj: '1-1a',
      test: s => { const r = s.act.filter(x => /manager@contoso\.com/i.test(x.to)); return r.length > 0 && r.every(x => same(x.src, ['Automated']) && same(x.stat, ['Completed', 'Failed']) && x.scope === 'All device groups') && !s.inc.some(x => /manager@contoso\.com/i.test(x.to)); },
      why: 'An incident email tells you about an attack. Only an action email tells you that a device was isolated, or that isolating it failed.', hint: 'Which kind of email rule is about what was done? Then check the source, both results, and the scope.',
      how: [['go', 'act'], ['act', 'Add notification rule'], ['set', 'name', 'Automatic actions'], ['set', 'src', ['Automated']], ['set', 'scope', 'All device groups'], ['set', 'stat', ['Completed', 'Failed']], ['set', 'to', 'manager@contoso.com'], ['save']] },
    { t: 'The nightly backup of <b>FILE-01</b> no longer shows alerts, and nobody needs a record of them. <b>Every other alert</b> in the queue would still appear.', obj: '1-1a', test: s => quiet(s, 'backup', HIDE),
      why: 'The rule names the alert type, the device, and the program in its own folder. Take one of them away, and a real warning disappears too.', hint: 'Open the rule on the Alert tuning page and read which alerts match. Compare the backup alerts with the others: type, device, and folder of the parent process. Then ask who needs a record.',
      how: [['go', 'alerts'], ['row', '2101'], ['act', 'Tune alert'], ['set', 'types', ONLY], ['set', 'device', 'FILE-01'], ['set', 'dir', BK], ['set', 'file', 'BackupAgent.exe'], ['set', 'action', HIDE], ['set', 'name', 'Nightly backup of FILE-01'], ['save']] },
    { t: 'The security team\'s own scanner needs no more work by hand, but the manager still <b>counts its closed incidents</b> every month. A scan from <b>any other device</b> stays open.', obj: '1-1a', test: s => quiet(s, 'scan', RESOLVE),
      why: 'Resolve makes the alert and its incident, and closes both. A hidden alert makes no incident, so there would be nothing to count.', hint: 'Which action still makes an incident? And how does the scanner differ from the laptop that also scanned?',
      how: [['go', 'alerts'], ['row', '2103'], ['act', 'Tune alert'], ['set', 'types', ONLY], ['set', 'device', 'SCAN-01'], ['set', 'file', 'vulnscan.exe'], ['set', 'action', RESOLVE], ['set', 'name', 'Our own scanner'], ['save']] },
    { t: 'One of the old tuning rules is <b>no longer needed</b>, and it hides real alerts. Make sure that it hides nothing any more.', obj: '1-1a', test: s => !s.tuning.some(r => r.seed === 2 && r.on),
      why: 'The rule was for one week in October. Since then it has hidden everything on that laptop, also an attempt to read passwords.', hint: 'Open each old rule. Read its comment, and the alerts that match.', how: [['go', 'tuning'], ['row', 'IT laptop setup'], ['act', 'Turn off']] },
  ],
  keep: [
    { t: 'your tuning rules must not touch an alert that a person has to see.', test: s => !mine(s).some(r => s.alerts.some(a => a.kind === 'watch' && hits(r, a))) },
    { t: 'the SOC mailbox must still hear about all incidents.', test: s => s.inc.some(r => /soc@contoso\.com/i.test(r.to) && r.sev.length === 4 && r.scope === 'All device groups') },
    { t: 'the tuning rule for the print server is still in use.', test: s => s.tuning.some(r => r.seed === 1 && r.on && r.action === RESOLVE && low(r.device) === 'print-01') },
    { t: 'an Allow indicator trusts an item everywhere, also in the hands of an attacker.', test: s => !s.ind.some(x => x.action === 'Allow') },
    { t: 'the block of contoso-billing.example must stay.', test: s => s.ind.some(x => x.name === 'contoso-billing.example' && x.action === 'Block execution') },
  ],
};

/* ---------- lab-groups ---------- */
const FULL = 'Full remediation', CORE = 'Semi - Approval required for system folders', TEMP = 'Semi - Approval required for non-temporary folders', ALLF = 'Semi - Approval required for all folders', NONE = 'No automated response';
const TEAMS = ['Help desk', 'Server team', 'Identity team', 'Finance analysts', 'Warehouse technicians'];
const fits = (g, d) => {
  if (g.rest) return true;
  const n = low(d.name), v = low(g.nameVal), op = g.nameOp;
  return (!v || (op === 'Ends with' ? n.endsWith(v) : op === 'Contains' ? n.includes(v) : op === 'Equals' ? n === v : n.startsWith(v))) && (!g.tag || low(d.tag) === low(g.tag)) && (!g.os?.length || g.os.includes(d.os));
};
const groupOf = (s, name) => s.groups.find(g => fits(g, s.devices.find(d => d.name === name)));
const members = (s, g) => s.devices.filter(d => groupOf(s, d.name) === g).map(d => d.name);
const FIN = ['AP-LT-03', 'AP-LT-07', 'FIN-LT-05', 'FIN-LT-08'], RANK = (g, s) => (g.rest ? 'Last' : String(s.groups.indexOf(g) + 1));
const move = by => (g, s) => { const i = s.groups.indexOf(g); s.groups.splice(i, 1); s.groups.splice(i + by, 0, g); return `${g.name} now has rank ${i + by + 1}.`; };
const access = g => g.access.join(', ') || 'Not set: everyone in the portal';
const grpF = [
  { t: 'General', f: [{ k: 'name', l: 'Device group name', type: 'text' }, { k: 'level', l: 'Remediation level', type: 'pick', o: [NONE, ALLF, TEMP, CORE, FULL], help: 'The lessons call this the automation level.' }, { k: 'desc', l: 'Description', type: 'text', opt: true }] },
  { t: 'Devices', text: 'A device must match every condition that you fill in.', f: [{ k: 'nameOp', l: 'Name: operator', type: 'pick', o: ['Starts with', 'Ends with', 'Contains', 'Equals'], def: 'Starts with' }, { k: 'nameVal', l: 'Name: value', type: 'text', opt: true }, { k: 'tag', l: 'Tag equals', type: 'text', opt: true }, { k: 'os', l: 'OS platform', type: 'many', o: ['Windows 11', 'Windows 10', 'Windows Server 2022', 'macOS'], opt: true }] },
  { t: 'User access', text: 'Choose the Microsoft Entra groups that may open these devices.', f: [{ k: 'access', l: 'User groups', type: 'many', o: TEAMS, opt: true }] },
];
const grpCheck = (v, s, r) => (s.groups.some(g => g !== r && low(g.name) === low(v.name)) ? 'A device group with this name exists already.' : !v.nameVal && !v.tag && !v.os.length ? 'Add at least one condition for the devices.' : '');
const dev = (name, os, tag = '') => ({ name, os, tag }), W11 = 'Windows 11', SRV = 'Windows Server 2022';
const oneIp = x => x.trim().replace(/\/32$/, '') === '192.0.2.25';

const groups = {
  id: 'lab-groups', title: 'Decide who may act on which device', obj: '1-1d', mins: 15, portal: 'Microsoft Defender',
  brief: 'Contoso Freight has sorted its devices into groups, but some land in the wrong one. So the wrong people can open them, and Defender does too much or too little there. Repair the groups, and prepare attack disruption for the warehouse.',
  state: {
    devices: [dev('DC-01', SRV), dev('DC-02', SRV), dev('FILE-01', SRV), dev('JUMP-02', SRV), dev('AP-LT-03', W11, 'Finance'), dev('AP-LT-07', W11, 'Finance'), dev('FIN-LT-05', W11, 'Finance'), dev('FIN-LT-08', W11, 'Finance'), dev('HR-LT-01', W11), dev('IT-LT-02', W11), dev('OPS-LT-19', 'Windows 10'), dev('SCAN-PC-1', W11), dev('SCAN-PC-2', W11), dev('MKT-MAC-04', 'macOS')],
    groups: [
      { name: 'Parcel scanners', level: NONE, desc: 'Computers of the conveyor belts', nameOp: 'Starts with', nameVal: 'SCAN-', tag: '', os: [], access: ['Warehouse technicians'] },
      { name: 'All laptops', level: FULL, desc: '', nameOp: 'Starts with', nameVal: '', tag: '', os: ['Windows 11', 'Windows 10'], access: ['Help desk'] },
      { name: 'All servers', level: FULL, desc: '', nameOp: 'Starts with', nameVal: '', tag: '', os: ['Windows Server 2022'], access: ['Server team'] },
      { name: 'Finance', level: FULL, desc: '', nameOp: 'Starts with', nameVal: '', tag: 'Finance', os: [], access: ['Finance analysts'] },
      { name: 'Ungrouped devices (default)', level: FULL, desc: '', rest: true, access: [] },
    ],
    users: [{ name: 'Emergency administrator', note: 'Used only when nobody else can sign in. Every use raises an alert.' }],
    ips: [],
  },
  nav: [['Assets', [['devices', 'Devices']]], ['Actions & submissions', [['action', 'Action center']]], ['Settings > Endpoints', [['groups', 'Device groups']]], ['Settings > Microsoft Defender XDR', [['ident', 'Automated response: Identities'], ['policy', 'Automated response: Devices']]]],
  start: 'devices',
  pages: {
    devices: { title: 'Devices', text: 'Each device joins one device group. Open a device to see who can use it.', list: { from: 'devices', name: 'name', cols: [['Device', 'name'], ['OS platform', 'os'], ['Tag', d => d.tag || 'None'], ['Device group', (d, s) => groupOf(s, d.name).name]] }, row: { html: (d, s) => { const g = groupOf(s, d.name); return `<p>Who can open it: <b>${h(access(g))}</b>.</p><p>Remediation level: <b>${h(g.level)}</b>.</p><p>It also fits: ${h(s.groups.filter(x => x !== g && !x.rest && fits(x, d)).map(x => x.name).join(', ') || 'no other group')}.</p>`; } } },
    action: { title: 'Action center: Pending', html: () => '<p>Nothing waits for approval. The identity team and the warehouse technicians check this page every day.</p>' },
    groups: {
      title: 'Device groups', text: 'In the real portal, a change can take from minutes to several hours. Here it counts at once.', acts: [{ l: 'Add device group', blade: 'add' }],
      list: { from: 'groups', name: 'name', cols: [['Device group', 'name'], ['Rank', RANK], ['Remediation level', 'level'], ['User access', access], ['Devices now in it', (g, s) => String(members(s, g).length)]] },
      row: {
        html: (g, s) => `<p>Rule: ${g.rest ? 'every device that fits no other group' : [g.nameVal && `name ${g.nameOp.toLowerCase()} <code>${h(g.nameVal)}</code>`, g.tag && `tag equals <code>${h(g.tag)}</code>`, g.os.length && `OS platform is ${g.os.join(' or ')}`].filter(Boolean).join(', and ')}.</p><p>Devices now in it: ${members(s, g).join(', ') || 'none'}.</p>`,
        acts: [{ l: 'Edit', blade: 'edit', when: g => !g.rest }, { l: 'Edit default group', blade: 'rest', when: g => g.rest }, { l: 'Promote rank', when: (g, s) => !g.rest && s.groups.indexOf(g) > 0, do: move(-1) }, { l: 'Demote rank', when: (g, s) => !g.rest && s.groups.indexOf(g) < s.groups.length - 2, do: move(1) }, { l: 'Delete', when: g => !g.rest, do: drop('groups', 'The device group is deleted. It is gone from email notification rules too.') }],
      },
    },
    ident: { title: 'Automated response: Identities', text: 'Attack disruption never disables or contains these users.', acts: [{ l: 'Add user exclusion', blade: 'user' }], list: { from: 'users', name: 'name', cols: [['Excluded user', 'name'], ['Note', 'note']] }, row: { acts: [{ l: 'Remove', do: drop('users', 'The user is no longer excluded.') }] } },
    policy: { title: 'Automated response: Devices, Policy application', text: 'Attack disruption never contains these addresses.', acts: [{ l: 'Exclude IP', blade: 'ip' }], list: { from: 'ips', name: 'name', cols: [['Name', 'name'], ['IP address, range, or subnet', 'ip'], ['Note', 'note']], empty: 'No addresses are excluded.' }, row: { acts: [{ l: 'Remove exclusion', do: drop('ips', 'The address is no longer excluded.') }] } },
  },
  blades: {
    add: { title: 'Add device group', into: 'groups', save: 'Submit', steps: grpF, check: grpCheck, done: 'The device group is added below the others. Check which devices it has.', after: s => { s.groups.splice(s.groups.length - 2, 0, s.groups.pop()); } },
    edit: { title: 'Edit device group', steps: grpF, check: grpCheck },
    rest: { title: 'Edit default group', text: 'You cannot change the rank or the rule of this group.', steps: [{ t: 'Settings', f: [grpF[0].f[1], ...grpF[2].f] }] },
    user: { title: 'Add user exclusion', into: 'users', save: 'Exclude users', steps: [{ t: 'User', f: [{ k: 'name', l: 'Select users', type: 'pick', o: ['Domain Admins (all members)', 'svc-backup', 'Priya Nair', 'Tom Reyes'] }] }], check: (v, s) => (s.users.some(u => u.name === v.name) ? 'This user is excluded already.' : ''), after: (s, v) => { v.note = 'Added by you'; } },
    ip: { title: 'Exclude IP', into: 'ips', save: 'Create', steps: [{ t: 'Address', f: [{ k: 'ip', l: 'IP address, IP range, or IP subnet', type: 'text' }, { k: 'name', l: 'Name', type: 'text' }, { k: 'note', l: 'Note', type: 'text', opt: true }] }], check: v => (/^[\d.,/ -]+$/.test(v.ip) ? '' : 'Enter an address, a range, or a subnet.') },
  },
  tasks: [
    { t: 'Only the <b>Identity team</b> can open the domain controllers <b>DC-01</b> and <b>DC-02</b>. There, a harmful file in a <b>system folder</b> waits for approval, and other harmful files are removed at once.', obj: '1-1d',
      test: s => { const g = groupOf(s, 'DC-01'); return g === groupOf(s, 'DC-02') && same(members(s, g), ['DC-01', 'DC-02']) && g.level === CORE && same(g.access, ['Identity team']); },
      why: 'The small group must stand above All servers, because a device joins the first group that fits. A wrong file removed from the Windows folder could stop all sign-ins.', hint: 'On the Devices page, look at which group DC-01 has now, and which other groups it fits. Then check the level and the user access of the group that wins.',
      how: [['go', 'groups'], ['act', 'Add device group'], ['set', 'name', 'Domain controllers'], ['set', 'level', CORE], ['set', 'nameOp', 'Starts with'], ['set', 'nameVal', 'DC-'], ['set', 'access', ['Identity team']], ['save'], ['go', 'groups'], ['row', 'Domain controllers'], ['act', 'Promote rank'], ['act', 'Promote rank']] },
    { t: 'The <b>Finance analysts</b> can open the four laptops with the tag <b>Finance</b>, and no other device.', obj: '1-1d', test: s => { const g = groupOf(s, 'AP-LT-07'); return FIN.every(n => groupOf(s, n).access.length === 1 && groupOf(s, n).access[0] === 'Finance analysts') && s.devices.every(d => groupOf(s, d.name).access.includes('Finance analysts') === FIN.includes(d.name)) && g.level !== NONE; },
      why: 'The group Finance was right all the time. But All laptops had a higher rank and took its devices first.', hint: 'The group for these laptops exists. Why is it empty?', how: [['go', 'groups'], ['row', 'Finance'], ['act', 'Promote rank'], ['act', 'Promote rank'], ['act', 'Promote rank']] },
    { t: 'If a file is removed from a <b>parcel scanner</b> by mistake, the conveyor belts stop. So <b>every</b> file there waits for approval. But attack disruption must <b>protect the scanners too</b>.', obj: '1-1d', test: s => ['SCAN-PC-1', 'SCAN-PC-2'].every(n => groupOf(s, n).level === ALLF && same(groupOf(s, n).access, ['Warehouse technicians'])),
      why: 'No automated response also takes a group out of attack disruption. A Semi level asks about files, and disruption still acts at once.', hint: 'Look at the remediation level of the scanners. Which levels ask first, and which one turns off more than files?', how: [['go', 'groups'], ['row', 'Parcel scanners'], ['act', 'Edit'], ['set', 'level', ALLF], ['save']] },
    { t: 'Devices that fit no group, such as <b>MKT-MAC-04</b>, can be opened only by the <b>Help desk</b>.', obj: '1-1d', test: s => { const g = groupOf(s, 'MKT-MAC-04'); return same(g.access, ['Help desk']) && same(s.groups.find(x => x.rest).access, ['Help desk']); },
      why: 'A device group without user access is not closed. It is open to everyone who can use the portal.', hint: 'Which group takes the devices that are left, and who may open it when nobody is chosen?', how: [['go', 'groups'], ['row', 'Ungrouped devices'], ['act', 'Edit default group'], ['set', 'access', ['Help desk']], ['save']] },
    { t: 'The conveyor belts depend on one old controller at <b>192.0.2.25</b>, a machine without Defender. Attack disruption must <b>never contain it</b>. Everything else stays protected.', obj: '1-1d', test: s => s.ips.length > 0 && s.ips.every(x => x.ip.split(',').every(oneIp)),
      why: 'One address is the smallest exception that works. A whole range would give an attacker many places where nobody stops them.', hint: 'Nobody signs in to the controller, and it is in no device group. What do you know about it? Exclude only that.', how: [['go', 'policy'], ['act', 'Exclude IP'], ['set', 'ip', '192.0.2.25'], ['set', 'name', 'Conveyor controller'], ['save']] },
  ],
  keep: [
    { t: 'FILE-01 and JUMP-02 belong to the Server team, with full remediation.', test: s => ['FILE-01', 'JUMP-02'].every(n => groupOf(s, n).level === FULL && same(groupOf(s, n).access, ['Server team'])) },
    { t: 'the other laptops belong to the Help desk, with full remediation.', test: s => ['HR-LT-01', 'IT-LT-02', 'OPS-LT-19'].every(n => groupOf(s, n).level === FULL && same(groupOf(s, n).access, ['Help desk'])) },
    { t: 'finance laptops and ungrouped devices had full remediation.', test: s => [...FIN, 'MKT-MAC-04'].every(n => groupOf(s, n).level === FULL) },
    { t: 'the emergency administrator, and no other user, is excluded from attack disruption.', test: s => s.users.length === 1 && s.users[0].name === 'Emergency administrator' },
  ],
};

/* ---------- lab-asr ---------- */
const R = {
  drv: 'Block abuse of exploited vulnerable signed drivers', off: 'Block all Office applications from creating child processes', lsa: 'Block credential stealing from the Windows local security authority subsystem',
  mail: 'Block executable content from email client and webmail', psx: 'Block process creations originating from PSExec and WMI commands',
};
const SHORT = { drv: 'vulnerable drivers', off: 'Office child processes', lsa: 'credential stealing', mail: 'email content', psx: 'PSExec and WMI' };
const MODES = ['Not configured', 'Off', 'Audit', 'Warn', 'Block'], live = m => ['Audit', 'Warn', 'Block'].includes(m);
const PAY = 'C:\\Program Files\\PayExport\\PayExport.exe';
const path = x => low(x).replace(/["']/g, '').replace('%programfiles%', 'c:\\program files');
const asr = s => s.policies.find(p => p.kind === 'Attack surface reduction rules'), av = s => s.policies.find(p => p.kind === 'Microsoft Defender Antivirus');
const TOWHOM = { t: 'Assignments', f: [{ k: 'to', l: 'Microsoft Entra groups', type: 'many', o: ['All laptops', 'All servers', 'Pilot laptops'] }] };
const FEAT = [['autoResolve', 'Automatically resolve alerts'], ['edr', 'Enable EDR in block mode'], ['file', 'Allow or block file'], ['tamper', 'Tamper protection'], ['net', 'Custom network indicators'], ['web', 'Web content filtering'], ['lr', 'Live response'], ['lrs', 'Live response for servers'], ['lru', 'Live response unsigned script execution']];

const asrLab = {
  id: 'lab-asr', title: 'From watching to blocking', obj: '1-1c', mins: 15, portal: 'Microsoft Defender',
  brief: 'Four attack surface reduction rules have been in audit mode for three weeks. Audit stops no attack, so decide what may block now. Payroll runs tomorrow and must not break. Then turn on the Defender for Endpoint features that the team is missing.',
  state: {
    devices: [
      { name: 'AP-LT-07', os: W11, av: 'Defender Antivirus, active' }, { name: 'FIN-LT-05', os: W11, av: 'Defender Antivirus, active' }, { name: 'IT-LT-04', os: W11, av: 'Defender Antivirus, active' }, { name: 'SAL-LT-06', os: W11, av: 'Another company\'s. Defender is passive' }, { name: 'SAL-LT-09', os: W11, av: 'Another company\'s. Defender is passive' }, { name: 'FILE-01', os: SRV, av: 'Defender Antivirus, active' },
    ],
    policies: [
      { name: 'Attack surface reduction for Windows', kind: 'Attack surface reduction rules', m_drv: 'Block', x_drv: '', m_off: 'Audit', x_off: '', m_lsa: 'Audit', x_lsa: '', m_mail: 'Audit', x_mail: '', m_psx: 'Audit', x_psx: '', global: '', to: ['All laptops', 'All servers'] },
      { name: 'Antivirus for Windows', kind: 'Microsoft Defender Antivirus', rtp: 'Allowed', cloud: 'Allowed', np: 'Enabled (audit mode)', paths: '', to: ['All laptops', 'All servers'] },
      { name: 'Firewall for laptops', kind: 'Firewall', to: ['All laptops'] },
    ],
    report: [
      { rule: 'off', file: PAY, app: 'EXCEL.EXE', n: '61', d: '4', note: 'The payroll add-in of the finance team. Payroll does not run without it.' },
      { rule: 'off', file: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', app: 'WINWORD.EXE', n: '1', d: '1', note: 'Somebody opened a Word file from the internet. No Office document of this company needs PowerShell. An analyst is looking at the laptop.' },
      { rule: 'lsa', file: 'C:\\Windows\\System32\\lsass.exe', app: 'BrowserUpdate.exe', n: '4,120', d: '14', note: 'The browser updater touches this memory, but does not need it. A test on two laptops in block mode went well: the browser still updates.' },
      { rule: 'mail', file: 'C:\\Users\\dana.wolfe\\Downloads\\invoice.js', app: 'OUTLOOK.EXE', n: '3', d: '3', note: 'Three people opened a script in a junk message. No business program appears here.' },
      { rule: 'psx', file: 'C:\\Windows\\CCM\\CcmExec.exe', app: 'WmiPrvSE.exe', n: '2,900', d: '14', note: 'The client of Configuration Manager. It installs the updates on all computers, and it works through WMI in many places.' },
    ],
    ind: [{ name: 'contoso-billing.example', kind: 'URL/Domain', action: 'Block execution', scope: 'All devices' }],
    adv: { autoResolve: true, edr: false, file: true, tamper: true, net: false, web: false, lr: true, lrs: false, lru: false },
  },
  nav: [['Assets', [['devices', 'Devices']]], ['Configuration management', [['policies', 'Endpoint security policies']]], ['Reports', [['report', 'Attack surface reduction rules']]], ['Settings > Endpoints', [['adv', 'Advanced features'], ['ind', 'Indicators']]]],
  start: 'report',
  pages: {
    devices: { title: 'Devices', list: { from: 'devices', name: 'name', cols: [['Device', 'name'], ['OS platform', 'os'], ['Antivirus', 'av']] } },
    policies: {
      title: 'Endpoint security policies: Windows',
      list: { from: 'policies', name: 'name', cols: [['Policy', 'name'], ['Policy type', 'kind'], ['Assigned to', 'to']] },
      row: {
        html: p => (p.kind.startsWith('Attack') ? ul([...Object.keys(R).map(k => `${R[k]}: <b>${p[`m_${k}`]}</b>${p[`x_${k}`] ? `, except <code>${h(p[`x_${k}`])}</code>` : ''}`), `Exclusions for all rules: <b>${h(p.global) || 'None'}</b>`]) : p.np ? ul([`Real-time monitoring: <b>${p.rtp}</b>`, `Cloud protection: <b>${p.cloud}</b>`, `Network protection: <b>${p.np}</b>`, `Excluded paths: <b>${h(p.paths) || 'None'}</b>`]) : '<p>Windows Firewall is on for all networks.</p>'),
        acts: [{ l: 'Edit attack surface reduction rules', blade: 'asr', when: p => p.kind.startsWith('Attack') }, { l: 'Edit antivirus settings', blade: 'av', when: p => !!p.np }],
      },
    },
    report: { title: 'Attack surface reduction rules: detections', text: 'The last three weeks, added up by program. Open a row to read the note of an analyst.', list: { from: 'report', name: r => `${SHORT[r.rule]}: ${r.app}`, cols: [['Source app', r => `${r.app}, ${SHORT[r.rule]}`], ['Rule', r => R[r.rule]], ['Detected file', 'file'], ['Events', 'n'], ['Devices', 'd']] }, row: { html: r => `<p>${h(r.note)}</p>` } },
    adv: { title: 'Advanced features', form: 'adv' },
    ind: { title: 'Indicators', acts: [{ l: 'Add URL or domain', blade: 'ind' }], list: { from: 'ind', name: 'name', cols: [['Indicator', 'name'], ['Type', 'kind'], ['Action', 'action'], ['Scope', 'scope']] }, row: { html: r => (r.name === 'contoso-billing.example' ? '<p>Note from the help desk: AP-LT-07 opened this site yesterday, as if there were no block.</p>' : ''), acts: [{ l: 'Delete', do: drop('ind', 'The indicator is deleted.') }] } },
  },
  blades: {
    asr: {
      title: 'Edit policy: attack surface reduction rules',
      steps: [{ t: 'Configuration settings', f: [...Object.keys(R).flatMap(k => [{ k: `m_${k}`, l: R[k], type: 'pick', o: k === 'lsa' ? MODES.filter(m => m !== 'Warn') : MODES }, { k: `x_${k}`, l: `ASR only per rule exclusions: ${SHORT[k]}`, type: 'text', opt: true, ph: 'Path, or path and file name', show: v => live(v[`m_${k}`]) }]), { k: 'global', l: 'Attack surface reduction only exclusions', type: 'text', opt: true, ph: 'Path, or path and file name', help: 'These count for all attack surface reduction rules.' }] }, TOWHOM],
    },
    av: {
      title: 'Edit policy: Microsoft Defender Antivirus',
      steps: [{ t: 'Configuration settings', f: [{ k: 'rtp', l: 'Allow Realtime Monitoring', type: 'pick', o: ['Allowed', 'Not allowed'] }, { k: 'cloud', l: 'Allow Cloud Protection', type: 'pick', o: ['Allowed', 'Not allowed'] }, { k: 'np', l: 'Enable Network Protection', type: 'pick', o: ['Disabled', 'Enabled (audit mode)', 'Enabled (block mode)'] }, { k: 'paths', l: 'Excluded Paths', type: 'text', opt: true }] }, TOWHOM],
    },
    adv: { title: 'Advanced features', text: 'These switches count for the whole company.', bind: 'adv', save: 'Save preferences', done: 'Your preferences are saved.', steps: [{ t: 'Features', f: FEAT.map(([k, l]) => ({ k, l, type: 'toggle' })) }] },
    ind: { title: 'Add URL or domain indicator', into: 'ind', steps: [{ t: 'Indicator', f: [{ k: 'name', l: 'URL/Domain', type: 'text' }, { k: 'action', l: 'Action', type: 'pick', o: ['Allow', 'Audit', 'Warn', 'Block execution'] }, { k: 'scope', l: 'Scope', type: 'pick', o: ['All devices', 'Staff laptops'] }] }], after: (s, v) => { v.kind = 'URL/Domain'; } },
  },
  tasks: [
    { t: 'A Word macro can no longer <b>start another program</b> on devices with active Defender Antivirus. The <b>payroll add-in</b> still works, and the other rules keep watching it.', obj: '1-1c', test: s => { const p = asr(s); return p.m_off === 'Block' && path(p.x_off) === low(PAY) && !p.global; },
      why: 'One program needs one exception, from one rule. An exclusion for all rules or for a whole folder would help an attacker too.', hint: 'Read the two rows about Office in the report. Only one of the programs is needed. Exclude that file with its full path, for this rule and no other.',
      how: [['go', 'policies'], ['row', 'Attack surface reduction for Windows'], ['act', 'Edit attack surface reduction rules'], ['set', 'm_off', 'Block'], ['set', 'x_off', PAY], ['save']] },
    { t: 'Decide about the <b>three other rules</b> in audit mode. A rule blocks if nothing breaks, and without exclusions. A rule that would stop something the company needs <b>stays in audit mode</b>.', obj: '1-1c', test: s => { const p = asr(s); return p.m_lsa === 'Block' && p.m_mail === 'Block' && p.m_psx === 'Audit' && !p.x_lsa && !p.x_mail && !p.x_psx && !p.global; },
      why: 'The number of events decides nothing. The browser works without this access, but Configuration Manager needs WMI, and Microsoft says not to use the PSExec and WMI rule with it.', hint: 'Do not go by the number of events. Read each note in the report and ask: what stops working if this rule blocks?',
      how: [['go', 'policies'], ['row', 'Attack surface reduction for Windows'], ['act', 'Edit attack surface reduction rules'], ['set', 'm_lsa', 'Block'], ['set', 'm_mail', 'Block'], ['save']] },
    { t: 'An analyst can open a <b>live response</b> session on <b>FILE-01</b>. Only <b>signed</b> scripts may run there.', obj: '1-1b', test: s => s.adv.lr && s.adv.lrs && !s.adv.lru,
      why: 'Servers have a switch of their own. Unsigned scripts are a third switch, and nobody asked for it.', hint: 'Live response works on laptops already. What kind of device is FILE-01?', how: [['go', 'adv'], ['set', 'lrs', true], ['save']] },
    { t: 'Two sales laptops use <b>another company\'s antivirus</b>, and that must stay so. Defender still <b>removes harmful files that the other product missed</b>.', obj: '1-1b', test: s => s.adv.edr,
      why: 'On these laptops Defender Antivirus is passive. EDR in block mode lets it clean up what the sensor finds after a breach.', hint: 'Which feature works while Defender Antivirus is passive?', how: [['go', 'adv'], ['set', 'edr', true], ['save']] },
    { t: 'The block of <b>contoso-billing.example</b> works on devices with active Defender Antivirus. Today they still open the site.', obj: '1-1b', test: s => s.adv.net && av(s).np === 'Enabled (block mode)' && s.ind.some(x => low(x.name) === 'contoso-billing.example' && x.action === 'Block execution' && x.scope === 'All devices') && !s.ind.some(x => low(x.name) === 'contoso-billing.example' && x.action !== 'Block execution'),
      why: 'The rule was right, but two parts were not awake. The company switch makes the indicator count, and network protection on the device carries it out.', hint: 'The indicator itself is right. Two other places must work with it: a switch for the company, and a setting on the devices.',
      how: [['go', 'adv'], ['set', 'net', true], ['save'], ['go', 'policies'], ['row', 'Antivirus for Windows'], ['act', 'Edit antivirus settings'], ['set', 'np', 'Enabled (block mode)'], ['save']] },
  ],
  keep: [
    { t: 'the rule about vulnerable drivers must stay in block mode, without exclusions.', test: s => asr(s).m_drv === 'Block' && !asr(s).x_drv },
    { t: 'the policies must still reach all laptops and all servers.', test: s => [asr(s), av(s)].every(p => p.to.includes('All laptops') && p.to.includes('All servers')) },
    { t: 'the antivirus policy must keep real-time monitoring and cloud protection, without excluded paths.', test: s => av(s).rtp === 'Allowed' && av(s).cloud === 'Allowed' && !av(s).paths },
    { t: 'tamper protection and the blocking of files must stay on.', test: s => s.adv.tamper && s.adv.file },
  ],
};

/* ---------- lab-roles ---------- */
const MS = 'Microsoft Sentinel ', READ = `${MS}Reader`, RESP = `${MS}Responder`, CONT = `${MS}Contributor`, PLAY = `${MS}Playbook Operator`, AUTO = `${MS}Automation Contributor`, WORK = 'Workbook Contributor', LOGIC = 'Logic App Contributor', SVC = 'Azure Security Insights';
const ROLES = ['Owner', 'Contributor', 'Reader', 'Log Analytics Contributor', LOGIC, READ, RESP, CONT, PLAY, AUTO, WORK];
const WHO = ['Auditors', 'Detection engineers', 'Night shift', 'Playbook developers', 'Report writers', 'Sam Ortiz', SVC];
const kindOf = w => (w === SVC ? 'Service principal' : w === 'Sam Ortiz' ? 'User' : 'Group'), as = (who, role) => ({ who, role, kind: kindOf(who) });
const PLACE = { sub: 'the subscription', sen: 'rg-sentinel', pb: 'rg-playbooks' };
const all = (s, who) => Object.keys(PLACE).flatMap(k => s[k].filter(r => r.who === who).map(r => `${k}: ${r.role}`));
const auto = (s, k) => s[k].some(r => r.who === SVC && r.role === AUTO);
// The panel Playbook permissions shows and changes the same role assignments as Access control (IAM).
const sync = s => { s.perm.groups = [...auto(s, 'pb') ? ['rg-playbooks'] : [], ...auto(s, 'sen') ? ['rg-sentinel'] : [], ...s.perm.groups.filter(g => g === 'rg-network')]; };
const iam = k => ({
  title: `Access control (IAM) of ${PLACE[k]}`, acts: [{ l: 'Add role assignment', blade: k }],
  html: s => (k === 'sub' ? '<p>A role here also counts in every resource group of the subscription.</p>' : `<p><b>Inherited from the subscription:</b></p>${ul(s.sub.map(r => `${h(r.who)}: ${r.role}`))}<p>You can remove an inherited role only where it was given.</p>`),
  list: { from: k, name: r => `${r.who}: ${r.role}`, cols: [['Name', 'who'], ['Type', 'kind'], ['Role', 'role'], ['Scope', () => (k === 'sub' ? 'This resource (subscription)' : 'This resource')]], empty: 'Nobody has a role here directly.' },
  row: { acts: [{ l: 'Remove', do: (r, s) => { s[k].splice(s[k].indexOf(r), 1); sync(s); return `The role ${r.role} is removed from ${r.who}.`; } }] },
});
const give = k => [k, {
  title: `Add role assignment: ${PLACE[k]}`, into: k, save: 'Review + assign', done: 'The role is assigned.',
  steps: [{ t: 'Role', f: [{ k: 'role', l: 'Role', type: 'pick', o: ROLES }] }, { t: 'Members', f: [{ k: 'members', l: 'Select members', type: 'many', o: WHO }] }],
  check: (v, s) => { const w = v.members.find(m => s[k].some(r => r.who === m && r.role === v.role)); return w ? `${w} has this role here already.` : ''; },
  after: (s, v) => { s[k].splice(s[k].indexOf(v), 1, ...v.members.map(m => as(m, v.role))); sync(s); },
}];

const roles = {
  id: 'lab-roles', title: 'Give each person the smallest role', obj: '1-2a', mins: 12, portal: 'Microsoft Azure',
  brief: 'New people start at Contoso Freight today, and last night a rule could not run its playbook. You are Owner of the subscription. Give everybody what their job needs, in the right place, and nothing more.',
  state: {
    sub: [as('Platform administrators', 'Owner'), as('Sam Ortiz', CONT)],
    sen: [as('Detection engineers', CONT)],
    pb: [as('Playbook developers', LOGIC)],
    perm: { groups: [] },
    rules: [{ name: 'Isolate device on ransomware', trigger: 'When incident is created', book: 'Isolate-Device' }, { name: 'Assign phishing to the day shift', trigger: 'When incident is created', book: '' }],
  },
  nav: [['Subscription Contoso-Production', [['subPage', 'Resource groups'], ['subIam', 'Access control (IAM)']]], ['Resource group rg-sentinel', [['senIam', 'Access control (IAM)']]], ['Resource group rg-playbooks', [['pbIam', 'Access control (IAM)']]], ['Microsoft Sentinel', [['automation', 'Automation'], ['settings', 'Settings: Playbook permissions']]]],
  start: 'subPage',
  pages: {
    subPage: { title: 'Resource groups', html: () => ul(['<b>rg-sentinel</b>: the Log Analytics workspace with Microsoft Sentinel, and its workbooks', '<b>rg-playbooks</b>: the playbooks Isolate-Device and Reset-Password (logic apps)', '<b>rg-network</b>: firewalls and virtual networks']) },
    subIam: iam('sub'), senIam: iam('sen'), pbIam: iam('pb'),
    automation: { title: 'Automation', list: { from: 'rules', name: 'name', cols: [['Automation rule', 'name'], ['Trigger', 'trigger'], ['Action', r => (r.book ? `Run playbook ${r.book}` : 'Assign owner')], ['Can it run?', (r, s) => (!r.book || auto(s, 'pb') || auto(s, 'sub') ? 'Yes' : 'No: Microsoft Sentinel has no permission for this playbook')]] } },
    settings: { title: 'Settings: Playbook permissions', form: 'perm' },
  },
  blades: {
    ...Object.fromEntries(['sub', 'sen', 'pb'].map(give)),
    perm: {
      title: 'Playbook permissions', text: 'Choose the resource groups whose playbooks Microsoft Sentinel may run.', bind: 'perm', save: 'Apply', done: 'The permissions of Microsoft Sentinel are changed.', steps: [{ t: 'Manage permissions', f: [{ k: 'groups', l: 'Resource groups', type: 'many', opt: true, o: ['rg-network', 'rg-playbooks', 'rg-sentinel'] }] }],
      after: (s, v) => { for (const k of ['sen', 'pb']) { const on = v.groups.includes(PLACE[k]); if (on && !auto(s, k)) s[k].push(as(SVC, AUTO)); if (!on) s[k] = s[k].filter(r => !(r.who === SVC && r.role === AUTO)); } sync(s); },
    },
  },
  tasks: [
    { t: 'The group <b>Night shift</b> assigns and closes incidents, and starts the finished playbooks <b>by hand</b>. It does not change rules or playbooks.', obj: '1-2a', test: s => same(all(s, 'Night shift'), [`sen: ${RESP}`, `pb: ${PLAY}`]),
      why: 'The incidents and the playbooks are in different resource groups, so each role belongs in its own place. Sentinel Contributor could not even run a playbook.', hint: 'Two actions, two roles. For each one, ask in which resource group the thing is that they work on.',
      how: [['go', 'senIam'], ['act', 'Add role assignment'], ['set', 'role', RESP], ['set', 'members', ['Night shift']], ['save'], ['go', 'pbIam'], ['act', 'Add role assignment'], ['set', 'role', PLAY], ['set', 'members', ['Night shift']], ['save']] },
    { t: 'The group <b>Report writers</b> reads the Sentinel data and builds <b>workbooks</b> beside the workspace. It must not be able to touch incidents or detection rules.', obj: '1-2a', test: s => same(all(s, 'Report writers'), [`sen: ${READ}`, `sen: ${WORK}`]),
      why: 'Two small roles fit better than one big one. Microsoft Sentinel Contributor would do both jobs, but could also change every rule.', hint: 'One role alone does too much or too little. Which role opens the data, and which one changes only workbooks?',
      how: [['go', 'senIam'], ['act', 'Add role assignment'], ['set', 'role', READ], ['set', 'members', ['Report writers']], ['save'], ['go', 'senIam'], ['act', 'Add role assignment'], ['set', 'role', WORK], ['set', 'members', ['Report writers']], ['save']] },
    { t: '<b>Sam Ortiz</b> from the help desk only <b>looks up incidents</b> to answer users. Give Sam what this needs, and take away the rest.', obj: '1-2a', test: s => same(all(s, 'Sam Ortiz'), [`sen: ${READ}`]),
      why: 'Roles only add up. A small role never limits a big one, so the big one had to be removed where it was given: on the subscription.', hint: 'Look at all the places where Sam has a role, and at what is inherited. Does a smaller role take anything away?',
      how: [['go', 'subIam'], ['row', 'Sam Ortiz'], ['act', 'Remove'], ['go', 'senIam'], ['act', 'Add role assignment'], ['set', 'role', READ], ['set', 'members', ['Sam Ortiz']], ['save']] },
    { t: 'The automation rule <b>Isolate device on ransomware</b> can run its playbook at 03:00, when nobody is signed in. Give this permission only <b>where the playbook is</b>.', obj: '1-1e', test: s => same(all(s, SVC), [`pb: ${AUTO}`]) && !s.perm.groups.includes('rg-network'),
      why: 'A rule does not run as the person who wrote it. Sentinel uses its own service account, and that account needs Microsoft Sentinel Automation Contributor on the resource group of the playbook.', hint: 'Who starts the playbook at 03:00? Look at the settings of Microsoft Sentinel, and find out in which resource group the playbook is.',
      how: [['go', 'settings'], ['set', 'groups', ['rg-playbooks']], ['save']] },
  ],
  keep: [
    { t: 'the platform administrators, the detection engineers, and the playbook developers had the right roles.', test: s => same(all(s, 'Platform administrators'), ['sub: Owner']) && same(all(s, 'Detection engineers'), [`sen: ${CONT}`]) && same(all(s, 'Playbook developers'), [`pb: ${LOGIC}`]) },
    { t: 'nobody asked for access for the auditors.', test: s => !all(s, 'Auditors').length },
    { t: 'Microsoft Sentinel Automation Contributor is only for the service, never for a person.', test: s => !['sub', 'sen', 'pb'].some(k => s[k].some(r => r.role === AUTO && r.who !== SVC)) },
  ],
};

export default [noise, groups, asrLab, roles];
