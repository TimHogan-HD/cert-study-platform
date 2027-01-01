// More data-driven components (checkpoint 3): message ladders, route selection,
// Wi-Fi channel maps, rack elevations, and a disaster-recovery timeline.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fig = (title, extra = '') => `<div class="fig"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;
const mono = 'font-family="Geist Mono,monospace"';
const halo = 'style="paint-order:stroke;stroke:var(--panel);stroke-width:5px"';

// Ladder: a message sequence between 2 to 4 lanes, one step at a time.
// d = { title, lanes:[names], scen:[{ name, lanes?, steps:[{ a, b, l, s, t }] }] }  (a, b = lane index)
export function ladder(el, d) {
  // Plain message flow for learners: a one-line intro, then each step as
  // "Sender —message→ Receiver" with what it contains and what it means. No columns, no clicking.
  // Optional: d.intro or scen.intro (plain-language summary); step.st = per-lane states.
  let si = 0;
  const multi = d.scen.length > 1;
  el.innerHTML = fig(d.title, multi ? `<div class="seg">${d.scen.map((x, j) => `<button data-s="${j}">${esc(x.name)}</button>`).join('')}</div>` : '') + `<div class="sf"></div></div>`;
  const box = el.querySelector('.sf');
  function build() {
    const sc = d.scen[si], lanes = sc.lanes || d.lanes, st = sc.steps, intro = sc.intro || d.intro;
    box.innerHTML = (intro ? `<p class="sf-intro">${intro}</p>` : '') + `<ol class="sf-list">${st.map((x, j) => {
      const msg = x.a === x.b
        ? `<span class="sf-dev">${esc(lanes[x.a])}</span><span class="sf-ev">${esc(x.l)}</span>`
        : `<span class="sf-dev">${esc(lanes[x.a])}</span><span class="sf-ar"><em>${esc(x.l)}</em></span><span class="sf-dev">${esc(lanes[x.b])}</span>`;
      const states = x.st ? `<div class="sf-state">After this step: ${lanes.map((l, i) => x.st[i] ? `<span>${esc(l)} is <code>${esc(x.st[i])}</code></span>` : '').filter(Boolean).join(', ')}</div>` : '';
      return `<li class="sf-step"><span class="sf-n">${j + 1}</span><div class="sf-body"><div class="sf-msg">${msg}</div>${x.t ? `<p>${x.t}</p>` : ''}${x.s ? `<div class="sf-s"><span>Details</span><code>${esc(x.s)}</code></div>` : ''}${states}</div></li>`;
    }).join('')}</ol>`;
    el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === si));
  }
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { si = +b.dataset.s; build(); });
  build();
}

// Route selection: tap the route a router would use. The winner is computed:
// longest prefix, then lowest administrative distance, then lowest metric.
// d = { title, table:[{ c, net, ad, m, via }], qs:[{ ip, why? }] }
const ip2n = ip => ip.split('.').reduce((a, o) => a * 256 + +o, 0);
const inNet = (ip, net) => { const [a, p] = net.split('/'); const sz = 2 ** (32 - +p); return Math.floor(ip2n(ip) / sz) === Math.floor(ip2n(a) / sz); };
// Route sources: the code a router prints, its name, and the color that marks it.
const SRC = { C: ['connected', '#1a7f4b'], S: ['static', '#b06a06'], O: ['OSPF', '#3451d1'], D: ['EIGRP', '#8e4ec6'], B: ['BGP', '#b0407f'] };
export function routepick(el, d) {
  let qi = 0, pick = null, score = 0, seen = 0;
  const T = d.table;
  function winner(ip) {
    const m = T.map((r, i) => ({ r, i })).filter(x => inNet(ip, x.r.net));
    m.sort((x, y) => (+y.r.net.split('/')[1] - +x.r.net.split('/')[1]) || (x.r.ad - y.r.ad) || (x.r.m - y.r.m));
    return { list: m.map(x => x.i), win: m[0]?.i };
  }
  function draw() {
    const q = d.qs[qi], { list, win } = winner(q.ip), done = pick !== null;
    let why = '';
    if (done) {
      const len = i => +T[i].net.split('/')[1], best = list.filter(i => len(i) === len(win));
      why = `Matches: ${list.map(i => `<code>${T[i].net}</code>`).join(', ')}. `;
      why += best.length > 1 ? (best.some(i => T[i].ad !== T[win].ad) ? `Several /${len(win)} routes tie on prefix, so the lowest administrative distance wins (${T[win].ad}).` : `Same prefix and AD, so the lowest metric wins (${T[win].m}).`) : `The longest prefix wins: /${len(win)}.`;
      if (q.why) why += ' ' + q.why;
    }
    el.innerHTML = fig(d.title, `<span class="hintx">${seen ? `${score} of ${seen} right` : 'Longest prefix, then AD, then metric'}</span>`) +
      `<div class="rp"><div class="rp-q">A packet arrives for <code class="big">${q.ip}</code>. Tap the route the router uses.</div><div class="rp-t" role="list">` +
      `<div class="rp-h"><span>Src</span><span>Network</span><span>AD / metric</span><span>Next hop</span></div>` +
      T.map((r, i) => `<button role="listitem" data-r="${i}" class="${done ? (i === win ? 'win' : list.includes(i) ? 'match' : 'no') : ''}${pick === i ? ' picked' : ''}" ${done ? 'disabled' : ''}><span><i class="rp-src" style="--c:${SRC[r.c][1]}">${esc(r.c)}</i></span><span class="rp-n">${esc(r.net)}</span><span>[${r.ad}/${r.m}]</span><span class="rp-v">${esc(r.via)}</span></button>`).join('') +
      `</div><div class="rp-f" aria-live="polite">${done ? `<b style="color:${pick === win ? 'var(--ok)' : 'var(--bad)'}">${pick === win ? 'Correct.' : 'Not that one.'}</b> ${why}` : `<div class="rp-key">${Object.entries(SRC).map(([k, [name, c]]) => `<span><i class="rp-src" style="--c:${c}">${k}</i><span>${name}</span></span>`).join('')}</div>`}</div>` +
      `<div class="sbar"><span class="hintx">${qi + 1} of ${d.qs.length}</span><span style="flex:1"></span>${done ? `<button class="btn sm pri" data-a="next">${qi === d.qs.length - 1 ? 'Start over' : 'Next packet'}</button>` : ''}</div></div></div>`;
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { pick = +b.dataset.r; seen++; if (pick === win) score++; draw(); });
    const nx = el.querySelector('[data-a=next]'); if (nx) nx.onclick = () => { qi = (qi + 1) % d.qs.length; if (!qi) { score = 0; seen = 0; } pick = null; draw(); };
  }
  draw();
}

