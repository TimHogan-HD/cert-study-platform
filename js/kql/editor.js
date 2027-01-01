// Suggestions and underlined mistakes in the KQL editor, the way the query editor in Sentinel shows them. Microsoft's own
// language engine does the thinking, in a worker (lang-worker.js). It is about 0.5 MB to download, so it loads when a
// reader first puts the cursor in an editor. If it can't load, the editor works as before, without this help.
import { run, WORDS } from './engine.js';
import { DB, COLS } from '../../certs/sc200/data.js';
import { COMMANDS } from '../../certs/sc200/commands.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TEXT = new Map(COMMANDS.flatMap(([, list]) => list).map(c => [c[0], c]));
const SHOWN = 80, PAUSE = 600;

/* ---------- the worker ---------- */
// Only the newest question of each kind waits, so fast typing never builds a queue.
let worker = null, state = 'off', busy = null, seq = 0;
const waiting = new Map(), watchers = new Set();
const tell = s => { state = s; watchers.forEach(f => f()); };
function start() {
  if (worker) return;
  tell('loading');
  worker = new Worker(new URL('./lang-worker.js', import.meta.url));
  worker.onmessage = ({ data }) => { const b = busy; busy = null; if (state !== 'on') tell('on'); next(); if (b.id === data.id) b.done(data); };
  worker.onerror = e => { e.preventDefault(); waiting.clear(); busy = null; tell('failed'); };
  worker.postMessage({ tables: COLS });
}
function ask(kind, msg, done) { start(); if (state === 'failed') return; waiting.set(kind, { ...msg, done }); next(); }
function next() {
  const [kind] = waiting.has('suggest') ? ['suggest'] : waiting.keys();
  if (busy || !kind) return;
  const { done, ...msg } = waiting.get(kind); waiting.delete(kind);
  busy = { id: ++seq, done }; worker.postMessage({ ...msg, id: busy.id });
}

/* ---------- what a suggestion is ---------- */
// Numbers are the engine's CompletionKind. The class gives the same colour as in the query.
const KIND = { 7: ['step', 'o'], 8: ['word', 'o'], 9: ['step', 'o'], 11: ['test', 'o'], 12: ['chart', 'd'], 13: ['column', 'c'], 14: ['table', 't'], 15: ['function', 'f'], 16: ['function', 'f'], 17: ['function', 'f'], 18: ['function', 'f'], 19: ['name', 'c'], 20: ['name', 'c'], 26: ['type', 'd'] };
const columns = new Map();
let data = DB; // the data of the query box that was opened last
// A column's type and a value from the practice data, from the first table in the query that has it.
function column(name, q) {
  const t = Object.keys(COLS).find(n => COLS[n].some(c => c[0] === name) && new RegExp(`\\b${n}\\b`).test(q)), key = `${t}.${name}`;
  if (!t) return null;
  if (!columns.has(key)) { const i = COLS[t].findIndex(c => c[0] === name), r = data.tables[t].rows.find(r => r[i] !== null && r[i] !== ''); columns.set(key, { t, type: COLS[t][i][1], eg: r?.[i] }); }
  return columns.get(key);
}
function describe(i, q) {
  const name = i.show.startsWith('(') ? i.show : i.show.split('(')[0], [label, cls] = KIND[i.kind] || ['word', ''], fn = cls === 'f';
  const col = label === 'column' && column(name, q), known = TEXT.get(fn ? `${name}()` : name);
  const off = fn && i.kind !== 16 ? !WORDS.fns.has(name) || WORDS.later.includes(name) : (label === 'step' || label === 'test') && (!WORDS.ops.has(name) || WORDS.later.includes(name));
  return { ...i, name, label, cls, col, known, off, empty: col && col.eg === undefined, sign: fn ? i.show : '' };
}
function about(i) {
  const { col } = i, eg = col && !i.empty && String(col.type === 'datetime' ? new Date(col.eg).toISOString() : typeof col.eg === 'object' ? JSON.stringify(col.eg) : col.eg);
  const text = i.known ? esc(i.known[1]) : col ? `A column of ${col.t}. Type: ${col.type}.` : i.off ? '' : i.label === 'name' || i.label === 'column' ? 'A name your query made.' : i.label === 'chart' ? 'A way to draw the result.' : '';
  return `<b>${esc(i.sign || i.name)}</b>${text ? `<p>${text}</p>` : ''}${eg ? `<p>For example <code>${esc(eg.length > 90 ? `${eg.slice(0, 90)}...` : eg)}</code></p>` : i.known?.[2] ? `<code>${esc(i.known[2])}</code>` : ''}${i.off ? "<p>Real KQL, but this practice console can't run it.</p>" : i.empty ? '<p>In the real table. Empty in the practice data.</p>' : ''}`;
}
// Names that start with what was typed come first, then names with a part that does, then names that hold its letters
// in order (devp finds DeviceProcessEvents). What the console
// can't run, or has no data for, goes last in each of these.
function pick(items, typed) {
  const w = typed.toLowerCase(), loose = n => { let k = 0; for (const c of n) if (c === w[k]) k++; return w.length > 2 && n[0] === w[0] && k === w.length; }, score = i => { const n = i.name.toLowerCase(), at = n.indexOf(w); return !at ? 0 : at < 0 ? (loose(n) ? 3 : 9) : /[A-Z]/.test(i.name[at]) || /[_-]/.test(i.name[at - 1]) ? 1 : w.length > 1 ? 2 : 9; };
  return items.map(i => ({ i, s: score(i), n: +(i.off || i.empty || 0), g: i.order.split('_')[0] })).filter(x => x.s < 9)
    .sort((a, b) => a.s - b.s || a.n - b.n || a.g.localeCompare(b.g) || a.i.name.localeCompare(b.i.name)).slice(0, SHOWN).map(x => x.i);
}

