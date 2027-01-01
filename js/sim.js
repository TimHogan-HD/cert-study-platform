import { drawMap } from './sim-map.js';
import { pages } from './pages.js';
// Exam-style network simulation PBQs, modeled on CompTIA's official sample (demosim.comptia.org):
// a titled network diagram; click a device to open its window (command prompt, network settings,
// switch ports, router interfaces and access control lists); a movable question panel; Reset.
// Graded in parts (checkpoints) so any working fix earns credit, matching "scoring addresses
// different possible approaches". The command prompt is restricted on purpose, like the exam's.
//
// q.net: { hosts:{id:{ip,mask,gw,dns,sw,port,name,kind,dnsRecords?,svc?}},
//          switches:{id:{ports:{port:{dev,mode:'access'|'trunk',vlan,allowed:'all'|[..],status:'up'|'err-disabled'|'shutdown'}}}},
//          routers:{id:{sw,port,ifs:[{name,ip,mask,vlan|null,up,aclIn?}],acls:{name:[{action,proto,src,dst,port}]}}} }
// Hosts with sw:null sit directly on a router interface whose vlan is null (for example an internet tester).

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- addressing ----------
const ip2n = s => { const p = String(s || '').trim().split('.'); if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]; };
const validMask = m => { const n = ip2n(m); if (n === null) return false; const inv = (~n) >>> 0; return n !== 0 && ((inv + 1) & inv) === 0; };
const same = (a, b, mask) => { const x = ip2n(a), y = ip2n(b), m = ip2n(mask); return x !== null && y !== null && m !== null && ((x & m) >>> 0) === ((y & m) >>> 0); };
const cidrMask = n => [24, 16, 8, 0].map(s => ((0xffffffff << (32 - n)) >>> s) & 255).join('.');
const okIp = ip => ip2n(ip) !== null && !String(ip).startsWith('169.254.') && !String(ip).startsWith('0.');
// 'any' | 'host a.b.c.d' | 'a.b.c.d' | 'a.b.c.d/nn'
function inSpec(ip, spec) {
  spec = String(spec || 'any').trim().toLowerCase();
  if (spec === 'any') return true;
  if (spec.startsWith('host ')) return ip === spec.slice(5).trim();
  if (spec.includes('/')) { const [net, l] = spec.split('/'); return same(ip, net, cidrMask(+l)); }
  return ip === spec;
}
export function aclAllows(rules, pkt) {
  if (!rules || !rules.length) return { ok: true };
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i], pr = (r.proto || 'ip').toLowerCase();
    const protoOk = pr === 'ip' || pr === 'any' || pr === pkt.proto;
    const portOk = (pr === 'tcp' || pr === 'udp') ? (!r.port || r.port === 'any' || String(r.port) === String(pkt.port)) : true;
    if (protoOk && portOk && inSpec(pkt.src, r.src) && inSpec(pkt.dst, r.dst)) return { ok: r.action === 'permit', line: i + 1 };
  }
  return { ok: false, line: 0 }; // implicit deny
}

