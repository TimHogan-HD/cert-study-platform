// The access gate of lesson 3.2b: read the signals of a request, decide, and name the signal that decided it.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GO = [['allow', 'Allow this app'], ['ask', 'Ask for MFA again'], ['block', 'Block']];

// d: { title, policy: [HTML lines, the first one that fits decides], signals: [[key, name]], cases: [{ id, t, q, s: { signal: value }, go: 'allow', 'ask' or 'block', by: signal,
//      why: { 'allow', 'ask', 'block' or signal: text when it is wrong }, note }], end }
export function gate(el, d) {
  const done = id => store.get().labs['gate:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), go = '', by = '', mark = false;
  el.innerHTML = `<div class="fig l32b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Requests">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="l32b-2"><div class="l32b-p"><h4>The policy</h4><p>Read from the top. The first line that fits decides.</p><ol>${d.policy.map(x => `<li>${x}</li>`).join('')}</ol></div>
<div class="l32b-s"><h4>The request</h4><p>Tap the signal that decides it.</p>${d.signals.map(([k, n]) => `<button data-s="${k}" aria-pressed="false"><b>${esc(n)}</b><span class="dstk">${d.cases.map((c, i) => `<span data-v="${i}">${c.s[k] || 'Nothing speaks against it'}</span>`).join('')}</span></button>`).join('')}</div></div>
<div class="l32b-g"><p>Your decision</p>${GO.map(([k, t]) => `<button class="chip" data-g="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Choose one signal and one decision, then check.');
  function draw() {
    const c = d.cases[cur];
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-v]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.v) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    for (const [k, v, w] of [['s', by, c.by], ['g', go, c.go]]) el.querySelectorAll(`[data-${k}]`).forEach(b => { const on = b.dataset[k] === v; b.classList.toggle('on', on); b.classList.toggle('ok', mark && on && v === w); b.classList.toggle('bad', mark && on && v !== w); b.setAttribute('aria-pressed', on); });
  }
  function open(i) { cur = i; go = by = ''; mark = false; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => open(i); });
  el.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { by = b.dataset.s; mark = false; draw(); idle(); }; });
  el.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { go = b.dataset.g; mark = false; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur]; if (!go || !by) return say('tip', !go && !by ? 'Nothing to check yet' : 'One part is missing', !by ? 'Which signal decides it? Compare the request with the policy, line by line.' : 'You have a signal. Now choose what the gate should do.');
    mark = true;
    if (go === c.go && by === c.by) { if (!done(c.id)) store.set(s => { s.labs['gate:' + c.id] = Date.now(); }); draw(); return say('ok', 'Right', c.note); }
    draw(); say('bad', by !== c.by ? 'Look at another signal' : 'Right signal, wrong decision', by !== c.by ? c.why[by] || (by === 'none' ? 'Something does speak against it. Hold each signal against the policy, from the top.' : c.why.any) : c.why[go]);
  };
  el.querySelector('[data-a=show]').onclick = () => { go = d.cases[cur].go; by = d.cases[cur].by; mark = false; draw(); say('tip', 'The decision', 'Find the line of the policy that leads to it. Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => open(cur);
  open(cur);
}
