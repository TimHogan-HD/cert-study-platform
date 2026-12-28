// Objective 1.2: networking appliances, applications, and functions.
const C = { rt: '#3451d1', sw: '#0e9f8e', fw: '#c8333b', sec: '#d4890b', lb: '#8e4ec6', st: '#b0568a', wl: '#2b8ac6', ext: '#5b6475' };
const data = {
  start: {
    problem: 'The website is slow at noon. An attack got through last week. Calls to the branch sound broken. A vendor offers one box for each. Which box solves which problem?',
    idea: 'Ask two things about every device: <b>where does it sit</b>, and <b>what does it read</b>? The answers tell you what it can do, and what it cannot.',
    points: ['<b>In the path:</b> it can stop or change traffic, and it can also break it', '<b>Beside the path:</b> it sees a copy, so it can only report'],
    know: ['Choose the right appliance for a need, and say why the others do not fit', 'Tell apart IDS and IPS, NAS and SAN, forward and reverse proxy', 'Explain what a CDN speeds up, and what it does not', 'Say when QoS helps', 'Read a TTL value'],
  },
  askLb: {
    q: 'Four web servers stand behind a load balancer. One of them crashes at noon. Visitors notice almost nothing. Why?',
    o: [
      ['The crashed server hands its visitors to the others', false, 'A crashed server cannot do anything. Who else knows about the four servers?'],
      ['The load balancer keeps a copy of the website and answers itself', false, 'It passes requests on. The pages come from the servers. How could it find out that one is down?'],
      ['Health checks fail, so the others get the requests', true, 'Visitors only know the virtual IP (VIP), and that address stays up. Who answers behind it can change at any time.'],
      ['The router finds another way to the crashed server', false, 'The way is fine, and the server is down. Which address do visitors connect to?'],
    ],
  },
  askIps: {
    q: 'A new signature is wrong: it matches normal orders in the web shop. What is the difference between having it on the IDS and on the IPS?',
    o: [
      ['None, because both use the same detection', false, 'They see the same thing. But what can each one do about it, given where it sits?'],
      ['On the IPS, customers cannot order. On the IDS, there are only false alerts.', true, 'The IPS is inline, so its mistakes stop real traffic. The IDS has only a copy. So new signatures often run in alert mode first.'],
      ['On the IDS, customers cannot order. On the IPS, there are only false alerts.', false, 'Look at the two figures again. Through which one does the traffic itself pass?'],
    ],
  },
  askCdn: {
    q: 'A shop in Denver uses a CDN. In Tokyo, product pictures now load fast, but the shopping cart is as slow as before. Why?',
    o: [
      ['Every cart is different, so it still comes from Denver', true, 'An edge server can only repeat what is the same for everybody. A personal page is made at the origin, the server of the shop.'],
      ['The edge server in Tokyo is too small to hold pictures and carts', false, 'Size is not the point. What must be true of a file before a copy can serve many people?'],
      ['A CDN works only for customers near Denver', false, 'It is the other way around: distance is what a CDN removes. Which parts of the shop can it store?'],
    ],
  },
  askQos: {
    q: 'Calls over a WAN link are choppy. The link is never more than 20% full. Someone turns on QoS for voice, and nothing improves. Why?',
    o: [
      ['QoS makes a link faster only after a restart', false, 'QoS never makes a link faster. What does it decide?'],
      ['Voice must be marked CS0 to get priority', false, 'In the figure, the file transfers carry CS0 and wait. But first ask whether anything waits on this link.'],
      ['QoS needs a load balancer at both ends', false, 'It works in the queues of routers and switches. When does such a queue fill up?'],
      ['QoS orders a queue, and here nothing waits', true, 'Priority matters only when packets wait. On a nearly empty link, look for another cause, such as packet loss.'],
    ],
  },
  askTtl: {
    q: 'Yesterday, ping replies from a Windows server showed <b>TTL=125</b>. Today they show <b>TTL=122</b>. What changed?',
    o: [
      ['The server answers 3 milliseconds later', false, 'TTL counts something else than time. What subtracts 1 from it?'],
      ['The replies now cross three more routers', true, 'It starts at 128. Yesterday: 128 - 125 = 3 routers. Today: 128 - 122 = 6. The path is longer, so the usual one may be down.'],
      ['Three of the replies were lost', false, 'Lost replies do not appear at all. What does each router do to a packet it forwards?'],
    ],
  },
  choosecase: {
    title: 'Four requests, four choices', q: 'A small design firm sends you its wish list. (A made-up case.)',
    rows: [
      ['Forty people open the same drawings from shared folders.', 'A SAN sounds better. But it gives a <b>server</b> a disk, and people need <b>files</b>.', '<b>NAS</b>, over SMB'],
      ['Internet users must never reach the web server directly.', 'A proxy. A <b>forward</b> proxy speaks for our clients going out. Here, strangers come in.', '<b>Reverse proxy</b>'],
      ['A branch needs the head office all day: PCs, printers, phones.', 'A VPN client on each device? Printers cannot run one. So the gateways should do the work.', '<b>Site-to-site VPN</b>'],
      ['A test lab needs its own firewall today, for two weeks.', 'A physical one is faster under heavy load. But a lab has little traffic, and shipping takes days.', '<b>Virtual firewall</b>'],
    ],
    end: 'who starts the traffic, what do they need to reach, and must the device act or only watch?',
  },
  recall: { id: 'n12', items: [
    ['Why can an IPS block an attack, when an IDS only reports it?', 'The IPS is in the path, so every packet passes through it. The IDS gets a copy, and the original is already on its way.'],
    ['NAS or SAN: how do you decide?', ['Ask who needs the storage.', '<b>People or programs that share files:</b> NAS', '<b>Servers that need a disk of their own:</b> SAN']],
    ['Forward or reverse proxy: how do you tell which one it is?', 'Ask whom it speaks for. A forward proxy acts for clients that go out. A reverse proxy stands in front of servers.'],
    ['When does QoS help, and when not?', 'It helps on a full link, because it decides who waits. It adds no bandwidth, and it does nothing on an empty link.'],
    ['Why does an IP packet carry a TTL?', 'So that a routing loop cannot keep it alive forever. Each router subtracts 1. At 0, the packet is dropped, and ICMP type 11 goes back.'],
  ] },
  map: {
    title: 'Where each appliance sits',
    views: [{
      name: 'Campus', vb: [760, 400], mobile: {"groups": [{"x": 8, "y": 8, "w": 310, "h": 140, "label": "Internet", "color": "#5b6475"}, {"x": 8, "y": 162, "w": 310, "h": 596, "label": "Your network"}, {"x": 152, "y": 596, "w": 156, "h": 152, "label": "Data center", "color": "#b0568a"}], "pos": {"user": [68, 56], "cdn": [258, 56], "isp": [163, 118], "rtr": [163, 204], "fw": [163, 274], "ips": [163, 346], "proxy": [56, 356], "ids": [262, 356], "core": [163, 446], "wlc": [48, 446], "nas": [266, 446], "ap": [70, 526], "san": [262, 526], "laptop": [70, 600], "lb": [222, 620], "web": [222, 690]}, "wrap": ["nas", "san"]}, 
      groups: [{ x: 8, y: 8, w: 176, h: 384, label: 'Internet', color: C.ext }, { x: 196, y: 8, w: 556, h: 384, label: 'Your network', dash: true }, { x: 600, y: 236, w: 144, h: 144, label: 'Data center', color: C.st, lb: true }],
      nodes: [
        { id: 'user', x: 74, y: 60, label: 'Remote user', color: C.ext, info: 'A user on the Internet reaching your public services.' },
        { id: 'cdn', x: 122, y: 200, label: 'CDN edge', sub: 'cache', color: C.ext, info: 'A content delivery network caches static content (images, scripts, video) on servers close to users, so requests never reach your site. It also absorbs traffic spikes and many DDoS attacks.' },
        { id: 'isp', x: 44, y: 330, label: 'ISP', color: C.ext, info: 'Your upstream provider.' },
        { id: 'rtr', x: 260, y: 330, label: 'Router', sub: 'L3', color: C.rt, info: 'Connects networks and forwards packets by IP address using its routing table. Here it is the edge router facing the ISP and usually also does NAT.' },
        { id: 'fw', x: 260, y: 200, label: 'Firewall', sub: 'NGFW', color: C.fw, info: 'Permits or denies traffic by rules. Stateful firewalls track connections; next-generation firewalls (NGFW) also identify applications and users and often include IPS, URL filtering, and VPN.' },
        { id: 'ips', x: 390, y: 200, label: 'IPS', sub: 'inline', color: C.sec, info: 'Intrusion prevention system. Sits inline, so every packet passes through it, and it can drop malicious traffic in real time. A failure or false positive can block legitimate traffic.' },
        { id: 'core', x: 520, y: 200, label: 'Switch', sub: 'L2 / L3', color: C.sw, info: 'Forwards frames by MAC address inside a LAN and separates VLANs. A layer 3 switch also routes between VLANs.' },
        { id: 'ids', x: 520, y: 70, label: 'IDS', sub: 'SPAN copy', color: C.sec, info: 'Intrusion detection system. Gets a copy of traffic from a SPAN port or tap, so it is out of band. It alerts but cannot block on its own.' },
        { id: 'proxy', x: 390, y: 70, label: 'Proxy', sub: 'forward', color: C.lb, info: 'A forward proxy makes web requests on behalf of internal clients. It can filter URLs, cache, log, and hide client addresses.' },
        { id: 'lb', x: 672, y: 270, label: 'Load balancer', color: C.lb, info: 'Spreads incoming connections across a pool of servers using a virtual IP (VIP). Health checks pull failed servers out of the pool. Methods include round robin, least connections, and weighted.' },
        { id: 'web', x: 672, y: 334, label: 'Web servers', sub: 'pool', color: C.st, info: 'The real servers behind the load balancer.' },
        { id: 'nas', x: 390, y: 330, label: 'NAS', sub: 'file: SMB/NFS', color: C.st, info: 'Network attached storage. A file server appliance on the LAN; clients see shared folders over SMB or NFS.' },
        { id: 'san', x: 672, y: 70, label: 'SAN', sub: 'block: FC/iSCSI', color: C.st, info: 'Storage area network. A dedicated network that gives servers block storage, which they see as local disks. Uses Fibre Channel, iSCSI, or FCoE.' },
        { id: 'wlc', x: 672, y: 170, label: 'WLC', color: C.wl, info: 'Wireless LAN controller. Centrally configures and manages many lightweight access points: SSIDs, channels, power, roaming, security.' },
        { id: 'ap', x: 520, y: 282, label: 'Access point', color: C.wl, info: 'Bridges wireless clients onto the wired LAN. Autonomous APs are configured one by one; lightweight APs are run by a controller.' },
        { id: 'laptop', x: 520, y: 354, label: 'Laptop', sub: 'on Wi-Fi', color: C.ext, info: 'An employee\'s wireless client. It has no cable: it reaches the network by radio through the access point.' },
      ],
      edges: [['user', 'cdn'], ['cdn', 'isp'], ['user', 'isp'], ['isp', 'rtr'], ['rtr', 'fw'], ['fw', 'ips'], ['ips', 'core'], ['core', 'ids', 'SPAN'], ['core', 'proxy'], ['core', 'lb'], ['lb', 'web'], ['core', 'nas'], ['core', 'ap'], ['ap', 'laptop'], ['core', 'wlc'], ['core', 'san']],
      flows: [
        { ret: ['A web server builds the page and replies.', 'The load balancer sends the response back out from its VIP.', 'The switch forwards it toward the edge.', 'The IPS inspects the reply too.', 'The firewall lets it out. It is stateful, so replies to a connection it allowed are permitted automatically.', 'The router translates the source back to your public IP.', 'The ISP carries it across the Internet.', 'The visitor\'s browser gets the page.'], name: 'Visitor loads your site', path: ['user', 'isp', 'rtr', 'fw', 'ips', 'core', 'lb', 'web'], steps: ['Request leaves the visitor.', 'Crosses the Internet to your ISP.', 'Edge router forwards it in (and translates the public IP).', 'Firewall permits TCP 443 to the VIP.', 'IPS inspects it inline.', 'Switch forwards it to the load balancer.', 'Load balancer picks the healthiest server.', 'A web server answers.'] },
        { ret: ['The CDN edge sends logo.png from its cache.', 'The visitor gets it from a nearby server, fast.'], name: 'Cached image via CDN', path: ['user', 'cdn'], color: '#1a7f4b', steps: ['The visitor asks for logo.png.', 'The nearest CDN edge already has it and answers. Your network never sees the request.'] },
        { ret: ['The website\'s reply reaches your ISP.', 'The router translates your public IP back to the proxy\'s private address.', 'The firewall allows it as return traffic.', 'The IPS inspects it.', 'The switch forwards it to the proxy.', 'The proxy can scan and cache the page, then answers the laptop.', 'The switch forwards the page to the access point.', 'The access point sends it over Wi-Fi.', 'The laptop gets the page.'], name: 'Employee browses out', path: ['laptop', 'ap', 'core', 'proxy', 'core', 'ips', 'fw', 'rtr', 'isp'], color: '#8e4ec6', steps: ['The laptop asks for a website over Wi-Fi.', 'The access point passes it to the wired network.', 'The switch forwards it to the proxy.', 'Proxy checks the URL category and logs it.', 'Back through the switch.', 'The IPS inspects it.', 'The firewall allows it out.', 'Router translates to the public IP.', 'The ISP carries it out to the Internet.'] },
      ],
      caption: 'Click any appliance, or trace a flow.',
    }],
  },
  idsips: {
    title: 'IDS vs IPS',
    views: [
      { name: 'IPS (inline)', vb: [640, 150], nodes: [{ id: 'a', x: 70, y: 75, label: 'Internet', color: C.ext }, { id: 'f', x: 220, y: 75, label: 'Firewall', color: C.fw }, { id: 'i', x: 370, y: 75, label: 'IPS', color: C.sec, info: 'Every packet passes through. It can drop, reset, or block in real time.' }, { id: 's', x: 540, y: 75, label: 'Servers', color: C.st }], edges: [['a', 'f'], ['f', 'i'], ['i', 's']], flows: [{ ret: false, retNote: 'One way: the IPS dropped the packet, so the server never replies.', name: 'Attack packet', color: '#c8333b', path: ['a', 'f', 'i'], steps: ['Attack arrives.', 'Firewall allows it: port 443 is open.', 'IPS matches a signature and drops it. The servers never see it.'] }], caption: 'Inline: can prevent, adds a point of failure. If it fails closed, traffic stops.' },
      { name: 'IDS (out of band)', vb: [640, 190], mobile: {"pos": {"a": [150, 30], "f": [150, 100], "w": [150, 170], "s": [150, 240], "i": [290, 170]}}, nodes: [{ id: 'a', x: 70, y: 60, label: 'Internet', color: C.ext }, { id: 'f', x: 220, y: 60, label: 'Firewall', color: C.fw }, { id: 'w', x: 370, y: 60, label: 'Switch', color: C.sw }, { id: 's', x: 540, y: 60, label: 'Servers', color: C.st }, { id: 'i', x: 370, y: 150, label: 'IDS', color: C.sec, info: 'Receives a copy from a SPAN port or tap. It can only alert, or ask another device to block.' }], edges: [['a', 'f'], ['f', 'w'], ['w', 's'], ['w', 'i', 'SPAN copy']], flows: [{ ret: ['The server answers the attacker.', 'The switch forwards the reply (and copies it to the IDS).', 'The firewall lets the reply out.', 'The attacker gets the response. An IDS only alerts.'], name: 'Attack packet', color: '#c8333b', path: ['a', 'f', 'w', 's'], steps: ['Attack arrives.', 'Firewall allows it.', 'Switch forwards it and sends a copy to the IDS, which raises an alert.', 'The attack still reaches the server.'] }], caption: 'Out of band: no impact on traffic if it fails, but it only detects.' },
    ],
  },
  proxy: {
    title: 'Forward proxy vs reverse proxy',
    views: [
      { name: 'Forward proxy', vb: [640, 150], nodes: [{ id: 'c', x: 80, y: 75, label: 'Your clients', color: C.sw }, { id: 'p', x: 300, y: 75, label: 'Forward proxy', color: C.lb }, { id: 'i', x: 540, y: 75, label: 'Any website', color: C.ext }], edges: [['c', 'p'], ['p', 'i']], flows: [{ name: 'Browse', path: ['c', 'p', 'i'], steps: ['Client asks the proxy for a site.', 'Proxy filters, logs, maybe answers from cache.', 'The site sees the proxy, not the client.'] }], caption: 'Protects and controls clients going out. Content filtering, caching, anonymity.' },
      { name: 'Reverse proxy', vb: [640, 150], nodes: [{ id: 'i', x: 80, y: 75, label: 'Internet users', color: C.ext }, { id: 'p', x: 300, y: 75, label: 'Reverse proxy', color: C.lb }, { id: 's', x: 540, y: 75, label: 'Your servers', color: C.st }], edges: [['i', 'p'], ['p', 's']], flows: [{ name: 'Request', path: ['i', 'p', 's'], steps: ['User requests your site.', 'Reverse proxy terminates TLS, caches, applies WAF rules.', 'Your server answers through it and is never exposed directly.'] }], caption: 'Protects servers coming in. TLS offload, caching, WAF, load balancing.' },
    ],
  },
  appl: { cmp: {"cols": ["Layer", "Works with", "Main job"], "rows": [["3", "IP addresses, routing table", "Connects networks; each interface is its own broadcast domain"], ["2 (L3 switch also routes)", "MAC addresses, VLANs", "Connects hosts in a LAN; each port is its own collision domain"], ["3 to 7", "Rules, connection state", "Permits or denies traffic"], ["3 to 7", "A copy of traffic (SPAN or tap)", "Detects and alerts; cannot block on its own"], ["3 to 7", "Live traffic, inline", "Detects and blocks"], ["4 or 7", "Virtual IP, health checks", "Spreads requests across a server pool"], ["7", "URLs, content, policy", "Requests on behalf of clients (forward) or servers (reverse)"], ["File storage", "SMB, NFS over the LAN", "Shared folders; clients see files"], ["Block storage", "FC, iSCSI, FCoE on a dedicated network", "Servers see disks (LUNs)"], ["2", "802.11 to Ethernet; controller config", "Wi-Fi access; a WLC manages many lightweight APs"], ["Any", "Hypervisor or cloud", "The same functions as software"]]},
    title: 'Appliance cheat sheet', layout: 'chips', items: [
      { k: 'Router', badge: 'L3', color: C.rt, facts: [['Forwards by', 'IP address'], ['Separates', 'broadcast domains']], text: 'Connects different networks and picks paths with a routing table.' },
      { k: 'Switch', badge: 'L2/L3', color: C.sw, facts: [['Forwards by', 'MAC address'], ['Separates', 'collision domains']], text: 'Each port is its own collision domain. VLANs split broadcast domains.' },
      { k: 'Firewall', badge: 'L3-L7', color: C.fw, facts: [['Decides by', 'rules'], ['Types', 'stateful, NGFW']], text: 'Filters traffic. NGFWs add application awareness, user identity, and IPS.' },
      { k: 'IDS', badge: 'detect', color: C.sec, facts: [['Placement', 'out of band'], ['Action', 'alert']], text: 'Watches a copy of traffic for signatures or anomalies.' },
      { k: 'IPS', badge: 'prevent', color: C.sec, facts: [['Placement', 'inline'], ['Action', 'block']], text: 'Same detection, but in the path so it can drop traffic.' },
      { k: 'Load balancer', badge: 'VIP', color: C.lb, facts: [['Front end', 'virtual IP'], ['Checks', 'server health']], text: 'Spreads requests over servers for scale and availability.' },
      { k: 'Proxy', badge: 'L7', color: C.lb, facts: [['Forward', 'for clients'], ['Reverse', 'for servers']], text: 'Makes requests on someone else\'s behalf.' },
      { k: 'NAS', badge: 'file', color: C.st, facts: [['Access', 'SMB, NFS'], ['Network', 'regular LAN']], text: 'Shared folders. Clients see files.', trap: 'NAS is file level. SAN is block level.' },
      { k: 'SAN', badge: 'block', color: C.st, facts: [['Access', 'FC, iSCSI, FCoE'], ['Network', 'dedicated']], text: 'Servers see LUNs as local disks.' },
      { k: 'AP / WLC', badge: 'wireless', color: C.wl, facts: [['AP', 'bridges Wi-Fi to LAN'], ['WLC', 'manages many APs']], text: 'Lightweight APs need a controller; autonomous APs do not.' },
      { k: 'Virtual appliance', badge: 'VM', color: C.ext, facts: [['Runs on', 'hypervisor or cloud'], ['Gains', 'fast deploy, scale']], text: 'The same functions as software: virtual firewalls, routers, load balancers. The cloud version of this idea is NFV (objective 1.3).' },
    ],
  },
  qos: {
    title: 'QoS: what happens at a congested link',
    tabs: [
      { name: 'No QoS', html: `<div class="qq"><div class="ql">Arrival order</div><div class="qp"><i class="d">file</i><i class="v">voice</i><i class="d">file</i><i class="d">file</i><i class="v">voice</i><i class="d">web</i></div><div class="ql">Leaves the link</div><div class="qp"><i class="d">file</i><i class="v">voice</i><i class="d">file</i><i class="d">file</i><i class="v late">voice: late</i><i class="d">web</i></div></div>`, caption: 'One first-in first-out queue. When the link is full, voice waits behind bulk transfers: jitter and choppy calls.' },
      { name: 'With QoS', html: `<div class="qq"><div class="ql">Classified and marked</div><div class="qp"><i class="d">file CS0</i><i class="v">voice EF</i><i class="d">file CS0</i><i class="d">file CS0</i><i class="v">voice EF</i><i class="d">web AF21</i></div><div class="ql">Priority queue first</div><div class="qp"><i class="v">voice EF</i><i class="v">voice EF</i><i class="d">web AF21</i><i class="d">file CS0</i><i class="d">file CS0</i><i class="d">file CS0</i></div></div>`, caption: 'Traffic is classified, marked with DSCP (voice = EF 46), and queued by priority. Policing drops excess traffic; shaping buffers it to smooth the rate.' },
    ],
  },
  ttl: {
    title: 'TTL: hop limit, and what stops a loop',
    views: [
      { name: 'Normal path', vb: [700, 150], nodes: [{ id: 'p', x: 70, y: 75, label: 'PC1', sub: 'TTL 128', color: C.sw }, { id: 'a', x: 250, y: 75, label: 'R1', color: C.rt }, { id: 'b', x: 430, y: 75, label: 'R2', color: C.rt }, { id: 's', x: 620, y: 75, label: 'Server', color: C.st }], edges: [['p', 'a'], ['a', 'b'], ['b', 's']], flows: [{ name: 'Send a packet', path: ['p', 'a', 'b', 's'], steps: ['PC1 sends with TTL 128 (Windows default; Linux uses 64).', 'R1 decrements: 127.', 'R2 decrements: 126.', 'Server receives TTL 126. ping shows TTL=126, so it is two hops away.'] }], caption: 'Every router subtracts 1 from TTL (IPv6: hop limit).' },
      { name: 'Routing loop', vb: [700, 150], nodes: [{ id: 'p', x: 70, y: 75, label: 'PC1', color: C.sw }, { id: 'a', x: 280, y: 75, label: 'R1', color: C.rt }, { id: 'b', x: 520, y: 75, label: 'R2', color: C.rt }], edges: [['p', 'a'], ['a', 'b']], flows: [{ ret: { path: ['a', 'p'], steps: ['The ICMP time exceeded message travels back to PC1. This is how traceroute discovers each hop.'] }, name: 'Send into the loop', color: '#c8333b', path: ['p', 'a', 'b', 'a', 'b', 'a'], steps: ['PC1 sends with TTL 4 (small, to keep the demo short).', 'R1 thinks R2 is the way: TTL 3.', 'R2 thinks R1 is the way: TTL 2.', 'R1: TTL 1.', 'R2: TTL 0. Packet discarded.', 'R2 sends ICMP time exceeded (type 11) back to PC1. Without TTL the packet would loop forever.'] }], caption: 'A misconfigured route bounces packets between routers. TTL kills them.' },
    ],
  },
  cdnfacts: { items: [['Caches', 'static content at edge servers'], ['Cuts', 'latency and origin load'], ['Bonus', 'absorbs DDoS traffic'], ['Steering', 'DNS or anycast to the nearest edge']] },
  ttlnote: { items: [['IP TTL', 'hops left before discard'], ['DNS TTL', 'seconds a record may be cached'], ['Default', 'Windows 128, Linux 64, Cisco 255']] },
  vpn: { cmp: {"cols": ["Connects", "Protocol", "Client software", "Typical use"], "rows": [["Network to network", "IPSec, tunnel mode", "None; gateways build it", "Branch to HQ, always on"], ["One device to a network", "TLS/SSL or IPSec", "Yes, a VPN client", "Remote workers"], ["Browser to specific apps", "HTTPS", "None; just a browser", "Contractors, unmanaged devices"]]},
    title: 'VPN types', layout: 'chips', items: [
      { k: 'Site-to-site', color: C.rt, facts: [['Between', 'two gateways'], ['Usually', 'IPSec tunnel mode'], ['User sees', 'nothing']], text: 'Joins whole networks, such as a branch to HQ, over the Internet. Always on.' },
      { k: 'Client-to-site', color: C.lb, facts: [['Between', 'device and gateway'], ['Usually', 'TLS/SSL or IPSec'], ['Needs', 'a VPN client']], text: 'Remote access for one user. Full tunnel sends everything through HQ; split tunnel sends only corporate traffic.' },
      { k: 'Clientless', color: C.wl, facts: [['Between', 'browser and portal'], ['Uses', 'HTTPS'], ['Needs', 'only a browser']], text: 'A web portal publishes specific apps. No client install.' },
    ],
  },
  which: {
    title: 'Pick the appliance', items: [
      { q: 'Spread HTTPS requests across six web servers and remove failed ones automatically.', o: ['Load balancer', 'Proxy', 'IDS'], a: 0, why: 'Load balancers use a VIP and health checks.' },
      { q: 'Block known exploits in real time without a person stepping in.', o: ['IPS', 'IDS', 'NAS'], a: 0, why: 'Only an inline IPS can drop traffic itself.' },
      { q: 'Give servers block-level storage over a dedicated Fibre Channel network.', o: ['SAN', 'NAS', 'CDN'], a: 0, why: 'SAN = block level, dedicated network.' },
      { q: 'Filter which websites employees can visit and log it.', o: ['Forward proxy', 'Reverse proxy', 'Load balancer'], a: 0, why: 'A forward proxy acts for internal clients.' },
      { q: 'Manage 200 lightweight APs from one place.', o: ['Wireless LAN controller', 'Layer 3 switch', 'Router'], a: 0, why: 'A WLC configures and coordinates lightweight APs.' },
      { q: 'Serve video to users worldwide with low latency.', o: ['CDN', 'SAN', 'VPN'], a: 0, why: 'A CDN caches content at edges near users.' },
      { q: 'Make sure calls stay clear when the WAN link is busy.', o: ['QoS', 'TTL', 'NAT'], a: 0, why: 'QoS prioritizes voice traffic.' },
      { q: 'Watch a copy of traffic and alert the SOC, with no risk of blocking anything.', o: ['IDS', 'IPS', 'Firewall'], a: 0, why: 'An IDS is out of band and passive.' },
    ],
  },
};

