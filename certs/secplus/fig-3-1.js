// Lesson 3.1: test a model against the needs of the company, and who does what in the cloud.
import { frame } from './casefile.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, hint, end, cases: [{ id, t, q, needs: [text], models: [[name, { number of the need: why this model does not meet it }]], note }] }
// The right model is the one that meets every need.
export function modeltest(el, d) {
  const B = d.cases, best = c => c.models.findIndex(m => !Object.keys(m[1]).length);
  const body = `<div class="dstk cf-c">${B.map((c, i) => `<div data-c="${i}"><p class="cf-h">The needs</p><ol class="l31-n">${c.needs.map((n, k) => `<li data-k="${k}"><span>${n}</span><em></em></li>`).join('')}</ol>
<p class="cf-h">Your model</p><div class="cf-o">${c.models.map(([n], k) => `<button class="chip" data-m="${k}" aria-pressed="false">${esc(n)}</button>`).join('')}</div></div>`).join('')}</div>`;
  const f = frame(el, {
    cls: 'l31', title: d.title, hint: d.hint, tasks: B, save: 'model', end: d.end, body, idle: 'Choose a model, then check it against every need.',
    fresh: () => ({ m: null }),
    draw(i, s, checked) {
      el.querySelectorAll('[data-c]').forEach(x => { const on = +x.dataset.c === i; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
      const box = el.querySelector(`[data-c="${i}"]`), show = checked && s.m !== null, miss = s.m === null ? {} : B[i].models[s.m][1];
      box.querySelectorAll('.l31-n li').forEach(li => { const bad = li.dataset.k in miss; li.className = show ? (bad ? 'bad' : 'ok') : ''; li.querySelector('em').textContent = show ? (bad ? 'Not met' : 'Met') : 'Open'; });
      box.querySelectorAll('[data-m]').forEach(b => { const on = s.m === +b.dataset.m; b.classList.toggle('on', on); b.classList.toggle('ok', show && on && +b.dataset.m === best(B[i])); b.classList.toggle('bad', show && on && +b.dataset.m !== best(B[i])); b.setAttribute('aria-pressed', on); });
    },
    check(i, s) {
      if (s.m === null) return [false, 'Choose a model first', 'Read the needs, and ask which one leaves you the least choice.'];
      const [name, miss] = B[i].models[s.m], bad = Object.keys(miss);
      return bad.length ? [false, `${name} misses ${bad.length} of ${B[i].needs.length} needs`, `Need ${+bad[0] + 1}: ${miss[bad[0]][0].toUpperCase()}${miss[bad[0]].slice(1)}`] : [true, 'Right, every need is met', B[i].note];
    },
    show(i, s) { s.m = best(B[i]); },
  });
  el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => f.change(s => { s.m = +b.dataset.m; }); });
  f.go();
}

// Who does what. d: { title, cols: [name], rows: [[area, one letter for each column: y (you), s (shared), p (provider)]], end }
export function duties(el, d) {
  const N = { y: 'You', s: 'Shared', p: 'Provider' };
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="scroll"><table class="l31-d"><thead><tr><th></th>${d.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.rows.map(([a, x]) => `<tr><th scope="row">${esc(a)}</th>${[...x].map(k => `<td class="${k}">${N[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="cap">${d.end}</div></div>`;
}
