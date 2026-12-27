// Lesson 1.4a: custom detection rules in Microsoft Defender XDR. The wizard (fig-1-4a.js) runs the real query on the practice data.
const C = { q: '#3451d1', run: '#d4890b', al: '#c8333b', act: '#8e4ec6', ok: '#1a7f4b', off: '#5b6475' };

const data = {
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
      { q: 'Somebody changed a rule last week. You want to know who.', o: ['Open the rule and read its settings', 'Search the table CloudAppEvents', 'Look at the tab Triggered actions'], a: 1, why: 'Changes to rules are recorded there. The rule page shows only how it is set now.' },
      { q: 'A rule finds the same harmless script on every laptop, each morning.', o: ['Leave the script out in the query', 'Set the scope of the rule to servers only', 'Delete the rule'], a: 0, why: 'You know the harmless pattern, so take out exactly that. A smaller scope would leave the laptops without this detection.' },
      { q: 'You get Edit on most rules, but not on one. You have the same role for all of them.', o: ['The rule was written by Microsoft', 'The rule is turned off, so it cannot be edited', 'Its scope has a device group you have no access to'], a: 2, why: 'You need access to every device in the scope of the rule.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const F = ['', 'Looks back', 'Choose it for'], K = ['', 'Column', 'Why'], N = ['', 'What happens', 'When it fits'];

export default {
  id: '1-4a', minutes: 45,
  summary: 'Turn a hunting query into a rule that raises alerts and isolates a device by itself. Then keep your rules running, quiet, and harmless to normal work.',
  sections: [
    { id: 'what', title: 'What a custom detection is', covers: [0], html: `
<p class="lede">A custom detection is a hunting query that Defender runs for you, with an alert and an action at the end.</p>
<div data-w="steps" data-d="chain"></div>
<div class="callout note"><b>Which kind of rule?</b> Microsoft now recommends custom detections for new rules, on Defender and Sentinel data alike. Lesson <a href="#obj-1-4b">1.4b</a> compares them with analytics rules side by side.</div>
<details class="deep"><summary>Who may create one</summary><div><ul class="dense">
<li>The Microsoft Entra role <b>Security Administrator</b>, or the Defender permission <b>Security settings (manage)</b> or <b>Detection tuning (manage)</b>.</li>
<li><b>Security Operator</b> is enough only while role-based access is off in Defender for Endpoint. If it is on, the person also needs the permission Manage security settings.</li>
<li>For Sentinel data: <b>Microsoft Sentinel Contributor</b>.</li>
<li>In every case: access to all device groups in the scope of the rule.</li></ul></div></details>` },
    { id: 'columns', title: 'Return the right columns', covers: [0], html: `
<p class="lede">The alert and the action can use only what your query returns.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>What the rule needs</th><th>Column</th><th>Why</th></tr></thead><tbody>
${row(K, 'When it happened', '<code>Timestamp</code>, or <code>TimeGenerated</code> for Sentinel tables', 'Sets the time of the alert')}
${row(K, 'Which event it was', '<code>DeviceId</code> and <code>ReportId</code> for device tables. <code>Timestamp</code> and <code>ReportId</code> for the others', 'Leads from the alert back to the event')}
${row(K, 'Who or what is affected', 'A device, mailbox, or account column, such as <code>DeviceId</code>, <code>RecipientEmailAddress</code>, or <code>AccountUpn</code>', 'Joins the alert with others in one incident')}
</tbody></table></div>
<div data-w="matcher" data-d="cols"></div>
<div class="callout trap"><b>Exam trap</b> <code>project</code> and <code>summarize</code> drop every column that you do not name. If an action is greyed out, a column is missing. Older study material calls these columns required. Microsoft now calls them recommended.</div>
<div data-w="kql" data-d="fix"></div>` },
    { id: 'often', title: 'How often it runs', covers: [0], html: `
<p class="lede">You choose the frequency. Defender then sets how far back each run looks.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Frequency</th><th>Looks back</th><th>Choose it for</th></tr></thead><tbody>
${row(F, 'Continuous (NRT, near real time)', 'Each event as it arrives', 'Threats where minutes count')}
${row(F, 'Every hour', '4 hours', 'Urgent, but the query needs two tables')}
${row(F, 'Every 3 hours', '12 hours', 'Less urgent signs')}
${row(F, 'Every 12 hours', '48 hours', 'Slow patterns')}
${row(F, 'Every 24 hours', '30 days', 'Rare events, daily checks')}
${row(F, 'Custom, 5 minutes to 14 days', 'You choose', 'Only rules that use nothing but Sentinel data')}
</tbody></table></div>
<p>The look-back is longer than the interval, so late events are not missed. Double matches are merged for you. Do not add a time filter on <code>Timestamp</code>.</p>
<div data-w="triage" data-d="nrt"></div>` },
    { id: 'wizard', title: 'Build the rule', covers: [0], html: `
<p class="lede">A rule that acts by itself can also do harm by itself. Check what the first run would touch.</p>
<div data-w="detect" data-d="wizard"></div>
<details class="deep"><summary>Alert text, details, and grouping</summary><div><ul class="dense">
<li>The title and the description can hold values from the result: <code>Hidden PowerShell on {{DeviceName}}</code>. Up to three columns in each.</li>
<li>Custom details show chosen columns in the alert: up to 20, and 4 KB in all. Above that, all of them are dropped.</li>
<li>Grouping alerts into one incident is in preview, and off until you turn it on. The usual window is 5 hours.</li>
<li>The scope covers devices only. It does not limit a rule about mailboxes or users.</li></ul></div></details>
<details class="deep"><summary>All actions a rule can take</summary><div><ul class="dense">
<li><b>Device:</b> isolate, collect an investigation package, run an antivirus scan, start an investigation, restrict which apps may run.</li>
<li><b>File:</b> allow, block, or quarantine.</li>
<li><b>User:</b> mark as compromised, disable, or reset the sign-in.</li>
<li><b>Email:</b> move to a folder, or delete so that it can or cannot be restored.</li>
<li><b>Protection (in preview):</b> attack disruption and shielding. The scope must then be all devices.</li></ul></div></details>` },
    { id: 'manage', title: 'Run, change, and stop rules', covers: [1], html: `
<p class="lede">The list of rules is under <b>Investigation &amp; response &gt; Detection &gt; Custom detection rules</b>.</p>
<div data-w="explorer" data-d="acts"></div>
<h3>A rule went silent</h3>
<ol class="dense">
<li>In the list, read <b>Status</b>, <b>Last run</b>, and <b>Last run status</b>.</li>
<li>Open the rule. The tab <b>Triggered alerts</b> shows when the alerts stopped.</li>
<li>Choose <b>Modify query</b>, run it in advanced hunting, and repair it.</li>
<li>Save it, then choose <b>Run</b>.</li>
<li>Look at <b>Triggered alerts</b> and <b>Triggered actions</b> again.</li></ol>
<div data-w="pick" data-d="health"></div>` },
    { id: 'quiet', title: 'Quiet a noisy rule', covers: [1], html: `
<p class="lede">There are five ways to get fewer alerts. Only the first makes the rule better.</p>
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
    ['Where do you see who changed a rule?', 'In the CloudAppEvents table.'],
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
    { q: 'An auditor asks who changed a custom detection last Thursday. Where do you look?', o: ['The tab Triggered actions of the rule', 'The page of the rule in the wizard', 'The Action center', 'The table CloudAppEvents'], a: 3, why: 'Changes to rules are recorded in CloudAppEvents. Triggered actions and the Action center show what the rule did, not who changed it.' },
  ],
};
