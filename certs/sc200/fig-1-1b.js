// Lesson 1.1b: custom data collection. Choose a table, a condition and a scope, and see the volume against the documented limit.
import { esc, many, head, seg, mark, say, foot, save } from './fig-1-1.js';
export const LIMIT = 75000;
// How the events of one device spread over the 24 hours of a working day.
const DAY = [1, 1, 1, 1, 1, 2, 3, 5, 7, 8, 8, 8, 6, 8, 8, 7, 7, 6, 4, 3, 2, 1, 1, 1], SUM = DAY.reduce((a, b) => a + b);
const num = n => Math.round(n).toLocaleString('en-US');
const clock = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;

// g: a goal from the lesson's data. s: { table, cond, scope }. Events are those of the busiest device in scope.
export function collect(g, s) {
  const c = g.conds.find(x => x[0] === s.cond), manual = s.scope === 'manual';
  const day = manual || !s.table || !c || !s.scope ? 0 : s.cond === 'all' ? g.vol[s.table] : s.table === g.want.table ? c[2] : 0;
  let stop = null, sum = 0; const hours = DAY.map((w, h) => { const add = day * w / SUM, was = sum; sum += add; if (stop === null && was < LIMIT && sum >= LIMIT) stop = h + (LIMIT - was) / add; return sum; });
  const devices = manual ? 0 : s.scope === 'all' ? 600 : s.scope ? g.devices : 0, kept = Math.min(day, LIMIT);
  // In a company-wide rule most devices are quieter than the busiest one.
  const total = s.scope === 'all' ? kept * g.devices + day * .25 * (600 - g.devices) : kept * devices;
  const see = g.look.map(l => !day || s.table !== g.want.table || (s.cond === 'narrow' && !l.narrow) ? 'no' : stop !== null && l.at >= stop ? 'late' : 'yes');
  return { day, hours, stop, devices, total: day ? total : 0, see };
}
// d: { title, tables: [[value, text]], goals: [{ id, t, q, devices, tag, vol: { table: events a day }, conds: [[value, text, events a day]], look: [{ t, at, narrow }], want, why, note }], end }
export function collector(el, d) {
  let cur = 0, s = {};
  const done = new Set(), g = () => d.goals[cur];
  el.innerHTML = `${head('l11b', d.title)}<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.goals.map((x, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(x.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.goals.map((x, i) => `<div data-q="${i}"><p>${x.q}</p></div>`).join('')}</div></div>
<div class="l11b-f"><div><b>Table</b>${seg('table', 'Table', d.tables)}</div><div><b>Condition</b><div class="dstk">${d.goals.map((x, i) => `<div data-c="${i}">${seg('cond', 'Condition', x.conds)}</div>`).join('')}</div></div><div><b>Devices</b><div class="dstk">${d.goals.map((x, i) => `<div data-c="${i}">${seg('scope', 'Devices', [['all', 'All client devices'], ['dyn', `Dynamic tag: ${x.tag}`], ['manual', `Manual tag: ${x.tag}`]])}</div>`).join('')}</div></div></div>
<div class="l11b-v"><div class="l11b-n"><div><b data-n="day"></b><span>events a day, busiest device</span></div><div><b data-n="stop"></b><span>collection stops</span></div><div><b data-n="devices"></b><span>devices</span></div><div><b data-n="total"></b><span>rows a day in Sentinel</span></div></div>
<div class="l11b-c" role="img" aria-label="Events collected so far, hour by hour, against the limit of 75,000"><i class="lim"><span>Limit: 75,000</span></i><div></div></div><div class="l11b-x"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
<h4>What a hunter would find</h4><div class="dstk">${d.goals.map((x, i) => `<ul data-c="${i}">${x.look.map((l, k) => `<li><span>${l.t}</span><b data-l="${k}"></b></li>`).join('')}</ul>`).join('')}</div></div>${foot(d.end)}`;
  function draw() {
    const r = collect(g(), s);
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-c]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.c) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    for (const k of ['table', 'cond', 'scope']) mark(el, k, s[k] || '');
    const set = (k, t, bad) => { const b = el.querySelector(`[data-n=${k}]`); b.textContent = t; b.classList.toggle('bad', !!bad); };
    set('day', num(r.day), r.stop !== null); set('stop', r.stop === null ? 'Never' : `At ${clock(r.stop)}`, r.stop !== null); set('devices', num(r.devices)); set('total', num(r.total));
    const top = 160000;
    el.querySelector('.lim').style.bottom = `${LIMIT / top * 100}%`;
    el.querySelector('.l11b-c>div').innerHTML = r.hours.map(h => `<span><i class="lost" style="height:${Math.min(100, Math.max(0, h - LIMIT) / top * 100)}%"></i><i style="height:${Math.min(h, LIMIT) / top * 100}%"></i></span>`).join('');
    g().look.forEach((l, k) => { const b = el.querySelector(`ul[data-c="${cur}"] [data-l="${k}"]`); b.textContent = { yes: 'In the table', no: 'Not collected', late: 'Lost: limit reached' }[r.see[k]]; b.className = r.see[k] === 'yes' ? 'ok' : 'bad'; });
  }
  const idle = () => say(el, '', `Goal ${cur + 1} of ${d.goals.length}`, 'Choose a table, a condition, and the devices.');
  const go = i => { cur = i; s = {}; draw(); idle(); };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const names = { table: 'Table', cond: 'Condition', scope: 'Devices' }, bad = Object.keys(names).filter(k => s[k] !== g().want[k]), r = collect(g(), s);
    if (!bad.length) { done.add(cur); save(`fig:${g().id}`); draw(); return say(el, 'ok', 'Right', g().note); }
    const k = bad[0], over = k === 'cond' && r.stop !== null ? ` The limit is reached at ${clock(r.stop)}, and the rest of the day is lost.` : '';
    say(el, 'bad', `${many(bad.length, 'choice')} to change`, `<b>${names[k]}:</b> ${s[k] ? g().why[k][s[k]] || g().why[k] : 'Nothing is chosen yet.'}${over}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...g().want }; draw(); say(el, 'tip', 'One way to do it', 'Read the numbers, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}
