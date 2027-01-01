// Lesson 3.2a: the phone desk. The reader sets up five people, and four test calls show at once what works and why.
import { lab } from './fig-1-5a.js';

const FIELDS = [
  ['lic', 'Licenses', [['phone', 'Teams Phone'], ['dom', 'Domestic Calling Plan'], ['int', 'International Calling Plan']], 'Tap to add or remove'],
  ['loc', 'Usage location', [['us', 'United States'], ['gb', 'United Kingdom']]],
  ['num', 'Phone number', [['', 'None'], ['us', '+1 206 555 0142, from Microsoft'], ['gb', 'A London number, from Microsoft'], ['dr', '+1 425 555 0118, from our own carrier']]],
  ['addr', 'Emergency address', [['', 'None'], ['yes', 'Set']]],
  ['dial', 'Dial plan', [['', 'Global, no rules'], ['shop', 'Shops: 4 digits become +1 206 555 and the digits']]],
  ['route', 'Voice routing policy', [['', 'None'], ['us', 'US only'], ['all', 'All countries']]],
  ['limit', 'Outbound calls', [['', 'Domestic and international'], ['dom', 'Domestic only']]],
];
const CALLS = [['in', 'A customer calls in'], ['short', 'Dials 0177, a shop in Seattle'], ['us', 'Dials +1 425 555 0133'], ['gb', 'Dials a number in London']];
const has = (s, x) => s.lic.includes(x), plan = s => has(s, 'dom') || has(s, 'int');
// Why the number cannot be assigned, or '' when the account is ready for calls.
function stop(s) {
  if (!has(s, 'phone')) return 'No Teams Phone license, so there is no phone.';
  if (!s.num) return 'No number is assigned.';
  if ((s.num === 'gb') !== (s.loc === 'gb')) return 'Number and usage location are in different countries. Not assigned.';
  if (s.num !== 'dr' && !plan(s)) return 'A number from Microsoft needs a Calling Plan. It was not assigned.';
  if (s.num === 'us' && !s.addr) return 'A US number needs an emergency address when you assign it.';
  return '';
}
function out(s, to) {
  const home = to === s.loc;
  if (s.limit === 'dom' && !home) return [false, 'The outbound restriction allows domestic calls only.'];
  if (s.route === 'all' || (s.route === 'us' && to === 'us')) return s.sbc === 'off' ? [false, 'The voice routing policy sends it to the old SBC, which is switched off.'] : [true, 'The voice routing policy sends it out through the SBC.'];
  if (!plan(s)) return [false, s.route ? 'No route in the policy fits, and there is no Calling Plan to fall back on.' : 'No route out: no voice routing policy, and no Calling Plan.'];
  if (!home && !has(s, 'int')) return [false, 'The Domestic plan covers calls inside the country only.'];
  return [true, 'It leaves through the Calling Plan.'];
}
export function calls(s) {
  const no = stop(s); if (no) return Object.fromEntries(CALLS.map(([k]) => [k, [false, no]]));
  const u = out(s, 'us');
  return { in: [true, 'The number belongs to this person, so Teams rings.'], short: s.dial !== 'shop' ? [false, 'No rule fits. 0177 stays 0177, and that is no phone number.'] : u[0] ? [true, `The dial plan makes it +1 206 555 0177. ${u[1]}`] : [false, `It becomes +1 206 555 0177. ${u[1]}`], us: u, gb: out(s, 'gb') };
}

