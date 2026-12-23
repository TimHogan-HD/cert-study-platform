// Objective 1.7: IPv4 addressing and subnetting. Tools live in js/subnet.js.
const data = {
  classes: { cmp: {"cols": ["First octet", "Leading bits", "Default mask", "Hosts per network", "Use"], "rows": [["1 to 126", "0", "/8 (255.0.0.0)", "16,777,214", "Very large networks"], ["128 to 191", "10", "/16 (255.255.0.0)", "65,534", "Medium networks"], ["192 to 223", "110", "/24 (255.255.255.0)", "254", "Small networks"], ["224 to 239", "1110", "None", "n/a", "Multicast"], ["240 to 255", "1111", "None", "n/a", "Experimental"], ["127", "0", "/8", "n/a", "Loopback"]]},
    title: 'Address classes', layout: 'chips', hint: 'Decided by the first octet', items: [
      { k: 'Class A', badge: '1-126', color: '#3451d1', facts: [['First octet', '1 to 126'], ['Default mask', '/8'], ['Hosts per net', '16,777,214']], text: 'Leading bit 0. Huge networks. 127 is carved out for loopback.' },
      { k: 'Class B', badge: '128-191', color: '#0e9f8e', facts: [['First octet', '128 to 191'], ['Default mask', '/16'], ['Hosts per net', '65,534']], text: 'Leading bits 10.' },
      { k: 'Class C', badge: '192-223', color: '#d4890b', facts: [['First octet', '192 to 223'], ['Default mask', '/24'], ['Hosts per net', '254']], text: 'Leading bits 110.' },
      { k: 'Class D', badge: '224-239', color: '#8e4ec6', facts: [['First octet', '224 to 239'], ['Use', 'multicast'], ['Mask', 'none']], text: 'Leading bits 1110. Group addresses, never assigned to a host interface.' },
      { k: 'Class E', badge: '240-255', color: '#c8333b', facts: [['First octet', '240 to 255'], ['Use', 'experimental'], ['Mask', 'none']], text: 'Reserved. 255.255.255.255 (limited broadcast) sits at the top.' },
      { k: '127', badge: 'loopback', color: '#5b6475', facts: [['Range', '127.0.0.0/8'], ['Common', '127.0.0.1'], ['Name', 'localhost']], text: 'Traffic to it never leaves the host. ping 127.0.0.1 tests the local TCP/IP stack.', trap: '127 is in neither class A nor B on the exam. It is loopback.' },
    ],
  },
  special: {
    title: 'Sort the addresses', buckets: ['RFC 1918 private', 'Public', 'APIPA', 'Loopback'], items: [
      ['10.44.2.9', 'RFC 1918 private', '10.0.0.0/8.'], ['172.20.1.1', 'RFC 1918 private', '172.16.0.0/12 runs from 172.16 to 172.31.'], ['172.32.1.1', 'Public', 'Just past the 172.16.0.0/12 range, which ends at 172.31.255.255.'], ['192.168.0.254', 'RFC 1918 private', '192.168.0.0/16.'], ['8.8.4.4', 'Public', ''], ['169.254.33.10', 'APIPA', '169.254.0.0/16: DHCP failed.'], ['127.0.0.1', 'Loopback', ''], ['127.8.8.8', 'Loopback', 'All of 127.0.0.0/8 is loopback.'], ['192.169.1.1', 'Public', 'Not 192.168.'], ['203.0.113.2', 'Public', 'Documentation range, but routable class C space as far as the exam is concerned.'],
    ],
  },
  cidr: {
    title: 'Last-octet prefixes',
    items: [[24, 0], [25, 128], [26, 192], [27, 224], [28, 240], [29, 248], [30, 252]].map(([p, m]) => ({ front: '/' + p, sub: '255.255.255.' + m, cat: 'All', color: ['#3451d1', '#0e9f8e', '#d4890b', '#8e4ec6', '#c8333b', '#1a7f4b', '#b0568a'][p - 24], back: `Block size ${256 - m}. ${2 ** (32 - p) - 2} usable hosts. ${2 ** (p - 24)} subnet${p > 24 ? 's' : ''} per /24.`, badges: [[(2 ** (32 - p) - 2) + ' hosts']] })),
  },
  pow: { items: [['2^1..2^8', '2 4 8 16 32 64 128 256'], ['Hosts', '2^h - 2'], ['Subnets', '2^borrowed bits'], ['Block size', '256 - mask octet']] },
  which: {
    title: 'Read the address', items: [
      { q: 'ipconfig shows 169.254.88.3. What happened?', o: ['The PC could not reach a DHCP server', 'The PC has a public IP', 'The PC is on the loopback'], a: 0, why: 'APIPA self-assigns 169.254.x.x when DHCP fails.' },
      { q: 'You need 50 hosts per subnet and as many subnets as possible from a /24.', o: ['/26', '/25', '/27'], a: 0, why: '/26 gives 62 hosts. /27 only 30.' },
      { q: 'Smallest subnet for a point-to-point link between two routers (classic answer).', o: ['/30', '/29', '/24'], a: 0, why: '/30 gives exactly 2 usable hosts. /31 also works on modern gear (RFC 3021).' },
      { q: 'A host is 172.31.200.5. Private or public?', o: ['Private', 'Public'], a: 0, why: '172.16.0.0/12 covers 172.16.0.0 to 172.31.255.255.' },
      { q: 'Which is a valid host address in 192.168.1.64/27?', o: ['192.168.1.90', '192.168.1.96', '192.168.1.64'], a: 0, why: 'The range is .65 to .94. .64 is the network, .95 the broadcast, .96 the next subnet.' },
      { q: 'Summarize 10.1.0.0/24, 10.1.1.0/24, 10.1.2.0/24, 10.1.3.0/24 into one route.', o: ['10.1.0.0/22', '10.1.0.0/23', '10.1.0.0/16'], a: 0, why: 'Four /24s = 2 bits borrowed back: /22. That is CIDR supernetting.' },
    ],
  },
};