// Wi-Fi channels: 2.4 GHz overlap curves, 5 GHz channel bonding by width.
export function channels(el, d) {
  let band = '24', sel = 6, width = 40;
  el.innerHTML = fig(d?.title || 'Wi-Fi channel planner', `<div class="seg"><button data-b="24">2.4 GHz</button><button data-b="5">5 GHz</button></div>`) + `<div class="chw"></div><div class="cap chcap" aria-live="polite"></div></div>`;
  const box = el.querySelector('.chw'), cap = el.querySelector('.chcap');
  const U5 = [[36, 40, 44, 48, 'UNII-1'], [52, 56, 60, 64, 'UNII-2 (DFS)'], [100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 144, 'UNII-2C (DFS)'], [149, 153, 157, 161, 165, 'UNII-3']];
  const groups = { 20: null, 40: [[36, 40], [44, 48], [52, 56], [60, 64], [100, 104], [108, 112], [116, 120], [124, 128], [132, 136], [140, 144], [149, 153], [157, 161]], 80: [[36, 48], [52, 64], [100, 112], [116, 128], [132, 144], [149, 161]], 160: [[36, 64], [100, 128]] };
  const PAL = ['#3451d1', '#0e9f8e', '#d4890b', '#8e4ec6', '#c8333b', '#1a7f4b', '#b0568a', '#2b8ac6', '#5b6475', '#a3610a', '#6b46c1', '#0f766e'];
  function draw() {
    el.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', b.dataset.b === band));
    const W = box.clientWidth || 700;
    if (band === '24') {
      const two = W < 480, H = two ? 238 : 206, f0 = 2399, f1 = 2486, X = f => 12 + (f - f0) / (f1 - f0) * (W - 24), base = 150;
      let g = `<line x1="${X(f0)}" y1="${base}" x2="${X(f1)}" y2="${base}" stroke="var(--line2)"/>`;
      for (let c = 1; c <= 13; c++) {
        const fc = 2407 + 5 * c, ov = Math.abs(c - sel) < 5 && c !== sel, on = c === sel, us = c <= 11, clean = [1, 6, 11].includes(c);
        const col = on ? 'var(--ac)' : ov ? 'var(--bad)' : clean ? 'var(--ok)' : 'var(--mut)';
        const hgt = on ? 112 : clean ? 92 : 70, by = base + (two && c % 2 === 0 ? 38 : 6); // on a phone the buttons take two rows
        g += `<path d="M${X(fc - 11)} ${base} Q ${X(fc)} ${base - hgt * 2} ${X(fc + 11)} ${base}" fill="${on ? 'color-mix(in srgb,var(--ac) 14%,transparent)' : ov ? 'color-mix(in srgb,var(--bad) 7%,transparent)' : 'none'}" stroke="${col}" stroke-width="${on ? 2.5 : clean ? 1.8 : 1.1}" ${us ? '' : 'stroke-dasharray="4 3"'} opacity="${on || ov || clean ? 1 : .55}"/>`;
        g += `<g data-c="${c}" style="cursor:pointer"><rect x="${X(fc) - 13}" y="${by}" width="26" height="26" rx="6" fill="${on ? 'var(--ac)' : 'var(--bg)'}" stroke="${clean ? 'var(--ok)' : 'var(--line2)'}"/><text x="${X(fc)}" y="${by + 18}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${on ? 'var(--acink)' : us ? 'var(--ink)' : 'var(--mut)'}">${c}</text></g>`;
      }
      g += `<text x="${X(2412)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="var(--mut)" ${mono}>2.412 GHz</text><text x="${X(2472)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="var(--mut)" ${mono}>2.472</text>`;
      box.innerHTML = `<svg width="100%" height="${H}" role="img" aria-label="2.4 GHz channels 1 to 13 with overlap">${g}</svg>`;
      // One caption per channel in a single grid cell, so tapping channels never changes the height.
      const capFor = ch => { const over = []; for (let c = 1; c <= 11; c++) if (c !== ch && Math.abs(c - ch) < 5) over.push(c); return `<b>Channel ${ch}</b> (${2407 + 5 * ch} MHz). It overlaps ${over.length ? over.join(', ') : 'nothing in use'}. Channels are 5 MHz apart but about 20 to 22 MHz wide, so only <b style="color:var(--ok)">1, 6 and 11</b> are clear of each other in North America. ${ch > 11 ? 'Channels 12 and 13 are not used in the US.' : ''} Tap a channel.`; };
      cap.innerHTML = `<div class="dstk">${Array.from({ length: 13 }, (_, i) => `<div class="${i + 1 === sel ? 'on' : ''}">${capFor(i + 1)}</div>`).join('')}</div>`;
      box.querySelectorAll('[data-c]').forEach(g2 => g2.onclick = () => { sel = +g2.dataset.c; draw(); });
    } else {
      const grp = groups[width];
      const col = ch => { if (!grp) return PAL[[].concat(...U5.map(u => u.slice(0, -1))).indexOf(ch) % PAL.length]; const gi = grp.findIndex(([a, b]) => ch >= a && ch <= b); return gi < 0 ? null : PAL[gi % PAL.length]; };
      const count = grp ? grp.length : 25;
      box.innerHTML = `<div class="ch5"><div class="seg chwid">${[20, 40, 80, 160].map(w => `<button data-w2="${w}" class="${w === width ? 'on' : ''}">${w} MHz</button>`).join('')}</div><div class="ch5b">${U5.map(u => `<div class="ch5g"><div class="ch5l">${esc(u[u.length - 1])}</div><div class="ch5r">${u.slice(0, -1).map(ch => { const c = col(ch); return `<span style="${c ? `background:color-mix(in srgb,${c} 22%,var(--bg));border-color:${c}` : 'opacity:.35'}" title="${c ? '' : 'Unused at this width'}">${ch}</span>`; }).join('')}</div></div>`).join('')}</div></div>`;
      cap.innerHTML = `<b>${width} MHz:</b> ${count} non-overlapping channels in the US 5 GHz band. Each color is one usable channel. Wider channels carry more data but leave fewer channels to plan with, so dense offices usually stay at 20 or 40 MHz. DFS channels (UNII-2) must vacate if radar is detected: that is 802.11h.`;
      box.querySelectorAll('[data-w2]').forEach(b => b.onclick = () => { width = +b.dataset.w2; draw(); });
    }
  }
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { band = b.dataset.b; draw(); });
  new ResizeObserver(() => draw()).observe(box);
}

