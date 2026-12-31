// The network maps of lesson 3.2a: put each system or device on the right place of the map.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SW = 128, SH = 48;

// d: { title, end, maps: [{ id, t, q, vb, zones: [{ x, y, w, h, l, c }], nodes: [{ id, x, y, w, l, s }], slots: [{ id, x, y, need }], edges: [[a, b, 'copy' or 'v']],
//      mobile: { vb, zones: [[x, y, w, h]], pos: { id: [x, y], or [x, y, w] } }, items: [[key, name]], want: { slot: key }, why: { 'slot|item' or item: text }, note }] }
// x and y are the middle of a box, except for zones.
export function placer(el, d) {
  const done = id => store.get().labs['place:' + id], full = m => m.slots.every(s => put[s.id]);
  let cur = Math.max(0, d.maps.findIndex(m => !done(m.id))), put = {}, at = '', marks = {}, narrow = el.clientWidth > 0 && el.clientWidth < 640;
  el.innerHTML = `<div class="fig l32a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Tap a place, then what belongs there</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Maps">${d.maps.map((m, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(m.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.maps.map((m, i) => `<div data-q="${i}"><p>${m.q}</p></div>`).join('')}</div></div>
<div class="l32a-m"></div><div class="dstk l32a-n">${d.maps.map((m, i) => m.slots.map(s => `<p data-n="${i}${s.id}"><b>${s.id}</b>${s.need}</p>`).join('')).join('')}</div>
<div class="dstk l32a-c">${d.maps.map((m, i) => `<div data-c="${i}">${m.items.map(([k, n]) => `<button class="chip" data-k="${k}">${esc(n)}</button>`).join('')}</div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const box = el.querySelector('.l32a-m'), msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Fill every place on the map. You can check in between.');
  function map() {
    const m = d.maps[cur], M = narrow ? m.mobile : null, vb = M?.vb || m.vb, P = o => M?.pos[o.id] || [o.x, o.y, o.w], all = [...m.nodes, ...m.slots], pt = id => P(all.find(o => o.id === id)), name = k => m.items.find(x => x[0] === k)?.[1] || '';
    const zones = (m.zones || []).map((z, i) => { const [x, y, w, h] = M ? M.zones[i] : [z.x, z.y, z.w, z.h]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" style="fill:color-mix(in oklab,${z.c} 20%,var(--bg))"/><text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-size="14" font-weight="650" fill="var(--ink)">${esc(z.l)}</text>`; }).join('');
    // 'v': a zone hangs on the wide firewall bar. On a phone its line runs through the gap between the two columns.
    const line = ([a, b, how]) => { const [x1, y1] = pt(a), [x2, y2] = pt(b); return `<path d="M${x1} ${y1}${how === 'v' ? (narrow ? `H${x2}V${y2}` : `V${y2}`) : `L${x2} ${y2}`}" fill="none" stroke="var(--line2)" stroke-width="2.5" ${how === 'copy' ? 'stroke-dasharray="5 5"' : ''}/>`; };
    // Lines to a whole zone go below it, so that they end at its edge and do not cross its name.
    let g = m.edges.filter(e => e[2] === 'v').map(line).join('') + zones + m.edges.filter(e => e[2] !== 'v').map(line).join('');
    for (const n of m.nodes) { const [x, y, w = n.w || 120] = P(n), h = n.s ? 46 : 34; g += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8" style="fill:var(--panel2)"/><text x="${x}" y="${n.s ? y - 3 : y + 5}" text-anchor="middle" font-size="14" font-weight="650" fill="var(--ink)">${esc(n.l)}</text>${n.s ? `<text x="${x}" y="${y + 15}" text-anchor="middle" font-size="13" fill="var(--ink2)">${esc(n.s)}</text>` : ''}`; }
    for (const s of m.slots) { const [x, y] = P(s), v = put[s.id], k = marks[s.id] || ''; g += `<g class="l32a-s ${k}${at === s.id ? ' on' : ''}${v ? ' full' : ''}" data-s="${s.id}" tabindex="0" role="button" aria-pressed="${at === s.id}" aria-label="Place ${s.id}: ${esc(name(v) || 'empty')}"><rect x="${x - SW / 2}" y="${y - SH / 2}" width="${SW}" height="${SH}" rx="8"/><text x="${x}" y="${y - 4}" text-anchor="middle" font-size="14" font-weight="700" class="l">${s.id}${k ? (k === 'ok' ? ' \u2713' : ' \u2717') : ''}</text><text x="${x}" y="${y + 15}" text-anchor="middle" font-size="14" font-weight="600">${esc(name(v) || 'empty')}</text></g>`; }
    const f = document.activeElement?.closest?.('.l32a-s')?.dataset.s;
    box.innerHTML = `<svg viewBox="0 0 ${vb[0]} ${vb[1]}" width="100%" style="display:block;max-width:${vb[0]}px;margin:0 auto" role="group" aria-label="${esc(m.t)}">${g}</svg>`;
    box.querySelectorAll('.l32a-s').forEach(x => { const go = () => { at = x.dataset.s; draw(); }; x.onclick = go; x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; if (x.dataset.s === f) x.focus({ preventScroll: true }); });
  }
  function draw() {
    const m = d.maps[cur], used = Object.values(put);
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.maps[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-c]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.c) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll('[data-n]').forEach(x => { const on = x.dataset.n === cur + at; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll(`[data-c="${cur}"] button`).forEach(b => { const u = used.includes(b.dataset.k); b.classList.toggle('used', u); b.classList.toggle('sel', put[at] === b.dataset.k); b.setAttribute('aria-pressed', u); });
    map();
  }
  function go(i) { cur = i; put = {}; marks = {}; at = d.maps[i].slots[0].id; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  // An item stands in one place only. After it is placed, the next empty place is selected.
  el.querySelectorAll('[data-c] button').forEach(b => { b.onclick = () => {
    const k = b.dataset.k, m = d.maps[cur], was = put[at]; for (const s in put) if (put[s] === k) delete put[s];
    marks = {}; if (was !== k) { put[at] = k; at = m.slots.find(s => !put[s.id])?.id || at; } draw(); idle();
  }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const m = d.maps[cur], on = m.slots.filter(s => put[s.id]), bad = on.filter(s => put[s.id] !== m.want[s.id]);
    marks = {}; on.forEach(s => { marks[s.id] = bad.includes(s) ? 'bad' : 'ok'; }); if (bad.length) at = bad[0].id;
    if (!bad.length && full(m) && !done(m.id)) store.set(s => { s.labs['place:' + m.id] = Date.now(); });
    draw();
    if (bad.length) { const s = bad[0].id, k = put[s]; return say('bad', `Look at place ${s} again`, m.why[`${s}|${k}`] || m.why[k]); }
    if (!full(m)) return say('tip', on.length ? 'Right so far' : 'Nothing to check yet', on.length ? `${m.slots.length - on.length} still empty.` : 'Read what place A needs, then choose.');
    say('ok', 'Right', m.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { put = { ...d.maps[cur].want }; marks = {}; draw(); say('tip', 'The finished map', 'Tap each place and read what it needs. Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
  new ResizeObserver(() => { const n = el.clientWidth < 640; if (n !== narrow) { narrow = n; map(); } }).observe(el);
}
