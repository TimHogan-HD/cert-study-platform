// Performance-based questions (PBQs) for N10-009, written in the style of the exam's
// simulations: a scenario, an exhibit, and a task graded with partial credit.
// type 'grid': rows of cells. A cell is { opts:[...], a:index } (a select), { input:true, a:[accepted], ph }
// (typed answer, compared without case or spaces), or { fixed:'text' }.
// type 'lab': a broken network on live consoles; graded by the scenario's check.
import { SIMS } from './sims.js';
const sel = (opts, a, why) => ({ opts, a, why });
const inp = (a, ph, why) => ({ input: true, a: [].concat(a), ph, why });
const fx = t => ({ fixed: t });

const PORTS = ['20/21 TCP', '22 TCP', '23 TCP', '25 TCP', '53 UDP/TCP', '67/68 UDP', '69 UDP', '80 TCP', '123 UDP', '143 TCP', '161/162 UDP', '389 TCP', '443 TCP', '445 TCP', '514 UDP', '587 TCP', '636 TCP', '993 TCP', '1433 TCP', '3389 TCP'];
const P = p => PORTS.indexOf(p);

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
    id: 'wifi', title: 'Configure the wireless network', obj: '2-3', dom: 2, mins: 6, type: 'grid',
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
  { id: 'lab-trunk', title: 'Lab: servers vanished after a change', obj: '5-3', dom: 5, mins: 10, type: 'lab', scen: 'trunk' },
  { id: 'lab-errdis', title: 'Lab: bring a disabled port back', obj: '5-2', dom: 5, mins: 8, type: 'lab', scen: 'errdis' },
  { id: 'lab-helper', title: 'Lab: DHCP broke after a router swap', obj: '2-1', dom: 2, mins: 8, type: 'lab', scen: 'helper' },
];
