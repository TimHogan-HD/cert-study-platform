// The ready-made captures of the packet lab (#packets): ten attacks on made-up networks, each with three questions. Only
// content is here. js/netlab/cases.js draws it, and the format is at the top of that file. check.js answers every question.
import { recorder } from '../../js/netlab/record.js';

// A branch shop of Birchline Books. The names and addresses are made up.
const GW = '10.20.7.1', DHCP = '10.20.7.5', KAI = '10.20.7.31', NOOR = '10.20.7.44', EVIL = '10.20.7.66', DNS = '10.20.1.5';
const LAN = { [GW]: ['7c:21:0e:41:25:00', 255], [DHCP]: ['bc:24:11:7c:15:b9', 64], [KAI]: ['a4:bb:6d:5e:13:6f', 128], [NOOR]: ['a4:bb:6d:5e:2c:08', 128], [EVIL]: ['02:5e:10:66:66:66', 64] };
const WEB = '192.0.2.9', SHOP = 'shop.birchline.example', HOST = { [WEB]: ['bc:24:11:90:02:09', 64], '192.0.2.1': ['7c:21:0e:90:02:01', 255] };
const lan = seed => recorder({ hosts: LAN, gw: GW, seed }), atWeb = seed => recorder({ hosts: HOST, gw: '192.0.2.1', seed });
const f = (p, k) => p.f[k]?.[0], syn = p => f(p, 'tcp.flags.syn') === 1 && !f(p, 'tcp.flags.ack'), synAck = p => f(p, 'tcp.flags.syn') === 1 && f(p, 'tcp.flags.ack') === 1;

/* ---------- 1: a port scan ---------- */
const SCAN = '198.51.100.77', OPEN = [22, 80], SILENT = [445, 3389];
function scan() {
  const r = atWeb(11); r.http(.4, '203.0.113.18', WEB, [{ path: '/', host: SHOP }]); let t = 1.2;
  for (const p of [443, 21, 3389, 25, 8080, 22, 23, 110, 445, 53, 143, 3306, 80, 5900, 389, 1433, 993, 8443, 5432, 161]) {
    const s = 51000 + r.rand(0, 400), n = r.rand(1e6, 4e9); t += r.rand(6, 20) / 1000; r.tcp(t, SCAN, WEB, s, p, 'S', n, 0);
    if (OPEN.includes(p)) { r.tcp(t + .0004, WEB, SCAN, p, s, 'SA', r.rand(1e6, 4e9), n + 1); r.tcp(t + .031, SCAN, WEB, s, p, 'R', n + 1, 0); } else if (!SILENT.includes(p)) r.tcp(t + .0003, WEB, SCAN, p, s, 'RA', 0, n + 1);
    else r.tcp(t + 1.1, SCAN, WEB, s + 1, p, 'S', n + 77, 0);
  }
  r.http(1.9, '203.0.113.140', WEB, [{ path: '/books/new', host: SHOP }]); return r.frames();
}

/* ---------- 2: a SYN flood ---------- */
const REAL = '203.0.113.18';
function flood() {
  const r = atWeb(23); r.http(.2, REAL, WEB, [{ path: '/', host: SHOP }]); let t = 1;
  for (let i = 0; i < 90; i++) {
    t += r.rand(2, 9) / 1000; const a = `${r.rand(0, 1) ? '198.51.100' : '203.0.113'}.${r.rand(150, 250)}`, s = r.rand(1025, 65000), n = r.rand(1e6, 4e9), m = r.rand(1e6, 4e9);
    r.tcp(t, a, WEB, s, 80, 'S', n, 0); if (i < 40) { r.tcp(t + .0003, WEB, a, 80, s, 'SA', m, n + 1); r.tcp(t + 1.0003, WEB, a, 80, s, 'SA', m, n + 1); }
  }
  for (const d of [0, 1, 3]) r.tcp(1.45 + d, REAL, WEB, 50412, 80, 'S', 712345678, 0);
  return r.frames();
}

