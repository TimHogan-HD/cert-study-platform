// Objective 5.5: tools and protocols for solving network issues.
const C = { sw: '#3451d1', cli: '#0e9f8e', dns: '#8e4ec6', hw: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475' };

const data = {
  start: {
    problem: 'A user writes: "The intranet is down." You know a dozen commands, and there is a drawer full of testers. What do you use first, and what will the result rule out?',
    idea: 'Each tool answers <b>one question</b>. So choose the question first. The best one splits the possible causes, whatever the answer is.',
    points: ['<b>Commands</b> show what a device knows or believes', '<b>Captures</b> show what really crossed the wire', '<b>Hardware testers</b> check the cable and the air themselves'],
    know: ['Choose the tool from the question you have', 'Prove that a server is up although ping fails', 'Find the switch port of a device when you only have its IP address', 'Capture the traffic you want to see', 'Match a hardware tester to a cable fault'],
  },
  pingwork: {
    title: 'Ping fails. Is the server down?', q: 'A user on PC1 cannot open a file from the partner server 198.51.100.77. You can repeat this on the PC1 console below.',
    rows: [
      ['<code>ping 198.51.100.77</code>: four times <code>Request timed out.</code>', 'The server is down? Not proven. A firewall may drop ICMP and still let the rest through.', 'Ask where the packets stop.'],
      ['<code>tracert -d 198.51.100.77</code>: four routers answer, the last is 198.51.100.65. After that, only stars.', 'The way works almost to the end. So our gateway and our provider are fine.', 'Ask the question that matters: does the <b>service</b> answer?'],
      ['Enter <code>powershell</code>, then <code>Test-NetConnection 198.51.100.77 -Port 443</code>. It shows <code>TcpTestSucceeded : True</code>.', 'A server that is down cannot accept a connection. So it is up, and only ICMP is blocked.', 'Stop testing the network. Look at the user account and the file.'],
    ],
    end: 'a reply proves that something works. A missing reply proves little. Test the port that the user needs.',
  },
  askHop: {
    q: 'In a traceroute, hop 3 shows only asterisks. Hops 4, 5, and the destination answer. What do you know about hop 3?',
    o: [
      ['It is down, and the traffic goes around it', false, 'If traffic went around it, would it have a place in this list at all?'],
      ['It forwards packets, but does not answer you', true, 'The probes for hops 4 and 5 went through it. Many routers send no reply to an expired TTL, or limit how many they send.'],
      ['It is the reason why the application is slow', false, 'Asterisks do not measure delay. What do the times at the destination tell you?'],
      ['It is a switch', false, 'A switch does not lower the TTL, so it would not show up. What must hop 3 have done to the packets for hop 4?'],
    ],
  },
  askSpan: {
    q: 'You run Wireshark on your laptop, to see why a PC cannot talk to a server. You see broadcasts and your own traffic, but nothing between those two. Why?',
    o: [
      ['Their traffic is encrypted', false, 'You would still see the packets, only not their content. Did they reach your laptop at all?'],
      ['Wireshark shows only broadcasts', false, 'It shows everything that the network card gets. What decides which frames go to your port?'],
      ['The switch does not send you those frames', true, 'It forwards a frame only to the port of the destination. Capture on the PC itself, or copy the traffic to you with a SPAN port or a tap.'],
    ],
  },
  askOtdr: {
    q: 'A 3 km fiber between two buildings has no light. It runs underground. A colleague brings the visual fault locator. Why is an OTDR the better tool?',
    o: [
      ['It tells you how far away the break is', true, 'It sends light pulses and times the reflections. The red light of a locator helps only where you can see the fiber, such as a patch cable.'],
      ['A visual fault locator works only on copper', false, 'It is made for fiber: it sends red light. Who could see that light under the ground?'],
      ['The OTDR repairs small breaks', false, 'Both tools only find a fault. What do you need to know before you dig?'],
    ],
  },
  findwork: {
    title: 'From an IP address to a desk', q: 'The firewall reports odd traffic from 10.10.20.115. Where is this PC? You can repeat this on the consoles below.',
    rows: [
      ['R1, <code>show arp</code>: 10.10.20.115 has <code>3c52.82a1.4f07</code>.', 'Ask the switch for the IP? A layer 2 switch sorts by MAC address. The router knows both.', 'Take the MAC address to the switch.'],
      ['SW1, <code>show mac address-table</code>: this MAC is in VLAN 20 on <code>Gi1/0/7</code>.', 'Is the PC really there? On an uplink, I would see several MACs or VLANs, as on Gi1/0/24. Here is one.', 'So it is plugged in right here.'],
      ['SW1, <code>show interfaces status</code>: Gi1/0/7 is connected, name <code>ACCT-07 desk</code>.', 'The description names the place. It can be out of date, so check on site.', 'Go to the desk, or shut the port if it cannot wait.'],
    ],
    end: 'IP to MAC on the router, MAC to port on the switch. If the port is an uplink, repeat on the next switch.',
  },
  askRun: {
    q: 'You fix a VLAN on a switch, and it works. A month later the power fails, and the old fault is back. Which check would have shown this in advance?',
    o: [
      ['show interfaces, for errors on the port', false, 'The port was fine for a month. What does a switch read when it starts?'],
      ['show vlan brief, for the right VLAN', false, 'It shows the live state, and that was correct. Which copy survives a power failure?'],
      ['show mac address-table, for the PC', false, 'This table is empty after every start and fills up again. What does not?'],
      ['A comparison of the running and startup configuration', true, 'Your change was only in the running one, which is lost without power. Save it: <code>copy running-config startup-config</code>.'],
    ],
  },
  recall: { id: 'n55', items: [
    ['Ping to a server fails. Why is it too early to say that the server is down?', 'A firewall may block only ICMP. Test the port that the user needs, for example 443.'],
    ['How does traceroute find the routers on the way?', 'It sends packets with TTL 1, 2, 3, and so on. The router where the TTL runs out answers, and so shows its address.'],
    ['You have an IP address and need the switch port. How do you get there?', ['Two lookups, on two devices.', '<b>Router:</b> show arp turns the IP into a MAC address', '<b>Switch:</b> show mac address-table turns the MAC into a port']],
    ['When do you take a toner, a cable tester, and a certifier?', ['Three different questions.', '<b>Toner:</b> where does this cable end?', '<b>Tester:</b> are the wires connected right?', '<b>Certifier:</b> is the run good enough for its category?']],
    ['Why use a tap instead of a SPAN port?', 'A tap copies everything, including damaged frames. A SPAN port is easier to set up, but can drop packets under load.'],
  ] },
  cli: {
    title: 'Command-line tools', layout: 'lines',
    cmp: { cols: ['Answers', 'Windows', 'Linux / macOS'], rows: [
      ['Can I reach it? How long does it take?', '<code>ping</code>', '<code>ping</code>'],
      ['Where along the path does it fail or slow down?', '<code>tracert</code>, <code>pathping</code>', '<code>traceroute</code>, <code>tracepath</code>, <code>mtr</code>'],
      ['What does this name resolve to?', '<code>nslookup</code>, <code>Resolve-DnsName</code>', '<code>dig</code>, <code>nslookup</code>, <code>host</code>'],
      ['What is my IP, mask, gateway, DNS?', '<code>ipconfig /all</code>, <code>Get-NetIPConfiguration</code>', '<code>ip a</code>, <code>ip route</code>, <code>ifconfig</code> (legacy)'],
      ['Which IP maps to which MAC on my subnet?', '<code>arp -a</code>, <code>Get-NetNeighbor</code>', '<code>ip neigh</code>, <code>arp -n</code>'],
      ['Which ports are listening or connected?', '<code>netstat -ano</code>, <code>Get-NetTCPConnection</code>', '<code>ss -tulpn</code>, <code>netstat</code>'],
      ['What exactly is on the wire?', '<code>pktmon</code>, Wireshark', '<code>tcpdump</code>'],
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
      ['Discover hosts, open ports, and services', '<code>nmap -sn 10.10.20.0/24</code>, <code>nmap -p 22,443 web1</code>'],
      ['Learn which device and port is on the other end of a cable', '<code>show cdp neighbors</code>, <code>show lldp neighbors</code>'],
      ['Measure real throughput, latency, and jitter', '<code>iperf3</code> between two hosts; an Internet speed test'],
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
  minutes: 52,
  summary: 'The right tool for the question: command-line utilities, analyzers, discovery protocols, hardware testers, and device show commands.',
  data,
  sections: [
    { id: 'cli', title: 'Command-line tools', covers: [1], html: `
<p class="lede">Every tool answers one question. Compare them, then run them for real.</p>
<div data-w="explorer" data-d="cli"></div>
<p><b>A good order</b> when a site or a server does not open:</p>
<ol>
<li><b>Do I have a good address?</b> <code>ipconfig /all</code></li>
<li><b>Do I reach the gateway, then the server?</b> <code>ping</code>, and <code>tracert</code> to see where it stops</li>
<li><b>Does the name give the right address?</b> <code>nslookup</code></li>
<li><b>Does the port answer?</b> In PowerShell: <code>Test-NetConnection</code> with <code>-Port</code></li>
<li><b>Still unclear?</b> Capture the packets.</li></ol>
<div data-w="worked" data-d="pingwork"></div>
<div data-w="ask" data-d="askHop"></div>
<p><b>Your turn.</b> For each command, say first which question it answers. Then run it.</p>
<div data-w="term" data-dev="PC1" data-cmds='["ping 10.10.10.10","tracert 8.8.8.8","nslookup intranet.corp.example.com","ipconfig /all","arp -a","netstat -ano"]'></div>
<div data-w="term" data-dev="LNX1" data-cmds='["dig intranet.corp.example.com","traceroute -n 8.8.8.8","ip -br a","ip neigh","ss -tulpn","sudo tcpdump -i ens18 -c 6 port 53"]'></div>
<div data-w="labscen" data-s="dns"></div>` },
    { id: 'sw', title: 'Analyzers, Nmap, discovery, speed tests', covers: [0, 2], html: `
<p class="lede">When the command line is not enough: capture, scan, discover neighbors, measure.</p>
<div data-w="explorer" data-d="sw"></div>
<div data-w="ask" data-d="askSpan"></div>
<div data-w="term" data-dev="LNX1" data-cmds='["nmap -sn 10.10.20.0/24","nmap -p 22,80,443,3389 web1"]'></div>` },
    { id: 'hw', title: 'Hardware tools', covers: [3], html: `
<p class="lede">Five tools for the cable and the air.</p>
<ul class="dense">
<li><b>Connected is not the same as good.</b> A basic tester says that each wire arrives. A certifier says that the run is fast enough.</li>
<li><b>Finding a break:</b> a reflection comes back from it. The time tells the distance. TDR does this for copper, OTDR for fiber.</li></ul>
<div data-w="explorer" data-d="hw"></div>
<div data-w="ask" data-d="askOtdr"></div>` },
    { id: 'ios', title: 'Device show commands', covers: [4], html: `
<p class="lede">Seven commands the exam names. Run each on SW1 and R1.</p>
<div data-w="explorer" data-d="ios"></div>
<div data-w="worked" data-d="findwork"></div>
<div data-w="ask" data-d="askRun"></div>
<p><b>Your turn.</b> Find the port of 10.10.20.50 in the same way. Its MAC address is on R1.</p>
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
