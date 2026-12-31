// Lesson 3.2a: zones, device placement, attack surface, diversity, and failure modes. The maps to fill in are in fig-3-2a.js.
const C = { out: '#c8333b', dmz: '#d4890b', staff: '#3451d1', srv: '#0e9f8e', bak: '#1a7f4b', mgt: '#8e4ec6', guest: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A cheap camera in the store room still has its factory password. An attacker takes it over, and ten minutes later opens the payroll files. Why could a camera reach payroll at all?',
    idea: 'Assume that something will be taken over. Then place everything so that the damage stays in one small area. Two questions decide each place:',
    points: ['<b>For a system:</b> who must reach it, and what must it reach?', '<b>For a security device:</b> what must it see, or stop?', '<b>For both:</b> what happens when it breaks?'],
    know: ['Sort systems into security zones and give the reason', 'Place a firewall, IPS, IDS, WAF, and jump server on a network map', 'Tell attack surface, attack vector, and vulnerability apart', 'Explain why two different firewalls can beat two equal ones', 'Choose fail-open or fail-closed for a given case'],
  },
  askVlan: {
    q: 'Birchline puts the cameras in their own VLAN. The router passes all traffic between the VLANs, without rules. A camera is taken over. What has the company <b>gained</b>?',
    o: [
      ['The cameras can no longer reach the servers', false, 'The router still passes everything on. What would have to check the traffic?'],
      ['Almost nothing, because no rule stands between the areas', true, 'A VLAN only separates. A <b>zone</b> also needs a control point with rules on every way in and out.'],
      ['The attacker can no longer see the cameras', false, 'The attacker is already in one. Where can they go from there?'],
      ['The camera traffic is now encrypted', false, 'A VLAN is a tag on the traffic, not a lock. What decides whether a packet may leave it?'],
    ],
  },
  flow: {
    title: 'The web server is taken over. How far does the attacker get?',
    intro: 'WEB-01 stands in the screened subnet. fw01 allows exactly one way from there to the inside: to the shop database.',
    vb: [700, 260],
    nodes: [
      { id: 'atk', x: 90, y: 165, label: 'Attacker', sub: '203.0.113.44' }, { id: 'fw', x: 330, y: 165, label: 'fw01', sub: 'between all zones' }, { id: 'web', x: 330, y: 36, label: 'WEB-01', sub: '172.16.50.10' },
      { id: 'db', x: 590, y: 100, label: 'DB-01', sub: '10.20.1.30' }, { id: 'fs', x: 590, y: 222, label: 'FS-01', sub: '10.20.1.21' },
    ],
    edges: [['atk', 'fw'], ['fw', 'web'], ['fw', 'db'], ['fw', 'fs']],
    mobile: { vb: [330, 340], pos: { atk: [70, 40], web: [258, 40], fw: [165, 168], db: [70, 298], fs: [258, 298] } },
    steps: [
      { ph: 'Way in', color: C.dmz, path: ['atk', 'fw', 'web'], l: 'Web request', t: 'Port 443 to WEB-01 is open for everybody. It has to be, because customers use it too.' },
      { ph: 'Way in', color: C.dmz, path: ['web', 'fw', 'atk'], l: 'Reply', t: 'The request used a hole in the shop software. The reply tells the attacker that it worked.', subs: { web: '!taken over' } },
      { ph: 'The one open way', color: C.mgt, path: ['web', 'fw', 'db'], l: 'Query', t: 'The shop needs its database, so this way is open. The attacker can use it too.' },
      { ph: 'The one open way', color: C.mgt, path: ['db', 'fw', 'web'], l: 'Orders', t: 'The answer comes back. Zones make the damage smaller. They do not make it zero.' },
      { ph: 'Everything else', color: C.out, path: ['web', 'fw'], l: 'File share?', t: 'WEB-01 tries the file server. No rule allows that, so fw01 drops the packet and logs it. <b>Nothing comes back</b>, and the log line is your alarm.' },
    ],
  },
  example: {
    title: 'A food company with one flat network', q: 'At Harbor Foods, every device sits in one network. An attacker used a camera to reach the file server. This case is made up.',
    rows: [
      ['Cameras, laptops, file server, and packing machines share one network.', 'Any taken-over device reaches all others. A firewall at the internet never sees this traffic.', 'Make zones: cameras, staff, servers, machines. Put an <b>internal firewall</b> between them.'],
      ['Cameras only have to send pictures to one recorder.', 'Ask what it <b>must</b> reach, not what it might. That is one address, not the whole server zone.', 'One rule: cameras to the recorder. Everything else is denied.'],
      ['The customer database stands in the screened subnet, beside the web server.', 'Only the web server talks to it. In that zone, it is one step from the internet for no reason.', 'Move it to the server zone. Allow only the web server to reach it.'],
      ['A new IPS is planned for the packing line.', 'Inline, it can block attacks. But if it fails, it can also stop the line.', 'Decide <b>now</b> what it does when it breaks. More on that below.'],
    ],
    end: 'ask what each thing must reach, allow only that, and put the control where the traffic really passes.',
  },
  askIds: {
    q: 'A sensor gets a <b>copy</b> of the traffic from a mirror port on the switch. It recognizes an attack on FS-01. Why can it not stop the attack?',
    o: [
      ['Its list of attacks is out of date', false, 'It did recognize the attack, so the list is fine. Where is the real packet at that moment?'],
      ['The real packet does not pass through it', true, 'It sees only a copy, and the original is already on its way. To block, a device must stand <b>in</b> the path, and then it can also break the path.'],
      ['A mirror port is too slow', false, 'Speed is not the point. Think about whether the traffic has to go through the sensor.'],
      ['It may only watch traffic from the internet', false, 'A mirror port can copy inside traffic too. What does the sensor hold in its hands: the packet, or a copy?'],
    ],
  },
  maps: {
    title: 'Place it on the map', end: 'Birchline Books is made up. Real networks differ, but the two questions stay the same.',
    maps: [
      { id: '32a-zones', t: 'Systems', q: 'Put each system into the zone whose rule fits it.', vb: [700, 316],
        zones: [{ x: 240, y: 6, w: 220, h: 98, l: 'Screened subnet', c: C.dmz }, { x: 474, y: 6, w: 220, h: 98, l: 'Guests and devices', c: C.guest }, { x: 6, y: 210, w: 163, h: 98, l: 'Staff', c: C.staff }, { x: 181, y: 210, w: 163, h: 98, l: 'Servers', c: C.srv }, { x: 356, y: 210, w: 163, h: 98, l: 'Backup', c: C.bak }, { x: 531, y: 210, w: 163, h: 98, l: 'Management', c: C.mgt }],
        nodes: [{ id: 'net', x: 115, y: 56, w: 160, l: 'Internet', s: 'untrusted' }, { id: 'fw', x: 350, y: 157, w: 688, l: 'fw01', s: 'every way between two zones passes here' }],
        slots: [
          { id: 'A', x: 350, y: 68, need: 'The internet may open port 443 here. From here, one single way leads inside.' },
          { id: 'B', x: 584, y: 68, need: 'Internet only, no way to any other zone. For things the company does not control well.' },
          { id: 'C', x: 87, y: 272, need: 'Used by people. May reach the file share, the web, and mail. Nobody outside may start a connection to here.' },
          { id: 'D', x: 262, y: 272, need: 'Only named sources may enter. Holds the data behind the shop, and nobody works here directly.' },
          { id: 'E', x: 437, y: 272, need: 'Nobody may enter from Staff or Servers. This system fetches the data itself, so ransomware elsewhere can\'t reach it.' },
          { id: 'F', x: 612, y: 272, need: 'The controls of the network itself. Administrators come in through one logged way only.' },
        ],
        edges: [['net', 'fw', 'v'], ['A', 'fw', 'v'], ['B', 'fw', 'v'], ['C', 'fw', 'v'], ['D', 'fw', 'v'], ['E', 'fw', 'v'], ['F', 'fw', 'v']],
        mobile: { vb: [330, 446], zones: [[2, 66, 152, 96], [176, 66, 152, 96], [2, 230, 152, 96], [176, 230, 152, 96], [2, 340, 152, 96], [176, 340, 152, 96]], pos: { net: [165, 27, 326], fw: [165, 196, 326], A: [78, 126], B: [252, 126], C: [78, 290], D: [252, 290], E: [78, 400], F: [252, 400] } },
        items: [['lap', 'Dana\'s laptop'], ['bk', 'Backup server'], ['cam', 'Cameras'], ['db', 'Shop database'], ['adm', 'Switch admin'], ['web', 'Shop website']],
        want: { A: 'web', B: 'cam', C: 'lap', D: 'db', E: 'bk', F: 'adm' },
        why: {
          web: 'Customers on the internet must reach the shop. Which zone lets them in, without opening the inside?',
          'A|db': 'Only the shop software talks to the database, never a customer. Here it would be one step from the internet.',
          db: 'The database serves the shop and nobody else. Which zone lets in only named sources?',
          cam: 'Cameras are rarely updated and often have weak passwords. Which zone has no way to the others?',
          lap: 'A person works on it, with mail and web. Which zone is made for that?',
          'D|bk': 'Then whoever breaks into the servers finds the backup beside them. A backup must survive the loss of what it protects.',
          bk: 'Ransomware looks for backups first. Which zone lets nobody in from Staff or Servers?',
          'C|adm': 'Then every staff laptop could try to sign in to the switches, and so could malware on it.',
          adm: 'Whoever controls the switches controls the network. Which zone has a single, logged way in?',
        },
        note: 'Each system can reach what it needs, and little else. A taken-over camera now finds only the internet.' },
      { id: '32a-dev', t: 'Security devices', q: 'Put each device where it can see or stop what it should. One device is left over.', vb: [740, 312],
        zones: [{ x: 135, y: 106, w: 140, h: 196, l: 'Screened subnet', c: C.dmz }, { x: 283, y: 212, w: 134, h: 90, l: 'Server zone', c: C.srv }, { x: 431, y: 212, w: 134, h: 90, l: 'Management', c: C.mgt }],
        nodes: [{ id: 'net', x: 62, y: 42, w: 104, l: 'Internet' }, { id: 'sw', x: 535, y: 42, w: 136, l: 'Core switch', s: 'staff laptops' }, { id: 'web', x: 205, y: 270, w: 118, l: 'WEB-01', s: 'shop' }, { id: 'srv', x: 350, y: 270, w: 118, l: 'Servers', s: 'files, database' }, { id: 'adm', x: 498, y: 270, w: 118, l: 'Admin ports', s: 'fw01, switches' }],
        slots: [
          { id: 'A', x: 205, y: 42, need: 'Decides which traffic from the internet may enter at all. Everything else is denied.' },
          { id: 'B', x: 370, y: 42, need: 'Reads the traffic that was let in, and <b>drops</b> known attacks on the way.' },
          { id: 'C', x: 350, y: 160, need: 'Stops a taken-over laptop from moving on to the servers.' },
          { id: 'D', x: 660, y: 160, need: 'Gets a copy of the inside traffic from the switch (dashed line). Raises an alarm, and can never cause an outage.' },
          { id: 'E', x: 205, y: 166, need: 'Understands web requests, and stops an SQL injection before it reaches the shop.' },
          { id: 'F', x: 498, y: 160, need: 'The only computer from which administrators may reach the admin ports. Every session is logged.' },
        ],
        edges: [['net', 'A'], ['A', 'B'], ['B', 'sw'], ['A', 'E'], ['E', 'web'], ['sw', 'C'], ['C', 'srv'], ['sw', 'F'], ['F', 'adm'], ['sw', 'D', 'copy']],
        mobile: { vb: [330, 482], zones: [[172, 48, 156, 176], [4, 384, 152, 90], [174, 384, 152, 90]], pos: { net: [80, 26], A: [80, 108], E: [250, 108], web: [250, 190], B: [80, 190], sw: [80, 268], D: [262, 268], C: [80, 346], F: [250, 346], srv: [80, 442], adm: [250, 442] } },
        items: [['ids', 'IDS sensor'], ['jump', 'Jump server'], ['edge', 'Edge firewall'], ['lb', 'Load balancer'], ['waf', 'WAF'], ['int', 'Inner firewall'], ['ips', 'IPS']],
        want: { A: 'edge', B: 'ips', C: 'int', D: 'ids', E: 'waf', F: 'jump' },
        why: {
          lb: 'It spreads visitors over several servers. The shop has only one, so there is nothing to spread yet.',
          'A|ips': 'In front of the firewall, it would have to read all the noise of the internet. What should sort that out first?',
          edge: 'It filters between the internet and everything else. Where does all outside traffic pass first?',
          'B|ids': 'An IDS only raises an alarm. The text for this place says <b>drops</b>.',
          ids: 'It works with a copy of the traffic. Which place has the dashed line?',
          'D|ips': 'It gets only a copy here, so it could not drop anything. Where does the real traffic pass?',
          ips: 'It must stand in the path, just behind the first filter.',
          'E|ips': 'An IPS knows many network attacks, but it is not made for the details of a web form. Which device reads web requests?',
          waf: 'It understands web requests only. So where do the web requests go?',
          int: 'It filters between the zones inside. Between which two should a laptop be stopped?',
          jump: 'It is a computer for administrators, not a filter. Which place needs one single way in?',
        },
        note: 'Filter first, then inspect, then alarm. And the way to the admin ports leads through one computer that logs everything.' },
    ],
  },
  askDiv: {
    q: 'A company has two firewalls in a row, both <b>the same model</b>. A flaw in this model becomes known. What do the two together give against it?',
    o: [
      ['Twice the protection, since an attacker must break two', false, 'Would the second one need a new trick, or does the same one work again?'],
      ['No protection until one is replaced by a newer copy', false, 'A newer copy of the same model has the same design. What kind of second firewall would not share the flaw?'],
      ['Hardly more than one, because the same attack opens both', true, 'Equal devices share their flaws. That is <b>redundancy</b>: good when one breaks. Against a shared flaw you need <b>diversity</b>, such as another vendor.'],
      ['Full protection, because one always stays up', false, 'That helps when a power supply dies. Here nothing is broken. Both work, with the same flaw.'],
    ],
  },
  reduce: {
    id: '32a-surface', title: 'Shrink the attack surface', q: 'WEB-01 runs only the shop. <b>Which entries can go, without breaking the shop?</b>', cols: ['Entry', 'What it is for'],
    rows: [
      { c: ['TCP 443', 'Web shop, for customers'], hit: false, why: 'This is the purpose of the server. It stays open, so protect it: patches and a web application firewall.' },
      { c: ['TCP 23', 'Telnet, "just in case"'], hit: true, why: 'Nobody needs it, and it sends passwords in plain text.' },
      { c: ['Account "test1"', 'Made for the launch in 2023'], hit: true, why: 'An old account is a way in that nobody watches.' },
      { c: ['TCP 22 from Management', 'SSH for the administrators'], hit: false, why: 'Administrators need a way in, and only one zone can use it. That is already small.' },
      { c: ['Print service', 'Came with the system'], hit: true, why: 'A web server does not print. Unused software still has flaws.' },
    ],
    ok: 'Three entries are gone, and the shop does not notice. What nobody can reach, nobody has to defend.',
  },
  askDoor: {
    q: 'The badge system at Birchline loses power during a fire. The inside door to the <b>emergency exit</b> has an electric lock. What must the lock do, and why?',
    o: [
      ['Stay locked, so that no thief can use the fire', false, 'Think about who stands in front of the door at that moment, and what they need.'],
      ['Stay locked, because fail-closed is always more secure', false, 'It protects things, not people. Which of the two counts more in a fire?'],
      ['It does not matter, since the alarm has started', false, 'The alarm sends everybody to exactly this door. What do they find there?'],
      ['Unlock, because people must be able to get out', true, 'The safety of people comes before the safety of things. So exits fail <b>open</b>, and a guard or a camera covers the theft risk.'],
    ],
  },
  fail: {
    title: 'It breaks. What should happen?', items: [
      { q: 'A firewall guards the card payment servers of a bank. Its software crashes.', o: ['Fail-open', 'Fail-closed', 'Fail soft', 'No plan needed'], a: 1, why: 'Card data that leaks can\'t be called back. A short outage is the smaller harm.' },
      { q: 'An inline IPS sits in the network of an intensive care unit. Its engine stops.', o: ['Fail-closed', 'Shut down the network', 'Fail-open, with an alarm', 'Fail-closed, with an alarm'], a: 2, why: 'Patient monitors must keep talking. The alarm matters, because nobody notices that inspection has stopped.' },
      { q: 'The web shop is overloaded. Orders must work, but product tips may disappear.', o: ['Fail soft', 'Fail-open', 'Fail-closed', 'Fail secure'], a: 0, why: 'The system drops the less important parts and keeps the main one going.' },
      { q: 'The main firewall loses power. A second one takes over its work within seconds.', o: ['Fail-open', 'Fail soft', 'Fail-closed', 'Failover'], a: 3, why: 'A standby takes over, so you need neither open nor closed. Both must fail before that question comes up.' },
      { q: 'The sign-in server can\'t reach its user database.', o: ['Let everybody in', 'Refuse new sign-ins', 'Accept any known name', 'Skip the password'], a: 1, why: 'If it can\'t check, it must not guess. An open sign-in server is worse than a closed one.' },
    ],
  },
  recall: { id: '32a', items: [
    ['What makes a zone more than a group of devices?', ['Two things:', 'Everything in it has the <b>same level of trust</b>', 'Traffic in and out passes a <b>control point</b> with rules']],
    ['Why does the shop database not stand beside the web server?', 'The internet reaches the web server, so it may be taken over. The database only needs that one server, so it can stand deeper inside.'],
    ['IDS or IPS: how does the place decide what it can do?', ['The path decides:', '<b>IPS, in the path:</b> can drop, but can also cause an outage', '<b>IDS, on a copy:</b> can only warn, and breaks nothing']],
    ['Redundancy or diversity: which one helps against what?', 'Redundancy is more of the same, and helps when a part breaks. Diversity is something different, and helps when all equal parts share a flaw.'],
    ['How do you choose between fail-open and fail-closed?', 'Ask what is worse here: an outage, or traffic that nobody checks. If people\'s safety depends on it, it must open.'],
  ] },
};

