// Draws an office network that works, different for every seed: how it is laid out, its addresses, VLANs, ports and gateways.
// The broken networks (missions.js) start from one of these, so a reader has to look at each network instead of remembering it.
// The same seed always gives the same network, so a test can repeat what a reader saw.
import { emptyNet, addDevice, connect, services, poolFor, lineOf } from './model.js';

/* stick: every VLAN on one switch, the router on a trunk. two: users and servers on two switches, and the router on either one.
   legs: a switch on each side of the router. sites: two offices, each with its router. chain: the same, with a router between. */
export const LAYOUTS = ['stick', 'two', 'legs', 'sites', 'chain'];
/* With a firewall at the internet, and the web server of x.web in a network of its own (DMZ). dmz: a router and VLANs behind the
   firewall. edge: the firewall is the only router. Both always have the internet. */
export const GUARDED = ['dmz', 'edge'];
/* A policy of a firewall. o: what differs from "everything between these two ports is allowed" */
export const rule = (id, name, from, to, o) => ({ id, name, from: [from], to: [to], src: ['all'], dst: ['all'], svc: ['ALL'], act: 'accept', ...o });

/* Random numbers that a seed repeats (mulberry32). */
export function dice(seed) {
  let a = seed >>> 0; const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const num = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick = l => l[num(0, l.length - 1)];
  const some = (l, n) => { const left = [...l]; return Array.from({ length: n }, () => left.splice(num(0, left.length - 1), 1)[0]); };
  return { num, pick, some, coin: () => next() < .5 };
}

/* Returns { net, x }. x says what is where, for the texts and the repairs:
     users, srv: { net: '10.4.7.', gw, vlan, r: its router, if: that router's interface }
     web, dns: the servers with the web page and with DNS and DHCP (often the same one), webIp, dnsIp
     sw: the switch of the PCs, port: { PC1, PC2 }, spare: a free port of sw in VLAN 1
     cut: the trunk port where the server VLAN can be lost, wan: { a, b, aIf, bIf, aIp, bIp } between two sites, mid: the router between
     fw: { in, dmz, out, srv: its ports }, hole: { net, gw }: the DMZ, in a guarded layout, where web is always SRV2
     edge, out, pub, gate: the router at the internet, its interface, its public address, the provider's; seen: a PC on the internet */
