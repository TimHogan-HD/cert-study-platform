// Interactive figures used inside lessons. Each takes (el, data, ctx).
import { PORTS, CATS } from '../certs/netplus/ports.js';
import { mountConsole, getLab } from './terminal.js';
import { store } from './store.js';
import { COMPONENTS } from './components.js';
import { COMPONENTS2 } from './components2.js';
import { SUBNET } from './subnet.js';
import { start, worked, ask, recall } from './teach.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Two sockets and the 5-tuple between them.
function socket(el) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>One TCP connection, seen as a 5-tuple</b></div><div style="position:relative;height:210px"><svg width="100%" height="210" style="display:block" role="img" aria-label="Client 10.10.20.115 port 50133 connects to server 10.10.10.20 port 443 over TCP"></svg></div><div class="cap">Source IP <code>10.10.20.115</code>, source port <code>50133</code>, protocol <code>TCP</code>, destination IP <code>10.10.10.20</code>, destination port <code>443</code>. Change any one of the five and it is a different conversation.</div></div>`;
  const s = el.querySelector('svg');
  const draw = () => {
    // Each port is a plate inside its host's box, against the edge that the connection leaves from.
    const W = s.clientWidth, slim = W < 520, bw = Math.min(210, Math.floor(W * .36)), bh = 122, y = 30, mid = y + 92, pw = 72;
    const box = (x, t, ip, port, side) => {
      const px = side === 'r' ? x + 10 : x + bw - 10 - pw;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="var(--bg)" stroke="var(--line2)"/><text x="${x + 12}" y="${y + 26}" font-size="13" fill="var(--mut)">${t}</text><text x="${x + 12}" y="${y + 52}" font-size="${slim ? 13 : 15}" font-weight="600" fill="var(--ink)" font-family="Geist Mono,monospace">${ip}</text><rect x="${px}" y="${mid - 16}" width="${pw}" height="32" rx="7" fill="var(--acbg)" stroke="var(--ac)"/><text x="${px + pw / 2}" y="${mid + 5}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)" font-family="Geist Mono,monospace">:${port}</text>`;
    };
    const x1 = 8.5, x2 = W - bw - 8.5, a = x1 + bw, b = x2;
    const link = `<line x1="${a - 10}" y1="${mid}" x2="${b + 10}" y2="${mid}" stroke="var(--ac)" stroke-width="2" stroke-dasharray="5 5"><animate attributeName="stroke-dashoffset" from="20" to="0" dur="1s" repeatCount="${RM ? 0 : 'indefinite'}"/></line>`;
    s.innerHTML = box(x1, slim ? 'Client' : 'Client (ephemeral port)', '10.10.20.115', '50133', 'l') + box(x2, slim ? 'Server' : 'Server (well-known port)', '10.10.10.20', '443', 'r') + link +
      `<text x="${W / 2}" y="${slim ? y + bh + 30 : mid - 12}" text-anchor="middle" font-size="13" fill="var(--mut)">TCP (IP protocol 6)</text>`;
  };
  new ResizeObserver(draw).observe(s);
}

// TCP handshake / teardown / reset, played with the shared message player (ladder).
function tcp(el) {
  const S = (from, l, s, t, c, v) => ({ a: from === 'c' ? 0 : 1, b: from === 'c' ? 1 : 0, l, s, t, st: [c, v] });
  COMPONENTS2.ladder(el, { title: 'TCP step by step', lanes: ['Client', 'Server :443'], scen: [
    { name: 'Three-way handshake', intro: 'Before any data moves, the client and server agree to talk and swap starting sequence numbers, so every byte can be counted and acknowledged.', steps: [S('c', 'SYN', 'seq=1000', 'Client picks an initial sequence number and asks to open.', 'SYN-SENT', 'LISTEN'), S('s', 'SYN, ACK', 'seq=5000 ack=1001', 'Server agrees, sends its own sequence number, and acknowledges the client\'s.', 'SYN-SENT', 'SYN-RECEIVED'), S('c', 'ACK', 'seq=1001 ack=5001', 'Client acknowledges. Both sides are now ESTABLISHED and data can flow.', 'ESTABLISHED', 'ESTABLISHED'), S('c', 'Data (PSH, ACK)', 'seq=1001 len=517', 'TLS ClientHello rides in the first data segment.', 'ESTABLISHED', 'ESTABLISHED'), S('s', 'ACK', 'ack=1518', 'Every byte is acknowledged. Missing bytes are retransmitted.', 'ESTABLISHED', 'ESTABLISHED')] },
    { name: 'Graceful close', intro: 'When the conversation is over, each side closes its own direction separately, so it takes four messages.', steps: [S('c', 'FIN, ACK', 'seq=2400', 'Client has no more data to send.', 'FIN-WAIT-1', 'ESTABLISHED'), S('s', 'ACK', 'ack=2401', 'Server acknowledges, but may still send data.', 'FIN-WAIT-2', 'CLOSE-WAIT'), S('s', 'FIN, ACK', 'seq=9100', 'Server is done too.', 'FIN-WAIT-2', 'LAST-ACK'), S('c', 'ACK', 'ack=9101', 'Client acknowledges and waits 2 x MSL before freeing the port.', 'TIME-WAIT', 'CLOSED')] },
    { name: 'Closed port: RST', intro: 'What happens when the client tries to connect to a port where nothing is listening.', steps: [S('c', 'SYN', 'dst port 8443', 'Client tries a port nothing is listening on.', 'SYN-SENT', 'CLOSED'), S('s', 'RST, ACK', '', 'The host refuses at once. Tools report "connection refused" or "closed". A firewall that drops the SYN sends nothing, and the tool reports "filtered" or times out.', 'CLOSED', 'CLOSED')] },
  ] });
}

