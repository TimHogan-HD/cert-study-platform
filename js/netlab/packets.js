// Real packets for the network lab and the packet analyzer. encode() turns a frame of the simulator into bytes with
// correct lengths and checksums, dissect() reads bytes back the way Wireshark does, and toPcap() writes a file that
// Wireshark opens. The analyzer only ever sees bytes, so a ready-made capture works like a live one.
import { ip2n, n2ip } from '../net/ip.js';

// ---------- writing ----------
const u8 = n => [n & 255], u16 = n => [(n >>> 8) & 255, n & 255], u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const ipB = s => u32(ip2n(s)), text = s => [...new TextEncoder().encode(s)];
export const macB = m => m.replace(/[^0-9a-f]/gi, '').match(/../g).map(x => parseInt(x, 16));
export const macOf = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(':');
export const BCAST = 'ff:ff:ff:ff:ff:ff';
function sum(bytes) { let s = 0; for (let i = 0; i < bytes.length; i += 2) s += (bytes[i] << 8) | (bytes[i + 1] || 0); while (s >>> 16) s = (s & 0xffff) + (s >>> 16); return ~s & 0xffff; }

const RR = { A: 1, CNAME: 5, PTR: 12, MX: 15, AAAA: 28 }, RRN = Object.fromEntries(Object.entries(RR).map(([k, v]) => [v, k]));
const nameB = s => [...s.split('.').filter(Boolean).flatMap(l => [l.length, ...text(l)]), 0];
function dnsB(d) {
  const q = [...nameB(d.q), ...u16(RR[d.type] || 1), ...u16(1)], ans = d.ans || [];
  const flags = d.reply ? 0x8000 | (d.auth ? 0x0400 : 0) | 0x0180 | (d.rcode || 0) : 0x0100;
  // An answer for the asked name points back at it (c0 0c), as real servers do.
  return [...u16(d.id), ...u16(flags), ...u16(1), ...u16(ans.length), ...u16(0), ...u16(0), ...q, ...ans.flatMap(a => {
    const v = a.type === 'A' ? ipB(a.data) : nameB(a.data);
    return [...(a.name === d.q ? [0xc0, 0x0c] : nameB(a.name)), ...u16(RR[a.type]), ...u16(1), ...u32(a.ttl), ...u16(v.length), ...v];
  })];
}
const DHCP = { Discover: 1, Offer: 2, Request: 3, ACK: 5, NAK: 6, Release: 7 }, DHCPN = Object.fromEntries(Object.entries(DHCP).map(([k, v]) => [v, k]));
function dhcpB(d) {
  const ip = s => ipB(s || '0.0.0.0'), o = (n, v) => [n, v.length, ...v], reply = d.op === 2;
  const opts = [...o(53, [DHCP[d.msg]]), ...(reply ? [] : o(61, [1, ...macB(d.mac)])), ...(d.want ? o(50, ip(d.want)) : []), ...(d.server ? o(54, ip(d.server)) : []),
    ...(reply && d.msg !== 'NAK' ? [...o(51, u32(d.lease)), ...o(1, ip(d.mask)), ...(d.gw ? o(3, ip(d.gw)) : []), ...(d.dns ? o(6, ip(d.dns)) : []), ...(d.domain ? o(15, text(d.domain)) : [])] : []),
    ...(d.host ? o(12, text(d.host)) : []), ...(!reply && d.msg !== 'Release' ? o(55, [1, 3, 6, 15]) : []), 255];
  return [d.op, 1, 6, d.hops || 0, ...u32(d.xid), 0, 0, ...u16(d.bcast ? 0x8000 : 0), ...ip(d.ciaddr), ...ip(d.yiaddr), ...ip(d.siaddr), ...ip(d.giaddr), ...macB(d.mac), ...Array(10 + 64 + 128).fill(0), 99, 130, 83, 99, ...opts];
}
const FL = { F: 1, S: 2, R: 4, P: 8, A: 16 };
function l4(p) {
  if (p.icmp) {
    const i = p.icmp, body = i.orig ? [...u32(0), ...ipv4(i.orig).slice(0, 28)] : [...u16(i.id), ...u16(i.seq), ...text('abcdefghijklmnopqrstuvwabcdefghi')], h = [i.type, i.code || 0, 0, 0, ...body], c = sum(h);
    h[2] = c >> 8; h[3] = c & 255; return [1, h];
  }
  const t = p.tcp, u = p.udp, d = (t || u).data, body = !d ? [] : typeof d === 'string' ? text(d) : d.dns ? dnsB(d.dns) : d.dhcp ? dhcpB(d.dhcp) : Array(d.zeros).fill(0);
  let h;
  if (u) h = [...u16(u.sport), ...u16(u.dport), ...u16(8 + body.length), 0, 0, ...body];
  else {
    const opt = t.flags.includes('S') ? [2, 4, 5, 180, 1, 1, 4, 2] : []; // maximum segment size 1460, selective ACK allowed
    h = [...u16(t.sport), ...u16(t.dport), ...u32(t.seq), ...u32(t.ack || 0), (20 + opt.length) / 4 << 4, [...t.flags].reduce((a, f) => a | FL[f], 0), ...u16(t.win ?? 64240), 0, 0, 0, 0, ...opt, ...body];
  }
  const proto = t ? 6 : 17, c = sum([...ipB(p.src), ...ipB(p.dst), 0, proto, ...u16(h.length), ...h]) || 0xffff, at = t ? 16 : 6;
  h[at] = c >> 8; h[at + 1] = c & 255; return [proto, h];
}
function ipv4(p) {
  const [proto, body] = l4(p), h = [0x45, 0, ...u16(20 + body.length), ...u16(p.id), ...u16(p.df ? 0x4000 : 0), p.ttl, proto, 0, 0, ...ipB(p.src), ...ipB(p.dst)], c = sum(h);
  h[10] = c >> 8; h[11] = c & 255; return [...h, ...body];
}
/* frame: { dst, src, vlan?, arp: {op, smac, sip, tmac, tip} } or { dst, src, vlan?, ip: {src, dst, ttl, id, icmp | udp | tcp} } */
export function encode(f) {
  const a = f.arp, body = a ? [...u16(1), ...u16(0x0800), 6, 4, ...u16(a.op), ...macB(a.smac), ...ipB(a.sip), ...macB(a.tmac), ...ipB(a.tip)] : ipv4(f.ip);
  const b = [...macB(f.dst), ...macB(f.src), ...(f.vlan ? [0x81, 0, ...u16(f.vlan)] : []), ...u16(a ? 0x0806 : 0x0800), ...body];
  while (b.length < 60) b.push(0); // the smallest Ethernet frame, without its check sequence
  return Uint8Array.from(b);
}