// Rack elevation: click equipment to see what it is and why it sits there.
// d = { title, u: rack height, items:[{ u: bottom unit, h, label, color, info, rear? }] }
export function rack(el, d) {
  let sel = d.start ?? 0;
  const U = d.u || 24;
  function draw() {
    const occ = {}; d.items.forEach((it, i) => { for (let k = 0; k < it.h; k++) occ[it.u + k] = i; });
    let rows = '';
    for (let u = U; u >= 1; u--) {
      const i = occ[u];
      rows += `<i class="rk-n" style="grid-row:${U - u + 1}">${u}</i>`;
      if (i === undefined) { rows += `<div class="rk-u" style="grid-row:${U - u + 1}"></div>`; continue; }
      const it = d.items[i];
      if (u !== it.u + it.h - 1) continue;
      rows += `<button class="rk-it${i === sel ? ' on' : ''}" data-i="${i}" style="grid-row:${U - u + 1} / span ${it.h};--c:${it.color}"><b>${esc(it.label)}</b>${it.h > 1 ? `<small>${it.h}U</small>` : ''}</button>`;
    }
    // Every device's details share one grid cell; tapping only swaps which one shows, so nothing moves.
    const card = (it, i) => `<div class="${i === sel ? 'on' : ''}" data-k="${i}"><div class="ex-h"><span class="ex-dot" style="background:${it.color}"></span><b>${esc(it.label)}</b><span class="tag">${it.h}U at U${it.u}</span></div>${(it.facts || []).length ? `<div class="ex-facts">${it.facts.map(f => `<div><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>`).join('')}</div>` : ''}<p>${it.info}</p></div>`;
    el.innerHTML = fig(d.title, `<span class="hintx">${U}U rack · tap a device</span>`) + `<div class="rk"><div class="rk-rack" style="grid-template-rows:repeat(${U},22px)">${rows}</div><div class="rk-info dstk">${d.items.map(card).join('')}</div></div></div>`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sel = +b.dataset.i; el.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', +x.dataset.i === sel)); el.querySelectorAll('.rk-info>[data-k]').forEach(x => x.classList.toggle('on', +x.dataset.k === sel)); });
  }
  draw();
}

// DR timeline: pick a backup schedule and a DR site, drag the moment of failure,
// and see the data lost (vs RPO) and the downtime (vs RTO).
// d = { title, rpo: hours, rto: hours, backups:[[label, hours]], sites:[[label, hours, note]] }
export function drtimeline(el, d) {
  let bi = 0, si = 0, t = 30;
  el.innerHTML = fig(d.title) + `<div class="dr"><div class="dr-c"><div><span class="dr-l">Backups</span><div class="seg" data-g="b">${d.backups.map((b, i) => `<button data-i="${i}">${esc(b[0])}</button>`).join('')}</div></div><div><span class="dr-l">Recovery site</span><div class="seg" data-g="s">${d.sites.map((s, i) => `<button data-i="${i}">${esc(s[0])}</button>`).join('')}</div></div><label class="dr-sl"><span class="dr-l">Failure at</span><input type="range" min="2" max="46" step="0.25" value="${t}" aria-label="Time of failure"></label></div><svg width="100%" height="150" role="img" aria-label="Timeline of backups, failure, data lost and downtime"></svg><div class="dr-out" aria-live="polite"></div></div></div>`;
  const s = el.querySelector('svg'), out = el.querySelector('.dr-out');
  const fmt = h => h >= 48 ? `${Math.round(h / 24)} days` : h >= 1 ? `${+h.toFixed(1)} h` : `${Math.round(h * 60)} min`;
  function draw() {
    el.querySelectorAll('[data-g=b] button').forEach(b => b.classList.toggle('on', +b.dataset.i === bi));
    el.querySelectorAll('[data-g=s] button').forEach(b => b.classList.toggle('on', +b.dataset.i === si));
    const W = s.clientWidth || 700, span = 72, X = h => 14 + h / span * (W - 28), every = d.backups[bi][1], rec = d.sites[si][1];
    const last = Math.floor(t / every) * every, lost = t - last, up = t + rec;
    let g = `<line x1="${X(0)}" y1="70" x2="${X(span)}" y2="70" stroke="var(--line2)" stroke-width="2"/>`;
    for (let h = 0; h <= span; h += every) if (h <= t) g += `<rect x="${X(h) - 2}" y="58" width="4" height="24" rx="2" fill="var(--ok)" opacity="${h === last ? 1 : .45}"/>`;
    g += `<rect x="${X(last)}" y="62" width="${Math.max(2, X(t) - X(last))}" height="16" fill="var(--bad)" opacity=".28"/>`;
    g += `<rect x="${X(t)}" y="62" width="${Math.max(2, X(Math.min(up, span)) - X(t))}" height="16" fill="var(--warn)" opacity=".35"/>`;
    g += `<line x1="${X(t)}" y1="40" x2="${X(t)}" y2="100" stroke="var(--bad)" stroke-width="2.5"/><text x="${X(t)}" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="var(--bad)">Failure</text>`;
    if (up <= span) g += `<line x1="${X(up)}" y1="52" x2="${X(up)}" y2="88" stroke="var(--ok)" stroke-width="2"/><text x="${Math.min(X(up), W - 30)}" y="108" text-anchor="middle" font-size="12" fill="var(--ok)" font-weight="600">Back up</text>`;
    g += `<text x="${X(last)}" y="${up <= span && X(up) - X(last) < 60 ? 128 : 108}" text-anchor="middle" font-size="12" fill="var(--mut)">last good backup</text>`;
    g += `<g font-size="12" fill="var(--mut)"><rect x="14" y="132" width="10" height="10" fill="var(--bad)" opacity=".4"/><text x="30" y="141">data lost (RPO)</text><rect x="140" y="132" width="10" height="10" fill="var(--warn)" opacity=".5"/><text x="156" y="141">downtime (RTO)</text></g>`;
    s.innerHTML = g;
    const okP = lost <= d.rpo, okT = rec <= d.rto;
    out.innerHTML = `<div class="dr-m ${okP ? 'ok' : 'bad'}"><span>Data lost</span><b>${fmt(lost)}</b><small>RPO target ${fmt(d.rpo)}: ${okP ? 'met' : 'missed'}</small></div><div class="dr-m ${okT ? 'ok' : 'bad'}"><span>Downtime</span><b>${fmt(rec)}</b><small>RTO target ${fmt(d.rto)}: ${okT ? 'met' : 'missed'}</small></div><div class="dstk">${d.sites.map((x, i) => `<p class="${i === si ? 'on' : ''}">${esc(x[2])}</p>`).join('')}</div>`;
  }
  el.querySelectorAll('[data-g] button').forEach(b => b.onclick = () => { if (b.parentElement.dataset.g === 'b') bi = +b.dataset.i; else si = +b.dataset.i; draw(); });
  el.querySelector('input[type=range]').oninput = e => { t = +e.target.value; draw(); };
  new ResizeObserver(() => draw()).observe(s);
}

