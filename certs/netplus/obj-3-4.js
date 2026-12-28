// Objective 3.4: IPv4 and IPv6 network services.
const data = {
  start: {
    problem: 'A new VLAN 40 is ready. Every PC in it shows an address that starts with 169.254, and nothing works. The DHCP server is up, and other VLANs are fine. What is missing?',
    idea: 'A device that starts knows nothing, so it <b>asks</b>: for an address, for names, for the time. For each service, find out who answers, and whether the question gets there.',
    points: ['<b>Does it arrive?</b> A broadcast stops at the router.', '<b>Who knows the answer?</b> A DHCP scope, a DNS zone, a clock.', '<b>Can you trust the answer?</b> DNSSEC and NTS prove that it is genuine.'],
    know: ['Plan a DHCP scope with exclusions, reservations, options, and a relay', 'Explain how an IPv6 host gets an address without a DHCP server', 'Choose the right DNS record, and explain why an old answer stays around', 'Tell apart what DNSSEC, DoT, and DoH protect', 'Say what breaks when a clock is wrong'],
  },
  askScope: {
    q: 'You add <code>ip helper-address</code> in VLAN 40 (10.10.40.0/24). The DHCP server has scopes for 10.10.20.0/24 and 10.10.30.0/24 only. What does a PC in VLAN 40 get?',
    o: [
      ['A free address from one of the two scopes', false, 'That address would be useless in VLAN 40. What does giaddr tell the server?'],
      ['An address that the router picks for it', false, 'A relay only passes messages on. Who holds the list of free addresses?'],
      ['No offer, so it ends up with 169.254', true, 'The request arrives with giaddr 10.10.40.1. No scope fits that subnet, so the server has nothing to offer. A new VLAN needs a relay <b>and</b> a scope.'],
    ],
  },
  scopework: {
    title: 'Plan DHCP for a new VLAN', q: 'VLAN 30 is 10.10.30.0/24, with 120 laptops, four printers, and one badge reader. The DHCP server is 10.10.10.10. (A made-up case.)',
    rows: [
      ['120 laptops. The gateway is 10.10.30.1.', 'The whole subnet? No: the server could hand out the address of the gateway.', '<b>Scope:</b> 10.10.30.20 to .199. That is 180 addresses.'],
      ['The printers are set by hand to .50 to .53.', 'A reservation? No: these printers never ask DHCP. The server only has to skip them.', '<b>Exclusion:</b> .50 to .53. That leaves 176.'],
      ['The badge reader uses DHCP, but must always be .60.', 'It asks like a laptop does. So the server must recognize it.', '<b>Reservation:</b> its MAC address gets .60.'],
      ['You copy the options from the scope of VLAN 20.', 'DNS is the same server. But the gateway there is 10.10.20.1, which VLAN 30 cannot reach.', '<b>Options:</b> 3 is 10.10.30.1, and 6 is 10.10.10.10.'],
      ['The server is in another VLAN.', 'A Discover is a broadcast. It stops at the router.', '<b>Relay:</b> <code>ip helper-address 10.10.10.10</code> on the VLAN 30 gateway.'],
    ],
    end: 'range, then what to skip, then what to fix to one device, then the options, then the way to the server.',
  },
  askSlaac: {
    q: 'The router of an IPv6-only network is down. A PC starts and gets no Router Advertisement. What address does it have?',
    o: [
      ['Only a link-local address, fe80::', true, 'It builds that one without help. A global address needs the prefix, and only the router announces it. So it can talk to its own link, and no further.'],
      ['No address, because there is no DHCP server', false, 'Look at the first step of the figure again. Did the PC need anybody for it?'],
      ['A global address, built from its MAC address', false, 'The MAC address can give the second half. Where does the first half come from?'],
      ['An address that starts with 169.254', false, 'That is what IPv4 does when nobody answers. What does IPv6 build first?'],
    ],
  },
  askTtl: {
    q: 'You move a website, and change its A record at 9:00. The record has a TTL of 3600 seconds. At 9:30, some users still reach the old server. Why?',
    o: [
      ['The change has not reached the root servers yet', false, 'Root servers only know who runs .com and the like. Who gave these users their answer?'],
      ['Their resolver still has the old answer in its cache', true, 'It looked the name up before 9:00, and may reuse the answer for up to an hour. So lower the TTL well <b>before</b> a planned move.'],
      ['Their PCs need a new DHCP lease', false, 'DHCP tells a PC which DNS server to use. That did not change. What did change?'],
    ],
  },
  recwork: {
    title: 'Which records does a new domain need?', q: 'A company sets up its domain example.com. Go through the wishes one by one. (A made-up case.)',
    rows: [
      ['www must open the web server at 203.0.113.80.', 'I have a name, and I need an IPv4 address.', '<b>A</b> record. If the server also has IPv6, an <b>AAAA</b> record too.'],
      ['shop is run by a provider. They gave you a name, not an address.', 'I could look up the address and use an A record. But when they change it, the shop is gone.', '<b>CNAME</b> to the name of the provider.'],
      ['Mail for the domain goes to a mail service.', 'An A record is not enough: a sending server asks which host takes the <b>mail</b>.', '<b>MX</b> record, with a priority and the <b>name</b> of the mail server.'],
      ['The mail service wants proof that the domain is yours.', 'Only the owner can change the zone. So a text in the zone is the proof.', '<b>TXT</b> record with their code. SPF goes in another TXT record.'],
      ['Logs should show a name for 203.0.113.80.', 'The other direction: I have an address, and I need a name.', '<b>PTR</b> record in the reverse zone.'],
    ],
    end: 'ask what you have, and what you need. That pair names the record.',
  },
  askSec: {
    q: 'Your domain is signed with DNSSEC. A user on hotel Wi-Fi looks up a name in it. The user\'s laptop uses plain DNS. Can the hotel see which name?',
    o: [
      ['No, because the records are signed', false, 'A signature shows who wrote something. Does it stop anybody from reading it?'],
      ['No, because DNSSEC uses its own port', false, 'DNSSEC uses the normal port 53. What would make the question unreadable?'],
      ['Only if the hotel has the public key', false, 'The public key checks a signature. Is there anything here to decrypt?'],
      ['Yes, the question travels in plain text', true, 'DNSSEC proves that the <b>answer</b> is genuine. To hide the <b>question</b>, use DoT or DoH. They solve different problems, so you can use both.'],
    ],
  },
  askTime: {
    q: 'An attacker can send false time to a server that uses NTP. What could the attacker gain by setting its clock <b>back</b>?',
    o: [
      ['Nothing, because time is not secret', false, 'Right, it is not secret. But what does the server decide by looking at the clock?'],
      ['The server would accept an expired certificate', true, 'It checks the validity dates against its own clock. Logs would show wrong times too. So the time source must be trusted, and NTS proves who sent the time.'],
      ['They could read the encrypted traffic of the server', false, 'The keys do not change with the clock. What on the server has a start and an end date?'],
    ],
  },
  recall: { id: 'n34', items: [
    ['A new VLAN gets only 169.254 addresses, and the DHCP server is in another VLAN. What two things do you check?', ['The way there, and the answer:', 'the relay on the gateway of the VLAN', 'a scope on the server for that subnet']],
    ['When do you use an exclusion, and when a reservation?', 'Exclusion: the device has an address set by hand, so DHCP must skip it. Reservation: the device asks DHCP, and must always get the same address.'],
    ['How does an IPv6 host get a global address without a DHCP server?', 'The router announces the prefix. The host adds its own interface ID, and checks that nobody else uses the address.'],
    ['Is a non-authoritative answer wrong?', 'No. It comes from a server that does not host the zone, usually from its cache. It can be out of date until the TTL ends.'],
    ['What is the difference between DNSSEC and DNS over HTTPS?', 'DNSSEC signs the answer, so nobody can forge it. DNS over HTTPS encrypts question and answer, so nobody on the way can read them.'],
  ] },
  dora: {
    title: 'DHCP, step by step',
    scen: [
      { name: 'Same subnet', intro: 'A PC that has just started has no IP address. It shouts for a DHCP server and gets one in four messages: Discover, Offer, Request, Acknowledge (DORA).', lanes: ['PC1', 'DHCP server'], steps: [
        { a: 0, b: 1, l: 'Discover', s: '0.0.0.0:68 → 255.255.255.255:67', t: 'PC1 has no address, so it broadcasts: is there a DHCP server?' },
        { a: 1, b: 0, l: 'Offer', s: '10.10.20.115, lease 8 days', t: 'The server picks a free address from the scope (skipping exclusions) and offers it with options: gateway, DNS, domain.' },
        { a: 0, b: 1, l: 'Request', s: 'broadcast: I want 10.10.20.115', t: 'PC1 formally requests the offer. Still a broadcast, so other servers know their offers were declined.' },
        { a: 1, b: 0, l: 'Acknowledge', s: 'lease starts', t: 'The lease is recorded. PC1 configures the address. At 50% of the lease (T1) it renews directly with the server; at 87.5% (T2) it broadcasts to any server.' },
      ] },
      { name: 'Through a relay', intro: 'The same four messages, but the DHCP server is on a different subnet. Routers do not pass broadcasts, so R1 is set up as a relay (ip helper-address) to forward them.', lanes: ['PC1 (VLAN 20)', 'R1 ip helper', 'SRV1 DHCP'], steps: [
        { a: 0, b: 1, l: 'Discover', s: 'broadcast stays in VLAN 20', t: 'Routers do not forward broadcasts, and the server is in another subnet.' },
        { a: 1, b: 2, l: 'Relayed Discover', s: 'unicast, giaddr 10.10.20.1', t: 'R1 has <code>ip helper-address 10.10.10.10</code> on Gi0/0.20. It forwards the request as unicast and stamps it with its own interface address (giaddr) so the server knows which scope to use.' },
        { a: 2, b: 1, l: 'Offer', s: 'from scope 10.10.20.0/24', t: 'The server matches giaddr to the VLAN 20 scope.' },
        { a: 1, b: 0, l: 'Offer', s: 'relayed to PC1', t: 'R1 passes it back. Request and Ack follow the same path.' },
      ] },
    ],
  },
  dhcp: {
    title: 'DHCP terms', layout: 'chips',
    items: [
      { k: 'Scope', color: '#3451d1', facts: [['Example', '10.10.20.100 to .250']], text: 'The pool of addresses a server hands out for one subnet, with its mask and options.' },
      { k: 'Exclusion', color: '#c8333b', facts: [['Example', '10.10.20.100 to .109']], text: 'Addresses inside the scope the server must never hand out, because printers or servers use them statically.' },
      { k: 'Reservation', color: '#1a7f4b', facts: [['Keyed on', 'MAC address (or client ID)']], text: 'Always give this device the same address, while still managing it centrally with DHCP.' },
      { k: 'Lease time', color: '#d4890b', facts: [['Renew', '50% (T1)'], ['Rebind', '87.5% (T2)']], text: 'How long a client may keep the address. Short leases for guest Wi-Fi, long for desktops.' },
      { k: 'Options', color: '#8e4ec6', facts: [['3', 'router (gateway)'], ['6', 'DNS servers'], ['15', 'domain name'], ['66 / 150', 'TFTP server (phones)']], text: 'Extra settings sent with the address.' },
      { k: 'Relay / IP helper', color: '#0e9f8e', facts: [['Port', 'UDP 67'], ['Command', 'ip helper-address']], text: 'Forwards DHCP broadcasts across a router to a central server.' },
    ],
  },
  dhcpfail: {
    title: 'Which DHCP setting fixes it?', buckets: ['Scope', 'Exclusion', 'Reservation', 'Relay', 'Lease time'], items: [
      ['Printers with static IPs keep getting duplicates', 'Exclusion', 'Exclude their addresses from the scope.'], ['A camera must always be 10.10.30.5, managed by DHCP', 'Reservation', ''], ['New VLAN 40 PCs get 169.254.x.x; the server is in VLAN 10', 'Relay', 'Add ip helper-address on the VLAN 40 gateway.'], ['Guest Wi-Fi runs out of addresses as visitors come and go', 'Lease time', 'Shorten leases so addresses return to the pool.'], ['A subnet has 300 PCs but only 200 addresses to give', 'Scope', 'Widen the scope (and probably the subnet).'],
    ],
  },
  slaac: {
    title: 'SLAAC: IPv6 without a DHCP server',
    scen: [{ name: 'SLAAC', intro: 'With IPv6, a PC can build its own address. The router announces the network prefix, the PC adds its own interface ID, and checks nobody else is using it. No DHCP server needed.', lanes: ['PC1', 'Router'], steps: [
      { a: 0, b: 0, l: 'Link-local', s: 'fe80::/64 + interface ID', t: 'PC1 builds a link-local address on its own (interface ID from EUI-64 or, usually, random), and runs Duplicate Address Detection.' },
      { a: 0, b: 1, l: 'Router Solicitation', s: 'ICMPv6 133 → ff02::2', t: 'It asks all routers on the link for network information.' },
      { a: 1, b: 0, l: 'Router Advertisement', s: 'ICMPv6 134: prefix 2001:db8:20::/64', t: 'The router answers with the prefix, its own address as the default gateway, and flags saying whether to also ask DHCPv6.' },
      { a: 0, b: 0, l: 'Build the address', s: '2001:db8:20:: + interface ID', t: 'PC1 combines the prefix with its interface ID. EUI-64 inserts fffe into the MAC and flips the 7th bit; privacy extensions use a random ID instead.' },
      { a: 0, b: 0, l: 'DAD', s: 'Neighbor Solicitation for itself', t: 'Duplicate Address Detection checks no one else uses it. No reply: the address is ready. DNS comes from RA options (RDNSS) or stateless DHCPv6.' },
    ] }],
  },
  dnsres: {
    title: 'Resolving www.example.com',
    scen: [{ name: 'Recursive lookup', intro: 'Your PC asks one server, the resolver, for the address of a name. The resolver does the legwork: it asks the root servers, then the .com servers, then the domain\'s own server, and hands the final answer back.', lanes: ['PC1', 'Resolver', 'Root', '.com', 'Auth NS'], steps: [
      { a: 0, b: 1, l: 'Query', s: 'recursive: give me the answer', t: 'PC1 checks its cache and hosts file first, then asks its configured DNS server, which does the work.' },
      { a: 1, b: 2, l: 'Ask root', s: 'iterative', t: 'The resolver asks a root server. Root does not know, but refers it to the .com servers.' },
      { a: 1, b: 3, l: 'Ask .com', s: 'referral to ns1.example.com', t: 'The TLD server refers it to the domain\'s authoritative name servers (its NS records).' },
      { a: 1, b: 4, l: 'Ask authoritative', s: 'A record: 93.184.215.14', t: 'The authoritative server holds the zone and gives the real answer.' },
      { a: 1, b: 0, l: 'Answer', s: 'non-authoritative, cached for TTL', t: 'The resolver returns it and caches it. Tools label this a <b>non-authoritative answer</b> because it came from a cache, not the zone owner.' },
    ] }],
  },
  rr: {
    title: 'DNS record types',
    items: [
      ['A', 'Name → IPv4', 'web1 → 10.10.10.20'], ['AAAA', 'Name → IPv6', 'web1 → 2001:db8:10::20'], ['CNAME', 'Alias → another name', 'intranet → web1'], ['MX', 'Mail server for the domain, with priority', 'example.com → 10 mail.example.com'], ['TXT', 'Free text: SPF, DKIM, domain verification', '"v=spf1 include:..."'], ['NS', 'Authoritative name servers for a zone', 'example.com → ns1.example.com'], ['PTR', 'IP → name (reverse lookup)', '20.10.10.10.in-addr.arpa → web1'], ['SOA', 'Zone settings: primary, serial, timers', 'one per zone'], ['SRV', 'Service location with port', '_ldap._tcp → dc1:389'],
    ].map(([k, w, e], i) => ({ front: k, sub: w, cat: i < 7 ? 'On the objective' : 'Also useful', color: ['#3451d1', '#2b8ac6', '#0e9f8e', '#d4890b', '#8e4ec6', '#c8333b', '#1a7f4b', '#5b6475', '#5b6475'][i], back: `${w}. Example: ${e}` })),
    cap: 'Tap a record for an example.',
  },
  rrpick: {
    title: 'Which record?', items: [
      { q: 'Make intranet.corp.example.com point to the name web1.', o: ['CNAME', 'A', 'PTR'], a: 0, why: 'An alias to another name.' },
      { q: 'Tell other mail servers where to deliver mail for your domain.', o: ['MX', 'TXT', 'NS'], a: 0, why: 'Mail exchanger.' },
      { q: 'Prove domain ownership to a cloud provider, or publish SPF.', o: ['TXT', 'CNAME', 'AAAA'], a: 0, why: 'Free-form text.' },
      { q: 'nslookup 10.10.10.20 should return web1.', o: ['PTR in a reverse zone', 'A in a forward zone', 'MX'], a: 0, why: 'Reverse lookup.' },
      { q: 'Map a name to 2001:db8::20.', o: ['AAAA', 'A', 'PTR'], a: 0, why: 'IPv6 is quad-A.' },
    ],
  },
  zones: {
    title: 'Zones and servers', layout: 'chips',
    cmp: { cols: ['Is', 'Holds or does'], rows: [
      ['Name → address zone', 'A, AAAA, CNAME, MX, TXT, NS'], ['Address → name zone', 'PTR records under in-addr.arpa or ip6.arpa'], ['The source of truth for a zone', 'Answers with the authority flag set'], ['An answer from a cache', 'Correct, but not from the zone owner'], ['Writable master copy', 'All edits are made here'], ['Read-only copy', 'Pulls updates by zone transfer (TCP 53) when the serial changes'], ['Does lookups on the client\'s behalf', 'Walks root, TLD, authoritative; caches results'],
    ] },
    items: [
      { k: 'Forward zone', color: '#3451d1', text: 'Name to IP. What people use every day.' },
      { k: 'Reverse zone', color: '#0e9f8e', text: 'IP to name. 10.10.10.0/24 is 10.10.10.in-addr.arpa. Used by logs, mail servers, troubleshooting.' },
      { k: 'Authoritative', color: '#1a7f4b', text: 'A server that hosts the zone.' },
      { k: 'Non-authoritative', color: '#d4890b', text: 'Any answer served from cache by a server that does not host the zone.' },
      { k: 'Primary', color: '#8e4ec6', text: 'Where changes are made.' },
      { k: 'Secondary', color: '#5b6475', text: 'Redundant copy for load and availability.' },
      { k: 'Recursive resolver', color: '#c8333b', text: 'The DNS server your clients point to.' },
    ],
  },
  dnssec: {
    title: 'Securing DNS', layout: 'chips',
    cmp: { cols: ['Protects', 'How', 'Port'], rows: [
      ['Integrity: the answer is genuine', 'Digital signatures (RRSIG, DNSKEY, DS) chained from the root', '53'],
      ['Privacy of the query in transit', 'DNS inside TLS', 'TCP 853'],
      ['Privacy of the query in transit', 'DNS inside HTTPS, blends with web traffic', 'TCP 443'],
    ] },
    items: [
      { k: 'DNSSEC', color: '#1a7f4b', text: 'Signs records so resolvers can detect forged answers (cache poisoning). Does not encrypt anything.', trap: 'DNSSEC = authenticity, not confidentiality.' },
      { k: 'DoT', name: 'DNS over TLS', color: '#3451d1', text: 'Encrypts queries between client and resolver on a dedicated port, easy for networks to identify and allow or block.' },
      { k: 'DoH', name: 'DNS over HTTPS', color: '#8e4ec6', text: 'Encrypts queries inside normal HTTPS. Browsers support it; it can bypass corporate DNS filtering, which is why admins care.' },
    ],
  },
  hosts: { items: [['Hosts file', 'local name → IP list, checked before DNS'], ['Windows', 'C:\\Windows\\System32\\drivers\\etc\\hosts'], ['Linux / macOS', '/etc/hosts'], ['Trap', 'a stale or malicious entry overrides DNS']] },
  time: {
    title: 'Time protocols', layout: 'chips',
    cmp: { cols: ['Accuracy', 'Port', 'Security', 'Used for'], rows: [
      ['Milliseconds', 'UDP 123', 'None by default', 'Logs, Kerberos, certificates: everything'],
      ['Sub-microsecond', 'UDP 319/320 (or Ethernet)', 'None by default', 'Finance, telecom, industrial, broadcast'],
      ['Same as NTP', 'TCP 4460 (key setup) + UDP 123', 'Authenticated with TLS-derived keys', 'NTP that cannot be spoofed'],
    ] },
    items: [
      { k: 'NTP', name: 'Network Time Protocol', color: '#3451d1', facts: [['Hierarchy', 'stratum 0 clock → stratum 1 server → ...']], text: 'Keeps every device on the same time. Kerberos fails if clocks differ by more than 5 minutes, and logs are useless to correlate without it.' },
      { k: 'PTP', name: 'Precision Time Protocol (IEEE 1588)', color: '#d4890b', text: 'Hardware timestamping in NICs and switches for nanosecond-level precision.' },
      { k: 'NTS', name: 'Network Time Security', color: '#1a7f4b', text: 'Adds authentication to NTP so clients can trust the time source (RFC 8915).' },
    ],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'PCs in a new VLAN get APIPA addresses. The DHCP server is in another subnet.', o: ['Configure a DHCP relay (ip helper-address)', 'Add an exclusion', 'Create a PTR record'], a: 0, why: 'Broadcasts do not cross routers.' },
      { q: 'An IPv6 host learns its prefix and gateway from a router with no DHCP server.', o: ['SLAAC via Router Advertisement', 'DHCP reservation', 'APIPA'], a: 0, why: 'RA carries the prefix.' },
      { q: 'nslookup shows "Non-authoritative answer". What does that mean?', o: ['The answer came from a cache, not the zone\'s own server', 'The answer is wrong', 'DNSSEC failed'], a: 0, why: 'Normal for any recursive lookup.' },
      { q: 'Stop attackers from forging DNS answers.', o: ['DNSSEC', 'DoH', 'A larger TTL'], a: 0, why: 'Signatures prove authenticity.' },
      { q: 'Domain logins fail on one PC; its clock is 9 minutes off.', o: ['Fix NTP', 'Renew DHCP', 'Flush DNS'], a: 0, why: 'Kerberos tolerates about 5 minutes of skew.' },
    ],
  },
};

