// Figures for lesson 3.1c: choosing a table for a question, and which columns make "Take actions" work.
// Rows come from the practice data. Page-only modules load inside the functions, because tools/check.js reads lessons without a page.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = async () => ({ store: (await import('../../js/store.js')).store, paint: (await import('../../js/kql/console.js')).paint });
const grid = (r, max = 3) => `<table class="kq-t"><thead><tr>${r.cols.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0, max).map(x => `<tr>${x.map((v, i) => { const t = show(v, r.cols[i].t); return `<td data-l="${esc(r.cols[i].n)}">${t ? esc(t.length > 64 ? `${t.slice(0, 61)}...` : t) : '<em>empty</em>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;

/* ---------- which table answers it? ---------- */
// d: { title, tables: { Name: [what one row is, query for sample rows, or null, columns to list when there are none] },
//      items: [{ id, t: short name, q, need: [parts of the answer], a: right table, o: { Table: [[column or '' for each part], why] } }], end }
export async function tablepick(el, d) {
  const { store } = await page(), done = id => store.get().labs['table:' + id];
  let cur = Math.max(0, d.items.findIndex(x => !done(x.id)));
  el.innerHTML = `<div class="fig l31c-p"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Tap a table to look inside</span></div>
<div class="kq-task"><div class="kq-nav l31c-nav" role="tablist" aria-label="Questions">${d.items.map((x, i) => `<button role="tab" data-i="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div><div class="dstk kq-q">${d.items.map((x, i) => `<div data-q="${i}"><p>${x.q}</p></div>`).join('')}</div></div>
<div class="l31c-o"></div><div class="kq-msg" role="status"></div><div class="l31c-n"></div><div class="l31c-s" tabindex="0" aria-label="Sample rows"></div>
<div class="kq-bar"><button class="btn" data-a="next">Next question</button><button class="btn" data-a="reset">Start over</button><span class="l31c-c"></span></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = s => el.querySelector(s), msg = $('.kq-msg');
  const count = () => { const n = d.items.filter(x => done(x.id)).length; $('.l31c-c').textContent = `${n} of ${d.items.length} answered`; el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.items[i].id)); b.setAttribute('aria-selected', i === cur); }); };
  function go(i) {
    cur = i; const x = d.items[i]; count();
    el.querySelectorAll('[data-q]').forEach((q, k) => { q.classList.toggle('on', k === i); q.setAttribute('aria-hidden', k !== i); });
    $('.l31c-o').innerHTML = Object.keys(x.o).map(n => `<button data-t="${n}"><code>${n}</code><span>${d.tables[n][0]}</span></button>`).join('');
    msg.className = 'kq-msg'; msg.innerHTML = '<b>Which table would you open?</b><span>Decide first, then tap it.</span>';
    $('.l31c-n').innerHTML = x.need.map(n => `<div><b>${n}</b><span>?</span></div>`).join(''); $('.l31c-s').innerHTML = '<p>Sample rows show here.</p>';
    el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => look(b.dataset.t); });
  }
  function look(n) {
    const x = d.items[cur], [cols, why] = x.o[n], ok = n === x.a, [, q, list] = d.tables[n];
    el.querySelectorAll('[data-t]').forEach(b => { const on = b.dataset.t === n; b.classList.toggle('on', on); if (on) b.classList.add(ok ? 'ok' : 'bad'); });
    msg.className = `kq-msg ${ok ? 'ok' : 'bad'}`; msg.innerHTML = `<b>${ok ? 'Yes' : 'Not this one'}</b><span>${why}</span>`;
    $('.l31c-n').innerHTML = x.need.map((t, i) => `<div class="${cols[i] ? 'ok' : 'bad'}"><b>${t}</b><span>${cols[i] ? `<code>${cols[i]}</code>` : 'Not in this table'}</span></div>`).join('');
    $('.l31c-s').innerHTML = q ? grid(run(ok && x.run ? x.run : q, DB)) : `<p>No practice rows for this one. Its main columns:</p><p>${list.map(c => `<code>${c}</code>`).join(' ')}</p>`; $('.l31c-s').scrollTo(0, 0);
    if (ok && !done(x.id)) store.set(s => { s.labs['table:' + x.id] = Date.now(); });
    count();
  }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  $('[data-a=next]').onclick = () => go((cur + 1) % d.items.length);
  $('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

/* ---------- which columns make an action possible? ---------- */
// d: { title, sets: { key: { q: query without project, cols: [column names], sentinel: true } }, actions: [[name, [columns needed], set key]],
//      tasks: [{ id, t, q, set, start: [columns], want: action name, or null when nothing can work, note }], end }
export async function takeaction(el, d) {
  const { store, paint } = await page(), done = id => store.get().labs['take:' + id];
  let cur = Math.max(0, d.tasks.findIndex(x => !done(x.id))), on = [];
  el.innerHTML = `<div class="fig l31c-a"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="kf l31c-e"><pre></pre></div><p class="l31c-h">Columns in the result. Tap to add or remove.</p><div class="l31c-k"></div><div class="l31c-g kq-out" tabindex="0" aria-label="Results"></div>
<p class="l31c-h">Take actions</p><div class="l31c-w"></div><div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="reset">Start over</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = s => el.querySelector(s), msg = $('.kq-msg'), set = () => d.sets[d.tasks[cur].set];
  function draw() {
    const t = d.tasks[cur], s = set(), q = `${s.q}\n| project ${s.cols.filter(c => on.includes(c)).join(', ')}`;
    $('.l31c-e pre').innerHTML = paint(q); $('.l31c-g').innerHTML = on.length ? grid(run(q, DB)) : '<p>No columns, no rows.</p>';
    $('.l31c-k').innerHTML = s.cols.map(c => `<button class="chip${on.includes(c) ? ' sel' : ''}" data-c="${c}" aria-pressed="${on.includes(c)}">${c}</button>`).join('');
    el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { const c = b.dataset.c; on = on.includes(c) ? on.filter(x => x !== c) : [...on, c]; draw(); el.querySelector(`[data-c="${c}"]`).focus({ preventScroll: true }); }; });
    let hit = false;
    $('.l31c-w').innerHTML = d.actions.map(([name, need]) => {
      const miss = need.filter(c => !on.includes(c)), ok = !s.sentinel && !miss.length && need.every(c => s.cols.includes(c)); if (ok && name === t.want) hit = true;
      return `<div class="${ok ? 'ok' : ''}${name === t.want ? ' want' : ''}"><b>${esc(name)}</b><span>${ok ? 'Available' : s.sentinel ? 'Not for Sentinel data' : `Missing: ${miss.map(c => `<code>${c}</code>`).join(' ')}`}</span></div>`;
    }).join('');
    const good = t.want ? hit : on.length > 1;
    msg.className = `kq-msg ${good ? 'ok' : ''}`; msg.innerHTML = good ? `<b>${t.want ? 'It can be selected now' : 'Nothing helps here'}</b><span>${t.note}</span>` : `<b>${esc(t.want || 'Try it')}</b><span>${t.want ? 'Not possible yet. Which column is missing?' : 'Add columns and watch the actions.'}</span>`;
    if (good && !done(t.id)) store.set(x => { x.labs['take:' + t.id] = Date.now(); });
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
  }
  const go = i => { cur = i; on = [...d.tasks[i].start]; draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  $('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

/* ---------- the questions for the table picker ---------- */
export const TABLES_QUIZ = {
  title: 'Which table answers it?',
  tables: {
    UrlClickEvents: ['One row for each click on a link', 'UrlClickEvents\n| where ThreatTypes has "Phish"\n| project Timestamp, AccountUpn, ActionType, Url'],
    EmailEvents: ['One row for each message and recipient', 'EmailEvents\n| where Subject == "Updated bank details"\n| project Timestamp, RecipientEmailAddress, DeliveryAction, LatestDeliveryLocation'],
    EmailUrlInfo: ['One row for each link in a message', 'EmailUrlInfo\n| where Url has "contoso-billing"\n| project Timestamp, UrlDomain, UrlLocation, NetworkMessageId'],
    EmailPostDeliveryEvents: ['Actions on messages after delivery', 'EmailPostDeliveryEvents\n| project Timestamp, ActionType, RecipientEmailAddress, SourceLocation, DeliveryLocation'],
    EmailAttachmentInfo: ['One row for each attached file', 'EmailAttachmentInfo\n| project Timestamp, FileName, RecipientEmailAddress'],
    CloudAppEvents: ['Activity in Microsoft 365 and cloud apps', 'CloudAppEvents\n| project Timestamp, AccountDisplayName, ActionType, Application, IPAddress'],
    DeviceProcessEvents: ['One row for each program that started', 'DeviceProcessEvents\n| where FileName == "net.exe"\n| project Timestamp, DeviceName, AccountName, ProcessCommandLine'],
    DeviceNetworkEvents: ['One row for each connection of a device', 'DeviceNetworkEvents\n| project Timestamp, DeviceName, RemoteIP, RemotePort, InitiatingProcessFileName'],
    DeviceFileEvents: ['Files created, changed, or renamed', 'DeviceFileEvents\n| project Timestamp, DeviceName, ActionType, FileName'],
    DeviceLogonEvents: ['Sign-ins to a device', 'DeviceLogonEvents\n| project Timestamp, DeviceName, AccountName, LogonType, ActionType'],
    DeviceInfo: ['The state of each device', 'DeviceInfo\n| project Timestamp, DeviceName, OSPlatform, OnboardingStatus, ExposureLevel'],
    DeviceEvents: ['Antivirus, exploit protection, and other mixed events', null, ['Timestamp', 'DeviceName', 'ActionType', 'FileName', 'AdditionalFields']],
    DeviceTvmSoftwareVulnerabilities: ['Weaknesses found on your devices', null, ['DeviceName', 'SoftwareName', 'SoftwareVersion', 'CveId', 'VulnerabilitySeverityLevel', 'RecommendedSecurityUpdate']],
    DeviceTvmSoftwareVulnerabilitiesKB: ['A description of each public weakness', null, ['CveId', 'CvssScore', 'IsExploitAvailable', 'PublishedDate', 'VulnerabilityDescription', 'AffectedSoftware']],
    IdentityLogonEvents: ['Sign-ins seen by the directory', 'IdentityLogonEvents\n| project Timestamp, AccountUpn, Protocol, DeviceName, DestinationDeviceName'],
    IdentityQueryEvents: ['Lookups in Active Directory', 'IdentityQueryEvents\n| project Timestamp, AccountUpn, DeviceName, QueryType, QueryTarget'],
    IdentityDirectoryEvents: ['Changes in Active Directory', 'IdentityDirectoryEvents\n| where ActionType !has "replication"\n| project Timestamp, ActionType, AccountUpn, TargetAccountUpn'],
    AlertInfo: ['One row for each alert', 'AlertInfo\n| project Timestamp, Title, Severity, Category, AlertId'],
    AlertEvidence: ['One row for each thing an alert is about', 'AlertEvidence\n| project Timestamp, Title, EntityType, DeviceName, AccountUpn'],
    SigninLogs: ['Entra ID sign-ins, in Sentinel', 'SigninLogs\n| project TimeGenerated, UserPrincipalName, IPAddress, Location, ResultType'],
    EntraIdSignInEvents: ['Entra ID sign-ins, in Defender', null, ['Timestamp', 'AccountUpn', 'Application', 'IPAddress', 'Country', 'ErrorCode', 'RiskLevelDuringSignIn']],
    SecurityEvent: ['The Windows security log', 'SecurityEvent\n| project TimeGenerated, Computer, EventID, Activity'],
    CommonSecurityLog: ['Firewall logs', 'CommonSecurityLog\n| project TimeGenerated, SourceIP, DestinationIP, DeviceAction, SentBytes'],
    Syslog: ['Messages from Linux and appliances', 'Syslog\n| project TimeGenerated, Computer, ProcessName, SyslogMessage'],
  },
  items: [
    { id: '31c-click', q: 'Priya says: "I opened a link from a billing email." <b>Was the click allowed or blocked?</b>', need: ['Who', 'The link', 'Allowed or blocked'], a: 'UrlClickEvents', o: {
      EmailEvents: [['RecipientEmailAddress', 0, 0], 'It shows that the message arrived. That says nothing about a click.'],
      UrlClickEvents: [['AccountUpn', 'Url', 'ActionType'], 'The only table that proves a click. ActionType says what Safe Links did with it.'],
      EmailUrlInfo: [[0, 'Url', 0], 'It proves the link was in the message. A link in a message is not a click.'],
      DeviceNetworkEvents: [['InitiatingProcessAccountName', 'RemoteUrl', 0], 'It can show that a browser connected, but not what Safe Links decided. It also misses clicks on a phone.'] } },
    { id: '31c-zap', q: 'Some copies of the bad email are gone from the inboxes. <b>What moved them, and when?</b>', need: ['The mailbox', 'What moved it', 'When it was moved'], a: 'EmailPostDeliveryEvents', o: {
      EmailEvents: [['RecipientEmailAddress', 0, 0], 'It knows the latest location, but its Timestamp is the time of delivery, and it does not say who or what moved the message.'],
      EmailAttachmentInfo: [['RecipientEmailAddress', 0, 0], 'It describes attached files. Nothing here changes after delivery.'],
      CloudAppEvents: [['AccountDisplayName', 0, 0], 'It records what people do in their mailbox. The automatic cleanup by Defender for Office 365 is not in it.'],
      EmailPostDeliveryEvents: [['RecipientEmailAddress', 'ActionType', 'Timestamp'], '"Phish ZAP" is zero-hour auto purge, the automatic cleanup. Actions by an administrator show here too.'] } },
    { id: '31c-inbox', q: 'Mail to Priya disappears into a strange folder. <b>Who made an inbox rule, and from which address?</b>', need: ['The new rule', 'Who made it', 'From which address'], a: 'CloudAppEvents', run: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| project Timestamp, AccountDisplayName, ActionType, IPAddress', o: {
      EmailEvents: [[0, 0, 0], 'It is about messages. Making a rule is an activity in the mailbox.'],
      CloudAppEvents: [['ActionType', 'AccountDisplayName', 'IPAddress'], 'Look for New-InboxRule. Mailbox activity is app activity, even though it is about mail.'],
      SigninLogs: [[0, 'UserPrincipalName', 'IPAddress'], 'It shows who signed in and from where. What they did afterwards is not here.'],
      EmailPostDeliveryEvents: [[0, 0, 0], 'It shows messages moved by Defender or an administrator, not by a rule of the user.'] } },
    { id: '31c-ldap', q: 'A tool on a laptop may be reading the member list of Domain Admins straight from the directory. <b>Which account looked it up?</b>', need: ['Who', 'From which device', 'What they looked up'], a: 'IdentityQueryEvents', run: 'IdentityQueryEvents\n| where QueryTarget == "Domain Admins"\n| project Timestamp, AccountUpn, DeviceName, QueryType, QueryTarget', o: {
      DeviceProcessEvents: [['AccountName', 'DeviceName', 'ProcessCommandLine'], 'Tempting: net.exe shows here. But a tool that asks the directory itself starts no other program, so you would miss it.'],
      IdentityDirectoryEvents: [['AccountUpn', 'DeviceName', 0], 'It records changes. Reading a list changes nothing.'],
      IdentityQueryEvents: [['AccountUpn', 'DeviceName', 'QueryTarget'], 'Lookups, seen by the domain controller, whatever tool was used.'],
      IdentityLogonEvents: [['AccountUpn', 'DeviceName', 0], 'It shows that the account signed in, not what it asked for.'] } },
    { id: '31c-group', q: 'Someone was added to a group in Active Directory last week. <b>Who made the change?</b>', need: ['The change', 'Who made it', 'Who was added'], a: 'IdentityDirectoryEvents', run: 'IdentityDirectoryEvents\n| where ActionType has "Group"\n| project Timestamp, ActionType, AccountUpn, TargetAccountUpn', o: {
      IdentityQueryEvents: [[0, 'AccountUpn', 0], 'It records lookups. This was a change.'],
      IdentityDirectoryEvents: [['ActionType', 'AccountUpn', 'TargetAccountUpn'], 'Changes of groups, passwords, and accounts are here.'],
      DeviceLogonEvents: [[0, 'AccountName', 0], 'Sign-ins to devices only.'],
      CloudAppEvents: [[0, 'AccountDisplayName', 0], 'It covers cloud apps. This group lives in the company\'s own Active Directory.'] } },
    { id: '31c-alert', q: 'An alert says "DCSync attack". <b>Which devices and accounts is it about?</b>', need: ['The alert', 'Device', 'Account'], a: 'AlertEvidence', run: 'AlertEvidence\n| where Title startswith "DCSync"\n| project Timestamp, Title, EntityType, DeviceName, AccountUpn', o: {
      AlertInfo: [['Title', 0, 0], 'It has the title, the severity, and the technique, but no device or account column.'],
      AlertEvidence: [['Title', 'DeviceName', 'AccountUpn'], 'One row for each thing the alert is about. Join it with AlertInfo on AlertId for the rest.'],
      DeviceInfo: [[0, 'DeviceName', 'LoggedOnUsers'], 'It describes every device and knows nothing about alerts.'],
      IdentityDirectoryEvents: [[0, 'DeviceName', 'AccountUpn'], 'It may hold the event behind the alert, but not which rows the alert is about.'] } },
    { id: '31c-cve', q: 'A manager asks: "This weakness is in the news. <b>Which of our laptops still have it?</b>" You have its CVE number.', need: ['The CVE number', 'Which of our devices', 'The update that fixes it'], a: 'DeviceTvmSoftwareVulnerabilities', o: {
      DeviceTvmSoftwareVulnerabilitiesKB: [['CveId', 0, 0], 'It explains the weakness and says if exploit code exists. KB tables never name your devices.'],
      DeviceInfo: [[0, 'DeviceName', 0], 'It gives the Windows version and an exposure level, not single weaknesses.'],
      DeviceTvmSoftwareVulnerabilities: [['CveId', 'DeviceName', 'RecommendedSecurityUpdate'], 'One row for each weakness on each device. It has no Timestamp, because it is the current state.'],
      DeviceEvents: [[0, 'DeviceName', 0], 'It holds events such as antivirus detections. An unpatched program is a state, not an event.'] } },
    { id: '31c-bytes', q: 'FILE-01 may have sent files out. <b>How many bytes left through the firewall, and to which address?</b>', need: ['The source', 'The destination', 'How much was sent'], a: 'CommonSecurityLog', run: 'CommonSecurityLog\n| where SourceIP == "10.20.2.28"\n| summarize Gigabytes = round(sum(SentBytes) / 1073741824.0, 1) by SourceIP, DestinationIP', o: {
      DeviceNetworkEvents: [['DeviceName', 'RemoteIP', 0], 'It shows connections and the program behind them, but no size.'],
      CommonSecurityLog: [['SourceIP', 'DestinationIP', 'SentBytes'], 'Firewalls count bytes. This is a Sentinel table, so filter on TimeGenerated.'],
      DeviceFileEvents: [['DeviceName', 0, 'FileSize'], 'It shows files that changed on the disk. Copying one to the internet leaves no row here.'],
      Syslog: [['Computer', 0, 0], 'Free text from Linux and appliances. This firewall sends its logs in Common Event Format, which has its own table.'] } },
    { id: '31c-logon', q: 'Attackers reached the server FILE-01. <b>Which account signed in to it, and from which device?</b>', need: ['The server', 'The account', 'How, and from where'], a: 'DeviceLogonEvents', run: 'DeviceLogonEvents\n| where DeviceName startswith "file-01" and ActionType == "LogonSuccess" and Timestamp > ago(1d)\n| project Timestamp, DeviceName, AccountName, LogonType, RemoteDeviceName', o: {
      SigninLogs: [[0, 'UserPrincipalName', 'IPAddress'], 'Sign-ins to the cloud. A sign-in from one server to another does not pass through Entra ID.'],
      DeviceLogonEvents: [['DeviceName', 'AccountName', 'LogonType, RemoteDeviceName'], 'The view from the device itself, with the kind of sign-in. RemoteInteractive is Remote Desktop.'],
      IdentityLogonEvents: [['DestinationDeviceName', 'AccountUpn', 'DeviceName'], 'Close. It is the view of the directory: the destination is usually the domain controller that checked the password.'],
      DeviceInfo: [['DeviceName', 'LoggedOnUsers', 0], 'It lists who is signed in now and then. It does not say from where or how.'] } },
    { id: '31c-old', q: 'The workspace keeps its logs for a year. <b>From which countries did Priya sign in to Microsoft 365 over the last 60 days?</b>', need: ['Who', 'The country', '60 days back'], a: 'SigninLogs', run: 'SigninLogs\n| where UserPrincipalName startswith "priya"\n| summarize Signins = count() by UserPrincipalName, Location', o: {
      EntraIdSignInEvents: [['AccountUpn', 'Country', 0], 'The same activity in a Defender table. Defender data normally goes back 30 days, so half of the answer would be missing.'],
      DeviceLogonEvents: [['AccountName', 0, 0], 'Sign-ins to a device have no country, and it is a Defender table too.'],
      SigninLogs: [['UserPrincipalName', 'Location', 'Kept for a year here'], 'A Sentinel table goes back as far as the workspace keeps it. Its time column is TimeGenerated.'],
      IdentityLogonEvents: [['AccountUpn', 'Location', 0], 'It covers the directory and some online services, and it is limited to 30 days like other Defender data.'] } },
    { id: '31c-block', q: 'Antivirus stopped a file on a laptop, and no alert was raised. <b>Where is the event?</b>', need: ['The device', 'What was done', 'The file'], a: 'DeviceEvents', o: {
      AlertInfo: [[0, 0, 0], 'Not every block raises an alert, and AlertInfo has no device or file column.'],
      DeviceFileEvents: [['DeviceName', 0, 'FileName'], 'It shows that the file was created. What antivirus did with it is not here.'],
      DeviceProcessEvents: [['DeviceName', 0, 'FileName'], 'The file was stopped, so there may be no program start at all.'],
      DeviceEvents: [['DeviceName', 'ActionType', 'FileName'], 'Antivirus, exploit protection, and attack surface reduction all write here. ActionType says which.'] } },
    { id: '31c-clear', q: 'An attacker may have cleared the Windows security log on a server that sends it to Sentinel. <b>When, and who did it?</b>', need: ['The server', 'Log cleared', 'The account'], a: 'SecurityEvent', run: 'SecurityEvent\n| where EventID == 1102\n| project TimeGenerated, Computer, EventID, Activity, SubjectUserName', o: {
      SecurityEvent: [['Computer', 'EventID', 'SubjectUserName'], 'Event 1102 means the log was cleared. The copy in Sentinel is safe from the attacker.'],
      Syslog: [['Computer', 0, 0], 'Syslog is for Linux and network appliances.'],
      AlertEvidence: [['DeviceName', 0, 'AccountName'], 'Only if something raised an alert. The raw event is somewhere else.'],
      DeviceLogonEvents: [['DeviceName', 0, 'AccountName'], 'Sign-ins only.'] } },
  ],
  end: 'A wrong table seldom gives an error. It gives no rows, and that looks like good news.',
};
