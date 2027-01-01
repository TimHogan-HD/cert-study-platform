// The query console and the figures built from real query results. Loaded only by pages that use them (see WIDGETS).
import { exerciseRow } from '../labrow.js';
import { run, lex, show, WORDS } from './engine.js';
import { DB, COLS } from '../../certs/sc200/data.js';
import { TABLES } from '../../certs/sc200/schema.js';
import { ctable } from '../components.js';
import { store } from '../store.js';
import { chart } from './chart.js';
import { makeSearch, findBox } from '../cmdsearch.js';
import { commandList } from '../cmdlist.js';
import { tabHead, pageTabs } from '../pages.js';
import { assist } from './editor.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const many = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
const LIMIT = 100;

// Colours a query. `bad` is one error, or a list of them: the parts they point at are underlined. Class kw has no colour: it only lets js/cmdtips.js find the word.
const PLAIN = /^([=!]=|[=!]~|[<>]=?|inner|innerunique|(left|right|full)outer|left(anti|semi))$/;
export function paint(src, bad) {
  let out = '', at = 0;
  const errs = [].concat(bad || []);
  const cls = t => (t.k === 'note' ? 'n' : t.k === 'str' ? 's' : t.k === 'num' || t.k === 'span' ? 'd' : t.k === 'id' && TABLES[t.v] ? 't' : t.k === 'id' && WORDS.ops.has(t.v) && !(t.v === 'count' && src[t.e] === '(') ? 'o' : t.k === 'op' && /^!\w/.test(t.v) ? 'o' : t.k === 'id' && WORDS.fns.has(t.v) && src[t.e] === '(' ? 'f' : t.v === '|' ? 'p' : t.k !== 'str' && PLAIN.test(t.v) ? 'kw' : '');
  for (const t of lex(src)) {
    const c = [cls(t), errs.some(b => t.s < Math.max(b.end, b.at + 1) && t.e > b.at) ? 'e' : ''].filter(Boolean).join(' ');
    out += esc(src.slice(at, t.s)) + (c ? `<i class="${c}">${esc(src.slice(t.s, t.e))}</i>` : esc(src.slice(t.s, t.e))); at = t.e;
  }
  return out + esc(src.slice(at));
}

// A query the way the editor shows it: one block, colours, line numbers. A long line wraps under its own start.
const code = q => `<pre class="kc">${q.split('\n').map(l => `<span style="--i:${l.search(/\S|$/) + 2}">${paint(l) || ' '}</span>`).join('')}</pre>`;
const whole = (q, title = 'The whole query, as it looks in the editor') => `<div class="kc-w"><h4>${esc(title)}</h4>${code(q)}</div>`;
// d: the query, or { q, title }
export function kqlcode(el, d) { el.innerHTML = d.title ? whole(d.q, d.title) : code(d.q || d); }

// Rows as a table. Columns that are empty in every row are left out and counted, because most tables are wide.
function grid({ cols, rows }, max = LIMIT, tint) {
  const list = rows.slice(0, max), full = cols.map((c, i) => i).filter(i => !rows.length || rows.some(r => r[i] !== null && r[i] !== ''));
  // Numbers line up on the right, and only long text may wrap.
  const cls = cols.map((c, i) => (/int|long|real/.test(c.t) ? ' class="r"' : list.some(r => show(r[i], c.t).length > 42) ? ' class="w"' : ''));
  return { hidden: cols.length - full.length, html: `<table class="kq-t"><thead><tr>${full.map(i => `<th${cls[i]}>${esc(cols[i].n)}</th>`).join('')}</tr></thead><tbody>${list.map((r, k) => `<tr${tint ? ` style="--g:${tint(r, k)}"` : ''}>${full.map(i => `<td data-l="${esc(cols[i].n)}"${cls[i]}>${esc(show(r[i], cols[i].t))}</td>`).join('')}</tr>`).join('')}</tbody></table>` };
}

// A task is right when every column the answer needs is there with the same values, whatever the reader called it.
// A query's result as HTML, for the portal labs. Throws the engine's error.
export function results(q, max = 20) {
  const r = run(q, DB);
  return `<p><b>${many(r.rows.length, 'row')}</b>${r.rows.length > max ? `, the first ${max} shown` : ''}</p>${r.rows.length ? `<div class="scroll">${grid(r, max).html}</div>` : ''}`;
}
const bag = (rs, i) => JSON.stringify(rs.rows.map(r => JSON.stringify(r[i]?.sort ? [...r[i]].sort() : r[i])).sort());
export function matches(got, task) {
  const want = run(task.a, DB);
  if (got.rows.length !== want.rows.length) return false;
  const mine = got.cols.map((_, i) => bag(got, i));
  return want.cols.every((c, i) => (task.need && !task.need.includes(c.n)) || mine.includes(bag(want, i)));
}