// ---------- reading ----------
const PORTS = { 22: 'SSH', 53: 'DNS', 67: 'DHCP', 68: 'DHCP', 80: 'HTTP', 443: 'HTTPS' };
const hex = (n, w = 4) => '0x' + n.toString(16).padStart(w, '0');
const ARPOP = { 1: 'request', 2: 'reply' }, PROTO = { 1: 'ICMP', 6: 'TCP', 17: 'UDP' };
const ICMP = { '0,0': 'Echo (ping) reply', '8,0': 'Echo (ping) request', '3,0': 'Destination unreachable (Network unreachable)', '3,1': 'Destination unreachable (Host unreachable)', '3,3': 'Destination unreachable (Port unreachable)', '3,13': 'Destination unreachable (Communication administratively filtered)', '11,0': 'Time-to-live exceeded (Time to live exceeded in transit)' };
const OPT = { 1: 'Subnet Mask', 3: 'Router', 6: 'Domain Name Server', 12: 'Host Name', 15: 'Domain Name', 50: 'Requested IP Address', 51: 'IP Address Lease Time', 53: 'DHCP Message Type', 54: 'DHCP Server Identifier', 55: 'Parameter Request List', 61: 'Client identifier' };

/* Returns { proto, info, src, dst, len, layers, f }. A layer is { name, sum, at, len, rows: [{ t, at, len, k }] }: at and len
   are its bytes, k the filter field it answers to. f holds every field's values, for filters. */
