// Objective 4.3: security features, defense techniques, and solutions.
const C = { fw: '#c8333b', in: '#3451d1', dmz: '#d4890b', net: '#5b6475', ok: '#1a7f4b', nac: '#0e9f8e', id: '#8e4ec6' };

const data = {
  start: {
    problem: 'A visitor plugs a laptop into a free wall jack in the lobby. A minute later, the laptop has an address and sees the file server. Which settings should have stopped that?',
    idea: '<b>Allow what is needed, and refuse everything else.</b> Each feature in this lesson does that in a different place. If one fails, the next one still stands.',
    points: ['<b>The port:</b> unused ports off, port security', '<b>The user or device:</b> 802.1X, posture', '<b>The packet:</b> ACLs, URL and content filters', '<b>The zone:</b> a screened subnet for public servers'],
    know: ['Harden a new switch before it goes into use', 'Choose between port security, 802.1X, and MAC filtering', 'Bring back a port that port security shut down', 'Find the line in an ACL that blocks too much', 'Explain why a public server gets its own zone'],
  },
  askUnused: {
    q: 'An unused port is shut down. Why put it in the unused VLAN 999 as well?',
    o: [
      ['A port that is shut down still passes broadcasts', false, 'It passes nothing at all. But will it stay shut down forever?'],
      ['The shutdown command works only in VLAN 999', false, 'It works in every VLAN. What if somebody turns the wrong port on?'],
      ['If somebody turns it on by mistake, it leads nowhere', true, 'VLAN 999 has no gateway and no servers. So one mistake is not enough to get in. That is the idea of layers: each one expects the other to fail.'],
    ],
  },
  portwork: {
    title: 'A port that turned itself off', q: 'A desk has no network since this morning. The port is Gi1/0/7. (A made-up case.)',
    rows: [
      ['<code>show interfaces status</code>: <b>err-disabled</b>', 'A bad cable? Then it would say notconnect. Err-disabled means the <b>switch</b> turned it off.', 'Ask why: <code>show port-security interface gi1/0/7</code>'],
      ['Port Status: Secure-shutdown. Maximum MAC Addresses: 1. Security Violation Count: 1.', 'A second MAC address showed up. An attack? Possible, but look at the desk first.', 'Go there.'],
      ['A small switch under the desk, with two PCs.', 'Raise the maximum to 10? Then the port accepts almost anything.', 'Remove the small switch. Order a second wall jack.'],
      ['Only one PC is left. The port is still off.', 'It does not come back by itself, unless automatic recovery is set up.', '<code>shutdown</code>, then <code>no shutdown</code> on the port.'],
    ],
    end: 'find out who shut the port, remove the cause, then turn the port on. In that order, or it shuts down again.',
  },
  askDot1x: {
    q: 'All wired ports use 802.1X. The only RADIUS server is down. Nothing special is set up for that case. A user plugs in a laptop. What happens?',
    o: [
      ['The switch checks the password itself', false, 'In the figure, the switch only passes messages on. Who decides?'],
      ['The port stays closed for normal traffic', true, 'Nobody can say yes, so nobody gets in. So plan for it: a second RADIUS server, or a fallback VLAN for exactly this case.'],
      ['The port opens, because nobody said no', false, 'What was the state of the port before anybody answered?'],
      ['The laptop gets an address, but no Internet', false, 'DHCP is normal traffic too. What may pass before sign-in has succeeded?'],
    ],
  },
  aclwork: {
    title: 'The ACL blocks too much', q: 'Staff may reach only the intranet (10.10.10.20, HTTPS) in the server network, and the whole Internet. But the intranet does not load. (A made-up case.)',
    rows: [
      ['Line 20 permits HTTPS to the intranet.', 'So the ACL is fine? No. Read it <b>from the top</b>, as the router does.', 'Take one packet: 10.10.20.115 to 10.10.10.20, TCP 443.'],
      ['Line 10 denies everything to 10.10.10.0/24.', 'It matches. The router stops there, and never reads line 20.', 'Move the permit <b>above</b> the deny.'],
      ['The intranet loads by address, but not by name.', 'Names need the DNS server, 10.10.10.10. It is in the denied network too.', 'Above the deny, also permit UDP and TCP 53 to 10.10.10.10.'],
      ['Line 30: permit ip any any.', 'Remove it to be strict? Then the <b>implicit deny</b> blocks the Internet as well.', 'Keep it, as the last line.'],
    ],
    end: 'exceptions first, then the general rule. Then test what must work, and what must not.',
  },
  askUrl: {
    q: 'A URL filter without TLS inspection can block all of video.example.com. It cannot block only video.example.com/games. Why?',
    o: [
      ['The page name travels encrypted', true, 'The name of the site is visible when the connection starts. The rest of the address is encrypted. To see it, the filter must decrypt the traffic (TLS inspection).'],
      ['A URL filter knows only IP addresses', false, 'That would be an ACL. This one sees the name of the site. What does it not see?'],
      ['The page uses a different port', false, 'Same site, same port 443. Which part of the address is hidden from the filter?'],
    ],
  },
  askZone: {
    q: 'A web server stands in the staff network. The firewall lets in only TCP 443 to it. An attacker takes over the server through a flaw in the website. What protects the staff PCs?',
    o: [
      ['The firewall, because it allows only port 443', false, 'That rule is for traffic from the Internet. What lies between the server and the PCs?'],
      ['The implicit deny at the end of the ACL', false, 'An ACL checks packets that pass the firewall. Do packets inside one network pass it?'],
      ['TLS, because the connection is encrypted', false, 'The attack came through that connection. Who controls the server now?'],
      ['Nothing, their traffic never passes the firewall', true, 'The server and the PCs share one network, so no rule applies between them. In a <b>screened subnet</b>, the firewall stands between them.'],
    ],
  },
  recall: { id: 'n43', items: [
    ['Why is it not enough to change the default password on a new switch?', 'Unused ports, unused services, and cleartext management are ways in too. Hardening closes each one that you do not need.'],
    ['Why is MAC filtering weak, and what does 802.1X do better?', 'A MAC address is sent openly, and anybody can copy it. 802.1X asks for credentials that a RADIUS server checks.'],
    ['An ACL has only one line, and it denies Telnet. Why does nothing work any more?', 'After the last line comes an invisible deny for everything. An ACL needs a permit for what should pass.'],
    ['Why put a public web server in a screened subnet?', 'Strangers can reach it, so it may be taken over. Then the firewall still stands between it and the inside.'],
    ['An admin leaves the company. What do you do with the keys they could read, and why?', 'Replace them. You cannot know whether a copy exists. After the change, an old copy no longer opens anything new.'],
  ] },
  harden: {
    title: 'Hardening: harden or leave alone?', buckets: ['Do it', 'Avoid'], items: [
      ['Shut down unused switch ports and put them in an unused VLAN', 'Do it', ''],
      ['Change default admin passwords before deployment', 'Do it', 'Default credentials are public.'],
      ['Leave Telnet and HTTP management on for convenience', 'Avoid', 'Use SSH and HTTPS; disable cleartext.'],
      ['Disable services you do not use (CDP on edge ports, HTTP server, UPnP)', 'Do it', ''],
      ['Keep firmware current from the vendor', 'Do it', ''],
      ['Use SNMPv2c with community "public"', 'Avoid', 'Use SNMPv3 with auth and privacy.'],
      ['Share one admin account among the team', 'Avoid', 'Individual accounts via TACACS+ give accountability.'],
      ['Put management interfaces in a dedicated management VLAN', 'Do it', ''],
    ],
  },
  hcfg: {
    title: 'Hardening an access switch', tabs: [
      { name: 'Unused ports', html: `<pre class="code">interface range Gi1/0/13 - 23
 description UNUSED
 switchport mode access
 switchport access vlan 999
 shutdown</pre>`, caption: 'Disabled and parked in a black-hole VLAN with no routing. Plugging in does nothing.' },
      { name: 'Management', html: `<pre class="code">no ip http server
ip http secure-server
ip ssh version 2
line vty 0 15
 transport input ssh
 login local
username tim privilege 15 secret &lt;strong&gt;</pre>`, caption: 'Only SSH and HTTPS, individual accounts with hashed secrets.' },
      { name: 'Access ports', html: `<pre class="code">interface Gi1/0/7
 switchport mode access
 switchport nonegotiate
 spanning-tree portfast
 spanning-tree bpduguard enable</pre>`, caption: 'Static access (no DTP, so no switch spoofing) and BPDU guard to err-disable any switch plugged in.' },
    ],
  },
  nac: {
    title: 'Network access control', layout: 'chips',
    cmp: { cols: ['Checks', 'Strength', 'Typical use'], rows: [
      ['Source MAC count and value per port', 'Medium; MACs can be spoofed', 'Stop hubs, mini switches, and MAC flooding'],
      ['User or device credentials via RADIUS', 'Strong', 'Enterprise wired and wireless'],
      ['A list of allowed MAC addresses', 'Weak; MACs are easy to spoof', 'Small Wi-Fi, legacy devices'],
      ['Health: patches, antivirus, managed device', 'Strong when combined with 802.1X', 'Corporate vs. BYOD vs. quarantine VLANs'],
    ] },
    items: [
      { k: 'Port security', color: C.nac, text: 'Limits how many MACs a switch port learns (often 1 or 2) and optionally which ones ("sticky" learns the first). Violation modes: <b>shutdown</b> (err-disable, default), <b>restrict</b> (drop and log), <b>protect</b> (drop silently).', trap: 'Port security err-disables the port by default. Fix: remove the extra device, then shutdown / no shutdown.' },
      { k: '802.1X', color: C.id, text: 'Port-based authentication. The port passes only EAP until the user or device proves itself to a RADIUS server. Then it opens, and RADIUS can even assign the VLAN.' },
      { k: 'MAC filtering', color: C.net, text: 'Allow or deny list of MACs, usually on an AP. Easy to bypass: sniff an allowed MAC and clone it.' },
      { k: 'Posture', name: 'Posture assessment', color: C.ok, text: 'NAC agents check device health before granting access. Unhealthy devices land in a remediation VLAN.' },
    ],
  },
  dot1x: {
    title: '802.1X roles', lanes: ['Supplicant', 'Authenticator', 'RADIUS server'],
    scen: [{ name: 'Authenticate', intro: 'A laptop plugs into a switch port that stays locked until the user proves who they are. The switch passes the credentials to a RADIUS server, which decides.', steps: [
      { a: 0, b: 1, l: 'Link up', s: 'port is unauthorized', t: 'The supplicant is the laptop, the authenticator is the switch or AP. Until authentication succeeds, only EAP over LAN (EAPoL) frames may pass. No DHCP, no IP traffic.' },
      { a: 1, b: 0, l: 'EAP Request: Identity', s: 'who are you?', t: 'The switch asks the supplicant for an identity.' },
      { a: 0, b: 1, l: 'EAP Response', s: 'tim@corp / certificate', t: 'The switch does not judge credentials. It relays them.' },
      { a: 1, b: 2, l: 'RADIUS Access-Request', s: 'UDP 1812, EAP inside', t: 'The authenticator wraps EAP in RADIUS and forwards it to the server, which checks the directory.' },
      { a: 2, b: 1, l: 'Access-Accept', s: '+ VLAN 20 attribute', t: 'Accepted. RADIUS can tell the switch which VLAN to put the port in.' },
      { a: 1, b: 0, l: 'EAP Success', s: 'port authorized', t: 'Now normal traffic flows: DHCP, then everything else.' },
    ] }],
  },
  acl: {
    title: 'Which ACL line decides?', name: 'OUTSIDE_IN', where: 'R1 Gi0/1 (Internet)',
    rules: [
      { a: 'deny', p: 'ip', s: '203.0.113.66/32', dst: 'any' },
      { a: 'permit', p: 'tcp', s: 'any', dst: '198.51.100.10/32', port: 443 },
      { a: 'permit', p: 'tcp', s: 'any', dst: '198.51.100.10/32', port: 80 },
      { a: 'permit', p: 'tcp', s: '192.0.2.0/24', dst: '198.51.100.20/32', port: 22 },
      { a: 'permit', p: 'udp', s: 'any', dst: '198.51.100.53/32', port: 53 },
    ],
    pkts: [
      { s: '203.0.113.9', dst: '198.51.100.10', p: 'tcp', port: 443, d: 'A customer opens the website over HTTPS.' },
      { s: '203.0.113.66', dst: '198.51.100.10', p: 'tcp', port: 443, d: 'A blocklisted host tries HTTPS to the web server.' },
      { s: '192.0.2.40', dst: '198.51.100.20', p: 'tcp', port: 22, d: 'The admin office SSHs to the jump host.' },
      { s: '203.0.113.9', dst: '198.51.100.20', p: 'tcp', port: 22, d: 'A random Internet host tries SSH to the jump host.' },
      { s: '1.1.1.1', dst: '198.51.100.53', p: 'udp', port: 53, d: 'A resolver queries the public DNS server.' },
      { s: '203.0.113.9', dst: '198.51.100.10', p: 'tcp', port: 3389, d: 'Someone tries RDP to the web server.' },
    ],
  },
  filt: {
    title: 'Security rules', layout: 'chips',
    cmp: { cols: ['Decides on', 'Example', 'Where'], rows: [
      ['IP addresses, protocol, ports', 'Deny TCP 3389 from any to the DMZ', 'Routers, firewalls, L3 switches'],
      ['Destination URL or category', 'Block "gambling" and newly registered domains', 'Proxy, NGFW, DNS filter'],
      ['What is inside the traffic', 'Block executables, data loss prevention for card numbers', 'NGFW, proxy, email gateway'],
    ] },
    items: [
      { k: 'ACL', name: 'Access control list', color: C.fw, text: 'Ordered rules, first match wins, implicit deny at the end. Standard ACLs match only source; extended ACLs match source, destination, protocol, and port.', trap: 'Every ACL ends with an invisible "deny any". An ACL with only deny lines blocks everything.' },
      { k: 'URL filtering', color: C.in, text: 'Allows or blocks web destinations by URL or reputation category. With HTTPS it sees the domain (SNI) but needs TLS inspection to see full URLs.' },
      { k: 'Content filtering', color: C.dmz, text: 'Inspects payloads: file types, malware, keywords, sensitive data. Needs decryption for HTTPS.' },
    ],
  },
  zones: {
    title: 'Security zones', views: [{ name: 'Screened subnet', vb: [760, 300], mobile: {"groups": [{"x": 8, "y": 8, "w": 310, "h": 86, "label": "Untrusted", "color": "#5b6475"}, {"x": 8, "y": 234, "w": 156, "h": 84, "label": "Screened subnet", "lb": true, "color": "#d4890b"}, {"x": 8, "y": 360, "w": 310, "h": 84, "label": "Trusted", "lb": true, "color": "#3451d1"}], "pos": {"inet": [66, 62], "user": [258, 62], "fw": [236, 170], "web": [85, 266], "app": [150, 392], "pc": [260, 392]}}, groups: [
      { x: 20, y: 20, w: 170, h: 260, label: 'Untrusted', color: C.net },
      { x: 300, y: 170, w: 180, h: 110, label: 'Screened subnet', color: C.dmz, lb: true },
      { x: 560, y: 20, w: 180, h: 260, label: 'Trusted', color: C.in },
    ], nodes: [
      { id: 'inet', x: 105, y: 90, label: 'Internet', sub: 'untrusted', color: C.net },
      { id: 'user', x: 105, y: 200, label: 'Customer', color: C.net },
      { id: 'fw', x: 390, y: 90, label: 'Firewall', sub: 'three legs', color: C.fw, info: 'One firewall with three interfaces (or two firewalls back to back). Each zone has its own rules.' },
      { id: 'web', x: 390, y: 215, label: 'Public web', sub: 'DMZ', color: C.dmz, info: 'Public-facing servers live in the screened subnet (formerly DMZ). If one is compromised, the attacker still faces the firewall before reaching inside.' },
      { id: 'app', x: 650, y: 90, label: 'Database', sub: 'internal', color: C.in },
      { id: 'pc', x: 650, y: 200, label: 'Staff PCs', color: C.in },
    ], edges: [['inet', 'fw'], ['user', 'inet'], ['fw', 'web'], ['fw', 'app'], ['fw', 'pc']],
      flows: [
        { name: 'Customer to website', color: C.ok, path: ['user', 'inet', 'fw', 'web'], steps: ['A customer browses to the site.', 'Across the Internet.', 'Firewall: untrusted to DMZ, TCP 443 allowed.', 'Web server answers.'] },
        { name: 'Web server to database', color: C.dmz, path: ['web', 'fw', 'app'], steps: ['The web app needs data.', 'Firewall: DMZ to trusted allowed only to the DB port from this one server.', 'Database answers.'] },
        { ret: false, retNote: 'One way: the connection is denied, so nothing comes back.', name: 'Attacker from Internet to staff', color: C.fw, path: ['inet', 'fw'], steps: ['Inbound connection to a staff PC.', 'Denied: untrusted may never start connections into the trusted zone.'] },
      ],
      caption: 'Traffic from a less trusted zone into a more trusted one is denied unless a rule allows it. Inside users may start connections outward, and the stateful firewall allows the replies.' }],
  },
  keys: { items: [['Generate', 'strong random keys, right length'], ['Store', 'HSM or key vault, never in scripts'], ['Rotate', 'on a schedule and after staff leave'], ['Revoke', 'CRL or OCSP for certificates'], ['Escrow / backup', 'so encrypted data is recoverable']] },
  which: {
    title: 'Pick the control', items: [
      { q: 'Stop users plugging a hub into their wall jack.', o: ['Port security', 'URL filtering', 'Screened subnet'], a: 0, why: 'Limit MACs per port.' },
      { q: 'Only domain-joined laptops with valid credentials may use any wired port.', o: ['802.1X', 'MAC filtering', 'ACL'], a: 0, why: 'Port-based authentication.' },
      { q: 'Block staff from gambling sites.', o: ['URL filtering', 'Port security', 'DHCP snooping'], a: 0, why: 'Category-based web filtering.' },
      { q: 'Public mail relay must be reachable from the Internet without exposing the LAN.', o: ['Place it in the screened subnet', 'Place it on the user VLAN', 'Disable the firewall for port 25'], a: 0, why: 'DMZ.' },
      { q: 'An encryption key may have been exposed by a departing admin.', o: ['Rotate the key', 'Enable PoE', 'Add a honeypot'], a: 0, why: 'Key management.' },
    ],
  },
};

