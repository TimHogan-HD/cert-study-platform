// Figures of lesson 1.2c: a small working workbook on the practice data, and SOC optimization cards to settle.
import { run, show } from '../../js/kql/engine.js';
import { paint } from '../../js/kql/console.js';
import { assist } from '../../js/kql/editor.js';
import { chart } from '../../js/kql/chart.js';
import { store } from '../../js/store.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nav = (list, label) => `<div class="kq-nav" role="tablist" aria-label="${label}">${list.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>`;
const mark = (el, list, cur, done) => { el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(list[i].id)); b.setAttribute('aria-selected', i === cur); }); el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); }); };

/* ---------- the workbook ---------- */
const TIMES = [['1d', 'Last 24 hours'], ['3d', 'Last 3 days'], ['7d', 'Last 7 days']], USERS = [['All', 'All'], ['priya.nair@contoso.com', 'Priya Nair'], ['mei.tanaka@contoso.com', 'Mei Tanaka'], ['grace.kim@contoso.com', 'Grace Kim']];
const VIS = [['table', 'Table'], ['time', 'Columns over time'], ['bars', 'Bars']], EVERY = 'SigninLogs\n| where TimeGenerated {TimeRange}\n', USER = '| where "{User}" == "All" or UserPrincipalName == "{User}"\n';
const TILES = [
  { n: 'Sign-ins each day', vis: 'table', q: `${EVERY}${USER}| summarize Count = count() by bin(TimeGenerated, 1d), Result = iff(ResultType == "0", "Worked", "Failed")` },
  { n: 'Sign-ins with high risk', vis: 'table', q: `${EVERY}${USER}| where RiskLevelDuringSignIn == "high"\n| project Time = TimeGenerated, User = UserDisplayName, Address = IPAddress, Country = Location` },
  { n: 'Failed tries by address', vis: 'bars', q: `${EVERY}| where ResultType != "0"\n| summarize Tries = count() by IPAddress` },
  { n: 'Your tile', vis: 'table', q: '' },
];
const LINKED = `${EVERY}${USER}| where ResultType != "0"\n| summarize Tries = count() by IPAddress`, BUILT = `${EVERY}${USER}| where ResultType == "0"\n| summarize SignIns = count() by Location`;
class Slip extends Error {}
// Puts the chosen values in place of the parameters, as a workbook does just before it runs a query.
export function expand(q, p) {
  return q.replace(/\{(\w+)(?::\w+)?\}/g, (all, k) => { if (all === '{TimeRange}') return `> ago(${p.time})`; if (all === '{User}') return p.user; throw new Slip(/^(timerange|user)$/i.test(k) ? `Write it exactly as {${/^t/i.test(k) ? 'TimeRange' : 'User'}}. Upper and lower case count.` : `This workbook has no parameter called ${k}.`); });
}
const bag = (r, i) => JSON.stringify(r.rows.map(x => JSON.stringify(x[i])).sort());
export function same(q, want) {
  try { return TIMES.every(([time]) => USERS.every(([user]) => { const a = run(expand(q, { time, user }), DB), b = run(expand(want, { time, user }), DB); return a.rows.length === b.rows.length && b.cols.every((_, i) => a.cols.some((__, k) => bag(a, k) === bag(b, i))); })); } catch { return false; }
}
const WB = [
  { id: '12c-read', t: 'Use it', q: 'Contoso worries about Priya\'s account. Choose <b>Priya Nair</b> in the User list. Three tiles are filled in, but <b>one of them does not follow your choice</b>. Tap that tile.' },
  { id: '12c-link', t: 'Link it', q: 'Repair the tile <b>Failed tries by address</b>. Give its query the same line that the first tile uses, so that it <b>listens to the User parameter</b>. Then run it.' },
  { id: '12c-vis', t: 'Show it better', q: 'The tile <b>Sign-ins each day</b> is a table, and nobody sees a pattern in it. Give it a picture that shows <b>change over time</b>.' },
  { id: '12c-build', t: 'Build one', q: 'Fill <b>Your tile</b>: the number of <b>successful</b> sign-ins for each <code>Location</code>, as <b>bars</b>. It must follow both parameters.' },
];
export function workbook(el, d) {
  const done = id => store.get().labs['wb:' + id], sent = {};
  let cur, sel, p, tiles;
  el.innerHTML = `<div class="fig l12c"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Real queries on the practice data</span></div><div class="kq-task">${nav(WB, 'Tasks')}<div class="dstk kq-q">${WB.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="kq-msg" role="status"></div>
<div class="l12c-p"><label><span>TimeRange</span><select data-p="time">${TIMES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label><span>User</span><select data-p="user">${USERS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label></div>
<div class="l12c-g">${TILES.map((t, i) => `<button class="l12c-t" data-t="${i}"><b>${esc(t.n)}</b><span class="l12c-o"></span><small></small></button>`).join('')}</div>
<div class="l12c-e"><h4></h4><div class="kq-ed" style="--rows:7"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Query of the tile"></textarea></div><button class="kq-live" disabled></button>
<div class="l12c-v"><b>Visualization</b><div class="fm-o">${VIS.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div></div></div>
<div class="kq-bar"><button class="btn pri" data-a="run">Run query</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = q => el.querySelector(q), ta = $('textarea'), pre = $('.kq-ed pre'), msg = $('.kq-msg');
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  const idle = () => say('', `Task ${cur + 1} of ${WB.length}`, ['Change the two lists and watch the tiles.', 'Tap a tile to see its query below.', 'Tap the tile, then choose a visualization below.', 'Start with SigninLogs. Look at the other tiles for the two parameter lines.'][cur]);
  let help = null;
  const color = () => { help?.sync(); let h; try { h = paint(ta.value, help?.marks()); } catch { h = esc(ta.value); } pre.innerHTML = h.replace(/\{(TimeRange|User)\}/g, '<mark>{$1}</mark>') + '\n'; pre.scrollTop = ta.scrollTop; };
  function tile(i) {
    const t = tiles[i], box = el.querySelector(`[data-t="${i}"]`), out = box.querySelector('.l12c-o'), uses = ['TimeRange', 'User'].filter(k => t.q.includes(`{${k}}`));
    box.classList.toggle('on', i === sel); box.setAttribute('aria-pressed', i === sel);
    box.querySelector('small').textContent = !t.q ? 'No query yet' : `Uses ${uses.length ? uses.join(' and ') : 'no parameter'}`;
    if (!t.q) { out.innerHTML = '<em>Empty</em>'; return null; }
    try {
      const r = run(expand(t.q, p), DB); sent[i] = null;
      out.innerHTML = !r.rows.length ? '<em>No rows for this choice</em>' : t.vis === 'table' ? table(r) : chart(r, t.vis === 'time' ? 'columnchart' : 'barchart') || '<em>Nothing to draw. A chart needs a column with numbers.</em>';
    } catch (e) { if (e.hint === undefined && !(e instanceof Slip)) throw e; sent[i] = e; out.innerHTML = '<em>The query has an error</em>'; }
    return sent[i];
  }
  const table = r => `<table>${`<tr>${r.cols.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr>`}${r.rows.slice(0, 5).map(x => `<tr>${x.map((v, i) => `<td>${esc(show(v, r.cols[i].t).replace(/^2026-/, '').replace(/ 00:00:00$/, '').replace(/:\d\d$/, ''))}</td>`).join('')}</tr>`).join('')}</table>${r.rows.length > 5 ? `<em>5 of ${r.rows.length} rows</em>` : ''}`;
  function pick(i) { sel = i; ta.value = tiles[i].q; $('.l12c-e h4').textContent = `Query of the tile: ${TILES[i].n}`; el.querySelectorAll('[data-t]').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); el.querySelectorAll('[data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === tiles[i].vis); b.setAttribute('aria-pressed', b.dataset.v === tiles[i].vis); }); color(); }
  const win = (h, t) => { if (!done(WB[cur].id)) store.set(s => { s.labs['wb:' + WB[cur].id] = Date.now(); }); mark(el, WB, cur, done); say('ok', h, t); };
  function check(from) {
    if (sent[sel]) return say('bad', sent[sel] instanceof Slip ? 'That parameter is not known' : sent[sel].message, sent[sel].hint || sent[sel].message);
    const t = tiles[sel];
    if (cur === 1) return sel !== 2 ? say('', 'This is another tile', 'The one to repair is Failed tries by address.') : same(t.q, LINKED) ? win('Linked', 'With Priya chosen, the tile now shows only failed tries on Priya\'s account. Two came from the attacker\'s address.') : say('bad', 'Not linked yet', !t.q.includes('{User}') ? 'The query runs, but {User} is not in it. Copy the line with {User} from the first tile.' : 'The parameter is there, but the result is wrong for some choices. Try All, then Priya. The line must let every row through when the value is All.');
    if (cur === 2) return sel !== 0 ? say('', 'This is another tile', 'The one to change is Sign-ins each day.') : t.vis === 'time' ? win('Now the pattern shows', 'Choose All and Last 7 days: the tall column is Sunday, December 13, with 32 failed tries and not one that worked. That was the password spray.') : say('bad', 'Not the best picture', t.vis === 'bars' ? 'Bars compare names, such as countries. For days, put time on the axis.' : 'A table makes the reader do the work.');
    if (cur === 3) {
      if (sel !== 3) return say('', 'This is another tile', 'Fill in the one called Your tile.');
      if (!same(t.q, BUILT)) return say('bad', t.q.trim() ? 'Not there yet' : 'The tile is still empty', !t.q.trim() ? 'Write a query below, then run it.' : !t.q.includes('{TimeRange}') ? 'The tile ignores the time list. Add: where TimeGenerated {TimeRange}' : !t.q.includes('{User}') ? 'The tile ignores the user list. Add the same User line as in the first tile.' : 'Keep only the sign-ins that worked (ResultType == "0") and count them by Location.');
      return t.vis === 'bars' ? win('A working tile', 'Choose Priya: two sign-ins came from NL. Choose Mei: CA was a work trip, so another country alone is not proof.') : say('tip', 'The numbers are right', 'Now show them as bars. Countries are names to compare.');
    }
    if (from === 'run') idle();
  }
  function go(i) {
    cur = i; p = { time: '7d', user: 'All' }; tiles = TILES.map(t => ({ ...t })); if (i > 1) tiles[2].q = LINKED; if (i > 2) tiles[0].vis = 'time'; if (i === 1) p.user = 'priya.nair@contoso.com';
    el.querySelectorAll('[data-p]').forEach(s => { s.value = p[s.dataset.p]; }); pick([0, 2, 0, 3][i]); tiles.forEach((_, k) => tile(k)); mark(el, WB, cur, done); idle();
  }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-p]').forEach(s => { s.onchange = () => { p[s.dataset.p] = s.value; tiles.forEach((_, k) => tile(k)); }; });
  el.querySelectorAll('[data-t]').forEach((b, i) => { b.onclick = () => { pick(i); if (cur !== 0) return idle(); if (p.user === 'All') return say('tip', 'Choose a user first', 'While the list says All, every tile looks right. Choose Priya Nair and compare.'); i === 2 ? win('Found it', 'Its bars did not change. Its query below has {TimeRange} but not {User}. A parameter does nothing until a query uses it.') : say('bad', i === 3 ? 'That one is still empty' : 'This one follows', i === 3 ? 'You will fill it in later.' : 'Its query below contains {User}, so it changed with your choice.'); }; });
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { tiles[sel].vis = b.dataset.v; tiles[sel].q = ta.value; pick(sel); tile(sel); if (cur > 1) check(); }; });
  // {TimeRange} stands for a test such as "> ago(7d)", padded here to the same length.
  help = assist(ta, pre, $('.kq-live'), color, q => q.replaceAll('{TimeRange}', '> ago(7d)  ')); ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; });
  const exec = () => { tiles[sel].q = ta.value; tile(sel); check('run'); };
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } });
  $('[data-a=run]').onclick = exec; $('[data-a=reset]').onclick = () => go(cur);
  $('[data-a=show]').onclick = () => {
    if (cur === 0) { p.user = 'priya.nair@contoso.com'; $('[data-p=user]').value = p.user; tiles.forEach((_, k) => tile(k)); return say('tip', 'Compare the tiles', 'User is now Priya. Look at Failed tries by address: it still counts the tries on everybody. Tap it.'); }
    pick([0, 2, 0, 3][cur]); if (cur === 1) ta.value = LINKED; if (cur === 2) { tiles[0].vis = 'time'; pick(0); } if (cur === 3) { tiles[3].vis = 'bars'; pick(3); ta.value = BUILT; } color(); say('tip', 'One way to do it', 'Read the query and the visualization below, then run it.');
  };
  go(Math.max(0, WB.findIndex(t => !done(t.id))));
}

/* ---------- recommendation cards ---------- */
// d: { title, cards: [{ id, t, type, name, facts: [[label, value]], o: [[text, why]], a }], end }
export function soccards(el, d) {
  const done = id => store.get().labs['soc:' + id]; let cur = Math.max(0, d.cards.findIndex(c => !done(c.id)));
  el.innerHTML = `<div class="fig l12c"><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-task">${nav(d.cards, 'Cards')}</div><div class="dstk">${d.cards.map((c, i) => `<div data-q="${i}"><div class="l12c-c"><small>${esc(c.type)}</small><h4>${esc(c.name)}</h4><dl>${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></div><div class="fm-o l12c-a">${c.o.map(([t], k) => `<button data-k="${k}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div><div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="next">Next card</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  const go = i => { cur = i; mark(el, d.cards, cur, done); el.querySelectorAll('.l12c-a button').forEach(b => { b.className = ''; }); say('', `Card ${i + 1} of ${d.cards.length}`, 'Choose the best next step.'); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-q]').forEach((q, i) => q.querySelectorAll('[data-k]').forEach((b, k) => { b.onclick = () => { const c = d.cards[i], ok = k === c.a; if (ok && !done(c.id)) store.set(s => { s.labs['soc:' + c.id] = Date.now(); }); mark(el, d.cards, cur, done); q.querySelectorAll('[data-k]').forEach(x => { x.className = x === b ? (ok ? 'ok' : 'bad') : ''; }); say(ok ? 'ok' : 'bad', ok ? 'Yes' : 'Not this one', c.o[k][1]); }; }));
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % d.cards.length);
  go(cur);
}
