// Windows PowerShell 5.1 on PC1: real object pipeline (Where-Object, Select-Object,
// Sort-Object, ForEach-Object, Format-Table/List, Measure-Object, Get-Member)
// over cmdlets that read the lab network.
import { pad, err, dim, wait, macDash, linkLocal, jitter } from './common.js';
import { everyday } from './ps-files.js';
import { COMMANDS } from '../../certs/netplus/commands.js';
import { isIp, mask2ip, isApipa } from './ip.js';

// ---------- tokenizer and parser ----------
function splitPipes(line) {
  const parts = []; let cur = '', depth = 0, q = null;
  for (const ch of line) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '{' || ch === '(') depth++;
    if (ch === '}' || ch === ')') depth--;
    if (ch === '|' && depth === 0) { parts.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  parts.push(cur.trim());
  return parts;
}
function tokens(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '{') { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') d++; if (s[j] === '}') { d--; if (!d) break; } } out.push({ block: s.slice(i + 1, j).trim() }); i = j + 1; continue; }
    if (ch === '"' || ch === "'") { const j = s.indexOf(ch, i + 1); out.push({ str: s.slice(i + 1, j < 0 ? s.length : j) }); i = j < 0 ? s.length : j + 1; continue; }
    let j = i; while (j < s.length && !/\s/.test(s[j])) j++;
    out.push({ w: s.slice(i, j) }); i = j;
  }
  return out;
}
// Turn tokens into { name, pos: [], named: {lowercased: value} }
function parseCmd(seg) {
  const t = tokens(seg); if (!t.length) return null;
  const name = t[0].w || t[0].str || '';
  const pos = [], named = {};
  for (let i = 1; i < t.length; i++) {
    const x = t[i];
    if (x.w && /^-[A-Za-z]/.test(x.w) && !/^-\d/.test(x.w)) {
      let [k, v] = x.w.slice(1).split(/:(.*)/s);
      k = k.toLowerCase();
      if (v !== undefined) { named[k] = v === '$false' ? false : v === '$true' ? true : v; continue; }
      const nx = t[i + 1];
      if (nx && !(nx.w && /^-[A-Za-z]/.test(nx.w))) { named[k] = nx.block !== undefined ? { block: nx.block } : (nx.str ?? nx.w); i++; while (t[i + 1] && t[i + 1].w === ',') { named[k] += ',' + (t[i + 2].str ?? t[i + 2].w); i += 2; } }
      else named[k] = true;
    } else pos.push(x.block !== undefined ? { block: x.block } : (x.str ?? x.w));
  }
  return { name, pos, named };
}
// Comparison expressions inside { } script blocks.
function compileExpr(src) {
  const T = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '(' || c === ')') { T.push({ p: c }); i++; continue; }
    if (c === '!') { T.push({ op: '-not' }); i++; continue; }
    if (c === '"' || c === "'") { const j = src.indexOf(c, i + 1); T.push({ v: src.slice(i + 1, j) }); i = j + 1; continue; }
    if (c === '-' && /[a-z]/i.test(src[i + 1] || '')) { let j = i + 1; while (j < src.length && /[a-z]/i.test(src[j])) j++; T.push({ op: src.slice(i, j).toLowerCase() }); i = j; continue; }
    if (c === '$') { let j = i + 1; while (j < src.length && /[\w.]/.test(src[j])) j++; const r = src.slice(i + 1, j); i = j;
      if (/^true$/i.test(r)) T.push({ v: true }); else if (/^false$/i.test(r)) T.push({ v: false }); else if (/^null$/i.test(r)) T.push({ v: null });
      else if (r === '_' || r.startsWith('_.') || /^psitem/i.test(r)) T.push({ path: r.replace(/^(_|psitem)\.?/i, '') });
      else throw new Error(`The variable '$${r}' cannot be retrieved because it has not been set.`);
      continue; }
    let j = i; while (j < src.length && !/[\s()]/.test(src[j])) j++;
    const w = src.slice(i, j); i = j; T.push({ v: /^-?\d+(\.\d+)?$/.test(w) ? +w : w });
  }
  let k = 0;
  const peek = () => T[k], next = () => T[k++];
  function prim() {
    const t = next(); if (!t) throw new Error('Missing expression.');
    if (t.p === '(') { const e = or(); next(); return e; }
    if (t.op === '-not') { const e = prim(); return o => !e(o); }
    if (t.path !== undefined) return o => getPath(o, t.path);
    if ('v' in t) return () => t.v;
    throw new Error(`Unexpected token '${t.op || t.p}' in expression or statement.`);
  }
  function cmp() {
    const l = prim(); const t = peek();
    if (t && t.op && !['-and', '-or'].includes(t.op)) { next(); const r = prim(); const op = t.op.replace(/^-c?/, '-').replace(/^-i/, '-'); return o => compare(op, l(o), r(o)); }
    return l;
  }
  function and() { let l = cmp(); while (peek() && peek().op === '-and') { next(); const r = cmp(), a = l; l = o => a(o) && r(o); } return l; }
  function or() { let l = and(); while (peek() && peek().op === '-or') { next(); const r = and(), a = l; l = o => a(o) || r(o); } return l; }
  const f = or(); return f;
}
const wild = p => new RegExp('^' + String(p).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
function compare(op, a, b) {
  const A = Array.isArray(a) ? a : null;
  const s = x => String(x ?? '').toLowerCase();
  const num = (x, y) => typeof x === 'number' || (typeof y === 'number' && !isNaN(+x));
  switch (op) {
    case '-eq': return A ? A.some(x => s(x) === s(b)) : num(a, b) ? +a === +b : s(a) === s(b);
    case '-ne': return num(a, b) ? +a !== +b : s(a) !== s(b);
    case '-gt': return num(a, b) ? +a > +b : s(a) > s(b);
    case '-ge': return num(a, b) ? +a >= +b : s(a) >= s(b);
    case '-lt': return num(a, b) ? +a < +b : s(a) < s(b);
    case '-le': return num(a, b) ? +a <= +b : s(a) <= s(b);
    case '-like': return A ? A.some(x => wild(b).test(String(x))) : wild(b).test(String(a ?? ''));
    case '-notlike': return !wild(b).test(String(a ?? ''));
    case '-match': return new RegExp(b, 'i').test(String(a ?? ''));
    case '-notmatch': return !new RegExp(b, 'i').test(String(a ?? ''));
    case '-contains': return (A || [a]).some(x => s(x) === s(b));
    case '-notcontains': return !(A || [a]).some(x => s(x) === s(b));
    case '-in': return (Array.isArray(b) ? b : String(b).split(',')).some(x => s(x) === s(a));
    default: throw new Error(`Unexpected token '${op}' in expression or statement.`);
  }
}
function getPath(o, path) {
  if (!path) return o;
  return path.split('.').reduce((v, k) => {
    if (v == null) return null;
    if (Array.isArray(v)) return v.map(x => getProp(x, k)).flat();
    return getProp(v, k);
  }, o);
}
function getProp(o, k) {
  if (o == null || typeof o !== 'object') return k.toLowerCase() === 'length' && typeof o === 'string' ? o.length : null;
  const key = Object.keys(o).find(x => x.toLowerCase() === k.toLowerCase());
  return key ? o[key] : null;
}

// ---------- formatting ----------
const show = v => v == null ? '' : Array.isArray(v) ? (v.length ? '{' + v.map(show).join(', ') + '}' : '{}') : typeof v === 'object' ? (v.__str || '') : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v);
const visible = o => Object.keys(o).filter(k => !k.startsWith('__'));
function fmtTable(objs, props) {
  if (!objs.length) return '';
  props = props || objs[0].__view || visible(objs[0]).slice(0, 6);
  const cell = (o, p) => show(getPath(o, p));
  const w = props.map(p => Math.min(48, Math.max(p.length, ...objs.map(o => cell(o, p).length))));
  const L = [props.map((p, i) => pad(p, w[i])).join(' ').replace(/\s+$/, ''), props.map((p, i) => pad('-'.repeat(p.length), w[i])).join(' ').replace(/\s+$/, '')];
  objs.forEach(o => L.push(props.map((p, i) => { const c = cell(o, p); return pad(c.length > w[i] ? c.slice(0, w[i] - 3) + '...' : c, w[i]); }).join(' ').replace(/\s+$/, '')));
  return '\n' + L.join('\n') + '\n';
}
function fmtList(objs, props) {
  return '\n' + objs.map(o => {
    const ps = props && props[0] === '*' ? visible(o) : props || o.__list || visible(o);
    const w = Math.max(...ps.map(p => p.length));
    return ps.map(p => { const v = getPath(o, p); const t = Array.isArray(v) ? v.map(show).join('\n' + ' '.repeat(w + 3)) : show(v); return `${pad(p, w)} : ${t}`; }).join('\n');
  }).join('\n\n') + '\n';
}
function fmtDefault(items) {
  if (!items.length) return '';
  if (items.every(x => typeof x !== 'object' || x === null)) return items.map(show).join('\n');
  const groups = []; for (const it of items) { const g = groups[groups.length - 1]; if (g && g.t === (it.__dir || it.__type)) g.a.push(it); else groups.push({ t: it.__dir || it.__type, a: [it] }); }
  return groups.map(g => {
    const f = g.a[0];
    if (typeof f !== 'object' || f.__fmt === 'str') return g.a.map(show).join('\n');
    if (f.__dir) return `\n\n    Directory: ${f.__dir}\n\n${fmtTable(g.a, f.__view)}`;
    if (f.__fmt === 'list' || (!f.__view && visible(f).length > 4)) return fmtList(g.a, f.__list);
    return fmtTable(g.a, f.__view);
  }).join('');
}

