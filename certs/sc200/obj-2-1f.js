// Lesson 2.1f: incidents from Microsoft Sentinel, and case management in the Defender portal.
// The incident to work is a firewall finding that no Defender product raised. Its numbers come from data.js.
import { caserun } from './fig-2-1f.js';
const C = { log: '#5b6475', rule: '#3451d1', join: '#8e4ec6', work: '#0e9f8e', bad: '#c8333b', warn: '#d4890b' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
    countRows: { q: 'SecurityIncident\n| count' },
    countNewest: { q: 'SecurityIncident\n| summarize arg_max(TimeGenerated, *) by IncidentNumber\n| count' },
  start: {
    problem: 'It is Tuesday, 08:30. An alert from last evening says that FILE-01 sent far more data than usual. No Defender product has raised it, and nobody has looked at it. The server also sends out a backup in the night of every weekday. Is this a theft or a backup? And how do you make sure that the next shift does not start from zero?',
    idea: 'An alert is a <b>question</b>, not an answer. A rule knows only one log. You compare it with what is normal, connect it with the rest of the attack, and write down what you found. Every step should leave the story clearer for the next person.',
    know: ['Tell an attack from normal work in the raw logs', 'Explain why two alerts end up in one incident or stay apart', 'Work an incident so that others can carry on', 'Choose a classification that helps the team later'],
  },
  askMap: {
    q: 'Correlation is on for a rule that finds a large upload from FILE-01. But the author forgot to tell Sentinel which column holds the server, so the alert names <b>no entity</b>. Defender has another alert about FILE-01. What can happen?',
    o: [
      ['Defender reads the server name from the title of the alert', false, 'A title is text for people. Defender compares entities, files, and times. What does this alert give it to compare?'],
      ['Sentinel raises no alert at all', false, 'The query still finds rows, so the rule still raises an alert. What is missing is something inside it.'],
      ['The two alerts stay apart, and you see half of the attack', true, 'Without an entity, the two have nothing in common that Defender could see. Also, the page of FILE-01 does not show the alert. Telling Sentinel which column is the server is called <b>entity mapping</b>.'],
    ],
  },
  askCopy: {
    q: 'Imagine a more careful thief. They send only 1 GB, at 01:42 each night, just like the backup. What would still give them away?',
    o: [
      ['Where the data goes', true, 'Time and size are easy to copy. But the stolen data must arrive at a place that the thief controls, and that is not the address of the backup. So compare several facts, and ask which of them an attacker <b>cannot</b> fake.'],
      ['The amount, because thieves always take more', false, 'This thief takes exactly as much as the backup. Which of the other columns can they not copy?'],
      ['The firewall, because it would block the thief', false, 'It let the real upload pass on Monday as well. "Allowed" means only that no rule was against it. What else does the log contain?'],
      ['Nothing would', false, 'It would be harder, but look at your first query again. By which column did you group the data?'],
    ],
  },
  example: {
    title: 'Four hundred failed sign-ins', q: 'A Sentinel rule reports <b>400 failed sign-ins in one hour</b>, for one account, at the VPN gateway. The gateway is the entrance to the office network from outside, made by another company. This case is made up.',
    rows: [
      ['All 400 come from the user\'s own company laptop, one every nine seconds.', 'The number shouts "attack". But somebody who guesses passwords seldom sits at the right laptop. An even rhythm looks like a program.', 'Look for the harmless reason: what changed just before the first failure?'],
      ['The user chose a new password five minutes earlier.', 'A program that still has the old password would do exactly this. It fits, but it is not proven yet.', 'Ask the user to update the saved password, and watch the log. The failures stop.'],
      ['The rule was right: 400 sign-ins did fail.', 'So "false positive" would be wrong, although nothing bad happened. The rule needs no repair.', 'Close it as Informational, expected activity. Write down the cause <b>and</b> how you proved it.'],
    ],
    end: 'look for the harmless reason, prove it or drop it, and leave a note that spares the next person the same hour.',
  },
  askFalse: {
    q: 'A rule reports each large upload. Every month, an administrator tests a restore, and the rule fires. The team closes it as <b>False positive</b> each time. What is the harm?',
    o: [
      ['None, because the incident is closed either way', false, 'For this one incident, yes. But others read the verdict later. What does "false positive" tell the person who looks after the rule?'],
      ['Somebody may "repair" a rule that works', true, 'The upload was large, as the rule said. So the rule works. If somebody weakens it because of these verdicts, it may miss the next theft. "Informational, expected activity" says what is true: it was real, and it was known.'],
      ['It should be True positive, because the upload was real', false, 'Half right: it was real. But a true positive counts as an attack in the reports. Which of the two questions above did you skip?'],
    ],
  },
  askEight: {
    q: 'An incident has eight alerts. You have read seven, and all of them are solved. You resolve the incident. What happens to the <b>eighth</b>?',
    o: [
      ['It stays open in the queue until somebody has read it', false, 'That would be nice. But the status belongs to the whole incident. What does that mean for the alerts inside?'],
      ['It moves to a new incident by itself', false, 'Defender does not know that you have not read it. If an alert should move, who has to do it?'],
      ['Defender refuses to resolve the incident', false, 'Nothing here requires that you have read everything. So what does the queue look like afterwards?'],
      ['It is resolved too, although nobody has looked at it', true, 'Resolving an incident or its case resolves <b>all of its active alerts</b>. The eighth leaves the queue and looks finished. So read every alert first. If one does not belong, move it to another incident.'],
    ],
  },
  recall: { id: '21f', items: [
    ['The upload from FILE-01 could have been the backup. How did you rule that out?', 'By comparing it with what is normal. The backup goes to one address at 01:42 every weekday. This upload went once, in the afternoon, to an address that was never seen before.'],
    ['Two incidents clearly belong together, but Defender has not joined them. What do you look for?', 'First, whether correlation is on for the Sentinel rule, because it is off by default. Then a reason that blocks the merge: different owners, different classifications, or one of them is closed. Remove the reason, then merge.'],
    ['Why is a planned test not a false positive?', 'The rule was right about what happened. False positive says that it was wrong, and somebody may then change a rule that works.'],
    ['When do you make a generic case?', 'When there is work but no alert: a hunt, a better rule, a request. It has an owner, tasks, and a due date, and you can link the incidents that led to it.'],
  ] },
  path: {
    title: 'How a firewall log becomes your work', rows: [
      ['Log', 'The firewall reports a connection', 'It is not a Microsoft product, so no Defender product looks at it. Sentinel collects the log.', C.log],
      ['Rule', 'An analytics rule finds something odd', 'Here: a server sent far more data than usual. The rule names the server and the address. These are its entities.', C.rule],
      ['Alert', 'Sentinel raises an alert', 'When the workspace is connected to the Defender portal, the alert goes there.', C.rule],
      ['Correlation', 'Defender looks for a connection', 'It compares entities, files, and times with all other alerts. Related alerts share one incident. Sentinel rules join in only when correlation is on for them.', C.join],
      ['Incident', 'It lands in your queue', 'You see it next to the incidents from email, identities, and devices.', C.work],
    ],
    end: 'To see only these, filter the queue by the service source <b>Microsoft Sentinel</b>.',
  },
  logs: {
    title: 'Try it: what did the server send, and where?', tasks: [
      { id: '21f-where', t: 'Where to', q: 'The alert is about FILE-01, which has the address <code>10.20.2.28</code>. <b>Add up <code>SentBytes</code> for each <code>DestinationIP</code>.</b>', s: 'CommonSecurityLog\n| where SourceIP == "10.20.2.28"\n| ', a: 'CommonSecurityLog\n| where SourceIP == "10.20.2.28"\n| summarize Sent = sum(SentBytes) by DestinationIP', hint: '<code>summarize Sent = sum(SentBytes) by DestinationIP</code>', note: 'Two addresses, and both got several gigabytes. The size alone does not tell you which one is wrong.' },
      { id: '21f-when', t: 'When', q: 'One of the two may be the nightly backup. <b>For each address, show the first time, the last time, and the number of connections.</b>', s: 'CommonSecurityLog\n| where SourceIP == "10.20.2.28"\n| summarize First = min(TimeGenerated) by DestinationIP', a: 'CommonSecurityLog\n| where SourceIP == "10.20.2.28"\n| summarize First = min(TimeGenerated), Last = max(TimeGenerated), Times = count() by DestinationIP', hint: 'Add <code>Last = max(TimeGenerated)</code> and <code>Times = count()</code>, with commas between them.', note: '192.0.2.90 gets data at 01:42 on every weekday. 203.0.113.91 appears once, on Monday from 17:34 to 17:52.' },
      { id: '21f-else', t: 'Where else', q: 'Follow the odd address into another log. <b>In <code>MicrosoftGraphActivityLogs</code>, find the calls from <code>203.0.113.91</code>, and show their number and the latest time for each <code>UserAgent</code>.</b>', s: 'MicrosoftGraphActivityLogs\n| where ', a: 'MicrosoftGraphActivityLogs\n| where IPAddress == "203.0.113.91"\n| summarize Calls = count(), Last = max(TimeGenerated) by UserAgent', hint: 'The column is <code>IPAddress</code>. Then <code>summarize Calls = count(), Last = max(TimeGenerated) by UserAgent</code>.', note: 'An app called InvoiceSync, 47 calls, the last one at 08:30 today. The thief still has a way in. The alert did not say that.' },
    ],
  },
  run: { title: 'Work this incident until it is closed' },
  which: {
    title: 'Incident case or generic case?', items: [
      { q: 'Five alerts about one stolen account arrive within an hour.', o: ['Incident case', 'Generic case', 'No case'], a: 0, why: 'Defender makes it by itself from the alerts.' },
      { q: 'A hunter wants to look for a new technique for two weeks. There is no alert.', o: ['Incident case', 'Generic case', 'Several incident cases'], a: 1, why: 'It is planned work with tasks, and nothing has been detected yet.' },
      { q: 'You need the attack story and the evidence of an attack, with verdicts.', o: ['Generic case', 'Linked objects', 'Incident case'], a: 2, why: 'Only an incident case holds alerts, evidence, and the attack story.' },
      { q: 'Management asks for a review of all rules that are too loud.', o: ['Generic case', 'Incident case', 'A tag on every incident'], a: 0, why: 'It is security work outside of a response. You can link the incidents that show the problem.' },
      { q: 'Every phishing case must record which department was hit.', o: ['A task in each case', 'A required custom field in the template', 'A comment in each case'], a: 1, why: 'A required field cannot be forgotten, and you can filter by it.' },
    ],
  },
  close: {
    title: 'How do you classify it?', buckets: ['True positive', 'Informational, expected activity', 'False positive'], items: [
      ['An outsider read mail with a stolen session', 'True positive', 'A real attack.'],
      ['The red team you hired tried passwords', 'Informational, expected activity', 'The rule was right, but the activity was planned.'],
      ['A rule took the backup address for a new one because its list was old', 'False positive', 'The alert was wrong about the facts.'],
      ['An administrator tested a restore and moved 4 GB', 'Informational, expected activity', 'It happened, and it was known work.'],
      ['Harmful software was found and removed at once', 'True positive', 'It was real, even if nothing came of it.'],
      ['A typing mistake in the query matched every device', 'False positive', 'Repair the rule.'],
    ],
  },
};
const PT = ['', 'Azure portal', 'Defender portal'], CT = ['', 'Incident case', 'Generic case'], TR = ['', 'Usual cause', 'What to do'];