const base = { lic: [], loc: 'us', num: '', addr: '', dial: '', route: '', limit: '', sbc: 'on' };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
export const GOALS = [
  { t: 'New phone', q: 'Ben gets his first phone number. Microsoft is the operator. <b>Customers must reach him, and he must reach customers in the US.</b> Pay for nothing more.', s: base, w: { in: 1, us: 1 },
    a: { lic: ['phone', 'dom'], num: 'us', addr: 'yes' }, x: s => (has(s, 'int') ? 'It works, but nobody asked for calls abroad. Which plan is enough?' : s.route ? 'It works, but his calls now take the way of another carrier. He has a Calling Plan.' : ''),
    ok: 'License, plan, number, address: four parts for a Microsoft number. No voice routing policy, because Microsoft finds the way.' },
  { t: 'New country', q: 'Hugo moved to London. You picked a London number for him, but it <b>will not assign</b>. Repair it, so that he can be called and can call London.', s: { ...base, lic: ['phone', 'dom'], num: 'gb', addr: 'yes' }, w: { in: 1, gb: 1 },
    a: { loc: 'gb' }, x: s => (s.num !== 'gb' ? 'He needs the London number. What else about his account is still in the US?' : has(s, 'int') || s.route || s.limit ? 'You changed more than was needed. Start over, and look at his account.' : ''),
    ok: 'The number was fine. His account still said United States. For him, a domestic call is now a call inside the UK.' },
  { t: 'Own carrier', q: 'Farid works at the warehouse. Its lines come from your own carrier, over Direct Routing. Calls come in, but <b>none go out</b>. He also needs suppliers in London.', s: { ...base, lic: ['phone'], num: 'dr' }, w: { in: 1, us: 1, gb: 1 },
    a: { route: 'all' }, x: s => (plan(s) ? 'It works, but you pay Microsoft for calls that your own carrier should take.' : s.num !== 'dr' ? 'He keeps his warehouse number.' : ''),
    ok: 'With Direct Routing, you tell Teams the way out yourself. Without a policy, calls only come in.' },
  { t: 'Four digits', q: 'Kira wants to dial shops with <b>four digits</b>. Her manager wants <b>no calls abroad</b>. Everybody in her team keeps the same licenses.', s: { ...base, lic: ['phone', 'int'], num: 'us', addr: 'yes' }, w: { in: 1, short: 1, us: 1, gb: 0 },
    a: { dial: 'shop', limit: 'dom' }, x: s => (!same(s.lic, ['phone', 'int']) ? 'The licenses should stay as they are. Which setting limits calls without them?' : s.route ? 'She has a Calling Plan. A voice routing policy has no work to do here.' : ''),
    ok: 'Two questions, two settings. The dial plan says what 0177 means. The restriction says what is allowed.' },
  { t: 'Old way', q: 'Liam moved from Direct Routing to a Calling Plan. The old SBC is <b>switched off</b>. Calls come in, but every call out fails.', s: { ...base, lic: ['phone', 'int'], num: 'us', addr: 'yes', route: 'all', sbc: 'off' }, w: { in: 1, us: 1, gb: 1 },
    a: { route: '' }, x: () => '', ok: 'Teams looks at voice routes first and at the Calling Plan second. So the old policy has to go.' },
];

export function phonedesk(el) {
  lab(el, {
    cls: 'l32a', title: 'Assign phone numbers', hint: 'Every change runs the four test calls again', goals: GOALS, idle: 'Read the test calls, change one thing, and see which of them change.',
    body: `<div class="l32a-in">${FIELDS.map(([k, t, o, help]) => `<div><div><b>${t}</b>${help ? `<small>${help}</small>` : ''}</div><div class="l32a-o" role="group" aria-label="${t}">${o.map(([v, x]) => `<button class="chip" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div><h4>Four test calls</h4><ul class="l32a-c">${CALLS.map(([k, t]) => `<li data-c="${k}"><b>${t}</b><em></em><span></span><i></i></li>`).join('')}</ul>`,
    draw(root, s, checked, i) {
      const r = calls(s), w = GOALS[i].w;
      for (const [k] of CALLS) {
        const li = root.querySelector(`[data-c=${k}]`), [ok, why] = r[k], asked = k in w;
        li.className = asked ? (ok === !!w[k] ? 'ok' : 'bad') : '';
        li.querySelector('em').textContent = ok ? 'Works' : 'Fails'; li.querySelector('span').textContent = why;
        li.querySelector('i').textContent = asked ? (w[k] ? 'Goal: it works' : 'Goal: it fails') : 'Not part of the goal';
      }
    },
    test(s, i) { const r = calls(s), k = Object.keys(GOALS[i].w).find(x => r[x][0] !== !!GOALS[i].w[x]); return k ? `<b>${CALLS.find(c => c[0] === k)[1]}:</b> ${GOALS[i].w[k] ? r[k][1] : 'this call should fail, but it still works.'}` : GOALS[i].x(s); },
    end: 'A practice model. In a real tenant, a new number can take up to 24 hours before the person can call.',
  });
}