const TYPES = { FileInfo: 'System.IO.FileInfo', DirectoryInfo: 'System.IO.DirectoryInfo', Process: 'System.Diagnostics.Process', Service: 'System.ServiceProcess.ServiceController', MatchInfo: 'Microsoft.PowerShell.Commands.MatchInfo' };
const typeName = o => TYPES[o.__type] || (!o.__type || o.__type === 'PSCustomObject' ? 'System.Management.Automation.PSCustomObject' : o.__type.startsWith('Selected') ? o.__type : `Microsoft.Management.Infrastructure.CimInstance#ROOT/StandardCimv2/MSFT_${o.__type}`);
const source = k => (/^dns|-dns/.test(k) ? 'DnsClient' : /-net(tcp|udp|adapter|ip|route|neighbor|firewall)/.test(k) ? 'NetTCPIP' : /^(where|foreach)-|^get-(command|help|history|module)$|^clear-host$/.test(k) ? 'Microsoft.PowerShell.Core' : /executionpolicy/.test(k) ? 'Microsoft.PowerShell.Security' : /^(select|sort|format|measure|group|write|import|export|out|invoke)-|^get-(member|alias|date)$|^start-sleep$/.test(k) ? 'Microsoft.PowerShell.Utility' : 'Microsoft.PowerShell.Management');
// What Get-Help says about a command without a text of its own in HELP: the explanation from the course's list.
const about = name => { const c = COMMANDS.flatMap(g => g[1]).find(([n]) => n.toLowerCase() === name.toLowerCase()); return c && `\nNAME\n    ${c[0]}\n\nSYNOPSIS\n    ${c[1]}${c[2] ? `\n\nEXAMPLE\n    ${c[2]}` : ''}`; };

