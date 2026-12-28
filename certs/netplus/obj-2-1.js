// Objective 2.1: routing technologies.
const C = { rt: '#3451d1', sw: '#0e9f8e', pc: '#5b6475', ext: '#5b6475', down: '#9aa0aa', vip: '#d4890b', nat: '#8e4ec6' };

const data = {
  start: {
    problem: 'A router knows two ways to a branch office: a fast fiber line, and an old slow one. Both are up. Still, all traffic takes the slow one. How does the router decide?',
    idea: 'A router does not see "fast" or "slow". It sees only a <b>table</b>, and compares its entries in a fixed order:',
    points: ['How exactly does the entry match?', 'How far can I trust its source?', 'What does the path cost?', 'NAT and FHRP then solve two problems of the hosts: private addresses, and a gateway that can fail.'],
    know: ['Predict which route a packet takes', 'Choose between static routes, OSPF, EIGRP, and BGP', 'Follow a packet through NAT, in both directions', 'Explain how a gateway survives a failure', 'Route between VLANs with one router port'],
  },
  routework: {
    title: 'Which way to 10.40.12.7?', q: 'Use the table above. A packet to <code>10.40.12.7</code> arrives.',
    rows: [
      ['Five entries.', '10.40.8.0/21 covers .8 to .15, so .12 is in it. The /0 matches everything. So all five match.', 'Compare the prefix lengths.'],
      ['The static route has AD 1.', 'The most trusted one? Trust comes second. /24 is more exact than /21.', 'Keep the two /24 routes.'],
      ['OSPF: metric 30. EIGRP: metric 3072.', '30 is smaller, but these are two different scales. Same prefix, so compare <b>AD</b>: 90 beats 110.', '<b>EIGRP wins:</b> next hop 10.255.0.6.'],
      ['Later, the EIGRP route disappears.', 'Does the static /21 take over? No: OSPF still has a /24.', 'OSPF: next hop 10.255.0.2.'],
    ],
    end: 'most exact match, then trust (AD), then metric. Compare metrics only within one protocol.',
  },
  askFloat: {
    q: 'OSPF has a route to 192.168.50.0/24. As a <b>backup</b>, you type <code>ip route 192.168.50.0 255.255.255.0 10.255.0.2</code>. What happens?',
    o: [
      ['The route waits until the OSPF route fails', false, 'That is what you want. But what AD does a static route have when you type no number?'],
      ['The router uses both routes, half and half', false, 'That needs equal routes. Who is more trusted here?'],
      ['The router refuses it, because the network is already known', false, 'A router accepts several sources for one network. How does it choose between them?'],
      ['The static route takes over at once', true, 'Its AD is 1, and OSPF has 110. For a backup, add a higher AD at the end, such as 200. That is a floating static route.'],
    ],
  },
  askCost: {
    q: 'Path A: one 10 Mbps link. Path B: two 1 Gbps links in a row. Cisco routers with default settings run OSPF. Which path do they take?',
    o: [
      ['Path A, because it has fewer hops', false, 'RIP counts hops. What does OSPF add up?'],
      ['Path B', true, 'The 10 Mbps link costs 10. Each 1 Gbps link costs 1, so path B costs 2. The lowest total wins.'],
      ['Both, because both lead to the same network', false, 'Sharing the load needs equal costs. Is a slow link as cheap as a fast one?'],
    ],
  },
  askNat: {
    q: 'R1 does only PAT. Someone on the Internet sends a <b>first</b> packet to 203.0.113.2, port 443. Why does it not reach your web server?',
    o: [
      ['No entry says which inside host it is for', true, 'PAT writes an entry when an <b>inside</b> host starts. For this packet there is none. Static NAT or port forwarding adds one in advance.'],
      ['PAT works only for port 80', false, 'It works for any TCP or UDP port. Where does R1 look when a packet comes in?'],
      ['The web server has no default gateway', false, 'The packet does not get that far. What must R1 know to choose one of many inside hosts?'],
    ],
  },
  askGw: {
    q: 'R1 (10.10.20.2) and R2 (10.10.20.3) share the virtual IP 10.10.20.1. One PC has <b>10.10.20.2</b> as its gateway. It works. What happens when R1 fails?',
    o: [
      ['The PC keeps working, because R2 takes over everything', false, 'R2 takes over the virtual IP and its MAC address. Is that the address this PC uses?'],
      ['All PCs lose their connection until R1 is back', false, 'The others use the virtual IP. What happens to that address?'],
      ['Only this PC loses its way out', true, '10.10.20.2 belongs to R1 itself, and goes down with it. Only 10.10.20.1 moves to R2. So give hosts the virtual IP.'],
    ],
  },
  askStick: {
    q: 'R1 has the subinterfaces Gi0/0.10 and Gi0/0.20. By mistake, the switch port to R1 is an <b>access</b> port in VLAN 20. Which VLANs can reach their gateway?',
    o: [
      ['VLAN 20 only', false, 'The port is in VLAN 20, but what does an access port do with the tag? And what does Gi0/0.20 wait for?'],
      ['None', true, 'An access port sends frames without a tag. R1 needs the tag to choose the subinterface. Make the switch port a trunk.'],
      ['Both, but more slowly', false, 'An access port carries only one VLAN. And how does R1 know which VLAN a frame is from?'],
    ],
  },
  recall: { id: 'n21', items: [
    ['A static route and an OSPF route both match. Why can the OSPF route still win?', 'If its prefix is longer. The most exact match counts first. Trust (AD) counts only between equal prefixes.'],
    ['How do you make a static route that works only as a backup?', 'Give it a higher AD than the main route, such as 200 against 110 for OSPF. This is a floating static route.'],
    ['Why does the Internet use BGP and not OSPF?', 'OSPF needs one shared map, inside one organization. Between organizations, policy decides: who carries whose traffic. BGP chooses by policy and AS path.'],
    ['How can 200 PCs share one public address?', 'PAT gives each conversation its own source port. The router keeps a table, so each reply finds the right PC.'],
    ['Why must PCs use the virtual IP as gateway?', 'It belongs to the group, not to one router. When the active router fails, the other one takes over the address.'],
  ] },
  protos: {
    title: 'Dynamic routing protocols', layout: 'chips',
    cmp: { cols: ['Type', 'Picks paths by', 'AD', 'Scope', 'Standard'], rows: [
      ['Link state', 'Cost, from bandwidth (Dijkstra SPF)', '110', 'Inside one organization (IGP)', 'Open (RFC 2328)'],
      ['Advanced distance vector', 'Bandwidth and delay (DUAL)', '90 internal, 170 external', 'Inside one organization (IGP)', 'Cisco (published as RFC 7868)'],
      ['Path vector', 'Path attributes and policy (AS path)', '20 eBGP, 200 iBGP', 'Between organizations (EGP)', 'Open (RFC 4271)'],
    ] },
    items: [
      { k: 'OSPF', name: 'Open Shortest Path First', color: '#3451d1', facts: [['Type', 'link state'], ['Metric', 'cost'], ['AD', '110']], text: 'Every router floods link-state advertisements so all routers in an area share the same map, then each runs Dijkstra to find the shortest path. Areas keep the map small; area 0 is the backbone every other area must touch. Converges fast and works with any vendor.', trap: 'OSPF cost comes from interface bandwidth, not hop count.' },
      { k: 'EIGRP', name: 'Enhanced Interior Gateway Routing Protocol', color: '#0e9f8e', facts: [['Type', 'advanced distance vector'], ['Metric', 'bandwidth + delay'], ['AD', '90']], text: 'Cisco\'s protocol. Neighbors share routes, not a whole map, and DUAL keeps a pre-computed backup path (the feasible successor) so failover is nearly instant. Sometimes called a hybrid.', trap: 'Lowest AD of the interior protocols, so EIGRP beats OSPF for the same prefix.' },
      { k: 'BGP', name: 'Border Gateway Protocol', color: '#d4890b', facts: [['Type', 'path vector'], ['Metric', 'attributes, AS path'], ['AD', '20 / 200']], text: 'The routing protocol of the Internet. It connects autonomous systems (each with an ASN) and chooses paths by policy rather than speed. Enterprises use it to multihome to two ISPs. Runs over TCP 179.', trap: 'eBGP (between AS) is AD 20; iBGP (inside one AS) is 200.' },
    ],
  },
  adm: { pairs: [['Connected', '0'], ['Static', '1'], ['eBGP', '20'], ['EIGRP (internal)', '90'], ['OSPF', '110'], ['RIP', '120'], ['iBGP', '200'], ['Unknown / unusable', '255']], title: 'Match each source to its administrative distance' },
  order: { items: [['1. Longest prefix', 'The most specific match always wins: /24 beats /16 beats /0.'], ['2. Administrative distance', 'Tie on prefix? Trust the source with the lower AD.'], ['3. Metric', 'Same prefix, same protocol? Lowest metric wins.'], ['4. Equal everything', 'Equal-cost multipath (ECMP): load-share across them.']] },
  rsel: {
    title: 'Which route wins?',
    table: [
      { c: 'C', net: '10.10.20.0/24', ad: 0, m: 0, via: 'Gi0/0.20' },
      { c: 'S', net: '0.0.0.0/0', ad: 1, m: 0, via: '203.0.113.1' },
      { c: 'O', net: '172.16.0.0/16', ad: 110, m: 20, via: '10.255.0.2' },
      { c: 'D', net: '172.16.8.0/22', ad: 90, m: 3072, via: '10.255.0.6' },
      { c: 'O', net: '172.16.8.0/24', ad: 110, m: 30, via: '10.255.0.2' },
      { c: 'D', net: '172.16.8.0/24', ad: 90, m: 2816, via: '10.255.0.6' },
      { c: 'S', net: '192.168.50.0/24', ad: 1, m: 0, via: '10.255.0.6' },
      { c: 'O', net: '192.168.50.0/24', ad: 110, m: 40, via: '10.255.0.2' },
      { c: 'O', net: '10.30.0.0/16', ad: 110, m: 20, via: '10.255.0.2' },
      { c: 'O', net: '10.30.0.0/16', ad: 110, m: 50, via: '10.255.0.6' },
      { c: 'B', net: '198.51.100.0/24', ad: 20, m: 0, via: '203.0.113.1' },
    ],
    qs: [
      { ip: '172.16.9.5', why: '172.16.8.0/22 covers .8.0 through .11.255.' },
      { ip: '172.16.8.77' },
      { ip: '8.8.8.8', why: 'Nothing else matches, so the default route catches it. Without a default route the packet would be dropped.' },
      { ip: '192.168.50.20' },
      { ip: '10.30.4.4' },
      { ip: '172.16.40.1' },
      { ip: '10.10.20.55', why: 'Directly connected networks have AD 0.' },
      { ip: '198.51.100.9' },
    ],
  },
  stat: {
    title: 'Static vs dynamic routing', tabs: [
      { name: 'Static', html: `<pre class="code">R1(config)# ip route 192.168.50.0 255.255.255.0 10.255.0.6
R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1        ! default route
R1(config)# ip route 192.168.50.0 255.255.255.0 10.255.0.2 200  ! floating static (backup)</pre>`, caption: 'You type each route. No protocol traffic, fully predictable, but nothing adapts when a link fails unless you add a <b>floating static</b>: a backup route with a higher AD that only installs when the primary disappears.' },
      { name: 'Dynamic', html: `<pre class="code">R1(config)# router ospf 1
R1(config-router)# network 10.255.0.0 0.0.0.255 area 0
R1(config-router)# network 10.10.0.0 0.0.255.255 area 0
R1# show ip ospf neighbor</pre>`, caption: 'Routers form neighbor relationships and teach each other. Adds CPU, memory, and protocol traffic, but reroutes on its own when a link fails and scales to hundreds of networks.' },
    ],
    table: [['Configured', 'By hand, per route', 'Protocol learns routes'], ['Overhead', 'None', 'CPU, memory, updates'], ['Link fails', 'Stays broken (unless floating static)', 'Reroutes automatically'], ['Scales to', 'Small or stub networks', 'Large networks'], ['Typical use', 'Default route, stub branch', 'Campus, WAN, Internet edge']],
  },
  natypes: {
    title: 'Address translation types', layout: 'chips',
    cmp: { cols: ['Mapping', 'Inside to public', 'Inbound connections', 'Typical use'], rows: [
      ['One to one, fixed', '1 private : 1 public', 'Yes', 'Publish a server'],
      ['Many to pool', 'Private : next free public in a pool', 'No', 'Rare today'],
      ['Many to one, by port', 'Many private : 1 public, unique source ports', 'No (unless port forwarding)', 'Every home and office Internet edge'],
    ] },
    items: [
      { k: 'Static NAT', color: '#3451d1', facts: [['Mapping', '1 to 1'], ['Inbound', 'yes']], text: 'A permanent mapping between one private and one public address. Used to make an inside server reachable from the Internet.' },
      { k: 'Dynamic NAT', color: '#0e9f8e', facts: [['Mapping', 'pool'], ['Inbound', 'no']], text: 'Inside hosts borrow a public address from a pool while they need it. When the pool runs out, new hosts cannot get out.' },
      { k: 'PAT', name: 'Port address translation (NAT overload)', color: '#8e4ec6', facts: [['Mapping', 'many to 1'], ['Inbound', 'no']], text: 'Every inside host shares one public IP. The router tells conversations apart by rewriting the source port and keeping a translation table. About 64,000 ports per public IP.', trap: 'PAT is also called NAT overload or many-to-one NAT. Port forwarding is static PAT for inbound traffic.' },
    ],
  },
  pat: {
    title: 'Follow a packet through PAT',
    scen: [
      { name: 'Outbound (PAT)', intro: 'PC1 has a private address that cannot be used on the Internet. On the way out, R1 swaps it for R1\'s own public address and a port number, and remembers the swap so the reply finds its way back to PC1.', lanes: ['PC1', 'R1 (PAT)', 'Web server'], steps: [
        { a: 0, b: 1, l: 'Request', s: '10.10.20.115:50133 → 198.51.100.10:443', t: 'PC1 sends from its private address. Private addresses cannot cross the Internet.' },
        { a: 1, b: 1, l: 'Translate', s: 'inside local → inside global', t: 'R1 swaps the source for its public address and a free port, and records the pair: <code>10.10.20.115:50133 ↔ 203.0.113.2:1024</code>.' },
        { a: 1, b: 2, l: 'Forward', s: '203.0.113.2:1024 → 198.51.100.10:443', t: 'The server only ever sees R1\'s public address.' },
        { a: 2, b: 1, l: 'Reply', s: '198.51.100.10:443 → 203.0.113.2:1024', t: 'The reply comes back to the public address and port.' },
        { a: 1, b: 0, l: 'Untranslate', s: '→ 10.10.20.115:50133', t: 'R1 finds port 1024 in its table and sends the reply to PC1. A second PC would get port 1025, and so on.' },
      ] },
      { name: 'Inbound (static NAT)', intro: 'WEB1 has a private address, but people on the Internet need to reach it. R1 permanently maps one public address to WEB1 and translates every connection to it.', lanes: ['Internet user', 'R1 (NAT)', 'WEB1'], steps: [
        { a: 0, b: 1, l: 'Request', s: '→ 203.0.113.10:443', t: 'A user browses to the public address published in DNS.' },
        { a: 1, b: 1, l: 'Translate', s: '203.0.113.10 ↔ 10.10.10.20', t: 'A fixed one-to-one entry maps the public address to WEB1. It exists before any traffic, which is what makes inbound work.' },
        { a: 1, b: 2, l: 'Forward', s: '→ 10.10.10.20:443', t: 'WEB1 receives it on its private address. A firewall rule still has to allow it.' },
        { a: 2, b: 0, l: 'Reply', s: 'source rewritten to 203.0.113.10', t: 'On the way out R1 rewrites the source back to the public address.' },
      ] },
    ],
  },
  natterms: { items: [['Inside local', 'private address of the inside host (10.10.20.115)'], ['Inside global', 'public address it appears as (203.0.113.2)'], ['Outside global', 'real address of the outside host'], ['Port forwarding', 'static PAT: public port 443 → inside host:443']] },
  fhrp: {
    title: 'First hop redundancy: one virtual gateway, two routers',
    views: [
      { name: 'Normal', vb: [720, 300], mobile: {"pos": {"pc": [163, 30], "sw": [163, 96], "vip": [163, 166], "r1": [70, 262], "r2": [256, 262], "net": [163, 350]}, "wrap": ["r1", "r2"]}, nodes: [
        { id: 'pc', x: 90, y: 150, label: 'PC1', sub: 'gateway 10.10.20.1', color: C.pc, info: 'Hosts are configured with the virtual IP as their default gateway. They never know which router answers.' },
        { id: 'sw', x: 270, y: 150, label: 'SW1', color: C.sw },
        { id: 'vip', x: 420, y: 150, label: 'VIP 10.10.20.1', sub: 'virtual MAC', color: C.vip, w: 128, info: '<b>Virtual IP.</b> An address and MAC owned by the group, not by a box. Whichever router is active answers ARP for it.' },
        { id: 'r1', x: 560, y: 50, label: 'R1 · active', sub: '10.10.20.2, priority 110', color: C.rt, info: 'Highest priority, so it is active and forwards traffic sent to the VIP. It sends hellos every few seconds.' },
        { id: 'r2', x: 560, y: 250, label: 'R2 · standby', sub: '10.10.20.3, priority 100', color: C.rt, info: 'Listens for hellos. If they stop, it takes over the VIP and its MAC.' },
        { id: 'net', x: 680, y: 150, label: 'WAN', color: C.ext },
      ], edges: [['pc', 'sw'], ['sw', 'vip'], ['vip', 'r1', 'active'], ['vip', 'r2'], ['r1', 'net'], ['r2', 'net'], ['r1', 'r2', 'hellos']],
        flows: [{ name: 'PC1 goes out', path: ['pc', 'sw', 'vip', 'r1', 'net'], steps: ['PC1 sends to its gateway, 10.10.20.1.', 'The switch forwards to the virtual MAC.', 'The virtual MAC is answered by the active router.', 'R1 forwards it.', 'Out to the WAN.'] }],
        caption: 'Two physical routers share one virtual IP. Hosts point at the VIP and never need reconfiguring.' },
      { name: 'R1 fails', vb: [720, 300], mobile: {"pos": {"pc": [163, 30], "sw": [163, 96], "vip": [163, 166], "r1": [70, 262], "r2": [256, 262], "net": [163, 350]}, "wrap": ["r1", "r2"]}, nodes: [
        { id: 'pc', x: 90, y: 150, label: 'PC1', sub: 'gateway 10.10.20.1', color: C.pc },
        { id: 'sw', x: 270, y: 150, label: 'SW1', color: C.sw },
        { id: 'vip', x: 420, y: 150, label: 'VIP 10.10.20.1', sub: 'same virtual MAC', color: C.vip, w: 128 },
        { id: 'r1', x: 560, y: 50, label: 'R1 · down', sub: 'hellos stopped', color: C.down },
        { id: 'r2', x: 560, y: 250, label: 'R2 · active', sub: 'took over the VIP', color: C.rt, info: 'After missing hellos for the hold time (a few seconds), R2 becomes active and sends a gratuitous ARP so switches learn where the virtual MAC lives now.' },
        { id: 'net', x: 680, y: 150, label: 'WAN', color: C.ext },
      ], edges: [['pc', 'sw'], ['sw', 'vip'], ['vip', 'r2', 'active'], ['r2', 'net']],
        flows: [{ name: 'PC1 goes out', path: ['pc', 'sw', 'vip', 'r2', 'net'], color: '#1a7f4b', steps: ['PC1 still sends to 10.10.20.1. Nothing changed on the host.', 'The switch forwards to the virtual MAC.', 'R2 now owns the VIP.', 'R2 forwards it.', 'Traffic flows after a few seconds of failover.'] }],
        caption: 'R2 takes over the VIP. Hosts keep the same gateway, so users see a pause, not an outage. <b>Preemption</b> lets R1 take the role back when it returns.' },
    ],
  },
  fhrps: {
    title: 'FHRP protocols', layout: 'chips',
    cmp: { cols: ['Standard', 'Roles', 'Load balancing', 'Virtual MAC'], rows: [
      ['Cisco', 'Active and standby', 'Not within one group', '0000.0c07.acXX (v1)'],
      ['Open (RFC 5798)', 'Master and backup', 'Not within one group', '0000.5e00.01XX'],
      ['Cisco', 'One AVG, up to 4 AVFs', 'Yes, built in', '0007.b400.XXYY'],
    ] },
    items: [
      { k: 'HSRP', name: 'Hot Standby Router Protocol', color: '#3451d1', facts: [['Standard', 'Cisco'], ['Roles', 'active / standby']], text: 'The classic Cisco FHRP. Highest priority (default 100) becomes active.' },
      { k: 'VRRP', name: 'Virtual Router Redundancy Protocol', color: '#0e9f8e', facts: [['Standard', 'open'], ['Roles', 'master / backup']], text: 'The vendor-neutral version. Pick it in a mixed-vendor network. The VIP can even be a real router interface address.' },
      { k: 'GLBP', name: 'Gateway Load Balancing Protocol', color: '#d4890b', facts: [['Standard', 'Cisco'], ['Roles', 'AVG / AVF']], text: 'Answers ARP with different virtual MACs so hosts spread across several routers at once.' },
    ],
  },
  roas: {
    title: 'Subinterfaces: one physical link, many VLANs',
    views: [{ name: 'Router on a stick', vb: [720, 270], mobile: {"pos": {"r1": [180, 40], "sw": [180, 140], "pc": [80, 240], "srv": [280, 240]}}, nodes: [
      { id: 'r1', x: 360, y: 45, label: 'R1 Gi0/0', sub: 'subinterfaces .10 and .20', color: C.rt, w: 200, info: 'One physical port split into logical subinterfaces. <code>Gi0/0.10</code> uses <code>encapsulation dot1Q 10</code> and is the gateway 10.10.10.1; <code>Gi0/0.20</code> is 10.10.20.1 for VLAN 20.' },
      { id: 'sw', x: 360, y: 145, label: 'SW1', sub: 'Gi1/0/24 trunk', color: C.sw, info: 'The switch port facing the router is an 802.1Q trunk carrying VLANs 10 and 20.' },
      { id: 'pc', x: 170, y: 235, label: 'PC1', sub: 'VLAN 20', color: '#d4890b' },
      { id: 'srv', x: 550, y: 235, label: 'SRV1', sub: 'VLAN 10', color: '#8e4ec6' },
    ], edges: [['r1', 'sw', '802.1Q trunk'], ['sw', 'pc', 'access'], ['sw', 'srv', 'access']],
      flows: [{ name: 'PC1 to SRV1 (inter-VLAN)', path: ['pc', 'sw', 'r1', 'sw', 'srv'], steps: ['PC1 sends to its gateway 10.10.20.1.', 'SW1 tags the frame VLAN 20 on the trunk.', 'R1 receives it on Gi0/0.20, routes it, and sends it out Gi0/0.10.', 'SW1 receives it tagged VLAN 10 and removes the tag.', 'SRV1 receives it.'] }],
      caption: 'Each subinterface is the gateway for one VLAN. Traffic between VLANs goes up the trunk and back down. A layer 3 switch with SVIs (objective 2.2) does the same job faster.' }],
  },
  roascfg: { items: [['interface Gi0/0.20', 'create the subinterface'], ['encapsulation dot1Q 20', 'bind it to VLAN 20'], ['ip address 10.10.20.1 255.255.255.0', 'gateway for VLAN 20'], ['ip helper-address 10.10.10.10', 'relay DHCP to SRV1']] },
  which: {
    title: 'Quick check', items: [
      { q: 'Two routes to 10.1.1.0/24: OSPF (AD 110) and EIGRP (AD 90). Which is installed?', o: ['EIGRP', 'OSPF', 'Both, load shared'], a: 0, why: 'Same prefix, so the lower administrative distance wins.' },
      { q: 'Routes to 10.1.0.0/16 (static) and 10.1.1.0/24 (OSPF). A packet goes to 10.1.1.9.', o: ['The OSPF /24', 'The static /16', 'Default route'], a: 0, why: 'Longest prefix is checked before AD.' },
      { q: 'You need a backup route that only appears when the OSPF route fails.', o: ['Floating static with AD above 110', 'Static route with AD 1', 'A second OSPF process'], a: 0, why: 'Higher AD keeps it out of the table until the better route is gone.' },
      { q: 'Fifty users share one public IP. What is this?', o: ['PAT', 'Static NAT', 'Dynamic NAT'], a: 0, why: 'Many to one by port number.' },
      { q: 'Gateway redundancy in a network with Cisco and Juniper routers.', o: ['VRRP', 'HSRP', 'GLBP'], a: 0, why: 'VRRP is the open standard.' },
      { q: 'Which protocol connects your network to two ISPs and is used between autonomous systems?', o: ['BGP', 'OSPF', 'EIGRP'], a: 0, why: 'BGP is the exterior gateway protocol.' },
    ],
  },
};

