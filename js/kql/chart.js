// Draws what `render` asks for. Text is HTML and only the marks are drawn, so nothing shrinks on a phone.
// The console keeps the result table under the chart, so every value can still be read as text.
import { show } from './engine.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HUE = ['--d1', '--d3', '--d2', '--d5'], isNum = t => /^(int|long|real)$/.test(t);
const short = n => (Math.abs(n) >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : Math.abs(n) >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : String(+n.toFixed(2)));
function top(v) { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(x => x >= v) || 1; }
const day = (t, wide) => { const d = new Date(t).toISOString(); return wide ? `${d.slice(5, 7)}-${d.slice(8, 10)}` : d.slice(11, 16); };

// Turns a result into { x: [values], time: bool, series: [{ n, y: [numbers] }] }, or null when there is nothing to draw.
export function shape({ cols, rows }) {
  if (!rows.length) return null;
  const lists = cols.map((c, i) => (c.t === 'dynamic' && Array.isArray(rows[0][i]) ? i : -1)).filter(i => i >= 0), ax = lists.find(i => /^\d{4}-\d\d-\d\dT/.test(rows[0][i][0]));
  if (ax !== undefined) {                 // from make-series: one row per line
    const names = cols.map((c, i) => i).filter(i => cols[i].t === 'string'), ys = lists.filter(i => i !== ax && typeof rows[0][i][0] === 'number');
    return { time: true, x: rows[0][ax].map(v => Date.parse(v)), series: rows.flatMap(r => ys.map(i => ({ n: [...names.map(k => r[k]), ...(ys.length > 1 || !names.length ? [cols[i].n] : [])].join(' '), y: r[i] }))) };
  }
  const xi = Math.max(0, cols.findIndex(c => c.t === 'datetime')), ys = cols.map((c, i) => i).filter(i => i !== xi && isNum(cols[i].t)), by = cols.findIndex((c, i) => i !== xi && c.t === 'string');
  if (!ys.length) return null;
  const time = cols[xi].t === 'datetime', x = [...new Set(rows.map(r => r[xi]))]; if (time) x.sort((a, b) => a - b);
  const at = new Map(x.map((v, i) => [v, i])), m = new Map();
  for (const r of rows) for (const i of ys) { const n = by >= 0 ? r[by] + (ys.length > 1 ? ` ${cols[i].n}` : '') : cols[i].n; if (!m.has(n)) m.set(n, Array(x.length).fill(0)); m.get(n)[at.get(r[xi])] += r[i] ?? 0; }
  return { time, x: time ? x : x.map(v => show(v, cols[xi].t) || '(empty)'), series: [...m].map(([n, y]) => ({ n, y })) };
}

export function chart(r, kind = 'timechart', max = 4) {
  const s = shape(r); if (!s) return '';
  let list = [...s.series].sort((a, b) => b.y.reduce((p, q) => p + q, 0) - a.y.reduce((p, q) => p + q, 0));
  if (list.length > max) list = [...list.slice(0, max - 1), { n: `${list.length - max + 1} others`, y: s.x.map((_, i) => list.slice(max - 1).reduce((a, z) => a + (z.y[i] || 0), 0)) }];
  const key = list.length > 1 ? `<div class="ch-k">${list.map((z, i) => `<span><i style="--c:var(${HUE[i]})"></i>${esc(z.n)}</span>`).join('')}</div>` : '';
  const say = i => (s.time ? `${day(s.x[i], 1)} ${day(s.x[i])}` : s.x[i]), tip = i => esc(`${say(i)}: ${list.map(z => `${list.length > 1 ? z.n + ' ' : ''}${z.y[i] ?? 0}`).join(', ')}`);
  if (!s.time && !/^(timechart|linechart|areachart)$/.test(kind)) {      // names on one side, bars beside them
    const n = Math.min(12, s.x.length), sum = s.x.map((_, i) => list.reduce((a, z) => a + z.y[i], 0)), hi = Math.max(...sum, 1);
    return `<div class="ch">${key}<div class="ch-b">${s.x.slice(0, n).map((v, i) => `<span>${esc(v)}</span><div title="${tip(i)}">${list.map((z, k) => (z.y[i] ? `<i style="width:${z.y[i] / hi * 100}%;--c:var(${HUE[k]})"></i>` : '')).join('')}<b>${short(sum[i])}</b></div>`).join('')}</div>${s.x.length > n ? `<p>First ${n} of ${s.x.length} shown. The table has all of them.</p>` : ''}</div>`;
  }
  const n = s.x.length, cols = /column|bar/.test(kind), hi = top(Math.max(...(cols ? s.x.map((_, i) => list.reduce((a, z) => a + z.y[i], 0)) : list.flatMap(z => z.y)), 1));
  const lo = s.time ? Math.min(...s.x) : 0, w = (s.time ? Math.max(...s.x) - lo : n - 1) || 1, px = i => (n === 1 ? 50 : s.time ? (s.x[i] - lo) / w * 100 : i / w * 100), wide = s.time && w > 36 * 36e5;
  const marks = cols ? `<div class="ch-c">${s.x.map((_, i) => `<div>${list.map((z, k) => (z.y[i] ? `<i style="height:${z.y[i] / hi * 100}%;--c:var(${HUE[k]})"></i>` : '')).join('')}</div>`).join('')}</div>`
    : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${list.map((z, k) => `<polyline points="${z.y.map((v, i) => `${px(i).toFixed(2)},${(100 - v / hi * 100).toFixed(2)}`).join(' ')}" style="stroke:var(${HUE[k]})"/>`).join('')}</svg>`;
  const steps = Math.min(4, n - 1) || 1, ticks = [...new Set(Array.from({ length: steps + 1 }, (_, k) => (s.time ? s.x.reduce((b, v, i) => (Math.abs(v - lo - w * k / steps) < Math.abs(s.x[b] - lo - w * k / steps) ? i : b), 0) : Math.round(k * (n - 1) / steps))))];
  return `<div class="ch">${key}<div class="ch-p"><div class="ch-y"><span>${short(hi)}</span><span>${short(hi / 2)}</span><span>0</span></div><div class="ch-m">${marks}<div class="ch-h">${s.x.map((_, i) => `<span title="${tip(i)}"></span>`).join('')}</div></div>
<div class="ch-x">${ticks.map(i => `<span style="left:${cols ? (i + .5) / n * 100 : px(i)}%">${esc(s.time ? day(s.x[i], wide) : s.x[i])}</span>`).join('')}</div></div></div>`;
}
