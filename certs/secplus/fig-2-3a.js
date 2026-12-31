// The message inspector of lesson 2.3a: tap the parts of a message that give an attack away.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, msgs: [{ id, t, q, kind, rows: [[label or '', [parts]]], signs: [[part text, hint, reason]], fine: { part text: why it is no sign }, calm: [[hint, reason]] when there are no signs, note }], end }
// A part is a string. It can be tapped when it is a sign or stands in fine. A message without signs is harmless.
export function inspect(el, d) {
  const done = id => store.get().labs['inspect:' + id];
  let cur = Math.max(0, d.msgs.findIndex(m => !done(m.id))), on = new Set(), none = false, found = new Set();
  const part = (m, i, x) => (m.signs.some(s => s[0] === x) || m.fine[x] ? `<button data-p="${esc(x)}" aria-pressed="false">${esc(x)}</button>` : `<span>${esc(x)}</span>`);
  const slots = m => (m.signs.length ? m.signs : m.calm.map(c => ['', ...c]));
  el.innerHTML = `<div class="fig l23a"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Messages">${d.msgs.map((m, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(m.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.msgs.map((m, i) => `<div data-q="${i}"><p>${m.q}</p></div>`).join('')}</div></div>
<div class="dstk l23a-w" data-noacr>${d.msgs.map((m, i) => `<div data-f="${i}"><div class="l23a-m"><b class="l23a-k">${esc(m.kind)}</b>${m.rows.map(([l, ps]) => `<div class="${l ? 'l23a-h' : 'l23a-b'}">${l ? `<small>${esc(l)}</small>` : ''}<p>${ps.map(x => part(m, i, x)).join(' ')}</p></div>`).join('')}</div>
<ol class="l23a-s">${slots(m).map((s, k) => `<li data-s="${k}"><span>${k + 1}</span><div class="dstk"><p data-g="hint">${s[1]}</p><p data-g="why">${s[2]}</p></div></li>`).join('')}</ol></div>`).join('')}</div>
<div class="l23a-n"><button class="chip" data-a="none" aria-pressed="false">Nothing is wrong here</button></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status" data-noacr></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Tap every part that gives the attack away. The hints help you to find them.');
  const page = () => el.querySelector(`[data-f="${cur}"]`);
  function draw(marks) {
    const m = d.msgs[cur];
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.msgs[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const v = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', v); x.setAttribute('aria-hidden', !v); });
    page().querySelectorAll('[data-p]').forEach(b => { const v = on.has(b.dataset.p), hit = m.signs.some(s => s[0] === b.dataset.p); b.className = v ? `on${marks ? (hit ? ' ok' : ' bad') : ''}` : ''; b.setAttribute('aria-pressed', v); });
    page().querySelectorAll('[data-s]').forEach(li => { const v = found.has(+li.dataset.s); li.classList.toggle('ok', v); li.querySelectorAll('[data-g]').forEach(p => { const s = p.dataset.g === (v ? 'why' : 'hint'); p.classList.toggle('on', s); p.setAttribute('aria-hidden', !s); }); });
    const n = el.querySelector('[data-a=none]'); n.classList.toggle('on', none); n.setAttribute('aria-pressed', none);
  }
  function go(i) { cur = i; on.clear(); found.clear(); none = false; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { const p = b.dataset.p; on.has(p) ? on.delete(p) : on.add(p); none = false; draw(); idle(); }; });
  el.querySelector('[data-a=none]').onclick = () => { none = !none; if (none) on.clear(); draw(); idle(); };
  el.querySelector('[data-a=check]').onclick = () => {
    const m = d.msgs[cur], wrong = [...on].filter(p => !m.signs.some(s => s[0] === p));
    m.signs.forEach((s, k) => { if (on.has(s[0])) found.add(k); else found.delete(k); });
    draw(true);
    if (wrong.length) return say('bad', 'One of these is harmless', `<b>${esc(wrong[0])}:</b> ${m.fine[wrong[0]]}`);
    if (none && m.signs.length) return say('bad', 'Something is wrong here', 'Read the hints below the message. Each one points to a place.');
    if (!none && !on.size) return say('tip', 'Nothing to check yet', 'Tap a part of the message, or say that nothing is wrong.');
    if (found.size < m.signs.length) return say('tip', `${found.size} of ${m.signs.length} signs found`, 'Right so far. The hints that are left show you where to look next.');
    if (!done(m.id)) store.set(s => { s.labs['inspect:' + m.id] = Date.now(); });
    if (!m.signs.length) m.calm.forEach((c, k) => found.add(k));
    draw(true); say('ok', 'Right', m.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const m = d.msgs[cur]; on = new Set(m.signs.map(s => s[0])); none = !m.signs.length; found.clear(); draw(); say('tip', none ? 'This one is harmless' : 'All signs are marked', 'Check to read the reason for each one.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