/* ---------- 3: a rogue DHCP server ---------- */
function rogue() {
  const r = lan(31), mac = LAN[KAI][0], base = { mac, xid: 0x3a91c27e }, lease = { ...base, op: 2, lease: 86400, mask: '255.255.255.0' };
  r.arp(.1, 1, LAN[NOOR][0], NOOR, 0, GW); r.arp(.1004, 2, LAN[GW][0], GW, LAN[NOOR][0], NOOR);
  r.dhcp(1, 'Discover', { ...base, op: 1, host: 'KAI-LAPTOP' }, '0.0.0.0', '255.255.255.255');
  r.dhcp(1.0021, 'Offer', { ...lease, yiaddr: '10.20.7.131', server: EVIL, gw: EVIL, dns: EVIL }, EVIL, '255.255.255.255');
  r.dhcp(1.0348, 'Offer', { ...lease, yiaddr: KAI, server: DHCP, gw: GW, dns: DNS, domain: 'birchline.example' }, DHCP, '255.255.255.255');
  r.dhcp(1.041, 'Request', { ...base, op: 1, host: 'KAI-LAPTOP', want: '10.20.7.131', server: EVIL }, '0.0.0.0', '255.255.255.255');
  r.dhcp(1.043, 'ACK', { ...lease, yiaddr: '10.20.7.131', server: EVIL, gw: EVIL, dns: EVIL }, EVIL, '255.255.255.255');
  const o = { smac: mac, ttl: 128 }, ask = (t, q, a, n) => { r.ip(t, '10.20.7.131', EVIL, { udp: { sport: 50000 + n, dport: 53, data: { dns: { id: 900 + n, q, type: 'A' } } } }, o); r.ip(t + .004, EVIL, '10.20.7.131', { udp: { sport: 53, dport: 50000 + n, data: { dns: { id: 900 + n, q, type: 'A', reply: true, ans: [{ name: q, type: 'A', ttl: 60, data: a }] } } } }, { dmac: mac }); };
  ask(2.2, 'mail.birchline.example', EVIL, 1); ask(2.9, SHOP, EVIL, 2); ask(3.4, 'news.example', '192.0.2.14', 3);
  return r.frames();
}

/* ---------- 4: on-path with ARP ---------- */
function onPath() {
  const r = lan(41), me = LAN[EVIL][0], k = LAN[KAI][0], g = LAN[GW][0], site = '192.0.2.14';
  r.arp(.2, 1, k, KAI, 0, GW); r.arp(.2003, 2, g, GW, k, KAI);
  const echo = (t, seq, bad) => {
    const q = { icmp: { type: 8, id: 1, seq } }, a = { icmp: { type: 0, id: 1, seq } }, id = 7000 + seq, b = 9000 + seq;
    if (!bad) { r.ip(t, KAI, site, q, { id }); r.ip(t + .018, site, KAI, a, { id: b }); return; }
    r.ip(t, KAI, site, q, { id, dmac: me }); r.ip(t + .0006, KAI, site, q, { id, smac: me, ttl: 127 }); r.ip(t + .0191, site, KAI, a, { id: b, dmac: me }); r.ip(t + .0197, site, KAI, a, { id: b, smac: me, ttl: 52 });
  };
  echo(.5, 1); echo(1.5, 2);
  for (let i = 0; i < 4; i++) { r.arp(2 + i * 2, 2, me, GW, k, KAI); r.arp(2.0002 + i * 2, 2, me, KAI, g, GW); }
  for (let s = 3; s < 9; s++) echo(s - .5 + .1, s, true);
  return r.frames();
}

/* ---------- 5: a forged DNS answer ---------- */
const FAKE = '203.0.113.80';
function forged() {
  const r = lan(53); r.dns(.3, NOOR, DNS, 'news.example', [{ data: '192.0.2.14' }]);
  const t = r.dns(1.1, NOOR, DNS, SHOP, [{ data: FAKE, ttl: 86400, after: 1.1, o: { ttl: 64, smac: LAN[EVIL][0] } }, { data: WEB, ttl: 300, after: 24 }]);
  const e = r.http(t + .05, NOOR, FAKE, [{ path: '/staff/login', host: SHOP, reply: '<form method="post">Email, Password</form>' }]);
  r.http(e + 9, NOOR, FAKE, [{ path: '/staff/login', host: SHOP, body: 'email=noor%40birchline.example&password=Maple-Ladder-58', code: '302 Found', set: ['Location: /staff/busy'], reply: '' }]);
  r.dns(e + 12, NOOR, DNS, 'maps.example', [{ data: '192.0.2.31' }]); return r.frames();
}

/* ---------- 6: a password in the clear ---------- */
function clear() {
  const r = lan(61), stock = '10.20.9.20', host = 'stock.birchline.example'; r.dns(.2, KAI, DNS, host, [{ data: stock }]);
  let t = r.http(.3, KAI, stock, [{ path: '/', host, code: '302 Found', set: ['Location: /login'], reply: '' }, { path: '/login', host, reply: '<form method="post">User, Password</form>' }]);
  t = r.http(t + 7, KAI, stock, [{ path: '/login', host, body: 'user=kai.moreau&password=Harbor-Tin-204', code: '302 Found', set: ['Set-Cookie: session=7f3a9c21e0', 'Location: /orders'], reply: '' }, { path: '/orders', host, head: ['Cookie: session=7f3a9c21e0'], reply: '<h1>12 open orders</h1>' }]);
  r.http(t + 4, KAI, stock, [{ path: '/orders/88120', host, head: ['Cookie: session=7f3a9c21e0'], reply: '<h1>Order 88120</h1>' }]); return r.frames();
}

