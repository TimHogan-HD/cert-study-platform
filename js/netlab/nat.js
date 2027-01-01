// Address translation on a router of the lab, the way Cisco IOS does it. The settings are on the device:
//   ifs[x].nat: 'inside' | 'outside'
//   natRules: [{ list, if } or { list, pool, over }]   many devices share an interface's address, or the addresses of a pool
//   natStatic: [{ lip, gip } or { proto, lip, lport, gip | if, gport }]   one device, or one port of it (port forwarding)
//   natPools: { name: { from, to, prefix } }
// The table holds a row for every conversation: il is the inside local address, ig the inside global one, og the other side.
// For ICMP, the identifier of the ping takes the place of a port.
import { ip2n, n2ip } from '../net/ip.js';

const LIFE = { tcp: 86400, udp: 300, dns: 60, icmp: 60 }; // seconds without traffic, the defaults of IOS
export const protoOf = p => (p.tcp ? 'tcp' : p.udp ? 'udp' : 'icmp');
export const portAt = (p, side) => (p.icmp ? p.icmp.id : (p.tcp || p.udp)[side === 'src' ? 'sport' : 'dport']);
function rewrite(p, side, ip, port) {
  const k = protoOf(p); return { ...p, [side]: ip, [k]: { ...p[k], [k === 'icmp' ? 'id' : side === 'src' ? 'sport' : 'dport']: port } };
}