export function makePs(E, dev, cmd) {
  const D = () => E.net.devices[dev];
  const up = n => n.up && !n.disconnected;
  const nics = () => D().nics;
  const nicBy = (alias, idx) => nics().find(n => (alias && wild(alias).test(n.name)) || (idx && n.ifIndex === +idx));
  const history = [];
  const T = (type, o, view, list, fmt) => Object.assign(o, { __type: type, __view: view, __list: list, __fmt: fmt });

  const adapter = n => T('NetAdapter', { Name: n.name, InterfaceDescription: n.desc, ifIndex: n.ifIndex, Status: n.adminOff ? 'Disabled' : up(n) ? 'Up' : 'Disconnected', MacAddress: n.mac, LinkSpeed: up(n) ? n.speed : '0 bps', MediaConnectionState: up(n) ? 'Connected' : 'Disconnected', FullDuplex: true, AdminStatus: n.adminOff ? 'Down' : 'Up', MtuSize: 1500 }, ['Name', 'InterfaceDescription', 'ifIndex', 'Status', 'MacAddress', 'LinkSpeed']);
  const ipaddr = n => T('NetIPAddress', { IPAddress: n.ip, InterfaceIndex: n.ifIndex, InterfaceAlias: n.name, AddressFamily: 'IPv4', Type: 'Unicast', PrefixLength: n.prefix, PrefixOrigin: isApipa(n.ip) ? 'WellKnown' : n.dhcp ? 'Dhcp' : 'Manual', SuffixOrigin: isApipa(n.ip) ? 'Link' : n.dhcp ? 'Dhcp' : 'Manual', AddressState: isApipa(n.ip) ? 'Tentative' : 'Preferred', ValidLifetime: n.lease ? '7.23:58:12' : 'Infinite ([TimeSpan]::MaxValue)', PreferredLifetime: n.lease ? '7.23:58:12' : 'Infinite ([TimeSpan]::MaxValue)', SkipAsSource: false, PolicyStore: 'ActiveStore' }, null, null, 'list');
  const loop = () => T('NetIPAddress', { IPAddress: '127.0.0.1', InterfaceIndex: 1, InterfaceAlias: 'Loopback Pseudo-Interface 1', AddressFamily: 'IPv4', Type: 'Unicast', PrefixLength: 8, PrefixOrigin: 'WellKnown', SuffixOrigin: 'WellKnown', AddressState: 'Preferred', ValidLifetime: 'Infinite ([TimeSpan]::MaxValue)', PreferredLifetime: 'Infinite ([TimeSpan]::MaxValue)', SkipAsSource: false, PolicyStore: 'ActiveStore' }, null, null, 'list');
  const str = (s, o) => Object.assign(o || {}, { __str: s });

  function ipconf(n, detailed) {
    const o = T('NetIPConfiguration', {
      InterfaceAlias: n.name, InterfaceIndex: n.ifIndex, InterfaceDescription: n.desc,
      NetProfile: str(up(n) && n.ip && !isApipa(n.ip) ? E.net.domain : 'Unidentified network', { Name: up(n) && n.ip && !isApipa(n.ip) ? E.net.domain : 'Unidentified network', NetworkCategory: up(n) && !isApipa(n.ip || '') ? 'DomainAuthenticated' : 'Public', IPv4Connectivity: up(n) && n.gw ? 'Internet' : 'NoTraffic' }),
      IPv6Address: null, IPv4Address: n.ip && up(n) ? [str(n.ip, { IPAddress: n.ip, PrefixLength: n.prefix })] : [],
      IPv6DefaultGateway: null, IPv4DefaultGateway: n.gw && up(n) ? [str(n.gw, { NextHop: n.gw, DestinationPrefix: '0.0.0.0/0' })] : [],
      DNSServer: up(n) ? (n.dns || []).map(x => str(x, { ServerAddresses: x })) : [],
      NetAdapter: str(n.name, { Status: up(n) ? 'Up' : 'Disconnected' }),
    });
    const list = up(n) ? ['InterfaceAlias', 'InterfaceIndex', 'InterfaceDescription', 'NetProfile.Name', 'IPv4Address', 'IPv4DefaultGateway', 'DNSServer'] : ['InterfaceAlias', 'InterfaceIndex', 'InterfaceDescription', 'NetAdapter.Status'];
    if (detailed && up(n)) list.splice(4, 0, 'NetProfile.NetworkCategory', 'NetProfile.IPv4Connectivity', 'IPv6LinkLocalAddress'), o.IPv6LinkLocalAddress = linkLocal(n.mac, n.ifIndex), list.push('NetAdapter.LinkLayerAddress', 'NetAdapter.Status'), o.NetAdapter.LinkLayerAddress = n.mac;
    o.__list = list; o.__fmt = 'list';
    // Dotted names display as written
    o['NetProfile.Name'] = o.NetProfile.Name; o['NetAdapter.Status'] = o.NetAdapter.Status; o['NetProfile.NetworkCategory'] = o.NetProfile.NetworkCategory; o['NetProfile.IPv4Connectivity'] = o.NetProfile.IPv4Connectivity; o['NetAdapter.LinkLayerAddress'] = n.mac;
    Object.defineProperty(o, 'NetProfile.Name', { enumerable: false, value: o.NetProfile.Name });
    ['NetAdapter.Status', 'NetProfile.NetworkCategory', 'NetProfile.IPv4Connectivity', 'NetAdapter.LinkLayerAddress'].forEach(k => Object.defineProperty(o, k, { enumerable: false, value: o[k] }));
    return o;
  }

  function resolveTarget(host) {
    if (isIp(host)) return { ip: host };
    const r = E.ipFor(dev, host);
    return r.err ? { err: r.err } : { ip: r.ip, name: r.name };
  }
  const PORTS = { http: 80, rdp: 3389, smb: 445, winrm: 5985 };

  const C = {
    'get-netadapter': p => nics().filter(n => !p.named.name && !p.pos[0] || wild(p.named.name || p.pos[0]).test(n.name)).map(adapter),
    'get-netipaddress': p => {
      const fam = (p.named.addressfamily || '').toLowerCase();
      if (fam === 'ipv6') return nics().filter(up).map(n => T('NetIPAddress', { IPAddress: linkLocal(n.mac, n.ifIndex), InterfaceIndex: n.ifIndex, InterfaceAlias: n.name, AddressFamily: 'IPv6', Type: 'Unicast', PrefixLength: 64, PrefixOrigin: 'WellKnown', SuffixOrigin: 'Link', AddressState: 'Preferred' }, null, null, 'list'));
      let a = nics().filter(n => n.ip && up(n)).map(ipaddr).concat([loop()]);
      if (p.named.interfacealias) a = a.filter(o => wild(p.named.interfacealias).test(o.InterfaceAlias));
      if (p.named.interfaceindex) a = a.filter(o => o.InterfaceIndex === +p.named.interfaceindex);
      return a;
    },
    'get-netipconfiguration': p => {
      let a = nics(); if (!p.named.all) a = a.filter(n => up(n) || (p.named.interfacealias && wild(p.named.interfacealias).test(n.name)));
      if (p.named.interfacealias || p.pos[0]) a = a.filter(n => wild(p.named.interfacealias || p.pos[0]).test(n.name));
      return a.map(n => ipconf(n, !!p.named.detailed));
    },
    'get-netipinterface': p => nics().map(n => T('NetIPInterface', { ifIndex: n.ifIndex, InterfaceAlias: n.name, AddressFamily: 'IPv4', NlMtu: 1500, InterfaceMetric: n.name === 'Ethernet' ? 25 : 40, Dhcp: n.dhcp ? 'Enabled' : 'Disabled', ConnectionState: up(n) ? 'Connected' : 'Disconnected', PolicyStore: 'ActiveStore' }, ['ifIndex', 'InterfaceAlias', 'AddressFamily', 'NlMtu', 'InterfaceMetric', 'Dhcp', 'ConnectionState', 'PolicyStore'])).filter(o => !p.named.interfacealias || wild(p.named.interfacealias).test(o.InterfaceAlias)),
    'get-netroute': p => {
      const r = []; const v = ['ifIndex', 'DestinationPrefix', 'NextHop', 'RouteMetric', 'ifMetric', 'PolicyStore'];
      nics().filter(n => n.ip && up(n)).forEach(n => {
        if (n.gw) r.push({ ifIndex: n.ifIndex, DestinationPrefix: '0.0.0.0/0', NextHop: n.gw, RouteMetric: 0, ifMetric: 25, PolicyStore: 'ActiveStore', InterfaceAlias: n.name });
        const base = n.prefix === 16 ? n.ip.split('.').slice(0, 2).join('.') + '.0.0' : n.ip.split('.').slice(0, 3).join('.') + '.0';
        r.push({ ifIndex: n.ifIndex, DestinationPrefix: `${base}/${n.prefix}`, NextHop: '0.0.0.0', RouteMetric: 256, ifMetric: 25, PolicyStore: 'ActiveStore', InterfaceAlias: n.name });
        r.push({ ifIndex: n.ifIndex, DestinationPrefix: `${n.ip}/32`, NextHop: '0.0.0.0', RouteMetric: 256, ifMetric: 25, PolicyStore: 'ActiveStore', InterfaceAlias: n.name });
      });
      r.push({ ifIndex: 1, DestinationPrefix: '127.0.0.0/8', NextHop: '0.0.0.0', RouteMetric: 256, ifMetric: 75, PolicyStore: 'ActiveStore', InterfaceAlias: 'Loopback Pseudo-Interface 1' });
      let out = r.map(x => T('NetRoute', x, v));
      if (p.named.destinationprefix) out = out.filter(x => x.DestinationPrefix === p.named.destinationprefix);
      return out;
    },
    'get-netneighbor': p => { const n = nics().find(x => x.ip && up(x)); if (!n) return []; return Object.entries(D().arp).map(([ip, m]) => T('NetNeighbor', { ifIndex: n.ifIndex, IPAddress: ip, LinkLayerAddress: macDash(m), State: 'Reachable', PolicyStore: 'ActiveStore', InterfaceAlias: n.name }, ['ifIndex', 'IPAddress', 'LinkLayerAddress', 'State', 'PolicyStore'])).concat([T('NetNeighbor', { ifIndex: n.ifIndex, IPAddress: '224.0.0.22', LinkLayerAddress: '01-00-5E-00-00-16', State: 'Permanent', PolicyStore: 'ActiveStore', InterfaceAlias: n.name }, ['ifIndex', 'IPAddress', 'LinkLayerAddress', 'State', 'PolicyStore'])]); },
    'get-nettcpconnection': p => {
      const me = (nics().find(x => x.ip && up(x)) || {}).ip || '0.0.0.0'; const v = ['LocalAddress', 'LocalPort', 'RemoteAddress', 'RemotePort', 'State', 'AppliedSetting', 'OwningProcess'];
      let a = D().listen.map(([port, , pid]) => ({ LocalAddress: '0.0.0.0', LocalPort: port, RemoteAddress: '0.0.0.0', RemotePort: 0, State: 'Listen', AppliedSetting: '', OwningProcess: pid }))
        .concat(D().conns.filter(c => E.trip(dev, c[0]).ok).map(([rip, rp, , pid], i) => ({ LocalAddress: me, LocalPort: 50112 + i * 7, RemoteAddress: rip, RemotePort: rp, State: 'Established', AppliedSetting: rip.startsWith('10.') ? 'Datacenter' : 'Internet', OwningProcess: pid })));
      if (p.named.state) a = a.filter(x => x.State.toLowerCase() === String(p.named.state).toLowerCase());
      if (p.named.localport) a = a.filter(x => x.LocalPort === +p.named.localport);
      if (p.named.remoteport) a = a.filter(x => x.RemotePort === +p.named.remoteport);
      return a.map(x => T('NetTCPConnection', x, v));
    },
    'get-netudpendpoint': () => D().udpListen.map(([port, , pid]) => T('NetUDPEndpoint', { LocalAddress: '0.0.0.0', LocalPort: port, OwningProcess: pid }, ['LocalAddress', 'LocalPort'])),
    'get-service': p => { let a = D().services.map(([n, d, s]) => T('Service', { Status: s, Name: n, DisplayName: d, StartType: s === 'Running' ? 'Automatic' : 'Manual' }, ['Status', 'Name', 'DisplayName'])); if (p.pos[0] || p.named.name) a = a.filter(x => wild(p.pos[0] || p.named.name).test(x.Name) || wild(p.pos[0] || p.named.name).test(x.DisplayName)); return a; },
    'test-connection': p => {
      const host = p.named.computername || p.named.targetname || p.pos[0]; if (!host) throw new Error('Cannot process command because of one or more missing mandatory parameters: ComputerName.');
      const n = +(p.named.count || 4); const tg = resolveTarget(host);
      if (tg.err) throw new Error(`Testing connection to computer '${host}' failed: No such host is known`);
      const res = [];
      for (let i = 0; i < n; i++) { const r = E.ping(dev, tg.ip); res.push(r); }
      if (p.named.quiet) return [res.some(r => r.ok)];
      const out = []; for (const r of res) {
        if (!r.ok) throw new Error(`Testing connection to computer '${host}' failed: ${r.fail === 'timeout' ? 'Error due to lack of resources' : 'The destination host is unreachable'}`);
        out.push(T('PingStatus', { Source: D().hostname, Destination: host, IPV4Address: tg.ip, IPV6Address: '', Bytes: 32, 'Time(ms)': r.local ? 0 : jitter(r.rtt), ResponseTime: r.rtt, StatusCode: 0 }, ['Source', 'Destination', 'IPV4Address', 'IPV6Address', 'Bytes', 'Time(ms)']));
      }
      return out;
    },
    'test-netconnection': p => {
      const host = p.named.computername || p.pos[0] || 'internetbeacon.msedge.net';
      let port = p.named.port ? +p.named.port : p.named.commontcpport ? PORTS[String(p.named.commontcpport).toLowerCase()] : null;
      const tg = resolveTarget(host);
      const me = (nics().find(x => x.ip && up(x)) || {});
      const lvl = String(p.named.informationlevel || '').toLowerCase();
      if (tg.err) { const w = `WARNING: Name resolution of ${host} failed`; return [{ __warn: w }, T('TestNetConnectionResult', { ComputerName: host, RemoteAddress: '', InterfaceAlias: '', SourceAddress: '', PingSucceeded: false, NameResolutionSucceeded: false }, null, ['ComputerName', 'RemoteAddress', 'InterfaceAlias', 'SourceAddress', 'PingSucceeded'], 'list')]; }
      const pg = E.ping(dev, tg.ip);
      const o = { ComputerName: host, RemoteAddress: tg.ip, InterfaceAlias: me.name || '', SourceAddress: me.ip || '' };
      const list = ['ComputerName', 'RemoteAddress'];
      if (port) { const c = E.tcp(dev, tg.ip, port); o.RemotePort = port; list.push('RemotePort'); o.TcpTestSucceeded = c.state === 'open'; }
      list.push('InterfaceAlias', 'SourceAddress');
      if (lvl === 'detailed') { o.NameResolutionResults = tg.ip; o.MatchingIPsecRules = ''; o.NetworkIsolationContext = 'Private Network'; o.IsAdmin = true; o.NetRoute = str(me.gw || '0.0.0.0', {}); o['NetRoute (NextHop)'] = me.gw || '0.0.0.0'; list.push('NetRoute (NextHop)'); }
      if (!port || !o.TcpTestSucceeded || lvl === 'detailed') { o.PingSucceeded = pg.ok; o.PingReplyDetails = str(pg.ok ? `${pg.rtt} ms` : ''); o['PingReplyDetails (RTT)'] = pg.ok ? `${pg.local ? 0 : jitter(pg.rtt)} ms` : '0 ms'; if (!port || lvl === 'detailed') list.push('PingSucceeded', 'PingReplyDetails (RTT)'); else list.push('PingSucceeded', 'PingReplyDetails (RTT)'); }
      if (port) list.push('TcpTestSucceeded');
      if (p.named.traceroute) { o.TraceRoute = (E.sim ? E.trace(dev, tg.ip, 'icmp') : pg).hops.map(h => h.ip); if (!pg.ok) o.TraceRoute.push('0.0.0.0', '0.0.0.0'); list.push('TraceRoute'); }
      if (lvl === 'quiet') return [port ? o.TcpTestSucceeded : pg.ok];
      const warn = [];
      if (port && !o.TcpTestSucceeded) warn.push({ __warn: `WARNING: TCP connect to (${tg.ip} : ${port}) failed` });
      if (!pg.ok && (!port || !o.TcpTestSucceeded)) warn.push({ __warn: `WARNING: Ping to ${tg.ip} failed with status: ${pg.fail === 'timeout' ? 'TimedOut' : 'DestinationHostUnreachable'}` });
      return [...warn, T('TestNetConnectionResult', o, null, list, 'list')];
    },
    'resolve-dnsname': p => {
      const name = p.named.name || p.pos[0]; if (!name) throw new Error('Cannot process command because of one or more missing mandatory parameters: Name.');
      const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(name);
      const type = String(p.named.type || p.pos[1] || (isIp ? 'PTR' : 'A_AAAA')).toUpperCase();
      const r = E.resolve(dev, isIp && type === 'PTR' ? name.split('.').reverse().join('.') + '.in-addr.arpa' : name, { type: type === 'A_AAAA' ? 'A' : type, server: p.named.server });
      if (!r.ok) throw new Error(`${name} : ${r.err === 'timeout' || r.err === 'noserver' ? 'This operation returned because the timeout period expired' : r.err === 'servfail' ? 'DNS server failure' : 'DNS name does not exist'}`);
      if (r.hostsFile || r.local) return [T('DnsRecord', { Name: name, Type: 'A', TTL: 86400, Section: 'Answer', IPAddress: r.answers[0].data }, ['Name', 'Type', 'TTL', 'Section', 'IPAddress'])];
      return r.answers.map(a => {
        const b = { Name: a.name, Type: a.type, TTL: a.ttl, Section: 'Answer' };
        if (a.type === 'A' || a.type === 'AAAA') return T('DnsRecord', { ...b, IPAddress: a.data }, ['Name', 'Type', 'TTL', 'Section', 'IPAddress']);
        if (a.type === 'CNAME') return T('DnsRecord_CNAME', { ...b, NameHost: a.data }, ['Name', 'Type', 'TTL', 'Section', 'NameHost']);
        if (a.type === 'MX') { const [pr, ex] = a.data.split(' '); return T('DnsRecord_MX', { ...b, NameExchange: ex, Preference: +pr }, ['Name', 'Type', 'TTL', 'Section', 'NameExchange', 'Preference']); }
        if (a.type === 'SRV') { const [pr, w, port, t] = a.data.split(' '); return T('DnsRecord_SRV', { ...b, NameTarget: t, Priority: +pr, Weight: +w, Port: +port }, ['Name', 'Type', 'TTL', 'Section', 'NameTarget', 'Priority', 'Weight', 'Port']); }
        if (a.type === 'TXT') return T('DnsRecord_TXT', { ...b, Strings: [a.data] }, ['Name', 'Type', 'TTL', 'Section', 'Strings']);
        if (a.type === 'PTR') return T('DnsRecord_PTR', { ...b, NameHost: a.data }, ['Name', 'Type', 'TTL', 'Section', 'NameHost']);
        return T('DnsRecord', { ...b, Data: a.data }, ['Name', 'Type', 'TTL', 'Section', 'Data']);
      });
    },
    'get-dnsclientserveraddress': p => { const v = ['InterfaceAlias', 'Interface Index', 'Address Family', 'ServerAddresses']; let a = []; nics().forEach(n => { a.push(T('DnsServerAddr', { InterfaceAlias: n.name, 'Interface Index': n.ifIndex, InterfaceIndex: n.ifIndex, 'Address Family': 'IPv4', AddressFamily: 'IPv4', ServerAddresses: up(n) ? (n.dns || []).slice() : [] }, v)); if ((p.named.addressfamily || '').toLowerCase() !== 'ipv4') a.push(T('DnsServerAddr', { InterfaceAlias: n.name, 'Interface Index': n.ifIndex, InterfaceIndex: n.ifIndex, 'Address Family': 'IPv6', AddressFamily: 'IPv6', ServerAddresses: up(n) ? ['fec0:0:0:ffff::1', 'fec0:0:0:ffff::2', 'fec0:0:0:ffff::3'] : [] }, v)); }); if (p.named.interfacealias) a = a.filter(x => wild(p.named.interfacealias).test(x.InterfaceAlias)); return a; },
    'set-dnsclientserveraddress': p => {
      const n = nicBy(p.named.interfacealias, p.named.interfaceindex); if (!n) throw new Error(`No MSFT_DNSClientServerAddress objects found with property 'InterfaceAlias' equal to '${p.named.interfacealias}'. Verify the value of the property and retry.`);
      if (p.named.resetserveraddresses) { n.dnsStatic = false; n.dns = n.lease ? [n.lease.dns || '10.10.10.10'] : []; return []; }
      const s = String(p.named.serveraddresses || '').replace(/[()"']/g, '').split(',').map(x => x.trim()).filter(Boolean);
      if (!s.length || !s.every(isIp)) throw new Error('Cannot validate argument on parameter \'ServerAddresses\'. The argument is null or empty, or an element is not a valid IP address.');
      n.dnsStatic = true; n.dns = s; return [];
    },
    'get-dnsclientcache': () => Object.entries(D().dnsCache).map(([k, v]) => T('DnsCache', { Entry: k, RecordName: k, RecordType: 'A', Status: 'Success', Section: 'Answer', TimeToLive: v.ttl, 'Data Length': 4, Data: v.ip }, ['Entry', 'RecordName', 'RecordType', 'Status', 'Section', 'TimeToLive', 'Data Length', 'Data'])),
    'clear-dnsclientcache': () => { D().dnsCache = {}; return []; },
    'get-netfirewallprofile': () => ['Domain', 'Private', 'Public'].map(x => T('FirewallProfile', { Name: x, Enabled: true, DefaultInboundAction: 'NotConfigured', DefaultOutboundAction: 'NotConfigured' }, ['Name', 'Enabled'])),
    'restart-netadapter': p => { const n = nicBy(p.named.name || p.pos[0]); if (!n) throw new Error(`No MSFT_NetAdapter objects found with property 'Name' equal to '${p.named.name || p.pos[0]}'.`); if (n.dhcp && !n.disconnected) E.dhcp(dev, n.name); return []; },
    'disable-netadapter': p => { const n = nicBy(p.named.name || p.pos[0]); if (!n) throw new Error('No MSFT_NetAdapter objects found.'); n.adminOff = true; n.up = false; return []; },
    'enable-netadapter': p => { const n = nicBy(p.named.name || p.pos[0]); if (!n) throw new Error('No MSFT_NetAdapter objects found.'); n.adminOff = false; if (!n.disconnected) { n.up = true; if (n.dhcp) E.dhcp(dev, n.name); } return []; },
    'set-netipinterface': p => { const n = nicBy(p.named.interfacealias, p.named.interfaceindex); if (!n) throw new Error('No matching MSFT_NetIPInterface objects found.'); if (String(p.named.dhcp || '').toLowerCase() === 'enabled') { n.dhcp = true; E.dhcp(dev, n.name); } else if (String(p.named.dhcp || '').toLowerCase() === 'disabled') n.dhcp = false; return []; },
    'new-netipaddress': p => { const n = nicBy(p.named.interfacealias, p.named.interfaceindex); if (!n) throw new Error('No matching MSFT_NetIPInterface objects found.'); const ip = p.named.ipaddress; if (!isIp(ip || '')) throw new Error("Cannot validate argument on parameter 'IPAddress'."); Object.assign(n, { dhcp: false, ip, prefix: +(p.named.prefixlength || 24), gw: p.named.defaultgateway || n.gw, lease: null }); return [ipaddr(n)]; },
    'remove-netipaddress': p => { const n = nicBy(p.named.interfacealias, p.named.interfaceindex) || nics().find(x => x.ip === p.named.ipaddress); if (n) Object.assign(n, { ip: null, gw: null }); return []; },
    'invoke-webrequest': p => {
      const url = p.named.uri || p.pos[0]; if (!url) throw new Error('Cannot process command because of one or more missing mandatory parameters: Uri.');
      const m = url.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?/i); const port = +(m[3] || ((m[1] || 'http').toLowerCase() === 'https' ? 443 : 80));
      const tg = resolveTarget(m[2]); if (tg.err) throw new Error('The remote name could not be resolved: \'' + m[2] + "'");
      const c = E.tcp(dev, tg.ip, port, { http: { host: m[2], ua: 'Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.26100.2161' } }); if (c.state !== 'open') throw new Error('Unable to connect to the remote server');
      if (c.page) { const [head, body] = c.page.replace(/\r/g, '').split('\n\n'); return [T('WebResponse', { StatusCode: 200, StatusDescription: 'OK', Content: body, RawContent: head.split('\n')[0] + '…', Headers: str('{[Server, nginx]…}'), RawContentLength: body.length }, null, ['StatusCode', 'StatusDescription', 'Content', 'RawContent', 'Headers', 'RawContentLength'], 'list')]; }
      return [T('WebResponse', { StatusCode: 200, StatusDescription: 'OK', Content: '<!doctype html><html><head><title>…', RawContent: 'HTTP/1.1 200 OK…', Headers: str('{[Server, nginx]…}'), RawContentLength: 1256 }, null, ['StatusCode', 'StatusDescription', 'Content', 'RawContent', 'Headers', 'RawContentLength'], 'list')];
    },
    'get-command': p => [...Object.keys(C).map(k => NAMES[k]), ...STAGES, 'Clear-Host'].filter(n => wild(p.pos[0] || p.named.name || '*').test(n)).sort().map(n => T('CommandInfo', { CommandType: n === 'Clear-Host' ? 'Function' : 'Cmdlet', Name: n, Source: n === 'Clear-Host' ? '' : source(n.toLowerCase()) }, ['CommandType', 'Name', 'Source'])),
    'get-help': p => { const k = String(p.pos[0] || '').toLowerCase(); return [HELP[ALIAS[k] || k] || about(ALIAS[k] || k) || 'TOPIC\n    Simulated Windows PowerShell 5.1\n\n    Type Get-Command to list the cmdlets this lab supports.\n    Pipelines work: Get-NetTCPConnection | Where-Object State -eq Listen | Sort-Object LocalPort'] ; },
    'get-history': () => history.map((h, i) => T('HistoryInfo', { Id: i + 1, CommandLine: h }, ['Id', 'CommandLine'])),
    'write-output': p => p.pos.map(x => typeof x === 'object' ? '' : x),
    'write-host': p => p.pos.map(x => typeof x === 'object' ? '' : x),
    'get-date': p => [p.named.format ? stamp(p.named.format) : new Date().toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' })],
    'get-alias': p => Object.entries(ALIAS).filter(([a]) => !(p.pos[0] || p.named.name) || wild(p.pos[0] || p.named.name).test(a)).filter(([, n]) => !p.named.definition || wild(p.named.definition).test(n)).sort().map(([a, n]) => T('AliasInfo', { CommandType: 'Alias', Name: a, Definition: NAMES[n] || STAGES.find(x => x.toLowerCase() === n) || n }, ['CommandType', 'Name', 'Definition'])),
    'get-computerinfo': () => [T('ComputerInfo', { CsName: D().hostname, CsDomain: E.net.domain, OsName: 'Microsoft Windows 11 Pro', OsVersion: '10.0.26100', OsBuildNumber: '26100', WindowsProductName: 'Windows 10 Pro' }, null, null, 'list')],
  };
  const day = everyday({ D, T, wild, show, visible, wait, hosts: () => cmd.type(['hosts']), typeName, sim: E.sim, render: items => items.map(x => x?.__raw).filter(Boolean).join('') + fmtDefault(items.filter(x => x?.__raw === undefined)) });
  Object.assign(C, day.C);
  const STAGES = ['Where-Object', 'Select-Object', 'Sort-Object', 'ForEach-Object', 'Format-Table', 'Format-List', 'Measure-Object', 'Get-Member', 'Group-Object'];
  const NAMES = {};
  Object.keys(C).forEach(k => NAMES[k] = k.replace(/(^|-)(\w)/g, (m, a, b) => a + b.toUpperCase()).replace('Netadapter', 'NetAdapter').replace('Netipaddress', 'NetIPAddress').replace('Netipconfiguration', 'NetIPConfiguration').replace('Netipinterface', 'NetIPInterface').replace('Netroute', 'NetRoute').replace('Netneighbor', 'NetNeighbor').replace('Nettcpconnection', 'NetTCPConnection').replace('Netudpendpoint', 'NetUDPEndpoint').replace('Netconnection', 'NetConnection').replace('Dnsname', 'DnsName').replace('Dnsclientserveraddress', 'DnsClientServerAddress').replace('Dnsclientcache', 'DnsClientCache').replace('Netfirewallprofile', 'NetFirewallProfile').replace('Webrequest', 'WebRequest').replace('Computerinfo', 'ComputerInfo').replace('Childitem', 'ChildItem').replace('Executionpolicy', 'ExecutionPolicy'));
  const ALIAS = { gip: 'get-netipconfiguration', tnc: 'test-netconnection', gps: 'get-process', ps: 'get-process', gsv: 'get-service', iwr: 'invoke-webrequest', curl: 'invoke-webrequest', wget: 'invoke-webrequest', gcm: 'get-command', help: 'get-help', man: 'get-help', h: 'get-history', history: 'get-history', echo: 'write-output', write: 'write-output', where: 'where-object', '?': 'where-object', select: 'select-object', sort: 'sort-object', ft: 'format-table', fl: 'format-list', measure: 'measure-object', '%': 'foreach-object', foreach: 'foreach-object', gm: 'get-member', group: 'group-object', dir: 'get-childitem', ls: 'get-childitem', gci: 'get-childitem', cd: 'set-location', sl: 'set-location', pwd: 'get-location', gl: 'get-location', cat: 'get-content', type: 'get-content', gc: 'get-content', sc: 'set-content', ac: 'add-content', ni: 'new-item', copy: 'copy-item', cp: 'copy-item', move: 'move-item', mv: 'move-item', ren: 'rename-item', rni: 'rename-item', del: 'remove-item', rm: 'remove-item', ri: 'remove-item', sls: 'select-string', epcsv: 'export-csv', ipcsv: 'import-csv', kill: 'stop-process', spps: 'stop-process', sasv: 'start-service', spsv: 'stop-service', sleep: 'start-sleep', gmo: 'get-module', gal: 'get-alias', cls: 'clear-host', clear: 'clear-host' };

  function stage(p, input) {
    const k = p.name.toLowerCase(), name = ALIAS[k] || k;
    switch (name) {
      case 'where-object': {
        if (p.pos[0] && p.pos[0].block !== undefined) { const f = compileExpr(p.pos[0].block); return input.filter(o => f(o)); }
        if (p.named.filterscript) { const f = compileExpr(p.named.filterscript.block); return input.filter(o => f(o)); }
        const prop = p.named.property || p.pos[0]; const opKey = Object.keys(p.named).find(x => ['eq', 'ne', 'gt', 'ge', 'lt', 'le', 'like', 'notlike', 'match', 'notmatch', 'contains', 'in', 'ceq'].includes(x));
        if (!prop) throw new Error("Where-Object : Cannot bind parameter 'FilterScript'.");
        let val = opKey ? p.named[opKey] : (p.named.value ?? p.pos[1]);
        if (!opKey) return input.filter(o => !!getPath(o, prop));
        if (val === true && p.pos[1] !== undefined) val = p.pos[1];
        return input.filter(o => compare('-' + opKey.replace(/^c/, ''), getPath(o, prop), val));
      }
      case 'select-object': {
        let a = input; const first = p.named.first, last = p.named.last, exp = p.named.expandproperty;
        if (p.named.unique) a = a.filter((x, i) => a.findIndex(y => JSON.stringify(y) === JSON.stringify(x)) === i);
        if (first) a = a.slice(0, +first); if (last) a = a.slice(-last);
        if (exp) return a.flatMap(o => { const v = getPath(o, exp); return Array.isArray(v) ? v.map(x => typeof x === 'object' && x && x.__str ? x.__str : x) : [v && v.__str ? v.__str : v]; });
        const props = (p.named.property || (p.pos[0] && typeof p.pos[0] === 'string' ? p.pos.join(',') : null));
        if (!props) return a;
        const list = String(props).split(',').map(x => x.trim()).filter(Boolean);
        if (list[0] === '*') return a.map(o => Object.assign({}, o, { __view: null, __fmt: visible(o).length > 4 ? 'list' : null }));
        return a.map(o => { const n = { __type: 'Selected.' + (o.__type || 'Object') }; list.forEach(pr => { const key = visible(o).find(x => x.toLowerCase() === pr.toLowerCase()) || pr; n[key] = getPath(o, pr); }); n.__view = Object.keys(n).filter(x => !x.startsWith('__')); if (n.__view.length > 4) { n.__fmt = 'list'; n.__list = n.__view; n.__view = null; } return n; });
      }
      case 'sort-object': {
        const prop = p.named.property || (typeof p.pos[0] === 'string' ? p.pos[0] : null); const desc = !!p.named.descending;
        const a = input.slice().sort((x, y) => { const X = prop ? getPath(x, prop) : x, Y = prop ? getPath(y, prop) : y; const r = typeof X === 'number' && typeof Y === 'number' ? X - Y : String(X).localeCompare(String(Y), undefined, { numeric: true }); return desc ? -r : r; });
        return p.named.unique ? a.filter((x, i) => i === 0 || JSON.stringify(x) !== JSON.stringify(a[i - 1])) : a;
      }
      case 'foreach-object': {
        const b = (p.pos[0] && p.pos[0].block) ?? (p.named.process && p.named.process.block);
        if (b === undefined) { const prop = p.named.membername || p.pos[0]; return input.map(o => getPath(o, prop)); }
        const m = b.match(/^\$(?:_|psitem)\.?([\w.]*)$/i);
        if (m) return input.flatMap(o => { const v = getPath(o, m[1]); return Array.isArray(v) ? v.map(x => x && x.__str ? x.__str : x) : [v && v.__str ? v.__str : v]; });
        const s = b.match(/^"(.*)"$/);
        if (s) return input.map(o => s[1].replace(/\$\((\$_\.[\w.]+)\)|\$_\.([\w]+)/g, (q, a1, a2) => show(getPath(o, (a1 || '$_.' + a2).slice(3)))));
        // A command in the block runs once for each object, with the object's value in the place of $_.
        if (/^[a-z]+(-[a-z]+)?(\s|$)/i.test(b)) return input.flatMap(o => pipeline(b.replace(/"([^"]*)"|\$_(?:\.(\w+))?/g, (q, t, k) => (t !== undefined ? `"${t.replace(/\$\(\$_\.(\w+)\)|\$_\b(?!\.)/g, (z, n) => show(n ? getPath(o, n) : o))}"` : `"${show(k ? getPath(o, k) : o)}"`))));
        throw new Error('ForEach-Object: this lab supports one command, { $_.Property } and "text $($_.Property)" script blocks.');
      }
      case 'measure-object': { const prop = p.named.property || p.pos[0]; const o = { Count: input.length, Average: null, Sum: null, Maximum: null, Minimum: null, Property: prop || '' }; if (prop) { const v = input.map(x => +getPath(x, prop)).filter(x => !isNaN(x)); if (p.named.sum) o.Sum = v.reduce((a, b) => a + b, 0); if (p.named.average) o.Average = v.reduce((a, b) => a + b, 0) / (v.length || 1); if (p.named.maximum) o.Maximum = Math.max(...v); if (p.named.minimum) o.Minimum = Math.min(...v); } return [T('GenericMeasureInfo', o, null, ['Count', 'Average', 'Sum', 'Maximum', 'Minimum', 'Property'], 'list')]; }
      case 'group-object': { const prop = p.named.property || p.pos[0]; const g = {}; input.forEach(o => { const k = show(getPath(o, prop)); (g[k] = g[k] || []).push(o); }); return Object.entries(g).map(([k, v]) => T('GroupInfo', { Count: v.length, Name: k, Group: v.map(x => show(getPath(x, Object.keys(x)[0]))) }, ['Count', 'Name', 'Group'])); }
      case 'get-member': {
        const f = input.find(x => x && typeof x === 'object'); if (!f) return [];
        return [{ __raw: `\n   TypeName: ${typeName(f)}\n` }, ...visible(f).sort().map(k => T('MemberDefinition', { Name: k, MemberType: 'Property', Definition: `${typeof f[k] === 'number' ? 'int' : typeof f[k] === 'boolean' ? 'bool' : Array.isArray(f[k]) ? 'Object[]' : 'string'} ${k} {get;}` }, ['Name', 'MemberType', 'Definition']))];
      }
      case 'format-table': { const props = p.named.property || (typeof p.pos[0] === 'string' ? p.pos.join(',') : null); return [{ __raw: fmtTable(input.filter(x => typeof x === 'object'), props ? String(props).split(',').map(x => x.trim()) : null) }]; }
      case 'format-list': { const props = p.named.property || (typeof p.pos[0] === 'string' ? p.pos.join(',') : null); return [{ __raw: fmtList(input.filter(x => typeof x === 'object'), props ? String(props).split(',').map(x => x.trim()) : null) }]; }
      case 'out-string': case 'out-default': case 'out-host': return input;
    }
    if (input.length) { /* cmdlets at the head only */ }
    const fn = C[name];
    if (!fn) throw new Error(`${p.name} : The term '${p.name}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`);
    return fn(p, input);
  }

  const pipeline = text => splitPipes(text).map(parseCmd).reduce((data, s) => { const r = stage(s, data); return Array.isArray(r) ? r : [r]; }, []);
  const NATIVE = ['ipconfig', 'ping', 'tracert', 'pathping', 'nslookup', 'arp', 'netstat', 'route', 'hostname', 'whoami', 'getmac', 'netsh', 'nbtstat', 'telnet', 'systeminfo'];
  function run(line) {
    const t = line.trim(); if (!t) return '';
    history.push(t);
    if (/^\$psversiontable(\.psversion)?$/i.test(t)) return /psversion$/i.test(t) ? '\nMajor  Minor  Build  Revision\n-----  -----  -----  --------\n5      1      26100  2605' : '\nName                           Value\n----                           -----\nPSVersion                      5.1.26100.2605\nPSEdition                      Desktop\nBuildVersion                   10.0.26100.2605\nCLRVersion                     4.0.30319.42000\nWSManStackVersion              3.0';
    if (/^\$env:computername$/i.test(t)) return D().hostname;
    if (/^\$env:userdnsdomain$/i.test(t)) return E.net.domain.toUpperCase();
    try {
      const segs = splitPipes(t).map(parseCmd);
      let first = segs[0].name.toLowerCase();
      // Native executables: output is text lines, can still be piped to Select-String-ish filters.
      if (NATIVE.includes(first) || NATIVE.includes(first.replace(/\.exe$/, ''))) {
        const words = tokens(splitPipes(t)[0]).slice(1).map(x => x.str ?? x.w);
        const r = cmd[first.replace(/\.exe$/, '')](words);
        if (segs.length === 1) return r;
        const text = (Array.isArray(r) ? r.filter(x => typeof x === 'string').join('\n') : String(r)).split('\n');
        const nx = segs[1]; const nn = (ALIAS[nx.name.toLowerCase()] || nx.name.toLowerCase());
        if (nn === 'select-string' || nn === 'sls' || nn === 'findstr') { const pat = nx.named.pattern || nx.pos[0]; return text.filter(l => new RegExp(pat, 'i').test(l)).join('\n'); }
        return stage(nx, text).map(show).join('\n');
      }
      let data = pipeline(t);
      if (data.some(x => x?.wait)) return data.filter(x => x?.wait);
      const warns = data.filter(x => x && x.__warn).map(x => x.__warn);
      data = data.filter(x => !(x && x.__warn));
      const raw = data.filter(x => x && x.__raw !== undefined);
      const body = raw.length ? raw.map(x => x.__raw).join('') + fmtDefault(data.filter(x => !(x && x.__raw !== undefined))) : fmtDefault(data);
      return (warns.length ? warns.map(w => '\u0003' + w).join('\n') + '\n' : '') + body;
    } catch (e) {
      return err(e.message + '\n    + CategoryInfo          : ObjectNotFound: (:) [], CommandNotFoundException'.slice(0, e.message.includes('not recognized') ? 999 : 0));
    }
  }
  function complete(word) {
    const all = Object.keys(C).map(k => NAMES[k]).concat(STAGES, 'Clear-Host');
    return all.filter(x => x.toLowerCase().startsWith(word.toLowerCase()));
  }
  return { run, complete, where: day.where };
}

// A date as Get-Date -Format writes it, for names of files.
const stamp = f => { const d = new Date(), two = n => String(n).padStart(2, '0'), v = { yyyy: d.getFullYear(), MM: two(d.getMonth() + 1), dd: two(d.getDate()), HH: two(d.getHours()), mm: two(d.getMinutes()), ss: two(d.getSeconds()) }; return f.replace(/yyyy|MM|dd|HH|mm|ss/g, k => v[k]); };

const HELP = {
  'test-netconnection': `\nNAME\n    Test-NetConnection\n\nSYNTAX\n    Test-NetConnection [[-ComputerName] <string>] [-TraceRoute] [-Hops <int>] [-InformationLevel {Quiet | Detailed}]\n    Test-NetConnection [[-ComputerName] <string>] [-CommonTCPPort] {HTTP | RDP | SMB | WINRM} [-InformationLevel {Quiet | Detailed}]\n    Test-NetConnection [[-ComputerName] <string>] -Port <int> [-InformationLevel {Quiet | Detailed}]\n\nALIASES\n    tnc\n\nEXAMPLES\n    tnc srv1 -Port 445\n    Test-NetConnection 8.8.8.8 -TraceRoute\n    Test-NetConnection intranet -CommonTCPPort HTTP -InformationLevel Detailed`,
  'resolve-dnsname': `\nNAME\n    Resolve-DnsName\n\nSYNTAX\n    Resolve-DnsName [-Name] <string> [[-Type] {A | AAAA | CNAME | MX | NS | PTR | SOA | SRV | TXT | ANY}] [-Server <string[]>] [-DnsOnly]\n\nEXAMPLES\n    Resolve-DnsName intranet\n    Resolve-DnsName corp.example.com -Type MX\n    Resolve-DnsName _ldap._tcp.corp.example.com -Type SRV\n    Resolve-DnsName www.example.com -Server 8.8.8.8`,
  'get-netipconfiguration': `\nNAME\n    Get-NetIPConfiguration\n\nSYNTAX\n    Get-NetIPConfiguration [[-InterfaceAlias] <string>] [-All] [-Detailed]\n\nALIASES\n    gip`,
  'where-object': `\nNAME\n    Where-Object\n\nSYNTAX\n    Where-Object [-FilterScript] <scriptblock>\n    Where-Object [-Property] <string> [[-Value] <Object>] -EQ | -NE | -GT | -LT | -Like | -Match ...\n\nALIASES\n    where, ?\n\nEXAMPLES\n    Get-NetTCPConnection | Where-Object { $_.State -eq 'Listen' -and $_.LocalPort -lt 1024 }\n    Get-NetAdapter | ? Status -eq Up`,
};