export const COMPONENTS2 = { ladder, routepick, channels, rack, drtimeline };

// Wi-Fi heat map: predicted signal from AP positions on a floor grid.
// d = { title, w, h (cells, ~2 m each), aps:[{ x, y, label, opt? }], walls?:[[x1,y1,x2,y2]] }
export function heatmap(el, d) {
  let showOpt = false;
  const scale = [[-60, '#1a7f4b', 'Excellent (−60 dBm or better)'], [-67, '#7cb342', 'Good for voice (to −67)'], [-75, '#f1b24a', 'Fair, data only (to −75)'], [-200, '#c8333b', 'Dead zone']];
  el.innerHTML = fig(d.title, d.aps.some(a => a.opt) ? `<div class="seg"><button data-o="0">Survey as installed</button><button data-o="1">Add ${esc(d.aps.find(a => a.opt).label)}</button></div>` : '') + `<div class="hm"></div><div class="cap hmcap" aria-live="polite"></div></div>`;
  const box = el.querySelector('.hm'), cap = el.querySelector('.hmcap');
  function draw() {
    el.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('on', +b.dataset.o === +showOpt));
    const aps = d.aps.filter(a => !a.opt || showOpt);
    let cells = '', dead = 0, good = 0;
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
      let best = -200;
      for (const a of aps) { const m = Math.max(1, Math.hypot(x - a.x, y - a.y) * 2); let r = -30 - 30 * Math.log10(m); for (const w of d.walls || []) if (cross(x, y, a.x, a.y, w)) r -= 6; best = Math.max(best, r); }
      const band = scale.findIndex(s => best >= s[0]);
      if (band === 3) dead++; if (band <= 1) good++;
      cells += `<i style="background:${scale[band][1]}" title="${Math.round(best)} dBm"></i>`;
    }
    const tot = d.w * d.h;
    box.innerHTML = `<div class="hm-g" style="grid-template-columns:repeat(${d.w},1fr)">${cells}${aps.map(a => `<b data-fit="ok" style="left:${(a.x + .5) / d.w * 100}%;top:${(a.y + .5) / d.h * 100}%">${esc(a.label)}</b>`).join('')}${(d.walls || []).map(w => `<s style="left:${w[0] / d.w * 100}%;top:${w[1] / d.h * 100}%;width:${Math.max(.4, (w[2] - w[0]) / d.w * 100)}%;height:${Math.max(.8, (w[3] - w[1]) / d.h * 100)}%"></s>`).join('')}</div><div class="hm-lg">${scale.map(s => `<span><i style="background:${s[1]}"></i>${s[2]}</span>`).join('')}</div>`;
    cap.innerHTML = `<b>${Math.round(good / tot * 100)}%</b> of the floor is good enough for voice; <b style="color:var(--bad)">${Math.round(dead / tot * 100)}%</b> is dead. ${showOpt ? 'The extra AP closes the gap. A post-install survey confirms it.' : 'A heat map from a site survey shows where coverage fails before users complain.'}`;
  }
  function cross(x, y, ax, ay, w) { const [x1, y1, x2, y2] = w; const ccw = (A, B, C) => (C[1] - A[1]) * (B[0] - A[0]) > (B[1] - A[1]) * (C[0] - A[0]); const P = [x, y], Q = [ax, ay], R = [x1, y1], S = [x2, y2]; return ccw(P, R, S) !== ccw(Q, R, S) && ccw(P, Q, R) !== ccw(P, Q, S); }
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { showOpt = b.dataset.o === '1'; draw(); });
  draw();
}
COMPONENTS2.heatmap = heatmap;

