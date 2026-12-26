// Objective 4.3: security features, defense techniques, and solutions.
const C = { fw: '#c8333b', in: '#3451d1', dmz: '#d4890b', net: '#5b6475', ok: '#1a7f4b', nac: '#0e9f8e', id: '#8e4ec6' };

const data = {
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
  minutes: 40,
  summary: 'Apply the defenses: harden devices, control who gets on the network, filter traffic with rules, and separate zones.',
  data,
  sections: [
    { id: 'hard', title: 'Device hardening', covers: [0], html: `
<p class="lede">Shrink the attack surface: unused ports off, defaults changed, cleartext gone.</p>
<div data-w="sorter" data-d="harden"></div>
<div data-w="compare" data-d="hcfg"></div>` },
    { id: 'nac', title: 'Network access control', covers: [1], html: `
<p class="lede">Decide who may plug in. Compare the options, then watch 802.1X open a port.</p>
<div data-w="explorer" data-d="nac"></div>
<div data-w="ladder" data-d="dot1x"></div>` },
    { id: 'keys', title: 'Key management', covers: [2], html: `
<p class="lede">Encryption is only as good as the handling of its keys.</p>
<div data-w="keyfacts" data-d="keys"></div>` },
    { id: 'rules', title: 'ACLs and filtering', covers: [3], html: `
<p class="lede">Top down, first match wins, implicit deny last. Find the deciding line for each packet.</p>
<div data-w="aclsim" data-d="acl"></div>
<div data-w="explorer" data-d="filt"></div>` },
    { id: 'zones', title: 'Trusted, untrusted, and the screened subnet', covers: [4], html: `
<p class="lede">Public servers go in between. Trace who may talk to whom.</p>
<div data-w="diagram" data-d="zones"></div>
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
