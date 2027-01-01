// Writes ready-made captures for the packet lab. The packets are real bytes (packets.js) and the same on every visit,
// because every number that looks random comes from a fixed seed. Used by certs/secplus/captures.js.
import { encode, BCAST } from './packets.js';

/* hosts: { ip: [MAC address, TTL] } for the computers on the recorded network. Every other address is behind `gw`, and its
   frames carry the MAC address of the gateway, as in a real capture. ttl: what is left of it for a packet from outside. */
export function recorder({ hosts, gw, seed = 7, ttl = 53 }) {
  const list = []; let x = seed >>> 0, id = 4000;
  const rand = (a, b) => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return a + Math.floor(x / 4294967296 * (b - a + 1)); };
  const mac = ip => (hosts[ip] || hosts[gw])[0], life = ip => hosts[ip]?.[1] ?? ttl;
  const frame = (t, f) => { list.push({ t, bytes: encode(f) }); return t; };
  /* One IP packet. o can set the MAC addresses and the TTL. */
  const ip = (t, src, dst, body, o = {}) => frame(t, { src: o.smac || mac(src), dst: o.dmac || mac(dst), ip: { src, dst, ttl: o.ttl || life(src), id: o.id || (id = (id + rand(1, 9)) & 0xffff), ...body } });
  const arp = (t, op, smac, sip, tmac, tip) => frame(t, { src: smac, dst: op === 1 ? BCAST : tmac, arp: { op, smac, sip, tmac: op === 1 ? '00:00:00:00:00:00' : tmac, tip } });
  const tcp = (t, src, dst, sport, dport, flags, seq, ack, data) => ip(t, src, dst, { tcp: { sport, dport, flags, seq, ack, data }, df: true });
  const port = () => rand(49200, 64900), ms = (a, b) => rand(a * 1000, b * 1000) / 1e6;

  /* A name lookup. answers: [{ data, ttl, after: ms, from: ip, o: as in ip() }], in the order they arrive. Returns the time of the last one. */
  function dns(t, client, server, q, answers) {
    const sport = port(), n = rand(1, 65535); let end = t; ip(t, client, server, { udp: { sport, dport: 53, data: { dns: { id: n, q, type: 'A' } } } });
    for (const a of answers) end = ip(t + (a.after ?? rand(8, 30)) / 1000, server, client, { udp: { sport: 53, dport: sport, data: { dns: { id: n, q, type: 'A', reply: true, rcode: a.data ? 0 : 3, ans: a.data ? [{ name: q, type: 'A', ttl: a.ttl ?? 300, data: a.data }] : [] } } } }, a.o);
    return end;
  }
  /* A connection to a web server without encryption. pages: [{ path, verb, host, ua, body, head: [lines], code: '200 OK', reply, set: [lines], wait: seconds before it }] */
  function http(t, client, server, pages) {
    const s = port(); let a = rand(1e6, 4e9), b = rand(1e6, 4e9); const trip = () => (t += ms(4, 18));
    tcp(t, client, server, s, 80, 'S', a, 0); tcp(trip(), server, client, 80, s, 'SA', b, a + 1); a++; b++; tcp(trip(), client, server, s, 80, 'A', a, b);
    for (const p of pages) {
      t += p.wait || .001; const body = p.body || '', out = p.reply ?? '<h1>Birchline Books</h1>';
      const q = [`${p.verb || (body ? 'POST' : 'GET')} ${p.path} HTTP/1.1`, `Host: ${p.host}`, `User-Agent: ${p.ua || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}`, ...(body ? ['Content-Type: application/x-www-form-urlencoded', `Content-Length: ${body.length}`] : []), ...(p.head || []), '', body].join('\r\n');
      const r = [`HTTP/1.1 ${p.code || '200 OK'}`, 'Server: nginx', ...(p.set || []), 'Content-Type: text/html', `Content-Length: ${out.length}`, '', out].join('\r\n');
      tcp(t, client, server, s, 80, 'PA', a, b, q); a += q.length; tcp(trip(), server, client, 80, s, 'A', b, a);
      tcp(trip(), server, client, 80, s, 'PA', b, a, r); b += r.length; tcp(trip(), client, server, s, 80, 'A', a, b);
    }
    tcp(trip(), client, server, s, 80, 'FA', a, b); tcp(trip(), server, client, 80, s, 'FA', b, a + 1); return tcp(trip(), client, server, s, 80, 'A', a + 1, b + 1);
  }
  const dhcp = (t, msg, o, src, dst, dmac = BCAST) => ip(t, src, dst, { udp: { sport: o.op === 2 ? 67 : 68, dport: o.op === 2 ? 68 : 67, data: { dhcp: { msg, bcast: true, ...o } } } }, { dmac, smac: o.op === 2 ? undefined : o.mac });
  return { rand, mac, ip, arp, tcp, dns, http, dhcp, frames: () => list.sort((p, q) => p.t - q.t).map((f, i) => ({ no: i + 1, ...f })) };
}
