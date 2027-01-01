// Addressing labs of the network lab: a network that is cabled but has no addresses, and a block to cut them from. The reader
// writes the plan (the Plan tab, planpanel.js), the routers take it over, and the computers are set by hand. A ping proves it.
// The format of a lab is at the top of missions.js.
import { emptyNet, addDevice, connect, poolFor } from './model.js';
import { dice } from './layouts.js';
import { ip2n, n2ip, pmask, mask2ip, isIp, inNet, bcast } from '../net/ip.js';

/* legs: one router with a switch for each network. vlans: one switch, and a VLAN for each network. pair: two routers with a link,
   and the networks shared between them as VLANs. trio: three routers in a row, each with one network. */
const AT = {
  legs1: { R1: [.5, .1], SW1: [.5, .5], PC: [[.2, .9], [.8, .9]] }, legs2: { R1: [.5, .1], SW1: [.2, .5], SW2: [.8, .5], PC: [[.12, .9], [.45, .9], [.8, .9]] }, legs3: { R1: [.5, .1], SW1: [.14, .5], SW2: [.5, .5], SW3: [.86, .5], PC: [[.14, .9], [.5, .9], [.86, .9]] },
  vlans: { R1: [.5, .1], SW1: [.5, .5], PC: [[.14, .9], [.5, .9], [.86, .9]] }, vlans4: { R1: [.5, .1], SW1: [.5, .7], PC: [[.14, .48], [.14, .9], [.86, .48], [.86, .9]] },
  vlans1: { R1: [.5, .1], SW1: [.5, .5], PC: [[.2, .9], [.8, .9]] }, pair: { R1: [.2, .1], R2: [.8, .1], SW1: [.2, .48], SW2: [.8, .48], PC: [[.2, .88], [.8, .88]] }, pair4: { R1: [.2, .1], R2: [.8, .1], SW1: [.2, .42], SW2: [.8, .42], PC: [[.12, .92], [.38, .65], [.62, .92], [.88, .65]] },
  trio: { R1: [.14, .1], R2: [.5, .1], R3: [.86, .1], SW1: [.14, .5], SW2: [.5, .5], SW3: [.86, .5], PC: [[.14, .9], [.5, .9], [.86, .9]] },
};
const TEAMS = ['Sales', 'Support', 'Finance', 'Design', 'Warehouse', 'Training', 'Research', 'Marketing'];
export const usable = p => (p > 30 ? 0 : 2 ** (32 - p) - 2), sizeFor = n => { let p = 30; while (usable(p) < n) p--; return p; };
export const cidr = (net, p) => `${net}/${p}`;

/* Returns { net, x }, and x.plan = { block: { net, prefix }, rows: [{ name, need: how many devices, ends: [[router, interface]], hosts: [PCs and the server], link: true between two
   routers, dhcp: true when a server hands out the addresses }], sol: the plan that "Show me how" gives: [{ net, prefix, gw }] }.
   o: { k: how many networks, needs(dice): their sizes, prefix: of the block, sizes: 'given' when the block itself is the network } */
