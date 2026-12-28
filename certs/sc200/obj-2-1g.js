// Lesson 2.1g: attacks that cross products, and what Security Copilot can and cannot do in an investigation.
// The attack is the Monday of the practice data. The Copilot summary to check is made up for this lesson.
import { attackmap } from './fig-2-1g.js';
const C = { mail: '#3451d1', id: '#8e4ec6', dev: '#d4890b', srv: '#c8333b', ok: '#0e9f8e', off: '#5b6475' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
  start: {
    problem: 'Monday evening. Eight alerts have come in since the morning, from five products. They name an accountant, a help desk technician, and a backup account. One attack or several? And what happened in between, without any alert?',
    idea: 'Each step of an attack uses something that the step before it delivered: a password, a device, a trusted name. So neighboring steps usually <b>share a name or an address</b>.',
    points: ['<b>Follow</b> these links from step to step.', '<b>A link is missing?</b> Look for the missing step in the logs.', '<b>An alert or an AI summary</b> is only a reading of those logs.'],
    know: ['Connect alerts from different products, and say what proves each link', 'Find a step that raised no alert', 'Put the response in order, and give the reason for the order', 'Check an AI summary against the evidence before you act on it'],
  },
  askSee: {
    q: 'Defender for Office 365 reports that a user opened a harmful link. After that, it reports nothing. What does this tell you about the next hour?',
    o: [
      ['Nothing happened, or there would be another alert', false, 'This product watches email and links. If someone now signs in with a stolen password, is that an email or a link?'],
      ['The attack was stopped at the link', false, 'The alert says that the link was opened. It does not say what followed. Whose job is it to see what the account does next?'],
      ['Little: the next step belongs to another product', true, 'A product records only its own area. Silence can mean "nothing happened" or "I cannot see that". So look at the next area: the sign-ins of this user.'],
    ],
  },
  example: {
    title: 'Two alerts in one department', q: 'At 10:55, a harmful program runs on HR-LT-03, the laptop of Nina Costa. At 11:40, a strange scheduled task appears on the server HR-FS-02. Do they belong together? This case is made up.',
    rows: [
      ['The laptop and the server both belong to the HR department.', ['So it is one attack? A department is <b>not evidence</b>.', 'To get from the laptop to the server, an attacker usually needs an account that works on both'], 'Look up which account made the task.'],
      ['The account <code>adm-files</code> made the task. Nina\'s name is not in this alert.', ['Another user, so another case? Too fast.', 'One name does not have to run through all the steps', 'Was <code>adm-files</code> ever on Nina\'s laptop?'], 'Search the sign-ins of <code>adm-files</code> for the whole day.'],
      [['It signed in twice:', '<b>11:05</b> to the laptop, to help Nina', '<b>11:32</b> to the server, <b>from the laptop</b>'], ['Are these normal work?', '<b>11:05:</b> yes, but the harmful program was already running and could steal the password', '<b>11:32:</b> no. An administrator has no reason to go on to a server from Nina\'s laptop'], ['Treat <code>adm-files</code> as stolen.', 'Add the sign-in at 11:32 to the story, although it raised no alert']],
      ['Another alert names <code>adm-files</code>: a script at 07:00, the same every morning.', 'The same account, so it belongs to the attack? At 07:00 the password was not stolen yet.', 'Leave it out, and write down why.'],
    ],
    end: 'ask what the attacker <b>needed</b> for this step, and find where it came from. A shared name counts only if the time and the behavior fit, too.',
  },
  askMerge: {
    q: 'Defender may show this Monday as <b>two incidents</b>: one about Priya\'s mailbox, one about Sam and the servers. Why does it not join them by itself?',
    o: [
      ['The alerts of the two parts name nothing in common', true, 'Defender joins alerts that share such things, close in time. The email at 13:02 raised no alert. You found it, so you can merge the two yourself (<a href="#obj-2-1f">2.1f</a>).'],
      ['Two different attackers are at work', false, 'You have just found the email that leads from Priya to Sam. What does it lack, that Defender would need?'],
      ['The alerts have different severities, so they cannot be joined', false, 'Severity says how bad an alert is, not what it belongs to. What did you compare when you connected the cards?'],
    ],
  },
  askQuiet: {
    q: 'At 16:10, the attacker went from AP-LT-07 to JUMP-02 with Remote Desktop. Why did this raise <b>no alert</b>?',
    o: [
      ['JUMP-02 does not send its sign-ins to Defender', false, 'Your query found this sign-in in <code>DeviceLogonEvents</code>. So it was recorded. Why did nobody call it harmful?'],
      ['A correct password and a normal tool look normal', true, 'Administrators use Remote Desktop all day. Only the <b>path</b> is odd: a backup account that starts from a laptop in accounts payable. To see that, compare with the days before.'],
      ['Defender never raises alerts about sign-ins at all', false, 'It does, for example about a stolen session on this same morning. What was missing here that would make a sign-in look wrong?'],
    ],
  },
  askLaptop: {
    q: 'Suppose you had isolated Priya\'s laptop at 09:00. At 09:26, Priya\'s account still agrees to a new app. How is that possible?',
    o: [
      ['Isolation needs a few hours to start', false, 'Even with perfect isolation, this would happen. From which address did the thief use the account?'],
      ['The laptop should have been switched off instead', false, 'That would change nothing for the thief, and you would lose the memory of the laptop. Which computer is the thief using?'],
      ['Someone in the office unlocked the laptop', false, 'An isolated laptop reaches nothing but Defender, also with a person in front of it. Must this action come from the laptop at all?'],
      ['The stolen session runs on another computer', true, 'A session is proof that somebody has signed in. Whoever holds a copy can use it anywhere. So act where the session is accepted: <b>revoke the sessions</b> of the account.'],
    ],
  },
  askTwice: {
    q: 'You doubt one statement in a Copilot summary. A colleague asks Copilot again and gets the same statement. Is it now confirmed?',
    o: [
      ['Yes, two answers agree', false, 'Where do both answers come from? If two people copy the same wrong note, they agree too.'],
      ['No, only the row in the log confirms it', true, 'The second answer is not a second source. Open the event and check <b>who</b> and <b>when</b>. Otherwise a wrong name can cost an innocent person their account.'],
      ['Yes, if it names an exact time and device', false, 'Details make a statement sound sure. In the list above, a wrong statement named the correct laptop. What was wrong with it?'],
    ],
  },
  recall: { id: '21g', items: [
    ['Why do steps of an attack usually share a name or an address?', 'Because each step uses what the step before it delivered, such as an account or a device.'],
    ['Two incidents share nothing, but you suspect one attack. What do you do?', ['Ask what the second part needed to begin.', 'Look for that in the raw tables, just before it began', 'For a program on a laptop, look for the email or download that brought it']],
    ['Why does lateral movement raise so few alerts?', 'It uses correct passwords and normal tools. Only the path is unusual, so you compare it with the habits of the account.'],
    ['Why do you isolate the device that spreads ransomware before you clean up, and restore last?', 'As long as the source works, it locks more files, also the ones that you have just restored.'],
    ['How do you use an AI summary safely?', ['As a list of claims.', 'Before you act on one, open the row behind it and check who and when', 'Look twice at words like "all" and "contained"']],
  ] },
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
      { k: 'Built-in skills', color: C.ok, facts: [['Incident summary', 'Covers up to 100 alerts'], ['Guided response', 'Suggests steps in four groups: triage, containment, investigation, and remediation']], text: 'Copilot can also explain scripts and files, sum up a device or an identity, write an incident report, and help with KQL.' },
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
  id: '2-1g', minutes: 55, widgets: { attackmap },
  summary: 'Join alerts from different products into one story and find the step that nobody was warned about. Use Security Copilot, and know what to check in its answers.',
  sections: [
    { id: 'pieces', title: 'One attack, many products', covers: [1], html: `
<p class="lede">Think of a building with four cameras. A thief walks past all of them, but no camera shows the whole walk. Security products are such cameras.</p>
<ul><li><b>Multistage:</b> an attack with several steps.</li>
<li><b>Multi-domain:</b> it also crosses areas, such as email, identities, and devices.</li>
<li><b>In the table, read the second row first.</b> What one product cannot see is where you must ask the next one.</li></ul>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Email</th><th>Identity</th><th>Device</th><th>Server and cloud</th></tr></thead><tbody>
${row(['', 'Email', 'Identity', 'Device', 'Server and cloud'], 'Who sees it', 'Defender for Office 365', 'Entra ID, Defender for Identity', 'Defender for Endpoint', 'Defender for Endpoint, Defender for Cloud')}
${row(['', 'Email', 'Identity', 'Device', 'Server and cloud'], 'What it cannot see', 'What the user does after the click', 'Which program asked', 'How the file got there', 'Who is behind the account')}
</tbody></table></div>
<div data-w="ask" data-d="askSee"></div>
<p>To see the whole walk, put the parts in one list. Two tables help:</p>
<ul><li>One has the <b>alerts</b>.</li><li>The other has the <b>users, devices, and addresses</b> in them. It gives you the links.</li></ul>
<div data-w="kql" data-d="hunt"></div>` },
    { id: 'map', title: 'Rebuild the attack', covers: [1], html: `
<p class="lede">Do not ask "do these alerts look alike?". Ask "what did the attacker need for this step, and where did it come from?".</p>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Rebuild Monday. An alert shows when a product <b>decided</b>, and the event can be much earlier. So sort by what happened.</p>
<div data-w="attackmap" data-d="map"></div>
<div data-w="kql" data-d="gap"></div>
<div data-w="ask" data-d="askMerge"></div>
<div class="callout note"><b>What joins alerts</b> Defender compares:<ul>
<li>shared users, devices, files, and addresses,</li>
<li>how close in time they are, and</li>
<li>known sequences of attack steps.</li></ul>
If none of these fits, merge the incidents by hand.</div>` },
    { id: 'move', title: 'Lateral movement', covers: [1], html: `
<p class="lede">The first computer is rarely the one the attacker wants. Going from one computer or account to the next is called lateral movement.</p>
<div data-w="ask" data-d="askQuiet"></div>
<p>To find the next step, ask what the attacker holds right now. That tells you which table to open:</p>
<ul><li>A <b>password</b> leads to sign-ins.</li><li>A <b>mailbox</b> leads to emails.</li><li><b>Rights in Azure</b> lead to cloud commands.</li></ul>
<div data-w="explorer" data-d="lateral"></div>
<h3>Help on the incident page</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Tool</th><th>Use it to</th></tr></thead><tbody>
${row(TL, 'Attack story and graph', 'Play back the alerts in order and see which users and devices they share')}
${row(TL, 'Evidence and response', 'See the verdict on each file, address, and process (malicious, suspicious, or clean), and approve pending actions')}
${row(TL, 'Similar incidents', 'See how earlier incidents of this kind were closed')}
${row(TL, 'Blast radius', 'See where the attacker <b>could go next</b> from here. It shows up to 8 paths')}
${row(TL, 'Go hunt', 'Open a ready query about a user, device, or address')}
${row(TL, 'Recommended correlations', 'See incidents that may belong to this one, without merging them')}
</tbody></table></div>
<details class="deep"><summary>What blast radius needs</summary><div><ul class="dense">
<li>It needs the Microsoft Sentinel data lake, set up before September 23, 2026, and the permission Exposure management (read).</li>
<li>It follows a path for up to 7 steps. Older material calls the feature Attack path analysis.</li></ul></div></details>` },
    { id: 'stop', title: 'Stop it in the right order', covers: [1], html: `
<p class="lede">Go for the source, not for where the damage shows. What you clean while the source still works gets dirty again. Two questions give you the order:</p>
<ul><li><b>What can you not get back later?</b> Protect that early.</li>
<li><b>What would the attacker undo?</b> Do that only when the attacker is out.</li></ul>
<div data-w="order" data-d="order"></div>
<div data-w="ask" data-d="askLaptop"></div>
<div class="callout trap"><b>Exam trap</b> Isolating a laptop does not end a session that was stolen and is used elsewhere. For that, <b>revoke the sessions</b> of the account.</div>
<p>The buttons for devices, and what each one cuts off, are in <a href="#obj-2-2b">2.2b</a>.</p>` },
    { id: 'copilot', title: 'Security Copilot in an investigation', covers: [0], html: `
<p class="lede">Security Copilot is Microsoft's AI assistant for security work. It reads faster than you, but it can mix up people, times, and causes. So you decide.</p>
<ul><li><b>Three forms:</b> they differ in who starts the work.</li>
<li><b>The less you are involved,</b> the more you must check afterward.</li></ul>
<div data-w="explorer" data-d="copilot"></div>
<p><b>Your turn.</b> Check a summary. For each statement, ask:</p>
<ul><li>Does the log name the same person, the same time, and the same cause?</li>
<li>Does it say "all" or "no"? Such words claim the most, so they need the most proof.</li></ul>
<div data-w="triage" data-d="check"></div>
<div data-w="ask" data-d="askTwice"></div>
<ul><li><b>Capacity:</b> Copilot and its agents run on paid capacity, counted in <b>Security Compute Units (SCUs)</b>.</li>
<li><b>Access:</b> you need access to a Security Copilot workspace that has some.</li></ul>
<details class="deep"><summary>Capacity, prompts, and your own guidelines</summary><div><ul class="dense">
<li>Closing the Copilot pane does not save any capacity.</li>
<li>An incident summary is kept for a week and shown again at no cost if the incident has hardly changed.</li>
<li>In the separate Security Copilot portal, put the word <b>Defender</b> in your question, so that the right skill answers.</li>
<li>Your organization can upload its own guidelines for guided response.</li></ul></div></details>` },
    { id: 'agents', title: 'Agents: AI that does a whole job', covers: [0], html: `
<p class="lede">Treat an agent like a new colleague: give it only the rights its job needs, read a sample of its work, and correct it with reasons.</p>
<div class="scroll"><table class="t stk"><thead><tr>${AG.map(x => `<th>${x || 'Agent'}</th>`).join('')}</tr></thead><tbody>
${row(AG, 'Security Alert Triage Agent', 'Sorts alerts, says why, and closes false positives', 'With each new alert that it supports', 'Email is released. Identity and cloud are in preview')}
${row(AG, 'Threat Intelligence Briefing Agent', 'Writes a report about threats to your company', 'On a schedule, or by hand', 'Released')}
${row(AG, 'Threat Hunting Assistant', 'Hunts with you in plain language and shows the query', 'When you ask', 'Released')}
${row(AG, 'Security Analyst Agent', 'Analyzes large amounts of Defender and Sentinel data, without code', 'When you ask', 'Preview')}
${row(AG, 'Dynamic Threat Detection Agent', 'Looks for attacks that rules missed, and raises alerts', 'Always on, nothing to set up', 'Preview')}
${row(AG, 'Triage agents in Microsoft Purview', 'Sort alerts from data loss prevention and insider risk management', 'After an administrator turns them on', 'Preview')}
</tbody></table></div>
<div data-w="pick" data-d="agent"></div>
<div class="callout trap"><b>Exam trap</b> The triage agent ignores alerts that are already resolved. If it does nothing with reported email, turn off the tuning rule <b>Auto-Resolve - Email reported by user as malware or phish</b>.</div>
<div class="callout trap"><b>Exam trap</b> Changing a verdict does <b>not</b> teach the agent. Choose to use it as feedback, evaluate it, and save. This works for email alerts only.</div>
<ul><li><b>An action in guided response is gray:</b> Copilot has no more rights than you, so your own permission is missing.</li>
<li><b>To set up the triage agent,</b> you need the <b>Security Administrator</b> role.</li>
<li><b>Alerts from the Dynamic Threat Detection Agent</b> have the detection source <b>Security Copilot</b>.</li></ul>
<details class="deep"><summary>Set up the Security Alert Triage Agent</summary><div><ul class="dense">
<li>Older material calls it the Phishing Triage Agent. It is the same agent.</li>
<li>You find agents in the Defender portal under <b>Content management &gt; Security Store</b>.</li>
<li><b>Needed for email alerts:</b> Defender for Office 365 Plan 2, and SCUs.</li>
<li><b>Also needed for identity alerts:</b> Entra ID P2, Defender for Identity, and Defender for Cloud Apps.</li>
<li><b>Also needed for cloud alerts:</b> Defender for Containers.</li>
<li>Give it its own agent identity, with only the permissions it needs. People who watch it need the same permissions or more.</li>
<li>Its alerts get the tag <b>Agent</b>. Read its true positives first, then a sample of what it closed.</li>
<li>To see its reasons, open the task in the incident, then <b>View agent activity</b>.</li></ul></div></details>` },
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
