// Objective 1.4: ports, protocols, services, and traffic types.
// Interactive-first: sections are short leads plus components (js/components.js).
// Component data lives in `data` and is referenced with data-w="<component>" data-d="<key>".
// Section "covers" values index into catalog bullets for the coverage checklist.
import { PORTS } from './ports.js';

const CAT_COLOR = { 'Web': '#3451d1', 'Email': '#8e4ec6', 'File transfer': '#d4890b', 'Remote access': '#0e9f8e', 'Infrastructure': '#1a7f4b', 'Directory': '#c8333b', 'Management': '#5b6475', 'Database': '#b0568a', 'Voice': '#2b8ac6', 'VPN': '#6b7c2e' };
const C = { icmp: '#d4890b', tcp: '#3451d1', udp: '#0e9f8e', gre: '#c8333b', esp: '#1a7f4b', ah: '#8e4ec6', ike: '#5b6475' };
const known = {}; PORTS.forEach(p => p[0].split('/').forEach(n => { if (/^\d+$/.test(n)) known[+n] = (known[+n] ? known[+n] + ', ' : '') + p[1]; }));

const data = {
  start: {
    problem: 'Users can open the web page of a server, but remote desktop to the same server times out. Same server, same cable, same address. How can one work and the other not?',
    idea: 'An IP address brings a packet to a <b>machine</b>. The protocol and the port bring it to a <b>program</b>. A firewall can allow or block each program separately.',
    points: ['<b>Destination address:</b> one host, a group, all, or the nearest', '<b>Protocol number:</b> what is inside the packet', '<b>Port:</b> which program gets it'],
    know: ['Name the port of each protocol on the official list', 'Work out which ports a firewall must allow, and in which direction', 'Say when TCP fits and when UDP does', 'Tell apart GRE, ESP, AH, and IKE', 'Tell a closed port from a filtered one'],
  },
  askApps: {
    q: 'Edge and Chrome on one PC open the same website: 203.0.113.10, TCP port 443. How does the PC know which reply belongs to which browser?',
    o: [
      ['The website puts the name of the browser into each reply', false, 'The PC sorts replies before it reads any content. Which of the five values can differ here?'],
      ['Each browser gets an IP address of its own', false, 'The PC has one address, and both browsers use it. What else does the PC choose for each connection?'],
      ['The replies come back in the same order as the requests', false, 'Order is not reliable between two connections. Compare the five values: four are the same.'],
      ['Each connection has a different source port', true, 'The PC picks a free port for each one, such as 50133 and 50134. Replies go to that port, so they reach the right browser.'],
    ],
  },
  askUdp: {
    q: 'A packet of a phone call gets lost. TCP would send it again. Why is it better here that UDP does not?',
    o: [
      ['The packet would arrive too late to be played', true, 'The call has moved on. A tiny gap is better than waiting. A file is the opposite: every byte counts, and a short wait does not matter.'],
      ['Sending it again would use too much bandwidth', false, 'One small packet costs almost nothing. What does the listener need: every packet, or packets on time?'],
      ['UDP notices the loss and repairs the sound itself', false, 'UDP has no acknowledgments, so it does not notice. What would happen to the call while it waits?'],
    ],
  },
  askAh: {
    q: 'A packet protected by AH passes a NAT router, and the receiver throws it away. Why?',
    o: [
      ['NAT cannot forward encrypted packets', false, 'AH does not encrypt. What does it do to the header that NAT works on?'],
      ['AH uses UDP 500, and NAT blocks that port', false, 'That port belongs to IKE. AH has no port. What does NAT change in a packet?'],
      ['NAT changed an address that AH had signed', true, 'The receiver checks the signature, and it no longer fits. AH cannot tell NAT from an attacker: both change the packet on the way.'],
      ['The packet became too large', false, 'NAT replaces an address, so the size stays the same. What does AH promise about the packet?'],
    ],
  },
  askSftp: {
    q: 'A firewall lets a partner reach only TCP port 22 on your server. <b>SFTP</b> works, but <b>FTPS</b> does not. Why?',
    o: [
      ['FTPS is not encrypted, so the firewall refuses it', false, 'The S in FTPS stands for encryption too. What does the firewall look at?'],
      ['SFTP travels inside SSH, and FTPS is FTP with ports of its own', true, 'SFTP is a part of SSH, so it needs only port 22. FTPS uses 989 and 990. The names are similar, but the protocols are not.'],
      ['SFTP uses UDP, which firewalls do not check', false, 'Firewalls check UDP too, and SFTP does not use it. Which other protocol lives on port 22?'],
    ],
  },
  askDhcp: {
    q: 'The DHCP server moves to another VLAN. Now new laptops get no address, although a router connects both VLANs. Why?',
    o: [
      ['The server listens on another port after the move', false, 'It is still UDP 67. How does a laptop without an address look for the server?'],
      ['The laptops still have the old IP address of the server', false, 'A new laptop knows no server address at all. So where does it send its first message?'],
      ['The laptops ask with a broadcast, and a router does not forward it', true, 'The request stays in the VLAN of the laptop. A DHCP relay on the router fixes this: it passes the request to the server as unicast.'],
    ],
  },
  rulecase: {
    title: 'Which ports does the branch need?', q: 'A new branch firewall blocks everything. The servers are at head office. Which ports do you allow? (A made-up case.)',
    rows: [
      ['Mail programs send mail through the mail server.', 'Mail is SMTP, so 25? That is for mail between <b>servers</b>. Users sign in and submit.', 'Allow TCP <b>587</b> to the mail server.'],
      ['PCs look up names.', 'DNS is UDP 53. But large replies switch to TCP.', 'Allow UDP <b>and</b> TCP <b>53</b> to the DNS server.'],
      ['Branch switches report faults to the monitoring server.', 'SNMP is 161? There, the manager asks the switch. A <b>trap</b> goes the other way.', 'Allow UDP <b>162</b> to the monitoring server.'],
      ['Switches save their configuration with TFTP.', 'Opening UDP 69 would work. But TFTP has no login and no encryption, and these files hold secrets.', 'Use SFTP: allow TCP <b>22</b>.'],
    ],
    end: 'who starts, and on which port does the <b>other side listen</b>? That port goes into the rule.',
  },
  rdpcase: {
    title: 'The page opens, but remote desktop does not', q: 'The case from the start of this lesson. The server is called app1. (Made up.)',
    rows: [
      ['<code>https://app1</code> opens.', 'Name, address, and path work, and the server is on. So the fault concerns one <b>port</b>.', 'Test it: <code>tnc app1 -Port 3389</code>'],
      ['<code>TcpTestSucceeded : False</code>, after a long wait.', 'A closed port refuses with RST, and the test fails sooner. <b>Silence</b> means a firewall drops it, on the way or on the server.', 'Read the rules of both.'],
      ['The network firewall has one rule for app1: allow TCP 443.', 'Allowing everything to app1 would work, and open services nobody asked for.', 'Allow TCP 3389, only from the network of the admins.'],
      ['<code>TcpTestSucceeded : True</code>', 'The port is open. A refused password now would be a different problem.', 'Sign in to confirm.'],
    ],
    end: '<b>refused</b> means that you reached the host, and nothing listens. <b>Silence</b> means that a firewall drops it.',
  },
  recall: { id: 'n14', items: [
    ['A web page on a server opens, but remote desktop to it times out. What does that tell you?', 'The path and the server work. A firewall probably drops TCP 3389, on the way or on the server. A closed port would answer with RST.'],
    ['How do you choose between TCP and UDP?', ['Ask what is worse: a gap or a delay.', '<b>A gap is worse</b> (files, web, mail): TCP', '<b>A delay is worse</b> (voice, video): UDP']],
    ['Someone asks for "port 50" to be opened for a VPN. What do you say?', 'ESP has no port. It is IP protocol 50. The VPN also needs IKE: UDP 500, and UDP 4500 with NAT.'],
    ['Why do SNMP and DHCP each have two ports?', ['Each side has its own.', '<b>SNMP:</b> the device listens on 161, and the manager gets traps on 162', '<b>DHCP:</b> the server uses 67, and the client uses 68']],
    ['Why does a broadcast not reach another VLAN, but an anycast packet crosses the world?', 'Routers stop broadcasts. An anycast address is routed like any other, and leads to the nearest server that has it.'],
  ] },
  ranges: {
    title: 'Where does a port number fall?', label: 'Port', min: 0, max: 65535, start: 443,
    presets: [[443, 'HTTPS 443'], [3389, 'RDP 3389'], [50133, 'client 50133'], [123, 'NTP 123'], [1433, 'SQL 1433'], [33000, 'Linux client 33000']],
    bands: [
      { name: 'Well-known', from: 0, to: 1023, w: 1, color: '#3451d1', note: 'IANA assigns these to core services. Servers listen here.' },
      { name: 'Registered', from: 1024, to: 49151, w: 1.4, color: '#0e9f8e', note: 'Vendor services register these, such as RDP and SQL Server.' },
      { name: 'Dynamic / ephemeral', from: 49152, to: 65535, w: 1, color: '#d4890b', note: 'The client picks one of these for each outbound connection.' },
    ], known,
  },
  proto: { cmp: {"cols": ["IP protocol #", "Reliable", "Encrypts", "Used for"], "rows": [["1", "No", "No", "ping, traceroute, error reports"], ["6", "Yes (ACKs, retransmission)", "No", "Web, email, SSH, SMB, RDP"], ["17", "No", "No", "DNS, DHCP, NTP, SNMP, voice"], ["47", "No", "No", "Tunnels; carries multicast and routing"], ["50", "No", "Yes", "IPSec VPN data"], ["51", "No", "No (integrity only)", "IPSec integrity; breaks through NAT"], ["None (UDP 500, 4500)", "n/a", "Protects its own exchange", "Sets up IPSec keys and SAs"]]},
    title: 'IP protocols: pick one', hint: 'Only TCP and UDP have ports', layout: 'chips',
    items: [
      { k: 'ICMP', badge: 'proto 1', color: C.icmp, name: 'Internet Control Message Protocol', tag: 'no ports', tagc: 'ins', facts: [['IP protocol', '1'], ['Ports', 'None'], ['Uses', 'type + code']], text: 'Errors and diagnostics. ping and traceroute are built on it.', trap: 'Blocking "port 1" does nothing. You block ICMP by protocol, often by type.' },
      { k: 'TCP', badge: 'proto 6', color: C.tcp, name: 'Transmission Control Protocol', tag: 'ports', tagc: 'sec', facts: [['IP protocol', '6'], ['Header', '20 to 60 B'], ['Setup', '3-way handshake']], text: 'Reliable, ordered byte stream with acknowledgments and retransmission. Web, email, SSH, SMB, RDP, SQL.' },
      { k: 'UDP', badge: 'proto 17', color: C.udp, name: 'User Datagram Protocol', tag: 'ports', tagc: 'sec', facts: [['IP protocol', '17'], ['Header', '8 B'], ['Setup', 'None']], text: 'Best effort, no ordering. DNS queries, DHCP, NTP, SNMP, TFTP, syslog, voice and video.' },
      { k: 'GRE', badge: 'proto 47', color: C.gre, name: 'Generic Routing Encapsulation', tag: 'no ports', tagc: 'ins', facts: [['IP protocol', '47'], ['Encrypts', 'No'], ['Carries', 'multicast, routing']], text: 'Wraps a whole packet in a new IP header to build a virtual point-to-point tunnel.', trap: 'GRE has no security. Pair it with IPSec when the path is untrusted.' },
      { k: 'ESP', badge: 'proto 50', color: C.esp, name: 'Encapsulating Security Payload (IPSec)', tag: 'no ports', tagc: 'ins', facts: [['IP protocol', '50'], ['Encrypts', 'Yes'], ['Integrity', 'Yes']], text: 'Encryption plus integrity. What nearly every real VPN uses.' },
      { k: 'AH', badge: 'proto 51', color: C.ah, name: 'Authentication Header (IPSec)', tag: 'no ports', tagc: 'ins', facts: [['IP protocol', '51'], ['Encrypts', 'No'], ['Through NAT', 'Breaks']], text: 'Signs the packet, including most of the outer IP header. Proves origin and integrity only.', trap: 'AH gives no confidentiality, and NAT breaks it because NAT rewrites the header AH signed.' },
      { k: 'IKE', badge: 'UDP 500', color: C.ike, name: 'Internet Key Exchange (IPSec)', tag: 'UDP ports', tagc: 'sec', facts: [['Runs on', 'UDP 500'], ['NAT-T', 'UDP 4500'], ['Version', 'IKEv2']], text: 'Authenticates the peers and negotiates the keys and security associations that ESP and AH use.', trap: 'IKE is the one IPSec piece that has a port. ESP and AH are protocol numbers.' },
    ],
  },
  flags: {
    title: 'TCP flags', layout: 'chips', items: [
      { k: 'SYN', color: C.tcp, name: 'Synchronize', text: 'Opens a connection and sets the starting sequence number. Steps 1 and 2 of the handshake.', trap: 'Thousands of SYNs that never finish the handshake is a SYN flood.' },
      { k: 'ACK', color: C.tcp, name: 'Acknowledge', text: 'The acknowledgment number is valid. Set on every segment after the first SYN.' },
      { k: 'FIN', color: C.tcp, name: 'Finish', text: 'This side is done sending. A graceful close uses one FIN in each direction.' },
      { k: 'RST', color: '#c8333b', name: 'Reset', text: 'Abort now. A host sends it for a closed port; a firewall that rejects sends it too.', trap: 'Reject sends RST and the client fails fast. Drop sends nothing and the client times out (nmap: filtered).' },
      { k: 'PSH', color: C.tcp, name: 'Push', text: 'Hand this data to the application right away. Common in interactive traffic like SSH keystrokes.' },
      { k: 'URG', color: C.tcp, name: 'Urgent', text: 'The urgent pointer is valid. Rare today.' },
    ],
  },
  icmp: {
    title: 'Decode the output: click a line', layout: 'lines', hint: 'Real Windows and Linux output',
    items: [
      { k: 'Reply from 10.10.10.10: bytes=32 time=1ms TTL=127', color: C.udp, name: 'Echo reply', tag: 'type 0', facts: [['Type', '0'], ['Answering', 'type 8 echo request'], ['TTL 127', '1 router hop']], text: 'The target answered. TTL started at 128 (Windows) and one router decremented it.' },
      { k: 'Reply from 10.10.20.1: Destination host unreachable.', color: C.icmp, name: 'Destination unreachable, host', tag: 'type 3 code 1', facts: [['Type', '3'], ['Code', '1 host'], ['Sent by', 'the gateway']], text: 'The router got your packet but its ARP for the target failed. The reply comes from the router, not the target.', trap: 'Windows counts this as Received, so ping shows 0% loss. Read the text.' },
      { k: 'Request timed out.', color: '#5b6475', name: 'No reply at all', tag: 'no ICMP', facts: [['Type', 'none'], ['Likely', 'firewall drop'], ['Or', 'host down, no return route']], text: 'Nothing came back. Something dropped the request or the reply, silently.' },
      { k: ' 2    12 ms    11 ms    12 ms  203.0.113.1', color: C.ah, name: 'Time exceeded', tag: 'type 11', facts: [['Type', '11'], ['Code', '0 TTL'], ['Used by', 'traceroute']], text: 'Traceroute sends TTL 1, 2, 3 on purpose. Each router that hits TTL 0 reports back, which reveals the path.' },
      { k: 'From 10.10.20.1 icmp_seq=1 Destination Net Unreachable', color: C.gre, name: 'Destination unreachable, net', tag: 'type 3 code 0', facts: [['Type', '3'], ['Code', '0 network'], ['Means', 'no route']], text: 'The router has no route to the destination network. Check routing, or an interface that is down.' },
      { k: 'Packet needs to be fragmented but DF set.', color: C.esp, name: 'Fragmentation needed', tag: 'type 3 code 4', facts: [['Type', '3'], ['Code', '4'], ['Cause', 'MTU < packet, DF set']], text: 'A link on the path has a smaller MTU. Path MTU discovery relies on this message, so blocking all ICMP can break VPNs and large transfers.' },
    ],
  },
  ipsecpick: {
    title: 'Which IPSec piece?', items: [
      { q: 'You need encryption for a site-to-site VPN.', o: ['ESP', 'AH', 'GRE'], a: 0, why: 'ESP is the only one of the three that encrypts.' },
      { q: 'Integrity and origin only, no confidentiality, no NAT in the path.', o: ['AH', 'ESP', 'IKE'], a: 0, why: 'AH signs the packet but does not encrypt it.' },
      { q: 'A firewall must allow the VPN peers to negotiate keys.', o: ['UDP 500 and 4500', 'IP protocol 50', 'TCP 443'], a: 0, why: 'IKE runs on UDP 500, and 4500 when NAT traversal is in use.' },
      { q: 'You need to carry OSPF multicast across the Internet, encrypted.', o: ['GRE over IPSec', 'AH transport mode', 'Plain GRE'], a: 0, why: 'GRE carries multicast and routing traffic. IPSec then encrypts the GRE packet.' },
      { q: 'Two gateways protect traffic for whole subnets behind them.', o: ['Tunnel mode', 'Transport mode'], a: 0, why: 'Tunnel mode wraps the entire original packet in a new IP header. Transport mode is host to host.' },
    ],
  },
  ports: {
    title: 'The 20 ports on the official list',
    items: PORTS.filter(p => p[6]).map(p => ({ front: p[0], sub: p[1], cat: p[4], color: CAT_COLOR[p[4]] || '#5b6475', back: `${p[2]}. ${p[7]} ${p[8]}`, badges: [[p[3]], p[5] ? ['secure', 's'] : ['cleartext', 'x']] })),
  },
  upgrade: {
    title: 'Upgrade each cleartext protocol', pairs: [
      ['Telnet 23', 'SSH 22'], ['HTTP 80', 'HTTPS 443'], ['FTP 20/21', 'SFTP 22'], ['LDAP 389', 'LDAPS 636'], ['SMTP 25', 'SMTPS 587'], ['SNMPv2c 161', 'SNMPv3 161'], ['SIP 5060', 'SIP TLS 5061'], ['Syslog UDP 514', 'Syslog TLS TCP 6514'],
    ],
  },
  transport: {
    title: 'Sort by transport', buckets: ['TCP', 'UDP', 'Both'], items: [
      ['FTP 20/21', 'TCP', 'File transfer needs reliability.'], ['SSH 22', 'TCP', ''], ['SMTP 25', 'TCP', ''], ['DNS 53', 'Both', 'UDP for queries, TCP for zone transfers and large replies.'], ['DHCP 67/68', 'UDP', 'Clients have no IP yet, so it is broadcast UDP.'], ['TFTP 69', 'UDP', 'Trivial means no reliability layer of its own beyond simple acks.'], ['NTP 123', 'UDP', ''], ['SNMP 161/162', 'UDP', ''], ['LDAP 389', 'Both', 'TCP for most operations, UDP for some lookups (CLDAP).'], ['HTTPS 443', 'TCP', 'HTTP/3 uses QUIC over UDP, but the exam answer is TCP.'], ['SMB 445', 'TCP', ''], ['Syslog 514', 'UDP', 'Classic syslog is UDP. TLS syslog is TCP 6514.'], ['SQL Server 1433', 'TCP', ''], ['RDP 3389', 'Both', 'TCP, plus UDP for performance.'], ['SIP 5060', 'Both', ''],
    ],
  },
  casts: { cmp: {"cols": ["Delivered to", "Example", "In IPv6", "Crosses routers"], "rows": [["One interface", "192.168.1.10", "Yes", "Yes"], ["Every host in the VLAN", "255.255.255.255, ARP", "No; multicast replaces it", "No"], ["Hosts that joined the group", "224.0.0.5 (OSPF)", "Yes, ff00::/8", "Yes, with multicast routing"], ["Nearest of many servers", "1.1.1.1, 8.8.8.8", "Yes", "Yes"]]},
    title: 'Traffic types', layout: 'chips', items: [
      { k: 'Unicast', badge: 'one to one', color: '#3451d1', facts: [['To', 'one interface'], ['MAC dst', 'target MAC'], ['IPv6', 'yes']], text: 'Normal traffic: browsing to web1, an SSH session, a file copy.' },
      { k: 'Broadcast', badge: 'one to all', color: '#c8333b', facts: [['To', 'whole VLAN'], ['MAC dst', 'ff:ff:ff:ff:ff:ff'], ['IPv6', 'does not exist']], text: 'ARP requests, DHCP Discover and Request. Routers stop it, so a VLAN is a broadcast domain. 255.255.255.255 is limited broadcast; 10.10.20.255 is the directed broadcast for 10.10.20.0/24.', trap: '"IPv6 broadcast" is always wrong. IPv6 uses multicast to ff02::1 instead.' },
      { k: 'Multicast', badge: 'one to group', color: '#0e9f8e', facts: [['IPv4', '224.0.0.0/4'], ['IPv6', 'ff00::/8'], ['Join with', 'IGMP / MLD']], text: 'Only hosts that joined the group receive it. OSPF hellos (224.0.0.5), mDNS (224.0.0.251), IPTV, IPv6 neighbor discovery. IGMP snooping keeps it off ports that did not ask.' },
      { k: 'Anycast', badge: 'one to nearest', color: '#d4890b', facts: [['To', 'nearest of many'], ['Chosen by', 'routing metric'], ['Examples', '1.1.1.1, 8.8.8.8']], text: 'Many servers share one address and routing delivers you to the closest. DNS root servers and public resolvers work this way. At layer 2 it is ordinary unicast.' },
    ],
  },
  castpick: {
    title: 'Name the traffic type', items: [
      { q: 'PC1 sends an ARP request for its gateway.', o: ['Broadcast', 'Multicast', 'Unicast'], a: 0, why: 'ARP requests go to ff:ff:ff:ff:ff:ff because the target MAC is unknown.' },
      { q: 'A router sends an OSPF hello to 224.0.0.5.', o: ['Multicast', 'Broadcast', 'Anycast'], a: 0, why: '224.0.0.0/4 is the multicast range.' },
      { q: 'A user in Tokyo and one in Denver both query 1.1.1.1 and reach different servers.', o: ['Anycast', 'Multicast', 'Broadcast'], a: 0, why: 'Same address, nearest server: anycast.' },
      { q: 'A new laptop with no IP sends DHCP Discover.', o: ['Broadcast', 'Unicast', 'Anycast'], a: 0, why: 'It has no address and no server address yet, so it broadcasts.' },
      { q: 'An IPv6 host finds its neighbor\'s MAC address.', o: ['Multicast', 'Broadcast', 'Anycast'], a: 0, why: 'IPv6 neighbor solicitation goes to a solicited-node multicast address. There is no broadcast in IPv6.' },
      { q: 'PC1 loads https://web1.', o: ['Unicast', 'Multicast', 'Broadcast'], a: 0, why: 'One sender, one receiver.' },
    ],
  },
};

