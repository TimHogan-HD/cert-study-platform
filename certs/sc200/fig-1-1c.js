// Lesson 1.1c: an attack surface reduction rollout. For each rule: read the audit result, then choose a mode and an exclusion.
import { esc, many, head, seg, mark, say, foot, save } from './fig-1-1.js';
const MODE = [['audit', 'Audit'], ['warn', 'Warn'], ['block', 'Block']], EX = [['none', 'No exclusion'], ['rule', 'For this rule'], ['all', 'For all rules']];

// What a mode and an exclusion do to the attack and to the business program.
export function outcome(r, mode, ex) {
  const excluded = ex !== 'none', open = excluded && r.opens;
  const attack = open ? 'free' : mode === 'audit' ? 'logged' : 'stopped';
  const app = !r.breaks || excluded || mode === 'audit' ? 'works' : mode === 'warn' ? 'asks' : 'broken';
  return { attack, app, hole: ex === 'all' || open };
}
const TX = { free: ['bad', 'Gets through, not even logged'], logged: ['bad', 'Gets through, logged'], stopped: ['ok', 'Stopped'], works: ['ok', 'Works'], asks: ['mid', 'Stopped, but the user can ask to go on'], broken: ['bad', 'Stopped'] };
// d: { title, rules: [{ t, n, found, app, attack, ex: what the exclusion names, noWarn, breaks, opens, want: [mode, ex], why: { key: text }, hint }], done, end }
export function rollout(el, d) {
  let s;
  el.innerHTML = `${head('l11c', d.title)}<div class="l11c-n"><div><b data-n="stop"></b><span>attacks stopped</span></div><div><b data-n="broke"></b><span>business programs broken</span></div><div><b data-n="hole"></b><span>exclusions that open too much</span></div></div>
<ol class="l11c-r">${d.rules.map((r, i) => `<li data-r="${i}"><h4>${esc(r.t)}</h4><p><b>${esc(r.n)}</b> ${r.found}</p><div class="l11c-o"><span>Mode</span>${seg(`m${i}`, `Mode for: ${r.t}`, MODE)}<span>Exclude ${esc(r.ex)}</span>${seg(`e${i}`, `Exclusion of ${r.ex}`, EX)}</div>
<dl><div><dt>${esc(r.attack)}</dt><dd data-o="attack"></dd></div><div><dt>${esc(r.app)}</dt><dd data-o="app"></dd></div></dl></li>`).join('')}</ol>${foot(d.end)}`;
  const right = i => s[i][0] === d.rules[i].want[0] && s[i][1] === d.rules[i].want[1];
  function draw(marks) {
    const o = d.rules.map((r, i) => outcome(r, ...s[i])), n = { stop: o.filter(x => x.attack === 'stopped').length, broke: o.filter(x => x.app === 'broken').length, hole: o.filter(x => x.hole).length };
    el.querySelector('[data-n=stop]').textContent = `${n.stop} of ${o.length}`;
    for (const k of ['broke', 'hole']) { const b = el.querySelector(`[data-n=${k}]`); b.textContent = n[k]; b.classList.toggle('bad', n[k] > 0); }
    d.rules.forEach((r, i) => {
      const li = el.querySelector(`[data-r="${i}"]`); mark(li, `m${i}`, s[i][0]); mark(li, `e${i}`, s[i][1]);
      if (r.noWarn) li.querySelector(`[data-k="m${i}"][data-v=warn]`).disabled = true;
      for (const k of ['attack', 'app']) { const x = li.querySelector(`[data-o=${k}]`), [c, t] = TX[o[i][k]]; x.textContent = t; x.className = c; }
      li.classList.toggle('ok', !!marks && right(i)); li.classList.toggle('bad', !!marks && !right(i));
    });
  }
  const idle = () => say(el, '', many(d.rules.length, 'rule'), 'All of them are in audit mode now. Decide which ones may start to block.');
  const start = () => { s = d.rules.map(() => ['audit', 'none']); draw(); idle(); };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[+b.dataset.k.slice(1)][b.dataset.k[0] === 'm' ? 0 : 1] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const bad = d.rules.map((_, i) => i).filter(i => !right(i)); draw(true);
    if (!bad.length) { save('fig:11c-rollout'); return say(el, 'ok', 'Ready to roll out', d.done); }
    const r = d.rules[bad[0]], [m, e] = s[bad[0]];
    say(el, 'bad', `${many(bad.length, 'rule')} to change`, `<b>${esc(r.t)}:</b> ${r.why[`${m}-${e}`] || r.why[m !== r.want[0] ? m : e]}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = d.rules.map(r => [...r.want]); draw(); say(el, 'tip', 'One way to do it', 'Compare the audit result of each rule with its mode, then check.'); };
  el.querySelector('[data-a=reset]').onclick = start;
  start();
}
