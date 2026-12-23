// Performance-based questions (PBQs) for N10-009, written in the style of the exam's
// simulations: a scenario, an exhibit, and a task graded with partial credit.
// type 'grid': rows of cells. A cell is { opts:[...], a:index } (a select), { input:true, a:[accepted], ph }
// (typed answer, compared without case or spaces), or { fixed:'text' }. A row { head:[...] } starts
// a new part of the grid with its own column names. `widths` sets the grid's column widths.
// type 'lab': a broken network on live consoles; graded by the scenario's check.
import { SIMS } from './sims.js';
const sel = (opts, a, why) => ({ opts, a, why });
const inp = (a, ph, why) => ({ input: true, a: [].concat(a), ph, why });
const fx = t => ({ fixed: t });

const PORTS = ['20/21 TCP', '22 TCP', '23 TCP', '25 TCP', '53 UDP/TCP', '67/68 UDP', '69 UDP', '80 TCP', '123 UDP', '143 TCP', '161/162 UDP', '389 TCP', '443 TCP', '445 TCP', '514 UDP', '587 TCP', '636 TCP', '993 TCP', '1433 TCP', '3389 TCP'];
const P = p => PORTS.indexOf(p);

const RR = ['A', 'AAAA', 'CAA', 'CNAME', 'MX', 'NS', 'PTR', 'SOA', 'SRV', 'TXT'];
const R = t => RR.indexOf(t);

const SITES = ['Cold', 'Hot', 'Warm'];
const COPY = ['Weekly off-site backup', 'Hourly copy to the site', 'Continuous replication', 'Nightly off-site backup'];
const FAIL = ['The survivor carries it all', 'The standby takes over'];

const CAUSE = ['Attenuation', 'Interference (EMI)', 'TX/RX transposed', 'Incorrect cable category', 'Improper termination', 'Duplex mismatch', 'Transceiver mismatch', 'PoE budget exceeded'];
const FIX = ['Fit matching transceivers', 'Add a PoE injector', 'Set both to full duplex', 'Swap strands at one end', 'Move away from motors', 'Shorten the run', 'Punch the jack down again', 'Replace with Cat 6A'];

const WCAUSE = ['Evil twin', 'DHCP scope exhausted', 'Legacy 802.11 mode', 'Insufficient coverage', 'Wrong passphrase', 'Non-Wi-Fi interference', 'Roaming misconfiguration', 'Channel overlap'];
const WFIX = ['Match the other APs\' name', 'Move one AP to channel 1', 'Move laptops to 5 GHz', 'Extend the DHCP scope', 'Enable 802.11ax on the AP', 'Add an AP nearby', 'Re-enter the passphrase', 'Remove the rogue AP'];