// d: { title, tasks: [{ id, t: short name, q: question, s: starting query, a: answer, need: [columns], hint, note }], start,
//   frame: rows of the editor on the practice page, where every exercise has the same frame (.kq-frame), so nothing moves between two,
//   db: other data than the practice company's, tap(text of a value, its cell): every value in the result can be tapped (js/desk.js) }
// Returns { set(query, run it too) }.
export function kql(el, d) {
  const db = d.db || DB;
  const tasks = d.tasks || [], lines = Math.max(6, ...tasks.flatMap(t => [t.s, t.a]).concat(d.start || '').map(q => (q || '').split('\n').length + 1));
  const done = id => store.get().labs['kql:' + id];
  let cur = Math.max(0, tasks.findIndex(t => !done(t.id))), err = null;
  el.innerHTML = `<div class="fig kq"><div class="bar"><b>${esc(d.title || 'Query console')}</b><span class="hintx">${d.frame ? 'Now: Dec 15, 09:00' : 'Clock stopped at Dec 15, 09:00 UTC'}</span></div>
${tasks.length ? `<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>
<div class="dstk kq-q">${tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>` : d.frame ? '<div class="kq-task"><div class="kq-q kq-free"><p>Write any query and run it. For a task, pick a lab above.</p></div></div>' : ''}
<div class="kq-ed" style="--rows:${d.frame || Math.min(lines, 14)}"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="KQL query"></textarea></div><button class="kq-live" disabled></button>
<div class="kq-bar"><button class="btn pri" data-a="run">Run query</button>${tasks.length ? '<button class="btn" data-a="hint">Hint</button><button class="btn" data-a="answer">Show answer</button>' : d.frame ? '<button class="btn" disabled>Hint</button><button class="btn" disabled>Show answer</button>' : ''}<button class="btn" data-a="clear">${tasks.length || d.frame ? 'Start over' : 'Clear'}</button><span class="kq-key">Ctrl + Enter runs it</span></div>
<div class="kq-msg" role="status"></div><div class="kq-out" tabindex="0" aria-label="Results"></div>
<details class="kq-sch" data-layer="1"><summary>Tables and columns</summary><div class="kq-tl">${Object.entries(TABLES).map(([n, t]) => `<button class="chip" data-t="${n}">${n}<small>${esc(t.about)}, ${many(db.tables[n].rows.length, 'row')}</small></button>`).join('')}</div><div class="kq-cl"></div></details></div>`;
  const $ = s => el.querySelector(s), ta = $('textarea'), pre = $('.kq-ed pre'), msg = $('.kq-msg'), out = $('.kq-out');
  let help = null;
  const draw = () => { help?.sync(); pre.innerHTML = paint(ta.value, err || help?.marks()) + '\n'; pre.scrollTop = ta.scrollTop; };
  const say = (kind, head, text = '') => { msg.className = `kq-msg ${kind}`; msg.innerHTML = `<b>${esc(head)}</b>${text ? `<span>${text}</span>` : ''}`; };
  const set = q => { ta.value = q; err = null; draw(); };
  const idle = () => { say('', 'Ready', 'Change the query, then run it.'); out.innerHTML = '<p>Results show here.</p>'; };
  function nav() { el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(tasks[i].id)); b.setAttribute('aria-selected', i === cur); }); el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); }); }
  function go(i) { cur = i; nav(); set(tasks[i].s || ''); idle(); }
  function exec() {
    let r; err = null;
    try { r = run(ta.value, db); } catch (e) {
      if (e.hint === undefined) throw e;
      err = e; draw(); out.innerHTML = '';
      const line = ta.value.slice(0, e.at).split('\n').length;
      return say('bad', e.message, `Line ${line}. ${esc(e.hint)}`);
    }
    draw();
    const g = grid(r), t = tasks[cur], ok = t && matches(r, t);
    out.innerHTML = r.rows.length ? (r.render && r.render !== 'table' ? chart(r, r.render) : '') + g.html : ''; out.scrollTop = out.scrollLeft = 0;
    const size = `${many(r.rows.length, 'row')}${r.rows.length > LIMIT ? `, first ${LIMIT} shown` : ''}${g.hidden ? `. ${many(g.hidden, 'empty column')} hidden` : ''}`;
    if (ok) { if (!done(t.id)) store.set(s => { s.labs['kql:' + t.id] = Date.now(); }); nav(); say('ok', `Right. ${size}`, t.note || ''); }
    else say('', size, !r.rows.length ? 'No rows. Check the time range, then upper and lower case, then whether this table holds that kind of event.' : t ? 'This does not answer the task yet.' : '');
  }
  ta.addEventListener('input', () => { err = null; });
  help = assist(ta, pre, $('.kq-live'), draw, undefined, db);
  ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } });
  $('[data-a=run]').onclick = exec;
  $('[data-a=clear]').onclick = () => { if (tasks.length) go(cur); else { set(d.frame ? d.start : ''); idle(); ta.focus(); } };
  if (tasks.length) {
    $('[data-a=hint]').onclick = () => say('tip', 'Hint', tasks[cur].hint);
    $('[data-a=answer]').onclick = () => { set(tasks[cur].a); say('tip', 'One way to do it', 'Read it, then run it.'); out.innerHTML = ''; };
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
    go(cur);
  } else { set(d.start || ''); idle(); }
  const pick = n => {
    el.querySelectorAll('.kq-tl .chip').forEach(b => b.classList.toggle('sel', b.dataset.t === n));
    const used = COLS[n].map((c, i) => db.tables[n].rows.some(r => r[i] !== null && r[i] !== '')), li = f => COLS[n].filter((c, i) => used[i] === f).map(([c, t]) => `<button data-c="${c}"><code>${c}</code><small>${t}</small></button>`).join('');
    $('.kq-cl').innerHTML = `<p>Columns with practice data. Tap one to add it to your query.</p><div>${li(true)}</div><p>In the real table, empty here.</p><div class="off">${li(false)}</div>`;
    $('.kq-cl').querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { const p = ta.selectionStart; ta.setRangeText(b.dataset.c, p, ta.selectionEnd, 'end'); ta.focus(); err = null; draw(); }; });
  };
  el.querySelectorAll('.kq-tl .chip').forEach(b => { b.onclick = () => pick(b.dataset.t); });
  pick(Object.keys(TABLES)[0]);
  if (d.tap) {
    // One value at a time is reached with Tab, and the arrow keys go to the next.
    const cells = () => [...out.querySelectorAll('.kq-t td')], first = () => { const c = out.querySelector('.kq-t td'); if (c && !out.querySelector('td[tabindex]')) c.tabIndex = 0; };
    out.classList.add('tap'); new MutationObserver(first).observe(out, { childList: true });
    out.addEventListener('click', e => { const c = e.target.closest('.kq-t td'); if (c && !String(getSelection())) d.tap(c.textContent, c); });
    out.addEventListener('keydown', e => {
      const c = e.target.closest('td'); if (!c) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return d.tap(c.textContent, c); }
      const row = c.parentElement.children.length, by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row }[e.key], to = by && cells()[cells().indexOf(c) + by];
      if (to) { e.preventDefault(); c.removeAttribute('tabindex'); to.tabIndex = 0; to.focus(); }
    });
  }
  return { set(q, now) { set(q); if (now) exec(); else idle(); } };
}

