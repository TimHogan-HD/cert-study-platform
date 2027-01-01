// Reusable, data-driven learning components. Lessons pass plain data; every
// component works by click or tap (drag is a bonus) and by keyboard.
import { spell } from './acro.js';
import { store } from './store.js';
import { layoutDiagram } from './diagram-layout.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fig = (title, extra = '') => `<div class="fig"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;

// Explorer: pick an item, see its card. layout: chips | lines (mono output lines)
// All cards are rendered into one grid cell so the panel keeps the height of the tallest card.
export function explorer(el, d) {
  let cur = d.start ?? 0;
  const lay = d.layout || 'chips';
  const cardHtml = it => `<div class="ex-h"><span class="ex-dot" style="background:${it.color || 'var(--ac)'}"></span><b>${esc(it.name || it.k)}</b>${it.tag ? `<span class="tag ${it.tagc || ''}">${esc(it.tag)}</span>` : ''}</div>` +
    (it.facts ? `<div class="ex-facts">${it.facts.map(f => `<div><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>`).join('')}</div>` : '') +
    (it.text ? `<p>${it.text}</p>` : '') + (it.pic ? `<div class="ex-pic">${it.pic}</div>` : '') +
    (it.trap ? `<div class="ex-trap"><b>Trap</b> ${esc(it.trap)}</div>` : '');
  const tb = exTable(d);
  const tog = tb ? `<div class="seg vt"><button data-v="t">Compare all</button><button data-v="e">One at a time</button></div>` : '';
  el.innerHTML = fig(d.title, (d.hint && !tb ? `<span class="hintx">${esc(d.hint)}</span>` : '') + tog) + (tb ? `<div class="cmpv">${tb}</div>` : '') + `<div class="ex ex-${lay}"><div class="ex-list" role="tablist">${d.items.map((it, i) => `<button role="tab" data-i="${i}" style="--c:${it.color || 'var(--ac)'}">${lay === 'lines' ? `<code>${esc(it.k)}</code>` : `<b>${esc(it.k)}</b>${it.badge ? `<small>${esc(it.badge)}</small>` : ''}`}</button>`).join('')}</div><div class="ex-stack">${d.items.map((it, i) => `<div class="ex-card" role="tabpanel" data-c="${i}">${cardHtml(it)}</div>`).join('')}</div></div></div>`;
  function show(i) {
    cur = i;
    el.querySelectorAll('.ex-list button').forEach(b => { b.classList.toggle('on', +b.dataset.i === i); b.setAttribute('aria-selected', +b.dataset.i === i); });
    el.querySelectorAll('.ex-card').forEach(c => { const on = +c.dataset.c === i; c.classList.toggle('on', on); c.setAttribute('aria-hidden', !on); });
  }
  el.querySelectorAll('.ex-list button').forEach(b => b.onclick = () => show(+b.dataset.i));
  el.querySelector('.ex-list').addEventListener('keydown', e => { const n = d.items.length; if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show((cur + 1) % n); el.querySelector(`.ex-list [data-i="${cur}"]`).focus(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show((cur - 1 + n) % n); el.querySelector(`.ex-list [data-i="${cur}"]`).focus(); } });
  show(cur);
  if (tb) {
    const ex = el.querySelector('.ex'), tv = el.querySelector('.cmpv');
    const view = v => { el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); tv.hidden = v !== 't'; ex.hidden = v !== 'e'; };
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => view(b.dataset.v));
    tv.querySelectorAll('[data-row]').forEach(b => b.onclick = () => { view('e'); show(+b.dataset.row); });
    view(d.view || 't');
  }
}
// Side-by-side table for an explorer: d.cmp = {cols, rows (one per item, null to skip)}, where `text` in
// backticks is a command, or, when most items share the same fact labels, built from the facts.
function exTable(d) {
  let cols, rows;
  if (d.cmp) { cols = d.cmp.cols; rows = d.cmp.rows; }
  else {
    const n = d.items.length, cnt = new Map();
    if (n < 3 || d.layout === 'lines') return '';
    d.items.forEach(it => (it.facts || []).forEach(f => cnt.set(f[0], (cnt.get(f[0]) || 0) + 1)));
    cols = [...cnt].filter(([, c]) => c >= Math.ceil(n * .6)).map(([k]) => k);
    if (cols.length < 2) return '';
    rows = d.items.map(it => cols.map(c => (it.facts || []).find(f => f[0] === c)?.[1] ?? ''));
  }
  return ctable(['', ...cols], d.items.map((it, i) => rows[i] ? [`<button class="rowk" data-row="${i}" style="--c:${it.color || 'var(--ac)'}">${esc(it.k)}</button>`, ...rows[i].map(c => esc(c).replace(/`([^`]+)`/g, '<code>$1</code>'))] : null).filter(Boolean));
}
// Plain comparison table; first column sticks while the rest scroll on narrow screens.
export function ctable(cols, rows) {
  // More than two value columns stack into one card per row on phones (see .ct.stk in app.css).
  return `<div class="ctw"><table class="ct${cols.length > 3 ? ' stk' : ''}"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, j) => j ? `<td data-l="${esc(cols[j])}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// Sorter: put each item in the right bucket. Tap item then bucket, or drag.
export function sorter(el, d, key) {
  let pool, placed, sel = null, checked = false;
  function reset() { pool = shuffle(d.items.map((x, i) => i)); placed = {}; sel = null; checked = false; draw(); }
  function chip(i) { const it = d.items[i]; const st = checked ? (placed[i] === it[1] ? 'ok' : 'bad') : ''; return `<button class="chip ${st}${sel === i ? ' sel' : ''}" draggable="true" data-i="${i}" title="${checked && st === 'bad' ? esc('Belongs in ' + it[1]) : ''}">${esc(it[0])}</button>`; }
  function draw() {
    const left = pool.filter(i => placed[i] === undefined);
    const right = Object.entries(placed).filter(([i, b]) => d.items[i][1] === b).length;
    el.innerHTML = fig(d.title, `<span class="hintx">${checked ? `${right} of ${d.items.length} correct` : left.length ? 'Tap an item, then a bucket' : 'All placed'}</span>`) +
      `<div class="sorter"><div class="pool" data-b="">${left.map(chip).join('') || '<span class="empty">Nothing left to place</span>'}</div><div class="buckets" style="--n:${d.buckets.length}">${d.buckets.map(b => `<div class="bucket" data-b="${esc(b)}" tabindex="0"><div class="bh">${esc(b)}</div><div class="bi">${Object.entries(placed).filter(([, x]) => x === b).map(([i]) => chip(+i)).join('')}</div></div>`).join('')}</div>
      <div class="sbar">${checked ? `<div class="fbx">${Object.entries(placed).filter(([i, b]) => d.items[i][1] !== b).map(([i]) => `<div><b>${esc(d.items[i][0])}</b> belongs in <b>${esc(d.items[i][1])}</b>. ${esc(d.items[i][2] || '')}</div>`).join('') || '<div><b style="color:var(--ok)">All correct.</b></div>'}</div>` : ''}<span style="flex:1"></span><button class="btn sm" data-a="reset">Shuffle</button><button class="btn sm pri" data-a="check" ${left.length || checked ? 'disabled' : ''}>Check</button></div></div></div>`;
    el.querySelectorAll('.chip').forEach(c => {
      c.onclick = e => { e.stopPropagation(); if (checked) return; const i = +c.dataset.i; sel = sel === i ? null : i; draw(); };
      c.ondragstart = e => { e.dataTransfer.setData('text/plain', c.dataset.i); };
    });
    el.querySelectorAll('.bucket,.pool').forEach(b => {
      const drop = i => { if (checked) return; if (b.dataset.b) placed[i] = b.dataset.b; else delete placed[i]; sel = null; draw(); };
      b.onclick = () => { if (sel !== null) drop(sel); };
      b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && sel !== null) { e.preventDefault(); drop(sel); } };
      b.ondragover = e => { e.preventDefault(); b.classList.add('over'); };
      b.ondragleave = () => b.classList.remove('over');
      b.ondrop = e => { e.preventDefault(); drop(+e.dataTransfer.getData('text/plain')); };
    });
    el.querySelector('[data-a=reset]').onclick = reset;
    el.querySelector('[data-a=check]').onclick = () => { checked = true; draw(); if (key) store.set(s => { s.games = s.games || {}; s.games[key] = Math.max(s.games[key] || 0, Math.round(right / d.items.length * 100)); }); };
  }
  reset();
}

// Match: pair each left item with its right item.
export function matcher(el, d) {
  let L, R, pairs, selL = null, wrong = null, t0;
  function reset() { L = shuffle(d.pairs.map((p, i) => i)); R = shuffle(d.pairs.map((p, i) => i)); pairs = {}; selL = null; wrong = null; t0 = Date.now(); draw(); }
  function draw() {
    const done = Object.keys(pairs).length === d.pairs.length;
    el.innerHTML = fig(d.title, `<span class="hintx">${done ? `Done in ${Math.round((Date.now() - t0) / 1000)} s` : `${Object.keys(pairs).length} of ${d.pairs.length} matched`}</span>`) +
      `<div class="match"><div class="mcol">${L.map(i => `<button data-l="${i}" class="${pairs[i] !== undefined ? 'done' : ''}${selL === i ? ' sel' : ''}${wrong && wrong[0] === i ? ' bad' : ''}">${esc(d.pairs[i][0])}</button>`).join('')}</div><div class="mcol">${R.map(i => `<button data-r="${i}" class="${Object.values(pairs).includes(i) ? 'done' : ''}${wrong && wrong[1] === i ? ' bad' : ''}">${esc(d.pairs[i][1])}</button>`).join('')}</div></div>` +
      `<div class="sbar">${done ? `<span style="color:var(--ok);font-weight:550">All matched.</span>` : '<span class="hintx">Tap a left item, then its match</span>'}<span style="flex:1"></span><button class="btn sm" data-a="reset">Restart</button></div></div>`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (pairs[+b.dataset.l] !== undefined) return; selL = +b.dataset.l; wrong = null; draw(); });
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = +b.dataset.r; if (selL === null || Object.values(pairs).includes(r)) return; if (r === selL) { pairs[selL] = r; selL = null; wrong = null; } else { wrong = [selL, r]; setTimeout(() => { wrong = null; draw(); }, 700); } draw(); });
    el.querySelector('[data-a=reset]').onclick = reset;
  }
  reset();
}

// Flip grid: tiles; the selected tile's details show in a panel under the grid (no reflow).
// "Test me" hides each tile's name until it is tapped.
export function flipgrid(el, d) {
  let cat = 'All', test = false, sel = -1; const seen = new Set();
  const cats = [...new Set(['All', ...d.items.map(x => x.cat)])];
  const col = c => (d.items.find(x => x.cat === c) || {}).color || 'var(--ink)';
  function draw() {
    const items = d.items.filter(x => cat === 'All' || x.cat === cat);
    const S = d.items[sel];
    // Every tile's details share one grid cell, so opening tiles never changes the height.
    el.innerHTML = fig(d.title, `<label class="tgl"><input type="checkbox" ${test ? 'checked' : ''}> Test me</label>`) +
      (cats.length < 3 ? '' : `<div class="fcats">${cats.map(c => `<button data-c="${esc(c)}" class="${c === cat ? 'on' : ''}" style="--c:${col(c)}">${c === 'All' ? '' : '<i></i>'}${esc(c)}</button>`).join('')}</div>`) +
      `<div class="fgrid">${items.map(x => { const i = d.items.indexOf(x); const hide = test && !seen.has(i); return `<button class="ft${i === sel ? ' open' : ''}" data-i="${i}" style="--c:${x.color}" aria-pressed="${i === sel}"><span class="fn">${esc(x.front)}</span>${hide ? '<span class="fq">?</span>' : `<span class="fp">${esc(x.sub)}</span>`}${x.badges ? `<span class="fb">${x.badges.map(b => `<i class="${b[1] || ''}">${esc(b[0])}</i>`).join('')}</span>` : ''}</button>`; }).join('')}</div>
      <div class="fdet dstk" aria-live="polite"><div class="${S && (!test || seen.has(sel)) ? '' : 'on'}"><span class="hintx">${test ? (d.testcap || 'Say the answer for each tile out loud, then tap it to check.') : (d.cap || 'Tap a tile for details and the exam angle.')}</span></div>${items.map(x => { const i = d.items.indexOf(x); return `<div class="${i === sel && (!test || seen.has(sel)) ? 'on' : ''}"><span class="ex-dot" style="background:${x.color}"></span><div><b>${esc(x.front)} ${esc(x.sub)}</b> ${esc(x.back)}</div></div>`; }).join('')}</div></div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; draw(); });
    el.querySelector('.tgl input').onchange = e => { test = e.target.checked; seen.clear(); sel = -1; draw(); };
    el.querySelectorAll('.ft').forEach(b => b.onclick = () => { const i = +b.dataset.i; seen.add(i); sel = i; draw(); el.querySelector(`.ft[data-i="${i}"]`)?.focus({ preventScroll: true }); });
  }
  draw();
}

