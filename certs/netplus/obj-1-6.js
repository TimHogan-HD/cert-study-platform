// Objective 1.6: topologies, architectures, and types.
const C = { core: '#c8333b', dist: '#d4890b', acc: '#0e9f8e', spine: '#8e4ec6', leaf: '#3451d1', srv: '#5b6475', site: '#3451d1', hub: '#c8333b' };
const ring = (n, cx, cy, r, pre, label, color, start = -90) => Array.from({ length: n }, (_, i) => { const a = (start + i * 360 / n) * Math.PI / 180; return { id: pre + i, x: Math.round(cx + r * Math.cos(a)), y: Math.round(cy + r * Math.sin(a)), label: label(i), color }; });
const row = (n, y, x0, x1, pre, label, color, info) => Array.from({ length: n }, (_, i) => ({ id: pre + i, x: Math.round(n === 1 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / (n - 1)), y, label: label(i), color, info }));
const all = (a, b) => a.flatMap(x => b.map(y => [x.id, y.id]));

const meshN = ring(5, 360, 160, 120, 'm', i => 'Site ' + 'ABCDE'[i], C.site);
const fullMesh = meshN.flatMap((a, i) => meshN.slice(i + 1).map(b => [a.id, b.id]));
const starSw = { id: 'sw', x: 360, y: 160, label: 'Switch', color: '#0e9f8e', info: 'The central device. If it fails, everything on it is down.' };
const starN = ring(6, 360, 160, 120, 's', i => 'PC' + (i + 1), C.srv);
const hub = { id: 'hq', x: 360, y: 160, label: 'HQ (hub)', color: C.hub, info: 'All spoke traffic passes through the hub, even branch to branch.' };
const spokes = ring(5, 360, 160, 125, 'b', i => 'Branch ' + (i + 1), C.site);

const tCore = row(2, 50, 260, 460, 'c', i => 'Core ' + (i + 1), C.core, 'Core: fast, redundant transport between distribution blocks and to the WAN or data center. No heavy policy here.');
const tDist = row(4, 160, 110, 610, 'd', i => 'Dist ' + (i + 1), C.dist, 'Distribution: routing between VLANs, policy, ACLs, and aggregation of access switches. Usually a redundant pair per building.');
const tAcc = row(6, 270, 60, 660, 'a', i => 'Access ' + (i + 1), C.acc, 'Access: where users, phones, and APs plug in. Port security, PoE, VLAN assignment.');
const tPc = [{ id: 'pa', x: 60, y: 340, label: 'PC A', color: C.srv, info: 'A user\'s PC in the first building.' }, { id: 'pb', x: 540, y: 340, label: 'PC B', color: C.srv, info: 'A user\'s PC in the other building.' }];
const tEdges = [['pa', 'a0'], ['pb', 'a4'], ...all(tCore, tDist), ['c0', 'c1'], ['d0', 'a0'], ['d0', 'a1'], ['d0', 'a2'], ['d1', 'a0'], ['d1', 'a1'], ['d1', 'a2'], ['d2', 'a3'], ['d2', 'a4'], ['d2', 'a5'], ['d3', 'a3'], ['d3', 'a4'], ['d3', 'a5']];
const cCore = row(2, 70, 260, 460, 'cc', i => 'Core/Dist ' + (i + 1), C.core, 'Collapsed core: one pair of switches does both core and distribution jobs. Fewer devices and lower cost for a small or mid-size site.');
const cAcc = row(5, 230, 80, 640, 'ca', i => 'Access ' + (i + 1), C.acc, 'Access switches uplink straight to the collapsed core.');
const sp = row(2, 60, 230, 490, 'sp', i => 'Spine ' + (i + 1), C.spine, 'Spine: connects only to leaves, never to servers or other spines.');
const lf = row(4, 190, 90, 630, 'lf', i => 'Leaf ' + (i + 1), C.leaf, 'Leaf (top of rack): every leaf connects to every spine. Servers connect only to leaves.');
const sv = row(4, 290, 90, 630, 'sv', i => 'Servers ' + (i + 1), C.srv);
const internet = { id: 'inet', x: 360, y: -10, label: 'Internet / WAN', color: '#5b6475' };

