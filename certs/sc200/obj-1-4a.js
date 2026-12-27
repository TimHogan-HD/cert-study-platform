// Lesson 1.4a: custom detection rules in Microsoft Defender XDR. The wizard (fig-1-4a.js) runs the real query on the practice data.
const C = { q: '#3451d1', run: '#d4890b', al: '#c8333b', act: '#8e4ec6', ok: '#1a7f4b', off: '#5b6475' };

const data = {
  start: {
    problem: 'On Monday at 18:02:14, an attacker deletes the backup copies on the file server FILE-01. 46 seconds later, the first file is locked. Nobody can read an alert, think, and act in 46 seconds. How do you prepare the answer before the attack comes?',
    idea: 'You write down the question and the reaction in advance, and Defender carries them out. It does not judge: <b>it treats every match the same way, and it knows only what your query returns</b>. So the query decides everything. It must bring the columns that the reaction needs, and it must not match normal work.',
    know: ['Work out which columns a rule needs for the action you want', 'Choose how often a rule runs, and say what stops it from running continuously', 'Check a rule before it does harm, and repair the query and not the symptom', 'Find out why a rule went silent, or why it is too loud'],
  },
  askCols: {
    q: 'Your rule worked well. Then you add <code>| summarize Hits = count() by DeviceId</code>. Now its alerts no longer lead to the event. Why?',
    o: [
      ['The query finds fewer events than before', false, 'The same events are read as before. Look at what comes out: how many events stand behind one row now?'],
      ['A row now stands for many events, and names none of them', true, 'A count has no time and no event number of its own. Defender uses exactly these two to find the event. So ask for them: <code>arg_max</code> picks the newest event of each group and keeps its number.'],
      ['Alerts cannot show results that were counted', false, 'They can, and Microsoft\'s own example does it. Which columns did the result have before the change, and which does it have now?'],
      ['DeviceId is the wrong column to count by', false, 'DeviceId is right, and an isolation still works with it. What else does Defender need, to point at <b>one</b> event on that device?'],
    ],
  },
  askBack: {
    q: 'A rule runs every hour and looks back <b>4 hours</b>. It reports an account with more than 20 failed sign-ins. An attacker tries slowly, 8 times an hour. What would change if each run looked back only 1 hour?',
    o: [
      ['The rule would find it after three runs', false, 'That would be so if the rule kept a total. Each run stands alone. How many tries does one run see?'],
      ['Nothing, because the last hour has everything new', false, 'Every try is seen once, that is true. But the rule asks for more than 20 in one result. How many are in the last hour?'],
      ['The same match would be reported four times', false, 'It is the other way round: a longer look-back finds a match again, and Defender merges the doubles. What do you get in return?'],
      ['The rule would never find the attack', true, 'Each run would see 8 tries and start again from zero. Four hours hold 32, so the slow pattern shows. The price is that runs overlap and find the same events again, but Defender merges these doubles. It also sets the time range, so you need no time filter of your own.'],
    ],
  },
  askFirst: {
    q: 'Three weeks ago, the network team tested a scanning tool on one of its computers, and then removed it. Today you save a rule that isolates every device on which this tool starts. What happens to that computer?',
    o: [
      ['It is isolated, a few moments after you save', true, 'The first run goes through the past 30 days, and the action runs for every match, however old. The rule does not know that the test is over. So run the query yourself first, and look at what it would touch.'],
      ['Nothing, because the rule watches from now on', false, 'Many people expect that. But the rule has a first run. How far back does it look?'],
      ['It raises an alert, but old events cause no action', false, 'The rule makes no such difference. What did you tell it to do with <b>every</b> match?'],
      ['Nothing, because the tool is gone', false, 'The rule does not look at the computer. It looks at the log. Is the start of the tool still in there?'],
    ],
  },
  example: {
    title: 'A rule for a scanning tool', q: 'The security team wants a rule that finds a <b>network scanner</b> and isolates the device. Attackers use such tools, and so do administrators. This case is made up. Watch what happens before the rule is saved.',
    rows: [
      ['Run by hand over 30 days, the query finds 14 matches on two computers.', 'The tool is dangerous, so each match is an attack? No. The query finds <b>programs</b>, not intentions. With the action on, both computers would go offline now.', 'Leave the action off, and look at who started the tool.'],
      ['12 of them come from one account of the network team, on one computer, every Friday.', 'I could take that computer out of the scope. But then nobody would notice an attacker on it. The harmless thing is not the computer. It is <b>this account on this computer</b>.', 'Leave out exactly this combination in the query.'],
      ['Two matches are left, on a laptop in sales. Nobody there can explain them.', 'That is what the rule is for. But the result has only <code>DeviceName</code>, and the isolation is greyed out.', 'Return <code>DeviceId</code> for the action, and <code>Timestamp</code> and <code>ReportId</code> for the alert.'],
      ['The query reads one table and has no comment.', 'If this happens again, would an hour matter? A scan is often the step before the attacker moves on. Yes.', 'Choose Continuous, turn the action on, and save.'],
    ],
    end: 'run it by hand, explain every match, take out only what you can explain, and only then give the rule an action.',
  },
  askHide: {
    q: 'Your rule isolates devices. Every night, it also matches a harmless job on the file server. To get rid of the noise, a colleague hides these alerts with an <b>alert tuning rule</b>. What happens tonight?',
    o: [
      ['Nothing, because the match is now ignored', false, 'The tuning rule works on the alert. Which comes first: the match, or the alert? And what else does a match start?'],
      ['The alert is hidden, and the server stays online', false, 'The first half is right. Ask yourself who isolates the server: the alert, or the detection rule?'],
      ['The server is isolated, and no alert tells you why', true, 'The query still matches, so the action still runs. Only the alert is gone, and that makes it worse: now somebody has to guess why the server is offline. Repair the place where the mistake is made, which is the query.'],
      ['The detection rule is turned off by the tuning rule', false, 'A tuning rule cannot do that. The two know nothing of each other. So what does the detection rule go on doing?'],
    ],
  },
  recall: { id: '14a', items: [
    ['Why does the query decide which actions are possible?', 'An action knows only what the query returns. To isolate, it needs a <code>DeviceId</code>. To delete an email, it needs the message and the mailbox.'],
    ['Why do you run the query by hand before you save a rule with an action?', 'The first run goes back 30 days and acts on every match, old and harmless ones too. By hand, you see them first.'],
    ['A rule matches harmless work. Why is a change to the query better than a tuning rule or a smaller scope?', 'The query removes exactly the harmless pattern. A tuning rule only hides the alert, and the action still runs. A smaller scope also stops looking for real attacks there.'],
    ['Your query joins two tables. How often can it run, and why?', 'Every hour at best. A continuous rule tests the events of one table as they stream in, and cannot fetch a second one.'],
    ['Why is a rule with exactly 150 alerts in each run a problem?', '150 is the limit for one run. The rest of the matches is cut off, and the real attack may be among them.'],
  ] },
  chain: {
    title: 'What a custom detection does', rows: [
      ['Query', 'You save a question in KQL', 'It searches the Defender tables, such as <code>DeviceProcessEvents</code>. It can also search Sentinel tables in the analytics tier.', C.q],
      ['Run', 'Defender asks it again and again', 'Every day, every hour, or for each event as it arrives.', C.run],
      ['Alert', 'Each match becomes an alert', 'Matches with the same devices, users, and details share one alert. A run makes at most 150 alerts.', C.al],
      ['Action', 'The rule can act at once', 'Isolate the device, delete the message, or disable the user. No playbook is needed.', C.act],
      ['Incident', 'Defender puts the alert into an incident', 'Together with other alerts about the same device or user.', C.ok],
    ],
  },
  cols: {
    title: 'Which action needs which column?', pairs: [
      ['Isolate a device', 'DeviceId'],
      ['Delete an email message', 'NetworkMessageId and RecipientEmailAddress'],
      ['Quarantine a file', 'SHA1 or SHA256'],
      ['Disable a user of on-premises Active Directory', 'AccountSid'],
      ['Mark a user as compromised', 'AccountObjectId'],
    ],
  },
  fix: {
    title: 'Try it: bring the columns back', tasks: [
      { id: '14a-back', t: 'Lost columns', q: 'This query finds accounts with more than 20 failed sign-ins on one device. But <code>summarize</code> threw away the time and the event number. <b>Return the newest <code>Timestamp</code> and its <code>ReportId</code> for each device and account.</b>', s: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| summarize Tries = count() by DeviceId, AccountName\n| where Tries > 20', a: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| summarize (Timestamp, ReportId) = arg_max(Timestamp, ReportId), Tries = count() by DeviceId, AccountName\n| where Tries > 20', hint: 'After summarize, add <code>(Timestamp, ReportId) = arg_max(Timestamp, ReportId),</code>.', note: 'arg_max finds the newest event and keeps its number too. The one result is svc-scanner, a warehouse scanner with an old password. Leave it out before you make this a rule.' },
      { id: '14a-mail', t: 'Delete mail', q: 'Three phishing messages are still in an inbox. A rule should delete such messages by itself. <b>Return the time, the event number, and the two columns that the action needs.</b>', s: 'EmailEvents\n| where ThreatTypes has "Phish" and LatestDeliveryLocation == "Inbox/folder"\n| project Timestamp, Subject, SenderFromAddress', a: 'EmailEvents\n| where ThreatTypes has "Phish" and LatestDeliveryLocation == "Inbox/folder"\n| project Timestamp, ReportId, NetworkMessageId, RecipientEmailAddress', hint: 'The action needs <code>NetworkMessageId</code> and <code>RecipientEmailAddress</code>. The event number is <code>ReportId</code>.', note: 'One message can go to many people. The two columns together name one copy in one mailbox. The subject and the sender do not.' },
      { id: '14a-shadow', t: 'Your own rule', q: 'Before files are encrypted, attackers delete the backup copies that Windows keeps. <b>Find starts of <code>vssadmin.exe</code> with the word <code>delete</code> in the command. Return what an alert and an isolation need.</b>', s: 'DeviceProcessEvents\n| where ', a: 'DeviceProcessEvents\n| where FileName =~ "vssadmin.exe"\n| where ProcessCommandLine has "delete"\n| project Timestamp, DeviceId, ReportId, DeviceName, AccountName', need: ['Timestamp', 'DeviceId', 'ReportId'], hint: 'Two conditions, then <code>project Timestamp, DeviceId, ReportId</code>.', note: 'One match: FILE-01 on Monday at 18:02:14, 46 seconds before the first file was locked. Only a continuous rule has a chance here.' },
    ],
  },
  nrt: {
    id: '14a-nrt', title: 'Which queries can run continuously?', q: 'Tap every query for which the frequency <b>Continuous (NRT)</b> is possible.', cols: ['Query'], rows: [
      { c: ['<code>DeviceProcessEvents | where FileName =~ "vssadmin.exe"</code>'], hit: true, why: 'One table and simple steps.' },
      { c: ['<code>DeviceProcessEvents | join DeviceNetworkEvents on DeviceId</code>'], hit: false, why: 'No join. Every hour is the fastest choice here.' },
      { c: ['<code>UrlClickEvents | where ActionType == "ClickAllowed"</code>'], hit: true, why: 'One table, and it is on the list of supported tables.' },
      { c: ['<code>// clicks on bad links<br>UrlClickEvents | where ThreatTypes has "Phish"</code>'], hit: false, why: 'A comment is enough to block it. Delete the line and it works.' },
      { c: ['<code>EmailEvents | where LatestDeliveryLocation == "Inbox/folder"</code>'], hit: false, why: 'EmailEvents is supported, but not its two columns about the latest delivery. They change later.' },
      { c: ['<code>DeviceLogonEvents | summarize count() by DeviceId</code>'], hit: true, why: 'Counting is allowed. Microsoft\'s own example does it.' },
      { c: ['<code>union DeviceFileEvents, DeviceProcessEvents</code>'], hit: false, why: 'Two tables. Make two rules, or run every hour.' },
    ], ok: 'One table, no join or union, no comment, and only columns that do not change later.',
  },
  wizard: { title: 'Create detection rule', q: '<b>Goal:</b> find PowerShell that starts with a hidden, encoded command, on any computer. Raise an alert as fast as possible, and cut that computer off by itself. Normal work must go on.', end: 'In the portal the screens are called General, Alert settings, Incident settings (in preview), Automated actions, Scope, and Review and create.' },
  acts: {
    title: 'What you can do with a rule', layout: 'chips',
    cmp: { cols: ['What it does', 'Use it when'], rows: [
      ['Runs the rule now. The next run counts from this moment', 'You repaired a rule and want results at once'],
      ['Changes the frequency, the alert, the actions, or the scope', 'The query is right, but the reaction is not'],
      ['Opens the query in advanced hunting', 'It finds too much, or misses something'],
      ['Stops the rule and keeps it', 'You need time to repair it'],
      ['Removes the rule for good', 'Another rule has taken its place'],
    ] },
    items: [
      { k: 'Run', color: C.ok, text: 'Good to know for the exam: a rule set to every 24 hours that you run at 09:00 runs next at 09:00 the day after.' },
      { k: 'Edit', color: C.q, text: 'You need rights for <b>all</b> devices in the scope. If you lose access to one device group, you cannot edit the rule.' },
      { k: 'Modify query', color: C.q, text: 'Test the new query there first. Then save it into the rule.' },
      { k: 'Turn off', color: C.run, text: 'The alerts that it already raised stay where they are.' },
      { k: 'Delete', color: C.al, text: 'There is no undo. If you are not sure, turn the rule off.' },
    ],
  },
  health: {
    title: 'The Monday check of your rules', items: [
      { q: 'A rule isolates the kiosk computers at the gate by mistake, again and again.', o: ['Hide its alerts with an alert tuning rule', 'Turn off the rule, release the computers, repair the query', 'Set the severity to Informational until the query is repaired'], a: 1, why: 'Stop the harm first. Hiding the alert or changing its severity lets the isolation go on.' },
      { q: 'Every run of a rule ends with exactly 150 alerts.', o: ['Run it more often to spread the alerts over the day', 'Leave it, the number is stable', 'Tighten the query'], a: 2, why: '150 is the limit for one run. There are more matches that you do not see.' },
      { q: 'You repaired a daily rule at 09:00. Your manager wants to see results now.', o: ['Use Run', 'Delete the rule and create it again', 'Change the frequency to every hour'], a: 0, why: 'Run starts it at once. A new rule would lose the list of what the old one did.' },
      { q: 'Somebody changed a rule last week. You want to know who.', o: ['Open the rule and read its settings', 'Search the table CloudAppEvents', 'Look at the tab Triggered actions'], a: 1, why: 'Changes to rules are recorded there, if you use Defender for Cloud Apps. The rule page shows only how it is set now.' },
      { q: 'A rule finds the same harmless script on every laptop, each morning.', o: ['Leave the script out in the query', 'Set the scope of the rule to servers only', 'Delete the rule'], a: 0, why: 'You know the harmless pattern, so take out exactly that. A smaller scope would leave the laptops without this detection.' },
      { q: 'You get Edit on most rules, but not on one. You have the same role for all of them.', o: ['The rule was written by Microsoft', 'The rule is turned off, so it cannot be edited', 'Its scope has a device group you have no access to'], a: 2, why: 'You need access to every device in the scope of the rule.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const A = ['', 'Actions', 'Column'], F = ['', 'Looks back', 'Choose it for'], K = ['', 'Column', 'Why'], N = ['', 'What happens', 'When it fits'];

export default {
  id: '1-4a', minutes: 50,
  summary: 'Turn a hunting query into a rule that raises alerts and isolates a device by itself. Then keep your rules running, quiet, and harmless to normal work.',
  sections: [
    { id: 'what', title: 'What a custom detection is', covers: [0], html: `
<p class="lede">Hunting means that you ask a question once. A custom detection asks it for you, again and again, and reacts to the answer.</p>
<div data-w="steps" data-d="chain"></div>
<p>To make one, run the query in <b>Advanced hunting</b> and choose <b>Create detection rule</b>. You need the role <b>Security Administrator</b>, or a permission to manage security settings. For Sentinel data, you need <b>Microsoft Sentinel Contributor</b>.</p>
<div class="callout note"><b>Which kind of rule?</b> Microsoft now recommends custom detections for new rules, on Defender and Sentinel data alike. Lesson <a href="#obj-1-4b">1.4b</a> compares them with analytics rules side by side.</div>
<details class="deep"><summary>More about who may create one</summary><div><ul class="dense">
<li>The Microsoft Entra role <b>Security Administrator</b>, or the Defender permission <b>Security settings (manage)</b> or <b>Detection tuning (manage)</b>.</li>
<li><b>Security Operator</b> is enough only while role-based access is off in Defender for Endpoint. If it is on, the person also needs the permission Manage security settings.</li>
<li>For Sentinel data: <b>Microsoft Sentinel Contributor</b>.</li>
<li>In every case: access to all device groups in the scope of the rule.</li></ul></div></details>` },
    { id: 'columns', title: 'Return the right columns', covers: [0], html: `
<p class="lede">The alert and the action see nothing but the result of your query. What is not in there does not exist for them.</p>
<p>So work backwards. First ask what the rule must do, then what it must know for that.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>What the rule needs</th><th>Column</th><th>Why</th></tr></thead><tbody>
${row(K, 'When it happened', '<code>Timestamp</code>, or <code>TimeGenerated</code> for Sentinel tables', 'Sets the time of the alert')}
${row(K, 'Which event it was', '<code>DeviceId</code> and <code>ReportId</code> for device tables. <code>Timestamp</code> and <code>ReportId</code> for the others', 'Leads from the alert back to the event')}
${row(K, 'Who or what is affected', 'A device, mailbox, or account column, such as <code>DeviceId</code>, <code>RecipientEmailAddress</code>, or <code>AccountUpn</code>', 'Joins the alert with others in one incident')}
</tbody></table></div>
<p>The same thinking gives you the columns for actions. Ask: which <b>one</b> thing will be changed, and how does its own system name it? One copy of an email, for example, is one message in one mailbox. That takes two columns. A user has a security ID (SID) in Active Directory, and an object ID in the cloud.</p>
<div data-w="matcher" data-d="cols"></div>
<p><code>project</code> and <code>summarize</code> drop every column that you do not name. If an action is greyed out, look there first.</p>
<div data-w="ask" data-d="askCols"></div>
<div class="callout note"><b>Required or recommended?</b> Older study material calls these columns required. Microsoft now calls them recommended.</div>
<div data-w="kql" data-d="fix"></div>` },
    { id: 'often', title: 'How often it runs', covers: [0], html: `
<p class="lede">Ask how much damage can happen between two runs. That tells you the frequency. Defender then sets how far back each run looks.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Frequency</th><th>Looks back</th><th>Choose it for</th></tr></thead><tbody>
${row(F, 'Continuous (NRT, near real time)', 'Each event as it arrives', 'Threats where minutes count')}
${row(F, 'Every hour', '4 hours', 'Urgent, but the query needs two tables')}
${row(F, 'Every 3 hours', '12 hours', 'Less urgent signs')}
${row(F, 'Every 12 hours', '48 hours', 'Slow patterns')}
${row(F, 'Every 24 hours', '30 days', 'Rare events, daily checks')}
${row(F, 'Custom, 5 minutes to 14 days', 'You choose', 'Only rules that use nothing but Sentinel data')}
</tbody></table></div>
<p>Compare the first two columns: each run looks back further than the time since the last one.</p>
<div data-w="ask" data-d="askBack"></div>
<p>Two things follow. Do <b>not</b> filter on <code>Timestamp</code> in the query, because Defender already sets the time range. And an event that is found twice does not make two alerts.</p>
<p>Why not make every rule continuous? A continuous rule does not search a stored table. It tests events <b>while they stream in</b>. So it can use only one table and simple steps, and no column that is filled in later. One odd extra: a comment line in the query also blocks it.</p>
<div data-w="triage" data-d="nrt"></div>
<details class="deep"><summary>Tables that can run continuously</summary><div><ul class="dense">
<li><b>Defender:</b> <code>AlertEvidence</code>, <code>CloudAppEvents</code>, nearly all Device tables, the Email tables, <code>UrlClickEvents</code>, and the Identity tables for logons, queries, and the directory.</li>
<li><b>Sentinel:</b> <code>SigninLogs</code>, <code>AuditLogs</code>, <code>AzureActivity</code>, <code>OfficeActivity</code>, <code>SecurityEvent</code>, <code>CommonSecurityLog</code>, <code>AWSCloudTrail</code>, and some more.</li></ul></div></details>` },
    { id: 'wizard', title: 'Build the rule', covers: [0], html: `
<p class="lede">A wrong alert costs you a minute. A wrong isolation stops somebody's work. So a rule with an action needs more care than one without.</p>
<p>Remember also that a new rule starts with a first run over the past 30 days.</p>
<div data-w="ask" data-d="askFirst"></div>
<div data-w="worked" data-d="example"></div>
<p>Now build your own. This is a practice company, so here you may create the rule early, read what it did, and improve it.</p>
<div data-w="detect" data-d="wizard"></div>
<details class="deep"><summary>Alert text, details, and grouping</summary><div><ul class="dense">
<li>The title and the description can hold values from the result: <code>Hidden PowerShell on {{DeviceName}}</code>. Up to three columns in each.</li>
<li>Custom details show chosen columns in the alert: up to 20, and 4 KB in all. Above that, all of them are dropped.</li>
<li>A rule can carry tactics and techniques of MITRE ATT&amp;CK, a public list of attack methods.</li>
<li>Grouping alerts into one incident is in preview, and off until you turn it on. The usual window is 5 hours.</li></ul></div></details>
<h3>All actions, and what each one needs</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Target</th><th>Actions</th><th>Column in the result</th></tr></thead><tbody>
${row(A, 'Device', 'Isolate device, collect investigation package, run antivirus scan, initiate investigation, restrict app execution', '<code>DeviceId</code>')}
${row(A, 'File', 'Allow or block, quarantine', '<code>SHA1</code> or <code>SHA256</code>, also of the program that started it')}
${row(A, 'User: mark as compromised', 'Sets the user risk to High in Microsoft Entra ID', '<code>AccountObjectId</code>')}
${row(A, 'User: disable, or reset authentication', 'Stops sign-ins, or asks for a new password or sign-in', '<code>AccountSid</code>. For cloud accounts, <code>AccountObjectId</code>')}
${row(A, 'Email', 'Move to Junk, Inbox, or Deleted Items. Soft delete or hard delete', '<code>NetworkMessageId</code> and <code>RecipientEmailAddress</code>')}
${row(A, 'Protection (in preview)', 'Attack disruption, shielding', 'The affected device or user. The scope must be all devices')}
</tbody></table></div>
<p>The <b>scope</b> is all devices or chosen device groups. It does not limit a rule about mailboxes or users.</p>` },
    { id: 'manage', title: 'Run, change, and stop rules', covers: [1], html: `
<p class="lede">A rule is never finished. Programs change, and what was rare last year can be normal today.</p>
<p>You find your rules under <b>Investigation &amp; response &gt; Detection &gt; Custom detection rules</b>.</p>
<div data-w="explorer" data-d="acts"></div>
<h3>A rule went silent</h3>
<p>Silence can mean that nothing happened, or that the rule is broken. From outside, both look the same. So check the rule first, then its results:</p>
<ol class="dense">
<li>In the list, read <b>Status</b>, <b>Last run</b>, and <b>Last run status</b>.</li>
<li>Open the rule. The tab <b>Triggered alerts</b> shows when the alerts stopped.</li>
<li>Choose <b>Modify query</b>, run it in advanced hunting, and repair it.</li>
<li>Save it, then choose <b>Run</b>.</li>
<li>Look at <b>Triggered alerts</b> and <b>Triggered actions</b> again.</li></ol>
<div data-w="pick" data-d="health"></div>` },
    { id: 'quiet', title: 'Quiet a noisy rule', covers: [1], html: `
<p class="lede">There are five ways to get fewer alerts. To choose, follow the chain: query, match, action, alert. Repair it where the mistake starts.</p>
<div data-w="ask" data-d="askHide"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Your choice</th><th>What happens</th><th>When it fits</th></tr></thead><tbody>
${row(N, 'Change the query', 'The harmless events never match', 'You can describe the harmless pattern')}
${row(N, 'Alert tuning rule', 'The alert is made, then hidden or closed. <b>Actions still run</b>', 'Several rules make the same noise')}
${row(N, 'Smaller scope', 'Fewer devices are checked', 'The threat matters only for some groups')}
${row(N, 'Turn off', 'Nothing is found', 'For a short time, while you repair it')}
${row(N, 'Delete', 'Nothing is found, ever again', 'A better rule is in place')}
</tbody></table></div>
<div class="callout trap"><b>Exam trap</b> The tuning rules that Microsoft builds in never apply to custom detections. You must write your own.</div>
<details class="deep"><summary>Where the documentation disagrees</summary><div><ul class="dense">
<li>One page says that custom detections cannot group alerts. The page about creating rules describes it, in preview. This lesson follows that page.</li>
<li>One page allows one identifier for each entity, another up to four, in preview. This lesson follows the newer one.</li></ul></div></details>
<details class="deep"><summary>Rules as code, and moving from analytics rules</summary><div><ul class="dense">
<li>In preview, you can keep rules as files in GitHub or Azure DevOps and roll them out with Sentinel Repositories.</li>
<li>Rules that fit the continuous frequency show the button <b>Migrate now</b>.</li>
<li>Once a Sentinel workspace is connected, its analytics rules appear in the same list. The columns about the last run stay empty for them.</li></ul></div></details>` },
  ],
  data, widgets: { detect: (el, d) => import('./fig-1-4a.js').then(m => m.detect(el, d)) },
  traps: [
    'Isolate needs DeviceId in the result. DeviceName alone is not enough.',
    'Email actions need two columns: NetworkMessageId and RecipientEmailAddress.',
    'A join, a union, or a comment line blocks the continuous frequency.',
    'summarize drops Timestamp and ReportId. Bring them back with arg_max.',
    'A new rule runs at once on the past 30 days, and its actions run too.',
    'One run makes at most 150 alerts. A rule that always reaches 150 hides matches.',
    'Run now also moves the next planned run.',
    'An alert tuning rule hides the alert. The action of the detection still runs.',
  ],
  cards: [
    ['What is a custom detection rule?', 'A hunting query that Defender runs again and again. A match raises an alert and can start an action.'],
    ['What happens right after you save a new rule?', 'It runs at once and checks the past 30 days.'],
    ['How many alerts can one run make?', '150'],
    ['Which column does Isolate device need?', 'DeviceId'],
    ['Which columns do email actions need?', 'NetworkMessageId and RecipientEmailAddress.'],
    ['Which column does Mark user as compromised need?', 'AccountObjectId, or a similar object ID.'],
    ['Which columns tie an alert to one event in a device table?', 'DeviceId and ReportId.'],
    ['How do you keep Timestamp and ReportId in a summarize?', '(Timestamp, ReportId) = arg_max(Timestamp, ReportId)'],
    ['How far back does an hourly rule look?', '4 hours'],
    ['How far back does a daily rule look?', '30 days'],
    ['What is the fastest frequency?', 'Continuous (NRT). It checks each event as it arrives.'],
    ['What blocks the continuous frequency?', 'More than one table, a join or union, a comment, or a table or column that is not supported.'],
    ['When can you set a custom frequency, such as 5 minutes?', 'Only when the rule uses nothing but Sentinel data.'],
    ['What does the scope of a rule limit?', 'The devices it checks and acts on. Not mailboxes or users.'],
    ['How do you put a device name into the alert title?', 'Write {{DeviceName}}. Up to three columns in a title.'],
    ['Which role can create custom detections on Defender data?', 'Security Administrator, for example.'],
    ['Which role do you also need for Sentinel data?', 'Microsoft Sentinel Contributor.'],
    ['What does Run do, besides running the rule?', 'It restarts the interval from that moment.'],
    ['Where do you see who changed a rule?', 'In the CloudAppEvents table, if you use Defender for Cloud Apps.'],
    ['What is the difference between Turn off and Delete?', 'A rule that is off can be turned on again. A deleted one is gone.'],
  ],
  quiz: [
    { q: 'A rule should delete phishing messages by itself, but the email actions cannot be selected. What do you change?', x: 'EmailEvents\n| where ThreatTypes has "Phish"\n| project Timestamp, ReportId,\n    Subject, SenderFromAddress', o: ['Return NetworkMessageId and RecipientEmailAddress', 'Return SenderIPv4 and the display name of the sender', 'Change the frequency to continuous', 'Set the scope to all devices'], a: 0, why: 'The action must know which message and which mailbox. The scope is about devices and does not matter for email.' },
    { q: 'Your query joins DeviceProcessEvents with DeviceNetworkEvents. Neither table is sent to Sentinel. The rule must run as often as possible. Which frequency do you choose?', o: ['Continuous (NRT)', 'Custom, every 5 minutes', 'Every hour', 'Every 3 hours'], a: 2, why: 'A join rules out the continuous frequency. A custom frequency is only for rules that use nothing but Sentinel data.' },
    { q: 'You must isolate a device as soon as a known attack tool starts. The data is in DeviceProcessEvents and is not sent to Sentinel. The solution must not add cost. What do you create?', o: ['A scheduled analytics rule that starts a playbook', 'A near real time analytics rule', 'An alert tuning rule', 'A custom detection with the action Isolate device'], a: 3, why: 'A custom detection reads Defender tables without sending them to Sentinel, and it can isolate. The analytics rules would first need paid data in Sentinel.' },
    { q: 'You save a rule with the action Isolate device. A minute later, twelve computers are offline. Their matches are three weeks old. Why?', o: ['The frequency was set to continuous', 'A new rule first checks the past 30 days', 'The scope was set to one device group', 'The rule made more than 150 alerts'], a: 1, why: 'The first run looks at 30 days, and its actions run as well. Run the query in advanced hunting first and look at what it would hit.' },
    { q: 'This query works in advanced hunting. In the wizard, Continuous (NRT) is not offered. What is the reason?', x: '// tool used by attackers\nDeviceProcessEvents\n| where FileName =~ "procdump.exe"', o: ['The operator =~ is not supported', 'The table is not supported', 'The query has a comment', 'The query returns too many columns'], a: 2, why: 'A comment alone blocks the continuous frequency. The table and the operator are fine.' },
    { q: 'A rule groups its results with this line. Alerts no longer open the matching event. What do you add?', x: '| summarize Hits = count() by DeviceId', o: ['A sort by the number of hits', 'arg_max to return Timestamp and ReportId', 'A second rule for the events without a count', 'The device name after DeviceId'], a: 1, why: 'summarize keeps only what you name. arg_max brings back the newest time and its event number, which lead to the event.' },
    { q: 'A custom detection wrongly isolates reception computers. The query needs an hour of work to repair. What do you do first?', o: ['Turn off the rule and release the computers', 'Create an alert tuning rule that hides the alerts', 'Lower the severity of the rule to Low', 'Add the computers to the incident as evidence'], a: 0, why: 'Stop the harm before you repair the cause. Hiding alerts or lowering the severity does not stop the action.' },
    { q: 'A rule runs every 24 hours, next at 23:00. You repair it and choose Run at 09:00. When does it run after that?', o: ['At 23:00 the same day', 'At 10:00 the same day', 'At 09:00 the next day', 'Only when you choose Run again'], a: 2, why: 'Run starts the interval again from that moment, so the 23:00 run is replaced by one at 09:00.' },
    { q: 'Each run of a rule ends with 150 alerts. What does this tell you?', o: ['The rule is well tuned', 'There are probably more matches than you see', 'The first 150 devices have all been isolated', 'The rule runs too rarely'], a: 1, why: '150 is the most that one run can make. Tighten the query until the number is below the limit.' },
    { q: 'You set the scope of a rule to the device group Servers. The rule searches EmailEvents. What is the effect?', o: ['Only mail to people who sign in to these servers is checked', 'The rule cannot be saved', 'All mail is checked, because the scope covers devices only', 'Only mail sent by servers is checked'], a: 2, why: 'The scope limits device data and device actions. Rules about mailboxes and users are not affected.' },
    { q: 'You are a Security Operator. Role-based access is on in Defender for Endpoint. You cannot create a custom detection. What do you need?', o: ['The permission Manage security settings', 'The role Global Reader', 'The role Microsoft Sentinel Reader', 'Ownership of the device group'], a: 0, why: 'Security Operator is enough only while role-based access is off. The two reader roles let you look, not create.' },
    { q: 'A rule raises alerts for a harmless script of your software team, on all laptops. It must still find other scripts there. What is the best fix?', o: ['Take the laptops out of the scope', 'Turn the rule off during office hours', 'Leave this script out in the query', 'Give the rule a lower frequency'], a: 2, why: 'You remove exactly the harmless pattern. A smaller scope or fewer hours would also hide real attacks.' },
    { q: 'Which two changes would let this query run continuously? (Choose two.)', x: '// both tables\nunion DeviceFileEvents, DeviceProcessEvents\n| where FileName =~ "u.exe"', o: ['Make one rule for each table', 'Return fewer columns', 'Delete the comment', 'Add a filter for the last hour', 'Set the scope to one device group'], a: [0, 2], why: 'Continuous rules allow one table and no comment. Columns, time filters, and the scope are not what blocks this one.' },
    { q: 'An auditor asks who changed a custom detection last Thursday. Your company uses Defender for Cloud Apps. Where do you look?', o: ['The tab Triggered actions of the rule', 'The page of the rule in the wizard', 'The Action center', 'The table CloudAppEvents'], a: 3, why: 'Changes to rules are recorded in CloudAppEvents. Triggered actions and the Action center show what the rule did, not who changed it.' },
  ],
};
