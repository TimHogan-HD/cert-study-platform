// Lesson 3.1b: plan an event. The reader sets the policy, the license and the form, and sees what attendees and the organizer get.
import { lab } from './fig-1-5a.js';

const chips = (k, o) => `<div class="l15a-c">${o.map(([v, t]) => `<button class="chip" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
const ON = [['on', 'On'], ['off', 'Off']];
const LAYERS = [
  ['Events policy', 'You set it', [['small', 'Events up to 1k attendees', ON], ['big', 'Events optimized for a large audience', ON]]],
  ['License', 'You assign it to the organizer', [['lic', 'Organizer has', [['f3', 'Microsoft 365 F3'], ['e3', 'Microsoft 365 E3'], ['pack', 'E3 and a 10,000 pack']]]]],
  ['Event form', 'The organizer fills it in', [['size', 'Attendees', [['400', '400'], ['2500', '2,500'], ['9000', '9,000']]], ['large', 'Optimize for large audience', ON], ['exp', 'Attendees of a large event', [['full', 'Take part'], ['view', 'Only watch, with Q&amp;A']]]]],
];
// The two policy switches and the number of attendees decide what the form allows: 'on', 'off', 'free' (organizer chooses) or 'none' (no such event).
export const lock = s => (s.size !== '400' ? (s.big === 'on' ? 'on' : 'none') : s.small === 'on' ? (s.big === 'on' ? 'free' : 'off') : s.big === 'on' ? 'on' : 'none');
const MAX = { f3: 1000, e3: 3000, pack: 10000 };
export function outcome(s) {
  const l = lock(s), large = l === 'free' ? s.large : l;
  if (l === 'none') return { run: ['Cannot be held', 'The policy does not allow this kind of event'], speak: ['No', ''], chat: ['No', ''], qa: ['No', ''], wait: ['No', ''] };
  const fits = large === 'off' || s.exp === 'view' || +s.size <= MAX[s.lic];
  const run = fits ? ['Yes', large === 'on' ? 'Large audience event' : 'Event up to 1,000'] : ['Not like this', `With this license, ${MAX[s.lic].toLocaleString('en-US')} can take part`];
  return {
    run, speak: large === 'off' ? ['Yes', 'If the organizer allows it'] : ['No', 'Never in a large audience event'],
    chat: large === 'off' || (s.exp === 'full' && fits) ? ['Yes', 'Reactions and raise hand too'] : ['No', s.exp === 'view' ? 'They only watch' : 'The license is too small'], qa: ['Yes', 'In writing, at any size'],
    wait: s.size !== '400' ? ['Not certain', 'Microsoft\'s pages differ above 1,000'] : s.lic === 'f3' ? ['No', 'Needs an Enterprise license'] : ['Yes', 'Part of the Enterprise license'],
  };
}
const SHOW = [['run', 'Can it be held?'], ['speak', 'Attendees use a microphone'], ['chat', 'Attendees chat'], ['qa', 'Attendees ask in Q&amp;A'], ['wait', 'Waitlist and approval']];
const GOALS = [
  { t: 'Course', q: 'A trainer teaches 400 customers. They may <b>ask by voice</b>, and people who sign up late go on a <b>waitlist</b>. Buy no more than needed.', s: { small: 'on', big: 'on', lic: 'f3', size: '400', large: 'on', exp: 'full' }, a: { large: 'off', lic: 'e3' }, ok: 'Large audience off keeps the microphones. The waitlist comes with the Enterprise license, not with Teams Premium.' },
  { t: 'All staff', q: 'The company talks to <b>2,500 employees</b>. They should chat and react. Buy no more than needed.', s: { small: 'on', big: 'on', lic: 'f3', size: '400', large: 'off', exp: 'full' }, a: { size: '2500', lic: 'e3', large: 'on' }, ok: 'Above 1,000, the form switches large audience on by itself. Up to 3,000 can take part with an Enterprise license alone.' },
  { t: 'Big stage', q: 'Now <b>9,000 people</b> should watch the managing director, and also <b>chat and react</b>.', s: { small: 'on', big: 'on', lic: 'e3', size: '9000', large: 'on', exp: 'view' }, a: { exp: 'full', lic: 'pack' }, ok: 'Watching stops at 10,000 without a pack, taking part at 3,000. The pack adds the seats.' },
  { t: 'No budget', q: 'Again 9,000 people. This time <b>written questions are enough</b>, and there is no money. The organizer has F3.', s: { small: 'on', big: 'on', lic: 'f3', size: '9000', large: 'on', exp: 'full' }, a: { exp: 'view' }, ok: 'Any Teams license can show an event to 10,000 people who only watch and use Q&amp;A.' },
  { t: 'Stuck switch', q: 'Ines plans a course for 400 people <b>who should speak</b>. In her form, large audience is on, and she cannot turn it off.', s: { small: 'off', big: 'on', lic: 'e3', size: '400', large: 'on', exp: 'full' }, a: { small: 'on', large: 'off' }, ok: 'Her policy allowed only large events, so the form had nothing to choose. With both on, she chooses.' },
  { t: 'Monday', q: 'On Friday, somebody turned large events off. On Monday, the event for 2,500 employees, <b>planned weeks ago, does not start</b>.', s: { small: 'on', big: 'off', lic: 'e3', size: '2500', large: 'on', exp: 'full' }, a: { big: 'on' }, ok: 'The switch also stops events that are already planned. Look for them before you turn it off.' },
];
export function planner(el) {
  lab(el, {
    cls: 'l15a l31a l31b', title: 'Plan the event', hint: 'Policy, license, form', goals: GOALS, idle: 'Change something, and watch what people get. Then check.',
    body: `<div class="l31a-l">${LAYERS.map(([h, sub, f]) => `<div><div><b>${h}</b><span>${sub}</span></div><div>${f.map(([k, t, o]) => `<div class="l31a-f"><span>${t}</span>${chips(k, o)}</div>`).join('')}</div></div>`).join('')}</div>
<div class="l31a-m"><h4>What people get</h4><dl>${SHOW.map(([k, t]) => `<div data-o="${k}"><dt>${t}</dt><dd></dd><dd></dd></div>`).join('')}</dl></div>`,
    draw(root, s) {
      const l = lock(s); if (l === 'on' || l === 'off') s.large = l;   // the real form does the same
      root.querySelectorAll('[data-k=large]').forEach(b => { b.disabled = l !== 'free'; });
      root.querySelectorAll('[data-k=exp]').forEach(b => { b.disabled = l === 'none' || s.large === 'off'; });
      const r = outcome(s);
      for (const [k] of SHOW) { const x = root.querySelector(`[data-o=${k}]`), d = x.querySelectorAll('dd'); d[0].textContent = r[k][0]; d[1].textContent = r[k][1]; x.className = r[k][0] === 'Yes' ? 'yes' : k === 'run' ? 'no' : ''; }
    },
    test(s, i) {
      const r = outcome(s), want = ['400', '2500', '9000', '9000', '400', '2500'][i];
      if (s.size !== want) return `The goal is about ${(+want).toLocaleString('en-US')} attendees.`;
      if (lock(s) === 'none') return 'The policy does not allow this event. Which switch belongs to its size?';
      if ((i === 0 || i === 4) && r.speak[0] !== 'Yes') return i === 4 && s.small === 'off' ? 'The form has no choice, because the policy leaves only one kind. Which kind is missing?' : 'Attendees have no microphone. Which kind of event would give them one?';
      if (i === 0 && r.wait[0] !== 'Yes') return 'They can speak now, but there is no waitlist. Look at the license.';
      if (i === 3 && s.lic !== 'f3') return 'There is no money. Is there a way with the license the organizer has?';
      if (i === 3 && s.exp !== 'view') return 'Nine thousand cannot take part with this license. What is enough here?';
      if (r.run[0] !== 'Yes') return `Too many people for this license. ${s.lic === 'e3' ? 'What adds seats above 3,000?' : 'F3 stops at 1,000 who take part.'}`;
      if ((i === 1 || i === 2) && r.chat[0] !== 'Yes') return 'They can watch, but not chat. Change what attendees may do.';
      if (i !== 2 && s.lic === 'pack') return 'It works, but the pack is not needed for this size. Save the money.';
      if (i === 5 && s.exp !== 'full') return 'Now it starts, but the employees can only watch. That was not the problem.';
      if (i === 5 && s.lic !== 'e3') return 'The license was fine. Put it back.';
      return s.small !== 'on' || s.big !== 'on' ? 'This event works, but you closed the other kind for everybody with this policy.' : '';
    },
    end: 'The policy says which kinds exist. The size and the license say what attendees may do. The form only shows what these two leave open.',
  });
}