export default {
  id: '3-2a', minutes: 40,
  summary: 'Build a network in which one break-in stays small. You place systems and security devices on a map, and decide what each one does when it breaks.',
  data,
  widgets: { placer: (el, d) => import('./fig-3-2a.js').then(m => m.placer(el, d)) },
  sections: [
    { id: 'zones', title: 'Security zones', covers: [0], html: `
<p class="lede">A security zone is a part of the network where everything has the same level of trust. Between two zones stands a control point with rules.</p>
${T(['Zone', 'Holds', 'Rule'], [
  ['<b>Untrusted</b>', 'The internet', 'Nothing may come in, unless a rule names it'],
  ['<b>Screened subnet</b>', 'Web server, mail relay, VPN gateway', 'The internet reaches chosen ports. From here, only named ways lead inside'],
  ['<b>Internal</b> (trusted)', 'Staff laptops', 'Nobody outside may start a connection. The way out is filtered too'],
  ['<b>Server</b> (restricted)', 'Databases, domain controllers', 'Only named sources'],
  ['<b>Management</b>', 'Admin ports of firewalls, switches, and servers', 'Only through the jump server'],
  ['<b>Guest</b> and <b>IoT</b>', 'Visitors, cameras, displays', 'Internet only'],
])}
<ul><li><b>Two names, one thing:</b> the screened subnet is also called DMZ. Older books and many products still use that name.</li>
<li><b>Segment or zone?</b> A segment is a technical piece, such as a VLAN. A zone is a level of trust, and can hold several segments.</li></ul>
<div data-w="ask" data-d="askVlan"></div>
<div data-w="pflow" data-d="flow"></div>` },
    { id: 'place', title: 'Where each device belongs', covers: [0], html: `
<p class="lede">Do not learn places by heart. Ask what the device must <b>see</b> or <b>stop</b>, and the place follows.</p>
${T(['Device', 'Place', 'Reason'], [
  ['<b>Edge firewall</b>', 'Between the internet and everything else', 'First filter for all traffic'],
  ['<b>Inner firewall</b>', 'Between the zones', 'Stops movement from one zone to the next'],
  ['<b>IPS</b>', 'In the path, usually behind the edge firewall', 'It must hold the packet to drop it. Behind the firewall there is less noise'],
  ['<b>IDS sensor</b>', 'On a mirror port or a TAP', 'It needs only a copy'],
  ['<b>WAF</b>, reverse proxy', 'In front of the web server', 'It reads web requests, so it needs them decrypted'],
  ['<b>Load balancer</b>', 'In front of a group of equal servers', 'It spreads the visitors'],
  ['<b>Jump server</b>', 'Between administrators and the management zone', 'One single way in, with a log'],
  ['<b>VPN gateway</b>', 'At the edge, or in the screened subnet', 'The traffic must be inspected after it is decrypted'],
  ['<b>Forward proxy, DLP</b>', 'On the way out', 'They see what leaves'],
  ['<b>Log collector</b>', 'Central, in a protected zone', 'The logs survive when a server is taken over'],
])}
<h3>In the path, or beside it?</h3>
${T(['', 'Inline', 'Tap or mirror'], [
  ['<b>What it gets</b>', 'The real traffic', 'A copy'],
  ['<b>Can it block?</b>', 'Yes', 'No, it can only warn'],
  ['<b>Can it cause an outage?</b>', 'Yes, so plan its failure', 'No'],
  ['<b>Typical device</b>', 'Firewall, IPS', 'IDS, packet recorder'],
])}
<div data-w="ask" data-d="askIds"></div>
<div data-w="worked" data-d="example"></div>` },
    { id: 'map', title: 'Place them yourself', covers: [0], html: `
<p class="lede">Birchline Books rebuilds its network. First the systems, then the devices that guard them.</p>
<div data-w="placer" data-d="maps"></div>
<div class="callout trap"><b>Common mistakes</b><ul><li>A database in the screened subnet</li><li>A backup server beside the servers it protects</li><li>Guest Wi-Fi in the staff VLAN</li><li>An IPS that sees only encrypted traffic, which it can't read</li></ul></div>` },
    { id: 'surface', title: 'Attack surface and diversity', covers: [0], html: `
<p class="lede">Zones limit how far an attacker gets. A small attack surface gives them fewer places to start.</p>
${T(['Term', 'Meaning', 'At a house'], [
  ['<b>Attack surface</b>', '<b>All</b> points where somebody could get in, or get data out', 'Every door, window, and key'],
  ['<b>Attack vector</b>', 'The way that is <b>used</b>', 'Through the cellar window'],
  ['<b>Vulnerability</b>', 'The <b>weakness</b> at one point', 'The latch is broken'],
])}
<ul><li><b>What counts:</b> open ports, programs, accounts, APIs, USB ports, suppliers, and people.</li>
<li><b>How to shrink it:</b> remove, close, disable, separate, patch, and retire old systems.</li>
<li><b>Security tools count too:</b> a VPN gateway is one more thing on the internet that can have a flaw.</li></ul>
<div data-w="triage" data-d="reduce"></div>
<h3>Diversity: not everything from one mold</h3>
<p>Diversity means different vendors, products, or methods, so that one flaw does not open everything.</p>
${T(['', 'Redundancy', 'Diversity'], [
  ['<b>Idea</b>', 'More of the same', 'Something different'],
  ['<b>Helps when</b>', 'One part breaks', 'All equal parts share a flaw'],
  ['<b>Example</b>', 'Two equal firewalls, one waits', 'Edge firewall from vendor A, inner one from vendor B'],
  ['<b>Price</b>', 'A second device', 'More training, more consoles, more room for mistakes'],
])}
<div data-w="ask" data-d="askDiv"></div>` },
    { id: 'fail', title: 'Failure modes', covers: [1], html: `
<p class="lede">Every control breaks one day. Its failure mode is what it does then: when it crashes, loses power, or is overloaded.</p>
${T(['', 'Fail-open', 'Fail-closed'], [
  ['<b>Traffic or door</b>', 'Passes, unlocks', 'Is blocked, stays locked'],
  ['<b>Protects</b>', 'Availability, and people', 'Confidentiality and integrity'],
  ['<b>Price</b>', 'Nobody checks the traffic', 'An outage'],
  ['<b>Fits</b>', 'Hospital network, factory line, emergency exit', 'Payment servers, vault, sign-in server'],
])}
<div data-w="ask" data-d="askDoor"></div>
<h3>What you see in the log</h3>
<p>Two devices at Birchline fail within two seconds:</p>
<pre class="code">2026-12-11T14:20:07Z ips01 CRIT engine stopped, bypass=on, traffic NOT inspected
2026-12-11T14:20:09Z fw01 CRIT policy load failed, default action=drop, sessions=0</pre>
<ul><li><b>ips01 fails open.</b> No user notices anything, so this line must raise an alarm.</li>
<li><b>fw01 fails closed.</b> Nothing works, and the phone at the help desk rings at once.</li></ul>
<h3>More words for it</h3>
${T(['Word', 'Meaning', 'Close to'], [
  ['<b>Fail safe</b>', 'Failure harms no people or equipment, even if security suffers', 'Usually fail-open'],
  ['<b>Fail secure</b>', 'Failure keeps the secure state, even if something is damaged', 'Usually fail-closed'],
  ['<b>Fail soft</b> <span class="tag">beyond</span>', 'Less important parts stop, the main part goes on', 'Reduced service'],
  ['<b>Failover</b> <span class="tag">beyond</span>', 'A standby takes over', 'No failure for the user'],
])}
<div class="callout trap"><b>Exam trap</b> Some books use "fail safe" for the secure result. So do not judge by the word. Read what the device <b>does</b>.</div>
<div data-w="pick" data-d="fail"></div>` },
  ],
  traps: [
    'A VLAN alone is not a security zone. Without rules between them, everything can still pass.',
    'An IDS on a mirror port can\'t block, wherever you place it.',
    'The web server belongs in the screened subnet. Its database does not.',
    'Fail-closed is not always right. In a hospital or at an emergency exit, it can harm people.',
    'Redundancy helps against broken parts, diversity against shared flaws.',
    'Attack surface is all possible points. The attack vector is the one that was used.',
    'A device that fails open causes no complaints. Without an alarm, nobody knows that it stopped checking.',
    'DMZ and screened subnet mean the same.',
  ],
  cards: [
    ['What is a security zone?', 'A part of the network with one level of trust. Traffic in and out passes a control point.'],
    ['What belongs in a screened subnet?', 'Systems that the internet must reach: web server, mail relay, VPN gateway.'],
    ['What is the older name for a screened subnet?', 'DMZ, demilitarized zone.'],
    ['Segment or zone: which one is about trust?', 'The zone. A segment is a technical piece, such as a VLAN.'],
    ['Where does an IPS stand?', 'In the path of the traffic, usually behind the edge firewall.'],
    ['Where does an IDS sensor get its traffic?', 'From a mirror port or a TAP. It sees a copy.'],
    ['Where does a WAF stand?', 'In front of the web server, where it can read decrypted web requests.'],
    ['What is a jump server for?', 'It is the single, logged way for administrators into the management zone.'],
    ['What can an inline device do that a tap can\'t?', 'Block traffic. It can also interrupt it when it fails.'],
    ['What does an inner firewall stop?', 'Movement from one zone to the next, such as from a laptop to the servers.'],
    ['What is an attack surface?', 'All points where an attacker could try to get in or get data out.'],
    ['What is an attack vector?', 'The way an attacker really uses.'],
    ['Name four ways to shrink the attack surface.', 'Remove unused software, close ports, disable old accounts, retire old systems.'],
    ['What is diversity in security?', 'Different vendors, products, or methods, so that one flaw does not break everything.'],
    ['What does diversity cost?', 'More training, more consoles, and more room for mistakes.'],
    ['What does fail-open mean?', 'When the control breaks, traffic or people still pass.'],
    ['What does fail-closed mean?', 'When the control breaks, everything is blocked.'],
    ['How should an emergency exit fail?', 'Open. The safety of people comes first.'],
    ['Why does a device that fails open need an alarm?', 'Users notice nothing, so nobody would report that inspection has stopped.'],
    ['What is failover?', 'A standby takes over the work of a failed system.'],
  ],
  quiz: [
    { q: 'A company wants to offer a customer portal on the internet. Where should the web server of the portal stand?', o: ['In the management zone', 'In the screened subnet', 'In the server zone', 'In the guest network'], a: 1, why: 'The internet reaches the screened subnet, and only named ways lead further in. In the server zone, a break-in would stand beside the databases.' },
    { q: 'A security team must watch traffic between servers. The tool may never slow down or stop that traffic. Which of the following fits best?', o: ['An IPS in the path', 'An inline firewall', 'An IDS on a mirror port', 'A forward proxy'], a: 2, why: 'A sensor with a copy can fail without any effect on the traffic. An IPS in the path could stop it.' },
    { q: 'What happened to this device, and who will notice first?', x: '14:20:07 ips01 CRIT engine stopped\n14:20:07 ips01 WARN bypass=on\n14:20:08 ips01 INFO traffic forwarded', o: ['It failed open, and only an alert will show it', 'It failed closed, and the users will call', 'It failed over, and the standby will report it', 'It blocked an attack, and the attacker will notice'], a: 0, why: 'Bypass is on and traffic goes on, but nobody inspects it. Users see no difference, so monitoring has to raise the alarm.' },
    { q: 'Malware on a laptop spread to 14 servers. The edge firewall logged nothing. Which control would most likely have limited this?', o: ['A second edge firewall', 'A stronger Wi-Fi password', 'A load balancer for the servers', 'A firewall between staff and servers'], a: 3, why: 'The traffic stayed inside, so the edge firewall never saw it. Only a control between the zones can stop it.' },
    { q: 'An administrator removes an old print service and two unused accounts from a web server. What has been reduced?', o: ['The attack surface', 'The risk appetite', 'The failure rate', 'The number of attack attempts'], a: 0, why: 'Each service and account is one more point to attack. The attempts go on, but they find fewer doors.' },
    { q: 'A hospital places an inline IPS in the network of its patient monitors. Which setting is most appropriate if the IPS crashes?', o: ['Fail-closed, so that no attack gets through', 'Fail-closed, until an engineer has checked it', 'Fail-open, with an alert to the security team', 'Fail-open, without an alert, to avoid stress'], a: 2, why: 'The monitors must keep working, because lives depend on them. The alert is needed since nobody would notice the missing inspection.' },
    { q: 'A bank uses edge firewalls from one vendor and inner firewalls from another. What is the main reason?', o: ['Lower cost for training', 'One flaw does not open both', 'Faster failover between them', 'Simpler rules for both'], a: 1, why: 'This is diversity. Training and rules become harder with two vendors, and failover needs equal devices.' },
    { q: 'What is the most serious problem in this list of zones?', x: 'zone      hosts\nscreened  WEB-01, DB-01, MAIL-01\nservers   FS-01, DC-01\nguest     visitor Wi-Fi\nmgmt      jump01', o: ['The jump server is in management', 'The file server is beside the domain controller', 'The mail relay can be reached from outside', 'The database is in the screened subnet'], a: 3, why: 'DB-01 only has to serve WEB-01, so it belongs in the server zone. A mail relay must be reachable, so it is right where it is.' },
    { q: 'Administrators sign in to switches from their own laptops. The company wants one controlled and logged way. What should it add?', o: ['A jump server', 'A guest network', 'A reverse proxy', 'A second switch'], a: 0, why: 'All admin sessions then go through one computer that is watched. A reverse proxy stands in front of web servers.' },
    { q: 'Guests on the Wi-Fi of a hotel can open the page of the hotel\'s printers. What is the best fix?', o: ['Hide the name of the guest Wi-Fi', 'Change the page of the printers', 'Put guests in a zone with internet only', 'Give each guest their own password'], a: 2, why: 'Guests need no way to inside devices at all. A hidden name or a password does not change what they can reach afterwards.' },
    { q: 'A web application firewall reports no attacks, although the web server is clearly being attacked. The traffic reaches it over HTTPS. What is the most likely reason?', o: ['It stands in front of the web server', 'It sees only encrypted traffic', 'It failed closed last night', 'The attack uses a different vendor'], a: 1, why: 'It must read the web requests, so the traffic has to be decrypted before or at the device. If it had failed closed, no traffic would arrive.' },
    { q: 'Which two describe an inline device?', o: ['It works with a copy of the traffic', 'It can drop a packet', 'It can never cause an outage', 'It is connected to a mirror port', 'Its failure can stop the traffic'], a: [1, 4], why: 'Inline means in the path. So it can block, and it can also break the connection. The other three describe a sensor on a copy.' },
    { q: 'Ransomware encrypted the servers of a company and also its backup server. Both used the same zone and the same administrator accounts. What should change first?', o: ['Back up more often to the same server', 'Buy a second, equal backup server', 'Set the backup server to fail open', 'Give the backup its own zone and accounts'], a: 3, why: 'A backup must survive the loss of what it protects. More copies in the same place would be encrypted as well.' },
    { q: 'An attacker entered through an old VPN account. What is the VPN account in this attack?', o: ['The attack vector', 'The whole attack surface', 'The failure mode', 'The security zone'], a: 0, why: 'It is the way that was used. The attack surface is the sum of all possible ways.' },
  ],
};
