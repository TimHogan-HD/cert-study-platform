// Lesson 3.4b: backups, testing, and recovery metrics. The time line, the planner, and the backup sets are in fig-3-4b.js.
const C = { net: '#3451d1', ok: '#0e9f8e', bad: '#c8333b', cost: '#d4890b', id: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'The file server of Birchline Books dies on a Thursday afternoon. "No problem," says Marcus, "we have backups." How much work is lost, and when can people work again?',
    idea: 'Those are <b>two different questions</b>. One looks back from the failure, to the last good copy. The other looks forward, to the moment when everything runs again.',
    points: ['<b>Back:</b> how much data may we lose? RPO', '<b>Forward:</b> how long may we be down? RTO', '<b>Both are decided before the failure,</b> by the business'],
    know: ['Read RPO and RTO from a time line, and say if they were met', 'Work out MTTR and MTBF', 'Choose how often to copy, and where to keep the copies', 'Say why locked backups survive ransomware', 'Tell a simulation, a parallel test, and a failover test apart'],
  },
  day: {
    title: 'RPO and RTO during an outage', lost: 9, down: 4, rpo: 12, rto: 3, win: 14,
    rows: [['Last good backup', '02:00'], ['Data lost', '9 hours'], ['Failure', '11:00'], ['Allowed by the RPO', '12 hours: met'], ['Works again', '15:00'], ['Down', '4 hours'], ['To improve', 'The recovery'], ['Allowed by the RTO', '3 hours: missed']],
    end: 'Everything written between 02:00 and 11:00 is gone. The upper bar shows what happened, and the lower one what was allowed.',
  },
  example: {
    title: 'Does the backup meet the targets?', q: 'A print shop has an order system: RPO 4 hours, RTO 6 hours. It is copied every night at 01:00. This case is made up.',
    rows: [
      ['It fails at 16:00.', 'The last copy is from 01:00. All orders since then are gone: 15 hours.', '15 is more than 4. The <b>RPO is missed</b>.'],
      ['It runs again at 20:30.', 'From 16:00 to 20:30 are 4.5 hours.', '4.5 is less than 6. The <b>RTO is met</b>.'],
      ['The manager wants to pay for a hot site.', ['That sounds strong. But it makes recovery faster', 'Recovery was fast enough', 'The loss came from old copies'], 'Say no. <b>Copy more often</b>: at least every 4 hours.'],
    ],
    end: 'measure back for the RPO and forward for the RTO. Then fix the side that failed.',
  },
  askSide: {
    q: 'A company moves its backup from once a night to <b>once an hour</b>. Restoring still takes 5 hours. What gets better?',
    o: [
      ['The downtime after a failure', false, 'The restore still takes 5 hours. Which side of the failure does a newer copy change?'],
      ['The time between two failures', false, 'A copy does not make the server more reliable. What does it save?'],
      ['The amount of data that is lost', true, 'At worst, one hour is lost and not a whole day. That is the <b>RPO</b> side. To be back sooner, the company needs a faster restore or a standby system.'],
      ['Both the loss and the downtime', false, 'One of the two did not change at all in the text. Which one?'],
    ],
  },
  askMtbf: {
    q: 'A disk has an MTBF of 1,000,000 hours. That is 114 years. What does this tell you about <b>your</b> disk?',
    o: [
      ['It will run for about 114 years', false, 'Nobody has tested one for that long. Over how many disks is such a number averaged?'],
      ['It is an average over many disks, so yours can fail tomorrow', true, 'With 1,000 such disks, expect about one failure every 1,000 hours, which is every six weeks. For one disk, you still need a backup.'],
      ['It can\'t fail in the first year', false, 'An average gives no promise for a single part. What does the first letter M stand for?'],
      ['It takes 1,000,000 hours to repair', false, 'That would be the repair time. Which of the two values speaks of the time between failures?'],
    ],
  },
  kinds: {
    title: 'The server fails on Thursday morning. Which copies do you need?', days: ['Sun', 'Mon', 'Tue', 'Wed'],
    rows: [
      ['Full', [[100, 0, 'All'], [100, 0, 'All'], [100, 0, 'All'], [100, 1, 'All']], 'Restore <b>1 set</b>: the last one'],
      ['Differential', [[100, 1, 'Full'], [18, 0, 'Since Sun'], [36, 0, 'Since Sun'], [54, 1, 'Since Sun']], 'Restore <b>2 sets</b>: the full one and the last one'],
      ['Incremental', [[100, 1, 'Full'], [18, 1, 'Since Sun'], [18, 1, 'Since Mon'], [18, 1, 'Since Tue']], 'Restore <b>4 sets</b>, in order. If one is damaged, the later ones are useless'],
    ],
    end: 'The height shows the size of each copy. Blue ones are needed for the restore. Small copies are quick to make, but take longer to put back together.',
  },
  askScope: {
    q: 'Birchline backs up all servers every night. Its email is in the cloud, run by a provider. An employee empties a mailbox and leaves. After 90 days, a customer sues. What went wrong?',
    o: [
      ['The servers should have been copied every hour', false, 'The mailbox was not on these servers. Where was it?'],
      ['The backup job must have failed', false, 'It did exactly what it was told to do. What was it told to copy?'],
      ['The backups should have been encrypted', false, 'That protects a copy from being read. Is there a copy of this mailbox?'],
      ['The cloud mailboxes were never part of the backup', true, 'This is a gap in the <b>scope</b>. A provider keeps its service running, but keeps deleted data only for a short time. So list <b>all</b> places with data.'],
    ],
  },
  lock: {
    title: 'Immutable backup against a stolen account',
    intro: 'Suppose somebody has the password of <code>svc-backup</code>. This account may write and delete backups. Watch the last two steps.',
    vb: [700, 190],
    nodes: [
      { id: 'fs', x: 100, y: 95, label: 'FS-01', sub: '10.20.1.21' }, { id: 'bk', x: 340, y: 95, label: 'BK-01', sub: '10.20.1.10' }, { id: 'cl', x: 590, y: 95, label: 'Backup cloud', sub: 'empty' },
    ],
    edges: [['fs', 'bk'], ['bk', 'cl']],
    mobile: { vb: [330, 360], pos: { fs: [165, 45], bk: [165, 180], cl: [165, 315] } },
    steps: [
      { ph: 'The nightly backup', color: C.net, path: ['bk', 'fs'], l: 'Anything new?', t: 'The backup server asks the file server for all changed files.' },
      { ph: 'The nightly backup', color: C.net, path: ['fs', 'bk'], l: 'Files', t: 'The files come back.' },
      { ph: 'The nightly backup', color: C.net, path: ['bk', 'cl'], l: 'Copy', t: 'The copy goes to the cloud, encrypted.', subs: { cl: 'locked 30 days' } },
      { ph: 'The nightly backup', color: C.net, path: ['cl', 'bk'], l: 'Saved', t: 'The cloud confirms, and sets a date. Until then, nobody can change or delete this copy.' },
      { ph: 'The attack', color: C.bad, path: ['bk', 'cl'], l: 'Delete all', t: 'The attacker signs in as <code>svc-backup</code> and wants to delete the copies, before the files are encrypted.' },
      { ph: 'The attack', color: C.ok, path: ['cl', 'bk'], l: 'Denied', t: 'The password is right, and still the answer is no. The lock asks for the <b>date</b>, and not for the rights of the account.' },
    ],
  },
  askGreen: {
    q: 'The backup software shows "Job successful" every morning for two years. Then a restore fails. How can that be?',
    o: [
      ['The message only says that the copy was written', true, 'Whether it is complete and readable shows only in a <b>restore</b>. A missing key or a forgotten folder stays unseen for years. So test on a schedule.'],
      ['Backups expire after two years', false, 'Yesterday\'s copy is one day old. What did nobody do in these two years?'],
      ['The copies were too well encrypted', false, 'With the right key, encryption is no problem. But when would you notice that the key is missing?'],
      ['Restores work only on the same day', false, 'Then a backup would be useless. What exactly does the word successful refer to here?'],
    ],
  },
  plan: { title: 'Practice: choose a recovery plan', end: 'Prices and times are made up. The order of thinking is real: the business sets RPO and RTO, and you find the cheapest plan that meets both.' },
  back: {
    title: 'After ransomware: in which order do you bring things back?',
    steps: ['Remove the attacker and close the way in', 'Network and firewall', 'Directory: accounts and names (DC-01)', 'Database of the shop (DB-01)', 'Web server of the shop (WEB-01)', 'Users test it, and the business says yes'],
    notes: ['Otherwise you restore into the hands of the attacker.', 'Nothing can talk without it.', 'Servers need it to sign in and to find each other.', 'The web server needs its data.', 'Now it has everything that it depends on.', 'Only they know if the orders are right.'],
  },
  which: {
    title: 'Which test is it?', items: [
      { q: 'On Sunday, the shop really moves to the second site for two hours, and then back.', o: ['Simulation', 'Failover', 'Parallel processing', 'Restoration test'], a: 1, why: 'Production itself moved. That is the most realistic test, and the most dangerous one.' },
      { q: 'The team acts out a data center fire in a test network, step by step.', o: ['Failover', 'Parallel processing', 'Simulation', 'High availability'], a: 2, why: 'People carry out realistic steps, but production is not touched.' },
      { q: 'For one day, the recovery system handles copies of the same orders as the real one. Then the results are compared.', o: ['Parallel processing', 'Failover', 'Simulation', 'Capacity planning'], a: 0, why: 'Both run side by side. The real system never stops.' },
      { q: 'Omar brings back last week\'s payroll folder on a spare server, and Grace checks it.', o: ['Failover', 'Simulation', 'Parallel processing', 'Restoration test'], a: 3, why: 'It shows that the copy can be read, is complete, and how long it takes.' },
    ],
  },
  askPar: {
    q: 'The recovery site has never been tested. The manager wants proof that it can do the real work, but <b>no risk</b> for customers. Which test comes first?',
    o: [
      ['A failover, because only that is real proof', false, 'It is the strongest proof. But who notices if the recovery site does not work?'],
      ['None, because a good plan is enough', false, 'A plan shows what should happen. How do you find the mistakes in it?'],
      ['Parallel processing, because production keeps running', true, 'The recovery site gets real work, and mistakes hurt nobody. When it passes, a <b>failover</b> can follow at a quiet time.'],
      ['A backup, because it copies the data', false, 'A backup copies data and proves nothing about the site. Which test puts work on it?'],
    ],
  },
  recall: { id: '34b', items: [
    ['RPO and RTO: in which direction does each one look?', ['Both start at the failure:', '<b>RPO</b> looks back to the last good copy: lost data', '<b>RTO</b> looks forward to the moment it works again: downtime']],
    ['What do you change if the RPO is missed, and what if the RTO is missed?', ['Fix the side that failed:', '<b>RPO:</b> copy more often', '<b>RTO:</b> restore faster, for example at a warmer site']],
    ['Why does replication not replace a backup?', 'It copies every change at once, also a deletion or encrypted files. A backup keeps older states.'],
    ['Encrypted, offline, or immutable: what does each one stop?', ['Three different things:', '<b>Encrypted:</b> a thief can\'t read it', '<b>Offline:</b> an attacker can\'t reach it', '<b>Immutable:</b> nobody can change or delete it']],
    ['What is the difference between a parallel test and a failover test?', 'In a parallel test, production keeps running beside the recovery system. In a failover, production really moves.'],
  ] },
};

