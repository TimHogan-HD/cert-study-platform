// Objective 3.5: network access and management methods.
const C = { user: '#5b6475', hq: '#3451d1', net: '#5b6475', saas: '#0e9f8e', fw: '#c8333b', jump: '#d4890b', dev: '#0e9f8e', oob: '#8e4ec6' };

const tun = (split) => ({
  name: split ? 'Split tunnel' : 'Full tunnel', vb: [720, 270],
  nodes: [
    { id: 'u', x: 90, y: 135, label: 'Remote laptop', sub: 'home Wi-Fi', color: C.user },
    { id: 'inet', x: 300, y: 135, label: 'Internet', color: C.net },
    { id: 'hq', x: 520, y: 60, label: 'HQ VPN gateway', sub: 'firewall, web filter', color: C.hq, info: split ? 'Only corporate subnets are routed into the tunnel.' : 'Every packet from the laptop arrives here first, gets inspected, then goes to its destination.' },
    { id: 'app', x: 650, y: 150, label: 'Intranet app', sub: '10.10.10.20', color: C.dev },
    { id: 'saas', x: 520, y: 230, label: 'YouTube / SaaS', color: C.saas },
  ],
  edges: [['u', 'inet'], ['inet', 'hq', 'VPN tunnel'], ['hq', 'app'], split ? ['inet', 'saas', 'direct'] : ['hq', 'saas']],
  flows: [
    { name: 'Open the intranet', path: ['u', 'inet', 'hq', 'app'], steps: ['The laptop sends to 10.10.10.20.', 'It is encrypted into the tunnel across the Internet.', 'The VPN gateway decrypts it.', 'The intranet app receives it.'] },
    split
      ? { name: 'Watch a video', color: '#0e9f8e', path: ['u', 'inet', 'saas'], steps: ['The laptop requests a video.', 'Not a corporate destination, so it goes straight out the home connection.', 'Fast, and HQ bandwidth is spared, but HQ cannot inspect it.'] }
      : { name: 'Watch a video', color: '#d4890b', path: ['u', 'inet', 'hq', 'saas'], steps: ['The laptop requests a video.', 'It goes into the tunnel like everything else.', 'HQ inspects and filters it, then sends it out its own Internet link.', 'Secure and visible, but slower and it consumes HQ bandwidth.'] },
  ],
  caption: split ? '<b>Split tunnel:</b> only corporate traffic uses the VPN. Better performance, less load on HQ, but Internet traffic bypasses corporate security.' : '<b>Full tunnel:</b> all traffic goes through HQ. Every packet gets corporate inspection and policy, at the cost of speed and HQ bandwidth.',
});