/* ---------- the list, one for the whole page ---------- */
let pop = null, owner = null;
function popup() {
  if (pop) return pop;
  pop = document.createElement('div'); pop.className = 'kq-sug'; pop.hidden = true;
  pop.innerHTML = '<div id="kqsug" role="listbox" aria-label="Suggestions"></div><div class="kq-sd"></div>';
  // The cursor stays in the editor, so a press may not take the focus.
  pop.addEventListener('pointerdown', e => e.preventDefault()); pop.addEventListener('mousedown', e => e.preventDefault());
  pop.addEventListener('click', e => { const b = e.target.closest('[role=option]'); if (b) owner?.accept(+b.dataset.i); });
  document.body.appendChild(pop);
  addEventListener('hashchange', () => owner?.close());
  addEventListener('resize', () => owner?.close());
  return pop;
}

// Where a part of the query is on the screen, measured on the coloured copy behind the text box.
function rects(pre, from, to) {
  const r = document.createRange(), w = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT); let at = 0, set = false;
  for (let n = w.nextNode(); n; at += n.length, n = w.nextNode()) {
    if (!set && from < at + n.length) { r.setStart(n, from - at); set = true; }
    if (set && to <= at + n.length) { r.setEnd(n, to - at); break; }
  }
  return [...r.getClientRects()];
}

