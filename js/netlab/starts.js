// The networks that a reader can start from in the network lab, and the random one.
import { emptyNet, addDevice, connect, services, poolFor, lineOf } from './model.js';
import { LAYOUTS, GUARDED, drawNetwork, rule } from './layouts.js';
import { WIFI, drawWifi } from './wifilabs.js';

/* A small office that works: two user PCs in VLAN 10, a server in VLAN 20, and one router between them over a trunk. */
function office() {
  const net = emptyNet();
  addDevice(net, 'router', .5, .11); addDevice(net, 'switch', .5, .5); addDevice(net, 'pc', .15, .92); addDevice(net, 'pc', .5, .92); addDevice(net, 'server', .85, .92);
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
/* The office behind a firewall: R1 and the users inside, and the web server for everybody in a network of its own (DMZ). */
function guarded() {
  const net = office(), { R1, SW1, SRV1 } = net.devices; Object.assign(R1, { x: .14, y: .1 }); Object.assign(SW1, { x: .32 });
  addDevice(net, 'firewall', .5, .1); addDevice(net, 'internet', .86, .1); addDevice(net, 'server', .86, .5); const { FW1, SRV2 } = net.devices;
  connect(net, 'FW1', 'Internet', 'port1', 'Line 1'); connect(net, 'FW1', 'R1', 'port2', 'Gi0/1'); connect(net, 'FW1', 'SRV2', 'port3', 'eth0');
  const L = lineOf(1), set = (p, ip, prefix, role) => Object.assign(FW1.ifs[p], { ip, prefix, role }); set('port1', L.you, 29, 'wan'); set('port2', '10.0.0.1', 30, 'lan'); set('port3', '192.168.30.1', 24, 'dmz');
  Object.assign(R1.ifs['Gi0/1'], { ip: '10.0.0.2', prefix: 30, shut: false, desc: 'To FW1' }); R1.routes.push({ net: '0.0.0.0', prefix: 0, via: '10.0.0.1' }); R1.nameServer = FW1.nameServer = '192.168.20.10';
  FW1.routes.push({ net: '0.0.0.0', prefix: 0, via: L.gw }, { net: '192.168.10.0', prefix: 24, via: '10.0.0.2' }, { net: '192.168.20.0', prefix: 24, via: '10.0.0.2' });
  FW1.vips.Web_page = { if: 'port1', ext: L.you, to: '192.168.30.10', port: 80, toPort: 80 };
  FW1.policies.push(rule(1, 'Inside to internet', 'port2', 'port1', { nat: true }), rule(2, 'Inside to web server', 'port2', 'port3', { svc: ['HTTP', 'PING'] }), rule(3, 'Visitors to web page', 'port1', 'port3', { dst: ['Web_page'], svc: ['HTTP'] }));
  Object.assign(SRV2.nics[0], { ip: '192.168.30.10', prefix: 24, gw: '192.168.30.1', dns: ['192.168.20.10'] }); SRV1.svc.web = false; services(SRV1);
  return net;
}
/* Two offices with a line between their routers. Each router has a static route to the network of the other office. */
function offices() {
  const net = emptyNet(), P = { R1: [.2, .1], R2: [.8, .1], SW1: [.2, .5], SW2: [.8, .5], PC1: [.1, .9], PC2: [.34, .9], PC3: [.66, .9], SRV1: [.9, .9] };
  for (const [k, kind] of [['R1', 'router'], ['R2', 'router'], ['SW1', 'switch'], ['SW2', 'switch'], ['PC1', 'pc'], ['PC2', 'pc'], ['PC3', 'pc'], ['SRV1', 'server']]) addDevice(net, kind, ...P[k]);
  const { R1, R2, SRV1 } = net.devices;
  connect(net, 'PC1', 'SW1', 'eth0', 'Gi1/0/1'); connect(net, 'PC2', 'SW1', 'eth0', 'Gi1/0/2'); connect(net, 'PC3', 'SW2', 'eth0', 'Gi1/0/1'); connect(net, 'SRV1', 'SW2', 'eth0', 'Gi1/0/5');
  connect(net, 'SW1', 'R1', 'Gi1/0/12', 'Gi0/0'); connect(net, 'SW2', 'R2', 'Gi1/0/12', 'Gi0/0'); connect(net, 'R1', 'R2', 'Gi0/1', 'Gi0/1');
  for (const [r, n, far, way] of [[R1, 1, 2, '10.0.0.2'], [R2, 2, 1, '10.0.0.1']]) {
    Object.assign(r.ifs['Gi0/0'], { ip: `10.${n}.0.1`, prefix: 24, shut: false, desc: `Office ${n}`, ...(n === 1 ? { helper: '10.2.0.10' } : {}) }); Object.assign(r.ifs['Gi0/1'], { ip: `10.0.0.${n}`, prefix: 30, shut: false, desc: `To office ${far}` });
    r.routes.push({ net: `10.${far}.0.0`, prefix: 24, via: way }); r.nameServer = '10.2.0.10';
  }
  Object.assign(SRV1.nics[0], { ip: '10.2.0.10', prefix: 24, gw: '10.2.0.1', dns: ['10.2.0.10'] }); Object.assign(SRV1.svc, { dns: true, dhcp: true, pool: poolFor('10.1.0.1', 24, '10.2.0.10') }); services(SRV1);
  Object.assign(net.devices.PC3.nics[0], { dhcp: false, ip: '10.2.0.50', prefix: 24, gw: '10.2.0.1', dns: ['10.2.0.10'] });
  return net;
}
/* Three switches in a ring, so that spanning tree has a loop to block. */
function ring() {
  const net = emptyNet(); for (const [kind, x, y] of [['switch', .5, .14], ['switch', .2, .5], ['switch', .8, .5], ['pc', .2, .88], ['pc', .8, .88]]) addDevice(net, kind, x, y);
  for (const [a, b, p, q] of [['SW1', 'SW2', 11, 11], ['SW1', 'SW3', 12, 11], ['SW2', 'SW3', 12, 12]]) connect(net, a, b, `Gi1/0/${p}`, `Gi1/0/${q}`);
  connect(net, 'PC1', 'SW2', 'eth0', 'Gi1/0/1'); connect(net, 'PC2', 'SW3', 'eth0', 'Gi1/0/1');
  for (const n of [1, 2]) Object.assign(net.devices[`PC${n}`].nics[0], { dhcp: false, ip: `192.168.1.${n}0`, prefix: 24 });
  return net;
}
/* Another network each time: its layout, addresses, VLANs and ports. Everything in it works. */
export function randomNet(seed = Math.floor(Math.random() * 1e9)) {
  const all = [...LAYOUTS.flatMap(l => (l === 'chain' ? [[l]] : [[l], [l, { inet: true }]])), ...GUARDED.map(l => [l, { inet: true, visitor: true }]), ...WIFI.flatMap(l => [[l], [l, { inet: true, guest: true }]])], [l, o] = all[seed % all.length]; return (WIFI.includes(l) ? drawWifi : drawNetwork)(l, seed, o).net;
}
export const STARTS = [
  { id: 'office', t: 'Small office', d: 'Two VLANs, a router and a server', make: office },
  { id: 'online', t: 'Office with internet', d: 'The small office with NAT and a line to the internet', make: online },
  { id: 'guarded', t: 'Office with firewall', d: 'A firewall, the users inside, and a web server in a DMZ', make: guarded },
  { id: 'offices', t: 'Two offices', d: 'Two routers with static routes to each other', make: offices },
  { id: 'ring', t: 'Ring of switches', d: 'Spanning tree blocks one cable to stop a loop', make: ring },
  { id: 'wifi', t: 'Office with Wi-Fi', d: 'One access point and two laptops. Drag a laptop to see its signal change', make: () => drawWifi('cell', 4).net },
  { id: 'roam', t: 'Two access points', d: 'A laptop that you move changes to the stronger one', make: () => drawWifi('cells', 9).net },
  { id: 'guest', t: 'Guest Wi-Fi', d: 'Two Wi-Fi networks, each in its own VLAN, and the internet', make: () => drawWifi('floors', 5, { inet: true, guest: true }).net },
  { id: 'empty', t: 'Empty', d: 'Build your own from nothing', make: emptyNet },
];
