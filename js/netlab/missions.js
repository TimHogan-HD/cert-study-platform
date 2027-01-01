// The broken networks of the network lab. Each one starts as a network that works, then `harm` breaks one thing in it.
// { id: saved, so never rename one; t: short name; at: the device to open first; ticket: what the user says; hint: where to look;
//   how: steps that repair it, which smoke.js replays through the page: ['SW1', 'command', ...] in a console, or
//   ['SRV1', { say, set: { field: value } | tick: service }] in the settings; why: what it was; exam: what to remember }
// `tests` looks at the result only, so any repair that works counts. Names and sentences are HTML.
import { STARTS, emptyNet, addDevice, connect, services, linkAt } from './model.js';
import { makeSim } from './sim.js';

const office = () => { const net = STARTS[0].make(); makeSim(net).settle(); return net; }; // every PC has its address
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

const opens = (k, host) => ({ t: `${k} opens http://${host}`, pc: k, ok: s => { const a = s.resolve(k, host).answers?.filter(x => x.type === 'A').pop()?.data; return !!a && /Welcome/.test(s.tcp(k, a, 80, { http: { host, ua: 'curl' } }).page || ''); } });
const BOTH = [opens('PC1', 'srv1'), opens('PC2', 'srv1')];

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
];
export function breakNet(m) { const net = (m.make || office)(); m.harm(net); net.cable = linkAt(net, m.at, 'eth0')?.id; return net; }
/* Tries the repaired network on a copy, so the reader's packets and tables stay as they are. */
export function tryNet(net, m) {
  const copy = JSON.parse(JSON.stringify(net)), s = makeSim(copy); s.settle();
  return m.tests.map(x => ({ t: x.t, pc: x.pc, ok: !!copy.devices[x.pc] && x.ok(s) }));
}