// Range bar: type or slide a value and see which band it falls in.
export function rangebar(el, d) {
  let v = d.start;
  el.innerHTML = fig(d.title) + `<div class="rb"><div class="rb-in"><label for="rbv">${esc(d.label)}</label><input id="rbv" type="text" inputmode="numeric" value="${v}" style="width:7.5em"><input type="range" min="${d.min}" max="${d.max}" value="${v}" aria-label="${esc(d.label)}"><div class="rb-presets">${d.presets.map(p => `<button class="chip" data-v="${p[0]}">${esc(p[1])}</button>`).join('')}</div></div><div class="rb-bar">${d.bands.map(b => `<div style="flex:${b.w};--c:${b.color}" data-b="${b.from}"><span>${esc(b.name)}</span><small>${b.from} to ${b.to}</small></div>`).join('')}<i class="rb-mark"></i></div><div class="rb-out" aria-live="polite"></div></div></div>`;
  const out = el.querySelector('.rb-out'), mark = el.querySelector('.rb-mark'), num = el.querySelector('#rbv'), rng = el.querySelector('input[type=range]');
  const pos = x => { let acc = 0; const tot = d.bands.reduce((a, b) => a + b.w, 0); for (const b of d.bands) { if (x <= b.to) return (acc + (x - b.from) / (b.to - b.from + 1) * b.w) / tot * 100; acc += b.w; } return 100; };
  function set(x, from) {
    x = Math.max(d.min, Math.min(d.max, Math.round(+x || 0))); v = x;
    if (from !== 'num') num.value = x; if (from !== 'rng') rng.value = x;
    const b = d.bands.find(b => x >= b.from && x <= b.to);
    mark.style.left = pos(x) + '%';
    el.querySelectorAll('.rb-bar>div').forEach(e => e.classList.toggle('on', +e.dataset.b === b.from));
    const known = d.known[x];
    out.innerHTML = `<b>${x}</b> is a <b style="color:${tone(b.color, 60)}">${esc(b.name.toLowerCase())}</b> port. ${esc(b.note)}${known ? ` <span class="tag sec">${esc(known)}</span>` : ''}`;
  }
  num.oninput = () => set(num.value, 'num'); rng.oninput = () => set(rng.value, 'rng');
  el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => set(b.dataset.v));
  set(v);
}