const data = {
  start: {
    problem: 'Six offices each have one link, to headquarters. One morning the router there fails. All six are cut off, also from each other. Would more links have helped, and what would they cost?',
    idea: 'Every layout trades the <b>price of more links</b> against <b>what still works after a failure</b>. Ask two questions about any design:',
    points: ['What stops if this one device or link fails?', 'Between which places does most traffic flow, and how many devices does it pass?'],
    know: ['Tell the topologies apart, and say what each one risks', 'Count the links of a full mesh', 'Explain what each layer of a campus network does', 'Say why data centers use spine and leaf', 'Tell north-south from east-west traffic'],
  },
  askMesh: {
    q: 'A full mesh has 10 sites. You add one more. How many <b>new</b> links do you need?',
    o: [
      ['1', false, 'That is enough in a star. What does a full mesh ask of each site?'],
      ['10', true, 'The new site links to each of the 10 others. So every site you add costs more than the last. The total goes from 45 to 55.'],
      ['11', false, 'Eleven is the number of sites now. Does a site need a link to itself?'],
      ['45', false, 'That is what the ten sites already have. Count only what the new site adds.'],
    ],
  },
  askHub: {
    q: 'Two branches are 20 km apart. Headquarters is 1,500 km away. The WAN is hub and spoke. Calls between the two branches have a delay. Why?',
    o: [
      ['The hub drops part of the traffic', false, 'Lost packets cause gaps, not a constant delay. Follow one packet: which places does it pass?'],
      ['The two branches are too close to each other', false, 'Distance between them would not hurt. But is that the way the packets take?'],
      ['Each packet goes to headquarters first', true, 'So it travels about 3,000 km, not 20. One direct link between the two would help. That makes it a partial mesh.'],
    ],
  },
  topowork: {
    title: 'Plan the links for ten sites', q: 'Two data centers and eight shops need a WAN. No single failure may close a shop. (A made-up case.)',
    rows: [
      ['Someone proposes a full mesh.', '10 x 9 / 2 = 45 links. But do shops talk to each other? No.', 'No full mesh.'],
      ['Shops use systems in the data centers.', 'One link per shop is cheapest. But if that link or that data center fails, the shop closes.', 'Two links per shop, one to each data center: 16.'],
      ['The data centers copy data to each other all night.', 'Through a shop? That would fill the small shop links.', 'One point-to-point link between them.'],
      ['17 links in total, not 45.', 'Two hubs, eight spokes, and a point-to-point link. That is a mix.', 'The design is a <b>hybrid</b>.'],
    ],
    end: 'start with who talks to whom. Add a link only for traffic, or for a failure you must survive.',
  },
  askCollapsed: {
    q: 'A company has one building and a collapsed core. It grows to six buildings. What becomes a problem first?',
    o: [
      ['The access switches of all six buildings need links to the same two switches', true, 'That takes many long cables and core ports. With a distribution pair in each building, only that pair connects to the core.'],
      ['A collapsed core cannot route between VLANs', false, 'It does the work of both layers, routing too. What grows with every building?'],
      ['Users can no longer plug in', false, 'Users still use the access layer, as before. Look at the links above it.'],
    ],
  },
  askSpine: {
    q: 'In a spine and leaf network, the links between leaves and spines are full. What gives <b>every</b> leaf more bandwidth?',
    o: [
      ['A cable between the two busiest leaves', false, 'That helps one pair, and paths are no longer equally long. What would every leaf get?'],
      ['A cable between the spines', false, 'Traffic goes leaf, spine, leaf. Does it ever pass from spine to spine?'],
      ['Moving the busiest servers onto a spine', false, 'Servers connect only to leaves. Then every path stays the same length. What else can grow?'],
      ['One more spine, linked to every leaf', true, 'Each leaf gets one more path of the same length. ECMP (equal-cost multipath) spreads the traffic over all of them.'],
    ],
  },
  recall: { id: 'n16', items: [
    ['What is the weak point of a star, and why use it anyway?', 'The central device: if it fails, all fail. But a broken cable cuts off only one node, and adding a node takes one cable.'],
    ['How many links does a full mesh of 8 sites need, and why?', '8 x 7 / 2 = 28. Each site links to 7 others. Divide by 2, because each link is counted at both ends.'],
    ['Why does a campus keep the core free of access rules?', 'The core only moves traffic fast between buildings. Rules such as ACLs, and routing between VLANs, belong to the distribution layer.'],
    ['Why do data centers like spine and leaf?', ['Most traffic runs between servers (east-west).', 'Every path is leaf, spine, leaf, so the delay is predictable.', 'More spines give more bandwidth.']],
    ['A user opens a web page. Name one north-south and one east-west flow.', 'North-south: from the user to the web server. East-west: from the web server to its database, inside the data center.'],
  ] },
  topo: {
    title: 'Topologies',
    views: [
      { name: 'Star', vb: [720, 320], nodes: [starSw, ...starN], edges: starN.map(n => ['sw', n.id]), flows: [{ name: 'PC1 to PC4', path: ['s0', 'sw', 's3'], steps: ['PC1 sends.', 'Everything goes through the central switch.', 'PC4 receives.'] }], caption: '<b>Star:</b> every node connects to one central device. The standard for LANs. Easy to add nodes; the center is a single point of failure.' },
      { name: 'Full mesh', vb: [720, 320], nodes: meshN, edges: fullMesh, flows: [{ name: 'A to D', path: ['m0', 'm3'], steps: ['Site A sends.', 'Direct link to D. No transit hops.'] }], caption: '<b>Full mesh:</b> every node links to every other. Links = n(n-1)/2, so 5 sites need 10. Maximum redundancy, high cost. <b>Partial mesh</b> links only the important pairs.' },
      { name: 'Hub and spoke', vb: [720, 320], nodes: [hub, ...spokes], edges: spokes.map(n => ['hq', n.id]), flows: [{ name: 'Branch 1 to Branch 3', color: '#d4890b', path: ['b0', 'hq', 'b2'], steps: ['Branch 1 sends.', 'Traffic must cross the hub.', 'Branch 3 receives, with extra latency.'] }], caption: '<b>Hub and spoke:</b> the WAN version of a star. Cheap and simple; spoke-to-spoke traffic hairpins through the hub.' },
      { name: 'Point to point', vb: [720, 200], nodes: [{ id: 'x', x: 150, y: 100, label: 'Site A router', color: C.site }, { id: 'y', x: 570, y: 100, label: 'Site B router', color: C.site }], edges: [['x', 'y', 'dedicated link']], caption: '<b>Point to point:</b> one link between exactly two endpoints, such as a leased line, a fiber run between buildings, or a wireless bridge.' },
      { name: 'Hybrid', vb: [720, 320], nodes: [{ id: 'h0', x: 200, y: 70, label: 'HQ', color: C.hub }, { id: 'h1', x: 520, y: 70, label: 'DR site', color: C.hub }, { id: 'h2', x: 360, y: 150, label: 'Data center', color: C.hub }, { id: 'b0', x: 120, y: 260, label: 'Branch 1', color: C.site }, { id: 'b1', x: 280, y: 260, label: 'Branch 2', color: C.site }, { id: 'b2', x: 440, y: 260, label: 'Branch 3', color: C.site }, { id: 'b3', x: 600, y: 260, label: 'Branch 4', color: C.site }], edges: [['h0', 'h1'], ['h0', 'h2'], ['h1', 'h2'], ['b0', 'h0'], ['b1', 'h0'], ['b2', 'h1'], ['b3', 'h1']], caption: '<b>Hybrid:</b> a mix. Here the main sites form a full mesh and branches hang off them hub-and-spoke. Most real networks are hybrids.' },
    ],
  },
  arch: {
    title: 'Architectures',
    views: [
      { name: 'Three-tier', vb: [720, 370], mobile: {"pos": {"c0": [46, 210], "c1": [46, 310], "d0": [156, 100], "d1": [156, 200], "d2": [156, 320], "d3": [156, 420], "pa": [262, 18], "a0": [262, 70], "a1": [262, 150], "a2": [262, 230], "a3": [262, 285], "a4": [262, 365], "pb": [284, 411], "a5": [262, 457]}}, nodes: [...tCore, ...tDist, ...tAcc, ...tPc], edges: tEdges, flows: [{ name: 'User to user in another building', path: ['pa', 'a0', 'd0', 'c0', 'd2', 'a4', 'pb'], steps: ['PC A sends.', 'Its access switch takes it in.', 'Up to distribution, which routes between VLANs.', 'Across the core.', 'Down to the other building\'s distribution.', 'Out its access switch.', 'PC B receives it.'] }], caption: '<b>Three-tier hierarchical:</b> core, distribution, access. Scales a large campus by building. Click a layer.' },
      { name: 'Collapsed core', vb: [720, 290], mobile: {"pos": {"cc0": [60, 96], "cc1": [60, 228], "ca0": [260, 30], "ca1": [260, 96], "ca2": [260, 162], "ca3": [260, 228], "ca4": [260, 294]}}, nodes: [...cCore, ...cAcc], edges: [...all(cCore, cAcc), ['cc0', 'cc1']], caption: '<b>Collapsed core:</b> two tiers. Core and distribution merge into one redundant pair. Typical for a single building or mid-size site.' },
      { name: 'Spine and leaf', vb: [720, 320], mobile: {"pos": {"inet": [163, 20], "sp0": [90, 96], "sp1": [236, 96], "lf0": [42, 206], "lf1": [122, 206], "lf2": [204, 206], "lf3": [284, 206], "sv0": [52, 280], "sv1": [122, 330], "sv2": [204, 280], "sv3": [274, 330]}}, nodes: [internet, ...sp, ...lf, ...sv], edges: [['inet', 'sp0'], ['inet', 'sp1'], ...all(sp, lf), ...lf.map((l, i) => [l.id, sv[i].id])], flows: [
        { name: 'East-west: server to server', color: '#0e9f8e', path: ['sv0', 'lf0', 'sp1', 'lf3', 'sv3'], steps: ['Servers 1 talk to Servers 4: traffic stays inside the data center.', 'Leaf 1.', 'Any spine (ECMP spreads flows across all of them).', 'Leaf 4.', 'Arrives. Always exactly leaf, spine, leaf: predictable latency.'] },
        { name: 'North-south: user to app', color: '#d4890b', path: ['inet', 'sp0', 'lf1', 'sv1'], steps: ['A request enters from outside the data center.', 'Spine (via border leaf or edge routers in real designs).', 'Leaf 2.', 'Servers 2 answer.'] },
      ], caption: '<b>Spine and leaf:</b> every leaf connects to every spine. Any server is two hops from any other, and adding a spine adds bandwidth. Built for east-west traffic.' },
    ],
  },
  flows: { items: [['North-south', 'in and out of the data center (clients, Internet)'], ['East-west', 'between servers inside it (microservices, storage, vMotion)']] },
  meshcalc: { items: [['Full mesh links', 'n(n-1)/2'], ['5 nodes', '10 links'], ['10 nodes', '45 links']] },
  which: {
    title: 'Name the design', items: [
      { q: 'A data center where most traffic is between virtual machines needs consistent latency between any two servers.', o: ['Spine and leaf', 'Three-tier', 'Hub and spoke'], a: 0, why: 'Leaf, spine, leaf: every path is the same length.' },
      { q: 'A small company has one building and wants to save on switch count.', o: ['Collapsed core', 'Three-tier', 'Full mesh'], a: 0, why: 'Collapsed core merges core and distribution.' },
      { q: 'Twelve branch offices connect only to headquarters.', o: ['Hub and spoke', 'Full mesh', 'Point to point'], a: 0, why: 'One central site, many spokes.' },
      { q: 'Four critical data centers must each survive the loss of any link.', o: ['Full mesh', 'Star', 'Hub and spoke'], a: 0, why: 'Every site links directly to every other.' },
      { q: 'Two buildings across a parking lot are joined by a single fiber run.', o: ['Point to point', 'Hybrid', 'Mesh'], a: 0, why: 'Exactly two endpoints, one link.' },
      { q: 'Backups copying between storage arrays inside one data center.', o: ['East-west', 'North-south'], a: 0, why: 'Server to server inside the data center.' },
      { q: 'Customers on the Internet reaching a web app hosted in the data center.', o: ['North-south', 'East-west'], a: 0, why: 'Traffic crossing the data center boundary.' },
      { q: 'Which layer of a three-tier design handles inter-VLAN routing and ACL policy?', o: ['Distribution', 'Core', 'Access'], a: 0, why: 'The core should stay fast and simple; distribution applies policy.' },
    ],
  },
};

