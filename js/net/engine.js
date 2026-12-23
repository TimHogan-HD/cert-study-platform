// Packet-level reasoning over the lab model: which interfaces are up, how a
// packet is forwarded, whether replies get back, what DNS and DHCP return.
import { ip2n, inNet, isIp, isPrivate, isApipa, pmask, n2ip } from './ip.js';

export function makeEngine(net) {
  const D = () => net.devices;
  const sw = () => D().SW1;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // L2: which broadcast domain (if any) an access port or trunk puts a host in.
  function hostSeg(nic) {
    if (!nic || !nic.up || nic.disconnected) return null;
    if (nic.sw !== 'SW1') return null;
    const p = sw().ports[nic.port];
    if (!p || p.shut || p.err) return null;
    if (p.mode !== 'access') return null;
    return sw().vlans[p.vlan] ? 'vlan:' + p.vlan : 'island:' + nic.port;
  }
  function portState(name) {
    const p = sw().ports[name];
    if (!p) return 'missing';
    if (p.shut) return 'disabled';
    if (p.err) return 'err-disabled';
    if (!p.dev) return 'notconnect';
    const d = D()[p.dev];
    if (d && d.nics) { const n = d.nics.find(x => x.port === name); if (n && !n.up) return 'notconnect'; }
    if (d && d.ifs) { const i = Object.values(d.ifs).find(x => x.port === name); if (i && i.shut) return 'notconnect'; }
    return 'connected';
  }
  function trunkCarries(vlan) {
    const t = sw().ports['Gi1/0/24'];
    if (portState('Gi1/0/24') !== 'connected' || t.mode !== 'trunk') return false;
    return t.allowed.includes(vlan) && !!sw().vlans[vlan];
  }
  function rIfUp(name) {
    const r = D().R1, i = r.ifs[name];
    if (!i || i.shut) return false;
    if (i.parent) return rIfUp(i.parent);
    if (i.sw) return !sw().ports[i.port].shut && !sw().ports[i.port].err;
    return true;
  }
  function rIfSeg(name) {
    const i = D().R1.ifs[name];
    if (!rIfUp(name)) return null;
    if (i.dot1q) return trunkCarries(i.dot1q) ? 'vlan:' + i.dot1q : 'island:R1:' + name;
    if (i.wan) return 'wan';
    return null;
  }

  // Every L3 interface in the lab with its current segment (null = down).
  function ifaces() {
    const out = [];
    for (const [k, d] of Object.entries(D())) {
      if (d.nics) d.nics.forEach(n => n.ip && out.push({ dev: k, name: n.name, ip: n.ip, prefix: n.prefix, seg: hostSeg(n), mac: n.mac }));
      if (d.ifs) for (const [nm, i] of Object.entries(d.ifs)) if (i.ip) out.push({ dev: k, name: nm, ip: i.ip, prefix: i.prefix, seg: rIfSeg(nm), mac: i.mac || D().R1.ifs['Gi0/0'].mac });
      if (d.svi) for (const [v, s] of Object.entries(d.svi)) out.push({ dev: k, name: 'Vlan' + v, ip: s.ip, prefix: s.prefix, seg: !s.shut && d.vlans[v] && trunkCarries(+v) ? 'vlan:' + v : null, mac: '70b3.17ff.2a' + v });
    }
    out.push({ dev: 'ISP', name: 'isp', ip: '203.0.113.1', prefix: 30, seg: 'wan', mac: '0012.7f3a.0001' });
    return out;
  }
  const owner = ip => { const f = ifaces().find(i => i.ip === ip); if (f) return f.dev; if (net.inet.hosts[ip]) return 'INET:' + ip; return null; };
  const ownsIp = (dev, ip) => ip.startsWith('127.') || ifaces().some(i => i.dev === dev && i.ip === ip && (i.seg || !['R1', 'SW1'].includes(dev)));

  function hostRoute(dev, dst) {
    const d = D()[dev];
    if (dev === 'SW1') {
      const up = ifaces().filter(i => i.dev === 'SW1' && i.seg);
      const c = up.find(i => inNet(dst, i.ip, i.prefix)); if (c) return { eg: c, nh: dst };
      if (!up.length) return null;
      return { eg: up[0], nh: d.defaultGw };
    }
    const nics = (d.nics || []).filter(n => n.ip && n.up && !n.disconnected);
    for (const n of nics) if (inNet(dst, n.ip, n.prefix)) return { eg: { dev, ip: n.ip, prefix: n.prefix, seg: hostSeg(n) }, nh: dst };
    const g = nics.find(n => n.gw);
    if (!g) return null;
    return { eg: { dev, ip: g.ip, prefix: g.prefix, seg: hostSeg(g) }, nh: g.gw };
  }
  function routerRoute(dst, all) {
    const r = D().R1;
    const conn = all.filter(i => i.dev === 'R1' && i.seg && inNet(dst, i.ip, i.prefix)).sort((a, b) => b.prefix - a.prefix)[0];
    if (conn) return { eg: conn, nh: dst };
    const st = r.routes.filter(x => inNet(dst, x.net, x.prefix)).sort((a, b) => b.prefix - a.prefix);
    for (const s of st) {
      const eg = all.find(i => i.dev === 'R1' && i.seg && inNet(s.via, i.ip, i.prefix));
      if (eg) return { eg, nh: s.via };
    }
    return null;
  }
  // Walk a packet from src toward dst. Returns hops (each with the replying IP).
  function walk(src, dst) {
    const all = ifaces(), hops = [];
    if (ownsIp(src, dst)) return { ok: true, hops, local: true };
    let cur = src, viaR1 = false;
    for (let guard = 0; guard < 10; guard++) {
      if (cur === 'ISP') {
        const h = net.inet.hosts[dst];
        net.inet.path.slice(1).forEach((p, i) => hops.push({ ip: p, ms: 6 + i * 3 }));
        if (dst === '203.0.113.1') return { ok: true, hops: hops.slice(0, 0), viaR1 };
        if (h) { hops.push({ ip: dst, ms: h.ms || 20, inet: true }); return { ok: true, hops, viaR1, inet: dst }; }
        return { ok: false, hops, fail: 'timeout', viaR1 };
      }
      const r = cur === 'R1' ? routerRoute(dst, all) : hostRoute(cur, dst);
      if (!r) return { ok: false, hops, fail: cur === 'R1' ? 'netunreach' : 'noroute', at: cur };
      if (!r.eg.seg) return { ok: false, hops, fail: cur === 'R1' ? 'netunreach' : 'linkdown', at: cur };
      const nb = all.find(i => i.ip === r.nh && i.seg === r.eg.seg);
      if (!nb) return { ok: false, hops, fail: 'arp', at: cur, from: r.eg.ip, nh: r.nh };
      if (cur !== src || true) learnArp(cur, nb);
      hops.push({ ip: nb.ip, dev: nb.dev, ms: nb.dev === 'ISP' ? 4 : 1 });
      if (nb.dev === 'R1') viaR1 = true;
      if (nb.ip === dst || ownsIp(nb.dev, dst)) { if (nb.ip !== dst) hops[hops.length - 1].ip = dst; return { ok: true, hops, viaR1, dstDev: nb.dev }; }
      cur = nb.dev;
    }
    return { ok: false, hops, fail: 'timeout' };
  }
  function learnArp(dev, nb) {
    const d = D()[dev]; if (!d || !d.arp) return;
    d.arp[nb.ip] = nb.mac;
  }
  // Round trip: forward path, then whether the reply can come back.
  function trip(src, dst) {
    if (!isIp(dst)) return { ok: false, fail: 'badip' };
    const f = walk(src, dst);
    if (!f.ok) return f;
    if (f.local) return f;
    if (f.inet || f.dstDev === 'ISP') {
      const srcIp = srcIpFor(src, dst);
      if (isPrivate(srcIp) && !(f.viaR1 && D().R1.nat)) return { ...f, ok: false, fail: 'timeout' };
      return f;
    }
    const back = walk(f.dstDev, srcIpFor(src, dst));
    if (!back.ok) return { ...f, ok: false, fail: 'timeout' };
    return f;
  }
  function srcIpFor(dev, dst) {
    const r = dev === 'R1' ? routerRoute(dst, ifaces()) : hostRoute(dev, dst);
    return r ? r.eg.ip : (ifaces().find(i => i.dev === dev) || {}).ip;
  }
  function icmpAllowed(dst) {
    const o = owner(dst);
    if (!o) return false;
    if (o.startsWith('INET:')) return net.inet.hosts[dst].icmp;
    const d = D()[o]; return !d.fw || d.fw.icmp !== false;
  }
  function ping(src, dst) {
    const t = trip(src, dst);
    if (t.ok && !t.local && !icmpAllowed(dst)) return { ...t, ok: false, fail: 'timeout' };
    const rtt = t.ok ? (t.local ? 0 : t.hops.reduce((a, h) => a + h.ms, 0)) : 0;
    return { ...t, rtt };
  }
  function tcp(src, dst, port) {
    const t = trip(src, dst);
    if (!t.ok) return { state: 'unreach', t };
    const o = owner(dst) || (t.local ? src : null);
    if (t.local) { const d = D()[src]; return { state: (d.listen || []).some(l => l[0] === port) ? 'open' : 'closed', t }; }
    if (o.startsWith('INET:')) return { state: net.inet.hosts[dst].tcp.includes(port) ? 'open' : 'filtered', t };
    const d = D()[o];
    if (d.kind === 'ios-rtr' || d.kind === 'ios-sw') return { state: port === 22 || port === 23 ? 'open' : 'closed', t };
    const listening = (d.listen || []).some(l => l[0] === port && !l[3]);
    const allowed = !d.fw || d.fw.allow.includes(port);
    if (listening && allowed) return { state: 'open', t };
    if (!allowed && (d.kind === 'win' || d.kind === 'server') && d.os.startsWith('Windows')) return { state: 'filtered', t };
    return { state: 'closed', t };
  }

  // DNS: client view, including hosts file, suffix search, and the server's own path.
  function serverFor(dev) {
    const d = D()[dev];
    const n = (d.nics || []).find(x => x.ip && x.up && x.dns && x.dns.length);
    return n ? n.dns[0] : null;
  }
  function suffixFor(dev) { const d = D()[dev]; const n = (d.nics || []).find(x => x.suffix); return n ? n.suffix : null; }
  function zoneAnswer(name, type) {
    const z = net.zones['corp.example.com'];
    const rel = name === 'corp.example.com' ? 'corp.example.com' : name.endsWith('.corp.example.com') ? name.slice(0, -'.corp.example.com'.length) : null;
    if (rel === null) return null;
    const recs = z.rr.filter(r => r[0] === rel);
    const fq = n => n === 'corp.example.com' ? n : n + '.corp.example.com';
    if (!recs.length) return { nx: true };
    const cname = recs.find(r => r[1] === 'CNAME');
    if (cname && type !== 'CNAME') {
      const tgt = cname[2]; const sub = tgt.endsWith('.corp.example.com') ? zoneAnswer(tgt, type) : publicAnswer(tgt, type);
      return { ans: [{ name: fq(rel), type: 'CNAME', ttl: 3600, data: tgt }, ...((sub && sub.ans) || [])] };
    }
    const hit = recs.filter(r => r[1] === type || type === 'ANY');
    if (!hit.length) return { ans: [], nodata: true };
    return { ans: hit.map(r => ({ name: fq(rel), type: r[1], ttl: 3600, data: r[2] })) };
  }
  function publicAnswer(name, type) {
    const ip = net.inet.names[name];
    if (type === 'MX' && net.inet.mx[name]) return { ans: net.inet.mx[name].map(m => ({ name, type: 'MX', ttl: 3600, data: m })) };
    if (!ip) return { nx: true };
    if (type === 'A' || type === 'ANY') return { ans: [{ name, type: 'A', ttl: 300 + (ip2n(ip) % 3000), data: ip }] };
    if (type === 'AAAA' && name.includes('example.com')) return { ans: [{ name, type: 'AAAA', ttl: 300, data: '2606:2800:21f:cb07:6820:80da:af6b:8b2c' }] };
    return { ans: [], nodata: true };
  }
  function resolve(dev, name, opt = {}) {
    const type = (opt.type || 'A').toUpperCase();
    name = String(name).toLowerCase().replace(/\.$/, '');
    const d = D()[dev];
    if (type === 'A' && isIp(name)) return { ok: true, answers: [{ name, type: 'A', data: name }], local: true };
    if (!opt.server && type === 'A' && d.hosts && d.hosts[name]) return { ok: true, answers: [{ name, type: 'A', data: d.hosts[name] }], hostsFile: true };
    let server = opt.server || serverFor(dev);
    if (!server) return { ok: false, err: 'noserver' };
    if (server === '127.0.0.53' || server === '127.0.0.1') server = dev === 'SRV1' ? '10.10.10.10' : (serverFor(dev) === server ? '10.10.10.10' : serverFor(dev));
    const reach = trip(dev, server);
    const sOwner = owner(server);
    const isDns = sOwner === 'SRV1' || (sOwner && sOwner.startsWith('INET:') && net.inet.hosts[server].dns);
    const base = { server, serverName: reverseName(server) };
    if (!reach.ok || !isDns) return { ...base, ok: false, err: 'timeout' };
    // PTR
    if (type === 'PTR' || (isIp(name) && type !== 'A')) {
      const ip = name.replace(/\.in-addr\.arpa$/, '').split('.').reverse().join('.');
      const tgt = isIp(name) ? name : ip;
      const nm = sOwner === 'SRV1' ? (net.zones['corp.example.com'].ptr[tgt] || (net.inet.hosts[tgt] || {}).name) : (net.inet.hosts[tgt] || {}).name;
      return nm ? { ...base, ok: true, answers: [{ name: tgt.split('.').reverse().join('.') + '.in-addr.arpa', type: 'PTR', ttl: 3600, data: nm }] } : { ...base, ok: false, err: 'nxdomain' };
    }
    const tries = name.includes('.') ? [name] : [];
    const suf = suffixFor(dev);
    if (!name.includes('.') && suf) tries.push(name + '.' + suf);
    if (name.includes('.') && suf && !name.endsWith(suf)) tries.push(name + '.' + suf);
    if (!tries.length) tries.push(name);
    for (const q of tries) {
      let r;
      if (sOwner === 'SRV1') {
        r = zoneAnswer(q, type);
        if (!r) { if (!trip('SRV1', '8.8.8.8').ok) return { ...base, ok: false, err: 'servfail', qname: q }; r = publicAnswer(q, type); }
        else r.auth = true;
      } else r = publicAnswer(q, type);
      if (r && r.ans) return { ...base, ok: r.ans.length > 0, answers: r.ans, nodata: r.nodata, qname: q, auth: r.auth, err: r.ans.length ? null : 'nodata' };
    }
    return { ...base, ok: false, err: 'nxdomain', qname: tries[tries.length - 1] };
  }
  function reverseName(ip) {
    return net.zones['corp.example.com'].ptr[ip] || (net.inet.hosts[ip] || {}).name || (ip === '10.10.10.11' ? null : null);
  }
  const ipFor = (dev, host) => { const r = resolve(dev, host); if (!r.ok) return { err: r.err, r }; const a = r.answers.filter(x => x.type === 'A').pop(); return a ? { ip: a.data, name: r.qname || host, r } : { err: 'nodata', r }; };

  // DHCP DORA, including relay through ip helper-address.
  function dhcp(dev, nicName) {
    const d = D()[dev];
    const nic = nicName ? d.nics.find(n => n.name.toLowerCase() === nicName.toLowerCase()) : d.nics.find(n => n.dhcp && !n.disconnected);
    if (!nic) return { ok: false, err: 'noadapter' };
    if (!nic.dhcp) return { ok: false, err: 'static' };
    const seg = hostSeg(nic);
    if (!seg) return { ok: false, err: 'media' };
    const rif = ifaces().find(i => i.dev === 'R1' && i.seg === seg);
    let scope = null;
    if (rif) {
      const cfg = D().R1.ifs[rif.name];
      if (cfg.helper && owner(cfg.helper) === 'SRV1' && walk('R1', cfg.helper).ok && trip('R1', cfg.helper).ok)
        scope = net.dhcpScopes.find(s => inNet(rif.ip, s.net, s.prefix));
    }
    if (!scope) {
      const ip = '169.254.' + rand(1, 254) + '.' + rand(1, 254);
      Object.assign(nic, { ip, prefix: 16, gw: null, dns: nic.dnsStatic ? nic.dns : [], lease: null });
      return { ok: false, err: 'apipa', ip };
    }
    const keep = nic.ip && inNet(nic.ip, scope.net, scope.prefix) && !isApipa(nic.ip);
    const ip = keep ? nic.ip : scope.net.replace(/\.0$/, '.') + (scope.next++);
    const now = new Date(), exp = new Date(now.getTime() + 8 * 864e5);
    const f = x => x.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' }).replace(' at ', ' ');
    Object.assign(nic, { ip, prefix: scope.prefix, gw: scope.gw, dns: nic.dnsStatic ? nic.dns : scope.dns.slice(), suffix: scope.suffix, lease: { server: '10.10.10.10', got: f(now), exp: f(exp) } });
    const z = net.zones['corp.example.com']; const rr = z.rr.find(r => r[0] === d.hostname.toLowerCase()); if (rr) rr[2] = ip; z.ptr[ip] = d.hostname.toLowerCase() + '.corp.example.com';
    return { ok: true, ip, scope };
  }
  function release(dev) {
    const nic = D()[dev].nics.find(n => n.dhcp && n.ip);
    if (!nic) return false;
    Object.assign(nic, { ip: null, prefix: 0, gw: null, dns: [], lease: null }); return true;
  }
  const macOf = ip => { const f = ifaces().find(i => i.ip === ip); return f ? f.mac : null; };

  return { net, ifaces, hostSeg, portState, trunkCarries, rIfUp, rIfSeg, walk, trip, ping, tcp, resolve, ipFor, dhcp, release, owner, ownsIp, macOf, srcIpFor, reverseName, rand };
}
