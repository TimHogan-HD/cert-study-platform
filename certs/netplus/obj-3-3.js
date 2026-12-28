// Objective 3.3: disaster recovery concepts.
const data = {
  start: {
    problem: 'Tuesday, 3 p.m.: a water pipe bursts above the server room. The last backup is from midnight, and new servers arrive in three days. What is lost, and could it have been less?',
    idea: 'Decide <b>before</b> a disaster how much data and how much time you can afford to lose. These two numbers tell you what to buy.',
    points: ['<b>Data (RPO):</b> how often you copy it', '<b>Time (RTO):</b> what stands ready to take over', '<b>Tests:</b> whether both numbers are true'],
    know: ['Turn a business need into an RPO and an RTO', 'Choose a cold, warm, or hot site for a target', 'Calculate availability from MTBF and MTTR', 'Compare active-active with active-passive', 'Explain why a plan needs two kinds of tests'],
  },
  drcase: {
    title: 'From "we cannot lose much" to a plan', q: 'A shop says: at most <b>30 minutes</b> of orders lost (RPO), and open again within <b>4 hours</b> (RTO). (A made-up case.)',
    rows: [
      ['A backup runs every night at midnight.', 'Half a day lost on average? Plan for the <b>worst</b> case: a failure just before midnight loses almost 24 hours.', 'Copy the orders at least every 30 minutes.'],
      ['New hardware takes 2 days. Restoring takes 3 hours.', 'Do frequent copies solve this too? No: the data is safe, but there is nothing to run it on.', 'Have hardware ready at a second site.'],
      ['Warm site: running after 3 hours. Hot site: after minutes, at a much higher price.', 'Hot is better, but the target is 4 hours. The shop would pay for speed that it does not need.', 'Choose the <b>warm</b> site.'],
      ['The 3 hours are an estimate.', 'Only one hour of reserve, and nobody has tried it.', 'Restore for real, and measure the time.'],
    ],
    end: 'the RPO sets how often you copy. The RTO sets what stands ready. Buy the cheapest plan that meets both.',
  },
  askAvail: {
    q: 'Router A fails every 1,000 hours, and is fixed in 1 hour. Router B fails only every 2,000 hours, but takes 8 hours to fix. Which one is available more of the time?',
    o: [
      ['B, because it fails half as often', false, 'Count the hours that each one is down in 2,000 hours.'],
      ['A, because it is back so quickly', true, 'In 2,000 hours, A is down about 2 hours, and B 8 hours. That is 99.9% against 99.6%. So a spare on the shelf can beat better hardware.'],
      ['Both the same', false, 'Use the formula: MTBF ÷ (MTBF + MTTR). What do you get for each?'],
    ],
  },
  askSite: {
    q: 'A company copies every change to its hot site within seconds. Then ransomware encrypts all files at the main site. What is at the hot site?',
    o: [
      ['The clean files, because it is a separate building', false, 'The building is separate. But what travels between the two all day?'],
      ['Nothing, because the link stops during an attack', false, 'Nothing stops it by itself. For replication, what is an encrypted file?'],
      ['Clean files, if the RPO is short enough', false, 'A short RPO means that changes arrive quickly. All changes?'],
      ['The encrypted files', true, 'Replication copies every change, and damage is a change too. A hot site protects against losing the <b>place</b>. You also need older backups.'],
    ],
  },
  askHa: {
    q: 'Two firewalls run as an active-passive pair. Both are plugged into the same power strip. What did the company gain?',
    o: [
      ['Protection if one firewall fails, but not if the strip does', true, 'The strip is a <b>single point of failure</b>: one part that stops everything. Look for it in power, cables, switches, and Internet links too.'],
      ['Full protection, because the second one takes over', false, 'Takes over with what power? Look for the part that both of them need.'],
      ['Nothing, because the passive one does no work', false, 'It waits for a failure, and that is its job. Which failure can it handle, and which one not?'],
    ],
  },
  askTest: {
    q: 'The backup job has reported "success" every night for a year. Nobody has ever restored anything. What do you know for sure?',
    o: [
      ['That the data can be restored', false, 'The job reports on writing the copy. Who has read it back?'],
      ['That the RTO is met', false, 'How long does a restore take? Has anybody measured it?'],
      ['Only that the job ran to its end', true, 'A file can be damaged, incomplete, or encrypted with a key that nobody can find. Only a real restore proves that it works, and how long it takes.'],
    ],
  },
  recall: { id: 'n33', items: [
    ['Backups run every 6 hours, and the RPO is 4 hours. Is that good enough?', 'No. A failure just before the next backup loses almost 6 hours. Back up at least every 4.'],
    ['Why does a hot site not fix a bad RPO by itself?', 'The site decides how fast you are back. How much data you lose depends on how often it is copied there.'],
    ['How can you raise availability without better hardware?', 'Repair faster. Spares on the shelf and good documentation lower the MTTR.'],
    ['Two active-active servers run at 70% each. Why is that not redundant?', 'If one fails, the other gets 140%. Each must be able to carry the whole load, so stay at 50% or less.'],
    ['Why do you need a tabletop exercise and also a validation test?', 'The tabletop shows whether people know what to do. The validation test shows whether the technology does it in time.'],
  ] },
  metrics: {
    title: 'DR metrics', layout: 'chips',
    cmp: { cols: ['Measures', 'Looks', 'Example', 'Lower is'], rows: [
      ['Maximum acceptable data loss', 'Backward from the failure', '"We can lose at most 1 hour of orders"', 'Better (costs more)'],
      ['Maximum acceptable downtime', 'Forward from the failure', '"Back online within 4 hours"', 'Better (costs more)'],
      ['Average time to fix a failed component', 'Per repair', 'Swap a failed PSU: 2 hours', 'Better'],
      ['Average time a component runs between failures', 'Reliability', 'A switch: 200,000 hours', 'Worse (higher is better)'],
    ] },
    items: [
      { k: 'RPO', name: 'Recovery point objective', color: '#c8333b', text: 'How much data, measured in time, you can afford to lose. Drives backup frequency: a 15-minute RPO needs backups or replication at least every 15 minutes.' },
      { k: 'RTO', name: 'Recovery time objective', color: '#d4890b', text: 'How long the service can be down. Drives the recovery site and HA design.' },
      { k: 'MTTR', name: 'Mean time to repair', color: '#3451d1', text: 'Average time from failure to fixed. Spares on site and good documentation shorten it.' },
      { k: 'MTBF', name: 'Mean time between failures', color: '#1a7f4b', text: 'Average uptime between failures of a repairable component. A reliability rating.', trap: 'MTBF: higher is better. Every other metric here: lower is better.' },
    ],
  },
  tl: { title: 'RPO and RTO in practice', rpo: 4, rto: 8,
    backups: [['Nightly', 24], ['Every 4 h', 4], ['Every 15 min', 0.25]],
    sites: [['Cold', 120, 'Cold site: a room with power, cooling and connectivity, but no equipment or data. You ship hardware and restore from backup. Cheapest; days to weeks to recover.'], ['Warm', 24, 'Warm site: equipment installed and partly configured, data restored from recent backups. Hours to a day or so.'], ['Hot', 0.5, 'Hot site: a live mirror with current data, replicated continuously. Fail over in minutes. Most expensive.']] },
  sites: {
    title: 'Recovery sites', layout: 'chips',
    cmp: { cols: ['Hardware', 'Data', 'Time to recover', 'Cost'], rows: [
      ['None', 'None; restore from backup', 'Days to weeks', 'Low'],
      ['Installed, partly configured', 'Recent backups', 'Hours to a day', 'Medium'],
      ['Fully running', 'Replicated, near real time', 'Minutes', 'High'],
      ['Provider\'s, on demand', 'Replicated to the cloud', 'Minutes to hours', 'Pay as you go'],
    ] },
    items: [
      { k: 'Cold site', color: '#2b8ac6', text: 'Empty space with power and network. Lowest cost, slowest recovery.' },
      { k: 'Warm site', color: '#d4890b', text: 'The middle ground. Common for mid-size organizations.' },
      { k: 'Hot site', color: '#c8333b', text: 'Ready to take over immediately. Needed for very short RTOs.' },
      { k: 'Cloud DR', color: '#8e4ec6', text: 'Disaster recovery as a service: VMs replicated to a cloud region and started only when needed. Beyond the objective wording, but common today.' },
    ],
  },
  avail: { items: [['Availability', 'MTBF ÷ (MTBF + MTTR)'], ['Example', '1,000 h MTBF, 1 h MTTR = 99.9%'], ['Shorter MTTR', 'raises availability as much as better hardware'], ['RPO', 'drives backup and replication frequency'], ['RTO', 'drives site type and redundancy']] },
  ha: {
    title: 'High availability',
    views: [
      { name: 'Active-passive', vb: [700, 250], mobile: {"pos": {"u": [180, 30], "a": [80, 130], "b": [280, 130], "n": [180, 230]}}, nodes: [
        { id: 'u', x: 350, y: 35, label: 'Users', color: '#5b6475' },
        { id: 'a', x: 190, y: 150, label: 'Firewall A', sub: 'active', color: '#1a7f4b', info: 'Handles all traffic. Synchronizes its state table to B.' },
        { id: 'b', x: 510, y: 150, label: 'Firewall B', sub: 'passive (standby)', color: '#9aa0aa', info: 'Idle, but in sync. Takes over if A fails. Half the capacity sits unused.' },
        { id: 'n', x: 350, y: 225, label: 'Internal network', color: '#3451d1' },
      ], edges: [['u', 'a'], ['u', 'b'], ['a', 'b', 'state sync'], ['a', 'n'], ['b', 'n']],
        flows: [{ name: 'Traffic', path: ['u', 'a', 'n'], steps: ['Users connect.', 'Only the active unit forwards.', 'Delivered.'] }],
        caption: '<b>Active-passive:</b> one unit works, one waits. Simple and predictable. Failover takes a moment.' },
      { name: 'Active-active', vb: [700, 250], mobile: {"pos": {"u": [180, 30], "lb": [180, 95], "a": [80, 170], "b": [280, 170], "n": [180, 245]}}, nodes: [
        { id: 'u', x: 350, y: 35, label: 'Users', color: '#5b6475' },
        { id: 'lb', x: 350, y: 95, label: 'Load balancer', color: '#8e4ec6', info: 'Gives users one address and spreads their connections across both servers. If one fails its health check, all traffic goes to the other.' },
        { id: 'a', x: 190, y: 160, label: 'Server A', sub: 'active, 50%', color: '#1a7f4b', info: 'Handles half the load.' },
        { id: 'b', x: 510, y: 160, label: 'Server B', sub: 'active, 50%', color: '#1a7f4b', info: 'Handles the other half. If A fails, B takes 100%, so each must be sized to carry the whole load alone.' },
        { id: 'n', x: 350, y: 235, label: 'Database', color: '#3451d1' },
      ], edges: [['u', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'n'], ['b', 'n']],
        flows: [{ name: 'Traffic', path: ['u', 'lb', 'b', 'n'], steps: ['Users connect to one shared address.', 'The load balancer spreads them across both servers. This one goes to Server B.', 'Server B handles it, while Server A handles others at the same time.', 'Server B reads what it needs from the database.'] }],
        caption: '<b>Active-active:</b> all members carry load. Better use of hardware, but if one fails the rest must absorb its share.' },
    ],
  },
  tests: {
    title: 'Testing the plan', tabs: [
      { name: 'Tabletop exercise', html: '<div class="qq"><div class="ql">Who</div><div class="qp"><i class="v">IT</i><i class="v">Managers</i><i class="v">Comms</i></div><div class="ql">What</div><div class="qp"><i>Talk through "the data center floods"</i></div></div>', caption: 'Key people walk through a scenario around a table. No systems are touched. Finds gaps in roles, contacts, and decisions. Cheap and safe.' },
      { name: 'Validation test', html: '<div class="qq"><div class="ql">Who</div><div class="qp"><i class="v">IT</i></div><div class="ql">What</div><div class="qp"><i class="v">Restore backups</i><i class="v">Fail over</i><i class="v">Measure RTO</i></div></div>', caption: 'Actually perform recovery steps: restore from backup, fail over to the DR site, and measure whether RPO and RTO are met. Proves the plan works.' },
    ],
    table: [['Touches systems', 'No', 'Yes'], ['Risk', 'None', 'Some (schedule it)'], ['Proves', 'People know the plan', 'Technology meets RPO and RTO'], ['Frequency', 'Often', 'Periodically, after major changes']],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Management says losing more than one hour of transactions is unacceptable. Which metric is that?', o: ['RPO', 'RTO', 'MTBF'], a: 0, why: 'Data loss tolerance = recovery point.' },
      { q: 'The site must be back within 15 minutes of a disaster.', o: ['Hot site', 'Warm site', 'Cold site'], a: 0, why: 'Only a hot site recovers in minutes.' },
      { q: 'Which value should be as high as possible?', o: ['MTBF', 'MTTR', 'RTO'], a: 0, why: 'More time between failures is good.' },
      { q: 'Two load-balanced web servers both serve users. What is this?', o: ['Active-active', 'Active-passive', 'Cold standby'], a: 0, why: 'Both carry load.' },
      { q: 'Prove the backups restore within the RTO.', o: ['Validation test', 'Tabletop exercise', 'Asset inventory'], a: 0, why: 'Hands-on recovery.' },
    ],
  },
};