export default {
  id: '1-4',
  minutes: 43,
  summary: 'Which service listens where, how TCP, UDP, ICMP, GRE and IPSec carry data, and who receives a packet.',
  data,
  sections: [
    {
      id: 'socket', title: 'How a conversation is identified', covers: [],
      html: `
<p class="lede">Five values keep every conversation apart: source IP, destination IP, protocol, source port, destination port.</p>
<div data-w="socket"></div>
<div data-w="ask" data-d="askApps"></div>
<p><b>The two ends choose ports differently.</b> A server waits on a known number, so clients can find it. A client takes any free one.</p>
<div data-w="rangebar" data-d="ranges"></div>
<details class="deep"><summary>Beyond the objective: ephemeral ranges by OS</summary><div><p>Windows uses 49152 to 65535, matching IANA. Linux defaults to 32768 to 60999 (<code>cat /proc/sys/net/ipv4/ip_local_port_range</code>). It matters when you write return-traffic rules on a stateless ACL.</p></div></details>`
    },
    {
      id: 'ip-types', title: 'IP protocol types', covers: [20, 21],
      html: `
<p class="lede">The IP header's Protocol field says what is inside. Only TCP and UDP use ports; the rest are identified by number.</p>
<div data-w="explorer" data-d="proto"></div>
<h3>TCP vs. UDP</h3>
<p>Every network loses packets sometimes. The question is what should happen then:</p>
<div class="fig"><div class="bar"><b>A packet is lost</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>TCP</th><th>UDP</th></tr></thead><tbody>
<tr><td>Does the sender notice?</td><td>Yes, no ACK arrives</td><td>No</td></tr>
<tr><td>What happens?</td><td>It is sent again, and later data waits</td><td>The rest carries on</td></tr>
<tr><td>Price</td><td>Setup and waiting</td><td>Gaps, unless the application handles them</td></tr>
</tbody></table></div></div>
<div data-w="race"></div>
<div data-w="ask" data-d="askUdp"></div>
<div data-w="tcp"></div>
<div data-w="explorer" data-d="flags"></div>
<h3>ICMP</h3>
<p>IP itself never says why a packet failed. ICMP brings that message back, so read <b>who</b> sent it and <b>why</b>.</p>
<div data-w="explorer" data-d="icmp"></div>
<details class="deep"><summary>Beyond the objective: why tracert and traceroute disagree</summary><div><ul class="dense"><li>Windows <code>tracert</code> sends ICMP echo requests.</li><li>Linux <code>traceroute</code> sends UDP to ports 33434 and up.</li><li>A firewall that permits ICMP but blocks high UDP ports breaks one and not the other.</li></ul></div></details>
<h3>GRE and IPSec</h3>
<p>A tunnel has up to three jobs, and each protocol does its own:</p>
<ul class="dense">
<li><b>Carry</b> a packet inside another one: GRE.</li>
<li><b>Protect</b> it: ESP encrypts and signs. AH only signs.</li>
<li><b>Agree on the keys</b> first: IKE.</li></ul>
<div data-w="ipsec"></div>
<div data-w="ask" data-d="askAh"></div>
<div data-w="pick" data-d="ipsecpick"></div>`
    },
    {
      id: 'ports', title: 'Ports and protocols you must know', covers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
      html: `
<p class="lede">Learn the tiles, then prove it with the three games below. Turn on <b>Test me</b> to hide the names.</p>
<h3>Three rules that save memorizing</h3>
<ul class="dense">
<li><b>TLS usually gets a port of its own:</b> HTTP moves from 80 to 443, LDAP from 389 to 636, and SIP from 5060 to 5061.</li>
<li><b>What runs inside SSH uses 22:</b> that is why SFTP has the same port.</li>
<li><b>Two ports mean two roles:</b> FTP 21 commands, 20 data. DHCP 67 server, 68 client. SNMP 161 questions, 162 alerts.</li></ul>
<div data-w="flipgrid" data-d="ports"></div>
<div data-w="ask" data-d="askSftp"></div>
<div data-w="worked" data-d="rulecase"></div>
<div data-w="matcher" data-d="upgrade"></div>
<div class="callout note"><b>Wording note</b> CompTIA lists 587 as SMTPS, so answer 587. In the field 587 is submission with STARTTLS and implicit TLS is 465.</div>
<div data-w="sorter" data-d="transport"></div>
<h3>Speed drill</h3>
<div data-w="port-drill" data-n="12"></div>
<details class="deep"><summary>Full port reference table, with extras beyond the list</summary><div><div data-w="ports"></div></div></details>`
    },
    {
      id: 'traffic', title: 'Traffic types', covers: [22],
      html: `
<p class="lede">The destination address decides who receives a packet. Pick a mode and send one.</p>
<div data-w="cast"></div>
<p><b>Why not always unicast?</b> Suppose 100 screens in one VLAN show the same 5 Mbps video:</p>
<div class="fig"><div class="bar"><b>One video, 100 screens</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>The server sends</th><th>Who gets it</th></tr></thead><tbody>
<tr><td>Unicast</td><td>100 copies, 500 Mbps</td><td>The screens</td></tr>
<tr><td>Broadcast</td><td>1 copy, 5 Mbps</td><td>The screens, and every PC too</td></tr>
<tr><td>Multicast</td><td>1 copy, 5 Mbps</td><td>Only the screens that joined</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="casts"></div>
<div data-w="ask" data-d="askDhcp"></div>
<div data-w="pick" data-d="castpick"></div>`
    },
    {
      id: 'lab', title: 'See it on a live system', covers: [],
      html: `
<div data-w="worked" data-d="rdpcase"></div>
<p class="lede">PC1 in the lab network. Compare what is listening, what is connected, and what a port test says.</p>
<div data-w="term" data-dev="PC1" data-mode="ps" data-cmds='["Get-NetTCPConnection -State Listen | Sort-Object LocalPort","netstat -ano","tnc web1 -Port 443","tnc srv1 -Port 3389","Resolve-DnsName _ldap._tcp.corp.example.com -Type SRV","Get-NetUDPEndpoint | Sort-Object LocalPort"]'></div>
<p class="lede">Now scan from the Linux box, the way an auditor would.</p>
<div data-w="term" data-dev="LNX1" data-cmds='["sudo ss -tulpn","nmap -p 22,53,80,88,389,443,445,3389 srv1","nmap -p 22,80,443,3389 web1","nc -zv web1 443","curl -I https://intranet","dig corp.example.com MX"]'></div>
<div class="callout tip"><b>Read the result</b> Closed means the host answered with RST. Filtered means nothing answered, so a firewall is in the path.</div>`
    },
  ],
  traps: [
    'SFTP is SSH File Transfer on 22. FTPS is FTP over TLS on 989/990. Not the same protocol.',
    'ICMP, GRE, ESP and AH have no port numbers. They are IP protocol numbers 1, 47, 50 and 51.',
    'IKE is UDP 500 (4500 with NAT traversal). Do not confuse it with the ESP and AH protocol numbers.',
    'SNMP: managers poll agents on 161; agents send traps to the manager on 162.',
    'DHCP: the server listens on UDP 67, the client on UDP 68.',
    'DNS uses UDP 53 for most queries and TCP 53 for zone transfers and large responses.',
    'IPv6 has no broadcast.',
    'AH does not encrypt, and it does not survive NAT.',
  ],
  cards: [
    ['FTP ports and transport', 'TCP 20 (data, active mode) and TCP 21 (control). Cleartext.'],
    ['SFTP port', 'TCP 22. It runs inside SSH.'],
    ['SSH port', 'TCP 22. Encrypted remote shell; replaces Telnet.'],
    ['Telnet port', 'TCP 23. Cleartext remote shell.'],
    ['SMTP port', 'TCP 25. Server-to-server mail relay.'],
    ['SMTPS port (per CompTIA)', 'TCP 587. Authenticated, encrypted client mail submission.'],
    ['DNS port and transport', '53. UDP for normal queries; TCP for zone transfers and large responses.'],
    ['DHCP ports', 'UDP 67 (server) and UDP 68 (client).'],
    ['TFTP port', 'UDP 69. No authentication. Used for firmware, configs, PXE boot.'],
    ['HTTP / HTTPS ports', 'TCP 80 / TCP 443.'],
    ['NTP port', 'UDP 123.'],
    ['SNMP ports', 'UDP 161 (agent, polled by the manager) and UDP 162 (traps sent to the manager).'],
    ['LDAP / LDAPS ports', '389 / 636.'],
    ['SMB port', 'TCP 445. Windows file and printer sharing.'],
    ['Syslog port', 'UDP 514 (TCP 6514 for syslog over TLS).'],
    ['SQL Server port', 'TCP 1433.'],
    ['RDP port', 'TCP 3389 (UDP 3389 also used for performance).'],
    ['SIP ports', '5060 (unencrypted) and 5061 (SIP over TLS).'],
    ['ICMP IP protocol number', '1. No ports; uses type and code.'],
    ['TCP / UDP IP protocol numbers', '6 / 17.'],
    ['GRE', 'IP protocol 47. Tunnels any packet, including multicast. No encryption.'],
    ['ESP', 'IP protocol 50. IPSec encryption plus integrity.'],
    ['AH', 'IP protocol 51. IPSec integrity and authentication, no encryption. Breaks with NAT.'],
    ['IKE', 'UDP 500, or UDP 4500 with NAT traversal. Negotiates IPSec security associations.'],
    ['IPSec transport vs. tunnel mode', 'Transport protects the payload and keeps the original header (host to host). Tunnel wraps the whole packet in a new header (gateway to gateway).'],
    ['Unicast', 'One sender to one receiver.'],
    ['Broadcast', 'One sender to every host in the broadcast domain. FF:FF:FF:FF:FF:FF. Not routed. Not in IPv6.'],
    ['Multicast', 'One sender to a group of subscribed receivers. IPv4 224.0.0.0/4, IPv6 ff00::/8.'],
    ['Anycast', 'One address on many hosts; routing delivers to the nearest. Used by public DNS and CDNs.'],
    ['TCP three-way handshake', 'SYN, SYN-ACK, ACK.'],
    ['Ephemeral port range (IANA)', '49152 to 65535.'],
    ['Well-known port range', '0 to 1023.'],
  ],
  quiz: [
    { q: 'A technician must allow an SNMP manager to receive unsolicited alerts from switches. Which port must be open toward the manager?', o: ['UDP 161', 'UDP 162', 'TCP 514', 'UDP 123'], a: 1, why: 'Agents send traps to the manager on UDP 162. UDP 161 is the port on the agent that the manager polls.' },
    { q: 'Which protocol provides encryption for a site-to-site VPN tunnel?', o: ['AH', 'GRE', 'ESP', 'IKE'], a: 2, why: 'ESP (IP protocol 50) encrypts the payload. AH only authenticates, GRE only encapsulates, and IKE negotiates keys but does not carry data.' },
    { q: 'A firewall between two offices passes UDP 500 and UDP 4500 but the IPSec tunnel comes up and no traffic flows. Which additional item most likely needs to be permitted?', o: ['TCP 443', 'IP protocol 50', 'IP protocol 47', 'UDP 69'], a: 1, why: 'IKE (UDP 500/4500) built the tunnel, but the data rides in ESP, IP protocol 50, unless NAT-T wraps it in UDP 4500. When NAT is not involved, ESP must be allowed by protocol number.' },
    { q: 'A user can reach a file share by IP but a packet capture shows no traffic on 137 to 139. Which port is the client most likely using?', o: ['TCP 139', 'TCP 445', 'UDP 445', 'TCP 3389'], a: 1, why: 'Modern SMB runs directly over TCP 445. Ports 137 to 139 are legacy NetBIOS.' },
    { q: 'Which two protocols use port 22? (Choose two.)', o: ['SFTP', 'FTPS', 'SSH', 'TFTP', 'Telnet'], a: [0, 2], why: 'SFTP is a subsystem of SSH, so both use TCP 22. FTPS uses 989/990, TFTP 69, Telnet 23.' },
    { q: 'An administrator needs to replace LDAP binds with an encrypted equivalent on its own port. Which port should the directory listen on?', o: ['389', '443', '636', '3268'], a: 2, why: 'LDAPS uses TCP 636. 389 is cleartext LDAP (StartTLS can upgrade it, but the question asks for the dedicated port).' },
    { q: 'Which traffic type is NOT supported by IPv6?', o: ['Unicast', 'Multicast', 'Anycast', 'Broadcast'], a: 3, why: 'IPv6 replaced broadcast with multicast groups such as ff02::1 (all nodes).' },
    { q: 'A public DNS provider advertises the same IP address from dozens of data centers, and clients reach the closest one. What is this called?', o: ['Multicast', 'Anycast', 'Broadcast', 'Load balancing with a VIP'], a: 1, why: 'Anycast advertises one address from many locations; routing delivers each client to the nearest instance.' },
    { q: 'Which protocol does traceroute rely on to learn each hop?', o: ['ICMP time exceeded messages', 'TCP RST segments', 'ARP replies', 'DNS PTR records'], a: 0, why: 'Each router that decrements TTL to zero returns ICMP type 11, time exceeded, revealing its address.' },
    { q: 'A VoIP phone registers but calls fail through a firewall that only allows TCP 5061. Signaling must be encrypted. What is the most likely cause?', o: ['SIP over TLS uses 5060', 'The phone is configured for unencrypted SIP on 5060', 'RTP uses TCP 5061', 'SIP requires UDP 69'], a: 1, why: 'SIP over TLS uses 5061. If the phone signals in cleartext on 5060, a firewall that permits only 5061 will block it.' },
    { q: 'Which protocol should replace Telnet for managing a switch?', o: ['SNMPv2c', 'SSH', 'TFTP', 'HTTP'], a: 1, why: 'SSH on TCP 22 provides an encrypted shell.' },
    { q: 'A server must accept client connections from a reporting app to a Microsoft SQL Server database. Which port is required by default?', o: ['TCP 1433', 'TCP 3306', 'TCP 1521', 'UDP 1434'], a: 0, why: 'SQL Server listens on TCP 1433 by default. 3306 is MySQL and 1521 is Oracle.' },
    { q: 'Which statement about AH is correct?', o: ['It encrypts the payload', 'It uses UDP 500', 'It authenticates the packet including parts of the IP header, so NAT breaks it', 'It tunnels multicast traffic'], a: 2, why: 'AH protects the IP header fields that NAT must change, so AH fails across NAT. It never encrypts.' },
    { q: 'A network engineer must run OSPF across a tunnel between two sites and also encrypt it. Which combination fits?', o: ['GRE alone', 'IPSec tunnel mode alone', 'GRE over IPSec', 'AH transport mode'], a: 2, why: 'GRE can carry multicast routing protocols like OSPF; IPSec then encrypts the GRE packets.' },
    { q: 'A DHCP server sits behind a host firewall. Which port must be open inbound on the server?', o: ['UDP 67', 'UDP 68', 'TCP 67', 'UDP 53'], a: 0, why: 'The DHCP server listens on UDP 67; clients listen on UDP 68.' },
    { q: 'A port scan reports TCP 443 as "filtered" on one host and "closed" on another. What does "filtered" indicate?', o: ['The service crashed', 'No response came back, which suggests a firewall dropped the probe', 'The host sent a TCP RST', 'The port is in use by UDP'], a: 1, why: 'Closed means the host answered with RST. Filtered means nothing answered, typically a firewall drop.' },
    { q: 'Which transport and port does a time sync client use with an NTP server?', o: ['TCP 123', 'UDP 123', 'UDP 161', 'TCP 37'], a: 1, why: 'NTP uses UDP 123.' },
    { q: 'Which ports does FTP use in active mode? (Choose two.)', o: ['20', '21', '22', '69', '990'], a: [0, 1], why: 'Port 21 carries commands, port 20 carries data in active mode.' },
    { q: 'An admin needs central collection of device logs over the standard port. What should the collector listen on?', o: ['UDP 514', 'UDP 162', 'TCP 445', 'TCP 389'], a: 0, why: 'Syslog listens on UDP 514. TLS-protected syslog uses TCP 6514.' },
    { q: 'Which address is a multicast address?', o: ['10.10.20.255', '239.1.1.1', '169.254.10.10', '255.255.255.255'], a: 1, why: '224.0.0.0 to 239.255.255.255 is the IPv4 multicast range. 10.10.20.255 is a directed broadcast, 169.254.x.x is APIPA, 255.255.255.255 is the limited broadcast.' },
  ],
};
