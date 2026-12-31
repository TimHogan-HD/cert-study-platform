// The frame that the practice figures of lessons 4.5a, 4.5b, 4.6, 4.7 and 4.8b share: numbered cases, the task, Check, Show answer, Start over,
// and the feedback line. A figure brings its own middle part and says when a case is solved.
import { store } from '../../js/store.js';
export const solved = id => !!store.get().labs['task:' + id];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, cases: [{ id, t: short name, q: task (HTML), note: text when right }], end }
// f: { cls, hint: text in the title bar, idle: text before the first check,
//      body(case, i): HTML of one case (all are stacked in one cell, so the height never changes),
//      fresh(case): the state at the start, solve(state, case): sets the state to the answer,
//      paint(box, state, case, checked): shows the state,
//      test(state, case): nothing when right, or [heading, why], with 'tip' as a third part when it is right so far }
// Returns { change(fn) }: call it with a function that changes the state after the reader did something.
export function taskbox(el, d, f) {
  const done = id => store.get().labs['task:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), s;
  el.innerHTML = `<div class="fig tkb ${f.cls}"><div class="bar"><b>${esc(d.title)}</b>${f.hint ? `<span class="hintx">${esc(f.hint)}</span>` : ''}</div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk tkb-p">${d.cases.map((c, i) => `<div data-p="${i}">${f.body(c, i)}</div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), tabs = [...el.querySelectorAll('.kq-nav button')], box = () => el.querySelector(`[data-p="${cur}"]`);
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; }, idle = () => say('', 'Not checked yet', f.idle);
  const paint = checked => f.paint(box(), s, d.cases[cur], checked);
  const marks = () => tabs.forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
  function go(i) {
    cur = i; s = f.fresh(d.cases[i]); marks();
    el.querySelectorAll('[data-q],[data-p]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.p) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    paint(); idle();
  }
  tabs.forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], wrong = f.test(s, c);
    if (!wrong && !done(c.id)) store.set(x => { x.labs['task:' + c.id] = Date.now(); });
    marks(); paint(true); wrong ? say(wrong[2] || 'bad', wrong[0], wrong[1]) : say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { f.solve(s, d.cases[cur]); paint(); say('tip', 'One way to do it', 'Read through it, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
  return { change(fn) { fn(s, d.cases[cur]); paint(); idle(); } };
}
