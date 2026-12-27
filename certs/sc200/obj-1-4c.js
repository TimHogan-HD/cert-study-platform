// Lesson 1.4c: coverage of MITRE ATT&CK, and anomalies in Microsoft Sentinel. Alert counts come from the practice data in data.js.
const C = { ia: '#3451d1', ex: '#d4890b', pe: '#0e9f8e', ca: '#8e4ec6', im: '#c8333b', off: '#5b6475' };

const data = {
  story: {
    title: 'Monday at Contoso Freight, in ATT&CK words', rows: [
      ['08:31', 'Initial Access: Phishing (T1566)', 'Priya follows a link in a message about bank details.', C.ia],
      ['08:34', 'Initial Access: Valid Accounts (T1078)', 'The attacker signs in as Priya from another country.', C.ia],
      ['08:50', 'Defense Evasion: Hide Artifacts (T1564)', 'A new inbox rule moves mail about the bank out of sight.', C.pe],
      ['13:05', 'Execution: Command and Scripting Interpreter (T1059)', 'A file on the laptop AP-LT-07 starts a hidden PowerShell.', C.ex],
      ['16:10', 'Lateral Movement: Remote Services (T1021)', 'The attacker opens a remote desktop on the server JUMP-02.', C.ca],
      ['18:02', 'Impact: Inhibit System Recovery (T1490)', 'The backup copies on FILE-01 are deleted. A minute later the files are locked.', C.im],
    ],
    end: 'The words before the colon are <b>tactics</b>: what the attacker wants. The words after it are <b>techniques</b>: how it is done. Each technique has a number that starts with T.',
  },
  views: {
    title: 'Four views of the same grid', layout: 'chips',
    cmp: { cols: ['What it counts', 'The question it answers'], rows: [
      ['Scheduled and NRT rules that are turned on', 'What do we watch today?'],
      ['Also rules that you have, but do not use', 'What could we watch with what we have?'],
      ['Only the techniques of one kind of attack', 'Are we ready for ransomware?'],
      ['Rules and data that Microsoft suggests', 'What should we do next?'],
    ] },
    items: [
      { k: 'Active rules', color: C.ia, text: 'The view you see first. A rule counts only if it is turned on and has a technique.' },
      { k: 'Simulated rules', color: C.ca, text: 'Adds the detections that are available and not set up. It shows what is <b>possible</b>. It protects nobody.' },
      { k: 'Threat scenario', color: C.ex, text: 'A switch in the Defender portal: <b>View MITRE by threat scenario</b>. Choose the kind of attack from the list.' },
      { k: 'SOC optimization', color: C.pe, text: 'Another page in Sentinel, with cards that you can work through. A security operations center (SOC) uses it to choose its next steps.' },
    ],
  },
  matrix: { title: 'Close the gaps at Contoso Freight', end: 'This is a small part of the real grid, which has far more techniques. The page counts <b>your Sentinel rules</b>. Alerts that Defender products raise by themselves are not in these numbers.' },
  read: {
    title: 'What does the grid tell you?', items: [
      { q: 'Your own rule runs every hour and finds things. Its technique is still at zero.', o: ['Wait for the first incident of the rule', 'Add the technique to the rule', 'Create the rule again from a template'], a: 1, why: 'The page reads the technique from the rule. You set it on the first screen of the rule, General.' },
      { q: 'You move ten scheduled rules to custom detections. The grid now shows less.', o: ['Turn on the ten old rules again, and keep both kinds running', 'The attackers have changed their methods', 'Explain it: the page does not count custom detections yet'], a: 2, why: 'You detect the same as before, or more. Running each rule twice only makes double alerts.' },
      { q: 'A technique has two active rules. Both read a firewall log that stopped arriving in June.', o: ['It is not protected: repair the connector', 'It is well covered: two active rules are enough', 'It needs a third rule from a template'], a: 0, why: 'The page counts rules, not results. A rule with no data is silent.' },
      { q: 'With simulated rules, nearly the whole grid has color. A manager is happy.', o: ['Report that the coverage is nearly complete', 'Say that these rules do not run yet', 'Turn on every template in one go'], a: 1, why: 'Simulated means available. Turning on everything at once brings noise. Start with the threats that matter to you.' },
    ],
  },
  proof: {
    title: 'Try it: what did the alerts of the week show?', tasks: [
      { id: '14c-tac', t: 'Tactics', q: 'Each alert has a tactic in the column <code>Category</code>. <b>Count the alerts for each tactic.</b>', s: 'AlertInfo\n| ', a: 'AlertInfo\n| summarize Alerts = count() by Category', hint: '<code>summarize count() by Category</code>', note: 'Credential Access leads with 3 alerts. There is none for Lateral Movement, although the attacker used remote desktop twice.' },
      { id: '14c-tec', t: 'Techniques', q: 'One alert can have several techniques, so <code>AttackTechniques</code> holds a list. The second line makes one row for each. <b>Count the alerts for each technique.</b>', s: 'AlertInfo\n| mv-expand Technique = todynamic(AttackTechniques) to typeof(string)\n| ', a: 'AlertInfo\n| mv-expand Technique = todynamic(AttackTechniques) to typeof(string)\n| summarize Alerts = count() by Technique', hint: 'Now that each row has one technique: <code>summarize Alerts = count() by Technique</code>.', note: 'Seven techniques. T1021, Remote Services, is not among them. That is the gap you closed above.' },
      { id: '14c-beat', t: 'A steady beat', q: 'Malware often calls home at regular times. This is called beaconing. A first sign: an outside address that <b>only one</b> device talks to, many times. <b>Finish the query, so that only addresses with one device are left.</b>', s: 'CommonSecurityLog\n| where DeviceAction == "accept"\n| summarize Connections = count(), Devices = dcount(SourceIP) by DestinationIP\n| ', a: 'CommonSecurityLog\n| where DeviceAction == "accept"\n| summarize Connections = count(), Devices = dcount(SourceIP) by DestinationIP\n| where Devices == 1', hint: 'The column Devices holds the number of devices.', note: 'Three addresses. 203.0.113.80 stands out: 20 connections from one laptop on a single afternoon, about 15 minutes apart. Look at 203.0.113.91 too: it took about 4 GB from the file server. An anomaly rule does this kind of search for you.' },
    ],
  },
  tune: {
    title: 'Tune the beaconing rule',
    q: 'This rule looks for connections at regular times. It finds the attack on AP-LT-07, but also four normal connections. <b>Make it find the attack only, and keep a detection running all the time.</b>',
    end: '<b>Flighting</b> is the test mode. Results are written, but marked as a test. The devices and scores here are invented. The steps and the refusals are those of the real rule.',
  },
  which: {
    title: 'Anomalies: what do you do?', items: [
      { q: 'A manager wants an incident for every anomaly.', o: ['Turn on incident creation in the settings of each anomaly rule', 'Write a scheduled rule that joins anomalies with a second sign', 'Set all the anomaly rules to Production mode'], a: 1, why: 'Anomaly rules write rows, not alerts. One anomaly alone is a weak sign, so join it with something else about the same account.' },
      { q: 'User and entity behavior analytics is on, but its anomalies do not appear.', o: ['Turn on Detect Anomalies for the workspace', 'Duplicate each of the behavior rules', 'Lower the threshold of the scheduled rules'], a: 0, why: 'There are two switches. The second one is in the settings of the workspace.' },
      { q: 'You want to know why one anomaly was raised.', o: ['Read InvestigationPriority in the same row', 'Read the General tab of the rule', 'Read AnomalyReasons in the same row'], a: 2, why: 'AnomalyReasons explains this one result. InvestigationPriority belongs to another table.' },
      { q: 'You want a second tuned copy of the same rule, for servers only.', o: ['Not possible: change the copy you have', 'Duplicate the first copy again', 'Duplicate the original with a new name'], a: 0, why: 'Each anomaly rule can have one copy. Trying to make another one fails.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const U = ['', 'Behavior analytics (UEBA)', 'Machine learning rules'], S = ['', 'Investigation priority', 'Anomaly score'];

export default {
  id: '1-4c', minutes: 45,
  summary: 'Read the ATT&CK grid in Microsoft Sentinel, and find the gap that matters for a given threat. Tune an anomaly rule safely, by testing a copy next to the original.',
  sections: [
    { id: 'words', title: 'Tactics and techniques', covers: [0], html: `
<p class="lede">MITRE ATT&amp;CK is a public list of what attackers want and how they get it.</p>
<div data-w="steps" data-d="story"></div>
<p>If each rule says which technique it finds, you can put all your rules on one grid. Then you see what nobody watches.</p>` },
    { id: 'views', title: 'The coverage page', covers: [0], html: `
<p class="lede">Sentinel draws this grid for you. Each cell shows how many rules watch a technique.</p>
<div data-w="explorer" data-d="views"></div>
<div class="callout trap"><b>Exam trap</b> A colored cell means "a rule exists". It does not mean that the rule works, or that its logs arrive.</div>
<details class="deep"><summary>Where to find it, and who may see it</summary><div><ul class="dense">
<li>In the Defender portal: <b>Microsoft Sentinel &gt; Threat management &gt; MITRE ATT&amp;CK</b>. In the newer menu: <b>Threat intelligence &gt; MITRE ATT&amp;CK</b>. The page is in preview.</li>
<li>Select a technique to see its rules and hunting queries, and how many of the recommended detections you use.</li>
<li>To look, you need the Microsoft Sentinel Reader role. To turn on or change rules, Microsoft Sentinel Contributor.</li>
<li>The page follows version 18 of ATT&amp;CK.</li>
<li>The technique of a rule is copied to its alerts, and from there to the incident.</li></ul></div></details>` },
    { id: 'gap', title: 'Find the gap that matters', covers: [0], html: `
<p class="lede">Do not try to fill the whole grid. Start with one threat, and close its empty cells.</p>
<div data-w="coverage" data-d="matrix"></div>
<div data-w="pick" data-d="read"></div>` },
    { id: 'proof', title: 'Compare with real alerts', covers: [0], html: `
<p class="lede">The grid shows what you planned to find. Your alerts show what you did find.</p>
<div data-w="kql" data-d="proof"></div>` },
    { id: 'anom', title: 'What an anomaly is', covers: [1], html: `
<p class="lede">An anomaly is something unusual. It is a hint, not proof of an attack.</p>
<p>Sentinel first learns what is normal. Then it writes what is not into the table <code>Anomalies</code>. <b>It raises no alert.</b></p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Behavior analytics (UEBA)</th><th>Machine learning rules</th></tr></thead><tbody>
${row(U, 'The question', '<b>Who</b> acts in an unusual way?', '<b>What</b> activity is unusual?')}
${row(U, 'Learns from', 'The past of this user, of similar users, and of the whole company', 'A training time, usually 7 to 21 days')}
${row(U, 'Example', 'An unusual sign-in, or a right that was given', 'Password guessing, beaconing, very large downloads')}
${row(U, 'You can change', 'Only on or off', 'The threshold and other values, in a copy')}
${row(U, 'At the start', 'Off. You turn it on', 'On')}
${row(U, 'After January 1, 2027', 'Goes on', 'Deprecated')}
</tbody></table></div>
<div class="callout note"><b>A change in January 2027</b> Microsoft says that all machine learning anomalies are deprecated on January 1, 2027. The exam outline of January 19 still lists anomalies. So learn how to tune these rules for the exam, and expect behavior analytics at work.</div>
<h3>Two scores that look alike</h3>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Investigation priority</th><th>Anomaly score</th></tr></thead><tbody>
${row(S, 'Range', '<b>0 to 10</b>', '<b>0 to 1</b>')}
${row(S, 'Table', '<code>BehaviorAnalytics</code>', '<code>Anomalies</code>')}
${row(S, 'Column', '<code>InvestigationPriority</code>', '<code>AnomalyScore</code>')}
${row(S, 'Looks at', 'One event', 'A pattern over many events')}
</tbody></table></div>` },
    { id: 'tune', title: 'Tune a rule without going blind', covers: [1], html: `
<p class="lede">You cannot change a rule from Microsoft. You copy it, test the copy next to it, and then swap the two.</p>
<div data-w="anomaly" data-d="tune"></div>
<details class="deep"><summary>The same steps in the portal</summary><div><ol class="dense">
<li>Open <b>Microsoft Sentinel &gt; Configuration &gt; Analytics</b> and the tab <b>Anomalies</b>. Select the rule and copy its ID.</li>
<li>Look at its results: <code>Anomalies | where RuleId contains "the ID"</code>. The column <code>AnomalyReasons</code> says why each one was raised.</li>
<li>In the menu of the row, choose <b>Duplicate</b>. The name of the copy ends in <b>- Customized</b>.</li>
<li>Edit the copy, change the threshold, and enable it.</li>
<li>Compare both: <code>Anomalies | where AnomalyTemplateId contains "the ID"</code>. This ID is the same for the original and the copy.</li>
<li>Edit the copy again. On the tab General, choose <b>Production</b>.</li></ol></div></details>
<details class="deep"><summary>Turn on behavior analytics</summary><div><ol class="dense">
<li><b>System &gt; Settings &gt; Microsoft Sentinel</b>, tab <b>UEBA</b>, then turn it on.</li>
<li>Choose the directories and the logs. For on-premises Active Directory you need Defender for Identity.</li>
<li>In the settings of the workspace, under <b>Anomalies</b>, turn on <b>Detect Anomalies</b>.</li></ol>
<p>You need the Security Administrator role in Microsoft Entra ID, and an Azure role such as Owner or Contributor on the resource group. The workspace must have no locks. There is no license fee, but the tables it writes are billed.</p></div></details>
<div data-w="pick" data-d="which"></div>
<div class="callout trap"><b>Exam trap</b> Too many anomalies? The usual reason is a threshold that is <b>too low</b>. Raise it in the copy. Do not disable the rule.</div>` },
  ],
  data, widgets: { coverage: (el, d) => import('./fig-1-4c.js').then(m => m.coverage(el, d)), anomaly: (el, d) => import('./fig-1-4c.js').then(m => m.anomaly(el, d)) },
  traps: [
    'A colored cell means that a rule exists, not that it works or that its logs arrive.',
    'Simulated rules show what is possible. They detect nothing.',
    'A rule without a technique adds nothing to the grid.',
    'Custom detections are not counted on the MITRE page yet.',
    'Anomaly rules write to the Anomalies table. They raise no alerts and no incidents.',
    'You can make only one copy of an anomaly rule. It starts disabled, in test mode.',
    'Putting the copy into production moves the original to test mode.',
    'Investigation priority goes from 0 to 10, the anomaly score from 0 to 1.',
  ],
  cards: [
    ['What is a tactic in ATT&CK?', 'What the attacker wants, such as Persistence or Impact.'],
    ['What is a technique in ATT&CK?', 'How the attacker does it, such as T1566, Phishing.'],
    ['Which tactic is about moving from one computer to another?', 'Lateral Movement.'],
    ['Which rules does the MITRE page count at first?', 'Scheduled and NRT rules that are turned on.'],
    ['What do simulated rules show?', 'Detections that are available but not set up.'],
    ['How does the page know which technique a rule finds?', 'You set it in the rule, on the tab General.'],
    ['Does the MITRE page count custom detections?', 'Not yet.'],
    ['How do you see only the techniques of one kind of attack?', 'Turn on View MITRE by threat scenario in the Defender portal.'],
    ['Which role is enough to look at the MITRE page?', 'Microsoft Sentinel Reader.'],
    ['What is an anomaly?', 'Something that differs from what Sentinel learned as normal. It is a hint, not proof.'],
    ['In which table do you find anomalies?', 'Anomalies'],
    ['Which column says why an anomaly was raised?', 'AnomalyReasons'],
    ['How do you change the threshold of an anomaly rule from Microsoft?', 'Duplicate it and change the copy.'],
    ['How many copies of one anomaly rule can you make?', 'One.'],
    ['What does Flighting mean?', 'Test mode. The rule runs, and its results are marked as a test.'],
    ['What happens to the original when the copy goes into production?', 'It moves to Flighting by itself.'],
    ['What is the usual reason for too many anomalies?', 'The threshold is too low.'],
    ['What is the range of AnomalyScore?', '0 to 1'],
    ['What is the range of InvestigationPriority?', '0 to 10, in the BehaviorAnalytics table.'],
    ['What changes for machine learning anomalies on January 1, 2027?', 'Microsoft deprecates them. Behavior analytics (UEBA) anomalies go on.'],
  ],
  quiz: [
    { q: 'A manager asks which attack techniques you could detect with the rule templates you have, without writing new queries. What do you use?', o: ['The view of active rules on the MITRE page', 'The simulated rules on the MITRE page', 'The Anomalies table', 'The list of incidents, sorted by tactic'], a: 1, why: 'Simulated rules add detections that are available and not set up. The active view shows only what runs today.' },
    { q: 'A scheduled rule that your team wrote has raised good alerts for weeks. Its technique shows zero on the MITRE page. What do you do?', o: ['Set the technique in the rule', 'Turn on the simulated rules', 'Create the rule again as an NRT rule', 'Raise the severity of the alerts'], a: 0, why: 'The page counts rules by the technique they carry, and this one has none. NRT rules without a technique would be missing in the same way.' },
    { q: 'You want to know if you are ready for ransomware. What is the fastest way to see only the techniques that matter for it?', o: ['Search for each technique by its number', 'Export all rules and sort them by name', 'View MITRE by threat scenario', 'Filter the incident queue by severity'], a: 2, why: 'This switch in the Defender portal limits the grid to the techniques of one kind of attack.' },
    { q: 'The grid shows two active rules for a technique. An attacker used it last night, and no alert came. What do you check first?', o: ['Whether the logs that the rules read still arrive', 'Whether the page follows the newest version of ATT&CK', 'Whether a third rule is available', 'Whether the technique has a tactic'], a: 0, why: 'The page counts rules, not results. A rule with no incoming data is silent, and a third one could be just as silent.' },
    { q: 'After you moved rules to custom detections, the MITRE page shows less coverage. The detections work. What do you do?', o: ['Move the rules back to scheduled rules', 'Run both kinds side by side forever', 'Turn on the simulated rules to fill the gaps on the page', 'Note that the page does not count custom detections yet'], a: 3, why: 'The number on the page changed, not your protection. Running both only makes double alerts.' },
    { q: 'An attacker signs in to a second server with remote desktop. Which tactic is this?', o: ['Persistence', 'Lateral Movement', 'Exfiltration', 'Reconnaissance'], a: 1, why: 'Lateral Movement is going from one system to another. Persistence would be staying on a system after a restart.' },
    { q: 'Which two things must be true before a scheduled rule adds to the active coverage of a technique? (Choose two.)', o: ['The rule has raised at least one alert', 'The rule is turned on', 'The rule comes from the Content hub', 'The rule carries that technique', 'The rule creates incidents'], a: [1, 3], why: 'The page counts rules that are on and have the technique. Results, origin, and incidents play no part.' },
    { q: 'An anomaly rule from Microsoft finds your backup server every night. You still want it to find real attacks. What do you do?', o: ['Disable the rule', 'Edit its threshold', 'Duplicate it and raise the threshold in the copy', 'Set the rule to Flighting for good'], a: 2, why: 'The original cannot be changed, but a copy can. Disabling it would lose the detection for every other device.' },
    { q: 'You duplicate an anomaly rule, change the threshold, and save. A day later there are no results of the copy. Why?', o: ['The copy starts disabled', 'Copies write to another table', 'The original must be deleted first', 'The copy needs 21 days of training'], a: 0, why: 'A new copy is disabled and in Flighting. Enable it, and it writes to the Anomalies table next to the original.' },
    { q: 'You set your tuned copy of an anomaly rule to Production. What happens to the original?', o: ['It is deleted', 'It keeps running in Production as well', 'It moves to Flighting', 'It takes over the new threshold'], a: 2, why: 'Two versions of a rule cannot be in Production at once, so the original changes to test mode by itself.' },
    { q: 'An anomaly rule works well, but no incident has ever come from it. What is the reason?', o: ['Its threshold is too high', 'Anomaly rules only write to a table', 'Incident creation is off in the rule', 'It runs in Flighting mode'], a: 1, why: 'Even in Production, an anomaly is only a row in the Anomalies table. A scheduled rule can use such rows and raise an alert.' },
    { q: 'What does this row tell you?', x: 'Table:                 BehaviorAnalytics\nInvestigationPriority: 9', o: ['The event is close to normal, because the scale goes to 100', 'The user had nine anomalies', 'The rule needs a higher threshold', 'The event is very unusual, because the scale goes to 10'], a: 3, why: 'Investigation priority goes from 0 to 10. The anomaly score, from 0 to 1, is in the other table.' },
    { q: 'Behavior analytics has been on for a month. BehaviorAnalytics fills up, but no UEBA rows appear in Anomalies. What is missing?', o: ['A copy of each anomaly rule', 'The setting Detect Anomalies', 'A license for behavior analytics', 'A scheduled rule that reads the table'], a: 1, why: 'Behavior analytics and Detect Anomalies are two switches, and you need both. There is no license fee for it.' },
    { q: 'You have time to tune one more rule. Your threat is ransomware. Which one do you turn on?', x: 'Technique  Active  Template   Logs arrive\nT1059      2       A          yes\nT1490      0       B          yes\nT1486      0       C          no\nT1566      1       D          yes', o: ['Template A', 'Template B', 'Template C', 'Template D'], a: 1, why: 'T1490 has no rule, and its logs arrive. Template C would color an empty cell but find nothing, and A and D add to techniques that have rules.' },
  ],
};