export default {
  id: '3-3',
  minutes: 31,
  summary: 'Set recovery targets, pick a recovery site and HA design that meet them, and prove it with tests.',
  data,
  sections: [
    { id: 'metrics', title: 'RPO, RTO, MTTR, MTBF', covers: [0], html: `
<p class="lede">RPO looks back at lost data, RTO looks forward to recovery. Change the backup schedule and site, then drag the failure.</p>
<div data-w="worked" data-d="drcase"></div>
<div data-w="drtimeline" data-d="tl"></div>
<div data-w="explorer" data-d="metrics"></div>
<p><b>MTBF and MTTR belong together:</b> one says how often something fails, the other how long each failure lasts.</p>
<div data-w="keyfacts" data-d="avail"></div>
<div data-w="ask" data-d="askAvail"></div>` },
    { id: 'sites', title: 'Recovery sites', covers: [1], html: `
<p class="lede">Faster recovery costs more. Match the site to the RTO.</p>
<div data-w="explorer" data-d="sites"></div>
<p><b>The rule behind the table:</b> what is not at the site yet, you have to bring there after the disaster. That is the time you lose.</p>
<div data-w="ask" data-d="askSite"></div>` },
    { id: 'ha', title: 'High availability', covers: [2], html: `
<p class="lede">Redundant pairs either share the load or wait their turn.</p>
<ul class="dense">
<li><b>Why a second one?</b> A recovery site helps after a disaster. High availability keeps one broken device from becoming an outage.</li>
<li><b>Why synchronize?</b> The second firewall must know the open connections. Otherwise, users have to connect again.</li></ul>
<div data-w="diagram" data-d="ha"></div>
<div data-w="ask" data-d="askHa"></div>` },
    { id: 'test', title: 'Testing', covers: [3], html: `
<p class="lede">An untested plan is a guess.</p>
<div data-w="compare" data-d="tests"></div>
<div data-w="ask" data-d="askTest"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'RPO = how much data you can lose (backup frequency). RTO = how long you can be down (recovery speed).',
    'MTBF: higher is better. MTTR: lower is better.',
    'Cold = space only, days to weeks. Warm = some gear, hours to a day. Hot = live mirror, minutes.',
    'Active-active shares load; each member must be able to carry it all if the other fails.',
    'Tabletop = discussion only. Validation test = actually restore or fail over.',
  ],
  cards: [
    ['RPO', 'Recovery point objective: maximum acceptable data loss, measured in time.'],
    ['RTO', 'Recovery time objective: maximum acceptable downtime.'],
    ['MTTR', 'Mean time to repair: average time to fix a failure.'],
    ['MTBF', 'Mean time between failures: average operating time between failures.'],
    ['Availability formula', 'MTBF ÷ (MTBF + MTTR).'],
    ['Cold site', 'Facility with power and connectivity but no equipment or data.'],
    ['Warm site', 'Facility with some equipment and recent backups.'],
    ['Hot site', 'Fully equipped, replicated site ready to take over in minutes.'],
    ['Active-active', 'All redundant members handle traffic simultaneously.'],
    ['Active-passive', 'One member handles traffic while the other stands by.'],
    ['Tabletop exercise', 'Discussion-based walkthrough of a disaster scenario.'],
    ['Validation test', 'Hands-on test that recovery actually works and meets targets.'],
  ],
  quiz: [
    { q: 'Backups run every 6 hours. What is the worst-case data loss?', o: ['About 6 hours', 'About 12 hours', '0', '24 hours'], a: 0, why: 'Failure just before the next backup.' },
    { q: 'Which metric defines how quickly a service must be restored?', o: ['RTO', 'RPO', 'MTBF', 'SLA'], a: 0, why: 'Recovery time.' },
    { q: 'Which DR site has equipment in place but needs recent data restored?', o: ['Warm', 'Hot', 'Cold', 'Mobile'], a: 0, why: 'Warm.' },
    { q: 'Which is the cheapest DR site with the longest recovery time?', o: ['Cold', 'Warm', 'Hot', 'Active-active'], a: 0, why: 'Cold.' },
    { q: 'A device has MTBF 9,999 hours and MTTR 1 hour. Availability?', o: ['99.99%', '99.9%', '99%', '99.999%'], a: 0, why: '9,999 / 10,000.' },
    { q: 'Which change most directly improves RPO?', o: ['More frequent backups or replication', 'A hot site', 'More spare parts', 'A tabletop exercise'], a: 0, why: 'RPO is about data loss.' },
    { q: 'A pair of firewalls where one forwards and the other waits in sync is an example of what?', o: ['Active-passive', 'Active-active', 'Cold site', 'Load balancing'], a: 0, why: 'One active, one standby.' },
    { q: 'Department heads meet to talk through a ransomware scenario without touching systems. What is this?', o: ['Tabletop exercise', 'Validation test', 'Penetration test', 'Failover test'], a: 0, why: 'Discussion only.' },
    { q: 'Which metric should be as large as possible?', o: ['MTBF', 'MTTR', 'RPO', 'RTO'], a: 0, why: 'Reliability.' },
    { q: 'Two active-active servers each run at 70% load. One fails. What happens?', o: ['The survivor is overloaded at 140%', 'Nothing changes', 'Traffic drops by 30%', 'The passive node takes over'], a: 0, why: 'Size each member for the full load.' },
  ],
};
