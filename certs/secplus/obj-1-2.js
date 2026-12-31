// Lesson 1.2: change management. The desk of the advisory board and the time line are in fig-1-2.js.
const C = { go: '#3451d1', back: '#d4890b', ok: '#0e9f8e', bad: '#c8333b', doc: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const vote = (a, yes, back, no) => ({ l: 'What do you decide?', a, o: [['Approve', yes], ['Send back', back], ['Reject', no]] });

const data = {
  start: {
    problem: 'A store swaps its firewall at noon, without telling anyone. Card payments stop. Nobody knows which setting is missing, and the old device is already wiped. The change was well meant. What should have stopped it?',
    idea: 'Most outages come from our own changes. So answer the hard questions <b>before</b> the change, while the old state still works.',
    points: ['<b>What can it break?</b>', '<b>How do we get back?</b>', '<b>Who has to know, and who says yes?</b>'],
    know: ['Read a change request and find the part that is missing', 'Decide whether to go back or to fail forward', 'Plan a window in which the way back also fits', 'Explain what a change does to allow lists, services, and dependencies', 'Say why diagrams and version control are security controls'],
  },
  flow: {
    title: 'The life of a change', rows: [
      ['1', 'Request', 'What, why, and who owns it. One person is responsible to the end.', C.go],
      ['2', 'Impact analysis', 'What depends on it? Which users and which security controls does it touch?', C.go],
      ['3', 'Test', 'Try it on a copy that is close to the real system, and write down the results.', C.go],
      ['4', 'Backout plan', 'The way back, step by step, with a sign that says when to use it.', C.go],
      ['5', 'Approval', 'The CAB reads all of the above. Until here, nothing real has been touched.', C.doc],
      ['6', 'Schedule and tell', 'Pick a maintenance window. Tell everybody who will notice.', C.ok],
      ['7', 'Make the change', 'Follow the written steps, and check that everything works.', C.ok],
      ['8', 'Update the documents', 'Diagrams, procedures, and version control now show the new state. Then close the request.', C.doc],
    ],
    end: 'Five of the eight steps come before anybody touches the system. That is where a mistake is still cheap.',
  },
  askWhy: {
    q: 'Omar opens a port on the firewall for a quick test and forgets it. Three weeks later, an attacker comes in through this port. Why is this a <b>change management</b> failure, and not only a firewall failure?',
    o: [
      ['Because Omar may never touch the firewall', false, 'Changing it can be part of the job. What was missing around the change?'],
      ['Because the firewall should have closed the port by itself', false, 'It does what the rules say. Who could have known about this rule?'],
      ['Because nobody knew about the change, so nobody could question it or undo it', true, 'The firewall did its job. A request with an owner and an end date would have closed the port again.'],
      ['Because tests are forbidden', false, 'Tests are wanted, but where, and with what kind of record?'],
    ],
  },
  window: {
    title: 'Does the way back fit into the window?', ticks: ['22:00', '23:00', '00:00', '01:00', '02:00'],
    rows: [
      { t: 'Plan A', ok: true, parts: [['Change', 1, C.go], ['Test', 1, C.ok], ['Reserve', 1, ''], ['Way back', 1, C.back]], point: [3, 'Last decision: 01:00.'], note: 'The way back takes one hour, so it must start at 01:00 at the latest.' },
      { t: 'Plan B', ok: false, parts: [['Change', 3, C.go], ['Test', 1, C.ok]], point: [3, 'Last decision: 01:00.'], note: 'At 01:00 the change has just ended, and nothing is tested. The way back no longer fits.' },
    ],
    end: 'Count from the end: the end of the window, minus the time for the way back, is the last moment to decide.',
  },
  example: {
    title: 'Restart the domain controller at noon?', q: 'A request says: "Restart DC-01 today at 12:00 to finish an update. Takes 5 minutes. Impact: none." How does an experienced reader take it apart?',
    rows: [
      ['"Restart DC-01"', ['What depends on it?', 'Everybody signs in through DC-01', 'File shares and Wi-Fi ask it too'], '"Impact: none" is wrong. Name the <b>dependencies</b>.'],
      ['"Takes 5 minutes"', 'Five minutes if all goes well. And if the server does not start again? There is no word about it.', 'Ask for a <b>backout plan</b>: a snapshot from before the update.'],
      ['"Today at 12:00"', 'All 60 people are at work at that time.', 'Move it into the <b>maintenance window</b>, and tell people.'],
      ['The update closes a security hole.', 'So it is needed. The idea is good, only the plan is not ready.', '<b>Send it back</b>, do not reject it.'],
    ],
    end: 'ask of each line: what if this goes wrong? "None" and "we will see" are answers that nobody has checked.',
  },
  desk: {
    title: 'You sit on the change advisory board', hint: 'Seven rows, one decision', save: 'cab', rowq: 'Tap the row that speaks against it. If all are fine, tap none:', need: 'One of these rows is a problem. Which one leaves a question open?',
    idle: 'Read all rows, then decide.', end: '<b>Send back:</b> a good idea, but the request is not ready. <b>Reject:</b> the change itself is too dangerous, however well it is described.',
    cases: [
      { id: '12-label', t: 'Rule', q: 'The warehouse needs a new label service. May the firewall rule go live?', rows: [['Change', 'Add <code>203.0.113.80</code>, port 443, to the allow list of fw01'], ['Owner', 'Omar Reyes'], ['Impact', 'One more address. No restart, no other rule changes'], ['Test results', 'Worked on the test firewall. Record attached'], ['Backout plan', 'If orders fail for 10 minutes: remove the rule, 2 minutes'], ['Window', 'Tuesday, 22:00 to 23:00. Change: 5 minutes'], ['Informed', 'Sam (warehouse), Lena (sales), help desk']],
        want: [], near: { 0: 'One exact address and one port: this is as narrow as a rule can be.', 5: 'Five minutes for the change and two for the way back fit easily into an hour.', 4: 'It has a sign, a step, and a time. That is a good plan.' }, miss: 'This row is complete. Is there really a problem in this request?',
        ask: [vote(0, '', 'What would you ask for? Every row has an answer.', 'The rule is narrow, tested, and easy to undo. What would be the danger?')], note: 'Owner, impact, test, way back, window, and people: all there. A good request gets a quick yes.' },
      { id: '12-shop', t: 'Shop', q: 'Nora wants to update the shop software on WEB-01. Is the request ready?', rows: [['Change', 'Shop software 8.2 to 8.3 on WEB-01'], ['Owner', 'Nora Patel'], ['Impact', 'Shop is down for 20 minutes. Service restart'], ['Test results', 'Ran for a week on the test shop. Record attached'], ['Backout plan', 'We will see if something goes wrong'], ['Window', 'Sunday, 02:00 to 05:00. Change: 40 minutes'], ['Informed', 'Sales, help desk, notice on the shop page']],
        want: [4], near: { 2: 'Downtime is allowed if it is planned and people know about it.', 3: 'A week on a test system with a record is a good test.' }, miss: 'This row answers its question. Look for one that puts the answer off until later.',
        ask: [vote(1, 'And if the shop does not start on Sunday at 02:40? Nobody has a plan.', '', 'The update is a good idea and well tested. Is one missing part a reason to refuse it for good?')], note: 'The way back must be written <b>before</b> approval. In the night, with the shop down, nobody plans well. Nora adds the steps and comes back.' },
      { id: '12-address', t: 'Address', q: 'The file server FS-01 should get a new address. Nightly backup: <code>BK-01 copies from 10.20.1.21</code>. Is the request ready?', rows: [['Change', 'FS-01 from <code>10.20.1.21</code> to <code>10.20.1.40</code>'], ['Owner', 'Omar Reyes'], ['Impact', 'None. It is only a number'], ['Test results', 'New address answers in the test network'], ['Backout plan', 'If shares fail for 15 minutes: set the old address, 5 minutes'], ['Window', 'Saturday, 20:00 to 23:00. Change: 15 minutes'], ['Informed', 'All staff, by email']],
        want: [2], near: { 3: 'The test is short, but it was done. Who else uses the old address?', 0: 'Changing an address is normal. What happens to those who know the old one?' }, miss: 'This row is fine. Compare the rows with what you know about the backup.',
        ask: [vote(1, 'Then the backup finds no server on Saturday night, and maybe nobody notices for weeks.', '', 'A new address is no danger in itself. What has the owner overlooked?')], note: 'The backup uses the old address. That is a <b>dependency</b>. Firewall rules and scripts may use it too. The owner has to look for all of them first.' },
      { id: '12-open', t: 'Database', q: 'Working from home should become easier. May this change go live?', rows: [['Change', 'fw01: allow any address on the internet to reach DB-01'], ['Owner', 'Nora Patel'], ['Impact', 'No downtime. Developers reach the database from home'], ['Test results', 'Worked from two home networks. Record attached'], ['Backout plan', 'Remove the rule, 2 minutes'], ['Window', 'Wednesday, 22:00 to 23:00. Change: 5 minutes'], ['Informed', 'Developers, help desk']],
        want: [0], near: { 2: 'It names no downtime, but it also hides something. Look at the change itself.', 3: 'It works, that is true. It works for attackers too. Which row says so?' }, miss: 'This row is well filled in. Read what the change really does.',
        ask: [vote(2, 'All customer data would be one password away from the whole internet.', 'Which better wording would help? The danger is not in the paperwork.', '')], note: 'A perfect form does not make a dangerous change safe. The goal is fine, so Nora can ask for another way, such as VPN.' },
      { id: '12-time', t: 'Payroll', q: 'The payroll database gets a new version. Is the request ready?', rows: [['Change', 'Payroll database, new major version'], ['Owner', 'Marcus Bell'], ['Impact', 'Payroll is down all evening. Nothing else uses it'], ['Test results', 'Test copy: change 90 minutes, all reports correct'], ['Backout plan', 'If the reports are wrong: restore the snapshot, 60 minutes'], ['Window', 'Thursday, 22:00 to 24:00'], ['Informed', 'Theo (finance), Grace (HR)']],
        want: [5], near: { 3: 'A good test, and it gives you a number. Use it.', 4: 'A sign, a step, and a time. Now add the time to that of the change.' }, miss: 'This row is fine alone. Add up the minutes in the other rows.',
        ask: [vote(1, 'At 23:30 the change is done. If the reports are wrong, the way back ends at 00:30.', '', 'Everything is well prepared. Which small thing would make it fit?')], note: '90 minutes for the change plus 60 for the way back are two and a half hours. The window has two. Marcus needs a longer one.' },
      { id: '12-urgent', t: 'Urgent', q: 'Attackers use a hole in the shop software <b>today</b>. May the emergency patch go in at once?', rows: [['Change', 'Emergency patch for the shop software on WEB-01'], ['Owner', 'Nora Patel'], ['Impact', 'Shop is down for 10 minutes. Service restart'], ['Test results', 'Two hours on the test shop: orders and payments work'], ['Backout plan', 'None: the old version is under attack. We <b>fail forward</b>, with the maker on call'], ['Window', 'Today, 18:00 to 20:00. Change: 10 minutes'], ['Informed', 'Ada, Marcus, sales. Full record follows tomorrow']],
        want: [], near: { 4: 'Going back would open the hole again. Here, fixing forward is a decision with a reason.', 3: 'Two hours are short. But what would another week of testing cost today?', 5: 'It is early in the evening. Compare it with an open hole during the night.' }, miss: 'This row is fine for an emergency.',
        ask: [vote(0, '', 'Every hour of waiting is an hour for the attackers. Which answer is really missing?', 'Then the hole stays open. Which of the two is more dangerous?')], note: 'An emergency change is faster, but not secret: a few people approve it, and the full record follows. Failing forward fits, because the old state is unsafe.' },
    ],
  },
  askBack: {
    q: 'A database change goes wrong. For 30 minutes, customers have already written <b>new orders</b> in the new format. Why is going back not the easy way out?',
    o: [
      ['Because the snapshot is from before the change, so those orders would be lost', true, 'The old version can\'t read the new format either. If the fault is small and known, failing forward can cost less.'],
      ['Because a backout is never allowed after the start', false, 'It is allowed, that is what the plan is for. What is in the database now that was not there before?'],
      ['Because the CAB must meet again first', false, 'The plan was approved together with the change. Think about the data.'],
      ['Because a restore always takes longer than a repair', false, 'Not always. Something else happened in these 30 minutes.'],
    ],
  },
  block: {
    title: 'The forgotten line in the allow list',
    intro: 'A new firewall allows only what is on its list. Nobody wrote down that the cash desk talks to the payment company.',
    vb: [700, 150],
    nodes: [{ id: 'till', x: 90, y: 75, label: 'Cash desk', sub: 'store 2' }, { id: 'fw', x: 350, y: 75, label: 'Firewall', sub: 'old rules' }, { id: 'pay', x: 600, y: 75, label: 'Payment company', sub: '198.51.100.80' }],
    edges: [['till', 'fw'], ['fw', 'pay']],
    mobile: { vb: [330, 330], pos: { pay: [165, 40], fw: [165, 165], till: [165, 290] } },
    steps: [
      { ph: 'Before the change', color: C.ok, path: ['till', 'fw', 'pay'], l: 'Pay $48', t: 'The old firewall has a rule for this address. It is in no document.' },
      { ph: 'Before the change', color: C.ok, path: ['pay', 'fw', 'till'], l: 'Approved', t: 'The answer comes back, and the customer gets a receipt.' },
      { ph: 'After the change', color: C.bad, path: ['till', 'fw'], l: 'Pay $48', t: 'The new firewall does not find the address on its list, and drops the request. The cash desk gets <b>no answer</b> and waits.', subs: { fw: '!not on the list' } },
      { ph: 'After the fix', color: C.go, path: ['till', 'fw', 'pay'], l: 'Pay $48', t: 'The address is on the new list now, and in the document as well.', subs: { fw: 'rule added' } },
      { ph: 'After the fix', color: C.go, path: ['pay', 'fw', 'till'], l: 'Approved', t: 'Payments work again. An impact analysis would have found this line in a quiet hour.' },
    ],
  },
  askList: {
    q: 'A program is on the allow list by its <b>hash</b>. On Monday the maker sends an update, and the program no longer starts. Why?',
    o: [
      ['The update is infected', false, 'Possible, but not likely. What happens to the hash of a file with every update?'],
      ['The new file has a new hash, and that one is not on the list', true, 'To the list, it is an unknown program. So updating the allow list belongs <b>into</b> the change, before the new version arrives.'],
      ['Allow lists only work for addresses', false, 'They work for programs, addresses, and mail senders. What identifies the program here?'],
      ['The list has to be restarted', false, 'The list works, it even works exactly. What does it compare?'],
    ],
  },
  terms: {
    title: 'What does the technician need to think of?', items: [
      { q: 'After the update, the antivirus service does not start again.', o: ['Service restart', 'Version control', 'Deny list', 'Ownership'], a: 0, why: 'A restart can fail. If it is a security service, the computer is unprotected until somebody notices.' },
      { q: 'During the upgrade of the switch, nobody may work on the same switch.', o: ['Dependency', 'Restricted activity', 'Fail forward', 'Test result'], a: 1, why: 'Restricted activities are things that must not happen during a change. Otherwise nobody knows which change caused a fault.' },
      { q: 'The shop stops, although only the DNS server was changed.', o: ['Legacy application', 'Allow list', 'Dependency', 'Maintenance window'], a: 2, why: 'The shop needs DNS to find its database. The impact analysis has to find such links.' },
      { q: 'A program from 2009 supports only an old TLS version. The server update turns that version off.', o: ['Restricted activity', 'Service restart', 'Stakeholder', 'Legacy application'], a: 3, why: 'Old programs often break when something around them becomes newer. They need more tests.' },
      { q: 'Users must close and reopen the program, and lose what they did not save.', o: ['Application restart', 'Backout plan', 'Impact analysis', 'Deny list'], a: 0, why: 'An application restart ends the sessions of its users. Tell them before.' },
    ],
  },
  steps: { title: 'Put the change in order', steps: ['Write the request and name an owner', 'Find out what depends on the system', 'Test it and record the results', 'Write the backout plan', 'Get approval from the board', 'Make the change in the window', 'Check that everything works', 'Update the diagram and close the request'],
    notes: ['Without an owner, nobody finishes it', 'The impact analysis', 'The board reads them', 'Before approval, not after', 'It judges the four parts above', 'Users have been told', 'If not: go back, or fail forward', 'The next person trusts it'] },
  recall: { id: '12', items: [
    ['Why is change management part of a security exam?', 'An uncontrolled change can open a hole, switch off a control, or cause an outage that looks like an attack.'],
    ['When do you go back, and when do you fail forward?', ['It depends on the old state:', '<b>Back:</b> the old state is safe, and the cause is unknown', '<b>Forward:</b> the fault is small and known, or going back is impossible or worse']],
    ['How do you find the last moment for a decision in a window?', 'Take the end of the window and subtract the time for the way back. After that moment, you can\'t return in time.'],
    ['Why does an update break an allow list?', 'The new version has another hash, address, or publisher. The list knows only the old one and blocks the rest.'],
    ['Why is an old network diagram a security risk?', 'In an incident, people act on it. They isolate the wrong device, or do not know that a way in exists.'],
    ['What does version control add to a change ticket?', 'The ticket says that a change was allowed. Version control shows exactly what changed, who did it, and how to undo it.'],
  ] },
};

export default {
  id: '1-2', minutes: 45,
  summary: 'Sit on the change advisory board: read six requests, find what is missing, and approve, send back, or reject them.',
  data,
  widgets: { cabdesk: (el, d) => import('./fig-1-2.js').then(m => m.cabdesk(el, d)), winbar: (el, d) => import('./fig-1-2.js').then(m => m.winbar(el, d)) },
  sections: [
    { id: 'why', title: 'From request to done', covers: [0], html: `
<p class="lede">Change management is a set of questions, in a fixed order. Most of them come before the change.</p>
<div data-w="steps" data-d="flow"></div>
<div data-w="ask" data-d="askWhy"></div>` },
    { id: 'process', title: 'The parts of a request', covers: [0], html: `
<p class="lede">Each part answers one question. If the answer is missing, the change is not ready.</p>
${T(['Part', 'Question', 'Good answer'], [
  ['<b>Ownership</b>', 'Who is responsible for the result?', 'One name. The owner may let others do the work'],
  ['<b>Stakeholders</b>', 'Who notices it, or has a say?', 'Users, security, help desk, supplier, customers'],
  ['<b>Impact analysis</b>', 'What can break, and what depends on it?', 'A list of systems, users, and security controls'],
  ['<b>Test results</b>', 'How do we know that it works?', 'A record from a test system that is close to the real one'],
  ['<b>Backout plan</b>', 'How do we return to the old state?', 'Steps, a time, and a sign: "if sign-in fails for 10 minutes"'],
  ['<b>Maintenance window</b>', 'When does downtime hurt least?', 'An agreed time, long enough for the way back too'],
  ['<b>SOP</b>', 'Which steps do we follow?', 'Written instructions, so that everybody does it the same way'],
])}
<div class="callout note"><b>Change advisory board (CAB)</b> People from IT, security, and the business read the request and judge the risk. This is the <b>approval process</b>. The board does not do the work itself.</div>
<h3>The window must hold two trips</h3>
<div data-w="winbar" data-d="window"></div>
<h3>Three speeds of approval <span class="tag">beyond</span></h3>
<ul><li><b>Standard change:</b> low risk, done many times, approved in advance.</li>
<li><b>Normal change:</b> goes to the board.</li>
<li><b>Emergency change:</b> a few people approve it at once. The complete record follows afterwards.</li></ul>` },
    { id: 'fail', title: 'It went wrong. Back or forward?', covers: [0], html: `
<p class="lede">The change has failed. There are two honest ways out, and one question between them: is the old state still a good place?</p>
${T(['', 'Backout', 'Fail forward'], [
  ['<b>What you do</b>', 'Return to the old state', 'Keep the change, and repair it with another change'],
  ['<b>Fits when</b>', 'The old state is safe, a backup exists, or the cause is unknown', 'The fault is small and known, or going back is impossible or worse'],
  ['<b>Typical case</b>', 'A set of firewall rules that blocks the wrong traffic', 'A database with new data in a new format'],
  ['<b>Risk</b>', 'Opens the old hole again, and loses new data', 'A longer time in a broken state, and a hasty repair'],
])}
<div data-w="ask" data-d="askBack"></div>
<div class="callout trap"><b>Exam trap</b> Three terms sound alike. <b>Fail forward</b>: repair the change. <b>Failover</b>: a second system takes over. <b>Fail open</b>: a broken control lets everything pass.</div>` },
    { id: 'desk', title: 'Your decision', covers: [0], html: `
<p class="lede">Six requests wait for you. Read them like someone who will be woken up if they fail.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="cabdesk" data-d="desk"></div>` },
    { id: 'tech', title: 'What a change does to systems', covers: [1], html: `
<p class="lede">The request looks harmless on paper. These are the places where it hurts in practice.</p>
${T(['Term', 'What happens', 'Think of'], [
  ['<b>Allow list</b>', 'Only what is on it may pass or run', 'Add the new address or version first'],
  ['<b>Deny list</b>', 'All may pass, except what is on it', 'New threats are not on it yet'],
  ['<b>Restricted activities</b>', 'Things nobody may do during the change', 'No second change on the same system'],
  ['<b>Downtime</b>', 'The service is not available', 'Say from when to when, and tell everybody'],
  ['<b>Service restart</b>', 'One service stops and starts. Its sessions end', 'Did the security service really start again?'],
  ['<b>Application restart</b>', 'The whole program starts again', 'Users lose what they have not saved'],
  ['<b>Legacy applications</b>', 'Old programs, often without support', 'More tests, and a control that protects them'],
  ['<b>Dependencies</b>', 'Other systems need this one', 'DNS, sign-in, certificates, and databases have the most'],
])}
<div data-w="pflow" data-d="block"></div>
<div data-w="ask" data-d="askList"></div>
<div data-w="pick" data-d="terms"></div>` },
    { id: 'docs', title: 'Write it down', covers: [2, 3], html: `
<p class="lede">A change is finished when the documents tell the truth again.</p>
<ul><li><b>Update diagrams:</b> in an incident, people isolate devices with the network diagram in hand. An old one sends them to the wrong switch.</li>
<li><b>Update policies and procedures:</b> an old instruction makes the next person undo your change, or repeat the old mistake.</li></ul>
<h3>Version control</h3>
<p>Version control keeps <b>every</b> version of a file, with who, when, and why. It suits code, scripts, settings, and documents.</p>
<pre class="code">$ git log
commit f38aeba5acdee018bc848521bdfd49f6338be7b6
Author: Omar Reyes &lt;o.reyes@birchline.example&gt;
Date:   Tue Dec 1 22:14:07 2026 -0600

    fw01: allow label service, CHG-1042</pre>
<p>What exactly did Omar change? Compare it with the version before:</p>
<pre class="code">$ git diff HEAD~1
diff --git a/fw01.rules b/fw01.rules
index 4d9d15d..fc3fb21 100644
--- a/fw01.rules
+++ b/fw01.rules
@@ -1,2 +1,3 @@
 allow 198.51.100.80 443  # card payments
+allow 203.0.113.80 443   # label service
 deny  any any</pre>
<ul><li><b>The plus</b> marks a new line. A minus would mark a removed one.</li>
<li><b>CHG-1042</b> is the number of the request. So you find out who approved it, and why.</li>
<li><b>To undo it,</b> <code>git revert</code> makes a new version without this line. The history stays complete.</li></ul>
${T(['Often mixed up', 'Question it answers'], [
  ['<b>Change management</b>', 'May this change happen, and when?'],
  ['<b>Version control</b>', 'What exactly changed in the file, and who did it?'],
  ['<b>Configuration management</b> <span class="tag">beyond</span>', 'Is the system still in the state we agreed on?'],
])}
<div data-w="order" data-d="steps"></div>` },
  ],
  traps: [
    'The backout plan is written before approval, not when something fails.',
    'An emergency change skips the waiting, not the documentation.',
    'Fail forward is a decision to repair onward. It does not mean ignoring the fault.',
    'The CAB approves or refuses. It does not carry out the change.',
    'The maintenance window must be long enough for the change and for the way back.',
    'An update can break an allow list, because the file has a new hash.',
    'An allow list blocks everything unknown. A deny list allows everything unknown.',
    'A change is not finished until diagrams and procedures are updated.',
  ],
  cards: [
    ['What does the CAB do?', 'It reads change requests, judges the risk, and approves, defers, or rejects them.'],
    ['What is ownership of a change?', 'One named person is responsible for the change and its result.'],
    ['Who are the stakeholders of a change?', 'Everybody who is affected or has a say: users, security, help desk, suppliers, customers.'],
    ['What is an impact analysis?', 'It finds out what could break, who is affected, and what depends on the system.'],
    ['What are test results good for?', 'They are the proof for the board that the change works on a similar system.'],
    ['What belongs in a backout plan?', 'The steps back to the old state, the time they take, and the sign that starts them.'],
    ['What does fail forward mean?', 'Keep the failed change and repair it with a further change, instead of going back.'],
    ['When is failing forward better than going back?', 'When the fault is small and known, or when the old state is unsafe or no longer possible.'],
    ['What is a maintenance window?', 'An agreed time in which downtime is acceptable.'],
    ['Window until 02:00, way back takes 1 hour. When is the last decision?', 'At 01:00.'],
    ['What is an SOP?', 'Written steps for routine work, so that everybody does it the same way.'],
    ['What is an allow list?', 'Only listed items may run or pass. Everything else is blocked.'],
    ['What is a deny list?', 'Listed items are blocked. Everything else is allowed.'],
    ['Which one is stricter: allow list or deny list?', 'The allow list. It also stops what nobody has seen before, but needs more care.'],
    ['What are restricted activities in a change?', 'Things that must not be done during it, such as a second change on the same system.'],
    ['What is the security risk of a service restart?', 'A protection service may not start again, and nobody notices.'],
    ['What is the difference between a service restart and an application restart?', 'The first restarts one background service. The second restarts the whole program, and users lose unsaved work.'],
    ['Why are legacy applications a problem in a change?', 'They are old and often unsupported, so a newer system around them can break them.'],
    ['Which systems have the most dependencies?', 'DNS, sign-in, certificates, and databases.'],
    ['Why do you update diagrams after a change?', 'In an incident, people act on the diagram. A wrong one leads to wrong decisions.'],
    ['What does version control record?', 'Every version of a file, with who changed it, when, and why.'],
    ['Fail forward or failover?', 'Fail forward repairs a change. Failover lets a second system take over.'],
    ['What happens to documentation in an emergency change?', 'It is completed afterwards. It is never skipped.'],
  ],
  quiz: [
    { q: 'An administrator plans to replace a core switch. Which of the following should be ready before the change advisory board decides?', o: ['The invoice for the old switch', 'A plan for returning to the old switch', 'A report on the first week with the new switch', 'An updated diagram that shows the finished state'], a: 1, why: 'The backout plan is part of what the board judges. The report and the final diagram can only come after the change.' },
    { q: 'After a server update, a tool for remote support no longer starts. The security log shows this line. What is the most likely cause?', x: '09:12:40 WS-HELP-01 appcontrol BLOCK\n  file=support.exe version=5.1\n  reason=hash not on allow list', o: ['The tool was infected during the update', 'The deny list contains the old version', 'The user has no administrator rights', 'The new version was not added to the list'], a: 3, why: 'The new version has a new hash. An allow list blocks whatever it does not know. That step was missing in the change.' },
    { q: 'A database upgrade fails after customers have entered new orders for an hour. The fault is known, and a small fix is ready. Which of the following is the best next step?', o: ['Fail forward with the fix', 'Restore the snapshot from before the upgrade', 'Close the request as successful', 'Fail over to an empty database'], a: 0, why: 'The fault is small and known, and going back would lose an hour of orders. A restore fits when the old state is safe and nothing new would be lost.' },
    { q: 'A window runs from 20:00 to 24:00. The change takes two hours, and going back takes 90 minutes. When is the latest time to decide to go back?', o: ['20:00', '22:00', '22:30', '24:00'], a: 2, why: '24:00 minus 90 minutes is 22:30. At 22:00 the change is just done, so 30 minutes are left for testing.' },
    { q: 'The help desk gets 200 calls because a sign-in page looks different. The change was tested, approved, and works. Which part of the process was missed?', o: ['The impact analysis of the servers', 'Informing the stakeholders', 'The backout plan', 'Version control'], a: 1, why: 'Users and the help desk are stakeholders. Nobody told them. The change itself works, so there is nothing to undo.' },
    { q: 'A technician patches a server at night. In the morning, the server runs, but no antivirus alerts arrive. What should the technician check first?', o: ['Whether the network diagram is current', 'Whether the board has approved the patch', 'Whether the users have saved their work', 'Whether the antivirus service started again'], a: 3, why: 'A patch often restarts services, and one can fail to start. The missing alerts point to exactly this service.' },
    { q: 'An attacker uses a flaw in a web server. A patch exists, and the next board meeting is in ten days. Which of the following is the best action?', o: ['Use the emergency process, and complete the record afterwards', 'Wait for the meeting, because every change needs the full board', 'Install the patch without a record, because speed counts', 'Switch off change management until the attack is over'], a: 0, why: 'An emergency change gets a fast approval by a few people. The documentation follows. Without any record, nobody knows what was done.' },
    { q: 'During an incident, the team unplugs a switch that has carried no traffic for a year. The infected server stays online. Which step was most likely missed in the past?', o: ['Testing a backout plan', 'Restarting a service', 'Updating the network diagram', 'Choosing a maintenance window'], a: 2, why: 'The team trusted an old diagram. After each change to the network, the diagram has to be updated.' },
    { q: 'A company wants to know who changed line 40 of a firewall configuration, when, and what stood there before. Which of the following shows this best?', o: ['The minutes of the change advisory board', 'A version control system', 'The maintenance calendar', 'A deny list'], a: 1, why: 'Version control keeps each version with author, time, and content. The minutes show that a change was approved, but not the exact line.' },
    { q: 'An administrator moves DNS to a new server. A reporting tool that has the old address in its settings stops. Which of the following would have prevented this?', o: ['A longer maintenance window', 'A second approval by the board', 'A faster new server', 'A search for dependencies'], a: 3, why: 'The tool depended on the old address. An impact analysis looks for such links. A longer window only gives more time to repair.' },
    { q: 'A kiosk may run only one program. New malware that nobody knows yet must not run either. Which of the following fits best?', o: ['An allow list with this program', 'A deny list with all known malware', 'A deny list with this program', 'A restart every night'], a: 0, why: 'An allow list blocks everything else, also unknown programs. A deny list stops only what is already on it.' },
    { q: 'What does this output show?', x: '$ git diff HEAD~1\n@@ -4,3 +4,3 @@\n allow 10.20.5.0/24 443\n-deny  any 23\n+allow any 23\n deny  any any', o: ['A new rule was added, and all old rules stayed', 'The last rule was removed from the file', 'Port 23 was blocked, and is now open', 'Port 443 was closed for the staff network'], a: 2, why: 'The minus line is the old one, and the plus line is the new one. Port 23 is Telnet, which sends everything in plain text. Such a change needs a question.' },
    { q: 'Two teams change the same server in the same night. It fails, and nobody can say which change was the cause. Which rule would have helped most?', o: ['All changes need two owners', 'No other work on a system during its change', 'Every server must be restarted twice', 'Only the vendor may change servers'], a: 1, why: 'Such a rule is a restricted activity. One change at a time makes the cause clear, and the way back too.' },
    { q: 'A program from 2008 controls the doors of a warehouse. The operating system below it will be upgraded. Which of the following should the owner plan?', o: ['More tests, because old programs often break on new systems', 'No tests, because the program itself is not changed', 'A change without a backout plan, because the program is old', 'An application restart, which updates the program'], a: 0, why: 'A legacy application depends on what is below it. The upgrade changes exactly that. A restart does not update anything.' },
    { q: 'Which two statements about the change advisory board are true?', o: ['It installs the approved changes', 'It judges the risk of a change before it happens', 'It is needed only for changes to software', 'It has members from IT, security, and the business', 'It writes the code for a fix'], a: [1, 3], why: 'The board judges and decides, with several points of view. The owner and the technicians do the work, for hardware, software, and settings.' },
    { q: 'A technician follows the same written steps for each new laptop, and so does every colleague. What is this document called?', o: ['An impact analysis', 'A backout plan', 'A change request', 'A standard operating procedure'], a: 3, why: 'An SOP describes routine work step by step. A backout plan describes only the way back from one change.' },
  ],
};
