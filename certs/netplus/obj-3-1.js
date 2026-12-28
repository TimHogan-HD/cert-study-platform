// Objective 3.1: organizational processes and procedures.
const C = { sw: '#0e9f8e', rt: '#3451d1', pc: '#5b6475', fw: '#c8333b', v10: '#8e4ec6', v20: '#d4890b' };

const net = (labels) => [
  { id: 'r1', x: 360, y: 40, label: labels.r1[0], sub: labels.r1[1], color: C.rt },
  { id: 'sw', x: 360, y: 145, label: labels.sw[0], sub: labels.sw[1], color: C.sw },
  { id: 'pc', x: 150, y: 245, label: labels.pc[0], sub: labels.pc[1], color: C.v20 },
  { id: 'srv', x: 570, y: 245, label: labels.srv[0], sub: labels.srv[1], color: C.v10 },
];
const data = {
  start: {
    problem: 'At 2 a.m., a core switch dies. You have a spare one. But the colleague who built the network left last year. Which cable goes where, and which settings belong on it?',
    idea: 'Somebody who did not build the network must be able to run it. So write down what <b>should</b> be there, and compare it with what <b>is</b> there:',
    points: ['<b>Documents:</b> what we have, and where', '<b>Life cycle:</b> what to replace, and when', '<b>Change process:</b> who changes what, and how to go back', '<b>Golden configuration:</b> what "right" looks like'],
    know: ['Choose the diagram or document that answers a question', 'Explain what EOL and EOS mean for a device', 'Plan a change that can be undone', 'Tell baseline, production, and backup configurations apart'],
  },
  diagcase: {
    title: 'Which diagram do you open?', q: 'Three calls about the network above. Each one needs another diagram. (Made-up calls.)',
    rows: [
      ['Wall jack 2-114: the PC shows no link at all.', 'No link means a problem with the cable or port. Addresses and VLANs cannot matter yet.', '<b>Layer 1:</b> jack 2-114, patch panel B-14, port Gi1/0/7. Check each one.'],
      ['Another PC has link, but its address is 169.254.8.20: no DHCP answer.', 'The cable? No: there is link. Other PCs get addresses, so DHCP works. Is this port in the wrong VLAN?', '<b>Layer 2:</b> user ports belong in VLAN 20. This one is in VLAN 10, which has no DHCP.'],
      ['A PC in 10.10.20.0/24 reaches its gateway, but nothing in 10.10.10.0/24.', 'Its own VLAN works. The problem starts where traffic has to go to <b>another</b> subnet.', '<b>Layer 3:</b> R1 connects the two subnets. Check its interfaces and routes.'],
    ],
    end: 'no link: layer 1. Link, but the wrong network: layer 2. Own subnet works, others do not: layer 3.',
  },
  askIpam: {
    q: 'You need an address for a printer. You ping 10.10.20.50, and nothing answers, so you use it. The next morning, two devices have the same address. What went wrong?',
    o: [
      ['The ping was sent from the wrong subnet', false, 'A device that is on would usually answer from there too. Which devices never answer?'],
      ['The device with that address was switched off', true, 'No answer does not mean that an address is free. IPAM records who it belongs to, also when the device is off.'],
      ['Printers must always use DHCP', false, 'A fixed address for a printer is common. How could you have known that this one was taken?'],
    ],
  },
  askEos: {
    q: 'The vendor stops selling your switch model this month (EOL). Support ends in three years (EOS). A manager wants to replace all 40 now. What do you say?',
    o: [
      ['Right. Without sales, there are no more security patches', false, 'Sales and patches end on two different dates. Which one has passed?'],
      ['No need to act until a switch breaks', false, 'What happens in three years, when a new security hole is found?'],
      ['Wait for the end of support, and order then', false, 'Then the switches have no patches while you order and install 40 new ones. When should the plan start?'],
      ['Plan and budget now, and finish before EOS', true, 'The switches still get patches, so there is time. EOS is the deadline, because holes found after it stay open.'],
    ],
  },
  askChange: {
    q: 'On Friday evening, a technician makes "one small change" on a switch and tells nobody. At night, all phones on the floor fail. The on-call engineer searches for three hours. What would have saved the most time?',
    o: [
      ['A record of the change, with the way to undo it', true, 'The first question in an outage is: what changed? With a record, the engineer undoes the change first, and looks for the cause later.'],
      ['A faster switch', false, 'The switch did what it was told. What did the engineer not know?'],
      ['A rule against changes on Fridays', false, 'The same can happen on a Tuesday. What was missing when the search began?'],
    ],
  },
  askCfg: {
    q: 'SW-FLOOR3 runs with Telnet and SNMP "public" on, as the Production tab shows. It dies. You load <b>last night\'s backup</b> on a new switch. What do you have now?',
    o: [
      ['A switch that matches the golden configuration', false, 'A backup copies what was running. Did that match the standard?'],
      ['A working switch with the old weaknesses', true, 'A backup brings back what <b>was</b> there: also Telnet, HTTP, and SNMP "public". Compare it with the golden configuration, and fix the drift.'],
      ['A switch without VLANs, because backups leave them out', false, 'A backup leaves nothing out on purpose. What else was in the running configuration?'],
    ],
  },
  recall: { id: 'n31', items: [
    ['When do you open a physical diagram, and when a logical one?', 'Physical: to find a port, a cable, or a device. Logical: to follow traffic through VLANs, subnets, and routes.'],
    ['Why is EOS worse than EOL?', 'At EOL, the vendor stops selling, but still sends patches. After EOS, a new security hole stays open.'],
    ['What belongs in a change request?', ['What, why, when, and who. Also:', 'What could break, and who is affected.', 'The backout plan.']],
    ['What is the difference between a golden configuration and a backup?', 'Golden: what should be there, for every device of a type. Backup: what was there, on this one device.'],
    ['Why wipe an old switch before you give it away?', 'Its configuration holds passwords, addresses, and VLANs. That is a map of your network for a stranger.'],
  ] },
  layers: {
    title: 'Same network, three diagrams',
    views: [
      { name: 'Layer 1', vb: [720, 290], mobile: {"pos": {"r1": [180, 40], "sw": [180, 150], "pc": [92, 262], "srv": [268, 262]}}, nodes: net({ r1: ['R1 ISR4331', 'Gi0/0'], sw: ['SW1 C9200L', 'Gi1/0/24 · Gi1/0/7 · Gi1/0/1'], pc: ['Wall jack 2-114', 'Cat 6, patch B-14'], srv: ['SRV1', 'rack A, U12'] }), edges: [['r1', 'sw', 'Cat 6, 2 m'], ['sw', 'pc', 'Cat 6, 46 m'], ['sw', 'srv', 'Cat 6, 3 m']], caption: '<b>Layer 1 / physical:</b> devices, ports, cable types, lengths, jacks and patch panel positions. This is what a cable map shows. Use it to trace a run or replace a cable.' },
      { name: 'Layer 2', vb: [720, 290], mobile: {"pos": {"r1": [180, 40], "sw": [180, 150], "pc": [92, 262], "srv": [268, 262]}}, nodes: net({ r1: ['R1', 'trunk: VLAN 10, 20'], sw: ['SW1', 'STP root VLAN 10, 20'], pc: ['PC1', 'access VLAN 20 USERS'], srv: ['SRV1', 'access VLAN 10 SERVERS'] }), edges: [['r1', 'sw', '802.1Q trunk, native 1'], ['sw', 'pc', 'VLAN 20'], ['sw', 'srv', 'VLAN 10']], caption: '<b>Layer 2 / data link:</b> VLANs, trunks, native VLANs, port-channels, spanning tree roles. Use it to troubleshoot "can\'t reach anything in the same subnet" problems.' },
      { name: 'Layer 3', vb: [720, 290], mobile: {"pos": {"r1": [180, 40], "sw": [180, 150], "pc": [92, 262], "srv": [268, 262]}}, nodes: net({ r1: ['R1', '10.10.10.1 · 10.10.20.1'], sw: ['(layer 2 only)', 'no IP routing'], pc: ['10.10.20.0/24', 'gateway .1, DHCP'], srv: ['10.10.10.0/24', 'gateway .1, static'] }), edges: [['r1', 'sw'], ['sw', 'pc'], ['sw', 'srv']], caption: '<b>Layer 3 / network:</b> subnets, gateways, routing, which device routes between what. Use it to plan addressing and troubleshoot routing.' },
    ],
  },
  physlog: {
    title: 'Physical vs logical', tabs: [
      { name: 'Physical diagram', html: '<p style="margin:0">Where things really are: buildings, rooms, racks, ports, cable runs and lengths. Rack diagrams (elevations) and cable maps are physical documentation.</p>', caption: 'Answers: "Which port and which cable?"' },
      { name: 'Logical diagram', html: '<p style="margin:0">How data flows: subnets, VLANs, routing, security zones, traffic paths. No cable lengths or rack positions.</p>', caption: 'Answers: "Which network and which path?"' },
    ],
    table: [['Shows', 'Devices, ports, cables, locations', 'Subnets, VLANs, routing, zones'], ['Includes', 'Rack diagrams, cable maps, floor plans', 'IP schemes, VLAN maps, flow diagrams'], ['OSI focus', 'Layer 1', 'Layers 2 and 3'], ['Use it to', 'Find and replace hardware', 'Plan and troubleshoot traffic']],
  },
  docs: {
    title: 'Documentation types', layout: 'chips',
    cmp: { cols: ['Answers', 'Contains'], rows: [
      ['What is in each rack, at which U?', 'Front and rear elevations, devices, power'],
      ['Where does this cable go?', 'Cable IDs, ends, patch panel ports, jacks'],
      ['What do we own and is it covered?', 'Hardware, software, licensing, warranty and support dates'],
      ['Which addresses are used and free?', 'Subnets, assignments, DHCP scopes, DNS records'],
      ['What does the provider promise?', 'Uptime %, response and resolution times, penalties'],
      ['Where is Wi-Fi coverage good or bad?', 'Signal strength map from a site survey'],
    ] },
    items: [
      { k: 'Rack diagram', color: '#3451d1', text: 'An elevation of each rack. Plan space, power, and airflow before installing.' },
      { k: 'Cable map', color: '#0e9f8e', text: 'Every run labeled at both ends and recorded. Turns a two-hour trace into a lookup.' },
      { k: 'Asset inventory', color: '#d4890b', text: 'Hardware and software assets with serial numbers, owners, license counts, and warranty or support contract expiry. Feeds life-cycle planning and audits.' },
      { k: 'IPAM', name: 'IP address management', color: '#8e4ec6', text: 'Tracks every subnet and address, often integrated with DHCP and DNS so it updates itself. Prevents duplicate IPs and exhausted scopes.' },
      { k: 'SLA', name: 'Service-level agreement', color: '#c8333b', text: 'Contract with measurable targets: 99.9% uptime is about 8.8 hours of downtime per year; 99.99% is about 53 minutes.' },
      { k: 'Heat map', color: '#1a7f4b', text: 'The result of a wireless survey: predicted or measured signal strength across a floor plan.' },
    ],
  },
  hm: { title: 'Wireless survey heat map', w: 26, h: 14, walls: [[13, 0, 13, 9]], aps: [{ x: 5, y: 6, label: 'AP-1' }, { x: 9, y: 11, label: 'AP-2' }, { x: 20, y: 7, label: 'AP-3', opt: true }] },
  sla: { items: [['99%', '≈ 3.65 days down per year'], ['99.9%', '≈ 8.8 hours per year'], ['99.99%', '≈ 53 minutes per year'], ['99.999%', '≈ 5.3 minutes per year']] },
  life: {
    title: 'A product\'s life cycle', step: true, rows: [
      { label: 'In service', parts: [['Sold', '#1a7f4b', 3], ['Patched', '#1a7f4b', 3], ['Supported', '#1a7f4b', 3]], note: 'Keep OS, firmware and software patched. Patches fix bugs and vulnerabilities; test them, then roll out in a maintenance window.' },
      { label: 'End of life (EOL)', parts: [['No longer sold', '#d4890b', 3], ['Patched', '#1a7f4b', 3], ['Supported', '#1a7f4b', 3]], note: 'The vendor stops making and selling it. It still gets fixes for a while. Start budgeting the replacement.' },
      { label: 'End of support (EOS)', parts: [['No longer sold', '#d4890b', 3], ['No patches', '#c8333b', 3], ['No support', '#c8333b', 3]], note: 'No more security patches, firmware, or TAC support. Running it is now a security and compliance risk. Replace it.' },
      { label: 'Decommission', parts: [['Wipe', '#5b6475', 2], ['Remove from docs', '#5b6475', 2], ['Dispose', '#5b6475', 2]], note: 'Back up and remove configs, sanitize storage, remove it from IPAM, DNS, monitoring and inventory, then recycle or destroy per policy.' },
    ],
  },
  swm: { items: [['Patches / bug fixes', 'fix defects and vulnerabilities'], ['Operating system', 'major version upgrades: new features'], ['Firmware', 'code on the hardware itself (BIOS, switch image, AP)'], ['Always', 'test first, have a rollback, use a window']] },
  change: {
    title: 'Change management, step by step', step: true, rows: [
      { label: '1. Request', parts: [['Ticket / service request', '#3451d1', 4]], note: 'Someone submits a change request: what, why, when, and who. It is tracked from here to closure.' },
      { label: '2. Assess', parts: [['Impact', '#d4890b', 2], ['Risk', '#d4890b', 2]], note: 'What could break, who is affected, and what is the rollback (backout) plan?' },
      { label: '3. Approve', parts: [['Change advisory board', '#8e4ec6', 4]], note: 'The CAB or a manager approves, rejects, or asks for changes. Emergency changes get a fast path but are still documented.' },
      { label: '4. Schedule', parts: [['Maintenance window', '#0e9f8e', 4]], note: 'Done when the business can tolerate disruption, with users notified.' },
      { label: '5. Implement and test', parts: [['Do it', '#1a7f4b', 2], ['Verify', '#1a7f4b', 2]], note: 'Follow the plan. If verification fails, run the backout plan.' },
      { label: '6. Document and close', parts: [['Update docs', '#5b6475', 2], ['Close ticket', '#5b6475', 2]], note: 'Diagrams, inventory, and configs are updated so documentation stays true.' },
    ],
  },
  cfg: {
    title: 'Configuration management', tabs: [
      { name: 'Golden baseline', html: `<pre class="code">hostname ACCESS-TEMPLATE
service password-encryption
no ip http server
ip ssh version 2
logging host 10.10.10.30
ntp server 10.10.10.10
snmp-server group NETOPS v3 priv
spanning-tree mode rapid-pvst
line vty 0 15
 transport input ssh</pre>`, caption: 'The <b>baseline / golden configuration</b> is the approved standard every device of this type should match. New switches start from it.' },
      { name: 'Production (running)', html: `<pre class="code">hostname SW-FLOOR3
service password-encryption
<span style="color:#ff6b6b">ip http server</span>
ip ssh version 2
logging host 10.10.10.30
ntp server 10.10.10.10
<span style="color:#ff6b6b">snmp-server community public RO</span>
spanning-tree mode rapid-pvst
line vty 0 15
<span style="color:#ff6b6b"> transport input telnet ssh</span></pre>`, caption: 'The <b>production configuration</b> is what is running now. Compared with the golden config, it has drifted: HTTP, SNMPv2c "public", and Telnet were turned on. Configuration monitoring catches this.' },
      { name: 'Backup', html: `<pre class="code">SW-FLOOR3# copy running-config tftp://10.10.10.30/sw-floor3-2026-12-11.cfg
SW-FLOOR3# copy running-config startup-config</pre>`, caption: 'A <b>backup configuration</b> is a saved copy, kept off the device and versioned, so a failed or replaced switch can be restored in minutes.' },
    ],
  },
  which: {
    title: 'Which document?', items: [
      { q: 'A user\'s wall jack is dead. Which document finds the switch port?', o: ['Cable map', 'SLA', 'Logical diagram'], a: 0, why: 'Cable maps link jacks to patch panel and switch ports.' },
      { q: 'You need a free address for a new printer.', o: ['IPAM', 'Rack diagram', 'Asset inventory'], a: 0, why: 'IPAM tracks used and free addresses.' },
      { q: 'The ISP was down 6 hours this month. Is that a breach?', o: ['SLA', 'Change request', 'Heat map'], a: 0, why: 'The SLA states the uptime commitment and penalties.' },
      { q: 'Which switches lose security patches next year?', o: ['Asset inventory with EOS dates', 'Layer 2 diagram', 'Cable map'], a: 0, why: 'Inventory records support dates.' },
      { q: 'Users in the warehouse corner drop calls.', o: ['Wireless survey / heat map', 'IPAM', 'Rack diagram'], a: 0, why: 'Coverage problem.' },
      { q: 'An engineer changed a core switch at 2 PM without approval and caused an outage. Which process was skipped?', o: ['Change management', 'Decommissioning', 'IPAM'], a: 0, why: 'Changes need a request, approval, a window, and a backout plan.' },
    ],
  },
};