const data = {
  start: {
    problem: 'It is 2 AM, and you work from home on the core switch. After one command, your SSH session freezes. The switch is running, but you cannot reach it. How do you get back in?',
    idea: 'Every way in <b>depends on something</b>: an address, a program, a working network. Choose the way whose needs are met when you use it, and let in only what is needed.',
    points: ['<b>Who connects?</b> A whole site, one person, or a program', '<b>What may pass?</b> Everything, one network, or one app', '<b>What must work first?</b> The network itself, or only a cable'],
    know: ['Choose between site-to-site, client-to-site, and clientless VPN', 'Explain why a remote user reaches one network and not another', 'Say what SSH, a GUI, an API, and the console need before they work', 'Explain what a jump box stops', 'Plan a way in that survives a network failure'],
  },
  askPortal: {
    q: 'A contractor uses the clientless portal for the wiki. Now they also need a desktop program that talks to a server on its own TCP port. The portal does not list it. Why does the program not connect?',
    o: [
      ['The portal does not encrypt traffic', false, 'It uses HTTPS, so it does. What is on the contractor\'s side: a network connection, or a web page?'],
      ['The program has no path into the network', true, 'The browser has a web session with the portal, but the laptop did not join the network. The program needs a published session, such as RDP, or a VPN client.'],
      ['The contractor needs a site-to-site VPN', false, 'That joins two networks with a gateway at each end. How many devices need access here?'],
    ],
  },
  splitwork: {
    title: 'The VPN is up, but one server is missing', q: 'A remote user opens the intranet (10.10.10.20), but not the new file server in the branch (10.30.5.9). (A made-up case.)',
    rows: [
      ['VPN connected. The intranet opens.', 'Is the VPN broken? No, the intranet would fail too. So look at <b>where</b> the packets go.', 'Read the routes on the laptop: <code>route print</code>'],
      ['10.10.0.0/16 goes into the VPN. 0.0.0.0/0 goes to the home router.', 'This is a split tunnel. 10.30.5.9 is not in 10.10.0.0/16, so the default route takes it.', 'The packet goes to the home router, which cannot reach the branch.'],
      ['A full tunnel would send everything to HQ.', 'That repairs it, but every video then uses the HQ line too. The problem is one missing network.', 'Add 10.30.0.0/16 to the networks of the split tunnel.'],
      ['After reconnecting: a new route, 10.30.0.0/16 into the VPN.', 'A route only shows that the packet goes the right way. The firewall can still block it.', 'Open the file server to be sure.'],
    ],
    end: 'some things work and others do not? Compare the destination with the networks that go into the tunnel.',
  },
  askFirst: {
    q: 'A switch comes straight out of the box. You connect your laptop to a normal port and try SSH. Why does it not work?',
    o: [
      ['SSH works only through a jump box', false, 'That is a rule you can add later. What does your SSH client need to know to start a connection?'],
      ['The network cable has the wrong pinout', false, 'Modern ports sort that out themselves, and the link comes up. What is missing one level higher?'],
      ['It has no address, keys, or user yet', true, 'SSH needs all three. The console needs none of them, so the first setup starts there. Some devices can also fetch their first setup from a server.'],
    ],
  },
  askJump: {
    q: 'Malware runs on the PC of an admin, and has learned the password of a switch. The switch accepts SSH only from the jump box. What stops the malware?',
    o: [
      ['The switch does not answer the address of that PC', true, 'A stolen password is not enough: the connection must also come from the jump box. And to get in there, the attacker needs MFA and leaves a record.'],
      ['SSH encrypts the password, so it is useless', false, 'Encryption protects it on the way. The malware already has it. What else does the switch check?'],
      ['Nothing, the password opens the switch', false, 'It would, from the right place. Where does the connection come from here?'],
      ['The jump box scans the PC for malware', false, 'It has no control over that PC. What does the switch see first when somebody connects?'],
    ],
  },
  askBand: {
    q: 'All switches are managed in their own VLAN 99. The core switch loses power. Can you still manage an access switch behind it?',
    o: [
      ['Yes, because VLAN 99 is separate from user traffic', false, 'Separate in the tags, yes. But which cables and switches carry VLAN 99?'],
      ['Yes, because the access switch still has power', false, 'It runs, but how do your packets get there?'],
      ['Yes, spanning tree finds another way', false, 'Only if there is another way. Here, everything goes through the core. What do you need instead?'],
      ['No, VLAN 99 crosses the same core switch', true, 'A VLAN separates traffic, not hardware. So a management VLAN is still in-band. Out-of-band needs cables and a link of its own.'],
    ],
  },
  askOob: {
    q: 'A console cable sends plain text, and nobody minds. Now a console server makes these ports reachable over a cellular link. What changes?',
    o: [
      ['Nothing, because the console port asks for no address', false, 'That is still true for the port itself. But who can now get to it?'],
      ['Being in the room is no longer required', true, 'The locked door was the protection. Now the way to the console server needs its own: SSH or a VPN, MFA, and logging. This back door opens every device.'],
      ['The console becomes in-band management', false, 'The link is still separate from production. What protected the port before?'],
    ],
  },
  recall: { id: 'n35', items: [
    ['A branch with 40 people needs the servers at headquarters all day. Which VPN, and why?', 'Site-to-site. The two gateways keep one tunnel for everybody, so no PC needs a client and no user has to do anything.'],
    ['What do you gain and lose with a split tunnel?', 'Internet traffic goes direct, so it is faster and spares the HQ line. But the security tools at HQ no longer see it.'],
    ['Why is a password plus a jump box safer than a password alone?', 'The device answers only the jump box. An attacker must first get through one hardened host with MFA, where every session is recorded.'],
    ['Why is a management VLAN not out-of-band?', 'It uses the same switches and cables as user traffic. When those fail, management fails with them.'],
    ['Your change cut off your own SSH session. What gets you back in?', ['The console, because it needs no working network:', 'on site: with a cable', 'from home: through a console server with its own link']],
  ] },
  vpns: {
    title: 'VPN types', layout: 'chips',
    cmp: { cols: ['Connects', 'Client', 'Typical protocol', 'Use'], rows: [
      ['Network to network', 'None; gateways do it', 'IPSec', 'Branch to HQ or cloud, always on'],
      ['One device to a network', 'VPN client installed', 'TLS/SSL or IPSec (IKEv2)', 'Remote staff on managed laptops'],
      ['Browser to selected apps', 'None; a web browser', 'HTTPS', 'Contractors, unmanaged devices'],
    ] },
    items: [
      { k: 'Site-to-site', color: '#3451d1', text: 'Two gateways build a permanent tunnel. Users at the branch do nothing.' },
      { k: 'Client-to-site', color: '#0e9f8e', text: 'Remote access VPN for one user. Choose full or split tunnel.' },
      { k: 'Clientless', color: '#d4890b', text: 'A web portal (HTTPS) that publishes specific internal web apps or RDP sessions. Nothing to install, limited to what the portal offers.' },
    ],
  },
  tunnel: { title: 'Full tunnel vs split tunnel', views: [tun(false), tun(true)] },
  tunnelcmp: {
    title: 'Pick a tunnel mode', tabs: [
      { name: 'Full tunnel', html: '<p style="margin:0">All traffic → HQ.</p>', caption: 'Choose when policy requires inspecting all traffic, on public Wi-Fi, or for compliance.' },
      { name: 'Split tunnel', html: '<p style="margin:0">Corporate subnets → HQ; everything else → local Internet.</p>', caption: 'Choose when HQ bandwidth is limited and heavy SaaS or video traffic should go direct.' },
    ],
    table: [['Internet traffic', 'Through HQ', 'Direct from the user'], ['Security visibility', 'Full', 'Corporate traffic only'], ['HQ bandwidth', 'High use', 'Low use'], ['User performance', 'Slower', 'Faster'], ['Risk', 'Lower', 'Laptop bridges home network and corporate']],
  },
  methods: {
    title: 'Connection methods', layout: 'chips',
    cmp: { cols: ['Path', 'Port / medium', 'Encrypted', 'Best for'], rows: [
      ['In-band (network)', 'TCP 22', 'Yes', 'Day-to-day CLI administration'],
      ['In-band (network)', 'HTTPS 443 (never plain HTTP 80)', 'Yes, with HTTPS', 'Dashboards, occasional tasks, less CLI-savvy staff'],
      ['In-band (network)', 'HTTPS REST, NETCONF (830), RESTCONF', 'Yes', 'Automation, scripts, integrations at scale'],
      ['Out-of-band (direct cable)', 'RJ45 or USB console, 9600 8N1', 'Not needed: physical access', 'First setup, recovery when the network is down'],
    ] },
    items: [
      { k: 'SSH', color: '#1a7f4b', text: 'Encrypted command line. Replace Telnet everywhere. Use keys and limit source addresses with ACLs.' },
      { k: 'GUI', color: '#3451d1', text: 'A web interface on the device or a controller. Make sure it is HTTPS only.' },
      { k: 'API', color: '#8e4ec6', text: 'Programs talk to the device or controller, usually REST with JSON over HTTPS. The basis of automation and infrastructure as code.' },
      { k: 'Console', color: '#d4890b', text: 'A rollover or USB cable into the console port. Works with no IP configured at all, and when the network is broken.', trap: 'Console default settings: 9600 baud, 8 data bits, no parity, 1 stop bit.' },
    ],
  },
  jump: {
    title: 'Jump box', views: [{ name: 'Through a jump host', vb: [720, 280], mobile: {"groups": [{"x": 8, "y": 190, "w": 310, "h": 152, "label": "Management VLAN", "color": "#8e4ec6", "lb": true}], "pos": {"adm": [163, 30], "jb": [163, 120], "fw": [66, 222], "srv": [262, 222], "sw": [163, 290]}}, groups: [{ x: 540, y: 8, w: 224, h: 240, label: 'Management VLAN', color: C.oob }], nodes: [
      { id: 'adm', x: 66, y: 140, label: 'Admin laptop', sub: 'user VLAN', color: C.user, info: 'Admin workstations cannot reach device management addresses directly. Firewall rules allow only the jump box.' },
      { id: 'jb', x: 362, y: 140, label: 'Jump box', sub: 'MFA · logging · hardened', color: C.jump, info: '<b>Jump box / jump host / bastion.</b> A hardened, closely monitored server that admins log into first (with MFA), and from which they reach managed devices. One controlled, audited path in.' },
      { id: 'sw', x: 652, y: 60, label: 'Switches', sub: 'SSH only from jump box', color: C.dev },
      { id: 'fw', x: 652, y: 140, label: 'Firewalls', color: C.fw },
      { id: 'srv', x: 652, y: 220, label: 'Servers', color: C.hq },
    ], edges: [['adm', 'jb', 'RDP / SSH + MFA'], ['jb', 'sw'], ['jb', 'fw'], ['jb', 'srv']],
      flows: [{ name: 'Admin changes a switch', path: ['adm', 'jb', 'sw'], steps: ['The admin logs into the jump box with MFA. The session is recorded.', 'From the jump box, they SSH to the switch. The switch only accepts SSH from the jump box address.', 'The change is made, with a full audit trail.'] }],
      caption: 'Reduces the attack surface to one hardened host instead of every admin PC.' }],
  },
  band: {
    title: 'In-band vs out-of-band management',
    views: [
      { name: 'In-band', vb: [720, 250], mobile: {"pos": {"adm": [180, 35], "core": [180, 125], "r1": [80, 225], "sw": [280, 225]}}, nodes: [
        { id: 'adm', x: 90, y: 125, label: 'Admin', color: C.user },
        { id: 'core', x: 300, y: 125, label: 'Core switch', color: C.dev },
        { id: 'r1', x: 520, y: 60, label: 'Router', color: C.hq },
        { id: 'sw', x: 520, y: 190, label: 'Access switch', color: C.dev },
      ], edges: [['adm', 'core', 'production'], ['core', 'r1', 'production'], ['core', 'sw', 'production']],
        flows: [{ name: 'SSH to the router', path: ['adm', 'core', 'r1'], steps: ['The admin connects.', 'Management traffic shares the production network.', 'Works, until the core switch is the thing that is broken.'] }],
        caption: '<b>In-band:</b> management rides the same network as user traffic (often in its own VLAN). Cheap, but if the network fails you lose management with it.' },
      { name: 'Out-of-band', vb: [720, 290], mobile: {"groups": [{"x": 140, "y": 108, "w": 178, "h": 206, "label": "Separate OOB network", "color": "#8e4ec6", "lb": true}], "pos": {"adm": [163, 30], "core": [62, 140], "cs": [229, 150], "con": [229, 260], "r1": [62, 260]}, "wrap": ["cs"]}, groups: [{ x: 224, y: 186, w: 474, h: 86, label: 'Separate OOB network', color: C.oob, lb: true }], nodes: [
        { id: 'adm', x: 90, y: 110, label: 'Admin', color: C.user },
        { id: 'core', x: 320, y: 50, label: 'Core switch', sub: 'down', color: '#9aa0aa' },
        { id: 'r1', x: 620, y: 50, label: 'Router', color: C.hq },
        { id: 'cs', x: 320, y: 220, label: 'Console server', sub: 'own Internet / LTE', color: C.oob, info: 'A console server (terminal server) wired to every device\'s console port, reachable through its own path such as a separate ISP link or a cellular modem.' },
        { id: 'con', x: 620, y: 220, label: 'Console ports', sub: 'every device', color: C.oob },
      ], edges: [['adm', 'core', 'failed'], ['adm', 'cs', 'LTE link'], ['cs', 'con', 'console cables'], ['con', 'r1']],
        flows: [{ name: 'Fix the router anyway', color: '#8e4ec6', path: ['adm', 'cs', 'con', 'r1'], steps: ['Production is down, so the admin connects to the console server over its own LTE link.', 'The console server reaches the router\'s console port directly.', 'Out-of-band session established.', 'The admin fixes the router with no dependency on the broken network.'] }],
        caption: '<b>Out-of-band:</b> a separate path (console server, dedicated management network, cellular) that still works when production does not.' },
    ],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Remote users saturate the HQ Internet link streaming video over the VPN.', o: ['Split tunnel', 'Full tunnel', 'Clientless VPN'], a: 0, why: 'Send non-corporate traffic direct.' },
      { q: 'Contractors on personal laptops need one internal web app, with nothing installed.', o: ['Clientless VPN portal', 'Site-to-site VPN', 'Console access'], a: 0, why: 'Browser only.' },
      { q: 'A new switch has no IP address yet. How do you configure it?', o: ['Console cable', 'SSH', 'API'], a: 0, why: 'Console needs no network.' },
      { q: 'Push the same VLAN change to 300 switches.', o: ['API / automation', 'GUI one by one', 'Console'], a: 0, why: 'Scale with APIs.' },
      { q: 'Device management must work even during a core outage.', o: ['Out-of-band management', 'In-band management VLAN', 'Split tunnel'], a: 0, why: 'Separate path.' },
      { q: 'Admins must reach devices through one hardened, audited host.', o: ['Jump box', 'Clientless VPN', 'Proxy server'], a: 0, why: 'Bastion host.' },
    ],
  },
};