export default {
  id: '1-6',
  minutes: 31,
  summary: 'How networks are laid out, from LAN and WAN topologies to campus and data center architectures and the direction traffic flows.',
  data,
  sections: [
    { id: 'topo', title: 'Topologies', covers: [0], html: `
<p class="lede">Switch views, click devices, and trace traffic to see the trade-off each layout makes.</p>
<div data-w="diagram" data-d="topo"></div>
<div class="fig"><div class="bar"><b>The same five sites, linked two ways</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Hub and spoke</th><th>Full mesh</th></tr></thead><tbody>
<tr><td>Links</td><td>4</td><td>10</td></tr>
<tr><td>Branch to branch</td><td>Through the hub</td><td>Direct</td></tr>
<tr><td>The hub or a site fails</td><td>Hub: all are cut off</td><td>The other sites still reach each other</td></tr>
<tr><td>A sixth site needs</td><td>1 new link</td><td>5 new links</td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askHub"></div>
<ul class="dense">
<li><b>Why n(n-1)/2?</b> Each of the n sites links to all the others: n-1.</li>
<li><b>Why divide by 2?</b> The link from A to B is also the link from B to A.</li></ul>
<div data-w="keyfacts" data-d="meshcalc"></div>
<div data-w="ask" data-d="askMesh"></div>
<div data-w="worked" data-d="topowork"></div>` },
    { id: 'arch', title: 'Campus and data center architectures', covers: [1, 2, 3, 4], html: `
<p class="lede">A large network is built in layers. Each layer has one job, so it can grow without changing the others.</p>
<div class="fig"><div class="bar"><b>One job for each layer</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Layer</th><th>Its job</th><th>A new building adds</th></tr></thead><tbody>
<tr><td>Access</td><td data-l="Its job">Users, phones, and APs plug in</td><td data-l="A new building adds">Its own access switches</td></tr>
<tr><td>Distribution</td><td data-l="Its job">Collects the access switches, routes between VLANs, applies rules</td><td data-l="A new building adds">Its own pair</td></tr>
<tr><td>Core</td><td data-l="Its job">Moves traffic fast between buildings</td><td data-l="A new building adds">Only links to it</td></tr>
</tbody></table></div></div>
<p><b>A data center is different:</b> servers talk mostly to each other. They plug into <b>leaf</b> switches. <b>Spine</b> switches join the leaves, so every path is equally short.</p>
<div data-w="diagram" data-d="arch"></div>
<div data-w="ask" data-d="askCollapsed"></div>
<div class="fig"><div class="bar"><b>Three architectures</b></div><div class="scroll"><table class="t stk"><thead><tr><th></th><th>Levels</th><th>Best for</th><th>Grows by</th></tr></thead><tbody>
<tr><td>Three-tier</td><td data-l="Levels">3</td><td data-l="Best for">A campus with many buildings</td><td data-l="Grows by">Adding a building block</td></tr>
<tr><td>Collapsed core</td><td data-l="Levels">2</td><td data-l="Best for">One building or a mid-size site</td><td data-l="Grows by">Adding access switches</td></tr>
<tr><td>Spine and leaf</td><td data-l="Levels">2</td><td data-l="Best for">A data center with much east-west traffic</td><td data-l="Grows by">A leaf for more servers, a spine for more bandwidth</td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askSpine"></div>
<p><b>Traffic has a direction.</b> One request from a user can cause many between servers.</p>
<div data-w="keyfacts" data-d="flows"></div>
<div class="callout trap"><b>Exam trap</b> In spine and leaf, servers never connect to spines and spines never connect to each other.</div>` },
    { id: 'check', title: 'Check yourself', covers: [], html: `<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Full mesh link count is n(n-1)/2.',
    'Hub and spoke sends spoke-to-spoke traffic through the hub.',
    'Spine and leaf: every leaf to every spine; servers only on leaves; no spine-to-spine links.',
    'Three tiers: core (fast transport), distribution (policy, inter-VLAN routing), access (endpoints).',
    'Collapsed core merges core and distribution.',
    'East-west = inside the data center. North-south = in and out.',
  ],
  cards: [
    ['Star topology', 'All nodes connect to a central device. Central point of failure.'],
    ['Full mesh', 'Every node connects to every other. n(n-1)/2 links.'],
    ['Partial mesh', 'Only some nodes have direct links. Balances cost and redundancy.'],
    ['Hub and spoke', 'Branches connect only to a central hub. Spoke-to-spoke goes through the hub.'],
    ['Point to point', 'A single link between exactly two endpoints.'],
    ['Hybrid topology', 'A combination of two or more topologies.'],
    ['Three-tier hierarchy', 'Core, distribution, access.'],
    ['Core layer', 'High-speed, redundant backbone. Minimal policy.'],
    ['Distribution layer', 'Aggregates access switches; inter-VLAN routing, ACLs, policy.'],
    ['Access layer', 'Where endpoints connect: PoE, port security, VLAN assignment.'],
    ['Collapsed core', 'Core and distribution combined into one layer. Two-tier.'],
    ['Spine and leaf', 'Two-tier data center fabric. Every leaf links to every spine.'],
    ['Leaf switch', 'Top-of-rack switch that servers connect to.'],
    ['North-south traffic', 'Traffic entering or leaving the data center.'],
    ['East-west traffic', 'Traffic between servers inside the data center.'],
  ],
  quiz: [
    { q: 'How many links are needed for a full mesh of 6 sites?', o: ['6', '12', '15', '30'], a: 2, why: '6 x 5 / 2 = 15.' },
    { q: 'Which architecture is designed so that any server is the same number of hops from any other server?', o: ['Three-tier', 'Spine and leaf', 'Collapsed core', 'Hub and spoke'], a: 1, why: 'Leaf to spine to leaf, always.' },
    { q: 'At which layer of the three-tier model do end-user devices connect?', o: ['Core', 'Distribution', 'Access', 'Spine'], a: 2, why: 'The access layer.' },
    { q: 'A company merges the core and distribution layers to reduce cost. What is this design?', o: ['Collapsed core', 'Spine and leaf', 'Partial mesh', 'Point to point'], a: 0, why: 'That is a collapsed core.' },
    { q: 'Traffic between two virtual machines in the same data center is described as:', o: ['North-south', 'East-west', 'Hub and spoke', 'Point to multipoint'], a: 1, why: 'Server-to-server traffic inside the data center is east-west.' },
    { q: 'A WAN connects all branches to one central office, and branch-to-branch traffic has high latency. Which topology is in use?', o: ['Full mesh', 'Hub and spoke', 'Point to point', 'Ring'], a: 1, why: 'Spoke-to-spoke traffic hairpins through the hub.' },
    { q: 'In a spine and leaf design, what connects to the spine switches?', o: ['Servers', 'Other spines', 'Leaf switches', 'Access points'], a: 2, why: 'Spines connect only to leaves (and upstream border devices).' },
    { q: 'Which is a disadvantage of a star topology?', o: ['Difficult to add nodes', 'Central device is a single point of failure', 'Requires n(n-1)/2 links', 'Cannot use switches'], a: 1, why: 'If the central switch fails, all nodes lose connectivity.' },
    { q: 'Which layer typically performs inter-VLAN routing and enforces ACL policy in a three-tier design?', o: ['Access', 'Distribution', 'Core', 'Physical'], a: 1, why: 'Distribution applies policy; core stays fast.' },
  ],
};