// Packet layouts for GRE and IPSec modes.
function ipsec(el) {
  const C = { ip: '#5b6475', nip: '#3451d1', tcp: '#0e9f8e', data: '#8e4ec6', ah: '#d4890b', esp: '#1a7f4b', gre: '#c8333b', trl: '#4b7a5e' };
  const b = (c, t) => `<span style="background:${C[c]}">${t}</span>`;
  const rows = [
    ['Original packet', b('ip', 'IP hdr') + b('tcp', 'TCP') + b('data', 'Data')],
    ['GRE', b('nip', 'New IP (proto 47)') + b('gre', 'GRE') + b('ip', 'IP hdr') + b('tcp', 'TCP') + b('data', 'Data')],
    ['AH transport', `<span class="auth">${b('ip', 'IP hdr (proto 51)') + b('ah', 'AH') + b('tcp', 'TCP') + b('data', 'Data')}</span>`],
    ['ESP transport', b('ip', 'IP hdr (proto 50)') + b('esp', 'ESP hdr') + `<span class="enc">${b('tcp', 'TCP') + b('data', 'Data') + b('trl', 'ESP trailer')}</span>` + b('esp', 'ICV')],
    ['ESP tunnel', b('nip', 'New IP (proto 50)') + b('esp', 'ESP hdr') + `<span class="enc">${b('ip', 'IP hdr') + b('tcp', 'TCP') + b('data', 'Data') + b('trl', 'ESP trailer')}</span>` + b('esp', 'ICV')],
    ['GRE over IPSec', b('nip', 'New IP (proto 50)') + b('esp', 'ESP hdr') + `<span class="enc">${b('nip', 'GRE IP') + b('gre', 'GRE') + b('ip', 'IP hdr') + b('tcp', 'TCP') + b('data', 'Data')}</span>` + b('esp', 'ICV')],
  ];
  el.innerHTML = `<div class="fig"><div class="bar"><b>What each method adds to a packet</b></div><div class="pk">${rows.map(r => `<div class="row"><span>${r[0]}</span><div class="blocks">${r[1]}</div></div>`).join('')}</div><div class="legend"><span><i style="outline:2px dashed var(--ok);outline-offset:1px"></i>Encrypted by ESP</span><span><i style="box-shadow:0 0 0 2px var(--warn)"></i>Authenticated by AH, including the outer IP header</span><span><i style="background:${C.nip}"></i>New outer header</span></div></div>`;
}