export default {
  id: '2-1',
  minutes: 48,
  summary: 'How a router picks a path, the routing protocols that feed it, and the tricks that let many hosts share addresses and gateways.',
  data,
  sections: [
    { id: 'select', title: 'How a route is chosen', covers: [2], html: `
<p class="lede">Every packet is matched against the routing table in a fixed order. Learn the order, then prove it.</p>
<div data-w="keyfacts" data-d="order"></div>
<ul class="dense">
<li><b>Prefix:</b> a longer prefix means a smaller network, so the entry knows more about the destination.</li>
<li><b>Administrative distance (AD):</b> how far the router trusts the source. Lower is better.</li>
<li><b>Metric:</b> how one protocol rates its own paths. Each protocol has its own scale.</li></ul>
<div class="fig"><div class="bar"><b>What the router has learned (made-up)</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Source</th><th>Network</th><th>AD</th><th>Metric</th><th>Next hop</th></tr></thead><tbody>
<tr><td>Static</td><td data-l="Network">0.0.0.0/0</td><td data-l="AD">1</td><td data-l="Metric">0</td><td data-l="Next hop">203.0.113.1</td></tr>
<tr><td>OSPF</td><td data-l="Network">10.40.0.0/16</td><td data-l="AD">110</td><td data-l="Metric">20</td><td data-l="Next hop">10.255.0.2</td></tr>
<tr><td>Static</td><td data-l="Network">10.40.8.0/21</td><td data-l="AD">1</td><td data-l="Metric">0</td><td data-l="Next hop">10.255.0.6</td></tr>
<tr><td>OSPF</td><td data-l="Network">10.40.12.0/24</td><td data-l="AD">110</td><td data-l="Metric">30</td><td data-l="Next hop">10.255.0.2</td></tr>
<tr><td>EIGRP</td><td data-l="Network">10.40.12.0/24</td><td data-l="AD">90</td><td data-l="Metric">3072</td><td data-l="Next hop">10.255.0.6</td></tr>
</tbody></table></div></div>
<div data-w="worked" data-d="routework"></div>
<div data-w="routepick" data-d="rsel"></div>
<div data-w="matcher" data-d="adm"></div>` },
    { id: 'static', title: 'Static and dynamic routing', covers: [0, 1], html: `
<p class="lede">Static routes are typed by hand. Dynamic protocols learn and adapt. Most networks use both.</p>
<div data-w="compare" data-d="stat"></div>
<div data-w="ask" data-d="askFloat"></div>
<p><b>The three protocols differ in what a router knows:</b></p>
<ul class="dense">
<li><b>OSPF (link state):</b> the full map. Each router finds the best path itself.</li>
<li><b>EIGRP (distance vector):</b> what the neighbors say, like road signs.</li>
<li><b>BGP (path vector):</b> the list of organizations on the way. It can then choose by policy.</li></ul>
<div data-w="explorer" data-d="protos"></div>
<div data-w="ask" data-d="askCost"></div>
<details class="deep"><summary>Beyond the objective: OSPF areas, EIGRP successors, BGP path selection</summary><div><ul class="dense">
<li><b>OSPF areas.</b> Area 0 is the backbone and every other area must attach to it through an area border router (ABR).</li>
<li>Routes between areas are summarized, which keeps link-state databases small.</li>
<li><b>EIGRP.</b> The best path is the <i>successor</i>.</li>
<li>A backup that is guaranteed loop-free is the <i>feasible successor</i>, kept ready so failover needs no recalculation.</li></ul><p><b>BGP best path</b> (simplified Cisco order):</p><ol>
<li>Highest weight</li>
<li>Highest local preference</li>
<li>Locally originated</li>
<li>Shortest AS path</li>
<li>Lowest origin</li>
<li>Lowest MED</li>
<li>eBGP over iBGP</li>
<li>Lowest IGP metric to next hop</li></ol><p>Exam takeaway: BGP chooses by policy and AS path, not bandwidth.</p></div></details>` },
    { id: 'nat', title: 'NAT and PAT', covers: [3], html: `
<p class="lede">Private addresses cannot cross the Internet, so the edge router rewrites them on the way out and back.</p>
<ul class="dense">
<li><b>Going out:</b> the router changes the source, and writes the change in a table.</li>
<li><b>Coming back:</b> the reply goes to the public address. The table says which inside host gets it.</li></ul>
<div data-w="ladder" data-d="pat"></div>
<div data-w="ask" data-d="askNat"></div>
<div data-w="explorer" data-d="natypes"></div>
<p><b>To read the terms:</b> "inside" is your host, "outside" the other side. "Local" is the address used in your network, "global" the one on the Internet.</p>
<div data-w="keyfacts" data-d="natterms"></div>` },
    { id: 'fhrp', title: 'FHRP and virtual IPs', covers: [4, 5], html: `
<p class="lede">A default gateway is a single point of failure. FHRP puts a virtual IP in front of two routers. Trace a packet, then switch to "R1 fails".</p>
<div class="fig"><div class="bar"><b>The gateway router fails</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>What the PC does</th><th>Result</th></tr></thead><tbody>
<tr><td>One router</td><td>Sends to an address that is gone</td><td>No way out</td></tr>
<tr><td>Two routers, two addresses</td><td>Still sends to the first one</td><td>No way out, until someone changes the PC</td></tr>
<tr><td>Two routers, one virtual IP</td><td>Sends to the same address</td><td>The second router answers</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="fhrp"></div>
<div data-w="ask" data-d="askGw"></div>
<div data-w="explorer" data-d="fhrps"></div>
<div class="callout"><b>VIP elsewhere</b> A load balancer also answers on a virtual IP and spreads requests across servers behind it (objective 1.2). Same idea: clients target an address that no single box owns.</div>` },
    { id: 'sub', title: 'Subinterfaces', covers: [6], html: `
<p class="lede">One router port, one subinterface per VLAN. This is router on a stick, and it is how the lab network routes.</p>
<ul class="dense">
<li><b>Why?</b> Each VLAN needs a gateway, but a router has few ports.</li>
<li><b>How?</b> The cable is a trunk, so each frame carries its VLAN number (tag). The tag picks the subinterface.</li>
<li><b>The price:</b> traffic between VLANs crosses the same cable twice.</li></ul>
<div data-w="diagram" data-d="roas"></div>
<div data-w="keyfacts" data-d="roascfg"></div>
<div data-w="ask" data-d="askStick"></div>` },
    { id: 'live', title: 'See it on R1', covers: [0, 3, 6], html: `
<p class="lede">The lab router has a default route, PAT to the Internet, and two subinterfaces. Look for each one.</p>
<div data-w="term" data-dev="R1" data-cmds='["enable","show ip route","show ip interface brief","show ip nat translations","show running-config"]'></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Order of selection: longest prefix first, then administrative distance, then metric.',
    'Lower AD is more trusted. Connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120, iBGP 200.',
    'A floating static route has a deliberately high AD so it only installs when the primary route is gone.',
    'OSPF is link state with cost; EIGRP is advanced distance vector; BGP is path vector between autonomous systems.',
    'PAT = NAT overload = many to one. Static NAT is the one that allows inbound connections.',
    'HSRP and GLBP are Cisco; VRRP is the open standard. Only GLBP load balances within one group.',
    'Hosts use the virtual IP as their gateway, never the real router address.',
  ],
  cards: [
    ['Static route', 'Manually entered route. AD 1. No overhead, no automatic failover.'],
    ['Default route', '0.0.0.0/0. Used when nothing more specific matches.'],
    ['Floating static route', 'Static route with a higher AD that acts as a backup.'],
    ['Administrative distance', 'Trustworthiness of a route source. Lower wins when prefixes tie.'],
    ['Metric', 'Cost a single protocol uses to compare its own paths.'],
    ['Longest prefix match', 'The most specific route (largest /n) always wins first.'],
    ['OSPF', 'Link-state IGP. Cost metric, Dijkstra SPF, areas with area 0 backbone. AD 110.'],
    ['EIGRP', 'Cisco advanced distance-vector IGP. DUAL, bandwidth + delay. AD 90.'],
    ['BGP', 'Path-vector EGP between autonomous systems. TCP 179. AD 20 eBGP, 200 iBGP.'],
    ['Autonomous system (AS)', 'A network under one administrative policy, identified by an ASN.'],
    ['NAT', 'Rewrites IP addresses between private and public networks.'],
    ['PAT', 'Many inside hosts share one public IP, distinguished by port. Also NAT overload.'],
    ['Static NAT', 'Fixed one-to-one mapping. Allows inbound connections to an inside server.'],
    ['FHRP', 'First hop redundancy protocol: gives hosts a virtual gateway backed by multiple routers.'],
    ['HSRP', 'Cisco FHRP. Active and standby routers.'],
    ['VRRP', 'Open-standard FHRP. Master and backup routers.'],
    ['GLBP', 'Cisco FHRP that load balances across routers.'],
    ['Virtual IP (VIP)', 'An address shared by a group of devices rather than owned by one.'],
    ['Subinterface', 'Logical interface on a physical port, often one per VLAN (encapsulation dot1Q).'],
    ['Router on a stick', 'One router port trunked to a switch, routing between VLANs with subinterfaces.'],
  ],
  quiz: [
    { q: 'A router has routes to 10.0.0.0/8 via OSPF and 10.5.0.0/16 via a static route. Where does a packet to 10.5.1.1 go?', o: ['The static /16', 'The OSPF /8', 'Both, load balanced', 'It is dropped'], a: 0, why: 'Longest prefix wins before AD is considered.' },
    { q: 'Which administrative distance does an eBGP route have on a Cisco router?', o: ['20', '90', '110', '200'], a: 0, why: 'eBGP 20, iBGP 200.' },
    { q: 'Which routing protocol uses cost based on bandwidth and divides the network into areas?', o: ['OSPF', 'EIGRP', 'BGP', 'RIP'], a: 0, why: 'OSPF is link state with areas.' },
    { q: 'An administrator wants a backup path that is used only if the primary OSPF route fails. What should be configured?', o: ['A floating static route', 'A default route with AD 1', 'Route summarization', 'An SVI'], a: 0, why: 'A static route with AD higher than 110.' },
    { q: 'Which protocol is used to exchange routes between an enterprise and its two Internet providers?', o: ['BGP', 'OSPF', 'EIGRP', 'VRRP'], a: 0, why: 'BGP connects autonomous systems.' },
    { q: 'A company has 200 users and one public IP address. Which technology lets all users reach the Internet at once?', o: ['PAT', 'Static NAT', 'Dynamic NAT with one address', 'FHRP'], a: 0, why: 'PAT multiplexes by port.' },
    { q: 'A web server at 10.10.10.20 must be reachable from the Internet at 203.0.113.10. What is needed?', o: ['Static NAT', 'PAT only', 'A floating static route', 'An SVI'], a: 0, why: 'Static NAT (or port forwarding) creates the inbound mapping.' },
    { q: 'What do hosts use as their default gateway when an FHRP is configured?', o: ['The virtual IP', 'The active router\'s physical IP', 'The standby router\'s IP', 'The switch management IP'], a: 0, why: 'The VIP moves between routers.' },
    { q: 'Which FHRP is an open standard?', o: ['VRRP', 'HSRP', 'GLBP', 'CARP'], a: 0, why: 'VRRP is RFC 5798. CARP is open source but not on the exam.' },
    { q: 'Which command creates a subinterface tied to VLAN 30 on a Cisco router?', o: ['encapsulation dot1Q 30 under interface Gi0/0.30', 'switchport access vlan 30', 'vlan 30', 'ip helper-address 30'], a: 0, why: 'Subinterfaces use dot1Q encapsulation.' },
    { q: 'Two OSPF routes to the same /24 have costs 20 and 50. Which is used?', o: ['Cost 20', 'Cost 50', 'Both equally', 'Neither'], a: 0, why: 'Same prefix and AD, so lower metric wins.' },
    { q: 'Which statement about EIGRP is true?', o: ['It is an advanced distance-vector protocol using bandwidth and delay', 'It is a link-state protocol using cost', 'It routes between autonomous systems on the Internet', 'It has an AD of 110'], a: 0, why: 'EIGRP: DUAL, composite metric, AD 90.' },
  ],
};