export default {
  id: '1-2',
  minutes: 38,
  summary: 'What each network appliance does and where it sits, plus CDNs, VPNs, QoS, and TTL.',
  data,
  sections: [
    { id: 'map', title: 'Appliances in place', covers: [0], html: `
<p class="lede">Every appliance on the exam, in one network. Each can be a physical box or a virtual appliance.</p>
<div data-w="diagram" data-d="map"></div>
<p><b>Why so many boxes?</b> Each one reads a different part of the same packet:</p>
<div class="fig"><div class="bar"><b>What it reads decides what it can ask</b></div><div class="scroll"><table class="t"><thead><tr><th>Appliance</th><th>Reads</th><th>So it can ask</th></tr></thead><tbody>
<tr><td>Switch</td><td>MAC address</td><td>Which port is this device on?</td></tr>
<tr><td>Router</td><td>IP address</td><td>Which way is that network?</td></tr>
<tr><td>Firewall</td><td>Addresses, ports, connections</td><td>Is this conversation allowed?</td></tr>
<tr><td>Proxy, IPS, NGFW</td><td>Content</td><td>Is this page or file allowed?</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="appl"></div>
<div data-w="ask" data-d="askLb"></div>
<p><b>NAS or SAN?</b> Ask who looks after the files:</p>
<ul class="dense">
<li><b>NAS:</b> the box does. Clients ask for a <b>file</b>, and many can share it.</li>
<li><b>SAN:</b> the server does. It gets an empty disk, formats it, and reads and writes <b>blocks</b>.</li></ul>` },
    { id: 'idsips', title: 'Security appliances', covers: [0], html: `
<p class="lede">IDS and IPS use the same detection. The difference is placement.</p>
<div data-w="diagram" data-d="idsips"></div>
<div data-w="ask" data-d="askIps"></div>
<p>A <b>proxy</b> speaks for somebody else. Its name depends on whom it speaks for:</p>
<div data-w="diagram" data-d="proxy"></div>` },
    { id: 'cdn', title: 'Content delivery network', covers: [1], html: `
<p class="lede">A CDN answers from a cache near the user. Trace "Cached image via CDN" in the map above to compare.</p>
<ul class="dense">
<li><b>Without a CDN,</b> every picture travels from your site to every visitor, however far away.</li>
<li><b>With a CDN,</b> a server near the visitors keeps a copy. One fetch from your site serves many people.</li></ul>
<div data-w="keyfacts" data-d="cdnfacts"></div>
<div data-w="ask" data-d="askCdn"></div>` },
    { id: 'functions', title: 'VPN, QoS, and TTL', covers: [2], html: `
<p class="lede">Three functions, three questions: who can get in, who goes first, and when does a packet give up?</p>
<div data-w="explorer" data-d="vpn"></div>
<ul class="dense">
<li><b>Full tunnel:</b> all traffic passes the filters at HQ, but it also uses the HQ link twice.</li>
<li><b>Split tunnel:</b> web traffic goes straight out. That saves bandwidth, but skips those filters.</li></ul>
<h3>QoS</h3>
<p>QoS does not make a link faster. It decides <b>who waits</b> when the link is full.</p>
<div data-w="compare" data-d="qos"></div>
<div data-w="ask" data-d="askQos"></div>
<h3>TTL</h3>
<p>A lost packet must end somewhere. So each packet carries a counter, and every router subtracts 1.</p>
<div data-w="diagram" data-d="ttl"></div>
<div data-w="ask" data-d="askTtl"></div>
<div data-w="keyfacts" data-d="ttlnote"></div>
<div class="callout trap"><b>Exam trap</b> "TTL" can mean the IP hop counter or the DNS cache lifetime. Read the context.</div>` },
    { id: 'check', title: 'Check yourself', covers: [], html: `<div data-w="worked" data-d="choosecase"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'IDS is passive and out of band; IPS is inline and can block.',
    'NAS is file level (SMB, NFS). SAN is block level (Fibre Channel, iSCSI).',
    'Forward proxies serve clients; reverse proxies protect servers.',
    'A load balancer presents a virtual IP (VIP) and runs health checks.',
    'TTL is decremented by each router. At 0 the packet is dropped and ICMP type 11 is sent.',
    'Lightweight APs need a WLC. Autonomous APs are managed one at a time.',
  ],
  cards: [
    ['Router', 'Layer 3. Forwards packets between networks by IP address. Each interface is its own broadcast domain.'],
    ['Switch', 'Layer 2. Forwards frames by MAC address. Each port is its own collision domain.'],
    ['Layer 3 switch', 'A switch that can also route between VLANs.'],
    ['Stateful firewall', 'Tracks connection state and allows return traffic for permitted sessions.'],
    ['NGFW', 'Next-generation firewall: application awareness, user identity, IPS, URL filtering.'],
    ['IDS', 'Intrusion detection. Out of band (SPAN or tap). Alerts only.'],
    ['IPS', 'Intrusion prevention. Inline. Can drop or block traffic.'],
    ['Load balancer', 'Distributes connections across servers behind a VIP, with health checks.'],
    ['Forward proxy', 'Makes requests for internal clients: filtering, caching, logging.'],
    ['Reverse proxy', 'Sits in front of servers: TLS offload, caching, WAF, hides servers.'],
    ['NAS', 'File-level storage on the LAN over SMB or NFS.'],
    ['SAN', 'Block-level storage on a dedicated network: Fibre Channel, iSCSI, FCoE.'],
    ['Wireless LAN controller', 'Centrally manages lightweight access points.'],
    ['CDN', 'Content delivery network. Caches content at edge servers close to users.'],
    ['Site-to-site VPN', 'Gateway to gateway tunnel joining two networks, usually IPSec.'],
    ['Client-to-site VPN', 'Remote access for one device. Full tunnel or split tunnel.'],
    ['QoS', 'Classify, mark (DSCP), queue, police or shape traffic so critical traffic gets priority.'],
    ['DSCP EF', 'Expedited Forwarding, value 46. Used for voice.'],
    ['Policing vs shaping', 'Policing drops excess traffic. Shaping buffers it and sends later.'],
    ['TTL', 'IP hop counter. Each router decrements it; 0 = discard plus ICMP time exceeded.'],
    ['Default TTLs', 'Windows 128, Linux 64, many network devices 255.'],
  ],
  quiz: [
    { q: 'Which device should be placed inline to stop attacks in real time?', o: ['IDS', 'IPS', 'NAS', 'Proxy'], a: 1, why: 'An IPS sits in the traffic path and can drop malicious packets.' },
    { q: 'A company needs servers to access storage as if it were a local disk over Fibre Channel. Which solution fits?', o: ['NAS', 'SAN', 'CDN', 'Cloud file share'], a: 1, why: 'A SAN provides block-level storage over a dedicated network.' },
    { q: 'Which device presents a single virtual IP to clients and distributes requests among several servers?', o: ['Load balancer', 'Router', 'IDS', 'WLC'], a: 0, why: 'That is the job of a load balancer.' },
    { q: 'A user downloads a large file from a vendor and it comes from a server in their own city. Which technology made that possible?', o: ['VPN', 'CDN', 'QoS', 'SAN'], a: 1, why: 'A CDN serves cached content from an edge near the user.' },
    { q: 'Which statement about an IDS is correct?', o: ['It must be inline', 'It drops malicious packets', 'It analyzes a copy of traffic and alerts', 'It replaces the firewall'], a: 2, why: 'An IDS is passive and out of band.' },
    { q: 'An administrator wants to filter websites for employees and cache common content. Which appliance is best?', o: ['Reverse proxy', 'Forward proxy', 'Load balancer', 'NAS'], a: 1, why: 'Forward proxies act for internal clients.' },
    { q: 'Voice calls are choppy only when large backups run over the WAN. What should be configured?', o: ['QoS', 'A larger TTL', 'A SAN', 'NAT'], a: 0, why: 'QoS gives voice priority over bulk traffic.' },
    { q: 'What happens when a router decrements a packet\'s TTL to 0?', o: ['It forwards it to the default route', 'It discards it and sends ICMP time exceeded', 'It resets TTL to 255', 'It sends a TCP RST'], a: 1, why: 'TTL expiry triggers ICMP type 11, which traceroute relies on.' },
    { q: 'A ping reply shows TTL=61 from a Linux server. About how many routers are between you and it?', o: ['1', '3', '61', '67'], a: 1, why: 'Linux starts at 64. 64 minus 61 = 3 hops.' },
    { q: 'Which device is needed to centrally manage lightweight access points?', o: ['WLC', 'Layer 3 switch', 'Proxy', 'IPS'], a: 0, why: 'Lightweight APs are managed by a wireless LAN controller.' },
    { q: 'Which VPN type gives a remote user access to selected internal web apps with only a browser?', o: ['Site-to-site', 'Clientless', 'Full tunnel IPSec', 'GRE'], a: 1, why: 'Clientless VPNs use an HTTPS portal.' },
    { q: 'Which two are benefits of a virtual appliance compared with a physical one? (Choose two.)', o: ['Faster deployment', 'Dedicated ASIC performance', 'Easy scaling', 'No hypervisor required'], a: [0, 2], why: 'Virtual appliances deploy and scale quickly. Physical ones win on dedicated hardware performance.' },
  ],
};