// ---------- forwarding model ----------
export function makeNet(N) {
  const H = N.hosts, S = N.switches || {}, R = N.routers || {};
  const swPort = (sw, port) => S[sw] && S[sw].ports[port];
  function hostVlan(h) {
    if (!h.sw) return 'direct';
    const p = swPort(h.sw, h.port); if (!p || p.status !== 'up' || p.mode !== 'access') return null;
    return +p.vlan;
  }
  function routerHasVlan(rid, v) {
    const r = R[rid]; if (v === 'direct') return true;
    const p = swPort(r.sw, r.port); if (!p || p.status !== 'up' || p.mode !== 'trunk') return false;
    return p.allowed === 'all' || (p.allowed || []).map(Number).includes(+v);
  }
  // Interfaces reachable at layer 2 from a host on vlan v (or directly attached).
  function ifsOn(v, h) {
    const out = [];
    for (const [rid, r] of Object.entries(R)) for (const f of r.ifs) {
      if (!f.up || !okIp(f.ip)) continue;
      if (v === 'direct' ? (f.vlan === null && f.direct === h.id) : (+f.vlan === +v && routerHasVlan(rid, v))) out.push({ rid, f });
    }
    return out;
  }
  function hostsOnVlan(v) { return Object.entries(H).filter(([, h]) => h.sw && hostVlan(h) === +v).map(([id, h]) => ({ id, h })); }
  function findOnSegment(ip, v, h) {
    if (v !== 'direct') { const t = hostsOnVlan(v).find(x => x.h.ip === ip && okIp(x.h.ip)); if (t) return { host: t.id }; }
    const i = ifsOn(v, h).find(x => x.f.ip === ip); if (i) return { iface: i };
    return null;
  }
  // One-way delivery from host srcId to dst ip. Returns { ok, msg, to:{host|iface}, hops:[ips], acl }
  function forward(srcId, dst, pkt, checkAcl) {
    const a = { id: srcId, ...H[srcId] };
    if (!okIp(a.ip) || !validMask(a.mask)) return { ok: false, msg: 'nolink', hops: [] };
    const v = hostVlan(a); if (v === null) return { ok: false, msg: 'nolink', hops: [] };
    if (same(dst, a.ip, a.mask)) {
      const t = findOnSegment(dst, v, a);
      return t ? { ok: true, to: t, hops: [] } : { ok: false, msg: 'hostunreach', hops: [] };
    }
    if (!okIp(a.gw) || !same(a.gw, a.ip, a.mask)) return { ok: false, msg: a.gw ? 'timeout' : 'noroute', hops: [] };
    const g = ifsOn(v, a).find(x => x.f.ip === a.gw);
    if (!g) return { ok: false, msg: 'hostunreach', hops: [] }; // ARP for the gateway gets no answer
    const r = R[g.rid], hops = [g.f.ip];
    if (checkAcl && g.f.aclIn) { const d = aclAllows(r.acls[g.f.aclIn], { ...pkt, src: a.ip, dst }); if (!d.ok) return { ok: false, msg: 'timeout', hops, acl: { router: g.rid, list: g.f.aclIn, line: d.line } }; }
    // Router: a connected interface for dst?
    if (r.ifs.some(f => f.ip === dst && f.up)) return { ok: true, to: { iface: { rid: g.rid, f: r.ifs.find(f => f.ip === dst) } }, hops };
    const out = r.ifs.find(f => f.up && okIp(f.ip) && same(dst, f.ip, f.mask)) || r.ifs.find(f => f.up && f.dflt && okIp(f.ip));
    if (!out) return { ok: false, msg: 'netunreach', hops, from: g.f.ip };
    if (checkAcl && out.aclOut) { const d = aclAllows(r.acls[out.aclOut], { ...pkt, src: a.ip, dst }); if (!d.ok) return { ok: false, msg: 'timeout', hops, acl: { router: g.rid, list: out.aclOut, line: d.line } }; }
    let t = null;
    if (out.vlan === null) { const id = out.direct; if (H[id] && (H[id].ip === dst || (H[id].internet && !same(dst, out.ip, out.mask)))) t = { host: id }; }
    else if (routerHasVlan(g.rid, out.vlan)) { const x = hostsOnVlan(out.vlan).find(x => x.h.ip === dst); if (x) t = { host: x.id }; }
    return t ? { ok: true, to: t, hops } : { ok: false, msg: 'timeout', hops };
  }
  // Two-way test: request (ACL checked) and reply (stateful, ACL not checked).
  function reach(srcId, dst, pkt = { proto: 'icmp' }) {
    const f = forward(srcId, dst, pkt, true); if (!f.ok) return f;
    if (f.to.iface) return f; // routers answer from their own interface
    const t = H[f.to.host];
    if (pkt.proto !== 'icmp' && !(t.svc || []).map(String).includes(String(pkt.port))) return { ok: false, msg: 'refused', hops: f.hops, to: f.to };
    const back = forward(f.to.host, H[srcId].ip, pkt, false);
    return back.ok && back.to.host === srcId ? f : { ok: false, msg: 'timeout', hops: f.hops };
  }
  function resolve(srcId, name) {
    name = String(name || '').toLowerCase().replace(/\.$/, '');
    const a = H[srcId];
    if (!okIp(a.dns)) return { ok: false, msg: 'nodns' };
    const srv = Object.entries(H).find(([, h]) => h.ip === a.dns && h.dnsRecords) || Object.entries(H).find(([, h]) => h.internet && h.dnsRecords && !Object.values(H).some(x => x.ip === a.dns));
    const r = reach(srcId, a.dns, { proto: 'udp', port: 53 });
    if (!srv || !r.ok) return { ok: false, msg: 'dnsdown', server: a.dns };
    const ip = srv[1].dnsRecords[name] || srv[1].dnsRecords[name.split('.')[0]];
    return ip ? { ok: true, ip, server: a.dns, sname: srv[1].name || srv[0] } : { ok: false, msg: 'nxdomain', server: a.dns, sname: srv[1].name || srv[0] };
  }
  return { reach, resolve, forward, hostVlan };
}