export function dissect(b) {
  const f = {}, layers = [], n16 = i => (b[i] << 8) | b[i + 1], n32 = i => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0, ip = i => n2ip(n32(i)), mac = i => macOf(b.slice(i, i + 6)), str = (i, n) => new TextDecoder().decode(b.slice(i, i + n));
  const put = (k, v) => { (f[k] ||= []).push(v); };
  let L;
  const layer = (name, key, at, len) => { L = { name, sum: '', at, len, rows: [] }; layers.push(L); put(key, true); return L; };
  // One row of the detail pane. keys: the filter fields that hold this value, as "ip.src ip.addr".
  const row = (t, at, len, keys, v) => { const ks = keys ? keys.split(' ') : []; ks.forEach(k => put(k, v)); L.rows.push({ t, at, len, k: ks[0], v }); };
  const out = { len: b.length, src: mac(6), dst: mac(0), proto: 'Ethernet', info: '', layers, f };
  put('frame', true); put('frame.len', b.length);

  layer('Ethernet II', 'eth', 0, 14); L.sum = `Src: ${mac(6)}, Dst: ${mac(0)}`;
  row(`Destination: ${mac(0) === BCAST ? `Broadcast (${BCAST})` : mac(0)}`, 0, 6, 'eth.dst eth.addr', mac(0));
  row(`Source: ${mac(6)}`, 6, 6, 'eth.src eth.addr', mac(6));
  let at = 12, type = n16(12);
  if (type === 0x8100) {
    row('Type: 802.1Q Virtual LAN (0x8100)', 12, 2, 'eth.type', type);
    const id = n16(14) & 4095; layer('802.1Q Virtual LAN', 'vlan', 14, 4); L.sum = `PRI: 0, DEI: 0, ID: ${id}`;
    row(`Priority: Best Effort (default) (${b[14] >> 5})`, 14, 1, 'vlan.priority', b[14] >> 5); row(`ID: ${id}`, 14, 2, 'vlan.id', id);
    at = 16; type = n16(16);
  }
  const names = { 0x0800: 'IPv4', 0x0806: 'ARP' };
  row(`Type: ${names[type] || 'Unknown'} (${hex(type)})`, at, 2, 'eth.type', type); at += 2;

  if (type === 0x0806) {
    const op = n16(at + 6), sip = ip(at + 14), tip = ip(at + 24), smac = mac(at + 8), same = sip === tip;
    layer('Address Resolution Protocol', 'arp', at, 28); L.sum = `(${ARPOP[op]})`;
    row('Hardware type: Ethernet (1)', at, 2, 'arp.hw.type', 1); row('Protocol type: IPv4 (0x0800)', at + 2, 2, 'arp.proto.type', 0x0800);
    row(`Opcode: ${ARPOP[op]} (${op})`, at + 6, 2, 'arp.opcode', op);
    row(`Sender MAC address: ${smac}`, at + 8, 6, 'arp.src.hw_mac', smac); row(`Sender IP address: ${sip}`, at + 14, 4, 'arp.src.proto_ipv4', sip);
    row(`Target MAC address: ${mac(at + 18)}`, at + 18, 6, 'arp.dst.hw_mac', mac(at + 18)); row(`Target IP address: ${tip}`, at + 24, 4, 'arp.dst.proto_ipv4', tip);
    out.proto = 'ARP'; out.dst = mac(0) === BCAST ? 'Broadcast' : mac(0);
    out.info = op === 2 ? `${sip} is at ${smac}` : same ? `ARP Announcement for ${sip}` : `Who has ${tip}? Tell ${sip}`;
    return out;
  }
  if (type !== 0x0800) return out;
  ipRows(at, true);
  return out;

  function ipRows(at, top) {
    const hl = (b[at] & 15) * 4, total = n16(at + 2), proto = b[at + 9], src = ip(at + 12), dst = ip(at + 16), end = Math.min(b.length, at + total);
    layer('Internet Protocol Version 4', 'ip', at, hl); L.sum = `Src: ${src}, Dst: ${dst}`;
    const okSum = sum([...b.slice(at, at + hl)]) === 0;
    row('Version: 4', at, 1, 'ip.version', 4); row(`Header Length: ${hl} bytes`, at, 1, 'ip.hdr_len', hl); row(`Total Length: ${total}`, at + 2, 2, 'ip.len', total);
    row(`Identification: ${hex(n16(at + 4))} (${n16(at + 4)})`, at + 4, 2, 'ip.id', n16(at + 4)); row(`Flags: ${n16(at + 6) & 0x4000 ? "0x2, Don't fragment" : '0x0'}`, at + 6, 1, 'ip.flags.df', n16(at + 6) & 0x4000 ? 1 : 0);
    row(`Time to Live: ${b[at + 8]}`, at + 8, 1, 'ip.ttl', b[at + 8]); row(`Protocol: ${PROTO[proto]} (${proto})`, at + 9, 1, 'ip.proto', proto);
    row(`Header Checksum: ${hex(n16(at + 10))} [${okSum ? 'correct' : 'incorrect'}]`, at + 10, 2, 'ip.checksum', n16(at + 10));
    row(`Source Address: ${src}`, at + 12, 4, 'ip.src ip.addr', src); row(`Destination Address: ${dst}`, at + 16, 4, 'ip.dst ip.addr', dst);
    if (top) { out.src = src; out.dst = dst; }
    const p = at + hl;
    if (proto === 1) return icmp(p, end, top, b[at + 8]);
    if (!top) { L = layers[layers.length - 1]; const s = n16(p), d = n16(p + 2); layer(proto === 6 ? 'Transmission Control Protocol' : 'User Datagram Protocol', proto === 6 ? 'tcp' : 'udp', p, end - p); L.sum = `Src Port: ${s}, Dst Port: ${d}`; row(`Source Port: ${s}`, p, 2); row(`Destination Port: ${d}`, p + 2, 2); return; }
    if (proto === 17) udp(p, end); else if (proto === 6) tcp(p, end);
  }
  function icmp(p, end, top, ttl) {
    const t = b[p], c = b[p + 1], name = ICMP[`${t},${c}`] || `Type ${t}`, echo = t === 8 || t === 0;
    layer('Internet Control Message Protocol', 'icmp', p, echo ? end - p : 8); L.sum = name;
    row(`Type: ${t} (${echo ? name : name.replace(/ \(.*/, '')})`, p, 1, 'icmp.type', t); row(`Code: ${c}`, p + 1, 1, 'icmp.code', c);
    if (top) row(`Checksum: ${hex(n16(p + 2))} [${sum([...b.slice(p, end)]) === 0 ? 'correct' : 'incorrect'}]`, p + 2, 2, 'icmp.checksum', n16(p + 2));
    if (echo) {
      row(`Identifier: ${n16(p + 4)} (${hex(n16(p + 4))})`, p + 4, 2, 'icmp.ident', n16(p + 4)); row(`Sequence Number: ${n16(p + 6)} (${hex(n16(p + 6))})`, p + 6, 2, 'icmp.seq', n16(p + 6));
      if (end > p + 8) row(`Data (${end - p - 8} bytes)`, p + 8, end - p - 8, 'data.len', end - p - 8);
    }
    if (!top) return;
    out.proto = 'ICMP'; out.info = echo ? `${name}  id=${hex(n16(p + 4))}, seq=${n16(p + 6)}/${b[p + 7] << 8 | b[p + 6]}, ttl=${ttl}` : name;
    if (!echo) ipRows(p + 8, false); // the start of the packet that this message is about
  }
  function udp(p, end) {
    const s = n16(p), d = n16(p + 2), len = n16(p + 4);
    layer('User Datagram Protocol', 'udp', p, 8); L.sum = `Src Port: ${s}, Dst Port: ${d}`;
    row(`Source Port: ${s}`, p, 2, 'udp.srcport udp.port', s); row(`Destination Port: ${d}`, p + 2, 2, 'udp.dstport udp.port', d); row(`Length: ${len}`, p + 4, 2, 'udp.length', len); row(`Checksum: ${hex(n16(p + 6))}`, p + 6, 2, 'udp.checksum', n16(p + 6));
    out.proto = 'UDP'; out.info = `${s} → ${d} Len=${len - 8}`;
    if (s === 53 || d === 53) dns(p + 8, end); else if ([67, 68].includes(s) && [67, 68].includes(d)) dhcp(p + 8, end);
  }
  function name(i, base) { // returns [name, bytes used]
    const out = []; let used = 0, jumped = false;
    for (let guard = 0; guard < 40 && i < b.length; guard++) {
      const n = b[i];
      if (!n) { if (!jumped) used++; break; }
      if (n >= 0xc0) { if (!jumped) used += 2; jumped = true; i = base + (((n & 63) << 8) | b[i + 1]); continue; }
      out.push(str(i + 1, n)); i += n + 1; if (!jumped) used += n + 1;
    }
    return [out.join('.'), used];
  }
  function dns(p, end) {
    const fl = n16(p + 2), reply = fl >> 15, rc = fl & 15, an = n16(p + 6), id = n16(p), RC = { 0: 'No error', 2: 'Server failure', 3: 'No such name', 5: 'Refused' };
    layer('Domain Name System', 'dns', p, end - p); L.sum = reply ? '(response)' : '(query)';
    row(`Transaction ID: ${hex(id)}`, p, 2, 'dns.id', id);
    row(`Flags: ${hex(fl)} ${reply ? `Standard query response, ${RC[rc]}` : 'Standard query'}`, p + 2, 2, 'dns.flags', fl); put('dns.flags.response', reply); if (reply) { put('dns.flags.rcode', rc); put('dns.flags.authoritative', (fl >> 10) & 1); }
    row(`Questions: ${n16(p + 4)}`, p + 4, 2, 'dns.count.queries', n16(p + 4)); row(`Answer RRs: ${an}`, p + 6, 2, 'dns.count.answers', an);
    const [q, used] = name(p + 12, p), ty = n16(p + 12 + used), T = RRN[ty] || ty;
    row(`Query: ${q}: type ${T}, class IN`, p + 12, used + 4, 'dns.qry.name', q); put('dns.qry.type', ty);
    let i = p + 12 + used + 4; const got = [];
    for (let k = 0; k < an; k++) {
      const [nm, u] = name(i, p), t = n16(i + u), rl = n16(i + u + 8), v = i + u + 10, val = t === 1 ? ip(v) : t === 15 ? `${n16(v)} ${name(v + 2, p)[0]}` : name(v, p)[0];
      row(`Answer: ${nm}: type ${RRN[t] || t}, class IN, ${t === 1 ? 'addr' : 'name'} ${val}, time to live ${n32(i + u + 4)}`, i, u + 10 + rl, t === 1 ? 'dns.a' : t === 5 ? 'dns.cname' : 'dns.ptr.domain_name', val);
      got.push(`${RRN[t] || t} ${val}`); i = v + rl;
    }
    out.proto = 'DNS'; out.info = `Standard query ${reply ? 'response ' : ''}${hex(id)} ${reply && rc ? RC[rc] + ' ' : ''}${T} ${q}${got.length ? ' ' + got.join(' ') : ''}`;
  }
  function dhcp(p, end) {
    const op = b[p], xid = n32(p + 4);
    layer('Dynamic Host Configuration Protocol', 'dhcp', p, end - p);
    row(`Message type: Boot ${op === 1 ? 'Request' : 'Reply'} (${op})`, p, 1, 'dhcp.type', op); row(`Hops: ${b[p + 3]}`, p + 3, 1, 'dhcp.hops', b[p + 3]); row(`Transaction ID: ${hex(xid, 8)}`, p + 4, 4, 'dhcp.id', xid); row(`Bootp flags: ${b[p + 10] & 128 ? '0x8000, Broadcast flag' : '0x0000 (Unicast)'}`, p + 10, 2, 'dhcp.flags', n16(p + 10));
    for (const [t, o, k] of [['Client IP address', 12, 'dhcp.ip.client'], ['Your (client) IP address', 16, 'dhcp.ip.your'], ['Next server IP address', 20, 'dhcp.ip.server'], ['Relay agent IP address', 24, 'dhcp.ip.relay']]) row(`${t}: ${ip(p + o)}`, p + o, 4, k, ip(p + o));
    row(`Client MAC address: ${mac(p + 28)}`, p + 28, 6, 'dhcp.hw.mac_addr', mac(p + 28)); row('Magic cookie: DHCP', p + 236, 4);
    let kind = '';
    for (let i = p + 240; i < end && b[i] !== 255; i += 2 + b[i + 1]) {
      const o = b[i], n = b[i + 1], v = i + 2;
      const val = o === 53 ? `${DHCPN[b[v]]} (${b[v]})` : o === 51 ? `${n32(v)} seconds (${n32(v) / 86400} days)` : [1, 3, 6, 50, 54].includes(o) ? ip(v) : [12, 15].includes(o) ? str(v, n) : o === 61 ? mac(v + 1) : [...b.slice(v, v + n)].map(x => OPT[x] || x).join(', ');
      if (o === 53) kind = DHCPN[b[v]];
      row(`Option: (${o}) ${OPT[o] || 'Unknown'}: ${val}`, i, n + 2, o === 53 ? 'dhcp.option.dhcp' : 'dhcp.option.type', o === 53 ? b[v] : o);
      if (o === 53) put('dhcp.option.type', 53);
    }
    L.sum = `(${kind})`; out.proto = 'DHCP'; out.info = `DHCP ${kind} - Transaction ID ${hex(xid, 8)}`;
  }
  function tcp(p, end) {
    const s = n16(p), d = n16(p + 2), seq = n32(p + 4), ack = n32(p + 8), hl = (b[p + 12] >> 4) * 4, fl = b[p + 13], win = n16(p + 14), len = end - p - hl;
    const on = [['FIN', 1], ['SYN', 2], ['RST', 4], ['PSH', 8], ['ACK', 16]].filter(x => fl & x[1]).map(x => x[0]);
    layer('Transmission Control Protocol', 'tcp', p, hl); L.sum = `Src Port: ${s}, Dst Port: ${d}, Seq: ${seq}${fl & 16 ? `, Ack: ${ack}` : ''}, Len: ${len}`;
    row(`Source Port: ${s}`, p, 2, 'tcp.srcport tcp.port', s); row(`Destination Port: ${d}`, p + 2, 2, 'tcp.dstport tcp.port', d); put('tcp.len', len);
    out.tcp = { seq, ack, fl, len, seqRow: L.rows.length };
    row(`Sequence Number: ${seq}`, p + 4, 4, 'tcp.seq_raw', seq); row(`Acknowledgment Number: ${ack}`, p + 8, 4, 'tcp.ack_raw', ack); row(`Header Length: ${hl} bytes`, p + 12, 1, 'tcp.hdr_len', hl);
    row(`Flags: ${hex(fl, 3)} (${on.join(', ')})`, p + 13, 1, 'tcp.flags', fl); for (const [k, m] of [['fin', 1], ['syn', 2], ['reset', 4], ['push', 8], ['ack', 16]]) put('tcp.flags.' + k, fl & m ? 1 : 0);
    row(`Window: ${win}`, p + 14, 2, 'tcp.window_size_value', win); row(`Checksum: ${hex(n16(p + 16))}`, p + 16, 2, 'tcp.checksum', n16(p + 16));
    if (hl > 20) row('Options: Maximum segment size 1460 bytes, SACK permitted', p + 20, hl - 20, 'tcp.options.mss_val', 1460);
    out.proto = 'TCP'; out.line = (sq, ak) => `${s} → ${d} [${on.join(', ')}] Seq=${sq}${fl & 16 ? ` Ack=${ak}` : ''} Win=${win} Len=${len}${fl & 2 ? ' MSS=1460 SACK_PERM' : ''}`; out.info = out.line(seq, ack);
    if (!len || (s !== 80 && d !== 80)) return;
    const body = str(p + hl, len), [head, ...rest] = body.split('\r\n'), req = head.match(/^(GET|HEAD|POST) (\S+) HTTP/), res = head.match(/^HTTP\/1\.1 (\d+) (.*)/);
    if (!req && !res) return;
    layer('Hypertext Transfer Protocol', 'http', p + hl, len); let i = p + hl;
    if (req) { row(head, i, head.length, 'http.request.method', req[1]); put('http.request', true); put('http.request.uri', req[2]); } else { row(head, i, head.length, 'http.response.code', +res[1]); put('http.response', true); }
    i += head.length + 2;
    for (const h of rest) {
      if (!h) { i += 2; const n = p + hl + len - i; if (n > 0) row(`File Data: ${n} bytes: ${str(i, n)}`, i, n, 'http.file_data', str(i, n)); break; }
      const [k, v] = [h.slice(0, h.indexOf(':')), h.slice(h.indexOf(':') + 2)]; row(h, i, h.length, { Host: 'http.host', 'User-Agent': 'http.user_agent', Server: 'http.server' }[k] || 'http.header', v); i += h.length + 2;
    }
    out.proto = 'HTTP'; out.info = head;
  }
}

