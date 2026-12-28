// Figures that teach, for lessons of any course: the opening problem, a worked example, a question after an idea,
// and recall at the end. An SC-200 lesson uses all four (tools/check.js checks it).
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fig = (cls, title, extra = '') => `<div class="fig ${cls}"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;

// In worked and recall, text is a string, or a list: the first entry is the point, the others are bullets under it.
const txt = v => Array.isArray(v) ? `<p>${v[0]}</p><ul>${v.slice(1).map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${v}</p>`;

/* ---------- start here: why this lesson exists, and the one idea to hold on to ---------- */
// d: { problem, idea, points, know: [what the reader can do afterwards] }. All HTML except know. points is an optional list under the idea.
export function start(el, d) {
  el.innerHTML = `<div class="tc-start"><h3>The problem</h3><p>${d.problem}</p><h3>The idea that solves it</h3><p>${d.idea}</p>${d.points ? `<ul>${d.points.map(k => `<li>${k}</li>`).join('')}</ul>` : ''}<h3>By the end you can</h3><ul>${d.know.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>`;
}

/* ---------- a worked example: how an experienced analyst thinks, step by step, all visible ---------- */
// d: { title, q, rows: [[what you see, what it tells you, what you do or decide]], query, end }. All HTML except title. The three cells are text (see txt).
// query: when the steps build a KQL query, the finished query, shown in one block as in the editor. script: the same for PowerShell.
export function worked(el, d) {
  el.innerHTML = `${fig('tc-w', d.title, '<span class="hintx">Worked example</span>')}<p class="tc-q">${d.q}</p><ol>${d.rows.map(([see, think, act]) => `<li><div><b>You see</b>${txt(see)}</div><div><b>You think</b>${txt(think)}</div><div><b>So you</b>${txt(act)}</div></li>`).join('')}</ol>${d.query || d.script ? '<div data-q></div>' : ''}<div class="cap"><b>The pattern:</b> ${d.end}</div></div>`;
  if (d.query) return import('./kql/console.js').then(m => m.kqlcode(el.querySelector('[data-q]'), { q: d.query, title: 'Put together, as it looks in the editor' }));
  if (d.script) return import('./teams/console.js').then(m => m.pscode(el.querySelector('[data-q]'), { q: d.script, title: 'Put together, as you run it' }));
}

/* ---------- one question right after an idea. Every answer explains the thinking behind it ---------- */
// d: { q, o: [[answer, is it right, why]] }. q and why are HTML, answers are plain text. One answer is right.
export function ask(el, d) {
  el.innerHTML = `${fig('tc-a', 'Check your understanding')}<p class="tc-q">${d.q}</p><div class="tc-o">${d.o.map(([t], k) => `<button data-k="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
<div class="dstk" aria-live="polite"><div class="kq-msg on"><b>Decide first</b><span>Then choose. A wrong answer tells you what to think about.</span></div>${d.o.map(([, ok, why], k) => `<div class="kq-msg ${ok ? 'ok' : 'bad'}" data-m="${k}"><b>${ok ? 'Right' : 'Not quite'}</b><span>${why}</span></div>`).join('')}</div></div>`;
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => {
    el.querySelectorAll('[data-k]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.classList.toggle('ok', on && d.o[x.dataset.k][1]); x.classList.toggle('bad', on && !d.o[x.dataset.k][1]); x.setAttribute('aria-pressed', on); });
    el.querySelectorAll('.kq-msg').forEach(m => m.classList.toggle('on', m.dataset.m === b.dataset.k));
  }; });
}

/* ---------- recall: answer from memory, then compare ---------- */
// d: { id, items: [[question, model answer (text, see txt)]] }. The reader says whether they had it; that is saved.
export function recall(el, d) {
  const key = i => `rc:${d.id}:${i}`, got = i => store.get().labs[key(i)];
  el.innerHTML = `${fig('tc-r', 'From memory', '<span class="hintx"></span>')}<p class="tc-q">Say each answer aloud, as if to a new colleague. Then compare.</p><ol>${d.items.map(([q, a], i) => `<li data-i="${i}"><b>${esc(q)}</b><div class="tc-c"><div class="tc-m">${txt(a)}</div><button data-a="see">Show the answer</button></div><div class="seg" aria-label="How did it go?"><button data-v="yes">I had it</button><button data-v="no">Not yet</button></div></li>`).join('')}</ol></div>`;
  const mark = () => {
    let n = 0;
    d.items.forEach((x, i) => { const li = el.querySelector(`[data-i="${i}"]`), g = got(i); if (g?.ok) n++; li.querySelectorAll('[data-v]').forEach(b => { const on = !!g && g.ok === (b.dataset.v === 'yes'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); });
    el.querySelector('.hintx').textContent = `${n} of ${d.items.length}`;
  };
  el.querySelectorAll('ol>li').forEach(li => {
    li.querySelector('[data-a=see]').onclick = () => li.classList.add('seen');
    li.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { li.classList.add('seen'); store.set(s => { s.labs[key(li.dataset.i)] = { ok: b.dataset.v === 'yes', t: Date.now() }; }); mark(); }; });
  });
  mark();
}
