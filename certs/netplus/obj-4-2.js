// Objective 4.2: attack types and their impact.
const C = { l2: '#3451d1', dns: '#0e9f8e', wl: '#d4890b', dos: '#c8333b', soc: '#8e4ec6', mal: '#5b6475' };

const data = {
  atk: {
    title: 'Network attacks', layout: 'chips',
    cmp: { cols: ['Layer', 'How it works', 'Impact', 'Defense'], rows: [
      ['3-7', 'Flood a target with more traffic or requests than it can handle; DDoS uses a botnet', 'Availability', 'Upstream scrubbing, rate limits, redundancy'],
      ['2', 'Switch spoofing (negotiate a trunk with DTP) or double tagging (two 802.1Q tags)', 'Reach another VLAN', 'Disable DTP, unused native VLAN, access ports static'],
      ['2', 'Send thousands of fake source MACs until the CAM table is full', 'Switch floods every frame: eavesdropping', 'Port security (max MACs)'],
      ['2', 'Unsolicited ARP replies map the gateway IP to the attacker MAC', 'On-path; sniff or alter traffic', 'Dynamic ARP inspection (DAI)'],
      ['7', 'Forged DNS answers in a resolver cache or on the wire', 'Users sent to fake sites', 'DNSSEC, patched resolvers, DoH/DoT'],
      ['2-3', 'Unauthorized DHCP server hands out its own gateway and DNS', 'On-path or outage', 'DHCP snooping (trusted ports)'],
      ['1-2', 'Unauthorized access point plugged into the wired LAN', 'Backdoor around the firewall', 'WIPS scans, 802.1X on ports'],
      ['1-2', 'Fake AP with the same SSID as yours, often stronger signal', 'Credential theft, on-path', 'WPA3/802.1X with server cert validation'],
      ['any', 'Attacker sits between two parties and relays traffic (formerly man-in-the-middle)', 'Confidentiality and integrity', 'Encryption with certificate validation'],
    ] },
    items: [
      { k: 'DoS / DDoS', color: C.dos, text: 'Denial of service from one source; distributed denial of service from thousands of compromised devices (a botnet). Volumetric floods fill the pipe, protocol attacks (SYN flood) exhaust state tables, application attacks hammer one expensive page. Reflection and amplification spoof the victim\'s IP so DNS or NTP servers send large replies to it.', trap: 'If many sources are involved, it is DDoS. You cannot block one IP to stop it.' },
      { k: 'VLAN hopping', color: C.l2, text: '<b>Switch spoofing:</b> the attacker\'s PC speaks DTP and becomes a trunk, gaining every VLAN. <b>Double tagging:</b> the outer tag matches the native VLAN, the first switch strips it, the inner tag sends the frame into the target VLAN. One way only.' },
      { k: 'MAC flooding', color: C.l2, text: 'The switch CAM table has a fixed size. Fill it with fake addresses and the switch can no longer learn, so it floods unknown unicast out every port, like a hub. Now the attacker sees everyone\'s traffic.' },
      { k: 'ARP poisoning', name: 'ARP poisoning / spoofing', color: C.l2, text: 'ARP has no authentication. The attacker tells the victim "10.10.20.1 is at my MAC" and tells the gateway "the victim is at my MAC". Traffic now flows through the attacker. Step through it below.' },
      { k: 'DNS poisoning', name: 'DNS poisoning / spoofing', color: C.dns, text: 'Poisoning corrupts a resolver\'s cache so everyone using it gets the bad answer until the TTL expires. Spoofing races a fake reply back to one client. A hosts file change on one PC has the same effect locally.' },
      { k: 'Rogue DHCP', color: C.l2, text: 'Often an accident: a home router plugged in backwards. Clients get the wrong subnet and lose access. On purpose, it sets the attacker as gateway or DNS server.' },
      { k: 'Rogue AP', color: C.wl, text: 'Any AP not authorized by IT. Even a well-meaning employee\'s AP bypasses your wireless security policy.' },
      { k: 'Evil twin', color: C.wl, text: 'A rogue AP built to impersonate yours: same SSID, maybe a captive portal asking for credentials. Clients roam to the strongest signal.', trap: 'Evil twin = impersonates a legit SSID. Rogue AP = any unauthorized AP.' },
      { k: 'On-path', color: C.soc, text: 'The goal behind ARP poisoning, rogue DHCP, evil twins, and DNS spoofing. Once in the path, the attacker can capture, modify, or downgrade traffic. TLS with proper certificate checks defeats most of it.' },
    ],
  },
  arp: {
    title: 'ARP poisoning: watch the traffic get hijacked',
    intro: 'Devices on a local network use ARP (Address Resolution Protocol) to learn which MAC address belongs to an IP address, and they believe any ARP reply they hear. The attacker exploits that by lying to both the victim and the gateway, so their traffic quietly detours through the attacker.',
    vb: [660, 290],
    nodes: [
      { id: 'pc', x: 102, y: 210, label: 'Victim PC', sub: '.1 is at gateway MAC' },
      { id: 'sw', x: 330, y: 210, label: 'Switch' },
      { id: 'atk', x: 330, y: 60, label: 'Attacker', sub: '10.10.20.66' },
      { id: 'gw', x: 558, y: 210, label: 'Gateway', sub: '.50 is at victim MAC' },
      { id: 'net', x: 558, y: 60, label: 'Internet' },
    ],
    edges: [['pc', 'sw'], ['sw', 'atk'], ['sw', 'gw'], ['gw', 'net']],
    mobile: { vb: [290, 312], pos: { pc: [70, 40], net: [222, 40], sw: [70, 160], gw: [222, 160], atk: [70, 276] } },
    steps: [
      { ph: 'Before the attack', color: '#1a7f4b', path: ['pc', 'sw', 'gw', 'net'], l: 'Web request', t: 'The victim (10.10.20.50) sends Internet traffic to its gateway (10.10.20.1). Its ARP cache says which MAC address the gateway has, so the switch delivers the frame straight to the gateway.' },
      { ph: 'Before the attack', color: '#1a7f4b', path: ['net', 'gw', 'sw', 'pc'], l: 'Reply', t: 'The reply comes straight back. The attacker never sees any of it.' },
      { ph: 'The attacker lies', color: '#c8333b', path: ['atk', 'sw', 'pc'], l: 'Fake ARP reply', t: 'The attacker sends an ARP reply nobody asked for: "10.10.20.1 is at MY MAC address." ARP cannot check this, so the victim overwrites its cache.', subs: { pc: '!.1 is at ATTACKER MAC' } },
      { ph: 'The attacker lies', color: '#c8333b', path: ['atk', 'sw', 'gw'], l: 'Fake ARP reply', t: 'The same lie to the gateway: "10.10.20.50 is at MY MAC address." Now both sides have a poisoned cache.', subs: { gw: '!.50 is at ATTACKER MAC' } },
      { ph: 'Traffic is hijacked', color: '#d4890b', path: ['pc', 'sw', 'atk'], l: 'Web request', t: 'The victim still thinks it is talking to the gateway. But it addresses the frame to the MAC from its poisoned cache, so the switch delivers it to the attacker.' },
      { ph: 'Traffic is hijacked', color: '#d4890b', path: ['atk', 'sw', 'gw', 'net'], l: 'Forwarded', t: 'The attacker reads it, and can change it, then passes it on to the real gateway so nothing looks broken.' },
      { ph: 'Traffic is hijacked', color: '#d4890b', path: ['net', 'gw', 'sw', 'atk'], l: 'Reply', t: 'The gateway\'s cache is poisoned too, so the reply goes to the attacker first.' },
      { ph: 'Traffic is hijacked', color: '#d4890b', path: ['atk', 'sw', 'pc'], l: 'Reply', t: 'The attacker hands the reply to the victim. The attacker is now in the middle of every conversation: an on-path attack.' },
    ],
  },
  hop: {
    title: 'VLAN hopping by double tagging', step: true, rows: [
      { label: 'Attacker sends', parts: [['Outer tag: VLAN 1 (native)', '#c8333b', 2], ['Inner tag: VLAN 10', '#3451d1', 2], ['Payload', '#5b6475', 2]], note: 'The attacker sits on an access port in VLAN 1, which is also the trunk\'s native VLAN.' },
      { label: 'Switch 1', parts: [['strips native tag', '#c8333b', 1], ['Inner tag: VLAN 10', '#3451d1', 2], ['Payload', '#5b6475', 2]], note: 'Native VLAN traffic crosses a trunk untagged, so SW1 removes the outer tag and forwards the frame onto the trunk.' },
      { label: 'Switch 2', parts: [['Reads tag: VLAN 10', '#3451d1', 3], ['Payload', '#5b6475', 2]], note: 'SW2 sees a frame tagged VLAN 10 and delivers it into the server VLAN. Replies cannot come back, so this is one way.' },
      { label: 'Defense', parts: [['Native VLAN = unused VLAN', '#1a7f4b', 2], ['Tag native VLAN', '#1a7f4b', 1.5], ['Disable DTP: switchport nonegotiate', '#1a7f4b', 2.5]], note: 'Put no users in the native VLAN, and hard-code access and trunk ports so switch spoofing cannot form a trunk.' },
    ],
  },
  soc: {
    title: 'Social engineering and malware', cap: 'Tap a card to flip it.',
    items: [
      { front: 'Phishing', sub: 'email', cat: 'Social', color: C.soc, back: 'Fraudulent email that gets users to click, open, or enter credentials. Spear phishing targets one person; whaling targets executives; vishing is by voice; smishing by SMS.' },
      { front: 'Dumpster diving', sub: 'trash', cat: 'Social', color: C.soc, back: 'Searching discarded paper and hardware for passwords, network diagrams, and names. Defense: shredding and secure disposal.' },
      { front: 'Shoulder surfing', sub: 'watching', cat: 'Social', color: C.soc, back: 'Watching someone type a password or PIN. Defense: privacy screens and awareness.' },
      { front: 'Tailgating', sub: 'following in', cat: 'Social', color: C.soc, back: 'Following an authorized person through a secured door. Piggybacking is the same with the person\'s consent. Defense: access control vestibules (mantraps) and training.' },
      { front: 'Virus', sub: 'needs a host', cat: 'Malware', color: C.mal, back: 'Attaches to a file and spreads when the user runs it.' },
      { front: 'Worm', sub: 'self-spreading', cat: 'Malware', color: C.mal, back: 'Spreads across the network on its own by exploiting vulnerabilities. Can saturate links.' },
      { front: 'Ransomware', sub: 'encrypts data', cat: 'Malware', color: C.mal, back: 'Encrypts files and demands payment. Offline, immutable backups are the real defense.' },
      { front: 'Trojan', sub: 'disguised', cat: 'Malware', color: C.mal, back: 'Looks like legitimate software, but carries a hidden payload such as a remote access tool.' },
      { front: 'Botnet', sub: 'zombie army', cat: 'Malware', color: C.mal, back: 'Compromised devices controlled from a command-and-control server. The engine behind DDoS.' },
    ],
  },
  sym: {
    title: 'Name the attack from the symptom', buckets: ['ARP poisoning', 'Rogue DHCP', 'MAC flooding', 'DDoS', 'Evil twin'], items: [
      ['Two IPs in arp -a share one MAC, including the gateway', 'ARP poisoning', ''],
      ['New clients get 192.168.1.x addresses on a 10.10.20.0/24 network', 'Rogue DHCP', 'A home router is handing out its own range.'],
      ['Switch CAM table full; a laptop sees other users\' traffic', 'MAC flooding', ''],
      ['Website down; logs show traffic from 40,000 IPs', 'DDoS', ''],
      ['Two "CorpWiFi" networks appear, one with a login page asking for domain credentials', 'Evil twin', ''],
      ['The gateway\'s MAC changes in the ARP cache every few seconds', 'ARP poisoning', ''],
      ['ipconfig shows a DHCP server address nobody recognizes', 'Rogue DHCP', ''],
    ],
  },
  which: {
    title: 'Pick the impact', items: [
      { q: 'Which attack mainly hurts availability?', o: ['DDoS', 'Shoulder surfing', 'Evil twin'], a: 0, why: 'Overwhelms capacity.' },
      { q: 'Which attack lets the switch behave like a hub?', o: ['MAC flooding', 'DNS poisoning', 'Phishing'], a: 0, why: 'Full CAM table, unknown unicast flooding.' },
      { q: 'What makes double tagging possible?', o: ['Users in the native VLAN of a trunk', 'WPA2', 'DHCP snooping'], a: 0, why: 'The native tag is stripped.' },
      { q: 'Which describes ransomware?', o: ['Encrypts data and demands payment', 'Copies itself across the network on its own', 'Hides inside a fake app'], a: 0, why: 'Worm and trojan are the others.' },
    ],
  },
};

