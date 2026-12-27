// Lesson 2.2a: the device timeline, and what to do with files, addresses, and accounts found on it.
// The timeline is made from the practice tables (fig-2-2a.js), so its events are the ones that the queries return.
import { devicetimeline } from './fig-2-2a.js';
const C = { proc: '#3451d1', net: '#0e9f8e', file: '#d4890b', id: '#8e4ec6', bad: '#c8333b', off: '#5b6475' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const SHA = '2d3773b71d62bb26e58b728038c52c49a2f82977bd385932333b369001348c05';

const data = {
  start: {
    problem: 'On Monday at 13:07, an alert reports a hidden PowerShell command on the laptop AP-LT-07. It is one line among more than a hundred events on this laptop. Deleting something would be easy. But where did the command come from, what has it done, and is it still only this laptop?',
    idea: 'On a computer, nothing starts by itself. A program is started by another program, and a file is written by one. So every event has a <b>cause before it</b> and <b>effects after it</b>, like footprints in snow. Find one, and you can follow them in both directions, also to the next device.',
    know: ['Follow an alert back to its cause and forward to its effects', 'Say why a normal program in an odd place is a clue', 'Choose what to search for on other devices, and why', 'Tell a harmful file from a clean one that was misused'],
  },
  example: {
    title: 'A program that nobody installed', q: 'At 15:20, an alert says that <code>sysupd.exe</code> on a sales laptop connects to a rare address. This case is made up. Read how an analyst follows the trail back.',
    rows: [
      ['The program runs, and it has no signer.', 'Delete it and close? Then I never learn <b>what put it there</b>, and that can put it back.', 'Set the timeline to the time before 15:20, and search for the file name.'],
      ['The task scheduler of Windows started it.', 'The scheduler is part of Windows, so all is fine? No, it only carries out orders. Someone made this task.', 'Search further back: which program made the task?'],
      ['PowerShell made the task, two days earlier. Word had started PowerShell.', 'Word writes letters. It has no reason to start PowerShell. And with a search of the last hour only, I would have missed this.', 'Find out which document was open in Word.'],
      ['The document came by email, one minute before Word opened it.', 'This is the start: before it, there is only a person reading mail. Now I can turn around. What went to others?', 'Take the hash of the document, the rare address, and the account, and search all devices.'],
    ],
    end: 'ask "who started this?" until the answer comes <b>from outside</b>, such as an email. Then turn around, and follow what you found to other devices.',
  },
  askBefore: {
    q: 'To save time, a colleague reads the timeline of AP-LT-07 only <b>from the alert at 13:07 on</b>. What will be missing from the report?',
    o: [
      ['The connections to the attacker', false, 'They go on every five minutes, so your colleague sees plenty of them. What happened only once, and early?'],
      ['Nothing, because earlier events raised no alert', false, 'No alert means that Defender had not decided yet. Look at your flags: how many of them are older than 13:07?'],
      ['How the attacker got in', true, 'Outlook saved the file at 13:04, and Sam opened it a minute later. The alert came only when something looked wrong enough. Without the cause, nobody removes the email or asks who else got it.'],
    ],
  },
  askParent: {
    q: 'PowerShell is a normal part of Windows. Why is it a clue when <b>Word</b> starts it?',
    o: [
      ['Word gives it administrator rights', false, 'A program that Word starts runs as the same user, with that user\'s rights. So the rights are not the point. Is starting programs part of what Word does all day?'],
      ['Word does not need it for its work', true, 'The file is clean, but the <b>combination</b> is odd. Most likely a document gave the order. This works for other pairs too: ask what the parent is for, and whether that explains the child.'],
      ['PowerShell is a tool for attackers', false, 'Then every administrator would raise an alert each morning. The program is the same in both cases. So what is different?'],
    ],
  },
  askHash: {
    q: 'A search for the hash of a harmful program finds one laptop. A colleague says: "So the attack is only on this laptop." What is the mistake?',
    o: [
      ['The attacker can go on without this program', true, 'The hash answers "where is this <b>file</b>?", not "where is the <b>attacker</b>?". With a stolen account, an attacker signs in to the next device and leaves no copy. So also search for sign-ins that came from this laptop.'],
      ['The file may have another name elsewhere', false, 'A hash is made from the content, so a new name does not hide the file. What could the attacker use that is not a file?'],
      ['The search covers only devices with an alert', false, 'Hunting covers every device that reports to Defender. The answer about the file is right. Is it the right question?'],
    ],
  },
  askPending: {
    q: 'A harmful file has the status <b>Pending approval</b>. A colleague resolves the incident to clean up the queue. What is the danger?',
    o: [
      ['The timeline of the device is deleted', false, 'Resolving changes the status of a case, not the recorded events. What else does it leave unchanged?'],
      ['The case looks finished, but the file remains', true, 'The word "Resolved" describes the case, not the device. The action waits for a person, and now nobody looks at it anymore. Approve or reject the action first, then resolve.'],
      ['Defender blocks the file, and a program may stop', false, 'That would need the action to run. What does "pending" say about it?'],
    ],
  },
  recall: { id: '22a', items: [
    ['Why do you start to read before the time of the alert?', 'The alert is a result. Its cause, such as an email or a file, came earlier and often raised no alert.'],
    ['How can a clean, signed program be part of an attack?', 'The verdict is about the file, not about its use. Look at who started it, which program was its parent, and what the command was.'],
    ['Why search for a hash, and why is that not enough?', 'The hash finds the file under any name. But an attacker can go on with a stolen account and no file, so also follow sign-ins and addresses.'],
    ['When are you done with following a trail?', 'When the way back ends at something from outside, and no search finds a new device.'],
    ['An alert names only an internal address, from two days ago. Why not isolate the device that has it now?', 'Internal addresses move from device to device. Find out first who had it at that time.'],
  ] },
  where: {
    title: 'Five places to look at a device', layout: 'chips',
    cmp: { cols: ['The question it answers', 'What you get', 'Reaches'], rows: [
      ['What happened on this one device, in order?', 'All events, without a query', 'One device'],
      ['Did it happen anywhere else?', 'Rows from your own query', 'All devices, 30 days'],
      ['How do the alerts belong together?', 'A graph of users, devices, and files', 'All products'],
      ['What is on the device right now?', 'A command line on the device', 'One device, now'],
      ['What did Windows itself write down?', 'A zip file with copies of its logs', 'One device, at that moment'],
    ] },
    items: [
      { k: 'Device timeline', color: C.proc, text: 'Go to <b>Assets &gt; Devices</b>, open the device, then <b>Timeline</b>. This lesson is about it.' },
      { k: 'Advanced hunting', color: C.net, text: 'The same events are in the Device tables. Use it when the question is "where else?".' },
      { k: 'Attack story', color: C.id, text: 'On the incident page. It shows alerts, not every event.' },
      { k: 'Live response', color: C.bad, text: 'It shows the present, not the past. See <a href="#obj-2-2b">2.2b</a>.' },
      { k: 'Investigation package', color: C.off, text: 'Evidence to read later. See <a href="#obj-2-2b">2.2b</a>.' },
    ],
  },
  order: {
    title: 'From one alert to the next device', rows: [
      ['1', 'Open the alert and note its time', 'On AP-LT-07 it is Monday, 13:07.', C.bad],
      ['2', 'Go back in the timeline', 'Which program caused the alert? What started that program? How did it get here?', C.proc],
      ['3', 'Go forward', 'What did it start, change, and connect to? Flag each event that matters.', C.net],
      ['4', 'Take the facts with you', 'Write down the file hash, the address, and the accounts.', C.file],
      ['5', 'Search all devices for them', 'Each new device goes back to step 2.', C.id],
    ], end: 'You are done when a search finds no new device.',
  },
  line: { title: 'Timeline of AP-LT-07' },
  trees: {
    title: 'What does this chain of programs mean?', pairs: [
      ['outlook.exe > winword.exe > powershell.exe', 'An attached document started a script'],
      ['services.exe > PSEXESVC.exe > cmd.exe', 'Someone runs commands from another computer'],
      ['wmiprvse.exe > powershell.exe', 'A script was started through Windows management (WMI)'],
      ['rundll32.exe reads lsass.exe memory', 'Passwords are being stolen from memory'],
      ['cmd.exe > vssadmin.exe delete shadows', 'Restore copies are deleted, often before files are locked'],
    ],
  },
  hunt: {
    title: 'Try it: from one device to all of them', tasks: [
      { id: '22a-child', t: 'Children', q: 'The timeline showed what the hidden PowerShell started. Get the same list with a query. <b>In <code>DeviceProcessEvents</code>, find programs on <code>ap-lt-07.contoso.com</code> that were started by <code>powershell.exe</code>, written in any case. Show the time and the command line.</b>', s: 'DeviceProcessEvents\n| where DeviceName == "ap-lt-07.contoso.com"\n| ', a: 'DeviceProcessEvents\n| where DeviceName == "ap-lt-07.contoso.com"\n| where InitiatingProcessFileName =~ "powershell.exe"\n| project Timestamp, ProcessCommandLine', hint: 'The parent is in <code>InitiatingProcessFileName</code>. <code>=~</code> ignores upper and lower case.', note: 'Four lookups in two minutes: my rights, the domain admins, the domain controllers, svc-backup. The last one tells you where the attacker goes next.' },
      { id: '22a-mail', t: 'Who else got it', q: 'A file has the same hash under any name. <b>In <code>EmailAttachmentInfo</code>, find every email with this <code>SHA256</code>. Show the time, the sender, and the recipient.</b>', s: `let hash = "${SHA}";\nEmailAttachmentInfo\n| `, a: `let hash = "${SHA}";\nEmailAttachmentInfo\n| where SHA256 == hash\n| project Timestamp, SenderFromAddress, RecipientEmailAddress`, hint: '<code>where SHA256 == hash</code>, then <code>project</code> the three columns.', note: 'Only Sam got it, from Priya\'s account. Nobody else needs a call, but the email must go.' },
      { id: '22a-beat', t: 'Heartbeat', q: 'Programs that wait for orders call home at a steady pace. <b>Count the connections of <code>RemoteSupport.exe</code> for each <code>RemoteIP</code>, with the first and the last time.</b>', s: 'DeviceNetworkEvents\n| where InitiatingProcessFileName == "RemoteSupport.exe"\n| ', a: 'DeviceNetworkEvents\n| where InitiatingProcessFileName == "RemoteSupport.exe"\n| summarize Times = count(), First = min(Timestamp), Last = max(Timestamp) by RemoteIP', hint: '<code>summarize Times = count(), First = min(Timestamp), Last = max(Timestamp) by RemoteIP</code>', note: '59 connections in just under five hours, one every five minutes. No person works like that.' },
    ],
  },
  pages: {
    title: 'What each entity page tells you', layout: 'chips',
    cmp: { cols: ['Read this first', 'Then ask', 'You can'], rows: [
      ['Signer, verdict, on how many devices worldwide and here', 'Which devices have it?', 'Block it, quarantine it, send it to deep analysis'],
      ['Owner, country, and who contacted it', 'Which devices talked to it?', 'Block it, hunt for it'],
      ['Registration date, verdict, emails, and clicks', 'Who selected the link?', 'Block it, report it to Microsoft'],
      ['Alerts, and devices they signed in to', 'Where else was this account used?', 'Open the full user page to act'],
      ['Alerts, exposure, and missing updates', 'What happened before the alert?', 'Isolate it and more, see 2.2b'],
      ['Sender checks, links, and attachments', 'Who else got it?', 'Delete it from all mailboxes'],
    ] },
    items: [
      { k: 'File', color: C.file, text: 'How common a file is, is called its <b>prevalence</b>. Rare in the world and new here is a warning sign. Two analysts can see different device counts, because each sees only the devices in their scope. <b>Deep analysis</b> takes only programs, such as .exe and .dll files.' },
      { k: 'IP address', color: C.net, text: 'If your devices go out through a proxy, you see the address of the proxy. <b>Network protection</b> shows the real target. Which device had an internal address at a given time is in the table <code>DeviceNetworkInfo</code>.' },
      { k: 'URL or domain', color: C.net, text: 'The page of a URL counts only that URL. The page of the <b>domain</b> adds up all URLs under exactly that name. In hunting, the clicks are in <code>UrlClickEvents</code>.' },
      { k: 'User', color: C.id, text: 'You can search from one day up to 6 months.' },
      { k: 'Device', color: C.proc, text: 'The card of signed-in users covers 30 days.' },
      { k: 'Email', color: C.off, text: 'It also shows what happened to the email after delivery.' },
    ],
  },
  judge: {
    title: 'What do you do with this piece of evidence?', buckets: ['Block it', 'Clean file, bad use', 'Not part of it', 'Need more facts'], items: [
      ['RemoteSupport.exe: unsigned, first seen today, started hidden PowerShell', 'Block it', 'Rare, new, and it did harm.'],
      ['203.0.113.80: on the threat list, called every 5 minutes', 'Block it', 'No normal program here uses it.'],
      ['net.exe: signed by Microsoft, asked for the domain admins', 'Clean file, bad use', 'Blocking a Windows tool breaks Windows. Look at who used it.'],
      ['PowerShell.exe: started hidden by RemoteSupport.exe', 'Clean file, bad use', 'The program is fine. The command was not.'],
      ['inventory.ps1: every morning at 06:10, on eight laptops', 'Not part of it', 'A known job of the IT team.'],
      ['Loads.xlsx: changed by Priya in Excel', 'Not part of it', 'Everyday work.'],
      ['A tool on two devices with no signer and no verdict', 'Need more facts', 'Send it to deep analysis first.'],
      ['10.20.3.60: in an alert, but with no device name', 'Need more facts', 'Find out which device had this address at that time.'],
    ],
  },
};
const ST = ['', 'What it means', 'What you do'], LM = ['', 'Limit'];

export default {
  id: '2-2a', minutes: 50, widgets: { devicetimeline },
  summary: 'Read the history of a device from an alert back to its cause. Then follow a file, an address, and an account to other devices.',
  sections: [
    { id: 'where', title: 'Where to look', covers: [0], html: `
<p class="lede">An alert is one footprint. The <b>device timeline</b> shows the whole trail: everything that Defender for Endpoint recorded on one device, in order.</p>
<p>That includes programs, connections, files, registry changes, sign-ins, and alerts. You read it in two directions, back to the cause and forward to the effects.</p>
<div data-w="steps" data-d="order"></div>
<p>The timeline knows one device and its past. For other questions there are other places. Choose by the question: what happened, where else, or what is there now?</p>
<div data-w="explorer" data-d="where"></div>` },
    { id: 'line', title: 'Read the timeline', covers: [0], html: `
<p class="lede">Most events are normal work. The ones that matter are linked to each other: one made or started the next.</p>
<div data-w="worked" data-d="example"></div>
<p>Now do it yourself on AP-LT-07. For each event ask who did it, and which program started it.</p>
<div data-w="devicetimeline" data-d="line"></div>
<div data-w="ask" data-d="askBefore"></div>
<div class="callout note"><b>In the real portal</b> The filters look different, but work the same way. The button <b>Hunt for related events</b> opens a ready query for what happened around the same time on that device. Known attack methods show up as extra lines in bold, called <b>techniques</b>.</div>
<div class="scroll"><table class="t stk"><thead><tr><th>Timeline</th><th>Limit</th></tr></thead><tbody>
${row(LM, 'Shown when you open it', 'The last <b>30 days</b>')}
${row(LM, 'Kept by default', '<b>90 days</b>, or longer in a connected Sentinel workspace')}
${row(LM, 'In one export', 'Up to <b>7 days</b>. For 20 days you need three exports')}
</tbody></table></div>
<details class="deep"><summary>When the timeline has a gap</summary><div><ul class="dense">
<li>If a device is short of memory or processor time, the Defender sensor goes into <b>Critical mode</b> and stops recording new events for a while. An event in the timeline says so. Look for it before you suspect an attacker.</li>
<li>Firewall events, such as a blocked connection, show up only if the audit policy <b>Audit Filtering Platform connection</b> is on.</li>
<li>To read a timeline you need Security data basics (read), and the device must be in a device group that you may see.</li></ul></div></details>` },
    { id: 'tree', title: 'Read the process tree', covers: [0], html: `
<p class="lede">The program that starts another one is its <b>parent</b>. Attackers like to use clean programs, but the parent often gives them away.</p>
<p>In a chain such as <code>outlook.exe &gt; winword.exe</code>, the program on the left started the one to its right. Do not learn chains by heart. Ask of each pair: does the first program need the second for its work?</p>
<div data-w="matcher" data-d="trees"></div>
<div data-w="ask" data-d="askParent"></div>` },
    { id: 'pivot', title: 'Follow it to other devices', covers: [0, 1], html: `
<p class="lede">Take one fact from the timeline and search for it on all devices. This is called a pivot.</p>
<p>A file name is only a label, and anyone can change it. A <b>hash</b> is a fingerprint of the content, so it stays the same under any name.</p>
<p>The timeline cannot search other devices. To find <b>every device that has a file</b>, open the page of the file, or use advanced hunting.</p>
<div data-w="kql" data-d="hunt"></div>
<div data-w="ask" data-d="askHash"></div>` },
    { id: 'entity', title: 'Entity pages', covers: [1], html: `
<p class="lede">Files, addresses, users, and devices named in an alert are <b>entities</b>. Each has its own page, and all these pages help with the same three questions.</p>
<p>Is it bad? Where else is it? Who had to do with it? The first two columns of the table show where each page answers them.</p>
<div data-w="explorer" data-d="pages"></div>` },
    { id: 'evidence', title: 'Judge the evidence', covers: [1], html: `
<p class="lede">An incident lists its evidence with a verdict. The verdict is about the thing itself. A kitchen knife is a clean object, even at the scene of a crime.</p>
<p>So ask two separate questions. Is the <b>thing</b> harmful? Then block it. Was it only <b>used</b> for harm? Then look for who used it. If you cannot answer one of them, get more facts before you act.</p>
<div data-w="sorter" data-d="judge"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>The incident shows</th><th>What it means</th><th>What you do</th></tr></thead><tbody>
${row(ST, 'Malicious', 'Defender is sure that it is harmful', 'Check that it was removed, on every device')}
${row(ST, 'Suspicious', 'It looks harmful, but there is no proof', 'Open its page and decide')}
${row(ST, 'Clean', 'The thing itself is harmless', 'Still ask who used it, and for what')}
${row(ST, 'Pending approval', 'An action waits for a person', '<b>Approve or reject</b> it, here or in the Action center under <b>Pending</b>. Until then nothing happens')}
</tbody></table></div>
<div data-w="ask" data-d="askPending"></div>
<details class="deep"><summary>Where actions are recorded: the Action center</summary><div><ul class="dense">
<li><b>Pending</b> lists what waits for approval. <b>History</b> goes back up to 6 months.</li>
<li>The column <b>Action source</b> says where an action came from, such as live response or advanced hunting.</li>
<li>Some actions can be undone from History, such as putting a file in quarantine.</li>
<li>In an incident case, evidence is under <b>Artifacts &gt; Evidence</b>. On the older incident page the tab is called <b>Evidence and response</b>.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The timeline shows 30 days at first, keeps 90, and exports 7 at a time.',
    'The timeline is about one device. For "where else?", use hunting or the file page.',
    'The alert comes after the cause. Look at the time before it.',
    'Clean is a verdict on the file, not on what the attacker did with it.',
    'A hash finds a file under any name. A file name finds only that name.',
    'A gap in the timeline can be the sensor in Critical mode, not an attacker.',
    'An internal address moves between devices. Check who had it at that time.',
    'Pending approval means that nothing has happened yet. Resolving the incident does not approve the action.',
  ],
  cards: [
    ['What does the device timeline show?', 'Everything Defender for Endpoint recorded on one device, in order.'],
    ['How many days does the timeline show at first?', '30'],
    ['How long is timeline data kept by default?', '90 days.'],
    ['How many days fit in one timeline export?', 'Up to 7.'],
    ['What are flags in the timeline for?', 'To mark the events that matter, and then show only those.'],
    ['What does Hunt for related events do?', 'It opens a query for what happened around the same time on that device.'],
    ['What is a process tree?', 'It shows which program started which.'],
    ['What are techniques in the timeline?', 'Lines that name a known attack method, from the MITRE ATT&CK list.'],
    ['What is Critical mode of the sensor?', 'The device is short of resources, and new events are not recorded for a while.'],
    ['What does outlook.exe > winword.exe > powershell.exe suggest?', 'An attached document started a script.'],
    ['What is a pivot?', 'You take one fact, such as a hash or address, and search for it everywhere.'],
    ['Why search for a hash instead of a file name?', 'The name can be changed. The hash belongs to the content.'],
    ['Which column in the Device tables holds the parent program?', 'InitiatingProcessFileName'],
    ['What is prevalence?', 'How common a file is, in your organization and worldwide.'],
    ['Why do two analysts see different device counts for one file?', 'Each sees only the devices in their own scope.'],
    ['Where do you see who selected a link?', 'On the URL page, or in UrlClickEvents.'],
    ['Your network events all show the proxy address. What helps?', 'Network protection, which shows the real target.'],
    ['What does the verdict Clean say?', 'The thing itself is harmless. It can still be misused.'],
    ['Where do you approve a waiting action?', 'In the evidence of the incident, or in the Action center under Pending.'],
    ['How far back does the Action center history go?', 'Up to 6 months.'],
  ],
  quiz: [
    { q: 'An alert at 14:05 reports a suspicious scheduled task on a laptop. You want to know how it got there. What do you do?', o: ['Delete the task, then close the alert as a true positive', 'Read the timeline before 14:05 to find what made the task', 'Read the timeline after 14:05 to see if it returns', 'Run an antivirus scan and wait for the result'], a: 1, why: 'The cause is earlier than the alert. Find the program that created the task, then its parent. Deleting the task leaves that program in place.' },
    { q: 'An auditor wants the timeline of one device for the last 20 days. How do you deliver it?', o: ['In several exports of up to 7 days', 'In one export with a custom range', 'Not at all, only 7 days are kept', 'By opening a live response session'], a: 0, why: 'One export covers at most 7 days. The data itself is kept for 90 days by default.' },
    { q: 'You found a harmful file on one laptop. Management asks which other devices have it, even under another name. What do you use?', o: ['The timeline of each device', 'A search for the file name in hunting', 'The file page, or a hunt for its hash', 'The list of installed software'], a: 2, why: 'The hash stays the same when a file is renamed. The timeline would have to be read device by device.' },
    { q: 'What does this process tree most likely show?', x: 'outlook.exe\n  winword.exe\n    powershell.exe -enc SQBFAF...', o: ['A user repaired Word', 'Word was updated in the background', 'An administrator works on the device from far away', 'A document from an email started a script'], a: 3, why: 'Word came from an attachment, and then started PowerShell with hidden text. Word has no reason to do that in normal use.' },
    { q: 'The timeline of a busy server shows nothing for two hours. What should you check first?', o: ['Whether the server was renamed', 'Whether the sensor was in Critical mode', 'Whether an attacker deleted the timeline', 'Whether the export limit was reached'], a: 1, why: 'A sensor that is short of resources stops recording, and says so in the timeline. Rule out this simple reason first.' },
    { q: 'An incident shows net.exe with the verdict Clean. The timeline shows that hidden PowerShell used it to list all domain admins. What is the right conclusion?', o: ['The verdict is wrong, so report the file', 'The activity is harmless, because the file is clean and signed', 'The file is fine, but its use belongs to the attack', 'Block net.exe on all devices'], a: 2, why: 'The verdict is about the file. Attackers like tools that are already there. Blocking one would hurt your administrators more.' },
    { q: 'The evidence list shows a harmful file with the status Pending approval. The analyst resolves the incident. What happens to the file?', o: ['It stays until someone approves the action', 'It is put in quarantine after 24 hours', 'It is removed when the incident closes', 'It is restored to its first state'], a: 0, why: 'Pending approval waits for a person. Approve it in the evidence of the incident or in the Action center.' },
    { q: 'All network events from your office show the same remote address: your proxy. You need to see the real targets. What do you turn on?', o: ['Tamper protection', 'Network protection', 'Live response', 'Selective isolation'], a: 1, why: 'Network protection sees the connection on the device itself, before it goes to the proxy.' },
    { q: 'An alert names the internal address 10.20.3.60, but no device. It happened two days ago. What is the best next step?', o: ['Block the address at the firewall', 'Isolate the device that has the address now', 'Find out which device had it at that time', 'Close the alert, since the address is internal'], a: 2, why: 'Internal addresses are handed out again. The device that has it today may be a different one.' },
    { q: 'A file page says: seen on 2 devices here, almost never seen worldwide, not signed. There is no verdict. What should you do first?', o: ['Send it to deep analysis', 'Mark it as clean, since there is no detection', 'Wait for the next antivirus update', 'Block all files that are not signed'], a: 0, why: 'Rare and unsigned is suspicious, but not proof. Deep analysis runs the file in a safe place and reports what it does.' },
    { q: 'You search the hash of a harmful file and find it on one laptop only. Later you learn that a server was also attacked. What did you miss?', o: ['The server had an older version of Windows, so it recorded nothing', 'The hash changes for each device', 'Hunting covers laptops only', 'The attacker went on with an account, without the file'], a: 3, why: 'After the first device, attackers often sign in with a stolen account. Also search for sign-ins that came from the infected device.' },
    { q: 'Two analysts open the page of the same file. One sees 12 devices, the other sees 3. What is the most likely reason?', o: ['One page shows data that is a day older', 'They may see different device groups', 'One of them uses the old portal', 'The file was removed from 9 devices'], a: 1, why: 'Counts include only the devices that a person is allowed to see.' },
    { q: 'Which two questions can the timeline of a device answer? (Choose two.)', o: ['Which program made this registry value?', 'Which other users got the same email?', 'What did the device connect to after the alert?', 'Which files are on the disk but were never used?', 'Which rule raised the most alerts this month?'], a: [0, 2], why: 'Registry changes and connections are events on the device. Emails to others and unused files are not.' },
    { q: 'You want to show a colleague only the seven events that explain an attack, out of thousands. What is the quickest way?', o: ['Export the week and delete the rest', 'Write a query for each of the events', 'Flag them, and filter by flagged events', 'Take a screenshot of each event'], a: 2, why: 'Flags are made for this. With the filter on, only the seven events are left, and you can export them.' },
  ],
};