// Baseline vs static threshold: 24 hours of link utilization. Shows which alerts each method raises.
// d = { title, vals:[24 numbers, %], base:[24 numbers, %], spread, threshold }
export function baseline(el, d) {
  let mode = 'static';
  el.innerHTML = fig(d.title, `<div class="seg"><button data-m="static">Static threshold ${d.threshold}%</button><button data-m="base">Baseline anomaly</button></div>`) + `<svg width="100%" height="230" role="img" aria-label="Utilization over 24 hours"></svg><div class="cap bl-cap" aria-live="polite"></div></div>`;
  const s = el.querySelector('svg'), cap = el.querySelector('.bl-cap');
  function draw() {
    el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const W = s.clientWidth || 700, H = 230, L = 34, R = W - 10, T = 14, B = H - 30, X = i => L + i * (R - L) / 23, Y = v => B - v / 100 * (B - T);
    let g = '';
    for (const v of [0, 25, 50, 75, 100]) g += `<line x1="${L}" y1="${Y(v)}" x2="${R}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mut)">${v}</text>`;
    for (let h = 0; h < 24; h += (W < 480 ? 6 : 3)) g += `<text x="${X(h)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="var(--mut)">${String(h).padStart(2, '0')}:00</text>`;
    const alerts = [];
    if (mode === 'base') {
      const up = d.base.map(v => Math.min(100, v + d.spread)), lo = d.base.map(v => Math.max(0, v - d.spread));
      g += `<path d="M${up.map((v, i) => `${X(i)} ${Y(v)}`).join(' L')} L${lo.map((v, i) => `${X(23 - i)} ${Y(lo[23 - i])}`).join(' L')} Z" fill="color-mix(in srgb,var(--ok) 14%,transparent)" stroke="none"/>`;
      g += `<path d="M${d.base.map((v, i) => `${X(i)} ${Y(v)}`).join(' L')}" fill="none" stroke="var(--ok)" stroke-dasharray="4 4"/>`;
      d.vals.forEach((v, i) => { if (Math.abs(v - d.base[i]) > d.spread) alerts.push(i); });
    } else {
      g += `<line x1="${L}" y1="${Y(d.threshold)}" x2="${R}" y2="${Y(d.threshold)}" stroke="var(--bad)" stroke-dasharray="6 4"/><text x="${R}" y="${Y(d.threshold) - 5}" text-anchor="end" font-size="12" fill="var(--bad)">threshold ${d.threshold}%</text>`;
      d.vals.forEach((v, i) => { if (v > d.threshold) alerts.push(i); });
    }
    g += `<path d="M${d.vals.map((v, i) => `${X(i)} ${Y(v)}`).join(' L')}" fill="none" stroke="var(--ac)" stroke-width="2.2"/>`;
    d.vals.forEach((v, i) => { const a = alerts.includes(i); g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${a ? 5.5 : 2.5}" fill="${a ? 'var(--bad)' : 'var(--ac)'}"/>`; });
    s.innerHTML = g;
    const hrs = alerts.map(i => `${String(i).padStart(2, '0')}:00`).join(', ');
    cap.innerHTML = mode === 'static'
      ? `<b>Static threshold</b> alerts at ${hrs || 'nothing'}. That is the normal morning backup peak: a false alarm. Meanwhile the 03:00 jump from 5% to 41% (a host exfiltrating data, or a stuck job) stays under the line and is missed.`
      : `<b>Baseline</b> learns what normal looks like for each hour (green band) and alerts on deviation: ${hrs}. The backup peak is expected; the 03:00 spike is not. Anomaly alerting needs a baseline first.`;
  }
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
  new ResizeObserver(() => draw()).observe(s);
}
COMPONENTS2.baseline = baseline;

// ACL simulator: rules are read top-down, first match wins, then the implicit deny.
// d = { title, name, rules:[{ a:'permit'|'deny', p:'ip'|'tcp'|'udp'|'icmp', s, dst, port? }], pkts:[{ s, dst, p, port?, d }] }
const inPfx = (ip, spec) => { if (spec === 'any') return true; if (spec.startsWith('host ')) return ip === spec.slice(5); return inNet(ip, spec); };
export function aclsim(el, d) {
  let qi = 0, pick = null, score = 0, seen = 0;
  const R = [...d.rules, { a: 'deny', p: 'ip', s: 'any', dst: 'any', implicit: true }];
  const match = (r, k) => (r.p === 'ip' || r.p === k.p) && inPfx(k.s, r.s) && inPfx(k.dst, r.dst) && (r.port == null || r.port === k.port);
  // Show CIDR the way IOS writes it: host x.x.x.x, or network plus wildcard mask.
  const ios = sp => { const m = /^([\d.]+)\/(\d+)$/.exec(sp); if (!m) return sp; if (+m[2] === 32) return 'host ' + m[1]; const w = (2 ** (32 - m[2])) - 1; return m[1] + ' ' + [24, 16, 8, 0].map(sh => (w >>> sh) & 255).join('.'); };
  const line = r => `${r.a} ${r.p} ${ios(r.s)} ${ios(r.dst)}${r.port != null ? ' eq ' + r.port : ''}`;
  function draw() {
    const k = d.pkts[qi], hit = R.findIndex(r => match(r, k)), done = pick !== null;
    el.innerHTML = fig(d.title, `<span class="hintx">${seen ? `${score} of ${seen} right` : 'Top down, first match wins'}</span>`) +
      `<div class="rp"><div class="rp-q">${esc(k.d)}<br><code>${k.p} ${k.s} → ${k.dst}${k.port != null ? ':' + k.port : ''}</code> Tap the line that decides it.</div>` +
      `<div class="acl"><div class="acl-h">ip access-list extended ${esc(d.name)} <span class="hintx">applied inbound on ${esc(d.where)}</span></div>` +
      R.map((r, i) => `<button data-r="${i}" class="${done ? (i === hit ? (r.a === 'permit' ? 'win' : 'deny') : i < hit ? 'skip' : 'no') : ''}${pick === i ? ' picked' : ''}" ${done ? 'disabled' : ''}><span class="acl-n">${r.implicit ? '' : (i + 1) * 10}</span><code class="${r.a}">${r.implicit ? 'deny ip any any  (implicit, invisible)' : esc(line(r))}</code></button>`).join('') +
      `</div><div class="rp-f" aria-live="polite">${done ? `<b style="color:${pick === hit ? 'var(--ok)' : 'var(--bad)'}">${pick === hit ? 'Correct.' : 'Not that line.'}</b> ${hit > 0 ? `Lines ${Array.from({ length: hit }, (_, i) => (i + 1) * 10).join(', ').replace(/, (\d+)$/, ' and $1')} do not match. ` : ''}${R[hit].implicit ? 'Nothing matched, so the invisible implicit deny drops it.' : `Line ${(hit + 1) * 10} matches first, so the packet is <b>${R[hit].a === 'permit' ? 'permitted' : 'denied'}</b>. Nothing below it is checked.`}` : ''}</div>` +
      `<div class="sbar"><span class="hintx">${qi + 1} of ${d.pkts.length}</span><span style="flex:1"></span>${done ? `<button class="btn sm pri" data-a="next">${qi === d.pkts.length - 1 ? 'Start over' : 'Next packet'}</button>` : ''}</div></div></div>`;
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { pick = +b.dataset.r; seen++; if (pick === hit) score++; draw(); });
    const nx = el.querySelector('[data-a=next]'); if (nx) nx.onclick = () => { qi = (qi + 1) % d.pkts.length; if (!qi) { score = 0; seen = 0; } pick = null; draw(); };
  }
  draw();
}

// Put steps in order: tap steps to append them; wrong taps shake.
// d = { title, steps:[text], notes?:[text] }
export function order(el, d) {
  let done = [], wrong = -1, pool;
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  // Every place is there from the start, as tall as its step will be, and a used step leaves a gap, so nothing moves under the finger.
  const text = i => `${esc(d.steps[i])}${d.notes?.[i] ? `<small>${esc(d.notes[i])}</small>` : ''}`;
  function reset() { done = []; wrong = -1; pool = shuffle(d.steps.map((_, i) => i)); draw(); }
  function draw() {
    const fin = done.length === d.steps.length;
    el.innerHTML = fig(d.title, `<span class="hintx">${fin ? 'In order' : `${done.length} of ${d.steps.length} placed`}</span>`) +
      `<div class="ord"><ol class="ord-done">${done.map(i => `<li><b>${i + 1}</b><span>${text(i)}</span></li>`).join('')}${d.steps.slice(done.length).map((_, k) => `<li class="${k ? 'ord-slot' : 'ord-next'}"><b>${done.length + k + 1}</b><span>${k ? '' : '<em>Tap the next step below</em>'}<span aria-hidden="true">${text(done.length + k)}</span></span></li>`).join('')}</ol>` +
      `${fin ? '' : `<div class="ord-pool">${pool.map(i => `<button data-i="${i}" class="${wrong === i ? 'bad' : done.includes(i) ? 'gone' : ''}">${esc(d.steps[i])}</button>`).join('')}</div>`}` +
      `<div class="sbar">${fin ? '<span style="color:var(--ok);font-weight:550">All in order.</span>' : '<span class="hintx">Wrong picks flash red and stay in the pool</span>'}<span style="flex:1"></span><button class="btn sm" data-a="reset">Shuffle</button></div></div></div>`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i === done.length) { done.push(i); wrong = -1; } else { wrong = i; setTimeout(() => { wrong = -1; draw(); }, 650); } draw(); });
    el.querySelector('[data-a=reset]').onclick = reset;
  }
  reset();
}