function drawPlan(shape, seed, o) {
  const d = dice(seed), net = emptyNet(), D = net.devices, k = o.k[shape] || o.k.any, far = shape === 'pair' || shape === 'trio', P = AT[shape + k] || AT[shape];
  const flip = d.coin(), add = (kind, [a, b]) => addDevice(net, kind, flip ? 1 - a : a, b), phys = {}, names = d.some(TEAMS, k), needs = o.needs(d, k, far), rows = [];
  for (const q of Object.keys(P)) if (q !== 'PC') { add(q[0] === 'R' ? 'router' : 'switch', P[q]); if (q[0] === 'R') phys[q] = d.some(['Gi0/0', 'Gi0/1', 'Gi0/2'], 3); }
  const low = {}, up = {}, leg = (r, desc) => { const p = phys[r].pop(); Object.assign(D[r].ifs[p], { shut: false, desc }); return p; }, vl = d.some([10, 15, 20, 25, 30, 40, 50, 60, 70, 80], k);
  for (const s of Object.keys(D).filter(q => D[q].ports)) { low[s] = d.some([1, 2, 3, 4, 5, 6, 7, 8], 8).map(n => `Gi1/0/${n}`); up[s] = d.some([9, 10, 11, 12], 4).map(n => `Gi1/0/${n}`); }

  // ---------- the networks: which router interface and switch each has ----------
  const site = i => (shape === 'legs' ? ['R1', `SW${i + 1}`] : shape === 'vlans' ? ['R1', 'SW1'] : shape === 'trio' ? [`R${i + 1}`, `SW${i + 1}`] : [`R${i < k / 2 ? 1 : 2}`, `SW${i < k / 2 ? 1 : 2}`]), many = s => names.filter((_, i) => site(i)[1] === s).length > 1, trunks = {};
  names.forEach((name, i) => {
    const [r, s] = site(i), tag = shape === 'vlans' || many(s); let f;
    if (tag) {
      if (!trunks[s]) { const p = up[s].pop(), q = leg(r, `Trunk to ${s}`); D[s].ports[p] = { mode: 'trunk', allowed: vl.filter((_, j) => site(j)[1] === s).sort((a, b) => a - b), native: 1, desc: `Uplink to ${r}` }; connect(net, s, r, p, q); trunks[s] = q; }
      f = `${trunks[s]}.${vl[i]}`; D[r].ifs[f] = { parent: trunks[s], dot1q: vl[i], ip: null, prefix: 0, desc: name }; D[s].vlans[vl[i]] = name.toUpperCase();
    } else { f = leg(r, name); connect(net, s, r, up[s].pop(), f); }
    rows.push({ name, need: needs[i], ends: [[r, f]], hosts: [], sw: s, vlan: tag ? vl[i] : 1 });
  });
  const links = shape === 'trio' ? [['R1', 'R2'], ['R2', 'R3']] : shape === 'pair' ? [['R1', 'R2']] : [];
  for (const [a, b] of links) { const p = leg(a, `To ${b}`), q = leg(b, `To ${a}`); connect(net, a, b, p, q); rows.push({ name: `${a} to ${b}`, need: 2, ends: [[a, p], [b, q]], hosts: [], link: true }); }

  // ---------- computers without addresses ----------
  const lans = rows.filter(r => !r.link), where = k === 1 ? [0, 0] : k === 2 && P.PC.length === 3 ? [0, 0, 1] : P.PC.map((_, i) => i);
  P.PC.forEach((at, i) => { const srv = o.dhcp && i === 0, q = add(srv ? 'server' : 'pc', at), r = lans[where[i]], p = low[r.sw].pop(); D[r.sw].ports[p].vlan = r.vlan; connect(net, q, r.sw, 'eth0', p); D[q].nics[0].dhcp = false; r.hosts.push(q); });
  for (const r of Object.keys(phys)) D[r].ifs = Object.fromEntries(Object.entries(D[r].ifs).sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })));
  if (o.dhcp) { lans[0].dhcp = true; lans[0].hosts.slice(1).forEach(q => { D[q].nics[0].dhcp = true; }); }

  // ---------- the block, and one plan that fits into it: the largest network first ----------
  const sol = [], order = rows.map((r, i) => [i, sizeFor(r.need)]).sort((a, b) => a[1] - b[1]), total = order.reduce((s, r) => s + 2 ** (32 - r[1]), 0), prefix = o.k.any === 1 ? order[0][1] : 32 - Math.ceil(Math.log2(total)), size = 2 ** (32 - prefix);
  const base = ip2n(d.pick([`192.168.${d.num(2, 250)}.0`, `10.${d.num(1, 250)}.${d.num(1, 250)}.0`, `172.${d.num(16, 31)}.${d.num(1, 250)}.0`])), block = { net: n2ip(((base & pmask(Math.min(24, prefix))) >>> 0) + (prefix > 24 ? d.num(0, 256 / size - 1) * size : 0)), prefix };
  let at = ip2n(block.net); for (const [i, p] of order) { sol[i] = { net: n2ip(at), prefix: p, gw: n2ip(at + 1) }; at += 2 ** (32 - p); }
  return { net, x: { plan: { block, rows: rows.map(({ sw, vlan, ...r }) => r), sol }, pc: 'PC1', layout: shape } };
}

