// Figures for lesson 3.1d: the blast radius map, a practice threat analytics report, and the same sign-ins as rows and as a graph.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const saver = async () => (await import('../../js/store.js')).store;       // loaded late, because tools/check.js reads lessons without a page
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- blast radius ---------- */
// Every way from one node to a critical asset, over the connections that are not removed. Seven steps at most, as in the portal.
export function paths(d, from, cut = new Set()) {
  const out = [], crit = new Set(d.nodes.filter(n => n.crit).map(n => n.id));
  const walk = (at, seen, edges) => {
    if (edges.length && crit.has(at)) out.push({ nodes: seen, edges });
    if (edges.length === 7) return;
    d.edges.forEach(([a, b], i) => { if (a === at && !cut.has(i) && !seen.includes(b)) walk(b, [...seen, b], [...edges, i]); });
  };
  walk(from, [from], []);
  return out;
}
// d: { title, nodes: [{ id, t: name, k: kind, x: 0 to 100, y: row, crit }], edges: [[from, to, type]],
//      tasks: [{ id, t, q, from: nodes that must be tried, safe: asset, cuts: allowed, see: true for looking only, note }], end }
export async function blast(el, d) {
  const store = await saver(), done = id => store.get().labs['blast:' + id], N = Object.fromEntries(d.nodes.map(n => [n.id, n]));
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), from = null, cut = new Set();
  const ROW = 82, H = Math.max(...d.nodes.map(n => n.y)) * ROW + 66, y = n => n.y * ROW + 33;
  const mid = ([a, b]) => { const A = N[a], B = N[b], f = .5; return [A.x + (B.x - A.x) * f, y(A) + (y(B) - y(A)) * f]; };
  el.innerHTML = `<div class="fig l31d-b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l31d-m" style="height:${H}px"><svg aria-hidden="true">${d.edges.map(([a, b], i) => `<line data-l="${i}" x1="${N[a].x}%" y1="${y(N[a])}" x2="${N[b].x}%" y2="${y(N[b])}"/>`).join('')}</svg>
${d.edges.map((e, i) => { const [x, t] = mid(e); return `<button class="l31d-e" data-e="${i}" style="left:${x}%;top:${t}px" aria-label="Connection ${i + 1}: ${esc(N[e[0]].t)} ${esc(e[2])} ${esc(N[e[1]].t)}">${i + 1}</button>`; }).join('')}
${d.nodes.map(n => `<button class="l31d-n${n.crit ? ' crit' : ''}" data-n="${n.id}" style="left:${n.x}%;top:${y(n)}px"><b>${esc(n.t)}</b><span>${esc(n.k)}</span></button>`).join('')}</div>
<div class="l31d-s"><div><b data-s="a"></b><span>critical assets in reach</span></div><div><b data-s="p"></b><span>paths open</span></div><div><b data-s="c"></b><span>connections removed</span></div></div>
<div class="l31d-p"></div><div class="kq-msg" role="status"></div>
<div class="kq-bar"><button class="btn" data-a="reset">Start over</button></div>
<details class="kq-sch"><summary>The 12 connections in words</summary><div class="l31d-w">${d.edges.map(([a, b, t], i) => `<button data-e="${i}"><i>${i + 1}</i><span>${esc(N[a].t)} <em>${esc(t)}</em> ${esc(N[b].t)}</span></button>`).join('')}</div></details>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = s => el.querySelector(s), msg = $('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const list = ns => ns.map(id => N[id].t).join(' and ');
  function judge(open) {
    const t = d.tasks[cur], finish = () => { if (!done(t.id)) store.set(s => { s.labs['blast:' + t.id] = Date.now(); }); say('ok', 'Right', t.note); };
    if (!from) return say('', 'Nothing is marked yet', 'Tap a node to mark it as compromised.');
    if (t.see) return from === t.from[0] ? finish() : say('', `${esc(N[from].t)} is marked`, open.length ? `It reaches ${many(new Set(open.map(p => p.nodes.at(-1))).size, 'critical asset')}. The task asks about ${list(t.from)}.` : `No blast radius found. The task asks about ${list(t.from)}.`);
    const left = t.from.filter(f => paths(d, f, cut).some(p => p.nodes.at(-1) === t.safe));
    if (!cut.size) return say('', 'Now remove a connection', 'Tap a number on a line. Look for a line that many paths share.');
    if (cut.size > t.cuts) return say('bad', `${cut.size} connections removed`, `It can be done with ${t.cuts}. Tap a number again to put the connection back.`);
    if (left.length) return say('bad', `${N[t.safe].t} is still in reach`, `There is still a way from ${list(left)}. Mark ${left.length > 1 ? 'each' : 'it'} to see the path.`);
    finish();
  }
  function draw() {
    const all = from ? paths(d, from) : [], open = from ? paths(d, from, cut) : [], hot = new Set(open.flatMap(p => p.edges)), lit = new Set(open.flatMap(p => p.nodes));
    el.querySelectorAll('[data-l]').forEach((l, i) => { l.setAttribute('class', cut.has(i) ? 'cut' : hot.has(i) ? 'hot' : ''); });
    el.querySelectorAll('[data-e]').forEach(b => { const i = +b.dataset.e; b.classList.toggle('cut', cut.has(i)); b.classList.toggle('hot', hot.has(i)); b.setAttribute('aria-pressed', cut.has(i)); });
    el.querySelectorAll('[data-n]').forEach(b => { const n = b.dataset.n; b.classList.toggle('src', n === from); b.classList.toggle('hot', lit.has(n) && n !== from); b.setAttribute('aria-pressed', n === from); });
    $('[data-s=a]').textContent = new Set(open.map(p => p.nodes.at(-1))).size; $('[data-s=p]').textContent = open.length; $('[data-s=c]').textContent = cut.size;
    $('.l31d-p').innerHTML = all.length ? all.map(p => { const ok = !p.edges.some(e => cut.has(e)); return `<div class="${ok ? '' : 'gone'}"><b>${ok ? 'Open' : 'Cut'}</b><span>${p.nodes.map(n => esc(N[n].t)).join(' &rsaquo; ')}</span></div>`; }).join('') : `<p>${from ? `No path leads from ${esc(N[from].t)} to a critical asset.` : 'Paths to critical assets show here.'}</p>`;
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    judge(open); el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('done', !!done(d.tasks[i].id)); });
  }
  const go = i => { cur = i; from = d.tasks[i].start || null; cut = new Set(); draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { from = from === b.dataset.n ? null : b.dataset.n; draw(); }; });
  el.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => { const i = +b.dataset.e; cut.has(i) ? cut.delete(i) : cut.add(i); draw(); }; });
  $('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

/* ---------- a threat analytics report, and the manager's questions ---------- */
// d: { title, name, tabs: [[name, html]], asks: [{ id, q, a: tab index, why: { tab index: text }, note }], end }
export async function report(el, d) {
  const store = await saver(), done = id => store.get().labs['report:' + id];
  let cur = Math.max(0, d.asks.findIndex(x => !done(x.id))), tab = 0;
  el.innerHTML = `<div class="fig l31d-r"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Made-up threat, real layout of tabs</span></div>