// PoE budget: add devices to a switch and watch the budget.
// d = { title, budget, devices:[{ k, w, std, n? }] }
export function poe(el, d) {
  const cnt = d.devices.map(x => x.n || 0);
  function draw() {
    const used = d.devices.reduce((a, x, i) => a + x.w * cnt[i], 0), pct = Math.min(100, used / d.budget * 100), over = used > d.budget;
    el.innerHTML = fig(d.title, `<span class="hintx">Budget ${d.budget} W</span>`) +
      `<div class="poe"><div class="poe-bar"><i style="width:${pct}%;background:${over ? 'var(--bad)' : pct > 80 ? 'var(--warn)' : 'var(--ok)'}"></i><span>${used.toFixed(1)} W of ${d.budget} W</span></div>` +
      `<div class="poe-list">${d.devices.map((x, i) => `<div class="poe-row"><span><b>${esc(x.k)}</b><small>${esc(x.std)} · up to ${x.w} W at the PSE</small></span><div class="poe-ctl"><button class="btn sm" data-m="${i}" aria-label="Remove one">−</button><b>${cnt[i]}</b><button class="btn sm" data-p="${i}" aria-label="Add one">+</button></div></div>`).join('')}</div>` +
      `<div class="cap" aria-live="polite">${over ? `<b style="color:var(--bad)">Power budget exceeded by ${(used - d.budget).toFixed(1)} W.</b> The switch denies power to the lowest-priority ports: those devices stay dark or reboot in a loop, even though the link and cable are fine. Fix: a bigger PSU, a second switch, or a PoE injector.` : `Within budget. The switch reserves power per port by class, so plan on worst case, not average draw.`}</div></div></div>`;
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { cnt[+b.dataset.p]++; draw(); });
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { cnt[+b.dataset.m] = Math.max(0, cnt[+b.dataset.m] - 1); draw(); });
  }
  draw();
}
Object.assign(COMPONENTS2, { aclsim, order, poe });

// In-lesson lab: one broken-network scenario with its own console, status, and hints.
import { measure, halve, FONT } from './diagram-layout.js';
import { tone } from './components.js';
import { getLab, mountConsole } from './terminal.js';
import { SCENARIOS } from './net/model.js';
export function labscen(el) {
  const id = el.dataset.s, scen = SCENARIOS.find(s => s.id === id); if (!scen) return;
  let hintN = 0, solved = false;
  el.innerHTML = `<div class="fig labscen"><div class="bar"><b>Lab: ${esc(scen.title)}</b><span class="tag">${esc(scen.level)}</span></div><div class="ls-brief"><div class="task">${esc(scen.brief)}</div><div class="ls-st"></div><div class="ls-btns"><button class="btn sm" data-a="hint" data-grow="ok">Hint</button><button class="btn sm" data-a="reset">Reset lab</button></div><div class="ls-hints"></div></div><div class="ls-con"></div></div>`;
  const st = el.querySelector('.ls-st'), hb = el.querySelector('.ls-hints'), con = el.querySelector('.ls-con');
  let lb;
  function status() {
    const ok = scen.check(lb.net, lb.E);
    if (ok && !solved) solved = true;
    st.innerHTML = `<span class="st ${ok ? 'ok' : ''}"><i></i>${ok ? 'Fixed. The check passes.' : 'Fault still present'}</span>`;
    hb.innerHTML = scen.hint.slice(0, hintN).map((h, i) => `<div class="ls-h"><b>Hint ${i + 1}</b> ${esc(h)}</div>`).join('');
    const hbtn = el.querySelector('[data-a=hint]'); hbtn.disabled = hintN >= scen.hint.length; hbtn.textContent = hintN ? 'Next hint' : 'Hint';
  }
  function load() {
    lb = getLab('scen-' + id, true); scen.apply(lb.net); hintN = 0;
    mountConsole(con, { lab: lb, start: scen.start, onRun: status });
    status();
  }
  el.querySelector('[data-a=hint]').onclick = () => { hintN++; status(); };
  el.querySelector('[data-a=reset]').onclick = load;
  load();
}
COMPONENTS2.labscen = labscen;

