// The console of the firewall in the network lab: the commands of FortiOS that set interfaces, routes, policies, addresses and
// port forwarding (virtual IPs), and the ones that show what it is doing. js/netlab/firewall.js reads the same settings.
import { isIp, ip2prefix, mask2ip, inNet, n2ip, netOf } from './ip.js';
import { SERVICES } from '../netlab/firewall.js';

export const FORTIOS_HELP = `Commands of this firewall (FortiOS). A beginning is enough, as in "sh fi po", and Tab completes.
  show firewall policy | address | vip      show system interface      show router static
  get router info routing-table all         get system arp             get system session list
  get system interface physical             execute ping <address>     execute traceroute <address>
  diagnose sys session clear

  config firewall policy      then: edit 0 (a new one), set ..., next, end
      set name "Web for users"    set srcintf "port2"    set dstintf "port1"    set srcaddr "all"
      set dstaddr "all"           set service "HTTP" "DNS"    set action accept  set nat enable
      move 3 before 1             delete 3               show                   abort
  config firewall address     edit "Servers", set subnet 10.0.20.0 255.255.255.0
  config firewall vip         set extintf, extip, mappedip, portforward enable, extport, mappedport
  config system interface     set ip 10.0.20.1 255.255.255.0, set allowaccess ping, set role lan, set status up
  config router static        set dst 0.0.0.0 0.0.0.0, set gateway 203.0.113.1, set device "port1"
`;
const PATHS = ['system interface', 'system dns', 'router static', 'firewall policy', 'firewall address', 'firewall vip'];
const tree = (...lines) => { const t = {}; for (const l of lines) l.split(' ').reduce((n, w) => (n[w] ||= {}), t); return t; };
const TOP = tree(...PATHS.flatMap(p => [`config ${p}`, `show ${p}`]), 'get system status', 'get system arp', 'get system interface physical', 'get system session list', 'get system session status', 'get router info routing-table all', 'execute ping', 'execute traceroute', 'diagnose sys session clear', 'exit', 'help', 'clear');
const FIELDS = {
  'system interface': ['ip', 'allowaccess', 'role', 'status', 'dhcp-relay-service', 'dhcp-relay-ip'], 'system dns': ['primary'], 'router static': ['dst', 'gateway', 'device'],
  'firewall policy': ['name', 'srcintf', 'dstintf', 'srcaddr', 'dstaddr', 'action', 'schedule', 'service', 'nat', 'status', 'logtraffic'], 'firewall address': ['subnet'], 'firewall vip': ['extip', 'mappedip', 'extintf', 'portforward', 'protocol', 'extport', 'mappedport'],
};
const words = s => (s.match(/"[^"]*"?|\S+/g) || []).map(w => w.replace(/"/g, '')), q = l => [].concat(l).map(x => `"${x}"`).join(' ');
const parse = (w, code = -61) => `\n\u0001command parse error before '${w}'\n\u0001Command fail. Return code ${code}`, missing = f => `\u0001node_check_object fail! for ${f}\n\n\u0001Attribute '${f}' MUST be set.\n\u0001Command fail. Return code -56`;
const unknown = w => `\u0001entry not found in datasource\n\n\u0001value parse error before '${w}'\n\u0001Command fail. Return code -3`;