/* ---------- 7: password spraying ---------- */
const SPRAY = '198.51.100.23', STAFF = ['dana.whitfield', 'omar.reyes', 'kai.moreau', 'noor.haddad', 'ines.costa', 'pavel.novak', 'lena.ortiz', 'ruth.adler', 'theo.lindqvist', 'mina.sato'];
function spray() {
  const r = atWeb(71); let t = .3; const host = 'mail.birchline.example';
  STAFF.forEach((u, i) => { const ok = u === 'ines.costa'; r.http(t, SPRAY, WEB, [{ path: '/login', host, ua: 'python-requests/2.32', body: `user=${u}&password=Winter2026%21`, code: ok ? '302 Found' : '401 Unauthorized', set: ok ? ['Location: /inbox'] : [], reply: ok ? '' : 'Wrong user or password' }]); t += 31; if (i === 3) r.http(t - 12, REAL, WEB, [{ path: '/login', host, reply: '<form method="post">User, Password</form>' }]); });
  return r.frames();
}

/* ---------- 8: directory traversal ---------- */
const WALK = '198.51.100.140', SECRET = 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n';
function traversal() {
  const r = atWeb(83), get = (t, ip, path, code, reply, ua) => r.http(t, ip, WEB, [{ path, host: SHOP, code, reply, ua }]);
  get(.2, REAL, '/cover?file=harbor.jpg', '200 OK', '(picture)'); get(1.1, WALK, '/cover?file=harbor.jpg', '200 OK', '(picture)', 'curl/8.9.1'); get(3.4, WALK, '/cover?file=passwd', '404 Not Found', 'No such cover', 'curl/8.9.1');
  get(5.2, WALK, '/cover?file=../../etc/passwd', '403 Forbidden', 'Not allowed', 'curl/8.9.1'); get(6, '203.0.113.140', '/cover?file=night-train.jpg', '200 OK', '(picture)');
  get(8.8, WALK, '/cover?file=..%2f..%2f..%2fetc%2fpasswd', '200 OK', SECRET, 'curl/8.9.1'); get(9.9, REAL, '/cover?file=quiet-sea.jpg', '200 OK', '(picture)'); return r.frames();
}

/* ---------- 9: a beacon ---------- */
const C2 = '203.0.113.91';
function beacon() {
  const r = lan(97); let t = 2.2;
  for (let i = 0; i < 8; i++) { r.http(t, NOOR, C2, [{ path: '/s?h=NOOR-LAPTOP', host: 'cdn-status.example', ua: 'Updater/1.0', reply: 'ok' }]); t += 60; }
  for (const [at, name, ip, path] of [[9, 'news.example', '192.0.2.14', '/'], [14, 'news.example', '192.0.2.14', '/books'], [97, 'maps.example', '192.0.2.31', '/office'], [131, 'parcels.example', '192.0.2.57', '/track/88120'], [133, 'parcels.example', '192.0.2.57', '/track/88121'], [290, 'news.example', '192.0.2.14', '/weather']]) { r.dns(at, NOOR, DNS, name, [{ data: ip }]); r.http(at + .1, NOOR, ip, [{ path, host: name }]); }
  return r.frames();
}

/* ---------- 10: data hidden in DNS ---------- */
function tunnel() {
  const r = lan(103); let t = 1.4;
  const text = 'customer;card;expires\nLucy Tran;4000001234567899;08/28\nBen Achterberg;4000009876543210;11/27\nGrace Mbeki;4000005555666677;02/29\nLiam O Brien;4000001111222233;05/28\n', hex = [...text].map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  for (let i = 0; i * 40 < hex.length; i++) { r.dns(t, KAI, DNS, `${hex.slice(i * 40, i * 40 + 40)}.${i}.q.img-cache.example`, [{ data: '203.0.113.7', ttl: 0 }]); t += r.rand(180, 420) / 1000; }
  r.dns(.5, NOOR, DNS, 'mail.birchline.example', [{ data: '192.0.2.8' }]); r.dns(2.35, NOOR, DNS, 'news.example', [{ data: '192.0.2.14' }]); r.dns(4.6, KAI, DNS, 'parcels.example', [{ data: '192.0.2.57' }]); r.dns(5.9, NOOR, DNS, 'nwes.example', [{ data: null }]);
  return r.frames();
}

