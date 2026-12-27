// Lesson 2.1g: attacks that cross products, and what Security Copilot can and cannot do in an investigation.
// The attack is the Monday of the practice data. The Copilot summary to check is made up for this lesson.
import { attackmap } from './fig-2-1g.js';
const C = { mail: '#3451d1', id: '#8e4ec6', dev: '#d4890b', srv: '#c8333b', ok: '#0e9f8e', off: '#5b6475' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
  hunt: {
    title: 'Try it: collect the pieces', tasks: [
      { id: '21g-list', t: 'The alerts', q: '<code>AlertInfo</code> has one row for each alert. <b>List the alerts since December 14 with their time, title, and product (<code>ServiceSource</code>), oldest first.</b>', s: 'AlertInfo\n| where Timestamp > datetime(2026-12-14)\n| ', a: 'AlertInfo\n| where Timestamp > datetime(2026-12-14)\n| project Timestamp, Title, ServiceSource\n| sort by Timestamp asc', hint: '<code>project Timestamp, Title, ServiceSource</code>, then <code>sort by Timestamp asc</code>.', note: 'Eight alerts from five products in ten hours. No single product saw the whole attack.' },
      { id: '21g-who', t: 'Who is in them', q: '<code>AlertEvidence</code> says what each alert is about: one row for each user, device, file, or address. <b>For each <code>AccountName</code>, count the different alerts and the different products.</b> Use only rows about users.', s: 'AlertEvidence\n| where EntityType == "User"\n| summarize Alerts = dcount(AlertId) by AccountName', a: 'AlertEvidence\n| where EntityType == "User"\n| summarize Alerts = dcount(AlertId), Products = dcount(ServiceSource) by AccountName', hint: 'Add <code>Products = dcount(ServiceSource)</code>, with a comma.', note: 'Three accounts. An account that several products complain about is a thread to pull. One of the four alerts of svc-backup is from December 9: keep that in mind.' },
      { id: '21g-hops', t: 'The jumps', q: 'Servers were reached with Remote Desktop. <b>In <code>DeviceLogonEvents</code>, find the <code>RemoteInteractive</code> sign-ins of <code>svc-backup</code>. Show the time, the device it came from (<code>RemoteDeviceName</code>), and the device it reached.</b>', s: 'DeviceLogonEvents\n| where AccountName == "svc-backup"\n| ', a: 'DeviceLogonEvents\n| where AccountName == "svc-backup"\n| where LogonType == "RemoteInteractive"\n| project Timestamp, RemoteDeviceName, DeviceName', hint: '<code>where LogonType == "RemoteInteractive"</code>, then <code>project Timestamp, RemoteDeviceName, DeviceName</code>.', note: 'From AP-LT-07 to JUMP-02, and from there to FILE-01. Neither jump raised an alert.' },
    ],
  },
  map: { title: 'Rebuild the attack of Monday' },
  gap: {
    title: 'Check it: find the missing step in the logs', tasks: [
      { id: '21g-gap', t: 'The email', q: 'What did Sam get from inside the company on Monday or later? <b>In <code>EmailEvents</code>, find emails to <code>sam.ortiz@contoso.com</code> since December 14 with the direction <code>Intra-org</code> and at least one attachment. Show the time, the sender, and the subject.</b>', s: 'EmailEvents\n| where Timestamp > datetime(2026-12-14)\n| where RecipientEmailAddress == "sam.ortiz@contoso.com"\n| ', a: 'EmailEvents\n| where Timestamp > datetime(2026-12-14)\n| where RecipientEmailAddress == "sam.ortiz@contoso.com"\n| where EmailDirection == "Intra-org" and AttachmentCount > 0\n| project Timestamp, SenderFromAddress, Subject', need: ['SenderFromAddress', 'Subject'], hint: '<code>where EmailDirection == "Intra-org" and AttachmentCount > 0</code>. Intra-org means from inside to inside.', note: 'One email, from Priya\'s account at 13:02. Three minutes later the program ran on AP-LT-07.' },
    ],
  },
  lateral: {
    title: 'Ways to move on inside a company', layout: 'chips',
    cmp: { cols: ['What you see', 'Best table', 'Seen by'], rows: [
      ['A server is reached from an odd device or by an odd account', 'DeviceLogonEvents', 'Defender for Endpoint'],
      ['Tickets or password hashes are used on another computer', 'IdentityLogonEvents', 'Defender for Identity'],
      ['An internal email with a link or file that the sender never wrote', 'EmailEvents, direction Intra-org', 'Defender for Office 365'],
      ['A script is started on many virtual machines from Azure', 'CloudAuditEvents', 'Defender for Cloud'],
      ['An app that slept for months starts to make calls', 'CloudAppEvents', 'Defender for Cloud Apps'],
    ] },
    items: [
      { k: 'Remote sign-in', color: C.dev, text: 'Remote Desktop shows as <code>RemoteInteractive</code>, file shares as <code>Network</code>. Ask: does this account normally go from here to there?' },
      { k: 'Stolen tickets', color: C.id, text: 'In pass-the-ticket the thief takes a Kerberos ticket, the proof of sign-in in Active Directory, and uses it elsewhere. No password is needed.' },
      { k: 'Internal phishing', color: C.mail, text: 'People trust a colleague. That is how the attack got from Priya to Sam.' },
      { k: 'Cloud commands', color: C.srv, text: 'With enough rights in Azure, the thief never signs in to the machine itself.' },
      { k: 'Old apps', color: C.off, text: 'An app keeps its rights when people forget about it.' },
    ],
  },
  order: {
    title: 'Ransomware is spreading: put the work in order', steps: ['Find out which accounts and devices are involved', 'Disconnect the backups to protect them', 'Isolate the device that spreads it, and leave it on', 'Lock the stolen accounts and end their sessions', 'Remove what the attacker left behind', 'Restore from a clean backup'],
    notes: ['You cannot stop what you have not found.', 'Attackers go for the backups, because then you must pay.', 'Switching it off destroys what is in its memory.', 'Otherwise the attack goes on from another device.', 'Programs, scheduled tasks, new accounts, app approvals.', 'Last, or the restored files get locked again.'],
  },
  copilot: {
    title: 'Three ways to work with AI in the Defender portal', layout: 'chips',
    cmp: { cols: ['Starts when', 'Example', 'Changes things?'], rows: [
      ['You open a page or select a button', 'Incident summary, script analysis', 'Only if you select the action'],
      ['You ask a question', '"Which users are in this incident?"', 'It shows a plan, and you approve or reject it'],
      ['Something happens, on a schedule, or always', 'Security Alert Triage Agent', 'Yes. It can close false positives by itself'],
    ] },
    items: [
      { k: 'Built-in skills', color: C.ok, text: 'The incident summary covers up to 100 alerts. <b>Guided response</b> suggests steps in four groups: triage, containment, investigation, and remediation.' },
      { k: 'Defender Chat', color: C.mail, text: 'In preview. It works with what you may see, as you.' },
      { k: 'Agents', color: C.id, text: 'An agent does a job from start to end, under its own identity. You check its work, not each step.' },
    ],
  },
  check: {
    id: '21g-check', title: 'Check the AI summary against the logs', q: 'This practice summary has eight statements. The right side shows what the logs say. <b>Tap the statements that are wrong or go too far.</b>', cols: ['The summary says', 'The logs say'], rows: [
      { c: ['The session of priya.nair was used from another country.', 'SigninLogs: 08:34, address 203.0.113.45, NL, high risk'], hit: false, why: 'Correct.' },
      { c: ['Priya Nair ran RemoteSupport.exe on AP-LT-07.', 'DeviceProcessEvents: AP-LT-07, account sam.ortiz'], hit: true, why: 'It is Priya\'s laptop, but Sam was signed in. The owner of a device is not always its user.' },
      { c: ['The thief made a rule that moves mail with the word "bank".', 'CloudAppEvents: New-InboxRule, 08:50, same address'], hit: false, why: 'Correct.' },
      { c: ['The attack began on December 9 with PowerShell on FILE-01.', 'DeviceProcessEvents: the same command every weekday at 01:30, started by BackupAgent.exe'], hit: true, why: 'That is the backup. The same account appears in the attack, so it was mixed in.' },
      { c: ['svc-backup copied password data from DC-01.', 'IdentityDirectoryEvents: 17:25, Directory Services replication, from JUMP-02'], hit: false, why: 'Correct. This is what the DCSync alert means.' },
      { c: ['All malicious emails were removed, so no mailbox is at risk.', 'EmailEvents: 14 delivered, 3 still in the inbox'], hit: true, why: 'Three were missed. "All" and "no" are words to check first.' },
      { c: ['Data left the company from FILE-01.', 'CommonSecurityLog: 3.9 GB to 203.0.113.91, 17:34 to 17:52'], hit: false, why: 'Correct.' },
      { c: ['The password of Priya was changed, so the attacker has no access.', 'MicrosoftGraphActivityLogs: Invoice Sync still reads mail on Tuesday, 08:30'], hit: true, why: 'The app does not need the password. Never accept "contained" without looking.' },
    ],
    ok: 'Four errors, and each sounded reasonable: wrong person, wrong start, "all", and "contained". These are good places to look in any summary.',
  },
  agent: {
    title: 'You look after the triage agent', items: [
      { q: 'The agent keeps calling mail from your benefits provider phishing.', o: ['Turn on a rule that resolves all reported mail', 'Correct it and give feedback that teaches the agent', 'Give the agent the Global Administrator role, so it can check'], a: 1, why: 'Specific feedback changes how it judges. A rule that resolves everything also hides real attacks.' },
      { q: 'The agent does nothing with reported emails.', o: ['Check for a tuning rule that resolves them first', 'Restart the agent each morning', 'Wait until it has learned enough'], a: 0, why: 'It ignores alerts that are already resolved. A built-in tuning rule does exactly that, and must be off.' },
      { q: 'In guided response, the button Isolate device is gray.', o: ['Copilot has run out of capacity', 'The incident is too old', 'You lack the permission'], a: 2, why: 'Copilot cannot do more than you may. Ask someone who has the right.' },
      { q: 'An alert has the detection source Security Copilot, and you know of no rule for it.', o: ['Close it as a test', 'Investigate it like any alert', 'Look for a deleted analytics rule'], a: 1, why: 'The Dynamic Threat Detection Agent looks for attacks that rules missed, and raises its own alerts.' },
      { q: 'You changed the verdict of the agent. Will it do better next time?', o: ['Yes, every change teaches it', 'Yes, after 90 days', 'Only if you choose to use it as feedback'], a: 2, why: 'You must choose to teach the agent with it, then evaluate the feedback and save it.' },
    ],
  },
};
const AG = ['', 'What it does', 'It starts', 'Status'], TL = ['', 'Use it to'];