// Unicast / broadcast / multicast / anycast on a small network.
function cast(el) {
  const M = {
    uni: ['Unicast', 'One sender, one receiver. The switch forwards the frame only out of the port where it learned the destination MAC.'],
    bro: ['Broadcast', 'Every host in the VLAN receives it, including ones that do not care. The router does not forward it to the other subnet.'],
    mul: ['Multicast', 'Only hosts that joined group 239.1.1.1 (via IGMP) receive it. With IGMP snooping, the switch sends it nowhere else. A multicast router can forward it to other subnets that have members.'],
    any: ['Anycast', 'Two servers in different places share 192.0.2.53. Routing delivers the client to the nearest one, by metric. If one site fails, traffic shifts to the other.'],
  };
  let m = 'uni', t = 0, raf = null;
  el.innerHTML = `<div class="fig"><div class="bar"><b>Who receives the packet?</b><div class="seg">${Object.entries(M).map(([k, v]) => `<button data-m="${k}">${v[0]}</button>`).join('')}</div><button class="btn sm" data-a="send">Send again</button></div><div style="position:relative;height:300px"><svg width="100%" height="300" style="display:block" role="img" aria-label="Network diagram showing which hosts receive each traffic type"></svg></div><div class="cap"></div></div>`;
  const s = el.querySelector('svg'), cap = el.querySelector('.cap');
  function nodes(W) {
    const H = 300, x0 = W < 480 ? 32 : W * .12, xs = W < 480 ? W * .37 : W * .38, xr = W < 480 ? W * .63 : W * .66, xf = W < 480 ? W - 48 : W * .87;
    const sw = { x: xs, y: 146, k: 'sw', l: 'Switch' }, rt = { x: xr, y: 146, k: 'rt', l: 'Router' };
    const hosts = [['Src', 'src'], ['A', 'g'], ['B', ''], ['C', 'g'], ['D', '']].map((h, i) => ({ x: x0, y: 30 + i * 58, k: 'h', l: h[0], role: h[1] }));
    const far = [{ x: xf, y: 88, k: 'h', l: 'E', role: 'g' }, { x: xf, y: 204, k: 'h', l: 'F', role: '' }];
    return { sw, rt, hosts, far, H };
  }
  function draw() {
    const W = s.clientWidth; if (!W) return; const { sw, rt, hosts, far } = nodes(W);
    const p = Math.min(1, t);
    const recv = h => m === 'uni' ? h.l === 'C' : m === 'bro' ? h.role !== 'src' && hosts.includes(h) : m === 'mul' ? h.role === 'g' : (m === 'any' ? h.l === 'E' : false);
    let g = '';
    const ln = (a, b2, hot) => `<line x1="${a.x}" y1="${a.y}" x2="${b2.x}" y2="${b2.y}" stroke="${hot ? 'var(--ac)' : 'var(--line2)'}" stroke-width="${hot ? 2.5 : 1.5}"/>`;
    hosts.forEach(h => g += ln(h, sw, h.role === 'src' || (p > .5 && recv(h))));
    g += ln(sw, rt, p > .5 && (m === 'mul' || m === 'any'));
    far.forEach(h => g += ln(rt, h, p > .8 && recv(h)));
    const dot = (a, b2, f) => `<circle data-fit="ok" cx="${a.x + (b2.x - a.x) * f}" cy="${a.y + (b2.y - a.y) * f}" r="6" fill="var(--ac)"/>`;
    const src = hosts[0];
    if (p < .5) g += dot(src, sw, p * 2);
    else {
      const q = Math.min(1, (p - .5) * 2.2);
      hosts.forEach(h => { if (recv(h)) g += dot(sw, h, q); });
      if ((m === 'mul' || m === 'any') && q < 1) g += dot(sw, rt, q);
      if (q >= 1 && (m === 'mul' || m === 'any')) far.forEach(h => { if (recv(h)) g += dot(rt, h, Math.min(1, (p - .95) * 4)); });
    }
    const note = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12.5" fill="var(--ink2)">${t}</text>`;
    const node = (n) => {
      const hit = n.k === 'h' && p >= .98 && recv(n);
      if (n.k === 'sw') return `<rect x="${n.x - 34}" y="${n.y - 16}" width="68" height="32" rx="7" fill="var(--bg)" stroke="var(--line2)"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="12.5" fill="var(--ink)">Switch</text>`;
      if (n.k === 'rt') return `<circle cx="${n.x}" cy="${n.y}" r="22" fill="var(--bg)" stroke="var(--line2)"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="12.5" fill="var(--ink)">R1</text>`;
      return `<rect x="${n.x - 22}" y="${n.y - 15}" width="44" height="30" rx="6" fill="${hit ? 'var(--ac)' : n.role === 'src' ? 'var(--ink)' : 'var(--bg)'}" stroke="${hit ? 'var(--ac)' : 'var(--line2)'}"/><text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${hit || n.role === 'src' ? 'var(--bg)' : 'var(--ink)'}">${n.l}</text>` + (n.role === 'g' && m === 'mul' ? note(n.x, n.y + 28, 'joined') : '') + (m === 'any' && n.l === 'E' ? note(n.x, n.y - 38, '192.0.2.53') + note(n.x, n.y - 23, 'near') : '') + (m === 'any' && n.l === 'F' ? note(n.x, n.y + 31, '192.0.2.53') + note(n.x, n.y + 46, 'far') : '');
    };
    if (m === 'any') { far[1].role = 'any'; }
    g += [sw, rt, ...hosts, ...far].map(node).join('');
    // The other subnet starts just past the router, which joins the two.
    const ox = Math.round(rt.x + 32) + .5;
    g = `<rect x="${ox}" y="8.5" width="${W - ox - 4}" height="283" rx="12" fill="none" stroke="var(--line2)" stroke-dasharray="5 4"/>` + g + note(ox + (W - ox - 4) / 2, 28, 'Other subnet');
    s.innerHTML = g;
  }
  function run() { cancelAnimationFrame(raf); t = RM ? 1 : 0; const st = performance.now(); const tick = now => { t = (now - st) / 1600; draw(); if (t < 1.2) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); cap.innerHTML = `<div class="dstk">${Object.entries(M).map(([key, v]) => `<div class="${key === m ? 'on' : ''}"><b>${v[0]}.</b> ${v[1]}</div>`).join('')}</div>`; el.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
  el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { m = b.dataset.m; run(); });
  el.querySelector('[data-a=send]').onclick = run;
  new ResizeObserver(draw).observe(s); run();
}