// Chips strip of key facts.
export function keyfacts(el, d) {
  el.innerHTML = `<div class="facts2">${d.items.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div>`;
}

// Scenario picker: "which one fits?" quick checks inline in a lesson.
export function pick(el, d) {
  let i = 0, score = 0, tall = 0, wide = 0, rows = [0, 0, 0]; const order = shuffle(d.items.map((x, k) => k));
  // The answers of a question are mixed once and measured in that order, because another order can wrap onto another number of lines.
  const mix = d.items.map(it => shuffle(it.o.map((o, k) => k)));
  // Every question gets the room of the longest one, row by row (question, answers, reason), so going to the next one moves nothing.
  const face = (it, n) => `<div class="pk-q">${esc(it.q)}</div><div class="pk-o">${mix[n].map(k => `<button class="chip big">${esc(it.o[k])}</button>`).join('')}</div><div class="pk-f"><span class="pk-g"><b>Yes.</b> ${esc(it.why)} <button class="btn sm" style="margin-left:6px">See score</button></span></div>`;
  const room = () => {
    const box = el.querySelector('.pk2'); if (!box) return;
    if (wide !== el.offsetWidth) {
      wide = el.offsetWidth; tall = 0;
      const t = box.cloneNode(); t.style.cssText = `position:absolute;visibility:hidden;left:0;box-sizing:border-box;width:${box.offsetWidth}px`; t.inert = true; el.style.position = 'relative'; el.append(t);
      rows = [0, 0, 0];
      for (const [n, it] of d.items.entries()) { t.innerHTML = face(it, n); spell(t); rows = rows.map((h, k) => Math.max(h, t.children[k].offsetHeight)); }
      rows.forEach((h, k) => { t.children[k].style.minHeight = `${h}px`; }); tall = t.offsetHeight;
      t.remove();
    }
    box.style.minHeight = `${tall}px`;
    if (box.querySelector('.pk-o')) rows.forEach((h, k) => { box.children[k].style.minHeight = `${h}px`; });
  };
  new ResizeObserver(room).observe(el);
  document.addEventListener('spelled', () => { wide = 0; if (el.isConnected) room(); }, { once: true });
  function draw() {
    paint(); room();
  }
  function paint() {
    if (i >= order.length) { el.innerHTML = fig(d.title, `<span class="hintx">${score} of ${order.length}</span>`) + `<div class="pk2"><div class="pk-q">${score === order.length ? 'Perfect run.' : 'Run it again to lock it in.'}</div><button class="btn pri" data-a="again">Again</button></div></div>`; el.querySelector('[data-a=again]').onclick = () => { i = 0; score = 0; draw(); }; return; }
    const it = d.items[order[i]];
    el.innerHTML = fig(d.title, `<span class="hintx">${i + 1} of ${order.length}</span>`) + `<div class="pk2"><div class="pk-q">${esc(it.q)}</div><div class="pk-o">${mix[order[i]].map(k => `<button class="chip big" data-k="${k}">${esc(it.o[k])}</button>`).join('')}</div><div class="pk-f" aria-live="polite"><span class="pk-g"><b>Yes.</b> ${esc(it.why)} <button class="btn sm" data-a="next" disabled style="margin-left:6px">Next</button></span></div></div></div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.k === it.a; if (ok) score++;
      el.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
      // The feedback was laid out (hidden) with the question, so showing it cannot move the page.
      const g = el.querySelector('.pk-f>span'), v = g.querySelector('b'), nx = g.querySelector('[data-a=next]');
      v.textContent = ok ? 'Yes.' : 'No.'; v.style.color = ok ? 'var(--ok)' : 'var(--bad)'; g.classList.remove('pk-g'); nx.disabled = false;
      nx.onclick = () => { i++; draw(); };
    });
  }
  draw();
}


// Race: TCP vs UDP sending six segments with one loss. Timeline animation.
export function race(el) {
  const T = [], U = [];
  const tx = (L, t0, dur, lbl, dir, o = {}) => L.push({ t0, dur, lbl, dir, ...o });
  tx(T, 0, .5, 'SYN', 1, { ctl: 1 }); tx(T, .5, .5, 'SYN-ACK', -1, { ctl: 1 }); tx(T, 1, .5, 'ACK', 1, { ctl: 1 });
  for (let i = 1; i <= 6; i++) tx(T, 1.5 + (i - 1) * .3, 1, String(i), 1, { n: i, lost: i === 3 ? .45 : 0 });
  [[1, 2], [2, 3], [4, 3], [5, 3], [6, 3]].forEach(([n, a]) => tx(T, 2.5 + (n - 1) * .3, .8, 'ACK ' + a, -1, { ctl: 1, dup: n > 3 }));
  tx(T, 4.4, 1, '3', 1, { n: 3, re: 1 }); tx(T, 5.4, .8, 'ACK 7', -1, { ctl: 1 });
  for (let i = 1; i <= 6; i++) tx(U, (i - 1) * .3, i === 5 ? 1.5 : 1, String(i), 1, { n: i, lost: i === 3 ? .45 : 0 });
  const delT = t => { const out = []; if (t >= 2.5) out.push(1); if (t >= 2.8) out.push(2); if (t >= 5.4) out.push(3, 4, 5, 6); return out; };
  const delU = t => U.filter(p => !p.lost && t >= p.t0 + p.dur).sort((a, b) => (a.t0 + a.dur) - (b.t0 + b.dur)).map(p => p.n);
  const END = 6.4;
  el.innerHTML = fig('TCP vs UDP: the same six segments, one gets lost') + `<div class="racelg"><span><i style="background:var(--ac)"></i>data</span><span><i style="background:var(--mut)"></i>control / ACK</span><span><i style="background:var(--warn)"></i>duplicate ACK</span><span><i style="background:var(--ok)"></i>retransmit</span><span><i style="background:var(--bad)"></i>lost</span></div><svg class="race" width="100%" height="300" role="img" aria-label="Animation: TCP and UDP each send six segments and segment 3 is lost. TCP retransmits it and delivers all six in order. UDP delivers five, out of order." style="cursor:pointer"></svg><div class="racectl"><button class="btn sm pri" data-a="play">Play</button><input type="range" min="0" max="${END * 100}" value="0" aria-label="Timeline"><button class="btn sm" data-a="reset">Reset</button></div><div class="cap" aria-live="polite">Press Play, or drag the timeline. Segment 3 is dropped on both lanes.</div></div>`;
  const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), scrub = el.querySelector('.racectl input'), pb = el.querySelector('[data-a=play]');
  let t = 0, raf = 0, last = 0, playing = false;
  function lane(L, y, name, del, t) {
    const W = svg.clientWidth || 700, x1 = 70, x2 = W - 165;
    let h = `<text x="12" y="${y + 6}" font-size="13" font-weight="600" fill="var(--ink)">${name}</text><line x1="${x1}" y1="${y - 34}" x2="${x1}" y2="${y + 34}" stroke="var(--line2)" stroke-width="3"/><line x1="${x2}" y1="${y - 34}" x2="${x2}" y2="${y + 34}" stroke="var(--line2)" stroke-width="3"/><text x="${x1}" y="${y + 50}" text-anchor="middle" font-size="12" fill="var(--mut)">sender</text><text x="${x2}" y="${y + 50}" text-anchor="middle" font-size="12" fill="var(--mut)">receiver</text>`;
    for (const p of L) {
      const f = (t - p.t0) / p.dur; if (f < 0 || f > 1.02) continue;
      const lostHere = p.lost && f >= p.lost;
      const ff = lostHere ? p.lost : Math.min(f, 1);
      const x = p.dir > 0 ? x1 + (x2 - x1) * ff : x2 - (x2 - x1) * ff;
      const yy = y + (p.ctl ? (p.dir > 0 ? -18 : 18) : 0) + (lostHere ? (f - p.lost) * 60 : 0);
      if (f >= 1 && !lostHere) continue;
      const col = lostHere ? 'var(--bad)' : p.ctl ? (p.dup ? 'var(--warn)' : 'var(--mut)') : p.re ? 'var(--ok)' : 'var(--ac)';
      const w = p.ctl ? 12 + p.lbl.length * 7.5 : 24;
      h += `<g opacity="${lostHere ? Math.max(0, 1 - (f - p.lost) * 2) : 1}"><rect x="${x - w / 2}" y="${yy - 10}" width="${w}" height="20" rx="5" fill="${col}"/><text x="${x}" y="${yy + 4}" text-anchor="middle" font-size="12" font-family="Geist Mono,monospace" font-weight="600" fill="var(--acink)">${p.lbl}</text></g>`;
      if (lostHere && f < 1.02) h += `<text x="${x + 16}" y="${yy - 12}" font-size="12" fill="var(--bad)" font-weight="600">lost</text>`;
    }
    const d = del(t), W2 = svg.clientWidth || 700;
    h += `<text x="${W2 - 146}" y="${y - 22}" font-size="12" fill="var(--mut)">delivered to app</text>`;
    for (let k = 0; k < 6; k++) { const v = d[k]; h += `<rect x="${W2 - 146 + k * 21}" y="${y - 12}" width="18" height="24" rx="4" fill="${v ? 'var(--bg)' : 'none'}" stroke="${v ? (v === k + 1 ? 'var(--ok)' : 'var(--warn)') : 'var(--line)'}" stroke-dasharray="${v ? '' : '3 3'}"/>${v ? `<text x="${W2 - 137 + k * 21}" y="${y + 5}" text-anchor="middle" font-size="12" font-family="Geist Mono,monospace" fill="var(--ink)">${v}</text>` : ''}`; }
    return h;
  }
  const msgs = [[0, 'Press Play, or drag the timeline. Segment 3 is dropped on both lanes.'], [.05, 'TCP must finish a handshake first. UDP starts sending immediately.'], [1.5, 'Both lanes send segments 1 to 6. Segment 3 is dropped in the network.'], [2.6, 'UDP is finished: 5 of 6 arrived, and 5 arrived after 6. The app gets them as they come.'], [3.1, 'The TCP receiver keeps acknowledging 3 (duplicate ACKs, amber) and holds 4 to 6 in a buffer.'], [4.4, 'The TCP sender sees the duplicate ACKs and retransmits 3 (green).'], [5.4, 'TCP hands 1 to 6 to the app, in order. Slower, but complete.']];
  function frame() {
    svg.innerHTML = lane(T, 80, 'TCP', delT, t) + `<line x1="0" x2="100%" y1="150" y2="150" stroke="var(--line)"/>` + lane(U, 220, 'UDP', delU, t);
    cap.textContent = msgs.filter(m => t >= m[0]).pop()[1];
    scrub.value = Math.round(t * 100);
  }
  function tick(now) { t = Math.min(END, t + (now - last) / 1000 * .8); last = now; frame(); if (t < END && playing) raf = requestAnimationFrame(tick); else stop(); }
  function stop() { playing = false; cancelAnimationFrame(raf); pb.textContent = t >= END ? 'Replay' : 'Play'; }
  function play() { if (t >= END) t = 0; playing = true; pb.textContent = 'Pause'; last = performance.now(); raf = requestAnimationFrame(tick); }
  const toggle = () => playing ? stop() : play();
  pb.onclick = toggle; svg.onclick = toggle;
  scrub.oninput = () => { stop(); t = scrub.value / 100; frame(); };
  el.querySelector('[data-a=reset]').onclick = () => { stop(); t = 0; frame(); pb.textContent = 'Play'; };
  new ResizeObserver(() => frame()).observe(svg);
}

// A category color shifted to stay visible on either theme (see --tone in app.css).
export const tone = (c, pct = 30) => `color-mix(in oklab,${c},var(--tone) ${pct}%)`;

// Diagram: nodes, groups and links with clickable nodes and animated flows.
// d.views = [{ name, vb:[w,h], groups:[{x,y,w,h,label,color}], nodes:[{id,x,y,label,sub,color,info}], edges:[[a,b,label?]], flows:[{name,path:[ids],steps:[text per hop],color}], caption }]
// The diagram is built once per view; selecting a node or a flow only repaints it in place, and every
// node's text sits in one stacked box sized to the longest, so clicking nodes never moves the page.
export function diagram(el, d) {
  const views = d.views || [d];
  let vi = 0, sel = null, fi = -1, anim = 0, V = null, N = {};
  // On a phone, a wide diagram is redrawn top to bottom: its own mobile layout if it has one,
  // otherwise the layout transposed (x and y swapped), so it fits the width instead of shrinking.
  let narrow = false;
  const bboxW = v => { const b = layoutDiagram(v, 1e4, false).vb; return b[2] - 28; };
  const phoneView = v => !narrow || bboxW(v) < 400 ? v : phoneLayout(v);
  function phoneLayout(v) {
    if (v.mobile) { const P = v.mobile.pos || {}; return { ...v, wrap: v.mobile.wrap, groups: v.mobile.groups || [], nodes: v.nodes.map(n => P[n.id] ? { ...n, x: P[n.id][0], y: P[n.id][1] } : n) }; }
    const k = v.mk || 1;
    // Swap axes, then close up big vertical gaps so a short chain does not turn into a tall ladder.
    const ys = [...new Set(v.nodes.map(n => n.x))].sort((a, b) => a - b), MAXG = 96;
    const at = [ys[0]]; for (let i = 1; i < ys.length; i++) at.push(at[i - 1] + Math.min(ys[i] - ys[i - 1], MAXG));
    const fy = y => { if (y <= ys[0]) return at[0] - (ys[0] - y); for (let i = 1; i < ys.length; i++) if (y <= ys[i]) return at[i - 1] + (y - ys[i - 1]) * (at[i] - at[i - 1]) / (ys[i] - ys[i - 1]); return at[at.length - 1] + (y - ys[ys.length - 1]); };
    return { ...v, groups: (v.groups || []).map(g => { const y0 = fy(g.x), y1 = fy(g.x + g.w); return { ...g, x: g.y * k, y: y0, w: g.h * k, h: y1 - y0 }; }), nodes: v.nodes.map(n => ({ ...n, x: n.y * k, y: fy(n.x) })) };
  }
  // The layout is made for the width on screen, so it is redone when that changes, and once the fonts are in.
  let width = 0;
  const fit = () => { const w = el.clientWidth - 2; if (w > 0 && w !== width) { width = w; narrow = w < 540; return true; } return false; };
  new ResizeObserver(() => { if (fit()) build(); }).observe(el);
  document.fonts?.ready.then(() => { if (el.isConnected) build(); });
  // Every trace also plays its return leg: the reply retraces the path unless the flow gives its own
  // ret {path, steps} (or an array of steps), or sets ret:false with a retNote for one-way traffic.
  function retOf(f) {
    if (f.ret === false) return null;
    const r = Array.isArray(f.ret) ? { steps: f.ret } : (f.ret || {}), path = r.path || [...f.path].reverse();
    return { path, steps: r.steps || [`The reply retraces the path: ${path.map(id => esc(N[id]?.label || id)).join(' → ')}.`] };
  }
  function build() {
    cancelAnimationFrame(anim);
    fit();
    const v = V = layoutDiagram(phoneView(views[vi]), width || 700, narrow); N = Object.fromEntries(v.nodes.map(n => [n.id, n]));
    if (fi < 0 && sel === null && v.flows?.length) fi = 0;
    let g = '';
    for (const gr of v.groups) g += `<rect x="${gr.x + .5}" y="${gr.y + .5}" width="${gr.w}" height="${gr.h}" rx="12" fill="${gr.color ? `color-mix(in srgb,${gr.color} 7%,transparent)` : 'none'}" stroke="${gr.color ? tone(gr.color, 25) : 'var(--line2)'}" stroke-dasharray="${gr.dash === false ? '' : '5 4'}"/>`;
    v.edges.forEach(([a, b], i) => { const A = N[a], B = N[b]; g += `<line data-e="${i}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`; });
    for (const gr of v.groups) g += `<text x="${gr.at[0]}" y="${gr.at[1] + 14}" class="dgl" fill="${gr.color ? tone(gr.color, 60) : 'var(--ink2)'}">${esc(gr.label)}</text>`;
    // The moving dot slides under labels and boxes, so it never covers their text.
    g += `<circle class="dot" data-fit="ok" r="7" stroke="var(--bg)" stroke-width="2" opacity="0"/>`;
    for (const l of v.labels) g += `<g class="dll"><rect x="${l.x - l.w / 2}" y="${l.y - l.h / 2}" width="${l.w}" height="${l.h}" rx="5"/><text x="${l.x}" y="${l.y + 4.5}">${esc(l.text)}</text></g>`;
    for (const n of v.nodes) {
      const { w, h } = n, x = n.x - w / 2, y = n.y - h / 2;
      g += `<g class="dn" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.label)}"><rect class="dnb" x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="8"/><rect x="${x + 1}" y="${y + 7}" width="4" height="${h - 14}" rx="2" fill="${n.color ? tone(n.color) : 'var(--mut)'}"/><text x="${n.x + 2}" y="${y + (n.lines.length ? 18 : 21)}" class="dnl">${esc(n.label)}</text>${n.lines.map((t, i) => `<text x="${n.x + 2}" y="${y + 34 + 16 * i}" class="dns">${esc(t)}</text>`).join('')}</g>`;
    }
    const [bx0, by0, bw, bh] = v.vb;
    const bar = (views.length > 1 ? `<div class="seg">${views.map((x, i) => `<button data-v="${i}" class="${i === vi ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>` : '');
    const flows = v.flows?.length ? `<div class="dflows"><span class="hintx">Trace:</span>${v.flows.map((f, i) => `<button class="chip" data-f="${i}">${esc(f.name)}</button>`).join('')}</div>` : '';
    // Info: the caption and every node's text share one grid cell (tallest wins); a traced flow replaces it.
    const stack = `<div class="dstk dnodes"><div data-k="cap">${v.caption || 'Click any device to see what it does.'}</div>${v.nodes.map(n => `<div data-k="n:${n.id}"><b>${esc(n.label)}</b> ${n.info || ''}</div>`).join('')}</div>`;
    const fl = v.flows?.length ? `<div class="dstk dflowk" hidden>${v.flows.map((f, i) => { const R = retOf(f); return `<div data-k="f:${i}"><b>${esc(f.name)}</b><div class="dlegs"><div><div class="dret">Request <span>(solid)</span></div><ol class="dsteps">${f.steps.map(t => `<li>${t}</li>`).join('')}</ol></div><div>${R ? `<div class="dret">Return traffic <span>(dashed)</span></div><ol class="dsteps dsr">${R.steps.map(t => `<li>${t}</li>`).join('')}</ol>` : `<div class="dret">Return traffic</div><p class="dnone">${f.retNote || 'One way: nothing comes back on this trace.'}</p>`}</div></div></div>`; }).join('')}</div>` : '';
    el.innerHTML = fig(d.title, bar) + flows + `<div class="dsc"><svg viewBox="${bx0} ${by0} ${bw} ${bh}" width="${bw}" height="${bh}" style="display:block;margin-left:${Math.max(0, Math.floor((width - bw) / 2))}px" role="img" aria-label="${esc(d.title)}">${g}</svg></div><div class="cap dinfo" aria-live="polite">${stack}${fl}</div></div>`;
    const dsc = el.querySelector('.dsc'); dsc.classList.toggle('over', dsc.scrollWidth > dsc.clientWidth + 2);
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vi = +b.dataset.v; sel = null; fi = -1; build(); });
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fi = fi === +b.dataset.f ? -1 : +b.dataset.f; sel = null; paint(); });
    el.querySelectorAll('.dn').forEach(gn => { const f = () => { sel = sel === gn.dataset.id ? null : gn.dataset.id; fi = -1; paint(); }; gn.onclick = f; gn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    paint();
  }
  function paint() {
    cancelAnimationFrame(anim);
    const v = V, flow = fi >= 0 ? v.flows[fi] : null, fcol = flow?.color ? tone(flow.color) : 'var(--ac)';
    const onPath = new Set(); if (flow) for (let i = 0; i < flow.path.length - 1; i++) { onPath.add(flow.path[i] + '|' + flow.path[i + 1]); onPath.add(flow.path[i + 1] + '|' + flow.path[i]); }
    el.querySelectorAll('line[data-e]').forEach(ln => { const [a, b] = v.edges[+ln.dataset.e], hot = onPath.has(a + '|' + b); ln.classList.remove('dret-e', 'mf', 'mr'); ln.setAttribute('stroke', hot ? fcol : 'var(--line2)'); ln.setAttribute('stroke-width', hot ? 3 : 2); });
    el.querySelectorAll('.dn').forEach(gn => {
      const n = N[gn.dataset.id], on = sel === n.id, inP = flow && flow.path.includes(n.id), r = gn.querySelector('.dnb');
      r.setAttribute('fill', on ? `color-mix(in srgb,${n.color || 'var(--ac)'} 16%,var(--bg))` : 'var(--bg)');
      r.setAttribute('stroke', on || inP ? (n.color ? tone(n.color) : fcol) : 'var(--line2)'); r.setAttribute('stroke-width', on || inP ? 2 : 1);
      gn.setAttribute('aria-pressed', on);
    });
    el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('sel', +b.dataset.f === fi));
    const key = flow ? 'f:' + fi : sel ? 'n:' + sel : 'cap';
    // Node texts and flow steps are two stacks; once a flow has been shown the box keeps that height.
    const info = el.querySelector('.dinfo'), fk = el.querySelector('.dflowk');
    info.style.minHeight = Math.max(parseFloat(info.style.minHeight) || 0, info.offsetHeight) + 'px';
    el.querySelector('.dnodes').hidden = !!flow; if (fk) fk.hidden = !flow;
    el.querySelectorAll('.dinfo [data-k]').forEach(x => x.classList.toggle('on', x.dataset.k === key));
    if (flow) info.style.minHeight = Math.max(parseFloat(info.style.minHeight) || 0, info.offsetHeight) + 'px';
    const dot = el.querySelector('.dot'); dot.setAttribute('opacity', 0); dot.setAttribute('fill', fcol); dot.setAttribute('stroke', 'var(--bg)');
    if (!flow) return;
    const R = retOf(flow), fw = flow.path.map(id => N[id]), bw = R ? R.path.map(id => N[id]) : [];
    const box = el.querySelector(`[data-k="f:${fi}"]`), lisF = box.querySelectorAll('ol:not(.dsr) li'), lisR = box.querySelectorAll('ol.dsr li');
    // Return edges: dashed, with dashes marching toward the sender.
    const rdir = {}; if (R) for (let i = 0; i < R.path.length - 1; i++) { const k = R.path[i] + '|' + R.path[i + 1]; if (!(k in rdir)) rdir[k] = 1; }
    const legs = phase => el.querySelectorAll('line[data-e]').forEach(ln => {
      const [a, b] = v.edges[+ln.dataset.e], back = phase === 'ret' && (rdir[a + '|' + b] || rdir[b + '|' + a]);
      ln.classList.toggle('dret-e', !!back); ln.classList.toggle('mf', !!back && !!rdir[a + '|' + b]); ln.classList.toggle('mr', !!back && !rdir[a + '|' + b]);
      if (back) { ln.setAttribute('stroke', fcol); ln.setAttribute('stroke-width', 2.6); }
      else if (onPath.has(a + '|' + b)) { ln.setAttribute('stroke', fcol); ln.setAttribute('stroke-width', 3); }
      else { ln.setAttribute('stroke', 'var(--line2)'); ln.setAttribute('stroke-width', 2); }
    });
    const segDur = 700, gap = 450, t1 = (fw.length - 1) * segDur, t2 = R ? t1 + gap + (bw.length - 1) * segDur : t1, loop = t2 + 1400;
    const mark = (lis, k) => lis.forEach((li, j) => li.classList.toggle('on', j === k));
    const leg = (pts, lis, e) => {
      const k = Math.min(pts.length - 2, Math.floor(e / segDur)), f = Math.min(1, (e - k * segDur) / segDur), A = pts[k], B = pts[k + 1];
      dot.setAttribute('cx', A.x + (B.x - A.x) * f); dot.setAttribute('cy', A.y + (B.y - A.y) * f);
      mark(lis, lis.length === 1 ? 0 : e >= (pts.length - 1) * segDur ? Math.min(lis.length - 1, pts.length - 1) : Math.min(lis.length - 1, k + (f > .5 ? 1 : 0)));
    };
    if (RM) { legs(R ? 'ret' : 'fwd'); mark(lisF, -1); return; }
    let phase = '', t0 = performance.now();
    const tick = now => {
      const e = Math.max(0, now - t0) % loop, p = !R || e < t1 + gap ? 'fwd' : 'ret';
      if (p !== phase) { phase = p; legs(p); dot.setAttribute('opacity', 1); dot.setAttribute('fill', p === 'ret' ? 'var(--bg)' : fcol); dot.setAttribute('stroke', p === 'ret' ? fcol : 'var(--bg)'); dot.setAttribute('stroke-width', p === 'ret' ? 3 : 2); }
      if (p === 'fwd') { mark(lisR, -1); if (e <= t1 || !R) leg(fw, lisF, Math.min(e, t1)); }
      else { mark(lisF, -1); leg(bw, lisR, Math.min(e - t1 - gap, t2 - t1 - gap)); }
      dot.setAttribute('opacity', e > t2 + 500 ? 0 : 1);
      anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }
  build();
}

