// Objective 2.2: switching technologies and features.
const C = { sw: '#0e9f8e', root: '#d4890b', rt: '#3451d1', pc: '#5b6475', v10: '#8e4ec6', v20: '#3451d1', voice: '#1a7f4b', bad: '#c8333b' };

const data = {
  start: {
    problem: 'Someone tidies a meeting room, finds a loose cable, and plugs both ends into the wall. The switches there are cheap ones with no protection against loops. Within a minute, phones, Wi-Fi, and the file server stop for everyone. Nothing is broken, and nobody changed a setting. How can one spare cable do that?',
    idea: 'A switch is fast because it does very little. It sends a <b>broadcast</b> (a frame for everybody) out of every other port, and it never asks whether it has seen that frame before. So two jobs are left to you: <b>decide how far a broadcast may travel</b>, and <b>make both ends of every link agree</b>. VLANs and spanning tree do the first. Tags, bundles, duplex, and frame size are the second.',
    know: ['Separate users with VLANs, and connect them again where they should meet', 'Set up access, trunk, and voice ports, and explain what the tag is for', 'Find the cause when a link is up but slow', 'Work out which switch is the root and which port blocks', 'Say what must match before you turn on bundles or jumbo frames'],
  },
  askVlan: {
    q: 'Two PCs sit side by side on one switch. PC-A is in VLAN 10 (10.10.10.5), and PC-B is in VLAN 20 (10.10.20.5). There is no router and no SVI. Why can PC-A not reach PC-B?',
    o: [
      ['The switch has not learned the MAC address of PC-B yet', false, 'A switch floods a frame when it does not know the address. But to which ports does it flood it?'],
      ['There is no trunk between the two ports', false, 'A trunk carries several VLANs over one cable and keeps them apart. It does not join them. What kind of device moves traffic from one network to another?'],
      ['Nothing passes traffic from one VLAN to the other', true, 'PC-A sees that 10.10.20.5 is in another subnet, so it looks for its gateway. No device has that address, so nobody answers. Even a broadcast from PC-A never leaves VLAN 10. An SVI or a router gives each VLAN its gateway.'],
      ['Spanning tree blocks one of the ports', false, 'Spanning tree blocks a port only to break a loop. Do two PCs on one switch make a loop?'],
    ],
  },
  askNative: {
    q: 'A trunk has native VLAN <b>99</b> on the left switch and native VLAN <b>1</b> on the right one. A PC in VLAN 99 on the left sends a broadcast. Where does the right switch put it?',
    o: [
      ['In VLAN 1', true, 'On the left, VLAN 99 is native, so the frame leaves without a tag. The right switch sees no tag and uses its own native VLAN, which is 1. Neither switch did anything wrong by its own settings. That is how traffic leaks between VLANs.'],
      ['In VLAN 99, because the PC belongs to it', false, 'The right switch does not know the PC. It has only the frame to go by. What does a frame of the native VLAN carry on a trunk?'],
      ['Nowhere, because the trunk goes down', false, 'The cable is fine and both ends are trunks, so the link stays up. That is what makes this fault easy to miss. How does a switch place a frame that has no tag?'],
    ],
  },
  duplexcase: {
    title: 'The link is up, but slow', q: 'Users say that copies from the file server have been slow since last night. The server is on switch port Gi1/0/12. This case is made up.',
    rows: [
      ['The link is up. Ping works, with a few lost replies. A large copy crawls.', 'If the two speeds were different, there would be <b>no link at all</b>. So the speed matches. Something goes wrong only when there is a lot of traffic.', 'Leave the server alone for now, and read the port: <code>show interfaces gi1/0/12</code>.'],
      ['The port runs at 100 Mbps, <b>half duplex</b>. Late collisions keep going up.', 'A bad cable is the tempting answer. But a late collision means that the other end started to send when this end was already well into its frame. In half duplex, everyone waits for a turn. The other end does not wait, so it probably runs <b>full</b> duplex.', 'Look at the setting on the other end.'],
      ['Last night, somebody set the server to 100 Mbps, full duplex, by hand. The switch port is on auto.', 'An end that is set by hand does not negotiate. The auto end can sense the <b>speed</b> from the signal, but nothing tells it the <b>duplex</b>. So it has to assume half.', 'Set the server back to auto, like the switch.'],
      ['Now both ends show 1000 Mbps, full duplex.', 'The old errors are still in the counters. Only <b>new</b> ones matter.', 'Clear the counters, repeat the copy, and check that they stay at zero.'],
    ],
    end: 'if there is no link, suspect the speed or the cable. If the link is up but slow, with late collisions, suspect duplex. Always compare <b>both</b> ends.',
  },
  askLacp: {
    q: 'You bundle two links with LACP and set <b>both</b> switches to passive. Cables, speed, and VLANs all match. What do you get?',
    o: [
      ['A working bundle, because all settings match', false, 'Matching settings are needed, but they are not enough. The two ends also have to talk to each other. What does a passive end do first?'],
      ['A bundle that uses one link and keeps one spare', false, 'LACP uses all matching members. The question comes earlier: does a bundle form at all? Think about who sends the first message.'],
      ['Two separate links, and no bundle', true, 'Passive means "I answer, but I do not start". With two passive ends, each waits for the other forever. The links stay separate, so spanning tree sees a loop and blocks one. Set at least one end to active.'],
    ],
  },
  stpcase: {
    title: 'The network for this example', vb: [620, 300], nodes: [
      { id: 'x', x: 130, y: 60, label: 'SW1', sub: 'priority 32768', color: C.sw, info: 'MAC address ends in <code>00:0a</code>.' },
      { id: 'y', x: 490, y: 60, label: 'SW2', sub: 'priority 24576', color: C.sw, info: 'MAC address ends in <code>00:ff</code>.' },
      { id: 'z', x: 310, y: 240, label: 'SW3', sub: 'priority 32768', color: C.sw, info: 'MAC address ends in <code>00:01</code>.' },
    ], edges: [['x', 'y', '1 Gbps'], ['x', 'z', '1 Gbps'], ['y', 'z', '100 Mbps']],
    caption: 'The MAC addresses end in 00:0a (SW1), 00:ff (SW2), and 00:01 (SW3). A 1 Gbps link costs 4, and a 100 Mbps link costs 19.',
  },
  stpwork: {
    title: 'Which port blocks?', q: 'Three switches, three links, so there is a loop. Work out by hand what spanning tree will do.',
    rows: [
      ['SW2 has priority 24576. The other two have the default, 32768.', 'SW3 has the lowest MAC address, so it is tempting to pick SW3. But the MAC address only breaks a <b>tie</b> in priority, and there is no tie for first place.', '<b>SW2 is the root.</b> All its ports forward.'],
      ['SW1 has a direct 1 Gbps link to SW2.', 'Direct costs 4. The way through SW3 costs 4 + 19 = 23.', 'The root port of SW1 is the one to SW2.'],
      ['SW3 has a direct link to SW2 too, but it is only 100 Mbps.', 'Direct looks shortest. But spanning tree adds up <b>cost</b>; it does not count switches. Direct costs 19. Through SW1 costs 4 + 4 = 8.', 'The root port of SW3 is the one to <b>SW1</b>.'],
      ['One port is left without a role: the end at SW3 of the slow link.', 'Each link needs one designated port. On the slow link, that is the end at SW2, because SW2 is the root. The end at SW3 is neither a root port nor designated.', '<b>It blocks.</b> The loop is open, and the slow link is the spare.'],
    ],
    end: 'find the root by priority, add up the cost to it from every other switch, and give each link one designated port. What is left blocks.',
  },
  askFast: {
    q: 'PortFast makes a port forward at once, so a PC gets its network without a wait. Why not use it on the links <b>between</b> switches too?',
    o: [
      ['It turns spanning tree off for the whole switch', false, 'PortFast changes one port, and that port still takes part in spanning tree. What does the port skip, and what is that waiting time for?'],
      ['A loop could run before spanning tree has seen it', true, 'The wait is there to find loops <b>before</b> data flows. A PC cannot close a loop, so its port can skip the wait. Another switch can. That is also why BPDU guard fits here: BPDUs come from switches, so if one arrives, this is not a PC port, and the port is shut down.'],
      ['Links between switches are too fast for it', false, 'The speed of the link does not matter here. Compare what can be behind the port: one PC, or a whole network with other ways back.'],
      ['The switch could no longer learn MAC addresses there', false, 'A forwarding port learns addresses as usual. PortFast only skips the time before that. What could go wrong in that time?'],
    ],
  },
  askMtu: {
    q: 'You turn on jumbo frames on a server and on its storage, but forget the switch between them. Ping works, and signing in works. Large copies hang. Why?',
    o: [
      ['The switch splits the large frames, and that takes too long', false, 'Splitting packets is work for a router, at layer 3. A switch only forwards frames. What can it do with one that is too big for it?'],
      ['Ping takes another path than the copy', false, 'Both use the same cable and the same switch. Compare the <b>size</b> of what they send.'],
      ['Jumbo frames need a VLAN of their own', false, 'A separate VLAN for storage is common, but frame size does not depend on it. What is different between a ping and a full data frame?'],
      ['Small frames fit, and full-size ones are dropped', true, 'A ping or a sign-in sends small frames, which pass anywhere. The copy fills frames up to 9000 bytes, and the switch drops them without telling anybody. So test with a <b>large</b> packet that must not be split, not with a normal ping.'],
    ],
  },
  recall: { id: 'n22', items: [
    ['How can one spare cable stop a whole network?', 'It closes a loop. Switches flood broadcasts, and an Ethernet frame has no TTL, so nothing ever removes it. The copies go around and multiply until the links are full.'],
    ['Why does a trunk need tags, when an access port does not?', 'An access port has one VLAN, so the port itself tells the switch where a frame belongs. A trunk carries many, so the VLAN number has to travel in the frame. Only the native VLAN goes without a tag, so both ends must agree on it.'],
    ['Four 1 Gbps links are bundled, but one large copy runs at 1 Gbps. Is something broken?', 'No. The load is shared per flow, not per packet, so one copy stays on one link. Many users at once can use all four.'],
    ['A port is set to 100/full by hand, and the PC is on auto. Why is the link slow, and what do you look for?', 'The PC gets no answer about duplex, so it assumes half. One end waits for its turn and the other does not. Look for late collisions on the half side, and CRC errors on the full side.'],
    ['Spanning tree blocks a link, so a colleague wants to unplug that cable. What do you say?', 'Leave it in. The blocked port still listens for BPDUs, and it takes over when another link fails. Without the cable, that failure is an outage.'],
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
  minutes: 55,
  summary: 'Configure VLANs, trunks, voice ports, and port-channels, keep the network loop-free with spanning tree, and size frames correctly.',
  data,
  sections: [
    { id: 'vlan', title: 'VLANs and SVIs', covers: [0], html: `
<p class="lede">A VLAN splits one switch into several broadcast domains. Getting between them takes routing.</p>
<p>Think of it as buying two switches instead of one, without the second box. A broadcast in VLAN 10 stays in VLAN 10, so a problem there stays there too, and guests cannot see the accounting PCs. The price is that the two groups are now separate <b>networks</b>, each with its own subnet and its own gateway.</p>
<div data-w="ask" data-d="askVlan"></div>
<p>So something has to be the gateway for each VLAN. There are two common ways, and they differ in where the routing happens.</p>
<div data-w="compare" data-d="ivr"></div>
<div data-w="keyfacts" data-d="vlanfacts"></div>` },
    { id: 'ports', title: 'Interface configuration', covers: [1], html: `
<p class="lede">Every switch port is access, trunk, or access with a voice VLAN. Trunks carry tags.</p>
<p>Inside one switch, the port tells which VLAN a frame belongs to. On a cable to another switch, that knowledge would be lost, because an ordinary frame has no place for it. So the sending switch writes the VLAN number into the frame, and the other one reads it. This is the <b>tag</b>. It has 12 bits for the number, which gives 4096 values. The first and the last are reserved, and 4094 are left.</p>
<div data-w="layers" data-d="dot1q"></div>
<div data-w="ask" data-d="askNative"></div>
<p>To choose a port type, ask what is on the other end. One device in one VLAN needs an access port. Something that handles several VLANs needs a trunk. A phone with a PC behind it is the special case.</p>
<div data-w="explorer" data-d="ports"></div>
<div data-w="sorter" data-d="cfgsort"></div>` },
    { id: 'lag', title: 'Link aggregation, speed, duplex', covers: [1], html: `
<p class="lede">Bundle links for bandwidth and redundancy. Match speed and duplex, or the link suffers.</p>
<p>A second cable between two switches does not add speed by itself. It makes a loop, so spanning tree blocks it. A <b>bundle</b> makes the cables look like one link: all of them carry traffic, and there is no loop to block.</p>
<div data-w="explorer" data-d="lag"></div>
<div data-w="ask" data-d="askLacp"></div>
<div data-w="keyfacts" data-d="lagcfg"></div>
<p>Speed and duplex are also something both ends must agree on. <b>Full duplex</b> means that both ends can send at the same time. <b>Half duplex</b> means that they take turns. First see how a technician finds a mismatch, then compare the three cases.</p>
<div data-w="worked" data-d="duplexcase"></div>
<div data-w="compare" data-d="duplex"></div>` },
    { id: 'stp', title: 'Spanning tree', covers: [2], html: `
<p class="lede">Redundant switch links create loops. STP blocks just enough of them. Trace the broadcast in both views.</p>
<div data-w="diagram" data-d="stp"></div>
<p>Nobody tells the switches which link to block. They work it out with small messages called BPDUs. The rule is: choose one switch as the center, keep the cheapest way to it from everywhere, and block the rest.</p>
<div data-w="layers" data-d="stpsteps"></div>
<p>Here is the same election with real numbers, on another network. Try it yourself before you read the steps.</p>
<div data-w="diagram" data-d="stpcase"></div>
<div data-w="worked" data-d="stpwork"></div>
<p>A port that forwards too early can close a loop. So in 802.1D, a port waits first: it listens, then it learns addresses, and only then it forwards. That takes 15 + 15 seconds, plus up to 20 seconds to notice a failure. This is where "30 to 50 seconds" comes from.</p>
<div data-w="explorer" data-d="stpstates"></div>
<div data-w="ask" data-d="askFast"></div>
<div data-w="keyfacts" data-d="stptools"></div>` },
    { id: 'mtu', title: 'MTU and jumbo frames', covers: [3], html: `
<p class="lede">Bigger frames mean less overhead, but only if every hop agrees.</p>
<p>Every frame has the same 18 bytes of header and check value around its data, and each one has to be handled. To move 9000 bytes, you need six standard frames or one jumbo frame. But a switch cannot split a frame that is too big for it, and it sends no error message. It drops the frame.</p>
<div data-w="compare" data-d="mtu"></div>
<div data-w="ask" data-d="askMtu"></div>` },
    { id: 'live', title: 'See it on SW1', covers: [0, 1, 2], html: `
<p class="lede">Find the access ports, the trunk to R1 and its native VLAN, and the root bridge.</p>
<div data-w="term" data-dev="SW1" data-cmds='["show vlan brief","show interfaces trunk","show interfaces status","show spanning-tree","show mac address-table"]'></div>
<div data-w="pick" data-d="which"></div>` },
  ],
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