export default {
  id: '2-1f', minutes: 50, widgets: { caserun },
  summary: 'Work an incident from Microsoft Sentinel from the queue to the closing note. Know what a case is, when to merge, and what closing does.',
  sections: [
    { id: 'arrive', title: 'Where these incidents come from', covers: [0], html: `
<p class="lede">Microsoft Sentinel watches the logs that Defender does not. Its alerts end up in the same queue as all others.</p>
<div data-w="steps" data-d="path"></div>
<p>An <b>alert</b> says "this looks bad". An <b>incident</b> is a group of alerts that seem to be one attack. To see that two alerts belong together, Defender needs something that both of them name, such as a server or an account.</p>
<div data-w="ask" data-d="askMap"></div>
<p><b>Entity mapping</b> in the rule tells Sentinel which column holds the account, device, or address. Without it, an alert does not show on the page of the entity.</p>
<div class="callout trap"><b>Exam trap</b> A rule finds something, but nothing shows up in the Defender portal. Check whether <b>incident creation</b> is turned off in that rule. In the Defender portal you do not even see its alerts then.</div>` },
    { id: 'read', title: 'Read the logs behind the alert', covers: [0], html: `
<p class="lede">A rule knows only what its query asks. It can tell you that a number is high, but not whether there is a good reason.</p>
<p>So look for the harmless reason first, and try to prove it. If you cannot, you have found something. Here the harmless reason could be the backup.</p>
<div data-w="kql" data-d="logs"></div>
<div data-w="ask" data-d="askCopy"></div>
<p>To investigate and update these incidents, you need the role <b>Microsoft Sentinel Responder</b>. To run a playbook that exists, add <b>Microsoft Sentinel Playbook Operator</b>. To create one, you need <b>Logic App Contributor</b>.</p>
<details class="deep"><summary>Where to look in the portal</summary><div><ul class="dense">
<li>Open the incident, then the alert, then its query and events.</li>
<li>Select a user, device, or address to open its entity page. The tab <b>Sentinel events</b> shows what Sentinel knows about it.</li></ul></div></details>` },
    { id: 'work', title: 'Work the incident', covers: [0, 1], html: `
<p class="lede">You will not be there when the next person opens this incident. What you write down is all they know.</p>
<div data-w="worked" data-d="example"></div>
<p>Now do the whole job for FILE-01. Your choices change the record.</p>
<div data-w="caserun" data-d="run"></div>
<div class="callout note"><b>Why the merge was refused</b> Defender does not join two incidents if they have different owners, if one is closed, or if they are classified differently. Remove the reason, then merge by hand. You can merge up to 5 at a time. Defender chooses which one stays. A closed incident or case cannot be merged.</div>` },
    { id: 'portal', title: 'Two portals, two sets of rules', covers: [0], html: `
<p class="lede">Sentinel leaves the Azure portal on March 31, 2027. Many older questions still describe it there.</p>
<p>One thought helps you remember the table. In the Azure portal, Sentinel works alone. In the Defender portal, it is one source among many, so Defender decides what is shown, and can also join its alerts with all the others.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Azure portal</th><th>Defender portal</th></tr></thead><tbody>
${row(PT, 'Who groups the alerts', 'The rule, and Fusion (Microsoft\'s own machine learning rule)', 'The rule, until <b>correlation</b> is turned on for it. Then Defender has the last word. Fusion is off')}
${row(PT, 'Rule with incident creation off', 'You find the alert in the logs', 'You <b>do not see</b> the alert')}
${row(PT, 'Take an alert out of an incident', 'Yes', 'Only by moving it to another incident')}
${row(PT, 'Run a playbook by hand', 'On an incident, an alert, or an entity', 'On an <b>incident</b> only')}
${row(PT, 'Tune alerts from Sentinel', 'No', '<b>Yes</b>')}
${row(PT, 'Cases', 'No', '<b>Yes</b>')}
</tbody></table></div>
<div class="callout trap"><b>Exam trap</b> Three rules used to make three incidents. Correlation was turned on for them, and now they make one. Nothing is broken: Defender found that they belong together. The grouping settings of the rules do not change that.</div>
<details class="deep"><summary>Delays, and what is kept in step</summary><div><ul class="dense">
<li>A Defender incident can take up to 5 minutes to reach Sentinel. An automation rule can start up to 10 minutes after the alert.</li>
<li>Status, owner, and closing reason are kept the same on both sides.</li>
<li>Defender may rename an incident. So an automation rule should test the name of the analytics rule or a tag, not the incident title.</li>
<li>Only alerts from the <b>primary</b> Sentinel workspace are joined with Defender alerts.</li>
<li>Sentinel rules are left out of correlation by default. You turn it on for all of them under <b>System &gt; Settings &gt; Microsoft Defender XDR &gt; Rules &gt; Incident correlation</b>, or in the incident settings of one rule. See lesson <a href="#obj-1-1a">1.1a</a>.</li></ul></div></details>` },
    { id: 'cases', title: 'Cases: the record of the work', covers: [1], html: `
<p class="lede">A case is where people keep the work: owner, status, tasks, due date, comments, and files. It replaces a separate ticket.</p>
<p>To choose between the two kinds, ask whether there is an alert. If there is, Defender has already made the incident case. If a person has an idea or a request, that person makes a generic one.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Incident case</th><th>Generic case</th></tr></thead><tbody>
${row(CT, 'Who makes it', 'Defender, from related alerts', 'A person')}
${row(CT, 'Used for', 'Responding to an attack', 'A hunt, a tuning project, a request')}
${row(CT, 'Alerts, evidence, attack story', '<b>Yes</b>', 'No, but you can <b>link</b> incidents to it')}
${row(CT, 'Tasks, comments, files, due date', 'Yes', 'Yes')}
${row(CT, 'To work with it you need', 'Security Data Manage', 'Alerts (manage), or Microsoft Sentinel Responder')}
</tbody></table></div>
<div data-w="pick" data-d="which"></div>
<p>Which case do you open first? Each incident case has a <b>priority score</b>: above 85 is top, 15 to 85 is medium, and below 15 is low. It weighs severity, the devices and people involved, and the techniques seen.</p>
<details class="deep"><summary>Templates, history, and roles</summary><div><ul class="dense">
<li>A <b>case template</b> adds your own fields, which can be <b>required</b>, your own statuses, and time limits. Such a promised time is called an SLA (service level agreement). To change templates, you need Core security settings (manage) or Microsoft Sentinel Contributor.</li>
<li>To manage the tasks in a case, you need the permission Response (manage).</li>
<li>All changes to cases are kept in the table <code>SecurityCaseEvent</code>.</li>
<li>Cases exist only in the Defender portal. The older incident page still works next to them. Microsoft's own pages disagree on whether incident cases are still in preview.</li>
<li>You can also create an incident by hand in the Defender portal, with one alert and at least one asset. This is in preview.</li></ul></div></details>` },
    { id: 'close', title: 'Close it so that it helps later', covers: [0, 1], html: `
<p class="lede">The classification is not paperwork. It decides what people and reports learn from this incident.</p>
<p>Two questions lead you to the answer. Did it really happen the way the rule says? If not, it is a <b>false positive</b>. Was it known and allowed? Then it is <b>informational, expected activity</b>. Everything else is a <b>true positive</b>.</p>
<div data-w="sorter" data-d="close"></div>
<div data-w="ask" data-d="askFalse"></div>
<div data-w="ask" data-d="askEight"></div>
<div class="callout trap"><b>Exam trap</b> Resolving an incident or its case <b>resolves all of its active alerts</b>, also those that nobody has read. If one does not belong, move it to another incident first.</div>
<h3>Count incidents, not updates</h3>
<p>The table <code>SecurityIncident</code> gets a new row for <b>every change</b>. This one incident has four:</p>
<div class="scroll"><table class="t stk"><thead><tr><th>TimeGenerated</th><th>IncidentNumber</th><th>Status</th><th>Owner</th></tr></thead><tbody>
${[['Mon 18:05', 412, 'New', ''], ['Tue 08:31', 412, 'Active', 'You'], ['Tue 09:10', 412, 'Active', 'You'], ['Tue 17:20', 412, 'Closed', 'You']].map(r => row(['', 'Number', 'Status', 'Owner'], ...r)).join('')}
</tbody></table></div>
<div class="scroll l21f-w"><table class="t stk"><thead><tr><th>You write</th><th>You count</th></tr></thead><tbody>
${row(['', 'You count'], '<div data-w="kqlcode" data-d="countRows"></div>', '4. These are updates.')}
${row(['', 'You count'], '<div data-w="kqlcode" data-d="countNewest"></div>', '<b>1</b>. arg_max keeps the newest row of each incident.')}
</tbody></table></div>
<details class="deep"><summary>Measure how fast the team is</summary><div><p>The workbook <b>Security operations efficiency</b> shows the mean time to triage and to close. By query, take the newest row of each closed incident first, then the average of <code>ClosedTime - CreatedTime</code>.</p></div></details>` },
  ],
  data,
  traps: [
    'Once correlation is on for a Sentinel rule, Defender groups its alerts. The grouping settings of the rule no longer have the last word.',
    'If incident creation is off in a rule, its alerts are not visible in the Defender portal.',
    'Two incidents with different owners are not merged. Clear one owner first.',
    'Resolving a case also resolves all its active alerts.',
    'In the Defender portal you run a playbook by hand on an incident, not on an alert or an entity.',
    'A planned test is Informational, expected activity. It is not a false positive.',
    'Rows in SecurityIncident are updates. Use arg_max before you count.',
    'Cases do not exist in the Azure portal.',
  ],
  cards: [
    ['What is the difference between an alert and an incident?', 'An alert is one finding. An incident is a group of alerts that seem to be one attack.'],
    ['Why does Sentinel see things that Defender does not?', 'It collects logs from any product, such as a firewall from another maker.'],
    ['Who groups alerts into incidents in the Defender portal?', 'The Defender correlation engine. Sentinel rules take part only after you turn correlation on for them.'],
    ['What happened to Fusion in the Defender portal?', 'It is turned off. Defender does its own correlation.'],
    ['A rule fires, but its alerts are not in the Defender portal. Why?', 'Incident creation is off in that rule.'],
    ['Name three things that stop two incidents from merging.', 'Different owners, different classifications, or one of them is closed.'],
    ['How many incidents can you merge by hand at once?', 'Up to 5.'],
    ['Merge incidents or move alerts: which is better?', 'Merge. It keeps the activity log and the notes.'],
    ['Who decides which of two merged incidents stays?', 'Defender. You cannot choose.'],
    ['What can you run a playbook on by hand in the Defender portal?', 'On an incident only.'],
    ['Which role can investigate and update Sentinel incidents?', 'Microsoft Sentinel Responder.'],
    ['Which role can run a playbook that already exists?', 'Microsoft Sentinel Playbook Operator.'],
    ['What is an incident case?', 'The record of an incident: alerts and evidence, plus owner, tasks, comments, and files.'],
    ['When do you make a generic case?', 'For security work outside of a response, such as a hunt or a tuning project.'],
    ['Can a generic case hold alerts?', 'No, but you can link incidents to it.'],
    ['What happens to the alerts when you resolve a case?', 'All active alerts are resolved too.'],
    ['Which classification fits a planned attack test?', 'Informational, expected activity.'],
    ['What does a false positive say?', 'That the alert was wrong about the facts.'],
    ['Why use arg_max on SecurityIncident?', 'The table has a row for every change. arg_max keeps the newest one of each incident.'],
    ['Which table keeps the history of cases?', 'SecurityCaseEvent'],
  ],
  quiz: [
    { q: 'Your workspace is connected to the Defender portal. A scheduled rule finds results every day, but the team never sees an alert from it in the Defender queue. What do you check first?', o: ['Whether the rule has a high severity', 'Whether incident creation is on in the rule', 'Whether the team has the Playbook Operator role', 'Whether Fusion is on'], a: 1, why: 'With incident creation off, the alerts are not visible in the Defender portal. The severity changes the order in the queue, not whether something shows up.' },
    { q: 'Two incidents name the same server and the same account within one hour. One is owned by Ana, the other by Omar. Defender has not joined them. What should you do?', o: ['Create an automation rule that joins them', 'Resolve one of them as a duplicate, with a comment', 'Clear one of the owners, then merge them', 'Change the alert grouping in both rules'], a: 2, why: 'Different owners block a merge. With that out of the way, a manual merge works. A resolved incident can no longer be merged.' },
    { q: 'Three analytics rules used to make three incidents for one attack. The team moved to the Defender portal and turned on incident correlation. Now you see one incident with three alerts. What is true?', o: ['This is expected: Defender found them related', 'Two of the rules were turned off by the change', 'The rules now share one schedule', 'Alert grouping must be set up again in each rule'], a: 0, why: 'With correlation on, Defender decides which alerts share an incident. The rules still run as before.' },
    { q: 'An analyst wants to block an outside address with a Sentinel playbook. In the Azure portal they used to start it from the address itself. How do they do it in the Defender portal?', o: ['They ask for the Logic App Contributor role', 'They run a playbook on the incident', 'They start it from the alert', 'They create a hunting bookmark and run it there'], a: 1, why: 'In the Defender portal, playbooks are started by hand on incidents only. A new role does not bring the old menu back.' },
    { q: 'A manager counts last month\'s incidents with this query, and the number is four times too high. Why?', x: 'SecurityIncident\n| where TimeGenerated > ago(30d)\n| count', o: ['Alerts are counted along with the incidents', 'Merged incidents are listed under both numbers', 'The time range is in local time', 'Every change to an incident adds a row'], a: 3, why: 'Take the newest row of each incident first, with summarize arg_max(TimeGenerated, *) by IncidentNumber.' },
    { q: 'A company you hired tests your sign-ins with a password spray. The rule works as intended. How do you classify the incident?', o: ['Informational, expected activity', 'False positive', 'True positive', 'Not set, with a comment about the test'], a: 0, why: 'The finding was correct, but the activity was planned. False positive would say that the rule got the facts wrong.' },
    { q: 'A threat hunter plans two weeks of work on a new technique. There are no alerts. They want tasks, an owner, and a due date. What do you suggest?', o: ['An incident case with an empty alert list', 'A saved query with a comment for each day', 'A generic case', 'A watchlist with one row for each task'], a: 2, why: 'Generic cases are for security work that does not come from an incident. They have tasks, owners, and due dates.' },
    { q: 'An incident case holds eight alerts. Seven are about a stolen account. One, about a USB drive on another device, does not belong. The account is safe again. What should you do before you resolve the case?', o: ['Move the USB alert to another incident', 'Lower the severity of the USB alert', 'Delete the USB alert from the case', 'Add a tag that explains the USB alert'], a: 0, why: 'Resolving the case resolves all of its active alerts. Move the one that nobody has looked at, so that it stays open. An alert always belongs to some incident, so you cannot simply delete it.' },
    { q: 'Which two choices help the next shift most when an investigation is half done? (Choose two.)', o: ['Resolve the case and reopen it tomorrow', 'Write tasks with an owner and a due date', 'Comment on what is already ruled out', 'Set the classification to False positive for now', 'Move all alerts to a new incident'], a: [1, 2], why: 'Tasks say what is left, and the comment saves others from checking the same thing again. Resolving would close the alerts.' },
    { q: 'An automation rule adds a tag to incidents with a certain title. After the move to the Defender portal it works only sometimes. What is the best repair?', o: ['Test the analytics rule name instead', 'Run the automation rule more often', 'Add every title that Defender might choose', 'Give the rule the Sentinel Contributor role'], a: 0, why: 'Defender may rename an incident when alerts are added. The name of the analytics rule stays the same.' },
    { q: 'A junior analyst must investigate Sentinel incidents, change their status, and write comments. They must not change rules. Which role fits?', o: ['Microsoft Sentinel Reader', 'Microsoft Sentinel Contributor', 'Logic App Contributor', 'Microsoft Sentinel Responder'], a: 3, why: 'Responder can work on incidents. Reader can only look, and Contributor could also change the rules.' },
    { q: 'Management wants every closed phishing case to say which department was hit, and it must not be left out. What do you set up?', o: ['A shared list that analysts fill in', 'A required custom field in the case template', 'A task that is added by hand', 'A naming rule for case titles'], a: 1, why: 'A required field in the template is asked for in every case. Everything else depends on people remembering it.' },
    { q: 'What happens to the two records when you merge two incidents in the Defender portal?', o: ['Both close, and a new incident is made', 'You choose which one stays open', 'One takes in the other\'s alerts, and Defender chooses which', 'Both stay open, with a link between them'], a: 2, why: 'No new incident is made. The contents of one move to the other, and you have no say in the direction.' },
    { q: 'A server sent 4 GB to an address. You suspect the nightly backup. Which finding is the best evidence that it was not the backup?', o: ['The connection used port 443', 'The address got data only once, in the afternoon', 'The firewall allowed the connection', 'The server has a high value for the company'], a: 1, why: 'A backup job repeats at the same time. Backups and thieves both use port 443, and both are allowed out, so these prove nothing.' },
  ],
};
