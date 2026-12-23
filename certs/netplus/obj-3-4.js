// Objective 3.4: IPv4 and IPv6 network services.
const data = {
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
  minutes: 45,
  summary: 'Hand out addresses with DHCP and SLAAC, resolve names with DNS and keep it trustworthy, and keep every clock in sync.',
  data,
  sections: [
    { id: 'dhcp', title: 'DHCP', covers: [0], html: `
<p class="lede">Four messages get a host an address: Discover, Offer, Request, Acknowledge. Then see what a relay adds.</p>
<div data-w="ladder" data-d="dora"></div>
<div data-w="explorer" data-d="dhcp"></div>
<div data-w="sorter" data-d="dhcpfail"></div>` },
    { id: 'slaac', title: 'SLAAC', covers: [1], html: `
<p class="lede">IPv6 hosts can build their own global address from the router's advertisement.</p>
<div data-w="ladder" data-d="slaac"></div>` },
    { id: 'dns', title: 'DNS', covers: [2, 3], html: `
<p class="lede">Follow one lookup from the PC to the authoritative server, then learn the records and zones.</p>
<div data-w="ladder" data-d="dnsres"></div>
<div data-w="flipgrid" data-d="rr"></div>
<div data-w="pick" data-d="rrpick"></div>
<div data-w="explorer" data-d="zones"></div>
<div data-w="explorer" data-d="dnssec"></div>
<div data-w="keyfacts" data-d="hosts"></div>` },
    { id: 'time', title: 'Time protocols', covers: [4], html: `
<p class="lede">Logs, certificates, and Kerberos all depend on accurate, trustworthy time.</p>
<div data-w="explorer" data-d="time"></div>` },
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
