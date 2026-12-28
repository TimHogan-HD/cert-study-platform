// Objective 1.7: IPv4 addressing and subnetting. Tools live in js/subnet.js.
const data = {
  start: {
    problem: 'A PC has 192.168.10.77 with mask 255.255.255.192. A printer has 192.168.10.130. Both addresses start with 192.168.10. Why does the PC send its print jobs to the router?',
    idea: 'An address has two parts: first the <b>network</b>, then the <b>host</b>. The mask marks the cut between them. From this follows:',
    points: ['<b>Same network part:</b> talk directly.', '<b>Other network part:</b> go through the router.', '<b>Move the cut one bit right:</b> twice as many subnets, each half as big.'],
    know: ['Tell private, public, APIPA, and loopback addresses apart', 'Find the network, broadcast, and hosts of any address', 'Choose the smallest subnet that fits', 'Divide one block with VLSM', 'Join several networks into one route'],
  },
  askApipa: {
    q: 'Two PCs on one switch have 169.254.10.5 and 169.254.80.9. They can ping each other, but not the Internet. Why?',
    o: [
      ['The DNS server is down, so names no longer work', false, 'Then a ping to an outside IP address would still work. Where does an address with 169.254 come from?'],
      ['Both made up their own address, without a gateway', true, 'No DHCP server answered. APIPA is one large network (/16), so neighbors can talk. Routers do not forward these addresses.'],
      ['The two PCs are in different subnets', false, 'Then the ping between them would fail. How long is the prefix of 169.254.0.0?'],
    ],
  },
  bitvals: {
    title: 'The eight bits of one octet', rows: [
      { label: 'Value of each bit', parts: [['128', '#3451d1', 1], ['64', '#3451d1', 1], ['32', '#3451d1', 1], ['16', '#3451d1', 1], ['8', '#3451d1', 1], ['4', '#3451d1', 1], ['2', '#3451d1', 1], ['1', '#3451d1', 1]] },
      { label: 'Mask up to this bit', parts: [['128', '#0e9f8e', 1], ['192', '#0e9f8e', 1], ['224', '#0e9f8e', 1], ['240', '#0e9f8e', 1], ['248', '#0e9f8e', 1], ['252', '#0e9f8e', 1], ['254', '#0e9f8e', 1], ['255', '#0e9f8e', 1]] },
      { label: 'Prefix, in the last octet', parts: [['/25', '#5b6475', 1], ['/26', '#5b6475', 1], ['/27', '#5b6475', 1], ['/28', '#5b6475', 1], ['/29', '#5b6475', 1], ['/30', '#5b6475', 1], ['/31', '#5b6475', 1], ['/32', '#5b6475', 1]] },
    ],
    caption: '<b>The mask is a sum:</b> 128, then 128 + 64 = 192, then 192 + 32 = 224, and so on.<br><b>The bit value is the block size:</b> a /27 mask ends at the 32 bit.',
  },
  lastoctet: {
    title: 'Take an address apart', q: 'Find the network, the broadcast, and the hosts of <code>172.20.5.220/27</code>.',
    rows: [
      ['<code>/27</code>', '24 bits fill three octets. 27 - 24 = 3 bits are left: 128 + 64 + 32 = 224.', 'Mask: 255.255.255.224'],
      ['The mask octet is 224.', '256 - 224 = 32. So a subnet starts every 32 addresses.', 'Count: 0, 32, 64, 96, 128, 160, <b>192</b>, <b>224</b>'],
      ['The address ends in 220.', '224 is nearer than 192. But a subnet starts <b>below</b> its hosts, so round down.', 'Network: 172.20.5.192'],
      ['The next subnet starts at 224.', 'So .223 is the last host? No: the last address is the broadcast.', ['Broadcast: .223', 'Hosts: .193 to .222', '32 - 2 = 30 usable']],
    ],
    end: 'mask octet, block size, round <b>down</b>. One before the next subnet is the broadcast.',
  },
  askSame: {
    q: 'A PC has 192.168.4.100/25. A server on the same switch has 192.168.4.200/25. There is no router. Why can they not talk?',
    o: [
      ['The PC sees the server as part of another network', true, 'A /25 cuts at 128. The PC is in .0 to .127, the server in .128 to .255. The PC looks for its gateway, and finds none.'],
      ['The mask is the same, so they have the same address', false, 'The mask only marks the cut. The addresses differ. Which half of the 256 numbers is each one in?'],
      ['A /25 has no room for an address that ends in .200', false, 'All 256 numbers are still there, in two halves. In which half is each device?'],
    ],
  },
  askHalf: {
    q: 'You change a network from /26 to /27 subnets. A /26 has 62 usable hosts. Why does a /27 have 30, and not 31?',
    o: [
      ['The router takes one address in each subnet', false, 'A router does use one, but it counts as a host. Which addresses can no device use?'],
      ['One address is kept free for DHCP', false, 'DHCP reserves nothing in the formula. What are the first and the last address of a subnet for?'],
      ['Each new subnet needs its own network and broadcast address', true, 'Half of 64 is 32. Then take two away: 32 - 2 = 30. Every cut costs two more addresses.'],
    ],
  },
  thirdoctet: {
    title: 'When the cut is in the third octet', q: 'The same method for <code>10.44.77.10/20</code>. Only the octet changes.',
    rows: [
      ['<code>/20</code>', '16 bits fill two octets. 4 bits are in the third: 128 + 64 + 32 + 16 = 240.', 'Mask: 255.255.240.0'],
      ['The mask octet 240 is the <b>third</b> one.', '256 - 240 = 16. Look at 77 now, not at the 10.', 'Count in the third octet: 0, 16, 32, 48, <b>64</b>, <b>80</b>'],
      ['The third octet is 77.', '80 is nearer, but round down.', 'Network: 10.44.64.0'],
      ['The next subnet is 10.44.80.0.', 'Broadcast 10.44.64.255? No: that is one octet too early. Go to one before the next subnet.', ['Broadcast: 10.44.79.255', 'Hosts: 10.44.64.1 to 10.44.79.254']],
      ['32 - 20 = 12 host bits.', '2<sup>12</sup> = 4,096 addresses.', '4,096 - 2 = 4,094 usable'],
    ],
    end: 'find the octet where the mask is neither 255 nor 0. Count there. Octets after it are 0 in the network, 255 in the broadcast.',
  },
  vlsmwork: {
    title: 'Divide one /24 by need', q: 'You have <code>172.16.20.0/24</code>. Needed: office 100 hosts, phones 50, cameras 28, one router link. Cameras need a gateway too.',
    rows: [
      ['Four networks, one /24.', 'Four equal /26 subnets? Each has 62 hosts, and the office needs 100.', 'Different sizes, the largest first.'],
      ['Office: 100', '64 - 2 = 62 is too small. 128 - 2 = 126 fits.', ['172.16.20.0<b>/25</b>', '.0 to .127']],
      ['Phones: 50', '64 - 2 = 62 fits. The next free address is .128, and 128 is a multiple of 64.', ['172.16.20.128<b>/26</b>', '.128 to .191']],
      ['Cameras: 28', 'Count the gateway: 29. 32 - 2 = 30 fits.', ['172.16.20.192<b>/27</b>', '.192 to .223']],
      ['Router link: 2', '4 - 2 = 2 fits exactly.', ['172.16.20.224<b>/30</b>', 'Free: .228 to .255']],
    ],
    end: 'sort by size, take the smallest block that fits, and continue at the next free address.',
  },
  askVlsm: {
    q: 'You plan the router link first, as 192.168.7.0/30. The next free address is .4. Why can the office /26 not start there?',
    o: [
      ['The addresses after a /30 stay reserved for routers', false, 'A /30 uses four addresses, and no more. Where may a block of 64 begin?'],
      ['A /26 can start only at 0, 64, 128, or 192', true, 'At the start of a subnet, all host bits are 0. So the /26 goes to .64, and a gap stays. Largest first avoids that.'],
      ['Two subnets of different size cannot share one /24', false, 'That is exactly what VLSM allows. Look at the start address. Is 4 a multiple of 64?'],
      ['There are not enough addresses left for 62 hosts', false, '252 addresses are left. Is any place in them good for a /26?'],
    ],
  },
  recall: { id: 'n17', items: [
    ['How does a PC decide whether to use its gateway?', 'It compares the network part of both addresses, using its own mask. Same: direct. Different: to the gateway.'],
    ['Find the network and broadcast of 10.1.1.100/28. Think aloud.', ['Mask octet 240, so the block size is 16.', 'Round 100 down to a multiple of 16: 96.', 'Network 10.1.1.96, broadcast 10.1.1.111.']],
    ['You need 60 PCs and one gateway in a subnet. Which prefix?', '61 hosts. A /26 has 64 - 2 = 62, so it fits. A /27 has only 30.'],
    ['Why is 172.32.0.1 public, when 172.16.0.0/12 is private?', 'A /12 cuts in the second octet, with a block size of 16. So the range runs from 172.16 to 172.31.'],
    ['Why place the largest subnet first in VLSM?', 'A subnet must start at a multiple of its size. After small ones, a large one often has to skip addresses.'],
  ] },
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
  minutes: 53,
  summary: 'Which addresses are private, public, or special, how classes and CIDR relate, and how to subnet fast and correctly.',
  data,
  sections: [
    { id: 'types', title: 'Public, private, and special', covers: [0, 2], html: `
<p class="lede">Private ranges are not routed on the Internet and need NAT. APIPA means DHCP failed. Loopback never leaves the host.</p>
<div class="fig"><div class="bar"><b>What the first numbers tell you</b></div><div class="scroll"><table class="t"><thead><tr><th>Address</th><th>Kind</th><th>What it means</th></tr></thead><tbody>
<tr><td>10.0.0.0/8</td><td>Private (RFC 1918)</td><td>10.anything</td></tr>
<tr><td>172.16.0.0/12</td><td>Private (RFC 1918)</td><td>172.16 to 172.31</td></tr>
<tr><td>192.168.0.0/16</td><td>Private (RFC 1918)</td><td>192.168.anything</td></tr>
<tr><td>169.254.0.0/16</td><td>APIPA</td><td>No DHCP server answered</td></tr>
<tr><td>127.0.0.0/8</td><td>Loopback</td><td>This computer itself</td></tr>
<tr><td>Most others up to 223</td><td>Public</td><td>Unique on the whole Internet</td></tr>
</tbody></table></div></div>
<ul class="dense">
<li><b>Why private ranges?</b> Every company can use them again. So they cannot be unique on the Internet.</li>
<li><b>Why NAT?</b> It puts a public address in front of them on the way out.</li></ul>
<div data-w="ask" data-d="askApipa"></div>
<div data-w="sorter" data-d="special"></div>
<p><b>Classes are the old rule:</b> the first octet decided the mask. CIDR replaced them: the mask is now written with the address. The exam still asks for classes.</p>
<div data-w="explorer" data-d="classes"></div>` },
    { id: 'bits', title: 'See the bits', covers: [1], html: `
<p class="lede">The prefix length is how many bits from the left belong to the network. Drag it and watch the network and host portions move.</p>
<ul class="dense">
<li>An address is <b>32 bits</b>, in four groups of 8. Each group is an octet, from 0 to 255.</li>
<li><b>Mask bits that are 1</b> mark the network part. The 0 bits mark the host part.</li></ul>
<div data-w="layers" data-d="bitvals"></div>
<div data-w="worked" data-d="lastoctet"></div>
<p>Check it here: type <code>172.20.5.220/27</code>. Then change the prefix.</p>
<div data-w="calc"></div>
<div data-w="ask" data-d="askSame"></div>
<p>Bits you move from host to network are <b>borrowed</b>. From /24 to /27 you borrow 3, so you get 2<sup>3</sup> = 8 subnets.</p>
<div data-w="keyfacts" data-d="pow"></div>
<div data-w="flipgrid" data-d="cidr"></div>
<div data-w="ask" data-d="askHalf"></div>` },
    { id: 'drill', title: 'Subnet it yourself', covers: [1], html: `
<p class="lede">Find the network, broadcast, range, and host count. Miss one and the steps appear.</p>
<div data-w="worked" data-d="thirdoctet"></div>
<div data-w="drill"></div>
<p>The <a href="#subnet">Subnetting</a> page has a method and practice for every type of subnetting question:</p>
<ul class="dense">
<li>Hosts to mask, and subnets to prefix</li>
<li>Same subnet or not, and the Nth subnet</li>
<li>Summarization and wildcard masks</li>
<li>IPv6 prefixes</li></ul>` },
    { id: 'vlsm', title: 'VLSM and CIDR', covers: [1], html: `
<p class="lede">Variable-length subnet masks give each segment only the space it needs. Change the host counts and watch the plan.</p>
<div data-w="worked" data-d="vlsmwork"></div>
<div data-w="vlsm"></div>
<div data-w="ask" data-d="askVlsm"></div>
<p><b>The cut can also move left.</b> Then several networks become one route (supernetting):</p>
<ul class="dense">
<li><b>Example:</b> 172.16.4.0/24 to 172.16.7.0/24 are four networks. Four is 2 bits, so /24 becomes /22: 172.16.4.0/22.</li>
<li><b>Check the start:</b> a block of four must begin at a multiple of 4. So .5 to .8 do not fit in one /22.</li>
<li><b>Why?</b> Routers keep one line in their table, not four.</li></ul>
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