/* Reads a whole capture, [{ no, t, bytes }], and adds what needs more than one packet: TCP numbers that count from 0 as
   Wireshark shows them, the conversation number, and packets that were sent again. */
export function readCapture(frames) {
  const conv = new Map(), sent = new Set();
  return frames.map(fr => {
    const p = { ...fr, ...dissect(fr.bytes) };
    p.f['frame.number'] = [fr.no];
    if (!p.tcp) return p;
    const { seq, ack, fl, len } = p.tcp, a = `${p.src}:${p.f['tcp.srcport'][0]}`, z = `${p.dst}:${p.f['tcp.dstport'][0]}`, key = [a, z].sort().join('|');
    let c = conv.get(key); if (!c || (fl & 2 && !(fl & 16) && c.base[a] !== undefined && c.base[a] !== seq)) { c = { n: conv.size ? Math.max(...[...conv.values()].map(x => x.n)) + 1 : 0, base: {} }; conv.set(key, c); }
    c.base[a] ??= fl & 2 ? seq : seq - 1; if (fl & 16) c.base[z] ??= ack - 1;
    const sq = (seq - c.base[a]) >>> 0, ak = fl & 16 ? (ack - c.base[z]) >>> 0 : 0, tl = p.layers.find(l => l.name.startsWith('Transmission')), r = p.tcp.seqRow;
    p.f['tcp.seq'] = [sq]; p.f['tcp.ack'] = [ak]; p.f['tcp.stream'] = [c.n];
    Object.assign(tl.rows[r], { t: `Sequence Number: ${sq}    (relative sequence number)`, k: 'tcp.seq', v: sq }); Object.assign(tl.rows[r + 1], { t: `Acknowledgment Number: ${ak}    (relative ack number)`, k: 'tcp.ack', v: ak });
    tl.rows.unshift({ t: `[Stream index: ${c.n}]`, k: 'tcp.stream', v: c.n }); tl.sum = `Src Port: ${p.f['tcp.srcport'][0]}, Dst Port: ${p.f['tcp.dstport'][0]}, Seq: ${sq}${fl & 16 ? `, Ack: ${ak}` : ''}, Len: ${len}`;
    if (p.proto === 'TCP') p.info = p.line(sq, ak);
    const id = `${key}${a}${seq}`, again = (len || fl & 3) && sent.has(id); if (len || fl & 3) sent.add(id);
    if (again) {
      if (p.proto === 'HTTP') { p.proto = 'TCP'; p.info = p.line(sq, ak); p.layers.pop(); Object.keys(p.f).filter(x => x.startsWith('http')).forEach(x => delete p.f[x]); }
      p.f['tcp.analysis.retransmission'] = [true]; p.f['tcp.analysis.flags'] = [true]; p.info = `[TCP Retransmission] ${p.info}`; p.bad = true;
    }
    if (fl & 4) p.bad = true;
    return p;
  });
}