export function drawNetwork(layout, seed, { inet, visitor } = {}) {
  if (GUARDED.includes(layout)) return drawGuarded(layout, seed, visitor);
  const d = dice(seed), net = emptyNet(), D = net.devices, far = layout === 'sites' || layout === 'chain', split = !inet && !far && layout !== 'stick' && d.coin();
  // ---------- addresses ----------
  const fam = d.pick(['192.168.', `10.${d.num(1, 200)}.`, `172.${d.num(16, 30)}.`]), [n1, n2] = d.some(Array.from({ length: 60 }, (_, i) => i + 2), 2), last = d.pick(['1', '1', '254']);
  const [v1, v2] = d.some([10, 15, 20, 25, 30, 40, 50, 60, 70, 80], 2), wan = fam.startsWith('10.') ? `172.31.${d.num(1, 200)}.` : `10.255.${d.num(1, 200)}.`;
  const users = { net: `${fam}${n1}.`, gw: `${fam}${n1}.${last}`, vlan: v1 }, srv = { net: `${fam}${n2}.`, gw: `${fam}${n2}.${last}`, vlan: v2 }, [h1, h2] = d.some(Array.from({ length: 40 }, (_, i) => i + 10), 2);
  const x = { layout, users, srv, web: 'SRV1', dns: split ? 'SRV2' : 'SRV1', port: {} };
  x.webIp = srv.net + h1; x.dnsIp = split ? srv.net + h2 : x.webIp; x.free = srv.net + d.num(60, 99);

  // ---------- devices, each in a place where its cables have room, also on a phone ----------
  const P = {
    stick: { R1: inet ? [.14, .1] : [.5, .1], SW1: [.5, .5], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], net: [.86, .1], seen: [.86, .5] },
    two: { SW1: [.2, .52], SW2: [.8, .52], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], SRV2: [.5, .27], seen: [.5, .3] },
    legs: { R1: inet ? [.5, .37] : [.5, .14], SW1: [.16, .6], SW2: [.84, .6], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], SRV2: [.84, .25], net: [.5, .1], seen: [.86, .28] },
    sites: { R1: [.2, .32], R2: [.8, .32], SW1: [.2, .62], SW2: [.8, .62], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], net: [.5, .1] },
  }[far ? 'sites' : layout];
  const side = d.coin() ? 1 : 2; // two switches: which one the router is on
  if (layout === 'two') { P.R1 = side === 1 ? [.2, .1] : [.8, .1]; P.net = side === 1 ? [.8, .1] : [.2, .1]; }
  if (layout === 'chain') P.R3 = [.5, .1];
  const flip = d.coin(), add = (kind, k) => { const [a, b] = P[k]; return addDevice(net, kind, flip ? 1 - a : a, b); };
  for (const k of Object.keys(P).filter(k => /^R\d/.test(k)).sort()) add('router', k);
  add('switch', 'SW1'); if (layout !== 'stick') add('switch', 'SW2'); add('pc', 'PC1'); add('pc', 'PC2'); add('server', 'SRV1'); if (split) add('server', 'SRV2'); if (inet) add('internet', 'net');
  if (visitor) { add('pc', 'seen'); x.seen = 'PC3'; }

  // ---------- cables, VLANs and interfaces ----------
  const ports = Object.fromEntries(Object.keys(D).filter(k => D[k].ports).map(k => [k, d.some([1, 2, 3, 4, 5, 6, 7, 8], 8).map(n => `Gi1/0/${n}`)])), ups = Object.fromEntries(Object.keys(ports).map(k => [k, d.some([9, 10, 11, 12], 4).map(n => `Gi1/0/${n}`)]));
  const vlan = (k, n, name) => { D[k].vlans[n] = name; }, access = (k, v) => { const p = ports[k].pop(); D[k].ports[p].vlan = v; return p; };
  const trunk = (k, desc) => { const p = ups[k].pop(); D[k].ports[p] = { mode: 'trunk', allowed: [v1, v2].sort((a, b) => a - b), native: 1, desc }; return p; };
  const phys = Object.fromEntries(Object.keys(D).filter(k => D[k].routes).map(k => [k, d.some(['Gi0/0', 'Gi0/1', 'Gi0/2'], 3)]));
  const leg = (r, more) => { const p = phys[r].pop(); Object.assign(D[r].ifs[p], { shut: false, ...more }); return p; }, lan = (r, i, N, desc) => { Object.assign(D[r].ifs[i] ||= {}, { ip: N.gw, prefix: 24, desc }); Object.assign(N, { r, if: i }); };
  const names = [['USERS', 'SERVERS'], ['STAFF', 'SERVERS'], ['OFFICE', 'DATACENTER'], ['CLIENTS', 'SERVICES']], [nu, ns] = d.pick(names), home = { users: 'SW1', srv: layout === 'stick' ? 'SW1' : 'SW2' };
  if (layout === 'stick' || layout === 'two') {
    for (const k of Object.keys(ports)) { vlan(k, v1, nu); vlan(k, v2, ns); }
    const k = layout === 'stick' ? 'SW1' : `SW${side}`, p = trunk(k, 'Uplink to R1'), r = leg('R1', { desc: `Trunk to ${k}` }); connect(net, k, 'R1', p, r);
    for (const [N, v, t] of [[users, v1, nu], [srv, v2, ns]]) { D.R1.ifs[`${r}.${v}`] = { parent: r, dot1q: v }; lan('R1', `${r}.${v}`, N, t); }
    x.cut = { sw: k, port: p }; x.up = { r: 'R1', if: r };
    if (layout === 'two') { const a = trunk('SW1', 'To SW2'), b = trunk('SW2', 'To SW1'); connect(net, 'SW1', 'SW2', a, b); if (side === 1 && d.coin()) x.cut = d.pick([{ sw: 'SW1', port: a }, { sw: 'SW2', port: b }]); }
  } else {
    vlan('SW1', v1, nu); vlan('SW2', v2, ns); const s = far ? 'R2' : 'R1';
    for (const [k, r, N, v, t] of [['SW1', 'R1', users, v1, nu], ['SW2', s, srv, v2, ns]]) { const i = leg(r); connect(net, k, r, access(k, v), i); lan(r, i, N, t); }
    if (far) {
      const [a, b] = ['R1', 'R2'], join = (p, q, n) => { const i = leg(p, { ip: wan + (n + 1), prefix: 30, desc: `To ${q}` }), j = leg(q, { ip: wan + (n + 2), prefix: 30, desc: `To ${p}` }); connect(net, p, q, i, j); return { a: p, b: q, aIf: i, bIf: j, aIp: wan + (n + 1), bIp: wan + (n + 2) }; };
      if (layout === 'chain') {
        const l = join(a, 'R3', 0), m = join('R3', b, 4); x.wan = l; x.wan2 = m; x.mid = 'R3';
        D.R1.routes.push({ net: srv.net + 0, prefix: 24, via: l.bIp }); D.R3.routes.push({ net: srv.net + 0, prefix: 24, via: m.bIp }, { net: users.net + 0, prefix: 24, via: l.aIp }); D.R2.routes.push({ net: users.net + 0, prefix: 24, via: m.aIp });
      } else { x.wan = join(a, b, 0); D.R1.routes.push({ net: srv.net + 0, prefix: 24, via: x.wan.bIp }); D.R2.routes.push({ net: users.net + 0, prefix: 24, via: x.wan.aIp }); }
    }
  }
  for (const [k, i, v] of d.some([['PC1', 'SW1', v1], ['PC2', 'SW1', v1], ['SRV1', home.srv, v2], ...(split ? [['SRV2', home.srv, v2]] : [])], split ? 4 : 3)) { const p = access(i, v); connect(net, k, i, 'eth0', p); x.port[k] = p; }
  x.sw = 'SW1'; x.spare = ports.SW1.pop(); if (ports.SW1.length > 1) access('SW1', v1); // one port is prepared for the next PC

  // ---------- servers ----------
  for (const k of ['SRV1', 'SRV2']) if (D[k]) { Object.assign(D[k].nics[0], { ip: k === x.web ? x.webIp : x.dnsIp, prefix: 24, gw: srv.gw, dns: [x.dnsIp] }); D[k].svc.web = k === x.web; if (k === x.dns) Object.assign(D[k].svc, { dns: true, dhcp: true, pool: poolFor(users.gw, 24, x.dnsIp) }); services(D[k]); }
  D[users.r].ifs[users.if].helper = x.dnsIp; for (const r of Object.keys(phys)) D[r].nameServer = x.dnsIp;

  // ---------- the internet ----------
  if (inet) {
    const [l1, l2] = d.some([1, 2, 3, 4], 2), L = lineOf(l1); x.edge = far ? d.pick(['R1', 'R2']) : 'R1'; x.pub = L.you; x.gate = L.gw;
    x.out = leg(x.edge, { ip: L.you, prefix: 29, nat: 'outside', desc: 'To the provider' }); connect(net, x.edge, 'Internet', x.out, `Line ${l1}`);
    const E = D[x.edge], name = d.pick(['NAT_INSIDE', 'TO_INTERNET', 'PRIVATE']); x.list = name;
    for (const i of Object.values(E.ifs)) if (i.ip && i.nat !== 'outside') i.nat = 'inside';
    E.routes.push({ net: '0.0.0.0', prefix: 0, via: L.gw }); if (far) { const o = x.edge === 'R1' ? 'R2' : 'R1'; D[o].routes = [{ net: '0.0.0.0', prefix: 0, via: o === 'R1' ? x.wan.bIp : x.wan.aIp }]; }
    E.acls = { [name]: { rules: [users, srv].map((N, i) => ({ seq: 10 + i * 10, act: 'permit', src: { ip: N.net + 0, wild: '0.0.0.255' } })) } }; E.natRules = [{ list: name, if: x.out }];
    if (visitor) connect(net, 'PC3', 'Internet', 'eth0', `Line ${l2}`);
  }
  for (const r of Object.keys(phys)) D[r].ifs = Object.fromEntries(Object.entries(D[r].ifs).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })));
  return { net, x };
}

