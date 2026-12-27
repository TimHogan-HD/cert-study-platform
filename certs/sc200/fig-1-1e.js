// Lesson 1.1e: build an automation rule and run it, with the rules that exist already, on sample incidents.
import { esc, many, head, seg, mark, say, foot, save } from './fig-1-1.js';
const TRIGGER = [['created', 'When incident is created'], ['updated', 'When incident is updated'], ['alert', 'When alert is created']];
const ACTION = { t2: ['Assign to Tier 2', i => { i.owner = 'Tier 2'; }], close: ['Close, tag Pentest', i => { i.status = 'Closed'; i.extra.push('tag Pentest'); }], tasks: ['Add the checklist', i => { i.extra.push('checklist'); }], play: ['Run the approval playbook', i => { i.extra.push('playbook ran'); }] };

// Rules run one after another, lowest number first, and each sees what the ones before it changed.
export function runRules(rules, incident) {
  const i = { owner: 'nobody', status: 'New', extra: [], ...structuredClone(incident) }, log = [];
  for (const r of [...rules].sort((a, b) => a.order - b.order)) {
    if (!r.cond || r.trigger !== i.event || (r.until && i.day > r.until) || !r.cond(i)) continue;
    r.act.forEach(a => (typeof a === 'function' ? a(i) : ACTION[a][1](i))); log.push(r.name);
  }
  return { ...i, log, sum: [`Owner: ${i.owner}`, i.status, i.sev, ...i.extra].join(', ') };
}
// d: { title, goals: [{ id, t, q, until: [value, text], other: rule, otherText, conds: [[value, text, test, needs trigger]], incidents, want: { trigger, cond, act, exp, order }, why, note }], end }
export function rulebuilder(el, d) {
  let cur = 0, s;
  const done = new Set(), g = () => d.goals[cur];
  const FIELDS = [['trigger', 'Trigger'], ['cond', 'Condition'], ['act', 'Actions'], ['exp', 'Rule expiration'], ['order', 'Order']];
  const stack = f => `<div class="dstk">${d.goals.map((x, i) => `<div data-c="${i}">${f(x)}</div>`).join('')}</div>`;
  el.innerHTML = `${head('l11e', d.title)}<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.goals.map((x, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(x.t)}</span></button>`).join('')}</div><div class="kq-q">${stack(x => `<p>${x.q}</p>`)}</div></div>
<div class="l11e-o">${stack(x => `<b>Already there, order ${x.other.order}:</b> ${x.otherText}`)}</div>
<div class="l11e-f"><div><b>Trigger</b>${seg('trigger', 'Trigger', TRIGGER)}</div><div><b>Condition</b>${stack(x => seg('cond', 'Condition', x.conds))}</div><div><b>Actions</b>${seg('act', 'Actions', Object.entries(ACTION).map(([k, v]) => [k, v[0]]))}</div>
<div><b>Expires</b>${seg('exp', 'Rule expiration', [['no', 'Never'], ['yes', 'December 23']])}</div><div><b>Order</b>${seg('order', 'Order', [['1', '1'], ['20', '20']])}</div></div>
<h4>What happens to each incident</h4>${stack(x => `<ol class="l11e-r">${x.incidents.map((v, k) => `<li data-k2="${k}"><div><b>${esc(v.title)}</b><span>${v.about}</span></div><div><span class="ran"></span><b class="sum"></b></div></li>`).join('')}</ol>`)}${foot(d.end)}`;
  const toRule = x => { const c = g().conds.find(c => c[0] === x.cond); return { name: 'your rule', trigger: x.trigger, cond: c && (!c[3] || c[3] === x.trigger) ? c[2] : null, act: x.trigger === 'alert' ? [] : x.act, until: x.exp === 'yes' ? 23 : 0, order: +(x.order || 20) }; };
  const wanted = i => runRules([g().other, toRule({ order: '20', ...g().want })], i);
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-c]').forEach(x => { const on = +x.dataset.c === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    for (const k of ['trigger', 'cond', 'exp', 'order']) mark(el, k, s[k] || '');
    el.querySelectorAll('[data-k=act]').forEach(b => { const on = s.act.includes(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const box = el.querySelector(`.l11e-r`).parentElement.parentElement.children[cur];
    g().incidents.forEach((v, k) => {
      const li = box.querySelector(`[data-k2="${k}"]`), r = runRules([g().other, toRule(s)], v), ok = r.sum === wanted(v).sum;
      li.querySelector('.ran').textContent = r.log.length ? `Ran: ${r.log.join(', then ')}` : 'No rule ran'; const m = li.querySelector('.sum'); m.textContent = r.sum; li.className = ok ? 'ok' : 'bad'; m.setAttribute('aria-label', `${r.sum}. ${ok ? 'As wanted' : 'Not as wanted'}`);
    });
  }
  const idle = () => say(el, '', `Goal ${cur + 1} of ${d.goals.length}`, 'Build the rule. The list above shows at once what it does. Green is as wanted.');
  const go = i => { cur = i; s = { act: [] }; draw(); idle(); };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { k, v } = b.dataset; if (k === 'act') s.act = s.act.includes(v) ? s.act.filter(x => x !== v) : [...s.act, v]; else s[k] = v; draw(); idle(); }; });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  const right = k => { const w = g().want[k]; return w === undefined ? !!s[k] : k === 'act' ? w.length === s.act.length && w.every(x => s.act.includes(x)) : s[k] === w; };
  el.querySelector('[data-a=check]').onclick = () => {
    const bad = FIELDS.filter(([k]) => !right(k));
    if (!bad.length) { done.add(cur); save(`fig:${g().id}`); draw(); return say(el, 'ok', 'Right', g().note); }
    const [k, t] = bad[0], w = g().why[k] || {}, v = k === 'act' ? s.act.find(a => w[a]) : s[k];
    say(el, 'bad', `${many(bad.length, 'setting')} to change`, `<b>${t}:</b> ${(k === 'act' ? !s.act.length : !s[k]) ? 'Nothing is chosen yet.' : w[v] || w.any || 'This does not do what the goal asks.'}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = { order: '20', ...g().want, act: [...g().want.act] }; draw(); say(el, 'tip', 'One way to do it', 'Read what happens to each incident, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}