// Filterable ports table.
function ports(el) {
  let cat = 'All', q = '', extra = false;
  el.innerHTML = `<div class="fig"><div class="pf"><input type="search" id="pq" placeholder="Search port, protocol, or use" aria-label="Search ports"><select id="pc" aria-label="Category">${CATS.map(c => `<option>${c}</option>`).join('')}</select><label><input type="checkbox" id="px"> Show extra ports</label></div><div class="scroll"><table class="ptab stack"><thead><tr><th>Port</th><th>Protocol</th><th>Transport</th><th>What it does</th><th>Exam note</th></tr></thead><tbody></tbody></table></div></div>`;
  const tb = el.querySelector('tbody');
  const draw = () => {
    const ql = q.toLowerCase();
    const rows = PORTS.filter(p => (extra || p[6]) && (cat === 'All' || p[4] === cat) && (!ql || p.slice(0, 8).join(' ').toLowerCase().includes(ql)));
    tb.innerHTML = rows.map(p => `<tr class="${p[6] ? '' : 'beyond'}"><td class="p" data-l="Port">${esc(p[0])}</td><td data-l="Protocol"><b>${esc(p[1])}</b> ${p[5] ? '<span class="tag sec">secure</span>' : ''} ${p[6] ? '' : '<span class="tag">beyond</span>'}<small>${esc(p[2])}</small></td><td data-l="Transport">${esc(p[3])}</td><td data-l="What it does">${esc(p[7])}</td><td data-l="Exam note">${esc(p[8])}</td></tr>`).join('') || `<tr><td colspan="5" style="color:var(--mut)">No match. Try a number like 443 or a word like mail.</td></tr>`;
  };
  el.querySelector('#pq').oninput = e => { q = e.target.value; draw(); };
  el.querySelector('#pc').onchange = e => { cat = e.target.value; draw(); };
  el.querySelector('#px').onchange = e => { extra = e.target.checked; draw(); };
  draw();
}

