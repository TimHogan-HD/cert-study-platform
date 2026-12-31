// The walk through the company of lesson 2.4: read what is known about each item and name its weakness.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, lists: [{ id, t, q, names: [weaknesses to choose from], rows: [{ n: name, x: log line or setting, f: fact, a: weakness, why: hint, near: { weakness: why not } }], note }], end }
export function weakspots(el, d) {
  const done = id => store.get().labs['weak:' + id];
  let cur = Math.max(0, d.lists.findIndex(l => !done(l.id))), pick = [];
  el.innerHTML = `<div class="fig l24"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Places">${d.lists.map((l, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(l.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.lists.map((l, i) => `<div data-q="${i}"><p>${l.q}</p></div>`).join('')}</div></div>
<div class="dstk l24-w" data-noacr>${d.lists.map((l, i) => `<div data-f="${i}">${l.rows.map((r, k) => `<div class="l24-r" data-r="${k}"><div><b>${esc(r.n)}</b><code>${esc(r.x)}</code><p>${r.f}</p></div><select aria-label="Weakness of ${esc(r.n)}"><option value="">Choose the weakness</option>${l.names.map(n => `<option>${esc(n)}</option>`).join('')}</select></div>`).join('')}</div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status" data-noacr></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const rows = () => [...el.querySelectorAll(`[data-f="${cur}"] .l24-r`)];
  const idle = () => say('', 'Not checked yet', 'Choose a weakness for each item. You can check after each one.');
  function draw(marks) {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.lists[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const v = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', v); x.setAttribute('aria-hidden', !v); });
    rows().forEach((r, k) => { r.querySelector('select').value = pick[k] || ''; r.className = `l24-r${marks && pick[k] ? (pick[k] === d.lists[cur].rows[k].a ? ' ok' : ' bad') : ''}`; });
  }
  function go(i) { cur = i; pick = []; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('.l24-r select').forEach(s => { s.onchange = () => { pick[+s.closest('[data-r]').dataset.r] = s.value; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const l = d.lists[cur], n = l.rows.filter((r, k) => pick[k]).length, bad = l.rows.findIndex((r, k) => pick[k] && pick[k] !== r.a), right = l.rows.filter((r, k) => pick[k] === r.a).length;
    draw(true);
    if (!n) return say('tip', 'Nothing to check yet', `Start with ${esc(l.rows[0].n)}. ${l.rows[0].why}`);
    if (bad >= 0) { const r = l.rows[bad]; return say('bad', `${r.n}: not ${pick[bad][0].toLowerCase() + pick[bad].slice(1)}`, r.near?.[pick[bad]] || r.why); }
    if (right < l.rows.length) { const r = l.rows.find((x, k) => !pick[k]); return say('tip', `${right} of ${l.rows.length}, all right so far`, `Next, ${esc(r.n)}: ${r.why}`); }
    if (!done(l.id)) store.set(s => { s.labs['weak:' + l.id] = Date.now(); });
    draw(true); say('ok', 'Right', l.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { pick = d.lists[cur].rows.map(r => r.a); draw(); say('tip', 'All weaknesses named', 'Find the word or number in each row that proves it, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