// Layers: packet or stack rows. step:true walks through rows one at a time.
// d = { title, rows:[{label, parts:[[text,color,grow?]], note}], step }
export function layers(el, d) {
  let k = d.step ? 0 : -1;
  function draw() {
    el.innerHTML = fig(d.title, d.step ? `<button class="btn sm" data-a="back" ${k <= 0 ? 'disabled' : ''}>Back</button><button class="btn sm pri" data-a="next">${k >= d.rows.length - 1 ? 'Start over' : 'Next'}</button>` : '') +
      `<div class="lay">${d.rows.map((r, i) => `<div class="lrow${d.step ? (i === k ? ' on' : i > k ? ' fut' : ' past') : ''}" data-i="${i}"><div class="ll">${r.label}</div><div class="lp">${r.parts.map(p => `<span style="background:${p[1]};flex:${p[2] || 'none'}">${esc(p[0])}</span>`).join('')}</div></div>`).join('')}</div>` +
      `<div class="cap" aria-live="polite">${d.step ? `<div class="dstk">${d.rows.map((r, i) => `<div class="${i === k ? 'on' : ''}"><b>${r.label}.</b> ${r.note || ''}</div>`).join('')}</div>` : (d.caption || '')}</div></div>`;
    if (!d.step) return;
    el.querySelector('[data-a=next]').onclick = () => { k = (k + 1) % d.rows.length; draw(); };
    el.querySelector('[data-a=back]').onclick = () => { k = Math.max(0, k - 1); draw(); };
    el.querySelectorAll('.lrow').forEach(r => r.onclick = () => { k = +r.dataset.i; draw(); });
  }
  draw();
}