// A query read from top to bottom: first as one block, then each step, what it does, and how many rows are left after it.
// d: { title, q, notes: [one per step], end: caption }
export function kqlflow(el, d) {
  const r = run(d.q, DB), top = r.stages[0].rows.length;
  // Which lines of the whole query a step comes from, so that the reader can find it there.
  let at = 0;
  const lines = t => { const s = d.q.indexOf(t, at); at = s + t.length; const a = d.q.slice(0, s).split('\n').length, b = a + t.split('\n').length - 1; return a === b ? `Line ${a}` : `Lines ${a} to ${b}`; };
  el.innerHTML = `<div class="fig kf"><div class="bar"><b>${esc(d.title)}</b></div>${whole(d.q)}<h4 class="kf-h">Step by step</h4><ol>${r.stages.map((s, i) => `<li><div><small>${lines(s.text.trim())}</small><pre>${paint(s.text.trim())}</pre></div><p>${d.notes[i]}</p><div class="kf-n"><b>${s.rows.length.toLocaleString('en-US')}</b> ${s.rows.length === 1 ? 'row' : 'rows'}<small>${many(s.cols.length, 'column')}</small><i style="--w:${Math.max(1, s.rows.length / top * 100)}%"></i></div></li>`).join('')}</ol>${d.result ? `<div class="kf-r"><h4>${esc(d.result)}</h4><div class="kq-out">${grid(r, 12).html}</div></div>` : ''}${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

// The same words tried with every text test, side by side. d: { title, words: [...], values: [...], tests: [...], query: with {word} }
export function kqltests(el, d) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b><div class="seg">${d.words.map((w, i) => `<button data-i="${i}">${esc(w)}</button>`).join('')}</div></div><div class="kt"></div><div class="kt-q"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const s = v => `@"${v.replace(/"/g, '""')}"`;
  const draw = i => {
    el.querySelectorAll('[data-i]').forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j); });
    const r = run(`print ${d.values.flatMap((v, a) => d.tests.map((t, b) => `r${a}_${b} = ${s(v)} ${t} ${s(d.words[i])}`)).join(', ')}`, DB).rows[0];
    el.querySelector('.kt').innerHTML = ctable(['Value in the log', ...d.tests], d.values.map((v, a) => [`<code>${esc(v)}</code>`, ...d.tests.map((t, b) => (r[a * d.tests.length + b] ? '<span class="kt-y">Match</span>' : '<span class="kt-x">No</span>'))]));
    if (d.query) el.querySelector('.kt-q').innerHTML = whole(d.query.replace('{word}', d.words[i]), 'One of these tests in a real query');
  };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => draw(i); });
  draw(0);
}