export const PBQS = [
  ...SIMS,
  {
    id: 'ports', dnd: true, title: 'Match services to ports', obj: '1-4', dom: 1, mins: 4, type: 'grid',
    brief: 'A new firewall is being configured. For each service the business uses, drag the default port and transport protocol the rule must allow. Not every port is used.',
    cols: ['Service', 'Port / protocol'],
    rows: [
      { label: 'Secure web portal (HTTPS)', cells: [sel(PORTS, P('443 TCP'))] },
      { label: 'Remote admin of Linux servers (SSH)', cells: [sel(PORTS, P('22 TCP'))] },
      { label: 'Name resolution (DNS)', cells: [sel(PORTS, P('53 UDP/TCP'), 'UDP for normal queries, TCP for zone transfers and large answers.')] },
      { label: 'Windows Remote Desktop', cells: [sel(PORTS, P('3389 TCP'))] },
      { label: 'Address assignment (DHCP)', cells: [sel(PORTS, P('67/68 UDP'), 'Server 67, client 68.')] },
      { label: 'Encrypted directory queries (LDAPS)', cells: [sel(PORTS, P('636 TCP'))] },
      { label: 'Windows file shares (SMB)', cells: [sel(PORTS, P('445 TCP'))] },
      { label: 'Time synchronization (NTP)', cells: [sel(PORTS, P('123 UDP'))] },
      { label: 'Device monitoring and traps (SNMP)', cells: [sel(PORTS, P('161/162 UDP'), '161 for polls, 162 for traps.')] },
      { label: 'Email submission from clients (SMTP with TLS)', cells: [sel(PORTS, P('587 TCP'), '25 is server-to-server relay; 587 is client submission.')] },
    ],
  },
  {
    id: 'vlsm', title: 'Subnet a /24 for four departments', obj: '1-7', dom: 1, mins: 8, type: 'grid',
    brief: 'You have <code>192.168.50.0/24</code>. Allocate subnets from the start of the range, largest first, with no gaps, using the smallest subnet that fits each requirement. Type each answer, for example <code>192.168.50.0/25</code>.',
    exhibit: '<table class="t"><tr><th>Network</th><th>Hosts needed</th></tr><tr><td>Sales</td><td>100</td></tr><tr><td>Engineering</td><td>50</td></tr><tr><td>Management</td><td>20</td></tr><tr><td>WAN link to branch</td><td>2</td></tr></table>',
    cols: ['Network', 'Subnet (network/CIDR)', 'First usable host', 'Broadcast address'],
    rows: [
      { label: 'Sales (100)', cells: [inp('192.168.50.0/25', 'x.x.x.x/nn', '/25 gives 126 hosts. 2^7 - 2 = 126.'), inp('192.168.50.1', 'x.x.x.x'), inp('192.168.50.127', 'x.x.x.x')] },
      { label: 'Engineering (50)', cells: [inp('192.168.50.128/26', 'x.x.x.x/nn', '/26 gives 62 hosts and starts right after Sales.'), inp('192.168.50.129', 'x.x.x.x'), inp('192.168.50.191', 'x.x.x.x')] },
      { label: 'Management (20)', cells: [inp('192.168.50.192/27', 'x.x.x.x/nn', '/27 gives 30 hosts.'), inp('192.168.50.193', 'x.x.x.x'), inp('192.168.50.223', 'x.x.x.x')] },
      { label: 'WAN link (2)', cells: [inp('192.168.50.224/30', 'x.x.x.x/nn', '/30 gives exactly 2 hosts, the classic point-to-point size.'), inp('192.168.50.225', 'x.x.x.x'), inp('192.168.50.227', 'x.x.x.x')] },
    ],
  },
  {
    id: 'place', dnd: true, title: 'Place the devices in the network', obj: '1-2', dom: 1, mins: 5, type: 'grid',
    brief: 'A small company is redesigning its network. Use the exhibit to place the device that belongs in each lettered position. One device is not used.',
    exhibit: `<svg viewBox="0 0 640 250" width="100%" style="max-width:640px;display:block;margin:0 auto" role="img" aria-label="Network with lettered positions A to F">
      <g font-size="13" font-weight="600" text-anchor="middle" fill="var(--ink)">
      <line x1="70" y1="60" x2="200" y2="60" stroke="var(--line2)" stroke-width="2"/><line x1="200" y1="60" x2="340" y2="60" stroke="var(--line2)" stroke-width="2"/><line x1="200" y1="60" x2="200" y2="180" stroke="var(--line2)" stroke-width="2"/><line x1="340" y1="60" x2="480" y2="60" stroke="var(--line2)" stroke-width="2"/><line x1="340" y1="60" x2="340" y2="180" stroke="var(--line2)" stroke-width="2" stroke-dasharray="5 4"/><line x1="480" y1="60" x2="590" y2="60" stroke="var(--line2)" stroke-width="2"/><line x1="480" y1="60" x2="480" y2="180" stroke="var(--line2)" stroke-width="2"/>
      <rect x="20" y="40" width="100" height="40" rx="8" fill="var(--bg)" stroke="var(--line2)"/><text x="70" y="65">Internet</text>
      ${[['A', 200, 60], ['B', 200, 180], ['C', 340, 60], ['D', 340, 180], ['E', 480, 60], ['F', 480, 180]].map(([l, x, y]) => `<rect x="${x - 50}" y="${y - 20}" width="100" height="40" rx="8" fill="var(--acbg)" stroke="var(--ac)"/><text x="${x}" y="${y + 5}" fill="var(--ac)">${l}</text>`).join('')}
      <rect x="550" y="40" width="80" height="40" rx="8" fill="var(--bg)" stroke="var(--line2)"/><text x="590" y="65">Users</text>
      <text x="200" y="225" font-size="11.5" font-weight="400" fill="var(--mut)">public servers zone</text><text x="340" y="225" font-size="11.5" font-weight="400" fill="var(--mut)">copy of core traffic</text><text x="480" y="225" font-size="11.5" font-weight="400" fill="var(--mut)">ceiling, users' floor</text>
      </g></svg>`,
    cols: ['Position', 'Device'],
    rows: [
      { label: 'A: Internet edge, filters all traffic between zones', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 0)] },
      { label: 'B: Public-facing zone off the edge device', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 1, 'Public servers live in the screened subnet.')] },
      { label: 'C: Core, routes between internal VLANs', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 2)] },
      { label: 'D: Receives a mirrored copy of core traffic', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 3, 'An IDS watches a copy (SPAN or tap) and alerts; it is not inline.')] },
      { label: 'E: Connects users\' desks on the floor', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 4)] },
      { label: 'F: Mounted on the ceiling for laptops and phones', cells: [sel(['Firewall', 'Web server', 'Layer 3 switch', 'IDS', 'Access switch', 'Wireless access point', 'Load balancer'], 5)] },
    ],
  },
  {
    id: 'cable', title: 'Choose cable and connector for each run', obj: '1-5', dom: 1, mins: 5, type: 'grid',
    brief: 'A new office and data center are being cabled. For each run, select the most appropriate cable and connector. Use each requirement\'s distance, speed, and environment.',
    cols: ['Run', 'Cable', 'Connector'],
    rows: [
      { label: 'Desk to wall jack to IDF, 70 m, 1 Gbps', cells: [sel(['Cat 6 UTP', 'Cat 6A STP', 'Multimode fiber (OM4)', 'Single-mode fiber', 'Twinax DAC', 'Coaxial RG-6'], 0), sel(['RJ45', 'LC', 'SC', 'F-type', 'SFP28 (integrated)'], 0)] },
      { label: 'Factory floor beside large motors, 40 m, 10 Gbps', cells: [sel(['Cat 6 UTP', 'Cat 6A STP', 'Multimode fiber (OM4)', 'Single-mode fiber', 'Twinax DAC', 'Coaxial RG-6'], 1, 'Shielding protects against EMI from motors; 6A carries 10G to 100 m.'), sel(['RJ45', 'LC', 'SC', 'F-type', 'SFP28 (integrated)'], 0)] },
      { label: 'MDF to IDF on another floor, 250 m, 10 Gbps', cells: [sel(['Cat 6 UTP', 'Cat 6A STP', 'Multimode fiber (OM4)', 'Single-mode fiber', 'Twinax DAC', 'Coaxial RG-6'], 2, 'Beyond copper\'s 100 m; OM4 multimode runs 10G to about 400 m.'), sel(['RJ45', 'LC', 'SC', 'F-type', 'SFP28 (integrated)'], 1)] },
      { label: 'Headquarters to a warehouse, 8 km', cells: [sel(['Cat 6 UTP', 'Cat 6A STP', 'Multimode fiber (OM4)', 'Single-mode fiber', 'Twinax DAC', 'Coaxial RG-6'], 3), sel(['RJ45', 'LC', 'SC', 'F-type', 'SFP28 (integrated)'], 1, 'LC is the common small form-factor fiber connector on modern optics. SC is also seen; LC is the best answer for SFP-based optics.')] },
      { label: 'Server to top-of-rack switch, 2 m, 25 Gbps', cells: [sel(['Cat 6 UTP', 'Cat 6A STP', 'Multimode fiber (OM4)', 'Single-mode fiber', 'Twinax DAC', 'Coaxial RG-6'], 4, 'Direct attach copper: cheap and low latency for very short rack runs.'), sel(['RJ45', 'LC', 'SC', 'F-type', 'SFP28 (integrated)'], 4)] },
    ],
  },
  {
    id: 'routes', title: 'Read the routing table', obj: '2-1', dom: 2, mins: 5, type: 'grid',
    brief: 'Use R1\'s routing table to select where R1 sends each packet.',
    exhibit: `<pre class="code">R1# show ip route
Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted
C        10.10.10.0/24 is directly connected, GigabitEthernet0/0.10
C        10.10.20.0/24 is directly connected, GigabitEthernet0/0.20
O        10.20.0.0/16 [110/20] via 10.255.0.2, GigabitEthernet0/2
D        10.20.5.0/24 [90/3072] via 10.255.0.6, GigabitEthernet0/3
S        172.16.0.0/12 [1/0] via 10.255.0.6
O        172.16.40.0/24 [110/30] via 10.255.0.2, GigabitEthernet0/2</pre>`,
    cols: ['Destination', 'Next hop'],
    rows: [
      { label: '10.20.5.77', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 1, '10.20.5.0/24 is the longest match.')] },
      { label: '10.20.9.4', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 0, 'Only the /16 matches.')] },
      { label: '172.16.40.9', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 0, '/24 beats the /12 static, even though static has a lower AD. Prefix length wins first.')] },
      { label: '172.20.1.1', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 1, '172.16.0.0/12 covers 172.16.0.0 to 172.31.255.255.')] },
      { label: '10.10.20.150', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 3)] },
      { label: '8.8.8.8', cells: [sel(['10.255.0.2', '10.255.0.6', '203.0.113.1', 'Directly connected', 'Dropped'], 2, 'Default route.')] },
    ],
  },
  {
    id: 'wifi', topic: 'wifi', title: 'Configure the wireless network', obj: '2-3', dom: 2, mins: 6, type: 'grid',
    brief: 'A company is deploying three APs in an open office plus a guest network. Employees authenticate with their directory accounts. Guests must reach only the Internet. Select the setting that meets each requirement.',
    cols: ['Requirement', 'Setting'],
    rows: [
      { label: 'Employee SSID security', cells: [sel(['WPA3-Enterprise (802.1X)', 'WPA3-Personal (SAE)', 'WPA2-Personal (PSK)', 'WEP', 'Open'], 0, 'Directory accounts means 802.1X with RADIUS.')] },
      { label: 'Guest SSID access control', cells: [sel(['Captive portal on an isolated guest VLAN', 'Same VLAN as employees with a PSK', 'MAC filtering on the corporate VLAN', 'Hidden SSID'], 0)] },
      { label: '2.4 GHz channel for AP-1', cells: [sel(['1', '3', '6', '9', '11'], 0)] },
      { label: '2.4 GHz channel for AP-2', cells: [sel(['1', '3', '6', '9', '11'], 2)] },
      { label: '2.4 GHz channel for AP-3', cells: [sel(['1', '3', '6', '9', '11'], 4, 'Only 1, 6, and 11 do not overlap.')] },
      { label: 'Band for the dense conference room', cells: [sel(['5 GHz or 6 GHz, 20-40 MHz channels', '2.4 GHz, 40 MHz channels', '5 GHz, 160 MHz channels', '2.4 GHz, channel 14'], 0, 'More non-overlapping channels; narrower widths allow more APs without overlap.')] },
      { label: 'Employee authentication server', cells: [sel(['RADIUS', 'TACACS+', 'SNMP', 'Syslog'], 0)] },
    ],
  },
  {
    id: 'acl', topic: 'fw', title: 'Build the firewall rules', obj: '4-3', dom: 4, mins: 6, type: 'grid',
    brief: 'Rules are processed top to bottom, first match wins. Complete each rule so that: anyone can reach the web server 10.0.5.10 over HTTPS; anyone can query the DNS server 10.0.5.53; only the admin subnet 10.9.9.0/24 can SSH to the web server; everything else is blocked.',
    cols: ['#', 'Source', 'Destination', 'Protocol', 'Port', 'Action'],
    rows: [
      { label: '1', cells: [fx('any'), fx('10.0.5.10'), sel(['TCP', 'UDP', 'ICMP', 'IP'], 0), sel(['22', '53', '443', '3389', 'any'], 2), sel(['Permit', 'Deny'], 0)] },
      { label: '2', cells: [fx('any'), fx('10.0.5.53'), sel(['TCP', 'UDP', 'ICMP', 'IP'], 1, 'DNS queries are UDP 53.'), sel(['22', '53', '443', '3389', 'any'], 1), sel(['Permit', 'Deny'], 0)] },
      { label: '3', cells: [fx('10.9.9.0/24'), fx('10.0.5.10'), sel(['TCP', 'UDP', 'ICMP', 'IP'], 0), sel(['22', '53', '443', '3389', 'any'], 0), sel(['Permit', 'Deny'], 0)] },
      { label: '4', cells: [fx('any'), fx('any'), sel(['TCP', 'UDP', 'ICMP', 'IP'], 3, 'IP matches every protocol.'), sel(['22', '53', '443', '3389', 'any'], 4), sel(['Permit', 'Deny'], 1, 'Explicit deny all; many firewalls also log it.')] },
    ],
  },
  {
    id: 'attacks', title: 'Identify the attack and the fix', obj: '4-2', dom: 4, mins: 6, type: 'grid',
    brief: 'The security team collected these observations. Identify the attack and select the best mitigation for each.',
    cols: ['Observation', 'Attack', 'Mitigation'],
    rows: [
      { label: 'arp -a on several PCs shows 10.10.20.1 with the same MAC as 10.10.20.66', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 0), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 0)] },
      { label: 'Switch log: MAC table full; users report seeing other users\' traffic', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 1), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 1)] },
      { label: 'New laptops get 192.168.0.x addresses and a gateway of 192.168.0.1 on a 10.10.20.0/24 VLAN', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 2), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 2)] },
      { label: 'Two "Corp-WiFi" networks appear; one shows a web page asking for domain credentials', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 3), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 3)] },
      { label: 'Public website unreachable; firewall logs show SYN floods from 50,000 addresses', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 4), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 4)] },
      { label: 'Frames with two 802.1Q tags arrive on an access port in VLAN 1', cells: [sel(['ARP poisoning', 'MAC flooding', 'Rogue DHCP', 'Evil twin', 'DDoS', 'VLAN hopping'], 5), sel(['Dynamic ARP inspection', 'Port security', 'DHCP snooping', 'WPA3-Enterprise with certificate validation', 'Upstream scrubbing service', 'Disable DTP and change the native VLAN'], 5)] },
    ],
  },
  {
    id: 'method', dnd: true, title: 'Order the troubleshooting steps', obj: '5-1', dom: 5, mins: 3, type: 'grid',
    brief: 'Place the CompTIA troubleshooting methodology steps in order.',
    cols: ['Order', 'Step'],
    rows: ['Identify the problem', 'Establish a theory of probable cause', 'Test the theory to determine the cause', 'Establish a plan of action and identify potential effects', 'Implement the solution or escalate', 'Verify full system functionality and implement preventive measures', 'Document findings, actions, outcomes, and lessons learned']
      .map((_, i, all) => ({ label: String(i + 1), cells: [sel([...all].sort(), [...all].sort().indexOf(all[i]))] })),
  },
  {
    id: 'hosts', topic: 'hostcfg', title: 'Diagnose four hosts from ipconfig', obj: '5-3', dom: 5, mins: 6, type: 'grid',
    brief: 'Users on VLAN 20 (10.10.20.0/24, gateway 10.10.20.1, DHCP from 10.10.10.10) report problems. Select the issue shown by each host\'s output.',
    exhibit: `<div class="pbq-ex4"><pre class="code">PC-A
IPv4 Address. . . : 169.254.88.14
Subnet Mask . . . : 255.255.0.0
Default Gateway . :</pre><pre class="code">PC-B
IPv4 Address. . . : 10.10.20.57
Subnet Mask . . . : 255.255.255.0
Default Gateway . : 10.10.20.254</pre><pre class="code">PC-C
IPv4 Address. . . : 10.10.20.61
Subnet Mask . . . : 255.255.0.0
Default Gateway . : 10.10.20.1</pre><pre class="code">PC-D
IPv4 Address. . . : 10.10.20.88
Subnet Mask . . . : 255.255.255.0
Default Gateway . : 10.10.20.1
DHCP Server . . . : 10.10.10.10</pre></div>`,
    cols: ['Host', 'Issue'],
    rows: [
      { label: 'PC-A', cells: [sel(['No DHCP response (APIPA)', 'Incorrect default gateway', 'Incorrect subnet mask', 'Configured correctly'], 0)] },
      { label: 'PC-B', cells: [sel(['No DHCP response (APIPA)', 'Incorrect default gateway', 'Incorrect subnet mask', 'Configured correctly'], 1)] },
      { label: 'PC-C', cells: [sel(['No DHCP response (APIPA)', 'Incorrect default gateway', 'Incorrect subnet mask', 'Configured correctly'], 2, 'A /16 makes it treat all of 10.10.x.x as local, so it never uses the gateway for other VLANs.')] },
      { label: 'PC-D', cells: [sel(['No DHCP response (APIPA)', 'Incorrect default gateway', 'Incorrect subnet mask', 'Configured correctly'], 3)] },
    ],
  },
  {
    id: 'dnszone', title: 'Rebuild a DNS zone', obj: '3-4', dom: 3, mins: 7, type: 'grid',
    brief: 'You are moving <code>example.com</code> to a new DNS provider and must recreate its records. Use the server list to complete one record for each requirement. In a zone, <code>@</code> means the domain itself.',
    exhibit: '<table class="t"><tr><th>Server</th><th>Address</th></tr><tr><td>Web server</td><td class="mono">203.0.113.10 and 2001:db8::10</td></tr><tr><td>mail1.example.com</td><td class="mono">203.0.113.25</td></tr><tr><td>mail2.example.com</td><td class="mono">203.0.113.26</td></tr><tr><td>Lab team\'s DNS server, ns1.lab.example.com</td><td class="mono">203.0.113.53</td></tr></table>',
    cols: ['Requirement', 'Name', 'Type', 'Value'], widths: '1.2fr 1.15fr .6fr 1.1fr',
    rows: [
      { label: 'The website answers on IPv4', cells: [fx('www'), sel(RR, R('A'), 'Maps a name to an IPv4 address.'), sel(['2001:db8::10', '203.0.113.10', '203.0.113.25'], 1)] },
      { label: 'The website also answers on IPv6', cells: [fx('www'), sel(RR, R('AAAA'), 'Maps a name to an IPv6 address.'), sel(['2001:db8::10', '203.0.113.10', '203.0.113.25'], 0)] },
      { label: 'The bare domain opens the website', cells: [fx('@'), sel(RR, R('A'), 'The domain itself already holds SOA and NS records, and a CNAME cannot sit beside other records.'), sel(['www.example.com', 'ns1.lab.example.com', '203.0.113.10'], 2)] },
      { label: 'The shop always follows www, with no address of its own', cells: [fx('shop'), sel(RR, R('CNAME'), 'Makes one name an alias of another.'), sel(['203.0.113.10', 'www.example.com', 'mail1.example.com'], 1)] },
      { label: 'Mail goes to mail1 first', cells: [fx('@'), sel(RR, R('MX'), 'Names the mail servers for a domain.'), sel(['10 mail1.example.com', '10 www.example.com', '10 203.0.113.25'], 0, 'An MX record points to a server name, never to an IP address.')] },
      { label: 'Mail goes to mail2 only when mail1 is down', cells: [fx('@'), sel(RR, R('MX')), sel(['5 mail2.example.com', '10 mail2.example.com', '20 mail2.example.com'], 2, 'The lowest preference number is tried first. An equal number would share the load.')] },
      { label: 'Other mail servers can check that only mail1 and mail2 send our mail', cells: [fx('@'), sel(RR, R('TXT'), 'SPF (Sender Policy Framework) is published as a TXT record.'), sel(['v=spf1 +all', 'v=spf1 mx -all', 'v=spf1 a -all'], 1, 'mx means the servers in the MX records, and -all rejects every other sender. a would allow the web server, and +all would allow anyone.')] },
      { label: 'The lab team\'s own DNS server answers for lab.example.com', cells: [fx('lab'), sel(RR, R('NS'), 'Hands a subdomain to another name server. This is called delegation.'), sel(['www.example.com', 'mail1.example.com', 'ns1.lab.example.com'], 2)] },
      { label: 'Looking up 203.0.113.25 returns the mail server\'s name', cells: [sel(['25.113.0.203.in-addr.arpa', '203.0.113.25.example.com', 'mail1'], 0, 'Reverse records live in a separate reverse zone, named with the address octets backwards.'), sel(RR, R('PTR'), 'Maps an IP address back to a name.'), sel(['203.0.113.25', 'mail1.example.com', 'example.com'], 1)] },
    ],
  },
  {
    id: 'recovery', title: 'Design the disaster recovery plan', obj: '3-3', dom: 3, mins: 7, type: 'grid',
    brief: 'Management wants the cheapest recovery site and the cheapest way of copying data that still meet each system\'s targets. The recovery point objective (RPO) is how much data may be lost. The recovery time objective (RTO) is how long the system may be down.',
    exhibit: '<div class="pbq-ex4" style="align-items:start"><table class="t"><tr><th>System</th><th>RPO</th><th>RTO</th></tr><tr><td>Online payments</td><td>Near zero</td><td>15 minutes</td></tr><tr><td>Order management</td><td>1 hour</td><td>12 hours</td></tr><tr><td>HR records</td><td>24 hours</td><td>24 hours</td></tr><tr><td>Marketing archive</td><td>1 week</td><td>3 weeks</td></tr></table><table class="t"><tr><th>Site</th><th>Ready in</th><th>Cost</th></tr><tr><td>Hot</td><td>5 minutes</td><td>$$$</td></tr><tr><td>Warm</td><td>8 hours</td><td>$$</td></tr><tr><td>Cold</td><td>2 weeks</td><td>$</td></tr></table></div>',
    cols: ['System', 'Recovery site', 'How data is copied'],
    rows: [
      { label: 'Online payments', cells: [sel(SITES, 1, 'Only a hot site is ready within 15 minutes.'), sel(COPY, 2, 'Near-zero data loss needs every change copied as it happens.')] },
      { label: 'Order management', cells: [sel(SITES, 2, 'Warm is ready in 8 hours, inside the 12-hour RTO. Hot also works but costs more.'), sel(COPY, 1, 'An RPO of 1 hour needs a copy at least every hour.')] },
      { label: 'HR records', cells: [sel(SITES, 2, 'A cold site takes 2 weeks, so warm is the cheapest that meets 24 hours.'), sel(COPY, 3, 'A nightly copy loses at most 24 hours of data.')] },
      { label: 'Marketing archive', cells: [sel(SITES, 0, 'A cold site is ready in 2 weeks, inside the 3-week RTO.'), sel(COPY, 0)] },
      { head: ['Equipment', 'High availability mode', 'When one unit fails'] },
      { label: 'Two firewalls: one passes all traffic while the other waits', cells: [sel(['Active-active', 'Active-passive'], 1), sel(FAIL, 1)] },
      { label: 'Two web servers behind a load balancer, both serving customers', cells: [sel(['Active-active', 'Active-passive'], 0), sel(FAIL, 0, 'Each server must be sized to carry the full load alone.')] },
      { head: ['Planning question', 'Answer'] },
      { label: 'Which vendor figure says how long a typical repair takes?', cells: [sel(['MTBF: 200,000 hours', 'MTTR: 4 hours'], 1, 'MTTR is mean time to repair. MTBF, mean time between failures, says how often it breaks.')] },
      { label: 'Which test proves that systems really run at the recovery site?', cells: [sel(['A tabletop exercise', 'A review of the backup logs', 'A failover validation test'], 2, 'A tabletop exercise only talks through the plan.')] },
    ],
  },
  {
    id: 'cablefaults', title: 'Diagnose six cable and port faults', obj: '5-2', dom: 5, mins: 7, type: 'grid',
    brief: 'Six physical-layer tickets are waiting, each with the output a technician collected. Select the most likely cause and the best fix for each. Two causes and two fixes are not used.',
    exhibit: `<div class="pbq-ex4"><pre class="code">Ticket 1: new wall jack
Wire map          FAIL
  1-1  2-2  3-6  4-4
  5-5  6-3  7-7  8-8
Length            41 m</pre><pre class="code">Ticket 2: re-patched fiber
           TX power   RX power
SW1 Te1/1  -2.1 dBm   no light
SW2 Te1/1  -2.3 dBm   no light</pre><pre class="code">Ticket 3: new fiber link, down
SW1 Te1/2  10GBASE-LR  1310 nm
SW2 Te1/2  10GBASE-SR   850 nm</pre><pre class="code">Ticket 4: desk, many errors
Wire map          PASS
Length            115 m
Insertion loss    FAIL</pre><pre class="code">Ticket 5: 13th camera stays off
Power available   370 W
Power used        360 W
Power remaining    10 W
Each camera        30 W</pre><pre class="code">Ticket 6: server moved to 10G
Cable             Cat 5e, 80 m
Wire map          PASS
Link at 1 Gbps    up
Link at 10 Gbps   down</pre></div>`,
    cols: ['Ticket', 'Cause', 'Fix'],
    rows: [
      { label: '1: new wall jack', cells: [sel(CAUSE, 4, 'Pins 3 and 6 are swapped at one end, so the jack was punched down wrong.'), sel(FIX, 6)] },
      { label: '2: re-patched fiber', cells: [sel(CAUSE, 2, 'Both ends send light and neither receives any: transmit is patched to transmit.'), sel(FIX, 3)] },
      { label: '3: new fiber link, down', cells: [sel(CAUSE, 6, 'LR is long range on single-mode fiber and SR is short range on multimode. They use different wavelengths.'), sel(FIX, 0)] },
      { label: '4: desk, many errors', cells: [sel(CAUSE, 0, 'Twisted pair is limited to 100 m. Past that, the signal arrives too weak.'), sel(FIX, 5, 'If the desk cannot move, add a switch closer to it.')] },
      { label: '5: 13th camera stays off', cells: [sel(CAUSE, 7, 'Power over Ethernet (PoE) has 10 W left and the camera needs 30 W.'), sel(FIX, 1, 'It powers the camera without the switch. A larger switch power supply also works.')] },
      { label: '6: server moved to 10G', cells: [sel(CAUSE, 3, 'Cat 5e is rated for 1 Gbps.'), sel(FIX, 7, 'Cat 6A carries 10 Gbps up to 100 m.')] },
    ],
  },
  {
    id: 'wificomplaints', topic: 'wifi', title: 'Diagnose the wireless complaints', obj: '5-4', dom: 5, mins: 7, type: 'grid',
    brief: 'The help desk has escalated six wireless tickets. Select the most likely cause and the best fix for each. Two causes and two fixes are not used. Then use the Wi-Fi analyzer results to set up a new access point (AP) in the storeroom.',
    exhibit: '<table class="t"><caption style="text-align:left">Wi-Fi analyzer in the storeroom, 2.4 GHz</caption><tr><th>Network name</th><th>Channel</th><th>Signal</th></tr><tr><td>CORP-STAFF</td><td>1</td><td>-48 dBm</td></tr><tr><td>NEIGHBOR-GUEST</td><td>4</td><td>-71 dBm</td></tr><tr><td>CORP-STAFF</td><td>6</td><td>-52 dBm</td></tr><tr><td>PRINTER-DIRECT</td><td>11</td><td>-86 dBm</td></tr></table>',
    cols: ['Ticket', 'Cause', 'Fix'],
    rows: [
      { label: 'Scanners drop off in the far warehouse aisles. A survey there reads -84 dBm.', cells: [sel(WCAUSE, 3, 'Most designs aim for about -67 dBm or stronger. -84 dBm is far too weak.'), sel(WFIX, 5)] },
      { label: 'Break room laptops lose their 2.4 GHz connection whenever the microwave runs.', cells: [sel(WCAUSE, 5, 'Microwave ovens leak energy around 2.4 GHz.'), sel(WFIX, 2)] },
      { label: 'A strong CORP-STAFF signal appears by the parking lot. Its hardware address (BSSID) is not one of ours.', cells: [sel(WCAUSE, 0, 'An evil twin copies a real network name to capture logins.'), sel(WFIX, 7, 'Also require certificate checks at login, so that devices refuse a fake network.')] },
      { label: 'Users must reconnect by hand when they walk near AP-East. It was just replaced and advertises CORP-STAFF-2.', cells: [sel(WCAUSE, 6, 'Devices roam only between APs that share a network name and security settings.'), sel(WFIX, 0)] },
      { label: 'New Wi-Fi 6 laptops never pass 54 Mbps on one AP, even beside it. Other APs are fast.', cells: [sel(WCAUSE, 2, '54 Mbps is the top speed of 802.11a and 802.11g.'), sel(WFIX, 4)] },
      { label: 'Two APs in one hallway both use channel 6 at full power. Clients between them see constant retransmissions.', cells: [sel(WCAUSE, 7, 'Both APs compete for the same airtime.'), sel(WFIX, 1)] },
      { head: ['New storeroom AP', 'Setting'] },
      { label: 'Best 2.4 GHz channel', cells: [sel(['1', '3', '6', '9', '11'], 4, 'Channel 11 holds only a faint network. Our own strong APs use 1 and 6, and 3 and 9 overlap their neighbors.')] },
      { label: 'Channel width', cells: [sel(['80 MHz', '40 MHz', '20 MHz'], 2, 'At 2.4 GHz, a 40 MHz channel would overlap the APs on other channels.')] },
    ],
  },
  { id: 'lab-trunk', title: 'Lab: servers vanished after a change', obj: '5-3', dom: 5, mins: 10, type: 'lab', scen: 'trunk' },
  { id: 'lab-errdis', title: 'Lab: bring a disabled port back', obj: '5-2', dom: 5, mins: 8, type: 'lab', scen: 'errdis' },
  { id: 'lab-helper', title: 'Lab: DHCP broke after a router swap', obj: '2-1', dom: 2, mins: 8, type: 'lab', scen: 'helper' },
];