function drawGuarded(layout, seed, visitor) {
  const d = dice(seed), net = emptyNet(), D = net.devices, edge = layout === 'edge', name = d.pick(['Web_page', 'Public_web', 'Website']);
  const fam = d.pick(['192.168.', `10.${d.num(1, 200)}.`, `172.${d.num(16, 30)}.`]), [n1, n2, n3] = d.some(Array.from({ length: 60 }, (_, i) => i + 2), 3), last = d.pick(['1', '1', '254']), [v1, v2] = d.some([10, 15, 20, 25, 30, 40, 50, 60, 70, 80], 2);
  const [users, srv, hole] = [n1, n2, n3].map(n => ({ net: `${fam}${n}.`, gw: `${fam}${n}.${last}` })), link = fam.startsWith('10.') ? `172.31.${d.num(1, 200)}.` : `10.255.${d.num(1, 200)}.`, [h1, h2] = d.some(Array.from({ length: 40 }, (_, i) => i + 10), 2);
  const [l1, l2] = d.some([1, 2, 3, 4], 2), L = lineOf(l1), x = { layout, users, srv, hole, web: 'SRV2', dns: 'SRV1', webIp: hole.net + h1, dnsIp: srv.net + h2, pub: L.you, gate: L.gw, edge: 'FW1', vip: name, port: {} };
  const P = edge ? { FW1: [.5, .5], SW1: [.14, .5], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], SRV2: [.86, .5], net: [.5, .1], seen: [.86, .1] }
    : { R1: [.14, .1], FW1: [.5, .1], SW1: [.14, .5], PC1: [.14, .9], PC2: [.5, .9], SRV1: [.86, .9], SRV2: [.5, .48], net: [.86, .1], seen: [.86, .48] };
  const flip = d.coin(), add = (kind, k) => { const [a, b] = P[k]; return addDevice(net, kind, flip ? 1 - a : a, b); };
  if (!edge) add('router', 'R1'); add('firewall', 'FW1'); add('switch', 'SW1'); add('pc', 'PC1'); add('pc', 'PC2'); add('server', 'SRV1'); add('server', 'SRV2'); add('internet', 'net'); if (visitor) { add('pc', 'seen'); x.seen = 'PC3'; }
  const { FW1, SW1, R1 } = D, [out, pin, dmz, psrv] = d.some([1, 2, 3, 4], 4).map(n => `port${n}`), ports = d.some([1, 2, 3, 4, 5, 6, 7, 8], 8).map(n => `Gi1/0/${n}`), up = `Gi1/0/${d.num(9, 12)}`;
  for (const i of Object.values(FW1.ifs)) delete i.role; const face = (p, ip, prefix, role, more) => Object.assign(FW1.ifs[p], { ip, prefix, role, ...more }); x.fw = { in: pin, dmz, out, srv: edge ? psrv : pin }; x.out = out;
  face(out, L.you, 29, 'wan'); face(dmz, hole.gw, 24, 'dmz'); SW1.vlans[v1] = 'USERS'; Object.assign(users, { vlan: v1 }); Object.assign(srv, { vlan: v2 });
  const host = (k, v) => { const p = ports.pop(); SW1.ports[p].vlan = v; connect(net, k, 'SW1', 'eth0', p); x.port[k] = p; }; host('PC1', v1); host('PC2', v1); x.sw = 'SW1'; x.spare = ports.pop(); SW1.ports[ports.pop()].vlan = v1;
  connect(net, 'FW1', 'Internet', out, `Line ${l1}`); connect(net, 'FW1', 'SRV2', dmz, 'eth0');
  if (edge) {
    SW1.ports[up].vlan = v1; connect(net, 'SW1', 'FW1', up, pin); connect(net, 'FW1', 'SRV1', psrv, 'eth0'); face(pin, users.gw, 24, 'lan', { helper: x.dnsIp }); face(psrv, srv.gw, 24, 'lan'); Object.assign(users, { r: 'FW1', if: pin }); Object.assign(srv, { r: 'FW1', if: psrv });
  } else {
    SW1.vlans[v2] = 'SERVERS'; host('SRV1', v2); const [a, b] = d.some(['Gi0/0', 'Gi0/1', 'Gi0/2'], 2); SW1.ports[up] = { mode: 'trunk', allowed: [v1, v2].sort((p, q) => p - q), native: 1, desc: 'Uplink to R1' }; connect(net, 'SW1', 'R1', up, a); connect(net, 'FW1', 'R1', pin, b);
    Object.assign(R1.ifs[a], { shut: false, desc: 'Trunk to SW1' }); Object.assign(R1.ifs[b], { shut: false, ip: link + 2, prefix: 30, desc: 'To FW1' }); face(pin, link + 1, 30, 'lan');
    for (const [N, v, t] of [[users, v1, 'USERS'], [srv, v2, 'SERVERS']]) { const i = `${a}.${v}`; R1.ifs[i] = { parent: a, dot1q: v, ip: N.gw, prefix: 24, desc: t, ...(N === users ? { helper: x.dnsIp } : {}) }; Object.assign(N, { r: 'R1', if: i }); FW1.routes.push({ net: N.net + 0, prefix: 24, via: link + 2 }); }
    R1.ifs = Object.fromEntries(Object.entries(R1.ifs).sort((p, q) => p[0].localeCompare(q[0], 'en', { numeric: true }))); R1.routes.push({ net: '0.0.0.0', prefix: 0, via: link + 1 }); R1.nameServer = x.dnsIp;
  }
  FW1.routes.unshift({ net: '0.0.0.0', prefix: 0, via: L.gw }); FW1.nameServer = x.dnsIp;
  for (const [k, N, ip] of [['SRV1', srv, x.dnsIp], ['SRV2', hole, x.webIp]]) { Object.assign(D[k].nics[0], { ip, prefix: 24, gw: N.gw, dns: [x.dnsIp] }); if (k === 'SRV1') Object.assign(D[k].svc, { web: false, dns: true, dhcp: true, pool: poolFor(users.gw, 24, x.dnsIp) }); services(D[k]); }
  FW1.vips[name] = { if: out, ext: L.you, to: x.webIp, port: 80, toPort: 80 };
  const list = [['Inside to internet', pin, out, { nat: true }], ...(edge ? [['Users to servers', pin, psrv, {}], ['Servers to internet', psrv, out, { nat: true }]] : []), ['Inside to DMZ', pin, dmz, { svc: ['HTTP', 'PING'] }], ['Visitors to web page', out, dmz, { dst: [name], svc: ['HTTP'] }]];
  FW1.policies = list.map(([t, a, b, o], i) => rule(i + 1, t, a, b, o)); x.pol = Object.fromEntries(list.map(([t], i) => [t, i + 1]));
  if (visitor) connect(net, 'PC3', 'Internet', 'eth0', `Line ${l2}`);
  return { net, x };
}
