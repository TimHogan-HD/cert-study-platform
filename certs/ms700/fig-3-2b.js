// Lesson 3.2b: a phone menu and a queue that the reader repairs while six callers try them, and a figure of who rings.
import { lab } from './fig-1-5a.js';

const GROUPS = [
  ['Main menu', [
    ['lic', 'License of its account', [['', 'None'], ['user', 'Teams Phone Standard'], ['free', 'Teams Phone Resource Account']]],
    ['num', 'Number of its account', [['', 'None'], ['user', 'A user number'], ['app', 'A voice app number']]],
    ['pay', 'Who has the Pay-As-You-Go plan', [['', 'Nobody'], ['menu', 'Account of the menu'], ['queue', 'Account of the queue']]],
    ['after', 'After hours', [['open', 'Same menu as in the day'], ['vm', 'Support voicemail']]],
    ['holi', 'Holiday, December 25', [['', 'Not set'], ['close', 'Closed message, then hang up']]],
    ['key', 'Operator: Liam', [['', 'Named only'], ['0', 'Named, and on key 0']]],
  ]],
  ['Support queue, on key 1', [
    ['wait', 'Longest wait', [['3', '3 minutes'], ['45', '45 minutes']]],
    ['late', 'Then', [['end', 'Hang up'], ['vm', 'Support voicemail'], ['mob', 'Mobile outside the company']]],
    ['none', 'When no agents are signed in', [['queue', 'Queue the call'], ['vm', 'Support voicemail']]],
  ]],
];
const CALLS = [
  ['day', 'Tuesday, 10:00', 'Presses 1. Agents are free'], ['lunch', 'Wednesday, 12:30', 'Presses 1. All agents are on calls until 13:00'], ['train', 'Thursday, 9:00', 'Presses 1. All agents are signed out for training'],
  ['op', 'Tuesday, 10:05', 'Presses 0'], ['night', 'Tuesday, 20:30', 'Nobody is at work'], ['xmas', 'Friday, December 25, 11:00', 'Nobody is at work'],
];
const END = { agent: 'An agent answers', vm: 'Voicemail', op: 'The operator answers', mob: 'The mobile rings', closed: 'Closed message', cut: 'Call ends', dead: 'No connection', stuck: 'No way on' };
// What happens to one caller: [end, the way, why]
export function trace(s, c) {
  if (s.lic !== 'free') return ['dead', [], s.lic ? 'Teams Phone Standard is for people. The account of a menu needs its own free license.' : 'The account has no license, so it cannot have a number.'];
  if (s.num !== 'app') return ['dead', [], s.num ? 'A user number cannot go on a menu.' : 'The menu has no number to call.'];
  const late = (way, t) => (s.late === 'vm' ? ['vm', way, `After ${s.wait} minutes, the longest wait is over. ${t}`] : s.late === 'end' ? ['cut', way, `After ${s.wait} minutes, the longest wait is over. ${t}`] : s.pay === 'menu' ? ['mob', way, `After ${s.wait} minutes. The menu answered first, and its account can pay.`] : ['cut', way, 'The call to the mobile fails. The menu answered first, and its account has no plan.']);
  const gone = way => (s.none === 'vm' ? ['vm', way, 'No agents is true, so the call goes there at once.'] : late(way, 'Nobody was signed in, but the call was queued.'));
  const q = ['Open hours', 'Key 1', 'Queue'];
  if (c === 'day') return ['agent', q, 'The queue offers the call to the free agents.'];
  if (c === 'op') return s.key ? ['op', ['Open hours', 'Key 0'], 'The key leads to the person who is named as operator.'] : ['stuck', ['Open hours'], 'No key leads to the operator, so pressing 0 does nothing.'];
  if (c === 'lunch') return s.wait === '45' ? ['agent', q, 'After 30 minutes. Busy agents still count as agents, so the call waits.'] : late(q, 'Busy agents still count as agents.');
  if (c === 'train') return gone(q);
  if (c === 'night') return s.after === 'vm' ? ['vm', ['After hours'], 'The menu knows its hours, and plays the other flow.'] : gone(['After hours', 'Key 1', 'Queue']);
  return s.holi ? ['closed', ['Holiday'], 'A holiday comes before the opening hours.'] : gone(q);
}
const base = { lic: 'free', num: 'app', pay: '', after: 'vm', holi: 'close', key: '0', wait: '45', late: 'vm', none: 'vm' };
export const GOALS = [
  { t: 'Silence', q: 'The new menu is ready, but its number was never reached. <b>Make the call on Tuesday at 10:00 arrive at an agent.</b>', s: { ...base, lic: 'user', num: '' }, w: { day: 'agent' }, a: { lic: 'free', num: 'app' }, keep: ['pay'], ok: 'The account of the menu needs two things of the right kind: the free license, then a voice app number.' },
  { t: 'Christmas', q: 'On December 25, callers heard "press 1 for Support", and ended up in voicemail. <b>They should hear that the company is closed.</b>', s: { ...base, holi: '' }, w: { xmas: 'closed', night: 'vm' }, a: { holi: 'close' }, ok: 'For the menu, December 25 was an ordinary Friday. A holiday beats the hours, but only if somebody enters it.' },
  { t: 'Key 0', q: 'The greeting says "press 0 for a person". Liam is named as the operator. <b>Nobody reaches him.</b>', s: { ...base, key: '' }, w: { op: 'op' }, a: { key: '0' }, ok: 'Naming the operator is half of it. The menu also needs a key that leads there.' },
  { t: 'Lunch', q: 'At lunch all agents are on calls. Callers wait for half an hour. <b>Nobody should wait longer than 3 minutes. Then they should leave a message.</b>', s: { ...base, late: 'end' }, w: { lunch: 'vm', day: 'agent' }, a: { wait: '3', late: 'vm' }, ok: 'Busy agents are still signed in, so the rule for no agents never starts. The longest wait does.' },
  { t: 'Training', q: 'On Thursday all agents sign out for training, and callers wait for nothing. <b>Send those to voicemail at once.</b> At lunch, callers should still wait until an agent is free.', s: { ...base, none: 'queue', late: 'end' }, w: { train: 'vm', lunch: 'agent' }, a: { none: 'vm' }, soon: 1, ok: 'Now the two cases differ. Signed out starts the rule, and busy does not.' },
  { t: 'The mobile', q: 'After 3 minutes, a call should go to a <b>mobile outside the company</b>. You bought a Pay-As-You-Go plan, but the call still fails. The main number comes from Microsoft.', s: { ...base, wait: '3', late: 'mob', pay: 'queue' }, w: { lunch: 'mob' }, a: { pay: 'menu' }, ok: 'The account that <b>answered first</b> makes the call out and pays for it. That is the menu, not the queue.' },
];