// ---------- restricted Windows command prompt ----------
export function cmdRun(N, id, line) {
  const net = makeNet(N), h = N.hosts[id];
  const parts = line.trim().split(/\s+/), c = (parts[0] || '').toLowerCase(), arg = parts.slice(1);
  const out = [];
  const name2ip = t => { if (ip2n(t) !== null) return { ok: true, ip: t }; return net.resolve(id, t); };
  if (!c) return '';
  if (c === 'cls') return { cls: true };
  if (c === 'ipconfig') {
    const all = arg[0] && arg[0].toLowerCase() === '/all';
    const v = net.hostVlan(h);
    if (v === null) return `\nWindows IP Configuration\n\nEthernet adapter Ethernet:\n\n   Media State . . . . . . . . . . . : Media disconnected\n   Connection-specific DNS Suffix  . :\n`;
    out.push('', 'Windows IP Configuration', '');
    if (all) out.push(`   Host Name . . . . . . . . . . . . : ${h.name || id}`, '');
    out.push('Ethernet adapter Ethernet:', '', '   Connection-specific DNS Suffix  . : corp.local');
    if (all) out.push(`   Physical Address. . . . . . . . . : ${h.mac || '00-1A-2B-3C-4D-' + (10 + Object.keys(N.hosts).indexOf(id)).toString(16).toUpperCase().padStart(2, '0')}`, `   DHCP Enabled. . . . . . . . . . . : No`);
    out.push(`   IPv4 Address. . . . . . . . . . . : ${h.ip || '0.0.0.0'}`, `   Subnet Mask . . . . . . . . . . . : ${h.mask || '0.0.0.0'}`, `   Default Gateway . . . . . . . . . : ${h.gw || ''}`);
    if (all) out.push(`   DNS Servers . . . . . . . . . . . : ${h.dns || ''}`);
    return out.join('\n') + '\n';
  }
  if (c === 'ping') {
    const t = arg.find(x => !x.startsWith('-')); if (!t) return 'Usage: ping target_name';
    const r = name2ip(t);
    if (!r.ok) return `Ping request could not find host ${t}. Please check the name and try again.`;
    const res = net.reach(id, r.ip);
    out.push('', `Pinging ${t === r.ip ? r.ip : `${t} [${r.ip}]`} with 32 bytes of data:`);
    let rec = 0;
    for (let i = 0; i < 4; i++) {
      if (res.ok) { out.push(`Reply from ${r.ip}: bytes=32 time=${1 + ((i * 7 + r.ip.length) % 4)}ms TTL=${res.hops.length ? 127 : 128}`); rec++; }
      else if (res.msg === 'nolink' || res.msg === 'noroute') out.push('PING: transmit failed. General failure.');
      else if (res.msg === 'hostunreach') { out.push(`Reply from ${h.ip}: Destination host unreachable.`); rec++; }
      else if (res.msg === 'netunreach') { out.push(`Reply from ${res.from}: Destination net unreachable.`); rec++; }
      else out.push('Request timed out.');
    }
    out.push('', `Ping statistics for ${r.ip}:`, `    Packets: Sent = 4, Received = ${rec}, Lost = ${4 - rec} (${(4 - rec) * 25}% loss),`);
    return out.join('\n') + '\n';
  }
  if (c === 'tracert') {
    const t = arg.find(x => !x.startsWith('-')); if (!t) return 'Usage: tracert target_name';
    const r = name2ip(t); if (!r.ok) return `Unable to resolve target system name ${t}.`;
    const res = net.reach(id, r.ip);
    out.push('', `Tracing route to ${t === r.ip ? r.ip : `${t} [${r.ip}]`}`, 'over a maximum of 30 hops:', '');
    let n = 1;
    if (res.msg === 'nolink') return 'Unable to contact IP driver. General failure.';
    for (const hop of res.hops) out.push(`  ${n++}    <1 ms    <1 ms    <1 ms  ${hop}`);
    if (res.ok) out.push(`  ${n}     1 ms    <1 ms     1 ms  ${r.ip}`, '', 'Trace complete.');
    else { for (let i = 0; i < 3; i++) out.push(`  ${n++}     *        *        *     Request timed out.`); out.push('', 'Trace stopped by the simulation after 3 timeouts.'); }
    return out.join('\n') + '\n';
  }
  if (c === 'nslookup') {
    const t = arg[0]; const r = net.resolve(id, t || 'x');
    if (r.msg === 'nodns') return 'Default Server:  UnKnown\nAddress:  0.0.0.0\n\n*** Default servers are not available';
    if (r.msg === 'dnsdown') return `DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  ${r.server}\n\n*** Request to UnKnown timed-out`;
    if (!t) return `Default Server:  ${r.sname}\nAddress:  ${r.server}`;
    if (!r.ok) return `Server:  ${r.sname}\nAddress:  ${r.server}\n\n*** ${r.sname} can't find ${t}: Non-existent domain`;
    return `Server:  ${r.sname}\nAddress:  ${r.server}\n\nName:    ${t}\nAddress:  ${r.ip}`;
  }
  if (c === 'telnet') {
    const t = arg[0], port = arg[1] || '23'; if (!t) return 'Usage: telnet host port';
    const r = name2ip(t); if (!r.ok) return `Connecting To ${t}...Could not open connection to the host, on port ${port}: Connect failed`;
    const res = net.reach(id, r.ip, { proto: 'tcp', port: +port });
    return res.ok ? `Connecting To ${t}...\nConnected to ${r.ip} on port ${port}. (The simulation closes the session.)` : `Connecting To ${t}...Could not open connection to the host, on port ${port}: Connect failed`;
  }
  if (c === 'hostname') return h.name || id;
  if (c === 'help' || c === '/?') return 'This simulation supports: ipconfig [/all], ping, tracert, nslookup, telnet host port, hostname, cls';
  return `'${parts[0]}' is not available in this simulation.`;
}

