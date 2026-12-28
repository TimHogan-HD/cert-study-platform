// Objective 5.3: troubleshooting network services.
const C = { sw: '#3451d1', root: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475', p: '#8e4ec6', t: '#0e9f8e' };

const data = {
  start: {
    problem: 'Monday, three tickets: "The network is down." One PC has the address 169.254.37.9. One reaches the printer, but no website. One drops out every few minutes. Is this one fault, or three?',
    idea: '<b>What still works tells you where the fault is.</b> Find the last point that a packet reaches, and look at what decides its next step.',
    points: ['<b>No address:</b> nobody answered DHCP', '<b>Only the own subnet:</b> the gateway', '<b>Only some places:</b> mask, route, or ACL', '<b>Nothing, for everyone at once:</b> a loop'],
    know: ['Tell a loop from a badly placed root bridge', 'Decide whether an access port or a trunk has the VLAN fault', 'Find the ACL line that decides about a packet', 'Predict which route a router takes', 'Recognize five addressing faults by what still works'],
  },
  askStorm: {
    q: 'Someone patched a loop into a switch without spanning tree. The PC that sent the first broadcast has been switched off. Why is the network still down?',
    o: [
      ['The switch keeps a copy of the PC in its MAC table', false, 'The table only says where to send frames. Where are the broadcasts themselves right now?'],
      ['The frames already on the wire keep circling', true, 'Ethernet frames have no TTL, so nothing ever removes them. Only breaking the loop does: pull the cable that closes it.'],
      ['Other PCs send new broadcasts, and each one is dropped', false, 'If they were dropped, the links would become free. What happens to a broadcast in a loop?'],
      ['The switches need a restart after any broadcast', false, 'Broadcasts are normal, every PC sends them. What is not normal in this network?'],
    ],
  },
  askTrunk: {
    q: 'On floor 2, everyone in VLAN 20 is offline. VLAN 10 on floor 2 works. VLAN 20 on floor 1 works. What do you check first?',
    o: [
      ['The cable between the floors', false, 'VLAN 10 on floor 2 uses the same cable. What can treat two VLANs on one cable differently?'],
      ['The access ports on floor 2, one by one', false, 'One wrong port hits one device. How likely is it that all of them changed at once?'],
      ['The DHCP server', false, 'Floor 1 gets its addresses from it. What is different on the way to floor 2?'],
      ['The list of allowed VLANs on the trunk to floor 2', true, 'One VLAN is missing for a whole floor, and the cable works. So the trunk does not carry VLAN 20.'],
    ],
  },
  aclwork: {
    title: 'Why is only this laptop blocked?', q: 'Payroll runs on 10.10.10.30, port 443. The laptop 10.10.40.150 cannot open it. Other laptops in the HR subnet 10.10.40.0/24 can.',
    rows: [
      ['The packet: TCP, from 10.10.40.150 to 10.10.10.30, port 443.', 'Others get through, so the server and the route work. Something looks at the <b>source</b>.', 'Read the list from the top, with this packet in hand.'],
      ['Line 10 permits 10.10.40.0 0.0.0.127.', 'This is the HR line, so it should match? But 0.0.0.127 covers only <b>.0 to .127</b>.', '.150 is outside. No match: go to the next line.'],
      ['Line 20 denies every source to 10.10.10.0 0.0.0.255.', 'Source, protocol, and destination all fit. The first match decides.', 'The packet is dropped here. Line 30 is never read.'],
      ['Line 10 covers half of the subnet.', 'Add a permit at the end? It would come after line 20, so it would never be reached.', 'Correct line 10: 10.10.40.0 <b>0.0.0.255</b>. Then test with .150.'],
    ],
    end: 'write down the packet, go from the top, stop at the first line where <b>every</b> field fits.',
  },
  askImplicit: {
    q: 'A new ACL has one line: <code>deny tcp any host 10.10.10.30 eq 23</code>. It should only block Telnet to one server. Now nothing passes the interface at all. Why?',
    o: [
      ['The line blocks all of TCP', false, 'Read it to the end: one server, one port. Which line decides about all other packets?'],
      ['The ACL is on the wrong interface', false, 'Then Telnet would still work, and the rest too. What happens to a packet that matches no line?'],
      ['An invisible line at the end denies the rest', true, 'Every ACL ends that way. A list that should block one thing needs a permit line after the deny.'],
    ],
  },
  askFallback: {
    q: 'A router has 10.60.4.0/24 through R2, and 10.60.0.0/16 through R3. The link to R2 fails, and the /24 disappears from the table. What happens to packets for 10.60.4.9?',
    o: [
      ['They go to R3', true, 'The /24 is gone, and the /16 still covers this address. So it is now the longest match. If R3 knows no way, the packets are lost there.'],
      ['They are dropped at once, because their route is gone', false, 'One route is gone. Does another line still cover 10.60.4.9?'],
      ['They wait until R2 is back', false, 'A router does not store packets for a missing route. It looks in the table again. What does it find?'],
      ['They use the default route', false, 'That one is for packets that match nothing else. Does anything else match here?'],
    ],
  },
  dupwork: {
    title: 'Offline every few minutes', q: 'The badge reader at the door has the fixed address 10.10.20.60. It keeps dropping out. (A made-up case.)',
    rows: [
      ['Ping gets replies, then nothing, then replies again.', 'A bad cable? The switch port shows no errors and never goes down.', 'Look one layer up: which MAC address answers? Run <code>arp -a</code> twice, some minutes apart.'],
      ['First <code>00-1b-a9-44-10-2c</code>, later <code>3c-52-82-7d-20-91</code>.', 'One IP address belongs to one MAC address. Two MACs mean <b>two devices</b>.', 'Look for both in the MAC table of the switch.'],
      ['One port is the reader. The other is a new tablet with an address from DHCP.', 'Just give the tablet another address? The DHCP server could give out .60 again tomorrow.', 'Check the scope. It includes .60.'],
      ['The server does not know about the fixed address.', 'So the scope is the cause, and the tablet did nothing wrong.', 'Exclude .60 from the scope, and renew the address of the tablet.'],
    ],
    end: 'offline now and then, with a clean port: ask whether two devices share the address. Then ask who gave it out.',
  },
  askGw: {
    q: 'A PC has the wrong default gateway. It can still print to a printer in its own subnet. Why?',
    o: [
      ['The printer answers for the gateway', false, 'A printer does not route. Does this traffic need a router at all?'],
      ['It does not need the gateway for that', true, 'The mask says that the printer is in the same subnet. So the PC asks for its MAC address with ARP and sends the frame there.'],
      ['The switch corrects the gateway address', false, 'A switch reads MAC addresses and does not change IP settings. When does a PC need a gateway?'],
    ],
  },
  recall: { id: 'n53', items: [
    ['How do you tell a loop from a wrong root bridge?', ['By how bad it is.', '<b>Loop:</b> everything stops. The CPU is at 100%, and MAC addresses jump between ports.', '<b>Wrong root:</b> all works, but over a slow path.']],
    ['One device is offline, or a whole VLAN on one switch. Where do you look in each case?', 'One device: the VLAN of its access port. A whole VLAN: the allowed list on the trunk.'],
    ['An ACL has the right permit line, but the traffic is blocked. How can that be?', 'A line above it matches first and denies. Nothing below the first match is read.'],
    ['Why does a /24 from OSPF win over a static /16?', 'The router takes the most specific match first. Administrative distance only decides between routes with the same prefix.'],
    ['What does an address in 169.254.x.x tell you, and what are three causes?', ['The PC asked for an address, and no DHCP server answered.', 'The port is in the wrong VLAN', 'The router has no ip helper-address', 'The pool is empty']],
  ] },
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
  minutes: 53,
  summary: 'Troubleshoot switching (STP, VLANs, ACLs), routing, and addressing, with live labs for each.',
  data,
  sections: [
    { id: 'stp', title: 'Spanning tree issues', covers: [0], html: `
<p class="lede">Loops take down whole floors; a careless root election slows everything. Compare, then see the fix.</p>
<ul class="dense">
<li><b>Why STP exists:</b> spare links make a loop. It blocks one port, so only one path is left.</li>
<li><b>Loop:</b> a port that should block does not.</li>
<li><b>Wrong root:</b> a port blocks, but the wrong one. Every switch keeps its best path to the root, and blocks others.</li></ul>
<div data-w="explorer" data-d="stpiss"></div>
<div data-w="ask" data-d="askStorm"></div>
<div data-w="diagram" data-d="root"></div>
<p><b>Your turn.</b> Which switch is the root for VLAN 20, and was it chosen on purpose? Read its priority. The default is 32768 plus the VLAN number.</p>
<div data-w="term" data-dev="SW1" data-cmds='["show spanning-tree vlan 20","show mac address-table","show interfaces status"]'></div>` },
    { id: 'vlan', title: 'Incorrect VLAN assignment', covers: [1], html: `
<p class="lede">A port in the wrong VLAN, or a VLAN missing from a trunk. Fix both.</p>
<div class="fig"><div class="bar"><b>Who is offline?</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Fault on the</th><th>Mistake</th><th>Who notices</th><th>Command</th></tr></thead><tbody>
<tr><td>Access port</td><td data-l="Mistake">It is in the wrong VLAN</td><td data-l="Who notices">One device</td><td data-l="Command"><code>show vlan brief</code></td></tr>
<tr><td>Trunk</td><td data-l="Mistake">The VLAN is not on the allowed list</td><td data-l="Who notices">Everyone in that VLAN behind the trunk</td><td data-l="Command"><code>show interfaces trunk</code></td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askTrunk"></div>
<div data-w="labscen" data-s="apipa"></div>
<div data-w="labscen" data-s="trunk"></div>` },
    { id: 'acl', title: 'ACL mistakes', covers: [2], html: `
<p class="lede">A router reads an access control list from the top, and stops at the first line that fits the packet.</p>
<div class="fig"><div class="bar"><b>The list for the example (made up)</b></div><pre class="code">R1# show ip access-lists HR_IN
Extended IP access list HR_IN
    10 permit tcp 10.10.40.0 0.0.0.127 host 10.10.10.30 eq 443
    20 deny ip any 10.10.10.0 0.0.0.255
    30 permit ip any any</pre><div class="cap"><b>0.0.0.127</b> is a wildcard mask. A 0 means this part must match, and 127 allows the values 0 to 127 in the last part.</div></div>
<div data-w="worked" data-d="aclwork"></div>
<p><b>Your turn.</b> The change said printing should work. Find the line that breaks it.</p>
<div data-w="aclsim" data-d="aclbad"></div>
<div data-w="ask" data-d="askImplicit"></div>` },
    { id: 'route', title: 'Route selection', covers: [3], html: `
<p class="lede">Longest prefix wins, then administrative distance, then metric. The default route catches the rest.</p>
<ol>
<li><b>Longest prefix:</b> a /24 describes a smaller area than a /16, so it is the more exact information.</li>
<li><b>Administrative distance</b> (lower wins): the same prefix from two sources. Which source do you trust more?</li>
<li><b>Metric</b> (lower wins): two paths from the same source. Which one costs less?</li></ol>
<div data-w="routepick" data-d="rt"></div>
<div data-w="ask" data-d="askFallback"></div>` },
    { id: 'ip', title: 'Addressing problems', covers: [4, 5, 6, 7], html: `
<p class="lede">Five addressing faults, five fingerprints. Then fix three on live consoles.</p>
<ul class="dense">
<li><b>Is this address in my own subnet?</b> A PC asks this before it sends. The mask gives the answer, so a wrong mask gives wrong answers.</li>
<li><b>Yes:</b> it asks for the MAC address of the device (ARP) and sends straight to it.</li>
<li><b>No:</b> it sends to the gateway.</li></ul>
<div data-w="ask" data-d="askGw"></div>
<div data-w="explorer" data-d="ipiss"></div>
<div data-w="worked" data-d="dupwork"></div>
<p><b>DHCP across a router:</b> the request is a broadcast, and routers stop broadcasts. <code>ip helper-address</code> tells the router to pass it on to the server.</p>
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
