// Objective 1.1: OSI reference model. Interactive-first (see obj-1-4.js for the format).
const L = ['#8e4ec6', '#b0568a', '#c8333b', '#d4890b', '#1a7f4b', '#0e9f8e', '#3451d1']; // L7..L1
const data = {
  start: {
    problem: 'A user says "the internet is down." It could be a cable, an address, a blocked port, or a name. Where do you look first, without guessing?',
    idea: 'Each layer does <b>one job</b>, and relies on every layer below it. So one test tells you about several layers at once:',
    points: ['<b>The test works:</b> that layer and the ones below it are fine', '<b>The test fails:</b> look at that layer, or below it'],
    know: ['Put a device, an address, or a protocol on its layer, and say why', 'Follow data down the layers and back up', 'Explain what a router changes, and what it leaves alone', 'Use one test to rule out several layers'],
  },
  askHub: {
    q: 'PC-A sends a frame to PC-B. With an old <b>hub</b>, PC-C gets the frame too. With a <b>switch</b> that knows PC-B, it does not. Why?',
    o: [
      ['The switch reads the destination IP address, and the hub does not', false, 'That is a layer 3 address. Which address does a layer 2 device use?'],
      ['The switch encrypts the frame, so PC-C cannot read it', false, 'Forwarding is not encryption, and PC-C does not even receive the frame. How does the switch pick a port?'],
      ['The switch reads the MAC address, and the hub reads nothing', true, 'A layer 1 device only repeats the signal. A layer 2 device reads the frame, so it can send it out of one port.'],
      ['The hub is slower, so its frames go astray', false, 'Speed does not choose who receives a frame. What does each device look at before it sends?'],
    ],
  },
  askMac: {
    q: 'PC1 opens a website in another country. Why is the MAC address of that web server not in the frame PC1 sends?',
    o: [
      ['A MAC address is used only on the local link, so the frame goes to the gateway', true, 'The gateway is the next device. It builds a new frame for the next link. The IP address of the web server stays in the packet all the way.'],
      ['The firewall of the web server hides it', false, 'It would be missing without a firewall too. How far does one frame travel?'],
      ['The browser encrypts it with TLS', false, 'The switch must read MAC addresses, so they cannot be encrypted there. Which device gets this frame first?'],
    ],
  },
  askTls: {
    q: 'A website moves from HTTP to HTTPS. Why does no switch or router on the way need a change to forward it?',
    o: [
      ['HTTPS uses the same port as HTTP', false, 'The ports differ: 80 and 443. But does a router need the port to find the way?'],
      ['They read only the header of their own layer', true, 'A switch reads the frame header, and a router reads the packet header. What is inside is only cargo. So one layer can change without the others.'],
      ['They decrypt the traffic, and encrypt it again', false, 'They do not have the keys. What do they read to do their job?'],
      ['TLS works at layer 2, like the switch', false, 'On this exam, TLS belongs to layer 6. Which parts does a layer 2 device look at?'],
    ],
  },
  webcase: {
    title: 'The page does not open', q: 'A user cannot open the page on the server web2. The browser says it cannot connect. (A made-up case.)',
    rows: [
      ['No page, on one PC.', 'Restart the PC? That tests nothing. A test in the <b>middle</b> rules out half of the layers.', 'Test layer 3: <code>ping web2</code>'],
      ['web2 replies, and none of the pings are lost.', 'Cable, switch port, addresses, and routing work. The name was found too.', 'Leave layers 1 to 3. Test the port: <code>Test-NetConnection web2 -Port 443</code>'],
      ['<code>TcpTestSucceeded : False</code>', 'The browser is not the cause, because this test does not use it. Either something blocks the port, or no program listens.', 'Try from the server itself.'],
      ['It fails there too. The web service is stopped.', 'No program listens on port 443, so layer 4 has nothing to connect to.', 'Start the service, and repeat the test.'],
    ],
    end: 'test in the middle. If it works, go up. If it fails, go down. Repeat until one layer is left.',
  },
  askPing: {
    q: 'You ping a server and get <b>no reply</b>. But its web page opens normally on the same PC. What do you conclude?',
    o: [
      ['Layer 3 is broken, because ping tests layer 3', false, 'The page travels in IP packets too. Could it open without layer 3?'],
      ['The page comes from another network card', false, 'Nothing here points to that. Which layers must work before a page can open?'],
      ['The cable has a problem, so some packets are lost', false, 'Then the page would suffer too. What could treat a ping and a web page differently?'],
      ['The path works, and something blocks ping', true, 'The page needs all the layers below it, so they work. Many firewalls block ping. A failed ping alone does not prove a fault.'],
    ],
  },
  recall: { id: 'n11', items: [
    ['A ping to a server works. Which layers can you rule out, and why?', 'Layers 1, 2, and 3. The ping needed the cable, the frame, and the address. So look at layer 4 and above.'],
    ['Hub, switch, and router: how do you work out the layer of each?', ['Ask what it must read to do its job.', '<b>Hub:</b> nothing, so layer 1', '<b>Switch:</b> the MAC address, so layer 2', '<b>Router:</b> the IP address, so layer 3']],
    ['Why does the MAC address change at every router, but the IP address does not?', 'The MAC address names the next device on this link. The IP address names the final target. Only NAT changes the IP address.'],
    ['Why is a browser not a layer 7 protocol?', 'It is a program that <b>uses</b> layer 7. The protocol it speaks, such as HTTP, belongs to the layer.'],
    ['Data goes down the layers. What is it called at each step?', 'Data (layers 7 to 5), segment or datagram (4), packet (3), frame (2), bits (1). Each step from 4 to 2 adds a header.'],
  ] },
  osi: {
    title: 'The seven layers: pick one', hint: 'Top is closest to the user', layout: 'chips',
    items: [
      { k: 'L7 Application', badge: 'data', color: L[0], name: 'Layer 7: Application', facts: [['Protocol data unit', 'data'], ['Examples', 'HTTP, DNS, SMTP, SSH'], ['Devices', 'WAF, proxy, L7 load balancer']], text: 'The network services an application calls: name resolution, web requests, mail, file transfer, management. It is not the application itself.', trap: 'A browser or Outlook is not Layer 7. The protocols they use (HTTP, SMTP, IMAP) are.' },
      { k: 'L6 Presentation', badge: 'data', color: L[1], name: 'Layer 6: Presentation', facts: [['Protocol data unit', 'data'], ['Jobs', 'format, encrypt, compress'], ['Examples', 'TLS, JPEG, ASCII']], text: 'Makes data readable by the other side: character encoding, file formats, compression, and encryption.', trap: 'If a question says "encryption" or "data formatting" with no other clues, the answer is Layer 6.' },
      { k: 'L5 Session', badge: 'data', color: L[2], name: 'Layer 5: Session', facts: [['Protocol data unit', 'data'], ['Jobs', 'open, maintain, close'], ['Examples', 'RPC, NetBIOS, PPTP']], text: 'Sets up, manages, and tears down sessions between applications, including checkpoints and recovery for long transfers.' },
      { k: 'L4 Transport', badge: 'segment', color: L[3], name: 'Layer 4: Transport', facts: [['Protocol data unit', 'segment / datagram'], ['Address', 'port'], ['Examples', 'TCP, UDP']], text: 'End-to-end delivery between processes. Ports identify the application, TCP adds reliability, flow control, and ordering.', trap: 'TCP calls its unit a segment. UDP calls it a datagram. Both are Layer 4.' },
      { k: 'L3 Network', badge: 'packet', color: L[4], name: 'Layer 3: Network', facts: [['Protocol data unit', 'packet'], ['Address', 'IP address'], ['Devices', 'router, L3 switch']], text: 'Logical addressing and routing between networks. IP, ICMP, OSPF, BGP, and IPSec live here.', trap: 'A layer 3 switch is a router with switch ports. It is a Layer 3 device.' },
      { k: 'L2 Data link', badge: 'frame', color: L[5], name: 'Layer 2: Data link', facts: [['Protocol data unit', 'frame'], ['Address', 'MAC address'], ['Devices', 'switch, bridge, AP, NIC']], text: 'Delivery on the local segment. Ethernet, 802.11, 802.1Q VLAN tags, and STP. Two sublayers: LLC on top, MAC underneath. The FCS trailer detects corrupted frames.', trap: 'ARP is usually placed at Layer 2 on the exam: it maps a Layer 3 address to a Layer 2 address.' },
      { k: 'L1 Physical', badge: 'bits', color: L[6], name: 'Layer 1: Physical', facts: [['Protocol data unit', 'bits'], ['Carries', 'voltage, light, radio'], ['Devices', 'hub, repeater, media converter']], text: 'Cables, connectors, transceivers, signaling, and radio frequencies. No addressing at all.', trap: 'A hub is Layer 1: it repeats every bit out of every port.' },
    ],
  },
  encap: {
    title: 'Encapsulation: PC1 sends a web request', step: true,
    rows: [
      { label: 'L7 to L5: Data', parts: [['GET /index.html', L[0], 1]], note: 'The browser asks for a page. Layers 7, 6 (TLS encrypts it) and 5 work on the data itself.' },
      { label: 'L4: Segment', parts: [['TCP 50133 > 443', L[3]], ['Data', L[0], 1]], note: 'TCP adds source and destination ports, sequence and acknowledgment numbers.' },
      { label: 'L3: Packet', parts: [['IP 10.10.20.115 > 93.184.215.14', L[4]], ['TCP', L[3]], ['Data', L[0], 1]], note: 'IP adds source and destination addresses and a TTL. These stay the same end to end (unless NAT changes them).' },
      { label: 'L2: Frame', parts: [['Eth dst gateway MAC', L[5]], ['IP', L[4]], ['TCP', L[3]], ['Data', L[0], 1], ['FCS', L[5]]], note: 'Ethernet adds MAC addresses for this hop only, the gateway, plus an FCS trailer. Every router builds a new frame.' },
      { label: 'L1: Bits', parts: [['10101010 ... 01101001 11010010 00010110 ...', L[6], 1]], note: 'The NIC sends the frame as electrical signals, light, or radio. The receiver reverses the process: decapsulation, from bits up to data.' },
    ],
  },
  devices: {
    title: 'Match each item to its layer', pairs: [
      ['Hub, repeater, cable', 'Layer 1 Physical'], ['Switch, MAC address', 'Layer 2 Data link'], ['Router, IP address', 'Layer 3 Network'], ['Port number, TCP', 'Layer 4 Transport'], ['RPC, NetBIOS session setup', 'Layer 5 Session'], ['Encryption, JPEG, ASCII', 'Layer 6 Presentation'], ['HTTP, DNS, SMTP', 'Layer 7 Application'],
    ],
  },
  which: {
    title: 'Which layer?', items: [
      { q: 'A technician replaces a cable that has a bent pin.', o: ['Layer 1', 'Layer 2', 'Layer 3'], a: 0, why: 'Cables, pins, and signals are physical.' },
      { q: 'A switch drops frames that fail the FCS check.', o: ['Layer 2', 'Layer 1', 'Layer 4'], a: 0, why: 'The frame check sequence is a Layer 2 trailer.' },
      { q: 'A PC has the wrong default gateway.', o: ['Layer 3', 'Layer 2', 'Layer 7'], a: 0, why: 'Gateways and IP addressing are Layer 3.' },
      { q: 'A firewall blocks TCP 3389.', o: ['Layer 4', 'Layer 3', 'Layer 7'], a: 0, why: 'Port numbers are Layer 4.' },
      { q: 'A browser warns that a site\'s TLS certificate has expired.', o: ['Layer 6', 'Layer 4', 'Layer 2'], a: 0, why: 'On the OSI model, encryption and TLS map to presentation. Some sources place TLS at L4 to L7, but the exam answer is 6.' },
      { q: 'A user can reach a server by IP but not by name.', o: ['Layer 7', 'Layer 3', 'Layer 5'], a: 0, why: 'DNS is an application layer service.' },
      { q: 'Two VLANs are trunked with 802.1Q tags.', o: ['Layer 2', 'Layer 3', 'Layer 1'], a: 0, why: 'VLAN tags live in the Ethernet frame.' },
      { q: 'A link light is off on a switch port.', o: ['Layer 1', 'Layer 2', 'Layer 3'], a: 0, why: 'No link means no signal: physical.' },
      { q: 'An application keeps a long file transfer recoverable with checkpoints.', o: ['Layer 5', 'Layer 4', 'Layer 7'], a: 0, why: 'Session checkpointing and recovery is the session layer.' },
    ],
  },
  mnem: { items: [['7 to 1', 'All People Seem To Need Data Processing'], ['1 to 7', 'Please Do Not Throw Sausage Pizza Away'], ['Data units, 4 to 1', 'Segment, Packet, Frame, Bits']] },
};

