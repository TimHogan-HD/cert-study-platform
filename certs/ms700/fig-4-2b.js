// Lesson 4.2b: six faults in meetings. The reader changes one layer and sees at once what each person gets. Two worlds with
// their own settings: Copilot in the meeting, and the people at the door. The rules follow Microsoft's tables.
const F = {
  c: [
    ['lic', 'Kira\'s license', 'Participant', [['none', 'Teams Enterprise'], ['prem', 'Teams Premium'], ['cop', 'Microsoft 365 Copilot']]],
    ['pol', 'Copilot in the policy', 'Organizer\'s policy', [['on', 'On'], ['def', 'On with transcript saved by default'], ['req', 'On with saved transcript required'], ['off', 'Off']]],
    ['trans', 'Transcription in the policy', 'Organizer\'s policy', [['on', 'On'], ['off', 'Off']]],
    ['opt', 'Allow Copilot', 'Meeting option', [['during', 'Only during the meeting'], ['after', 'During and after the meeting'], ['off', 'Off']]],
    ['e2ee', 'End-to-end encryption', 'Meeting option', [['off', 'Off'], ['on', 'On']]],
  ],
  j: [
    ['org', 'Anonymous users can join', 'Organization', [['on', 'On'], ['off', 'Off']]],
    ['us', 'External access to Fabrikam', 'Organization', [['on', 'Allowed'], ['off', 'Blocked']]],
    ['them', 'External access to Contoso', 'Fabrikam\'s administrator', [['on', 'Allowed'], ['off', 'Blocked']]],
    ['anon', 'Anonymous users can join', 'Organizer\'s policy', [['on', 'On'], ['off', 'Off']]],
    ['lobby', 'Who can bypass the lobby', 'Organizer\'s policy', [['all', 'Everyone'], ['trust', 'My organization, trusted, and guests'], ['co', 'My organization and guests'], ['own', 'Only organizers']]],
  ],
};
const WHO = { c: ['Kira', 'A colleague with Copilot', 'After the meeting'], j: ['A colleague', 'Pat, a guest', 'A partner from Fabrikam', 'A customer without an account'] };
// Each result: [kind, text]. kind: ok, wait or bad.
function copilot(s) {
  const opt = s.pol === 'req' ? 'after' : s.opt;
  if (s.e2ee === 'on') return [['bad', 'No Copilot'], ['bad', 'No Copilot'], ['wait', 'Nothing is saved']];
  if (opt === 'off') return [['bad', 'No Copilot, and no Record button'], ['bad', 'No Copilot, and no Record button'], ['wait', 'Nothing is saved']];
  const has = s.lic === 'cop', no = ['bad', s.lic === 'prem' ? 'No Copilot, only a recap afterwards' : 'No Copilot button'];
  if (opt === 'during') return [has ? ['ok', 'Copilot answers'] : no, ['ok', 'Copilot answers'], ['wait', 'Copilot has saved no transcript']];
  if (s.trans === 'off') return [has ? ['bad', 'Copilot has nothing to work with'] : no, ['bad', 'Copilot has nothing to work with'], ['wait', 'No transcript, because it is not allowed']];
  const ask = ['ok', 'Copilot answers, once transcription runs'];
  return [has ? ask : no, ask, ['ok', 'The transcript is saved']];
}
function door(s) {
  const anon = s.org === 'on' && s.anon === 'on', pass = x => (s.lobby === 'all' || (s.lobby === 'trust' && x !== 'anon') || (s.lobby === 'co' && x === 'in') ? ['ok', 'Goes straight in'] : ['wait', 'Waits in the lobby']);
  return [pass('in'), pass('in'), s.us === 'on' && s.them === 'on' ? pass('ext') : anon ? pass('anon') : ['bad', '"Sign in with a different account"'], anon ? pass('anon') : ['bad', '"Sign in to join this meeting"']];
}
const C0 = { lic: 'cop', pol: 'on', trans: 'on', opt: 'during', e2ee: 'off' }, J0 = { org: 'on', us: 'on', them: 'on', anon: 'on', lobby: 'co' };
// a: the values to reach. Everything else must stay as it was, except the fields in free.
const CASES = [
  { t: 'One person', w: 'c', q: 'In Liam\'s meeting, all colleagues can ask Copilot. <b>Only Kira has no button.</b>', s: { ...C0, lic: 'prem' }, a: { lic: ['cop'] }, why: 'The meeting works for the others. What is different about Kira herself?', ok: 'Teams Premium brings the recap after a meeting, but not Copilot. The policy and the option count for all, so they were fine.' },
  { t: 'Nobody', w: 'c', q: 'In Ines\'s meeting, <b>nobody</b> has Copilot, and the Record button is gone too. The team wants to ask Copilot questions afterwards as well.', s: { ...C0, opt: 'off' }, a: { opt: ['after'] }, why: 'Two things vanished together. Which single setting takes away both? And what should happen after the meeting?', ok: 'Off in the meeting options also stops recording and transcription. That is the clue. New licenses would have changed nothing.' },
  { t: 'Live only', w: 'c', q: 'Mona wants Copilot in the board meeting, <b>without saving a transcript</b>. In her meeting options, the choice is grey.', s: { ...C0, pol: 'req', opt: 'after' }, a: { pol: ['on', 'def'], opt: ['during'] }, free: ['trans'], why: 'Which policy value takes the choice away from her? Change it first, then choose for this meeting.', ok: 'The default value demands a transcript. With On, Mona can choose Only during the meeting, and Copilot works on data that is not kept.' },
  { t: 'Customer', w: 'j', q: 'A customer of Omar reads: <b>"Sign in to join this meeting"</b>. Customers of other organizers get in. They should still wait in the lobby.', s: { ...J0, anon: 'off' }, a: { anon: ['on'] }, why: 'It works for other organizers, so the organization is not the reason. What belongs to Omar?', ok: 'Anonymous join needs both: the organization and the policy of the organizer. The lobby still protects the meeting.' },
  { t: 'Partner', w: 'j', q: 'A partner from Fabrikam reads: <b>"Sign in with a different account"</b>. Security wants that people without an account stay out.', s: { ...J0, org: 'off', them: 'off' }, a: { them: ['on'] }, why: 'The partner has an account, but one side does not trust the other. Which side? And do not open the door for strangers.', ok: 'Trust must be mutual. You cannot change this setting, so call Fabrikam\'s administrator. Anonymous join would have let everybody in.' },
  { t: 'Waiting', w: 'j', q: 'Partners get into Ines\'s meetings, but <b>always wait in the lobby</b>. They should go straight in. Strangers should still wait.', s: J0, a: { lobby: ['trust'] }, why: 'Nobody is refused, so joining is fine. Which setting decides who waits?', ok: 'In PowerShell, this value is EveryoneInSameAndFederatedCompany. Ines can also change it for one meeting.' },
];
export function meetfix(el) {
  let cur = 0, s;
  const done = new Set();
  const fields = w => F[w].map(([k, t, who, o]) => `<div data-f="${k}"><div><b>${t}</b><small>${who}</small></div><div role="radiogroup" aria-label="${t}, ${who}">${o.map(([v, x]) => `<button role="radio" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('');
  el.innerHTML = `<div class="fig mon l42b" data-noacr><div class="bar"><b>What is wrong with this meeting?</b><span class="hintx">Change as little as you can</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Faults">${CASES.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${c.t}</span></button>`).join('')}</div><div class="dstk kq-q">${CASES.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk">${['c', 'j'].map(w => `<div class="l42b-w" data-w1="${w}"><dl aria-live="polite">${WHO[w].map(x => `<div><dt>${x}</dt><dd></dd></div>`).join('')}</dl><div class="mon-s l42b-f">${fields(w)}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">The small line under each setting says who can change it. A real change to a policy can take up to 24 hours.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Whose problem is it: one person, one meeting, or one organizer? Start there.');
  function draw() {
    const c = CASES[cur];
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-w1]').forEach(w => w.classList.toggle('on', w.dataset.w1 === c.w));
    const box = el.querySelector(`[data-w1=${c.w}]`), locked = c.w === 'c' && s.pol === 'req', res = (c.w === 'c' ? copilot : door)(s);
    box.querySelectorAll('[data-k]').forEach(b => { const lock = locked && b.dataset.k === 'opt', on = (lock ? 'after' : s[b.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.disabled = lock; });
    box.querySelectorAll('dd').forEach((d, i) => { [d.className, d.textContent] = res[i]; });
  }
  const go = i => { cur = i; s = { ...CASES[i].s }; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (b.dataset.k === 'pol' && s.pol === 'req') s.opt = 'after'; s[b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = CASES[cur], miss = Object.entries(c.a).some(([k, v]) => !v.includes(s[k])), extra = F[c.w].find(([k]) => !(k in c.a) && !c.free?.includes(k) && s[k] !== c.s[k]);
    if (miss) return say('bad', 'Not yet', c.why);
    if (extra) return say('bad', 'Fixed, but you changed too much', `Put back: <b>${extra[1]}</b> (${extra[2]}). It was not part of the fault.`);
    done.add(cur); draw(); say('ok', 'Right', c.ok);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = CASES[cur]; s = { ...c.s, ...Object.fromEntries(Object.entries(c.a).map(([k, v]) => [k, v[0]])) }; draw(); say('tip', 'The answer', 'Compare it with the start. What is different? Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}
