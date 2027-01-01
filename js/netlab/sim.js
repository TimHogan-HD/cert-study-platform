// Runs the network that the reader built, one frame at a time. Nothing is looked up from the drawing: a ping works only
// if every frame of it finds its way, so a wrong VLAN, mask or route fails here for the same reason as on real equipment.
// Every frame on every cable is kept as bytes (packets.js) for the analyzer. The object that makeSim() returns answers the
// same calls as js/net/engine.js, so the consoles of js/net/ work on both. What it leaves out is listed in page.js.
import { ip2n, n2ip, inNet, isIp, isApipa, isPrivate, mask2ip, pmask, bcast } from '../net/ip.js';
import { decide, ruleText } from '../net/acl.js';
import { macDash } from '../net/common.js';
import { encode, BCAST } from './packets.js';
import { linkAt, portsOf, SITES, TRANSIT, lineOf } from './model.js';
import { join, scan } from './wifi.js';
import { makeNat } from './nat.js';
import { makeFirewall, what } from './firewall.js';

const norm = m => macDash(m).toLowerCase().replace(/-/g, ':'), ZERO = '00:00:00:00:00:00', ANY = '0.0.0.0', ALL = '255.255.255.255';
const KEEP = 4000; // frames kept
const TTL = { win: 128, linux: 64, 'ios-sw': 255, 'ios-rtr': 255, fw: 255, inet: 255 };