<div class="kq-task"><div class="kq-nav l31d-q" role="tablist" aria-label="Questions">${d.asks.map((x, i) => `<button data-i="${i}" role="tab" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div><div class="dstk kq-q">${d.asks.map((x, i) => `<div data-q="${i}"><p>${x.q}</p></div>`).join('')}</div></div>
<h4>${esc(d.name)}</h4><div class="l31d-t" role="tablist" aria-label="Report">${d.tabs.map(([n], i) => `<button role="tab" data-t="${i}">${esc(n)}</button>`).join('')}</div><div class="dstk l31d-c">${d.tabs.map(([, h], i) => `<div data-c="${i}">${h}</div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="use">This tab answers it</button><button class="btn" data-a="next">Next question</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const on = (sel, n) => el.querySelectorAll(sel).forEach((x, i) => { x.classList.toggle('on', i === n); x.setAttribute(x.tagName === 'BUTTON' ? 'aria-selected' : 'aria-hidden', x.tagName === 'BUTTON' ? i === n : i !== n); });
  const draw = () => { on('[data-i]', cur); on('[data-q]', cur); on('[data-t]', tab); on('[data-c]', tab); el.querySelectorAll('[data-i]').forEach((b, i) => b.classList.toggle('done', !!done(d.asks[i].id))); };
  const idle = () => say('', 'Open the tabs', 'When the open tab answers the question, select the button.');
  const go = i => { cur = i; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-t]').forEach((b, i) => { b.onclick = () => { tab = i; draw(); idle(); }; });
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % d.asks.length);
  el.querySelector('[data-a=use]').onclick = () => {
    const x = d.asks[cur];
    if (tab !== x.a) return say('bad', 'Not this tab', x.why?.[tab] || 'It does not hold the answer. Read the question again and open another tab.');
    if (!done(x.id)) store.set(s => { s.labs['report:' + x.id] = Date.now(); });
    draw(); say('ok', 'Yes', x.note);
  };
  go(cur);
}

/* ---------- the same facts as rows and as a graph ---------- */
// d: { title, q, from, to, by: column names, end }
export function rowsgraph(el, d) {
  const r = run(d.q, DB), i = n => r.cols.findIndex(c => c.n === n), f = i(d.from), t = i(d.to), b = i(d.by), chain = [];
  for (let at = r.rows.find(x => !r.rows.some(z => z[t] === x[f])); at; at = r.rows.find(x => x[f] === at[t])) chain.push(at);
  el.innerHTML = `<div class="fig l31d-g"><div class="bar"><b>${esc(d.title)}</b></div><div class="l31d-2"><div><p>As rows</p><div class="kq-out"><table class="kq-t"><thead><tr>${r.cols.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map((v, k) => `<td data-l="${esc(r.cols[k].n)}">${esc(show(v, r.cols[k].t))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
<div><p>As a graph</p><ol><li><b>${esc(chain[0][f])}</b><small>node</small></li>${chain.map(x => `<li class="ed"><span>${esc(x[b])} signed in to</span><small>edge</small></li><li><b>${esc(x[t])}</b><small>node</small></li>`).join('')}</ol></div></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}