// Rows before and after summarize, coloured by group. d: { title, before, after, by, notes: [before, after], end }
export function kqlgroup(el, d) {
  const a = run(d.before, DB), b = run(d.after, DB), hue = ['--d1', '--d3', '--d2', '--d5', '--d4'], key = rs => { const i = rs.cols.findIndex(c => c.n === d.by); return r => r[i]; };
  const names = [...new Set(a.rows.map(key(a)))], tint = rs => { const k = key(rs); return r => `var(${hue[names.indexOf(k(r)) % hue.length]})`; };
  el.innerHTML = `<div class="fig kg"><div class="bar"><b>${esc(d.title)}</b></div>${whole(d.after)}<div class="kg-2"><div><p>${d.notes[0]}</p><div class="kq-out">${grid(a, 20, tint(a)).html}</div></div><div><p>${d.notes[1]}</p><pre>${paint(d.after.slice(d.after.lastIndexOf('| summarize')))}</pre><div class="kq-out">${grid(b, 20, tint(b)).html}</div></div></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

// The practice page: every task from the finished lessons, or a free console. The catalog points here.
export async function kqlPage(v, cert) {
  const { COMMANDS: LIST, AREAS, moduleOf } = await cert.commands(), jobs = await cert.jobs(), runs = c => (moduleOf(c) === 'Table' ? !!TABLES[c] : !WORDS.later.includes(c.replace('()', '')));
  v.innerHTML = `<div class="wrap one" data-phone="scroll">${tabHead('Query console', ['Console', 'Find a query', 'About this console'])}<div class="one-b one-t">
<div class="kq-pg"><div id="kqset"></div><div id="kqbox" class="kq-frame"></div></div>
<div class="one-find" data-list><div id="kqfind"></div><div id="kqlist"></div></div>
<div class="one-s one-txt"><p>Practice Kusto Query Language (KQL) on a made-up week at Contoso Freight. Nothing leaves your browser, and nothing can break.</p><p>It runs the steps the lessons teach: where, project, extend, summarize, distinct, count, take, top, sort, join, lookup, union, mv-expand, let, and the common functions. Table and column names match Microsoft Learn. It also runs parse, make-series, prev and next, search, and render. <code>series_decompose_anomalies()</code> uses a shorter method than the real one, so its scores differ. Rarer steps, such as scan, are named as real but not run.</p><p>The people, addresses and events are invented. In the portal you search up to 30 days of your own data, and results show in your time zone.</p></div></div></div>`;
  const tab = pageTabs(v);
  const box = v.querySelector('#kqbox'), start = q => kql(box, { frame: 8, start: q });
  const row = await exerciseRow(v.querySelector('#kqset'), cert, { free: 'Write your own query', key: 'kql:', open: d => (d ? kql(box, { ...d, frame: 8 }) : start('DeviceProcessEvents\n| where Timestamp > ago(1d)\n| project Timestamp, DeviceName, AccountName, FileName, ProcessCommandLine\n| sort by Timestamp desc')) });
  commandList(v.querySelector('#kqlist'), LIST, AREAS, { what: 'KQL words', no: c => !runs(c), note: 'Point at a word, or tap it, to see what it does and an example.', out: 'Outlined ones are real, but this console can\'t run them.' });
  findBox(v.querySelector('#kqfind'), v.querySelector('#kqlist'), {
    search: makeSearch({ ...jobs, COMMANDS: LIST }), code, can: () => true, job: 'ready query', command: 'matching word', list: 'KQL for this', none: '"sign-in", "email" or "count"',
    hint: 'Key words, a goal, or a word of KQL',
    eg: ['failed logins', 'who clicked a link', 'encoded powershell', 'count per hour', 'newest row per device'],
    intro: 'Each query runs on the practice data. Put your own names, addresses and times in their place.',
    pick(q) { tab(0); row.show('free'); start(q); box.querySelector('textarea').focus({ preventScroll: true }); },
  });
}