export default {
  id: '3-4b', minutes: 40,
  summary: 'Decide how much data and time a business can lose, and choose the backup plan that fits. Then test it, before you need it.',
  data,
  widgets: { dayline: (el, d) => import('./fig-3-4b.js').then(m => m.dayline(el, d)), replan: (el, d) => import('./fig-3-4b.js').then(m => m.replan(el, d)), sets: (el, d) => import('./fig-3-4b.js').then(m => m.sets(el, d)) },
  sections: [
    { id: 'goals', title: 'How much can we lose?', covers: [3], html: `
<p class="lede">Start with the failure, and look both ways. Left of it is lost data, and right of it is lost time.</p>
<div data-w="dayline" data-d="day"></div>
${T(['', 'RPO', 'RTO'], [
  ['<b>Question</b>', 'How much data may be lost, in time?', 'How long may the system be down?'],
  ['<b>Looks</b>', 'Back, to the last good copy', 'Forward, to the moment it works again'],
  ['<b>Decides</b>', 'How often you copy', 'Which site, spare parts, and people you need'],
  ['<b>Near zero needs</b>', 'Continuous replication', 'A hot site'],
])}
<ul><li><b>Who sets them?</b> The business does, in a business impact analysis (lesson 5.2b). IT then finds a way to reach them.</li>
<li><b>Why not zero for all?</b> The closer to zero, the higher the price. Payroll can wait a day, and the shop can't.</li>
<li><b>Maximum tolerable downtime:</b> the point at which the business is badly harmed. The RTO must be shorter. <span class="tag">beyond</span></li></ul>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askSide"></div>` },
    { id: 'mean', title: 'How often does it break, and how long do we repair?', covers: [3], html: `
<p class="lede">A goal says how things should go. MTTR and MTBF are <b>measured</b>: they show how things really go.</p>
${T(['', 'MTTR', 'MTBF'], [
  ['<b>Question</b>', 'How long does a repair take on average?', 'How long does it run between two failures, on average?'],
  ['<b>Formula</b>', 'Total repair time / number of repairs', 'Total running time / number of failures'],
  ['<b>Good is</b>', 'Low', 'High'],
  ['<b>Better with</b>', 'Spare parts, runbooks, training', 'Better parts, care, cooling'],
])}
<p>A server in one year (8,760 hours) with 3 failures and 12 hours of repair in total:</p>
<ul><li><b>MTTR</b> = 12 / 3 = <b>4 hours</b>.</li>
<li><b>MTBF</b> = (8,760 - 12) / 3 = <b>2,916 hours</b>, about four months.</li>
<li><b>Availability</b> = MTBF / (MTBF + MTTR) = 2,916 / 2,920 = 99.86%. <span class="tag">beyond</span></li>
<li><b>The same from the clock:</b> (total time - downtime) / total time = 8,748 / 8,760 = 99.86%.</li></ul>
<div data-w="ask" data-d="askMtbf"></div>
<div class="callout note"><b>Goal and reality</b> RPO and RTO are goals. If the MTTR is 4 hours and the RTO is 2, the goal is only a wish. Compare the two before a failure does.</div>` },
    { id: 'backup', title: 'What to copy, and for how long', covers: [0], html: `
<p class="lede">A backup plan answers four questions. CompTIA names them like this:</p>
${T(['Term', 'Question', 'Typical mistake'], [
  ['<b>Scope</b>', 'What is copied, and which kind of copy?', 'Forgetting cloud data, switch settings, or encryption keys'],
  ['<b>Retention</b>', 'How long is each copy kept?', 'Seven days, although an attacker was inside for a month'],
  ['<b>Immutability</b>', 'Can anybody change or delete it?', 'The administrator can, so an attacker with that account can too'],
  ['<b>Restoration testing</b>', 'Does it really come back?', 'Nobody has ever tried'],
])}
<div data-w="sets" data-d="kinds"></div>
<ul><li><b>Incremental:</b> what changed since the last backup <b>of any kind</b>. Quick to make, slow to restore.</li>
<li><b>Differential:</b> what changed since the last <b>full</b> backup. It grows every day.</li>
<li><b>Snapshot:</b> the state of a disk at one moment, made in seconds. It usually stays on the same storage, so it is no backup by itself.</li></ul>
<div data-w="ask" data-d="askScope"></div>
<h3>How long to keep it</h3>
<ul><li><b>Long enough to go back before the attack.</b> Attackers often stay unseen for weeks, and then every newer copy contains them.</li>
<li><b>As the law says.</b> Rules can ask for a minimum, such as years for tax records, or for a maximum, as for personal data.</li>
<li><b>In steps:</b> for example daily copies for a week, weekly ones for a month, and monthly ones for a year. <span class="tag">beyond</span></li></ul>` },
    { id: 'safe', title: 'Copies that survive an attack', covers: [0], html: `
<p class="lede">Ransomware groups look for the backups first. Without them, the company has to pay. So the copy needs its own protection.</p>
${T(['Protection', 'Means', 'Stops', 'Does not stop'], [
  ['<b>Immutable</b>', 'Can\'t be changed or deleted before a set date', 'Deletion, also by an administrator', 'Reading. And a copy that was bad from the start stays bad'],
  ['<b>Offline</b>, or air-gapped', 'Not connected to any network', 'Every attack over the network', 'Theft or fire at that place'],
  ['<b>Encrypted</b>', 'Unreadable without the key', 'A thief who wants to read it', 'Deletion'],
])}
<div data-w="pflow" data-d="lock"></div>
<p>This is how such an attempt looks in the backup log of another company:</p>
<pre class="code">2026-12-14T02:11:05Z bkp01
  user=svc-backup target=FS01
  action=DeleteRestorePoint result=DENIED
  reason=immutable_until=2027-01-13</pre>
<div class="callout trap"><b>The lock itself must be locked</b> In some clouds, an administrator can still switch off a new rule. It protects against a stolen administrator account only after you lock it for good.</div>
<div data-w="ask" data-d="askGreen"></div>
<h3>A restoration test that proves something</h3>
<ol><li><b>Restore to separate hardware,</b> so that nothing real is overwritten.</li>
<li><b>Measure the time,</b> and compare it with the RTO.</li>
<li><b>Let the owner of the data check it.</b> Only that person sees if something is missing.</li>
<li><b>Repeat on a schedule,</b> with different files each time.</li></ol>
<div class="callout note"><b>The 3-2-1 rule</b> Three copies, on two kinds of media, one of them in another place. Many now add one that is offline or immutable. <span class="tag">beyond</span></div>` },
    { id: 'plan', title: 'Choose the plan', covers: [0, 3], html: `
<p class="lede">Four systems, four failures. Read what the business allows, choose, and see what would be left.</p>
<div data-w="replan" data-d="plan"></div>` },
    { id: 'drbc', title: 'Recovery is more than IT', covers: [2], html: `
<p class="lede">Backups bring back data. But who sells books in the three stores while the systems are down?</p>
${T(['', 'Business continuity', 'Disaster recovery'], [
  ['<b>Goal</b>', 'The business goes on, <b>during</b> the trouble', 'IT comes back <b>after</b> the trouble'],
  ['<b>About</b>', 'People, rooms, suppliers, customers, paper forms', 'Servers, data, networks, second site'],
  ['<b>Led by</b>', 'Management', 'IT'],
  ['<b>At Birchline</b>', 'Stores write receipts by hand and take cash', 'Marcus restores the shop at the warm site'],
])}
<p>Disaster recovery is one part of business continuity. The written plans are in lesson 5.1.</p>
<div data-w="order" data-d="back"></div>
<div class="callout note"><b>Why this order?</b> Each system comes after those that it depends on. Among equals, the one with the shortest RTO goes first.</div>` },
    { id: 'test', title: 'Test before you need it', covers: [1], html: `
<p class="lede">A plan that nobody has tried is a guess. The tests differ in one thing: how much of the real business is at risk.</p>
${T(['Test', 'What happens', 'Production', 'Shows'], [
  ['<b>Simulation</b>', 'People act out a disaster with realistic steps, in a test setup', 'Not touched', 'If people know what to do'],
  ['<b>Parallel processing</b>', 'The recovery system does the same work <b>beside</b> the real one, and results are compared', 'Keeps running', 'If the recovery system gives the right results'],
  ['<b>Failover</b>', 'Production really <b>moves</b> to the standby system', 'At risk', 'If it all works, with real users'],
])}
<ul><li><b>From light to heavy:</b> talk it through at a table first (a tabletop exercise, lesson 4.7), then simulate, then run in parallel, then fail over.</li>
<li><b>Plan the way back too.</b> Moving home again is called <b>failback</b>, and new data has to come along. <span class="tag">beyond</span></li></ul>
<div data-w="ask" data-d="askPar"></div>
<div data-w="pick" data-d="which"></div>
<div class="callout trap"><b>Exam trap</b> "Parallel processing" can also mean many processors that share one job. In this objective, it is the recovery test.</div>` },
  ],
  traps: [
    'RPO is about lost data, and RTO is about downtime. RPO looks back, RTO looks forward.',
    'More frequent backups improve the RPO, not the RTO.',
    'MTTR should be low, and MTBF should be high.',
    'RPO and RTO are goals. MTTR and MTBF are measured averages.',
    'Incremental: since the last backup of any kind. Differential: since the last full one.',
    'Encryption keeps a backup secret. It does not stop anybody from deleting it.',
    '"Job successful" proves that a copy was written, not that it can be restored.',
    'In a parallel test, production never stops. In a failover, it moves.',
  ],
  cards: [
    ['What does the RPO say?', 'How much data, measured in time, may be lost.'],
    ['What does the RTO say?', 'How long a system may be down after a failure.'],
    ['The RPO is 1 hour. How often must you copy, at least?', 'Every hour.'],
    ['Which metric decides between a warm and a hot site?', 'The RTO.'],
    ['How do you work out the MTTR?', 'Total repair time divided by the number of repairs.'],
    ['How do you work out the MTBF?', 'Total running time divided by the number of failures.'],
    ['Last backup 02:00, failure 11:00, back at 15:00. What was lost?', '9 hours of data and 4 hours of working time.'],
    ['What is retention?', 'How long each copy is kept.'],
    ['Why can seven days of retention be too short?', 'An attacker may have been inside for longer. Then every copy contains the attacker.'],
    ['What does the scope of a backup say?', 'What is copied. Often forgotten: cloud data, device settings, encryption keys.'],
    ['What is an immutable backup?', 'A copy that nobody can change or delete before a set date, not even an administrator.'],
    ['What is an incremental backup?', 'It holds what changed since the last backup of any kind.'],
    ['What is a differential backup?', 'It holds what changed since the last full backup.'],
    ['Full on Sunday, incremental each day, failure on Thursday morning. How many sets?', 'Four: Sunday, Monday, Tuesday, Wednesday.'],
    ['The same with differential backups. How many sets?', 'Two: Sunday and Wednesday.'],
    ['Why is a snapshot alone no backup?', 'It usually stays on the same storage and is lost with it.'],
    ['What does a restoration test show that a green job does not?', 'That the copy is complete, readable, and back within the RTO.'],
    ['What is a failover test?', 'Production really moves to the standby system.'],
    ['What is a parallel processing test?', 'The recovery system does the same work beside production, which keeps running.'],
    ['What is a simulation?', 'People act out a disaster with realistic steps, without touching production.'],
    ['Business continuity or disaster recovery: which one is larger?', 'Business continuity. It keeps the whole business going, and disaster recovery brings back IT.'],
    ['What is the first step before you restore after an attack?', 'Remove the attacker and close the way in.'],
  ],
  quiz: [
    { q: 'A clinic says that its patient system may lose at most 15 minutes of entries. Which of the following is this?', o: ['Recovery time objective', 'Mean time to repair', 'Recovery point objective', 'Mean time between failures'], a: 2, why: 'It is about lost data, so it is the RPO. The RTO would say how long the system may be down.' },
    { q: 'What do these times show?', x: 'RPO 8 h, RTO 4 h\n06:00  last good backup\n12:00  failure\n18:00  service restored', o: ['RPO met, RTO missed', 'RPO missed, RTO met', 'Both met', 'Both missed'], a: 0, why: 'Six hours of data are lost, and eight are allowed. The service was down for six hours, and only four are allowed.' },
    { q: 'After the case above, the company wants to meet its RTO next time. Which of the following helps most?', o: ['Backups every hour', 'Longer retention of old copies', 'Encrypted backups', 'A warm site with servers'], a: 3, why: 'The downtime was the problem, so recovery has to be faster. Backups every hour would only reduce the data loss.' },
    { q: 'In one year, a router had 4 failures. The repairs took 2, 3, 1, and 6 hours. What is the MTTR?', o: ['2 hours', '3 hours', '6 hours', '12 hours'], a: 1, why: '2 + 3 + 1 + 6 = 12 hours, divided by 4 repairs. 12 hours is the total, not the average.' },
    { q: 'A company compares two models of a disk array. Which value should be as high as possible?', o: ['RTO', 'MTTR', 'MTBF', 'RPO'], a: 2, why: 'A high MTBF means a long time between failures. The other three are better when they are low.' },
    { q: 'Attackers got a domain administrator account, deleted all cloud backups, and then encrypted the servers. Which of the following would best have saved the backups?', o: ['Immutable storage', 'Backup encryption', 'Differential backups', 'More frequent backups'], a: 0, why: 'Immutable copies can\'t be deleted before their date, whatever rights the account has. Encryption only keeps others from reading them.' },
    { q: 'Full backups run on Sunday, and incremental ones run every other night. The server fails on Wednesday morning. Which sets are needed?', o: ['Sunday only', 'Sunday and Tuesday', 'Tuesday only', 'Sunday, Monday, and Tuesday'], a: 3, why: 'Each incremental set holds only one day of changes, so all of them are needed. Sunday and Tuesday would be enough for differential backups.' },
    { q: 'An analyst reads this log. What should be done first?', x: '02:11 user=svc-backup from=10.20.5.17\n  action=DeleteRestorePoint\n  result=DENIED reason=immutable', o: ['Turn off immutability, because it causes errors', 'Treat the account as stolen and block it', 'Give the account more rights', 'Shorten the retention'], a: 1, why: 'A backup account that deletes backups from an office computer is a sign of an attack. The lock has worked, but the attacker is still there.' },
    { q: 'A company wants to try its recovery site with real transactions, while customers go on using the main site. Which of the following is this?', o: ['Failover', 'Restoration testing', 'Parallel processing', 'Snapshot'], a: 2, why: 'Both systems do the same work side by side. In a failover, the customers would be moved.' },
    { q: 'During a planned test, a bank moves all customers to its second data center for a night. What is the main risk?', o: ['A mistake affects real customers', 'The test shows less than a simulation', 'The backups become immutable', 'The MTBF gets lower'], a: 0, why: 'A failover moves production, so an error hits real users. In return, it shows more than any other test.' },
    { q: 'Each morning, a report shows that all backup jobs were successful. An auditor is still not satisfied. What is most likely missing?', o: ['A larger backup disk', 'A second report from another tool', 'A higher MTBF', 'A test of the restore'], a: 3, why: 'The report covers the writing only. A restoration test shows that the data is complete, readable, and back in time.' },
    { q: 'A storm closes the head office for a week. Staff work from a hotel, and orders are taken by phone. Which plan describes this?', o: ['Disaster recovery plan', 'Business continuity plan', 'Capacity plan', 'Change management plan'], a: 1, why: 'It keeps the business going with people, rooms, and other ways of working. Disaster recovery is about bringing back IT.' },
    { q: 'Investigators find that an attacker had been in the network for 60 days. Backups are kept for 14 days. What is the problem?', o: ['No copy from before the attack exists', 'The backups can\'t be read without the key', 'The RTO is too short', 'The copies take too much space on the disk'], a: 0, why: 'All copies were made while the attacker was inside. Longer retention would have kept a clean one.' },
    { q: 'Which two reduce the amount of data that is lost in a failure?', o: ['A generator with more fuel', 'Backups every hour in place of every night', 'A second team for repairs', 'Replication to another site', 'A longer retention time'], a: [1, 3], why: 'Both bring the last good copy closer to the failure. Repair teams shorten the downtime, and retention says how far back you can go.' },
    { q: 'After a fire, a team starts the web server first. It does not work, because it finds no accounts and no data. What was wrong?', o: ['The backups were not encrypted', 'The RPO was too long', 'The order of the restore ignored dependencies', 'The team should have run a simulation in place of a restore'], a: 2, why: 'Network and directory come first, then the database, and then the web server that needs them.' },
  ],
};
