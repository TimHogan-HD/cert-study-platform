// The broken networks of the network lab. Each one starts as a network that works, then `harm` breaks one thing in it.
// { id: saved, so never rename one; t: short name; at: the device to open first; ticket: what the user says; hint: where to look;
//   how: steps that repair it, which smoke.js replays through the page: ['SW1', 'command', ...] in a console, or
//   ['SRV1', { say, set: { field: value } | tick: service }] in the settings; why: what it was; exam: what to remember }
// `tests` looks at the result only, so any repair that works counts. Names and sentences are HTML.
import { STARTS, emptyNet, addDevice, connect, services, linkAt, lineOf } from './model.js';
import { makeSim } from './sim.js';
import { parseRule } from '../net/acl.js';

const ready = net => { makeSim(net).settle(); return net; }; // every PC has its address
const start = id => STARTS.find(s => s.id === id).make(), office = () => ready(start('office')), online = () => ready(start('online'));
const offline = (net, ...pcs) => pcs.forEach(k => { const n = net.devices[k].nics[0]; delete net.devices.SRV1.leases?.[n.mac.toLowerCase().replace(/-/g, ':')]; Object.assign(n, { dhcp: true, ip: null, prefix: 0, gw: null, dns: [], lease: null, disconnected: true }); });
const SRV = '192.168.20.10', IOS = ['enable', 'configure terminal'];

/* Two offices, each behind its own router. */
function branch() {
  const net = emptyNet();
  addDevice(net, 'pc', .14, .78); addDevice(net, 'router', .22, .25); addDevice(net, 'router', .78, .25); addDevice(net, 'server', .86, .78);
  const { PC1, R1, R2, SRV1 } = net.devices, on = (r, p, ip, prefix) => Object.assign(r.ifs[p], { ip, prefix, shut: false });
  connect(net, 'PC1', 'R1', 'eth0', 'Gi0/0'); connect(net, 'R1', 'R2', 'Gi0/1', 'Gi0/1'); connect(net, 'R2', 'SRV1', 'Gi0/0', 'eth0');
  on(R1, 'Gi0/0', '10.1.1.1', 24); on(R1, 'Gi0/1', '10.0.0.1', 30); on(R2, 'Gi0/1', '10.0.0.2', 30); on(R2, 'Gi0/0', '10.2.2.1', 24);
  Object.assign(PC1.nics[0], { dhcp: false, ip: '10.1.1.10', prefix: 24, gw: '10.1.1.1', dns: ['10.2.2.10'] });
  Object.assign(SRV1.nics[0], { ip: '10.2.2.10', prefix: 24, gw: '10.2.2.1', dns: ['10.2.2.10'] }); SRV1.svc.dns = true; services(SRV1);
  R1.routes.push({ net: '10.2.2.0', prefix: 24, via: '10.0.0.2' });
  return net;
}

/* The office with internet, its web page open to the world, and PC3 somewhere on the internet. */
const PUB = lineOf(1).you, forward = ip => ({ proto: 'tcp', lip: ip, lport: 80, if: 'Gi0/1', gport: 80 });
function visitor() {
  const net = start('online'); addDevice(net, 'pc', .84, .5); connect(net, 'PC3', 'Internet', 'eth0', 'Line 2');
  net.devices.R1.natStatic = [forward(SRV)]; return ready(net);
}
/* A rule of an extended access list, as js/net/acl.js reads it. */
const allow = (seq, text) => ({ seq, ...parseRule('permit', text.split(' '), true).rule });

const closed = (k, ip, port, t) => ({ t, pc: k, ok: s => s.tcp(k, ip, port).state !== 'open' });
const opens = (k, host) => ({ t: `${k} opens http://${host}`, pc: k, ok: s => { const a = s.resolve(k, host).answers?.filter(x => x.type === 'A').pop()?.data; return !!a && /200 OK/.test(s.tcp(k, a, 80, { http: { host, ua: 'curl' } }).page || ''); } });
const BOTH = [opens('PC1', 'srv1'), opens('PC2', 'srv1')], WEB = [opens('PC1', 'www.example.com'), opens('PC2', 'www.example.com')];

