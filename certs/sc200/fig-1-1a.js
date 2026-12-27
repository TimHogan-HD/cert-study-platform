// Lesson 1.1a: a noisy alert queue. Each group gets one decision, and the queue shows the result at once.
import { esc, many, head, seg, mark, say, foot, save } from './fig-1-1.js';
const ACT = [['leave', 'Leave alone'], ['hide', 'Hide'], ['resolve', 'Resolve'], ['behavior', 'Set as behavior'], ['join', 'Turn on correlation']];
const TUNE = ['hide', 'resolve', 'behavior'];

// What one decision does. g: a group from the lesson's data.
export function effect(g, act, scope) {
  const all = { open: g.n, missed: 0 };
  if (act === 'leave') return { ...all, text: g.leave };
  if (act === 'join') return { ...all, text: g.join };
  if (act === 'hide' && g.src !== 'Defender for Endpoint') return { ...all, no: true, text: `Not offered here. Hide works only for Defender for Endpoint alerts, and these come from ${esc(g.src)}.` };
  if (act === 'behavior' && g.src.includes('Office 365')) return { ...all, no: true, text: 'Not offered for this group. Alerts from Defender for Office 365 cannot become behaviors.' };
  if (!scope) return { ...all, no: true, text: 'Now choose which alerts the tuning rule covers.' };
  if (scope === 'all') return { open: 0, missed: g.attack, text: g.all };
  return { open: g.condAll ? 0 : g.attack, missed: g.condAll ? g.attack : 0, text: g.cond[act] };
}
// d: { title, groups: [{ k, t, src, n, attack, about, when: the condition, want: [act, scope], leave, join, all, cond: { act: text } }], end }
export function alertqueue(el, d) {
  let s;
  el.innerHTML = `${head('l11a', d.title)}<div class="l11a-top"><div class="l11a-n"><div><b data-n="open"></b><span>open alerts</span></div><div><b data-n="seen"></b><span>attack alerts you can see</span></div><div><b data-n="inc"></b><span>attack incidents</span></div></div>
<div class="l11a-bar" aria-hidden="true"></div><p class="l11a-key"><span><i></i>Other alerts</span><span class="at"><i></i>Part of the attack</span></p></div>
<ol class="l11a-g">${d.groups.map((g, i) => `<li data-g="${i}"><div class="l11a-h"><b>${esc(g.t)}</b><span>${many(g.n, 'alert')} from ${esc(g.src)}</span></div><p>${g.about}</p>${seg(`a${i}`, `What to do with: ${g.t}`, ACT)}
<div class="l11a-s"><span>Rule covers</span>${seg(`s${i}`, 'Which alerts the rule covers', [['all', 'Every alert of this type'], ['cond', `Only if ${g.when}`]])}</div><p class="l11a-r" aria-live="polite"></p></li>`).join('')}</ol>${foot(d.end)}`;
  const at = i => effect(d.groups[i], s[i][0], s[i][1]);
  function draw(marks) {
    const r = d.groups.map((_, i) => at(i)), total = d.groups.reduce((a, g) => a + g.attack, 0), missed = r.reduce((a, x) => a + x.missed, 0);
    const si = d.groups.findIndex(g => g.k === 'signin'), split = s[si][0] !== 'join' && !r[si].missed;
    el.querySelector('[data-n=open]').textContent = r.reduce((a, x) => a + x.open, 0);
    const seen = el.querySelector('[data-n=seen]'); seen.textContent = `${total - missed} of ${total}`; seen.classList.toggle('bad', missed > 0);
    el.querySelector('[data-n=inc]').textContent = split ? 2 : 1;
    const sum = d.groups.reduce((a, g) => a + g.n, 0);
    el.querySelector('.l11a-bar').innerHTML = r.map((x, i) => { const a = Math.min(x.open, d.groups[i].attack - x.missed), n = x.open - a; return (n ? `<i style="width:${n / sum * 100}%"></i>` : '') + (a ? `<i class="at" style="width:${a / sum * 100}%"></i>` : ''); }).join('');
    d.groups.forEach((g, i) => {
      const li = el.querySelector(`[data-g="${i}"]`), tuned = TUNE.includes(s[i][0]);
      mark(li, `a${i}`, s[i][0]); mark(li, `s${i}`, tuned ? s[i][1] : '', !tuned); li.querySelector('.l11a-s').classList.toggle('off', !tuned);
      const p = li.querySelector('.l11a-r'); p.innerHTML = r[i].text; p.classList.toggle('bad', r[i].missed > 0 || !!r[i].no);
      li.classList.toggle('ok', !!marks && right(i)); li.classList.toggle('bad', !!marks && !right(i));
    });
  }
  const right = i => { const [a, c] = d.groups[i].want; return s[i][0] === a && (!TUNE.includes(a) || s[i][1] === c); };
  const idle = () => say(el, '', 'Six decisions', 'Every change shows its effect at once. Check when the queue holds only what a person should read.');
  const start = () => { s = d.groups.map(() => ['leave', '']); draw(); idle(); };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[+b.dataset.k.slice(1)][b.dataset.k[0] === 'a' ? 0 : 1] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const bad = d.groups.map((_, i) => i).filter(i => !right(i)); draw(true);
    const lost = d.groups.findIndex((_, i) => at(i).missed);
    if (!bad.length) { save('fig:11a-queue'); return say(el, 'ok', 'The queue is clean', d.done); }
    const i = lost >= 0 ? lost : bad[0], g = d.groups[i];
    say(el, 'bad', lost >= 0 ? 'You hid part of the attack' : `${many(bad.length, 'group')} to change`, `<b>${esc(g.t)}:</b> ${lost >= 0 ? at(i).text : g.hint}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = d.groups.map(g => [g.want[0], g.want[1] || '']); draw(); say(el, 'tip', 'One way to do it', 'Read the line under each group, then check.'); };
  el.querySelector('[data-a=reset]').onclick = start;
  start();
}
