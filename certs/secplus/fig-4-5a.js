// Lesson 4.5a: clean up an account. Each right is kept, given only for a limited time, or removed, and the figure shows at once
// what a thief of the account could still do.
import { taskbox, esc } from './fig-kit.js';

// d: { title, end, cases: [{ id, t, q, who: [[label, value]], rows: [{ n: name, u: evidence, o: [[value, text]], at: start value, a: right value,
//      risk: { value: what a thief can do then }, why: { value: why it is wrong } }], note }] }
export function access(el, d) {
  const open = (s, c) => c.rows.map((r, i) => r.risk?.[s[i]]).filter(Boolean);
  const box = taskbox(el, d, {
    cls: 'l45a', hint: 'Practice screen', idle: 'Decide on every line. The colored box shows what a thief of this account could do.',
    body: c => `<dl class="l45a-w" data-noacr>${c.who.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<div class="l45a-r">${c.rows.map((r, i) => `<div data-r="${i}"><div><b>${esc(r.n)}</b><small>${r.u}</small></div><div role="radiogroup" aria-label="${esc(r.n)}">${r.o.map(([v, t]) => `<button role="radio" data-r="${i}" data-v="${v}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="l45a-x"><b></b><ul>${c.rows.filter(r => r.risk).map(() => '<li></li>').join('')}</ul></div>`,
    fresh: c => c.rows.map(r => r.at), solve: (s, c) => c.rows.forEach((r, i) => { s[i] = r.a; }),
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-v]').forEach(b => { const on = s[b.dataset.r] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      p.querySelectorAll('.l45a-r>div').forEach((x, i) => { x.classList.toggle('ok', !!checked && s[i] === c.rows[i].a); x.classList.toggle('bad', !!checked && s[i] !== c.rows[i].a); });
      const now = open(s, c), max = c.rows.filter(r => r.risk).length;
      p.querySelector('.l45a-x').style.setProperty('--p', now.length / max); p.querySelector('.l45a-x').classList.toggle('low', now.length < 2);
      p.querySelector('.l45a-x>b').textContent = now.length ? 'A thief of this account can now:' : 'A thief of this account gets nothing here.';
      p.querySelectorAll('.l45a-x li').forEach((li, i) => { li.textContent = now[i] || ''; li.classList.toggle('no', !now[i]); });
    },
    test(s, c) {
      const bad = c.rows.map((r, i) => i).filter(i => s[i] !== c.rows[i].a); if (!bad.length) return;
      const r = c.rows[bad[0]]; return [`${bad.length} line${bad.length > 1 ? 's' : ''} to change. First: ${r.n}`, r.why[s[bad[0]]]];
    },
  });
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => box.change(s => { s[b.dataset.r] = b.dataset.v; }); });
}