// Compare: tabbed panels of HTML (often small SVG) with a caption each.
export function compare(el, d) {
  const tb = d.table ? ctable(['', ...d.tabs.map(t => t.name)], d.table.map(r => [esc(r[0]), ...r.slice(1).map(esc)])) : '';
  el.innerHTML = fig(d.title, `<div class="seg">${tb ? `<button data-i="-1">Side by side</button>` : ''}${d.tabs.map((x, j) => `<button data-i="${j}">${esc(x.name)}</button>`).join('')}</div>`) + (tb ? `<div class="cmpv">${tb}</div>` : '') + `<div class="cmpstack">${d.tabs.map((t, j) => `<div class="cmpt" data-t="${j}"><div class="cmpbody">${t.html}</div><div class="cap">${t.caption || ''}</div></div>`).join('')}</div></div>`;
  const tv = el.querySelector('.cmpv'), st = el.querySelector('.cmpstack');
  const show = i => { el.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); if (tv) { tv.hidden = i !== -1; st.hidden = i === -1; } el.querySelectorAll('.cmpt').forEach(t => { const on = +t.dataset.t === i; t.classList.toggle('on', on); t.setAttribute('aria-hidden', !on); }); };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => show(+b.dataset.i));
  show(tb ? -1 : 0);
}

