// Lesson 3.1a: who decides? The reader changes the layers above one meeting, and sees what the meeting does and which layer decided it.
import { lab } from './fig-1-5a.js';

const chips = (k, o) => `<div class="l15a-c">${o.map(([v, t]) => `<button class="chip" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
const LAYERS = [
  ['Meeting settings', 'Whole company', [['anon', 'People without an account may join', [['on', 'On'], ['off', 'Off']]]]],
  ['Meeting policy', 'Of the organizer', [
    ['lobby', 'Who skips the lobby', [['org', 'My org and guests'], ['inv', 'Invited people']]], ['wm', 'Watermark', [['on', 'On'], ['off', 'Off']]], ['rec', 'Recording', [['on', 'On'], ['off', 'Off']]],
    ['tr', 'Transcription', [['on', 'On'], ['off', 'Off']]], ['cop', 'Copilot', [['live', 'On'], ['save', 'On, saved transcript required'], ['off', 'Off']]]]],
  ['Meeting policy', 'Of Kira, who presses Record', [['krec', 'Recording', [['on', 'On'], ['off', 'Off']]]]],
  ['Template', 'Strict: only organizers skip the lobby, watermark on', [['tpl', 'Used for this meeting', [['none', 'None'], ['open', 'Strict, not locked'], ['lock', 'Strict, locked']]]]],
  ['Label', 'Board: the same two options', [['label', 'On this meeting', [['none', 'None'], ['board', 'Board']]]]],
];
const START = { anon: 'on', lobby: 'org', wm: 'on', rec: 'on', tr: 'on', cop: 'save', krec: 'on', tpl: 'none', label: 'none' };
// org: what the organizer chose in Meeting options. lobby 'all' lets everyone in at once. cop is live or both.
// Returns for each part of the meeting: what happens, who decided, and whether it is good or bad news for the person who asked.
export function outcome(s, org) {
  const by = { label: 'the label', tpl: 'the template', pol: 'the policy', set: 'the meeting settings', org: 'the organizer' };
  const strict = s.label === 'board' ? by.label : s.tpl === 'lock' ? by.tpl : org.lobby ? '' : s.tpl === 'open' ? by.tpl : '';
  const cust = s.anon === 'off' ? ['Cannot join', by.set] : strict ? ['Waits in the lobby', strict] : org.lobby === 'all' ? ['Gets in at once', by.org] : ['Waits in the lobby', by.pol + ' default'];
  const wm = s.label === 'board' ? ['Shown', by.label] : s.wm === 'off' ? ['Not possible', by.pol] : s.tpl !== 'none' ? ['Shown', by.tpl] : ['Off', by.org];
  const mode = s.cop === 'save' ? 'both' : org.cop || (s.cop === 'off' ? 'off' : 'live'), who = s.cop === 'save' ? by.pol : org.cop ? by.org : by.pol + ' default';
  const rec = mode === 'off' ? ['Not possible', 'Copilot Off'] : s.rec === 'off' ? ['Not possible', 'the organizer\'s policy'] : s.krec === 'off' ? ['Not possible', 'Kira\'s own policy'] : ['Possible', 'both policies'];
  const cop = mode === 'off' ? ['Off', who] : mode === 'live' ? ['Works live, nothing kept', who] : s.tr === 'on' ? ['Works once transcription runs', who] : ['Does nothing', 'transcription is off'];
  return { cust, wm, rec, cop };
}
const SHOW = [['cust', 'A customer without an account'], ['wm', 'Watermark'], ['rec', 'Kira presses Record'], ['cop', 'Copilot']];
const GOOD = { cust: ['Waits in the lobby', 'Gets in at once'], wm: ['Shown'], rec: ['Possible'], cop: ['Works live, nothing kept', 'Works once transcription runs'] };
const ORG = [{ lobby: 'all' }, { lobby: 'all' }, {}, { cop: 'live' }, {}];
const SAYS = ['lets <b>everyone</b> skip the lobby', 'lets <b>everyone</b> skip the lobby', 'chose nothing', 'uses Copilot <b>only during the meeting</b>', 'chose nothing'];
const changed = (s, i, ok) => Object.keys(s).some(k => !ok.includes(k) && s[k] !== GOALS[i].s[k]);
const GOALS = [
  { t: 'Shut out', q: 'Customers get a link from Ines, but the meeting <b>refuses everybody without an account</b>. The same happens to every organizer. Let them in.', s: { ...START, anon: 'off' }, a: { anon: 'on' }, ok: 'It failed for every organizer, so the cause was the one layer that everybody shares. No policy can open what this switch closes.' },
  { t: 'Always wait', q: 'Hugo interviews applicants, and keeps opening the lobby for everyone. <b>Outsiders must always wait, whatever he chooses.</b> You have Teams Premium, but no license for labels.', s: { ...START }, a: { tpl: 'lock' }, ok: 'The lock is what makes it a rule. Hugo still sees the option, but cannot change it.' },
  { t: 'The board', q: 'Watermarks are off in the policy, and <b>that must stay so</b>. Only the board meeting needs one. The company has every license.', s: { ...START, wm: 'off' }, a: { label: 'board' }, ok: 'A label puts a watermark on the meeting even if the policy says Off. A template cannot do that.' },
  { t: 'Live help', q: 'Legal bans transcripts. Mona still wants <b>Copilot to help during her meetings</b>, but it does nothing. Repair it without transcripts.', s: { ...START, rec: 'off', tr: 'off' }, a: { cop: 'live' }, ok: 'With On, the organizer\'s choice counts, and Copilot works on temporary data. The default value asks for a saved transcript.' },
  { t: 'No recording', q: 'Liam plans a support call. His policy allows recording. <b>Kira presents, and her Record button is gray.</b> She needs it.', s: { ...START, krec: 'off' }, a: { krec: 'on' }, ok: 'Recording asks two people: the organizer, and the person who presses the button. Both policies must allow it.' },
];
export function decide(el) {
  lab(el, {
    cls: 'l15a l31a', title: 'Who decides?', hint: 'One meeting, five layers', goals: GOALS, idle: 'Change a layer, and watch who decides. Then check.',
    body: `<div class="l31a-l">${LAYERS.map(([h, sub, f]) => `<div><div><b>${h}</b><span>${sub}</span></div><div>${f.map(([k, t, o]) => `<div class="l31a-f"><span>${t}</span>${chips(k, o)}</div>`).join('')}</div></div>`).join('')}<div><div><b>Meeting options</b><span>The organizer</span></div><p data-o="org"></p></div></div>
<div class="l31a-m"><h4>What the meeting does</h4><dl>${SHOW.map(([k, t]) => `<div data-o="${k}"><dt>${t}</dt><dd></dd><dd></dd></div>`).join('')}</dl></div>`,
    draw(root, s, checked, i) {
      root.querySelector('[data-o=org]').innerHTML = `${['Ines', 'Hugo', 'Mona', 'Mona', 'Liam'][i]} ${SAYS[i]}`;
      const r = outcome(s, ORG[i]);
      for (const [k] of SHOW) { const x = root.querySelector(`[data-o=${k}]`), d = x.querySelectorAll('dd'); d[0].textContent = r[k][0]; d[1].innerHTML = `Because of <b>${r[k][1]}</b>`; x.className = GOOD[k].includes(r[k][0]) ? 'yes' : r[k][0] === 'Off' ? '' : 'no'; }
    },
    test(s, i) {
      const r = outcome(s, ORG[i]), extra = 'The goal is reached, but another setting changed too, and that affects other people. Put it back.';
      if (i === 0) return r.cust[0] === 'Cannot join' ? 'They still cannot join. The result names the layer that decided.' : changed(s, i, ['anon']) ? extra : '';
      if (i === 1) return r.cust[0] === 'Cannot join' ? 'Now applicants cannot join at all. They should wait, and then get in.' : s.label === 'board' ? 'A label would do it, but this company has no license for one. What else can hold a value?' : r.cust[0] === 'Gets in at once' ? (s.tpl === 'open' ? 'The template sets the value, but Hugo can still change it. What is missing?' : 'The policy only gives a starting value for the lobby. Hugo changes it.') : changed(s, i, ['tpl']) ? extra : '';
      if (i === 2) return s.wm !== 'off' ? 'The policy must stay Off.' : r.wm[0] !== 'Shown' ? (s.tpl !== 'none' ? 'A template cannot switch on what the policy has off. Which layer can?' : 'Still no watermark. Which layer stands above the policy here?') : changed(s, i, ['label']) ? extra : '';
      if (i === 3) return s.tr !== 'off' || s.rec !== 'off' ? 'Now a transcript or recording can be saved. Legal does not allow that.' : s.cop === 'save' ? ('The policy forces Copilot to use a saved transcript, and there is none.') : s.cop === 'off' ? 'This works only because Mona chose it herself. Colleagues with this policy would start with Copilot off.' : changed(s, i, ['cop']) ? extra : '';
      return r.rec[0] !== 'Possible' ? 'Liam\'s policy was fine. Whose policy counts for the button that Kira sees?' : changed(s, i, ['krec']) ? extra : '';
    },
    end: 'Read the reason first, below each result. It names the layer to repair, so you never change a layer that was not the cause.',
  });
}