export function makeFortios(E, dev) {
  const D = () => E.net.devices[dev]; let at = null, cur = null; // at: the table that is open. cur: the entry being edited, a copy until "next" or "end"
  const ports = () => Object.keys(D().ifs), devOf = r => r.device || ports().find(p => D().ifs[p].ip && inNet(r.via, D().ifs[p].ip, D().ifs[p].prefix)) || '';
  const numbered = () => { D().routes.forEach(r => { r.id ||= Math.max(0, ...D().routes.map(x => x.id || 0)) + 1; }); return D().routes; };

  // ---------- what the settings look like ----------
  const body = {
    'system interface': i => [...(i.ip ? [`ip ${i.ip} ${mask2ip(i.prefix)}`] : []), ...(i.access?.length ? [`allowaccess ${i.access.join(' ')}`] : []), ...(i.shut ? ['status down'] : []), 'type physical', ...(i.role ? [`role ${i.role}`] : []), ...(i.helper ? ['dhcp-relay-service enable', `dhcp-relay-ip "${i.helper}"`] : [])],
    'system dns': o => (o.dns ? [`primary ${o.dns}`] : []),
    'router static': r => [...(r.prefix || r.net !== '0.0.0.0' ? [`dst ${r.net} ${mask2ip(r.prefix)}`] : []), ...(r.via ? [`gateway ${r.via}`] : []), ...(devOf(r) ? [`device "${devOf(r)}"`] : [])],
    'firewall address': a => [`subnet ${a.ip} ${mask2ip(a.prefix)}`],
    'firewall vip': v => [...(v.ext ? [`extip ${v.ext}`] : []), ...(v.to ? [`mappedip "${v.to}"`] : []), ...(v.if ? [`extintf "${v.if}"`] : []), ...(v.port ? ['portforward enable', `extport ${v.port}`, `mappedport ${v.toPort}`] : [])],
    'firewall policy': p => [...(p.off ? ['status disable'] : []), ...(p.name ? [`name "${p.name}"`] : []), ...[['srcintf', p.from], ['dstintf', p.to]].filter(x => x[1].length).map(x => `${x[0]} ${q(x[1])}`), ...(p.act === 'accept' ? ['action accept'] : []),
      ...[['srcaddr', p.src], ['dstaddr', p.dst]].filter(x => x[1].length).map(x => `${x[0]} ${q(x[1])}`), 'schedule "always"', ...(p.svc.length ? [`service ${q(p.svc)}`] : []), ...(p.nat ? ['nat enable'] : [])],
  };
  const NUM = ['router static', 'firewall policy'];
  const list = t => (t === 'router static' ? numbered().map(r => [r.id, r]) : t === 'firewall policy' ? D().policies.map(p => [p.id, p]) : Object.entries(t === 'system interface' ? D().ifs : t === 'firewall vip' ? D().vips : D().addrs));
  const entry = (t, [id, o]) => [`    edit ${NUM.includes(t) ? id : `"${id}"`}`, ...body[t](o).map(x => `        set ${x}`), '    next'];
  const show = (t, only) => [`config ${t}`, ...(t === 'system dns' ? body[t]({ dns: D().nameServer }).map(x => `    set ${x}`) : list(t).filter(x => only === undefined || String(x[0]) === only).flatMap(x => entry(t, x))), 'end'].join('\n');

  // ---------- changes ----------
  const fresh = { 'router static': () => ({ net: '0.0.0.0', prefix: 0 }), 'firewall policy': () => ({ name: '', from: [], to: [], src: [], dst: [], svc: [], act: 'deny' }), 'firewall address': () => ({ ip: '0.0.0.0', prefix: 0 }), 'firewall vip': () => ({}) };
  function edit(w) {
    if (at === 'system dns' || !w) return parse(w || 'edit'); const have = list(at);
    if (NUM.includes(at)) { if (!/^\d+$/.test(w)) return parse(w); const id = +w || Math.max(0, ...have.map(x => +x[0])) + 1, old = have.find(x => x[0] === id); cur = { id, o: old ? structuredClone(old[1]) : { id, ...fresh[at]() } }; return old ? '' : `new entry '${id}' added`; }
    const old = have.find(x => x[0] === w); if (!old && at === 'system interface') return `\u0001The interface ${w} does not exist on this firewall. It has ${ports().join(', ')}.`;
    cur = { id: w, o: old ? structuredClone(old[1]) : fresh[at]() }; return old ? '' : `new entry '${w}' added`;
  }
  function commit() {
    if (!cur) return ''; const { id, o } = cur, d = D();
    if (at === 'firewall policy') { for (const [f, k] of [['srcintf', 'from'], ['dstintf', 'to'], ['srcaddr', 'src'], ['dstaddr', 'dst'], ['service', 'svc']]) if (!o[k].length) return missing(f); const i = d.policies.findIndex(p => p.id === id); i < 0 ? d.policies.push(o) : d.policies.splice(i, 1, o); }
    if (at === 'router static') { if (!o.via) return missing('gateway'); if (!devOf(o)) return missing('device'); const i = d.routes.findIndex(r => r.id === id); i < 0 ? d.routes.push(o) : d.routes.splice(i, 1, o); }
    if (at === 'firewall vip') { for (const [f, k] of [['extip', 'ext'], ['mappedip', 'to'], ['extintf', 'if']]) if (!o[k]) return missing(f); if (o.fwd && !o.port) return missing('extport'); if (o.port) o.toPort ||= o.port; delete o.fwd; d.vips[id] = o; }
    if (at === 'firewall address') d.addrs[id] = o; if (at === 'system interface') d.ifs[id] = o;
    cur = null; return '';
  }
  /* The values of one setting. Returns a message when something is wrong. */
  function set(f, v, o) {
    const one = v[0], ip = () => { const [a, m] = one?.includes('/') ? one.split('/') : [one, v[1]], p = isIp(m || '') ? ip2prefix(m) : /^\d+$/.test(m || '') ? +m : -1; return isIp(a || '') && p >= 0 && p <= 32 && (!isIp(m) || mask2ip(p) === m) ? [a, p] : null; };
    if (one === undefined) return `\u0001incomplete command in the end\n\u0001Command fail. Return code -160`;
    const choose = (...l) => l.find(x => x === one) || l.filter(x => x.startsWith(one)).find((_, i, a) => a.length === 1), need = (l, ok) => l.find(x => !ok(x));
    const KEY = { srcintf: 'from', dstintf: 'to', srcaddr: 'src', dstaddr: 'dst', service: 'svc' }[f];
    if (KEY) { const ok = { from: x => x === 'any' || ports().includes(x), src: x => x === 'all' || D().addrs[x], dst: x => x === 'all' || D().addrs[x] || D().vips[x], svc: x => SERVICES[x] }, bad = need(v, ok[KEY] || ok.from); if (bad !== undefined) return unknown(bad); o[KEY] = v; return ''; }
    if (f === 'ip' || f === 'dst' || f === 'subnet') { const a = ip(); if (!a) return parse(one); if (f === 'ip') { const other = ports().find(p => p !== cur.id && D().ifs[p].ip && a[1] && (inNet(a[0], D().ifs[p].ip, D().ifs[p].prefix) || inNet(D().ifs[p].ip, a[0], a[1]))); if (other) return `\u0001Subnets overlap between '${cur.id}' and '${other}'\n\u0001object check operator error, -54, discard the setting\n\u0001Command fail. Return code -54`; Object.assign(o, a[0] === '0.0.0.0' ? { ip: null, prefix: 0 } : { ip: a[0], prefix: a[1] }); } else Object.assign(o, { [f === 'dst' ? 'net' : 'ip']: n2ip(netOf(a[0], a[1])), prefix: a[1] }); return ''; }
    const addr = { gateway: 'via', extip: 'ext', mappedip: 'to', 'dhcp-relay-ip': 'helper', primary: 'dns' }[f]; if (addr) { if (!isIp(one)) return parse(one); o[addr] = one; return ''; }
    if (f === 'device' || f === 'extintf') { if (!ports().includes(one)) return unknown(one); o[f === 'device' ? 'device' : 'if'] = one; return ''; }
    if (f === 'extport' || f === 'mappedport') { if (!/^\d+$/.test(one) || +one < 1 || +one > 65535) return parse(one); if (!o.fwd && !o.port) return parse(f); if (f === 'extport') { o.port = +one; o.toPort ||= +one; } else o.toPort = +one; return ''; }
    if (f === 'name') { o.name = v.join(' ').slice(0, 35); return ''; }
    if (f === 'allowaccess') { const all = ['ping', 'https', 'ssh', 'http', 'telnet', 'snmp', 'fgfm'], bad = need(v, x => all.includes(x)); if (bad !== undefined) return parse(bad); o.access = v; return ''; }
    const pick = { action: ['accept', 'deny'], nat: ['enable', 'disable'], status: at === 'system interface' ? ['up', 'down'] : ['enable', 'disable'], portforward: ['enable', 'disable'], 'dhcp-relay-service': ['enable', 'disable'], role: ['lan', 'wan', 'dmz', 'undefined'], schedule: ['always'], logtraffic: ['all', 'utm', 'disable'], protocol: ['tcp'] }[f], x = choose(...pick); if (!x) return parse(one);
    if (f === 'action') o.act = x; if (f === 'nat') o.nat = x === 'enable'; if (f === 'status') at === 'system interface' ? o.shut = x === 'down' : o.off = x === 'disable'; if (f === 'role') o.role = x === 'undefined' ? undefined : x;
    if (f === 'portforward') { o.fwd = x === 'enable'; if (!o.fwd) { delete o.port; delete o.toPort; } } if (f === 'dhcp-relay-service' && x === 'disable') delete o.helper; return '';
  }
  const UNSET = { nat: ['nat', false], name: ['name', ''], action: ['act', 'deny'], role: ['role', undefined], allowaccess: ['access', []], ip: ['ip', null], 'dhcp-relay-ip': ['helper', undefined], status: ['off', false] };
  function table(w) {
    const verbs = cur || at === 'system dns' ? ['set', 'unset', 'show', 'get', 'next', 'end', 'abort'] : ['edit', 'delete', 'show', 'get', 'end', 'abort', ...(at === 'firewall policy' ? ['move'] : [])], v = word(verbs, w[0]); if (!v) return parse(w[0]);
    if (v === 'edit') return edit(w[1]); if (v === 'abort') { at = cur = null; return ''; }
    if (v === 'next') return at === 'system dns' ? parse('next') : commit(); if (v === 'end') { const r = commit(); at = cur = null; return r; }
    if (v === 'show' || v === 'get') return cur ? [`config ${at}`, ...entry(at, [cur.id, cur.o]), 'end'].join('\n') : show(at, w[1]);
    if (v === 'delete') { const have = list(at).find(x => String(x[0]) === w[1]); if (!have) return unknown(w[1] || ''); if (at === 'system interface') return '\u0001Command fail. Return code -160'; if (at === 'firewall policy') D().policies = D().policies.filter(p => p !== have[1]); else if (at === 'router static') D().routes = D().routes.filter(r => r !== have[1]);
      else { const by = D().policies.find(p => [...p.src, ...p.dst].includes(w[1])); if (by) return `\u0001The entry is used by policy ${by.id}\n\u0001Command fail. Return code -23`; delete D()[at === 'firewall vip' ? 'vips' : 'addrs'][w[1]]; } return ''; }
    if (v === 'move') { const P = D().policies, a = P.find(p => p.id === +w[1]), b = P.find(p => p.id === +w[3]), how = word(['before', 'after'], w[2] || ''); if (!a) return unknown(w[1] || ''); if (!how) return parse(w[2] || 'move'); if (!b) return unknown(w[3] || ''); if (a !== b) { P.splice(P.indexOf(a), 1); P.splice(P.indexOf(b) + (how === 'after' ? 1 : 0), 0, a); } return ''; }
    const f = word(FIELDS[at], w[1] || ''); if (!f) return parse(w[1] || v);
    if (v === 'unset') { if (!UNSET[f]) return parse(f); const [k, x] = UNSET[f]; if (at === 'system interface' && f === 'status') cur.o.shut = false; else cur.o[k] = x; return ''; }
    if (at === 'system dns') { const o = {}, r = set(f, w.slice(2), o); if (!r) D().nameServer = o.dns; return r; } return set(f, w.slice(2), cur.o);
  }

  // ---------- what it is doing ----------
  const pad = (s, n) => String(s).padEnd(n);
  function routes() {
    const on = E.ifs(dev).filter(i => i.ip && i.up), rows = [...D().routes.filter(r => on.some(i => inNet(r.via, i.ip, i.prefix))).map(r => [r.net, r.prefix, `S${r.prefix ? ' ' : '*'}      ${r.net}/${r.prefix} [10/0] via ${r.via}, ${devOf(r)}, [1/0]`]), ...on.map(i => [n2ip(netOf(i.ip, i.prefix)), i.prefix, `C       ${n2ip(netOf(i.ip, i.prefix))}/${i.prefix} is directly connected, ${i.name}`])];
    const key = x => x[0].split('.').map(n => n.padStart(3, '0')).join('') + String(x[1]).padStart(2, '0'); rows.sort((a, b) => (key(a) < key(b) ? -1 : 1));
    return `Codes: K - kernel, C - connected, S - static, R - RIP, B - BGP\n       O - OSPF, IA - OSPF inter area\n       * - candidate default\n\nRouting table for VRF=0\n${rows.map(r => r[2]).join('\n')}\n`;
  }
  const sessions = () => [`${pad('PROTO', 7)} ${pad('EXPIRE', 6)} ${pad('SOURCE', 22)} ${pad('SOURCE-NAT', 22)} ${pad('DESTINATION', 22)} DESTINATION-NAT`, ...E.sessions(dev).map(s => { const a = (ip, p) => `${ip}:${p}`, [x, y] = [s.a, s.b]; return `${pad(s.proto, 7)} ${pad(s.left, 6)} ${pad(a(x[0], x[1]), 22)} ${pad(x[0] === y[0] ? '-' : a(y[0], y[1]), 22)} ${pad(a(x[2], x[3]), 22)} ${x[2] === y[2] ? '-' : a(y[2], y[3])}`; })].join('\n');
  const look = {
    'system status': () => `Version: FortiGate\nHostname: ${D().hostname}\nOperation Mode: NAT\nCurrent virtual domain: root`,
    'system arp': () => ['Address           Age(min)   Hardware Addr      Interface', ...E.arpRows(dev).filter(r => !r.own).map(r => `${pad(r.ip, 17)} 0          ${pad(r.mac, 18)} ${r.name}`)].join('\n'),
    'system interface physical': () => ['== [onboard]', ...ports().flatMap(p => { const i = D().ifs[p], up = !i.shut && E.portUp(dev, p); return [`        ==[${p}]`, '                mode: static', `                ip: ${i.ip || '0.0.0.0'} ${i.ip ? mask2ip(i.prefix) : '0.0.0.0'}`, `                status: ${up ? 'up' : 'down'}`, `                speed: ${up ? '1000Mbps (Duplex: full)' : 'n/a'}`]; })].join('\n'),
    'system session list': sessions, 'system session status': () => `The total number of IPv4 sessions for the current VDOM: ${E.sessions(dev).length}`, 'router info routing-table all': routes,
  };
  function ping(host) {
    const ip = isIp(host) ? host : E.ipFor(dev, host).ip; if (!ip) return `Unable to resolve hostname.`;
    const out = [`PING ${host} (${ip}): 56 data bytes`], ms = []; for (let i = 0; i < 5; i++) { const r = E.ping(dev, ip); if (r.ok) { ms.push(Math.max(.1, r.rtt)); out.push({ wait: 200 }, `64 bytes from ${ip}: icmp_seq=${i} ttl=${r.ttl} time=${ms.at(-1).toFixed(1)} ms`); } else out.push({ wait: 500 }); }
    out.push(`\n--- ${host} ping statistics ---\n5 packets transmitted, ${ms.length} packets received, ${100 - ms.length * 20}% packet loss${ms.length ? `\nround-trip min/avg/max = ${[Math.min(...ms), ms.reduce((a, b) => a + b) / ms.length, Math.max(...ms)].map(x => x.toFixed(1)).join('/')} ms` : ''}`); return out;
  }
  function tracert(host) { const ip = isIp(host) ? host : E.ipFor(dev, host).ip; if (!ip) return 'Unable to resolve hostname.'; const r = E.trace(dev, ip, 'udp'); return [`traceroute to ${host} (${ip}), 32 hops max, 3 probe packets per hop, 84 byte packets`, ...r.hops.map((h, i) => ` ${i + 1}  ${h.ip}  ${[0, 1, 2].map(() => `${Math.max(.1, h.ms + Math.random() * .3).toFixed(3)} ms`).join('  ')}`), ...(r.ok ? [] : [` ${r.hops.length + 1}  * * *`])].join('\n'); }

  // ---------- typing ----------
  const word = (l, w) => l.find(x => x === w) || (l.filter(x => w && x.startsWith(w)).length === 1 ? l.find(x => x.startsWith(w)) : null);
  function run(line) {
    const w = words(line.trim()); if (!w.length) return ''; if (at) return table(w);
    let n = TOP; const path = []; let i = 0;
    for (; i < w.length && Object.keys(n).length; i++) { const k = word(Object.keys(n), w[i].toLowerCase()); if (!k) return i ? parse(w[i]) : `\u0001Unknown action 0\n\u0001Command fail. Return code -1`; path.push(k); n = n[k]; }
    const [verb, ...rest] = path, p = rest.join(' '); if (Object.keys(n).length) return '\u0001incomplete command in the end\n\u0001Command fail. Return code -160';
    if (verb === 'exit') return { exit: true }; if (verb === 'help') return FORTIOS_HELP; if (verb === 'clear') return { clear: true };
    if (verb === 'config') { at = p; cur = null; return ''; } if (verb === 'show') return show(p, w[i]); if (verb === 'get') return look[p]();
    if (verb === 'diagnose') { E.clearSessions(dev); return ''; } if (!w[i]) return '\u0001incomplete command in the end\n\u0001Command fail. Return code -160'; return p === 'ping' ? ping(w[i]) : tracert(w[i]);
  }
  /* What can stand at the last word, as whole lines. */
  function complete(s) {
    const w = s.split(/\s+/), last = w.pop(), done = w.map(x => x.toLowerCase()); let l = [];
    if (!at) { let n = TOP; for (const x of done) { const k = word(Object.keys(n), x); if (!k) return []; n = n[k]; } l = Object.keys(n); } else if (!done.length) l = cur || at === 'system dns' ? ['set', 'unset', 'show', 'next', 'end', 'abort'] : ['edit', 'delete', 'show', 'end', 'abort', ...(at === 'firewall policy' ? ['move'] : [])];
    else if (/^(un)?set$/.test(done[0])) l = done.length === 1 ? FIELDS[at] : /intf|device/.test(done[1]) ? ports() : done[1] === 'service' ? Object.keys(SERVICES) : done[1] === 'srcaddr' ? ['all', ...Object.keys(D().addrs)] : done[1] === 'dstaddr' ? ['all', ...Object.keys(D().addrs), ...Object.keys(D().vips)] : done[1] === 'action' ? ['accept', 'deny'] : ['enable', 'disable']; else if (/^(edit|delete|move)$/.test(done[0])) l = list(at).map(x => String(x[0]));
    return l.filter(x => x.startsWith(last)).map(x => [...w, x].join(' '));
  }
  return { run, complete, prompt: () => `${D().hostname} ${at ? `(${cur ? cur.id : at.split(' ')[1]}) ` : ''}# ` };
}
