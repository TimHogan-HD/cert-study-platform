// Figures for lesson 3.2a: choose a long-range search, the window of a KQL job, and a summary rule on the practice data.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const saver = async () => (await import('../../js/store.js')).store;       // loaded late, because tools/check.js reads lessons without a page
const say = (el, k, h, t) => { const m = el.querySelector('.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${h}</b><span>${t}</span>`; };
const tabs = (tasks, label) => `<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="${label}">${tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>`;
const seg = (k, label, opts) => `<div class="l32a-c"><b>${label}</b><div role="group" aria-label="${label}">${opts.map(([v, t]) => `<button class="chip" data-k="${k}" data-v="${v}">${esc(t)}</button>`).join('')}</div></div>`;
const mark = (el, cur, tasks, done) => {
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
  el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
};

/* ---------- which long-range search fits ---------- */
export const TOOLS = [['hunt', 'Hunting query'], ['job', 'KQL job'], ['sum', 'Summary rule'], ['search', 'Search job'], ['restore', 'Restore']];
// w: where the data is (now, old, lake, next), n: what you need (look, rows, totals, many), r: how often (once, again). Answers [fit, reason].
export function fit(tool, { w, n, r }) {
  const no = t => ['no', t], ok = t => ['ok', t], part = t => ['part', t];
  if (tool === 'sum') return w !== 'next' ? no('It cannot go back. It starts with new data.') : n !== 'totals' ? no('It keeps totals, not the rows behind them.') : r === 'once' ? no('It always runs on a schedule.') : ok('Small totals from each new batch, kept as long as you like.');
  if (w === 'next' && r === 'once') return no('The data is not there yet, so one run finds nothing.');
  if (tool === 'hunt') return w === 'old' || w === 'lake' ? no('It reads only the fast analytics tier.') : r === 'again' ? part('Somebody has to run it each time.') : ok('Full KQL, and the answer comes at once.');
  if (tool === 'job') return n === 'many' ? part('Each question is a new job and a new scan.') : r === 'again' ? w === 'next' && n === 'totals' ? part('You set the window and the delay yourself.') : ok('Joins, a schedule, and a table for the results.') : w === 'now' ? part('A hunting query answers at once.') : n === 'rows' ? part('It must finish within 1 hour.') : ok('Reads up to 12 years and can join and count.');
  if (r === 'again' || w === 'next') return no('It runs once, on data that is already there.');
  if (tool === 'search') return n !== 'rows' ? no(n === 'totals' ? 'It returns rows. It cannot count them.' : 'One simple filter on one table. No joins.') : w === 'now' ? part('A hunting query is quicker.') : ok('Up to 24 hours to find each matching row.');
  return w === 'now' ? no('This data is fast already.') : w === 'lake' ? no('It does not work on a table that is only in the data lake.') : n === 'many' ? ok('The whole period is fast again, for any query.') : part('You pay for at least 2 TB and 12 hours.');
}
// d: { title, tasks: [{ id, t, q, a: tool, set: the right three settings, note }] }
export async function finder(el, d) {
  const store = await saver(), done = id => store.get().labs['finder:' + id];
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s = {};
  const NAMES = { w: 'where the data is', n: 'what you need', r: 'how often' }, WORD = { ok: 'Fits', part: 'Possible', no: 'No' };
  el.innerHTML = `<div class="fig l32a-f"><div class="bar"><b>${esc(d.title)}</b></div>${tabs(d.tasks, 'Situations')}
<div class="l32a-cs">${seg('w', 'The data is', [['now', 'Recent, in the analytics tier'], ['old', 'Old, from an analytics table'], ['lake', 'Only in the data lake'], ['next', 'Not here yet: from now on']])}${seg('n', 'You need', [['look', 'To test an idea, or join tables'], ['rows', 'Every row for one value'], ['totals', 'Only totals'], ['many', 'Many different queries']])}${seg('r', 'How often', [['once', 'Once'], ['again', 'Again and again']])}</div>
<div class="l32a-ts">${TOOLS.map(([k, n]) => `<button data-t="${k}"><b>${n}</b><i></i><span></span></button>`).join('')}</div>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="reset">Start over</button></div></div>`;
  function draw() {
    const full = s.w && s.n && s.r; mark(el, cur, d.tasks, done);
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    el.querySelectorAll('[data-t]').forEach(b => { const [f, t] = full ? fit(b.dataset.t, s) : ['', 'Set the three lines first.']; b.className = f; b.querySelector('i').textContent = WORD[f] || '?'; b.querySelector('span').textContent = t; });
  }
  const start = i => { cur = i; s = {}; draw(); say(el, '', 'Read the situation', 'Set the three lines, compare the five tools, then tap the one you would use.'); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => start(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); if (s.w && s.n && s.r) say(el, '', 'Now compare', 'Tap the tool that you would use for this situation.'); }; });
  el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => {
    const t = d.tasks[cur], off = Object.keys(NAMES).filter(k => s[k] !== t.set[k]);
    if (off.length) return say(el, 'bad', 'Not yet', `Read the situation again and check ${off.map(k => NAMES[k]).join(' and ')}.`);
    if (b.dataset.t !== t.a) return say(el, 'bad', 'Another one fits better', esc(fit(b.dataset.t, t.set)[1]));
    if (!done(t.id)) store.set(x => { x.labs['finder:' + t.id] = Date.now(); });
    draw(); say(el, 'ok', 'Right', t.note);
  }; });
  el.querySelector('[data-a=reset]').onclick = () => start(cur);
  start(cur);
}