/* What is wrong with a plan: [{ row, k: the field, t }]. e: one { net, prefix, gw } per row, as typed. */
export function judgePlan({ block, rows }, e) {
  const bad = [], end = (n, p) => ip2n(n) + 2 ** (32 - p) - 1, no = (row, k, t) => { bad.push({ row, k, t: `<b>${rows[row].name}:</b> ${t}` }); };
  rows.forEach((r, i) => {
    const { net, prefix: p, gw } = e[i]; if (!net) return no(i, 'net', 'the network address is missing.'); if (!isIp(net)) return no(i, 'net', `"${net.replace(/[<&]/g, '')}" is not an address.`); if (!p) return no(i, 'prefix', 'choose a size.');
    const start = n2ip((ip2n(net) & pmask(p)) >>> 0); if (start !== net) return no(i, 'net', `${net} is an address inside a network. A /${p} starts at every ${2 ** (32 - p)}th address.`);
    if (ip2n(net) < ip2n(block.net) || end(net, p) > end(block.net, block.prefix)) return no(i, 'net', `${cidr(net, p)} is not inside ${cidr(block.net, block.prefix)}.`);
    if (usable(p) < r.need) return no(i, 'prefix', `a /${p} has ${usable(p)} addresses for devices, and this one needs ${r.need}.`);
    const j = rows.findIndex((_, j) => j < i && isIp(e[j].net || '') && e[j].prefix && ip2n(net) <= end(e[j].net, e[j].prefix) && end(net, p) >= ip2n(e[j].net)); if (j >= 0) return no(i, 'net', `${cidr(net, p)} overlaps with ${rows[j].name}, ${cidr(e[j].net, e[j].prefix)}.`);
    if (r.link) return; if (!isIp(gw || '')) return no(i, 'gw', 'the address of the router is missing.');
    if (!inNet(gw, net, p)) return no(i, 'gw', `${gw} is outside ${cidr(net, p)}, so its computers could not reach the router.`);
    if (gw === net || gw === bcast(net, p)) no(i, 'gw', `${gw} is the ${gw === net ? 'network' : 'broadcast'} address. No device can have it.`);
  });
  return bad;
}
/* Gives the plan to the routers: addresses on their interfaces, and a route to every network that is behind another router. */
export function usePlan(net, { rows }, e) {
  const D = net.devices, R = Object.keys(D).filter(k => D[k].routes), put = (r, f, ip, prefix) => { const i = D[r].ifs[f]; Object.assign(i, { ip, prefix, shut: false }); if (i.parent) D[r].ifs[i.parent].shut = false; };
  rows.forEach((r, i) => { const { net: n, prefix: p, gw } = e[i]; r.ends.forEach(([k, f], j) => put(k, f, r.link ? n2ip(ip2n(n) + 1 + j) : gw, p)); });
  const ipOf = (k, row) => { const j = row.ends.findIndex(x => x[0] === k); return n2ip(ip2n(e[rows.indexOf(row)].net) + 1 + j); };
  for (const r of R) {
    D[r].routes = []; const seen = { [r]: null }, q = [r]; // seen: the address of the first router on the way
    while (q.length) { const at = q.shift(); for (const l of rows.filter(x => x.link && x.ends.some(y => y[0] === at))) { const to = l.ends.find(y => y[0] !== at)[0]; if (to in seen) continue; seen[to] = at === r ? ipOf(to, l) : seen[at]; q.push(to); } }
    rows.forEach((x, i) => { if (x.ends.some(y => y[0] === r)) return; D[r].routes.push({ net: e[i].net, prefix: e[i].prefix, via: seen[x.ends[0][0]] }); });
  }
}