export default {
  id: '3-4',
  minutes: 52,
  summary: 'Hand out addresses with DHCP and SLAAC, resolve names with DNS and keep it trustworthy, and keep every clock in sync.',
  data,
  sections: [
    { id: 'dhcp', title: 'DHCP', covers: [0], html: `
<p class="lede">Four messages get a host an address: Discover, Offer, Request, Acknowledge. Then see what a relay adds.</p>
<ul class="dense">
<li><b>Why a broadcast?</b> The PC has no address, and does not know where the server is.</li>
<li><b>Why four messages, not two?</b> Several servers may answer. The PC picks one offer, and tells all of them which.</li></ul>
<div data-w="ladder" data-d="dora"></div>
<div data-w="ask" data-d="askScope"></div>
<div data-w="explorer" data-d="dhcp"></div>
<div data-w="worked" data-d="scopework"></div>
<div data-w="sorter" data-d="dhcpfail"></div>` },
    { id: 'slaac', title: 'SLAAC', covers: [1], html: `
<p class="lede">IPv6 hosts can build their own global address from the router's advertisement.</p>
<div class="fig"><div class="bar"><b>Who tells the host what</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>IPv4 with DHCP</th><th>IPv6 with SLAAC</th></tr></thead><tbody>
<tr><td>Address</td><td>The server leases one</td><td>The host builds its own</td></tr>
<tr><td>Gateway</td><td>Option 3</td><td>The router announces itself</td></tr>
<tr><td>DNS server</td><td>Option 6</td><td>Router Advertisement, or stateless DHCPv6</td></tr>
<tr><td>List of who has what</td><td>The lease table</td><td>None. That is what <b>stateless</b> means</td></tr>
</tbody></table></div></div>
<div data-w="ladder" data-d="slaac"></div>
<div data-w="ask" data-d="askSlaac"></div>` },
    { id: 'dns', title: 'DNS', covers: [2, 3], html: `
<p class="lede">Follow one lookup from the PC to the authoritative server, then learn the records and zones.</p>
<ul class="dense">
<li><b>Why so many servers?</b> No server knows every name. Each level only knows who runs the next one.</li>
<li><b>Recursive question:</b> "Bring me the final answer."</li>
<li><b>Iterative question:</b> "Tell me what you know, or whom to ask next."</li></ul>
<div data-w="ladder" data-d="dnsres"></div>
<div data-w="ask" data-d="askTtl"></div>
<div data-w="flipgrid" data-d="rr"></div>
<div data-w="worked" data-d="recwork"></div>
<div data-w="pick" data-d="rrpick"></div>
<ul class="dense">
<li><b>Authoritative or not</b> is about who answers: a server that hosts the zone, or a cache.</li>
<li><b>Primary or secondary</b> is about where changes are made. Both host the zone, so <b>both are authoritative</b>.</li></ul>
<div data-w="explorer" data-d="zones"></div>
<ul class="dense">
<li><b>Is the answer genuine?</b> Plain DNS cannot tell. DNSSEC can.</li>
<li><b>Who can read the question?</b> With plain DNS, everybody on the way. DoT and DoH hide it.</li></ul>
<div data-w="explorer" data-d="dnssec"></div>
<div data-w="ask" data-d="askSec"></div>
<p><b>Only one PC reaches the wrong server?</b> Check its hosts file. <code>nslookup</code> asks the DNS server directly, so it does not show such an entry.</p>
<div data-w="keyfacts" data-d="hosts"></div>` },
    { id: 'time', title: 'Time protocols', covers: [4], html: `
<p class="lede">Logs, certificates, and Kerberos all depend on accurate, trustworthy time.</p>
<ul class="dense">
<li><b>Logs:</b> you can put events from two devices in order only if their clocks agree.</li>
<li><b>Certificates:</b> each has a start and an end date.</li>
<li><b>Kerberos</b> (Windows domain sign-in): requests carry the time, so that a recorded one cannot be sent again later.</li></ul>
<div data-w="explorer" data-d="time"></div>
<div data-w="ask" data-d="askTime"></div>` },
    { id: 'live', title: 'Try it', covers: [0, 2], html: `
<p class="lede">Check PC1's lease and DNS settings, then look up records from PowerShell and Linux.</p>
<div data-w="term" data-dev="PC1" data-cmds='["ipconfig /all","Resolve-DnsName intranet.corp.example.com","Resolve-DnsName 10.10.10.20","nslookup -type=mx corp.example.com","ipconfig /displaydns"]'></div>
<div data-w="term" data-dev="LNX1" data-cmds='["dig intranet.corp.example.com","dig -x 10.10.10.20","dig corp.example.com MX","cat /etc/hosts"]'></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'DORA: Discover, Offer, Request, Acknowledge. Client UDP 68, server UDP 67.',
    'Exclusion = never hand out. Reservation = always the same address for this MAC.',
    'DHCP relay (ip helper-address) goes on the router interface facing the clients.',
    'SLAAC uses Router Solicitation (133) and Router Advertisement (134).',
    'CNAME = alias, PTR = reverse, MX = mail, TXT = SPF and verification, NS = name servers.',
    'Secondary zones are read-only copies updated by zone transfer over TCP 53.',
    'DNSSEC signs; DoT (853) and DoH (443) encrypt.',
    'NTP UDP 123. PTP for sub-microsecond precision. NTS authenticates NTP.',
  ],
  cards: [
    ['DHCP scope', 'Range of addresses a DHCP server can lease for a subnet.'],
    ['DHCP exclusion', 'Addresses within a scope that are never leased.'],
    ['DHCP reservation', 'Fixed address leased to a specific MAC address.'],
    ['DHCP lease time', 'How long a client may use an address. Renew at 50%, rebind at 87.5%.'],
    ['DHCP option 3', 'Default gateway (router).'],
    ['DHCP option 6', 'DNS servers.'],
    ['DHCP relay', 'Forwards DHCP broadcasts to a server on another subnet (ip helper-address).'],
    ['DORA', 'Discover, Offer, Request, Acknowledge.'],
    ['SLAAC', 'Stateless address autoconfiguration: IPv6 address built from the RA prefix.'],
    ['Router Advertisement', 'ICMPv6 type 134: prefix, gateway, flags.'],
    ['A record', 'Name to IPv4 address.'],
    ['AAAA record', 'Name to IPv6 address.'],
    ['CNAME record', 'Alias from one name to another.'],
    ['MX record', 'Mail exchanger for a domain, with priority.'],
    ['TXT record', 'Text data: SPF, DKIM, domain verification.'],
    ['NS record', 'Authoritative name servers for a zone.'],
    ['PTR record', 'Reverse lookup: IP to name.'],
    ['Forward zone', 'Maps names to addresses.'],
    ['Reverse zone', 'Maps addresses to names (in-addr.arpa, ip6.arpa).'],
    ['Authoritative answer', 'Answer from a server that hosts the zone.'],
    ['Secondary DNS server', 'Holds a read-only copy of a zone via zone transfer.'],
    ['Recursive resolver', 'Looks up names on behalf of clients and caches answers.'],
    ['DNSSEC', 'Digitally signs DNS records to prove authenticity.'],
    ['DoT', 'DNS over TLS, TCP 853.'],
    ['DoH', 'DNS over HTTPS, TCP 443.'],
    ['Hosts file', 'Local static name-to-IP mappings checked before DNS.'],
    ['NTP', 'Network Time Protocol, UDP 123, stratum hierarchy.'],
    ['PTP', 'Precision Time Protocol (IEEE 1588), hardware timestamps, sub-microsecond.'],
    ['NTS', 'Network Time Security: authenticated NTP.'],
  ],
  quiz: [
    { q: 'What is the correct order of the DHCP exchange?', o: ['Discover, Offer, Request, Acknowledge', 'Request, Offer, Discover, Acknowledge', 'Offer, Discover, Acknowledge, Request', 'Discover, Request, Offer, Acknowledge'], a: 0, why: 'DORA.' },
    { q: 'Which command lets a Cisco router forward DHCP requests to a server on another subnet?', o: ['ip helper-address', 'ip dhcp excluded-address', 'ip route', 'switchport voice vlan'], a: 0, why: 'DHCP relay.' },
    { q: 'A network printer must always receive 10.1.1.50 from DHCP. What should be configured?', o: ['Reservation', 'Exclusion', 'Scope option 3', 'A PTR record'], a: 0, why: 'MAC-based reservation.' },
    { q: 'Which DHCP option provides the default gateway?', o: ['3', '6', '15', '66'], a: 0, why: 'Option 3 router.' },
    { q: 'Which IPv6 message carries the network prefix used by SLAAC?', o: ['Router Advertisement', 'Neighbor Solicitation', 'DHCPv6 Request', 'Echo Reply'], a: 0, why: 'RA, ICMPv6 134.' },
    { q: 'Which DNS record maps a hostname to an IPv6 address?', o: ['AAAA', 'A', 'PTR', 'CNAME'], a: 0, why: 'Quad A.' },
    { q: 'Which record would an email server look up to deliver mail to example.com?', o: ['MX', 'TXT', 'CNAME', 'SRV'], a: 0, why: 'Mail exchanger.' },
    { q: 'Which DNS server type holds a read-only copy of a zone?', o: ['Secondary', 'Primary', 'Recursive', 'Root'], a: 0, why: 'Secondary.' },
    { q: 'Which technology provides authenticity of DNS responses but not confidentiality?', o: ['DNSSEC', 'DoH', 'DoT', 'NTS'], a: 0, why: 'Signatures only.' },
    { q: 'Which port does DNS over TLS use?', o: ['853', '443', '53', '123'], a: 0, why: 'DoT 853; DoH 443.' },
    { q: 'Where does Windows keep its hosts file?', o: ['C:\\Windows\\System32\\drivers\\etc\\hosts', 'C:\\hosts', '/etc/hosts', 'C:\\Windows\\hosts.txt'], a: 0, why: 'drivers\\etc.' },
    { q: 'A trading platform needs clocks synchronized to under a microsecond. Which protocol?', o: ['PTP', 'NTP', 'NTS', 'SNTP'], a: 0, why: 'IEEE 1588.' },
    { q: 'Which protocol adds authentication to NTP?', o: ['NTS', 'PTP', 'DNSSEC', 'SNMPv3'], a: 0, why: 'Network Time Security.' },
  ],
};
