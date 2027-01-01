// Exam-day mode of the PBQ lab: PBQs as they come in the real exam. The full window, one clock, Reset All Answers as the only
// help, and no score before the end. CompTIA describes that behaviour (reset clears one question, Previous and Next keep the work):
// https://www.comptia.org/en-us/blog/performance-based-question-faqs/
// It names no time per PBQ, so the clock of a set is our choice: PACE minutes each, which leaves an hour or more for the other questions.
//   dayRow(cert)               the row with the Start button on the list of PBQs
//   examDay(cert, all, one, onClose)   opens the mode over the page: with one PBQ, or with a set drawn from all
import { store } from './store.js';
import { mountPbq, save } from './pbq.js';

const PACE = 5;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`;

export function dayRow(cert) {
  const last = store.get().pbqDay;
  return `<div class="xd-row"><p><b>Exam-day mode</b> ${cert.exam.modes.full.pbq} questions in a row, like the real exam: full window, a clock, no hints, and your score only at the end.${last ? ` <span>Last time ${last.pct}%, best ${last.best}%.</span>` : ''}</p><button class="btn pri" data-a="day">Start exam-day mode</button></div>`;
}

// As many PBQs and simulations as the full practice exam has. Those the reader has not done for longest come first, and two
// with the same topic never come together. Deep labs are harder than the exam, so they stay out.
function draw(cert, all) {
  const st = store.get().pbq || {}, { pbq, sims = 0 } = cert.exam.modes.full, used = new Set();
  const take = (type, n) => shuffle(all.filter(q => q.type === type)).sort((a, b) => (st[a.id]?.t || 0) - (st[b.id]?.t || 0)).filter(q => { if (n < 1 || used.has(q.topic)) return false; if (q.topic) used.add(q.topic); n--; return true; });
  const s = take('sim', sims);
  return shuffle([...s, ...take('grid', pbq - s.length)]);
}

export function examDay(cert, all, one, onClose) {
  const box = document.createElement('dialog');
  box.className = 'xd'; box.setAttribute('aria-label', 'Exam-day mode');
  box.innerHTML = '<div class="one xd-w"><div class="ex-top"><b>Exam-day mode</b><span class="ex-pos"></span><span class="ex-time" role="timer" aria-label="Time left"></span><button class="btn sm" data-a="flag">Flag</button><button class="btn sm" data-a="leave">Leave</button></div><div class="xd-b" tabindex="-1"></div><div class="ex-foot"><button class="btn" data-a="prev"></button><button class="btn pri" data-a="next"></button></div></div>';
  const $ = s => box.querySelector(s), body = $('.xd-b');
  let run = null, timer = 0;

  function close() { clearInterval(timer); removeEventListener('hashchange', close); box.remove(); onClose?.(); }
  const leave = () => { if (!run || run.over || confirm('Leave exam-day mode? Your answers in it are lost.')) close(); };
  // One screen of the mode. `prev` and `next` are [text, action], or null for a button that has no use here.
  function screen(name, content, { prev, next, pos = '' }) {
    box.dataset.screen = name; $('.ex-pos').textContent = pos;
    if (typeof content === 'string') body.innerHTML = content; else body.replaceChildren(content);
    for (const [k, v] of [['prev', prev], ['next', next]]) { const b = $(`[data-a=${k}]`); b.disabled = !v; if (v) { b.textContent = v[0]; b.onclick = v[1]; } }
    body.focus({ preventScroll: true });
  }

  function intro() {
    run = null; clearInterval(timer);
    const qs = one ? [one] : draw(cert, all), mins = one ? one.mins : qs.length * PACE, total = cert.exam.modes.full.mins;
    screen('intro', `<div class="xd-in"><h2>${one ? 'One question, as on exam day' : `${qs.length} questions, as on exam day`}</h2><dl>
      <dt>Clock</dt><dd><b>${mins} minutes</b>${one ? '' : ` for all ${qs.length}`}. At zero, your work is graded as it is.${one ? '' : ` ${cert.exam.vendor} gives ${total} minutes for the whole exam and no time per question. This pace leaves you ${total - mins} minutes for the rest.`}</dd>
      <dt>Help</dt><dd>None. No hints, no Check button, and no score until you finish.</dd>
      <dt>Start over</dt><dd><b>Reset All Answers</b> clears the question you are on, and nothing else.</dd>
      ${one ? '' : '<dt>Skip</dt><dd>Previous and Next keep your work. Flag a question to find it again in the review at the end.</dd>'}
      <dt>Score</dt><dd>Every correct part counts.</dd></dl></div>`, { prev: ['Cancel', close], next: ['Start the clock', () => begin(qs, mins)] });
  }

  function begin(qs, mins) {
    run = { qs, i: 0, t0: Date.now(), secs: mins * 60, flags: new Set(), over: false };
    run.items = qs.map(q => { const host = document.createElement('div'); host.className = 'xd-q'; return { host, h: null, q, st: {} }; });
    show(0); timer = setInterval(tick, 500); tick();
  }
  const left = () => Math.max(0, run.secs - (Date.now() - run.t0) / 1000);
  function tick() {
    const s = left(), t = $('.ex-time');
    t.textContent = fmt(Math.ceil(s)); t.classList.toggle('low', s < Math.min(300, run.secs / 5));
    if (!s) finish(true);
  }
  // Every question stays alive once it is open, so a half-finished simulation is still there on the way back.
  function open(i) { const it = run.items[i]; body.replaceChildren(it.host); it.h ||= mountPbq(it.host, it.q, { exam: true, state: it.st }); return it; }
  function show(i) {
    run.i = i; const n = run.qs.length, it = open(i);
    screen('ask', it.host, { pos: `Question ${i + 1} of ${n}`, prev: i ? ['Previous', () => show(i - 1)] : null, next: i < n - 1 ? ['Next', () => show(i + 1)] : n > 1 ? ['Review', review] : ['Finish', () => finish()] });
    if (!i) $('[data-a=prev]').textContent = 'Previous';
    flag();
  }
  function flag() { const on = run.flags.has(run.i), f = $('[data-a=flag]'); f.classList.toggle('on', on); f.setAttribute('aria-pressed', on); f.textContent = on ? 'Flagged' : 'Flag'; }
  const done = it => !!it.h?.answered();
  const begun = it => it.q.type === 'sim' ? !!it.st.touched : Object.values(it.st).some(v => v !== ''); // only looking at a question is no attempt
  function review() {
    screen('review', `<div class="xd-in"><h2>Review your answers</h2><div class="xd-l">${run.items.map((it, i) => `<div><b>Question ${i + 1}</b><span class="${done(it) ? '' : 'no'}">${done(it) ? 'Answered' : 'Not finished'}${run.flags.has(i) ? ', flagged' : ''}</span><button class="btn sm" data-go="${i}" aria-label="Go to question ${i + 1}">Go to question</button></div>`).join('')}</div></div>`,
      { pos: 'Review', prev: ['Previous', () => show(run.qs.length - 1)], next: ['Finish', () => finish()] });
    body.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => show(+b.dataset.go); });
  }

  function finish(timeUp) {
    const open = run.items.filter(it => !done(it)).length;
    if (!timeUp && open && !confirm(`${open === 1 ? 'One question is' : `${open} questions are`} not finished. Finish anyway?`)) return;
    clearInterval(timer);
    Object.assign(run, { over: true, timeUp, took: Math.round(run.secs - left()) });
    for (const it of run.items) { it.g = it.h ? it.h.grade() : null; it.pct = it.g ? Math.round(it.g.earned / it.g.total * 100) : 0; if (begun(it)) save(it.q.id, it.pct); }
    run.pct = Math.round(run.items.reduce((s, it) => s + it.pct, 0) / run.items.length);
    if (!one) store.set(s => { const o = s.pbqDay || {}; s.pbqDay = { t: Date.now(), pct: run.pct, best: Math.max(o.best || 0, run.pct), runs: (o.runs || 0) + 1 }; });
    result();
  }
  function result() {
    screen('result', `<div class="xd-in"><h2>${run.pct}% of the work is correct</h2><p>${run.timeUp ? 'The time ran out' : `You took ${fmt(run.took)} of ${fmt(run.secs)}`}.${one ? '' : ` Each question counts the same here. ${esc(cert.exam.vendor)} does not publish how it weighs them.`}</p>
      <div class="xd-l">${run.items.map((it, i) => `<div><b>${esc(it.q.title)}</b><span class="${it.pct === 100 ? 'ok' : 'no'}">${it.g ? `${it.g.earned} of ${plural(it.g.total, 'part')}` : 'Not opened'}</span><button class="btn sm" data-go="${i}" aria-label="See answers: ${esc(it.q.title)}">See answers</button></div>`).join('')}</div></div>`,
      { pos: 'Result', prev: ['Close', close], next: [one ? 'Try again' : 'New set', intro] });
    body.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => answers(+b.dataset.go); });
  }
  function answers(i) {
    const it = open(i);
    screen('answers', it.host, { pos: it.q.title, prev: ['Back to the result', result], next: i < run.items.length - 1 ? ['Next', () => answers(i + 1)] : null });
    if (i === run.items.length - 1) $('[data-a=next]').textContent = 'Next';
    $('[data-a=showq]')?.click(); // a question panel that was put away holds the answers
    if (!it.told) { it.told = true; it.h.reveal(); }
    it.host.querySelector('.pbq-r')?.toggleAttribute('inert', true);
  }

  $('[data-a=flag]').onclick = () => { run.flags.has(run.i) ? run.flags.delete(run.i) : run.flags.add(run.i); flag(); };
  $('[data-a=leave]').onclick = leave;
  box.addEventListener('cancel', e => { e.preventDefault(); leave(); }); // Esc
  box.addEventListener('keydown', e => e.stopPropagation()); // the site's own keys, such as / for search, have no use here
  addEventListener('hashchange', close); // Back in the browser
  document.body.append(box); intro(); box.showModal(); body.focus({ preventScroll: true });
}
