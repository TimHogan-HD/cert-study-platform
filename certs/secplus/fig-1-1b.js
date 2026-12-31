// The control board of lesson 1.1b: put each control in the row of its type and the column of its category.
import { frame } from './casefile.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// d: { title, hint, end, cats: [[name, colour]], types: [[name, its question]],
//      boards: [{ id, t, q, items: [{ t: control, cat, type, whyCat, whyType, why }], note }] }
export function board(el, d) {
  const B = d.boards, place = (s, r, c) => s.at.map((p, i) => [p, i]).filter(([p]) => p && p[0] === r && p[1] === c).map(([, i]) => i);
  const body = `<div class="dstk l11b-i">${B.map((b, i) => `<ol data-l="${i}">${b.items.map((x, k) => `<li><button data-n="${k}" aria-pressed="false"><b>${k + 1}</b><span>${esc(x.t)}</span></button></li>`).join('')}</ol>`).join('')}</div>
<div class="l11b-g" style="--n:${d.cats.length}"><div class="h"></div>${d.cats.map(([n, c]) => `<div class="h" style="--c:${c}">${esc(n)}</div>`).join('')}${d.types.map(([n, q], r) => `<div class="r"><b>${esc(n)}</b><small>${esc(q)}</small></div>${d.cats.map(([m, c], k) => `<button data-r="${r}" data-k="${k}" style="--c:${c}" aria-label="${esc(n)}, ${esc(m)}"></button>`).join('')}`).join('')}</div>`;
  const right = (x, p) => p && d.types[p[0]][0] === x.type && d.cats[p[1]][0] === x.cat;
  const f = frame(el, {
    cls: 'l11b', title: d.title, hint: d.hint, tasks: B, save: 'board', end: d.end, body, idle: 'Tap a control, then the field where it belongs. Tap it again to move it.',
    fresh: i => ({ sel: 0, at: B[i].items.map(() => null) }),
    draw(i, s, checked) {
      el.querySelectorAll('[data-l]').forEach(x => { const on = +x.dataset.l === i; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
      const it = B[i].items;
      el.querySelectorAll(`[data-l="${i}"] button`).forEach((b, k) => { b.classList.toggle('sel', s.sel === k); b.classList.toggle('set', !!s.at[k]); b.classList.toggle('ok', !!(checked && right(it[k], s.at[k]))); b.classList.toggle('bad', !!(checked && s.at[k] && !right(it[k], s.at[k]))); b.setAttribute('aria-pressed', s.sel === k); });
      el.querySelectorAll('.l11b-g button').forEach(b => { b.innerHTML = place(s, +b.dataset.r, +b.dataset.k).map(k => `<i class="${checked ? (right(it[k], s.at[k]) ? 'ok' : 'bad') : ''}">${k + 1}</i>`).join(''); });
    },
    check(i, s) {
      const it = B[i].items, k = it.findIndex((x, n) => s.at[n] && !right(x, s.at[n])), left = s.at.filter(p => !p).length;
      if (k >= 0) { const x = it[k], p = s.at[k]; return d.cats[p[1]][0] !== x.cat ? [false, `Number ${k + 1}: look at the column`, x.whyCat] : [false, `Number ${k + 1}: look at the row`, x.whyType]; }
      if (left) return [false, left === it.length ? 'Nothing is placed yet' : 'Right so far', `${left} ${left === 1 ? 'control is' : 'controls are'} still to place.`];
      return [true, 'Right', B[i].note];
    },
    show(i, s) { s.at = B[i].items.map(x => [d.types.findIndex(t => t[0] === x.type), d.cats.findIndex(c => c[0] === x.cat)]); s.sel = -1; },
  });
  el.querySelectorAll('.l11b-i button').forEach(b => { b.onclick = () => f.change(s => { s.sel = +b.dataset.n; }); });
  // After a control is placed, the next one that has no place is taken up by itself.
  el.querySelectorAll('.l11b-g button').forEach(b => { b.onclick = () => f.change(s => { if (s.sel < 0) return; s.at[s.sel] = [+b.dataset.r, +b.dataset.k]; s.sel = s.at.findIndex(p => !p); }); });
  f.go();
}