// Quality simulator: drag latency, jitter and loss; see which applications suffer.
// d = { title, apps:[{ k, lat, jit, loss, note }] } with the thresholds where each app starts to degrade.
export function qsim(el, d) {
  const v = { lat: 40, jit: 5, loss: 0 };
  const S = [['lat', 'Latency', 0, 400, 5, 'ms'], ['jit', 'Jitter', 0, 100, 1, 'ms'], ['loss', 'Packet loss', 0, 10, .5, '%']];
  el.innerHTML = fig(d.title, '<span class="hintx">Drag the sliders</span>') + `<div class="qs"><div class="qs-sl">${S.map(([k, l, a, b, st, u]) => `<label><span>${l}</span><input type="range" min="${a}" max="${b}" step="${st}" value="${v[k]}" data-k="${k}"><b data-o="${k}"></b><small>${u}</small></label>`).join('')}</div><div class="qs-apps"></div></div></div>`;
  const out = el.querySelector('.qs-apps');
  function draw() {
    S.forEach(([k]) => el.querySelector(`[data-o="${k}"]`).textContent = v[k]);
    out.innerHTML = d.apps.map(a => {
      const r = Math.max(v.lat / a.lat, v.jit / a.jit, v.loss / a.loss);
      const [cls, lbl] = r <= 1 ? ['ok', 'Good'] : r <= 2 ? ['warn', 'Degraded'] : ['bad', 'Unusable'];
      const why = r <= 1 ? a.note : [v.lat > a.lat ? `latency over ${a.lat} ms` : '', v.jit > a.jit ? `jitter over ${a.jit} ms` : '', v.loss > a.loss ? `loss over ${a.loss}%` : ''].filter(Boolean).join(', ');
      return `<div class="qs-app ${cls}"><b>${esc(a.k)}</b><span class="tag">${lbl}</span><small>${esc(why)}</small></div>`;
    }).join('');
  }
  el.querySelectorAll('input[data-k]').forEach(i => i.oninput = () => { v[i.dataset.k] = +i.value; draw(); });
  draw();
}

// Bottleneck: a path of links; throughput is limited by the slowest available capacity.
// d = { title, hops:[{ k, opts:[Mbps...], v:index, util:% }] }
export function bottleneck(el, d) {
  const H = d.hops.map(h => ({ ...h }));
  const fmt = m => m >= 1000 ? (m / 1000) + ' Gbps' : m + ' Mbps';
  function draw() {
    const free = H.map(h => h.opts[h.v] * (1 - (h.util || 0) / 100)), mn = Math.min(...free), bi = free.indexOf(mn), mx = Math.max(...H.map(h => h.opts[h.v]));
    el.innerHTML = fig(d.title, '<span class="hintx">Tap a speed to change a link</span>') + `<div class="bn">${H.map((h, i) => `<div class="bn-row${i === bi ? ' hot' : ''}"><span class="bn-k">${esc(h.k)}</span><div class="bn-bar"><i style="width:${h.opts[h.v] / mx * 100}%"><em style="width:${h.util || 0}%"></em></i></div><div class="bn-o">${h.opts.map((o, j) => `<button class="chip${j === h.v ? ' sel' : ''}" data-h="${i}" data-j="${j}">${fmt(o)}</button>`).join('')}</div></div>`).join('')}</div><div class="cap" aria-live="polite">End-to-end throughput is about <b>${fmt(Math.round(mn))}</b>, set by <b>${esc(H[bi].k)}</b>${H[bi].util ? ` (${H[bi].util}% already in use)` : ''}. Upgrading any other link changes nothing: that is a bottleneck.</div></div>`;
    el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { H[+b.dataset.h].v = +b.dataset.j; draw(); });
  }
  draw();
}
Object.assign(COMPONENTS2, { qsim, bottleneck });

