// Wi-Fi in the network lab: draws offices with access points, different for every seed, and the labs that break one thing in
// them. The format of a lab is at the top of missions.js, what a radio does is in wifi.js.
import { emptyNet, addDevice, connect, services, poolFor, lineOf } from './model.js';
import { dice } from './layouts.js';
import { IOS, lc, offline, allow, renew, closed, opens } from './judge.js';
import { GOOD, overlap, apsOf } from './wifi.js';
import { inNet } from '../net/ip.js';

/* cell: one switch and one access point. wing: the access point is on a second switch. cells: two access points on one switch.
   floors: a switch and an access point on each side. */
export const WIFI = ['cell', 'wing', 'cells', 'floors'], TWO = ['cells', 'floors'];
const AT = {
  cell: { R1: [.5, .1], SW1: [.5, .4], PC1: [.14, .1], SRV1: [.86, .4], net: [.86, .1], AP1: [.5, .68], LAP1: [.14, .9], LAP2: [.86, .9], LAP3: [.14, .5] },
  wing: { R1: [.2, .1], SW1: [.2, .4], SW2: [.8, .4], PC1: [.8, .1], SRV1: [.2, .63], net: [.5, .1], AP1: [.8, .63], LAP1: [.86, .92], LAP2: [.5, .92], LAP3: [.5, .62] },
  cells: { R1: [.5, .1], SW1: [.5, .37], PC1: [.14, .1], SRV1: [.5, .64], net: [.86, .1], AP1: [.14, .56], AP2: [.86, .56], LAP1: [.14, .9], LAP2: [.86, .9], LAP3: [.5, .92] },
  floors: { R1: [.2, .1], SW1: [.2, .37], SW2: [.8, .37], SRV1: [.8, .1], PC1: [.5, .58], net: [.5, .1], AP1: [.14, .64], AP2: [.86, .64], LAP1: [.14, .92], LAP2: [.86, .92], LAP3: [.5, .92] },
};
/* far: LAP2 sits at the other end of the building, away from the only access point. mid: the laptops of two access points sit between them. */
const FAR = { cell: { AP1: [.14, .62], LAP1: [.14, .92], LAP2: [.86, .92] }, wing: { LAP2: [.14, .92] } }, MID = { LAP1: [.34, .92], LAP2: [.66, .92] };

/* Returns { net, x }, with x as in layouts.js, and also: wifi: the network's name, pass, aps, port: the switch port of each access
   point, guest: { net, gw, vlan, name } */
