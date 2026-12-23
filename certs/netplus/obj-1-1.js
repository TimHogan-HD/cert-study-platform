// Objective 1.1: OSI reference model. Interactive-first (see obj-1-4.js for the format).
const L = ['#8e4ec6', '#b0568a', '#c8333b', '#d4890b', '#1a7f4b', '#0e9f8e', '#3451d1']; // L7..L1
const data = {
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
  minutes: 25,
  summary: 'A seven-layer map of how data moves, used to name where a device works and where a problem lives.',
  data,
  sections: [
    {
      id: 'layers', title: 'The seven layers', covers: [0, 1, 2, 3, 4, 5, 6],
      html: `
<p class="lede">Each layer serves the one above it and uses the one below. Learn the order, the protocol data unit, and one device per layer.</p>
<div data-w="keyfacts" data-d="mnem"></div>
<div data-w="explorer" data-d="osi"></div>
<div data-w="matcher" data-d="devices"></div>`
    },
    {
      id: 'encap', title: 'Encapsulation', covers: [],
      html: `
<p class="lede">Going down the stack, each layer wraps the data in its own header. Coming up, each layer strips it.</p>
<div data-w="layers" data-d="encap"></div>
<div class="callout trap"><b>Exam trap</b> MAC addresses change at every router hop. IP addresses do not, unless NAT rewrites them.</div>`
    },
    {
      id: 'troubleshoot', title: 'Use it to troubleshoot', covers: [],
      html: `
<p class="lede">The exam's troubleshooting method (objective 5.1) often starts at Layer 1 and works up. Name the layer for each symptom.</p>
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