/* env: dev(name): the device, now(): seconds, ifs(name): its interfaces, listed(name, list, packet): does the access list permit it */
export function makeNat({ dev, now, ifs, listed }) {
  const tables = {}; // router: rows, oldest first
  const ipOf = (k, name) => ifs(k).find(i => i.name === name)?.ip;
  const statics = k => (dev(k).natStatic || []).map(s => ({ ...s, gip: s.gip || ipOf(k, s.if) })).filter(s => s.gip);
  const poolIps = q => (q ? Array.from({ length: Math.min(256, ip2n(q.to) - ip2n(q.from) + 1) }, (_, n) => n2ip(ip2n(q.from) + n)) : []);
  /* The rows that still count: not too old, and made by a setting that is still there. */
  function table(k) {
    const d = dev(k), t = now(), rules = new Set([...(d.natRules || []), ...(d.natStatic || [])].map(r => JSON.stringify(r)));
    return (tables[k] = (tables[k] || []).filter(e => e.until > t && rules.has(e.rule) && (!e.via || ipOf(k, e.via) === e.ig)));
  }
  /* Public addresses that the router answers ARP for, beside its own. */
  const owned = (k, i) => { const d = dev(k); return i.nat !== 'outside' ? [] : [...new Set([...statics(k).map(s => s.gip), ...(d.natRules || []).filter(r => r.pool).flatMap(r => poolIps(d.natPools?.[r.pool]))])].filter(ip => ip !== i.ip); };
  function touch(e, p) {
    if (p.tcp && /[FR]/.test(p.tcp.flags)) e.end = true;
    e.until = now() + (e.end ? 60 : p.udp && [p.udp.sport, p.udp.dport].includes(53) ? LIFE.dns : LIFE[e.proto] || 86400);
  }
  const add = (k, e, p) => { touch(e, p); tables[k].push(e); return e; };
  const rule = (k, s) => JSON.stringify((dev(k).natStatic || []).find(x => x.lip === s.lip && x.proto === s.proto && x.gport === s.gport && x.lport === s.lport));
  /* A port of the public address that no other conversation has: the same one if it is free, else the next. */
  function freePort(k, proto, ig, il, ilp) {
    const used = new Set([...table(k).filter(e => e.proto === proto && e.ig === ig && !(e.il === il && e.ilp === ilp)).map(e => e.igp), ...statics(k).filter(s => s.proto === proto && s.gip === ig).map(s => s.gport)]);
    const [lo, hi] = ilp < 512 ? [1, 511] : ilp < 1024 ? [512, 1023] : [1024, 65535];
    for (let n = 0, q = ilp; n <= hi - lo; n++, q = q >= hi ? lo : q + 1) if (!used.has(q)) return q;
    return ilp;
  }
  /* From inside to outside: the sender gets its public address. Returns the packet, or { full } when a pool has no address left. */
  function outgoing(k, out, p) {
    const T = table(k), proto = protoOf(p), o = p.icmp?.orig;
    if (o) { // an error message about a packet that came from outside
      const e = T.find(x => x.proto === protoOf(o) && x.il === o.dst && x.ilp === portAt(o, 'dst') && x.og === o.src);
      return e ? { ...p, src: p.src === e.il ? e.ig : p.src, icmp: { ...p.icmp, orig: rewrite(o, 'dst', e.ig, e.igp) } } : p;
    }
    const il = p.src, ilp = portAt(p, 'src'), ogp = portAt(p, 'dst'), same = T.find(e => e.proto === proto && e.il === il && e.ilp === ilp && e.og === p.dst && (proto === 'icmp' || e.ogp === ogp));
    if (same) { touch(same, p); return rewrite(p, 'src', same.ig, same.igp); }
    const row = (ig, igp, r, via) => { add(k, { proto, ig, igp, il, ilp, og: p.dst, ogp, rule: r, via }, p); return rewrite(p, 'src', ig, igp); };
    const s = statics(k).find(x => x.lip === il && (!x.proto || (x.proto === proto && x.lport === ilp))); if (s) return row(s.gip, s.gport || ilp, rule(k, s));
    const d = dev(k);
    for (const r of d.natRules || []) {
      if (!d.acls?.[r.list]?.rules.length || !listed(k, r.list, p)) continue;
      const id = JSON.stringify(r);
      if (r.if) { const ig = ipOf(k, r.if); return ig ? row(ig, freePort(k, proto, ig, il, ilp), id, r.if) : p; }
      const ips = poolIps(d.natPools?.[r.pool]); if (!ips.length) return p;
      if (r.over) return row(ips[0], freePort(k, proto, ips[0], il, ilp), id);
      let own = T.find(e => !e.proto && e.il === il);
      if (!own) { const ig = ips.find(ip => !T.some(e => e.ig === ip) && !statics(k).some(x => x.gip === ip)); if (!ig) return { full: r.pool }; own = add(k, { ig, il, rule: id }, p); } else touch(own, p);
      return row(own.ig, ilp, id);
    }
    return p;
  }
  /* From outside to inside: back to the private address. A packet that belongs to nothing in the table stays as it is. */
  function incoming(k, i, p) {
    const T = table(k), proto = protoOf(p), o = p.icmp?.orig;
    if (o) {
      const e = T.find(x => x.proto === protoOf(o) && x.ig === o.src && x.igp === portAt(o, 'src') && x.og === o.dst);
      return e ? { ...p, dst: e.il, icmp: { ...p.icmp, orig: rewrite(o, 'src', e.il, e.ilp) } } : p;
    }
    const igp = portAt(p, 'dst'), ogp = portAt(p, 'src'), e = T.find(x => x.proto === proto && x.ig === p.dst && x.igp === igp && x.og === p.src && (proto === 'icmp' || x.ogp === ogp));
    if (e) { touch(e, p); return rewrite(p, 'dst', e.il, e.ilp); }
    const s = statics(k).find(x => x.gip === p.dst && (!x.proto || (x.proto === proto && x.gport === igp))), own = !s && T.find(x => !x.proto && x.ig === p.dst); if (!s && !own) return p;
    const il = s ? s.lip : own.il, ilp = s?.lport || igp; add(k, { proto, ig: p.dst, igp, il, ilp, og: p.src, ogp, rule: s ? rule(k, s) : own.rule }, p);
    return rewrite(p, 'dst', il, ilp);
  }
  return {
    tables, outgoing, incoming, owned,
    /* The table as rows of text: protocol, inside global, inside local, outside local, outside global. Static entries are always there. */
    rows: k => [...statics(k).map(s => (s.proto ? [s.proto, `${s.gip}:${s.gport}`, `${s.lip}:${s.lport}`, '---', '---'] : ['---', s.gip, s.lip, '---', '---'])),
      ...table(k).map(e => (!e.proto ? ['---', e.ig, e.il, '---', '---'] : [e.proto, `${e.ig}:${e.igp}`, `${e.il}:${e.ilp}`, `${e.og}:${e.proto === 'icmp' ? e.ilp : e.ogp}`, `${e.og}:${e.proto === 'icmp' ? e.igp : e.ogp}`]))],
    clear: k => { delete tables[k]; },
  };
}