// Matrix: who manages what. d = { title, cols, rows, cells:[[...per col 0|1]], a:'You', b:'Provider' }
export function matrix(el, d) {
  let c = d.start ?? 1;
  function draw() {
    el.innerHTML = fig(d.title, `<span class="hintx">Click a column</span>`) + `<div class="mx" style="--n:${d.cols.length}"><div></div>${d.cols.map((x, j) => `<button class="mxh${j === c ? ' on' : ''}" data-c="${j}">${esc(x)}</button>`).join('')}${d.rows.map((r, i) => `<div class="mxr">${esc(r)}</div>${d.cols.map((x, j) => `<div class="mxc ${d.cells[i][j] ? 'p' : 'y'}${j === c ? ' on' : ''}" data-c="${j}"></div>`).join('')}`).join('')}</div><div class="mxlg"><span><i class="y"></i>${esc(d.a)}</span><span><i class="p"></i>${esc(d.b)}</span></div><div class="cap"><div class="dstk">${d.cols.map((x, j) => `<div class="${j === c ? 'on' : ''}"><b>${esc(x)}:</b> ${esc(d.a.toLowerCase())} manage ${d.rows.filter((r, i) => !d.cells[i][j]).length} of ${d.rows.length} layers. ${d.notes?.[j] || ''}</div>`).join('')}</div></div></div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { c = +b.dataset.c; draw(); });
  }
  draw();
}

export const COMPONENTS = { diagram, layers, compare, matrix, race, explorer, sorter, matcher, flipgrid, rangebar, keyfacts, pick };
