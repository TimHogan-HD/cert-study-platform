// Lesson 3.4a: sites, redundancy, and power. The shop to break and the RAID picture are in fig-3-4a.js.
const C = { net: '#3451d1', ok: '#0e9f8e', bad: '#c8333b', cost: '#d4890b', id: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline Books sells online day and night. A disk will fail one day, a cable will be cut, and the power will go out. How does the shop stay open when something breaks?',
    idea: 'You can\'t stop parts from failing. But you can make sure that <b>no single failure matters</b>. So take each part away in your mind, and ask what still works.',
    points: ['<b>A part fails:</b> a second one takes over', '<b>The power fails:</b> a battery, then a generator', '<b>The building fails:</b> another site'],
    know: ['Find the single point of failure in a drawing', 'Choose between load balancing, clustering, autoscaling, and a second cloud', 'Work out if the servers that are left can carry the load', 'Say what a UPS, a generator, and a surge protector each do in an outage', 'Choose a cold, warm, or hot site, and give the reason'],
  },
  flow: {
    title: 'A load balancer, before and after a server fails',
    intro: 'Visitors only know the address of the load balancer. Watch who answers when WEB-01 stops.',
    vb: [700, 250],
    nodes: [
      { id: 'v', x: 90, y: 125, label: 'Visitor', sub: '198.51.100.23' }, { id: 'lb', x: 340, y: 125, label: 'Load balancer', sub: '172.16.50.5' },
      { id: 'w1', x: 600, y: 55, label: 'WEB-01', sub: '172.16.50.10' }, { id: 'w2', x: 600, y: 195, label: 'WEB-02', sub: '172.16.50.11' },
    ],
    edges: [['v', 'lb'], ['lb', 'w1'], ['lb', 'w2']],
    mobile: { vb: [330, 360], pos: { v: [165, 40], lb: [165, 180], w1: [82, 320], w2: [248, 320] } },
    steps: [
      { ph: 'Both work', color: C.net, path: ['v', 'lb', 'w1'], l: 'Request', t: 'The first request goes to WEB-01.' },
      { ph: 'Both work', color: C.net, path: ['w1', 'lb', 'v'], l: 'Page', t: 'The page comes back the same way.' },
      { ph: 'Both work', color: C.net, path: ['v', 'lb', 'w2'], l: 'Request', t: 'The next one goes to WEB-02. Taking turns like this is called <b>round robin</b>.' },
      { ph: 'Both work', color: C.net, path: ['w2', 'lb', 'v'], l: 'Page', t: 'The visitor can\'t tell which server answered.' },
      { ph: 'One fails', color: C.bad, path: ['lb', 'w1'], l: 'Are you well?', t: 'Every few seconds, the load balancer sends a <b>health check</b>. Nothing comes back, because WEB-01 is down. So it leaves this server out.', subs: { w1: '!down' } },
      { ph: 'One fails', color: C.ok, path: ['v', 'lb', 'w2'], l: 'Request', t: 'From now on, every request goes to WEB-02. It has twice the work.' },
      { ph: 'One fails', color: C.ok, path: ['w2', 'lb', 'v'], l: 'Page', t: 'The visitor still gets the page, and notices nothing.' },
    ],
  },
  askLb: {
    q: 'The shop has two web servers behind <b>one</b> load balancer. Is it safe against the failure of any one device?',
    o: [
      ['Yes, because the two servers cover each other', false, 'They do. But how does a visitor reach them?'],
      ['No, because two servers are never enough', false, 'Two can be enough, if one can carry all visitors. Look at the other devices in the drawing.'],
      ['No, because everything passes through one load balancer', true, 'It is a <b>single point of failure</b>. If it stops, two healthy servers wait for visitors who never come. So load balancers usually come in pairs.'],
      ['Yes, because the load balancer checks its own health', false, 'It checks the servers. Who takes over if the load balancer itself is gone?'],
    ],
  },
  example: {
    title: 'Is it really doubled?', q: 'A ticket shop says that everything it has is redundant. You check it for the busiest hour. This case is made up.',
    rows: [
      ['Three web servers, each 60% busy.', 'Together that is 180% of one server. If one fails, two share it: 180 / 2 = 90% each.', 'Keep them. It <b>just</b> holds.'],
      ['Two database servers, both working, each 70% busy.', 'It looks doubled. But one alone would have to do 140%.', 'Not redundant. Buy <b>stronger</b> servers, or a third.'],
      ['Two internet lines, from two companies.', 'Two companies are good. But both cables enter the building through the same pipe, and one digger can cut them.', 'Ask for a second <b>way in</b>, on another side of the building.'],
    ],
    end: 'take one part away. Then ask if the rest can carry the <b>full</b> load, and what both parts still share.',
  },
  outage: {
    title: 'A power cut, second by second', rows: [
      ['0 s', 'City power stops', 'The <b>UPS</b> takes over at once from its battery. The servers notice nothing.', C.bad],
      ['5 s', 'The generator starts', 'It needs some seconds, sometimes a minute, to start and run evenly. The UPS fills this gap.', C.cost],
      ['30 s', 'The generator takes over', 'It feeds the servers and charges the UPS again. Now only the fuel sets the limit.', C.ok],
      ['Hours later', 'City power is back', 'The building switches back, and the generator stops.', C.net],
    ],
    end: 'The times are examples. Without a generator, the UPS buys a few minutes for one thing: a <b>clean shutdown</b>.',
  },
  askPsu: {
    q: 'A server has two power supplies. Both cables go into the <b>same power strip</b>. The strip fails. What happens?',
    o: [
      ['The server runs on, because it has two power supplies', false, 'Follow both cables back to the wall. What do they have in common?'],
      ['The server stops, because both depend on one strip', true, 'A second power supply helps when a <b>supply</b> fails. For more, connect each one to its own circuit, best with its own UPS.'],
      ['The server runs on for some minutes from its battery', false, 'A power supply has no battery. Which device has one?'],
      ['The server slows down to half its speed', false, 'One working supply is enough for full speed. How many still get power here?'],
    ],
  },
  raid: {
    title: 'The same data on different RAID levels', rows: [
      ['RAID 0', 'Striping: spread, no copy', [['A1', 'A3'], ['A2', 'A4']], 'All the space', '<b>Survives: 0 disks</b>'],
      ['RAID 1', 'Mirroring: each block twice', [['A1', 'A2'], ['A1', 'A2']], 'Half the space', '<b>Survives: 1 disk</b>'],
      ['RAID 5', 'Striping with parity', [['A1', 'B1'], ['A2', 'PB'], ['PA', 'B2']], 'All but 1 disk', '<b>Survives: 1 disk</b>'],
      ['RAID 6', 'Striping, double parity', [['A1', 'B1'], ['A2', 'PB'], ['PA', 'QB'], ['QA', 'B2']], 'All but 2 disks', '<b>Survives: 2 disks</b>'],
      ['RAID 10', 'Mirrors, then striped', [['A1', 'A3'], ['A1', 'A3'], ['A2', 'A4'], ['A2', 'A4']], 'Half the space', '<b>Survives: 1 per pair</b>'],
    ],
    end: 'P and Q are <b>parity</b>: extra data from which a lost block can be worked out again. The drawing shows the smallest number of disks for each level.',
  },
  askRaid: {
    q: 'FS-01 keeps its files on mirrored disks. Somebody deletes the folder <code>Contracts</code> by mistake. Why does the mirror not help?',
    o: [
      ['Because a mirror copies the deletion at once', true, 'The folder is gone from both disks. Ransomware is copied the same way. RAID keeps you <b>running</b>. Only a <b>backup</b> takes you back in time.'],
      ['Because only RAID 6 can bring back files', false, 'RAID 6 survives two failed disks. Did a disk fail here?'],
      ['Because the second disk is only used after a failure', false, 'Both disks are written all the time. So what happens on the second one when a file is deleted?'],
      ['Because mirrored disks are slower', false, 'Speed plays no part in this. Think about what the word mirror means for a deletion.'],
    ],
  },
  sort: {
    title: 'The same thing twice, or two different things?', buckets: ['Redundancy', 'Platform diversity'], items: [
      ['Two equal firewalls, one waits for the other to fail', 'Redundancy', 'Same model, same software: a second one of the same.'],
      ['Firewalls from two different makers', 'Platform diversity', 'A bug in one is not in the other.'],
      ['A cluster of two equal database servers', 'Redundancy', 'It helps when one machine fails.'],
      ['Virtual machines on two different hypervisors', 'Platform diversity', 'One flaw in a hypervisor does not hit both.'],
      ['Backup disks from different production batches', 'Platform diversity', 'Disks of one batch can fail at about the same time.'],
      ['Two power supplies in one server', 'Redundancy', 'The same part twice.'],
    ],
  },
  askDiv: {
    q: 'A shop has two firewalls of the <b>same model</b>. The maker sends out a faulty update, and both install it. What would have helped?',
    o: [
      ['A third firewall of the same model', false, 'It would have installed the same update. What do all three have in common?'],
      ['A larger UPS for both firewalls', false, 'The power was fine. What was the common cause?'],
      ['A load balancer in front of the two', false, 'It sends traffic to a healthy device. Is one left?'],
      ['A second firewall from another maker', true, 'Two of the same share the same bugs. <b>Diversity</b> removes the common cause. The price: two products to learn, patch, and configure.'],
    ],
  },
  askSite: {
    q: 'A hot site is ready within minutes. So why does not every company have one?',
    o: [
      ['Because a hot site has no current data', false, 'It is the one that does, or nearly. What does it take to keep a second data center running all year?'],
      ['Because it costs almost as much as a second data center', true, 'Equipment, staff, and copies of the data are paid for every day. If the business can wait a day, a <b>warm</b> site protects it well enough.'],
      ['Because a cold site is ready just as fast', false, 'A cold site has no equipment. What has to happen there before the first server runs?'],
      ['Because it has to be in the same building', false, 'The opposite is true. What would a flood do to both?'],
    ],
  },
  lab: { title: 'Birchline Books: break it, and keep the shop open', end: 'Times, loads, and sites are made up for this exercise. The method is real: engineers test it by switching parts off on purpose.' },
  fits: {
    title: 'Which solution fits?', items: [
      { q: 'Visitors come in waves. At night, most servers have nothing to do.', o: ['A hot site', 'Autoscaling', 'RAID 1', 'A UPS'], a: 1, why: 'Autoscaling adds machines for the wave and removes them after it. You pay only for what you use.' },
      { q: 'A lightning strike must not send a spike into the servers.', o: ['Generator', 'Clustering', 'Surge protector', 'Second power supply'], a: 2, why: 'Only the surge protector is made for too much voltage. The others help when something is missing.' },
      { q: 'One database must stay reachable when its server dies.', o: ['Clustering', 'A cold site', 'Capacity planning', 'Surge protector'], a: 0, why: 'The servers of a cluster share the state of the database, so the second one can take over.' },
      { q: 'The website must survive an outage of the whole cloud provider.', o: ['Autoscaling', 'A larger server', 'RAID 6', 'Multicloud'], a: 3, why: 'Only a second provider helps when the first one is gone.' },
      { q: 'Next year, twice as many orders are expected. Will staff, servers, and lines be enough?', o: ['Platform diversity', 'Capacity planning', 'A warm site', 'Load balancing'], a: 1, why: 'Capacity planning compares what will be needed with what is there: people, technology, and infrastructure.' },
    ],
  },
  recall: { id: '34a', items: [
    ['How do you find a single point of failure?', 'Take one part after the other away in your mind. If the service stops, that part is one. Then check what two "separate" parts share.'],
    ['Two servers are 70% busy each. Why is that not redundant?', 'If one fails, the other would need 140%. What is left must carry the <b>full</b> load.'],
    ['Load balancer or cluster: what is the difference?', ['Both use several servers:', '<b>Load balancing</b> spreads work over servers that need not know each other', '<b>Clustering</b> joins servers that share a state and take over from each other']],
    ['Why do you need a UPS if you have a generator?', 'The generator needs time to start. The battery bridges the gap, and without it all servers would crash first.'],
    ['When is a warm site better than a hot one?', 'When the business can wait for some hours. A hot site would be faster, but costs more than the outage would.'],
  ] },
};

