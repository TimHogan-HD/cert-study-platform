// Figures for lesson 3.2b: a notebook whose outputs are worked out from the practice data, and an AI assistant that uses the Sentinel MCP server.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const saver = async () => (await import('../../js/store.js')).store;       // loaded late, because tools/check.js reads lessons without a page
const table = r => `<table class="kq-t"><thead><tr>${r.cols.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${x.map((v, k) => `<td data-l="${esc(r.cols[k].n)}">${esc(typeof v === 'number' ? v.toLocaleString('en-US') : show(v, r.cols[k].t))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// The same work as the notebook, in KQL, so that every number on the page comes from the practice data.
export const STEADY = `CommonSecurityLog
| where DeviceAction == "accept"
| sort by SourceIP asc, DestinationIP asc, TimeGenerated asc
| extend Gap = iff(SourceIP == prev(SourceIP) and DestinationIP == prev(DestinationIP), datetime_diff('second', TimeGenerated, prev(TimeGenerated)), long(null))
| summarize Gaps = countif(isnotnull(Gap)), Average = round(avg(Gap)), Spread = round(stdev(Gap)) by SourceIP, DestinationIP
| where Gaps >= 5
| sort by Spread asc
| take 4`;
// d: { title, cells: [{ md } or { code, does, q: query for the output, text: output in words, dots: true, label }], end }
export function notebook(el, d) {
  let n = 0;
  // Each line has its own scale, so an even rhythm looks even, whether it lasts hours or days.
  const dots = () => `<div class="l32b-d">${run(STEADY, DB).rows.slice(0, 3).map(([src, dst]) => {
    const ts = run(`CommonSecurityLog | where DeviceAction == "accept" and SourceIP == "${src}" and DestinationIP == "${dst}" | sort by TimeGenerated asc | project T = tolong(datetime_diff('second', TimeGenerated, datetime(2026-12-08)))`, DB).rows.map(r => r[0]), a = ts[0], len = ts.at(-1) - a;
    return `<div><span>${esc(src)} to ${esc(dst)}<small>${len < 86400 ? `${(len / 3600).toFixed(1)} hours` : `${Math.round(len / 86400)} days`}</small></span><i>${ts.map(t => `<u style="left:${((t - a) / len * 99).toFixed(2)}%"></u>`).join('')}</i></div>`;
  }).join('')}</div>`;
  el.innerHTML = `<div class="fig l32b-n"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Practice data</span></div>${d.cells.map(c => c.md ? `<div class="md">${c.md}</div>` : `<div class="cell"><p>${c.does}</p><div class="in"><b>[${++n}]</b><pre>${esc(c.code)}</pre></div>${c.q || c.text || c.dots ? `<div class="out"><small>${c.label || 'Output'}</small>${c.q ? `<div class="kq-out">${table(run(c.q, DB))}</div>` : ''}${c.text ? `<p>${c.text}</p>` : ''}${c.dots ? dots() : ''}</div>` : ''}</div>`).join('')}${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

/* ---------- which collection answers it, and with which permission ---------- */
// d: { title, sets: [[key, name, about]], roles: [[key, text]], tasks: [{ id, q, set, role, why: { key: text }, calls: [[tool, answer]], note }], end }
export async function askmcp(el, d) {
  const store = await saver(), done = id => store.get().labs['mcp:' + id];
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s = {};
  const chips = (k, list) => list.map(([v, t]) => `<button class="chip" data-k="${k}" data-v="${v}">${esc(t)}</button>`).join('');
  const rows = Math.max(...d.tasks.map(t => t.calls.length));
  el.innerHTML = `<div class="fig l32b-m"><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-task"><div class="kq-nav l32b-nav" role="tablist" aria-label="Questions">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>You type: "<b>${t.q}</b>"</p></div>`).join('')}</div></div>
<div class="l32b-c"><p>Which collection has the tool?</p><div>${chips('set', d.sets)}</div><p>What does your account need?</p><div>${chips('role', d.roles)}</div></div>
<p class="l32b-h">What the assistant does</p><div class="l32b-t">${Array.from({ length: rows }, () => '<div><code></code><span></span></div>').join('')}</div>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn pri" data-a="ask">Ask the assistant</button><button class="btn" data-a="reset">Start over</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const calls = list => el.querySelectorAll('.l32b-t>div').forEach((r, i) => { const c = list[i]; r.className = c ? 'on' : ''; r.querySelector('code').textContent = c ? c[0] : ''; r.querySelector('span').innerHTML = c ? c[1] : ''; });
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
  }
  const start = i => { cur = i; s = {}; draw(); calls([]); say('', 'Choose both', 'Then ask the assistant and see which tools it calls.'); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => start(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); calls([]); say('', 'Ready', 'Ask the assistant when both lines are set.'); }; });
  el.querySelector('[data-a=reset]').onclick = () => start(cur);
  el.querySelector('[data-a=ask]').onclick = () => {
    const t = d.tasks[cur];
    if (!s.set || !s.role) return say('', 'Choose both', 'Pick a collection and what the account needs.');
    if (s.set !== t.set) return say('bad', 'No tool for that here', t.why[s.set]);
    if (s.role !== t.role) return say('bad', 'Look at the permission', t.why[s.role] || t.why.role);
    if (!done(t.id)) store.set(x => { x.labs['mcp:' + t.id] = Date.now(); });
    draw(); calls(t.calls); say('ok', 'Answered', t.note);
  };
  start(cur);
}
