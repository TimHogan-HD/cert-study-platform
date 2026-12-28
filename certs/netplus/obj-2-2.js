// Objective 2.2: switching technologies and features.
const C = { sw: '#0e9f8e', root: '#d4890b', rt: '#3451d1', pc: '#5b6475', v10: '#8e4ec6', v20: '#3451d1', voice: '#1a7f4b', bad: '#c8333b' };

const data = {
  start: {
    problem: 'Someone plugs both ends of a spare cable into the wall. A minute later, phones, Wi-Fi, and the file server are down. How can one cable do that?',
    idea: 'A switch sends every <b>broadcast</b> (a frame for everybody) onward, and never checks whether it has seen it before. That leaves you two jobs:',
    points: ['<b>Limit how far a broadcast travels:</b> VLANs, spanning tree', '<b>Make both ends of a link agree:</b> tags, bundles, duplex, frame size'],
    know: ['Separate users with VLANs, and connect them where needed', 'Set up access, trunk, and voice ports', 'Find out why a link is up but slow', 'Work out the root switch and the port that blocks', 'Say what must match for bundles and jumbo frames'],
  },
  askVlan: {
    q: 'PC-A is in VLAN 10 (10.10.10.5). PC-B is in VLAN 20 (10.10.20.5). Same switch, no router, no SVI. Why can PC-A not reach PC-B?',
    o: [
      ['The switch has not learned the MAC address of PC-B yet', false, 'It would flood the frame then. But to which ports?'],
      ['There is no trunk between the two ports', false, 'A trunk keeps VLANs apart on one cable. It does not join them. What does join two networks?'],
      ['Nothing passes traffic from one VLAN to the other', true, 'PC-A looks for its gateway, and no device answers. An SVI or a router gives each VLAN a gateway.'],
      ['Spanning tree blocks one of the ports', false, 'It blocks a port only to break a loop. Do two PCs make a loop?'],
    ],
  },
  askNative: {
    q: 'The native VLAN is <b>99</b> on the left end of a trunk, and <b>1</b> on the right end. A PC in VLAN 99 on the left sends a broadcast. Where does the right switch put it?',
    o: [
      ['In VLAN 1', true, 'The left end sends its native VLAN without a tag. The right end puts untagged frames in <b>its</b> native VLAN. So traffic leaks from 99 to 1.'],
      ['In VLAN 99, because the PC belongs to it', false, 'The right switch sees only the frame. What does a native VLAN frame carry on a trunk?'],
      ['Nowhere, because the trunk goes down', false, 'The link stays up, which makes this easy to miss. Where does a frame without a tag go?'],
    ],
  },
  duplexcase: {
    title: 'The link is up, but slow', q: 'Copies from the file server are slow since last night. It is on port Gi1/0/12. (A made-up case.)',
    rows: [
      ['Link up. Ping loses a few replies. Large copies crawl.', 'Different speeds would mean <b>no link</b>. So the speed matches.', 'Read the port: <code>show interfaces gi1/0/12</code>'],
      ['100 Mbps, <b>half duplex</b>. Late collisions keep rising.', 'A bad cable? No: a late collision means the other end does not wait its turn. It is probably <b>full</b> duplex.', 'Check the other end.'],
      ['Server: set by hand to 100/full. Switch: auto.', 'Auto can sense the <b>speed</b>, but nobody tells it the <b>duplex</b>. So it assumes half.', 'Set the server back to auto.'],
      ['Both ends: 1000 Mbps, full.', 'Old errors stay in the counters. Only <b>new</b> ones matter.', 'Clear the counters, and copy again.'],
    ],
    end: 'no link: suspect speed or cable. Link up but slow, with late collisions: suspect duplex. Compare <b>both</b> ends.',
  },
  askLacp: {
    q: 'Two links, LACP <b>passive</b> on both switches. Everything else matches. What do you get?',
    o: [
      ['A working bundle, because all settings match', false, 'The two ends also have to talk. What does a passive end do first?'],
      ['A bundle that uses one link and keeps one spare', false, 'First ask whether a bundle forms at all. Who sends the first message?'],
      ['Two separate links, and no bundle', true, 'Passive answers but never starts, so both ends wait forever. Spanning tree then blocks one link. Set at least one end to active.'],
    ],
  },
  stpcase: {
    title: 'The network for this example', vb: [620, 300], nodes: [
      { id: 'x', x: 130, y: 60, label: 'SW1', sub: 'priority 32768', color: C.sw, info: 'MAC address ends in <code>00:0a</code>.' },
      { id: 'y', x: 490, y: 60, label: 'SW2', sub: 'priority 24576', color: C.sw, info: 'MAC address ends in <code>00:ff</code>.' },
      { id: 'z', x: 310, y: 240, label: 'SW3', sub: 'priority 32768', color: C.sw, info: 'MAC address ends in <code>00:01</code>.' },
    ], edges: [['x', 'y', '1 Gbps'], ['x', 'z', '1 Gbps'], ['y', 'z', '100 Mbps']],
    caption: '<b>MAC addresses end in:</b> 00:0a (SW1), 00:ff (SW2), 00:01 (SW3).<br><b>Cost:</b> 1 Gbps = 4, 100 Mbps = 19.',
  },
  stpwork: {
    title: 'Which port blocks?', q: 'Three switches, three links, one loop.',
    rows: [
      ['SW2 has priority 24576. The others have 32768.', 'SW3 has the lowest MAC, but the MAC only breaks a <b>tie</b>.', '<b>SW2 is the root.</b> All its ports forward.'],
      ['SW1 to SW2: 1 Gbps.', 'Direct: 4. Through SW3: 4 + 19 = 23.', 'Root port of SW1: the one to SW2.'],
      ['SW3 to SW2: only 100 Mbps.', 'Direct: 19. Through SW1: 4 + 4 = 8. <b>Cost</b> counts, not the number of switches.', 'Root port of SW3: the one to <b>SW1</b>.'],
      ['One port has no role: the SW3 end of the slow link.', 'The SW2 end is designated, because SW2 is the root.', '<b>The SW3 end blocks.</b> The slow link is the spare.'],
    ],
    end: 'root by priority, cheapest way to the root, one designated port on each link. What is left blocks.',
  },
  stptime: {
    title: 'Where "30 to 50 seconds" comes from', rows: [
      { label: '802.1D STP, in seconds', parts: [['Notice 20', '#c8333b', 20], ['Listen 15', '#d4890b', 15], ['Learn 15', '#2b8ac6', 15]] },
      { label: 'RSTP (802.1w), in seconds', parts: [['1', '#1a7f4b', 3], ['Already forwarding', '#5b6475', 47]] },
    ],
    caption: '<b>Why wait?</b> A port that forwards too early can close a loop.<br><b>Always:</b> 15 + 15 = 30 s. <b>At worst:</b> up to 20 s more to notice a failure.',
  },
  askFast: {
    q: 'PortFast lets a port forward at once. Why not use it <b>between</b> switches?',
    o: [
      ['It turns spanning tree off for the whole switch', false, 'It changes one port, and that port still takes part. What does the port skip?'],
      ['A loop could run before spanning tree has seen it', true, 'The wait finds loops before data flows. A PC cannot close a loop, but a switch can. So BPDU guard shuts the port when a switch shows up there.'],
      ['Links between switches are too fast for it', false, 'Speed does not matter. What can be behind the port: one PC, or a whole network?'],
      ['The switch could no longer learn MAC addresses there', false, 'A forwarding port learns as usual. What could go wrong in the time it skips?'],
    ],
  },
  askMtu: {
    q: 'Jumbo frames are on at the server and the storage, but not on the switch between them. Ping works. Large copies hang. Why?',
    o: [
      ['The switch splits the large frames, and that takes too long', false, 'Only a router can split packets. What does a switch do with a frame that is too big?'],
      ['Ping takes another path than the copy', false, 'Same cable, same switch. Compare the <b>size</b> of what they send.'],
      ['Jumbo frames need a VLAN of their own', false, 'That is common for storage, but not required. How does a ping differ from a full data frame?'],
      ['Small frames fit, and full-size ones are dropped', true, 'And nobody gets an error message. So test with a <b>large</b> packet that must not be split, not with a normal ping.'],
    ],
  },
  recall: { id: 'n22', items: [
    ['How can one spare cable stop a whole network?', 'It closes a loop. Ethernet has no TTL, so broadcasts circle and multiply until the links are full.'],
    ['Why does a trunk need tags, when an access port does not?', 'An access port has one VLAN. A trunk carries many, so the VLAN number travels in the frame. Only the native VLAN has no tag.'],
    ['Four 1 Gbps links are bundled, but one large copy runs at 1 Gbps. Is something broken?', 'No. Load is shared per flow, not per packet. One copy stays on one link.'],
    ['A port is set to 100/full by hand, and the PC is on auto. What goes wrong, and what do you look for?', 'The PC assumes half duplex. Look for late collisions on the half side, and CRC errors on the full side.'],
    ['Spanning tree blocks a link, so a colleague wants to unplug that cable. What do you say?', 'Leave it in. It is the backup, and takes over when another link fails.'],
  ] },
  vlanfacts: { items: [['VLAN', 'one broadcast domain, separated at layer 2'], ['VLAN database', 'vlan.dat on Cisco: IDs and names'], ['Normal range', '1 to 1005 (1002 to 1005 reserved)'], ['Extended range', '1006 to 4094'], ['VLAN 1', 'default; every port starts here'], ['SVI', 'interface vlan 10: an IP on the switch for that VLAN']] },
  ivr: {
    title: 'Routing between VLANs', tabs: [
      { name: 'Layer 3 switch (SVI)', html: `<pre class="code">SW1(config)# ip routing
SW1(config)# interface vlan 10
SW1(config-if)# ip address 10.10.10.1 255.255.255.0
SW1(config)# interface vlan 20
SW1(config-if)# ip address 10.10.20.1 255.255.255.0</pre>`, caption: 'Each <b>switch virtual interface</b> is the gateway for its VLAN, and the switch routes between them in hardware. The usual design inside a campus.' },
      { name: 'Router on a stick', html: `<pre class="code">R1(config)# interface gi0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 10.10.10.1 255.255.255.0
SW1(config)# interface gi1/0/24
SW1(config-if)# switchport mode trunk</pre>`, caption: 'A router subinterface per VLAN over one trunk (objective 2.1). Cheap, but every inter-VLAN packet crosses the same link twice.' },
    ],
    table: [['Where routing happens', 'On the switch, in hardware', 'On an external router'], ['Gateway lives on', 'SVI (interface vlan N)', 'Subinterface (Gi0/0.N)'], ['Performance', 'Wire speed', 'Limited by one trunk link'], ['Typical use', 'Campus distribution or core', 'Small sites, labs']],
  },
  dot1q: {
    title: 'What 802.1Q adds to a frame', step: true, rows: [
      { label: 'Access port', parts: [['Dest MAC', '#5b6475', 2], ['Src MAC', '#5b6475', 2], ['Type', '#0e9f8e', 1], ['Payload', '#3451d1', 6], ['FCS', '#8e4ec6', 1]], note: 'An ordinary Ethernet frame. Hosts never see tags: the access port knows its VLAN.' },
      { label: 'Trunk, VLAN 20', parts: [['Dest MAC', '#5b6475', 2], ['Src MAC', '#5b6475', 2], ['802.1Q tag', '#d4890b', 1.6], ['Type', '#0e9f8e', 1], ['Payload', '#3451d1', 6], ['FCS', '#8e4ec6', 1]], note: 'A 4-byte tag goes in after the source MAC: TPID 0x8100, 3-bit priority (PCP, used for CoS/QoS), and a 12-bit VLAN ID (so 4094 usable VLANs). The FCS is recalculated.' },
      { label: 'Trunk, native VLAN', parts: [['Dest MAC', '#5b6475', 2], ['Src MAC', '#5b6475', 2], ['Type', '#0e9f8e', 1], ['Payload', '#3451d1', 6], ['FCS', '#8e4ec6', 1]], note: 'Frames in the native VLAN cross the trunk untagged. Both ends must agree on it; a mismatch leaks traffic between VLANs and CDP logs a native VLAN mismatch. Best practice: an unused VLAN, not VLAN 1.' },
    ],
  },
  ports: {
    title: 'Port types', layout: 'chips',
    cmp: { cols: ['Carries', 'Tagging', 'Connects to', 'Key commands'], rows: [
      ['One data VLAN', 'None', 'PC, printer, server', 'switchport mode access, switchport access vlan 20'],
      ['Many VLANs', '802.1Q, except native', 'Switch, router, AP, hypervisor', 'switchport mode trunk, switchport trunk allowed vlan 10,20'],
      ['Data VLAN + voice VLAN', 'Phone tags voice; PC untagged', 'IP phone with a PC behind it', 'switchport access vlan 20, switchport voice vlan 50'],
    ] },
    items: [
      { k: 'Access', color: '#3451d1', facts: [['VLANs', 'one'], ['Tags', 'none']], text: 'The port belongs to one VLAN. Whatever the host sends is placed in that VLAN.' },
      { k: 'Trunk', color: '#d4890b', facts: [['VLANs', 'many'], ['Tags', '802.1Q']], text: 'Carries several VLANs between switches, to a router on a stick, to an AP with several SSIDs, or to a virtualization host. Limit it with an allowed list.', trap: 'Native VLAN must match on both ends.' },
      { k: 'Voice VLAN', color: '#1a7f4b', facts: [['VLANs', 'data + voice'], ['Learns via', 'CDP or LLDP-MED']], text: 'An access port that also carries a voice VLAN. The switch tells the phone (CDP or LLDP-MED) which VLAN to tag voice with; the PC plugged into the phone stays untagged in the data VLAN. Voice gets its own QoS treatment.' },
    ],
  },
  cfgsort: {
    title: 'Which port gets this line?', buckets: ['Access port', 'Trunk port', 'Phone port'], items: [
      ['switchport mode access', 'Access port', ''], ['switchport access vlan 20', 'Access port', ''], ['switchport mode trunk', 'Trunk port', ''], ['switchport trunk allowed vlan 10,20,99', 'Trunk port', 'Prune the trunk to the VLANs it needs.'], ['switchport trunk native vlan 99', 'Trunk port', 'Native VLAN applies to trunks only.'], ['switchport voice vlan 50', 'Phone port', 'Voice VLAN rides on an access port.'], ['spanning-tree portfast', 'Access port', 'Edge ports to hosts skip listening and learning.'], ['mls qos trust cos', 'Phone port', 'Trust the phone\'s priority marking.'],
    ],
  },
  lag: {
    title: 'Link aggregation', layout: 'chips',
    cmp: { cols: ['Standard', 'Negotiation', 'Modes that form a bundle'], rows: [
      ['IEEE 802.3ad / 802.1AX', 'Yes, LACPDUs', 'active + active, active + passive'],
      ['Cisco', 'Yes', 'desirable + desirable, desirable + auto'],
      ['None', 'No', 'on + on (both sides forced)'],
    ] },
    items: [
      { k: 'LACP', name: 'Link Aggregation Control Protocol', color: '#3451d1', facts: [['Standard', '802.3ad'], ['Modes', 'active, passive']], text: 'Bundles 2 to 8 active links into one logical port-channel. The links share load and survive the loss of a member. Passive + passive never forms.', trap: 'Load is shared per flow, not per packet: one big file transfer still uses one link.' },
      { k: 'PAgP', color: '#0e9f8e', facts: [['Standard', 'Cisco'], ['Modes', 'desirable, auto']], text: 'Cisco\'s older equivalent. Auto + auto never forms.' },
      { k: 'Static (on)', color: '#d4890b', facts: [['Negotiation', 'none'], ['Risk', 'misconfig loops']], text: 'Both ends forced into the bundle. Works, but nothing checks the other side is configured to match.' },
    ],
  },
  lagcfg: { items: [['interface range gi1/0/1 - 2', 'pick the member ports'], ['channel-group 1 mode active', 'LACP, initiate negotiation'], ['interface port-channel 1', 'configure the bundle, not the members'], ['Members must match', 'speed, duplex, VLANs, trunk settings']] },
  duplex: {
    title: 'Speed and duplex', tabs: [
      { name: 'Matched', html: `<div class="qq"><div class="ql">SW1 Gi1/0/7</div><div class="qp"><i class="v">1000 Mbps</i><i class="v">Full</i></div><div class="ql">PC1 NIC</div><div class="qp"><i class="v">1000 Mbps</i><i class="v">Full</i></div></div>`, caption: 'Both sides on auto-negotiation agree on the best common speed and full duplex. Leave both on auto, or hard-code both.' },
      { name: 'Duplex mismatch', html: `<div class="qq"><div class="ql">SW1 Gi1/0/7 (hard-coded)</div><div class="qp"><i class="v">100 Mbps</i><i class="v">Full</i></div><div class="ql">PC1 NIC (auto)</div><div class="qp"><i>100 Mbps</i><i style="background:#c8333b">Half</i></div></div>`, caption: 'One side forced, the other on auto: auto-negotiation fails, and the auto side falls back to half duplex. The link works but is slow. Symptoms: <b>late collisions</b> on the half-duplex side, <b>CRC and runt errors</b> on the full side.' },
      { name: 'Speed mismatch', html: `<div class="qq"><div class="ql">SW1 Gi1/0/7 (hard-coded)</div><div class="qp"><i class="v">1000 Mbps</i></div><div class="ql">Old device</div><div class="qp"><i style="background:#c8333b">100 Mbps</i></div></div>`, caption: 'Speeds must match exactly. A speed mismatch means no link at all: the port shows down/down or notconnect.' },
    ],
  },
  stp: {
    title: 'Spanning tree: why and how',
    views: [
      { name: 'Without STP', vb: [620, 300], nodes: [
        { id: 'a', x: 310, y: 50, label: 'SW-A', sub: 'priority 32768', color: C.sw },
        { id: 'b', x: 130, y: 240, label: 'SW-B', sub: 'priority 32768', color: C.sw },
        { id: 'c', x: 490, y: 240, label: 'SW-C', sub: 'priority 32768', color: C.sw },
      ], edges: [['a', 'b'], ['a', 'c'], ['b', 'c']],
        flows: [{ ret: false, retNote: 'One way: broadcasts get no reply. The point is how far one frame travels.', name: 'One broadcast', color: '#c8333b', path: ['b', 'a', 'c', 'b', 'a', 'c', 'b'], steps: ['SW-B floods a broadcast out every port.', 'SW-A floods it on.', 'SW-C floods it on.', 'Back at SW-B, which floods it again.', 'Ethernet has no TTL, so it never dies.', 'Copies multiply until links saturate: a broadcast storm.', 'MAC tables flap as the same source appears on different ports.'] }],
        caption: 'Redundant links make a loop. Ethernet frames have no TTL, so a single broadcast circles forever and multiplies. That is a <b>broadcast storm</b>.' },
      { name: 'STP converged', vb: [620, 300], nodes: [
        { id: 'a', x: 310, y: 50, label: 'SW-A · root', sub: 'priority 4096', color: C.root, info: '<b>Root bridge.</b> Lowest bridge ID wins: priority first (default 32768, set in steps of 4096), then lowest MAC. Every port on the root is designated (forwarding).' },
        { id: 'b', x: 130, y: 240, label: 'SW-B', sub: 'RP up to A, DP to C', color: C.sw, info: '<b>Root port</b> (RP): the one port with the lowest cost back to the root. Every non-root switch has exactly one.' },
        { id: 'c', x: 490, y: 240, label: 'SW-C', sub: 'RP up to A, blocks B', color: C.sw, info: 'On the B to C link, one side must be designated. B wins (lower bridge ID), so C\'s port is <b>blocking</b> (alternate in RSTP). It still listens for BPDUs.' },
      ], edges: [['a', 'b', 'DP · RP'], ['a', 'c', 'DP · RP'], ['b', 'c', 'DP · blocked']],
        flows: [{ ret: false, retNote: 'One way: broadcasts get no reply. The point is how far one frame travels.', name: 'One broadcast', color: '#1a7f4b', path: ['b', 'a', 'c'], steps: ['SW-B floods the broadcast.', 'SW-A forwards it.', 'SW-C receives it. Its port toward B is blocked, so it goes no further.'] }],
        caption: 'STP (802.1D) elects a root and blocks just enough ports to make a loop-free tree. If a link fails, a blocked port moves to forwarding. RSTP (802.1w) does it in about a second instead of 30 to 50.' },
    ],
  },
  stpsteps: {
    title: 'The election, in order', step: true, rows: [
      { label: '1. Elect the root bridge', parts: [['Lowest bridge ID', '#d4890b', 3], ['priority + MAC', '#5b6475', 2]], note: 'Switches exchange BPDUs. Lowest priority wins; on a tie, lowest MAC. Set the root on purpose: <code>spanning-tree vlan 10 priority 4096</code> or <code>root primary</code>.' },
      { label: '2. Root port on every other switch', parts: [['Lowest path cost to root', '#3451d1', 4]], note: 'Costs add up per link: 10 Gbps = 2, 1 Gbps = 4, 100 Mbps = 19, 10 Mbps = 100. Ties go to the lowest sender bridge ID, then lowest port ID.' },
      { label: '3. Designated port on every segment', parts: [['One forwarding port per link', '#0e9f8e', 4]], note: 'On each link, the side closer to the root forwards. All root bridge ports are designated.' },
      { label: '4. Block everything else', parts: [['Blocking / alternate', '#c8333b', 4]], note: 'Remaining ports block data but keep listening for BPDUs, ready to take over.' },
    ],
  },
  stpstates: {
    title: 'Port states and timing',
    cmp: { cols: ['802.1D STP', 'RSTP (802.1w)', 'Learns MACs', 'Forwards data'], rows: [
      ['Blocking', 'Discarding', 'No', 'No'], ['Listening (15 s)', 'Discarding', 'No', 'No'], ['Learning (15 s)', 'Learning', 'Yes', 'No'], ['Forwarding', 'Forwarding', 'Yes', 'Yes'], ['Disabled', 'Discarding', 'No', 'No'],
    ] },
    items: [
      { k: 'Blocking', color: '#c8333b', text: 'Receives BPDUs only. Up to 20 s (max age) before moving on.' },
      { k: 'Listening', color: '#d4890b', text: 'Takes part in the election, no MAC learning. Forward delay 15 s.' },
      { k: 'Learning', color: '#2b8ac6', text: 'Builds the MAC table but still does not forward. Another 15 s.' },
      { k: 'Forwarding', color: '#1a7f4b', text: 'Normal operation.' },
      { k: 'Disabled', color: '#5b6475', text: 'Administratively shut down.' },
    ],
  },
  stptools: { items: [['PortFast', 'host ports skip to forwarding at once'], ['BPDU guard', 'err-disables a PortFast port that hears a BPDU'], ['Root guard', 'stops a downstream switch becoming root'], ['Convergence', '802.1D 30 to 50 s; RSTP about 1 s']] },
  mtu: {
    title: 'MTU and jumbo frames', tabs: [
      { name: 'Standard 1500', html: `<div class="qq"><div class="ql">IP packet</div><div class="qp"><i class="v" style="flex:15">1500 bytes</i></div><div class="ql">Ethernet frame</div><div class="qp"><i style="flex:1.8">hdr 14</i><i class="v" style="flex:15">1500</i><i style="flex:.5">4</i></div></div>`, caption: 'Ethernet\'s default MTU is 1500 bytes of payload. Larger packets must be fragmented (IPv4) or are dropped with a "packet too big" message (IPv6, or IPv4 with DF set).' },
      { name: 'Jumbo 9000', html: `<div class="qq"><div class="ql">IP packet</div><div class="qp"><i class="v" style="flex:90">9000 bytes</i></div><div class="ql">Same data at 1500</div><div class="qp"><i class="v">1</i><i class="v">2</i><i class="v">3</i><i class="v">4</i><i class="v">5</i><i class="v">6</i></div></div>`, caption: '<b>Jumbo frames</b> carry up to about 9000 bytes. Fewer frames means less header overhead and CPU for storage traffic (iSCSI, NFS), backups, and VM migration. Every device on the path must support the same MTU, or large frames are silently dropped.' },
    ],
    table: [['Payload', '1500 bytes', 'Up to about 9000 bytes'], ['Where used', 'Everywhere, the default', 'Storage and data center segments'], ['Requirement', 'None', 'Same MTU end to end on every hop'], ['Mismatch symptom', 'n/a', 'Small packets work, large transfers stall']],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Users in VLAN 10 and VLAN 20 on the same switch cannot reach each other. What is needed?', o: ['A layer 3 device: SVI or router', 'A trunk port to each PC', 'STP'], a: 0, why: 'VLANs are separate broadcast domains; something must route between them.' },
      { q: 'CDP logs a native VLAN mismatch on a trunk. What is wrong?', o: ['Each end uses a different untagged VLAN', 'The trunk allows too many VLANs', 'The ports are in different speeds'], a: 0, why: 'Set the same native VLAN on both ends.' },
      { q: 'A link shows late collisions and slow transfers. Likely cause?', o: ['Duplex mismatch', 'Native VLAN mismatch', 'Jumbo frames'], a: 0, why: 'Late collisions are the classic half-duplex mismatch symptom.' },
      { q: 'Two switches are joined by four links but only one passes traffic. Why?', o: ['STP blocked the others; use LACP', 'The VLAN database is full', 'The MTU is wrong'], a: 0, why: 'Without a port-channel, STP sees parallel links as a loop.' },
      { q: 'Which switch becomes the STP root by default?', o: ['Lowest bridge ID (priority, then MAC)', 'Highest IP address', 'The one with the most ports'], a: 0, why: 'All priorities default to 32768, so the oldest (lowest) MAC usually wins unless you set it.' },
      { q: 'iSCSI performance improves after enabling jumbo frames on the SAN switches, but some hosts now fail. Why?', o: ['Their NICs are still at MTU 1500', 'Jumbo frames need STP', 'Jumbo frames require a voice VLAN'], a: 0, why: 'MTU must match end to end.' },
    ],
  },
};

