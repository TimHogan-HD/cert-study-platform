// The role picker of lesson 1.2a: choose roles for a person and see every task they can and cannot do.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATE = { yes: 'Can', miss: 'Missing', over: 'Too much', no: 'Cannot' };

// d: { title, groups: [[heading, [role keys]]], roles: { key: name }, tasks: [{ k, t, by: [[roles that are enough together]] }],
//      people: [{ id, t: short name, q, need: [tasks], want: [roles], why: { role: reason it is wrong here }, note }], end }
export const can = (d, picked) => d.tasks.filter(t => t.by.some(c => c.every(r => picked.has(r)))).map(t => t.k);
export function judge(d, p, picked) {
  const have = can(d, picked), miss = p.need.filter(k => !have.includes(k)), over = have.filter(k => !p.need.includes(k)), name = k => d.tasks.find(t => t.k === k).t;
  const idle = [...picked].filter(r => can(d, new Set([...picked].filter(x => x !== r))).length === have.length), hint = [...picked].map(r => !p.want.includes(r) && p.why?.[r]).find(Boolean) || '';
  if (!picked.size) return ['', 'No role yet', 'Choose one or more roles. The list shows at once what they allow.'];
  if (miss.length) return ['bad', `Still missing: ${miss.length === 1 ? 'one task' : `${miss.length} tasks`}`, hint || `This person cannot yet: ${name(miss[0]).toLowerCase()}.`];
  if (over.length) return ['tip', 'Everything works, but it is too much', hint || `This person can now also: ${name(over[0]).toLowerCase()}.`];
  if (idle.length) return ['tip', 'One role too many', `${d.roles[idle[0]]} adds nothing here. The other roles already allow all of it.`];
  return ['ok', 'Exactly enough', p.note];
}
export function rolefit(el, d) {
  const done = id => store.get().labs['fit:' + id];
  let cur = Math.max(0, d.people.findIndex(p => !done(p.id))), picked = new Set();
  el.innerHTML = `<div class="fig l12a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Choose the fewest roles that are enough</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="People">${d.people.map((p, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(p.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.people.map((p, i) => `<div data-q="${i}"><p>${p.q}</p></div>`).join('')}</div></div>
<div class="l12a-r">${d.groups.map(([h, ks]) => `<div><b>${esc(h)}</b><div class="fm-o">${ks.map(k => `<button data-k="${k}">${esc(d.roles[k])}</button>`).join('')}</div></div>`).join('')}</div>
<ul class="l12a-t">${d.tasks.map(t => `<li data-t="${t.k}"><span>${esc(t.t)}<small></small></span><b></b></li>`).join('')}</ul>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="next">Next person</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg');
  function draw() {
    const p = d.people[cur], have = can(d, picked), [kind, head, text] = judge(d, p, picked);
    if (kind === 'ok' && !done(p.id)) store.set(s => { s.labs['fit:' + p.id] = Date.now(); });
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.people[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const on = picked.has(b.dataset.k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelectorAll('[data-t]').forEach(li => { const k = li.dataset.t, need = p.need.includes(k), c = have.includes(k), st = need ? (c ? 'yes' : 'miss') : c ? 'over' : 'no'; li.className = st; li.querySelector('small').textContent = need ? 'Needed' : 'Not needed'; li.querySelector('b').textContent = STATE[st]; });
    msg.className = `kq-msg ${kind}`; msg.innerHTML = `<b>${esc(head)}</b><span>${esc(text)}</span>`;
  }
  const go = i => { cur = i; picked = new Set(); draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k; picked.has(k) ? picked.delete(k) : picked.add(k); draw(); }; });
  el.querySelector('[data-a=show]').onclick = () => { picked = new Set(d.people[cur].want); draw(); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % d.people.length);
  draw();
}