export default {
  id: '1-7',
  minutes: 45,
  summary: 'Which addresses are private, public, or special, how classes and CIDR relate, and how to subnet fast and correctly.',
  data,
  sections: [
    { id: 'types', title: 'Public, private, and special', covers: [0, 2], html: `
<p class="lede">Private ranges are not routed on the Internet and need NAT. APIPA means DHCP failed. Loopback never leaves the host.</p>
<div data-w="sorter" data-d="special"></div>
<div data-w="explorer" data-d="classes"></div>` },
    { id: 'bits', title: 'See the bits', covers: [1], html: `
<p class="lede">The prefix length is how many bits from the left belong to the network. Drag it and watch the network and host portions move.</p>
<div data-w="calc"></div>
<div data-w="keyfacts" data-d="pow"></div>
<div data-w="flipgrid" data-d="cidr"></div>` },
    { id: 'drill', title: 'Subnet it yourself', covers: [1], html: `
<p class="lede">Find the network, broadcast, range, and host count. Miss one and the steps appear. The <a href="#subnet">Subnetting</a> page covers every type of subnetting question (hosts to mask, subnets to prefix, same subnet or not, Nth subnet, summarization, wildcard masks, IPv6 prefixes) with a method and practice for each.</p>
<div data-w="drill"></div>` },
    { id: 'vlsm', title: 'VLSM and CIDR', covers: [1], html: `
<p class="lede">Variable-length subnet masks give each segment only the space it needs. Change the host counts and watch the plan.</p>
<div data-w="vlsm"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    '172.16.0.0/12 ends at 172.31.255.255. 172.32.x.x is public.',
    '169.254.0.0/16 (APIPA) means the host did not get a DHCP lease.',
    '127.0.0.0/8 is loopback, not class A.',
    'Usable hosts = 2^h - 2. The network and broadcast addresses are not usable.',
    'Block size = 256 minus the interesting mask octet.',
    'VLSM: allocate the largest subnets first, on their own boundaries.',
    '/30 is the classic point-to-point mask (2 hosts). /31 also works on modern routers.',
  ],
  cards: [
    ['RFC 1918 ranges', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.'],
    ['APIPA range', '169.254.0.0/16. Self-assigned when DHCP fails.'],
    ['Loopback range', '127.0.0.0/8. 127.0.0.1 = localhost.'],
    ['Class A', 'First octet 1 to 126. Default /8.'],
    ['Class B', 'First octet 128 to 191. Default /16.'],
    ['Class C', 'First octet 192 to 223. Default /24.'],
    ['Class D', '224 to 239. Multicast.'],
    ['Class E', '240 to 255. Experimental.'],
    ['CIDR', 'Classless inter-domain routing. Any prefix length, written as /n.'],
    ['VLSM', 'Variable-length subnet masking: different-sized subnets from one block.'],
    ['Usable hosts formula', '2^h - 2, where h = host bits.'],
    ['Subnets formula', '2^n, where n = bits borrowed.'],
    ['/25 mask', '255.255.255.128. 126 hosts.'],
    ['/26 mask', '255.255.255.192. 62 hosts. Block 64.'],
    ['/27 mask', '255.255.255.224. 30 hosts. Block 32.'],
    ['/28 mask', '255.255.255.240. 14 hosts. Block 16.'],
    ['/29 mask', '255.255.255.248. 6 hosts. Block 8.'],
    ['/30 mask', '255.255.255.252. 2 hosts. Block 4.'],
    ['/22 mask', '255.255.252.0. 1,022 hosts.'],
    ['Limited broadcast', '255.255.255.255. Never forwarded by routers.'],
  ],
  quiz: [
    { q: 'Which address is in an RFC 1918 private range?', o: ['172.32.10.5', '172.18.4.20', '192.169.1.1', '11.0.0.1'], a: 1, why: '172.16.0.0/12 covers 172.16 to 172.31.' },
    { q: 'A workstation shows 169.254.12.7. What is the most likely cause?', o: ['DNS failure', 'DHCP failure', 'Duplicate IP', 'Wrong gateway'], a: 1, why: 'APIPA addresses are self-assigned when no DHCP server answers.' },
    { q: 'How many usable hosts are in a /27?', o: ['14', '30', '32', '62'], a: 1, why: '2^5 - 2 = 30.' },
    { q: 'What is the broadcast address of 10.20.30.77/26?', o: ['10.20.30.63', '10.20.30.127', '10.20.30.79', '10.20.30.255'], a: 1, why: 'Block 64: subnet .64 to .127. Broadcast .127.' },
    { q: 'Which mask provides at least 500 hosts with the fewest wasted addresses?', o: ['/22', '/23', '/24', '/21'], a: 1, why: '/23 = 510 hosts.' },
    { q: 'What is the network address for 192.168.5.130/25?', o: ['192.168.5.0', '192.168.5.128', '192.168.5.130', '192.168.5.255'], a: 1, why: '/25 splits at 128.' },
    { q: 'Which class does 190.10.4.1 belong to?', o: ['A', 'B', 'C', 'D'], a: 1, why: '128 to 191 is class B.' },
    { q: 'A network engineer needs 6 subnets from 192.168.1.0/24. Which mask is the smallest that works?', o: ['/25', '/26', '/27', '/28'], a: 2, why: '3 borrowed bits = 8 subnets: /27.' },
    { q: 'Which address tests the local TCP/IP stack without touching the network?', o: ['0.0.0.0', '127.0.0.1', '169.254.0.1', '255.255.255.255'], a: 1, why: 'Loopback.' },
    { q: 'Which subnet mask is equivalent to /20?', o: ['255.255.240.0', '255.255.248.0', '255.255.224.0', '255.255.255.240'], a: 0, why: '20 = 8 + 8 + 4 bits: third octet 11110000 = 240.' },
    { q: 'When planning VLSM, what is the correct order of allocation?', o: ['Smallest subnet first', 'Largest subnet first', 'Alphabetical', 'By VLAN number'], a: 1, why: 'Largest first prevents overlaps and fragmentation.' },
    { q: 'Which two addresses cannot be assigned to hosts in 10.0.0.0/30? (Choose two.)', o: ['10.0.0.0', '10.0.0.1', '10.0.0.2', '10.0.0.3'], a: [0, 3], why: 'Network (.0) and broadcast (.3).' },
  ],
};
