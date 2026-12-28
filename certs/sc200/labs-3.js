// Portal labs of SC-200: storage, collection, custom detections, and one incident. The format is described in js/labs.js.
import { run } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const table = (head, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---------- 1: storage tiers ---------- */
const AN = 'Analytics tier', LAKE = 'Data lake tier', DAYS = { '30 days': 30, '90 days': 90, '180 days': 180, '1 year': 365, '2 years': 730, '5 years': 1825, '7 years': 2555, '12 years': 4380 };
const tab = (s, n) => s.tables.find(t => t.name === n), kept = (t, an, tot) => t.tier === AN && t.an === an && t.tot === tot, dflt = t => t.xdr && kept(t, '30 days', '30 days');
const inTier = t => (dflt(t) ? 'Defender default (XDR)' : t.tier.replace(' tier', '')), readable = (s, n) => { const t = tab(s, n); return t.tier === AN && !dflt(t); };

/* ---------- 2: collecting logs ---------- */
const WIN = 'Windows Security Events via AMA', CEF = 'Common Event Format (CEF) via AMA', SYS = 'Syslog via AMA', LEVELS = ['none', 'LOG_DEBUG', 'LOG_INFO', 'LOG_NOTICE', 'LOG_WARNING', 'LOG_ERR', 'LOG_CRIT', 'LOG_ALERT', 'LOG_EMERG'];
const FAC = ['LOG_AUTH', 'LOG_CRON', 'LOG_DAEMON', 'LOG_LOCAL4'], bySet = (s, m) => s.dcrs.filter(r => r.conn === WIN && r.res.includes(m) && r.set !== 'Custom').map(r => r.set);
const onLog = (s, conn) => s.dcrs.filter(r => r.conn === conn && r.res.includes('LOG-01'));
const what = r => (r.conn === WIN ? (r.set === 'Custom' ? r.xpath : r.set) : FAC.filter(f => r[f] !== 'none').map(f => `${f} from ${r[f]}`));

/* ---------- 3: custom detections. Queries run on the practice data, plus a few rows that a good rule must tell apart ---------- */
const C = DB.tables.DeviceProcessEvents.cols.map(c => c[0]), at = n => C.indexOf(n), T0 = DB.tables.DeviceProcessEvents.rows;
const like = (row, o) => { const r = [...row]; for (const [k, v] of Object.entries(o)) r[at(k)] = v; return r; }, find = f => T0.find(f);
const vss = find(r => r[at('FileName')] === 'vssadmin.exe'), enc = find(r => r[at('ProcessCommandLine')].includes('-W Hidden')), other = find(r => r[at('DeviceName')].startsWith('it-lt-02')), filesrv = { DeviceId: vss[at('DeviceId')], DeviceName: vss[at('DeviceName')] };
const PLUS = { ...DB, tables: { ...DB.tables, DeviceProcessEvents: { ...DB.tables.DeviceProcessEvents, rows: [...T0,
  like(vss, { DeviceId: other[at('DeviceId')], DeviceName: other[at('DeviceName')], AccountName: 'tom.reyes', ProcessCommandLine: 'vssadmin.exe delete shadows /for=C:', ReportId: 900001 }),
  like(vss, { ProcessCommandLine: 'vssadmin.exe list shadows', ReportId: 900002 }),
  like(enc, { ...filesrv, AccountName: 'svc-backup', AccountUpn: 'svc-backup@contoso.com', InitiatingProcessFileName: 'cmd.exe', InitiatingProcessCommandLine: 'cmd.exe', ReportId: 900003 })] } } };
const cols = q => run(q, DB).cols.map(c => c.n), ids = q => { try { const r = run(q, PLUS), i = r.cols.findIndex(c => c.n === 'ReportId'); return i < 0 ? [] : r.rows.map(x => x[i]); } catch { return []; } };
const has = (q, need) => { try { const c = cols(q); return need.every(n => c.includes(n)); } catch { return false; } }, finds = (q, want) => same([...new Set(ids(q))], want), TIE = ['Timestamp', 'DeviceId', 'ReportId'];
const NRT = 'Continuous (NRT)', FREQ = ['Every 24 hours', 'Every 12 hours', 'Every 3 hours', 'Every hour', NRT], ONDEV = ['Isolate device', 'Collect investigation package', 'Run antivirus scan', 'Restrict app execution'];
// What the wizard refuses, in the order in which a reader meets it.
function refuse(q, v) {
  let c; try { c = cols(q); } catch (e) { return `The query has a mistake: ${e.message}`; }
  const bare = q.replace(/"[^"]*"/g, '""');
  if (v.freq === NRT && /\/\//.test(bare)) return 'Continuous (NRT) is not possible: the query has a comment line.';
  if (v.freq === NRT && /\b(join|union|lookup|externaldata)\b/.test(bare)) return 'Continuous (NRT) is not possible: the query uses more than one table.';
  const col = v.entity && v.entity.split(': ')[1]; if (col && !c.includes(col)) return `The query does not return the column ${col}.`;
  const act = (v.acts || []).find(a => ONDEV.includes(a)); if (act && !c.includes('DeviceId')) return `${act} is not available: the query does not return DeviceId.`;
  if ((v.acts || []).includes('Disable user') && !c.includes('AccountSid') && !c.includes('AccountObjectId')) return 'Disable user is not available: the query returns neither AccountSid nor AccountObjectId.';
  return '';
}
const made = s => s.rules.find(r => !r.id && /vssadmin/i.test(r.q)), loud = s => s.rules.find(r => r.id === 1);
const HUNT = `// deleted backup copies on the file server
DeviceProcessEvents
| where DeviceName == "file-01.contoso.com"
| where FileName =~ "vssadmin.exe"
| where ProcessCommandLine has "delete"
| project Timestamp, DeviceName, AccountName, ProcessCommandLine`;
const GOOD = `DeviceProcessEvents
| where FileName =~ "vssadmin.exe"
| where ProcessCommandLine has "delete"
| project Timestamp, DeviceId, ReportId, DeviceName, AccountName, ProcessCommandLine`;
const LOUD = `DeviceProcessEvents
| where FileName =~ "powershell.exe"
| where ProcessCommandLine contains "-NoP"
| project Timestamp, DeviceId, ReportId, DeviceName, AccountName, InitiatingProcessFileName`;
const QUIET = `DeviceProcessEvents
| where FileName =~ "powershell.exe"
| where ProcessCommandLine contains "-NoP"
| where InitiatingProcessFileName != "BackupAgent.exe"
| where not(AccountName == "svc-inventory" and ProcessCommandLine has "inventory.ps1")
| project Timestamp, DeviceId, ReportId, DeviceName, AccountName, InitiatingProcessFileName`;

/* ---------- 4: one incident ---------- */
const BAD = 'RateViewer.exe', log = (s, action, target, x = {}) => s.log.push({ action, target, by: 'You', status: 'Completed', ...x });
const named = (l, n) => l.find(x => x.name === n), mine = s => s.incidents.find(i => i.no === 518);
const only = (l, k, n) => l.every(x => !!x[k] === (x.name === n));
const saved = s => { const p = s.log.findIndex(x => x.action === 'Collect investigation package' && x.target === 'SAL-LT-06'), c = s.log.findIndex(x => x.clean); return p >= 0 && (c < 0 || p < c); };

export default [
  {
    id: 'lab-tiers', title: 'Cut the log bill without losing a detection', obj: '1-2b', mins: 12, portal: 'Microsoft Defender',
    brief: 'The log bill has doubled, and the manager wants it down this week. Give each table the cheapest storage that still does its job. Contoso does not have Microsoft 365 E5, so Defender keeps its own tables for 30 days.',
    state: {
      tables: [
        { name: 'SigninLogs', gb: 9, tier: AN, an: '90 days', tot: '90 days', d: 'Sign-ins to Microsoft Entra ID.' },
        { name: 'CommonSecurityLog', gb: 240, tier: AN, an: '1 year', tot: '1 year', d: 'Traffic through the firewall FW-EDGE-01.' },
        { name: 'SecurityEvent', gb: 38, tier: AN, an: '2 years', tot: '2 years', d: 'Security log of the Windows servers.' },
        { name: 'Syslog', gb: 21, tier: AN, an: '90 days', tot: '90 days', d: 'Messages of the Linux servers.' },
        { name: 'SecurityAlert', gb: 1, tier: AN, an: '90 days', tot: '90 days', d: 'Alerts from all products.' },
        { name: 'DeviceProcessEvents', xdr: true, gb: 64, tier: AN, an: '90 days', tot: '90 days', d: 'Program starts on devices. A Defender table that is also copied to Sentinel.' },
        { name: 'DeviceLogonEvents', xdr: true, gb: 17, tier: AN, an: '90 days', tot: '90 days', d: 'Sign-ins on devices. A Defender table that is also copied to Sentinel.' },
        { name: 'EmailEvents', xdr: true, gb: 12, tier: AN, an: '30 days', tot: '30 days', d: 'Every email, with sender and verdict. A Defender table.' },
      ],
      rules: [
        { name: 'Password spray against many accounts', table: 'SigninLogs', q: 'SigninLogs\n| where ResultType != "0"\n| summarize Accounts = dcount(UserPrincipalName) by IPAddress\n| where Accounts >= 10' },
        { name: 'Security log cleared', table: 'SecurityEvent', q: 'SecurityEvent\n| where EventID == 1102' },
        { name: 'SSH password guessing', table: 'Syslog', q: 'Syslog\n| where ProcessName == "sshd" and SyslogMessage has "Failed password"\n| summarize count() by HostName' },
        { name: 'Service account signs in by Remote Desktop', table: 'DeviceLogonEvents', q: 'DeviceLogonEvents\n| where AccountName startswith "svc-" and LogonType == "RemoteInteractive"' },
      ],
      custom: [
        { name: 'Hidden PowerShell command', table: 'DeviceProcessEvents', q: 'DeviceProcessEvents\n| where ProcessCommandLine has "-enc"\n| project Timestamp, DeviceId, ReportId' },
        { name: 'New rule that forwards mail', table: 'CloudAppEvents', q: 'CloudAppEvents\n| where ActionType == "New-InboxRule"' },
      ],
    },
    nav: [['Data & connectors', [['tables', 'Tables'], ['connectors', 'Data connectors']]], ['Microsoft Sentinel', [['analytics', 'Analytics']]], ['Investigation & response', [['custom', 'Custom detection rules']]]],
    start: 'tables',
    pages: {
      tables: {
        title: 'Tables', text: 'In the real portal: <b>Setup &amp; Configuration &gt; Data management &gt; Data &amp; connectors &gt; Tables</b>. Select a table to change its retention. The last two columns show analytics retention and total retention.',
        list: { from: 'tables', name: 'name', cols: [['Table', 'name'], ['Tier', inTier], ['Analytics', t => (t.tier === AN ? t.an : t.xdr ? '30 days, in Defender' : 'None')], ['Total', t => (t.tier === AN ? t.tot : t.lake)]] },
        row: { html: t => `<p>${t.d}</p><p>Average daily ingestion: ${dflt(t) ? 'none, because it is not copied to Sentinel' : `${t.gb} GB`}.</p>`, acts: [{ l: 'Retention', blade: 'retention' }] },
      },
      connectors: { title: 'Data connectors', html: () => table(['Connector', 'Fills these tables'], [['Microsoft Entra ID', 'SigninLogs'], ['Common Event Format (CEF) via AMA', 'CommonSecurityLog'], ['Windows Security Events via AMA', 'SecurityEvent'], ['Syslog via AMA', 'Syslog'], ['Microsoft Defender XDR', 'SecurityAlert, and copies of Defender tables']]) },
      analytics: {
        title: 'Analytics', text: 'Every analytics rule that is turned on. Analytics rules read the tables in Sentinel.', html: s => { const out = s.rules.filter(r => !readable(s, r.table)); return out.length ? `<p><b>Practice note:</b> these rules can no longer read their table: ${out.map(r => r.name).join(', ')}.</p>` : ''; },
        list: { from: 'rules', name: 'name', cols: [['Name', 'name'], ['Rule type', () => 'Scheduled'], ['Status', () => 'Enabled']] }, row: { html: r => `<pre class="po-pre">${esc(r.q)}</pre>` },
      },
      custom: {
        title: 'Custom detection rules', text: 'These rules read the copy of a table that Defender keeps by itself.',
        list: { from: 'custom', name: 'name', cols: [['Name', 'name'], ['Frequency', () => 'Every hour'], ['Status', () => 'On']] }, row: { html: r => `<pre class="po-pre">${esc(r.q)}</pre>` },
      },
    },
    blades: {
      retention: {
        title: 'Retention', text: 'The first 90 days in the analytics tier are free for Sentinel tables. Total retention counts from the day on which the data arrives.', steps: [{ t: 'Retention', f: [
          { k: 'tier', l: 'Tier', type: 'pick', o: [AN, LAKE] },
          { k: 'an', l: 'Analytics retention', type: 'pick', o: ['30 days', '90 days', '180 days', '1 year', '2 years'], show: v => v.tier === AN },
          { k: 'tot', l: 'Total retention', type: 'pick', o: Object.keys(DAYS), show: v => v.tier === AN },
          { k: 'lake', l: 'Data lake retention', type: 'pick', o: Object.keys(DAYS), show: v => v.tier === LAKE }] }],
        check: v => (v.tier === AN && DAYS[v.tot] < DAYS[v.an] ? 'Total retention cannot be shorter than analytics retention.' : ''), done: 'The retention settings are saved.',
      },
    },
    tasks: [
      { t: 'The auditors want <b>sign-ins</b> kept for <b>7 years</b>. Analysts search the last 90 days, and need quick answers there. Older sign-ins can be slow.', obj: '1-2b', test: s => kept(tab(s, 'SigninLogs'), '90 days', '7 years'),
        why: 'The fast tier is free for 90 days, and the rest of the 7 years sits in the cheap data lake. The rule still finds its data.', hint: 'Who reads the last weeks, and who reads the older years? Look at both numbers: the fast part, and the whole life of the data.', how: [['go', 'tables'], ['row', 'SigninLogs'], ['act', 'Retention'], ['set', 'tier', AN], ['set', 'an', '90 days'], ['set', 'tot', '7 years'], ['save']] },
      { t: 'The <b>firewall</b> traffic is the biggest part of the bill. Once or twice a year, somebody looks back over <b>up to a year</b>, and may wait for the answer. Store it as cheaply as possible.', obj: '1-2b', test: s => { const t = tab(s, 'CommonSecurityLog'); return t.tier === LAKE && t.lake === '1 year'; },
        why: 'Big, seldom read, and no analytics rule needs it: that is what the data lake is for. A shorter time in the fast tier would still cost the high price for bringing the data in.', hint: 'Check on the Analytics page whether a rule reads CommonSecurityLog. Then ask what the fast tier gives you here, and what it costs.', how: [['go', 'tables'], ['row', 'CommonSecurityLog'], ['act', 'Retention'], ['set', 'tier', LAKE], ['set', 'lake', '1 year'], ['save']] },
      { t: 'Investigators often compare the last <b>180 days</b> of the <b>Windows security log</b>, and need quick answers. Company policy says that it is deleted after <b>2 years</b>. Pay only for the speed that somebody uses.', obj: '1-2b', test: s => kept(tab(s, 'SecurityEvent'), '180 days', '2 years'),
        why: 'Total retention stays at 2 years, so nothing is deleted earlier. Only the part that nobody reads in a hurry moves to the lake.', hint: 'One of the two numbers is a promise, and it is right already. The other one pays for speed. How many days of speed are used?', how: [['go', 'tables'], ['row', 'SecurityEvent'], ['act', 'Retention'], ['set', 'an', '180 days'], ['set', 'tot', '2 years'], ['save']] },
      { t: 'Two <b>Device</b> tables are copied to Sentinel, and Contoso pays for both copies. Hunters never go back more than 30 days. Find the copy that <b>nothing in Sentinel reads</b>, and stop it. Leave the other one as it is.', obj: '1-2b', test: s => dflt(tab(s, 'DeviceProcessEvents')) && kept(tab(s, 'DeviceLogonEvents'), '90 days', '90 days'),
        why: 'With 30 and 30 days, the table is back at the Defender default, and the paid copy stops. The custom detection goes on, because it reads the copy that Defender keeps.', hint: 'Open the analytics rules and read their queries. A custom detection does not count here: where does it read? The copy stops when both numbers are back at the Defender default.', how: [['go', 'tables'], ['row', 'DeviceProcessEvents'], ['act', 'Retention'], ['set', 'an', '30 days'], ['set', 'tot', '30 days'], ['save']] },
      { t: 'The legal team wants <b>email records</b> for <b>5 years</b>. Analysts hunt only in the last 30 days, and no analytics rule reads them. Choose the cheapest way.', obj: '1-2b', test: s => { const t = tab(s, 'EmailEvents'); return t.tier === LAKE && t.lake === '5 years'; },
        why: 'A Defender table that you send only to the lake still stays in advanced hunting for its first 30 days. So the fast copy in Sentinel would be paid for and never used.', hint: 'Hunting has its 30 days in Defender already. Which tier can hold the 5 years without a fast copy?', how: [['go', 'tables'], ['row', 'EmailEvents'], ['act', 'Retention'], ['set', 'tier', LAKE], ['set', 'lake', '5 years'], ['save']] },
    ],
    keep: [{ t: 'every analytics rule must still be able to read its table.', test: s => s.rules.every(r => readable(s, r.table)) }, { t: 'nobody asked for a change to Syslog and SecurityAlert.', test: s => ['Syslog', 'SecurityAlert'].every(n => kept(tab(s, n), '90 days', '90 days')) }],
  },
  {
    id: 'lab-ingest', title: 'Bring in Windows events and firewall logs', obj: '1-3b', mins: 15, portal: 'Microsoft Sentinel and Azure',
    brief: 'Contoso cannot detect what it does not collect. Close three gaps: the audit trail on two servers, the Kerberos events, and the firewall. Every event costs money, so bring in what is asked for and no more.',
    state: {
      conns: [
        { name: WIN, table: 'SecurityEvent', d: 'For Windows machines that run the Azure Monitor Agent.' },
        { name: 'Windows Forwarded Events', table: 'WindowsEvent', d: 'For a collector server that receives events from other Windows computers. Contoso has no collector.' },
        { name: CEF, table: 'CommonSecurityLog', d: 'For messages in the Common Event Format (CEF). The rule names the machine that runs the agent. Contoso has one log forwarder, LOG-01.' },
        { name: SYS, table: 'Syslog', d: 'For plain syslog messages.' },
      ],
      machines: [['FILE-01', 'Windows', 'On-premises'], ['JUMP-02', 'Windows', 'On-premises'], ['SQL-01', 'Windows', 'On-premises'], ['DC-01', 'Windows', 'On-premises'], ['DC-02', 'Windows', 'On-premises'], ['LOG-01', 'Linux', 'On-premises'], ['WEB-01', 'Linux', 'Azure']].map(([name, os, where]) => ({ name, os, where, use: { 'FILE-01': 'File server', 'JUMP-02': 'Jump server for administrators', 'SQL-01': 'Database server', 'DC-01': 'Domain controller', 'DC-02': 'Domain controller', 'LOG-01': 'Log forwarder', 'WEB-01': 'Web server' }[name] })),
      dcrs: [
        { name: 'dcr-win-servers', conn: WIN, res: ['FILE-01', 'JUMP-02'], set: 'Minimal', xpath: '' },
        { name: 'dcr-win-sql', conn: WIN, res: ['SQL-01'], set: 'Minimal', xpath: '' },
        { name: 'dcr-win-dc', conn: WIN, res: ['DC-01', 'DC-02'], set: 'Common', xpath: '' },
        { name: 'dcr-linux', conn: SYS, res: ['LOG-01', 'WEB-01'], LOG_AUTH: 'LOG_INFO', LOG_CRON: 'none', LOG_DAEMON: 'none', LOG_LOCAL4: 'LOG_DEBUG' },
      ],
      fwd: { listen: false }, fw: { on: false, host: '', port: '', format: '' },
    },
    nav: [['Microsoft Sentinel', [['conns', 'Data connectors']]], ['Azure', [['dcrs', 'Data collection rules'], ['machines', 'Machines']]], ['Contoso network', [['fwd', 'LOG-01, log forwarder'], ['fw', 'FW-EDGE-01, firewall']]]],
    start: 'conns',
    pages: {
      conns: {
        title: 'Data connectors', text: 'Open a connector to see its page and to create a rule.',
        list: { from: 'conns', name: 'name', cols: [['Connector', 'name'], ['Table', 'table'], ['Data collection rules', (c, s) => String(s.dcrs.filter(r => r.conn === c.name).length)]] },
        row: { html: c => `<p>${c.d}</p>`, acts: [{ l: 'Add data collection rule', blade: 'win', when: c => c.name === WIN }, { l: 'Create data collection rule', blade: 'linux', when: c => c.name === CEF || c.name === SYS }] },
      },
      dcrs: {
        title: 'Data collection rules', list: { from: 'dcrs', name: 'name', cols: [['Name', 'name'], ['Connector', 'conn'], ['Resources', 'res'], ['Collects', what]] },
        row: { acts: [{ l: 'Edit Windows events', blade: 'winEdit', when: r => r.conn === WIN }, { l: 'Edit facilities', blade: 'linuxEdit', when: r => r.conn !== WIN }, { l: 'Delete', do: (r, s) => { s.dcrs.splice(s.dcrs.indexOf(r), 1); return `${r.name} is deleted. Its machines no longer send what it collected.`; } }] },
      },
      machines: { title: 'Machines', text: 'All of these can be chosen in a rule. The machines outside Azure are connected through Azure Arc.', list: { from: 'machines', name: 'name', cols: [['Name', 'name'], ['Used as', 'use'], ['System', 'os'], ['Runs', 'where']] }, row: {} },
      fwd: { title: 'LOG-01, log forwarder', text: 'A Linux server in the server room. Its syslog program is rsyslog.', facts: s => [['Reads its own messages', 'Yes'], ['Listens on port 514 for other machines', s.fwd.listen ? 'Yes' : 'No'], ['Hands messages to the agent on port 28330', s.fwd.listen ? 'Yes' : 'Its own messages only']],
        acts: [{ l: 'Run the installer script from the connector page', do: (r, s) => { s.fwd.listen = true; return 'The script has set up rsyslog. It now listens on port 514 and hands messages to the agent.'; } }, { l: 'Restart rsyslog', do: () => 'rsyslog has restarted. Its settings are the same as before.' }] },
      fw: { form: 'fwlog' },
    },
    blades: (() => {
      const res = { t: 'Resources', f: [{ k: 'res', l: 'Machines', type: 'many', o: s => s.machines.map(m => m.name) }] };
      const win = { t: 'Collect', f: [{ k: 'set', l: 'Select which events to stream', type: 'pick', o: ['All Security Events', 'Common', 'Minimal', 'Custom'] }, { k: 'xpath', l: 'XPath query', type: 'text', ph: 'LogName!Query', help: 'The name of the log, an exclamation mark, and the filter.', show: v => v.set === 'Custom' }] };
      const lin = { t: 'Collect', text: 'Choose the minimum log level for each facility. The rule keeps that level and everything more severe.', f: FAC.map(k => ({ k, l: k, type: 'pick', o: LEVELS, def: 'none' })) };
      const x = v => (v.set !== 'Custom' ? '' : !/^[\w-]+!\s*\*/.test(v.xpath) ? 'An XPath query starts with the name of the log and an exclamation mark, then *.' : /contains|starts-with/i.test(v.xpath) ? 'Only XPath 1.0 filters without contains and starts-with are supported.' : '');
      const f = v => (FAC.every(k => v[k] === 'none') ? 'Choose a level for at least one facility.' : ''), name = (v, s) => (s.dcrs.some(r => r.name.toLowerCase() === v.name.toLowerCase()) ? 'A rule with this name exists already.' : '');
      const basic = { t: 'Basic', f: [{ k: 'name', l: 'Rule name', type: 'text' }] }, after = (s, v, c) => { v.conn = c.name; };
      return {
        win: { title: 'Create data collection rule', into: 'dcrs', save: 'Create', steps: [basic, res, win], check: (v, s) => name(v, s) || x(v), after, done: 'The rule is created. The agent is installed on the machines that you chose.' },
        linux: { title: 'Create data collection rule', into: 'dcrs', save: 'Create', steps: [basic, res, lin], check: (v, s) => name(v, s) || f(v), after, done: 'The rule is created. The agent is installed on the machines that you chose.' },
        winEdit: { title: 'Edit data collection rule', steps: [res, win], check: x },
        linuxEdit: { title: 'Edit data collection rule', steps: [res, lin], check: f },
        fwlog: { title: 'FW-EDGE-01, log settings', text: 'This is the screen of the firewall, not of Microsoft. It looks different for each maker. The firewall marks all of its messages with the facility local4, and that cannot be changed.', bind: 'fw', steps: [{ t: 'Remote logging', f: [
          { k: 'on', l: 'Send logs to a remote server', type: 'toggle' },
          { k: 'host', l: 'Server', type: 'pick', o: ['LOG-01', 'WEB-01', 'DC-01', 'Address of the Sentinel workspace'], show: v => v.on },
          { k: 'port', l: 'Port', type: 'pick', o: ['443', '514', '5985', '28330'], show: v => v.on },
          { k: 'format', l: 'Format', type: 'pick', o: ['Plain syslog', 'Common Event Format (CEF)'], show: v => v.on }] }], done: 'The firewall has saved its log settings.' },
      };
    })(),
    tasks: [
      { t: 'Auditors want to follow each user on <b>FILE-01</b> and <b>JUMP-02</b>, from <b>sign-in to sign-out</b>. Use a ready-made event set, and do not pay for every event. No event may arrive twice.', obj: '1-3b', test: s => ['FILE-01', 'JUMP-02'].every(m => same(bySet(s, m), ['Common'])),
        why: 'Common holds a full trail of each user, with sign-outs. Two rules with ready-made sets on one machine would send the same events twice.', hint: 'See what these two servers send today. Which set has event 4634, sign-out, without the whole log? Each server needs one such rule, not two.', how: [['go', 'dcrs'], ['row', 'dcr-win-servers'], ['act', 'Edit Windows events'], ['set', 'set', 'Common'], ['save']] },
      { t: 'A hunter needs event <b>4769</b>, a Kerberos ticket for a service, from <b>both domain controllers</b>. Bring in that event from the Security log and <b>no other new event</b>.', obj: '1-3b', test: s => { const r = s.dcrs.filter(x => x.conn === WIN && x.set === 'Custom'); return same(r.flatMap(x => x.res), ['DC-01', 'DC-02']) && r.every(x => /^security!\*\[system\[\(*eventid=4769\)*\]\]$/i.test(x.xpath.replace(/\s/g, ''))); },
        why: 'Common does not contain 4769. A second, small rule adds it, and the audit trail of the domain controllers stays as it was. All Security Events would bring it too, with a flood of others.', hint: 'Keep dcr-win-dc, and add a rule next to it. Its filter names the log, then one event number: Security!*[System[(EventID=...)]].', how: [['go', 'conns'], ['row', WIN], ['act', 'Add data collection rule'], ['set', 'name', 'dcr-win-dc-4769'], ['set', 'res', ['DC-01', 'DC-02']], ['set', 'set', 'Custom'], ['set', 'xpath', 'Security!*[System[(EventID=4769)]]'], ['save']] },
      { t: 'Prepare Sentinel for the firewall. Its messages are in Common Event Format, with facility <b>local4</b>. Allowed traffic has the level <b>notice</b>, blocked traffic has <b>warning</b>. Collect both and nothing less important, into <b>CommonSecurityLog</b>.', obj: '1-3c', test: s => { const r = s.dcrs.filter(x => x.conn === CEF); return r.length === 1 && same(r[0].res, ['LOG-01']) && r[0].LOG_LOCAL4 === 'LOG_NOTICE' && FAC.every(f => f === 'LOG_LOCAL4' || r[0][f] === 'none'); },
        why: 'The rule belongs to the machine that runs the agent, and that is the forwarder. The minimum level notice keeps notice, warning, and everything more severe.', hint: 'The format decides the connector. For the machine, ask which one can run the agent and receives the messages. Then compare notice and warning in the list of levels.', how: [['go', 'conns'], ['row', CEF], ['act', 'Create data collection rule'], ['set', 'name', 'dcr-firewall'], ['set', 'res', ['LOG-01']], ['set', 'LOG_LOCAL4', 'LOG_NOTICE'], ['save']] },
      { t: 'Now make the messages arrive: the forwarder must <b>accept messages from other machines</b>, and the firewall must <b>send to it</b> in the right format.', obj: '1-3c', test: s => s.fwd.listen && s.fw.on && s.fw.host === 'LOG-01' && s.fw.port === '514' && /CEF/.test(s.fw.format),
        why: 'The installer script makes the syslog program listen on port 514. Port 28330 is used only inside the forwarder, between that program and the agent.', hint: 'Look at both devices. Does LOG-01 listen for others? And on which port does a syslog program receive messages from the network?', how: [['go', 'fwd'], ['act', 'Run the installer script from the connector page'], ['go', 'fw'], ['set', 'on', true], ['set', 'host', 'LOG-01'], ['set', 'port', '514'], ['set', 'format', 'Common Event Format (CEF)'], ['save']] },
      { t: 'Another rule on LOG-01 would now store each firewall message a <b>second time</b>. Stop that. Both Linux servers must go on sending their own <b>sign-in</b> messages.', obj: '1-3c', test: s => onLog(s, CEF).some(r => r.LOG_LOCAL4 !== 'none') && onLog(s, SYS).every(r => r.LOG_LOCAL4 === 'none') && ['LOG-01', 'WEB-01'].every(m => s.dcrs.some(r => r.conn === SYS && r.res.includes(m) && r.LOG_AUTH === 'LOG_INFO')),
        why: 'Two rules that collect the same facility fill two tables, and you pay for both. Taking local4 out of the Syslog rule leaves the sign-ins of the Linux servers alone.', hint: 'Compare the facilities in the two rules that name LOG-01. Change only what overlaps, in the rule that should not have it.', how: [['go', 'dcrs'], ['row', 'dcr-linux'], ['act', 'Edit facilities'], ['set', 'LOG_LOCAL4', 'none'], ['save']] },
    ],
    keep: [{ t: 'the domain controllers must keep their audit trail, the set Common, once.', test: s => ['DC-01', 'DC-02'].every(m => same(bySet(s, m), ['Common'])) }, { t: 'nobody asked for more events from SQL-01.', test: s => same(bySet(s, 'SQL-01'), ['Minimal']) }],
  },
  {
    id: 'lab-custom', title: 'Turn a hunt into a detection that acts', obj: '1-4a', mins: 15, portal: 'Microsoft Defender',
    brief: 'On Monday, an attacker deleted the backup copies on FILE-01. The first file was locked 46 seconds later. Make Defender react by itself next time. Another rule reacts too, but to the wrong things: this morning it cut eight laptops off, and they had to be released by hand.',
    state: {
      rules: [
        { id: 1, name: 'Suspicious PowerShell', q: LOUD, freq: 'Every hour', sev: 'High', cat: 'Execution', entity: 'Device: DeviceId', acts: ['Isolate device'], scope: 'All devices', on: true },
        { id: 2, name: 'Bad link was opened', q: 'UrlClickEvents\n| where ActionType == "ClickAllowed" and ThreatTypes has "Phish"\n| project Timestamp, ReportId, AccountUpn, Url', freq: NRT, sev: 'Medium', cat: 'Initial access', entity: 'User: AccountUpn', acts: [], scope: 'All devices', on: true },
      ],
      tuning: [],
      history: [['01:30', 'FILE-01'], ['06:10', 'AP-LT-07'], ['06:11', 'IT-LT-02'], ['06:12', 'AP-LT-03'], ['06:13', 'OPS-LT-11'], ['06:14', 'OPS-LT-14'], ['06:15', 'FIN-LT-05'], ['06:16', 'HR-LT-01'], ['06:17', 'OPS-LT-19']].map(([t, dev]) => ({ t: `Tuesday, ${t}`, dev, act: 'Isolate device', by: 'Custom detection: Suspicious PowerShell' })),
    },
    nav: [['Investigation & response', [['hunt', 'Advanced hunting'], ['rules', 'Custom detection rules'], ['center', 'Action center']]], ['Settings', [['tuning', 'Alert tuning']]]],
    start: 'hunt',
    pages: {
      hunt: { title: 'Advanced hunting', text: 'This is the query that found the attack on Monday. Test your changes here, and copy the result into the rule.', kql: HUNT, acts: [{ l: 'Create detection rule', blade: 'create' }] },
      rules: {
        title: 'Custom detection rules', list: { from: 'rules', name: 'name', cols: [['Name', 'name'], ['Frequency', 'freq'], ['Severity', 'sev'], ['Actions', 'acts'], ['Status', r => (r.on ? 'On' : 'Off')]] },
        row: { html: r => `<p>Impacted entity: ${r.entity || 'None'}. Scope: ${r.scope}.</p><pre class="po-pre">${esc(r.q)}</pre>`, acts: [
          { l: 'Edit', blade: 'edit' }, { l: 'Modify query', blade: 'query' },
          { l: 'Turn off', when: r => r.on, do: r => { r.on = false; return `${r.name} is off. It finds nothing until you turn it on again.`; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return `${r.name} is on.`; } },
          { l: 'Delete', do: (r, s) => { s.rules.splice(s.rules.indexOf(r), 1); return `${r.name} is deleted. This cannot be undone.`; } }] },
      },
      center: { title: 'Action center: History', text: 'The laptops have been released again.', list: { from: 'history', name: 'dev', cols: [['Device', 'dev'], ['Action', 'act'], ['Time', 't'], ['Started by', 'by']] }, row: {} },
      tuning: { title: 'Alert tuning', text: 'A tuning rule hides or resolves alerts that match its condition.', acts: [{ l: 'Add new rule', blade: 'tune' }], list: { from: 'tuning', name: 'name', cols: [['Rule', 'name'], ['Condition', 'cond'], ['Action', 'act']], empty: 'There are no rules yet.' }, row: { acts: [{ l: 'Delete', do: (r, s) => { s.tuning.splice(s.tuning.indexOf(r), 1); return 'The tuning rule is deleted.'; } }] } },
    },
    blades: (() => {
      const q = { k: 'q', l: 'Query', type: 'kql', def: HUNT };
      const general = { t: 'General', f: [{ k: 'name', l: 'Detection name', type: 'text' }, { k: 'freq', l: 'Frequency', type: 'pick', o: FREQ, def: FREQ[0] }, { k: 'sev', l: 'Severity', type: 'pick', o: ['High', 'Medium', 'Low', 'Informational'], def: 'Medium' }, { k: 'cat', l: 'Category', type: 'pick', o: ['Initial access', 'Execution', 'Credential access', 'Lateral movement', 'Exfiltration', 'Impact'] }] };
      const rest = [
        { t: 'Alert settings', f: [{ k: 'entity', l: 'Impacted entity', type: 'pick', opt: true, o: ['Device: DeviceId', 'Device: DeviceName', 'User: AccountUpn'], help: 'The column must be in the result of the query.' }] },
        { t: 'Automated actions', f: [{ k: 'acts', l: 'Actions', type: 'many', opt: true, o: [...ONDEV, 'Disable user'] }] },
        { t: 'Scope', f: [{ k: 'scope', l: 'Scope', type: 'pick', o: ['All devices', 'Device group: Servers', 'Device group: Laptops'], def: 'All devices' }] }];
      const name = (v, s, row) => (s.rules.some(r => r !== row && r.name.toLowerCase() === v.name.toLowerCase()) ? 'A rule with this name exists already.' : '');
      return {
        create: { title: 'Create detection rule', text: 'In the real portal, the query comes with you from advanced hunting. Here you enter it in the first step.', into: 'rules', save: 'Create', steps: [{ t: 'Query', f: [q] }, general, ...rest], check: (v, s, row) => name(v, s, row) || refuse(v.q, v), after: (s, v) => { v.on = true; }, done: 'The rule is created. It runs now for the first time, on the past 30 days.' },
        edit: { title: 'Edit detection rule', save: 'Save', steps: [general, ...rest], check: (v, s, row) => name(v, s, row) || refuse(row.q, v), done: 'The rule is saved.' },
        query: { title: 'Modify query', text: 'Run the query before you save it. Each match starts the action of the rule.', save: 'Save', steps: [{ t: 'Query', f: [{ ...q, def: '' }] }], check: (v, s, row) => refuse(v.q, row), done: 'The new query is saved in the rule.' },
        tune: { title: 'Add new rule', into: 'tuning', steps: [{ t: 'Rule', f: [{ k: 'name', l: 'Rule name', type: 'text' }, { k: 'cond', l: 'Condition: alert title equals', type: 'pick', o: s => s.rules.map(r => r.name) }, { k: 'act', l: 'Action', type: 'pick', o: ['Hide alert', 'Resolve alert'] }] }], done: 'The tuning rule is saved. It changes only the alert, not what a detection does.' },
      };
    })(),
    tasks: [
      { t: 'The rule <b>Suspicious PowerShell</b> isolates devices because of two harmless jobs of the IT team: the nightly backup and the morning inventory. Stop that. The rule must stay on, keep its action, and <b>still catch an attacker</b>, also on these devices and also with the backup account.', obj: '1-4a',
        test: s => { const r = loud(s); return !!r && r.on && r.acts.includes('Isolate device') && r.scope === 'All devices' && has(r.q, TIE) && finds(r.q, [enc[at('ReportId')], 900003]); },
        why: 'The query is where the mistake starts, so that is where you repair it. You left out two known jobs, and no device or account became a blind spot.', hint: 'Run the query and look at who started each match. Leave out the two jobs themselves, not a whole device or the account svc-backup: the attacker used both on Monday. The result still needs Timestamp, DeviceId, and ReportId.', how: [['go', 'rules'], ['row', 'Suspicious PowerShell'], ['act', 'Modify query'], ['set', 'q', QUIET], ['save']] },
      { t: 'Turn the hunting query into a custom detection named <b>Backup copies deleted</b>, with severity <b>High</b>. It must find the deletion on <b>any device</b>, and each alert must lead back to <b>the exact event</b>.', obj: '1-4a',
        test: s => { const r = made(s); return !!r && r.on && /backup copies deleted/i.test(r.name) && r.sev === 'High' && has(r.q, TIE) && finds(r.q, [vss[at('ReportId')], 900001]); },
        why: 'A hunt asks about one server, a rule must watch all of them. DeviceId and ReportId lead from the alert to one event, and project drops every column that you do not name.', hint: 'Read the query line by line: does a line limit it to one server? Then look at the last line: which columns point to one event in a device table?', how: [['go', 'hunt'], ['act', 'Create detection rule'], ['set', 'q', GOOD], ['set', 'name', 'Backup copies deleted'], ['set', 'sev', 'High'], ['set', 'cat', 'Impact'], ['save']] },
      { t: 'On Monday, 46 seconds passed between the deletion and the first locked file. Give the new rule <b>the only frequency that can be fast enough</b>, on all devices.', obj: '1-4a', test: s => made(s)?.freq === NRT && made(s).scope === 'All devices',
        why: 'A continuous rule tests each event as it arrives. It allows one table, no join, and no comment line.', hint: 'Compare each frequency with 46 seconds. If the portal refuses your choice, read the reason: something in the query is in the way.', how: [['go', 'rules'], ['row', 'Backup copies deleted'], ['act', 'Edit'], ['set', 'freq', NRT], ['save']] },
      { t: 'Let the new rule <b>cut the affected device off</b> by itself, and show the device as the <b>impacted entity</b>. Do not touch the account: other servers need it for their backups.', obj: '1-4a', test: s => { const r = made(s); return !!r && /^Device/.test(r.entity) && r.acts.includes('Isolate device') && !r.acts.includes('Disable user'); },
        why: 'Isolation needs DeviceId in the result, and the entity joins the alert with others about the same device. A normal program was misused here, so an antivirus scan alone would not stop it.', hint: 'Which action stops all traffic of a device? A scan or a package leaves it online. Set the entity in the alert settings.', how: [['go', 'rules'], ['row', 'Backup copies deleted'], ['act', 'Edit'], ['set', 'entity', 'Device: DeviceId'], ['set', 'acts', ['Isolate device']], ['save']] },
    ],
    keep: [{ t: 'the rule Bad link was opened works, and must stay on.', test: s => s.rules.some(r => r.id === 2 && r.on && /UrlClickEvents/.test(r.q) && r.freq === NRT && !r.acts.length) }, { t: 'the alerts of the detections must stay visible. A tuning rule hides them, and the action still runs.', test: s => !s.tuning.length }],
  },
  {
    id: 'lab-incident', title: 'Work one incident to the end', obj: '2-1f', mins: 15, portal: 'Microsoft Defender',
    brief: 'Wednesday, December 16, 10:10. A new incident is in the queue, and nobody has it. The attacker is active right now. Cut them off, keep the evidence, and let everybody else go on working. This case is made up.',
    state: {
      incidents: [
        { no: 518, name: 'Malware and unusual sign-in involving one user', sev: 'High', status: 'Active', owner: '', cls: 'Not set', note: '', d: `<p>Three alerts, all from today. Assets: SAL-LT-06, SAL-LT-09, DC-01, ivy.chen, raj.patel.</p>${table(['Time', 'Alert', 'Asset'], [['09:44', 'Unsigned program connects to a rare address', 'SAL-LT-06'], ['09:59', 'Sign-in from an address linked to malware', 'ivy.chen'], ['10:03', 'Email with a harmful file, found after delivery', 'ivy.chen, raj.patel']])}` },
        { no: 517, name: 'Password spray from a test company', sev: 'Medium', status: 'In progress', owner: 'Nora Lind', cls: 'Not set', note: '', d: '<p>Nora is talking to the company that tests our sign-ins this week.</p>' },
        { no: 514, name: 'Large download by an administrator', sev: 'Low', status: 'In progress', owner: 'Tom Reyes', cls: 'Not set', note: '', d: '<p>Tom is checking whether this was the planned move of a file share.</p>' },
      ],
      devices: [
        { name: 'SAL-LT-06', user: 'ivy.chen', iso: false, d: table(['Time', 'Event'], [['08:02', 'ivy.chen signs in'], ['09:30', 'OneDriveSetup.exe, signed by Microsoft, installs an update'], ['09:41', `outlook.exe saves ${BAD}`], ['09:42', `${BAD}, not signed, starts and adds itself to the programs that start with Windows`], ['09:43', `${BAD} connects to 198.51.100.23, and again every 5 minutes. The last time was at 10:08`]]) },
        { name: 'SAL-LT-09', user: 'raj.patel', iso: false, d: table(['Time', 'Event'], [['07:55', 'raj.patel signs in'], ['09:30', 'OneDriveSetup.exe, signed by Microsoft, installs an update'], ['09:40', 'An email arrives in Outlook. Its attachment was never saved or opened']]) },
        { name: 'DC-01', user: 'None', iso: false, d: table(['Time', 'Event'], [['07:55', 'raj.patel signs in from SAL-LT-09, as on every morning'], ['08:02', 'ivy.chen signs in from SAL-LT-06, as on every morning']]) },
        { name: 'IT-LT-04', user: 'tom.reyes', iso: false, d: table(['Time', 'Event'], [['07:40', 'tom.reyes signs in'], ['09:28', 'tom.reyes starts the OneDrive update for all laptops']]) },
      ],
      users: [
        { name: 'ivy.chen', job: 'Sales', off: false, out: false, d: table(['Time', 'Sign-in', 'Address', 'Result'], [['08:02', 'SAL-LT-06', 'Office', 'Success'], ['09:58', 'Exchange Online, browser on Linux', '198.51.100.23', 'Success'], ['10:06', 'SharePoint Online, browser on Linux', '198.51.100.23', 'Success']]) },
        { name: 'raj.patel', job: 'Sales', off: false, out: false, d: table(['Time', 'Sign-in', 'Address', 'Result'], [['07:55', 'SAL-LT-09', 'Office', 'Success'], ['09:12', 'Exchange Online, Outlook', 'Office', 'Success']]) },
        { name: 'tom.reyes', job: 'IT administrator', off: false, out: false, d: table(['Time', 'Sign-in', 'Address', 'Result'], [['07:40', 'IT-LT-04', 'Office', 'Success'], ['09:27', 'Microsoft Intune admin center', 'Office', 'Success']]) },
      ],
      evidence: [
        { name: BAD, kind: 'File', verdict: 'Malicious', state: 'Active', d: '<p>Not signed. Almost never seen worldwide. It came as an email attachment and starts with Windows.</p>' },
        { name: 'OneDriveSetup.exe', kind: 'File', verdict: 'Clean', state: 'Active', d: '<p>Signed by Microsoft. It is on every laptop of the company.</p>' },
        { name: 'Email: New rate sheet for January', kind: 'Email', verdict: 'Malicious', state: 'In 2 mailboxes', d: '<p>From rates@fast-freight.example to ivy.chen and raj.patel, with RateViewer.exe attached. It is still in both inboxes.</p>' },
        { name: '198.51.100.23', kind: 'IP address', verdict: 'Malicious', state: 'Active', d: '<p>First seen here today. One device and one account used it: SAL-LT-06 and ivy.chen.</p>' },
      ],
      log: [],
    },
    nav: [['Investigation & response', [['incidents', 'Incidents'], ['evidence', 'Evidence and response'], ['center', 'Action center']]], ['Assets', [['devices', 'Devices'], ['users', 'Identities']]]],
    start: 'incidents',
    pages: {
      incidents: { title: 'Incidents', list: { from: 'incidents', name: 'name', cols: [['Incident name', 'name'], ['Severity', 'sev'], ['Status', 'status'], ['Assigned to', i => i.owner || 'Nobody']] }, row: { html: i => `<p>Incident ID: ${i.no}. Classification: ${i.cls}.</p>${i.d}` + (i.note ? `<p>Comment: ${esc(i.note)}</p>` : ''), acts: [{ l: 'Manage incident', blade: 'manage' }] } },
      evidence: {
        title: 'Evidence and response', text: 'Everything that the alerts of incident 518 name, with the verdict of Defender.', list: { from: 'evidence', name: 'name', cols: [['Entity', 'name'], ['Type', 'kind'], ['Verdict', 'verdict'], ['Status', 'state']] },
        row: { html: e => e.d, acts: [
          { l: 'Stop and quarantine file', when: e => e.kind === 'File' && e.state === 'Active', do: (e, s) => { if (e.name !== BAD) return 'Refused: files that are signed by Microsoft cannot be stopped and quarantined.'; e.state = 'Quarantined'; log(s, 'Stop and quarantine file', e.name, { clean: true }); return `${e.name} is stopped and in quarantine, on every device that has it. Its entries in the registry are removed too.`; } },
          { l: 'Add indicator', when: e => e.kind !== 'Email' && !e.ind, do: (e, s) => { e.ind = true; log(s, 'Add indicator', e.name); return `${e.name} is now blocked on all devices with Defender. What runs already goes on.`; } },
          { l: 'Remove indicator', when: e => e.ind, do: (e, s) => { e.ind = false; log(s, 'Remove indicator', e.name); return `${e.name} is no longer blocked.`; } },
          { l: 'Soft delete email', when: e => e.kind === 'Email' && e.state !== 'Deleted', do: (e, s) => { e.state = 'Deleted'; log(s, 'Soft delete email', '2 mailboxes'); return 'The email is removed from both mailboxes. The users and an administrator can still recover it.'; } }] },
      },
      center: { title: 'Action center: History', list: { from: 'log', name: 'action', cols: [['Action', 'action'], ['Target', 'target'], ['Decided by', 'by'], ['Status', 'status']], empty: 'Nobody has started an action today.' }, row: {} },
      devices: {
        title: 'Devices', text: 'Open a device to read its timeline of today.', list: { from: 'devices', name: 'name', cols: [['Device', 'name'], ['Signed-in user', 'user'], ['Sensor', () => 'Onboarded'], ['Isolation', d => (d.iso ? 'Isolated' : 'Not isolated')]] },
        row: { html: d => d.d, acts: [
          { l: 'Isolate device', when: d => !d.iso, do: (d, s) => { d.iso = true; log(s, 'Isolate device', d.name); return `${d.name} is cut off from everything except Defender.`; } },
          { l: 'Release from isolation', when: d => d.iso, do: (d, s) => { d.iso = false; log(s, 'Release from isolation', d.name); return `${d.name} is back on the network.`; } },
          { l: 'Collect investigation package', do: (d, s) => { log(s, 'Collect investigation package', d.name); return `The package of ${d.name} is ready in the Action center: programs, connections, and what starts by itself.`; } },
          { l: 'Run antivirus scan', do: (d, s) => { const hit = d.name === 'SAL-LT-06' && named(s.evidence, BAD).state === 'Active'; log(s, 'Run antivirus scan', d.name, hit ? { clean: true } : {}); return hit ? `The scan stopped ${BAD} on this device and removed it. The running program can no longer be examined.` : 'The scan found nothing.'; } }] },
      },
      users: {
        title: 'Identities', text: 'Open a user to read the sign-ins of today.', list: { from: 'users', name: 'name', cols: [['Account', 'name'], ['Department', 'job'], ['Account status', u => (u.off ? 'Disabled' : 'Enabled')], ['Sessions', u => (u.out ? 'Revoked' : 'Open')]] },
        row: { html: u => u.d, acts: [
          { l: 'Disable', when: u => !u.off, do: (u, s) => { u.off = true; log(s, 'Disable', u.name); return `${u.name} can no longer sign in. ${u.out ? 'The sessions were ended before.' : 'Sessions that are open can go on for a while.'}`; } },
          { l: 'Enable', when: u => u.off, do: (u, s) => { u.off = false; log(s, 'Enable', u.name); return `${u.name} can sign in again.`; } },
          { l: 'Revoke session', when: u => !u.out, do: (u, s) => { u.out = true; log(s, 'Revoke session', u.name); return `The sessions of ${u.name} are revoked. Each app asks for a new sign-in.`; } },
          { l: 'Force password change', do: (u, s) => { log(s, 'Force password change', u.name); return `${u.name} must choose a new password at the next sign-in. The account stays enabled.`; } }] },
      },
    },
    blades: {
      manage: { title: 'Manage incident', steps: [{ t: 'Incident', f: [
        { k: 'owner', l: 'Assign to', type: 'pick', o: ['You', 'Nora Lind', 'Tom Reyes'], opt: true }, { k: 'status', l: 'Status', type: 'pick', o: ['Active', 'In progress', 'Resolved'] },
        { k: 'cls', l: 'Classification', type: 'pick', o: ['Not set', 'True positive: Multistage attack', 'True positive: Malware', 'True positive: Phishing', 'True positive: Compromised account', 'Informational, expected activity: Security test', 'Informational, expected activity: Confirmed activity', 'False positive: Not malicious'] },
        { k: 'note', l: 'Comment', type: 'text', help: 'What was found, and what was done. The next person reads only this.', show: v => v.status === 'Resolved' }] }], done: 'The incident is saved. Its alerts have the same owner.' },
    },
    tasks: [
      { t: 'Show the team that <b>you</b> are working on the new incident, <b>before</b> you read further.', obj: '2-1f', test: s => mine(s).owner === 'You' && mine(s).status !== 'Active',
        why: 'With an owner and the status In progress, nobody else starts the same work.', hint: 'Two fields tell the team that somebody has it: the owner and the status.', how: [['go', 'incidents'], ['row', 'Malware and unusual sign-in involving one user'], ['act', 'Manage incident'], ['set', 'owner', 'You'], ['set', 'status', 'In progress'], ['save']] },
      { t: 'Cut the attacker off, on <b>the device</b> and in <b>the account</b> that they use. They must lose the sessions that are open, too. Every healthy device and account goes on working.', obj: '2-2b', test: s => only(s.devices, 'iso', 'SAL-LT-06') && only(s.users, 'off', 'ivy.chen') && named(s.users, 'ivy.chen').out,
        why: 'The program runs on one laptop, and the attacker uses one account from their own computer. Isolating the laptop does not reach that computer, so the account needs its own two actions.', hint: 'An asset in an incident is not always attacked. Read the timelines and the sign-ins: where did the program really start, and who signs in from 198.51.100.23? A disabled account can keep its open sessions for a while.', how: [['go', 'devices'], ['row', 'SAL-LT-06'], ['act', 'Isolate device'], ['go', 'users'], ['row', 'ivy.chen'], ['act', 'Disable'], ['act', 'Revoke session']] },
      { t: 'Save the <b>state of the infected device</b>, with its running programs and connections, while it can still be seen.', obj: '2-2b', test: saved,
        why: 'Cleaning ends the program and removes its traces. An isolated device keeps its link to Defender, so you can still collect the package.', hint: 'One action on the device page collects such a package. If you have cleaned already, the running program is gone and cannot come back. Then choose Start over.', how: [['go', 'devices'], ['row', 'SAL-LT-06'], ['act', 'Collect investigation package']] },
      { t: 'Now clean up <b>everywhere</b>: the harmful program, and the way it came in. Leave clean files alone.', obj: '2-2a', test: s => named(s.evidence, BAD).state === 'Quarantined' && s.evidence.find(e => e.kind === 'Email').state === 'Deleted',
        why: 'The program is stopped on every device that has it. The email is gone from the second mailbox too, where nobody had opened it yet.', hint: 'Look at the evidence with the verdict Malicious. The program has one source, and a second person still has it.', how: [['go', 'evidence'], ['row', BAD], ['act', 'Stop and quarantine file'], ['go', 'evidence'], ['row', 'Email: New rate sheet for January'], ['act', 'Soft delete email']] },
      { t: 'Close the incident with the right <b>classification</b>, and a comment for the next person.', obj: '2-1f', test: s => { const i = mine(s); return i.status === 'Resolved' && /^True positive/.test(i.cls) && i.note.length >= 10 && s.log.some(x => x.clean); },
        why: 'A real attack is a true positive, even when it was stopped early. Closing resolves all alerts of the incident, so it comes last.', hint: 'Close it only after the cleanup. Did it really happen, and was it planned? Those two answers give the classification. The comment must say what was found.', how: [['go', 'incidents'], ['row', 'Malware and unusual sign-in involving one user'], ['act', 'Manage incident'], ['set', 'status', 'Resolved'], ['set', 'cls', 'True positive: Malware'], ['set', 'note', 'ivy.chen opened RateViewer.exe. Laptop isolated, account disabled, sessions revoked, file and email removed.'], ['save']] },
    ],
    keep: [{ t: 'the incidents of Nora Lind and Tom Reyes are their work.', test: s => s.incidents.filter(i => i.no !== 518).every(i => i.status === 'In progress' && i.owner === (i.no === 517 ? 'Nora Lind' : 'Tom Reyes') && i.cls === 'Not set') }, { t: 'OneDriveSetup.exe is a clean file that every laptop needs.', test: s => !named(s.evidence, 'OneDriveSetup.exe').ind }],
  },
];