export default {
  id: '3-5',
  minutes: 32,
  summary: 'Reach the network remotely with the right VPN, manage devices with the right method, and keep a way in when things break.',
  data,
  sections: [
    { id: 'vpn', title: 'Site-to-site and client-to-site VPNs', covers: [0, 1], html: `
<p class="lede">Gateways join networks; clients join one device; portals publish apps. Then decide where Internet traffic goes.</p>
<ul class="dense">
<li><b>What a VPN does:</b> it encrypts packets and sends them through the Internet, as if there were a private cable.</li>
<li><b>The first question:</b> where does the tunnel end? At a gateway, on a laptop, or in a browser?</li></ul>
<div data-w="explorer" data-d="vpns"></div>
<div data-w="ask" data-d="askPortal"></div>
<div data-w="diagram" data-d="tunnel"></div>
<div data-w="compare" data-d="tunnelcmp"></div>
<div data-w="worked" data-d="splitwork"></div>` },
    { id: 'methods', title: 'Connection methods', covers: [2], html: `
<p class="lede">SSH for the CLI, a GUI for dashboards, APIs for scale, and the console for when all else fails.</p>
<div class="fig"><div class="bar"><b>What must be there first</b></div><div class="scroll"><table class="t"><thead><tr><th>Method</th><th>It needs</th><th>Network down?</th></tr></thead><tbody>
<tr><td>SSH</td><td>IP address, keys, an account</td><td>Does not work</td></tr>
<tr><td>GUI</td><td>IP address, web server on the device, an account</td><td>Does not work</td></tr>
<tr><td>API</td><td>IP address, API turned on, a login or token for the program</td><td>Does not work</td></tr>
<tr><td>Console</td><td>A cable, from your laptop or a console server</td><td><b>Still works</b></td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="methods"></div>
<div data-w="ask" data-d="askFirst"></div>` },
    { id: 'jump', title: 'Jump boxes', covers: [3], html: `
<p class="lede">One hardened door in, instead of every admin PC.</p>
<div class="fig"><div class="bar"><b>20 admins, 200 devices</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Without a jump box</th><th>With a jump box</th></tr></thead><tbody>
<tr><td>Devices accept</td><td>20 PCs</td><td>One address</td></tr>
<tr><td>To protect well</td><td>20 PCs that also read mail</td><td>One hardened server</td></tr>
<tr><td>Record of who did what</td><td>Spread over 200 devices</td><td>In one place</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="jump"></div>
<div data-w="ask" data-d="askJump"></div>` },
    { id: 'oob', title: 'In-band vs out-of-band', covers: [4], html: `
<p class="lede">Trace a fix in both views. Only one works when the core is down.</p>
<ul class="dense">
<li><b>In-band:</b> you manage the network through the network itself.</li>
<li><b>Out-of-band:</b> you manage it through a second path that shares nothing with it.</li></ul>
<div data-w="diagram" data-d="band"></div>
<div data-w="ask" data-d="askBand"></div>
<div data-w="ask" data-d="askOob"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Full tunnel = everything through HQ (secure, slower). Split tunnel = only corporate traffic through the VPN.',
    'Clientless VPN = browser and HTTPS portal; nothing to install.',
    'SSH (22) replaces Telnet (23). Web GUIs should be HTTPS only.',
    'Console access works with no IP address and during outages: 9600 8N1.',
    'A jump box is a hardened, monitored host used as the only path to manage devices.',
    'Out-of-band management uses a separate path (console server, cellular, separate network).',
  ],
  cards: [
    ['Site-to-site VPN', 'Permanent tunnel between two network gateways.'],
    ['Client-to-site VPN', 'Remote access VPN from one device into a network.'],
    ['Clientless VPN', 'Browser-based HTTPS portal to selected apps.'],
    ['Full tunnel', 'All client traffic goes through the VPN.'],
    ['Split tunnel', 'Only traffic for corporate networks goes through the VPN.'],
    ['SSH', 'Secure Shell, TCP 22: encrypted CLI management.'],
    ['GUI management', 'Web interface for a device or controller; use HTTPS.'],
    ['API management', 'Programmatic access (REST, NETCONF) for automation.'],
    ['Console port', 'Direct serial management connection; works without network config.'],
    ['Jump box', 'Hardened intermediary host for administrative access.'],
    ['In-band management', 'Managing devices over the production network.'],
    ['Out-of-band management', 'Managing devices over a separate, dedicated path.'],
    ['Console server', 'Device that provides remote access to many console ports.'],
  ],
  quiz: [
    { q: 'Which VPN type permanently connects a branch office network to headquarters?', o: ['Site-to-site', 'Client-to-site', 'Clientless', 'Split tunnel'], a: 0, why: 'Gateways at both ends.' },
    { q: 'Remote users\' web browsing must be filtered by the corporate proxy. Which VPN setting?', o: ['Full tunnel', 'Split tunnel', 'Clientless', 'Site-to-site'], a: 0, why: 'All traffic through HQ.' },
    { q: 'What is a drawback of split tunneling?', o: ['Internet traffic bypasses corporate security controls', 'It uses more HQ bandwidth', 'Users cannot reach internal apps', 'It requires a console cable'], a: 0, why: 'Less visibility.' },
    { q: 'Which access method requires only a web browser?', o: ['Clientless VPN', 'IPSec client VPN', 'Site-to-site VPN', 'Console'], a: 0, why: 'HTTPS portal.' },
    { q: 'Which management method is best for configuring 500 devices consistently?', o: ['API', 'GUI', 'Console', 'Telnet'], a: 0, why: 'Automation.' },
    { q: 'Which connection method works on a brand-new router with no configuration?', o: ['Console', 'SSH', 'HTTPS GUI', 'SNMP'], a: 0, why: 'No IP needed.' },
    { q: 'What is the main purpose of a jump box?', o: ['Provide a single hardened, audited path for administrative access', 'Load balance web traffic', 'Cache DNS queries', 'Terminate site-to-site VPNs'], a: 0, why: 'Bastion host.' },
    { q: 'Network devices are managed through a cellular-connected console server. What is this?', o: ['Out-of-band management', 'In-band management', 'Split tunnel', 'Clientless VPN'], a: 0, why: 'Separate path.' },
    { q: 'Which protocol should replace Telnet for CLI management?', o: ['SSH', 'HTTP', 'FTP', 'SNMPv2c'], a: 0, why: 'Encrypted.' },
    { q: 'Management traffic shares a VLAN-separated path on the production switches. What is this?', o: ['In-band management', 'Out-of-band management', 'Console access', 'Jump box'], a: 0, why: 'Same network, even if a separate VLAN.' },
  ],
};
