// Lesson 3.1: cloud, on-premises, and OT models. The model test and the table of duties are in fig-3-1.js.
const C = { a: '#3451d1', b: '#8e4ec6', ok: '#0e9f8e', warn: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline\'s server room is full. One supplier says "all into the cloud", another says "keep everything here". The shop, payroll, and a 15 year old paper cutter all run on it. Who is right?',
    idea: 'There is no best model. There is only a best model <b>for one system</b>. Write down what the system needs, and the needs that can\'t bend decide.',
    points: ['<b>Law and safety</b> can\'t bend', '<b>Technology</b> bends a little', '<b>Cost and comfort</b> bend the most'],
    know: ['Choose a model for a system, and name the need that decides', 'Tell hybrid from multicloud, and private from community', 'Say who patches, who backs up, and who sets permissions in each model', 'Explain why a factory network is protected in another way than an office', 'Choose between logical and physical segmentation'],
  },
  askHybrid: {
    q: 'A company runs its shop at provider A and its reports at provider B. Both are public clouds. It has no servers of its own. Is this hybrid?',
    o: [
      ['Yes, because two clouds are mixed', false, 'Two what? Compare: two <b>kinds</b> of cloud, or two <b>companies</b> that offer the same kind?'],
      ['Yes, because the shop and the reports are different systems', false, 'What runs there does not matter. What are the two places that are combined?'],
      ['No, it is multicloud: two providers, but only one kind of cloud', true, 'Hybrid mixes <b>kinds</b>, such as private and public. Multicloud mixes <b>providers</b>. A company can also do both.'],
      ['No, it is a community cloud', false, 'A community cloud is shared by several organizations with the same needs. How many are there here?'],
    ],
  },
  duties: {
    title: 'Who takes care of it?', cols: ['On-premises', 'IaaS', 'PaaS', 'SaaS'],
    rows: [['Data and accounts', 'yyyy'], ['Client devices', 'yyys'], ['Applications', 'yyss'], ['Network controls', 'yysp'], ['Operating system', 'yypp'], ['Hosts and building', 'yppp']],
    end: 'After Microsoft\'s table for Azure. Other providers draw some lines a little differently. The first row and the last row are the same everywhere.',
  },
  askBucket: {
    q: 'Files of a company lie open on the internet. The cloud provider was never hacked. The storage was set to <b>public</b>. Who has to answer for this?',
    o: [
      ['The provider, because the files are on its disks', false, 'It protects the disks and the building. Who decides who may read a file?'],
      ['The company, because permissions on its data are always its own job', true, 'In every model, data, accounts, and their settings stay with the customer. Open storage is nearly always a setting, not a break-in.'],
      ['Nobody, because it is a shared model', false, 'Shared means divided, and each part has an owner. Which part is this?'],
      ['The provider, unless the contract is for IaaS', false, 'Look at the first row of the table. Does it change from column to column?'],
    ],
  },
  askServerless: {
    q: 'Nora\'s function runs <b>serverless</b> and shrinks cover images. It may read and delete everything in the storage. Which risk has "no server to patch" not solved?',
    o: [
      ['The operating system is out of date', false, 'That is now the job of the provider. What did Nora herself set too wide?'],
      ['Somebody steals the server', false, 'The building belongs to the provider too. What happens if a tricky file takes over the function?'],
      ['The function has more rights than it needs', true, 'Code, permissions, and data stay yours. A manipulated image could make the function delete everything. It should only read one folder and write to one.'],
      ['The function runs too long', false, 'That costs money. Look at the word "everything" in the question.'],
    ],
  },
  seg: {
    title: 'Two ways to keep systems apart',
    intro: 'Guests and office share one switch and are separated by settings. The paper cutter has no cable to anything.',
    vb: [700, 300],
    nodes: [{ id: 'guest', x: 90, y: 50, label: 'Guest tablet', sub: 'VLAN 50' }, { id: 'pc', x: 90, y: 180, label: 'Office PC', sub: 'VLAN 20' }, { id: 'sw', x: 290, y: 115, label: 'Switch' }, { id: 'fw', x: 455, y: 115, label: 'Firewall' }, { id: 'net', x: 615, y: 50, label: 'Internet' }, { id: 'cut', x: 490, y: 255, label: 'Paper cutter', sub: 'no network' }],
    edges: [['guest', 'sw'], ['pc', 'sw'], ['sw', 'fw'], ['fw', 'net']],
    mobile: { vb: [330, 440], pos: { net: [165, 36], fw: [165, 118], sw: [165, 200], guest: [80, 290], pc: [250, 290], cut: [165, 400] } },
    steps: [
      { ph: 'Logical segmentation', color: C.bad, path: ['guest', 'sw', 'fw'], l: 'To the PC', t: 'The guest is in another VLAN, so the way to the office PC leads through the firewall. It drops the request, and <b>nothing comes back</b>.', subs: { fw: '!blocked' } },
      { ph: 'Logical segmentation', color: C.a, path: ['guest', 'sw', 'fw', 'net'], l: 'To a website', t: 'The same guest may use the internet. The rules decide, not the cables.', subs: { fw: 'allowed' } },
      { ph: 'Logical segmentation', color: C.a, path: ['net', 'fw', 'sw', 'guest'], l: 'The page', t: 'The reply comes back. One wrong setting on the switch or the firewall, and the two networks would be one.' },
      { ph: 'Air gap', color: C.warn, path: ['pc', 'cut'], l: 'USB drive', t: 'There is no cable to the cutter. New plans are carried over by hand, and only this way in must be watched: <b>scan each drive</b>.' },
      { ph: 'Air gap', color: C.warn, path: ['cut', 'pc'], l: 'Log files', t: 'Logs come back the same slow way. Nobody sees an alarm from the cutter at once. That is the price of the gap.' },
    ],
  },
  askOt: {
    q: 'An analyst wants to run the usual vulnerability scan in a <b>factory</b>, during work hours. The plant manager says no. What is the best reason?',
    o: [
      ['Machines in a factory have no weaknesses', false, 'They have many, because they are old and rarely patched. What could the scan itself do?'],
      ['The scan can crash an old controller, and a stopped machine can hurt people', true, 'In OT, safety and running come first. So watch the traffic <b>passively</b>, and test only in a planned stop.'],
      ['The results would be secret', false, 'They would help, in fact. Think about the machines and the people beside them.'],
      ['Scans work only in the cloud', false, 'They work in any network. What does an old controller do with unexpected packets?'],
    ],
  },
  example: {
    title: 'Choose a model for a clinic', q: 'A clinic has patient records, an online booking page, and a scanner that runs on old software. It asks for <b>one</b> model for all three. This case is made up.',
    rows: [
      ['By law, the records must stay in the country, and only the clinic may use them.', 'This need can\'t bend. It rules out a cloud without a fixed region.', 'Records: <b>private cloud</b>, or a region in the country.'],
      ['The booking page is overrun every Monday, and quiet otherwise.', 'Own servers for Mondays would idle for six days. The page holds little sensitive data.', 'Booking: <b>public cloud</b>, which grows and shrinks.'],
      ['The scanner can\'t be patched, and it must not fail.', 'It can\'t move, and nobody can repair its weak points. So protect what is around it.', 'Scanner: stays <b>on-premises</b>, in its own segment, without internet.'],
      ['Records and booking must exchange data.', 'Private and public, connected with each other. That has a name.', 'The whole is <b>hybrid</b>.'],
    ],
    end: 'split the question by system. For each one, find the need that can\'t bend, and let it decide first.',
  },
  test: {
    title: 'Choose the model for Birchline', hint: 'One model must meet every need', end: 'The needs are made up, but this is how a real choice is made: a model that misses one hard need is out, however good the rest is.',
    cases: [
      { id: '31-shop', t: 'Shop', q: 'Where should the online shop run?', needs: ['In December, 20 times as many visitors as in June', 'Pay only for what is really used', 'Nobody has time to look after hardware'],
        models: [['On-premises', { 0: 'you would have to buy enough servers for December.', 1: 'bought servers cost the same in June.', 2: 'hardware, power, and cooling would be your job.' }], ['Air-gapped network', { 0: 'without a connection, no customer reaches the shop at all.', 2: 'the hardware would be yours, too.' }], ['Public cloud', {}], ['Private cloud', { 1: 'its capacity is reserved for you alone, so you pay for it in quiet months too.' }]],
        note: '<b>Scalability</b> decides. The public cloud adds servers in December and takes them away in January. The price: less control.' },
      { id: '31-pay', t: 'Payroll', q: 'Payroll and shop have to work together. What fits the company as a whole?', needs: ['A contract says: payroll data stays on our own servers', 'The shop stays in the public cloud', 'Every night, both exchange data'],
        models: [['Public cloud', { 0: 'payroll would run on the servers of the provider.' }], ['Hybrid cloud', {}], ['Multicloud', { 0: 'two providers are still not your own servers.' }], ['On-premises', { 1: 'the shop would have to move back into the server room.' }]],
        note: 'Own servers <b>plus</b> public cloud, connected: that is hybrid. The connection between them needs special care, because it joins two worlds.' },
      { id: '31-out', t: 'Outage', q: 'After a bad day, Ada wants more independence for the shop. What fits?', needs: ['The shop runs on, even if one provider fails completely', 'No single provider can dictate the price', 'No servers of our own'],
        models: [['Hybrid cloud', { 2: 'one half would be your own servers again.' }], ['Public cloud, one provider', { 0: 'all of it stands and falls with this provider.', 1: 'moving away later is hard. This is called vendor lock-in.' }], ['Community cloud', { 0: 'it is still one platform, only shared with partners.', 1: 'you would depend on the group and its operator.' }], ['Multicloud', {}]],
        note: 'Two or more <b>providers</b>: multicloud. The price: two sets of skills, two sign-in systems, and logs in two places.' },
      { id: '31-lib', t: 'Libraries', q: 'Six libraries and Birchline want one common catalog with loan data. What fits?', needs: ['Seven organizations use it, nobody else', 'All have the same privacy rules, and check them together', 'They share the cost'],
        models: [['Community cloud', {}], ['Public cloud', { 0: 'it is open to anybody who pays.', 1: 'its rules are made for everybody, not for this group.' }], ['Private cloud', { 0: 'it serves one single organization.', 2: 'one organization would pay for all.' }], ['On-premises', { 0: 'it would belong to one of the seven, and the others would be guests.', 2: 'one of them would carry the servers and the work.' }]],
        note: 'Several organizations with <b>shared concerns</b>: community cloud. The words "same rules" and "shared" are the sign in a question.' },
      { id: '31-img', t: 'Images', q: 'A small program shrinks each uploaded cover image. Where does it run best?', needs: ['It runs for 3 seconds, only when an image arrives', 'Some days 5 images, some days 5,000', 'No operating system to patch'],
        models: [['Virtual machine (IaaS)', { 0: 'it would run and cost money all day, waiting for images.', 2: 'with IaaS, the operating system is your job.' }], ['Own server', { 1: 'it is too large on most days, and too small on some.', 2: 'you would patch everything yourself.' }], ['Serverless', {}], ['Air-gapped computer', { 0: 'uploaded images would never reach it.', 2: 'it needs patches too, and they are harder to bring in.' }]],
        note: 'You bring the code, and the provider runs it when an event comes. Servers exist, but they are not your job. <b>Permissions, code, and data</b> are.' },
      { id: '31-cut', t: 'Cutter', q: 'A computer controls the paper cutter in the warehouse. How should it be connected?', needs: ['A wrong command can injure someone', 'It must not be reachable from any network, even after a wrong setting', 'New cutting plans arrive twice a year'],
        models: [['Its own VLAN', { 1: 'a VLAN is a setting. One mistake on the switch, and the cutter is reachable.' }], ['Private cloud', { 0: 'commands would come over the network, and an outage would leave the cutter alone.', 1: 'a cloud is always reached over a network.' }], ['Public cloud', { 0: 'commands would come over the internet.', 1: 'it would depend on the internet.' }], ['Air-gapped', {}]],
        note: 'Safety decides, and twice a year a USB drive is good enough. Scan the drive first: people and drives are the only way across the gap.' },
    ],
  },
  askLaw: {
    q: 'A US company stores data of its customers in a data center in Germany. Which law applies to this data? What does <b>data sovereignty</b> say?',
    o: [
      ['The law of the country where the data is, so German law applies', true, 'That is data sovereignty. The law at home can apply as well, so ask a lawyer <b>before</b> you choose a region.'],
      ['Only US law, because the company is from the US', false, 'The company brings its own law along. But what is on the ground in Germany?'],
      ['The rules of the cloud provider', false, 'A contract can\'t switch off a law. What does the place change?'],
      ['No law, because a cloud has no place', false, 'A cloud is a building with an address. Where does it stand?'],
    ],
  },
  pick: {
    title: 'Which consideration decides?', items: [
      { q: 'A sensor in a field runs on a small battery for two years. Strong encryption would empty it in a month.', o: ['Power requirements', 'Data sovereignty', 'Ownership', 'Data classification'], a: 0, why: 'The battery sets the limit. The small processor is the other one: compute.' },
      { q: 'After a fire, one team rebuilt its systems from files in 40 minutes. Another needed three weeks.', o: ['Usability', 'Cost', 'Ease of recovery', 'Environmental requirements'], a: 2, why: 'Infrastructure as Code and snapshots make a rebuild fast. An old machine without spare parts does not come back quickly.' },
      { q: 'The new sign-in is so hard that staff write their passwords on paper.', o: ['Scalability', 'Usability', 'Compute', 'Resilience'], a: 1, why: 'People go around controls that are too hard. So a control has to be usable to be secure.' },
      { q: 'The provider goes out of business. May we take our data with us, and in which format?', o: ['Availability', 'Power requirements', 'Compute', 'Ownership'], a: 3, why: 'Who owns data, keys, and settings at the end belongs in the contract, before the start.' },
      { q: 'One organization wants a cloud for itself. Another company runs it in its own data center.', o: ['Private cloud', 'Community cloud', 'Public cloud', 'Multicloud'], a: 0, why: 'Private means for one organization only. It does not have to stand in your own building.' },
    ],
  },
  recall: { id: '31', items: [
    ['How do you choose a model for a system?', ['List its needs, and start with those that can\'t bend:', 'Law and safety first', 'Then technology', 'Cost and comfort last']],
    ['Hybrid or multicloud: how do you tell?', 'Hybrid mixes <b>kinds</b>, such as own servers and public cloud. Multicloud mixes <b>providers</b>.'],
    ['What stays your job in every cloud model, and why?', 'Your data, your accounts, and their permissions. Only you know who should see what.'],
    ['Why is an OT network protected in another way than an office?', 'A failure can hurt people, and machines run for decades. Patches are rare and scans can crash them, so you separate and watch.'],
    ['Why is an air gap strong, and where is it weak?', 'No network leads in, so no remote attack does either. But USB drives and people cross it, and patches and logs arrive late.'],
    ['What does Infrastructure as Code give you, and what is its risk?', 'The same result each time, a review, and a fast rebuild. But a wrong line or a password in the file spreads everywhere too.'],
  ] },
};