export function drawWifi(layout, seed, { inet, guest, place, two4 } = {}) {
  const d = dice(seed), net = emptyNet(), D = net.devices, two = layout === 'wing' || layout === 'floors';
  const fam = d.pick(['192.168.', `10.${d.num(1, 200)}.`, `172.${d.num(16, 30)}.`]), ns = d.some(Array.from({ length: 60 }, (_, i) => i + 2), 3), vs = d.some([10, 15, 20, 25, 30, 40, 50, 60, 70, 80], 3), last = d.pick(['1', '1', '254']);
  const [users, srv, gst] = ns.map((n, i) => ({ net: `${fam}${n}.`, gw: `${fam}${n}.${last}`, vlan: vs[i] })), firm = d.pick(['Cedar', 'Harbor', 'Summit', 'Ridge', 'Aspen', 'Cobalt']), word = d.pick(['maple', 'copper', 'violet', 'tundra', 'pepper', 'anchor']);
  const x = { layout, users, srv, web: 'SRV1', dns: 'SRV1', wifi: `${firm}-Staff`, pass: `${word}-${d.num(1000, 9999)}`, port: {}, aps: TWO.includes(layout) ? ['AP1', 'AP2'] : ['AP1'] }; x.webIp = x.dnsIp = srv.net + d.num(10, 49);
  const P = { ...AT[layout], ...(place === 'far' ? FAR[layout] : place === 'mid' ? MID : {}) }, flip = d.coin(), add = (kind, k) => { const [a, b] = P[k]; return addDevice(net, kind, flip ? 1 - a : a, b); };
  add('router', 'R1'); add('switch', 'SW1'); if (two) add('switch', 'SW2'); add('pc', 'PC1'); add('server', 'SRV1'); x.aps.forEach(k => add('ap', k)); add('laptop', 'LAP1'); add('laptop', 'LAP2'); if (guest) add('laptop', 'LAP3'); if (inet) add('internet', 'net');

  // ---------- switches: an access port for each computer, a trunk for everything that carries several VLANs ----------
  const nets = [[users, 'STAFF'], [srv, 'SERVERS'], ...(guest ? [[gst, 'GUESTS']] : [])], all = nets.map(n => n[0].vlan).sort((a, b) => a - b), low = {}, up = {};
  for (const k of two ? ['SW1', 'SW2'] : ['SW1']) { nets.forEach(([n, t]) => { D[k].vlans[n.vlan] = t; }); low[k] = d.some([1, 2, 3, 4, 5, 6, 7, 8], 8).map(n => `Gi1/0/${n}`); up[k] = d.some([9, 10, 11, 12], 4).map(n => `Gi1/0/${n}`); }
  const trunk = (k, desc, l = up) => { const p = l[k].pop(); D[k].ports[p] = { mode: 'trunk', allowed: [...all], native: 1, desc }; return p; }, [leg, out] = d.some(['Gi0/0', 'Gi0/1', 'Gi0/2'], 2);
  connect(net, 'SW1', 'R1', trunk('SW1', 'Uplink to R1'), leg); if (two) connect(net, 'SW1', 'SW2', trunk('SW1', 'To SW2'), trunk('SW2', 'To SW1'));
  for (const [k, n] of [['PC1', users], ['SRV1', srv]]) { const s = k === { wing: 'PC1', floors: 'SRV1' }[layout] ? 'SW2' : 'SW1', p = low[s].pop(); D[s].ports[p].vlan = n.vlan; connect(net, k, s, 'eth0', p); }
  for (const k of x.aps) { const s = layout === 'wing' || (two && k === 'AP2') ? 'SW2' : 'SW1', p = trunk(s, `Access point ${k}`, low); connect(net, s, k, p, 'LAN'); x.port[k] = { sw: s, port: p }; }

  // ---------- router and server ----------
  const R = D.R1; Object.assign(R.ifs[leg], { shut: false, desc: 'Trunk to SW1' }); nets.forEach(([n, t]) => { R.ifs[`${leg}.${n.vlan}`] = { parent: leg, dot1q: n.vlan, ip: n.gw, prefix: 24, desc: t, ...(n === srv ? {} : { helper: x.dnsIp }) }; }); R.nameServer = x.dnsIp; x.users = { ...users, r: 'R1', if: `${leg}.${users.vlan}` };
  Object.assign(D.SRV1.nics[0], { ip: x.webIp, prefix: 24, gw: srv.gw, dns: [x.dnsIp] }); Object.assign(D.SRV1.svc, { dns: true, dhcp: true, pool: poolFor(users.gw, 24, x.dnsIp), ...(guest ? { pools: [poolFor(gst.gw, 24, '8.8.8.8')] } : {}) }); services(D.SRV1);
  if (guest) { // guests may use the internet, and nothing of the company
    const no = n => `ip any ${n.net}0 0.0.0.255`; R.acls = { GUEST_IN: { ext: true, rules: [allow(10, 'udp any any eq 67'), allow(20, no(users), 'deny'), allow(30, no(srv), 'deny'), allow(40, 'ip any any')] } }; R.ifs[`${leg}.${gst.vlan}`].acl = { in: 'GUEST_IN' }; x.guest = { ...gst, name: `${firm}-Guest` };
  }
  if (inet) {
    const L = lineOf(d.num(1, 4)), line = `Line ${(+L.gw.split('.')[3] - 1) / 8 + 1}`; Object.assign(R.ifs[out], { ip: L.you, prefix: 29, shut: false, nat: 'outside', desc: 'To the provider' }); connect(net, 'R1', 'Internet', out, line);
    for (const i of Object.values(R.ifs)) if (i.dot1q) i.nat = 'inside'; R.routes.push({ net: '0.0.0.0', prefix: 0, via: L.gw });
    (R.acls ||= {}).TO_INTERNET = { rules: nets.map(([n], i) => ({ seq: 10 + i * 10, act: 'permit', src: { ip: n.net + 0, wild: '0.0.0.255' } })) }; R.natRules = [{ list: 'TO_INTERNET', if: out }];
  }
  R.ifs = Object.fromEntries(Object.entries(R.ifs).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })));

  // ---------- Wi-Fi ----------
  const ch = d.some([1, 6, 11], 2), hi = d.some([36, 44, 149, 157], 2);
  x.aps.forEach((k, i) => { Object.assign(D[k].radios['2.4'], { ch: ch[i] }); Object.assign(D[k].radios['5'], { ch: hi[i], on: !two4 }); D[k].ssids = [{ name: x.wifi, sec: 'wpa2', pass: x.pass, vlan: users.vlan }, ...(guest ? [{ name: x.guest.name, sec: 'wpa2', pass: 'guest-2468', vlan: gst.vlan }] : [])]; });
  for (const k of ['LAP1', 'LAP2']) D[k].wifi = { ssid: x.wifi, pass: x.pass, band: two4 ? '2.4' : 'auto' }; if (guest) D.LAP3.wifi = { ssid: x.guest.name, pass: 'guest-2468', band: 'auto' };
  return { net, x };
}