export default {
  id: '2-2',
  minutes: 50,
  summary: 'Configure VLANs, trunks, voice ports, and port-channels, keep the network loop-free with spanning tree, and size frames correctly.',
  data,
  sections: [
    { id: 'vlan', title: 'VLANs and SVIs', covers: [0], html: `
<p class="lede">A VLAN splits one switch into several broadcast domains. Getting between them takes routing.</p>
<div class="fig"><div class="bar"><b>What VLANs change</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>One VLAN</th><th>Two VLANs</th></tr></thead><tbody>
<tr><td>A broadcast reaches</td><td>Every port</td><td>Only its own VLAN</td></tr>
<tr><td>Guests and accounting</td><td>Share a network</td><td>Kept apart</td></tr>
<tr><td>Subnets and gateways</td><td>One</td><td>One for each VLAN</td></tr>
<tr><td>To reach each other</td><td>The switch is enough</td><td>Needs routing</td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askVlan"></div>
<p>Two ways to give each VLAN its gateway:</p>
<div data-w="compare" data-d="ivr"></div>
<div data-w="keyfacts" data-d="vlanfacts"></div>` },
    { id: 'ports', title: 'Interface configuration', covers: [1], html: `
<p class="lede">Every switch port is access, trunk, or access with a voice VLAN. Trunks carry tags.</p>
<ul class="dense">
<li><b>Inside a switch,</b> the port tells which VLAN a frame is in.</li>
<li><b>On a trunk,</b> that is lost. So the sender writes the VLAN number into the frame: the <b>tag</b>.</li>
<li><b>Why 4094 VLANs?</b> 12 bits give 4096 numbers. The first and last are reserved.</li></ul>
<div data-w="layers" data-d="dot1q"></div>
<div data-w="ask" data-d="askNative"></div>
<p><b>Choose by what is on the other end:</b></p>
<div data-w="explorer" data-d="ports"></div>
<div data-w="sorter" data-d="cfgsort"></div>` },
    { id: 'lag', title: 'Link aggregation, speed, duplex', covers: [1], html: `
<p class="lede">Bundle links for bandwidth and redundancy. Match speed and duplex, or the link suffers.</p>
<div class="fig"><div class="bar"><b>Two cables between two switches</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>No bundle</th><th>Bundle</th></tr></thead><tbody>
<tr><td>Spanning tree sees</td><td>A loop</td><td>One link</td></tr>
<tr><td>Cables in use</td><td>One, the other is blocked</td><td>Both</td></tr>
<tr><td>If a cable fails</td><td>The blocked one takes over</td><td>The other carries on</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="lag"></div>
<div data-w="ask" data-d="askLacp"></div>
<div data-w="keyfacts" data-d="lagcfg"></div>
<ul class="dense">
<li><b>Full duplex:</b> both ends send at the same time.</li>
<li><b>Half duplex:</b> they take turns.</li></ul>
<div data-w="worked" data-d="duplexcase"></div>
<div data-w="compare" data-d="duplex"></div>` },
    { id: 'stp', title: 'Spanning tree', covers: [2], html: `
<p class="lede">Redundant switch links create loops. STP blocks just enough of them. Trace the broadcast in both views.</p>
<div data-w="diagram" data-d="stp"></div>
<p>The switches decide this themselves, with small messages called BPDUs.</p>
<div data-w="layers" data-d="stpsteps"></div>
<p><b>Your turn:</b> which switch is the root, and which port blocks? Decide before you read the steps.</p>
<div data-w="diagram" data-d="stpcase"></div>
<div data-w="worked" data-d="stpwork"></div>
<div data-w="layers" data-d="stptime"></div>
<div data-w="explorer" data-d="stpstates"></div>
<div data-w="ask" data-d="askFast"></div>
<div data-w="keyfacts" data-d="stptools"></div>` },
    { id: 'mtu', title: 'MTU and jumbo frames', covers: [3], html: `
<p class="lede">Bigger frames mean less overhead, but only if every hop agrees.</p>
<ul class="dense">
<li><b>Less overhead:</b> each frame adds 18 bytes, whatever its size.</li>
<li><b>Less work:</b> 9000 bytes take six standard frames, or one jumbo frame.</li>
<li><b>The risk:</b> a switch cannot split a frame that is too big. It drops it, without an error message.</li></ul>
<div data-w="compare" data-d="mtu"></div>
<div data-w="ask" data-d="askMtu"></div>` },
    { id: 'live', title: 'See it on SW1', covers: [0, 1, 2], html: `
<p class="lede">Find the access ports, the trunk to R1 and its native VLAN, and the root bridge.</p>
<div data-w="term" data-dev="SW1" data-cmds='["show vlan brief","show interfaces trunk","show interfaces status","show spanning-tree","show mac address-table"]'></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  compare: { old: () => import('./obj-2-2-old.js'), rows: [
    ['Opening', 'None', 'A problem (one cable stops an office), and the idea that solves it', ''],
    ['VLANs and SVIs', 'Facts table, then routing', 'What VLANs change, a question, routing, then the same facts table', 'vlan'],
    ['Interface configuration', 'The tag, port types, sorting', 'Adds why a tag is needed, and a question on native VLANs', 'ports'],
    ['Bundles, speed, duplex', 'LACP and duplex tables', 'Adds two cables with and without a bundle, a question, and a slow link solved step by step', 'lag'],
    ['Spanning tree', 'Diagram, election rules, port states', 'Adds an election worked out with real numbers, a timeline, and a question', 'stp'],
    ['MTU and jumbo frames', 'The comparison', 'Adds the reason, the risk, and a question', 'mtu'],
    ['See it on SW1', 'Terminal and quick check', 'The same', 'live'],
    ['End', 'Exam traps', 'Five questions from memory, then the same traps', 'traps'],
    ['Flashcards and quiz', '21 cards, 12 questions', 'The same', ''],
    ['Reading time', '45 minutes', '50 minutes', ''],
  ] },
  traps: [
    'Native VLAN frames cross a trunk untagged. A mismatch leaks traffic between VLANs.',
    'An 802.1Q tag is 4 bytes with a 12-bit VLAN ID: 4094 usable VLANs.',
    'Voice VLAN: the phone tags voice, the PC behind it stays untagged in the data VLAN.',
    'LACP modes: active + active or active + passive. Passive + passive never forms.',
    'Duplex mismatch: late collisions on the half side, CRC errors on the full side. Speed mismatch: no link.',
    'STP root = lowest bridge ID (priority, then MAC). Lower port cost = faster link.',
    'PortFast is for host ports only; pair it with BPDU guard.',
    'Jumbo frames (about 9000 bytes) must be enabled on every device on the path.',
  ],
  cards: [
    ['VLAN', 'Virtual LAN: a separate layer 2 broadcast domain on shared switches.'],
    ['VLAN database', 'Where a switch stores VLAN IDs and names (vlan.dat on Cisco).'],
    ['SVI', 'Switch virtual interface: a layer 3 interface for a VLAN (interface vlan 10).'],
    ['802.1Q', 'Trunking standard. Inserts a 4-byte tag with a 12-bit VLAN ID.'],
    ['Native VLAN', 'The VLAN sent untagged on an 802.1Q trunk. Must match on both ends.'],
    ['Access port', 'Belongs to one VLAN. Untagged.'],
    ['Trunk port', 'Carries multiple VLANs, tagged with 802.1Q.'],
    ['Voice VLAN', 'Separate VLAN for IP phone traffic on an access port, learned via CDP or LLDP-MED.'],
    ['LACP', 'IEEE 802.3ad link aggregation negotiation. Modes active and passive.'],
    ['Port-channel', 'The logical interface for a bundle of aggregated links (EtherChannel on Cisco).'],
    ['Duplex mismatch', 'One side full, one half. Late collisions and CRC errors, poor throughput.'],
    ['STP', 'Spanning Tree Protocol (802.1D): blocks redundant paths to prevent layer 2 loops.'],
    ['RSTP', 'Rapid STP (802.1w): converges in about a second. States: discarding, learning, forwarding.'],
    ['Root bridge', 'The STP reference switch: lowest bridge ID (priority + MAC).'],
    ['Root port', 'A non-root switch\'s best port toward the root (lowest path cost).'],
    ['Designated port', 'The forwarding port on each segment.'],
    ['BPDU', 'Bridge protocol data unit: STP messages between switches.'],
    ['PortFast', 'Moves a host-facing port straight to forwarding.'],
    ['BPDU guard', 'Shuts down a PortFast port that receives a BPDU.'],
    ['MTU', 'Maximum transmission unit. Ethernet default 1500 bytes.'],
    ['Jumbo frame', 'Ethernet frame with a payload above 1500 bytes, typically up to about 9000.'],
  ],
  quiz: [
    { q: 'Which interface type gives a layer 3 switch an IP address in VLAN 20 so it can route for that VLAN?', o: ['SVI', 'Subinterface', 'Loopback', 'Port-channel'], a: 0, why: 'interface vlan 20.' },
    { q: 'How many bytes does an 802.1Q tag add to an Ethernet frame?', o: ['4', '2', '8', '12'], a: 0, why: 'TPID 2 bytes + TCI 2 bytes.' },
    { q: 'Traffic from VLAN 99 appears in VLAN 1 on the far side of a trunk. What is the cause?', o: ['Native VLAN mismatch', 'Duplex mismatch', 'STP blocking', 'MTU mismatch'], a: 0, why: 'Untagged frames land in whatever the far side calls native.' },
    { q: 'An IP phone and a PC share one switch port. Which feature keeps voice traffic in its own VLAN?', o: ['Voice VLAN', 'Native VLAN', 'Port mirroring', 'Jumbo frames'], a: 0, why: 'switchport voice vlan.' },
    { q: 'Which LACP mode combination will NOT form a bundle?', o: ['passive / passive', 'active / active', 'active / passive', 'on / on'], a: 0, why: 'Somebody has to initiate.' },
    { q: 'A technician hard-codes a switch port to 100/full. The PC is on auto. What happens?', o: ['The PC falls back to half duplex: a duplex mismatch', 'The link stays down', 'Both negotiate gigabit', 'STP blocks the port'], a: 0, why: 'Auto-negotiation fails; auto side assumes half duplex.' },
    { q: 'What prevents a single broadcast from looping forever between redundant switches?', o: ['Spanning tree', 'TTL in the Ethernet header', 'VLANs', 'LACP'], a: 0, why: 'Ethernet has no TTL. STP removes the loop.' },
    { q: 'Which switch becomes the root bridge?', o: ['Priority 4096, MAC ...0001', 'Priority 32768, MAC ...0000', 'Priority 32768, MAC ...00AA', 'Priority 61440, MAC ...0000'], a: 0, why: 'Priority is compared before MAC.' },
    { q: 'In RSTP, which state replaces 802.1D blocking and listening?', o: ['Discarding', 'Learning', 'Disabled', 'Alternate'], a: 0, why: 'RSTP states: discarding, learning, forwarding.' },
    { q: 'A user plugs a small switch into a PortFast port with BPDU guard. What happens?', o: ['The port is err-disabled', 'The user\'s switch becomes root', 'Nothing', 'The port becomes a trunk'], a: 0, why: 'BPDU guard shuts it down.' },
    { q: 'Storage traffic would benefit from larger frames. What must be true?', o: ['Every device on the path supports the same jumbo MTU', 'Only the server NIC supports jumbo frames', 'The VLAN is the native VLAN', 'STP is disabled'], a: 0, why: 'MTU must match end to end.' },
    { q: 'Which command limits a trunk to VLANs 10 and 20?', o: ['switchport trunk allowed vlan 10,20', 'switchport access vlan 10,20', 'vlan 10,20', 'switchport trunk native vlan 10,20'], a: 0, why: 'Allowed list.' },
  ],
};
