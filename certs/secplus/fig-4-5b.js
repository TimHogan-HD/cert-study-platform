// Lesson 4.5b: the messages of a sign-in, decoded. The reader opens each message and taps the line that answers the question.
import { taskbox, esc } from './fig-kit.js';

// d: { title, end, cases: [{ id, t, q, msgs: [{ a: sender, b: receiver, n: name, l: [text or [id, text]] }], want: [ids, any one counts], near: { id: why not this line }, hint, note }] }
export function messages(el, d) {
  const line = x => (Array.isArray(x) ? x[1] : x), at = (c, k) => { const [m, i] = k.split(':'); return c.msgs[m].l[i]; };
  const box = taskbox(el, d, {
    cls: 'l45b', hint: 'Decoded, as a browser tool shows it', idle: 'Open the messages one after the other. Then tap the line that answers the question, and check.',
    body: (c, n) => `<div class="l45b-g"><div class="l45b-m" role="tablist" aria-label="Messages">${c.msgs.map((m, i) => `<button role="tab" data-m="${i}"><i>${i + 1}</i><span><small>${esc(m.a)} to ${esc(m.b)}</small><b>${esc(m.n)}</b></span></button>`).join('')}</div>
<div class="dstk l45b-l">${c.msgs.map((m, i) => `<div data-o="${i}" role="tabpanel">${m.l.map((x, k) => `<button data-k="${i}:${k}">${esc(line(x))}</button>`).join('')}</div>`).join('')}</div></div>`,
    fresh: () => ({ m: 0, k: '' }),
    solve(s, c) { c.msgs.forEach((m, i) => m.l.forEach((x, k) => { if (x[0] === c.want[0] && Array.isArray(x)) Object.assign(s, { m: i, k: `${i}:${k}` }); })); },
    paint(p, s, c, checked) {
      p.querySelectorAll('[data-m]').forEach((b, i) => { b.classList.toggle('on', i === s.m); b.setAttribute('aria-selected', i === s.m); });
      p.querySelectorAll('[data-o]').forEach((o, i) => { o.classList.toggle('on', i === s.m); o.setAttribute('aria-hidden', i !== s.m); });
      p.querySelectorAll('[data-k]').forEach(b => { const on = b.dataset.k === s.k, ok = on && c.want.includes([].concat(at(c, s.k))[0]); b.className = on ? `on${checked ? (ok ? ' ok' : ' bad') : ''}` : ''; b.setAttribute('aria-pressed', on); });
    },
    test(s, c) {
      if (!s.k) return ['No line chosen yet', c.hint];
      const x = at(c, s.k); if (Array.isArray(x) && c.want.includes(x[0])) return;
      return ['Not this line', (Array.isArray(x) && c.near?.[x[0]]) || c.hint];
    },
  });
  el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => box.change(s => { s.m = +b.dataset.m; }); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => box.change(s => { s.k = b.dataset.k; }); });
}
