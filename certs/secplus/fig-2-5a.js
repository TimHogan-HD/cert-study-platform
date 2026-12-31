// Evidence cases for the lessons of 2.5: read a few lines of evidence, name the attack, and tap the line that proves it.
// Lessons 2.5a, 2.5b and 2.5c use the same figure with their own cases.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, hint: text in the title bar, ask: heading over the names, names: [..], scroll: true for long logs with a fixed height,
//      cases: [{ id, t: short name, q: task (HTML), lines: [[source, text]] or [text], by: [[label, pattern]] to count lines, names: own list,
//      want: [line numbers from 0 that prove it], name: right name, near: { line: why not }, not: { name: why not }, tip: hint for other names, look: hint for other lines, note }], end }
export function evidence(el, d) {
  const done = id => store.get().labs['case:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), line = -1, name = '', count = -1;
  const list = c => c.names || d.names;
  el.innerHTML = `<div class="fig ev25${d.scroll ? ' long' : ''}"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">${esc(d.hint || 'Practice data')}</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
${d.cases.some(c => c.by) ? `<div class="dstk ev25-by">${d.cases.map((c, i) => `<div data-by="${i}">${[['Lines'], ...c.by || []].map(([t], k) => `<button data-c="${k - 1}">${k ? `Count by ${esc(t)}` : t}</button>`).join('')}</div>`).join('')}</div>` : ''}
<div class="dstk ev25-l">${d.cases.map((c, i) => `<div data-e="${i}" role="group" aria-label="Evidence"${d.scroll ? ' tabindex="0"' : ''}></div>`).join('')}</div>
<div class="ev25-n"><p>${esc(d.ask)}</p><div class="dstk">${d.cases.map((c, i) => `<div data-n="${i}">${list(c).map(n => `<button class="chip" data-v="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('')}</div>`).join('')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', line < 0 && !name ? 'Nothing chosen yet' : line < 0 ? 'Now tap the line that proves it' : !name ? 'Now choose the name' : 'Not checked yet', 'You need two things: one line of the evidence, and one name.');
  function lines(i) {
    const c = d.cases[i], box = el.querySelector(`[data-e="${i}"]`);
    if (i === cur && count >= 0) {
      const n = {}; c.lines.forEach(l => { const v = String(l).match(c.by[count][1])?.[1]; if (v) n[v] = (n[v] || 0) + 1; });
      const rows = Object.entries(n).sort((a, b) => b[1] - a[1]);
      box.innerHTML = rows.map(([v, k]) => `<div class="ev25-b"><span>${esc(v)}</span><i><u style="width:${k / rows[0][1] * 100}%"></u></i><b>${k}</b></div>`).join(''); return;
    }
    box.innerHTML = c.lines.map((l, k) => `<button data-l="${k}" aria-pressed="false">${Array.isArray(l) ? `<b>${esc(l[0])}</b><span>${esc(l[1])}</span>` : `<span>${esc(l)}</span>`}</button>`).join('');
    box.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { line = +b.dataset.l; draw(); idle(); }; });
  }
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-e],[data-n],[data-by]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.e ?? x.dataset.n ?? x.dataset.by) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    const press = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
    el.querySelectorAll('[data-c]').forEach(b => press(b, +b.dataset.c === count));
    el.querySelectorAll(`[data-e="${cur}"] [data-l]`).forEach(b => press(b, +b.dataset.l === line));
    el.querySelectorAll(`[data-n="${cur}"] [data-v]`).forEach(b => press(b, b.dataset.v === name));
  }
  function go(i) { const old = cur; cur = i; line = -1; name = ''; count = -1; if (old !== i) lines(old); lines(i); draw(); idle(); }
  d.cases.forEach((c, i) => lines(i));
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { count = +b.dataset.c; lines(cur); draw(); }; });
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { name = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], okLine = c.want.includes(line), okName = name === c.name;
    if (line < 0 && !name) return say('tip', 'Nothing to check yet', 'Tap a line of the evidence and choose a name.');
    if (name && !okName) return say('bad', `Not ${/^[A-Z]{2}/.test(name) ? name : name.toLowerCase()}`, c.not?.[name] || c.tip);
    if (line >= 0 && !okLine) return say('bad', okName ? 'The name is right, the line is not' : 'Another line proves it better', c.near?.[line] || c.look);
    if (!okName) return say('tip', 'Good line', 'Now choose the name that fits it.');
    if (!okLine) return say('tip', 'The name is right', 'Now tap the line that proves it.');
    if (!done(c.id)) store.set(s => { s.labs['case:' + c.id] = Date.now(); });
    draw(); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = d.cases[cur]; count = -1; line = c.want[0]; name = c.name; lines(cur); draw(); const b = el.querySelector(`[data-e="${cur}"] .on`), box = b.parentElement; if (d.scroll) box.scrollTop = b.offsetTop - box.offsetTop - 60; say('tip', `${c.name}, and the line that proves it`, 'Say why this line is enough. Then check it to compare.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