export function flowlab(el) {
  lab(el, {
    cls: 'l32a l32b', title: 'Six callers, one phone menu', hint: 'Every change runs all six calls again', goals: GOALS, idle: 'Follow the caller that the goal is about, and find the setting that decides.',
    body: `${GROUPS.map(([h, f]) => `<h4>${h}</h4><div class="l32a-in">${f.map(([k, t, o]) => `<div><div><b>${t}</b></div><div class="l32a-o" role="group" aria-label="${t}">${o.map(([v, x]) => `<button class="chip" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div>`).join('')}<h4>Six test calls</h4><ul class="l32a-c">${CALLS.map(([k, t, d]) => `<li data-c="${k}"><b>${t}</b><em></em><small>${d}</small><div class="l32b-p"></div><span></span><i></i></li>`).join('')}</ul>`,
    draw(root, s, checked, i) {
      for (const [k] of CALLS) {
        const [end, way, why] = trace(s, k), w = GOALS[i].w[k], li = root.querySelector(`[data-c=${k}]`);
        li.className = w ? (w === end ? 'ok' : 'bad') : '';
        li.querySelector('em').textContent = END[end]; li.querySelector('.l32b-p').innerHTML = way.map(x => `<u>${x}</u>`).join('') || '<u>Nothing answers</u>';
        li.querySelector('span').textContent = why; li.querySelector('i').textContent = w ? `Goal: ${END[w].toLowerCase()}` : 'Not part of the goal';
      }
    },
    test(s, i) {
      const g = GOALS[i], bad = Object.keys(g.w).find(k => trace(s, k)[0] !== g.w[k]);
      if (bad) return `<b>${CALLS.find(c => c[0] === bad)[1]}:</b> ${trace(s, bad)[2]}`;
      return g.soon && s.none !== 'vm' ? 'They reach voicemail, but not at once.' : '';
    },
    end: 'A practice model with one menu and one queue. A real call flow has more keys and more destinations.',
  });
}

/* ---------- who rings ---------- */
const AGENTS = [['kira', 'Kira', 4, 9], ['dan', 'Dan', 1, 3], ['ana', 'Ana', 2, 6], ['omar', 'Omar', 5, 12]];
const HOW = [['Attendant', 'Attendant'], ['Serial', 'Serial'], ['Round', 'Round robin'], ['Idle', 'Longest idle']], ST = [['free', 'Available'], ['busy', 'Busy'], ['away', 'Appear offline']];
export function rings(s) {
  const pres = s.pres === 'on' || s.how === 'Idle', can = AGENTS.filter(([k]) => !pres || s[k] === 'free'), by = i => [...can].sort((a, b) => a[i] - b[i]);
  const now = s.how === 'Attendant' ? can : s.how === 'Serial' ? can.slice(0, 1) : s.how === 'Round' ? by(2).slice(0, 1) : by(3).reverse().slice(0, 2);
  return { pres, now: now.map(a => a[0]), can: can.map(a => a[0]), none: pres && AGENTS.every(([k]) => s[k] === 'away') };
}
export function whorings(el) {
  const s = { how: 'Attendant', pres: 'on', kira: 'free', dan: 'busy', ana: 'free', omar: 'free' }, seg = (k, o, l) => `<div class="seg" role="group" aria-label="${l}">${o.map(([v, t]) => `<button data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const WHY = { Attendant: 'Everybody who can take the call rings at once. The first to answer gets it.', Serial: 'The list is tried from the top, one at a time. Then it starts again.', Round: 'The one with the fewest calls so far comes first, so that all get the same number.', Idle: 'One call waits and more agents are free, so only the two who were free the longest ring.' };
  el.innerHTML = `<div class="fig l32w"><div class="bar"><b>Call queue routing methods</b><span class="hintx">Change the method and the agents</span></div>
<div class="l32w-s"><div><b>Routing method</b>${seg('how', HOW, 'Routing method')}</div><div><b>Presence-based routing</b>${seg('pres', [['on', 'On'], ['off', 'Off']], 'Presence-based routing')}</div></div>
<ol>${AGENTS.map(([k, n, c, i]) => `<li data-p="${k}"><div><b>${n}</b><small>${c} call${c === 1 ? "" : "s"} today</small><small data-idle="${i}"></small></div>${seg(k, ST, `Status of ${n}`)}<em></em></li>`).join('')}</ol><div class="kq-msg" role="status"></div><div class="cap">The agents are in the order of the list. All of them are opted in to the queue.</div></div>`;
  const draw = () => {
    const r = rings(s);
    el.querySelectorAll('[data-k]').forEach(b => { const on = (b.dataset.k === 'pres' && r.pres ? 'on' : s[b.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (b.dataset.k === 'pres') b.disabled = s.how === 'Idle'; });
    for (const [k] of AGENTS) { const li = el.querySelector(`[data-p=${k}]`), x = li.querySelector('[data-idle]'), now = r.now.includes(k); li.className = now ? 'now' : ''; li.querySelector('em').textContent = now ? 'Rings' : r.can.includes(k) ? 'Not yet' : 'Not offered'; x.textContent = s[k] === 'free' ? `Free for ${x.dataset.idle} minutes` : 'Not free'; }
    const m = el.querySelector('.kq-msg'), busy = !r.pres && r.now.some(k => s[k] !== 'free');
    m.className = `kq-msg ${r.now.length ? '' : 'tip'}`;
    m.innerHTML = r.none ? '<b>No agents</b><span>Everybody appears offline. That counts as nobody signed in, so the rule for no agents starts.</span>' : !r.now.length ? '<b>The call waits</b><span>Somebody is there, but busy. The rule for no agents does not start. Only the longest wait ends this.</span>' : `<b>${HOW.find(h => h[0] === s.how)[1]}</b><span>${WHY[s.how]}${s.how === 'Idle' ? ' This method always looks at presence.' : busy ? ' Without presence, people who are not free get calls too.' : ''}</span>`;
  };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); }; });
  draw();
}