/* A .pcap file that Wireshark opens. frames: [{ t: seconds since 1970, bytes }] */
export function toPcap(frames) {
  const le32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255], out = [...le32(0xa1b2c3d4), 2, 0, 4, 0, ...le32(0), ...le32(0), ...le32(65535), ...le32(1)];
  for (const { t, bytes } of frames) out.push(...le32(Math.floor(t)), ...le32(Math.round((t % 1) * 1e6) % 1e6), ...le32(bytes.length), ...le32(bytes.length), ...bytes);
  return Uint8Array.from(out);
}

// ---------- display filters ----------
/* Every field a filter can name, with what it is. The filter box completes from it, and check.js compares it with what dissect() gives. */
export const FIELDS = {
  eth: 'Every Ethernet frame', vlan: 'Frames with a VLAN tag', arp: 'Address lookups (ARP)', ip: 'IPv4 packets', icmp: 'Ping and error messages', udp: 'UDP', tcp: 'TCP', dns: 'Name lookups', dhcp: 'Address leases', http: 'Web traffic without encryption',
  frame: 'Every packet', 'frame.number': 'Number in the list', 'frame.len': 'Size in bytes',
  'eth.addr': 'MAC address, either end', 'eth.src': 'Source MAC', 'eth.dst': 'Destination MAC', 'eth.type': 'What the frame carries', 'vlan.id': 'VLAN number', 'vlan.priority': 'VLAN priority',
  'arp.opcode': '1 is a request, 2 a reply', 'arp.src.hw_mac': 'Sender MAC', 'arp.src.proto_ipv4': 'Sender IP', 'arp.dst.hw_mac': 'Target MAC', 'arp.dst.proto_ipv4': 'Target IP', 'arp.hw.type': 'Hardware type', 'arp.proto.type': 'Protocol type',
  'ip.addr': 'IP address, either end', 'ip.src': 'Source IP', 'ip.dst': 'Destination IP', 'ip.ttl': 'Time to live', 'ip.proto': '1 ICMP, 6 TCP, 17 UDP', 'ip.len': 'Packet length', 'ip.id': 'Identification', 'ip.version': 'IP version', 'ip.hdr_len': 'Header length', 'ip.flags.df': "Don't fragment", 'ip.checksum': 'Header checksum',
  'icmp.type': '8 request, 0 reply, 3 unreachable, 11 time exceeded', 'icmp.code': 'The reason', 'icmp.seq': 'Ping number', 'icmp.ident': 'Ping run', 'icmp.checksum': 'Checksum', 'data.len': 'Size of the payload',
  'udp.port': 'UDP port, either end', 'udp.srcport': 'Source port', 'udp.dstport': 'Destination port', 'udp.length': 'Length', 'udp.checksum': 'Checksum',
  'tcp.port': 'TCP port, either end', 'tcp.srcport': 'Source port', 'tcp.dstport': 'Destination port', 'tcp.stream': 'One conversation', 'tcp.flags.syn': 'Opens a connection', 'tcp.flags.ack': 'Confirms', 'tcp.flags.fin': 'Closes a connection', 'tcp.flags.reset': 'Refuses or cuts off', 'tcp.flags.push': 'Carries data', 'tcp.flags': 'All flags', 'tcp.seq': 'Sequence number', 'tcp.ack': 'Acknowledgment number', 'tcp.len': 'Bytes of data', 'tcp.hdr_len': 'Header length', 'tcp.window_size_value': 'Window', 'tcp.checksum': 'Checksum', 'tcp.options.mss_val': 'Maximum segment size', 'tcp.analysis.retransmission': 'Sent again after no answer', 'tcp.analysis.flags': 'Anything odd in TCP', 'tcp.seq_raw': 'Sequence number as sent', 'tcp.ack_raw': 'Acknowledgment as sent',
  'dns.qry.name': 'The name asked for', 'dns.qry.type': '1 is A, 28 is AAAA', 'dns.a': 'The address in the answer', 'dns.cname': 'The alias target', 'dns.ptr.domain_name': 'The name in a reverse answer', 'dns.flags.response': '0 query, 1 answer', 'dns.flags.rcode': '0 fine, 3 no such name', 'dns.flags.authoritative': 'From the zone itself', 'dns.id': 'Transaction ID', 'dns.flags': 'All flags', 'dns.count.queries': 'Questions', 'dns.count.answers': 'Answers',
  'dhcp.option.dhcp': '1 Discover, 2 Offer, 3 Request, 5 ACK', 'dhcp.option.type': 'An option by number', 'dhcp.ip.your': 'The address handed out', 'dhcp.ip.relay': 'The relay', 'dhcp.ip.client': 'Client address', 'dhcp.ip.server': 'Next server', 'dhcp.hw.mac_addr': 'Client MAC', 'dhcp.id': 'Transaction ID', 'dhcp.type': '1 request, 2 reply', 'dhcp.hops': 'Relays passed', 'dhcp.flags': 'Flags',
  'http.request': 'Requests', 'http.response': 'Responses', 'http.request.method': 'GET, HEAD, POST', 'http.request.uri': 'The path', 'http.response.code': '200, 404', 'http.host': 'The site asked for', 'http.user_agent': 'The program that asks', 'http.server': 'The web server', 'http.header': 'Other headers', 'http.file_data': 'The page itself',
};
const WORD = { and: '&&', or: '||', not: '!', eq: '==', ne: '!=', gt: '>', lt: '<', ge: '>=', le: '<=' }, OPS = ['==', '!=', '>', '<', '>=', '<=', 'contains', 'matches'];

