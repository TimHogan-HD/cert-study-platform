// Cisco access lists: reads a rule as it is typed, writes it the way IOS shows it, and says if a packet fits it.
// A list is { ext: true for an extended one, rules: [{ seq, act, proto, src, sport, dst, dport, icmp, est }] }.
// An address is { ip, wild }; a port is { op, a, b }. Without an entry, a part fits everything.
import { ip2n, n2ip, isIp, ip2prefix, mask2ip } from './ip.js';

const PORTS = {
  tcp: { 'ftp-data': 20, ftp: 21, telnet: 23, smtp: 25, domain: 53, www: 80, pop3: 110, bgp: 179, syslog: 514 },
  udp: { domain: 53, bootps: 67, bootpc: 68, tftp: 69, ntp: 123, snmp: 161, snmptrap: 162, syslog: 514 },
};
const ICMP = { 'echo-reply': 0, unreachable: 3, echo: 8, 'time-exceeded': 11 };
const nameOf = (o, v) => Object.keys(o).find(k => o[k] === v) || String(v);
/* Lists 1 to 99 and 1300 to 1999 are standard, 100 to 199 and 2000 to 2699 extended. */
export const extByNumber = n => ((n >= 1 && n <= 99) || (n >= 1300 && n <= 1999) ? false : (n >= 100 && n <= 199) || (n >= 2000 && n <= 2699) ? true : null);

/* Reads the words after permit or deny. Returns { rule, mask: true if a subnet mask stands where a wildcard mask belongs }
   or { at: the number of the word that is wrong, or words.length when one is missing }. */
export function parseRule(act, words, ext) {
  const w = words.map(x => x.toLowerCase()), r = { act }; let i = 0, mask = false;
  const addr = () => {
    if (w[i] === 'any') { i++; return {}; }
    if (w[i] === 'host') { i++; if (!isIp(w[i] || '')) return null; return { ip: w[i++], wild: '0.0.0.0' }; }
    if (!isIp(w[i] || '')) return null; const ip = w[i++];
    if (!isIp(w[i] || '')) return ext ? null : { ip, wild: '0.0.0.0' };
    const wild = w[i++]; if (ip2n(wild) >>> 31 && mask2ip(ip2prefix(wild)) === wild && wild !== '255.255.255.255') mask = true;
    return wild === '255.255.255.255' ? {} : { ip: n2ip((ip2n(ip) & ~ip2n(wild)) >>> 0), wild };
  };
  const num = () => { const x = w[i], n = PORTS[r.proto][x] ?? (/^\d+$/.test(x || '') && +x <= 65535 ? +x : null); if (n !== null) i++; return n; };
  const port = () => { const op = ['eq', 'neq', 'gt', 'lt', 'range'].find(o => o === w[i]); if (!op) return undefined; i++; const a = num(); if (a === null) return null; if (op !== 'range') return { op, a }; const b = num(); return b === null ? null : { op, a, b }; };
  if (ext) { if (!['ip', 'tcp', 'udp', 'icmp'].includes(w[0])) return { at: 0 }; r.proto = w[i++]; }
  const l4 = r.proto === 'tcp' || r.proto === 'udp';
  if (!(r.src = addr())) return { at: i };
  if (l4 && (r.sport = port()) === null) return { at: i };
  if (ext) {
    if (!(r.dst = addr())) return { at: i };
    if (l4 && (r.dport = port()) === null) return { at: i };
    if (r.proto === 'icmp' && ICMP[w[i]] !== undefined) r.icmp = ICMP[w[i++]];
    if (r.proto === 'tcp' && w[i]?.length > 2 && 'established'.startsWith(w[i])) { r.est = true; i++; }
  }
  if (w[i] === 'log') { r.log = true; i++; }
  if (i < w.length) return { at: i };
  for (const k of Object.keys(r)) if (r[k] === undefined) delete r[k];
  return { rule: r, mask };
}

const addrText = a => (!a.ip ? 'any' : a.wild === '0.0.0.0' ? `host ${a.ip}` : `${a.ip} ${a.wild}`);
/* The rule as a command. show: as "show ip access-lists" writes it, which differs for standard lists. */
export function ruleText(r, show) {
  const act = r.act.padEnd(6);
  if (!r.proto) return `${act} ${!r.src.ip ? 'any' : r.src.wild === '0.0.0.0' ? r.src.ip : `${r.src.ip}${show ? ', wildcard bits' : ''} ${r.src.wild}`}${r.log ? ' log' : ''}`;
  const port = p => (p ? ` ${p.op} ${nameOf(PORTS[r.proto], p.a)}${p.op === 'range' ? ' ' + nameOf(PORTS[r.proto], p.b) : ''}` : '');
  return `${show ? r.act : act} ${r.proto} ${addrText(r.src)}${port(r.sport)} ${addrText(r.dst)}${port(r.dport)}${r.icmp === undefined ? '' : ' ' + nameOf(ICMP, r.icmp)}${r.est ? ' established' : ''}${r.log ? ' log' : ''}`;
}

const inside = (ip, a) => !a?.ip || ((ip2n(ip) ^ ip2n(a.ip)) & ~ip2n(a.wild)) === 0;
const fits = (n, p) => !p || (p.op === 'eq' ? n === p.a : p.op === 'neq' ? n !== p.a : p.op === 'gt' ? n > p.a : p.op === 'lt' ? n < p.a : n >= Math.min(p.a, p.b) && n <= Math.max(p.a, p.b));
/* p: { src, dst, icmp | udp | tcp } of js/netlab/sim.js */
export function matches(r, p) {
  const t = p.tcp || p.udp;
  return (!r.proto || r.proto === 'ip' || !!p[r.proto]) && inside(p.src, r.src) && inside(p.dst, r.dst) && fits(t?.sport, r.sport) && fits(t?.dport, r.dport)
    && (r.icmp === undefined || p.icmp.type === r.icmp) && (!r.est || /[AR]/.test(p.tcp.flags));
}
/* The first rule that fits decides. A list without rules, or one that does not exist, lets everything through, as on IOS. */
export function decide(list, p) {
  if (!list?.rules.length) return { ok: true };
  const rule = list.rules.find(r => matches(r, p)); return { ok: rule?.act === 'permit', rule };
}
