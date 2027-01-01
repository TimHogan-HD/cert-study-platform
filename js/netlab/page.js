// The network and packet lab: place devices, cable them, set them up in the consoles of js/net/, and read what crosses
// every cable. model.js holds the networks, sim.js runs them, analyzer.js shows the packets. The network is kept in this
// browser under csp-netlab, and the ones a reader saves by name under csp-netlab-saved.
import { KINDS, MAX, SITES, TRANSIT, LINES, lineOf, kindOf, addDevice, services, poolFor, portsOf, portName, linkAt, freePort, connect, removeDevice } from './model.js';
import { STARTS, randomNet } from './starts.js';
import { fwPanel } from './fwpanel.js';
import { wifiPanel } from './wifipanel.js';
import { planPanel } from './planpanel.js';
import { BANDS, BAND_IDS, FLOOR, reach, quality } from './wifi.js';
import { cidr } from './planlabs.js';
import { makeSim } from './sim.js';
import { mountAnalyzer, tint } from './analyzer.js';
import { dissect } from './packets.js';
import { labRow } from '../labrow.js';
import { MISSIONS, GROUPS, newSeed, breakNet, tryNet } from './missions.js';
import { mountConsole } from '../terminal.js';
import { isIp, ip2prefix, mask2ip, inNet } from '../net/ip.js';
import { store } from '../store.js';
import { halves, halfTabs } from '../pages.js';

const KEY = 'csp-netlab', SEEN = 'csp-netlab-seen', MINE = 'csp-netlab-saved', SPLIT = 'csp-netlab-split', // SEEN: the layouts of the last broken networks, so the next ones differ. STEPS: 'off' when the reader hid the mini labs. MINE: [{ name, net }]. SPLIT: how much of the width the drawing has
   calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IC = {
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19"/>', ap: '<rect x="4" y="15" width="16" height="5" rx="1.5"/><path d="M12 15v-3M8.5 9.5a5 5 0 0 1 7 0M5.5 6.5a9.2 9.2 0 0 1 13 0"/>',
  pc: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>', server: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h7"/>',
  switch: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 11h12l-2.5-2M18 13.5H6l2.5 2"/>', router: '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M6 12h12M10 8l2-2 2 2M10 16l2 2 2-2"/>',
  firewall: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
  internet: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.6a5 5 0 0 1-.6 9.9z"/>',
};
const icon = k => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
let NH = 74, NW = 104; // size of a device on the drawing: narrower on phones, so that three fit side by side with cables between them, and lower in a low window
/* The mini labs: [title, what to do, the network it needs, does this network fit]. tick() sees when one is done, and moves on. */
const SMALL = d => d.PC1 && d.SRV1 && d.SW1 && d.R1;
const MINI = [
  ['Ping a server', 'Tap PC1 and type <code>ping srv1</code> in its console. Colored dots show each packet on its way to the server and back.', 'office', SMALL],
  ['View VLAN tags', 'Tap the cable between SW1 and R1 to read its packets. Each ping crosses it twice, once in each VLAN.', 'office', SMALL],
  ['Filter packets', 'In Packets, type <code>icmp</code> in the filter, so only the pings are left. Wireshark uses the same words.', 'office', SMALL],
  ['Add a PC', 'Press PC, then Cable, then the new PC and SW1. Watch the PC ask for an address, and get one.', 'office', SMALL],
  ['Open a web page through NAT', 'Type <code>curl http://www.example.com</code> on PC1. Compare the source address before and after R1: that is NAT.', 'online', d => d.PC1 && d.Internet],
  ['Block ping on a firewall', 'Ping srv2 from PC1. In the Settings of FW1, open the rule "Inside to web server", take PING away, and ping again.', 'guarded', d => d.PC1 && d.FW1 && d.SRV2],
];
const btn = (k, t, grow) => `<button class="btn sm${k === 'check' ? ' pri' : ''}" data-f="${k}"${grow ? ' data-grow="ok"' : ''}>${t}</button>`;
const FIX = `<div class="fig nl-fix"><div class="nl-ml" role="status">${MINI.map((m, i) => `<p data-l="${i}">${m[1]}</p>`).join('')}<p data-l="end">All six labs of this group are done. Next, pick another group above and repair a network.</p><p data-l="fix"></p><button class="btn sm nl-more" data-f="more" aria-expanded="false">More</button></div><div class="nl-do"><div class="nl-one"><button class="btn sm" data-p="fit">Open its network</button></div><div class="nl-fb">${btn('check', 'Check', 1)}${btn('hint', 'Hint', 1)}${btn('how', 'Show me how', 1)}${btn('again', 'Start over', 1)}${btn('new', 'New network', 1)}${btn('leave', 'My network', 1)}</div></div><div class="kq-msg" role="status" hidden></div></div>`;
let saved = null; // the network while the page is open, so that leaving it and coming back keeps the consoles too

