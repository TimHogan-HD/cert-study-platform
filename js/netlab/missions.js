// The broken networks of the network lab. Each time a reader opens one, layouts.js draws an office with other devices, addresses
// and ports, and `harm` breaks one thing in it. The seed says which network it was: 'layout-number'.
// { id: saved, so never rename one; t: the topic, s: what the user notices, both for the list; on: the layouts it fits; inet: with an internet line; visitor: with a PC on the internet,
//   and the web page open to it; harm(net, x, dice): breaks it, and may add to x; tests: what has to work afterwards;
//   ticket: what the user says; hint: where to look; how: steps that repair it, which smoke.js replays through the page:
//   ['SW1', 'command', ...] in a console, or ['SRV1', { say, set: { field: value } | tick: service }] in the settings;
//   why: what it was; exam: what to remember }
// Everything that names a device or an address is a function of x, which layouts.js describes. `tests` looks at the result only,
// so any repair that works counts. Names and sentences are HTML.
import { connect, services, linkAt } from './model.js';
import { LAYOUTS, GUARDED, drawNetwork, dice, rule } from './layouts.js';
import { makeSim } from './sim.js';
import { parseRule } from '../net/acl.js';

const IOS = ['enable', 'configure terminal'], lc = s => s.toLowerCase();
const offline = (net, x, ...pcs) => pcs.forEach(k => { const n = net.devices[k].nics[0]; delete net.devices[x.dns].leases?.[n.mac.toLowerCase().replace(/-/g, ':')]; Object.assign(n, { dhcp: true, ip: null, prefix: 0, gw: null, dns: [], lease: null, disconnected: true }); });
const forward = (x, ip) => ({ proto: 'tcp', lip: ip, lport: 80, if: x.out, gport: 80 });
/* A rule of an extended access list, as js/net/acl.js reads it. */
const allow = (seq, text) => ({ seq, ...parseRule('permit', text.split(' '), true).rule });

const closed = (k, ip, port, t) => ({ t, pc: k, ok: s => s.tcp(k, ip, port).state !== 'open' });
const opens = (k, host) => ({ t: `${k} opens http://${host}`, pc: k, ok: s => { const a = s.resolve(k, host).answers?.filter(x => x.type === 'A').pop()?.data; return !!a && /200 OK/.test(s.tcp(k, a, 80, { http: { host, ua: 'curl' } }).page || ''); } });
const BOTH = x => [opens('PC1', lc(x.web)), opens('PC2', lc(x.web))], WEB = () => [opens('PC1', 'www.example.com'), opens('PC2', 'www.example.com')];
const renew = (...pcs) => pcs.map(k => [k, 'ipconfig /renew']), VLANS = ['stick', 'two'], FAR = ['sites', 'chain'];

const NO_SSH = x => `${x.seen}, on the internet, gets no SSH (port 22) at ${x.pub}`;