// Adaptive port drill: weights missed items, records per-port accuracy.
export function portDrill(el, n = 20, pool = 'official') {
  const items = PORTS.filter(p => pool === 'all' || p[6]);
  const uniq = [...new Map(items.map(p => [p[1], p])).values()];
  let i = 0, right = 0, cur = null, done = false;
  const st = store.get();
  const stats = structuredClone(st.drill || {});
  function pick() {
    const w = uniq.map(p => { const s = stats[p[1]] || { r: 0, w: 0 }; return 1 + s.w * 3 - Math.min(s.r, 3) * .2; });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let k = 0; k < uniq.length; k++) { r -= w[k]; if (r <= 0) return uniq[k]; }
    return uniq[0];
  }
  function next() {
    if (i >= n) return finish();
    const p = pick(); const dir = Math.random() < .55 ? 'p2n' : 'n2p';
    let opts;
    if (dir === 'p2n') { const others = [...new Set(uniq.filter(x => x[0] !== p[0]).map(x => x[0]))].sort(() => Math.random() - .5).slice(0, 3); opts = [p[0], ...others].sort(() => Math.random() - .5); }
    else { const others = uniq.filter(x => x[1] !== p[1] && x[0] !== p[0]).map(x => x[1]).sort(() => Math.random() - .5).slice(0, 3); opts = [p[1], ...others].sort(() => Math.random() - .5); }
    cur = { p, dir, opts, ans: dir === 'p2n' ? p[0] : p[1] };
    el.querySelector('.prompt').textContent = dir === 'p2n' ? `${p[1]} uses which port?` : `Port ${p[0]} (${p[3]}) is which protocol?`;
    el.querySelector('.sub').textContent = `${i + 1} of ${n} · ${right} correct`;
    el.querySelector('.ans').innerHTML = opts.map(o => `<button>${esc(o)}</button>`).join('');
    el.querySelector('.fb').textContent = '';
    el.querySelectorAll('.ans button').forEach(b => b.onclick = () => answer(b));
  }
  function answer(b) {
    if (!cur) return;
    const ok = b.textContent === cur.ans; const key = cur.p[1];
    stats[key] = stats[key] || { r: 0, w: 0 }; ok ? stats[key].r++ : stats[key].w++;
    if (ok) right++;
    el.querySelectorAll('.ans button').forEach(x => { if (x.textContent === cur.ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.disabled = true; });
    el.querySelector('.fb').innerHTML = `${ok ? '<b style="color:var(--ok)">Correct.</b>' : '<b style="color:var(--bad)">Not quite.</b>'} ${esc(cur.p[1])} is ${esc(cur.p[0])}/${esc(cur.p[3])}. ${esc(cur.p[8])}`;
    cur = null; i++;
    store.set(s => { const d = s.drill[key] = s.drill[key] || { r: 0, w: 0 }; ok ? d.r++ : d.w++; });
    setTimeout(next, ok ? 900 : 2200);
  }
  function finish() {
    done = true;
    const weak = Object.entries(stats).filter(([, s]) => s.w > s.r).map(([k]) => k);
    el.querySelector('.prompt').textContent = `${right} of ${n} correct`;
    el.querySelector('.sub').textContent = weak.length ? `Still weak: ${weak.join(', ')}` : 'No weak ports recorded. Nice.';
    el.querySelector('.ans').innerHTML = `<button style="grid-column:1/-1">Run again</button>`;
    el.querySelector('.fb').textContent = '';
    el.querySelector('.ans button').onclick = () => { i = 0; right = 0; done = false; next(); };
  }
  el.innerHTML = `<div class="fig"><div class="drill"><div class="sub" style="font-size:13px;color:var(--mut)"></div><div class="prompt" aria-live="polite"></div><div class="ans"></div><div class="fb" style="min-height:44px;font-size:14.5px;color:var(--ink2)"></div></div></div>`;
  next();
}

function term(el) {
  const lab = getLab('lesson');
  const dev = el.dataset.dev || 'PC1';
  let cmds = []; try { cmds = JSON.parse(el.dataset.cmds || '[]'); } catch (e) { }
  mountConsole(el, { lab, devices: [dev], start: dev, mode: el.dataset.mode, cmds });
}

// Query figures bring the query engine and its practice data, so they load only when a page has one.
const lazy = name => (el, d) => import('./kql/console.js').then(m => m[name](el, d));
const forms = name => (el, d) => import('./forms.js').then(m => m[name](el, d));
const soc = name => (el, d) => import('./soc.js').then(m => m[name](el, d));
const teams = name => (el, d) => import('./teams/console.js').then(m => m[name](el, d));
const logs = name => (el, d) => import('./logs.js').then(m => m[name](el, d));
export const WIDGETS = { socket, tcp, ipsec, cast, ports, 'port-drill': (el) => portDrill(el, +(el.dataset.n || 12)), term, kql: lazy('kql'), kqlflow: lazy('kqlflow'), kqltests: lazy('kqltests'), kqlgroup: lazy('kqlgroup'), kqlcode: lazy('kqlcode'), pwsh: teams('pwsh'), pscode: teams('pscode'), steps: forms('steps'), windows: soc('windows'), ruletuner: soc('ruletuner'), liveresp: soc('liveresp'), form: forms('form'), triage: forms('triage'), logdesk: logs('logdesk'), start, worked, ask, recall };
// `own` holds figures that only one lesson uses. The lesson exports them as `widgets`.
export function hydrate(root, data = {}, own = {}) {
  root.querySelectorAll('[data-w]').forEach(el => { const f = own[el.dataset.w] || WIDGETS[el.dataset.w] || COMPONENTS[el.dataset.w] || COMPONENTS2[el.dataset.w] || SUBNET[el.dataset.w]; if (f) { try { f(el, data[el.dataset.d], el.dataset.d); } catch (e) { el.innerHTML = `<div class="callout trap"><b>Widget error</b>${esc(e.message)}</div>`; console.error(e); } } });
}
