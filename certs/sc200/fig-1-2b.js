// The retention planner of lesson 1.2b: choose a tier and two retention times for a table, and see what still works.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NAME = { 30: '30 days', 90: '90 days', 180: '180 days', 365: '1 year', 730: '2 years', 1825: '5 years', 2555: '7 years', 4380: '12 years' };
const FAST = [30, 90, 180, 365, 730], TOTAL = Object.keys(NAME).map(Number), x = d => Math.sqrt(d / 4380) * 100;

// What a setting gives and costs. The cost points only compare the choices on this page: they are not prices.
export function effect(job, s) {
  const free = job.isoc ? 90 : 30;
  if (s.tier === 'xdr') return { rule: false, fast: free, keep: free, pays: ['Nothing extra. It is part of the Defender license'], points: 0 };
  if (s.tier === 'lake') return { rule: false, fast: job.xdr ? free : 0, keep: s.tot, pays: ['Bringing data in, at the low rate', `Lake storage: all ${NAME[s.tot]}`, 'Every search, by the amount it reads'], points: 2 + s.tot / 900 };
  const hot = Math.max(0, s.an - 90), cold = s.tot - s.an;
  return { rule: true, fast: s.an, keep: s.tot, pays: ['Bringing data in, at the normal rate', hot ? `Fast storage: ${hot} days more than the free 90` : 'Fast storage: free up to 90 days', cold ? `Lake storage: ${cold.toLocaleString('en-US')} more days` : 'Lake copy: free for the same time'], points: 6 + hot / 80 + cold / 900 };
}
export function judge(job, s) {
  const e = effect(job, s), n = job.need, best = effect(job, job.want);
  if (n.rule && !e.rule) return ['bad', 'The analytics rule stops', s.tier === 'lake' ? 'A table that sits only in the data lake cannot feed an analytics rule. It would go silent, without an error.' : 'An analytics rule in Sentinel cannot read a table that sits only in Defender. Send the table to the analytics tier.'];
  if (e.fast < n.fast) return ['bad', 'Fast search does not reach far enough', e.fast ? `It stops after ${NAME[e.fast]}, and this team needs ${NAME[n.fast]}.` : 'Nothing is left in the fast tier. Each search would run in the slower data lake.'];
  if (e.keep < n.keep) return ['bad', 'Deleted too early', `The data is gone after ${NAME[e.keep]}. It must be kept for ${NAME[n.keep]}.`];
  if (e.points > best.points + .001) return ['tip', 'It works, and costs more than it has to', s.tier !== job.want.tier ? job.over : s.tier === 'an' && s.an > job.want.an ? 'The fast tier is the expensive place. Keep there only what the team really searches, and leave the rest to the lake.' : 'The data is kept longer than anyone asked for.'];
  return ['ok', 'Right', job.note];
}
// d: { title, jobs: [{ id, t, table, xdr, isoc, q, need: { rule, fast, keep }, want: { tier, an, tot }, over, note }], end }
export function retain(el, d) {
  const done = id => store.get().labs['keep:' + id];
  let cur = Math.max(0, d.jobs.findIndex(j => !done(j.id))), s;
  const seg = (k, list) => `<div class="fm-o" role="group" aria-label="${k}">${list.map(([v, t]) => `<button data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l12b"><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tables">${d.jobs.map((j, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(j.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.jobs.map((j, i) => `<div data-q="${i}"><p><code>${j.table}</code> ${j.q}</p></div>`).join('')}</div></div>
<div class="fm-f"><div><div class="fm-l"><b>Tier</b></div>${seg('tier', [['xdr', 'Defender default'], ['an', 'Analytics'], ['lake', 'Data lake only']])}</div><div data-f="an"><div class="fm-l"><b>Analytics retention</b><small>Time in the fast tier</small></div>${seg('an', FAST.map(v => [v, NAME[v]]))}</div><div data-f="tot"><div class="fm-l"><b>Total retention</b><small>Time until it is deleted</small></div>${seg('tot', TOTAL.map(v => [v, NAME[v]]))}</div></div>
<div class="l12b-b"><span>Fast</span><div class="f"><i></i></div><span>Data lake</span><div class="l"><i></i><u></u></div><span></span><div class="a">${[90, 365, 730, 1825, 4380].map(v => `<em style="left:${x(v)}%">${NAME[v]}</em>`).join('')}</div></div>
<div class="l12b-k"><span><i class="h"></i>Fast tier</span><span><i class="m"></i>Free copy in the lake</span><span><i class="c"></i>Lake storage you pay for</span></div>
<dl class="l12b-e">${[['rule', 'Analytics rules'], ['fast', 'Fast search reaches back'], ['keep', 'Deleted after'], ['pays', 'You pay for']].map(([k, t]) => `<div><dt>${t}</dt><dd data-e="${k}"></dd></div>`).join('')}<div><dt>Cost, compared</dt><dd class="l12b-c"><i></i></dd></div></dl>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="next">Next table</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = q => el.querySelector(q), msg = $('.kq-msg');
  function draw() {
    const j = d.jobs[cur], e = effect(j, s), [kind, head, text] = judge(j, s);
    if (kind === 'ok' && !done(j.id)) store.set(q => { q.labs['keep:' + j.id] = Date.now(); });
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.jobs[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const { k, v } = b.dataset, on = String(s[k]) === v; b.disabled = k === 'tier' ? v === 'xdr' && !j.xdr : k === 'an' ? s.tier !== 'an' : s.tier === 'xdr' || (s.tier === 'an' && +v < s.an); b.classList.toggle('on', on && !(b.disabled && k !== 'tier')); b.setAttribute('aria-pressed', b.classList.contains('on')); });
    $('[data-f=an]').classList.toggle('off', s.tier !== 'an'); $('[data-f=tot]').classList.toggle('off', s.tier === 'xdr');
    $('.f i').style.width = `${x(e.fast)}%`;
    const mirror = s.tier === 'an' ? s.an : 0, keep = s.tier === 'xdr' ? 0 : s.tot;
    $('.l i').style.width = `${x(mirror)}%`; $('.l u').style.left = `${x(mirror)}%`; $('.l u').style.width = `${x(keep) - x(mirror)}%`;
    $('[data-e=rule]').innerHTML = e.rule ? '<span class="kt-y">Work</span>' : '<span class="cut">Cannot use it</span>';
    $('[data-e=fast]').textContent = e.fast ? NAME[e.fast] : 'Not at all'; $('[data-e=keep]').textContent = NAME[e.keep];
    $('[data-e=pays]').innerHTML = e.pays.map(p => `<div>${p}</div>`).join(''); $('.l12b-c i').style.width = `${Math.min(100, Math.max(1.5, e.points / 18 * 100))}%`;
    msg.className = `kq-msg ${kind}`; msg.innerHTML = `<b>${esc(head)}</b><span>${esc(text)}</span>`;
  }
  const go = i => { cur = i; s = d.jobs[i].xdr ? { tier: 'xdr', an: 30, tot: 30 } : { tier: 'an', an: 30, tot: 30 }; if (d.jobs[i].start) s = { ...d.jobs[i].start }; draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { k, v } = b.dataset; s[k] = k === 'tier' ? v : +v; if (s.tier === 'an' && s.tot < s.an) s.tot = s.an; draw(); }; });
  $('[data-a=show]').onclick = () => { s = { an: 30, tot: 30, ...d.jobs[cur].want }; draw(); };
  $('[data-a=reset]').onclick = () => go(cur);
  $('[data-a=next]').onclick = () => go((cur + 1) % d.jobs.length);
  go(cur);
}
