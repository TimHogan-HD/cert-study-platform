// Objective 5.3: troubleshooting network services.
const C = { sw: '#3451d1', root: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475', p: '#8e4ec6', t: '#0e9f8e' };

const data = {
  stpiss: {
    title: 'Spanning tree problems', layout: 'chips',
    cmp: { cols: ['Symptom', 'Check', 'Fix'], rows: [
      ['Whole network crawls, switch CPUs at 100%, link lights blink solid, MAC addresses flap between ports', 'show mac address-table shows one MAC on two ports; interface broadcast counters soar', 'Find and pull the looping cable; enable BPDU guard on edge ports; never disable STP'],
      ['Traffic between core switches takes a slow path through an access switch', 'show spanning-tree: "This bridge is the root" on the wrong switch', 'Set priority on the intended root: spanning-tree vlan 10 root primary (or priority 4096)'],
      ['A redundant uplink never carries traffic', 'Port role Alternate / state BLK', 'Normal: that is STP preventing a loop. Use LACP if you want both links active'],
      ['New PCs wait 30 seconds or more for DHCP after boot', 'Edge ports run listening and learning', 'spanning-tree portfast on access ports (with BPDU guard)'],
    ] },
    items: [
      { k: 'Network loop', color: C.bad, text: 'A broadcast storm: frames circle forever because Ethernet has no TTL. Usually someone patched two wall jacks together or plugged in an unmanaged switch with a loop, on a port where STP was off.' },
      { k: 'Root bridge selection', color: C.root, text: 'Every switch defaults to priority 32768, so the lowest MAC (often the oldest switch) wins. Always set the root on purpose.' },
      { k: 'Port roles', color: C.sw, text: 'Root port (toward root), designated (one per segment), alternate/backup (blocking). A blocked uplink is not a fault.' },
      { k: 'Port states', color: C.p, text: '802.1D: blocking, listening, learning, forwarding, about 30-50 s to converge. RSTP: discarding, learning, forwarding, about 1-2 s.' },
    ],
  },
  root: {
    title: 'Wrong root bridge', views: [
      { name: 'Accidental root', vb: [620, 300], mobile: {"pos": {"c1": [76, 40], "c2": [76, 240], "old": [236, 140]}}, nodes: [
        { id: 'c1', x: 140, y: 60, label: 'CORE-1', sub: 'priority 32768', color: C.sw },
        { id: 'c2', x: 480, y: 60, label: 'CORE-2', sub: 'priority 32768', color: C.sw },
        { id: 'old', x: 310, y: 240, label: 'Old access switch', sub: 'lowest MAC: root', color: C.bad, info: 'Default priorities everywhere, so the switch with the lowest MAC wins. That is usually the oldest hardware. Its two 1 Gbps uplinks become the paths every other switch uses.' },
      ], edges: [['c1', 'c2', '10G · blocked'], ['c1', 'old', '1G'], ['c2', 'old', '1G']],
        flows: [{ name: 'CORE-1 to CORE-2', color: C.bad, path: ['c1', 'old', 'c2'], steps: ['CORE-1 sends to CORE-2.', 'The direct 10G link is blocked, so traffic goes via the root over 1G.', 'Arrives slowly; the old switch is a bottleneck.'] }],
        caption: 'STP picked a path through the root. The 10 Gbps core link sits blocked.' },
      { name: 'Fixed', vb: [620, 300], mobile: {"pos": {"c1": [76, 40], "c2": [76, 240], "old": [236, 140]}, "wrap": ["c2"]}, nodes: [
        { id: 'c1', x: 140, y: 60, label: 'CORE-1 · root', sub: 'priority 4096', color: C.root, info: 'spanning-tree vlan 1-4094 root primary sets a low priority so this switch wins the election.' },
        { id: 'c2', x: 480, y: 60, label: 'CORE-2', sub: 'priority 8192 (secondary)', color: C.sw },
        { id: 'old', x: 310, y: 240, label: 'Old access switch', sub: 'one uplink blocked', color: C.mut },
      ], edges: [['c1', 'c2', '10G · forwarding'], ['c1', 'old', '1G'], ['c2', 'old', '1G · blocked']],
        flows: [{ name: 'CORE-1 to CORE-2', color: C.ok, path: ['c1', 'c2'], steps: ['CORE-1 sends to CORE-2.', 'Directly over 10G.'] }],
        caption: 'Root set deliberately on the core. The access switch blocks one of its uplinks instead.' },
    ],
  },
  aclbad: {
    title: 'Why can\'t they print?', name: 'USERS_IN', where: 'R1 Gi0/0.20 (users VLAN)',
    rules: [
      { a: 'permit', p: 'tcp', s: '10.10.20.0/24', dst: 'any', port: 443 },
      { a: 'deny', p: 'ip', s: '10.10.20.0/24', dst: '10.10.30.0/24' },
      { a: 'permit', p: 'tcp', s: '10.10.20.0/24', dst: '10.10.30.0/24', port: 9100 },
      { a: 'permit', p: 'udp', s: '10.10.20.0/24', dst: 'host 10.10.10.10', port: 53 },
    ],
    pkts: [
      { s: '10.10.20.31', dst: '10.10.30.5', p: 'tcp', port: 9100, d: 'A user prints to the copier. The change request said printing must work. Which line decides?' },
      { s: '10.10.20.31', dst: '10.10.10.20', p: 'tcp', port: 443, d: 'The same user opens the intranet.' },
      { s: '10.10.20.31', dst: '10.10.10.10', p: 'udp', port: 53, d: 'The PC looks up a name.' },
      { s: '10.10.20.31', dst: '10.10.10.10', p: 'tcp', port: 445, d: 'The PC maps a file share on SRV1.' },
    ],
  },
  rt: {
    title: 'Route selection on R1',
    table: [
      { c: 'C', net: '10.10.10.0/24', ad: 0, m: 0, via: 'Gi0/0.10' },
      { c: 'C', net: '10.10.20.0/24', ad: 0, m: 0, via: 'Gi0/0.20' },
      { c: 'S', net: '10.50.0.0/16', ad: 1, m: 0, via: '10.255.0.2' },
      { c: 'O', net: '10.50.8.0/24', ad: 110, m: 20, via: '10.255.0.6' },
      { c: 'S', net: '0.0.0.0/0', ad: 1, m: 0, via: '203.0.113.1' },
    ],
    qs: [
      { ip: '10.50.8.40', why: 'The /24 is more specific than the /16, so it wins even though OSPF has a worse administrative distance. Longest prefix first; AD only breaks ties between identical prefixes.' },
      { ip: '10.50.200.9' },
      { ip: '93.184.216.34', why: 'Only the default route matches. If someone deletes it, every Internet destination fails while internal sites keep working.' },
      { ip: '10.10.20.77' },
    ],
  },
  ipiss: {
    title: 'Addressing problems', layout: 'chips',
    cmp: { cols: ['Symptom', 'Check', 'Fix'], rows: [
      ['New devices get 169.254.x.x; existing ones are fine until their leases expire', 'DHCP server scope statistics: 100% in use', 'Larger scope or subnet, shorter leases, remove stale reservations'],
      ['Local subnet works, nothing beyond it', 'ipconfig / ip route: gateway address; ping it', 'Set the gateway to the router interface in that subnet'],
      ['Nothing works; IP in the wrong subnet for the VLAN', 'Compare the IP with the VLAN\'s subnet', 'Correct the static IP or switch to DHCP'],
      ['Intermittent drops for two hosts; "address conflict" warnings', 'arp -a from a third host: the IP maps to changing MACs', 'Find both by MAC (switch MAC table); fix one; exclude statics from the DHCP scope'],
      ['Some remote subnets work, others fail; or nearby hosts unreachable', 'Compare the prefix length with the rest of the subnet', 'Correct the mask'],
    ] },
    items: [
      { k: 'Pool exhaustion', color: C.bad, text: 'The DHCP scope ran out of addresses. Common on guest Wi-Fi with 8-day default leases.' },
      { k: 'Wrong gateway', color: C.root, text: 'The host can reach its own subnet only. Practice it below with LNX1.' },
      { k: 'Wrong IP', color: C.sw, text: 'A typo in a static address puts the host in another subnet, so even local traffic fails.' },
      { k: 'Duplicate IP', color: C.p, text: 'Two devices with one IP fight over it. Windows reports an address conflict; ARP caches flip between two MACs.' },
      { k: 'Wrong mask', color: C.t, text: 'Too long a prefix and the host thinks local neighbors are remote; too short and it thinks remote hosts are local and ARPs for them. Practice it below.' },
    ],
  },
  sym: {
    title: 'Match symptom to cause', buckets: ['Wrong VLAN', 'Pool exhaustion', 'Wrong gateway', 'STP loop', 'Duplicate IP'], items: [
      ['One PC gets a 169.254 address; it worked at its old desk', 'Wrong VLAN', 'Port in a VLAN with no DHCP.'],
      ['By 10 AM, new guests on Wi-Fi get 169.254 addresses', 'Pool exhaustion', ''],
      ['A laptop pings its neighbors but not 8.8.8.8 or other subnets', 'Wrong gateway', ''],
      ['After someone patched two jacks together, the whole floor went down', 'STP loop', ''],
      ['A printer and a new laptop keep knocking each other offline', 'Duplicate IP', ''],
      ['show vlan brief lists the port in VLAN 30 instead of 20', 'Wrong VLAN', ''],
    ],
  },
};

export default {
  id: '5-3',
  minutes: 45,
  summary: 'Troubleshoot switching (STP, VLANs, ACLs), routing, and addressing, with live labs for each.',
  data,
  sections: [
    { id: 'stp', title: 'Spanning tree issues', covers: [0], html: `
<p class="lede">Loops take down whole floors; a careless root election slows everything. Compare, then see the fix.</p>
<div data-w="explorer" data-d="stpiss"></div>
<div data-w="diagram" data-d="root"></div>
<div data-w="term" data-dev="SW1" data-cmds='["show spanning-tree vlan 20","show mac address-table","show interfaces status"]'></div>` },
    { id: 'vlan', title: 'Incorrect VLAN assignment', covers: [1], html: `
<p class="lede">A port in the wrong VLAN, or a VLAN missing from a trunk. Fix both.</p>
<div data-w="labscen" data-s="apipa"></div>
<div data-w="labscen" data-s="trunk"></div>` },
    { id: 'acl', title: 'ACL mistakes', covers: [2], html: `
<p class="lede">The change said printing should work. Find the line that breaks it.</p>
<div data-w="aclsim" data-d="aclbad"></div>` },
    { id: 'route', title: 'Route selection', covers: [3], html: `
<p class="lede">Longest prefix wins, then administrative distance, then metric. The default route catches the rest.</p>
<div data-w="routepick" data-d="rt"></div>` },
    { id: 'ip', title: 'Addressing problems', covers: [4, 5, 6, 7], html: `
<p class="lede">Five addressing faults, five fingerprints. Then fix three on live consoles.</p>
<div data-w="explorer" data-d="ipiss"></div>
<div data-w="labscen" data-s="gw"></div>
<div data-w="labscen" data-s="mask"></div>
<div data-w="labscen" data-s="helper"></div>
<div data-w="sorter" data-d="sym"></div>` },
  ],
  traps: [
    'Broadcast storm + MAC flapping = switching loop. Fix the loop; use BPDU guard on edge ports.',
    'Lowest bridge ID wins root: priority, then MAC. Default priority 32768. Set the root deliberately.',
    'A blocked redundant port is normal STP behavior, not a fault.',
    'ACLs are read top down: a broad deny above a specific permit wins.',
    'Longest prefix match beats administrative distance.',
    '169.254.x.x = no DHCP answer: wrong VLAN, missing ip helper, or pool exhausted.',
    'Wrong gateway: local works, remote fails. Wrong mask: some destinations misjudged as local or remote.',
    'Duplicate IP: intermittent, and ARP shows the IP moving between MACs.',
  ],
  cards: [
    ['Broadcast storm', 'Frames endlessly forwarded around a switching loop.'],
    ['Root bridge', 'STP reference switch; lowest bridge ID (priority + MAC).'],
    ['Root port', 'Port with the best path to the root bridge.'],
    ['Designated port', 'Forwarding port for a segment, closest to root.'],
    ['Alternate/blocking port', 'Redundant port held in discarding state to prevent loops.'],
    ['BPDU guard', 'Err-disables an edge port that receives a BPDU.'],
    ['PortFast', 'Edge port goes straight to forwarding.'],
    ['Longest prefix match', 'Router uses the most specific matching route.'],
    ['Default route', '0.0.0.0/0; used when nothing more specific matches.'],
    ['DHCP pool exhaustion', 'No free addresses left in the scope.'],
    ['Duplicate IP address', 'Two hosts configured with the same IP, causing conflicts.'],
    ['Incorrect subnet mask', 'Host misjudges which destinations are local.'],
  ],
  quiz: [
    { q: 'Users report the network is extremely slow and switch CPU is at 100%. MAC addresses are flapping between ports. What is the cause?', o: ['Switching loop', 'DHCP exhaustion', 'Wrong gateway', 'DNS failure'], a: 0, why: 'Broadcast storm.' },
    { q: 'An old access switch became the STP root. What should be done?', o: ['Lower the priority on the intended core switch', 'Disable STP', 'Raise the core switch priority to 61440', 'Enable PortFast on uplinks'], a: 0, why: 'Lower wins.' },
    { q: 'A host can reach devices on its subnet but not the Internet. Others are fine. What is most likely?', o: ['Incorrect default gateway', 'Duplicate MAC', 'Bad cable', 'STP loop'], a: 0, why: 'Local works.' },
    { q: 'Guest users get APIPA addresses in the afternoon but not in the morning. What is the cause?', o: ['DHCP pool exhaustion', 'Wrong VLAN', 'STP', 'Wrong DNS'], a: 0, why: 'Scope ran out.' },
    { q: 'A router has 10.0.0.0/8 via OSPF and 10.1.0.0/16 via static. Which route is used for 10.1.5.5?', o: ['10.1.0.0/16', '10.0.0.0/8', 'Both, load balanced', 'The default route'], a: 0, why: 'Longest prefix.' },
    { q: 'Two hosts intermittently lose connectivity and Windows reports an IP conflict. What is it?', o: ['Duplicate IP address', 'Wrong subnet mask', 'Exhausted pool', 'Wrong VLAN'], a: 0, why: 'Conflict.' },
    { q: 'A PC moved desks now gets 169.254.x.x. Other PCs on the new switch work. What should be checked first?', o: ['VLAN assignment of the switch port', 'DNS server', 'Firewall rules', 'Default route on R1'], a: 0, why: 'Wrong VLAN.' },
    { q: 'An ACL denies 10.10.20.0/24 to 10.10.30.0/24 on line 20 and permits TCP 9100 to the same subnet on line 30. Printing fails. Why?', o: ['Line 20 matches first', 'The implicit deny', 'Line 30 is ignored because it is extended', 'ACLs are read bottom up'], a: 0, why: 'First match wins.' },
    { q: 'A host configured as 10.10.20.50/16 cannot reach 10.10.10.10, though its gateway is correct. Why?', o: ['It thinks 10.10.10.10 is local and ARPs for it', 'The gateway is wrong', 'DNS is down', 'Its DHCP lease expired'], a: 0, why: 'Mask too short.' },
  ],
};