/* ---------- the window of an hourly job ---------- */
// d: { title, rows: [[time of the event, time it could be queried]], runs: [times], opts: [{ t, from, to, note }], end }. Times are 'HH:MM', and from and to are minutes before the run.
export async function jobwindow(el, d) {
  const store = await saver(), min = t => t.slice(0, 2) * 60 + +t.slice(3), id = 'jobwindow:32a-win';
  const by = (o, [e, a]) => d.runs.filter(r => min(e) >= min(r) - o.from && min(e) < min(r) - o.to && min(a) <= min(r));
  el.innerHTML = `<div class="fig l32a-j"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Runs at ${d.runs.join(', ')}</span></div><div class="kq-task"><div class="kq-q"><p>${d.q}</p></div><div class="l32a-o" role="group" aria-label="Window">${d.opts.map((o, i) => `<button class="chip" data-o="${i}"><code>${esc(o.t)}</code></button>`).join('')}</div></div>
<div class="l32a-g"><div class="hd"><span>Happened</span><span>In the lake</span><span>Job run that saves it</span></div>${d.rows.map(r => `<div data-r><span>${r[0]}</span><span>${r[1]}</span><span><b></b></span></div>`).join('')}</div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const pick = i => {
    const o = d.opts[i], hits = d.rows.map(r => by(o, r)), miss = hits.filter(h => !h.length).length, twice = hits.filter(h => h.length > 1).length;
    el.querySelectorAll('[data-o]').forEach((b, k) => { b.classList.toggle('sel', k === i); b.setAttribute('aria-pressed', k === i); });
    el.querySelectorAll('[data-r]').forEach((r, k) => { const h = hits[k], b = r.querySelector('b'); b.className = h.length === 1 ? 'one' : h.length ? 'two' : 'no'; b.textContent = h.length === 1 ? h[0] : h.length ? `Twice: ${h.join(' and ')}` : 'Missed'; });
    if (!miss && !twice) store.set(s => { s.labs[id] = Date.now(); });
    say(el, miss || twice ? 'bad' : 'ok', miss ? `${miss} of ${d.rows.length} rows missed` : twice ? `${twice} row saved twice` : 'Each row is saved once', o.note);
  };
  el.querySelectorAll('[data-o]').forEach((b, i) => { b.onclick = () => pick(i); });
  pick(0);
}

/* ---------- a summary rule on the practice firewall log ---------- */
const BINS = [[20, '20 minutes'], [60, '1 hour'], [360, '6 hours'], [1440, '1 day']], COLS = ['SourceIP', 'DestinationIP', 'DestinationPort', 'DeviceAction'];
export const body = cols => `CommonSecurityLog\n| summarize Connections = count(), BytesOut = sum(SentBytes)${cols.length ? `\n    by ${cols.join(', ')}` : ''}`;
// What the table holds after a week of runs: the rule itself adds the start of each bin.
export function output(cols, bin) {
  return run(`CommonSecurityLog\n| summarize Connections = count(), BytesOut = sum(SentBytes) by ${['_BinStartTime = bin(TimeGenerated, ' + bin + 'm)', ...cols].join(', ')}\n| sort by BytesOut desc, Connections desc`, DB);
}
// d: { title, tasks: [{ id, t, q, cols, bin, miss: { column: text }, extra, tbin, note }], end }
export async function sumrule(el, d) {
  const store = await saver(), done = id => store.get().labs['sumrule:' + id], total = run('CommonSecurityLog | count', DB).rows[0][0];
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), cols, bin;
  el.innerHTML = `<div class="fig l32a-s"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Practice data, one week of firewall logs</span></div>${tabs(d.tasks, 'Tasks')}
<div class="l32a-cs">${seg('c', 'Keep these columns', COLS.map(c => [c, c]))}${seg('b', 'Bin size', BINS)}</div><pre class="l32a-q"></pre>
<div class="l32a-n"><div><b>${total}</b><span>log rows in</span></div><div><b data-s="n"></b><span>rows in the new table</span></div></div>
<p class="l32a-h">Largest rows in <code>FirewallSummary_CL</code></p><div class="kq-out"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = s => el.querySelector(s), picked = () => COLS.filter(c => cols.has(c));
  function draw() {
    mark(el, cur, d.tasks, done);
    el.querySelectorAll('[data-k]').forEach(b => { const on = b.dataset.k === 'c' ? cols.has(b.dataset.v) : bin === +b.dataset.v; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    $('.l32a-q').textContent = body(picked());
    const r = output(picked(), bin); $('[data-s=n]').textContent = r.rows.length;
    const at = COLS.map(c => r.cols.findIndex(x => x.n === c)), num = n => r.cols.findIndex(x => x.n === n), order = [num('_BinStartTime'), ...at, num('Connections'), num('BytesOut')], names = ['_BinStartTime', ...COLS, 'Connections', 'BytesOut'];
    // Every column keeps its place, so the table has one size whatever is chosen.
    $('.kq-out').innerHTML = `<table class="kq-t"><thead><tr>${names.map(n => `<th>${n.replace(/([a-z])([A-Z])/g, '$1<wbr>$2')}</th>`).join('')}</tr></thead><tbody>${[0, 1, 2].map(i => `<tr>${order.map((c, k) => `<td data-l="${names[k]}">${c < 0 ? '<i>not kept</i>' : r.rows[i] ? esc(names[k] === '_BinStartTime' ? show(r.rows[i][c], 'datetime').slice(0, 16) : names[k] === 'BytesOut' ? Number(r.rows[i][c]).toLocaleString('en-US') : show(r.rows[i][c], r.cols[c].t)) : '&nbsp;'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const idle = () => say(el, '', 'Build the rule', 'Choose the columns and the bin size. The table changes at once.');
  const start = i => { cur = i; cols = new Set(); bin = 20; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => start(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const v = b.dataset.v; if (b.dataset.k === 'c') cols.has(v) ? cols.delete(v) : cols.add(v); else bin = +v; draw(); idle(); }; });
  $('[data-a=reset]').onclick = () => start(cur);
  $('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], miss = t.cols.find(c => !cols.has(c)), extra = picked().find(c => !t.cols.includes(c));
    if (miss) return say(el, 'bad', 'Something is lost', t.miss[miss]);
    if (extra) return say(el, 'bad', 'More rows than needed', `<code>${extra}</code> is not part of the question. Each extra column splits the totals into more rows.`);
    if (bin !== t.bin) return say(el, 'bad', 'Look at the bin size', t.tbin);
    if (!done(t.id)) store.set(s => { s.labs['sumrule:' + t.id] = Date.now(); });
    draw(); say(el, 'ok', 'Right', t.note);
  };
  start(cur);
}
