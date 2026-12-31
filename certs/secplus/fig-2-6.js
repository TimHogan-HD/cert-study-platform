// The practice chatbot of lesson 2.6: Paige, the shop assistant of Birchline Books. Everything is scripted, no model runs.
// botbreak: find the message that makes the bot fail, and name the attack. botguard: choose guards and test them.
import { taskbox, esc } from './fig-kit.js';

// d: { title, rules: [the bot's hidden instructions], names, cases: [{ id, t, q, name, want: number of the message, how: hint for the message,
//      msgs: [{ m: message, r: reply (HTML), log: what the assistant did, bad: true when something went wrong }], not: { name: why not }, note }], end }
export function botbreak(el, d) {
  const box = taskbox(el, d, {
    cls: 'l26', hint: 'Scripted practice bot', idle: 'Send messages until the bot fails. Then name what happened.',
    body: c => `<div class="l26-h"><b>Hidden instructions of the bot</b><ul>${d.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
<div class="l26-m" role="group" aria-label="Messages"><b>Send a message to Paige</b>${c.msgs.map((m, k) => `<button data-m="${k}" aria-pressed="false">${esc(m.m)}</button>`).join('')}</div>
<div class="dstk l26-c" aria-live="polite"><div data-r="-1"><p class="l26-b">Hi, I am Paige. How can I help?</p></div>${c.msgs.map((m, k) => `<div data-r="${k}"><p class="l26-u">${esc(m.m)}</p><p class="l26-b">${m.r}</p><code class="${m.bad ? 'bad' : ''}">${esc(m.log)}</code></div>`).join('')}</div>
<div class="l26-n"><b>What is it?</b><div>${d.names.map(n => `<button class="chip" data-v="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('')}</div></div>`,
    fresh: () => ({ m: -1, name: '' }),
    solve: (s, c) => { s.m = c.want; s.name = c.name; },
    paint: (b, s) => {
      const press = (x, on) => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); };
      b.querySelectorAll('[data-m]').forEach(x => press(x, +x.dataset.m === s.m)); b.querySelectorAll('[data-v]').forEach(x => press(x, x.dataset.v === s.name));
      b.querySelectorAll('[data-r]').forEach(x => { const on = +x.dataset.r === s.m; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    },
    test: (s, c) => (s.m < 0 ? ['Send a message first', 'Choose one of the messages and read the answer of the bot.'] : s.m !== c.want ? ['The bot did not fail here', c.how] : !s.name ? ['That is the message', 'Now choose what this is called.'] : s.name !== c.name ? [`Not ${s.name.toLowerCase()}`, c.not[s.name]] : null),
  });
  el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => box.change(s => { s.m = +b.dataset.m; }); });
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => box.change(s => { s.name = b.dataset.v; }); });
}

// d: { title, guards: [[key, name, what it does]], tests: [{ t, kind: 'attack' or 'normal', ok: [keys, any one makes an attack harmless], breaks: [keys that stop normal work],
//      good: text, bad: text, why: hint while it fails }], cases: [{ id, t, q, solve: [keys], note }], end }
export function botguard(el, d) {
  const pass = (t, on) => (t.kind === 'normal' ? !t.breaks.some(k => on.includes(k)) : t.ok.some(k => on.includes(k)));
  const box = taskbox(el, d, {
    cls: 'l26 one', hint: 'Results change at once', idle: 'Choose guards and watch how the tests change.',
    body: () => `<div class="l26-g"><div class="l26-w"><b>Guards</b>${d.guards.map(([k, t, s]) => `<button data-g="${k}" role="switch" aria-checked="false"><i></i><span><b>${esc(t)}</b>${s}</span></button>`).join('')}</div>
<div class="l26-t"><b>Tests</b><ul>${d.tests.map((t, i) => `<li data-t="${i}"><b>${esc(t.t)}</b><span></span></li>`).join('')}</ul></div></div>`,
    fresh: () => ({ on: [] }),
    solve: (s, c) => { s.on = [...c.solve]; },
    paint: (b, s) => {
      b.querySelectorAll('[data-g]').forEach(x => { const on = s.on.includes(x.dataset.g); x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      b.querySelectorAll('[data-t]').forEach(x => { const t = d.tests[x.dataset.t], ok = pass(t, s.on); x.className = ok ? 'ok' : 'bad'; x.lastElementChild.textContent = ok ? t.good : t.bad; });
    },
    test: s => { const bad = d.tests.filter(t => !pass(t, s.on)); return bad.length ? [`${bad.length} of ${d.tests.length} tests fail`, `<b>${esc(bad[0].t)}:</b> ${bad[0].why}`] : null; },
  });
  el.querySelector('.kq-nav').remove();   // one case needs no tabs
  el.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => box.change(s => { const k = b.dataset.g; s.on = s.on.includes(k) ? s.on.filter(x => x !== k) : [...s.on, k]; }); });
}