export function makeSim(net) {
  const D = () => net.devices, rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const epoch = Date.now(), frames = [], drops = [];
  let clock = 0, queue = [], order = 0, no = 0, pid = 0, ipid = rand(1000, 30000), muted = false, depth = 0, lastPing = -9;
  const macs = {}, waiting = new Set(), pending = new Map(), conns = new Map(), seen = {}; // macs: what each switch has learned, 'vlan|mac' to port
  const hits = {}, hitKey = (dev, name, rule) => `${dev}|${name}|${rule.seq} ${ruleText(rule)}`; // how often each rule of each access list matched
  const api = { frames, drops, epoch, onchange: null };
  const nat = makeNat({ dev: k => D()[k], now: () => Math.max(clock, (Date.now() - epoch) / 1000), ifs: k => ifs(k), listed: (k, list, p) => permits(k, list, p).ok });

  const fw = makeFirewall({ dev: k => D()[k], now: () => Math.max(clock, (Date.now() - epoch) / 1000), ifs: k => ifs(k) }), came = new WeakMap(); // came: what the firewall found out about a packet when it came in

  // ---------- time ----------
  const at = (dt, fn) => { const e = { t: clock + dt, o: order++, fn }; queue.push(e); return e; };
  function pump(done) {
    for (let guard = 0; queue.length && !done?.() && guard < 20000; guard++) {
      let k = 0; for (let i = 1; i < queue.length; i++) if (queue[i].t < queue[k].t || (queue[i].t === queue[k].t && queue[i].o < queue[k].o)) k = i;
      const e = queue.splice(k, 1)[0]; if (e.off) continue;
      clock = Math.max(clock, e.t); e.fn();
    }
  }
  const hop = () => .00012 + Math.random() * .0002; // one cable and the device behind it
  /* Everything a command makes happen runs inside one of these, to the last frame. */
  function op(fn) {
    if (!depth) { sync(); clock = Math.max(clock, (Date.now() - epoch) / 1000); }
    depth++; try { return fn(); } finally { if (!--depth) { pump(); if (!muted) api.onchange?.(); } }
  }
  /* Answers a question about the network ("can it reach it?") and leaves no trace: no frames, nothing learned. */
  function quiet(fn) {
    if (muted) return fn();
    const keep = JSON.stringify([macs, Object.entries(D()).map(([k, d]) => [k, d.arp]), hits, nat.tables, fw.tables, fw.used]), c = clock;
    muted = true; try { return op(fn); } finally { muted = false; clock = c; const [m, a, h, t, ft, fu] = JSON.parse(keep); for (const [o, was] of [[macs, m], [hits, h], [nat.tables, t], [fw.tables, ft], [fw.used, fu]]) { Object.keys(o).forEach(k => delete o[k]); Object.assign(o, was); } a.forEach(([k, v]) => { D()[k].arp = v; }); }
  }
  /* Waits for the packet that `take` accepts, sending again at the given times. Returns what take returned, or the failure. */
  function wait(w, send, tries, limit) {
    waiting.add(w); const evs = [0, ...tries].map((t, i) => at(t, () => send(i))); evs.push(at(limit, () => { w.out ??= { fail: 'timeout' }; }));
    pump(() => w.out); evs.forEach(e => { e.off = true; }); waiting.delete(w); return w.out || { fail: 'timeout' };
  }
  /* Why a packet got no further, in words. mild: it is often normal, so it explains a failure but is not one by itself. */
  const drop = (dev, why, p, mild) => { if (!muted) drops.push({ t: clock, dev, why, pid: p?.pid, mild: !!mild }); };

  // ---------- cables and ports ----------
  const adminUp = (dev, port) => { const d = D()[dev]; if (d.nics) return d.nics[0].up && !d.nics[0].adminOff && !d.nics[0].adminDown; if (d.kind === 'ap') return true; if (d.ports) return !d.ports[port].shut && !d.ports[port].err; return !d.ifs[port].shut; };
  const far = (l, dev, port) => (l.a[0] === dev && l.a[1] === port ? l.b : l.a);
  const linkUp = l => adminUp(...l.a) && adminUp(...l.b);
  const portUp = (dev, port) => { const l = linkAt(net, dev, port); return !!l && linkUp(l); };
  /* Wi-Fi: every laptop joins the best access point it can. wave: what join() in wifi.js found for each. A link of its own for each,
     so the rest of the lab treats it like a cable. */
  const wave = {};
  function radio() {
    const keep = net.links.filter(l => !l.air), now = []; Object.keys(wave).forEach(k => { if (!D()[k]?.wifi) delete wave[k]; });
    for (const [k, d] of Object.entries(D())) {
      if (!d.wifi) continue; const w = wave[k] = d.nics[0].adminOff ? { why: 'its Wi-Fi is switched off' } : join(net, k); if (w.ap) now.push({ id: `w-${k}-${w.ap}`, air: true, a: [k, 'eth0'], b: [w.ap, `w:${k}`] });
    }
    if (now.length || keep.length < net.links.length) net.links = [...keep, ...now];
  }
  /* Brings what devices know in line with the cables and the settings, as link lights and time would. Returns the PCs that just came online. */
  function sync() {
    const woke = []; radio();
    for (const [k, w] of Object.entries(wave)) { // another network asks for a new address, and after a walk to another access point the switches learn the new way
      const d = D()[k], key = w.ap && `${w.ssid}|${w.vlan}`, m = norm(d.nics[0].mac); if (!key) continue; if (d.wifi.key && d.wifi.key !== key) d.nics[0].disconnected = true;
      if (d.wifi.at !== w.ap) for (const t of Object.values(macs)) for (const e of Object.keys(t)) if (e.endsWith(m)) delete t[e]; Object.assign(d.wifi, { key, at: w.ap });
    }
    for (const [k, d] of Object.entries(D())) {
      if (d.nics) {
        const n = d.nics[0], up = portUp(k, 'eth0'); if (n.disconnected && up && n.dhcp) woke.push(k); n.disconnected = !up;
        const now = `${n.ip}/${n.prefix}`; if (seen[k] && seen[k] !== now) d.arp = {}; seen[k] = now;
      }
      if (d.ports) { const t = macs[k] ||= {}; for (const [e, p] of Object.entries(t)) if (!portUp(k, p) || !carries(d, p, +e.split('|')[0])) delete t[e]; }
    }
    const real = new Set(allIfs().flatMap(i => [i.ip, ...(i.nat ? nat.owned(i.dev, i) : [])].map(ip => `${ip}|${i.mac}`))); // an address that moved or left runs out of every ARP table
    for (const d of Object.values(D())) for (const [ip, m] of Object.entries(d.arp)) if (!real.has(`${ip}|${norm(m)}`)) delete d.arp[ip];
    for (const k of Object.keys(macs)) if (!D()[k]) delete macs[k];
    blocked = tree();
    return woke;
  }

  // ---------- switches ----------
  const carries = (d, port, v) => { const p = d.ports[port]; return p.mode === 'trunk' ? p.allowed.includes(v) : p.vlan === v; };
  /* Spanning tree: cables between switches that would close a loop are blocked at one end. The switch with the lowest MAC
     address is the root. One tree for all VLANs. */
  let blocked = { off: new Set(), root: {}, up: {} };
  function tree() {
    const sw = Object.keys(D()).filter(k => D()[k].ports).sort((a, b) => (norm(D()[a].mac) < norm(D()[b].mac) ? -1 : 1)), off = new Set(), root = {}, up = {}, dist = {};
    const links = net.links.filter(l => D()[l.a[0]].ports && D()[l.b[0]].ports && linkUp(l));
    for (const r of sw) {
      if (root[r]) continue;
      root[r] = r; dist[r] = 0; const q = [r];
      while (q.length) { const s = q.shift(); for (const l of links) for (const [x, y] of [[l.a, l.b], [l.b, l.a]]) if (x[0] === s && !root[y[0]]) { root[y[0]] = r; dist[y[0]] = dist[s] + 1; up[y[0]] = y[1]; q.push(y[0]); } }
    }
    for (const l of links) { if (up[l.a[0]] === l.a[1] || up[l.b[0]] === l.b[1]) continue; const [a, b] = [l.a, l.b]; off.add((dist[a[0]] - dist[b[0]] || sw.indexOf(a[0]) - sw.indexOf(b[0])) > 0 ? a.join() : b.join()); }
    return { off, root, up };
  }
  function bridge(dev, port, f, vid) { // port null: from the switch's own management interface
    const d = D()[dev];
    if (port) {
      const p = d.ports[port]; if (blocked.off.has(`${dev},${port}`)) return;
      if (p.mode === 'trunk') { vid = f.vlan || p.native || 1; if (!p.allowed.includes(vid)) return drop(dev, `${port} is a trunk that does not allow VLAN ${vid}`, f); } else { vid = p.vlan; if (f.vlan && f.vlan !== vid) return drop(dev, `${port} is an access port in VLAN ${vid}, and the frame came with a tag for VLAN ${f.vlan}`, f); }
      if (!d.vlans[vid]) return drop(dev, `VLAN ${vid} does not exist on this switch`, f);
      macs[dev][`${vid}|${f.src}`] = port;
      const s = d.svi[vid]; if (s && !s.shut && (f.dst === BCAST || f.dst === norm(d.mac))) { input(dev, ifs(dev).find(i => i.name === 'Vlan' + vid), { ...f, vlan: 0 }); if (f.dst !== BCAST) return; }
    }
    const known = f.dst !== BCAST && macs[dev][`${vid}|${f.dst}`]; if (known && known === port) return;
    const outs = known ? [known] : Object.keys(d.ports).filter(p => p !== port && portUp(dev, p) && carries(d, p, vid) && !blocked.off.has(`${dev},${p}`));
    if (!outs.length) return drop(dev, `no other port that is up carries VLAN ${vid}`, f, true);
    for (const o of outs) { const p = d.ports[o]; send(dev, o, { ...f, vlan: p.mode === 'trunk' && vid !== (p.native || 1) ? vid : 0 }); }
  }

  // ---------- access points ----------
  /* An access point passes frames between its laptops and its cable. Each of its networks can have a VLAN, whose tag the frame then carries on the cable. */
  function relay(dev, port, f) {
    const from = port === 'LAN' ? null : port.slice(2), vid = from ? wave[from].vlan : f.vlan || 0, all = f.dst === BCAST;
    const to = net.links.filter(l => l.air && l.b[0] === dev && l.a[0] !== from && wave[l.a[0]].vlan === vid && (all || norm(D()[l.a[0]].nics[0].mac) === f.dst));
    to.forEach(l => send(dev, l.b[1], { ...f, vlan: 0 })); if (from ? to.length && !all : to.length) return;
    if (!from) return drop(dev, D()[dev].ssids.some(s => s.name && (s.vlan || 0) === vid) ? 'nobody on its Wi-Fi has this address' : vid ? `none of its Wi-Fi networks belongs to VLAN ${vid}` : 'the frame came without a VLAN tag, and all of its Wi-Fi networks have one', f, true);
    if (!portUp(dev, 'LAN')) return drop(dev, 'its cable to the network has no link', f); send(dev, 'LAN', { ...f, vlan: vid });
  }

  // ---------- frames ----------
  function send(dev, port, f) {
    const l = linkAt(net, dev, port); if (!l || !linkUp(l)) return;
    const [to, tp] = far(l, dev, port);
    if (!muted) { frames.push({ no: ++no, t: clock, link: l.id, from: dev, to, pid: f.pid, bytes: encode(f) }); if (frames.length > KEEP) frames.splice(0, frames.length - KEEP); }
    if (l.air) { const k = l.a[0], w = wave[k]; if (Math.random() < w.loss) return drop(dev, `this frame got lost on the Wi-Fi of ${k}. ${w.by.length ? `${w.by.join(' and ')} sends on a channel that overlaps with channel ${w.ch}` : `The signal is weak there (${w.rssi} dBm)`}`, f); }
    at(l.air ? hop() * 8 : hop(), () => { const d = D()[to]; if (d.ports) return bridge(to, tp, f); if (d.kind === 'ap') return relay(to, tp, f); take(to, tp, f); });
  }
  function take(dev, port, f) {
    const list = ifs(dev).filter(i => i.port === port), i = list.find(x => (x.vlan || 0) === (f.vlan || 0));
    if (!i) { if (f.dst === BCAST || list.some(x => x.mac === f.dst)) drop(dev, f.vlan ? `${D()[dev].ifs ? `no subinterface of ${port}` : 'nothing here'} is set to VLAN ${f.vlan}` : `${port} expects tagged frames, and this one has no tag`, f); return; }
    input(dev, i, f);
  }

  // ---------- addresses and routes ----------
  /* The layer 3 interfaces of a device: a network card, a router's interfaces and subinterfaces, a switch's VLAN interfaces. */
  function ifs(dev) {
    const d = D()[dev]; if (d.kind === 'ap') return [];
    if (d.nics) { const n = d.nics[0]; return [{ dev, name: n.name, port: 'eth0', vlan: 0, ip: n.ip, prefix: n.prefix, mac: norm(n.mac), up: portUp(dev, 'eth0') }]; }
    if (d.ports) return Object.entries(d.svi).map(([v, s]) => ({ dev, name: 'Vlan' + v, svi: +v, ip: s.ip, prefix: s.prefix, mac: norm(d.mac), up: !s.shut && !!d.vlans[v] && Object.keys(d.ports).some(p => portUp(dev, p) && carries(d, p, +v)) }));
    return Object.entries(d.ifs).filter(([, i]) => i.phys || i.dot1q).map(([name, i]) => { const p = i.parent || name; return { dev, name, port: p, vlan: i.dot1q || 0, ip: i.ip, prefix: i.prefix, mac: norm(d.ifs[p].mac), up: !i.shut && portUp(dev, p), helper: i.helper, nat: i.nat, acl: i.acl, access: i.access }; });
  }
  const allIfs = () => Object.keys(D()).flatMap(ifs).filter(i => i.ip);
  const isFw = dev => D()[dev].kind === 'fw', isRouter = dev => D()[dev].kind === 'ios-rtr' || isFw(dev);
  function route(dev, dst) {
    const d = D()[dev], mine = ifs(dev).filter(i => i.ip && i.up), on = mine.filter(i => inNet(dst, i.ip, i.prefix)).sort((a, b) => b.prefix - a.prefix)[0];
    const st = isRouter(dev) ? d.routes.filter(r => inNet(dst, r.net, r.prefix)).sort((a, b) => b.prefix - a.prefix) : [{ via: d.nics ? d.nics[0].gw : d.defaultGw }];
    if (on && !(st[0]?.prefix > on.prefix)) return { i: on, nh: dst };
    for (const r of st) { const i = r.via && mine.find(x => inNet(r.via, x.ip, x.prefix) && (!r.device || r.device === x.name)); if (i) return { i, nh: r.via }; }
    return on ? { i: on, nh: dst } : null;
  }
  const pkt = (src, dst, body, dev) => ({ src, dst, ttl: TTL[D()[dev].kind], id: (ipid = (ipid + 1) & 0xffff), ...body, pid: ++pid });
  const out = (i, f) => (i.svi ? bridge(i.dev, null, f, i.svi) : send(i.dev, i.port, { ...f, vlan: i.vlan }));
  const frame = (i, mac, p) => ({ dst: mac, src: i.mac, ip: p, pid: p.pid });
  /* Sends a packet on its way. failed(why) is called when it can't even leave: no route, or no answer to ARP. */
  function sendIp(dev, p, failed = () => { }) {
    if (ifs(dev).some(i => i.ip === p.dst)) return at(.00002, () => deliver(dev, ifs(dev).find(i => i.ip === p.dst), p));
    const r = route(dev, p.dst); if (!r) { drop(dev, D()[dev].nics && !D()[dev].nics[0].gw ? `${p.dst} is in another network, and it has no default gateway` : `it has no route to ${p.dst}`, p); return failed('noroute'); }
    const d = D()[dev], mac = p.dst === bcast(r.i.ip, r.i.prefix) ? BCAST : d.arp[r.nh]; if (mac) return out(r.i, frame(r.i, norm(mac), p));
    const key = `${dev}|${r.nh}`, q = pending.get(key); if (q) return q.push([p, failed]);
    pending.set(key, [[p, failed]]);
    const ask = () => { if (pending.has(key)) out(r.i, { dst: BCAST, src: r.i.mac, arp: { op: 1, smac: r.i.mac, sip: r.i.ip, tmac: ZERO, tip: r.nh }, pid: ++pid }); };
    ask(); [1, 2].forEach(t => at(t, ask));
    at(3, () => { const left = pending.get(key); if (!left || left.done) return; pending.delete(key); drop(dev, `nobody on ${r.i.name} answered the ARP question "Who has ${r.nh}?"`, p); left.forEach(([, no]) => no('arp', r)); });
  }
  const learn = (dev, ip, mac) => {
    D()[dev].arp[ip] = mac; const key = `${dev}|${ip}`, q = pending.get(key); if (!q) return;
    pending.delete(key); q.done = true; q.forEach(([p, no]) => sendIp(dev, p, no));
  };

  // ---------- a frame arrives ----------
  function input(dev, i, f) {
    if (f.dst !== BCAST && f.dst !== i.mac) return; // meant for someone else: the network card ignores it
    if (f.arp) {
      const a = f.arp; if (!i.ip) return;
      if (a.op === 1 && a.sip !== i.ip && (a.tip === i.ip || (i.nat && nat.owned(dev, i).includes(a.tip)))) {
        if (!inNet(a.sip, i.ip, i.prefix)) return drop(dev, `${a.sip} asks for its address from outside ${n2ip(ip2n(i.ip) & pmask(i.prefix))}/${i.prefix}, so it gives no answer`, f);
        learn(dev, a.sip, a.smac); out(i, { dst: a.smac, src: i.mac, arp: { op: 2, smac: i.mac, sip: a.tip, tmac: a.smac, tip: a.sip }, pid: ++pid });
      } else if (a.op === 2 && a.tip === i.ip) learn(dev, a.sip, a.smac);
      return;
    }
    const was = f.ip; let p = was;
    if (isRouter(dev)) { if (blocks(dev, i, 'in', p, p)) return; if (i.nat === 'outside') p = nat.incoming(dev, i, p); }
    if (isFw(dev) && p.dst !== ALL) {
      const e = fw.enter(dev, i, p); p = e.p; came.set(p, e);
      if (ifs(dev).some(x => x.ip === p.dst) && !p.udp?.data?.dhcp) { // for the firewall itself
        if (p.icmp?.type === 8 && !i.access?.includes('ping')) return drop(dev, `${i.name} does not answer a ping, because administrative access for PING is off there`, p);
        if (!p.icmp && !answer(dev, p)) return drop(dev, `the firewall offers nothing on ${what(p)} of its own address, and no port forward fits`, p);
        return p.icmp ? deliver(dev, i, p) : undefined;
      }
    }
    if (p.udp?.data?.dhcp) return dhcpIn(dev, i, p);
    if (ifs(dev).some(x => x.ip === p.dst) || (i.ip && p.dst === bcast(i.ip, i.prefix))) return deliver(dev, i, p);
    if (isRouter(dev)) return forward(dev, i, p, was);
    if (D()[dev].kind === 'inet') return internet(dev, i, p);
    drop(dev, `the packet is for ${p.dst}, which is not its address`, p);
  }
  const icmpError = (dev, i, p, type, code, ttl) => { if (!p.icmp || p.icmp.type === 8) sendIp(dev, { ...pkt(i.ip, p.src, { icmp: { type, code, orig: p } }, dev), ...(ttl ? { ttl } : {}) }); };
  /* Does this access list let the packet through? Counts the rule that decided. */
  function permits(dev, name, p) {
    const r = decide(D()[dev].acls?.[name], p); if (r.rule) { const k = hitKey(dev, name, r.rule); hits[k] = (hits[k] || 0) + 1; }
    return r;
  }
  /* The access list on an interface, for packets that come in or go out there. was: the packet as it arrived, for the answer to its sender. */
  function blocks(dev, i, way, p, was, from = i) {
    const name = i.acl?.[way]; if (!name) return false;
    const r = permits(dev, name, p); if (r.ok) return false;
    drop(dev, `access list ${name} (${i.name}, ${way}) blocks it. ${r.rule ? `Rule ${r.rule.seq} decides: ${ruleText(r.rule).replace(/ +/g, ' ')}` : 'No rule fits, and every list ends with a hidden deny'}`, p);
    if (was.dst !== ALL) icmpError(dev, from, was, 3, 13);
    return true;
  }
  /* On its way through a router: the route first, then NAT, then the access list of the interface where it leaves. was: as it arrived. */
  function forward(dev, i, p, was = p) {
    if (p.ttl <= 1) { icmpError(dev, i, was, 11, 0); return drop(dev, 'its time to live ran out (TTL 0)', p, true); }
    if (isFw(dev) && fw.forged(dev, i, was.src)) return drop(dev, `it has no route back to ${was.src} through ${i.name}, so it takes the address for a forged one (reverse path check)`, p);
    const r = route(dev, p.dst); if (!r) { icmpError(dev, i, was, 3, 0); return drop(dev, `it has no route to ${p.dst}`, p); }
    if (isFw(dev) && !came.get(p)?.s) { const v = fw.judge(dev, i, r.i, came.get(p) || { p }); if (v.why) return drop(dev, v.why, p); p = v.p; }
    p.hops?.push(i.ip); let q = { ...p, ttl: p.ttl - 1 };
    if (i.nat === 'inside' && r.i.nat === 'outside') { q = nat.outgoing(dev, r.i, q); if (q.full) { icmpError(dev, i, was, 3, 1); return drop(dev, `every address of the NAT pool ${q.full} is in use`, p); } }
    if (isRouter(dev) && blocks(dev, r.i, 'out', q, was, i)) return;
    sendIp(dev, q, () => icmpError(dev, i, was, 3, 1));
  }
  /* The provider and everything behind it. Two routers stand between a customer line and a site. */
  function internet(dev, i, p) {
    if (isPrivate(p.src)) return drop(dev, `the packet comes from ${p.src}, a private address. No answer could find its way back, so the provider drops it. It needs NAT on its way out`, p);
    if (!SITES[p.dst]) {
      if (ifs(dev).some(x => inNet(p.dst, x.ip, x.prefix))) return forward(dev, i, p); // another customer
      icmpError(dev, i, p, 3, 0); return drop(dev, isPrivate(p.dst) ? `${p.dst} is a private address, and those do not exist on the internet` : `nothing in this lab's internet has the address ${p.dst}`, p);
    }
    if (p.ttl <= 1) { icmpError(dev, i, p, 11, 0); return drop(dev, 'its time to live ran out (TTL 0)', p, true); }
    p.hops?.push(i.ip); const site = SITES[p.dst], core = p.dst === TRANSIT;
    if (p.ttl <= 2 && !core) { at(SITES[TRANSIT].ms / 1000, () => icmpError(dev, { ip: TRANSIT }, p, 11, 0, 254)); return drop(dev, 'its time to live ran out (TTL 0)', p, true); }
    if (!core) p.hops?.push(TRANSIT);
    at(site.ms / 1000, () => deliver(dev, { ip: p.dst }, { ...p, ttl: p.ttl - (core ? 1 : 2) }, site, core ? 63 : 62));
  }
  /* The packet is for this device, or for a site (h) of the internet, whose answers arrive with the TTL that is left then. */
  function deliver(dev, i, p, h = D()[dev], ttl) {
    const back = (body, more) => sendIp(dev, { ...pkt(p.dst, p.src, body, dev), ...(ttl ? { ttl } : {}), ...more });
    if (p.icmp) {
      if (p.icmp.type !== 8) return answer(dev, p);
      if (h.fw?.icmp === false) return drop(dev, 'its firewall blocks ping', p);
      return back({ icmp: { ...p.icmp, type: 0 } });
    }
    if (p.udp) {
      const q = p.udp.data?.dns; if (answer(dev, p)) return;
      if (q && !q.reply && p.udp.dport === 53 && h.svc?.dns) {
        const say = a => back({ udp: { sport: 53, dport: p.udp.sport, data: { dns: { ...q, reply: true, ...a } } } });
        return ttl ? say(publicDns(q.q, q.type)) : asksOutside(dev, q.q, q.type) ? ask(dev, p, q, say) : say(lookup(q.q, q.type));
      }
      drop(dev, `nothing listens on UDP port ${p.udp.dport}`, p, p.udp.dport !== 53);
      return icmpError(dev, i, p, 3, 3, ttl);
    }
    if (!answer(dev, p)) server(dev, p, h, back);
  }
  /* Gives a packet to the command that is waiting for it. */
  function answer(dev, p) { for (const w of waiting) if (w.dev === dev && !w.out) { const o = w.take(p); if (o) { if (o !== true) w.out = o; return true; } } return false; }

  // ---------- TCP and the web server ----------
  const connKey = p => `${p.dst}:${p.tcp.dport}|${p.src}:${p.tcp.sport}`;
  function server(dev, p, d, reply) {
    const t = p.tcp, k = connKey(p), c = conns.get(k), back = (flags, seq, ack, data) => reply({ tcp: { sport: t.dport, dport: t.sport, flags, seq, ack, data, win: 64240 } }, { df: true });
    if (t.flags === 'S') {
      const open = (d.listen || (d.kind.startsWith('ios') ? [[22]] : [])).some(l => l[0] === t.dport), allowed = !d.fw || d.fw.allow.includes(t.dport);
      if (!allowed && d.kind === 'win') return drop(dev, `its firewall drops TCP port ${t.dport} and says nothing`, p);
      if (!open) { drop(dev, `nothing listens on TCP port ${t.dport}, so it refuses with a reset (RST)`, p); return back('RA', 0, t.seq + 1); }
      const isn = rand(1e6, 4e9); conns.set(k, { seq: isn + 1, ack: t.seq + 1 }); return back('SA', isn, t.seq + 1);
    }
    if (!c || t.flags.includes('R')) return;
    const len = t.data?.length || 0;
    if (len && t.seq < c.ack) { if (c.sent) back('PA', c.sent[0], c.ack, c.sent[1]); } // sent again, because the answer got lost
    else if (len) {
      c.ack = t.seq + len; back('A', c.seq, c.ack);
      const [, verb, path] = t.data.match(/^(\w+) (\S+)/) || [], ok = path === '/', page = `<h1>${ok ? d.http?.title || dev : '404 Not Found'}</h1>`;
      const r = `HTTP/1.1 ${ok ? '200 OK' : '404 Not Found'}\r\nServer: ${d.http?.server}\r\nContent-Type: text/html\r\nContent-Length: ${page.length}\r\n\r\n${verb === 'HEAD' ? '' : page}`;
      at(.0008, () => { c.sent = [c.seq, r]; back('PA', c.seq, c.ack, r); c.seq += r.length; });
    }
    if (t.flags.includes('F')) { c.ack = t.seq + len + 1; back('FA', c.seq, c.ack); conns.delete(k); }
  }
  /* The address a device sends from to reach dst. Nothing if it can't send at all. */
  const srcIp = (dev, dst) => {
    const mine = ifs(dev), ip = mine.some(i => i.ip === dst) ? dst : route(dev, dst)?.i.ip, n = D()[dev].nics?.[0]; if (ip) return ip;
    drop(dev, n && !portUp(dev, 'eth0') ? D()[dev].wifi ? `it is on no Wi-Fi: ${wave[dev]?.why || 'not connected'}` : 'it has no working cable' : !mine.some(i => i.ip && i.up) ? 'it has no address on a working interface' : n && !n.gw ? `${dst} is in another network, and it has no default gateway` : `it has no route to ${dst}`);
  };
  /* Opens a connection, and with opt.http = { host, verb, ua } also fetches the page. state: open, closed, filtered or unreach. */
  const tcp = (dev, dst, port, opt = {}) => op(() => {
    const src = srcIp(dev, dst); if (!src) return { state: 'unreach', t: { ok: false, fail: 'noroute', hops: [] } };
    const sport = rand(49200, 65000), isn = rand(1e6, 4e9), hops = [];
    const say = (flags, seq, ack, data) => sendIp(dev, { ...pkt(src, dst, { tcp: { sport, dport: port, flags, seq, ack, data } }, dev), df: true, hops: flags === 'S' ? hops : undefined }, why => { w.out ??= { fail: why }; });
    const w = { dev, take: p => {
      if (p.icmp?.orig?.tcp?.sport === sport) return { fail: 'netunreach' };
      if (!p.tcp || p.tcp.dport !== sport || p.src !== dst) return false;
      return p.tcp.flags.includes('R') ? { state: 'closed' } : { state: 'open', p };
    } };
    const r = wait(w, () => say('S', isn), [1, 3], 7), t = { ok: !!r.state, fail: r.fail, hops: hopList(hops, dst) };
    if (r.state !== 'open') return { state: r.state || (r.fail === 'timeout' ? 'filtered' : 'unreach'), t };
    let seq = isn + 1, ack = r.p.tcp.seq + 1; say('A', seq, ack);
    let page = null;
    if (opt.http) {
      const q = `${opt.http.verb || 'GET'} ${opt.http.path || '/'} HTTP/1.1\r\nHost: ${opt.http.host}\r\nUser-Agent: ${opt.http.ua}\r\nAccept: */*\r\n\r\n`;
      const g = { dev, take: p => (!p.tcp || p.tcp.dport !== sport ? false : p.tcp.data ? { p } : true) }, a = wait(g, () => say('PA', seq, ack, q), [.4, 1.2, 2.8], 5);
      seq += q.length; if (a.p) { page = a.p.tcp.data; ack = a.p.tcp.seq + page.length; say('A', seq, ack); }
    }
    const e = { dev, take: p => (p.tcp?.dport === sport && p.tcp.flags.includes('F') ? { p } : p.tcp?.dport === sport) }, b = wait(e, () => say('FA', seq, ack), [], 2);
    if (b.p) say('A', seq + 1, b.p.tcp.seq + 1);
    return { state: 'open', t, page };
  });

  // ---------- ping and traceroute ----------
  const hopList = (hops, dst) => [...hops, dst].map(ip => ({ ip, ms: .4, dev: owner(ip) }));
  const cant = (dev, why, r) => (why === 'arp' ? { ok: false, fail: 'arp', at: dev, from: r.i.ip, nh: r.nh, hops: [] } : { ok: false, fail: why, at: dev, hops: [] });
  const stuck = dev => { const d = D()[dev]; return d.nics && !portUp(dev, 'eth0') ? 'linkdown' : 'noroute'; };
  function probe(dev, dst, ttl, udp, seq) {
    const src = srcIp(dev, dst), id = d16(dev), hops = [], t0 = clock, port = 33434 + seq; if (!src) return { ...cant(dev, stuck(dev)), dead: true };
    const mine = o => o && (udp ? o.udp?.dport === port && o.src === src : o.icmp?.id === id && o.icmp?.seq === seq);
    const w = { dev, take: p => {
      const i = p.icmp; if (!i) return false;
      if (!udp && i.type === 0 && i.id === id && i.seq === seq) return { ok: true, ttl: p.ttl };
      if (!i.orig || !mine(i.orig)) return false;
      if (i.type === 11) return { by: p.src, fail: 'ttl' };
      if (i.code === 3) return { ok: true };
      return { by: p.src, fail: i.code === 1 ? 'arp' : 'netunreach', filtered: i.code === 13 };
    } };
    const body = udp ? { udp: { sport: 40000 + (id & 1023), dport: port, data: { zeros: 32 } } } : { icmp: { type: 8, id, seq } };
    const r = wait(w, () => { const p = pkt(src, dst, body, dev); sendIp(dev, { ...p, ttl: ttl || p.ttl, hops }, (why, x) => { w.out ??= { ...cant(dev, why, x), dead: true }; }); }, [], 4);
    if (r.dead) return r;
    const ms = (clock - t0) * 1000;
    if (r.ok) return { ok: true, hops: hopList(hops, dst), rtt: ms, ttl: r.ttl, local: owner(dst) === dev };
    return { ok: false, fail: r.fail, filtered: r.filtered, hops: r.by ? [{ ip: r.by, ms: 1 }] : [], by: r.by, rtt: ms };
  }
  const ids = {}, d16 = dev => (D()[dev].kind === 'win' ? 1 : ids[dev] ||= rand(2, 60000)); let seqNo = 0;
  const ping = (dev, dst) => op(() => { clock = Math.max(clock, lastPing + 1); lastPing = clock; return probe(dev, dst, 0, false, (seqNo = (seqNo % 65535) + 1)); });
  /* One hop more each time, as tracert (ICMP) and traceroute (UDP) do it. */
  const trace = (dev, dst, how) => op(() => {
    const hops = []; let silent = 0, seq = 0, last = 0;
    const step = (ip, rtt) => { const ms = Math.max(.3, rtt - last); last = Math.max(last, rtt); return { ip, ms }; }; // each hop takes what it adds
    for (let ttl = 1; ttl <= 30 && silent < 2; ttl++) {
      let r; for (let k = 0; k < 3; k++) { r = probe(dev, dst, ttl, how === 'udp', how === 'udp' ? seq++ : (seqNo = (seqNo % 65535) + 1)); if (!r.ok && r.fail !== 'ttl') break; }
      if (r.ok) return { ok: true, hops: [...hops, step(dst, r.rtt)] };
      if (r.fail === 'ttl') { hops.push(step(r.by, r.rtt)); silent = 0; } else if (r.fail !== 'timeout') return { ...r, hops }; else silent++;
    }
    return { ok: false, fail: 'timeout', hops };
  });
  const trip = (dev, dst) => (isIp(dst) ? quiet(() => { const r = probe(dev, dst, 0, false, 65000); if (r.ok || r.fail !== 'timeout') return r; const o = owner(dst); return o && D()[o].fw?.icmp === false ? { ...r, ok: true } : r; }) : { ok: false, fail: 'badip' });

  // ---------- names ----------
  /* The DNS server knows every device that has an address, as if each had registered itself. */
  function lookup(name, type) {
    const z = '.' + net.domain;
    if (type === 'PTR') { const ip = name.replace(/\.in-addr\.arpa$/, '').split('.').reverse().join('.'), o = owner(ip); return o ? { auth: true, ans: [{ name, type, ttl: 3600, data: D()[o].hostname.toLowerCase() + z }] } : { rcode: 3, ans: [] }; }
    const k = name.endsWith(z) && Object.keys(D()).find(x => D()[x].kind !== 'inet' && D()[x].hostname.toLowerCase() === name.slice(0, -z.length)), i = k && ifs(k).find(x => x.ip);
    return !i ? { rcode: 3, auth: name.endsWith(z), ans: [] } : { auth: true, ans: type === 'A' ? [{ name, type, ttl: 3600, data: i.ip }] : [] };
  }
  const hasInternet = () => Object.values(D()).some(d => d.kind === 'inet'), FORWARD = '8.8.8.8';
  const fromPtr = name => name.replace(/\.in-addr\.arpa$/, '').split('.').reverse().join('.');
  /* What the DNS servers of the internet know: its sites. */
  function publicDns(name, type) {
    if (type === 'PTR') { const s = SITES[fromPtr(name)]; return s ? { ans: [{ name, type, ttl: 300, data: s.name }] } : { rcode: 3, ans: [] }; }
    const ip = Object.keys(SITES).find(x => SITES[x].name === name); return ip ? { ans: type === 'A' ? [{ name, type, ttl: 300, data: ip }] : [] } : { rcode: 3, ans: [] };
  }
  /* A DNS server of the lab asks 8.8.8.8 for names that are not its own, when there is an internet to ask. */
  const asksOutside = (dev, name, type) => hasInternet() && (type === 'PTR' ? !isPrivate(fromPtr(name)) : !name.endsWith('.' + net.domain));
  const asking = new Set();
  function ask(dev, p, q, say) {
    const key = `${p.src}|${p.udp.sport}|${q.id}`; if (asking.has(key)) return; asking.add(key); // the client asked again: still busy
    const id = rand(1, 65535), sport = rand(49200, 65000), src = srcIp(dev, FORWARD);
    const w = { dev, take: x => { if (x.udp?.dport !== sport || x.udp.data?.dns?.id !== id) return false; const { rcode, ans } = x.udp.data.dns; end({ rcode, ans }); return true; } };
    const end = a => { if (!asking.delete(key)) return; waiting.delete(w); give.off = true; say(a); }, give = at(2.5, () => end({ rcode: 2, ans: [] }));
    if (src) { waiting.add(w); sendIp(dev, pkt(src, FORWARD, { udp: { sport, dport: 53, data: { dns: { id, q: q.q, type: q.type } } } }, dev)); }
  }
  const resolve = (dev, name, opt = {}) => op(() => {
    const d = D()[dev], type = (opt.type || 'A').toUpperCase(); name = String(name).toLowerCase().replace(/\.$/, '');
    if (type === 'A' && isIp(name)) return { ok: true, answers: [{ name, type: 'A', data: name }], local: true };
    if (!opt.server && d.hosts?.[name]) return { ok: true, answers: [{ name, type: 'A', data: d.hosts[name] }], hostsFile: true };
    const ds = opt.server || (d.nics ? d.nics[0].dns?.[0] : d.nameServer); if (!ds) return { ok: false, err: 'noserver' };
    const q = type === 'PTR' || (isIp(name) && type !== 'A') ? (isIp(name) ? name.split('.').reverse().join('.') + '.in-addr.arpa' : name) : name.includes('.') ? name : `${name}.${net.domain}`;
    const real = type === 'PTR' || isIp(name) ? 'PTR' : type, self = ds.startsWith('127.') && d.svc?.dns, base = { server: ds, serverName: reverseName(ds) }, to = self && asksOutside(dev, q, real) ? FORWARD : ds, src = srcIp(dev, to); let r;
    if (self && to === ds) r = { ok: lookup(q, real) };
    else if (!src) return { ...base, ok: false, err: 'timeout' };
    else {
      const id = rand(1, 65535), sport = rand(49200, 65000), w = { dev, take: p => (p.udp?.data?.dns?.id === id && p.udp.dport === sport ? { ok: p.udp.data.dns } : p.icmp?.orig?.udp?.sport === sport ? { fail: 'refused' } : false) };
      r = wait(w, () => sendIp(dev, pkt(src, to, { udp: { sport, dport: 53, data: { dns: { id, q, type: real } } } }, dev), why => { w.out ??= { fail: why }; }), [1, 2], 4);
    }
    if (!r.ok) return { ...base, ok: false, err: 'timeout' };
    return { ...base, ok: r.ok.ans.length > 0, answers: r.ok.ans, qname: q, auth: r.ok.auth, err: r.ok.rcode === 3 ? 'nxdomain' : r.ok.rcode ? 'servfail' : r.ok.ans.length ? null : 'nodata', nodata: !r.ok.ans.length };
  });
  const ipFor = (dev, host) => { const r = resolve(dev, host); if (!r.ok) return { err: r.err, r }; const a = r.answers.filter(x => x.type === 'A').pop(); return a ? { ip: a.data, name: r.qname || host, r } : { err: 'nodata', r }; };

  // ---------- DHCP ----------
  const dhcpPkt = (src, dst, data, dev, reply, toRelay) => pkt(src, dst, { udp: { sport: reply ? 67 : data.giaddr ? 67 : 68, dport: reply && !toRelay ? 68 : 67, data: { dhcp: data } } }, dev);
  const shout = (i, p) => out(i, frame(i, BCAST, p));
  function dhcpIn(dev, i, p) {
    const d = D()[dev], m = p.udp.data.dhcp, mine = ifs(dev).some(x => x.ip === p.dst);
    if (m.op === 2) {
      if (isRouter(dev) && mine) { const o = ifs(dev).find(x => x.ip === m.giaddr); return o && shout(o, dhcpPkt(o.ip, ALL, m, dev, true)); } // the relay hands the answer to the client
      if (isRouter(dev) && p.dst !== ALL) return forward(dev, i, p);
      return answer(dev, p);
    }
    if (isRouter(dev)) {
      if (p.dst !== ALL) return mine ? undefined : forward(dev, i, p);
      if (!i.ip) return drop(dev, `${i.name} has no address, and routers do not pass broadcasts on`, p);
      if (!i.helper) return drop(dev, `routers do not pass broadcasts on, and ${i.name} has no ip helper-address`, p);
      return sendIp(dev, dhcpPkt(i.ip, i.helper, { ...m, giaddr: i.ip, hops: 1 }, dev));
    }
    const line = d.kind === 'inet' && lineOf(+i.name.split(' ')[1]); if ((!d.svc?.dhcp && !line) || !i.ip) return;
    const near = m.giaddr || m.ciaddr || i.ip, q = line || [d.svc.pool, ...(d.svc.pools || [])].find(x => x && inNet(near, x.net, x.prefix)), leases = d.leases ||= {};
    if (m.msg === 'Release') { delete leases[m.mac]; return; }
    if (!q || !inNet(near, q.net, q.prefix)) return drop(dev, `it has no address pool for the network of ${near}`, p);
    const taken = new Set([...Object.entries(leases).filter(([k]) => k !== m.mac).map(x => x[1]), q.gw]); let ip = leases[m.mac];
    if (!ip || !inNet(ip, q.net, q.prefix)) for (let n = ip2n(q.from); n <= ip2n(q.to); n++) if (!taken.has(n2ip(n))) { ip = n2ip(n); break; }
    if (!ip) return drop(dev, 'every address of its pool is taken', p);
    if (m.msg === 'Request' && m.server && m.server !== i.ip) return; // the client took another server's offer
    const ok = m.msg === 'Discover' || (m.want || m.ciaddr) === ip; if (ok && m.msg === 'Request') leases[m.mac] = ip;
    const r = { op: 2, msg: m.msg === 'Discover' ? 'Offer' : ok ? 'ACK' : 'NAK', xid: m.xid, mac: m.mac, giaddr: m.giaddr, hops: m.hops, bcast: true, yiaddr: ok ? ip : null, server: i.ip, lease: 691200, mask: mask2ip(q.prefix), prefix: q.prefix, gw: q.gw, dns: q.dns, domain: line ? undefined : net.domain };
    if (m.ciaddr) return sendIp(dev, dhcpPkt(i.ip, m.ciaddr, r, dev, true));
    return m.giaddr ? sendIp(dev, dhcpPkt(i.ip, m.giaddr, r, dev, true, true)) : shout(i, dhcpPkt(i.ip, ALL, r, dev, true));
  }
  const dhcp = (dev, nicName) => op(() => {
    const d = D()[dev], n = d.nics.find(x => !nicName || x.name.toLowerCase() === nicName.toLowerCase());
    if (!n) return { ok: false, err: 'noadapter' }; if (!n.dhcp) return { ok: false, err: 'static' }; if (!portUp(dev, 'eth0')) return { ok: false, err: 'media' };
    const xid = rand(1, 0x7fffffff), mac = norm(n.mac), i = () => ifs(dev)[0], ask = (o, kinds, tries, limit) => {
      const w = { dev, take: p => { const m = p.udp?.data?.dhcp; return m?.xid === xid && m.op === 2 ? kinds.includes(m.msg) ? { m } : true : false; } }, m = { op: 1, xid, mac, host: d.hostname, bcast: true, ...o };
      return wait(w, () => (o.ciaddr ? sendIp(dev, dhcpPkt(o.ciaddr, n.lease.server, m, dev), () => { }) : shout(i(), dhcpPkt(ANY, ALL, m, dev))), tries, limit).m;
    };
    let a = n.lease && n.ip && ask({ msg: 'Request', ciaddr: n.ip }, ['ACK', 'NAK'], [], 2);
    if (a?.msg !== 'ACK') {
      if (n.ip) { n.ip = null; n.prefix = 0; n.gw = null; n.lease = null; d.arp = {}; }
      const o = ask({ msg: 'Discover' }, ['Offer'], [4, 8], 16); a = o && ask({ msg: 'Request', want: o.yiaddr, server: o.server }, ['ACK', 'NAK'], [4], 8);
    }
    if (a?.msg !== 'ACK') {
      drop(dev, 'no DHCP server answered its Discover, so it gave itself a 169.254 address');
      const ip = `169.254.${rand(1, 254)}.${rand(1, 254)}`; Object.assign(n, { ip, prefix: 16, gw: null, dns: n.dnsStatic ? n.dns : [], lease: null }); seen[dev] = `${ip}/16`;
      return { ok: false, err: 'apipa', ip };
    }
    const now = new Date(), say = x => x.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' }).replace(' at ', ' ');
    Object.assign(n, { ip: a.yiaddr, prefix: a.prefix, gw: a.gw || null, dns: n.dnsStatic ? n.dns : a.dns ? [a.dns] : [], suffix: a.domain, lease: { server: a.server, dns: a.dns, got: say(now), exp: say(new Date(now.getTime() + 8 * 864e5)) } }); seen[dev] = `${n.ip}/${n.prefix}`;
    out(i(), { dst: BCAST, src: mac, arp: { op: 1, smac: mac, sip: n.ip, tmac: ZERO, tip: n.ip }, pid: ++pid }); // tells everyone, and would find a duplicate
    return { ok: true, ip: n.ip };
  });
  const release = dev => op(() => {
    const n = D()[dev].nics.find(x => x.dhcp && x.ip); if (!n) return false;
    if (n.lease) { sendIp(dev, dhcpPkt(n.ip, n.lease.server, { op: 1, msg: 'Release', xid: rand(1, 0x7fffffff), mac: norm(n.mac), ciaddr: n.ip, server: n.lease.server }, dev)); pump(); }
    Object.assign(n, { ip: null, prefix: 0, gw: null, dns: [], lease: null }); return true;
  });

  // ---------- what the consoles ask ----------
  const owner = ip => (allIfs().find(i => i.ip === ip && i.up) || allIfs().find(i => i.ip === ip))?.dev || null;
  const reverseName = ip => { if (SITES[ip] && hasInternet()) return SITES[ip].name; const o = owner(ip); return D()[o]?.kind === 'inet' ? 'gw.provider.example' : o && Object.values(D()).some(d => d.svc?.dns) ? `${D()[o].hostname.toLowerCase()}.${net.domain}` : null; };
  const neighbours = dev => portsOf(D()[dev]).flatMap(p => { const l = linkAt(net, dev, p); if (!l || !linkUp(l)) return []; const [k, q] = far(l, dev, p); return [{ port: p, dev: k, peer: q }]; });
  return Object.assign(api, {
    sim: true, net, rand, op, sync, ping, trace, tcp, trip, resolve, ipFor, dhcp, release, owner, reverseName, portUp, linkUp, neighbours, ifs, radio, air: k => wave[k], scan: k => scan(net, k),
    ifaces: () => allIfs().map(i => ({ ...i, seg: i.up ? 'up' : null })),
    hostSeg: n => { const k = Object.keys(D()).find(x => D()[x].nics?.includes(n)); return k && portUp(k, 'eth0') ? 'up' : null; },
    portState: (n, dev) => { const p = D()[dev]?.ports[n]; return !p ? 'missing' : p.shut ? 'disabled' : p.err ? 'err-disabled' : portUp(dev, n) ? 'connected' : 'notconnect'; },
    trunkCarries: (v, dev) => !!ifs(dev).find(i => i.svi === v)?.up,
    rIfSeg: (n, dev) => ifs(dev).find(i => i.name === n)?.up || null,
    rLine: (n, dev) => { const i = D()[dev].ifs[n], up = !i.shut && portUp(dev, i.parent || n); return i.shut ? ['administratively down', 'down'] : up ? ['up', 'up'] : ['down', 'down']; },
    macTable: dev => Object.entries(macs[dev] || {}).map(([k, p]) => { const [v, m] = k.split('|'); return [+v, m, p]; }),
    arpRows: dev => { const mine = ifs(dev).filter(i => i.ip && i.up); return [...mine.map(i => ({ ip: i.ip, mac: i.mac, name: i.name, own: true })), ...Object.entries(D()[dev].arp).map(([ip, m]) => ({ ip, mac: m, name: mine.find(i => inNet(ip, i.ip, i.prefix))?.name || '' }))]; },
    spanning: dev => { const r = blocked.root[dev] || dev; return { root: r === dev, rootMac: D()[r].mac, mac: D()[dev].mac, role: p => (blocked.off.has(`${dev},${p}`) ? 'Altn BLK' : blocked.up[dev] === p ? 'Root FWD' : 'Desg FWD') }; },
    macOf: ip => allIfs().find(i => i.ip === ip)?.mac || null, isApipa,
    /* After a change to cables or settings: PCs that just got a link ask for an address, as Windows does. */
    settle: () => { const woke = sync(); woke.forEach(k => { const n = D()[k].nics[0]; n.lease = null; dhcp(k, n.name); }); return woke; },
    /* What a router's console shows of its access lists and translations. */
    hits: (dev, name, rule) => hits[hitKey(dev, name, rule)] || 0, clearHits: dev => Object.keys(hits).forEach(k => { if (k.startsWith(dev + '|')) delete hits[k]; }),
    nat: dev => nat.rows(dev), clearNat: dev => nat.clear(dev),
    sessions: dev => fw.rows(dev), used: (dev, id) => fw.used[`${dev}|${id}`] || 0, clearSessions: dev => fw.clear(dev),
    time: () => clock, clear: () => { frames.length = 0; drops.length = 0; },
  });
}