// Packet flow: a small network where each step's packet travels hop by hop along its path,
// playing continuously, with every step listed in order underneath (the current one highlighted).
// d = { title, intro, vb:[w,h], nodes:[{id,x,y,label,sub}], edges:[[a,b]], mobile?:{vb,pos},
//       steps:[{ ph, color, path:[ids], l, t, subs?:{id:'text' ('!' prefix = warning)} }] }
export function pflow(el, d) {
  let k = 0, playing = true, anim = 0, timer = 0, narrow = false;
  const phases = [];
  d.steps.forEach((s, i) => { if (!phases.length || phases[phases.length - 1].ph !== s.ph) phases.push({ ph: s.ph, color: s.color, from: i }); });
  el.innerHTML = fig(d.title, `<button class="btn sm" data-a="play">Pause</button>`) + `<div class="pf">${d.intro ? `<p class="pf-intro">${d.intro}</p>` : ''}<div class="pf-top"><div class="pf-svg"></div><div class="pf-cap">${d.steps.map((s, i) => `<div data-c="${i}" style="--c:${s.color}"><span class="pf-n">${i + 1}</span><div><b>${esc(s.l)}</b> <span class="pf-route">${esc(s.ph)}</span><p>${s.t}</p></div></div>`).join('')}</div></div><ol class="pf-list">${d.steps.map((s, i) => `${phases.find(p => p.from === i) ? `<li class="pf-ph" style="--c:${s.color}">${esc(s.ph)}</li>` : ''}<li class="pf-step" data-i="${i}" style="--c:${s.color}"><span class="pf-n">${i + 1}</span><div><b>${esc(s.l)}</b> <span class="pf-route">${s.path.map(id => esc(d.nodes.find(n => n.id === id).label)).join(' → ')}</span><p>${s.t}</p></div></li>`).join('')}</ol></div></div>`;
  const box = el.querySelector('.pf-svg'), btn = el.querySelector('[data-a=play]');
  const subsAt = i => { const o = {}; d.nodes.forEach(n => o[n.id] = n.sub || ''); for (let j = 0; j <= i; j++) Object.assign(o, d.steps[j].subs || {}); return o; };
  function pos() { const m = narrow && d.mobile; return { vb: m ? d.mobile.vb : d.vb, P: id => m && d.mobile.pos[id] ? d.mobile.pos[id] : [d.nodes.find(n => n.id === id).x, d.nodes.find(n => n.id === id).y] }; }
  // A box is as wide as the longest text it ever shows, so it keeps its size as the steps change. On a phone that text takes two lines.
  const linesOf = sub => { const t = sub.replace('!', ''); return !t ? [] : narrow && t.length > 12 ? halve(t) : [t]; };
  const widthOf = n => Math.ceil(Math.max(100, measure(n.label, FONT.label) + 24, ...[n.sub || '', ...d.steps.map(s => s.subs?.[n.id] || '')].flatMap(linesOf).map(t => measure(t, FONT.sub.replace('400', '650')) + 20)) / 2) * 2;
  function draw() {
    const s = d.steps[k], { vb, P } = pos(), subs = subsAt(k), on = new Set();
    for (let i = 0; i < s.path.length - 1; i++) { on.add(s.path[i] + '|' + s.path[i + 1]); on.add(s.path[i + 1] + '|' + s.path[i]); }
    let g = '';
    for (const [a, b] of d.edges) { const [x1, y1] = P(a), [x2, y2] = P(b), hot = on.has(a + '|' + b); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? tone(s.color) : 'var(--line2)'}" stroke-width="${hot ? 3.5 : 2}"/>`; }
    // The packet is a dot that slides under the boxes. Its name shows only while it is clear of them, so neither covers the other.
    g += `<g class="pf-pkt" data-fit="ok"><circle r="7" fill="${s.color}"/><g class="pf-tag"><rect x="-4" y="-13" height="26" rx="13" fill="${s.color}"/><text y="4.5" text-anchor="middle" font-size="13" font-weight="650" fill="#fff">${esc(s.l)}</text></g></g>`;
    const boxes = [];
    for (const n of d.nodes) {
      const [x, y] = P(n.id), warn = subs[n.id].startsWith('!'), lines = linesOf(subs[n.id]), w = widthOf(n), h = lines.length ? 30 + 16 * lines.length : 32, inP = s.path.includes(n.id);
      boxes.push([x, y, w, h]);
      g += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="var(--bg)" stroke="${inP ? tone(s.color) : 'var(--line2)'}" stroke-width="${inP ? 2 : 1}"/><text x="${x}" y="${lines.length ? y - h / 2 + 19 : y + 5}" text-anchor="middle" font-size="14.5" font-weight="650" fill="var(--ink)">${esc(n.label)}</text>` +
        lines.map((t, i) => `<text x="${x}" y="${y - h / 2 + 36 + 16 * i}" text-anchor="middle" font-size="12.5" font-family="Geist Mono,monospace" fill="${warn ? 'var(--bad)' : 'var(--ink2)'}" font-weight="${warn ? 650 : 400}">${esc(t)}</text>`).join('');
    }
    box.innerHTML = `<svg viewBox="0 0 ${vb[0]} ${vb[1]}" width="100%" style="display:block;max-width:${vb[0]}px;margin:0 auto" role="img" aria-label="${esc(d.title)}">${g}</svg>`;
    const pk = box.querySelector('.pf-pkt'), t = pk.querySelector('text'), r = pk.querySelector('rect');
    const tw = t.getComputedTextLength ? t.getComputedTextLength() + 22 : 90; r.setAttribute('width', tw); r.setAttribute('x', -tw / 2);
    const tag = pk.querySelector('.pf-tag'), clear = (x, y) => boxes.every(([bx, by, w, h]) => Math.abs(x - bx) > (w + tw) / 2 + 2 || Math.abs(y - by) > h / 2 + 15);
    el.querySelectorAll('.pf-step').forEach(li => { const i = +li.dataset.i; li.classList.toggle('on', i === k); li.classList.toggle('past', i < k); });
    el.querySelectorAll('.pf-cap [data-c]').forEach(c => c.classList.toggle('on', +c.dataset.c === k));
    // Animate the packet along the path, hop by hop.
    const pts = s.path.map(P), hop = 1100, tot = hop * (pts.length - 1), t0 = performance.now();
    cancelAnimationFrame(anim); clearTimeout(timer);
    const tick = now => {
      const e = Math.max(0, Math.min(tot, now - t0)), i = Math.min(pts.length - 2, Math.floor(e / hop)), f = (e - i * hop) / hop, ease = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * ease, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * ease;
      pk.setAttribute('transform', `translate(${x},${y})`); tag.style.opacity = clear(x, y) ? 1 : 0;
      if (e < tot) anim = requestAnimationFrame(tick); else { setTimeout(() => pk.style.opacity = 0, 500); if (playing) timer = setTimeout(() => { k = (k + 1) % d.steps.length; draw(); }, 2600 + Math.min(4000, (s.t || '').length * 18)); }
    };
    anim = requestAnimationFrame(tick);
  }
  btn.onclick = () => { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; if (playing) { k = (k + 1) % d.steps.length; draw(); } else clearTimeout(timer); };
  el.querySelectorAll('.pf-step').forEach(li => li.onclick = () => { k = +li.dataset.i; playing = false; btn.textContent = 'Play'; draw(); });
  new ResizeObserver(() => { const nw = el.clientWidth < 540; if (nw !== narrow) { narrow = nw; draw(); } }).observe(el);
  narrow = el.clientWidth > 0 && el.clientWidth < 540;
  draw();
}
COMPONENTS2.pflow = pflow;