export default {
  id: '4-3',
  minutes: 48,
  summary: 'Apply the defenses: harden devices, control who gets on the network, filter traffic with rules, and separate zones.',
  data,
  sections: [
    { id: 'hard', title: 'Device hardening', covers: [0], html: `
<p class="lede">Shrink the attack surface: unused ports off, defaults changed, cleartext gone.</p>
<ul class="dense">
<li><b>Unused port:</b> a way in that nobody watches.</li>
<li><b>Default password:</b> it is in the manual, so everybody can read it.</li>
<li><b>Unused service:</b> it can have flaws, and you get nothing for the risk.</li>
<li><b>Cleartext management:</b> whoever sees the traffic has the password.</li></ul>
<div data-w="sorter" data-d="harden"></div>
<div data-w="compare" data-d="hcfg"></div>
<div data-w="ask" data-d="askUnused"></div>` },
    { id: 'nac', title: 'Network access control', covers: [1], html: `
<p class="lede">Decide who may plug in. Compare the options, then watch 802.1X open a port.</p>
<ul class="dense">
<li><b>MAC address:</b> a name tag. Quick to read, easy to copy.</li>
<li><b>802.1X:</b> an ID check. Somebody else confirms who it is.</li>
<li><b>Posture:</b> a health check, after the ID check.</li></ul>
<div data-w="explorer" data-d="nac"></div>
<div data-w="worked" data-d="portwork"></div>
<div data-w="ladder" data-d="dot1x"></div>
<div data-w="ask" data-d="askDot1x"></div>` },
    { id: 'keys', title: 'Key management', covers: [2], html: `
<p class="lede">Encryption is only as good as the handling of its keys.</p>
<div class="fig"><div class="bar"><b>Why each step matters</b></div><div class="scroll"><table class="t"><thead><tr><th>Step</th><th>Without it</th></tr></thead><tbody>
<tr><td>Generate</td><td>A weak key can be guessed</td></tr>
<tr><td>Store</td><td>A key in a script is copied with the script</td></tr>
<tr><td>Rotate</td><td>A leaked key works forever</td></tr>
<tr><td>Revoke</td><td>A stolen certificate is still trusted</td></tr>
<tr><td>Backup</td><td>Key lost means data lost</td></tr>
</tbody></table></div></div>
<div data-w="keyfacts" data-d="keys"></div>` },
    { id: 'rules', title: 'ACLs and filtering', covers: [3], html: `
<p class="lede">Top down, first match wins, implicit deny last. Find the deciding line for each packet.</p>
<div class="fig"><div class="bar"><b>The first try: STAFF_IN, inbound on the staff VLAN</b></div><div class="scroll"><table class="t"><thead><tr><th>Line</th><th>Rule</th></tr></thead><tbody>
<tr><td>10</td><td><code style="white-space:normal">deny ip 10.10.20.0 0.0.0.255 10.10.10.0 0.0.0.255</code></td></tr>
<tr><td>20</td><td><code style="white-space:normal">permit tcp 10.10.20.0 0.0.0.255 host 10.10.10.20 eq 443</code></td></tr>
<tr><td>30</td><td><code style="white-space:normal">permit ip any any</code></td></tr>
</tbody></table></div><div class="cap"><b>Wildcard mask:</b> the reverse of a subnet mask. 0 means "must match", and 255 means "any value". So 0.0.0.255 stands for a /24.</div></div>
<div data-w="worked" data-d="aclwork"></div>
<p><b>Your turn,</b> with another ACL. Read from the top, and stop at the first match.</p>
<div data-w="aclsim" data-d="acl"></div>
<ul class="dense">
<li><b>ACL:</b> reads the address on the envelope.</li>
<li><b>URL filter:</b> looks at which site you want to visit.</li>
<li><b>Content filter:</b> opens the envelope.</li></ul>
<div data-w="explorer" data-d="filt"></div>
<div data-w="ask" data-d="askUrl"></div>` },
    { id: 'zones', title: 'Trusted, untrusted, and the screened subnet', covers: [4], html: `
<p class="lede">Public servers go in between. Trace who may talk to whom.</p>
<ul class="dense">
<li><b>Untrusted:</b> you do not control it, such as the Internet.</li>
<li><b>Trusted:</b> your own PCs and servers.</li>
<li><b>In between:</b> a server that strangers may reach. It is yours, but it is the first to be attacked.</li></ul>
<div data-w="diagram" data-d="zones"></div>
<div data-w="ask" data-d="askZone"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'Disable unused ports and move them to an unused VLAN. Change every default password.',
    'Port security default violation mode is shutdown (err-disabled).',
    '802.1X roles: supplicant (client), authenticator (switch or AP), authentication server (RADIUS).',
    'MAC filtering is weak because MACs are trivially spoofed.',
    'ACLs: first match wins, implicit deny at the end; standard = source only, extended = source, destination, protocol, port.',
    'Screened subnet = DMZ: public servers, separated from both Internet and LAN.',
    'URL filtering decides by destination; content filtering by what is inside the traffic.',
  ],
  cards: [
    ['Device hardening', 'Reducing attack surface: disable unused ports and services, change defaults, patch.'],
    ['NAC', 'Network access control: decide which devices and users may connect.'],
    ['Port security', 'Limits and/or specifies MAC addresses allowed on a switch port.'],
    ['Sticky MAC', 'Port security learns and saves the first MAC seen.'],
    ['802.1X', 'Port-based network access control using EAP and RADIUS.'],
    ['Supplicant', '802.1X client device.'],
    ['Authenticator', '802.1X switch or AP that relays credentials.'],
    ['MAC filtering', 'Allow or deny devices by MAC address; easily spoofed.'],
    ['Key management', 'Generating, storing, rotating, and revoking cryptographic keys.'],
    ['ACL', 'Ordered permit/deny rules, first match wins, implicit deny.'],
    ['Implicit deny', 'Anything not explicitly permitted is denied.'],
    ['URL filtering', 'Blocking web access by URL or category.'],
    ['Content filtering', 'Blocking based on the content of traffic or files.'],
    ['Screened subnet', 'DMZ: zone for public-facing servers between untrusted and trusted networks.'],
    ['Trusted zone', 'Internal network under organizational control.'],
    ['Untrusted zone', 'Networks you do not control, such as the Internet.'],
  ],
  quiz: [
    { q: 'Which is a device hardening step?', o: ['Disabling unused switch ports', 'Enabling Telnet', 'Using default SNMP communities', 'Enabling all services'], a: 0, why: 'Reduce attack surface.' },
    { q: 'In 802.1X, which device is the authenticator?', o: ['The switch or access point', 'The laptop', 'The RADIUS server', 'The domain controller'], a: 0, why: 'It relays.' },
    { q: 'A port shuts down when a second MAC address appears. What feature caused this?', o: ['Port security', 'STP', 'DHCP snooping', 'LACP'], a: 0, why: 'Violation mode shutdown.' },
    { q: 'Why is MAC filtering considered weak?', o: ['MAC addresses can be spoofed', 'It requires RADIUS', 'It only works on fiber', 'It encrypts traffic'], a: 0, why: 'Spoofable.' },
    { q: 'An ACL contains only "deny tcp any host 10.1.1.5 eq 23". What happens to other traffic?', o: ['It is denied by the implicit deny', 'It is permitted', 'It is logged only', 'It is rate limited'], a: 0, why: 'Implicit deny.' },
    { q: 'Which ACL type can filter on destination port?', o: ['Extended', 'Standard', 'Reflexive only', 'MAC'], a: 0, why: 'Extended.' },
    { q: 'Where should a public web server be placed?', o: ['Screened subnet', 'Internal user VLAN', 'Management VLAN', 'Guest VLAN'], a: 0, why: 'DMZ.' },
    { q: 'Blocking social media by category is an example of what?', o: ['URL filtering', 'Port security', 'Content addressable memory', 'Geofencing'], a: 0, why: 'Category filtering.' },
    { q: 'Which practice is part of key management?', o: ['Rotating keys periodically', 'Emailing keys to users', 'Hard-coding keys in scripts', 'Using the same key everywhere'], a: 0, why: 'Rotation.' },
  ],
};
