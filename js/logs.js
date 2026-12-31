// The log viewer of the Security+ course: seven logs of one made-up company, a filter, a count, and tasks that are
// solved by tapping the line that proves it. Loaded only by pages that use it (see WIDGETS). The logs are in certs/secplus/logs.js.
import { SOURCES } from '../certs/secplus/logs.js';
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const LOGS = SOURCES.map(s => ({ ...s, lines: s.lines.map((l, i) => (Array.isArray(l) ? { id: l[0], text: l[1] } : { id: `${s.id}-${i}`, text: l })) }));

// Filter words are all needed, in any order. A word with a minus in front must not be in the line.
const words = f => f.toLowerCase().match(/-?"[^"]*"|\S+/g) || [];
const passes = (text, ws) => ws.every(w => { const no = w.length > 1 && w[0] === '-', x = (no ? w.slice(1) : w).replace(/"/g, ''); return text.toLowerCase().includes(x) !== no; });
function paint(text, ws) {
  const find = ws.filter(w => w[0] !== '-').map(w => w.replace(/"/g, '')).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!find.length) return esc(text);
  const rx = new RegExp(`(${find.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(rx).map((p, i) => (i % 2 ? `<mark>${esc(p)}</mark>` : esc(p))).join('');
}

// d: { title, tasks: [{ id, t: short name, q: goal (HTML), src: log to open first, want: id or [ids, any one counts],
//      find: [log, filter] shown by "Show answer", note: text when right, near: { id: why not this line }, hint }], end }
export function logdesk(el, d) {
  const done = id => store.get().labs['log:' + id], log = id => LOGS.find(s => s.id === id);
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), src, pick, count, filter;
  el.innerHTML = `<div class="fig lg"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Practice data</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>
<div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="lg-s" role="group" aria-label="Log">${LOGS.map(s => `<button data-src="${s.id}">${esc(s.t)}</button>`).join('')}</div>
<div class="dstk lg-a">${LOGS.map(s => `<p data-about="${s.id}">${esc(s.about)}</p>`).join('')}</div>
<div class="lg-f"><input type="search" placeholder="Filter, such as: dana -200" aria-label="Filter the lines" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="lg-c dstk">${LOGS.map(s => `<div data-by="${s.id}"><button data-c="-1">Lines</button>${s.by.map(([n], i) => `<button data-c="${i}">Count by ${n}</button>`).join('')}</div>`).join('')}</div></div>
<div class="lg-o" tabindex="0" role="group" aria-label="Log lines"></div><div class="lg-n"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check this line</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = s => el.querySelector(s), msg = $('.kq-msg'), box = $('.lg-f input'), out = $('.lg-o');
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const mark = (sel, on) => el.querySelectorAll(sel).forEach(b => { const x = on(b); b.classList.toggle('on', x); b.setAttribute(b.tagName === 'BUTTON' ? 'aria-pressed' : 'aria-hidden', b.tagName === 'BUTTON' ? x : !x); });
  function list() {
    const s = log(src), ws = words(filter), hit = s.lines.filter(l => passes(l.text, ws));
    if (count < 0) out.innerHTML = hit.map(l => `<button data-l="${l.id}" aria-pressed="${l.id === pick}"${l.id === pick ? ' class="on"' : ''}>${paint(l.text, ws)}</button>`).join('') || '<p>No line fits this filter. Take a word out.</p>';
    else {
      const n = {}; hit.forEach(l => { const v = l.text.match(s.by[count][1])?.[1]; if (v) n[v] = (n[v] || 0) + 1; });
      const rows = Object.entries(n).sort((a, b) => b[1] - a[1]), top = rows[0]?.[1];
      out.innerHTML = rows.map(([v, k]) => `<button data-v="${esc(v)}" class="lg-b"><span>${esc(v)}</span><i><u style="width:${k / top * 100}%"></u></i><b>${k}</b></button>`).join('') || '<p>Nothing to count.</p>';
    }
    $('.lg-n').textContent = `${hit.length} of ${many(s.lines.length, 'line')}${count < 0 ? '. Tap the line that proves it.' : '. Tap a row to see its lines.'}`;
    out.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { pick = b.dataset.l; out.querySelectorAll('[data-l]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); idle(); }; });
    out.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { const v = b.dataset.v; filter = box.value = [filter.trim(), /\s/.test(v) ? `"${v}"` : v].filter(Boolean).join(' '); count = -1; draw(); out.focus({ preventScroll: true }); }; });
  }
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    mark('[data-q]', x => +x.dataset.q === cur); mark('[data-src]', x => x.dataset.src === src); mark('[data-about]', x => x.dataset.about === src); mark('[data-by]', x => x.dataset.by === src); mark('[data-c]', x => +x.dataset.c === count);
    list();
  }
  const idle = () => say('', pick ? 'Not checked yet' : 'No line chosen', pick ? 'Check the line, or choose another one.' : 'Pick a log, then filter or count until the line stands out.');
  const open = (s, f = '') => { src = s; filter = box.value = f; count = -1; out.scrollTop = 0; };
  function go(i) { cur = i; pick = null; open(d.tasks[i].src); draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-src]').forEach(b => { b.onclick = () => { open(b.dataset.src); draw(); }; });
  el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { count = +b.dataset.c; draw(); }; });
  box.oninput = () => { filter = box.value; list(); };
  $('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], want = [].concat(t.want);
    if (!pick) return say('bad', 'No line chosen', 'Tap a line in the list first.');
    if (want.includes(pick)) { if (!done(t.id)) store.set(s => { s.labs['log:' + t.id] = Date.now(); }); draw(); return say('ok', 'Right', t.note); }
    const s = LOGS.find(x => x.lines.some(l => l.id === pick));
    say('bad', 'This line does not prove it', t.near?.[pick] || (LOGS.find(x => x.lines.some(l => want.includes(l.id))) !== s ? `Would the ${esc(s.t)} log know the answer? ${t.hint}` : t.hint));
  };
  $('[data-a=show]').onclick = () => { const t = d.tasks[cur]; open(...t.find); pick = [].concat(t.want)[0]; draw(); out.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); say('tip', 'This line proves it', 'See which filter finds it. Then check it to read why.'); };
  $('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