export function netlabPage(v) {
  const card = (attr, t, d) => `<button ${attr}><b>${t}</b><span>${d}</span></button>`, size = MISSIONS.length / GROUPS.length;
  v.innerHTML = `<div class="wrap one nl"><div class="nl-pg"><div class="nl-top"><h1>Network<span> and packet</span> lab</h1><div class="nl-kinds"></div><button class="btn sm" data-p="nets" aria-expanded="false">Networks</button><button class="btn sm" data-p="about" aria-expanded="false">About</button>
<div class="nl-pop" data-for="about" data-layer="1" tabindex="-1" hidden><h2>What this lab does, and what it leaves out</h2><ul><li><b>Done for real:</b> ARP, switching with MAC tables, VLANs and trunks, spanning tree, routing with static routes, TTL, ping and traceroute, DHCP with a relay, DNS, TCP, HTTP, NAT with its table, access lists, a firewall with zones, rules, sessions and port forwarding, and Wi-Fi with signal strength, channels, passwords and a VLAN for each network. A packet arrives only if every step on its way works.</li><li><b>The internet here</b> is one provider and a few sites. Their web pages, names and addresses are examples, except 8.8.8.8 and 1.1.1.1, and no packet leaves your browser.</li><li><b>Left out for now:</b> IPv6, routing protocols, HTTPS, and Wi-Fi sign-in with a user account (802.1X).</li><li><b>Wi-Fi here:</b> the drawing is a floor of 40 by 28 meters. Only distance weakens a signal, and there are no thick walls. Channels are 20 MHz wide. Packets on the air look like Ethernet, as they do in Wireshark on a laptop.</li><li><b>Simpler than real life:</b> spanning tree is worked out at once and is the same for every VLAN, the DNS server knows every device by its name and asks 8.8.8.8 for the rest, Windows lets pings in, and the firewall judges addresses and ports but does not look inside the traffic.</li></ul></div><div class="nl-pop" data-for="nets" data-layer="1" tabindex="-1" hidden><h2>Ready to use</h2><div class="nl-cards">${STARTS.map(s => card(`data-s="${s.id}"`, s.t, s.d)).join('')}</div><div class="nl-rnd"><p><b>Random network.</b> Another layout, other addresses, VLANs and ports each time. Everything in it works.</p><button class="btn sm" data-s="random">Make one</button></div><h2>Your saved networks</h2><form class="nl-save"><input type="text" maxlength="30" aria-label="Name of the network" placeholder="Name for the network you have open"><button class="btn sm">Save</button></form><div class="nl-mine"></div></div></div>
<div class="nl-labs"></div>${FIX}<div class="fig nl-net" data-t="0">${halves('Network', 'Console and packets')}
<div class="nl-tools" role="toolbar" aria-label="Add to the network"><span>Add</span>${Object.entries(KINDS).map(([k, K]) => `<button class="btn sm" data-add="${k}">${icon(k)}${K.name}</button>`).join('')}<i></i><button class="btn sm" data-a="cable" aria-pressed="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5 19C5 9 19 15 19 5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/></svg>Cable</button><button class="btn sm" data-a="remove" disabled>Remove</button></div>
<div class="nl-two"><div class="nl-left"><div class="nl-map"><svg></svg></div>
<div class="nl-say" role="status"></div></div>
<div class="nl-grip" role="separator" aria-orientation="vertical" aria-label="Width of the drawing" aria-valuemin="20" aria-valuemax="75" tabindex="0"></div>
<div class="nl-side"><div class="nl-t"><div class="seg" role="group" aria-label="View"><button data-t="console">Console</button><button data-t="set">Settings</button><button data-t="pk">Packets<i></i></button><button data-t="plan" hidden>Plan</button></div><span></span><button class="btn sm" data-a="wide" aria-pressed="false">Full width</button></div><div class="nl-dev" data-phone="scroll"></div><div class="nl-pk"></div></div></div>
<div class="nl-leg" aria-label="Legend"><span><i class="bx"></i>Device: tap or drag</span><span><i class="ln"></i>Cable: tap for packets</span><span><i class="ln off"></i>No link</span><span><i class="ln air"></i>Wi-Fi: green is strong, yellow fair, red weak or disturbed</span><span><i class="dt up"></i>Port up</span><span><i class="dt dn"></i>Port down</span><span title="Spanning tree blocks it to stop a loop"><i class="dt blk"></i>Blocked port</span><span class="pks">Packets: ${[['arp', 'ARP'], ['icmp', 'Ping'], ['name', 'DNS, DHCP'], ['tcp', 'TCP'], ['http', 'Web']].map(([c, t]) => `<em class="${c}">${t}</em>`).join('')}</span></div></div></div></div>`;
  const $ = s => v.querySelector(s), map = $('.nl-map'), svg = $('.nl-map svg'), dev = $('.nl-dev');
  let net, sim, lab, mission = null /* the broken network being repaired */, sel = null, who = null /* the device whose console is open */, mode = null, from = null, cable = null, undo = null, tab = 'console', shown = 0 /* the last frame that the list has: a packet appears when its dot arrives */, busy = null, dropsAt = 0, told = 0; // told: how many drops the reader has heard of

  // ---------- start, save ----------
  const keep = () => { if (!mission) try { localStorage.setItem(KEY, JSON.stringify({ ...net, cable })); } catch { } };
  function open(n, state) {
    net = n; sim = state?.sim || makeSim(net); lab = state?.lab || { net, E: sim, shells: {}, screens: {}, hist: {} }; saved = { net, sim, lab, mission };
    sim.onchange = () => { clearTimeout(busy); busy = setTimeout(play, 0); };
    cable = net.links.find(l => l.id === n.cable)?.id || net.links[0]?.id || null; delete net.cable;
    { const k = mission?.at || 'PC1'; sel = net.devices[k] ? ['dev', k] : null; } mode = from = null;
    if (!state) sim.settle(); // PCs ask for their address before the reader arrives
    shown = sim.frames.at(-1)?.no || 0; dropsAt = told = sim.drops.length; all();
  }
  function restore() { try { const n = JSON.parse(localStorage.getItem(KEY)); return n?.v === 1 && n.devices ? n : null; } catch { return null; } }
  const all = () => { draw(); panel(); packets(); keep(); };

  // ---------- the drawing ----------
  const H = () => map.clientHeight, W = () => map.clientWidth;
  const pos = d => ({ x: Math.round(Math.max(NW / 2 + 6, Math.min(W() - NW / 2 - 6, d.x * W()))), y: Math.round(Math.max(NH / 2 + 6, Math.min(H() - NH / 2 - 6, d.y * H()))) });
  const face = d => { if (d.wifi && !sim.air(d.label)?.ap) return 'no Wi-Fi'; if (d.nics) return d.nics[0].ip || 'no address'; if (d.kind === 'ap') { const n = net.links.filter(l => l.air && l.b[0] === d.label).length; return `${n} laptop${n === 1 ? '' : 's'}`; } const on = sim.neighbours(d.label).length; return d.kind === 'inet' ? `${on} of ${LINES} lines` : d.ports ? `${on} of ${portsOf(d).length} ports` : d.policies ? `${d.policies.length} rule${d.policies.length === 1 ? '' : 's'}` : Object.values(d.ifs).filter(i => i.ip).length + ' addresses'; };
  // Where a cable leaves the box of a device, and a point `far` pixels further on.
  function edge(a, b, far = 0) { const dx = b.x - a.x, dy = b.y - a.y, k = Math.min(dx ? (NW / 2 + 1) / Math.abs(dx) : 9, dy ? (NH / 2 + 1) / Math.abs(dy) : 9), len = Math.hypot(dx, dy) || 1; return { x: a.x + dx * k + dx / len * far, y: a.y + dy * k + dy / len * far }; }
  /* How far a strong signal of the chosen access point reaches, as a ring for each band. Its name stands on the ring, where there is room. */
  const rings = (hits, taken) => {
    const d = sel?.[0] === 'dev' && net.devices[sel[1]]; if (d?.kind !== 'ap') return []; const p = pos(d), w = 108;
    return BAND_IDS.filter(b => d.radios[b].on).map(b => {
      const m = reach(d, b), rx = m / FLOOR.w * W(), ry = m / FLOOR.h * H(); let t = '';
      for (let k = 0; k < 48 && !t; k++) { const a = -Math.PI / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 24, x = p.x + rx * Math.cos(a), y = p.y + ry * Math.sin(a); if (x < w / 2 + 2 || x > W() - w / 2 - 2 || y < 11 || y > H() - 11 || hits(x - w / 2, y - 9, w, 18)) continue; taken.push([x - w / 2, y - 9, w, 18]); t = `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="4"/><text x="${x}" y="${y + 4.5}">${BANDS[b].t}: strong</text>`; }
      return [`<g class="nl-ring" data-fit="ok"><ellipse cx="${p.x}" cy="${p.y}" rx="${rx}" ry="${ry}"/></g>`, `<g class="nl-ring">${t}</g>`];
    });
  };
  function draw() {
    NW = W() < 420 ? 92 : 104; NH = H() < (W() < 420 ? 430 : 340) ? 46 : 74; /* four rows of narrow devices need more height before the high ones fit */ map.style.setProperty('--nw', NW + 'px'); map.classList.toggle('low', NH < 74);
    svg.setAttribute('width', W()); svg.setAttribute('height', H()); svg.setAttribute('viewBox', `0 0 ${W()} ${H()}`);
    const P = {}, short = W() < 620; for (const [k, d] of Object.entries(net.devices)) P[k] = pos(d);
    const taken = Object.values(P).map(p => [p.x - NW / 2, p.y - NH / 2, NW, NH]), hits = (x, y, w, h) => taken.some(t => x < t[0] + t[2] + 3 && x + w + 3 > t[0] && y < t[1] + t[3] + 2 && y + h + 2 > t[1]);
    let lines = '', tags = '';
    const pairs = {}, ends = []; // two cables between the same devices lie side by side
    for (const l of net.links) {
      const key = [l.a[0], l.b[0]].sort().join(), n = (pairs[key] = (pairs[key] ?? -1) + 1), off = n ? Math.ceil(n / 2) * (n % 2 ? 14 : -14) : 0;
      const A = { ...P[l.a[0]] }, B = { ...P[l.b[0]] }, len = Math.hypot(B.x - A.x, B.y - A.y) || 1, ox = -(B.y - A.y) / len * off, oy = (B.x - A.x) / len * off; A.x += ox; B.x += ox; A.y += oy; B.y += oy;
      ends.push([l, A, B, len]); for (const e of [edge(A, B, 5), edge(B, A, 5)]) taken.push([e.x - 5, e.y - 5, 10, 10]);
      if (l.air) { const w = sim.air(l.a[0]), a = edge(A, B), b = edge(B, A); lines += `<g class="nl-c air ${quality(w)[0]}${l.id === cable ? ' on' : ''}" data-c="${l.id}" tabindex="0" role="button" aria-label="Wi-Fi of ${l.a[0]} to ${l.b[0]}, ${w.rssi} dBm"><path class="hit" d="M${a.x} ${a.y}L${b.x} ${b.y}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/></g>`; continue; }
      const a = edge(A, B), b = edge(B, A), up = sim.linkUp(l), name = `${l.a[0]} to ${l.b[0]}`;
      lines += `<g class="nl-c${l.id === cable ? ' on' : ''}${up ? '' : ' down'}" data-c="${l.id}" tabindex="0" role="button" aria-label="Cable ${name}${up ? '' : ', down'}"><path class="hit" d="M${a.x} ${a.y}L${b.x} ${b.y}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>${[[l.a, A, B], [l.b, B, A]].map(([[k, p], X, Y]) => { const e = edge(X, Y, 5), blk = up && net.devices[k].ports && / BLK/.test(sim.spanning(k).role(p)); return `<circle class="${blk ? 'blk' : up ? 'up' : 'dn'}" cx="${e.x}" cy="${e.y}" r="4.5"/>`; }).join('')}</g>`;
    }
    for (const [l, A, B, len] of ends) {
      if (l.air) { // the signal stands on its line, near the middle
        const w = sim.air(l.a[0]), t = w.by.length && w.sinr < 20 ? 'disturbed' : `${w.rssi} dBm`.replace('-', '−'), n = t.length * 7.3 + 8; for (let d = len / 2, k = 0; k < 40; k++) { const q = (d + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 3) / len, x = A.x + (B.x - A.x) * q, y = A.y + (B.y - A.y) * q; if (q < .1 || q > .9 || hits(x - n / 2, y - 9, n, 18)) continue; taken.push([x - n / 2, y - 9, n, 18]); tags += `<g class="nl-p ${quality(w)[0]}"><rect x="${x - n / 2}" y="${y - 9}" width="${n}" height="18" rx="4"/><text x="${x}" y="${y + 4.5}">${t}</text></g>`; break; }
        continue;
      }
      for (const [[k, p], X, Y] of [[l.a, A, B], [l.b, B, A]]) {
        if (net.devices[k].nics || ['inet', 'ap'].includes(net.devices[k].kind)) continue;
        const t = short ? p.replace('Gi', '') : p, w = t.length * 7.3 + 8; // a port's name slides along its cable until it has room
        for (let d = 20; d < len / 2; d += 2) { const e = edge(X, Y, d), x = e.x - w / 2, y = e.y - 9; if (x < 2 || x + w > W() - 2 || hits(x, y, w, 18)) continue; taken.push([x, y, w, 18]); tags += `<g class="nl-p"><rect x="${x}" y="${y}" width="${w}" height="18" rx="4"/><text x="${e.x}" y="${e.y + 4.5}">${t}</text></g>`; break; }
      }
    }
    const R = rings(hits, taken); svg.innerHTML = R.map(r => r[0]).join('') + lines + tags + R.map(r => r[1]).join('');
    map.querySelectorAll('.nl-d').forEach(x => { if (!net.devices[x.dataset.d]) x.remove(); });
    for (const [k, d] of Object.entries(net.devices)) {
      let n = map.querySelector(`.nl-d[data-d="${k}"]`); if (!n) { n = document.createElement('button'); n.dataset.d = k; map.append(n); }
      n.className = `nl-d${sel?.[0] === 'dev' && sel[1] === k ? ' on' : ''}${from === k ? ' from' : ''}`; n.style.left = P[k].x - NW / 2 + 'px'; n.style.top = P[k].y - NH / 2 + 'px';
      const h = `${icon(kindOf(d))}<b>${esc(k)}</b><span>${esc(face(d))}</span>`; if (n.innerHTML !== h && n.h !== h) { n.innerHTML = n.h = h; n.setAttribute('aria-label', `${KINDS[kindOf(d)].name} ${k}, ${face(d)}`); }
    }
    map.classList.toggle('wire', mode === 'cable'); let e = map.querySelector('.nl-none'); const none = !Object.keys(net.devices).length;
    if (none && !e) map.insertAdjacentHTML('beforeend', '<p class="nl-none">Add a device to start. Drag it where you want it.</p>'); else if (!none && e) e.remove();
    const c = $('[data-a=cable]'); c.setAttribute('aria-pressed', mode === 'cable'); c.classList.toggle('pri', mode === 'cable'); $('[data-a=remove]').disabled = !sel; v.querySelectorAll('[data-add]').forEach(b => { b.disabled = Object.keys(net.devices).length >= MAX || !!net.devices[KINDS[b.dataset.add].only]; });
  }
  const say = (html, act) => { $('.nl-say').innerHTML = `<span>${html}</span>${act ? `<button class="btn sm" data-a="${act[0]}">${act[1]}</button>` : ''}`; };
  const idle = () => say(mode === 'cable' ? (from ? `Now tap the device at the other end of the cable from ${from}.` : 'Tap the first device, then the second.') : Object.keys(net.devices).length ? 'Tap a device to open it, or a cable to see its packets.' : 'Add a device, or open a ready-made one under Networks.');

  // ---------- changes ----------
  const before = what => { undo = { net: JSON.stringify(net), cable, what }; };
  function changed(text, act) { const woke = sim.settle(); if (!net.links.some(l => l.id === cable)) { cable = net.links[0]?.id || null; packets(); } draw(); panel(); keep(); if (text) say(text + (woke.length ? ` ${woke.join(' and ')} asked for an address.` : ''), act); play(); }
  function full(on = !two.classList.contains('wide')) { const b = $('[data-a=wide]'); two.classList.toggle('wide', on); b.textContent = on ? 'Show drawing' : 'Full width'; b.setAttribute('aria-pressed', on); if (!on) draw(); }
  function add(kind, x, y) {
    if (two.classList.contains('wide')) full(false); // a device needs its place in the drawing
    if (Object.keys(net.devices).length >= MAX || net.devices[KINDS[kind].only]) return;
    if (x === undefined) { // the first free spot
      const used = Object.values(net.devices).map(pos), dots = [...v.querySelectorAll('.nl-c circle')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy')]), at = [], room = ([a, b]) => { const p = pos({ x: a, y: b }); return 4 * Math.min(1, ...used.map(u => Math.max(Math.abs(u.x - p.x) / (NW + 10), Math.abs(u.y - p.y) / (NH + 14)))) + Math.min(1, ...dots.map(([cx, cy]) => Math.max(Math.abs(cx - p.x) / (NW / 2 + 8), Math.abs(cy - p.y) / (NH / 2 + 8)))); }; // 5: clear of every box and every port, and boxes matter more
      for (const fy of [.5, .86, .11]) for (const fx of [.5, .25, .75, .1, .9]) at.push([fx, fy]); for (const a of [0, 1, .5, .25, .75, .1, .9, .4, .6]) for (let b = 0; b <= 1; b += .02) at.push([a, b]); // the sides first, so the middle stays open
      [x, y] = at.reduce((best, c) => (room(c) > room(best) ? c : best));
    }
    const k = addDevice(net, kind, x, y); sel = ['dev', k]; tab = 'console'; undo = null; if (mode) from = null;
    changed(`${k} is added. ${kind === 'router' ? 'Its interfaces are shut down until you turn them on.' : kind === 'firewall' ? 'Without rules, it lets nothing through.' : kind === 'internet' ? 'Press Cable to connect it to a router or a firewall.' : kind === 'laptop' ? sim.air(k)?.ap ? 'It found the Wi-Fi.' : 'It looks for an access point with its Wi-Fi.' : 'Press Cable to connect it.'}`);
  }
  function wire(k) {
    if (!freePort(net, k)) return say(net.devices[k].wifi ? `${k} has no cable. It connects over Wi-Fi.` : `${k} has no free port.`);
    if (!from) { from = k; draw(); return idle(); }
    if (from === k) { from = null; draw(); return idle(); }
    const l = connect(net, from, k); from = null; mode = null; if (!l) return draw();
    cable = l.id; sel = ['cable', l.id]; packets(); const up = sim.linkUp(l);
    changed(`${l.a[0]} ${portName(net.devices[l.a[0]], l.a[1])} is connected to ${l.b[0]} ${portName(net.devices[l.b[0]], l.b[1])}.${up ? '' : ' The link stays down, because an interface of a router is shut down.'}`);
  }
  function remove() {
    if (!sel) return; before(sel[1]); const [what, id] = sel; let t;
    if (what === 'dev') { removeDevice(net, id); delete lab.shells[id]; delete lab.screens[id]; delete lab.hist[id]; t = `${id} is removed.`; } else { const l = net.links.find(x => x.id === id); if (l.air) { undo = null; return say('This is a Wi-Fi connection. Change it in the settings of the laptop.'); } net.links = net.links.filter(x => x !== l); t = `The cable between ${l.a[0]} and ${l.b[0]} is removed.`; }
    sel = null; if (!net.links.some(l => l.id === cable)) cable = net.links[0]?.id || null; changed(t, ['undo', 'Undo']); packets();
  }
  const look = id => { cable = id; draw(); packets(); keep(); tick(); };
  function pickDev(k) { if (mode === 'cable') return wire(k); if (tab === 'pk' || tab === 'plan' || !(sel?.[0] === 'dev' && sel[1] === k)) { if (tab === 'pk') tab = 'console'; if (tab === 'plan') tab = 'set'; /* the next step of an addressing lab */ sel = ['dev', k]; draw(); panel(); } idle(); }
  function pickCable(id) { sel = ['cable', id]; tab = 'pk'; look(id); panel(); const l = net.links.find(x => x.id === id); say(`The packet list shows the cable between ${l.a[0]} and ${l.b[0]}.`); }

  // ---------- pointer and keys ----------
  let drag = null;
  map.addEventListener('pointerdown', e => { const n = e.target.closest('.nl-d'); if (!n || e.button) return; drag = { n, d: net.devices[n.dataset.d], x: e.clientX, y: e.clientY, at: pos(net.devices[n.dataset.d]), moved: false }; n.setPointerCapture(e.pointerId); });
  map.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; drag.d.x = (drag.at.x + dx) / W(); drag.d.y = (drag.at.y + dy) / H(); if (drag.d.wifi || drag.d.kind === 'ap') sim.radio(); draw(); });
  const drop = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved) return; const p = pos(d.d); d.d.x = p.x / W(); d.d.y = p.y / H(); d.n.skip = true; setTimeout(() => { d.n.skip = false; }, 0); if (d.d.wifi || d.d.kind === 'ap') { const k = d.d.wifi && d.d.label; changed(); const a = k && sim.air(k); if (a) say(a.ap ? `${k} gets ${a.rssi} dBm from ${a.ap} here.` : `${k} is on no Wi-Fi here: ${esc(a.why)}.`); } else keep(); };
  map.addEventListener('pointerup', drop); map.addEventListener('pointercancel', drop);
  map.addEventListener('click', e => { const n = e.target.closest('.nl-d'), c = e.target.closest('[data-c]'); if (n) { if (!n.skip) pickDev(n.dataset.d); } else if (c && mode !== 'cable') pickCable(c.dataset.c); });
  map.addEventListener('keydown', e => {
    const n = e.target.closest('.nl-d'), c = e.target.closest('[data-c]'), m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (n && m) { e.preventDefault(); const d = net.devices[n.dataset.d], p = pos(d); d.x = (p.x + m[0] * 12) / W(); d.y = (p.y + m[1] * 12) / H(); if (d.wifi || d.kind === 'ap') changed(); else { draw(); keep(); } }
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickCable(c.dataset.c); svg.querySelector(`[data-c="${c.dataset.c}"]`).focus(); }
    if (e.key === 'Delete' && (n || c)) { sel = n ? ['dev', n.dataset.d] : ['cable', c.dataset.c]; remove(); }
  });
  // A device can also be dragged from its button onto the drawing.
  v.querySelectorAll('[data-add]').forEach(b => {
    let g = null, ghost = null; const end = () => { ghost?.remove(); ghost = null; g = null; };
    b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { g = { x: e.clientX, y: e.clientY }; b.setPointerCapture(e.pointerId); } });
    b.addEventListener('pointermove', e => { if (!g || (!ghost && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 8)) return; if (!ghost) { ghost = document.createElement('div'); ghost.className = 'nl-ghost'; ghost.innerHTML = icon(b.dataset.add); document.body.append(ghost); } ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; });
    b.addEventListener('pointerup', e => { const was = ghost, r = map.getBoundingClientRect(); end(); if (!was) return; b.skip = true; setTimeout(() => { b.skip = false; }, 0); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) add(b.dataset.add, (e.clientX - r.left) / W(), (e.clientY - r.top) / H()); });
    b.addEventListener('pointercancel', end);
    b.onclick = () => { if (!b.skip) add(b.dataset.add); };
  });
  $('.nl-net').addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'cable') { mode = mode ? null : 'cable'; from = null; draw(); idle(); }
    if (a === 'remove') remove();
    if (a === 'undo' && undo) { const u = undo; undo = null; const n = JSON.parse(u.net); n.cable = u.cable; stopDots(); open(n); say(`${u.what} is back.`); }
    if (a === 'wide') full();
    if (a === 'why') { const seen = new Set(), t = why().filter(d => !seen.has(d.dev + d.why) && seen.add(d.dev + d.why)).slice(0, 5); $('.nl-say').innerHTML = `<span>Where it stopped, and why:</span><ol>${t.map(d => `<li><b>${esc(d.dev)}</b>: ${esc(d.why)}.</li>`).join('')}</ol>`; }
  });
  const why = () => sim.drops.slice(dropsAt);
  /* Puts another network in place of this one. */
  function load(make, text) { if (mission) leave(); before('Your network'); stopDots(); tab = 'console'; open(make()); say(text, ['undo', 'Undo']); }

  // ---------- the panel of a device or a cable ----------
  const cmds = d => { if (d.wifi) { const to = Object.values(net.devices).find(x => x.svc)?.label.toLowerCase(); return ['ipconfig', 'netsh wlan show interfaces', 'netsh wlan show networks mode=bssid', ...(to ? [`ping ${to}`, `curl http://${to}`] : []), ...(net.devices.Internet ? ['curl http://www.example.com'] : []), 'ipconfig /renew']; } const srv = Object.values(net.devices).find(x => x.svc && x !== d), pc = Object.values(net.devices).find(x => x.kind === 'win' && x !== d), to = (srv || pc)?.label.toLowerCase(), www = net.devices.Internet; return {
    pc: ['ipconfig /all', ...(to ? [`ping ${to}`, `tracert ${to}`] : []), ...(srv ? [`curl http://${to}`] : []), ...(www ? ['curl http://www.example.com', 'tracert www.example.com'] : ['arp -a']), 'ipconfig /renew'], server: ['ip a', 'ip route', ...(pc ? [`ping -c 2 ${pc.label.toLowerCase()}`] : []), 'ss -tulpn'],
    firewall: ['show firewall policy', 'get router info routing-table all', 'get system session list', ...(www ? ['execute ping 8.8.8.8'] : [])], switch: ['enable', 'show vlan brief', 'show interfaces status', 'show mac address-table', 'show interfaces trunk'], router: ['enable', 'show ip interface brief', 'show ip route', 'show arp', ...(Object.values(d.ifs || {}).some(i => i.nat) ? ['show ip nat translations'] : []), ...(Object.keys(d.acls || {}).length ? ['show ip access-lists'] : [])] }[kindOf(d)]; };
  function panel() {
    if (sel?.[0] === 'dev') who = sel[1]; if (!net.devices[who]) who = Object.keys(net.devices)[0] || null;
    const d = net.devices[who], link = sel?.[0] === 'cable' && net.links.find(l => l.id === sel[1]), inet = d?.kind === 'inet', mute = inet || d?.kind === 'ap' /* no console */, at = tab === 'plan' ? (mission?.plan ? 'plan' : 'console') : tab === 'console' && mute ? 'set' : tab;
    v.querySelectorAll('.nl-side [data-t]').forEach(b => { const on = b.dataset.t === at; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (b.dataset.t === 'console') b.disabled = mute || !d; if (b.dataset.t === 'plan') b.hidden = !mission?.plan; if (b.dataset.t === 'set') b.textContent = link ? 'Cable' : d && !d.nics && !d.policies && !mute ? 'Ports' : 'Settings'; });
    const t = $('.nl-t>span'), K = d && KINDS[kindOf(d)]; t.innerHTML = at === 'pk' ? '' : at === 'set' && link ? cableState(link) : inet ? '<b>Internet</b>' : at === 'set' && d ? `<b>${esc(d.label)}</b>` : '';
    dev.hidden = at === 'pk'; $('.nl-pk').hidden = at !== 'pk'; if (at === 'pk') return pa.shown(); if (at === 'plan') return planPanel(dev, { net, mission, changed });
    if (at === 'set' && link) return cablePanel(link); if (!d) { dev.innerHTML = '<p class="nl-no">A device that you add opens here.</p>'; return; }
    if (inet) return provider(d);
    dev.innerHTML = '<div class="nl-x"></div>'; const x = dev.firstChild;
    if (at === 'console') return mountConsole(x, { lab, devices: [d.label], names: { [d.label]: `${esc(d.label)} · ${K.os}` }, screens: lab.screens, hist: lab.hist, cmds: cmds(d), fast: calm(), onRun: () => { const woke = sim.settle(); draw(); keep(); if (woke.length) play(); } });
    if (d.policies) return fwPanel(x, { d, sim, where, changed }); if (d.wifi || d.kind === 'ap') return wifiPanel(x, { d, sim, net, hostForm, changed });
    if (!d.nics) return ports(x, d);
    hostForm(x, d);
  }
  const show = t => { if (t === 'console' && sel?.[0] === 'cable' && net.devices[who]) { sel = ['dev', who]; draw(); } tab = t; panel(); };
  $('.nl-side .seg').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); });
  /* The internet has no console: this says what the provider gives, what can be reached, and how to connect a router to it. */
  function provider(d) {
    const used = Array.from({ length: LINES }, (_, n) => n + 1), me = net.links.find(l => l.a[0] === d.label || l.b[0] === d.label), [far, line] = !me ? [] : me.a[0] === d.label ? [me.b, me.a[1]] : [me.a, me.b[1]];
    const q = lineOf(line ? +line.split(' ')[1] : 1), r = far && net.devices[far[0]].ifs ? far[1].toLowerCase() : 'gi0/1';
    const row = (c, k) => `<tr>${c.map((t, i) => `<td data-k="${k[i]}">${esc(t)}</td>`).join('')}</tr>`, K1 = ['Line', 'Goes to', 'Your router\'s address', 'Gateway'], K2 = ['Name', 'Address', 'Kind'];
    const table = (k, rows) => `<table class="t"><thead><tr>${k.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(c => row(c, k)).join('')}</tbody></table>`;
    dev.innerHTML = `<div class="nl-x"><div class="nl-g nl-in"><div><h4>What your provider gives you</h4><p>Each line has 8 public addresses, mask 255.255.255.248. A PC on a line gets one of them by itself.</p>${table(K1, used.map(n => [`Line ${n}`, where(d.label, `Line ${n}`) || 'free', lineOf(n).you, lineOf(n).gw]))}
<h4>What you can reach</h4>${table(K2, Object.entries(SITES).filter(([ip]) => ip !== TRANSIT).map(([ip, s]) => [s.name, ip, s.http ? 'Web page' : 'DNS server']))}</div>
<div class="nl-how"><h4>Connect a router or a firewall</h4><ul><li><b>A public address</b> on the interface to the internet.</li><li><b>A default route</b> to the provider, for everything it does not know.</li><li><b>NAT</b>, because private addresses get no answer from the internet.</li></ul><pre>enable
configure terminal
interface ${r}
ip address ${q.you} 255.255.255.248
ip nat outside
no shutdown
interface gi0/0.10
ip nat inside
exit
ip route 0.0.0.0 0.0.0.0 ${q.gw}
access-list 1 permit 192.168.0.0 0.0.255.255
ip nat inside source list 1 interface ${r} overload
end</pre><p>In the small office, gi0/0.10 is the users. Mark gi0/0.20, the server, as inside too: it looks up names for everybody. On a firewall, do the same under Settings, and add a rule with NAT.</p></div></div></div>`;
  }
  const where = (k, p) => { const l = linkAt(net, k, p); if (!l) return ''; const o = l.a[0] === k && l.a[1] === p ? l.b : l.a; return `${o[0]}${net.devices[o[0]].nics ? '' : ' ' + o[1]}`; };
  function ports(x, d) {
    const light = (on, t) => `<span class="nl-u${on ? ' up' : ''}">${t}</span>`;
    const r = d.ports ? Object.entries(d.ports).map(([p, c]) => [p, where(d.label, p) || 'free', c.mode === 'trunk' ? `Trunk, VLANs ${c.allowed.length > 50 ? 'all' : c.allowed.join(', ')}` : `Access, VLAN ${c.vlan}`, c.shut ? light(0, 'Shut down') : sim.portUp(d.label, p) ? (/ BLK/.test(sim.spanning(d.label).role(p)) ? light(0, 'Blocked by spanning tree') : light(1, 'Up')) : light(0, 'Down')])
      : Object.entries(d.ifs).map(([p, c]) => [p, c.parent ? `VLAN ${c.dot1q || 'not set'}` : where(d.label, p) || 'free', c.ip ? `${c.ip}/${c.prefix}` : 'No address', c.shut ? light(0, 'Shut down') : sim.portUp(d.label, c.parent || p) ? light(1, 'Up') : light(0, 'Down')]);
    const how = d.ports ? ['enable', 'configure terminal', 'vlan 10', 'interface gi1/0/3', 'switchport access vlan 10', 'end'] : ['enable', 'configure terminal', 'interface gi0/1', 'ip address 10.0.30.1 255.255.255.0', 'no shutdown', 'end'];
    x.innerHTML = `<div class="nl-g"><div class="nl-pt"><table class="t"><thead><tr><th>${d.ports ? 'Port' : 'Interface'}</th><th>Goes to</th><th>${d.ports ? 'Mode' : 'Address'}</th><th>State</th></tr></thead><tbody>${r.map(c => `<tr>${c.map((t, i) => `<td data-k="${['Port', 'Goes to', d.ports ? 'Mode' : 'Address', 'State'][i]}">${i === 3 ? t : esc(t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="nl-how"><h4>${d.ports ? 'Put a port in a VLAN' : 'Give an interface an address'}</h4><p>Ports are set in the console. For example:</p><pre>${how.join('\n')}</pre></div></div>`;
  }
  function hostForm(x, d) {
    const n = d.nics[0], s = d.svc, q = s?.pool, f = (k, l, val, ph = '') => `<label><span>${l}</span><input type="text" data-k="${k}" value="${esc(val || '')}" placeholder="${ph}" inputmode="decimal" autocomplete="off" spellcheck="false"></label>`;
    x.innerHTML = `<form class="nl-form" novalidate><fieldset><legend>Address</legend><div class="nl-r"><label><input type="radio" name="how" value="dhcp"${n.dhcp ? ' checked' : ''}> Get it from a DHCP server</label><label><input type="radio" name="how" value="static"${n.dhcp ? '' : ' checked'}> Set it by hand</label></div>
<div class="nl-i">${f('ip', 'IP address', n.ip, '192.168.10.50')}${f('mask', 'Subnet mask', n.ip ? mask2ip(n.prefix) : '', '255.255.255.0')}${f('gw', 'Default gateway', n.gw, '192.168.10.1')}${f('dns', 'DNS server', n.dns[0], '192.168.20.10')}</div></fieldset>
${s ? `<fieldset><legend>Services</legend><div class="nl-r">${[['web', 'Web server (port 80)'], ['dns', 'DNS server (port 53)'], ['dhcp', 'DHCP server (port 67)']].map(([k, t]) => `<label><input type="checkbox" data-s="${k}"${s[k] ? ' checked' : ''}> ${t}</label>`).join('')}</div>
<div class="nl-i" data-pool>${f('pgw', 'For the network with gateway', q?.gw, '192.168.10.1')}${f('pmask', 'Subnet mask', q ? mask2ip(q.prefix) : '', '255.255.255.0')}${f('pdns', 'DNS server to hand out', q?.dns, '192.168.20.10')}</div></fieldset>` : ''}
<div class="nl-go"><button class="btn pri">Apply</button><span role="status"></span></div></form>`;
    const form = x.querySelector('form'), el = k => form.querySelector(`[data-k="${k}"]`), val = k => el(k)?.value.trim() || '', out = form.querySelector('.nl-go span');
    const set = () => { const auto = form.how.value === 'dhcp'; ['ip', 'mask', 'gw', 'dns'].forEach(k => { el(k).disabled = auto; }); const p = form.querySelector('[data-pool]'); if (p) p.hidden = !form.querySelector('[data-s=dhcp]').checked; }; form.onchange = set; set();
    form.onsubmit = e => {
      e.preventDefault(); form.querySelectorAll('.bad').forEach(b => b.classList.remove('bad'));
      const no = (k, t) => { el(k).classList.add('bad'); el(k).focus(); out.className = 'bad'; out.textContent = t; }, mask = m => isIp(m) && mask2ip(ip2prefix(m)) === m && ip2prefix(m) > 0, pool = s && form.querySelector('[data-s=dhcp]').checked;
      if (form.how.value === 'static') {
        if (!isIp(val('ip'))) return no('ip', 'The IP address needs four numbers from 0 to 255.'); if (!mask(val('mask'))) return no('mask', 'This is not a subnet mask. A common one is 255.255.255.0.');
        if (val('gw') && !isIp(val('gw'))) return no('gw', 'The gateway is not an address.'); if (val('dns') && !isIp(val('dns'))) return no('dns', 'The DNS server is not an address.');
      }
      if (pool) { if (!isIp(val('pgw'))) return no('pgw', 'The DHCP server needs the gateway of the network it serves.'); if (!mask(val('pmask'))) return no('pmask', 'This is not a subnet mask.'); if (ip2prefix(val('pmask')) < 16 || ip2prefix(val('pmask')) > 29) return no('pmask', 'The mask can be 255.255.0.0 to 255.255.255.248.'); if (val('pdns') && !isIp(val('pdns'))) return no('pdns', 'The DNS server is not an address.'); }
      if (s) { ['web', 'dns', 'dhcp'].forEach(k => { s[k] = form.querySelector(`[data-s=${k}]`).checked; }); if (pool) s.pool = poolFor(val('pgw'), ip2prefix(val('pmask')), val('pdns')); services(d); }
      let text = 'Applied.';
      if (form.how.value === 'static') { Object.assign(n, { dhcp: false, ip: val('ip'), prefix: ip2prefix(val('mask')), gw: val('gw') || null, dns: val('dns') ? [val('dns')] : [], lease: null }); if (n.gw && !inNet(n.gw, n.ip, n.prefix)) text = 'Applied. The gateway is outside the network of this address, so it can\'t be used.'; } else {
        if (!n.dhcp) Object.assign(n, { dhcp: true, dnsStatic: false, ip: null, prefix: 0, gw: null, dns: [], lease: null }); const r = sim.dhcp(d.label, n.name); text = r.ok ? `Applied. The server gave it ${r.ip}.` : r.err === 'media' ? 'Applied. It asks for an address when its cable works.' : 'Applied, but no DHCP server answered.'; }
      changed(); const o = dev.querySelector('.nl-go span'); if (o) { o.className = ''; o.textContent = text; }
    };
  }
  function cablePanel(l) {
    if (l.air) { dev.innerHTML = '<p class="nl-no"></p>'; const a = sim.air(l.a[0]); dev.firstChild.innerHTML = `${esc(l.a[0])} is on <b>${esc(a.ssid)}</b>, channel ${a.ch} (${BANDS[a.band].t}), with ${a.rssi} dBm. Its settings are in ${esc(l.a[0])} and ${esc(l.b[0])}.`; return; }
    const end = ([k, p], i) => `<label><span>${esc(k)}</span>${net.devices[k].nics ? `<output>${esc(portName(net.devices[k], p))}</output>` : `<select data-e="${i}" aria-label="Port of ${esc(k)}">${portsOf(net.devices[k]).filter(x => x === p || !linkAt(net, k, x)).map(x => `<option${x === p ? ' selected' : ''}>${x}</option>`).join('')}</select>`}</label>`;
    dev.innerHTML = `<div class="nl-x"><div class="nl-i nl-ends">${end(l.a, 0)}${end(l.b, 1)}</div></div>`;
    dev.querySelectorAll('select').forEach(s => { s.onchange = () => { const e = [l.a, l.b][+s.dataset.e], h = [l.a, l.b].map(x => net.devices[x[0]].nics?.[0]).filter(Boolean); e[1] = s.value; h.forEach(n => { n.disconnected = true; }); changed(`The cable is now in ${e[0]} ${e[1]}.`); }; });
  }

  const cableState = l => `<b>${esc(l.a[0])} to ${esc(l.b[0])}</b><span class="nl-u${sim.linkUp(l) ? ' up' : ''}">${sim.linkUp(l) ? 'Up' : 'Down'}</span>`;

  // ---------- packets ----------
  const byId = () => Object.fromEntries(Object.keys(net.devices).flatMap(k => sim.ifs(k).map(i => [i.mac, k])));
  const pa = mountAnalyzer($('.nl-pk'), {
    title: 'Packets', file: 'netlab.pcap', get epoch() { return sim.epoch; }, empty: 'Nothing has crossed this cable yet. Type a ping in the console of a PC.',
    head: '<select aria-label="Cable"></select>',
    clear: () => { stopDots(); sim.clear(); dropsAt = told = 0; packets(); }, goTo: (id, no) => { look(id); pa.choose(no); }, onFilter: () => tick(),
    path(no) {
      const end = (p, w) => { const ip = p.f[`ip.${w}`]?.[0], n = p.f[`tcp.${w}port`]?.[0] ?? p.f[`udp.${w}port`]?.[0]; return ip && (n === undefined ? ip : `${ip}:${n}`); };
      const f = sim.frames.find(x => x.no === no), who = byId(), nm = m => (who[m] ? `${who[m]} ${m.slice(-5)}` : m === 'ff:ff:ff:ff:ff:ff' ? 'Broadcast' : m);
      return sim.frames.filter(x => x.pid === f?.pid && x.no <= shown).map(x => { const p = dissect(x.bytes); return { cable: x.link, no: x.no, from: x.from, to: x.to, src: nm(p.f['eth.src'][0]), dst: nm(p.f['eth.dst'][0]), vlan: p.f['vlan.id']?.[0], ttl: p.f['ip.ttl']?.[0], sip: end(p, 'src'), dip: end(p, 'dst'), on: x.no === no }; });
    },
  });
  $('.nl-pk select').onchange = e => look(e.target.value);
  function packets() {
    const s = $('.nl-pk select'); s.innerHTML = net.links.map(l => `<option value="${l.id}"${l.id === cable ? ' selected' : ''}>${esc(l.a[0])} to ${esc(l.b[0])}${l.air ? ' (Wi-Fi)' : ''}</option>`).join('') || '<option>No cable yet</option>'; s.disabled = !net.links.length;
    const here = sim.frames.filter(f => f.link === cable && f.no <= shown); pa.set(here); $('.nl-t [data-t=pk] i').textContent = here.length || '';
  }

  /* New frames cross the drawing as dots, and each is listed when it arrives. Frames that travel at the same time move together. */
  let run = 0;
  function stopDots() { run++; map.querySelectorAll('.nl-dot').forEach(x => x.remove()); shown = sim.frames.at(-1)?.no || shown; }
  async function play() {
    clearTimeout(busy); busy = null;
    const mine = ++run; map.querySelectorAll('.nl-dot').forEach(x => x.remove());
    const fresh = sim.frames.filter(f => f.no > shown); if (fresh.length) dropsAt = Math.max(0, sim.drops.findIndex(d => d.t >= fresh[0].t - .01)); else if (sim.drops.length > told) dropsAt = told; else return;
    told = sim.drops.length; if (!fresh.length) return result();
    const waves = []; for (const f of fresh) { const w = waves.at(-1); if (w && f.t - w[0].t < .00025 && !w.some(x => x.link === f.link && x.from === f.from)) w.push(f); else waves.push([f]); }
    if (!calm() && !document.hidden) {
      const ms = Math.max(50, Math.min(340, 5000 / waves.length));
      for (const w of waves.slice(0, 100)) {
        const as = w.map(f => {
          if (!net.devices[f.from] || !net.devices[f.to]) return null; const a = pos(net.devices[f.from]), b = pos(net.devices[f.to]), p = dissect(f.bytes), x = document.createElement('span');
          x.className = `nl-dot ${tint(p.proto)}`; x.textContent = p.proto; map.append(x); return x.animate([{ transform: `translate(${a.x}px,${a.y}px) translate(-50%,-50%)` }, { transform: `translate(${b.x}px,${b.y}px) translate(-50%,-50%)` }], { duration: ms, easing: 'ease-in-out', fill: 'both' }).finished.then(() => x.remove(), () => x.remove());
        });
        await Promise.all(as); if (mine !== run || !map.isConnected) return;
        shown = w.at(-1).no; if (w.some(f => f.link === cable)) packets();
      }
    }
    shown = sim.frames.at(-1)?.no || shown; packets(); draw(); result();
  }
  function result() { tick(); if (why().some(d => !d.mild)) mission ? say('A packet did not get through. Look at the cables one after the other to see how far it came.') : say('A packet did not get through.', ['why', 'Why did it stop?']); else if (/did not get|<ol>/.test($('.nl-say').innerHTML)) idle(); }

  // ---------- broken networks ----------
  const fix = $('.nl-fix'), fixed = id => !!store.get().labs[`netlab:f-${id}`];
  function fixDraw() {
    fix.dataset.seed = mission?.seed || ''; if (mission) fix.querySelector('[data-l=fix]').innerHTML = mission.ticket; steps();
  }
  const note = (k, h, t) => { const m = fix.querySelector('.kq-msg'); m.hidden = !h; m.className = `kq-msg ${k || ''}`; m.innerHTML = h ? `<b>${h}</b><span>${t}</span><button class="pa-x" data-f="shut" aria-label="Close" title="Close"></button>` : ''; m.scrollTop = 0; };
  const tip = (h, t) => (fix.querySelector('.kq-msg b')?.textContent === h ? note() : note('tip', h, t)); // a second press closes it
  /* Without a seed, a network that looks different from the last ones. */
  function begin(id, seed) {
    if (!seed) { let seen = []; try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch { } const mine = seen.filter(x => x[0] === id).map(x => x[1]); seed = newSeed(id, [...new Set([...mine.slice(0, 1), ...seen.slice(0, 1).map(x => x[1])])]); try { localStorage.setItem(SEEN, JSON.stringify([[id, seed.split('-')[0]], ...seen].slice(0, 40))); } catch { } }
    const { net: broken, ...m } = breakNet(id, seed); mission = m; undo = null; stopDots(); tab = m.plan ? 'plan' : broken.devices[m.at].wifi ? 'set' : 'console'; open(broken); fixDraw(); note(); idle();
  }
  function leave() { mission = null; undo = null; if (tab === 'plan') tab = 'console'; stopDots(); open(restore() || STARTS[0].make()); fixDraw(); note(); idle(); }
  function checkFix() {
    const r = tryNet(net, mission.tests), list = r.map(x => `${x.t}: <b>${x.ok ? 'yes' : 'no'}</b>`).join('<br>');
    if (r.every(x => x.ok)) { const id = `netlab:f-${mission.id}`; if (!fixed(mission.id)) store.set(s => { s.labs[id] = Date.now(); }); fixDraw(); return note('ok', mission.plan ? 'It works' : 'Fixed', `${mission.plan ? `${list}<br>` : ''}${mission.why} <br><b>On the exam:</b> ${mission.exam}<br>${mission.plan ? 'New network gives you another block and layout.' : 'New network gives you the same fault in a new layout.'}`); }
    const old = r.find(x => !x.ok && /^169\.254\./.test(net.devices[x.pc]?.nics[0].ip || ''));
    note('bad', mission.plan ? 'Not finished yet' : 'Not fixed yet', list + (old ? `<br>${old.pc} still has an address that it gave itself. After a repair, ask for a new one: <code>ipconfig /renew</code>.` : ''));
  }
  const repair = m => `<ol>${m.how.map(([k, ...c]) => `<li>${c[0].plan ? `On the <button class="fw-e" data-go="Plan">Plan</button> tab: fill in this table, and press Check and use this plan.<pre>${c[0].rows.map((r, i) => `${r.name}: ${cidr(c[0].plan[i].net, c[0].plan[i].prefix)}${r.link ? '' : `, router ${c[0].plan[i].gw}`}`).join('\n')}</pre>` : c[0].say ? `In the settings of <button class="fw-e" data-go="${k}">${k}</button>: ${c[0].say}, and press Apply.` : `In the console of <button class="fw-e" data-go="${k}" data-at="console">${k}</button>:<pre>${c.map(esc).join('\n')}</pre>`}</li>`).join('')}</ol>`;
  fix.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.f;
    if (b.dataset.go === 'Plan') return show('plan');
    if (b.dataset.go) { mode === 'cable' || pickDev(b.dataset.go); $(`.nl-side [data-t=${b.dataset.at || 'set'}]`).click(); return; } // the answer may lie over the device
    if (a === 'check') checkFix(); else if (a === 'again') begin(mission.id, mission.seed); else if (a === 'new') begin(mission.id); else if (a === 'leave') leave(); else if (a === 'shut') note(); else if (a === 'more') more(!fix.classList.contains('open'));
    else if (a === 'hint') tip('Where to look', mission.hint); else if (a === 'how') tip(mission.plan ? 'One way to do it' : 'One way to repair it', repair(mission));
  });

  // ---------- mini labs ----------
  const has = i => !!store.get().labs[`netlab:${i + 1}`], next = () => MINI.findIndex((_, i) => !has(i)); let mini = Math.max(0, next()), ended = next() < 0, step = 0;
  function tick() {
    const trunk = net.links.find(l => l.id === cable), from = (k, test) => sim.frames.some(f => f.from === k && f.no <= shown && test(dissect(f.bytes))), got = [
      () => from('SRV1', p => p.f['icmp.type']?.[0] === 0),
      () => trunk && [trunk.a[0], trunk.b[0]].sort().join() === 'R1,SW1' && tab === 'pk' && pa.packets.some(p => p.f['vlan.id'] && p.proto === 'ICMP'),
      () => /icmp/.test($('.pa-f input').value) && pa.packets.some(p => p.proto === 'ICMP'),
      () => Object.values(net.devices).some(d => d.kind === 'win' && d.label !== 'PC1' && d.label !== 'PC2' && d.nics[0].lease),
      () => from('Internet', p => p.proto === 'HTTP'),
      () => sim.drops.some(d => net.devices[d.dev]?.policies && /ping\), so the last rule|denies it \(.*ping/.test(d.why))];
    if (mission) return; if (has(mini) || ended || !got[mini]()) return; // one at a time: the one that the reader sees
    store.set(s => { s.labs[`netlab:${mini + 1}`] = Date.now(); }); steps(); clearTimeout(step);
    step = setTimeout(() => { const n = next(); if (n < 0) ended = true; else mini = n; steps(); tick(); }, calm() ? 0 : 1400); // time to see the check mark
  }
  const row = labRow($('.nl-labs'), [{ t: 'Learn the basics', labs: MINI.map((m, i) => ({ id: `m${i}`, t: m[0] })) }, ...GROUPS.map((t, k) => ({ t, labs: MISSIONS.slice(k * size, k * size + size) }))], {
    tabs: $('.nl-kinds'), done: id => (/^m\d$/.test(id) ? has(+id[1]) : fixed(id)),
    open(id) { popOpen(); if (!/^m\d$/.test(id)) return begin(id); clearTimeout(step); mini = +id[1]; ended = false; if (mission) leave(); else steps(); note(); tick(); },
  });
  function steps() {
    const at = mission ? 'fix' : ended ? 'end' : String(mini); row.show(mission?.id || `m${mini}`);
    v.querySelectorAll('.nl-ml p').forEach(p => p.classList.toggle('on', p.dataset.l === at)); $('.nl-fb').classList.toggle('on', !!mission); $('.nl-one').classList.toggle('on', !mission);
    $('[data-p=fit]').classList.toggle('no', ended || !!MINI[mini][3](net.devices)); more(false);
  }
  // On a phone the instruction shows two lines, and More lays the whole text over the network (netlab.css).
  function more(open) {
    const b = $('.nl-more'), p = $('.nl-ml p.on'); if (!b) return; /* the page was left */ fix.classList.toggle('open', !!open); b.setAttribute('aria-expanded', !!open); b.textContent = open ? 'Less' : 'More';
    v.querySelectorAll('.nl-ml p').forEach(x => (open && x === p ? x.setAttribute('data-layer', 1) : x.removeAttribute('data-layer'))); // tells tools/fit.js that it lies over its neighbours
    const cut = !open && !!p && p.scrollHeight > p.clientHeight + 1; b.classList.toggle('no', !open && !cut);
    v.querySelectorAll('.nl-ml p').forEach(x => (cut && x === p ? x.setAttribute('data-fit', 'ok') : x.removeAttribute('data-fit'))); // cut on purpose: More shows the rest
  }
  new ResizeObserver(() => more(false)).observe($('.nl-ml'));

  // ---------- the lists that open over the page ----------
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE)) || []; } catch { return []; } }, put = l => { try { localStorage.setItem(MINE, JSON.stringify(l)); return true; } catch { return false; } };
  const mineDraw = () => { const l = mine(); $('.nl-mine').innerHTML = l.map((m, i) => `<div><button data-own="${i}"><b>${esc(m.name)}</b><span>${Object.keys(m.net.devices).length} devices</span></button><button class="pa-x" data-del="${i}" aria-label="Delete ${esc(m.name)}" title="Delete">×</button></div>`).join('') || '<p>Nothing saved yet. Saved networks stay in this browser.</p>'; };
  const popOpen = which => { v.querySelectorAll('.nl-pop').forEach(p => { const on = p.dataset.for === which; p.hidden = !on; $(`[data-p=${p.dataset.for}]`).setAttribute('aria-expanded', on); }); if (which === 'nets') mineDraw(); };
  v.querySelector('.nl-pg').addEventListener('click', e => {
    const b = e.target.closest('button'), d = b?.dataset || {}, pop = e.target.closest('.nl-pop');
    if (d.p === 'fit') { const s = STARTS.find(x => x.id === MINI[mini][2]); load(s.make, `${s.t} is open.`); steps(); }
    if (d.s) { popOpen(); const s = STARTS.find(x => x.id === d.s); load(s ? s.make : () => randomNet(), s ? `${s.t} is open.` : 'A random network is open. Tap its devices to see how it is set up.'); steps(); }
    else if (d.own) { popOpen(); const m = mine()[d.own]; load(() => structuredClone(m.net), `${esc(m.name)} is open.`); steps(); }
    else if (d.del) { put(mine().filter((_, i) => i !== +d.del)); mineDraw(); pop.focus({ preventScroll: true }); }
    else if (d.p === 'nets' || d.p === 'about') popOpen($(`[data-for=${d.p}]`).hidden ? d.p : undefined); else if (!pop && e.target.isConnected) popOpen();
  });
  $('.nl-save').onsubmit = e => { e.preventDefault(); const i = $('.nl-save input'), name = i.value.trim(); if (!name) return i.focus(); const ok = put([{ name, net: JSON.parse(JSON.stringify({ ...net, cable })) }, ...mine().filter(m => m.name !== name)].slice(0, 20)); i.value = ''; mineDraw(); if (!ok) $('.nl-mine').innerHTML = '<p>This browser has no room left to save it.</p>'; };
  $('.nl-top').addEventListener('keydown', e => { const p = v.querySelector('.nl-pop:not([hidden])'); if (e.key === 'Escape' && p) { popOpen(); $(`[data-p=${p.dataset.for}]`).focus(); } });

  // ---------- the line between the drawing and the panel ----------
  const grip = $('.nl-grip'), two = $('.nl-two'), split = (n, save) => { n = Math.round(Math.max(20, Math.min(75, n)) * 10) / 10; two.style.setProperty('--split', n + '%'); grip.setAttribute('aria-valuenow', Math.round(n)); if (save) try { localStorage.setItem(SPLIT, n); } catch { } return n; };
  let wide = 43; try { wide = +localStorage.getItem(SPLIT) || 43; } catch { } split(wide);
  grip.onpointerdown = e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.classList.add('on'); };
  grip.onpointermove = e => { if (!grip.classList.contains('on')) return; const r = two.getBoundingClientRect(); wide = split((e.clientX - r.left) / r.width * 100); };
  grip.onpointerup = grip.onpointercancel = () => { grip.classList.remove('on'); split(wide, true); }; grip.ondblclick = () => { wide = split(43, true); };
  grip.onkeydown = e => { const m = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (m) { e.preventDefault(); wide = split(wide + m, true); } };

  new ResizeObserver(() => { if (map.isConnected && net) draw(); }).observe(map); halfTabs(v);
  mission = saved?.mission || null; if (saved) open(saved.net, saved); else open(restore() || STARTS[0].make());
  fixDraw(); idle(); tick();
}