/* ---------- one editor ---------- */
// ta: the text box. pre: its coloured copy. line: the .kq-live button below, which says what was found. draw(): colours the
// query again, with marks(), and calls sync() first. real(q): for text that is not KQL yet, such as the {TimeRange} of a
// workbook, gives the query it stands for. It must keep every position, so a replacement has the same length.
export function assist(ta, pre, line, draw, real = q => q, db = DB) {
  if (data !== db) { data = db; columns.clear(); }
  let marks = [], stuck = null, last = ta.value, items = [], from = 0, list = [], cur = 0, moved = false, timer, tip = null, close1 = '', sure = false;
  const open = () => owner === me && !pop.hidden, typed = () => ta.value.slice(from, ta.selectionStart);

  /* mistakes */
  const row = at => ta.value.slice(0, at).split('\n').length;
  // The engine reports one slip several times, because it can't read what follows. Only the first on a line is kept.
  function tidy(found) {
    const out = [];
    for (const m of [...found].sort((a, b) => a.at - b.at || a.end - b.end)) {
      const before = out.at(-1);
      if (before && /^KS(00\d|176)$/.test(before.code) && row(before.at) === row(m.at)) continue;
      let { at, end } = m;
      const spot = end <= at; if (spot) { at = Math.max(0, ta.value.slice(0, at).trimEnd().length - 1); end = at + 1; }
      out.push({ ...m, at, end, spot });
    }
    return out;
  }
  // What keeps the practice console from running the query, or null.
  const tryRun = () => { try { run(real(ta.value), db); } catch (e) { if (e.hint !== undefined) return e; } return null; };
  // The console's own check knows what the reader probably meant ("Did you mean FileName?").
  function explain(m) {
    if (m.say) return m;
    m.say = m.text === 'Expected: ;' ? 'This does not fit here. A new step starts with |.' : `${m.text.replace(/\.$/, '')}.`; m.hint = '';
    const e = tryRun(); if (e?.hint && e.at < m.end && Math.max(e.end, e.at + 1) > m.at) m.hint = e.hint;
    return m;
  }
  // One line for below the editor: where, which word, and the advice, or its first sentence when it is long. The underline has the rest.
  function brief(m) {
    const cut = (t, n) => (t.length > n ? `${t.slice(0, n).trimEnd()}...` : t), { hint, say, spot } = explain(m), word = ta.value.slice(m.at, m.end), all = hint || say, text = all.length < 70 ? all : all.match(/^.*?[.?](?= |$)/)?.[0] || all;
    return `Line ${row(m.at)}${spot || text.includes(`'${word}'`) ? '' : `, <code>${esc(cut(word, 24))}</code>`}: ${esc(cut(text, 110))}`;
  }
  function report() {
    const n = marks.length, m = marks[0];
    line.classList.toggle('bad', !!n); line.disabled = !n;
    line.innerHTML = n ? `<b>${n === 1 ? '1 mistake' : `${n} mistakes`}</b><span>${brief(m)}</span>` : `<span>${state === 'loading' ? 'Loading suggestions...' : state === 'failed' ? 'Suggestions could not load. You can still write and run queries.' : state === 'on' ? (open() ? (matchMedia('(pointer: coarse)').matches ? 'Tap a suggestion to use it' : 'Tab takes a suggestion, Esc closes the list') : !sure ? 'Checking...' : stuck ? esc(stuck) : ta.value.trim() ? 'No mistakes found' : 'Start with the name of a table') : 'Suggestions appear as you type'}</span>`;
  }
  // While the list is open, the word that the reader is still choosing is not a mistake yet.
  function check() { const q = ta.value; ask('check', { q: real(q) }, r => { if (q !== ta.value) return; sure = true; marks = tidy(r.marks).filter(m => !open() || m.end < ta.value.slice(0, from).trimEnd().length);
    // Microsoft's engine accepts more than this console can run, so "No mistakes found" is only said when both agree.
    const e = !marks.length && !open() && q.trim() && tryRun();
    stuck = e ? (/real KQL/.test(e.message) ? e.message : `This console can't run it yet. Line ${row(e.at)}: ${e.hint || e.message}`) : null;
    draw(); report(); }); }
  // Until the next check, underlines move along with the text. One that the edit touched goes away.
  function shift() {
    const q = ta.value, d = q.length - last.length; let a = 0, b = 0;
    while (a < q.length && a < last.length && q[a] === last[a]) a++;
    while (b < Math.min(q.length, last.length) - a && q.at(-1 - b) === last.at(-1 - b)) b++;
    const tail = last.length - b;
    marks = marks.filter(m => m.end < a || m.at > tail).map(m => (m.at > tail ? { ...m, at: m.at + d, end: m.end + d } : m)); last = q;
  }

  const later = () => { clearTimeout(timer); timer = setTimeout(check, PAUSE); };

  /* suggestions */
  function close() { if (owner !== me) return; pop.hidden = true; owner = null; ta.removeAttribute('aria-activedescendant'); ta.removeAttribute('aria-controls'); report(); later(); }
  // Forgets a list that is still on its way.
  let turn = 0;
  const cancel = () => { turn++; };
  function suggest() {
    const mine = ++turn;
    const q = ta.value, pos = ta.selectionStart;
    ask('suggest', { q: real(q), pos }, r => {
      if (mine !== turn || q !== ta.value || pos !== ta.selectionStart || document.activeElement !== ta) return;
      from = r.start; items = r.items.filter(i => i.kind !== 2).map(i => describe(i, q)); show();
    });
  }
  function show() {
    const w = typed(); list = /^\d/.test(w) ? [] : pick(items, w); cur = 0; moved = false;
    if (!list.length) return close();
    popup(); owner = me; hush(); document.getElementById('cmdtip')?.classList.remove('on');
    const mark = n => { const at = w ? n.toLowerCase().indexOf(w.toLowerCase()) : -1; return at < 0 ? esc(n) : `${esc(n.slice(0, at))}<u>${esc(n.slice(at, at + w.length))}</u>${esc(n.slice(at + w.length))}`; };
    pop.firstChild.innerHTML = list.map((i, k) => `<div role="option" id="kqs${k}" data-i="${k}"${i.off || i.empty ? ' class="off"' : ''}><span class="${i.cls}">${mark(i.name)}</span><small>${i.label}</small></div>`).join('');
    pop.hidden = false; pop.firstChild.scrollTop = 0; ta.setAttribute('aria-controls', 'kqsug'); choose(0); place(); report();
  }
  function choose(k) {
    cur = (k + list.length) % list.length;
    pop.querySelectorAll('[role=option]').forEach((b, j) => b.setAttribute('aria-selected', j === cur));
    const b = pop.querySelector(`#kqs${cur}`), box = pop.firstChild;
    if (b.offsetTop < box.scrollTop) box.scrollTop = b.offsetTop; else if (b.offsetTop + b.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = b.offsetTop + b.offsetHeight - box.clientHeight;
    ta.setAttribute('aria-activedescendant', `kqs${cur}`); pop.lastChild.innerHTML = about(list[cur]);
  }
  // Under the word being typed, or above it when there is no room, such as with a phone's keyboard open.
  function place() {
    const r = rects(pre, from, from + 1)[0] || ta.getBoundingClientRect(), v = window.visualViewport, top = v ? v.offsetTop : 0, high = v ? v.height : innerHeight, h = pop.offsetHeight;
    const up = r.bottom + h + 12 > top + high && r.top - top > h + 12;
    pop.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - pop.offsetWidth - 8, r.left - 11)) + scrollX}px`;
    pop.style.top = `${(up ? r.top - h - 6 : r.bottom + 6) + scrollY}px`;
  }
  function accept(k) {
    const i = list[k], end = ta.selectionStart, rest = ta.value.slice(end);
    // The rest of the word under the cursor is replaced too, and a space that is already there is not doubled.
    const tail = rest.match(/^[\w-]*/)[0].length, before = i.before.endsWith(' ') && !i.after && rest[tail] === ' ' ? i.before.slice(0, -1) : i.before;
    close(); ta.focus({ preventScroll: true }); ta.setSelectionRange(from, end + tail);
    // insertText keeps the browser's own undo working.
    if (!document.execCommand('insertText', false, before + i.after)) { ta.setRangeText(before + i.after, from, end + tail, 'end'); ta.dispatchEvent(new Event('input')); }
    ta.setSelectionRange(from + before.length, from + before.length); close1 = i.after;
    if (!/["']$/.test(before)) suggest();
  }

  /* the message on an underline */
  function hush() { tip?.remove(); tip = null; }
  function hover(e) {
    const m = marks.find(m => rects(pre, m.at, m.end).some(r => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + 4));
    if (!m || open()) return hush();
    e.stopPropagation(); document.getElementById('cmdtip')?.classList.remove('on');
    if (tip?.m === m) return;
    hush(); tip = document.createElement('div'); tip.m = m; tip.className = 'acr-tip kq-etip on'; tip.setAttribute('role', 'tooltip'); tip.innerHTML = `<p>${esc(explain(m).say)}</p>${m.hint ? `<p>${esc(m.hint)}</p>` : ''}`; document.body.appendChild(tip);
    const r = rects(pre, m.at, m.end)[0], wide = document.documentElement.clientWidth;
    tip.style.left = `${Math.max(8, Math.min(wide - tip.offsetWidth - 8, r.left)) + scrollX}px`; tip.style.top = `${r.bottom + 8 + scrollY}px`;
  }

  const me = { close, accept };
  ta.setAttribute('aria-autocomplete', 'list');
  ta.addEventListener('focus', () => { if (state === 'off') { start(); check(); } });
  ta.addEventListener('input', e => {
    shift(); sure = false; hush(); draw(); report(); later();
    const c = e.data, pos = ta.selectionStart;
    // A number needs no suggestions, whether or not the list was open.
    if (/(^|\W)\d\w*$/.test(ta.value.slice(0, pos))) { cancel(); close(); }
    else if (e.inputType === 'insertText' && c && /[\w$|( ]$/.test(c)) {
      // While a word grows, the list it opened with still fits, so it is only filtered.
      if (open() && /\w$/.test(c) && pos > from && /^[\w$-]*$/.test(typed())) show(); else { close(); suggest(); }
    } else if (open() && /^delete/.test(e.inputType) && pos > from) show();
    else if (open() && c === '-') show();
    else close();
  });
  // Runs before the console's own keys. Enter takes a suggestion when a word is begun or a step has to follow a pipe.
  // Otherwise it ends the line, as in any text.
  ta.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === ' ' && e.ctrlKey) { e.preventDefault(); return suggest(); }
    if (close1 && e.key === close1 && ta.selectionStart === ta.selectionEnd && ta.value[ta.selectionStart] === close1) { e.preventDefault(); close1 = ''; ta.setSelectionRange(ta.selectionStart + 1, ta.selectionStart + 1); return close(); }
    if (e.key === 'Escape') cancel();
    if (!open()) return;
    const w = typed(), plain = !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); moved = true; choose(cur + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (plain && (e.key === 'Tab' || (e.key === 'Enter' && (moved || (w ? list[cur].name !== w : /\|\s*$/.test(ta.value.slice(0, from))))))) { e.preventDefault(); accept(cur); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (/^(Enter|Arrow|Home|End|Page)/.test(e.key)) close();
  });
  ta.addEventListener('blur', close); ta.addEventListener('pointerdown', close); ta.addEventListener('scroll', () => { close(); hush(); });
  ta.addEventListener('mousemove', hover); ta.addEventListener('click', hover); ta.addEventListener('mouseleave', hush);
  line.addEventListener('click', () => { const m = marks[0]; if (m) { ta.focus(); ta.setSelectionRange(m.at, m.end); } });
  const watch = () => { if (ta.isConnected) report(); else watchers.delete(watch); };
  watchers.add(watch); report();
  return {
    marks: () => marks,
    // For a query that did not come from typing, such as an answer that is shown.
    sync() { if (ta.value === last) return; marks = []; stuck = null; sure = false; last = ta.value; clearTimeout(timer); close(); hush(); report(); if (state === 'on' || state === 'loading') check(); },
  };
}