const ipAt = (s, n) => n2ip(ip2n(s.net) + n), list = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]), B = x => cidr(x.plan.block.net, x.plan.block.prefix), word = n => ['', 'one', 'two', 'three', 'four', 'five'][n];
const lans = x => x.plan.rows.map((r, i) => ({ ...r, s: x.plan.sol[i] })).filter(r => !r.link);
/* What has to be true in the end, whatever plan the reader made and however it got into the devices. */
function tests(x) {
  const { block, rows } = x.plan, face = (s, [r, f]) => s.net.devices[r]?.ifs[f], all = lans(x), ip = (s, k) => s.net.devices[k]?.nics[0].ip, to = (a, b) => ({ t: `${a} reaches ${b}`, pc: a, ok: s => !!ip(s, b) && s.ping(a, ip(s, b)).ok });
  const fits = { t: `Every network is inside ${B(x)} and is large enough`, pc: all[0].hosts[0], ok: s => rows.every(r => r.ends.every(e => { const i = face(s, e); return i?.ip && inNet(i.ip, block.net, block.prefix) && i.prefix >= block.prefix && usable(i.prefix) >= r.need; })) };
  const mask = { t: 'Every computer has the mask of its network', pc: all[0].hosts[0], ok: s => all.every(r => r.hosts.every(k => { const n = s.net.devices[k]?.nics[0], i = face(s, r.ends[0]); return n?.ip && i?.ip && n.prefix === i.prefix && inNet(n.ip, i.ip, i.prefix); })) };
  const first = all.map(r => r.hosts[0]); return [fits, mask, ...all.flatMap(r => r.hosts.slice(1).map(h => to(h, r.hosts[0]))), ...(first.length > 1 ? first.slice(1).map(h => to(first[0], h)) : [{ t: `PC1 reaches its router ${all[0].ends[0][0]}`, pc: 'PC1', ok: s => { const i = face(s, all[0].ends[0]); return !!i?.ip && s.ping('PC1', i.ip).ok; } }])];
}
function how(x) {
  const steps = [['Plan', { say: 'Fill in the table and press Check and use this plan', plan: x.plan.sol, rows: x.plan.rows }]];
  for (const r of lans(x)) r.hosts.forEach((k, i) => { if (r.dhcp && i) return; const ip = ipAt(r.s, 2 + i), m = mask2ip(r.s.prefix), set = { ip, mask: m, gw: r.s.gw }; steps.push([k, { say: `IP address ${ip}, mask ${m}, gateway ${r.s.gw}${r.dhcp ? `. Then turn on DHCP server, for the gateway ${r.s.gw} with the same mask` : ''}`, set: r.dhcp ? { ...set, pgw: r.s.gw, pmask: m } : set, ...(r.dhcp ? { tick: 'dhcp' } : {}) }]); });
  for (const r of lans(x)) if (r.dhcp) r.hosts.slice(1).forEach(k => steps.push([k, 'ipconfig /renew'])); return steps;
}
const sizes = x => lans(x).map(r => `${r.name}: ${r.need} addresses need a /${sizeFor(r.need)}, which has ${usable(sizeFor(r.need))}`).join('. ') + '.';
/* How many addresses each network needs. The router is counted, because it takes one of them. */
const needs = x => { const l = lans(x); return l.every(r => r.need === l[0].need) ? `${list(l.map(r => r.name))}, with ${l[0].need} addresses each` : list(l.map(r => `${r.name} (${r.need} addresses)`)); }, THEN = 'Plan the networks, then give every computer an address, a mask and a gateway.';
const same = (...o) => (d, k) => { const n = d.pick(o); return Array.from({ length: k }, () => n); };
const lab = (id, t, on, o, more) => ({ id, t, on, at: x => x.pc || 'PC1', draw: (s, seed) => drawPlan(s, seed, o), tests, how, ...more });