export default {
  id: '4-2',
  minutes: 35,
  summary: 'What each attack does, which layer it hits, how to spot it, and what stops it.',
  data,
  sections: [
    { id: 'all', title: 'Attacks side by side', covers: [0, 1, 2, 3, 4, 5, 6, 7], html: `
<p class="lede">Nine network attacks on one table. Tap a name for the story behind it.</p>
<div data-w="explorer" data-d="atk"></div>` },
    { id: 'l2', title: 'Layer 2 attacks up close', covers: [1, 3, 7], html: `
<p class="lede">Most LAN attacks abuse protocols that trust everyone. Step through two of them.</p>
<div data-w="pflow" data-d="arp"></div>
<p class="lede"><b>The defense:</b> Dynamic ARP Inspection (DAI) on the switch checks every ARP reply against its DHCP snooping records and drops the lies.</p>
<div data-w="layers" data-d="hop"></div>
<p class="lede">What ARP poisoning looks like from the victim. Here everything is healthy: one MAC per IP.</p>
<div data-w="term" data-dev="PC1" data-cmds='["arp -a","ipconfig /all"]'></div>` },
    { id: 'soc', title: 'Social engineering and malware', covers: [8, 9], html: `
<p class="lede">The people attacks and the software that follows them in.</p>
<div data-w="flipgrid" data-d="soc"></div>` },
    { id: 'spot', title: 'Spot the attack', covers: [0, 2, 3, 5, 6], html: `
<p class="lede">Exam questions describe symptoms. Match each to its attack.</p>
<div data-w="sorter" data-d="sym"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'DoS = one source. DDoS = many sources (botnet).',
    'MAC flooding fills the CAM table; port security stops it.',
    'ARP poisoning enables on-path attacks; dynamic ARP inspection stops it.',
    'Rogue DHCP is stopped by DHCP snooping, which marks only uplinks as trusted.',
    'Double tagging needs the attacker in the native VLAN and only works one way.',
    'Evil twin impersonates your SSID. A rogue AP is any unauthorized AP.',
    'Tailgating is without consent; piggybacking is with consent.',
    'Worms spread by themselves; viruses need a user to run something.',
  ],
  cards: [
    ['DoS', 'Denial of service from one source.'],
    ['DDoS', 'Distributed denial of service from many compromised hosts.'],
    ['Botnet', 'Network of compromised devices under attacker control.'],
    ['VLAN hopping', 'Reaching another VLAN via switch spoofing or double tagging.'],
    ['Switch spoofing', 'Attacker negotiates a trunk using DTP.'],
    ['Double tagging', 'Two 802.1Q tags; outer native tag stripped, inner delivers to target VLAN.'],
    ['MAC flooding', 'Overflowing the CAM table so the switch floods all frames.'],
    ['ARP poisoning', 'Forged ARP replies that redirect traffic through the attacker.'],
    ['DNS poisoning', 'Corrupting DNS cache or answers to redirect users.'],
    ['Rogue DHCP server', 'Unauthorized DHCP server handing out bad settings.'],
    ['Rogue AP', 'Unauthorized wireless access point on the network.'],
    ['Evil twin', 'Malicious AP impersonating a legitimate SSID.'],
    ['On-path attack', 'Attacker intercepts and relays traffic between two parties.'],
    ['Phishing', 'Fraudulent messages to steal credentials or deliver malware.'],
    ['Dumpster diving', 'Searching trash for sensitive information.'],
    ['Shoulder surfing', 'Observing someone entering credentials.'],
    ['Tailgating', 'Following an authorized person into a secure area.'],
    ['Ransomware', 'Malware that encrypts data and demands payment.'],
    ['Worm', 'Self-replicating malware that spreads over the network.'],
    ['Trojan', 'Malware disguised as legitimate software.'],
  ],
  quiz: [
    { q: 'A switch starts forwarding all traffic out every port after receiving thousands of frames with random source MACs. What attack is this?', o: ['MAC flooding', 'ARP poisoning', 'VLAN hopping', 'DNS poisoning'], a: 0, why: 'CAM table overflow.' },
    { q: 'Which control prevents rogue DHCP servers?', o: ['DHCP snooping', 'Port mirroring', 'STP', 'NAT'], a: 0, why: 'Only trusted ports may send offers.' },
    { q: 'Which control prevents ARP poisoning?', o: ['Dynamic ARP inspection', 'BPDU guard', 'PoE', 'QoS'], a: 0, why: 'DAI.' },
    { q: 'An attacker sends frames with two 802.1Q tags. What is this?', o: ['Double tagging', 'Switch spoofing', 'MAC flooding', 'Evil twin'], a: 0, why: 'VLAN hopping variant.' },
    { q: 'Users see two networks with the company SSID; one asks for credentials on a web page. What is this?', o: ['Evil twin', 'Rogue DHCP', 'Wardriving', 'Bluejacking'], a: 0, why: 'Impersonation.' },
    { q: 'Which attack uses thousands of compromised IoT devices to overwhelm a website?', o: ['DDoS', 'DoS', 'On-path', 'Phishing'], a: 0, why: 'Distributed.' },
    { q: 'Users are sent to a fake banking site even when typing the correct URL. Which attack is most likely?', o: ['DNS poisoning', 'MAC flooding', 'Tailgating', 'VLAN hopping'], a: 0, why: 'Name resolution was corrupted.' },
    { q: 'An unknown person follows an employee through a badge door. What is this?', o: ['Tailgating', 'Shoulder surfing', 'Phishing', 'Dumpster diving'], a: 0, why: 'Physical.' },
    { q: 'Which malware spreads without user action?', o: ['Worm', 'Virus', 'Trojan', 'Adware'], a: 0, why: 'Self-propagating.' },
    { q: 'An employee connects a consumer wireless router to a wall jack. What is it?', o: ['Rogue AP', 'Evil twin', 'Honeypot', 'Captive portal'], a: 0, why: 'Unauthorized AP, not impersonating.' },
  ],
};
