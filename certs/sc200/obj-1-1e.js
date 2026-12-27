// Lesson 1.1e: automation rules and playbooks in Microsoft Sentinel.
import { rulebuilder } from './fig-1-1e.js';
const C = { inc: '#8e4ec6', rule: '#3451d1', play: '#0e9f8e', upd: '#d4890b', off: '#5b6475', bad: '#c8333b' };
const PEN = '198.51.100.77', hi = i => i.sev === 'High';

const data = {
    changed: { q: 'SecurityIncident\n| where ModifiedBy contains "Automation"\n| project TimeGenerated, IncidentNumber, Title, Status, Severity, ModifiedBy' },
  start: {
    problem: 'At 03:00, a new incident arrives at Contoso Freight. It is a harmless one, from a planned security test. Somebody still has to open it, close it, and write down why. The next one is a real attack, and it waits behind the harmless one until the morning. Which of this work can Sentinel do alone, and what does it need for that?',
    idea: 'Think of a dispatcher at a desk. An <b>automation rule</b> looks at the incident as it is <b>at that moment</b>, and it can change only what lies on the desk: the incident. For everything else it sends out a worker, the <b>playbook</b>, and the worker needs a key of their own. So always ask two questions. What does the incident look like right now? And whose key is used?',
    know: ['Predict what several rules do to the same incident', 'Choose conditions that catch the right incidents and no others', 'Decide when a rule is enough, and when you need a playbook', 'Find out who is missing a role when a playbook does not run'],
  },
  askOrder: {
    q: 'Rule 10 closes incidents from the test lab. Rule 20 gives every incident with the status New to Tier 2, the senior analysts. This works well. Then somebody <b>swaps the two numbers</b>. What happens to the next incident from the test lab?',
    o: [
      ['The same as before, because the same two rules run', false, 'The rules are the same, but each one looks at the incident only when its turn comes. What is the status when the Tier 2 rule looks now?'],
      ['Tier 2 gets it, and it stays open', false, 'The first half is right. Now read the condition of the closing rule again. Does it care who the owner is?'],
      ['Tier 2 gets it, and then it is closed', true, 'The Tier 2 rule now looks first, and the status is still New. Then the other rule closes the incident. So senior analysts are called for something that is already over. When two rules touch the same incident, the one that <b>sorts out</b> must come before the one that <b>hands out</b>.'],
      ['The two rules block each other, and nothing happens', false, 'Rules never run at the same time, so they cannot get in each other\'s way. Go through them one by one: what does the first one see?'],
    ],
  },
  example: {
    title: 'From a wish to a rule', q: 'The server team asks: "Please give us <b>every new incident about the server FILE-01</b>." Rule 10 already closes the incidents that the nightly backup test sets off. This case is made up.',
    rows: [
      ['"Every <b>new</b> incident"', 'Giving it to a team changes the incident, so "When incident is updated" sounds right. But the trigger is about what <b>starts</b> the rule, not about what the rule does.', 'Choose <b>When incident is created</b>.'],
      ['"About the server <b>FILE-01</b>"', 'You could choose the analytics rule that found the last one. But the next incident may come from another rule. What do all the wanted incidents share, and no others? The server.', 'Set the condition: <b>Host name</b> is FILE-01.'],
      ['Rule 10 closes some of the same incidents', 'If my rule looks first, the team gets work that is closed a moment later. If it looks second, it can see that the incident is closed.', 'Give it number 20, and add the condition: status is New.'],
      ['No end date in the wish', 'An expiration date is for something that ends. Here, the rule would stop one day, and the team would wonder why nothing arrives.', 'Leave the expiration empty.'],
    ],
    end: 'ask what starts it, what all the wanted incidents share, which rule must come first, and when it ends.',
  },
  askWait: {
    q: 'An automation rule has two actions. First it runs a playbook that asks the manager for approval. Then it <b>closes the incident</b>. The manager answers after an hour. What do they find?',
    o: [
      ['An open incident, because the rule waits for the answer', false, 'A rule does wait for a playbook, but not for long. Look at the row "Playbook" in the first figure. How long?'],
      ['A failed playbook, because its time ran out', false, 'It is not the playbook that stops waiting. Who else was waiting here, and what does it do next?'],
      ['A playbook that never started, because the rule must finish first', false, 'Actions run from top to bottom, so the playbook starts first. What does the rule do while the playbook waits for the manager?'],
      ['A closed incident, although nothing is decided yet', true, 'After 2 minutes the rule goes on to its next action and closes the incident. The playbook is still waiting. So everything that depends on the answer belongs <b>inside the playbook</b>, after the step that waits.'],
    ],
  },
  askLeft: {
    q: 'A colleague built a playbook and the rule that starts it. The playbook uses a <b>managed identity</b>, an account that Azure keeps for the playbook itself. The colleague leaves, and their account is deleted. What happens with the next incident?',
    o: [
      ['Everything runs as before', true, 'Go through the keys. Sentinel starts the playbook with its own service account. The playbook writes to the incident with its own identity. No step uses the key of the colleague. This is why you do not connect a playbook with somebody\'s personal account.'],
      ['The rule does not run, because its author is gone', false, 'The author only wrote the rule. Think of 03:00, when nobody is signed in. Whose account starts the playbook then?'],
      ['The playbook starts, but cannot comment on the incident', false, 'That would be so if it wrote with the account of the colleague. Whose identity does it use here?'],
    ],
  },
  recall: { id: '11e', items: [
    ['Why does the order of automation rules matter?', 'They run one after another, and each sees the incident as the earlier ones left it. A rule that closes or sorts out must come before a rule that hands out work.'],
    ['How do you choose a good condition for a rule?', 'Ask what all the wanted incidents share, and no others. The title is a bad choice, because Defender can change it.'],
    ['When is an automation rule not enough?', 'When something outside the incident must change, or when somebody has to wait, look something up, or decide. That takes a playbook.'],
    ['Why does giving an analyst more roles not repair a greyed-out playbook?', 'Because the rule runs later, without the analyst. Sentinel\'s own service account starts the playbook, so that account needs access to the resource group of the playbook.'],
    ['Why close test incidents with a rule, and not turn off the analytics rules?', 'The analytics rules keep running, so a real attack is still found. The rule touches only the address of the testers, and its expiration date ends it.'],
  ] },
  flow: {
    title: 'What happens to a new incident', rows: [
      ['Incident', 'A new incident arrives', 'In the Defender portal it can take up to 5 minutes to reach Sentinel.', C.inc],
      ['Rule 1', 'The rule with the lowest order number looks first', 'Are all its conditions true? Then its actions run, from top to bottom.', C.rule],
      ['Rule 2', 'The next rule sees the changed incident', 'If rule 1 closed it, a rule that wants status New does nothing.', C.rule],
      ['Playbook', 'A rule can start a playbook', 'The rule waits for it for up to 2 minutes, and then goes on. The playbook keeps running.', C.play],
      ['Updates', 'Last come the rules for updates', 'If a rule changed the status, owner, or severity, the rules with the trigger "updated" get their turn.', C.upd],
    ],
    end: 'Rules never run at the same time. If two rules have the same number, their order is random, so give each its own.',
  },
  trig: {
    title: 'Triggers', layout: 'chips',
    cmp: { cols: ['Starts when', 'What it can do', 'Conditions'], rows: [
      ['A new incident appears in the portal, from Sentinel or from Defender', 'Every action', 'Rule name, severity, status, entities, tags, and more'],
      ['Status, owner, or severity changes, or an alert, comment, tag, or tactic is added', 'Every action', 'The same, and also Changed, Changed from, Changed to, and Added'],
      ['A Sentinel scheduled or NRT rule raises an alert. Not for alerts from Defender products', 'Only: run a playbook', 'Only the name of the analytics rule'],
    ] },
    items: [
      { k: 'When incident is created', color: C.rule, text: 'The usual one. In the Defender portal it also starts for incidents from Defender, not only from Sentinel.' },
      { k: 'When incident is updated', color: C.upd, text: 'Added can be an alert, a comment, a tag, or a tactic. This is also the place to react when somebody raises the severity.' },
      { k: 'When alert is created', color: C.off, text: 'It does not see alerts from Defender products. For those, the Defender portal has the <b>Enhanced Alert Trigger</b>, with one action per rule, and no order or expiration.' },
    ],
  },
  build: {
    title: 'Build an automation rule',
    goals: [
      { id: '11e-pentest', t: 'Penetration test', q: 'A security company tests Contoso Freight <b>until December 23</b>, always from the address <code>198.51.100.77</code>. Its incidents must be <b>closed and tagged</b>, and nobody in Tier 2 (the senior analysts) should be bothered with them. Real attacks must still get through.', otherText: 'if the severity is High and the status is New, assign to Tier 2.', other: { name: 'rule 10', order: 10, trigger: 'created', cond: i => hi(i) && i.status === 'New', act: ['t2'] },
        conds: [['ip', `IP address is ${PEN}`, i => i.ip === PEN], ['name', 'Analytic rule name is Password spray', i => i.rule === 'spray'], ['sev', 'Severity is High', hi]],
        incidents: [
          { title: 'Password spray', about: `December 15, High, from ${PEN}`, event: 'created', day: 15, sev: 'High', ip: PEN, rule: 'spray' },
          { title: 'Network scan', about: `December 16, Medium, from ${PEN}`, event: 'created', day: 16, sev: 'Medium', ip: PEN, rule: 'scan' },
          { title: 'Password spray', about: 'December 17, High, from 203.0.113.80', event: 'created', day: 17, sev: 'High', ip: '203.0.113.80', rule: 'spray' },
          { title: 'Password spray', about: `January 4, High, from ${PEN}`, event: 'created', day: 35, sev: 'High', ip: PEN, rule: 'spray' },
        ],
        want: { trigger: 'created', cond: 'ip', act: ['close'], exp: 'yes', order: '1' },
        why: { trigger: { updated: 'The incidents should be closed when they appear, not when somebody changes them later.', alert: 'With this trigger, a rule can only run a playbook. It cannot close or tag anything.' }, cond: { name: 'The attacker on December 17 set off the same analytics rule. This closes that incident too.', sev: 'This closes every high incident in the company.' }, act: { t2: 'Tier 2 must not get these incidents.', tasks: 'A closed incident needs no checklist.', play: 'Closing and tagging needs no playbook. The rule can do it.' }, exp: { no: 'The test ends on December 23. In January, the same address could be a real attacker.' }, order: { 20: 'Rule 10 comes first and gives the incident to Tier 2. Your rule closes it too late.' } },
        note: 'The analytics rules stay on during the test, so a real attack is still found.' },
      { id: '11e-spray', t: 'Checklist', q: 'Every <b>high severity</b> incident from the analytics rule <b>Password spray</b> must go to <b>Tier 2, with a checklist</b> of steps. Test accounts (their names begin with test-) must not reach Tier 2. This is for always.', otherText: 'if the account name starts with test-, set the severity to Low.', other: { name: 'rule 10', order: 10, trigger: 'created', cond: i => i.user.startsWith('test-'), act: [i => { i.sev = 'Low'; }] },
        conds: [['title', 'Title contains "spray", severity is High', i => /spray/i.test(i.title) && hi(i)], ['name', 'Analytic rule name is Password spray, severity is High', i => i.rule === 'spray' && hi(i)], ['sev', 'Severity is High', hi]],
        incidents: [
          { title: 'Password spray', about: 'From the analytics rule Password spray. High, account priya.nair', event: 'created', day: 15, sev: 'High', user: 'priya.nair', rule: 'spray' },
          { title: 'Multi-stage incident involving one user', about: 'January 7. Also from Password spray, but Defender gave it a new title. High, sam.ortiz', event: 'created', day: 38, sev: 'High', user: 'sam.ortiz', rule: 'spray' },
          { title: 'Password spray', about: 'From Password spray. High, account test-07', event: 'created', day: 16, sev: 'High', user: 'test-07', rule: 'spray' },
          { title: 'Suspicious PowerShell command line', about: 'From Defender for Endpoint. High, account hr.anna', event: 'created', day: 16, sev: 'High', user: 'hr.anna', rule: '' },
        ],
        want: { trigger: 'created', cond: 'name', act: ['t2', 'tasks'], exp: 'no', order: '20' },
        why: { trigger: { updated: 'Tier 2 should get them at once, not after the first change.', alert: 'This trigger cannot assign or add tasks. It can only run a playbook.' }, cond: { title: 'Defender can rename an incident when it adds alerts. The name of the analytics rule stays.', sev: 'This also catches high incidents from Defender for Endpoint.' }, act: { close: 'These are possible attacks. Do not close them.', play: 'Assigning and a checklist need no playbook. A playbook costs money and upkeep.', any: 'Two things are asked for: Tier 2 and the checklist.' }, exp: { yes: 'This rule is for always.' }, order: { 1: 'Your rule would run before rule 10 has lowered the severity of the test accounts.' } },
        note: 'One rule can have up to 20 actions. They run from top to bottom.' },
      { id: '11e-raise', t: 'Raised to High', q: 'Sometimes an analyst looks at an incident and <b>raises its severity to High</b>. At that moment, a playbook must <b>ask the manager for approval and then turn off the account</b>. It must ask once for each raise, and never for other changes. Keep the rule for good.', otherText: 'for <b>new</b> incidents with severity High, run the approval playbook.', other: { name: 'rule 10', order: 10, trigger: 'created', cond: hi, act: ['play'] },
        conds: [['is', 'Severity is High', hi], ['to', 'Severity, changed to, High', i => i.change === 'sev' && hi(i), 'updated'], ['any', 'Severity, changed', i => i.change === 'sev', 'updated']],
        incidents: [
          { title: 'Sign-in from two countries', about: 'January 8. An analyst raises it from Medium to High', event: 'updated', change: 'sev', day: 39, sev: 'High', user: 'priya.nair' },
          { title: 'Stolen session cookie replay detected', about: 'New, and High from the start', event: 'created', day: 15, sev: 'High', user: 'priya.nair' },
          { title: 'Password spray', about: 'Already High. Someone adds a comment', event: 'updated', change: 'comment', day: 16, sev: 'High', user: 'sam.ortiz' },
          { title: 'Network scan', about: 'An analyst lowers it from High to Low', event: 'updated', change: 'sev', day: 16, sev: 'Low', user: 'svc-scanner' },
        ],
        want: { trigger: 'updated', cond: 'to', act: ['play'], exp: 'no' },
        why: { trigger: { created: 'When the analyst raises it, the incident is not new any more. That is an update.', alert: 'A person changes the incident. No alert is created.' }, cond: { is: 'With this trigger, every comment on a high incident would ask the manager again.', any: 'This also asks when somebody lowers the severity.' }, act: { t2: 'Nobody asked for a new owner.', close: 'The incident is not finished.', tasks: 'A checklist tells a person what to do. It does not turn off an account.' }, exp: { yes: 'The rule should stay.' }, order: { any: 'Choose a number. Rules for updates have a queue of their own, so rule 10 is not in the way.' } },
        note: 'Waiting for an answer and changing an account are work for a playbook. The rule only decides when to start it.' },
    ],
    end: 'You build each rule from the start. In the portal, conditions and actions are added one by one.',
  },
  play: {
    title: 'A playbook: approve, then turn off the account', rows: [
      ['Trigger', 'Microsoft Sentinel incident', 'The playbook receives the incident, with its alerts and entities.', C.inc],
      ['Read', 'Entities: get accounts', 'Takes the account names out of the incident.', C.rule],
      ['Ask', 'Send a message to the manager, and wait', '"Turn off priya.nair? Approve or reject." This can take minutes or hours.', C.upd],
      ['Decide', 'If the answer is Approve', 'A branch. Only a playbook can do this, not an automation rule.', C.play],
      ['Act', 'Turn off the account in Microsoft Entra ID', 'For this, the playbook signs in to Entra ID with an identity of its own.', C.bad],
      ['Report', 'Add comment to incident', 'The next analyst reads what was done, and who approved it.', C.inc],
    ],
    end: 'A playbook is built in Azure Logic Apps, as boxes that you connect. Each run can cost money.',
  },
  perm: {
    title: 'Who is missing which right?', fields: [
      { k: 'who', t: 'Who gets the role', o: [['me', 'The analyst'], ['sen', 'Sentinel\'s own service account'], ['pb', 'The identity of the playbook']] },
      { k: 'role', t: 'Role', o: [['con', 'Microsoft Sentinel Contributor'], ['res', 'Microsoft Sentinel Responder'], ['auto', 'Microsoft Sentinel Automation Contributor'], ['op', 'Microsoft Sentinel Playbook Operator'], ['logic', 'Logic App Contributor']] },
      { k: 'on', t: 'Where', o: [['pg', 'Resource group of the playbook'], ['ws', 'Sentinel workspace']] },
    ],
    tasks: [
      { id: '11e-grey', t: 'Greyed out', q: 'You build an automation rule with <b>Run playbook</b>. The playbook is in the list, but it is <b>greyed out</b>. What is missing?', start: { who: 'me', role: 'logic', on: 'pg' }, want: { who: 'sen', role: 'auto', on: 'pg' }, why: { who: 'You see the playbook, so your access is fine. The rule runs later, without you, and then Sentinel itself starts the playbook.', role: 'There is one role made for this, and it is only for Sentinel\'s service account.', on: 'Sentinel needs access to the place where the playbook is.' }, note: 'In the wizard, <b>Manage playbook permissions</b> does this for you. You must be Owner or User Access Administrator there to give the role.' },
      { id: '11e-comment', t: 'No comment', q: 'The playbook starts. It reads the incident, and then <b>fails at the step Add comment to incident</b>. What is missing?', start: { who: 'sen', role: 'auto', on: 'pg' }, want: { who: 'pb', role: ['res', 'con'], on: 'ws' }, why: { who: 'Sentinel could start it, so that side works. Now the playbook wants to write to the incident, with its own identity.', role: 'To change an incident or comment on it, the playbook needs Responder or Contributor. Reader is enough only for reading.', on: 'The incident is in the Sentinel workspace.' }, note: 'Responder is enough. Microsoft recommends a managed identity: an account that Azure keeps for the playbook, without a password.' },
      { id: '11e-run', t: 'Run by hand', q: 'A Tier 1 analyst has the role Microsoft Sentinel Responder and can open incidents. They must be able to <b>run one playbook by hand</b>, but <b>not change it</b>. What do you add?', start: { who: 'pb', role: 'logic', on: 'ws' }, want: { who: 'me', role: 'op', on: 'pg' }, why: { who: 'This time a person starts the playbook.', role: 'Playbook Operator may list and run playbooks. Logic App Contributor could also change them, which is too much. Automation Contributor is never for a person.', on: 'One playbook is meant, not the whole workspace. Give access where the playbook is.' }, note: 'Playbook Operator to run it, Responder to reach the incident. The two go together.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const VS = ['', 'Automation rule', 'Playbook'], PT = ['', 'It receives', 'Started by a rule', 'Started by hand'], LA = ['', 'Consumption', 'Standard'], DP = ['', 'In the Defender portal'], FP = ['', 'Is an alert made?', 'Good for'];

export default {
  id: '1-1e', minutes: 55, widgets: { rulebuilder },
  summary: 'Let Microsoft Sentinel do the routine work: assign, tag, close, and add checklists. Know when a rule is enough, when you need a playbook, and which role is missing when it fails.',
  sections: [
    { id: 'idea', title: 'What an automation rule does', covers: [0], html: `
<p class="lede">An automation rule says: when this happens to an incident, and these things are true, do that. The rules stand in a line, and <b>each one sees what the one before it left behind</b>.</p>
<div data-w="steps" data-d="flow"></div>
<div data-w="ask" data-d="askOrder"></div>
<h3>What starts a rule</h3>
<p>An incident is a case file that people work on: it has an owner, tags, and tasks. An alert is one piece of evidence. So a rule that starts from an alert has no case file to change, and only one action is left: <b>run a playbook</b>.</p>
<div data-w="explorer" data-d="trig"></div>
<p>With an incident trigger, a rule has <b>six actions</b>: assign owner, change status, change severity, add tags, add task, and run playbook. To close an incident, you also give a reason.</p>
<p>For alerts from Defender products, the Defender portal has the <b>Enhanced Alert Trigger</b>. Such a rule has one action, and no order or expiration.</p>` },
    { id: 'build', title: 'Build a rule', covers: [0], html: `
<p class="lede">A rule that catches too little is annoying. A rule that closes too much hides an attack. So test each condition on incidents that it must <b>not</b> touch.</p>
<div data-w="worked" data-d="example"></div>
<p>Now your turn, with three other goals. Build each rule and see what it does to four incidents. Another rule is there already, so the order matters.</p>
<div data-w="rulebuilder" data-d="build"></div>
<h3>Where to make one, and who may</h3>
<ul class="dense">
<li>In the Defender portal: <b>Microsoft Sentinel &gt; Configuration &gt; Automation</b>, then <b>Create &gt; Automation rule</b>. A newer menu has <b>Automation</b> at the top level.</li>
<li>You need the role Microsoft Sentinel Contributor.</li>
<li>A workspace can have 512 rules. One rule can have 50 conditions and 20 actions.</li>
<li>Conditions take no notice of capital letters.</li></ul>
<details class="deep"><summary>Check what your rules did</summary><div>
<div data-w="kqlcode" data-d="changed"></div>
<p>Run it in your own workspace. The practice data has no incident table.</p></div></details>` },
    { id: 'noise', title: 'Known false positives', covers: [0], html: `
<p class="lede">You can silence something harmless <b>before</b> the alert is made or <b>after</b> it. Before is cleaner. After leaves a record, which helps if the "harmless" thing turns out to be an attack.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Way</th><th>Is an alert made?</th><th>Good for</th></tr></thead><tbody>
${row(FP, 'Leave it out in the query of the analytics rule', 'No', 'Something permanent that you understand well')}
${row(FP, 'A watchlist that the query reads', 'No', 'A list that changes often')}
${row(FP, 'An automation rule that closes the incident', '<b>Yes</b>, and you keep a record', 'Something temporary, or several analytics rules at once')}
${row(FP, 'Alert tuning (lesson 1.1a)', 'It depends on the action', 'Alerts from Defender products')}
</tbody></table></div>` },
    { id: 'when', title: 'When you need a playbook', covers: [0, 1], html: `
<p class="lede">The dispatcher never leaves the desk. As soon as a job touches something <b>outside the incident</b>, or has to <b>wait for an answer</b>, it needs the worker.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Automation rule</th><th>Playbook</th></tr></thead><tbody>
${row(VS, 'Made with', 'A form', 'Azure Logic Apps, a tool to draw workflows')}
${row(VS, 'Can change', 'The incident, and its tasks', 'Anything with a connector: Teams, Entra ID, a ticket system')}
${row(VS, 'Typical jobs', 'Assign, tag, change the severity, close test incidents, add a checklist', 'Look up an address in an outside service, ask in Teams, open a ticket, turn off an account')}
${row(VS, 'Can wait, repeat, and decide', 'No', '<b>Yes</b>')}
${row(VS, 'Extra cost', 'No', 'Yes, for Logic Apps')}
${row(VS, 'Starts', 'By its trigger', 'From an automation rule, or by hand')}
${row(VS, 'Role to make one', 'Microsoft Sentinel Contributor', 'Logic App Contributor')}
</tbody></table></div>
<div data-w="steps" data-d="play"></div>
<div data-w="ask" data-d="askWait"></div>` },
    { id: 'playbook', title: 'Build a playbook', covers: [1], html: `
<p class="lede">The first box of a playbook is its trigger. It says what the playbook expects to be handed: an incident, an alert, or one entity, such as an address.</p>
<p>A rule can hand over only what started it, and that is an incident or an alert. If the two do not fit, the rule does not offer the playbook. A rule never starts from a single entity, so a playbook for entities is always started by hand.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>First box</th><th>It receives</th><th>Started by a rule</th><th>Started by hand</th></tr></thead><tbody>
${row(PT, '<b>Microsoft Sentinel incident</b> (recommended)', 'The incident, with alerts and entities', 'Yes, by the two incident triggers', 'Yes')}
${row(PT, 'Microsoft Sentinel alert', 'One alert', 'Yes, by the alert trigger', 'It depends on the portal')}
${row(PT, 'Microsoft Sentinel entity', 'One account, address, device, URL, or file', '<b>No</b>', 'Yes, in the Azure portal')}
</tbody></table></div>
<h3>Consumption or Standard?</h3>
<p>Consumption runs on machines that Azure shares among many customers, and you pay by use. Standard runs in an environment of your own, for a fixed price, and that environment can be connected to your private network.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Kind of logic app</th><th>Consumption</th><th>Standard</th></tr></thead><tbody>
${row(LA, 'You pay', 'For each run', 'A fixed price')}
${row(LA, 'Ready-made Sentinel templates', 'Yes', '<b>No</b>')}
${row(LA, 'Can reach a private network', 'No', '<b>Yes</b>, with an access restriction policy')}
${row(LA, 'Workflows in one app', 'One', 'Many. Sentinel supports only <b>stateful</b> ones')}
</tbody></table></div>
<details class="deep"><summary>The steps</summary><div><ol class="dense">
<li><b>Automation &gt; Create</b>, and choose a playbook with the incident trigger. Or start from <b>Playbook templates</b>. A template cannot run before you deploy it.</li>
<li>Choose the subscription, resource group, and name. Choose <b>managed identity</b> for the connection, as Microsoft recommends. A service principal (an app account) or a user account also works.</li>
<li>Give this identity a Sentinel role.</li>
<li>Add the steps in the designer, and save. Do not rename the trigger: that breaks the link with Sentinel.</li>
<li>Test it by hand from an incident.</li>
<li>Choose it in an automation rule, under <b>Run playbook</b>.</li></ol></div></details>
<details class="deep"><summary>If the playbook starts from an alert</summary><div><ul class="dense">
<li>To update or comment on the incident, a step needs the ID of the incident. Add <b>Alert - Get Incident</b> first.</li>
<li>Attaching a playbook directly to an analytics rule is the old way. Now an automation rule with the trigger <b>When alert is created</b> does it. One page of Microsoft's documentation says that rules cannot start alert playbooks. Several others show how.</li>
<li>In the Defender portal, the three Sentinel triggers are marked Legacy. The newer connector <b>Microsoft Defender SOC</b> has triggers for alerts and cases.</li></ul></div></details>
<details class="deep"><summary>Playbooks written by AI</summary><div><ul class="dense">
<li>In the Defender portal you can also describe a playbook in words, and get one as Python code: <b>Generated playbook</b>. It does not use Logic Apps.</li>
<li>It is saved turned off. You read it, test it, and turn it on.</li>
<li>Each outside service needs an <b>integration profile</b>. One run can take 10 minutes at most, and a tenant can have 100 such playbooks.</li></ul></div></details>` },
    { id: 'rights', title: 'Find the missing role', covers: [1], html: `
<p class="lede">Three parties act, each with its own key: the person, Sentinel, and the playbook. Follow the run step by step. <b>Whoever acts at the step that fails</b> is the one who lacks a role.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Who</th><th>Wants to</th><th>Needs</th></tr></thead><tbody>
${row(['', 'Wants to', 'Needs'], 'A person', 'Make or change a playbook', 'Logic App Contributor')}
${row(['', 'Wants to', 'Needs'], 'A person', 'Read a playbook, or turn it on and off, but not change it', 'Logic App Operator')}
${row(['', 'Wants to', 'Needs'], 'A person', 'Put a playbook in an automation rule', 'Microsoft Sentinel Contributor')}
${row(['', 'Wants to', 'Needs'], 'A person', 'Run a playbook by hand', 'Microsoft Sentinel Playbook Operator, and Responder for the incident')}
${row(['', 'Wants to', 'Needs'], '<b>Sentinel</b>', 'Start a playbook from a rule', 'Microsoft Sentinel <b>Automation Contributor</b>, on the playbook\'s resource group')}
${row(['', 'Wants to', 'Needs'], 'A person', 'Give Sentinel that role', 'Owner or User Access Administrator, on the same resource group')}
${row(['', 'Wants to', 'Needs'], '<b>The playbook</b>', 'Read an incident, or change it', 'Microsoft Sentinel Reader to read, Responder to change')}
</tbody></table></div>
<div data-w="form" data-d="perm"></div>
<div data-w="ask" data-d="askLeft"></div>
<p>In the wizard, <b>Manage playbook permissions</b> gives Sentinel its role. Playbook Operator and Automation Contributor are Azure roles. The unified roles of the Defender portal do not include them.</p>` },
    { id: 'portal', title: 'After the move to the Defender portal', covers: [0, 1], html: `
<p class="lede">In the Azure portal, Sentinel made its own incidents. In the Defender portal, <b>Defender makes them</b>: it groups alerts, gives the incident a name, and passes it on to Sentinel. Most of these changes follow from that.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Before</th><th>In the Defender portal</th></tr></thead><tbody>
${row(DP, 'A condition on <b>Incident provider</b>', 'It is gone. The rule now also runs for incidents from Defender. Use <b>Analytic rule name</b> to limit it to Sentinel')}
${row(DP, 'A condition on the <b>description</b>', 'It does not work any more')}
${row(DP, 'A condition on the <b>title</b>', 'Not safe. Defender may rename the incident. Use Analytic rule name')}
${row(DP, 'A rule that runs at once', 'It can start up to 10 minutes later')}
${row(DP, 'Two quick changes to one incident', 'They may arrive as one update, and the value in between is lost')}
${row(DP, 'Incident creation rules, which turn alerts of Microsoft products into Sentinel incidents', 'Not supported. Turn them off')}
${row(DP, 'Making an automation rule from inside an incident', 'Only in the Azure portal')}
${row(DP, 'A playbook that adds alerts to incidents, or removes them', 'It does not work any more')}
</tbody></table></div>
<details class="deep"><summary>New actions without a playbook (preview)</summary><div><ul class="dense">
<li><b>Simple Flows</b> add actions to the rule wizard, such as sending an email when a case is created or updated. The text of the email is fixed.</li>
<li>There are also triggers for cases: <b>Case created</b> and <b>Case updated</b>.</li>
<li>So "an automation rule can never send an email" is no longer true. Older questions may still say so.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Automation rules never run at the same time. The lowest order number goes first.',
    'With the alert trigger, a rule can only run a playbook.',
    'A later rule sees the incident as the earlier rules left it.',
    'A playbook with the entity trigger cannot be started by a rule.',
    'Automation Contributor is a role for Sentinel, never for a person.',
    'A greyed-out playbook means that Sentinel has no access to its resource group.',
    'Do not use the title as a condition. Use the analytic rule name.',
    'Microsoft Sentinel Contributor cannot edit a playbook. That takes Logic App Contributor.',
  ],
  cards: [
    ['What are the parts of an automation rule?', 'Trigger, conditions, actions, expiration, and order.'],
    ['Which automation rule runs first?', 'The one with the lowest order number.'],
    ['Two automation rules have the same order number. What happens?', 'They run one after another, in random order.'],
    ['Which action is possible with the trigger When alert is created?', 'Only Run playbook.'],
    ['Which trigger reacts when someone raises the severity?', 'When incident is updated, with the condition Changed to.'],
    ['How do you close incidents during a planned penetration test?', 'With an automation rule for the tester\'s address, and an expiration date.'],
    ['How long does a rule wait for a playbook before its next action?', 'Up to 2 minutes. The playbook goes on running.'],
    ['How many automation rules can a workspace have?', '512'],
    ['What is a playbook?', 'A workflow, usually built in Azure Logic Apps, that can act inside and outside Microsoft products.'],
    ['Name three jobs that need a playbook.', 'Asking for approval, looking something up in an outside service, and turning off an account.'],
    ['Which playbook trigger does Microsoft recommend?', 'Microsoft Sentinel incident.'],
    ['Which playbook trigger can only be started by hand?', 'Microsoft Sentinel entity.'],
    ['Which kind of logic app can reach a private network?', 'Standard.'],
    ['Which kind of logic app do the Sentinel templates use?', 'Consumption.'],
    ['Which role lets a person build a playbook?', 'Logic App Contributor.'],
    ['Which role lets a person run a playbook by hand, but not edit it?', 'Microsoft Sentinel Playbook Operator.'],
    ['Which role does Sentinel need to start a playbook from a rule?', 'Microsoft Sentinel Automation Contributor, on the playbook\'s resource group.'],
    ['Which role does a playbook need to comment on an incident?', 'Microsoft Sentinel Responder.'],
    ['Which condition replaces Incident provider in the Defender portal?', 'Analytic rule name.'],
    ['Why is the incident title a bad condition?', 'Defender can rename the incident when it adds alerts.'],
  ],
  quiz: [
    { q: 'A company is tested by a hired security team for two weeks, always from the same two addresses. The incidents should be closed with a tag, and real attacks must still be seen. What do you do?', o: ['Turn off the analytics rules for two weeks', 'Make an automation rule for the two addresses, with an expiration date', 'Make a playbook that closes all incidents, and stop it after two weeks', 'Set suppression to 24 hours in the analytics rules of the workspace'], a: 1, why: 'It touches only the testers\' incidents and ends by itself. The other answers also hide real attackers.' },
    { q: 'These rules exist. A new incident has High severity and comes from the test lab. What is the result?', x: 'Order 10  If High: assign to Tier 2\nOrder 20  If from test lab: set Low\nOrder 30  If Low: close', o: ['Owner Tier 2, severity Low, closed', 'No owner, severity Low, closed', 'Owner Tier 2, severity High, still open', 'Owner Tier 2, severity Low, open'], a: 0, why: 'Rule 10 still sees High. Rule 20 changes it to Low, and rule 30 sees that change. To keep it away from Tier 2, rule 20 must come first.' },
    { q: 'You make an automation rule with the trigger When alert is created. You cannot find the action Assign owner. Why?', o: ['You need the role Logic App Contributor', 'The analytics rule does not map any accounts', 'This trigger offers only Run playbook', 'The alert must come from Defender for Endpoint'], a: 2, why: 'An owner belongs to an incident. Use the trigger When incident is created.' },
    { q: 'Each new phishing incident must go to Tier 2 and get a list of five steps to follow. What is the simplest way?', o: ['An automation rule with Assign owner and Add task', 'A playbook with the incident trigger', 'A playbook with the entity trigger', 'An analytics rule with event grouping and two tasks'], a: 0, why: 'Both are built-in actions of a rule. A playbook would work as well, but it costs money and upkeep.' },
    { q: 'Before a user account is turned off, a manager must approve. This should start by itself for new incidents. What do you need?', o: ['An automation rule with two Change status actions', 'A playbook with the entity trigger, started by a rule', 'An automation rule with a five-minute expiration', 'An automation rule that runs a playbook with an approval step'], a: 3, why: 'Only a playbook can wait for an answer and change an account. A playbook with the entity trigger cannot be started by a rule.' },
    { q: 'In the automation rule wizard, your playbook is greyed out. What fixes it?', o: ['Give yourself Logic App Contributor on the resource group', 'Give Sentinel access with Manage playbook permissions', 'Give the playbook the role Microsoft Sentinel Reader', 'Give the analysts the role Playbook Operator'], a: 1, why: 'Sentinel starts the playbook with its own service account, and that needs Automation Contributor on the playbook\'s resource group.' },
    { q: 'A playbook starts and reads the incident. The step Add comment to incident fails with an access error. What do you do?', o: ['Give the playbook\'s identity the role Sentinel Responder', 'Give Sentinel the role Automation Contributor', 'Give the analyst the role Playbook Operator', 'Give the playbook\'s identity the role Logic App Operator'], a: 0, why: 'Reading works with Reader. To change or comment, the playbook needs Responder. Sentinel can start it already.' },
    { q: 'Tier 1 must be able to run one playbook from an incident, and must not be able to change it. They already have Microsoft Sentinel Responder. Which role do you add?', o: ['Logic App Contributor', 'Microsoft Sentinel Automation Contributor', 'Microsoft Sentinel Playbook Operator', 'Microsoft Sentinel Contributor'], a: 2, why: 'It is made for running playbooks by hand. Logic App Contributor could change them, and Automation Contributor is not for people.' },
    { q: 'After the move to the Defender portal, a rule that was meant for Sentinel also changes incidents from Defender for Office 365. How do you limit it?', o: ['Add a condition on Incident provider', 'Add a condition on Analytic rule name', 'Add a condition on the incident title', 'Give the rule a higher order number'], a: 1, why: 'Every incident now has the same provider, so that condition is gone. Titles can change.' },
    { q: 'A playbook must query a server that can be reached only on the company\'s private network. What do you choose?', o: ['A Consumption logic app, from a Sentinel template', 'A Standard logic app with a stateless workflow', 'A Consumption logic app with the entity trigger', 'A Standard logic app with a stateful workflow'], a: 3, why: 'Only Standard connects to a private network, and Sentinel does not support stateless workflows.' },
    { q: 'When an analyst raises an incident to High, a message must go out. A comment on an incident that is already High must not send one. Which trigger and condition do you use?', o: ['Incident is updated, severity changed to High', 'Incident is updated, severity equals High', 'Incident is created, severity equals High', 'Alert is created, analytic rule name is any'], a: 0, why: 'Equals High is also true when someone adds a comment. Changed to looks at the change itself.' },
    { q: 'Which two jobs need a playbook? (Choose two.)', o: ['Add a tag to incidents about servers', 'Look up a file hash in an outside service', 'Change the severity for test accounts', 'Open a ticket in another company\'s system', 'Close incidents until a given date'], a: [1, 3], why: 'Both reach outside Sentinel. Tags, severity, and status are built-in actions of an automation rule.' },
    { q: 'A rule has three actions: run playbook A, run playbook B, change status. Playbook A takes 20 minutes. What happens?', o: ['The rule stops with an error after 2 minutes', 'Playbook B and the status wait until A has finished its work', 'After 2 minutes the rule goes on, and A keeps running', 'All three actions start at the same moment'], a: 2, why: 'The rule waits for a playbook for up to 2 minutes. If B needs the result of A, put both jobs in one playbook.' },
    { q: 'Which person can create an automation rule that runs an existing playbook, with the least rights?', o: ['One with Microsoft Sentinel Contributor', 'One with Logic App Contributor', 'One with Microsoft Sentinel Reader', 'One with Owner on the whole Azure subscription'], a: 0, why: 'Contributor can make automation rules and attach playbooks. Logic App Contributor builds playbooks but has no rights in Sentinel.' },
  ],
};
