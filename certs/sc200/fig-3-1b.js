// Figures for lesson 3.1b: join kinds side by side, a table before and after one step, and the beat of a beacon.
// Every table and count comes from running the query on the practice data.
import { run, show } from '../../js/kql/engine.js';
import { chart } from '../../js/kql/chart.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bar = (title, extra = '') => `<div class="bar"><b>${esc(title)}</b>${extra}</div>`;
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// Rows as a table. tint(row) gives a colour or nothing.
function grid(r, tint, max = 12) {
  const w = r.cols.map((c, i) => (r.rows.some(x => show(x[i], c.t).length > 34) ? 'w' : /int|long|real/.test(c.t) ? 'r' : ''));
  return `<table class="kq-t"><thead><tr>${r.cols.map((c, i) => `<th class="${w[i]}">${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0, max).map(x => { const g = tint?.(x); return `<tr${g ? ` style="--g:${g}"` : ''}>${x.map((v, i) => `<td data-l="${esc(r.cols[i].n)}" class="${w[i]}">${esc(show(v, r.cols[i].t)) || '<span class="l31b-0">empty</span>'}</td>`).join('')}</tr>`; }).join('')}</tbody></table>`;
}

/* ---------- the same two tables, joined in every way ---------- */
// d: { title, left, right: queries, on, names: [left, right], hues: { value: colour }, kinds: [[kind, what it keeps, use]], end }
export function joinkinds(el, d) {
  const L = run(d.left, DB), R = run(d.right, DB), hue = r => `var(${d.hues[r.find(v => d.hues[v])] || '--line2'})`;
  const res = d.kinds.map(([k]) => run(`${d.left}\n| join kind=${k} (${d.right}) on ${d.on}\n| sort by ${k === 'rightanti' ? d.on : 'Time'} asc`, DB));
  el.innerHTML = `<div class="fig l31b-j">${bar(d.title, '<span class="hintx">Pick a kind</span>')}
<div class="l31b-src">${[L, R].map((r, i) => `<div><h4>${d.names[i]} <span>${many(r.rows.length, 'row')}</span></h4><div class="kq-out">${grid(r, hue)}</div></div>`).join('')}</div>
<div class="l31b-k" role="tablist" aria-label="Kinds of join">${d.kinds.map(([k, t], i) => `<button role="tab" data-i="${i}"><code>${k}</code><b>${res[i].rows.length}</b><span>${t}</span></button>`).join('')}</div>
<div class="dstk l31b-r">${d.kinds.map(([k, , use], i) => `<div data-r="${i}"><h4><code>${k}</code> gives ${many(res[i].rows.length, 'row')}</h4><p>${use}</p><div class="kq-out">${grid(res[i], hue)}</div></div>`).join('')}</div>
${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const go = n => {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-selected', i === n); });
    el.querySelectorAll('[data-r]').forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-hidden', i !== n); });
  };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  go(0);
}

/* ---------- one step, before and after ---------- */
// d: { title, parts: [{ t: heading, q: query, mark: last step to print, chart: kind, hues: {} , max }], end }
export async function beforeafter(el, d) {
  const { paint } = await import('../../js/kql/console.js');       // loaded here, because tools/check.js reads lessons without a page
  el.innerHTML = `<div class="fig kg l31b-ba">${bar(d.title)}<div class="l31b-2${d.wide ? ' one' : ''}">${d.parts.map(p => {
    const r = run(p.q, DB), hue = p.hues && (x => { const k = x.find(v => p.hues[v]); return k && `var(${p.hues[k]})`; });
    return `<div><p>${p.t}</p>${p.code ? `<pre>${paint(p.code)}</pre>` : ''}${p.chart ? `<div class="l31b-c">${chart(r, p.chart)}</div>` : `<div class="kq-out">${grid(r, hue, p.max)}</div>`}</div>`;
  }).join('')}</div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

/* ---------- a beacon next to a person ---------- */
// Each dot is one connection. d: { title, from, to: times on December 14, lanes: [{ t, q: query with a Timestamp column, text, bad }], end }
export function beat(el, d) {
  const a = Date.parse(d.from), b = Date.parse(d.to), x = t => `${((t - a) / (b - a) * 100).toFixed(2)}%`, H = 36e5;
  const hours = Array.from({ length: Math.round((b - a) / H) + 1 }, (_, i) => a + i * H);
  el.innerHTML = `<div class="fig l31b-b">${bar(d.title)}${d.lanes.map(l => {
    const r = run(l.q, DB), ti = r.cols.findIndex(c => c.n === 'Timestamp'), at = r.rows.map(v => v[ti]).filter(t => t >= a && t <= b).sort((p, q) => p - q);
    const gap = at.slice(1).map((t, i) => Math.round((t - at[i]) / 6e4)), lo = Math.min(...gap), hi = Math.max(...gap);
    return `<div class="l31b-l"><h4>${esc(l.t)}</h4><p>${l.text}</p><div class="l31b-d${l.bad ? ' bad' : ''}">${at.map(t => `<i style="left:${x(t)}"></i>`).join('')}</div><div class="l31b-n"><span><b>${at.length}</b> connections</span><span>Shortest gap <b>${lo} min</b></span><span>Longest gap <b>${hi} min</b></span></div></div>`;
  }).join('')}<div class="l31b-x">${hours.map((t, i) => `<span${i % 2 ? ' class="odd"' : ''} style="left:${x(t)}">${new Date(t).toISOString().slice(11, 16)}</span>`).join('')}</div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}
