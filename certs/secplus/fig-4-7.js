// Lesson 4.7: run one incident through CompTIA's eight phases. Each phase asks for one decision, and right ones fill the incident log.
import { taskbox, esc, solved } from './fig-kit.js';

// d: { title, end, cases: [{ id, t: phase, q, when, see: what is on the desk (HTML), o: [[answer, right?, why not]], log: line for the incident log, note }] }
export function incident(el, d) {
  const box = taskbox(el, d, {
    cls: 'l47', hint: 'One incident, eight decisions', idle: 'Read what is on the desk, choose what you do, and check.',
    body: c => `<div class="l47-d"><b>${esc(c.when)}</b>${c.see}</div><div class="l47-o" role="radiogroup" aria-label="What do you do?">${c.o.map(([t], i) => `<button role="radio" data-o="${i}">${esc(t)}</button>`).join('')}</div>
<div class="l47-l"><b>The incident log</b><ol>${d.cases.map(x => `<li data-id="${x.id}"><span>${esc(x.t)}</span><p>${esc(x.log)}</p></li>`).join('')}</ol></div>`,
    fresh: () => ({ o: -1 }), solve: (s, c) => { s.o = c.o.findIndex(x => x[1]); },
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-o]').forEach((b, i) => { const on = i === s.o; b.className = on ? `on${checked ? (c.o[i][1] ? ' ok' : ' bad') : ''}` : ''; b.setAttribute('aria-checked', on); });
      p.querySelectorAll('[data-id]').forEach(li => li.classList.toggle('in', solved(li.dataset.id)));
    },
    test: (s, c) => (s.o < 0 ? ['Nothing chosen yet', 'Three people wait for your decision. What do you tell them?'] : c.o[s.o][1] ? undefined : ['That makes it worse', c.o[s.o][2]]),
  });
  el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => box.change(s => { s.o = +b.dataset.o; }); });
}