export default {
  id: '3-1', minutes: 45,
  summary: 'Choose where six systems of a company should run: cloud, own servers, or cut off from everything. Learn who is responsible for what in each model.',
  data,
  widgets: { modeltest: (el, d) => import('./fig-3-1.js').then(m => m.modeltest(el, d)), duties: (el, d) => import('./fig-3-1.js').then(m => m.duties(el, d)) },
  sections: [
    { id: 'where', title: 'Where does it run?', covers: [0], html: `
<p class="lede">Two questions separate all these models: who is it <b>for</b>, and who <b>runs</b> it?</p>
${T(['Model', 'For whom', 'Strong at', 'Weak at'], [
  ['<b>On-premises infrastructure</b>', 'You alone, in your own building', 'Full control', 'You buy, patch, power, and cool everything. Slow to grow'],
  ['<b>Public cloud</b>', 'Anybody who pays', 'Quick start, grows at once', 'Less control, and hardware shared with strangers'],
  ['<b>Private cloud</b>', 'One organization. Another company may run it', 'Control, with the comfort of a cloud', 'Higher cost'],
  ['<b>Community cloud</b>', 'Several organizations with the same needs, such as hospitals', 'Shared rules and shared cost', 'All must agree'],
  ['<b>Hybrid cloud</b>', 'You, in two or more kinds that are connected', 'Each system in the right place', 'The connection is one more thing to protect'],
  ['<b>Multicloud</b>', 'You, at two or more providers', 'Can survive the outage of one provider, less lock-in', 'Two sets of skills, accounts, and logs'],
])}
<div data-w="ask" data-d="askHybrid"></div>` },
    { id: 'who', title: 'Who is responsible?', covers: [1], html: `
<p class="lede">"The provider takes care of security" is only half true. Which half depends on what you rent.</p>
<ul><li><b>IaaS:</b> you rent a virtual computer.</li>
<li><b>PaaS:</b> you rent a place for your program.</li>
<li><b>SaaS:</b> you rent the finished program, such as webmail. These three are not on the list by name, but questions use them. <span class="tag">beyond</span></li></ul>
<div data-w="duties" data-d="duties"></div>
<div data-w="ask" data-d="askBucket"></div>
<div class="callout trap"><b>Exam trap</b> Two rules are always safe. Your <b>data and accounts</b> are always yours. In the cloud, the <b>building</b> is always the provider's.</div>` },
    { id: 'build', title: 'How is it built?', covers: [0], html: `
<p class="lede">Three modern ways to build are often mixed up. Each one answers another question.</p>
${T(['Term', 'Answers', 'Gain', 'Risk'], [
  ['<b>Serverless</b>', 'Who <b>runs</b> the code? The provider, only when an event comes', 'No servers to patch, pay per use', 'Rights too wide, short life leaves few logs, bound to one provider'],
  ['<b>Microservices</b>', 'How is the program <b>cut</b>? Into small services that talk over APIs', 'One part can fail or be updated alone', 'Many more connections and accounts to protect'],
  ['<b>Infrastructure as Code</b>', 'How is it <b>set up</b>? From files that a tool carries out', 'Same result each time, can be reviewed, fast rebuild', 'A wrong line or a password in the file is copied everywhere'],
])}
<div data-w="ask" data-d="askServerless"></div>
<h3>Infrastructure as Code, up close</h3>
<p>The file states the <b>result</b> you want, not the steps. This one says that the storage for cover images must not be public:</p>
<pre class="code">resource "azurerm_storage_account" "covers" {
  # name, region, and size
  allow_nested_items_to_be_public = false
}</pre>
<p>Someone has opened the storage by hand. The tool compares file and reality, and finds it (output shortened):</p>
<pre class="code">$ terraform plan
  # azurerm_storage_account.covers will be updated in-place
  ~ resource "azurerm_storage_account" "covers" {
      ~ allow_nested_items_to_be_public = true -> false
    }

Plan: 0 to add, 1 to change, 0 to destroy.</pre>
<ul><li><b>Drift:</b> reality has moved away from the file. Here the plan would close the storage again.</li>
<li><b>Keep the files safe:</b> put them under version control, keep a backup offline, and never write passwords into them.</li></ul>` },
    { id: 'ot', title: 'OT, IoT, and air gaps', covers: [0], html: `
<p class="lede"><b>OT</b> means computers that move real things: pumps, doors, heating, assembly lines. An error there is not a lost file. It can hurt someone.</p>
${T(['', 'IT in the office', 'OT in the factory'], [
  ['<b>First worry</b>', 'Keep data secret', 'Safety of people, and keep running'],
  ['<b>Lifetime</b>', 'A few years', 'Often 10 to 20 years and more'],
  ['<b>Patches</b>', 'Every month', 'Rarely, in a planned stop, and only if the maker agrees'],
  ['<b>Scans</b>', 'Normal', 'Can crash a device. Watch the traffic instead'],
  ['<b>Failure means</b>', 'Lost data or time', 'Injury, damage, a stopped plant'],
])}
<div data-w="ask" data-d="askOt"></div>
<h3>Keep them apart</h3>
<p>Old devices can't protect themselves. So you put a border around them:</p>
${T(['', 'Logical segmentation', 'Physical segmentation'], [
  ['<b>How</b>', 'Settings: VLANs, subnets, firewall rules', 'Separate switches, cables, or buildings'],
  ['<b>Cost</b>', 'Cheap, and changed in minutes', 'Expensive and slow'],
  ['<b>Weak point</b>', 'A wrong setting joins the networks', 'A person with a cable joins them'],
  ['<b>Fits</b>', 'Guests and staff in one office', 'Safety systems, secret networks'],
])}
<div data-w="pflow" data-d="seg"></div>
<ul><li><b>Air-gapped network:</b> the strongest form of physical segmentation. There is no connection to other networks at all.</li>
<li><b>A VLAN alone filters nothing.</b> It only separates. A firewall or an access list between the VLANs decides what may pass.</li>
<li><b>Between office and factory,</b> NIST recommends a zone of its own with firewalls, so that no traffic passes directly.</li></ul>` },
    { id: 'choose', title: 'Your turn: choose the model', covers: [0, 2], html: `
<p class="lede">Now decide for Birchline Books. A model counts only if it meets <b>every</b> need.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="modeltest" data-d="test"></div>` },
    { id: 'think', title: 'What else to weigh', covers: [1, 2], html: `
<p class="lede">CompTIA lists two groups of considerations. In a question, one short clue points to one of them.</p>
<h3>Technical considerations</h3>
${T(['Consideration', 'Ask', 'Clue in a question'], [
  ['<b>Availability</b>', 'Is it up when people need it?', '"99.9% of the time"'],
  ['<b>Resilience</b>', 'Does it survive a failure, or come back?', '"Keeps running when a part fails"'],
  ['<b>Proprietary vs. open source</b>', 'Is the code hidden and supported by a maker, or open to all?', '"Support contract", or "anybody can read the code"'],
  ['<b>Usability</b>', 'Will people really use it as planned?', '"Staff found a way around it"'],
  ['<b>Responsibility</b>', 'Whose job is it?', '"Who has to patch?"'],
  ['<b>Compute</b>', 'Is there enough processing power?', '"The small sensor can\'t encrypt"'],
  ['<b>Power requirements</b>', 'How much electricity, and from where?', '"Runs on a battery"'],
  ['<b>Ease of recovery</b>', 'How fast is it rebuilt?', '"No spare parts since 2015"'],
])}
<div class="callout note"><b>Proprietary or open source</b> Neither is safer by itself. Proprietary: support, but the maker decides when it ends. Open source: you can check the code, but you look after updates yourself.</div>
<h3>Business considerations</h3>
${T(['Consideration', 'Ask', 'Clue in a question'], [
  ['<b>Data sovereignty</b>', 'Which country\'s law applies to the data?', '"Data center in another country"'],
  ['<b>Data classification</b>', 'How sensitive is it, and where may it go?', '"Public texts anywhere, patient data only here"'],
  ['<b>Cost</b>', 'Buy once, or pay each month? What does it cost to get data out?', '"No money for new servers"'],
  ['<b>Ownership</b>', 'Who owns data, keys, and settings at the end?', '"The contract ends"'],
  ['<b>Environmental requirements</b>', 'Cooling, humidity, dust, flood zone?', '"The room gets too hot"'],
  ['<b>Scalability</b>', 'Can it grow with us?', '"Ten times as many users"'],
  ['<b>Risk</b>', 'What do we depend on, and what if it fails?', '"All with one provider"'],
])}
<div data-w="ask" data-d="askLaw"></div>
${T(['Often mixed up', 'Meaning'], [
  ['<b>Data residency</b> <span class="tag">beyond</span>', 'Where the data is stored. You choose it, or a contract names it'],
  ['<b>Data sovereignty</b>', 'Whose <b>law</b> applies, because of this place'],
  ['<b>Data localization</b> <span class="tag">beyond</span>', 'A law says that the data <b>must stay</b> in the country'],
  ['<b>Vertical scaling</b> <span class="tag">beyond</span>', 'A larger machine'],
  ['<b>Horizontal scaling</b> <span class="tag">beyond</span>', 'More machines'],
  ['<b>Elasticity</b> <span class="tag">beyond</span>', 'It grows <b>and shrinks</b> by itself'],
])}
<div data-w="pick" data-d="pick"></div>` },
  ],
  traps: [
    'Hybrid mixes kinds of cloud. Multicloud mixes providers.',
    'A private cloud is for one organization, but it does not have to stand in its building.',
    'In every model, data, accounts, and permissions stay your job.',
    'Serverless has servers. You just do not manage them. Code and permissions are still yours.',
    'An air gap stops networks, not USB drives and people.',
    'A VLAN separates. It needs a firewall or an access list to filter.',
    'In OT, safety and availability come before confidentiality.',
    'Data sovereignty is about law. Data residency is only about the place.',
  ],
  cards: [
    ['What is a public cloud?', 'Services for anybody who pays, on hardware that customers share.'],
    ['What is a private cloud?', 'A cloud for one single organization. Another company may host it.'],
    ['What is a community cloud?', 'A cloud shared by several organizations with the same needs or rules.'],
    ['What is a hybrid cloud?', 'Two or more kinds combined, such as own servers and a public cloud.'],
    ['What is multicloud?', 'Services from two or more cloud providers.'],
    ['What does on-premises mean?', 'You own and run the hardware in your own building, with all the work.'],
    ['What is serverless?', 'You bring the code, and the provider runs it when an event comes.'],
    ['What stays your job with serverless?', 'The code, the permissions, and the data.'],
    ['What are microservices?', 'A program cut into small services that talk to each other over APIs.'],
    ['What is the main security cost of microservices?', 'Many more connections and service accounts to protect.'],
    ['What is Infrastructure as Code?', 'Servers and networks are described in files, and a tool builds them the same way each time.'],
    ['What is drift?', 'The real settings have moved away from what the file says.'],
    ['What is OT?', 'Operational technology: computers that control physical machines.'],
    ['What comes first in OT?', 'Safety of people and availability.'],
    ['Why not scan an OT network like an office?', 'An active scan can crash old controllers. Watch the traffic passively instead.'],
    ['What is an air-gapped network?', 'A network without any connection to other networks.'],
    ['How is an air gap crossed?', 'With removable media such as USB drives, and by people.'],
    ['Logical segmentation: name two ways.', 'VLANs and firewall rules. Subnets and virtual firewalls too.'],
    ['What is physical segmentation?', 'Separate switches, cables, or buildings.'],
    ['Who patches the operating system with IaaS, and who with PaaS?', 'IaaS: you. PaaS: the provider.'],
    ['What is data sovereignty?', 'Data is subject to the law of the country where it is.'],
    ['Availability or resilience?', 'Availability: it is up. Resilience: it survives a failure or comes back.'],
    ['What is scalability?', 'The ability to grow with the demand.'],
    ['What is vendor lock-in?', 'Leaving a provider is so hard or expensive that you stay.'],
    ['What does ownership mean in a cloud contract?', 'Who owns the data, keys, and settings, also after the end.'],
  ],
  quiz: [
    { q: 'Four police departments share a platform that meets the same strict rules. Nobody else may use it. Which model is this?', o: ['Public cloud', 'Private cloud', 'Community cloud', 'Multicloud'], a: 2, why: 'Several organizations with shared concerns use it together. A private cloud would serve only one of them.' },
    { q: 'A bank keeps customer records in its own data center and runs its public website at a cloud provider. Both are connected. Which model does the bank use?', o: ['Hybrid cloud', 'Multicloud', 'Community cloud', 'Serverless'], a: 0, why: 'Own data center plus public cloud, connected, is hybrid. Multicloud would need two or more providers.' },
    { q: 'A company uses virtual machines from a provider (IaaS). A flaw in the operating system is exploited. Who should have installed the patch?', o: ['The provider, because it owns the hardware', 'The maker of the operating system', 'Nobody, because IaaS patches itself', 'The company, because it manages the system'], a: 3, why: 'With IaaS, the operating system belongs to the customer. With PaaS or SaaS, the provider would patch it.' },
    { q: 'Which of the following is the best way to look for threats in a network of old controllers in a water plant?', o: ['A full port scan every hour', 'Passive monitoring of the traffic', 'Automatic patches at night', 'An antivirus agent on each controller'], a: 1, why: 'Watching a copy of the traffic does not touch the controllers. Scans and patches can stop them, and they rarely can run an agent.' },
    { q: 'A designer uploads files, and a piece of code has to run for two seconds each time. The team does not want to manage servers. Which of the following fits best?', o: ['Serverless functions', 'A private cloud', 'A virtual machine', 'An on-premises server'], a: 0, why: 'The code runs only when an event comes, and the provider looks after the servers. A virtual machine would run and need patches all day.' },
    { q: 'A plan shows this output. Nobody changed the file. What has most likely happened?', x: '~ resource "firewall_rule" "admin" {\n    ~ source = "0.0.0.0/0"\n            -> "10.20.5.0/24"\n  }\nPlan: 0 to add, 1 to change', o: ['The file was deleted', 'The provider has blocked the account', 'A new firewall will be added', 'Someone changed the rule by hand'], a: 3, why: 'The real rule allows any address, and the file allows only one network. Reality has drifted from the file. The plan would set it back.' },
    { q: 'A company chooses a cloud region in another country because it is cheaper. Which question should it settle first?', o: ['Which programming language is used there', 'Whether the region has faster processors', 'Which laws then apply to the data', 'Whether staff speak the language there'], a: 2, why: 'This is data sovereignty: the data is subject to the law of the place. That can rule out a region, whatever it costs.' },
    { q: 'A power station wants to be sure that no attacker can reach a safety system over a network, even after a mistake in a switch. Which of the following fits best?', o: ['A separate VLAN', 'An air gap', 'A longer password', 'A second firewall rule'], a: 1, why: 'Without any connection, no wrong setting can open a way. A VLAN and a rule are settings, and both can be wrong.' },
    { q: 'Malware appears on an air-gapped computer. Which of the following is the most likely way in?', o: ['A phishing website', 'A guest in the Wi-Fi', 'A flood of requests from the internet', 'A USB drive of a technician'], a: 3, why: 'The computer has no network, so somebody has carried it in. That is why drives must be scanned before they cross the gap.' },
    { q: 'A company wants its shop to survive the complete failure of any one cloud provider. Which of the following should it plan?', o: ['Multicloud', 'A private cloud', 'Two regions of one provider', 'A larger contract'], a: 0, why: 'Only a second provider helps when the first fails completely. Two regions of one provider help against the failure of one location.' },
    { q: 'An online ticket shop has 200 visitors on normal days and 90,000 when a concert goes on sale. Which consideration matters most for its platform?', o: ['Data sovereignty', 'Scalability', 'Ownership', 'Physical segmentation'], a: 1, why: 'The platform has to grow quickly, and shrink again. The other terms are about law, contracts, and separation.' },
    { q: 'Visitors in a hotel can open the printers of the front desk. All devices are on one switch, and there is no budget for new hardware. Which of the following is the best solution?', o: ['An air gap for the guests', 'A second building network just for the guests', 'VLANs with firewall rules between them', 'A move to a community cloud'], a: 2, why: 'Logical segmentation needs only settings on what is there. The rules between the VLANs do the filtering.' },
    { q: 'What is the main security advantage of Infrastructure as Code?', o: ['Attackers can\'t read the files', 'The provider becomes responsible for the settings', 'Servers no longer need patches', 'Systems are built from reviewed, equal settings'], a: 3, why: 'The files can be reviewed, and each build gives the same result. They are not secret by themselves, so passwords must never be in them.' },
    { q: 'A shopping app is split into 40 small services. Which of the following becomes more important than before?', o: ['Checking each connection between the services', 'Buying one very large server', 'Using a single password for all services', 'Turning off the logs of small services'], a: 0, why: 'What was one program is now 40 parts that talk over the network. Each connection needs authentication and limits.' },
    { q: 'A hospital uses a web-based calendar as SaaS. A former employee can still sign in. Whose job was it to prevent this?', o: ['The provider, because it runs the program', 'The hospital, because accounts are its job', 'The maker of the browser, because it saves passwords', 'The internet provider'], a: 1, why: 'Accounts and permissions stay with the customer in every model, also with SaaS. The provider does not know who has left.' },
    { q: 'A small heat sensor has a weak processor and runs on a battery. Which two considerations limit the security that it can use?', o: ['Data sovereignty', 'Compute', 'Ownership', 'Power requirements', 'Cost of leaving the provider'], a: [1, 3], why: 'Encryption needs processing power and energy. The other terms are business questions.' },
    { q: 'A company chooses software whose source code is open to all. Which of the following should it plan for?', o: ['The maker may forbid it to read the code', 'The code can\'t contain any flaws', 'It has to watch for updates and find support itself', 'It must publish its customer data'], a: 2, why: 'Open source gives insight, but often no support contract. Open code can have flaws too, and nobody calls you when a fix is out.' },
  ],
};