const aps = l => (l.length > 1 ? l.join(' and ') : l[0]), BOTH = x => [opens('LAP1', lc(x.web)), opens('LAP2', lc(x.web))], pickLap = (x, d) => { x.pc = d.pick(['LAP1', 'LAP2']); x.ok = x.pc === 'LAP1' ? 'LAP2' : 'LAP1'; };
const draw = o => (layout, seed, m) => drawWifi(layout, seed, { ...o, inet: m.inet });
/* Two digits of a password in the wrong order, or one digit off. */
const typo = p => { const a = p.slice(0, -2), [y, z] = p.slice(-2); return y === z ? a + y + ((+z + 1) % 10) : a + z + y; };

export const WIFI_LABS = [
  { id: 'wsignal', t: 'Fix a weak Wi-Fi signal', on: ['cell', 'wing'], at: 'LAP2', draw: draw({ place: 'far' }),
    tests: x => [{ t: `LAP2 has a strong signal (${GOOD} dBm or better)`, pc: 'LAP2', ok: s => s.air('LAP2').rssi >= GOOD }, ...BOTH(x)],
    harm(net) { for (const r of Object.values(net.devices.AP1.radios)) r.power = 'low'; },
    ticket: 'LAP2 works at the far end of the building. Pages load slowly there, and calls break up. LAP1, near the access point, has no trouble.',
    hint: 'Tap AP1. The rings show how far a strong signal reaches. Then open the settings of both laptops and compare their signals. Under Radios, AP1 says how hard it sends.',
    how: () => [['AP1', { say: 'Under Radios, set the power of both radios to High', view: 'radios', set: { 'pw2.4': 'high', pw5: 'high' } }]],
    why: 'AP1 sent with low power, so little of its signal was left at the far end, and frames got lost. Moving AP1 closer, or adding a second access point, helps too.',
    exam: 'The signal (RSSI) is a negative number, and closer to 0 is stronger. Plan for -67 dBm where people make calls. 2.4 GHz reaches farther than 5 GHz.' },
  { id: 'wchannel', t: 'Stop Wi-Fi interference', on: TWO, at: 'LAP1', draw: draw({ place: 'mid', two4: true }),
    tests: x => [{ t: 'The channels of AP1 and AP2 do not overlap', pc: 'LAP1', ok: s => { const l = apsOf(s.net).filter(a => a.radios['2.4'].on).map(a => a.radios['2.4'].ch); return l.every((a, i) => l.every((b, j) => i === j || (a !== b && !overlap('2.4', a, b)))); } }, ...['LAP1', 'LAP2'].map(k => ({ t: `${k} gets a clean signal`, pc: k, ok: s => s.air(k).sinr >= 20 })), ...BOTH(x)],
    harm(net, x, d) { const l = d.pick([[1, 3], [6, 8], [9, 11], [4, 6], [2, 4], [5, 7], [8, 10]]), t = d.coin() ? l : [l[1], l[0]]; x.ch = t; x.aps.forEach((k, i) => { net.devices[k].radios['2.4'].ch = t[i]; }); },
    ticket: 'A second access point was added. Since then the Wi-Fi is slow and drops packets for everybody, although the signal is strong. These older laptops know only 2.4 GHz.',
    hint: 'Open LAP1, then Settings, then Networks in range. Each hump is one access point and the channels it fills. Do the two humps overlap?',
    how: () => [['AP1', { say: 'Under Radios, set the 2.4 GHz channel to 1', view: 'radios', set: { 'ch2.4': '1' } }], ['AP2', { say: 'Under Radios, set the 2.4 GHz channel to 11', view: 'radios', set: { 'ch2.4': '11' } }]],
    why: x => `AP1 was on channel ${x.ch[0]} and AP2 on channel ${x.ch[1]}. In 2.4 GHz a channel is about five numbers wide, so each access point was noise for the laptops of the other.`,
    exam: 'In the 2.4 GHz band only channels 1, 6 and 11 do not overlap. Access points next to each other get different ones.' },
  { id: 'wpass', t: 'Get a laptop onto the Wi-Fi', on: WIFI, at: x => x.pc, draw: draw({}), tests: BOTH,
    harm(net, x, d) { pickLap(x, d); x.bad = typo(x.pass); net.devices[x.pc].wifi.pass = x.bad; offline(net, x, x.pc); },
    ticket: x => `${x.pc} is new and does not connect to the Wi-Fi ${x.wifi}. ${x.ok} works.`,
    hint: x => `Open the settings of ${x.pc}. What does it say about its connection? Then look up the password of ${x.wifi} in the settings of AP1, under Networks.`,
    how: x => [[x.pc, { say: `Set the password to ${x.pass}`, view: 'wifi', set: { wpass: x.pass } }]],
    why: x => `The password on ${x.pc} was ${x.bad}, and the access point has ${x.pass}. ${x.pc} saw the network, but could not join it.`,
    exam: 'Strong signal, but no connection: check the passphrase and the security type before the radio.' },
  { id: 'wsec', t: 'Let an older laptop join secure Wi-Fi', on: WIFI, at: x => x.pc, draw: draw({}),
    tests: x => [...BOTH(x), { t: 'Newer laptops can still use WPA3', pc: 'LAP1', ok: s => s.air(x.ok).auth === 'WPA3-Personal' }, { t: 'The Wi-Fi still asks for a password', pc: 'LAP1', ok: s => apsOf(s.net).every(a => a.ssids.every(n => !n.name || n.sec !== 'open')) }],
    harm(net, x, d) { pickLap(x, d); net.devices[x.pc].wifi.old = true; for (const k of x.aps) net.devices[k].ssids[0].sec = 'wpa3'; offline(net, x, x.pc); },
    ticket: x => `The Wi-Fi ${x.wifi} was switched to WPA3 yesterday. Since then ${x.pc}, an older laptop, cannot connect. ${x.ok} works, and newer laptops should keep WPA3.`,
    hint: x => `Open the settings of ${x.pc} and read why it is not connected. Then open AP1, Networks, and look at the list of security types. Which one serves old and new laptops?`,
    how: x => x.aps.map(k => [k, { say: 'Under Networks, set the security to WPA2/WPA3', view: 'nets', set: { sec0: 'mixed' } }]),
    why: x => `The network accepted only WPA3, and the Wi-Fi card of ${x.pc} knows only WPA2. The mixed setting lets every laptop use the best one that it knows.`,
    exam: 'WPA3 uses SAE in place of the pre-shared key handshake of WPA2. Mixed mode helps older devices. Never go back to WEP or an open network.' },
  { id: 'wguest', t: 'Keep guest Wi-Fi away from the office', on: WIFI, inet: true, at: 'LAP3', draw: draw({ guest: true }),
    tests: x => [{ t: `LAP3, a guest, gets an address in ${x.guest.net}0`, pc: 'LAP3', ok: s => { const ip = s.net.devices.LAP3.nics[0].ip; return !!ip && inNet(ip, x.guest.net + 0, 24); } }, opens('LAP3', 'www.example.com'), closed('LAP3', x.webIp, 80, `LAP3 does not reach the office server ${x.web}`), opens('LAP1', lc(x.web))],
    harm(net, x) { for (const k of x.aps) net.devices[k].ssids[1].vlan = x.users.vlan; },
    ticket: x => `LAP3 belongs to a guest. It should get only the internet, but it opens the office page at http://${x.webIp}. The router already blocks guests, whose network is VLAN ${x.guest.vlan}.`,
    hint: x => `Look at the addresses of LAP3 and LAP1. Are they in the same network? Then open AP1, Networks: each Wi-Fi network has a VLAN tag.`,
    how: x => x.aps.map(k => [k, { say: `Under Networks, set the VLAN tag of ${x.guest.name} to ${x.guest.vlan}`, view: 'nets', set: { vlan1: String(x.guest.vlan) } }]),
    why: x => `Both Wi-Fi networks put their laptops into VLAN ${x.users.vlan}, the one of the staff. Another name alone separates nobody: the VLAN does, with the rules of the router for it.`,
    exam: 'One access point can offer several networks (SSIDs). Each one is mapped to its own VLAN, and guests get a VLAN with internet only.' },
  { id: 'wtrunk', t: 'Set up the switch port of an access point', on: WIFI, at: x => x.pc, draw: draw({}), tests: BOTH,
    harm(net, x, d) { x.ap = d.pick(x.aps); x.cut = x.port[x.ap]; net.devices[x.cut.sw].ports[x.cut.port] = { mode: 'access', vlan: 1 }; x.off = x.aps.length > 1 ? [x.ap === 'AP1' ? 'LAP1' : 'LAP2'] : ['LAP1', 'LAP2']; x.pc = x.off[0]; offline(net, x, ...x.off); },
    ticket: x => `${x.ap} was moved to another port of ${x.cut.sw}. ${aps(x.off)} ${x.off.length > 1 ? 'have' : 'has'} a strong Wi-Fi signal, but no network. PC1, on a cable, works.`,
    hint: x => `The Wi-Fi works, so follow the packets. ${x.ap} marks those of ${x.wifi} with a tag for VLAN ${x.users.vlan}. Open ${x.cut.sw}, then Ports: what kind of port is ${x.cut.port}?`,
    how: x => [[x.cut.sw, ...IOS, `interface ${lc(x.cut.port)}`, 'switchport mode trunk', `switchport trunk allowed vlan ${x.users.vlan}`, 'end'], ...renew(...x.off)],
    why: x => `${x.cut.port} was an access port in VLAN 1. It threw away every frame with a tag for VLAN ${x.users.vlan}, so no DHCP request came through.`,
    exam: 'An access point that offers several networks needs a trunk port that allows their VLANs. Connected to Wi-Fi with a 169.254 address points to the wired side.' },
];