export const PLAN_LABS = [
  lab('p1', 'Give two PCs and a router their addresses', ['legs', 'vlans'], { k: { any: 1 }, needs: d => [d.pick([6, 14, 30, 60, 120])] }, {
    ticket: x => `This network is cabled, but has no addresses yet. All of ${B(x)} is for ${lans(x)[0].name}. Give R1 the first address, and the next ones to PC1 and PC2.`,
    hint: x => { const s = x.plan.sol[0]; return `A /${s.prefix} has ${2 ** (32 - s.prefix)} addresses. The first is the name of the network and the last is the broadcast, so devices get what is between them. The mask of /${s.prefix} is ${mask2ip(s.prefix)}.`; },
    why: x => { const s = x.plan.sol[0]; return `${B(x)} runs from ${s.net} to ${bcast(s.net, s.prefix)}. Devices can have ${ipAt(s, 1)} to ${ipAt(s, 2 ** (32 - s.prefix) - 2)}.`; },
    exam: 'Usable addresses: 2 to the power of the host bits, minus 2. The network and the broadcast address are never given to a device.' }),
  lab('p2', 'Split a block into two networks', ['legs', 'vlans'], { k: { any: 2 }, needs: same(20, 25, 50, 60, 100, 120) }, {
    ticket: x => `You have ${B(x)} for ${needs(x)}. Split it into two networks of the same size. ${THEN}`,
    hint: x => { const s = x.plan.sol[0]; return `Every bit that the prefix grows by cuts a block in half. Half of a /${x.plan.block.prefix} is a /${s.prefix}, with ${2 ** (32 - s.prefix)} addresses. The second network starts where the first one ends.`; },
    why: x => `${B(x)} became ${list(x.plan.sol.map(s => cidr(s.net, s.prefix)))}. The router has one address in each, and that address is the gateway of the computers there.`,
    exam: 'One bit more in the prefix gives two subnets, two bits give four, three bits give eight.' }),
  lab('p3', 'Split a block into four networks', ['vlans', 'pair'], { k: { any: 4 }, needs: (d, k, far) => same(...(far ? [10, 12, 25, 28] : [10, 12, 25, 28, 50, 60]))(d, k) } /* with the link, the block stays a /24 or smaller */, {
    ticket: x => `You have ${B(x)} for ${needs(x)}. ${x.plan.rows.some(r => r.link) ? 'The link between the routers needs addresses too. ' : ''}${THEN}`,
    hint: x => `${sizes(x).split('. ')[0]}. Those networks start ${2 ** (32 - sizeFor(lans(x)[0].need))} addresses apart.${x.plan.rows.some(r => r.link) ? ' A link between two routers needs 2 addresses, so a /30 is enough.' : ''}`,
    why: x => `The plan can be ${list(x.plan.sol.map(s => cidr(s.net, s.prefix)))}. Each network starts right after the one before it, so nothing overlaps and nothing is lost between them.`,
    exam: 'To find where subnets start, take 256 minus the last part of the mask that is not 255 or 0. For 255.255.255.192 that is 64: .0, .64, .128, .192.' }),
  lab('p4', 'Fit networks of different sizes', ['legs', 'vlans'], { k: { any: 3 }, needs: d => { const a = d.pick([[100, 50, 20], [60, 25, 10], [55, 28, 12], [110, 40, 25], [50, 20, 6], [120, 60, 30]]); return d.some(a, 3); } }, {
    ticket: x => `You have ${B(x)} for ${needs(x)}. Give each network the smallest size that is large enough, or they will not all fit. ${THEN}`,
    hint: x => `${sizes(x)} Place the largest network first, then the next smaller one right behind it.`,
    why: x => `${sizes(x)} With the largest first, every network starts at an address that fits its size.`,
    exam: 'Different sizes in one block are called VLSM (variable length subnet masks). Start with the largest network.' }),
  lab('p5', 'Address offices and their links', ['pair', 'trio'], { k: { any: 2, trio: 3 }, needs: (d, k) => d.some(k === 2 ? d.pick([[50, 20], [25, 12], [100, 50], [60, 10]]) : d.pick([[50, 25, 10], [100, 50, 25], [25, 12, 10]]), k) }, {
    ticket: x => `You have ${B(x)} for ${needs(x)}, and for the ${x.plan.rows.filter(r => r.link).length > 1 ? 'links' : 'link'} between the routers. ${THEN}`,
    hint: x => `${sizes(x)} A link between two routers is a network of its own, with 2 devices: a /30. Keep the links for the end of the block.`,
    why: x => `A plan that fits: ${list(x.plan.rows.map((r, i) => `${r.name} ${cidr(x.plan.sol[i].net, x.plan.sol[i].prefix)}`))}. Each router also got a route to the networks behind the others.`,
    exam: 'A /30 has 4 addresses and 2 for devices, which is what a link between two routers needs.' }),
  lab('p6', 'Hand out your own addresses with DHCP', ['legs', 'vlans'], { k: { any: 2 }, needs: d => d.some(d.pick([[50, 20], [100, 50], [25, 12], [60, 30]]), 2), dhcp: true }, {
    ticket: x => `You have ${B(x)} for ${needs(x)}. Plan both networks. SRV1 gets a fixed address and hands out the others of ${lans(x)[0].name} with DHCP. ${list(lans(x)[1].hosts)} gets an address by hand.`,
    hint: x => `${sizes(x)} In the settings of SRV1, set its own address first, then turn on DHCP server. It needs the gateway and the mask of the network it serves. Then type <code>ipconfig /renew</code> on ${list(lans(x)[0].hosts.slice(1))}.`,
    why: 'The server hands out an address, the mask and the gateway together. It needs a fixed address itself, outside the range that it gives away.',
    exam: 'A DHCP scope belongs to one subnet. Its mask and its gateway (router option) have to match that subnet.' }),
];
