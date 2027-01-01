// The networks of the network lab: what a new device is like out of the box, cables, and the networks to start from.
// Devices have the shape of js/net/model.js, so the same consoles run on them. Saved as JSON in the reader's browser.
import { ip2n, n2ip, pmask } from '../net/ip.js';

export const DOMAIN = 'lab.example';
export const KINDS = {
  pc: { name: 'PC', stem: 'PC', kind: 'win', os: 'Windows 11' },
  server: { name: 'Server', stem: 'SRV', kind: 'linux', os: 'Ubuntu' },
  switch: { name: 'Switch', stem: 'SW', kind: 'ios-sw', os: 'Catalyst 9200' },
  router: { name: 'Router', stem: 'R', kind: 'ios-rtr', os: 'ISR 4331' },
  internet: { name: 'Internet', only: 'Internet', kind: 'inet', os: 'your provider, and the sites behind it' },
};
/* The internet of the lab: the sites that answer, and the provider's router between them and every customer line.
   ms: how long a round trip takes. Only 8.8.8.8 and 1.1.1.1 are real; the names and other addresses are set aside for examples. */
export const TRANSIT = '198.51.100.1';
const web = (name, title, ms) => ({ name, ms, kind: 'linux', listen: [[80]], http: { server: 'nginx', title } });
export const SITES = {
  '8.8.8.8': { name: 'dns.google', ms: 14, kind: 'linux', listen: [[53]], svc: { dns: true } },
  '1.1.1.1': { name: 'one.one.one.one', ms: 11, kind: 'linux', listen: [[53]], svc: { dns: true } },
  '198.51.100.80': web('www.example.com', 'Example website', 22),
  '192.0.2.44': web('shop.example.net', 'Example shop', 31),
  [TRANSIT]: { name: 'core1.provider.example', ms: 8, kind: 'linux', listen: [] },
};
export const LINES = 4;
/* What a customer line comes with: 8 public addresses, of which the provider's router has the first. A device that asks with
   DHCP gets one of the last four, so `you` is free for a router that is set up by hand. */
export const lineOf = n => { const at = ip2n('203.0.113.0') + (n - 1) * 8, a = k => n2ip(at + k); return { net: a(0), prefix: 29, gw: a(1), you: a(2), from: a(3), to: a(6), dns: '8.8.8.8' }; };
export const kindOf = d => Object.keys(KINDS).find(k => KINDS[k].kind === d.kind);
export const MAX = 14;
const PORTS = 12;

export const emptyNet = () => ({ v: 1, n: 0, domain: DOMAIN, devices: {}, links: [], zones: {}, dhcpScopes: [], inet: { hosts: {}, names: {}, mx: {}, path: [] } });
const h2 = n => n.toString(16).padStart(2, '0');

/* Adds a device the way it comes out of its box: a PC asks for an address, a server has none, a switch has every port in
   VLAN 1, and a router's interfaces are shut down. Returns its name. */
