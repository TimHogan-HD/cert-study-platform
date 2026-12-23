// Objective 5.5: tools and protocols for solving network issues.
const C = { sw: '#3451d1', cli: '#0e9f8e', dns: '#8e4ec6', hw: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475' };

const data = {
  cli: {
    title: 'Command-line tools', layout: 'lines',
    cmp: { cols: ['Answers', 'Windows', 'Linux / macOS'], rows: [
      ['Can I reach it? How long does it take?', 'ping', 'ping'],
      ['Where along the path does it fail or slow down?', 'tracert, pathping', 'traceroute, tracepath, mtr'],
      ['What does this name resolve to?', 'nslookup, Resolve-DnsName', 'dig, nslookup, host'],
      ['What is my IP, mask, gateway, DNS?', 'ipconfig /all, Get-NetIPConfiguration', 'ip a, ip route, ifconfig (legacy)'],
      ['Which IP maps to which MAC on my subnet?', 'arp -a, Get-NetNeighbor', 'ip neigh, arp -n'],
      ['Which ports are listening or connected?', 'netstat -ano, Get-NetTCPConnection', 'ss -tulpn, netstat'],
      ['What exactly is on the wire?', 'pktmon, Wireshark', 'tcpdump'],
    ] },
    items: [
      { k: 'ping', color: C.cli, text: 'ICMP echo. Tests reachability and round-trip time. A failed ping is not proof: firewalls often block ICMP.' },
      { k: 'traceroute / tracert', color: C.cli, text: 'Sends packets with TTL 1, 2, 3... Each router that drops one replies, revealing the path. Asterisks mean that hop did not answer, not necessarily that it failed.' },
      { k: 'nslookup / dig', color: C.dns, text: 'Query DNS directly. dig shows the full answer, TTL, and which server replied; query a specific server with @10.10.10.10.' },
      { k: 'ipconfig / ip / ifconfig', color: C.sw, text: 'Show (and on Windows renew or flush) addressing. ifconfig is deprecated on Linux in favor of ip.' },
      { k: 'arp', color: C.sw, text: 'Shows the ARP cache. Duplicate MACs for different IPs hint at ARP poisoning.' },
      { k: 'netstat', color: C.mut, text: 'Connections, listening ports, owning process (-ano on Windows), and routing table (-r).' },
      { k: 'tcpdump', color: C.bad, text: 'Command-line packet capture with filters (port 53, host 10.10.10.10). Save with -w and open in Wireshark.' },
    ],
  },
  sw: {
    title: 'Other software tools', layout: 'chips',
    cmp: { cols: ['Use it to', 'Example'], rows: [
      ['Capture and decode packets to see what really happened', 'Wireshark: filter dns, follow a TCP stream, spot retransmissions'],
      ['Discover hosts, open ports, and services', 'nmap -sn 10.10.20.0/24; nmap -p 22,443 web1'],
      ['Learn which device and port is on the other end of a cable', 'show cdp neighbors; show lldp neighbors'],
      ['Measure real throughput, latency, and jitter', 'iperf3 between two hosts; an Internet speed test'],
    ] },
    items: [
      { k: 'Protocol analyzer', color: C.bad, text: 'Wireshark and similar. Needs to see the traffic: run it on the host, or capture from a SPAN port or a tap.' },
      { k: 'Nmap', color: C.sw, text: 'Network mapper. Only scan networks you are authorized to scan.' },
      { k: 'LLDP / CDP', color: C.cli, text: 'Layer 2 discovery. CDP is Cisco-proprietary and on by default on Cisco gear; LLDP (802.1AB) is the vendor-neutral standard, also used by phones to learn the voice VLAN (LLDP-MED).' },
      { k: 'Speed tester', color: C.ok, text: 'Tests throughput. Internet speed tests measure the whole path to their server, so test from a wired PC to rule out Wi-Fi.' },
    ],
  },
  hw: {
    title: 'Hardware tools', layout: 'chips',
    cmp: { cols: ['Finds', 'Use when'], rows: [
      ['Which wall jack or patch panel port a cable ends at', 'Unlabeled cables'],
      ['Opens, shorts, miswires, split pairs; certifiers also measure length and NEXT', 'A link will not come up or runs slow'],
      ['A copy of all traffic on a link, passively, including errors', 'Capturing without trusting the switch (SPAN can drop under load)'],
      ['Nearby SSIDs, channels, signal strength (dBm), and noise', 'Slow Wi-Fi, planning channels, rogue AP hunting'],
      ['Breaks or tight bends in fiber, shown as red light leaking out', 'Short fiber runs and patch cables with no link'],
    ] },
    items: [
      { k: 'Toner', name: 'Toner and probe', color: C.hw, text: 'Put the tone generator on one end, sweep the probe across the patch panel until it beeps.' },
      { k: 'Cable tester', color: C.sw, text: 'Basic testers check continuity and pinout. Certifiers prove a run meets Cat 6A. A TDR shows distance to a fault; an OTDR does it for fiber.' },
      { k: 'Tap', name: 'Network tap', color: C.bad, text: 'Inline hardware that copies traffic to a monitor port. A SPAN (port mirror) on the switch is the software alternative.' },
      { k: 'Wi-Fi analyzer', color: C.dns, text: 'Software or a dedicated device. A spectrum analyzer goes further and shows non-Wi-Fi interference.' },
      { k: 'VFL', name: 'Visual fault locator', color: C.ok, text: 'A bright red laser pen for fiber. Never look into a fiber that might carry a live laser.' },
    ],
  },
  ios: {
    title: 'Switch and router show commands', layout: 'lines',
    cmp: { cols: ['Answers', 'Look for'], rows: [
      ['Which MAC is on which port and VLAN?', 'A MAC on two ports = loop; many MACs on one access port = rogue switch'],
      ['Where will the router send a packet?', 'Missing default route (S*), wrong next hop'],
      ['Link state, speed, duplex, counters', 'CRC, runts, giants, drops, err-disabled'],
      ['What is configured?', 'shutdown, wrong VLAN, missing ip helper-address'],
      ['IP to MAC mappings known to the device', 'Incomplete entries = host not answering ARP'],
      ['VLANs and which access ports are in them', 'Port in the wrong VLAN or a VLAN that does not exist'],
      ['PoE per port and remaining budget', 'Power denied, faulty, or budget near zero'],
    ] },
    items: [
      { k: 'show mac address-table', color: C.sw, text: 'Layer 2 forwarding table.' },
      { k: 'show ip route', name: 'show ip route (show route)', color: C.cli, text: 'Codes C (connected), S (static), O (OSPF), D (EIGRP), B (BGP); [AD/metric].' },
      { k: 'show interfaces', name: 'show interface', color: C.bad, text: 'show ip interface brief for a one-line summary, show interfaces status on switches.' },
      { k: 'show running-config', name: 'show config', color: C.mut, text: 'Running config is live; startup config is what loads after reboot.' },
      { k: 'show arp', color: C.dns, text: 'show ip arp on routers.' },
      { k: 'show vlan brief', name: 'show vlan', color: C.ok, text: 'Trunks are not listed here; use show interfaces trunk.' },
      { k: 'show power inline', name: 'show power', color: C.hw, text: 'PoE status and budget.' },
    ],
  },
  which: {
    title: 'Which tool?', buckets: ['Toner', 'Cable tester', 'Wi-Fi analyzer', 'Protocol analyzer', 'nslookup / dig', 'traceroute'], items: [
      ['Find which patch panel port goes to office 214', 'Toner', ''],
      ['Confirm a newly terminated cable has no split pairs', 'Cable tester', ''],
      ['See which channels neighboring APs use', 'Wi-Fi analyzer', ''],
      ['Prove the application sends a TCP reset after the login', 'Protocol analyzer', ''],
      ['Check whether intranet resolves to the right IP', 'nslookup / dig', ''],
      ['Find which hop adds 200 ms of latency', 'traceroute', ''],
    ],
  },
};

export default {
  id: '5-5',
  minutes: 45,
  summary: 'The right tool for the question: command-line utilities, analyzers, discovery protocols, hardware testers, and device show commands.',
  data,
  sections: [
    { id: 'cli', title: 'Command-line tools', covers: [1], html: `
<p class="lede">Every tool answers one question. Compare them, then run them for real.</p>
<div data-w="explorer" data-d="cli"></div>
<div data-w="term" data-dev="PC1" data-cmds='["ping 10.10.10.10","tracert 8.8.8.8","nslookup intranet.corp.example.com","ipconfig /all","arp -a","netstat -ano"]'></div>
<div data-w="term" data-dev="LNX1" data-cmds='["dig intranet.corp.example.com","traceroute -n 8.8.8.8","ip -br a","ip neigh","ss -tulpn","sudo tcpdump -i ens18 -c 6 port 53"]'></div>
<div data-w="labscen" data-s="dns"></div>` },
    { id: 'sw', title: 'Analyzers, Nmap, discovery, speed tests', covers: [0, 2], html: `
<p class="lede">When the command line is not enough: capture, scan, discover neighbors, measure.</p>
<div data-w="explorer" data-d="sw"></div>
<div data-w="term" data-dev="LNX1" data-cmds='["nmap -sn 10.10.20.0/24","nmap -p 22,80,443,3389 web1"]'></div>` },
    { id: 'hw', title: 'Hardware tools', covers: [3], html: `
<p class="lede">Five tools for the cable and the air.</p>
<div data-w="explorer" data-d="hw"></div>` },
    { id: 'ios', title: 'Device show commands', covers: [4], html: `
<p class="lede">Seven commands the exam names. Run each on SW1 and R1.</p>
<div data-w="explorer" data-d="ios"></div>
<div data-w="term" data-dev="SW1" data-cmds='["show mac address-table","show interfaces status","show vlan brief","show power inline","show cdp neighbors","show lldp neighbors","enable","show running-config"]'></div>
<div data-w="term" data-dev="R1" data-cmds='["show ip route","show ip interface brief","show arp","show interfaces gi0/1"]'></div>
<div data-w="sorter" data-d="which"></div>` },
  ],
  traps: [
    'ping tests reachability; a failed ping can just mean ICMP is blocked.',
    'traceroute uses increasing TTLs; asterisks mean no reply from that hop.',
    'dig and nslookup query DNS; ipconfig /flushdns clears the Windows cache.',
    'tcpdump is the CLI capture tool; Wireshark is the GUI protocol analyzer.',
    'CDP is Cisco-proprietary; LLDP is the open standard.',
    'Toner = find a cable. Cable tester = check wiring. VFL = find fiber breaks. Tap = passive copy of traffic.',
    'show interfaces for counters; show mac address-table for which device is on which port.',
  ],
  cards: [
    ['ping', 'ICMP echo to test reachability and latency.'],
    ['traceroute / tracert', 'Shows each hop to a destination using TTL expiry.'],
    ['nslookup', 'Queries DNS servers for records.'],
    ['dig', 'Detailed DNS query tool (Linux/macOS).'],
    ['tcpdump', 'Command-line packet capture tool.'],
    ['netstat', 'Displays connections, listening ports, and routes.'],
    ['arp -a', 'Displays the ARP cache.'],
    ['ipconfig', 'Windows IP configuration; /all, /release, /renew, /flushdns.'],
    ['ip', 'Linux tool for addresses, routes, neighbors (replaces ifconfig).'],
    ['Protocol analyzer', 'Captures and decodes network traffic (Wireshark).'],
    ['Nmap', 'Host discovery and port scanning tool.'],
    ['LLDP', 'Link Layer Discovery Protocol, vendor-neutral neighbor discovery (802.1AB).'],
    ['CDP', 'Cisco Discovery Protocol, proprietary neighbor discovery.'],
    ['Toner probe', 'Traces a cable by its tone.'],
    ['Cable tester', 'Checks continuity and wiring of copper cables.'],
    ['Network tap', 'Hardware device that copies traffic for monitoring.'],
    ['Wi-Fi analyzer', 'Shows SSIDs, channels, and signal strength.'],
    ['Visual fault locator', 'Red laser that shows breaks in fiber.'],
    ['show mac address-table', 'Lists learned MACs by VLAN and port.'],
    ['show power inline', 'PoE status per port and budget.'],
  ],
  quiz: [
    { q: 'Which tool identifies which router along a path adds delay?', o: ['traceroute', 'nslookup', 'arp', 'ipconfig'], a: 0, why: 'Per-hop times.' },
    { q: 'Which command shows open TCP connections and owning process IDs on Windows?', o: ['netstat -ano', 'ipconfig /all', 'arp -a', 'tracert'], a: 0, why: 'netstat.' },
    { q: 'A technician needs to find which patch panel port connects to an unlabeled wall jack. Which tool?', o: ['Toner and probe', 'Visual fault locator', 'Spectrum analyzer', 'Loopback plug'], a: 0, why: 'Tone tracing.' },
    { q: 'Which tool finds a break in a short fiber patch cable?', o: ['Visual fault locator', 'Toner', 'Multimeter', 'Wi-Fi analyzer'], a: 0, why: 'Red light leaks at the break.' },
    { q: 'Which vendor-neutral protocol discovers directly connected devices?', o: ['LLDP', 'CDP', 'SNMP', 'STP'], a: 0, why: 'IEEE 802.1AB.' },
    { q: 'Which tool captures packets from the Linux command line?', o: ['tcpdump', 'dig', 'nmap', 'netstat'], a: 0, why: 'tcpdump.' },
    { q: 'Which command shows which switch port a MAC address was learned on?', o: ['show mac address-table', 'show ip route', 'show vlan brief', 'show arp'], a: 0, why: 'CAM table.' },
    { q: 'Which device passively copies all traffic on a link, including errored frames, to a monitoring tool?', o: ['Network tap', 'Toner', 'Cable certifier', 'Load balancer'], a: 0, why: 'Tap.' },
    { q: 'Which tool would show that neighboring APs share an overlapping 2.4 GHz channel?', o: ['Wi-Fi analyzer', 'Cable tester', 'nslookup', 'Toner'], a: 0, why: 'Shows channels.' },
    { q: 'Which command shows remaining PoE budget on a Cisco switch?', o: ['show power inline', 'show interfaces status', 'show vlan', 'show version'], a: 0, why: 'PoE.' },
  ],
};
