// The firewall of the lab, which decides the way a FortiGate does. Its settings are on the device (model.js):
//   ifs[port]: { ip, prefix, role: 'wan' | 'lan' | 'dmz', alias: a name for the port, access: ['ping'], shut }
//   policies: [{ id, name, from: [ports], to: [ports], src: [names], dst: [names], svc: [services], act: 'accept' | 'deny', nat, off }]
//   addrs: { name: { ip, prefix } }   names that a policy can use for a network or one device; 'all' is always there
//   vips: { name: { if, ext, to, port, toPort } }   port forwarding; without port, every port of the address is forwarded
// A conversation is judged once, at its first packet: port forwarding, then the route, then the policies from the top down,
// then NAT. After that it is in the session table, and its packets pass in both directions. js/net/fortios.js is the console.
import { inNet } from '../net/ip.js';
import { protoOf, portAt } from './nat.js';

const port = (k, ...r) => p => !!p[k] && r.some(([a, b = a]) => p[k].dport >= a && p[k].dport <= b);
/* The services that a policy can name, as FortiOS has them from the start. */
export const SERVICES = {
  ALL: () => true, ALL_ICMP: p => !!p.icmp, ALL_TCP: p => !!p.tcp, ALL_UDP: p => !!p.udp, DHCP: port('udp', [67, 68]), DNS: p => (p.udp || p.tcp)?.dport === 53, FTP: port('tcp', [21]),
  HTTP: port('tcp', [80]), HTTPS: port('tcp', [443]), MYSQL: port('tcp', [3306]), NTP: port('udp', [123]), PING: p => p.icmp?.type === 8, RDP: port('tcp', [3389]), SMB: port('tcp', [445]), SMTP: port('tcp', [25]), SNMP: port('udp', [161, 162]),
  SSH: port('tcp', [22]), SYSLOG: port('udp', [514]), TELNET: port('tcp', [23]), TRACEROUTE: port('udp', [33434, 33535]),
};
const LIFE = { tcp: 3600, udp: 180, icmp: 60 }; // seconds without traffic, the defaults of FortiOS
const same = (a, b) => a.every((x, i) => x === b[i]), turned = t => [t[2], t[3], t[0], t[1]];
const tuple = p => [p.src, portAt(p, 'src'), p.dst, portAt(p, 'dst')];
function put(p, t) { const k = protoOf(p); return { ...p, src: t[0], dst: t[2], [k]: k === 'icmp' ? { ...p.icmp, id: t[1] } : { ...p[k], sport: t[1], dport: t[3] } }; }
export const what = p => (p.icmp ? (p.icmp.type === 8 ? 'ping' : 'ICMP') : `${p.tcp ? 'TCP' : 'UDP'} port ${portAt(p, 'dst')}`);

/* The first policy that fits. A packet that was forwarded by a virtual IP fits an accept policy only by the name of that virtual IP. */
export function decide(d, { from, to, p, vip }) {
  const has = (l, x) => l.includes('any') || l.includes(x), at = (n, ip) => n === 'all' || (!!d.addrs[n] && inNet(ip, d.addrs[n].ip, d.addrs[n].prefix));
  return d.policies.find(r => !r.off && has(r.from, from) && has(r.to, to) && r.src.some(n => at(n, p.src)) && r.svc.some(s => SERVICES[s]?.(p))
    && (vip ? r.dst.includes(vip) || (r.act === 'deny' && r.dst.includes('all')) : r.dst.some(n => at(n, p.dst))));
}