/* Three groups of the same size, as the list shows them. */
export const GROUPS = ['Inside the office', 'Routes and the internet', 'Access lists and firewalls'];
export const MISSIONS = [
  // ---------- inside the office
  { id: 'vlan', t: 'Switch port', s: 'One PC is offline after a move', on: LAYOUTS, at: x => x.pc, tests: BOTH,
    harm(net, x, d) { x.pc = d.pick(['PC1', 'PC2']); x.ok = x.pc === 'PC1' ? 'PC2' : 'PC1'; net.links = net.links.filter(l => l.a[0] !== x.pc); connect(net, x.pc, x.sw, 'eth0', x.spare); offline(net, x, x.pc); },
    ticket: x => `${x.pc} was moved to another port of the switch. Since then it has no network. ${x.ok} works.`,
    hint: x => `${x.pc} gave itself a 169.254 address, so no DHCP server heard it. Open ${x.sw}, then Ports, and compare the port of ${x.pc} with the port of ${x.ok}.`,
    how: x => [[x.sw, ...IOS, `interface ${lc(x.spare)}`, `switchport access vlan ${x.users.vlan}`, 'end'], ...renew(x.pc)],
    why: 'The new port was in VLAN 1, where every port of a switch starts. The DHCP request never left that VLAN.',
    exam: 'One user is offline after a move: check the VLAN of the port first.' },
  { id: 'trunk', t: 'Trunk', s: 'PCs reach their gateway, but not the server', on: VLANS, tests: BOTH,
    harm(net, x) { net.devices[x.cut.sw].ports[x.cut.port].allowed = [x.users.vlan]; },
    ticket: x => `Both PCs can ping their gateway, ${x.users.gw}, but not the server. A switch was changed yesterday.`,
    hint: x => `Ping ${x.webIp} from PC1, and follow the packets in VLAN ${x.srv.vlan} from R1 on. Where do they end? On ${x.layout === 'two' ? 'each switch' : x.cut.sw}, type <code>show interfaces trunk</code>.`,
    how: x => [[x.cut.sw, ...IOS, `interface ${lc(x.cut.port)}`, `switchport trunk allowed vlan add ${x.srv.vlan}`, 'end']],
    why: x => `Port ${x.cut.port} of ${x.cut.sw} is a trunk that carried only VLAN ${x.users.vlan}. Everything in VLAN ${x.srv.vlan}, the network of the server, was thrown away there.`,
    exam: '<code>switchport trunk allowed vlan 10</code> replaces the whole list. To keep the others, use <code>add</code>.' },
  { id: 'mask', t: 'Subnet mask', s: 'One PC reaches nothing, not even its neighbor', on: LAYOUTS, at: x => x.pc, tests: BOTH,
    harm(net, x, d) {
      x.pc = d.pick(['PC1', 'PC2']); x.ok = x.pc === 'PC1' ? 'PC2' : 'PC1'; const [lo, hi, p] = x.users.gw.endsWith('.1') ? d.pick([[128, 255, 25], [192, 255, 26]]) : [0, 63, 26]; // never the part with the gateway or the other PC
      x.range = `.${lo} to .${hi}`; x.mask = p === 25 ? '255.255.255.128' : '255.255.255.192'; Object.assign(net.devices[x.pc].nics[0], { dhcp: false, ip: x.users.net + d.num(lo + 10, hi - 10), prefix: p, lease: null });
    },
    ticket: x => `Somebody typed in the address of ${x.pc} by hand. Now it reaches nothing, not even ${x.ok}.`,
    hint: x => `Open the settings of ${x.pc}. Work out which addresses are in its network with this mask. Is the gateway one of them?`,
    how: x => [[x.pc, { say: 'Set the subnet mask to 255.255.255.0', set: { mask: '255.255.255.0' } }]],
    why: x => `With ${x.mask}, the network of ${x.pc} is only ${x.range}. So ${x.ok} and the gateway looked like another network, with no way to get there.`,
    exam: 'The gateway must be inside the network that the address and the mask describe.' },
  { id: 'gateway', t: 'Default gateway', s: 'A server is silent since its settings were typed in', on: LAYOUTS, tests: BOTH,
    harm(net, x, d) { x.bad = x.srv.net + d.pick([x.srv.gw.endsWith('.1') ? 254 : 1, d.num(200, 240)]); net.devices[x.web].nics[0].gw = x.bad; },
    ticket: x => `${x.web} got its address settings by hand today. Since then, no PC reaches it.`,
    hint: x => `Ping ${x.webIp} from PC1, and look at the cable of ${x.web}. The request arrives. What does ${x.web} ask for then?`,
    how: x => [[x.web, { say: `Set the default gateway to ${x.srv.gw}`, set: { gw: x.srv.gw } }]],
    why: x => `${x.web} got every request, but sent its replies to a gateway that does not exist. Its ARP question for ${x.bad} never got an answer.`,
    exam: 'A device with a wrong gateway still reaches its own network. Only traffic to other networks fails.' },
  { id: 'relay', t: 'DHCP', s: 'No PC gets an address this morning', on: LAYOUTS, tests: BOTH,
    harm(net, x) { delete net.devices[x.users.r].ifs[x.users.if].helper; offline(net, x, 'PC1', 'PC2'); },
    ticket: x => `${x.users.r} got a new configuration at the weekend. Today no PC gets an address.`,
    hint: x => `The DHCP server is ${x.dns}, in another network than the PCs. A Discover is a broadcast. What does a router do with a broadcast?`,
    how: x => [[x.users.r, ...IOS, `interface ${lc(x.users.if)}`, `ip helper-address ${x.dnsIp}`, 'end'], ...renew('PC1', 'PC2')],
    why: 'Routers do not pass broadcasts on. The DHCP relay, <code>ip helper-address</code>, was missing, so the server never heard the PCs.',
    exam: 'DHCP server in another network: the router interface of the clients needs a relay.' },
  { id: 'dns', t: 'DNS', s: 'The page opens by address, not by name', on: LAYOUTS, tests: BOTH,
    harm(net, x, d) { const D = net.devices; x.bad = x.srv.net + d.num(51, 59); D[x.dns].svc.pool.dns = x.bad; for (const k of ['PC1', 'PC2']) Object.assign(D[k].nics[0], { dns: [x.bad], lease: { ...D[k].nics[0].lease, dns: x.bad } }); },
    ticket: x => `The page opens with http://${x.webIp}, but not with http://${lc(x.web)}.`,
    hint: x => `An address works and a name does not, so it is DNS. Type <code>ipconfig /all</code> on PC1. Which DNS server does it use, and who told it so? The DNS server here is ${x.dns}.`,
    how: x => [[x.dns, { say: `Set "DNS server to hand out" to ${x.dnsIp}`, set: { pdns: x.dnsIp } }], ...renew('PC1', 'PC2')],
    why: x => `The DHCP server handed out ${x.bad} as the DNS server, and nobody has that address. The PCs kept it until they renewed.`,
    exam: 'A wrong DHCP option reaches every client. Repair it at the server, then renew.' },
  // ---------- routes and the internet
  { id: 'shut', t: 'Router interface', s: 'Nobody reaches the server after maintenance', on: LAYOUTS, tests: BOTH,
    harm(net, x, d) { x.off = d.pick(x.up ? [x.up] : [x.users, x.srv, ...(x.wan ? [{ r: x.wan.a, if: x.wan.aIf }, { r: x.wan.b, if: x.wan.bIf }] : [])]); net.devices[x.off.r].ifs[x.off.if].shut = true; },
    ticket: () => 'Somebody worked on the network last night. Now nobody reaches the server, but PC1 and PC2 still reach each other.',
    hint: x => `What fails for everybody is something they share. ${x.wan ? 'On each router' : 'On R1'}, type <code>show ip interface brief</code> and read the Status column.`,
    how: x => [[x.off.r, ...IOS, `interface ${lc(x.off.if)}`, 'no shutdown', 'end']],
    why: x => `Interface ${x.off.if} of ${x.off.r} was <b>administratively down</b>: somebody typed <code>shutdown</code>.${x.up ? ' Its subinterfaces went down with it, and so did the gateway of both VLANs.' : ' Everything that went through it had no way left.'}`,
    exam: '"Administratively down" is a setting. "Down" alone is a cable, or the other end.' },
  { id: 'web', t: 'Web server', s: 'It answers a ping, but shows no page', on: LAYOUTS, tests: BOTH,
    harm(net, x) { const s = net.devices[x.web]; s.svc.web = false; services(s); },
    ticket: x => `${x.web} answers a ping, but its web page does not open.`,
    hint: x => `A ping proves layers 1 to 3. Try <code>curl http://${lc(x.web)}</code>, then look at the TCP packets: what does the server answer to the SYN?`,
    how: x => [[x.web, { say: 'Turn on Web server', tick: 'web' }]],
    why: 'The server answered the SYN with a reset (RST): it is there, but nothing listens on port 80. The web server was switched off.',
    exam: 'A reset means the port is closed. No answer at all points to a firewall, or to a broken path.' },
  { id: 'route', t: 'Static route', s: 'Two offices cannot reach each other', on: FAR, tests: x => [opens('PC1', x.webIp), opens('PC2', x.webIp)],
    harm(net, x) { const r = x.mid || 'R2'; x.lost = { r, via: x.wan.aIp }; net.devices[r].routes = net.devices[r].routes.filter(y => y.net !== x.users.net + 0); },
    ticket: x => `Two offices were connected today. The PCs should open http://${x.webIp} in the other office, but they get no answer.`,
    hint: x => `Ping ${x.webIp} and follow the packets from cable to cable. The request arrives at ${x.web}, and the reply starts. On which router does it end? Type <code>show ip route</code> there.`,
    how: x => [[x.lost.r, ...IOS, `ip route ${x.users.net}0 255.255.255.0 ${x.lost.via}`, 'end']],
    why: x => `The way to the server was known, but ${x.lost.r} had no route back to ${x.users.net}0. The reply reached ${x.lost.r} and ended there.`,
    exam: 'Every route needs a route back. Check both directions.' },
  { id: 'default', t: 'Default route', s: 'The office works, the internet does not', on: ['stick', 'two', 'legs', 'sites'], inet: true, tests: WEB,
    harm(net, x) { const r = net.devices[x.edge]; r.routes = r.routes.filter(y => y.prefix); },
    ticket: () => 'The office got its internet line today. Everything inside works, but http://www.example.com does not open.',
    hint: x => `Ping 8.8.8.8 from PC1. Who answers, and with which words? Then type <code>show ip route</code> on ${x.edge} and read the line "Gateway of last resort".`,
    how: x => [[x.edge, ...IOS, `ip route 0.0.0.0 0.0.0.0 ${x.gate}`, 'end']],
    why: x => `${x.edge} knew only the networks of the office. Without a default route, it had nowhere to send packets for the internet.`,
    exam: '<code>0.0.0.0 0.0.0.0</code> is the default route. It fits every address, and is used when no better route does.' },
  { id: 'nat', t: 'NAT', s: 'Only the server is online', on: ['stick', 'two', 'legs', 'sites'], inet: true, tests: WEB,
    harm(net, x) { const l = net.devices[x.edge].acls[x.list]; l.rules = l.rules.slice(1); },
    ticket: x => `${x.web} reaches the internet. PC1 and PC2 look up names, but no page of the internet opens.`,
    hint: x => `Ping 8.8.8.8 from PC1, and look at the cable between ${x.edge} and Internet. Which source address does the packet have there? Then type <code>show ip access-lists</code> on ${x.edge}.`,
    how: x => [[x.edge, ...IOS, `ip access-list standard ${x.list}`, `permit ${x.users.net}0 0.0.0.255`, 'end']],
    why: 'The list that says which addresses NAT translates held only the network of the server. The packets of the PCs left with a private source address, and the provider dropped them.',
    exam: 'Private addresses are not routed on the internet. One network online and another not: check what NAT translates.' },
  { id: 'forward', t: 'Port forwarding', s: 'Visitors cannot open the web page', on: ['stick', 'two', 'legs'], inet: true, visitor: true, at: x => x.seen, tests: x => [opens(x.seen, x.pub)],
    harm(net, x) { net.devices[x.edge].natStatic = [forward(x, x.free)]; },
    ticket: x => `The web page of ${x.web} should be open to everybody. From the internet, ${x.seen} tries http://${x.pub} and gets no page. Inside the office, the page works.`,
    hint: x => `Try <code>curl http://${x.pub}</code> on ${x.seen}. Then type <code>show ip nat translations</code> on ${x.edge}. To which inside address does port 80 lead, and is that ${x.web}?`,
    how: x => [[x.edge, ...IOS, `no ip nat inside source static tcp ${x.free} 80 interface ${lc(x.out)} 80`, `ip nat inside source static tcp ${x.webIp} 80 interface ${lc(x.out)} 80`, 'end']],
    why: x => `The port forward sent port 80 to ${x.free}, where no device is. ${x.edge} asked for it with ARP, and nobody answered.`,
    exam: 'Port forwarding is static NAT for one port: the public address and port lead to one private address and port.' },
  // ---------- access lists and firewalls
  { id: 'hidden', t: 'Access list for users', s: 'Names stopped working after a new list', on: ['stick', 'two', 'legs', 'sites'], inet: true, tests: x => [...WEB(), closed('PC1', x.webIp, 22, `PC1 still gets no SSH (port 22) at ${x.web}`)],
    harm(net, x, d) { const r = net.devices[x.users.r]; x.acl = d.pick(['USERS_IN', 'STAFF_IN', 'FROM_USERS']); (r.acls ||= {})[x.acl] = { ext: true, rules: [allow(10, 'tcp any any eq 80'), allow(20, 'icmp any any'), allow(30, 'udp any any eq 67')] }; r.ifs[x.users.if].acl = { in: x.acl }; },
    ticket: x => `${x.users.r} has a new access list for the users: only web pages and ping are allowed. Now http://www.example.com does not open for them. The ban on SSH must stay.`,
    hint: x => `Ping 8.8.8.8, then ping www.example.com. One works. What does a PC need before it can open a page by name? Compare that with <code>show ip access-lists</code> on ${x.users.r}.`,
    how: x => [[x.users.r, ...IOS, `ip access-list extended ${x.acl}`, 'permit udp any any eq 53', 'end']],
    why: 'The list allowed web pages, ping and DHCP, but not DNS. Every access list ends with a hidden <code>deny ip any any</code>, so the lookups were dropped.',
    exam: 'What no rule allows is denied. After "allow only web", remember DNS on port 53.' },
  { id: 'replies', t: 'Access list for visitors', s: 'Since then, no page from outside opens', on: ['stick', 'two', 'legs'], inet: true, visitor: true, tests: x => [...WEB(), opens(x.seen, x.pub), closed(x.seen, x.pub, 22, `${x.seen}, on the internet, still gets no SSH (port 22) at ${x.pub}`)],
    harm(net, x, d) { const r = net.devices[x.edge]; x.acl = d.pick(['OUTSIDE_IN', 'FROM_INTERNET', 'GUARD']); r.acls[x.acl] = { ext: true, rules: [allow(10, `tcp any host ${x.pub} eq 80`)] }; r.ifs[x.out].acl = { in: x.acl }; },
    ticket: x => `An access list now guards the line to the internet: visitors may open the web page of ${x.web}, and nothing else. Since then, nobody in the office gets a page from the internet. The guard must stay.`,
    hint: x => `Ping 8.8.8.8 from PC1, and look at the cable between ${x.edge} and Internet. The answer comes back. Where does it end? An access list judges every packet by itself: which rule lets an answer in?`,
    how: x => [[x.edge, ...IOS, `ip access-list extended ${x.acl}`, 'permit tcp any any established', 'permit udp host 8.8.8.8 eq 53 any', 'end']],
    why: 'The list also dropped the answers to questions from inside. <code>established</code> lets in TCP packets of a running conversation, and the second rule lets in the answers of the DNS server.',
    exam: 'An access list is stateless: allow the replies too. A stateful firewall remembers who asked, and allows them by itself.' },
  { id: 'fworder', t: 'Firewall rule order', s: 'A new rule for visitors changes nothing', on: GUARDED, inet: true, visitor: true, at: x => x.seen, tests: x => [opens(x.seen, x.pub), closed(x.seen, x.pub, 22, NO_SSH(x))],
    harm(net, x, d) { const P = net.devices.FW1.policies, v = P.find(p => p.id === x.pol['Visitors to web page']); x.allow = v.id; x.deny = v.id + 1; v.name = 'New: web page'; P.splice(P.indexOf(v), 0, rule(x.deny, d.pick(['Block visitors', 'Stop the internet', 'Nothing comes in']), x.fw.out, x.fw.dmz, { act: 'deny' })); },
    ticket: x => `A rule was added to the firewall today, so that visitors can open the web page of ${x.web}. From the internet, ${x.seen} still gets nothing at http://${x.pub}. Everything else must stay blocked.`,
    hint: x => `Try <code>curl http://${x.pub}</code> on ${x.seen}. Then open the rules of FW1 and read them from the top, as the firewall does. Which one fits this packet first? The number under its name counts how often a rule was used.`,
    how: x => [['FW1', 'config firewall policy', `move ${x.allow} before ${x.deny}`, 'end']],
    why: 'The rule was right, but a rule above it denied everything from the internet. A firewall takes the first rule that fits, and reads no further.',
    exam: 'Order matters: specific rules go above general ones.' },
  { id: 'fwzone', t: 'Firewall zones', s: 'The rule is there, and it is never used', on: GUARDED, inet: true, visitor: true, at: x => x.seen, tests: x => [opens(x.seen, x.pub)],
    harm(net, x) { x.bad = x.pol['Visitors to web page']; net.devices.FW1.policies.find(p => p.id === x.bad).to = [x.fw.in]; },
    ticket: x => `${x.web} was moved to a network of its own, the DMZ. Since then, ${x.seen} on the internet gets no page at http://${x.pub}. Nobody changed the rules of the firewall.`,
    hint: x => `Open the rules of FW1. The rule for visitors leads from one port to another. Then look at the list Ports beside it: at which port of FW1 is ${x.web} now?`,
    how: x => [['FW1', 'config firewall policy', `edit ${x.bad}`, `set dstintf "${x.fw.dmz}"`, 'end']],
    why: x => `The rule allowed traffic from ${x.fw.out} to ${x.fw.in}, the inside. But ${x.web} is now behind ${x.fw.dmz}, so the rule never fitted, and the hidden last rule denied the visitors.`,
    exam: 'A rule holds from one zone to another. A screened subnet (DMZ) is a zone of its own, between the internet and the inside.' },
  { id: 'fwnat', t: 'Firewall NAT', s: 'The internet is allowed, but no page opens', on: GUARDED, inet: true, tests: WEB,
    harm(net, x) { x.bad = x.pol['Inside to internet']; const r = net.devices.FW1.policies.find(p => p.id === x.bad); r.nat = false; r.name = 'Users to internet'; },
    ticket: () => 'The firewall was replaced last night. PC1 and PC2 cannot open any page of the internet, although a rule allows it.',
    hint: () => 'Ping 8.8.8.8 from PC1, and look at the cable between FW1 and Internet. The packet leaves, so the rule works. Which source address does it have there, and can the internet answer to that address?',
    how: x => [['FW1', 'config firewall policy', `edit ${x.bad}`, 'set nat enable', 'end']],
    why: 'The rule let the packets out, but without NAT. They left with a private source address, and the provider dropped them.',
    exam: 'Allowing traffic and translating it are two things. Traffic from private addresses to the internet needs both.' },
  { id: 'fwopen', t: 'Firewall open too far', s: 'A scan finds SSH open to the internet', on: GUARDED, inet: true, visitor: true, at: x => x.seen, tests: x => [opens(x.seen, x.pub), closed(x.seen, x.pub, 22, NO_SSH(x))],
    harm(net, x) { const f = net.devices.FW1; x.bad = x.pol['Visitors to web page']; const v = f.vips[x.vip]; delete v.port; delete v.toPort; f.policies.find(p => p.id === x.bad).svc = ['ALL']; },
    ticket: x => `A security scan from the internet found SSH (port 22) of ${x.web} open at ${x.pub}. Only the web page should be open to visitors. Close the rest, and keep the page.`,
    hint: () => 'Open the rules of FW1, and find the one that lets visitors in. Which services does it allow, and which one do visitors need?',
    how: x => [['FW1', 'config firewall policy', `edit ${x.bad}`, 'set service "HTTP"', 'end']],
    why: x => `The rule for visitors allowed every service (ALL), and the forward passed every port on. So anybody could try passwords at the SSH port of ${x.web}.`,
    exam: 'Least privilege: a rule names only the source, destination and service that are needed.' },
];

