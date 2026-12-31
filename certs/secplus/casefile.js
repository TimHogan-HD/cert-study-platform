// The case file: read the evidence, tap the row that proves it, then decide. Used by lessons 1.1a, 1.2 and 1.3b.
// d: { title, hint, save: prefix for finished cases, rowq: what to tap, end,
//      cases: [{ id, t: short name, q: task, ctx: [[label, value]], mono: rows are log lines,
//        rows: ['log line'] or [[label, value]], want: [rows that count as right, or none], near: { row: why not }, miss: why not, for any other row,
//        ask: [{ l: question, o: [[answer, why not]], a: index of the right one }], note: text when right }] }
// Everything except title, t, l and the answers is HTML.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The frame every exercise of this course shares: numbered tasks, the task box, Check, Show answer, Start over, and the message.
// o: { cls, title, hint, tasks: [{ id, t, q }], body: HTML, save, idle, fresh(i): state, draw(i, s, checked), check(i, s): [ok?, heading, text], show(i, s), end }
export function frame(el, o) {
  const key = i => `${o.save}:${o.tasks[i].id}`, done = i => store.get().labs[key(i)];
  let cur = Math.max(0, o.tasks.findIndex((t, i) => !done(i))), s;
  el.innerHTML = `<div class="fig cf ${o.cls || ''}"><div class="bar"><b>${esc(o.title)}</b>${o.hint ? `<span class="hintx">${esc(o.hint)}</span>` : ''}</div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${o.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${o.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
${o.body}
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${o.end ? `<div class="cap">${o.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const draw = checked => {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    o.draw(cur, s, checked);
  };
  const touch = () => { draw(false); say('', 'Not checked yet', o.idle); };
  const go = i => { cur = i; s = o.fresh(i); touch(); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const [ok, h, t] = o.check(cur, s);
    if (ok && !done(cur)) { const k = key(cur); store.set(x => { x.labs[k] = Date.now(); }); }
    draw(true); say(ok ? 'ok' : 'bad', h, t);
  };
  el.querySelector('[data-a=show]').onclick = () => { o.show(cur, s); draw(false); say('tip', 'One way to do it', 'Follow it from the facts above, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  return { go: () => go(cur), change: f => { f(s, cur); touch(); } };
}

export function casefile(el, d) {
  const C = d.cases;
  const body = `<div class="dstk cf-c">${C.map((c, i) => `<div data-c="${i}">${c.ctx ? `<dl>${c.ctx.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<p class="cf-h">${c.rowq || d.rowq}</p><div class="cf-r${c.mono ? ' mono' : ''}">${c.rows.map((r, k) => `<button data-r="${k}" aria-pressed="false">${Array.isArray(r) ? `<small>${r[0]}</small><span>${r[1]}</span>` : `<span>${r}</span>`}</button>`).join('')}</div>
${c.ask.map((a, n) => `<p class="cf-h">${esc(a.l)}</p><div class="cf-o" role="group" aria-label="${esc(a.l)}">${a.o.map(([t], k) => `<button class="chip" data-n="${n}" data-k="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>`).join('')}</div>`).join('')}</div>`;
  const rowOk = (c, s) => (c.want.length ? c.want.includes(s.row) : s.row === null);
  const f = frame(el, {
    cls: d.cls, title: d.title, hint: d.hint, tasks: C, save: d.save, end: d.end, body, idle: d.idle || 'Tap a row, answer below it, then check.',
    fresh: i => ({ row: null, a: C[i].ask.map(() => null) }),
    draw(i, s, checked) {
      el.querySelectorAll('[data-c]').forEach(x => { const on = +x.dataset.c === i; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
      const box = el.querySelector(`[data-c="${i}"]`), c = C[i], mark = (b, on, ok) => { b.classList.toggle('on', on); b.classList.toggle('ok', checked && on && ok); b.classList.toggle('bad', checked && on && !ok); b.setAttribute('aria-pressed', on); };
      box.querySelectorAll('[data-r]').forEach(b => mark(b, s.row === +b.dataset.r, rowOk(c, s)));
      box.querySelectorAll('[data-k]').forEach(b => { const n = +b.dataset.n; mark(b, s.a[n] === +b.dataset.k, s.a[n] === c.ask[n].a); });
    },
    check(i, s) {
      const c = C[i];
      if (c.want.length && s.row === null) return [false, 'Tap a row first', d.need || 'Which row proves it? Read them one by one.'];
      if (!rowOk(c, s)) return [false, 'Look at another row', c.near?.[s.row] || c.miss];
      for (const [n, a] of c.ask.entries()) {
        if (s.a[n] === null) return [false, c.want.length ? 'Right so far' : 'Not finished', `Now answer: ${esc(a.l)}`];
        if (s.a[n] !== a.a) return [false, 'Think again about your answer', a.o[s.a[n]][1]];
      }
      return [true, 'Right', c.note];
    },
    show(i, s) { s.row = C[i].want[0] ?? null; s.a = C[i].ask.map(a => a.a); },
  });
  el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => f.change(s => { const r = +b.dataset.r; s.row = s.row === r ? null : r; }); });
  el.querySelectorAll('.cf-o [data-k]').forEach(b => { b.onclick = () => f.change(s => { s.a[+b.dataset.n] = +b.dataset.k; }); });
  f.go();
}
