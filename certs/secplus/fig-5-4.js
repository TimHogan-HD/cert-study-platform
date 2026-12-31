// The privacy desk of lesson 5.4: decide for each record what happens to it, and answer the question that comes with the request.
import { taskbox, esc } from './fig-kit.js';
const DO = [['Delete', '#c8333b'], ['Correct', '#3451d1'], ['Restrict', '#d4890b'], ['Stop use', '#8e4ec6'], ['Keep', '#0e9f8e']];

// d: { title, cases: [{ id, t, q, from, date, letter, rows: [{ n: record, d: what is in it, a: right action, no: { action: why not }, hint }],
//      ask: { q, o: [[answer, why not, or '' for the right one]] }, note }], end }
export function reqdesk(el, d) {
  const box = taskbox(el, d, {
    cls: 'l54', hint: 'Practice screen', idle: 'Choose an action for each record, then answer the question below.',
    body: (c, i) => `<div class="l54-m"><b>${esc(c.from)}</b><small>${esc(c.date)}</small><p>${c.letter}</p></div>
<ul class="l54-r">${c.rows.map((r, k) => `<li data-r="${k}"><div id="l54-${i}-${k}"><b>${esc(r.n)}</b><span>${r.d}</span></div><div role="radiogroup" aria-labelledby="l54-${i}-${k}">${DO.map(([a, h]) => `<button role="radio" data-r="${k}" data-v="${a}" style="--c:${h}">${a}</button>`).join('')}</div></li>`).join('')}</ul>
<div class="l54-q"><p>${c.ask.q}</p>${c.ask.o.map(([t], k) => `<button class="chip" data-o="${k}">${esc(t)}</button>`).join('')}</div>`,
    fresh: () => ({ rows: [], o: -1 }),
    solve(s, c) { s.rows = c.rows.map(r => r.a); s.o = c.ask.o.findIndex(o => !o[1]); },
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-v]').forEach(b => { const on = s.rows[b.dataset.r] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      p.querySelectorAll('li').forEach((li, k) => { li.className = checked && s.rows[k] ? (s.rows[k] === c.rows[k].a ? 'ok' : 'bad') : ''; });
      p.querySelectorAll('[data-o]').forEach(b => { const on = +b.dataset.o === s.o; b.classList.toggle('on', on); b.classList.toggle('ok', on && !!checked && !c.ask.o[s.o][1]); b.classList.toggle('bad', on && !!checked && !!c.ask.o[s.o][1]); b.setAttribute('aria-pressed', on); });
    },
    test(s, c) {
      const bad = c.rows.findIndex((r, k) => s.rows[k] && s.rows[k] !== r.a), open = c.rows.findIndex((r, k) => !s.rows[k]);
      if (bad >= 0) return [`${c.rows[bad].n}: not ${s.rows[bad].toLowerCase()}`, c.rows[bad].no?.[s.rows[bad]] || c.rows[bad].hint];
      if (open >= 0) return [s.rows.some(Boolean) ? 'Not finished yet' : 'Nothing to check yet', `${s.rows.some(Boolean) ? 'Right so far. ' : ''}Next: ${esc(c.rows[open].n)}.`, 'tip'];
      if (s.o < 0) return ['Not finished yet', 'The records are right. Now answer the question below them.', 'tip'];
      if (c.ask.o[s.o][1]) return ['Another answer', c.ask.o[s.o][1]];
    },
  });
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => box.change(s => { s.rows[b.dataset.r] = b.dataset.v; }); });
  el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => box.change(s => { s.o = +b.dataset.o; }); });
}