/* env: dev(name): the device, now(): seconds, ifs(name): its interfaces */
export function makeFirewall({ dev, now, ifs }) {
  const tables = {}, used = {}; // tables: the sessions of each firewall, oldest first. used: 'device|policy' to the number of conversations
  const settings = k => { const d = dev(k); return JSON.stringify([d.policies, d.addrs, d.vips]); };
  /* The sessions that still count. After a change of the policies, each is judged again, as FortiOS does. */
  function table(k) {
    const t = now(), cfg = settings(k);
    return (tables[k] = (tables[k] || []).filter(s => {
      if (s.until <= t) return false; if (s.cfg === cfg) return true;
      const r = decide(dev(k), s.q), v = s.q.vip && dev(k).vips[s.q.vip]; if (r?.act !== 'accept' || !!r.nat !== s.nat || (s.q.vip && JSON.stringify(v) !== s.v)) return false;
      s.cfg = cfg; s.pol = r.id; return true;
    }));
  }
  function touch(s, p) { if (p.tcp && /[FR]/.test(p.tcp.flags)) s.end = true; s.until = now() + (s.end ? 120 : LIFE[s.proto]); }
  /* A packet comes in: the packet with the addresses it has behind the firewall, and its session if there is one. */
  function enter(k, i, p) {
    const T = table(k), proto = protoOf(p), o = p.icmp?.orig;
    if (o) { // an error message about a packet of a conversation
      const ot = tuple(o), s = T.find(x => x.proto === protoOf(o) && (same(ot, x.b) || same(ot, turned(x.a)))); if (!s) return { p, lost: true };
      const t = same(ot, s.b) ? s.a : turned(s.b); return { s, p: { ...p, dst: t[0], icmp: { ...p.icmp, orig: put(o, t) } } };
    }
    const t = tuple(p); let s = T.find(x => x.proto === proto && same(t, x.a)); if (s) { touch(s, p); return { s, p: put(p, s.b) }; }
    s = T.find(x => x.proto === proto && same(t, turned(x.b))); if (s) { touch(s, p); return { s, p: put(p, turned(s.a)) }; }
    const [name, v] = Object.entries(dev(k).vips).find(([, x]) => x.if === i.name && x.ext === p.dst && (!x.port || p.tcp?.dport === x.port)) || [];
    return v ? { vip: name, from: t, p: put(p, [t[0], t[1], v.to, v.port ? v.toPort : t[3]]) } : { from: t, p };
  }
  /* The first packet of a conversation, with the interface it leaves by: { p } when it may pass, or { why }. */
  function judge(k, i, out, { p, vip, from, lost }) {
    const way = `${i.name} to ${out.name}, ${what(p)}`;
    if (lost || (p.tcp && p.tcp.flags !== 'S') || p.icmp?.type === 0) return { why: `it belongs to no session, and only the first packet of a conversation can start one (${way})` };
    const q = { from: i.name, to: out.name, p: { src: p.src, dst: p.dst, [protoOf(p)]: p.icmp ? { type: p.icmp.type } : { sport: portAt(p, 'src'), dport: portAt(p, 'dst') } }, vip }, r = decide(dev(k), q);
    if (!r) return { why: `no policy allows it (${way}), so the last rule, which is always there, denies it` };
    const key = `${k}|${r.id}`; used[key] = (used[key] || 0) + 1;
    if (r.act !== 'accept') return { why: `policy ${r.id}${r.name ? ` "${r.name}"` : ''} denies it (${way})` };
    const b = tuple(p); if (r.nat && out.ip) { b[0] = out.ip; b[1] = free(k, protoOf(p), out.ip, b[1], b[2]); if (p.icmp) b[3] = b[1]; }
    const s = { proto: protoOf(p), a: from, b, q, pol: r.id, nat: !!r.nat, v: vip && JSON.stringify(dev(k).vips[vip]), cfg: settings(k) }; touch(s, p); tables[k].push(s);
    return { p: put(p, b) };
  }
  const free = (k, proto, ip, n, to) => { const T = table(k), taken = x => T.some(s => s.proto === proto && s.b[0] === ip && s.b[1] === x && s.b[2] === to); while (taken(n)) n = n >= 65533 ? 5117 : n + 1; return n; };
  return {
    tables, used, enter, judge,
    /* Packets need a way back through the interface they came in by. Otherwise the sender's address is taken for a forged one. */
    forged(k, i, src) { const d = dev(k); return !inNet(src, i.ip || '0.0.0.0', i.ip ? i.prefix : 32) && !d.routes.some(r => inNet(src, r.net, r.prefix) && i.ip && inNet(r.via, i.ip, i.prefix)); },
    rows: k => table(k).map(s => ({ ...s, left: Math.ceil(s.until - now()) })), clear: k => { delete tables[k]; },
  };
}