// ---------- icons ----------
const ICON = {
  pc: '<rect x="-15" y="-13" width="30" height="20" rx="2"/><path d="M-6 11h12M0 7v4"/>',
  server: '<rect x="-12" y="-15" width="24" height="30" rx="2"/><path d="M-7 -7h14M-7 0h14M-7 7h14"/>',
  switch: '<rect x="-17" y="-9" width="34" height="18" rx="3"/><path d="M-9 -2h18M-9 3h18M5 -5l4 3-4 3M-5 0l-4 3 4 3"/>',
  router: '<circle r="14"/><path d="M-8 0h16M0 -8v16M5 -3l3 3-3 3M-5 3l-3-3 3-3"/>',
  fw: '<rect x="-15" y="-13" width="30" height="26" rx="2"/><path d="M-15 -4h30M-15 5h30M-5 -13v9M5 -4v9M-5 5v8"/>',
  cloud: '<path d="M-14 8a7 7 0 0 1 0-14a9 9 0 0 1 17-3a7 7 0 0 1 11 9a6 6 0 0 1-4 8z"/>',
  laptop: '<rect x="-12" y="-11" width="24" height="16" rx="2"/><path d="M-16 8h32"/>',
};

// ---------- UI ----------
export function mountSim(el, q, opts = {}) {
  const exam = !!opts.exam;
  let N = opts.state && opts.state.N ? opts.state.N : clone(q.net);
  if (opts.state) opts.state.N = N;
  const logs = (opts.state && opts.state.logs) || {}; if (opts.state) opts.state.logs = logs;
  let touched = !!(opts.state && opts.state.touched);
  const D = q.diagram;
  const nodeKind = id => N.hosts[id] ? (N.hosts[id].noOpen ? 'none' : 'host') : N.switches && N.switches[id] ? 'switch' : N.routers && N.routers[id] ? 'router' : 'none';
  el.innerHTML = `<div class="sim">
    <div class="sim-bar"><b>${esc(D.title || 'Network diagram')}</b><span style="flex:1"></span><button class="btn sm" data-a="showq">Show Question</button><button class="btn sm" data-a="reset">Reset All Answers</button></div>
    <div class="sim-ws">
      <div class="sim-mapw"></div>
      <div class="sim-qp" data-layer="1" role="dialog" aria-label="Question"><div class="sim-wh" data-drag><b>Question</b><span style="flex:1"></span><button class="sim-x" data-a="minq" aria-label="Minimize question">–</button></div><div class="sim-qb"><div class="pbq-fb"></div>${q.brief}${q.tasks ? `<ul>${q.tasks.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}<p class="sim-tip">Click a device in the diagram to open it.${exam ? '' : ' Type <code>help</code> in a command prompt for the commands this simulation supports.'}</p></div><div class="sim-qn"></div></div>
      <div class="sim-wins"></div>
    </div>
    ${exam ? '' : `<div class="pbq-bar"><button class="btn pri" data-a="check">Check my work</button><span class="pbq-score" aria-live="polite"></span></div>`}</div>`;
  const mapw = el.querySelector('.sim-mapw'), ws = el.querySelector('.sim-ws'), wins = el.querySelector('.sim-wins'), qp = el.querySelector('.sim-qp');
  let z = 10;
  const front = w => { w.style.zIndex = ++z; };
  function draggable(w) {
    const hd = w.querySelector('[data-drag]');
    hd.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || matchMedia('(max-width:700px)').matches) return;
      front(w); const r = w.getBoundingClientRect(), wr = ws.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      hd.setPointerCapture(e.pointerId);
      const mv = ev => { w.style.left = Math.max(0, Math.min(wr.width - 120, ev.clientX - wr.left - dx)) + 'px'; w.style.top = Math.max(0, Math.min(wr.height - 40, ev.clientY - wr.top - dy)) + 'px'; w.style.right = 'auto'; };
      const up = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up);
    });
    w.addEventListener('pointerdown', () => front(w));
  }
  draggable(qp);
  const ask = pages(el.querySelector('.sim-qb'), el.querySelector('.sim-qn'));
  el.querySelector('[data-a=minq]').onclick = () => { qp.hidden = true; };
  el.querySelector('[data-a=showq]').onclick = () => { qp.hidden = false; front(qp); };
  el.querySelector('[data-a=reset]').onclick = () => {
    if (touched && !confirm('Reset this question? Your changes to this simulation will be cleared.')) return;
    N = clone(q.net); for (const k in logs) delete logs[k]; touched = false;
    if (opts.state) { opts.state.N = N; opts.state.touched = false; }
    wins.innerHTML = ''; const fb = el.querySelector('.pbq-fb'); fb.innerHTML = ''; ask.draw(); const s = el.querySelector('.pbq-score'); if (s) s.textContent = '';
  };
  const mark = () => { touched = true; if (opts.state) opts.state.touched = true; opts.onChange && opts.onChange(); };

  function openWin(id) {
    let w = wins.querySelector(`[data-w="${id}"]`);
    if (w) { front(w); return; }
    const kind = nodeKind(id), node = D.nodes.find(n => n.id === id);
    const tabs = kind === 'host' ? (N.hosts[id].noCmd ? ['Network Settings'] : ['Command Prompt', ...(q.hostSettings === false ? [] : ['Network Settings'])])
      : kind === 'switch' ? ['Ports'] : ['Interfaces', 'Access Control List'];
    const n = wins.children.length;
    w = document.createElement('div'); w.className = 'sim-win'; w.dataset.w = id;
    // Open over the map, so the question stays readable beside it; stagger repeats.
    const wide = Math.min(720, mapw.clientWidth - 24);
    if (!matchMedia('(max-width:700px)').matches) { w.style.width = wide + 'px'; w.style.left = Math.min(12 + n * 24, ws.clientWidth - wide - 12) + 'px'; w.style.top = (12 + n * 24) + 'px'; }
    w.innerHTML = `<div class="sim-wh" data-drag><b>${esc(node.label)}</b>${node.sub ? `<span class="sim-ws2">${esc(node.sub)}</span>` : ''}<span style="flex:1"></span><button class="sim-x" aria-label="Close ${esc(node.label)}">×</button></div>
      ${tabs.length > 1 ? `<div class="sim-tabs" role="tablist">${tabs.map((t, i) => `<button role="tab" class="${i ? '' : 'on'}" data-t="${i}">${t}</button>`).join('')}</div>` : ''}
      <div class="sim-body"></div>`;
    wins.appendChild(w); front(w); draggable(w);
    w.querySelector('.sim-x').onclick = () => w.remove();
    const body = w.querySelector('.sim-body');
    const show = i => { w.querySelectorAll('.sim-tabs button').forEach(b => b.classList.toggle('on', +b.dataset.t === i)); render(body, id, tabs[i]); };
    w.querySelectorAll('.sim-tabs button').forEach(b => b.onclick = () => show(+b.dataset.t));
    show(0);
    if (matchMedia('(max-width:700px)').matches) w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  let drawn = 0;
  const draw = () => {
    const w = Math.floor(mapw.clientWidth), h = Math.floor(mapw.clientHeight); if (!w || `${w}x${h}` === drawn) return;
    drawn = `${w}x${h}`; const at = mapw.contains(document.activeElement) && document.activeElement.closest('.sim-node');
    mapw.innerHTML = drawMap(D, w, h, ICON, id => nodeKind(id) !== 'none');
    mapw.querySelectorAll('.sim-node.click').forEach(g => { g.onclick = () => openWin(g.dataset.n); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWin(g.dataset.n); } }; });
    if (at) mapw.querySelector(`[data-n="${at.dataset.n}"]`).focus({ preventScroll: true });
  };
  draw(); new ResizeObserver(draw).observe(mapw);
  if (document.fonts) document.fonts.ready.then(() => { drawn = 0; draw(); });

  // In a narrow window each table row becomes a card, so every cell carries its column's name.
  const nameCells = body => { const h = [...body.querySelectorAll('.sim-t th')].map(t => t.querySelector('.sr') ? '' : t.textContent); body.querySelectorAll('.sim-t tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => { c.dataset.h = h[i]; })); };
  function render(body, id, tab) {
    if (tab === 'Command Prompt') return cmd(body, id);
    if (tab === 'Network Settings') return hostSet(body, id);
    if (tab === 'Ports') return ports(body, id);
    if (tab === 'Interfaces') return ifaces(body, id);
    if (tab === 'Access Control List') return acls(body, id);
  }
  function cmd(body, id) {
    logs[id] = logs[id] || 'Microsoft Windows [Version 10.0.22631]\n(c) Microsoft Corporation. All rights reserved.\n\n';
    body.innerHTML = `<div class="sim-cmd" tabindex="-1"><pre></pre><div class="sim-in"><span>C:\\Users\\admin&gt;</span><input aria-label="Command" autocomplete="off" spellcheck="false" autocapitalize="off"></div></div>`;
    const pre = body.querySelector('pre'), inp = body.querySelector('input'), box = body.querySelector('.sim-cmd');
    const hist = []; let hi = 0;
    const paint = () => { pre.textContent = logs[id]; box.scrollTop = box.scrollHeight; };
    paint(); setTimeout(() => inp.focus({ preventScroll: true }), 0);
    box.onclick = () => inp.focus({ preventScroll: true });
    inp.onkeydown = e => {
      if (e.key === 'Enter') {
        const line = inp.value; inp.value = ''; if (line.trim()) { hist.push(line); hi = hist.length; }
        const r = cmdRun(N, id, line);
        if (r && r.cls) logs[id] = ''; else logs[id] += `C:\\Users\\admin>${line}\n${r ? r + '\n' : ''}`;
        paint();
      } else if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi]; e.preventDefault(); }
      else if (e.key === 'ArrowDown' && hist.length) { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
    };
  }
  function hostSet(body, id) {
    const h = N.hosts[id];
    const f = (k, l) => `<label><span>${l}</span><input data-k="${k}" value="${esc(h[k] || '')}" autocomplete="off" spellcheck="false" inputmode="decimal"></label>`;
    body.innerHTML = `<form class="sim-form"><p class="sim-cap">Internet Protocol Version 4 (TCP/IPv4) Properties</p><p class="sim-cap2">Use the following IP address:</p>${f('ip', 'IP address')}${f('mask', 'Subnet mask')}${f('gw', 'Default gateway')}<p class="sim-cap2">Use the following DNS server address:</p>${f('dns', 'Preferred DNS server')}<div class="sim-act"><button class="btn sm pri">Apply</button><span class="sim-msg" aria-live="polite"></span></div></form>`;
    body.querySelector('form').onsubmit = e => {
      e.preventDefault(); const vals = {}; let bad = '';
      body.querySelectorAll('[data-k]').forEach(i => { vals[i.dataset.k] = i.value.trim(); });
      if (ip2n(vals.ip) === null) bad = 'The IP address is not valid.'; else if (!validMask(vals.mask)) bad = 'The subnet mask is not valid.';
      else if (vals.gw && ip2n(vals.gw) === null) bad = 'The default gateway is not valid.'; else if (vals.dns && ip2n(vals.dns) === null) bad = 'The DNS server is not valid.';
      const m = body.querySelector('.sim-msg');
      if (bad) { m.textContent = bad; m.className = 'sim-msg bad'; return; }
      Object.assign(h, vals); mark(); m.textContent = 'Settings applied.'; m.className = 'sim-msg ok';
    };
  }
  function ports(body, id) {
    const s = N.switches[id];
    body.innerHTML = `<div class="sim-tw"><table class="sim-t"><thead><tr><th>Port</th><th>Connected to</th><th>Mode</th><th>VLAN</th><th>Status</th></tr></thead><tbody>${Object.entries(s.ports).map(([p, x]) => `<tr data-p="${p}"><td class="mono">${p}</td><td>${esc(x.label || (N.hosts[x.dev] && (N.hosts[x.dev].name || x.dev)) || x.dev || '(unused)')}</td>
      <td><select data-f="mode"><option value="access" ${x.mode === 'access' ? 'selected' : ''}>Access</option><option value="trunk" ${x.mode === 'trunk' ? 'selected' : ''}>Trunk</option></select></td>
      <td>${x.mode === 'trunk' ? `<input data-f="allowed" class="mono" value="${esc(x.allowed === 'all' ? 'all' : (x.allowed || []).join(','))}" aria-label="Allowed VLANs on ${p}" title="Allowed VLANs, comma separated, or all">` : `<select data-f="vlan" aria-label="VLAN for ${p}">${(q.vlans || []).map(v => `<option value="${v.id}" ${+x.vlan === +v.id ? 'selected' : ''}>${v.id} ${esc(v.name)}</option>`).join('')}</select>`}</td>
      <td><span class="sim-st ${x.status}">${x.status === 'up' ? 'Up' : x.status === 'err-disabled' ? 'Err-disabled' : 'Shut down'}</span> <button type="button" class="btn sm" data-f="toggle">${x.status === 'up' ? 'Shut down' : 'Enable'}</button></td></tr>`).join('')}</tbody></table></div><p class="sim-cap2">${q.portsNote || 'Changes apply immediately. Trunk ports list allowed VLANs separated by commas.'}</p>`;
    nameCells(body);
    body.querySelectorAll('tr[data-p]').forEach(tr => {
      const x = s.ports[tr.dataset.p];
      tr.querySelectorAll('[data-f]').forEach(c => {
        const f = c.dataset.f;
        if (f === 'toggle') c.onclick = () => { x.status = x.status === 'up' ? 'shutdown' : 'up'; mark(); ports(body, id); };
        else c.onchange = () => {
          if (f === 'mode') { x.mode = c.value; if (x.mode === 'trunk' && !x.allowed) x.allowed = 'all'; }
          if (f === 'vlan') x.vlan = +c.value;
          if (f === 'allowed') { const v = c.value.trim().toLowerCase(); x.allowed = v === 'all' || v === '' ? 'all' : v.split(/[\s,]+/).filter(Boolean).map(Number).filter(n => n > 0 && n < 4095); }
          mark(); ports(body, id);
        };
      });
    });
  }
  function ifaces(body, id) {
    const r = N.routers[id];
    body.innerHTML = `<div class="sim-tw"><table class="sim-t"><thead><tr><th>Interface</th><th>VLAN</th><th>IP address</th><th>Subnet mask</th><th>Status</th></tr></thead><tbody>${r.ifs.map((f, i) => `<tr data-i="${i}"><td class="mono">${esc(f.name)}</td><td>${f.vlan === null ? '—' : f.vlan}</td><td><input class="mono" data-f="ip" value="${esc(f.ip)}" aria-label="IP address of ${esc(f.name)}" inputmode="decimal"></td><td><input class="mono" data-f="mask" value="${esc(f.mask)}" aria-label="Subnet mask of ${esc(f.name)}" inputmode="decimal"></td><td><span class="sim-st ${f.up ? 'up' : 'shutdown'}">${f.up ? 'Up' : 'Shut down'}</span> <button type="button" class="btn sm" data-f="toggle">${f.up ? 'Shut down' : 'Enable'}</button></td></tr>`).join('')}</tbody></table></div><p class="sim-cap2">IP changes apply when you leave the field.</p><p class="sim-msg" aria-live="polite"></p>`;
    nameCells(body);
    body.querySelectorAll('tr[data-i]').forEach(tr => {
      const f = r.ifs[+tr.dataset.i];
      tr.querySelectorAll('[data-f]').forEach(c => {
        if (c.dataset.f === 'toggle') c.onclick = () => { f.up = !f.up; mark(); ifaces(body, id); };
        else c.onchange = () => {
          const v = c.value.trim(), m = body.querySelector('.sim-msg');
          if (c.dataset.f === 'ip' ? ip2n(v) === null : !validMask(v)) { m.textContent = `${v} is not a valid ${c.dataset.f === 'ip' ? 'IP address' : 'subnet mask'}.`; m.className = 'sim-msg bad'; c.value = f[c.dataset.f]; return; }
          f[c.dataset.f] = v; mark(); m.textContent = `${f.name} updated.`; m.className = 'sim-msg ok';
        };
      });
    });
  }
  function acls(body, id, sel) {
    const r = N.routers[id], names = Object.keys(r.acls || {});
    if (!names.length) { body.innerHTML = '<p class="sim-cap2">No access control lists are configured on this device.</p>'; return; }
    sel = sel || body.dataset.acl || names[0]; body.dataset.acl = sel;
    const rules = r.acls[sel];
    const applied = r.ifs.flatMap(f => [f.aclIn === sel ? `${f.name} inbound` : null, f.aclOut === sel ? `${f.name} outbound` : null]).filter(Boolean).join(', ') || 'not applied';
    const PR = ['ip', 'tcp', 'udp', 'icmp'];
    body.innerHTML = `<div class="sim-acl-h">${names.length > 1 ? `<label><span>List</span><select data-a="pick">${names.map(n => `<option ${n === sel ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : `<b class="mono">${esc(sel)}</b>`}<span class="sim-cap2">Applied: ${esc(applied)}. ${exam ? '' : 'Rules are checked top to bottom; the first match wins. Anything not permitted is denied. '}Source and destination take <code>any</code>, a host IP, or a network such as <code>10.1.10.0/24</code>. New rules are added at the bottom.</span></div>
      <div class="sim-tw"><table class="sim-t sim-acl"><thead><tr><th>Line</th><th>Action</th><th>Protocol</th><th>Source</th><th>Destination</th><th>Port</th><th><span class="sr">Order and remove</span></th></tr></thead><tbody>
      ${rules.map((x, i) => `<tr data-i="${i}"><td class="mono">${i + 1}</td><td><span class="sim-act2 ${x.action}">${x.action === 'permit' ? 'Permit' : 'Deny'}</span></td><td class="mono">${esc(x.proto || 'ip').toUpperCase()}</td><td class="mono">${esc(x.src)}</td><td class="mono">${esc(x.dst)}</td><td class="mono">${esc(x.port || 'any')}</td><td class="sim-ops"><button type="button" class="sim-ib" data-op="up" aria-label="Move line ${i + 1} up" ${i ? '' : 'disabled'}>↑</button><button type="button" class="sim-ib" data-op="dn" aria-label="Move line ${i + 1} down" ${i < rules.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="sim-ib del" data-op="del" aria-label="Remove line ${i + 1}">×</button></td></tr>`).join('')}
      <tr class="sim-add"><td>+</td><td><select data-n="action" aria-label="Action"><option value="permit">Permit</option><option value="deny">Deny</option></select></td><td><select data-n="proto" aria-label="Protocol">${PR.map(p => `<option value="${p}">${p.toUpperCase()}</option>`).join('')}</select></td><td><input data-n="src" class="mono" placeholder="any" aria-label="Source: any, a host IP, or a network such as 10.1.10.0/24"></td><td><input data-n="dst" class="mono" placeholder="any" aria-label="Destination: any, a host IP, or a network such as 10.1.10.0/24"></td><td><input data-n="port" class="mono" placeholder="any" aria-label="Port" inputmode="numeric"></td><td><button type="button" class="btn sm" data-op="add">Add</button></td></tr>
      </tbody></table></div><p class="sim-msg" aria-live="polite"></p>`;
    nameCells(body);
    const pk = body.querySelector('[data-a=pick]'); if (pk) pk.onchange = () => acls(body, id, pk.value);
    body.querySelectorAll('[data-op]').forEach(b => b.onclick = () => {
      const i = +(b.closest('tr').dataset.i), op = b.dataset.op;
      if (op === 'del') rules.splice(i, 1);
      if (op === 'up') rules.splice(i - 1, 0, rules.splice(i, 1)[0]);
      if (op === 'dn') rules.splice(i + 1, 0, rules.splice(i, 1)[0]);
      if (op === 'add') {
        const g = k => body.querySelector(`[data-n=${k}]`).value.trim();
        const spec = s => { s = s.toLowerCase().replace(/\s+/g, ' '); if (!s || s === 'any') return 'any'; if (/^host \S+$/.test(s)) s = s.slice(5); if (ip2n(s) !== null) return 'host ' + s; const [n, l] = s.split('/'); return ip2n(n) !== null && +l >= 0 && +l <= 32 && l !== undefined ? `${n}/${+l}` : null; };
        const src = spec(g('src')), dst = spec(g('dst')), port = g('port').toLowerCase() || 'any', m = body.querySelector('.sim-msg');
        if (!src || !dst) { m.textContent = 'Use any, a host IP such as 10.1.10.5, or a network such as 10.1.10.0/24.'; m.className = 'sim-msg bad'; return; }
        if (port !== 'any' && !(+port > 0 && +port < 65536)) { m.textContent = 'Port must be any or a number from 1 to 65535.'; m.className = 'sim-msg bad'; return; }
        rules.push({ action: g('action'), proto: g('proto'), src, dst, port: (g('proto') === 'tcp' || g('proto') === 'udp') ? port : 'any' });
      }
      mark(); acls(body, id, sel);
    });
  }

  // ---------- grading ----------
  const api = () => { const net = makeNet(N); return { N, ping: (a, ip) => net.reach(a, ip).ok, tcp: (a, ip, port) => net.reach(a, ip, { proto: 'tcp', port }).ok, dns: (a, n) => net.resolve(a, n).ok, name: (a, n) => { const r = net.resolve(a, n); return r.ok && net.reach(a, r.ip).ok; } }; };
  // A check with req only counts once the checks it names pass, so leaving the network untouched earns nothing.
  const results = () => { const A = api(); const r = q.checks.map(c => { let ok = false; try { ok = !!c.f(A); } catch (e) { ok = false; } return { t: c.t, why: c.why, ok }; }); q.checks.forEach((c, i) => { if (c.req && !c.req.every(j => r[j].ok)) r[i].ok = false; }); return r; };
  function grade() { const r = results(); return { earned: r.filter(x => x.ok).length, total: r.length }; }
  function reveal() {
    const r = results(), g = { earned: r.filter(x => x.ok).length, total: r.length };
    el.querySelector('.pbq-fb').innerHTML = `<div class="pbq-fix${g.earned === g.total ? ' ok' : ''}"><h3>${g.earned} of ${g.total} parts met</h3><ul class="sim-chk">${r.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✗'} ${esc(x.t)}${!x.ok && x.why ? `<span style="display:block">${esc(x.why)}</span>` : ''}</li>`).join('')}</ul>${q.explain ? `<details class="deep"><summary>How to solve it</summary>${q.explain}</details>` : ''}</div>`;
    ask.draw(); return g;
  }
  if (!exam) el.querySelector('[data-a=check]').onclick = () => {
    qp.hidden = false; front(qp); // the result stands above the question
    const g = reveal(), pct = Math.round(g.earned / g.total * 100);
    el.querySelector('.pbq-score').innerHTML = `<b>${g.earned} of ${g.total}</b> parts`;
    opts.onScore && opts.onScore(pct);
  };
  return { grade, reveal, answered: () => touched };
}