export default {
  id: '1-1',
  minutes: 31,
  summary: 'A seven-layer map of how data moves, used to name where a device works and where a problem lives.',
  data,
  sections: [
    {
      id: 'layers', title: 'The seven layers', covers: [0, 1, 2, 3, 4, 5, 6],
      html: `
<p class="lede">Each layer serves the one above it and uses the one below. Learn the order, the protocol data unit, and one device per layer.</p>
<div data-w="keyfacts" data-d="mnem"></div>
<p><b>Do not only learn the names.</b> Each layer answers one question:</p>
<div class="fig"><div class="bar"><b>Seven layers, seven questions</b></div><div class="scroll"><table class="t"><thead><tr><th>Layer</th><th>The question</th><th>Answered with</th></tr></thead><tbody>
<tr><td>7 Application</td><td>What do I want?</td><td>HTTP, DNS, SMTP</td></tr>
<tr><td>6 Presentation</td><td>Can the other side read it?</td><td>Format, encryption</td></tr>
<tr><td>5 Session</td><td>Is our conversation open?</td><td>Open, keep, close</td></tr>
<tr><td>4 Transport</td><td>Which program is it for?</td><td>Port number</td></tr>
<tr><td>3 Network</td><td>Which host, on which network?</td><td>IP address</td></tr>
<tr><td>2 Data link</td><td>Which device on this link?</td><td>MAC address</td></tr>
<tr><td>1 Physical</td><td>How does a bit get across?</td><td>Voltage, light, radio</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="osi"></div>
<p><b>To place a device,</b> ask what it must read to do its job. The highest layer it reads is its layer.</p>
<div data-w="ask" data-d="askHub"></div>
<div data-w="matcher" data-d="devices"></div>`
    },
    {
      id: 'encap', title: 'Encapsulation', covers: [],
      html: `
<p class="lede">Going down the stack, each layer wraps the data in its own header. Coming up, each layer strips it.</p>
<div data-w="layers" data-d="encap"></div>
<p>A router opens the frame, reads the packet, and builds a new frame for the next link:</p>
<div class="fig"><div class="bar"><b>One packet, two links</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>PC1 to router</th><th>Router to server</th></tr></thead><tbody>
<tr><td>Source MAC</td><td>PC1</td><td><b>Router</b></td></tr>
<tr><td>Destination MAC</td><td>Router</td><td><b>Server</b></td></tr>
<tr><td>Source IP</td><td>PC1</td><td>PC1</td></tr>
<tr><td>Destination IP</td><td>Server</td><td>Server</td></tr>
</tbody></table></div></div>
<div data-w="ask" data-d="askMac"></div>
<div class="callout trap"><b>Exam trap</b> MAC addresses change at every router hop. IP addresses do not, unless NAT rewrites them.</div>
<div data-w="ask" data-d="askTls"></div>`
    },
    {
      id: 'troubleshoot', title: 'Use it to troubleshoot', covers: [],
      html: `
<p class="lede">The exam's troubleshooting method (objective 5.1) often starts at Layer 1 and works up. Name the layer for each symptom.</p>
<ul class="dense">
<li><b>From the bottom:</b> good when nothing works, for example when the link light is off.</li>
<li><b>From the middle:</b> good when some things work. A ping (layer 3) shows whether to go up or down.</li></ul>
<div data-w="worked" data-d="webcase"></div>
<div data-w="ask" data-d="askPing"></div>
<div data-w="pick" data-d="which"></div>
<p class="lede">Walk PC1 up the stack yourself: link, MAC, IP, port, name.</p>
<div data-w="term" data-dev="PC1" data-mode="ps" data-cmds='["Get-NetAdapter","arp -a","ipconfig","Test-NetConnection web1 -Port 443","Resolve-DnsName intranet.corp.example.com"]'></div>`
    },
  ],
  traps: [
    'The PDU names: data (L5 to L7), segment or datagram (L4), packet (L3), frame (L2), bits (L1).',
    'Hubs are Layer 1, switches Layer 2, routers and L3 switches Layer 3.',
    'Encryption and data formatting point to Layer 6 when no other clue is given.',
    'Layer 7 is the protocol (HTTP, DNS), not the user application (Chrome, Outlook).',
    'MAC addresses change at every hop; IP addresses stay the same end to end without NAT.',
    'The FCS trailer is Layer 2 error detection. It does not correct errors.',
  ],
  cards: [
    ['OSI layers 7 to 1', 'Application, Presentation, Session, Transport, Network, Data link, Physical.'],
    ['Layer 1 PDU and devices', 'Bits. Cables, connectors, hubs, repeaters, media converters, transceivers.'],
    ['Layer 2 PDU and address', 'Frame. MAC address (48 bits).'],
    ['Layer 2 devices', 'Switches, bridges, wireless access points, NICs.'],
    ['Layer 2 sublayers', 'LLC (logical link control) on top, MAC (media access control) underneath.'],
    ['Layer 3 PDU and address', 'Packet. IP address.'],
    ['Layer 3 devices', 'Routers and layer 3 switches.'],
    ['Layer 4 PDU and address', 'Segment (TCP) or datagram (UDP). Port number.'],
    ['Layer 5 job', 'Establish, maintain, and tear down sessions. Examples: RPC, NetBIOS, PPTP.'],
    ['Layer 6 job', 'Formatting, character encoding, compression, encryption. Examples: TLS, JPEG, ASCII.'],
    ['Layer 7 examples', 'HTTP, DNS, SMTP, FTP, SSH, SNMP, DHCP.'],
    ['Encapsulation', 'Each layer adds its header going down the stack: data, segment, packet, frame, bits.'],
    ['Decapsulation', 'The receiver strips each header going up the stack.'],
    ['What changes at each router hop', 'The Layer 2 frame (source and destination MAC). The IP packet stays the same, except TTL and checksum.'],
    ['FCS', 'Frame check sequence. Layer 2 trailer that detects corrupted frames.'],
    ['Where VLAN tags live', 'Layer 2, in the 802.1Q tag inside the Ethernet frame.'],
    ['Where ICMP lives', 'Layer 3.'],
    ['Where ARP is usually placed', 'Layer 2 (it resolves a Layer 3 IP to a Layer 2 MAC).'],
    ['WAF and proxy layer', 'Layer 7. They inspect application content.'],
    ['Mnemonic 1 to 7', 'Please Do Not Throw Sausage Pizza Away.'],
  ],
  quiz: [
    { q: 'At which OSI layer does a switch make forwarding decisions?', o: ['Layer 1', 'Layer 2', 'Layer 3', 'Layer 4'], a: 1, why: 'Switches forward frames by MAC address, a Layer 2 function.' },
    { q: 'Which PDU is associated with the Network layer?', o: ['Frame', 'Segment', 'Packet', 'Bit'], a: 2, why: 'Layer 3 works with packets.' },
    { q: 'A user reports that a website shows a certificate error. Which OSI layer is most associated with this?', o: ['Layer 4', 'Layer 5', 'Layer 6', 'Layer 7'], a: 2, why: 'Encryption and TLS are presentation layer functions in the OSI model.' },
    { q: 'Which device operates only at Layer 1?', o: ['Bridge', 'Hub', 'Router', 'Firewall'], a: 1, why: 'A hub repeats electrical signals to every port with no addressing.' },
    { q: 'Which layer adds source and destination port numbers?', o: ['Transport', 'Network', 'Session', 'Data link'], a: 0, why: 'Ports belong to TCP and UDP at Layer 4.' },
    { q: 'A frame travels from PC1 through two routers to a web server. Which value is the same in every frame along the path?', o: ['Destination MAC', 'Source MAC', 'Destination IP', 'FCS'], a: 2, why: 'IP addresses are end to end. Each hop builds a new frame with new MACs and a new FCS.' },
    { q: 'Which layer is responsible for establishing, managing, and terminating connections between applications?', o: ['Presentation', 'Session', 'Transport', 'Application'], a: 1, why: 'That is the definition of the session layer.' },
    { q: 'Which two are Layer 2 functions? (Choose two.)', o: ['MAC addressing', 'Routing between subnets', '802.1Q tagging', 'Port numbers'], a: [0, 2], why: 'MAC addresses and VLAN tags are part of the Ethernet frame.' },
    { q: 'A technician finds no link light on a NIC. Where should troubleshooting focus first?', o: ['Physical', 'Data link', 'Network', 'Application'], a: 0, why: 'No link light is a signal problem: cable, port, or transceiver.' },
    { q: 'DNS and HTTP operate at which layer?', o: ['Layer 5', 'Layer 6', 'Layer 7', 'Layer 4'], a: 2, why: 'They are application layer protocols.' },
    { q: 'What is the correct order of encapsulation as data moves down the stack?', o: ['Data, packet, segment, frame, bits', 'Data, segment, packet, frame, bits', 'Bits, frame, packet, segment, data', 'Data, frame, packet, segment, bits'], a: 1, why: 'Transport makes segments, network makes packets, data link makes frames, physical sends bits.' },
    { q: 'Which layer would a layer 3 switch use to move traffic between VLANs?', o: ['Layer 1', 'Layer 2', 'Layer 3', 'Layer 7'], a: 2, why: 'Inter-VLAN routing uses IP, which is Layer 3.' },
    { q: 'Which Layer 2 sublayer handles physical addressing and media access?', o: ['LLC', 'MAC', 'FCS', 'PDU'], a: 1, why: 'The MAC sublayer handles hardware addresses and access to the medium. LLC sits above it.' },
    { q: 'Compression and character encoding are functions of which layer?', o: ['Application', 'Presentation', 'Session', 'Transport'], a: 1, why: 'Presentation translates data formats, compresses, and encrypts.' },
  ],
};