export function addDevice(net, kind, x = .5, y = .5) {
  const K = KINDS[kind]; let i = 1; while (net.devices[K.stem + i]) i++;
  const label = K.only || K.stem + i, m = ++net.n, tail = [h2(0x10 + m), h2((m * 37) & 255)], d = { kind: K.kind, label, hostname: label, x, y };
  const nic = { id: 'eth0', dhcp: false, ip: null, prefix: 0, gw: null, dns: [], suffix: DOMAIN, up: true, disconnected: true, duplex: 'Full', mtu: 1500 };
  if (kind === 'pc') Object.assign(d, { os: 'Windows 11 Pro', user: `${label.toLowerCase()}\\student`, hosts: {}, dnsCache: {}, arp: {}, fw: { icmp: true, allow: [135, 445] }, services: [['Dhcp', 'DHCP Client', 'Running'], ['Dnscache', 'DNS Client', 'Running']],
    listen: [[135, 'svchost', 1168], [445, 'System', 4]], udpListen: [[68, 'svchost', 1520]], conns: [],
    nics: [{ ...nic, name: 'Ethernet', desc: 'Intel(R) Ethernet Connection (17) I219-LM', mac: `A4-BB-6D-5E-${tail.join('-').toUpperCase()}`, dhcp: true, ifIndex: 12, speed: '1 Gbps' }] });
  if (kind === 'server') Object.assign(d, { os: 'Ubuntu 24.04 LTS', user: 'netadmin', hosts: { localhost: '127.0.0.1' }, dnsCache: {}, arp: {}, fw: { icmp: true, allow: [22, 53, 80] },
    svc: { web: true, dns: false, dhcp: false, pool: null }, listen: [], udpListen: [], conns: [], http: { server: 'nginx/1.24.0 (Ubuntu)', title: `Welcome to ${label}` },
    nics: [{ ...nic, name: 'ens18', mac: `bc:24:11:7c:${tail.join(':')}`, ifIndex: 2, speed: '1000Mb/s' }] });
  if (kind === 'switch') Object.assign(d, { model: 'C9200L-24P-4G', ios: '17.9.5', mac: `70b3.17ff.${tail.join('')}`, arp: {}, vlans: { 1: 'default' }, svi: {}, defaultGw: null,
    ports: Object.fromEntries(Array.from({ length: PORTS }, (_, p) => [`Gi1/0/${p + 1}`, { mode: 'access', vlan: 1 }])) });
  if (kind === 'router') Object.assign(d, { model: 'ISR4331', ios: '17.9.4a', arp: {}, routes: [], nat: false,
    ifs: Object.fromEntries([0, 1, 2].map(p => [`Gi0/${p}`, { phys: true, ip: null, shut: true, mac: `7c21.0e${h2(0x40 + m)}.${tail[1]}0${p}` }])) });
  if (kind === 'internet') Object.assign(d, { arp: {}, ifs: Object.fromEntries(Array.from({ length: LINES }, (_, p) => [`Line ${p + 1}`, { phys: true, ip: lineOf(p + 1).gw, prefix: 29, shut: false, mac: `00:1b:2a:${tail.join(':')}:0${p + 1}` }])) });
  net.devices[label] = d; services(d);
  return label;
}
/* What a server listens on follows from the services that are switched on. */
export function services(d) {
  if (!d.svc) return;
  d.listen = [[22, 'sshd', 812], ...(d.svc.web ? [[80, 'nginx', 940]] : []), ...(d.svc.dns ? [[53, 'named', 655]] : [])];
  d.udpListen = [...(d.svc.dns ? [[53, 'named', 655]] : []), ...(d.svc.dhcp ? [[67, 'dhcpd', 702]] : [])];
}
/* The pool of a DHCP server: 100 addresses of the network that the gateway is in. */
export const poolFor = (gw, prefix, dns) => { const n = (ip2n(gw) & pmask(prefix)) >>> 0; return { net: n2ip(n), prefix, from: n2ip(n + 100), to: n2ip(n + 199), gw, dns: dns || '' }; };

export const portsOf = d => (d.nics ? ['eth0'] : d.ports ? Object.keys(d.ports) : Object.keys(d.ifs).filter(n => d.ifs[n].phys));
export const portName = (d, p) => (d.nics ? d.nics[0].name : p);
export const linkAt = (net, dev, port) => net.links.find(l => (l.a[0] === dev && l.a[1] === port) || (l.b[0] === dev && l.b[1] === port));
export const freePort = (net, dev) => portsOf(net.devices[dev]).find(p => !linkAt(net, dev, p));
export function connect(net, a, b, pa = freePort(net, a), pb = freePort(net, b)) {
  if (a === b || !pa || !pb) return null;
  const l = { id: `c${++net.n}`, a: [a, pa], b: [b, pb] }; net.links.push(l); return l;
}
export function removeDevice(net, dev) { delete net.devices[dev]; net.links = net.links.filter(l => l.a[0] !== dev && l.b[0] !== dev); }