export default {
  id: 'cap', title: 'Packet lab', lead: 'Ten labs, each a network capture with an attack in it. Find the packet that proves it, then decide what to do.',
  cases: [
    { id: 'scan', t: 'Check which ports answer', from: 'Recorded at the web server, 192.0.2.9', make: scan, quick: ['tcp.flags.syn == 1', 'tcp.flags.reset == 1', `ip.addr == ${SCAN}`, 'http'], steps: [
      { q: `The address ${SCAN} asks the server for one port after the other. Which packet shows that port <b>22</b> is open?`, filter: 'tcp.srcport == 22', want: p => synAck(p) && f(p, 'tcp.srcport') === 22,
        no: p => (syn(p) ? 'This is only the question. Look at what the server answers.' : f(p, 'tcp.flags.reset') ? 'A reset (RST) ends or refuses a connection. What does a server send when it says yes?' : 0), hint: 'An open port answers a SYN with SYN and ACK. Look at what comes from port 22.',
        note: 'SYN, ACK means yes: something listens there. The visitor then cut the connection, because the answer was all it wanted.' },
      { q: 'Port <b>3389</b> never answers. What does that tell you?', filter: 'tcp.port == 3389', o: [['A firewall drops the packets', true, 'A closed port would refuse with a reset. Silence means that something threw the packet away.'], ['The port is open, and remote desktop is slow', false, 'An open port answers at once, even on a busy server. Compare it with port 22.'], ['The port is closed, and nothing listens there', false, 'Look at port 23, which is closed. It does answer. With what?'], ['The server is switched off', false, 'The same server answers on other ports in the same second.']] },
      { q: 'What is this visitor doing?', filter: `ip.src == ${SCAN}`, o: [['Denial of service', false, 'It sends about two dozen packets and then stops. That does not slow a server down.'], ['A port scan', true, 'This is <b>reconnaissance</b>: one source, many ports, no data. It comes before an attack, so note the address and check what should really be open.'], ['Brute force against a password', false, 'No password is tried anywhere. Does any of these connections carry data?'], ['Session replay', false, 'A replay repeats something that was recorded earlier. Every packet here asks for a different port.']] },
    ] },
    { id: 'flood', t: 'Find why a server stops answering', from: 'Recorded at the web server, 192.0.2.9', make: flood, quick: ['tcp.flags.syn == 1', 'tcp.flags.ack == 1', `ip.addr == ${REAL}`, 'tcp.analysis.retransmission'], steps: [
      { q: 'The server answers, and nobody finishes the handshake. Find a packet where the server <b>repeats its answer</b>, because nothing came back.', filter: `ip.src == ${WEB} && tcp.analysis.retransmission`, want: p => synAck(p) && !!f(p, 'tcp.analysis.retransmission'),
        no: p => (synAck(p) ? 'This is the first answer. Find one that is sent again.' : syn(p) ? 'This comes from outside. Look at what the server sends.' : 0), hint: 'The server repeats its SYN, ACK after a second. The analyzer marks packets that are sent again.',
        note: 'The server keeps every half-open connection in a table and waits for the third packet, the ACK. It never comes.' },
      { q: `The customer at ${REAL} also gets no answer the second time. Why?`, filter: `ip.addr == ${REAL}`, o: [['The firewall blocks the customer', false, 'Nothing here shows a block, and the same address got its page a second earlier. What is the server busy with?'], ['Its table of connections is full', true, 'The half-open connections take all the room, so it ignores the SYN of a real customer as well.'], ['The customer has a wrong address', false, 'The customer loaded a page at the start of this capture. What changed after that?'], ['The web page was deleted', false, 'Then the server would still answer, with an error page. Here it does not even accept the connection.']] },
      { q: 'What is this attack called?', filter: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', o: [['An on-path attack', false, 'Nobody stands between two sides here. Count the sources instead.'], ['A distributed SYN flood', true, 'Many sources, only SYN packets, no data: a <b>distributed denial of service (DDoS)</b>. SYN cookies and a DDoS protection service help against it.'], ['A port scan', false, 'A scan tries many ports. Which ports are asked for here?'], ['A downgrade to an older protocol', false, 'A downgrade pushes two sides to an older, weaker protocol. No protocol is being agreed on here.']] },
    ] },
    { id: 'rogue', t: 'Check who gives out addresses', from: 'Recorded in the shop. The real gateway is 10.20.7.1', make: rogue, quick: ['dhcp', 'dhcp.option.dhcp == 2', 'dns', 'arp'], steps: [
      { q: 'A laptop asks for an address, and <b>two</b> servers make an offer. Which offer comes from the wrong server?', filter: 'dhcp.option.dhcp == 2', want: p => f(p, 'dhcp.option.dhcp') === 2 && f(p, 'ip.src') === EVIL,
        no: p => (f(p, 'dhcp.option.dhcp') === 2 ? 'Look at the Router option. This offer names the real gateway.' : f(p, 'dhcp') ? 'This belongs to the same conversation, but it is not an offer.' : 0), hint: 'Open both offers and compare the option called Router. The real gateway is 10.20.7.1.',
        note: `The server ${EVIL} names <b>itself</b> as the router and as the DNS server. This is a <b>rogue DHCP server</b>.` },
      { q: 'Which offer does the laptop take, and what follows?', filter: 'dhcp || dns', o: [['The real one, so nothing happens', false, 'Open the Request. Which server does it name?'], ['Both, so it has two addresses', false, 'There is one Request and one ACK. A laptop takes a single offer.'], ['The wrong one, so its traffic goes astray', true, `The wrong server was faster. Now the gateway and the DNS server of the laptop are ${EVIL}, which answers lookups with its own address.`], ['Neither of them, so the laptop stays offline', false, 'It looks up names a second later. Somebody gave it an address.']] },
      { q: 'What stops this on the switch?', filter: 'dhcp.option.dhcp == 2', o: [['DHCP snooping', true, 'The switch then accepts offers only on ports that are marked as trusted, where the real server is.'], ['A longer lease time', false, 'That changes how often a laptop asks. It does not change who may answer.'], ['Spanning tree', false, 'It stops loops between switches. This switch passed on a normal packet from the wrong port.'], ['A new password for the router', false, 'The attacker never signed in to the router. It only answered faster than the real server.']] },
    ] },
    { id: 'arp', t: 'Check who answers for the gateway', from: 'Recorded at the switch, with a copy of every port', make: onPath, quick: ['arp', 'arp.opcode == 2', 'icmp', `eth.addr == ${LAN[EVIL][0]}`], steps: [
      { q: 'At the start, the gateway 10.20.7.1 says which MAC address it has. Later, somebody else claims the same IP address. Find <b>that claim</b>.', filter: 'arp.src.proto_ipv4 == 10.20.7.1', want: p => f(p, 'arp.src.proto_ipv4') === GW && f(p, 'arp.src.hw_mac') === LAN[EVIL][0],
        no: p => (f(p, 'arp.src.proto_ipv4') === GW ? 'This is the real gateway. Does the MAC address change later?' : f(p, 'arp.src.hw_mac') === LAN[EVIL][0] ? 'The same computer, but here it claims to be the laptop. Find where it claims to be the gateway.' : 0), hint: 'Filter for <code>arp</code>, and compare the lines that begin with "10.20.7.1 is at".',
        note: 'Nobody asked for this answer. ARP has no proof of identity, so the laptop believes it and sends its traffic there. This is <b>ARP poisoning</b>.' },
      { q: 'Now find a ping of the laptop, 10.20.7.31, that goes to the <b>wrong computer</b>.', filter: `ip.src == ${KAI} && eth.dst == ${LAN[EVIL][0]}`, want: p => f(p, 'icmp.type') === 8 && f(p, 'eth.dst') === LAN[EVIL][0],
        no: p => (f(p, 'icmp.type') === 8 && f(p, 'eth.src') === LAN[EVIL][0] ? 'This is the copy that the attacker passes on, with 1 less in the time to live. Take the one before it.' : f(p, 'icmp.type') === 8 ? 'This one still goes to the real gateway. Look at the time after the false claims.' : 0), hint: 'The IP address of the destination looks right. Open the Ethernet layer, and look at the destination MAC address.',
        note: 'The IP addresses are right, and only the MAC address is wrong. The attacker passes each packet on, so the user notices nothing.' },
      { q: 'What is this attack, and what stops it on a switch?', filter: 'arp.opcode == 2', o: [['Sniffing, stopped by a longer password', false, 'Pure sniffing sends nothing. This computer does send something. What?'], ['On-path, stopped by dynamic ARP inspection', true, 'The attacker stands between the laptop and the gateway. The switch compares each ARP answer with the addresses that DHCP gave out. Encryption protects the content as well.'], ['A denial of service, stopped by a faster line', false, 'Every ping still gets its reply. Nothing is out of service.'], ['DNS poisoning, stopped by DNSSEC', false, 'There is no name lookup in this capture. Which protocol carries the false claim?']] },
    ] },
    { id: 'dns', t: 'Check if a DNS answer is real', from: 'Recorded in the shop. The real web server is 192.0.2.9', make: forged, quick: ['dns', 'dns.flags.response == 1', 'http', 'tcp.flags.syn == 1'], steps: [
      { q: `A laptop looks up ${SHOP} and gets <b>two answers</b>. Which one is forged?`, filter: `dns.qry.name == "${SHOP}" && dns.flags.response == 1`, want: p => f(p, 'dns.a') === FAKE,
        no: p => (f(p, 'dns.a') === WEB ? 'This is the real address. The other answer came first.' : f(p, 'dns') && !f(p, 'dns.flags.response') ? 'This is the question. Look at the answers.' : 0), hint: 'The real web server is 192.0.2.9. Filter for <code>dns</code> and compare the two answers.',
        note: 'It came after 1 millisecond, long before the real answer. The laptop keeps the first one and ignores the second. Look at the Ethernet source too: it is not the gateway.' },
      { q: 'What did the user give away?', filter: 'http.request.method == "POST"', want: p => f(p, 'http.request.method') === 'POST', no: p => (f(p, 'http') ? 'This is a part of the visit, but nothing secret is in it. What does a form send?' : 0), hint: 'The user filled in a form. Forms are sent with POST.',
        note: 'Email and password went to the forged site. The user has to change the password everywhere it is used, and sign out all sessions.' },
      { q: 'Which two things would have helped?', filter: 'dns || http', o: [['A shorter name, and a faster laptop', false, 'The forged answer would still be first. What could prove that an answer is real?'], ['DNSSEC, and HTTPS with a valid certificate', true, 'DNSSEC signs answers, so a resolver that checks the signature refuses a forged one. With HTTPS, the false site has no valid certificate for this name, so the browser warns.'], ['A new lease, and a longer password', false, 'A long password is given away just as easily as a short one.'], ['Port security, and a second DNS server', false, 'A second server does not help, because the false answer pretends to come from the first one.']] },
    ] },
    { id: 'clear', t: 'See what a web sign-in reveals', from: 'Recorded in the shop, with its owner\'s permission', make: clear, quick: ['http', 'http.request.method == "POST"', 'dns', 'tcp.stream == 1'], steps: [
      { q: 'An employee signs in to an old web program. Find the packet that carries the <b>password</b>.', filter: 'http.request.method == "POST"', want: p => /password=/.test(f(p, 'http.file_data') || ''), no: p => (f(p, 'http.request') ? 'This asks for a page. Which request sends something to the server?' : f(p, 'http.response') ? 'This is what the server sends. The password travels the other way.' : 0), hint: 'A form is usually sent with POST. Open the packet, and look at its last layer.',
        note: 'The last line of the HTTP layer holds the user name and the password, in plain text. Everybody who can record this traffic can read them.' },
      { q: 'The password is not the only secret. What else lets a listener use this account?', filter: 'http.header contains "session"', o: [['The port number of the laptop', false, 'It changes with every connection, and it opens nothing.'], ['The session cookie', true, 'The server knows the user by <code>session=7f3a9c21e0</code>. Whoever sends the same cookie is signed in, without a password. This is <b>session hijacking</b>.'], ['The name of the browser', false, 'Millions of people send the same one. What does the server send back after the sign-in?'], ['The sequence number', false, 'It only keeps the bytes in order. Look at what the server sends with its 302 answer.']] },
      { q: 'What is the right repair?', filter: 'http', o: [['Ask for longer passwords', false, 'A longer password is just as readable.'], ['Move the program to port 8080', false, 'The text stays readable on every port.'], ['Use TLS encryption', true, 'With HTTPS, a listener still sees the addresses and the amount of data, but not the content. Mark the cookie as Secure as well.'], ['Hide the page from the menu', false, 'The employees still use it, so the password still travels.']] },
    ] },
    { id: 'spray', t: 'Check failed sign-ins to email', from: 'Recorded inside the mail server, after decryption', make: spray, quick: ['http', 'http.request.method == "POST"', 'http.response.code == 401', 'http.response.code == 302'], steps: [
      { q: 'Open a few of the sign-ins. What is the pattern?', filter: 'http.request.method == "POST"', o: [['Many passwords for one account', false, 'Compare the user names of two sign-ins.'], ['One password for many accounts', true, 'This is <b>password spraying</b>. Each account gets a single try with a common password.'], ['Stolen pairs of names and passwords', false, 'Then each name would come with its own password. Compare the passwords.'], ['A user who forgot the password', false, 'One user would try one name. Count the names.']] },
      { q: 'One sign-in <b>worked</b>. Find the answer of the server that proves it.', filter: 'http.response.code == 302', want: p => f(p, 'http.response.code') === 302, no: p => (f(p, 'http.response.code') === 401 ? '401 means refused. One answer is different.' : f(p, 'http.request') ? 'This is the try. Find the answer to it.' : f(p, 'http.response.code') === 200 ? 'This is a normal page for another visitor.' : 0), hint: 'Every refused sign-in gets the code 401. Filter for answers with another code.',
        note: 'The server sends the visitor on to the inbox. Filter by this connection to see the name: <b>ines.costa</b>. Reset that password and end the sessions first.' },
      { q: 'Why did no account get locked?', filter: 'http.response.code == 401', o: [['Each account had only one wrong try', true, 'A lockout counts tries per account. So also look for many failures from <b>one source</b>, block common passwords, and ask for multifactor authentication.'], ['The attacker used a fast connection', false, 'It was slow: one try every 31 seconds. What does a lockout count?'], ['The server has no clock', false, 'It is about what is counted, not about when.'], ['All the passwords were right', false, 'Nine of the ten answers are 401.']] },
    ] },
    { id: 'walk', t: 'Check which files a visitor reads', from: 'Recorded at the web server, 192.0.2.9', make: traversal, quick: ['http.request', 'http.request.uri contains ".."', 'http.response.code == 200', `ip.addr == ${WALK}`], steps: [
      { q: 'One visitor asks for a file that is no book cover, and <b>gets it</b>. Find that request.', filter: 'http.request.uri contains "%2f"', want: p => /%2f/.test(f(p, 'http.request.uri') || ''), no: p => (/\.\.\//.test(f(p, 'http.request.uri') || '') ? 'Good eye, but this one was refused with 403. What did the visitor change?' : /passwd/.test(f(p, 'http.request.uri') || '') ? 'The server did not find this one (404).' : 0), hint: 'Filter for <code>http.request.uri contains ".."</code>. Two requests are left. Compare the answers.',
        note: '<code>%2f</code> is another way to write a slash. The filter of the shop looked for <code>../</code> only, so this one got past it.' },
      { q: 'Now find the packet in which the <b>content of the file</b> leaves the server.', filter: 'http.file_data contains "root:"', want: p => /root:x/.test(f(p, 'http.file_data') || ''), no: p => (f(p, 'http.response.code') === 200 ? 'This answer is a normal page. Read its last line.' : f(p, 'http.request') ? 'This is the request. The data goes the other way.' : 0), hint: 'It is the answer to the request that you found. It has the code 200.',
        note: 'The list of accounts of the server went out. So this is not only a try: the attack <b>worked</b>, and it is an incident.' },
      { q: 'What is this attack, and what is the repair?', filter: 'http.request.uri contains ".."', o: [['Directory traversal: check the input', true, 'The server should decode the name first, and then accept only names from the list of covers. Give the web server no rights outside its own folder.'], ['SQL injection: change the database password', false, 'There is no database command in the request. What do the dots mean in a path?'], ['Buffer overflow: add more memory', false, 'The request is short. It does not overfill anything.'], ['Cross-site request forgery: use a new cookie', false, 'Forgery makes another user\'s browser send something. This visitor sends everything by itself.']] },
    ] },
    { id: 'beacon', t: 'Check traffic from one laptop', from: 'Recorded in the branch shop, for eight minutes', make: beacon, quick: ['http.request', 'dns', 'http.user_agent contains "Updater"', `ip.addr == ${C2}`], steps: [
      { q: 'A program on this laptop calls home, again and again. Find one of its <b>requests</b>.', filter: 'http.user_agent contains "Updater"', want: p => f(p, 'http.request') && f(p, 'ip.dst') === C2, no: p => (f(p, 'http.request') ? 'This is a page that the user opened. Does it come back at a fixed time?' : f(p, 'ip.addr') && p.f['ip.addr'].includes(C2) ? 'The right conversation. Tap the request in it.' : 0), hint: 'Filter for <code>http.request</code> and watch the Time column. People browse at uneven times.',
        note: 'It asks the same address for the same path, and it gives the name of the computer. No name lookup comes before it, so the program knows the address by heart.' },
      { q: 'What gives the program away most clearly?', filter: `http.request && ip.dst == ${C2}`, o: [['It uses port 80', false, 'So does the browser on the same laptop.'], ['It sends a lot of data to one address', false, 'Look at the length. Each request is tiny.'], ['It calls every 60 seconds', true, 'This is a <b>beacon</b>: malware that asks its command and control server for orders. The rhythm shows even when the content is encrypted.'], ['It gets the answer 200', false, 'That is the normal answer of every web server.']] },
      { q: 'What do you do first?', filter: `ip.addr == ${C2}`, o: [['Isolate the laptop', true, '<b>Containment</b> comes first. Leave it switched on, because evidence in its memory is lost otherwise. Then look for the same address in the traffic of other computers.'], ['Delete the program and go on', false, 'Then the evidence is gone, and you don\'t know how it got there.'], ['Wait for a larger transfer', false, 'Every minute, the attacker can send an order. What limits the damage now?'], ['Switch the laptop off', false, 'This stops the traffic, but it also deletes the memory. There is a way that does only the first.']] },
    ] },
    { id: 'tunnel', t: 'Check strange DNS queries', from: 'Recorded in the shop. Unknown websites are blocked', make: tunnel, quick: ['dns', 'dns.flags.response == 0', 'dns.qry.name contains "img-cache"', `ip.src == ${KAI}`], steps: [
      { q: 'Some name lookups here are not about names. Find one of these <b>queries</b>.', filter: 'dns.qry.name contains "img-cache" && dns.flags.response == 0', want: p => /img-cache/.test(f(p, 'dns.qry.name') || '') && !f(p, 'dns.flags.response'), no: p => (/img-cache/.test(f(p, 'dns.qry.name') || '') ? 'This is the answer. Tap the query that the laptop sends.' : /nwes/.test(f(p, 'dns.qry.name') || '') ? 'This is only a typing mistake of a user.' : 0), hint: 'Look at the length of the names. Who would type a name like that?',
        note: 'The first part is not a word but data, written as hexadecimal digits. <code>637573746f6d6572</code> spells "customer". It goes to whoever owns the domain.' },
      { q: 'What is happening?', filter: 'dns.qry.name contains "img-cache"', o: [['Cache poisoning', false, 'Poisoning brings a false answer in. Which way does the data travel here?'], ['Data leaves the company', true, 'This is <b>data exfiltration</b> through a DNS tunnel. The card numbers of customers travel in small pieces.'], ['A slow DNS server', false, 'Every query gets its answer within milliseconds.'], ['A scan for open ports', false, 'Everything goes to one port, 53. Look at the names.']] },
      { q: 'Web traffic was blocked. Why did this get out?', filter: 'udp.port == 53', o: [['DNS is encrypted', false, 'You can read every name in this capture.'], ['The laptop has two network cards', false, 'All packets leave through the same card. What does every network have to let through?'], ['Nobody checks what DNS carries', true, 'So watch it: a <b>DNS filter</b> blocks unknown domains, and an alert finds long names and many queries for one domain.'], ['The firewall was switched off', false, 'It did its job on web traffic. Which service does it have to allow?']] },
    ] },
  ],
  end: `<h2 style="margin:28px 0 10px;font-size:22px">Ten attacks, and what gives them away</h2><div class="scroll"><table class="t stk"><thead><tr><th>Attack</th><th>In the capture</th><th>What helps</th></tr></thead><tbody>${[
    ['Port scan', 'One source, many ports, no data', 'Close what is not needed, and alert on it'], ['SYN flood', 'Many SYN packets, no third step', 'SYN cookies, DDoS protection'], ['Rogue DHCP server', 'Two offers with different gateways', 'DHCP snooping'],
    ['ARP poisoning', 'One IP address, two MAC addresses', 'Dynamic ARP inspection, encryption'], ['DNS spoofing', 'Two answers to one query', 'DNSSEC, HTTPS'], ['Credentials in plain text', 'A password inside a POST', 'TLS'], ['Password spraying', 'One password, many users', 'Multifactor authentication, alerts per source'],
    ['Directory traversal', '<code>../</code> or <code>%2f</code> in a path', 'Input validation, least privilege'], ['Beacon', 'The same small request at a fixed time', 'Isolate the computer'], ['DNS tunnel', 'Long, unreadable names', 'DNS filter'],
  ].map(r => `<tr><td><b>${r[0]}</b></td><td data-l="In the capture">${r[1]}</td><td data-l="What helps">${r[2]}</td></tr>`).join('')}</tbody></table></div><p style="color:var(--ink2)">Record traffic only where you have permission. A capture can hold passwords and private messages. Lessons <a href="#obj-2-5b">2.5b</a> and <a href="#obj-4-4">4.4</a> explain the background.</p>`,
};