export default {
  id: '3-4a', minutes: 40,
  summary: 'Keep a service running when a part, the power, or the whole building fails. You break the parts of a shop and see what stays up.',
  data,
  widgets: { breakit: (el, d) => import('./fig-3-4a.js').then(m => m.breakit(el, d)), raids: (el, d) => import('./fig-3-4a.js').then(m => m.raids(el, d)) },
  sections: [
    { id: 'redund', title: 'A second one takes over', covers: [2], html: `
<p class="lede">Redundancy means that you have more than you need, so that one can fail. There are several ways to do it.</p>
${T(['Strategy', 'What it does', 'Typical use'], [
  ['<b>Load balancing</b>', 'Spreads requests over several servers, and leaves out one that fails', 'Web servers'],
  ['<b>Clustering</b>', 'Joins servers so that they act as one. They share a state and take over from each other', 'Databases, file servers'],
  ['<b>Autoscaling</b>', 'Adds and removes machines by a rule, such as "over 70% busy"', 'Cloud services with waves of visitors'],
  ['<b>Multicloud systems</b>', 'Run the service with two cloud providers', 'Surviving the outage of a whole provider'],
  ['<b>High availability</b>', 'Not a product but the goal: hardly any downtime. The others are ways to get there', 'Services that customers use all day'],
])}
<div data-w="pflow" data-d="flow"></div>
<div data-w="ask" data-d="askLb"></div>
<h3>Two kinds of cluster</h3>
<ul><li><b>Active/active:</b> all servers work. When one fails, the others get its share.</li>
<li><b>Active/passive:</b> one works, and one waits. When the <b>heartbeat</b>, a regular signal, stops, the waiting one takes over. That is a <b>failover</b>.</li></ul>
<h3>What each strategy costs</h3>
<ul><li><b>Autoscaling needs a maximum.</b> Otherwise a flood of false requests adds machine after machine, and you get the bill.</li>
<li><b>Multicloud needs skills in two systems.</b> It also makes everything more complex, and complex systems have more mistakes.</li></ul>` },
    { id: 'capacity', title: 'Enough left to carry the load', covers: [5, 2], html: `
<p class="lede">A second server helps only if it can do the work of both. <b>Capacity planning</b> asks: is there enough for normal, busy, and bad days?</p>
${T(['Resource', 'Question', 'Birchline in December'], [
  ['<b>People</b>', 'Is there enough trained staff, also when somebody is ill?', 'Two people can restore the shop, not only Marcus'],
  ['<b>Technology</b>', 'Can servers, storage, and licenses carry the load?', 'A third web server for the sale'],
  ['<b>Infrastructure</b>', 'Are power, cooling, space, and network lines enough?', 'The UPS must carry the third server too'],
])}
<div data-w="worked" data-d="example"></div>
<h3>High availability in numbers</h3>
<p>Availability is given in percent. More nines sound alike, but the time behind them is very different:</p>
${T(['Availability', 'Down in one year'], [
  ['<b>99%</b>', '3.65 days'],
  ['<b>99.9%</b>, "three nines"', '8.76 hours'],
  ['<b>99.99%</b>, "four nines"', '52.6 minutes'],
  ['<b>99.999%</b>, "five nines"', '5.26 minutes'],
])}
<ul><li><b>Work it out:</b> allowed downtime = hours in the period x (100% - availability).</li>
<li><b>A month of 30 days at 99.9%:</b> 720 hours x 0.1% = 0.72 hours, about 43 minutes.</li></ul>
<div class="callout note"><b>Why not always five nines?</b> Five minutes a year is less than one restart. Each nine needs more doubled parts, more tests, and more money.</div>` },
    { id: 'power', title: 'When the power goes out', covers: [3], html: `
<p class="lede">Four devices protect the power, and each one solves a different problem. None of them replaces another.</p>
${T(['Device', 'Solves', 'Lasts', 'Does not help with'], [
  ['<b>UPS</b>', 'Short outages and dips. A battery takes over at once', 'Minutes', 'An outage of many hours'],
  ['<b>Power generator</b>', 'Long outages', 'As long as there is fuel', 'The first seconds, because it has to start'],
  ['<b>RPS</b>', 'One supply unit in a server fails', 'As long as the other unit has power', 'A failure of the circuit that both use'],
  ['<b>Surge protector</b>', 'A spike: suddenly too much voltage', 'Until it wears out', 'An outage. It holds no energy'],
])}
<div data-w="steps" data-d="outage"></div>
<div data-w="ask" data-d="askPsu"></div>
<ul><li><b>Test under load.</b> A generator that starts once a month without servers has proved little.</li>
<li><b>Replace UPS batteries on time.</b> They age, and you notice only in an outage.</li>
<li><b>RPS has a second meaning.</b> Some network vendors use it for an outside box that feeds several switches. <span class="tag">beyond</span></li></ul>` },
    { id: 'storage', title: 'When a disk fails', covers: [4], html: `
<p class="lede">Disks fail more often than most other parts, and they hold what you can't buy again. So the data must be in more than one place.</p>
${T(['Solution', 'What it does', 'Protects against'], [
  ['<b>RAID</b> <span class="tag">beyond</span>', 'Joins several disks in one machine', 'A failed disk'],
  ['<b>Replication</b>', 'Copies the data to another system all the time', 'A failed system or site'],
  ['<b>Backup</b>', 'Keeps older states of the data', 'Deletion, ransomware, mistakes. See lesson 3.4b'],
])}
<div data-w="raids" data-d="raid"></div>
<p>Example with four disks of 4 TB: RAID 0 gives 16 TB, RAID 5 gives 12, and RAID 6 and RAID 10 give 8 each.</p>
<div data-w="ask" data-d="askRaid"></div>
<h3>Two kinds of replication</h3>
${T(['', 'Synchronous', 'Asynchronous'], [
  ['<b>When is a write done?</b>', 'When both places have it', 'When the first place has it. The copy follows'],
  ['<b>Data lost in a failure</b>', 'None', 'The last seconds, or more'],
  ['<b>Distance</b>', 'Short, because every write waits for the other side', 'Any'],
])}
<ul><li><b>NAS</b> shares <b>files</b> with many users. <b>SAN</b> gives servers <b>raw disk space</b> over its own fast network.</li>
<li><b>Both need redundancy too.</b> One storage box for ten servers is a single point of failure for all ten.</li></ul>
<div class="callout note"><b>RAID on the exam</b> CompTIA's SY0-801 list says only "Storage" and does not name RAID. Know the table above, but do not expect many questions.</div>` },
    { id: 'diverse', title: 'Not all of the same kind', covers: [1], html: `
<p class="lede">Two equal parts also share the same bugs. Platform diversity means that not everything depends on one kind of thing.</p>
${T(['Where', 'How', 'Survives'], [
  ['<b>Vendor platform</b>', 'Products from two suppliers', 'A bad update, a flaw, or a supplier that closes'],
  ['<b>Hardware</b>', 'Different makers, models, or batches', 'A fault in a whole production run'],
  ['<b>Virtualization</b>', 'More than one kind of hypervisor, or virtual machines that can move', 'A flaw in the hypervisor, which every guest on it shares'],
])}
<div class="callout note"><b>A real case</b> On July 19, 2024, a faulty CrowdStrike update crashed about 8.5 million Windows computers. A second Windows server with the same software crashed as well.</div>
<div data-w="ask" data-d="askDiv"></div>
<div data-w="sorter" data-d="sort"></div>` },
    { id: 'sites', title: 'When the whole building is gone', covers: [0], html: `
<p class="lede">All doubled parts in one room burn together. So plan a second place. The question is how much is already there when you arrive.</p>
${T(['', 'Cold site', 'Warm site', 'Hot site'], [
  ['<b>What is there</b>', 'Space, power, network connection, cooling. No equipment', 'Some or all hardware, software, and lines', 'Everything, set up and running, with staff'],
  ['<b>Data</b>', 'None', 'Restored from the last backup', 'Current, or nearly'],
  ['<b>Ready in</b>', 'Days to weeks', 'Hours to days', 'Minutes to hours'],
  ['<b>Cost</b>', 'Low', 'Medium', 'High'],
  ['<b>Fits</b>', 'Archive, internal tools', 'Payroll, office systems', 'Online shop, hospital, bank'],
])}
<div data-w="ask" data-d="askSite"></div>
<h3>Environmental considerations</h3>
<ul><li><b>Far enough away:</b> not in the same flood, storm, or earthquake zone, and not on the same power grid.</li>
<li><b>Near enough:</b> staff must be able to get there, even when roads are closed.</li>
<li><b>Fit for equipment:</b> cooling, humidity control, fire suppression, and no water pipes above the servers.</li>
<li><b>Allowed:</b> in another country, other data laws can apply.</li></ul>
<div class="callout note"><b>The cloud as a second site</b> Images of your servers can wait in a cloud, switched off. That is a warm site without a building. Running copies make it a hot one.</div>` },
    { id: 'break', title: 'Break it yourself', covers: [0, 2, 3, 5], html: `
<p class="lede">This is the online shop, layer by layer. Every layer has to work, or nobody can buy a book.</p>
<div data-w="breakit" data-d="lab"></div>
<div data-w="pick" data-d="fits"></div>` },
  ],
  traps: [
    'RAID and replication are not backups. They copy a deletion or ransomware at once.',
    'A UPS bridges minutes. A generator carries hours, but needs time to start.',
    'A surge protector gives no power in an outage.',
    'Two power supplies on one circuit still depend on that one circuit.',
    'Two servers at 70% each are not redundant, because one can\'t carry 140%.',
    'Two of the same is redundancy. Two different ones is diversity. Only diversity helps against a bad update.',
    'A cold site has power and space, but no equipment. A warm site has equipment, but not the current data.',
    'The hot site is not always the best answer. Take the cheapest one that is fast enough.',
  ],
  cards: [
    ['What is a single point of failure?', 'One part whose failure stops the whole service.'],
    ['What does a load balancer do?', 'It spreads requests over several servers and leaves out a server that fails its health check.'],
    ['What is clustering?', 'Several servers act as one, share a state, and take over from each other.'],
    ['Active/active or active/passive: where does one server wait?', 'Active/passive. The waiting server takes over when the heartbeat stops.'],
    ['What is autoscaling?', 'Machines are added and removed by a rule, depending on the load.'],
    ['Why does autoscaling need a maximum?', 'Otherwise an attack or a mistake adds machines without end, and the cost explodes.'],
    ['What is high availability?', 'The goal of hardly any downtime, given in percent, such as 99.99%.'],
    ['How much downtime a year is 99.9%?', 'About 8.76 hours.'],
    ['How much downtime a year is 99.999%?', 'About 5.26 minutes.'],
    ['Why run a system in more than one cloud?', 'It survives an outage of a whole provider. The price is more complexity.'],
    ['What does a UPS do?', 'It takes over at once from a battery, for some minutes.'],
    ['What does an RPS protect against?', 'The failure of one power supply unit in a device.'],
    ['What does a generator need that a UPS does not?', 'Fuel, and some seconds to start.'],
    ['What is a surge protector for?', 'A voltage spike. It gives no power in an outage.'],
    ['Cold site: what is there?', 'Space, power, network connection, and cooling, but no equipment and no data.'],
    ['Warm site: what is there?', 'Hardware and lines. The data must be restored from the last backup.'],
    ['Hot site: what is there?', 'Everything, running and with current data. Ready in minutes to hours.'],
    ['What is platform diversity?', 'Using different vendors, hardware, or hypervisors, so that one flaw does not hit everything.'],
    ['What does capacity planning look at?', 'People, technology, and infrastructure: enough for normal, busy, and bad days?'],
    ['Synchronous or asynchronous replication: which one loses no data?', 'Synchronous. It works only over short distances, because every write waits.'],
    ['RAID 5 or RAID 6: which one survives two failed disks?', 'RAID 6. It keeps double parity and needs at least four disks.'],
    ['Which RAID level gives no protection?', 'RAID 0. It only spreads data, so one failed disk loses everything.'],
  ],
  quiz: [
    { q: 'A company can live without its archive system for two weeks. It wants a place to rebuild after a fire, at the lowest cost. Which of the following fits best?', o: ['A hot site', 'A warm site', 'A cold site', 'A second cloud provider'], a: 2, why: 'A cold site offers space, power, and network, and equipment is brought in later. Two weeks are enough for that. A warm site costs more for speed that nobody needs here.' },
    { q: 'During a short power cut, all servers crash. The generator started correctly after 20 seconds. Which of the following would most likely have prevented the crash?', o: ['A UPS', 'More fuel', 'A surge protector', 'A second generator'], a: 0, why: 'The battery of a UPS bridges the time until the generator runs. A second generator would also have needed some seconds.' },
    { q: 'What is the biggest weakness of this setup?', x: 'internet line A --+\ninternet line B --+-- FW-01 --+-- WEB-01\n                              +-- WEB-02\nDB-01 (active)  DB-02 (standby)', o: ['The two internet lines', 'The standby database', 'The number of web servers', 'The only firewall'], a: 3, why: 'Everything else has a partner. If FW-01 fails, no visitor reaches the servers, so it is a single point of failure.' },
    { q: 'An online ticket shop has huge waves of visitors for a few hours a month. On other days, most servers are idle. Which of the following should the shop use?', o: ['Clustering', 'Autoscaling', 'A warm site', 'Platform diversity'], a: 1, why: 'Autoscaling adds machines for the wave and removes them later. A cluster keeps a service alive, but does not follow the load.' },
    { q: 'Two servers share the work of a service. In the busiest hour, the monitoring shows this. What should the administrator conclude?', x: 'SRV-A  cpu 68%\nSRV-B  cpu 71%', o: ['The service survives the loss of one server', 'One server could be switched off to save money', 'One server alone can\'t carry the full load', 'The load balancer is broken'], a: 2, why: 'Together they need 139% of one server. If one fails, the other is overloaded. The load balancer works well, since both have about the same work.' },
    { q: 'A faulty update stops all firewalls of a company at the same time, also the standby units. Which of the following would best have limited the damage?', o: ['Firewalls from two vendors', 'More standby units', 'A larger UPS', 'Active/active clustering'], a: 0, why: 'Vendor diversity removes the common cause. More units of the same product would have received the same update.' },
    { q: 'A technician adds a second power supply to a server and plugs both into the same UPS. Which failure is now covered?', o: ['A failure of the UPS', 'A failure of one power supply', 'An outage of several hours', 'A failure of the circuit'], a: 1, why: 'Only the supply unit is doubled. The UPS and its circuit are still single, and a UPS lasts for minutes.' },
    { q: 'A file server uses mirrored disks. Ransomware encrypts all files. The manager asks why the mirror did not help. Which of the following is the best answer?', o: ['The mirror was not encrypted', 'RAID 6 would have stopped it', 'The mirror had too few disks', 'The mirror copied the damage'], a: 3, why: 'A mirror repeats every write, also a harmful one. Only a backup holds the older state. RAID 6 also has only the current state.' },
    { q: 'A service is promised with 99.99% availability. It was down for four hours this year. Which of the following is true?', o: ['The promise was broken', 'The promise was kept', 'The promise covers only planned downtime', 'The promise covers only lost data'], a: 0, why: '99.99% allows about 53 minutes a year. Four hours would fit into 99.9%, which allows 8.76 hours.' },
    { q: 'A bank needs a second location that takes over within minutes, with current data. Which type of site is this?', o: ['Cold', 'Warm', 'Hot', 'Environmental'], a: 2, why: 'Only a hot site is running all the time with current data. A warm site first needs the last backup.' },
    { q: 'Which two protect a shop against the outage of one whole data center?', o: ['Systems in two clouds', 'A RAID 10 array', 'A second power supply', 'A hot site in another region', 'A surge protector'], a: [0, 3], why: 'Both keep the service in another place. The other three help only inside the data center that is gone.' },
    { q: 'A company chooses a building for its second site. It is 2 miles away, beside the same river. What is the main concern?', o: ['The staff can\'t reach it', 'One flood could hit both sites', 'Replication would be too slow', 'Other data laws apply there'], a: 1, why: 'A second site must not share the same environmental risk. The short distance is good for staff and for replication.' },
    { q: 'What does the last line of this log show?', x: '10:02:11 lb01 check web1 ok, web2 ok\n10:02:16 lb01 check web1 ok, web2 FAIL\n10:02:21 lb01 web2 removed from pool', o: ['An attacker deleted a server', 'A load balancer that has failed', 'An autoscaling rule that saves money', 'A failed server is taken out'], a: 3, why: 'web2 did not pass the health check, so it gets no more requests. Autoscaling would react to load, not to a failure.' },
    { q: 'Two database servers must hold the same state. The second one takes over when it no longer hears the first. Which of the following is this?', o: ['Active/passive clustering', 'Round robin load balancing', 'Asynchronous backup', 'Capacity planning'], a: 0, why: 'One server works, and the other waits for a missing heartbeat. Round robin sends work to both.' },
    { q: 'Before a merger, a manager checks if there are enough servers, licenses, and trained staff for twice the number of customers. What is this called?', o: ['Impact analysis', 'Platform diversity', 'Capacity planning', 'High availability'], a: 2, why: 'Capacity planning compares future needs with people, technology, and infrastructure. High availability is about staying up when parts fail.' },
  ],
};