/* Wireshark's display filter language: fields, comparisons, contains, matches, in {..}, and/or/not and brackets.
   Returns { test(packet) } or { error }. An empty filter passes everything. */
export function makeFilter(src) {
  const toks = [], rx = /\s*(?:("(?:[^"\\]|\\.)*")|(&&|\|\||==|!=|>=|<=|[!()<>{},])|([^\s!()<>{},=&|"]+))/y; let m;
  const s = src.trim(); if (!s) return { test: () => true };
  while (rx.lastIndex < s.length) { const from = rx.lastIndex; m = rx.exec(s); if (!m) return { error: s[from] === '"' || /^\s*"/.test(s.slice(from)) ? 'A quote is not closed.' : `"${s.slice(from).trim()[0]}" is not expected here.${/^\s*[=&|]/.test(s.slice(from)) ? ' Write == to compare, && for and, || for or.' : ''}` }; toks.push(m[1] ? { s: JSON.parse(m[1].replace(/\\(?!["\\])/g, '\\\\')) } : { w: m[2] || WORD[m[3].toLowerCase()] || m[3] }); }
  let i = 0; const peek = () => toks[i]?.w, fail = e => { throw new Error(e); };
  const or = () => { let a = and(); while (peek() === '||') { i++; const l = a, r = and(); a = p => l(p) || r(p); } return a; };
  const and = () => { let a = not(); while (peek() === '&&') { i++; const l = a, r = not(); a = p => l(p) && r(p); } return a; };
  const not = () => { if (peek() === '!') { i++; const x = not(); return p => !x(p); } if (peek() === '(') { i++; const x = or(); if (peek() !== ')') fail('A bracket is not closed.'); i++; return x; } return cmp(); };
  const same = (x, v) => {
    if (typeof x === 'number' || typeof x === 'boolean') return Number(x) === num(v);
    if (/^[\d.]+\/\d+$/.test(v) && /^[\d.]+$/.test(x)) { const [n, l] = v.split('/'), k = +l ? (0xffffffff << (32 - l)) >>> 0 : 0; return ((ip2n(x) & k) >>> 0) === ((ip2n(n) & k) >>> 0); }
    return String(x).toLowerCase() === String(v).toLowerCase().replace(/^((?:[0-9a-f]{2}-){5}[0-9a-f]{2})$/, z => z.replace(/-/g, ':'));
  };
  const num = v => (/^true$/i.test(v) ? 1 : /^false$/i.test(v) ? 0 : /^\d+(\.\d+){3}$/.test(v) ? ip2n(v) : Number(v));
  function cmp() {
    const t = toks[i++]; if (!t) fail('Something is missing at the end.');
    const k = t.w?.toLowerCase(); if (!k || !/^[a-z]/.test(k)) fail(`"${t.s ?? t.w}" is not a field. Start with one, such as ip.addr.`);
    if (!FIELDS[k]) { const near = Object.keys(FIELDS).find(x => x.startsWith(k) || x.endsWith('.' + k)) || { ping: 'icmp', https: 'tcp.port == 443', port: 'tcp.port', bootp: 'dhcp', ssh: 'tcp.port == 22' }[k]; fail(`"${k}" is not a field here.${near ? ` Did you mean ${near}?` : ''}`); }
    const op = peek();
    if (op === 'in') {
      i++; if (peek() !== '{') fail('After "in" comes a set, such as {80, 443}.'); i++; const set = [];
      while (toks[i] && peek() !== '}') { if (peek() !== ',') set.push(toks[i].s ?? toks[i].w); i++; }
      if (!toks[i++]) fail('The set needs a closing }.'); return p => (p.f[k] || []).some(x => set.some(v => same(x, v)));
    }
    if (!OPS.includes(op)) { if (toks[i] && !['&&', '||', ')'].includes(op)) fail(`After ${k} comes ==, !=, >, < or contains.`); return p => !!p.f[k]; }
    i++; const vt = toks[i++], v = vt?.s ?? vt?.w; if (v === undefined || ['&&', '||', ')', '('].includes(vt.w)) fail(`${k} ${op} needs a value.`);
    if (/\.addr$|^ip\.(src|dst)$/.test(k) && op === '==' && !/^(\d{1,3}(\.\d{1,3}){3}(\/\d+)?|([0-9a-f]{2}[:-]){5}[0-9a-f]{2})$/i.test(v)) fail(`"${v}" is not a full address.`);
    if (/port$|\.ttl$|vlan\.id$/.test(k) && op !== 'contains' && Number.isNaN(Number(v))) fail(`${k} needs a number.`);
    let re; if (op === 'matches') try { re = new RegExp(v, 'i'); } catch { fail('The pattern after "matches" is not valid.'); }
    const f = { '==': x => same(x, v), '>': x => num(x) > num(v), '<': x => num(x) < num(v), '>=': x => num(x) >= num(v), '<=': x => num(x) <= num(v), contains: x => String(x).includes(v), matches: x => re.test(String(x)) }[op];
    if (op === '!=') return p => !!p.f[k] && p.f[k].every(x => !same(x, v)); // no end has it, as in Wireshark 4
    return p => (p.f[k] || []).some(f);
  }
  try { const test = or(); if (i < toks.length) fail(`"${toks[i].s ?? toks[i].w}" is not expected here. Join two conditions with && or ||.`); return { test }; } catch (e) { return { error: e.message }; }
}