/* A small office that works: two user PCs in VLAN 10, a server in VLAN 20, and one router between them over a trunk. */
function office() {
  const net = emptyNet();
  addDevice(net, 'router', .5, .11); addDevice(net, 'switch', .5, .5); addDevice(net, 'pc', .15, .86); addDevice(net, 'pc', .5, .86); addDevice(net, 'server', .85, .86);
  const { R1, SW1, SRV1 } = net.devices;
  connect(net, 'PC1', 'SW1', 'eth0', 'Gi1/0/1'); connect(net, 'PC2', 'SW1', 'eth0', 'Gi1/0/2'); connect(net, 'SRV1', 'SW1', 'eth0', 'Gi1/0/5'); connect(net, 'SW1', 'R1', 'Gi1/0/12', 'Gi0/0');
  SW1.vlans[10] = 'USERS'; SW1.vlans[20] = 'SERVERS';
  for (const p of [1, 2, 3, 4]) SW1.ports[`Gi1/0/${p}`].vlan = 10;
  for (const p of [5, 6]) SW1.ports[`Gi1/0/${p}`].vlan = 20;
  Object.assign(SW1.ports['Gi1/0/12'], { mode: 'trunk', allowed: [10, 20], native: 1, desc: 'Uplink to R1' }); delete SW1.ports['Gi1/0/12'].vlan;
  Object.assign(R1.ifs['Gi0/0'], { shut: false, desc: 'Trunk to SW1' });
  R1.ifs = { 'Gi0/0': R1.ifs['Gi0/0'], 'Gi0/0.10': { parent: 'Gi0/0', dot1q: 10, ip: '192.168.10.1', prefix: 24, helper: '192.168.20.10', desc: 'USERS' }, 'Gi0/0.20': { parent: 'Gi0/0', dot1q: 20, ip: '192.168.20.1', prefix: 24, desc: 'SERVERS' }, 'Gi0/1': R1.ifs['Gi0/1'], 'Gi0/2': R1.ifs['Gi0/2'] };
  Object.assign(SRV1.nics[0], { ip: '192.168.20.10', prefix: 24, gw: '192.168.20.1', dns: ['192.168.20.10'] });
  Object.assign(SRV1.svc, { dns: true, dhcp: true, pool: poolFor('192.168.10.1', 24, '192.168.20.10') }); services(SRV1);
  return net;
}
/* The same office with a provider: R1 has a public address, a default route, and NAT for both VLANs. */
function online() {
  const net = office(), { R1 } = net.devices; R1.x = .22; addDevice(net, 'internet', .8, .11); connect(net, 'R1', 'Internet', 'Gi0/1', 'Line 1');
  Object.assign(R1.ifs['Gi0/1'], { ip: lineOf(1).you, prefix: 29, shut: false, nat: 'outside', desc: 'To the provider' }); R1.ifs['Gi0/0.10'].nat = R1.ifs['Gi0/0.20'].nat = 'inside';
  R1.routes.push({ net: '0.0.0.0', prefix: 0, via: lineOf(1).gw }); R1.nameServer = '192.168.20.10';
  R1.acls = { NAT_INSIDE: { rules: [{ seq: 10, act: 'permit', src: { ip: '192.168.0.0', wild: '0.0.255.255' } }] } };
  R1.natRules = [{ list: 'NAT_INSIDE', if: 'Gi0/1' }];
  return net;
}
export const STARTS = [
  { id: 'office', t: 'Small office', d: 'Two VLANs, a router and a server, all working', make: office },
  { id: 'online', t: 'Office with internet', d: 'The small office, with NAT and a line to the internet', make: online },
  { id: 'empty', t: 'Empty', d: 'Build your own from nothing', make: emptyNet },
];
