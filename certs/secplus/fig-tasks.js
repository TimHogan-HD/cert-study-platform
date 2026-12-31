// The frame that the exercises of 4.1c to 4.4 share: numbered tasks, one panel for each, and Check, Show answer, Start over.
import { store } from '../../js/store.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// o: { cls, title, hint, key, end, tasks: [{ id, t, q, panel: HTML }], fresh(i) -> state, paint(panel, state, i, marks), show(i) -> state,
//      check(state, i) -> { ok, h, t, tip, marks } }. In a panel, a button with data-k and data-v sets state[k] = v,
//      and one with data-do calls o.act(state, value, i).
export function tasks(el, o) {
  const done = id => store.get().labs[`${o.key}:${id}`], T = o.tasks;
  let cur = Math.max(0, T.findIndex(t => !done(t.id))), s;
  el.innerHTML = `<div class="fig fm exw ${o.cls}"><div class="bar"><b>${esc(o.title)}</b>${o.hint ? `<span class="hintx">${esc(o.hint)}</span>` : ''}</div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${T.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${T.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="dstk exw-p">${T.map((t, i) => `<div data-p="${i}">${t.panel}</div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${o.end ? `<div class="cap">${o.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const panel = () => el.querySelector(`[data-p="${cur}"]`), idle = () => say('', 'Not checked yet', o.idle || 'Make your choices, then check them.');
  function draw(marks) {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(T[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-p]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.p) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    const p = panel();
    p.querySelectorAll('button[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    p.querySelectorAll('[data-f]').forEach(f => { f.classList.toggle('ok', marks?.[f.dataset.f] === true); f.classList.toggle('bad', marks?.[f.dataset.f] === false); });
    o.paint?.(p, s, cur, marks);
  }
  const go = i => { cur = i; s = o.fresh(i); draw(); idle(); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('.exw-p').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) s[b.dataset.k] = b.dataset.v; else if (b.dataset.do) o.act(s, b.dataset.do, cur); else return;
    draw(); idle();
  };
  el.querySelector('.exw-p').oninput = e => { const x = e.target.closest('input[data-k]'); if (x) { s[x.dataset.k] = x.type === 'checkbox' ? x.checked : +x.value; draw(); idle(); } };
  el.querySelector('[data-a=check]').onclick = () => {
    const r = o.check(s, cur);
    if (r.ok && !done(T[cur].id)) store.set(x => { x.labs[`${o.key}:${T[cur].id}`] = Date.now(); });
    draw(r.marks || {}); say(r.ok ? 'ok' : r.tip ? 'tip' : 'bad', r.ok ? 'Right' : r.h, r.t);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = o.show(cur); draw(); say('tip', 'One way to do it', 'Read why it fits, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  // Every panel is filled once, so that the space they share has its full height from the start.
  T.forEach((t, i) => o.paint?.(el.querySelector(`[data-p="${i}"]`), o.fresh(i), i));
  go(cur);
}

// Rows of choices: [[key, label, help, [[value, text]]]]
export const choices = rows => `<div class="fm-f">${rows.map(([k, l, h, list]) => `<div data-f="${k}"><div class="fm-l" data-noacr><b>${l}</b>${h ? `<small>${h}</small>` : ''}</div><div class="fm-o">${list.map(([v, t]) => `<button data-k="${k}" data-v="${esc(v)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>`;
// Compare the choices with the right ones. why[k] is a text, or an object with a text for each wrong value.
export function judge(s, want, why, note, names) {
  const keys = Object.keys(want), marks = {}, bad = keys.filter(k => s[k] && !(marks[k] = [].concat(want[k]).includes(s[k]))), open = keys.filter(k => !s[k]);
  if (bad.length) { const k = bad[0], w = why[k]; return { marks, h: `Look at "${names[k]}" again`, t: typeof w === 'string' ? w : w[s[k]] || w.else }; }
  if (open.length) return { marks, tip: true, h: open.length === keys.length ? 'Nothing to check yet' : 'Right so far', t: `Next: <b>${names[open[0]]}</b>.` };
  return { ok: true, marks, t: note };
}