export const MISSIONS = [
  { id: 'vlan', t: 'The moved PC', at: 'PC2', tests: BOTH,
    ticket: 'PC2 was moved to another port of the switch. Since then it has no network. PC1 works.',
    harm(net) { net.links = net.links.filter(l => l.a[0] !== 'PC2'); connect(net, 'PC2', 'SW1', 'eth0', 'Gi1/0/8'); offline(net, 'PC2'); },
    hint: 'PC2 gave itself a 169.254 address, so no DHCP server heard it. Open SW1, then Ports, and compare the port of PC2 with the port of PC1.',
    how: [['SW1', ...IOS, 'interface gi1/0/8', 'switchport access vlan 10', 'end'], ['PC2', 'ipconfig /renew']],
    why: 'The new port was in VLAN 1, where every port of a switch starts. The DHCP request never left that VLAN.',
    exam: 'One user is offline after a move: check the VLAN of the port first.' },
  { id: 'shut', t: 'After maintenance', at: 'PC1', tests: BOTH,
    ticket: 'Somebody worked on the router last night. Now nobody reaches the server, but PC1 and PC2 still reach each other.',
    harm(net) { net.devices.R1.ifs['Gi0/0'].shut = true; },
    hint: 'What fails for everybody is something they share. On R1, type <code>show ip interface brief</code> and read the Status column.',
    how: [['R1', ...IOS, 'interface gi0/0', 'no shutdown', 'end']],
    why: 'The interface was <b>administratively down</b>: somebody typed <code>shutdown</code>. Its subinterfaces went down with it, and so did the gateway of both VLANs.',
    exam: '"Administratively down" is a setting. "Down" alone is a cable, or the other end.' },
  { id: 'web', t: 'The page is refused', at: 'PC1', tests: BOTH,
    ticket: 'The server answers a ping, but its web page does not open.',
    harm(net) { const s = net.devices.SRV1; s.svc.web = false; services(s); },
    hint: 'A ping proves layers 1 to 3. Try <code>curl http://srv1</code>, then look at the TCP packets: what does the server answer to the SYN?',
    how: [['SRV1', { say: 'Turn on Web server', tick: 'web' }]],
    why: 'The server answered the SYN with a reset (RST): it is there, but nothing listens on port 80. The web server was switched off.',
    exam: 'A reset means the port is closed. No answer at all points to a firewall, or to a broken path.' },
  { id: 'gateway', t: 'The silent server', at: 'PC1', tests: BOTH,
    ticket: 'SRV1 got its address settings by hand today. Since then, no PC reaches it.',
    harm(net) { net.devices.SRV1.nics[0].gw = '192.168.20.254'; },
    hint: 'Ping 192.168.20.10 from PC1, and look at the cable between SRV1 and SW1. The request arrives. What does SRV1 ask for then?',
    how: [['SRV1', { say: 'Set the default gateway to 192.168.20.1', set: { gw: '192.168.20.1' } }]],
    why: 'SRV1 got every request, but sent its replies to a gateway that does not exist. Its ARP question for 192.168.20.254 never got an answer.',
    exam: 'A device with a wrong gateway still reaches its own network. Only traffic to other networks fails.' },
  { id: 'mask', t: 'Settings by hand', at: 'PC2', tests: BOTH,
    ticket: 'Somebody typed in the address of PC2 by hand. Now it reaches nothing, not even PC1.',
    harm(net) { Object.assign(net.devices.PC2.nics[0], { dhcp: false, ip: '192.168.10.150', prefix: 25, lease: null }); },
    hint: 'Open the settings of PC2. Work out which addresses are in its network with this mask. Is the gateway one of them?',
    how: [['PC2', { say: 'Set the subnet mask to 255.255.255.0', set: { mask: '255.255.255.0' } }]],
    why: 'With 255.255.255.128, the network of PC2 is only .128 to .255. So PC1 and the gateway looked like another network, with no way to get there.',
    exam: 'The gateway must be inside the network that the address and the mask describe.' },
  { id: 'relay', t: 'A Monday morning', at: 'PC1', tests: BOTH,
    ticket: 'The router got a new configuration at the weekend. Today no PC gets an address.',
    harm(net) { delete net.devices.R1.ifs['Gi0/0.10'].helper; offline(net, 'PC1', 'PC2'); },
    hint: 'The DHCP server is in VLAN 20, and the PCs are in VLAN 10. A Discover is a broadcast. What does a router do with a broadcast?',
    how: [['R1', ...IOS, 'interface gi0/0.10', 'ip helper-address 192.168.20.10', 'end'], ['PC1', 'ipconfig /renew'], ['PC2', 'ipconfig /renew']],
    why: 'Routers do not pass broadcasts on. The DHCP relay, <code>ip helper-address</code>, was missing, so the server never heard the PCs.',
    exam: 'DHCP server in another VLAN: the router interface of the clients needs a relay.' },
  { id: 'trunk', t: 'Halfway there', at: 'PC1', tests: BOTH,
    ticket: 'Both PCs can ping their gateway, 192.168.10.1, but not the server. The switch was changed yesterday.',
    harm(net) { net.devices.SW1.ports['Gi1/0/12'].allowed = [10]; },
    hint: 'Ping 192.168.20.10, then look at the cable between SW1 and R1. R1 sends something in VLAN 20. On SW1, type <code>show interfaces trunk</code>.',
    how: [['SW1', ...IOS, 'interface gi1/0/12', 'switchport trunk allowed vlan add 20', 'end']],
    why: 'The trunk to the router carried only VLAN 10. Everything that R1 sent in VLAN 20 was thrown away at the switch.',
    exam: '<code>switchport trunk allowed vlan 10</code> replaces the whole list. To keep the others, use <code>add</code>.' },
  { id: 'dns', t: 'Numbers work', at: 'PC1', tests: BOTH,
    ticket: 'The page opens with http://192.168.20.10, but not with http://srv1.',
    harm(net) { const d = net.devices; d.SRV1.svc.pool.dns = '192.168.20.53'; for (const k of ['PC1', 'PC2']) Object.assign(d[k].nics[0], { dns: ['192.168.20.53'], lease: { ...d[k].nics[0].lease, dns: '192.168.20.53' } }); },
    hint: 'An address works and a name does not, so it is DNS. Type <code>ipconfig /all</code> on PC1. Which DNS server does it use, and who told it so?',
    how: [['SRV1', { say: 'Set "DNS server to hand out" to 192.168.20.10', set: { pdns: SRV } }], ['PC1', 'ipconfig /renew'], ['PC2', 'ipconfig /renew']],
    why: 'The DHCP server handed out 192.168.20.53 as the DNS server, and nobody has that address. The PCs kept it until they renewed.',
    exam: 'A wrong DHCP option reaches every client. Repair it at the server, then renew.' },
  { id: 'route', t: 'The way back', at: 'PC1', make: branch, tests: [opens('PC1', '10.2.2.10')],
    ticket: 'Two offices were connected today. PC1 should open http://10.2.2.10 in the other office, but it gets no answer.',
    harm() { },
    hint: 'Ping 10.2.2.10 and follow the packets from cable to cable. The request arrives at SRV1, and the reply starts. On which router does it end? Type <code>show ip route</code> there.',
    how: [['R2', ...IOS, 'ip route 10.1.1.0 255.255.255.0 10.0.0.1', 'end']],
    why: 'R1 knew the way to the server, but R2 had no route back to 10.1.1.0. The reply reached R2 and ended there.',
    exam: 'Every route needs a route back. Check both directions.' },
  { id: 'default', t: 'No way out', at: 'PC1', make: online, tests: WEB,
    ticket: 'The office got its internet line today. Everything inside works, but http://www.example.com does not open.',
    harm(net) { net.devices.R1.routes = []; },
    hint: 'Ping 8.8.8.8 from PC1. Who answers, and with which words? Then type <code>show ip route</code> on R1 and read the line "Gateway of last resort".',
    how: [['R1', ...IOS, 'ip route 0.0.0.0 0.0.0.0 203.0.113.1', 'end']],
    why: 'R1 knew only the networks on its own interfaces. Without a default route, it had nowhere to send packets for the internet.',
    exam: '<code>0.0.0.0 0.0.0.0</code> is the default route. It fits every address, and is used when no better route does.' },
  { id: 'nat', t: 'Only the server is online', at: 'PC1', make: online, tests: WEB,
    ticket: 'SRV1 reaches the internet. PC1 and PC2 look up names, but no page of the internet opens.',
    harm(net) { net.devices.R1.acls.NAT_INSIDE.rules = [{ seq: 10, act: 'permit', src: { ip: '192.168.20.0', wild: '0.0.0.255' } }]; },
    hint: 'Ping 8.8.8.8 from PC1, and look at the cable between R1 and Internet. Which source address does the packet have there? Then type <code>show ip access-lists</code> on R1.',
    how: [['R1', ...IOS, 'ip access-list standard NAT_INSIDE', 'permit 192.168.10.0 0.0.0.255', 'end']],
    why: 'The list that says which addresses NAT translates held only the network of the server. The packets of the PCs left with a private source address, and the provider dropped them.',
    exam: 'Private addresses are not routed on the internet. One network online and another not: check what NAT translates.' },
  { id: 'forward', t: 'The page nobody sees', at: 'PC3', make: visitor, tests: [opens('PC3', PUB)],
    ticket: `The web page of SRV1 should be open to everybody. From the internet, PC3 tries http://${PUB} and gets no page. Inside the office, the page works.`,
    harm(net) { net.devices.R1.natStatic = [forward('192.168.20.11')]; },
    hint: 'Try <code>curl http://203.0.113.2</code> on PC3. Then type <code>show ip nat translations</code> on R1. To which inside address does port 80 lead, and is that SRV1?',
    how: [['R1', ...IOS, 'no ip nat inside source static tcp 192.168.20.11 80 interface gi0/1 80', 'ip nat inside source static tcp 192.168.20.10 80 interface gi0/1 80', 'end']],
    why: 'The port forward sent port 80 to 192.168.20.11, where no device is. R1 asked for it with ARP, and nobody answered.',
    exam: 'Port forwarding is static NAT for one port: the public address and port lead to one private address and port.' },
  { id: 'hidden', t: 'The hidden last line', at: 'PC1', make: online, tests: [...WEB, closed('PC1', SRV, 22, 'PC1 still gets no SSH (port 22) at SRV1')],
    ticket: 'R1 has a new access list for the users: only web pages and ping are allowed. Now http://www.example.com does not open for them. The rule about SSH must stay.',
    harm(net) { const { R1 } = net.devices; R1.acls.USERS_IN = { ext: true, rules: [allow(10, 'tcp any any eq 80'), allow(20, 'icmp any any'), allow(30, 'udp any any eq 67')] }; R1.ifs['Gi0/0.10'].acl = { in: 'USERS_IN' }; },
    hint: 'Ping 8.8.8.8, then ping www.example.com. One works. What does a PC need before it can open a page by name? Compare that with <code>show ip access-lists</code> on R1.',
    how: [['R1', ...IOS, 'ip access-list extended USERS_IN', 'permit udp any any eq 53', 'end']],
    why: 'The list allowed web pages, ping and DHCP, but not DNS. Every access list ends with a hidden <code>deny ip any any</code>, so the lookups were dropped.',
    exam: 'What no rule allows is denied. After "allow only web", remember DNS on port 53.' },
  { id: 'replies', t: 'Questions without answers', at: 'PC1', make: visitor, tests: [WEB[0], opens('PC3', PUB), closed('PC3', PUB, 22, `PC3, on the internet, still gets no SSH (port 22) at ${PUB}`)],
    ticket: 'An access list now guards the line to the internet: visitors may open the web page of SRV1, and nothing else. Since then, nobody in the office gets a page from the internet. The guard must stay.',
    harm(net) { const { R1 } = net.devices; R1.acls.OUTSIDE_IN = { ext: true, rules: [allow(10, 'tcp any host 203.0.113.2 eq 80')] }; R1.ifs['Gi0/1'].acl = { in: 'OUTSIDE_IN' }; },
    hint: 'Ping 8.8.8.8 from PC1, and look at the cable between R1 and Internet. The answer comes back. Where does it end? An access list judges every packet by itself: which rule lets an answer in?',
    how: [['R1', ...IOS, 'ip access-list extended OUTSIDE_IN', 'permit tcp any any established', 'permit udp host 8.8.8.8 eq 53 any', 'end']],
    why: 'The list also dropped the answers to questions from inside. <code>established</code> lets in TCP packets of a running conversation, and the second rule lets in the answers of the DNS server.',
    exam: 'An access list is stateless: allow the replies too. A stateful firewall remembers who asked, and allows them by itself.' },
];
export function breakNet(m) { const net = (m.make || office)(); m.harm(net); net.cable = linkAt(net, m.at, 'eth0')?.id; return net; }
/* Tries the repaired network on a copy, so the reader's packets and tables stay as they are. */
export function tryNet(net, m) {
  const copy = JSON.parse(JSON.stringify(net)), s = makeSim(copy); s.settle();
  return m.tests.map(x => ({ t: x.t, pc: x.pc, ok: !!copy.devices[x.pc] && x.ok(s) }));
}