/* A seed for the next time somebody opens this one. avoid: layouts that the reader has just seen, the latest first. */
export function newSeed(id, avoid = []) {
  const all = MISSIONS.find(m => m.id === id).on, left = [avoid, avoid.slice(0, 1)].map(a => all.filter(l => !a.includes(l))).find(l => l.length) || all;
  return `${left[Math.floor(Math.random() * left.length)]}-${Math.floor(Math.random() * 1e9)}`;
}
/* One broken network: the mission with its texts written out for the network of this seed, and that network in `net`. */
export function breakNet(id, seed) {
  const m = MISSIONS.find(q => q.id === id), [layout, n] = seed.split('-'), { net, x } = drawNetwork(layout, +n, m);
  if (m.visitor && !x.fw) net.devices[x.edge].natStatic = [forward(x, x.webIp)];
  makeSim(net).settle(); // every PC has its address before something breaks
  m.harm(net, x, dice(+n + 1)); const say = f => (typeof f === 'function' ? f(x) : f), at = say(m.at) || 'PC1'; net.cable = linkAt(net, at, 'eth0')?.id;
  return { id, seed, net, at, t: m.t, s: m.s, exam: m.exam, tests: m.tests(x), ticket: m.ticket(x), hint: m.hint(x), how: m.how(x), why: say(m.why) };
}
/* Tries the repaired network on a copy, so the reader's packets and tables stay as they are. */
export function tryNet(net, tests) {
  const copy = JSON.parse(JSON.stringify(net)), s = makeSim(copy); s.settle();
  return tests.map(x => ({ t: x.t, pc: x.pc, ok: !!copy.devices[x.pc] && x.ok(s) }));
}