export default {
  id: '2-1g', minutes: 50, widgets: { attackmap },
  summary: 'Join alerts from different products into one story and find the step that nobody was warned about. Use Security Copilot, and know what to check in its answers.',
  sections: [
    { id: 'pieces', title: 'One attack, many products', covers: [1], html: `
<p class="lede">A <b>multistage</b> attack has several steps. A <b>multi-domain</b> attack crosses areas: email, identities, devices, servers.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Email</th><th>Identity</th><th>Device</th><th>Server and cloud</th></tr></thead><tbody>
${row(['', 'Email', 'Identity', 'Device', 'Server and cloud'], 'Who sees it', 'Defender for Office 365', 'Entra ID, Defender for Identity', 'Defender for Endpoint', 'Defender for Endpoint, Defender for Cloud')}
${row(['', 'Email', 'Identity', 'Device', 'Server and cloud'], 'What it cannot see', 'What the user does after the click', 'Which program asked', 'How the file got there', 'Who is behind the account')}
</tbody></table></div>
<p>Each product sees its own part. You put the parts together, and two tables help: alerts, and what they are about.</p>
<div data-w="kql" data-d="hunt"></div>` },
    { id: 'map', title: 'Rebuild the attack', covers: [1], html: `
<p class="lede">Order the alerts, find what connects them, then look for the place where nothing does.</p>
<div data-w="attackmap" data-d="map"></div>
<div class="callout trap"><b>Exam trap</b> The time of an alert is when a product <b>decided</b>. The event can be much earlier. Sort your story by the events.</div>
<div data-w="kql" data-d="gap"></div>
<div class="callout note"><b>Why two incidents?</b> Defender joins alerts that share users, devices, files, or addresses close in time. Between Priya's mailbox and Sam's PowerShell there was nothing to share. Once you know the link, merge the two yourself (<a href="#obj-2-1f">2.1f</a>).</div>` },
    { id: 'move', title: 'Lateral movement', covers: [1], html: `
<p class="lede">Moving from one computer or account to the next is called lateral movement. It often uses normal tools, so it raises few alerts.</p>
<div data-w="explorer" data-d="lateral"></div>
<h3>Help on the incident page</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Tool</th><th>Use it to</th></tr></thead><tbody>
${row(TL, 'Attack story and graph', 'Play back the alerts in order and see which users and devices they share')}
${row(TL, 'Blast radius', 'See where the attacker <b>could go next</b> from here. It shows up to 8 paths')}
${row(TL, 'Go hunt', 'Open a ready query about a user, device, or address')}
${row(TL, 'Recommended correlations', 'See incidents that may belong to this one, without merging them')}
</tbody></table></div>
<details class="deep"><summary>What blast radius needs</summary><div><ul class="dense">
<li>It needs the Microsoft Sentinel data lake and the permission Exposure management (read).</li>
<li>It follows a path for up to 7 steps. Older material calls the feature Attack path analysis.</li></ul></div></details>` },
    { id: 'stop', title: 'Stop it in the right order', covers: [1], html: `
<p class="lede">Stop the spread before you clean up. Go for the source, not for the place where it is loudest.</p>
<div data-w="order" data-d="order"></div>
<div class="callout trap"><b>Exam trap</b> Isolating Priya's laptop does not end a session that was stolen and is used in another country. For that, <b>revoke the sessions</b> of the account.</div>
<p>The buttons for devices, and what each one cuts off, are in <a href="#obj-2-2b">2.2b</a>.</p>` },
    { id: 'copilot', title: 'Security Copilot in an investigation', covers: [0], html: `
<p class="lede">Security Copilot is Microsoft's AI assistant for security work. It is fast at reading and summing up. You stay responsible for the decision.</p>
<div data-w="explorer" data-d="copilot"></div>
<div data-w="triage" data-d="check"></div>
<div class="callout note"><b>A good habit</b> Before you isolate or disable anything, open the row behind the statement. Check <b>who</b>, <b>when</b>, and words like "all", "none", and "contained".</div>
<details class="deep"><summary>What you need, and how it is paid for</summary><div><ul class="dense">
<li>Your organization pays for capacity in Security Compute Units (SCUs). Closing the Copilot pane does not save any.</li>
<li>An incident summary is kept for a week and shown again at no cost if the incident has hardly changed.</li>
<li>In the separate Security Copilot portal, put the word <b>Defender</b> in your question, so that the right skill answers.</li>
<li>Your organization can upload its own guidelines for guided response.</li></ul></div></details>` },
    { id: 'agents', title: 'Agents: AI that does a whole job', covers: [0], html: `
<p class="lede">An agent works by itself, all day. Someone must set it up, limit it, and read what it decided.</p>
<div class="scroll"><table class="t stk"><thead><tr>${AG.map(x => `<th>${x || 'Agent'}</th>`).join('')}</tr></thead><tbody>
${row(AG, 'Security Alert Triage Agent', 'Sorts alerts, says why, and closes false positives', 'With each new alert that it supports', 'Email is released. Identity and cloud are in preview')}
${row(AG, 'Threat Intelligence Briefing Agent', 'Writes a report about threats to your company', 'On a schedule, or by hand', 'Released')}
${row(AG, 'Threat Hunting Assistant', 'Hunts with you in plain language and shows the query', 'When you ask', 'Released')}
${row(AG, 'Dynamic Threat Detection Agent', 'Looks for attacks that rules missed, and raises alerts', 'Always on, nothing to set up', 'Preview')}
</tbody></table></div>
<div data-w="pick" data-d="agent"></div>
<details class="deep"><summary>Set up the Security Alert Triage Agent</summary><div><ul class="dense">
<li>Older material calls it the Phishing Triage Agent. It is the same agent.</li>
<li>For email it needs Defender for Office 365 Plan 2 and SCUs. Setting it up needs the Security Administrator role.</li>
<li>Give it its own agent identity, with only the permissions it needs. People who watch it need the same permissions or more.</li>
<li>Turn off the tuning rule <b>Auto-Resolve - Email reported by user as malware or phish</b>. Otherwise the alerts are closed before the agent sees them.</li>
<li>Its alerts get the tag <b>Agent</b>. Read its true positives first, then a sample of what it closed.</li>
<li>To see its reasons, open the task in the incident, then <b>View agent activity</b>. Feedback works for email alerts only.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The time of an alert is not the time of the event. Order the story by events.',
    'A step without an alert is still a step. Look for it in the raw tables.',
    'A shared account is a hint, not proof. svc-backup also runs harmless jobs.',
    'Isolating the laptop does not end a stolen cloud session. Revoke the sessions.',
    'Isolate the device that spreads first, and do not switch it off.',
    'A gray button in guided response means that you lack the permission.',
    'Changing a verdict does not teach the triage agent. You must choose to use it as feedback.',
    'The Dynamic Threat Detection Agent needs no setup and no identity from you.',
  ],
  cards: [
    ['What is a multi-domain attack?', 'One that crosses areas, such as email, identities, devices, and servers.'],
    ['What is lateral movement?', 'Going from one computer or account to the next.'],
    ['Which table has one row for each alert?', 'AlertInfo'],
    ['Which table lists the users, devices, and files of an alert?', 'AlertEvidence'],
    ['Which column joins AlertInfo and AlertEvidence?', 'AlertId'],
    ['Why can an alert have a later time than the event?', 'It shows when the product decided, not when it happened.'],
    ['What does Defender use to join alerts?', 'Shared users, devices, files, and addresses, the time, and known sequences of attack steps.'],
    ['What is EmailDirection Intra-org?', 'Email from inside the organization to inside.'],
    ['How does Remote Desktop show in DeviceLogonEvents?', 'LogonType is RemoteInteractive.'],
    ['What does blast radius show?', 'Where the attacker could go next from a device or account.'],
    ['Ransomware spreads. Which device do you isolate first?', 'The one that spreads it.'],
    ['Why leave an infected device switched on?', 'Its memory holds evidence that is lost without power.'],
    ['What is Security Copilot?', 'Microsoft\'s AI assistant for security work.'],
    ['What are the four groups of guided response?', 'Triage, containment, investigation, and remediation.'],
    ['How many alerts can an incident summary cover?', 'Up to 100.'],
    ['What are SCUs?', 'Security Compute Units, the capacity that you pay for to run Security Copilot.'],
    ['What does the Security Alert Triage Agent do with false positives?', 'It resolves them by itself. True positives stay open for you.'],
    ['Why must the Auto-Resolve tuning rule for reported email be off?', 'The agent ignores alerts that are already resolved.'],
    ['Which agent raises its own alerts and needs no setup?', 'The Dynamic Threat Detection Agent.'],
    ['What do you do before you act on an AI answer?', 'Open the evidence behind it, and check who and when.'],
  ],
  quiz: [
    { q: 'An alert from 08:42 says that harmful emails were removed after delivery. Another from 08:33 says that a user clicked the link. What came first?', o: ['The click, because its alert is older', 'The delivery of the emails', 'Both happened at the same time', 'The removal of the emails'], a: 1, why: 'The emails had to arrive before anyone could click. The alert from 08:42 is about their removal, and alert times show when a product decided.' },
    { q: 'You want to know which users, devices, and files belong to an alert. Which table do you query?', o: ['AlertInfo', 'IdentityLogonEvents', 'AlertEvidence', 'DeviceInfo'], a: 2, why: 'AlertEvidence has a row for each user, device, file, or address. AlertInfo has the title and severity.' },
    { q: 'One incident is about a stolen mailbox. Another, an hour later, is about a harmful program on a laptop of a different user. They share no user, device, or address. Where do you look for the link?', o: ['In the severity of the two incidents', 'In EmailEvents, for mail between the two users', 'In the software list of the laptop', 'In the sign-in logs of every administrator that week'], a: 1, why: 'A stolen mailbox is often used to send harmful files to colleagues. Such mail comes from inside, so it may raise no alert.' },
    { q: 'This query returns one row. What does it show?', x: 'DeviceLogonEvents\n| where AccountName == "svc-backup"\n| where LogonType ==\n    "RemoteInteractive"', o: ['The account opened a file share', 'The nightly backup job started', 'The account failed to sign in', 'The account was used over Remote Desktop'], a: 3, why: 'RemoteInteractive is a Remote Desktop session. A service account that runs jobs should never have one.' },
    { q: 'Ransomware is locking files on FILE-01. The commands come from JUMP-02 with a stolen account. What do you do first?', o: ['Delete the ransom note on FILE-01', 'Isolate JUMP-02 and lock the account', 'Switch off every server', 'Restore FILE-01 from the last backup'], a: 1, why: 'Stop the source. Restoring now would only give the attacker new files to lock, and switching servers off loses evidence in memory.' },
    { q: 'You isolated the laptop of a user whose session cookie was stolen. An hour later there is new activity in the mailbox from another country. Why?', o: ['Isolation takes up to 24 hours', 'The laptop was isolated with Selective isolation', 'The thief uses the session elsewhere, not the laptop', 'Defender for Office 365 is not licensed'], a: 2, why: 'The stolen session works from any computer. Revoke the sessions of the account and reset the password.' },
    { q: 'An analyst wants to know which servers an attacker could reach next from a compromised account. Which feature answers that?', o: ['Blast radius', 'Incident summary', 'Device timeline', 'Similar incidents'], a: 0, why: 'Blast radius shows possible paths from here. A timeline shows only what already happened.' },
    { q: 'The Copilot summary of an incident says that a user ran a harmful program. You are about to disable that user. What should you do first?', o: ['Ask Copilot to repeat the summary', 'Open the process event and check the account', 'Check how many SCUs are left', 'Export the summary as a file for your records'], a: 1, why: 'Look at the evidence itself. The program may have run on that person\'s laptop under another account. Asking again gives you another summary, not proof.' },
    { q: 'The Security Alert Triage Agent is set up and has capacity, but it never touches emails that users report. Which is the most likely cause?', o: ['The agent works only at night', 'Reported emails are always low severity', 'Users must send reports to the agent directly', 'A tuning rule already resolves these alerts'], a: 3, why: 'The agent ignores resolved alerts. Turn off the built-in Auto-Resolve rule for reported email, and any rule like it.' },
    { q: 'The triage agent calls a harmless newsletter phishing. You want it to judge such mail better in the future. What do you do?', o: ['Correct the verdict, and use your reason to teach the agent', 'Correct the verdict only', 'Create a rule that resolves all user reports', 'Give the agent access to all mailboxes'], a: 0, why: 'A changed verdict alone does not teach it. You have to choose to use the feedback for that.' },
    { q: 'In guided response, a junior analyst sees the button Isolate device, but it is gray. What does that mean?', o: ['The device is already isolated', 'Copilot is not sure enough', 'The analyst does not have the permission', 'The organization has used all its capacity'], a: 2, why: 'Copilot works within the rights of the person who uses it. The suggestion is shown, but someone with the right must do it.' },
    { q: 'Which of these agents can you use without setting anything up?', o: ['Dynamic Threat Detection Agent', 'Security Alert Triage Agent', 'Threat Intelligence Briefing Agent', 'None, every agent needs its own identity first'], a: 0, why: 'It runs in the background and raises alerts with the detection source Security Copilot. The other two must be set up.' },
    { q: 'You must give the triage agent an account to work with. Which two choices are right? (Choose two.)', o: ['Give it Global Administrator, so that nothing is blocked', 'Use an agent identity', 'Give it only the permissions that its job needs', 'Let it share the account of the security team', 'Use the account of the person who set it up, for clear records'], a: [1, 2], why: 'An identity of its own shows what the agent did, and few permissions limit the damage of an error.' },
    { q: 'svc-backup has four alerts this week. Three belong to an attack. The fourth is encoded PowerShell on FILE-01, started by the backup program, the same each night. What do you do with it?', o: ['Keep it in: the account is the same', 'Leave it out of the attack story, and note why', 'Close all four alerts together as false positives', 'Take it as the start of the attack'], a: 1, why: 'A shared account is not enough. The program that started it, the time, and the repetition show that this is the backup job.' },
  ],
};