export default {
  id: '3-1',
  minutes: 36,
  summary: 'Document the network, manage hardware and software through their life cycle, and change things safely.',
  data,
  sections: [
    { id: 'diag', title: 'Diagrams', covers: [0], html: `
<p class="lede">One network, three views. Switch between layer 1, 2, and 3 and watch the labels change.</p>
<div data-w="diagram" data-d="layers"></div>
<div data-w="worked" data-d="diagcase"></div>
<div data-w="compare" data-d="physlog"></div>` },
    { id: 'docs', title: 'Other documentation', covers: [0], html: `
<p class="lede">Each document answers one kind of question. Know which to open.</p>
<div data-w="explorer" data-d="docs"></div>
<div data-w="ask" data-d="askIpam"></div>
<p><b>Work out the downtime yourself:</b> a year has 8,760 hours. 99.9% uptime leaves 0.1% of them, which is 8.76 hours.</p>
<div data-w="keyfacts" data-d="sla"></div>
<ul class="dense">
<li><b>How to read a heat map:</b> signal is measured in dBm. The numbers are negative, and closer to 0 is stronger.</li>
<li><b>Example:</b> -60 dBm is strong. -80 dBm is weak.</li></ul>
<div data-w="heatmap" data-d="hm"></div>` },
    { id: 'life', title: 'Life-cycle management', covers: [1], html: `
<p class="lede">Hardware and software age out. Step through what changes at each stage.</p>
<div data-w="layers" data-d="life"></div>
<div data-w="ask" data-d="askEos"></div>
<div data-w="keyfacts" data-d="swm"></div>
<ul class="dense">
<li><b>Why test a patch first?</b> It can fix one thing and break another. Find that out on one device, not on all.</li>
<li><b>Why remove an old device from the records?</b> Otherwise its address stays reserved, and monitoring reports it as down.</li></ul>` },
    { id: 'change', title: 'Change and configuration management', covers: [2, 3], html: `
<p class="lede">Every change is requested, approved, scheduled, and documented. Every config has a standard to compare against.</p>
<div data-w="layers" data-d="change"></div>
<div class="fig"><div class="bar"><b>The same change, requested twice</b><span class="hintx">Made-up example</span></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Hard to approve</th><th>Ready to approve</th></tr></thead><tbody>
<tr><td>What</td><td>"Update switch"</td><td>Install the new firmware on SW-FLOOR3</td></tr>
<tr><td>Impact</td><td>"None"</td><td>Floor 3 is offline for about 10 minutes</td></tr>
<tr><td>When</td><td>"Today"</td><td>Saturday 22:00, users told on Thursday</td></tr>
<tr><td>Backout plan</td><td>"Undo it"</td><td>Start the old firmware, restore the saved configuration</td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askChange"></div>
<p><b>Three configurations, three questions:</b></p>
<ul class="dense">
<li><b>Baseline (golden):</b> what should be on the device?</li>
<li><b>Production:</b> what is on it now?</li>
<li><b>Backup:</b> what was on it when we saved it?</li></ul>
<div data-w="compare" data-d="cfg"></div>
<div data-w="ask" data-d="askCfg"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Physical diagrams show where (racks, ports, cables). Logical diagrams show how (subnets, VLANs, routing).',
    'EOL = no longer sold. EOS = no more patches or support. EOS is the security risk.',
    'Change management needs a request, risk assessment, approval, a maintenance window, and a backout plan.',
    'Golden / baseline config = approved standard. Production = running. Backup = saved copy off the device.',
    'IPAM tracks addresses; asset inventory tracks hardware, software, licenses, and warranty.',
    'SLA = measurable commitments such as uptime and response time.',
    'A heat map comes from a wireless site survey.',
  ],
  cards: [
    ['Physical diagram', 'Shows actual devices, locations, ports and cabling.'],
    ['Logical diagram', 'Shows subnets, VLANs, routing and traffic flow.'],
    ['Rack diagram', 'Elevation of what sits in each rack unit.'],
    ['Cable map', 'Records each cable run and both of its ends.'],
    ['Layer 1 diagram', 'Physical connections: ports, cables, media.'],
    ['Layer 2 diagram', 'VLANs, trunks, STP, port-channels.'],
    ['Layer 3 diagram', 'Subnets, gateways, routing.'],
    ['Asset inventory', 'Hardware, software, licensing, and warranty records.'],
    ['IPAM', 'IP address management: tracks subnets and assignments.'],
    ['SLA', 'Service-level agreement: measurable service commitments.'],
    ['Heat map', 'Signal-strength map produced by a wireless survey.'],
    ['EOL', 'End of life: the vendor no longer sells the product.'],
    ['EOS', 'End of support: no more patches, updates or vendor support.'],
    ['Firmware', 'Low-level software stored on hardware.'],
    ['Decommissioning', 'Retiring a device: wipe, remove from records, dispose.'],
    ['Change management', 'Formal process to request, approve, schedule, implement and document changes.'],
    ['Backout plan', 'Steps to undo a change if it fails.'],
    ['Golden configuration', 'Approved baseline configuration for a device type.'],
    ['Configuration drift', 'A running config that no longer matches the baseline.'],
  ],
  quiz: [
    { q: 'Which document shows the VLANs and IP subnets on a network but not the cable lengths?', o: ['Logical diagram', 'Physical diagram', 'Rack diagram', 'Cable map'], a: 0, why: 'Logical.' },
    { q: 'A vendor announced a switch model will no longer receive security updates after next June. What is that date?', o: ['End of support', 'End of life', 'General availability', 'Maintenance window'], a: 0, why: 'EOS ends patches and support.' },
    { q: 'Which tool prevents two servers from being given the same static IP?', o: ['IPAM', 'SLA', 'Heat map', 'Rack diagram'], a: 0, why: 'IPAM.' },
    { q: 'Which document lists device serial numbers, license counts and warranty expiry?', o: ['Asset inventory', 'Cable map', 'Logical diagram', 'Change request'], a: 0, why: 'Asset inventory.' },
    { q: 'An SLA promises 99.99% uptime. About how much downtime per year is allowed?', o: ['53 minutes', '8.8 hours', '5 minutes', '3.65 days'], a: 0, why: '0.01% of 525,600 minutes.' },
    { q: 'What should be prepared before a change in case it fails?', o: ['Backout plan', 'Heat map', 'SLA', 'Golden image'], a: 0, why: 'Backout / rollback plan.' },
    { q: 'Who typically approves normal changes in a formal change process?', o: ['Change advisory board', 'The requester alone', 'The help desk', 'The ISP'], a: 0, why: 'CAB.' },
    { q: 'A switch config no longer matches the approved standard. What is the standard called?', o: ['Baseline / golden configuration', 'Production configuration', 'Startup configuration', 'Backup configuration'], a: 0, why: 'Golden config.' },
    { q: 'Which step belongs to decommissioning a router?', o: ['Wipe the configuration and remove it from inventory and IPAM', 'Apply the latest firmware', 'Request CAB approval for a new VLAN', 'Run a site survey'], a: 0, why: 'Sanitize and update records.' },
    { q: 'Which document is the result of a wireless site survey?', o: ['Heat map', 'Rack diagram', 'SLA', 'IPAM report'], a: 0, why: 'Heat map.' },
    { q: 'Which type of update replaces the code stored on an access point\'s hardware?', o: ['Firmware', 'Application patch', 'Driver', 'License'], a: 0, why: 'Firmware.' },
  ],
};
