// Lesson 1.2b: capolicy builds one Conditional Access policy and runs it against ten sign-ins. msglife shows which protection
// acts at which moment of a Teams message.
const uniq = a => [...new Set(a)];

/* ---------- the policy, and what it does to a sign-in ---------- */
// net: 'in' is a trusted network of Contoso. comp: the device is compliant. app: the app has an app protection policy.
export const SIGNINS = [
  { id: 'mona', n: 'Mona', d: 'Teams, company laptop, head office', g: 'staff', net: 'in', comp: 1, mfa: 1 },
  { id: 'hugo', n: 'Hugo', d: 'Teams, his own PC, at home', g: 'staff', net: 'out', mfa: 1 },
  { id: 'ana', n: 'Ana', d: 'SharePoint in the browser, own PC, at home', g: 'shop', net: 'out', mfa: 1, spo: 1 },
  { id: 'ben', n: 'Ben', d: 'Teams on his phone, with app protection', g: 'shop', net: 'out', mfa: 1, app: 1, phone: 1 },
  { id: 'carla', n: 'Carla', d: 'Teams on her phone, no app protection', g: 'shop', net: 'out', mfa: 1, phone: 1 },
  { id: 'pat', n: 'Pat, a guest', d: 'Teams, laptop of Fabrikam', g: 'guest', net: 'out', mfa: 1 },
  { id: 'thief', n: 'A thief', d: 'Teams, with Farid\'s password, unknown PC', g: 'staff', net: 'out', no: 'Has the password, but not Farid\'s phone.' },
  { id: 'room', n: 'Board room', d: 'Teams Rooms on Windows, head office', g: 'room', net: 'in', comp: 1, no: 'A room has no second device for MFA.' },
  { id: 'fake', n: 'A thief', d: 'Teams, with the room\'s password, unknown PC', g: 'room', net: 'out', no: 'Has no second device for MFA.' },
  { id: 'em', n: 'Emergency account', d: 'Teams, home PC, while MFA is down', g: 'em', net: 'out', no: 'MFA is down, so nobody can answer it.' },
];
const FAIL = { comp: 'The device is not compliant.', app: 'This app has no app protection policy.' };
// p: { who, ex: [], res, net, plat, grant: [], op, state }. Returns [ 'in' | 'mfa' | 'block', reason, does the policy apply ]
export function evaluate(p, s) {
  const skip = t => ['in', t, false];
  if (p.ex.includes(s.g)) return skip('Excluded from the policy.');
  if (p.who !== 'all' && p.who !== s.g) return skip('Not among the users of the policy.');
  if (p.res === 'teams' && s.spo) return skip('The policy targets Teams, not SharePoint.');
  if (p.net === 'out' && s.net === 'in') return skip('The condition leaves out trusted networks.');
  if (p.plat === 'phone' && !s.phone) return skip('The condition only covers phones.');
  const dep = p.res === 'spo' && !s.spo ? 'Teams needs SharePoint first. ' : '';
  if (!p.grant.length) return skip('The policy asks for nothing yet.');
  if (p.grant.includes('block')) return ['block', `${dep}The policy blocks this sign-in.`, true];
  const has = c => !!s[c], quiet = p.grant.filter(c => c !== 'mfa'), miss = quiet.find(c => !has(c)), ask = p.grant.includes('mfa');
  if (p.op === 'one' && quiet.some(has)) return ['in', `${dep}${s.comp && quiet.includes('comp') ? 'The device is compliant.' : 'The app is protected.'}`, true];
  if (p.op === 'all' && miss) return ['block', dep + FAIL[miss], true];
  if (ask) return s.mfa ? ['mfa', `${dep}Confirms with a second proof.`, true] : ['block', dep + s.no, true];
  return miss ? ['block', dep + FAIL[miss], true] : ['in', `${dep}${s.comp && quiet.includes('comp') ? 'The device is compliant.' : 'The app is protected.'}`, true];
}
const WORD = { in: 'Gets in', mfa: 'MFA, then in', block: 'Blocked' };
const FIELDS = [
  ['who', 'Users', [['all', 'All users'], ['shop', 'Shop staff'], ['guest', 'Guests'], ['room', 'Meeting rooms']]],
  ['ex', 'Exclude', [['em', 'Emergency account'], ['room', 'Meeting rooms']], 1],
  ['res', 'Target resources', [['o365', 'Office 365'], ['teams', 'Microsoft Teams Services'], ['spo', 'Office 365 SharePoint Online']]],
  ['net', 'Network', [['any', 'Any'], ['out', 'All except trusted locations']]],
  ['plat', 'Device platforms', [['any', 'Any'], ['phone', 'Android and iOS']]],
  ['grant', 'Grant', [['block', 'Block access'], ['mfa', 'Require MFA'], ['comp', 'Require compliant device'], ['app', 'Require app protection policy']], 1],
  ['op', 'For several controls', [['all', 'Require all'], ['one', 'Require one']]],
  ['state', 'Enable policy', [['report', 'Report-only'], ['on', 'On']]],
];
const START = { who: 'all', ex: [], res: 'teams', net: 'any', plat: 'any', grant: [], op: 'all', state: 'report' };
const same = (ids, v) => Object.fromEntries(ids.map(i => [i, v]));
// want: the result for each sign-in that the goal cares about. hint: what to think about when that one is wrong.
export const GOALS = [
  { t: 'MFA for all', q: 'Everybody confirms with MFA, <b>guests too</b>, whether they open Teams or its files. The meeting rooms and the emergency account must still get in. Switch it on.', state: 'on',
    want: { room: 'in', em: 'in', ana: 'mfa', ...same(['mona', 'hugo', 'ben', 'carla', 'pat'], 'mfa'), thief: 'block' }, a: { ...START, ex: ['em', 'room'], res: 'o365', grant: ['mfa'], state: 'on' },
    hint: { room: 'Can a room answer an MFA prompt?', em: 'Which account must work even when MFA does not?', ana: 'She opens the files without Teams. Which target covers both?', mona: 'Everybody means the office too.' }, ok: 'The thief has the password and still stays out. Look at the other thief: rooms are excluded, so a stolen room password works. That is the next goal.' },
  { t: 'Rooms', q: 'The rooms have no rule now. Write one <b>only for them</b>: a stolen room password must be useless outside the company. Nobody else may notice.', state: 'on',
    want: { room: 'in', fake: 'block', ...same(['mona', 'hugo', 'ana', 'ben', 'carla', 'pat', 'em'], 'in') }, a: { ...START, who: 'room', res: 'o365', net: 'out', grant: ['block'], state: 'on' },
    hint: { room: 'The real room sits in the head office, on a compliant device, without MFA. What may you ask of it?', fake: 'What does the real room have that the thief does not?', mona: 'This rule is for the rooms only.' }, ok: 'A known place or a compliant device replaces MFA for rooms. Microsoft advises to use both.' },
  { t: 'Phones', q: 'On phones, company data may only open in <b>apps that Intune protects</b>. Computers stay as they are.', state: 'on',
    want: { ben: 'in', carla: 'block', ...same(['mona', 'hugo', 'ana', 'pat', 'room', 'em'], 'in') }, a: { ...START, ex: ['em'], res: 'o365', plat: 'phone', grant: ['app'], state: 'on' },
    hint: { mona: 'She sits at a laptop. Which condition leaves computers alone?', carla: 'Her app has no protection. Which control asks for that?', ben: 'His app is protected. That should be enough.' }, ok: 'Carla gets in as soon as she uses the protected app. The older control, Require approved client app, has been read-only since June 30, 2026.' },
  { t: 'Either, or', q: 'People complain about prompts. A <b>compliant device</b> should be enough. Everybody else needs MFA. Rooms and the emergency account must get in.', state: 'on',
    want: { mona: 'in', ...same(['hugo', 'ana', 'ben', 'carla', 'pat'], 'mfa'), thief: 'block', room: 'in', em: 'in' }, a: { ...START, ex: ['em', 'room'], res: 'o365', grant: ['mfa', 'comp'], op: 'one', state: 'on' },
    hint: { mona: 'Her laptop is compliant. How do you say "one of the two"?', hugo: 'His PC is not compliant, but he can do MFA. Are both needed?', ana: 'She opens SharePoint directly. Which target covers it?', em: 'Which account must always work?' }, ok: 'With "Require one", a compliant laptop needs no prompt. With "Require all", the default, only Mona of these people would get in, and after a prompt.' },
  { t: 'Test first', q: 'The board wants to <b>block Microsoft 365 outside the offices</b>. Find out who would be hit, before anybody is hit. The emergency account stays out of it.', state: 'report',
    want: { mona: 'in', room: 'in', em: 'in', ...same(['hugo', 'ana', 'ben', 'carla', 'pat', 'thief', 'fake'], 'block') }, a: { ...START, ex: ['em'], res: 'o365', net: 'out', grant: ['block'] },
    also: p => (p.grant.includes('block') ? '' : '<b>Grant:</b> a company laptop at home would still get in. The board wants to block everybody outside.'),
    hint: { mona: 'She is in the head office. Which condition leaves her alone?', room: 'The room is in the head office too.', em: 'If this goes wrong, who can still sign in and repair it?', hugo: 'He is at home. What should happen to him?', ana: 'SharePoint belongs to Microsoft 365 too.' }, ok: 'The sign-in logs now show what would happen. Both thieves are stopped, but so are Ben, Pat, and everybody at home. Good to know before Monday.' },
];
export function check(p, goal) {
  if (p.state !== goal.state) return goal.state === 'on' ? '<b>Enable policy:</b> in Report-only, the policy writes to the log and stops nobody.' : '<b>Enable policy:</b> with On, people are blocked right away. The board only wants to know.';
  const bad = Object.keys(goal.want).find(id => evaluate(p, SIGNINS.find(s => s.id === id))[0] !== goal.want[id]);
  if (!bad) return p.res !== 'o365' ? `<b>Target resources:</b> the list is right, but somebody who opens ${p.res === 'teams' ? 'files or mail' : 'mail'} directly passes without this rule. Which target covers all of it?` : goal.also?.(p) || '';
  const s = SIGNINS.find(x => x.id === bad), r = evaluate(p, s);
  return `<b>${s.n}:</b> now "${WORD[r[0]]}", but it should be "${WORD[goal.want[bad]]}". ${bad === 'ana' && p.res !== 'teams' ? r[1] : goal.hint[bad] || r[1]}`;
}
export function capolicy(el) {
  let cur = 0, p;
  const done = new Set();
  el.innerHTML = `<div class="fig l12b"><div class="bar"><b>Build the policy, watch the sign-ins</b><span class="hintx">Every password is right</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${GOALS.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${GOALS.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="fm-f l12b-f">${FIELDS.map(([k, t, o, multi]) => `<div><div class="fm-l"><b>${t}</b></div><div class="fm-o" role="group" aria-label="${t}">${o.map(([v, x]) => `<button data-k="${k}" data-v="${v}"${multi ? ' data-m' : ''}>${x}</button>`).join('')}</div></div>`).join('')}</div>
<h4 class="l12b-h"></h4><ul class="l12b-s">${SIGNINS.map(s => `<li data-s="${s.id}"><div><b>${s.n}</b><span>${s.d}</span></div><strong></strong><em></em></li>`).join('')}</ul>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<div class="cap">This is one policy alone. In a real tenant, all policies that match must be satisfied, and one block is enough.</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Change the policy. The list below it shows the result at once.');
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = [].concat(p[b.dataset.k]).includes(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelector('.l12b-h').textContent = p.state === 'on' ? 'What happens now' : 'Only in the log. Everybody still gets in';
    for (const s of SIGNINS) { const [r, why] = evaluate(p, s), li = el.querySelector(`[data-s=${s.id}]`); li.className = r; li.children[1].textContent = WORD[r]; li.children[2].textContent = why; }
  }
  const go = i => { cur = i; p = structuredClone(START); draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => {
    const { k, v } = b.dataset;
    if (!('m' in b.dataset)) p[k] = v;
    else if (p[k].includes(v)) p[k] = p[k].filter(x => x !== v);
    else p[k] = k === 'grant' && v === 'block' ? ['block'] : [...p[k].filter(x => x !== 'block'), v];
    draw(); idle();
  }; });
  el.querySelector('[data-a=check]').onclick = () => { const bad = check(p, GOALS[cur]); if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || GOALS[cur].ok); };
  el.querySelector('[data-a=show]').onclick = () => { p = structuredClone(GOALS[cur].a); draw(); say('tip', 'One answer', 'Read the list from top to bottom, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

/* ---------- the life of a message ---------- */
const SEG = [
  ['threat', 'What is in it', [['known', 'A link known as bad'], ['late', 'A link that turns bad later'], ['exe', 'The file setup.exe'], ['doc', 'A document with malware']]],
  ['place', 'Where', [['chat', 'Internal chat'], ['ext', 'Chat, sent by an outsider'], ['std', 'Standard channel, internal'], ['shared', 'Shared channel'], ['priv', 'Private channel']]],
  ['plan', 'License', [['any', 'Any Teams license'], ['p1', 'With Defender Plan 1']]],
];
const MOMENTS = ['Sent', 'Arrives', 'Opened', 'Up to 48 hours later'];
// Four results, one for each moment: [who acts, what happens, 'stop' | 'warn' | 'none']
export function life({ threat, place, plan }) {
  const p1 = plan === 'p1', link = threat === 'known' || threat === 'late', zap = p1 && !['ext', 'priv'].includes(place);
  if (threat === 'exe') return [['Weaponizable file protection', 'Blocks the whole message. It only looks at the file type.', 'stop'], ...[1, 2, 3].map(() => ['Nobody', 'There is nothing left to check. The message never arrived.', 'none'])];
  return [
    ['Nobody', link ? 'A link alone does not stop a message.' : 'A Word file is a normal file type, so it passes.', 'none'],
    threat === 'known' ? ['Malicious URL protection', 'The message arrives with a warning. It is not blocked.', 'warn'] : ['Nobody', link ? 'The link still looks clean.' : p1 ? 'The message arrives. Safe Attachments tests the file in the background.' : 'The message arrives.', 'none'],
    link ? (p1 ? ['Safe Links', 'Checks the link at this moment, and blocks the page.', 'stop'] : ['Nobody', threat === 'known' ? 'The page opens for anybody who ignores the warning.' : 'The page opens. There is no warning yet.', 'none'])
      : p1 ? ['Safe Attachments', 'The file is locked: no opening, copying, moving, or sharing. Downloading still works by default.', 'stop'] : ['Built-in virus protection', 'Helps only if it already knows this malware.', 'warn'],
    zap ? ['ZAP', 'Removes the message for everybody, if it is found to be malware or high confidence phishing.', 'stop']
      : link ? ['Malicious URL protection', `${threat === 'late' ? 'Adds a warning, now that the link is known.' : 'The warning stays.'}${p1 ? ' ZAP does not work in this place.' : ''}`, 'warn'] : ['Nobody', p1 ? 'The file stays locked, but ZAP does not work in this place. The message stays.' : 'Nothing removes the message.', 'none'],
  ];
}
export function msglife(el) {
  const s = { threat: 'known', place: 'chat', plan: 'any' }, vals = k => SEG.find(x => x[0] === k)[2].map(x => x[0]);
  const all = vals('threat').flatMap(threat => vals('place').flatMap(place => vals('plan').map(plan => life({ threat, place, plan }))));
  const cards = MOMENTS.map((_, i) => uniq(all.map(r => JSON.stringify(r[i]))));
  el.innerHTML = `<div class="fig l12b"><div class="bar"><b>The life of a message</b><span class="hintx">Change one thing at a time</span></div>
<div class="fm-f l12b-f">${SEG.map(([k, t, o]) => `<div><div class="fm-l"><b>${t}</b></div><div class="fm-o" role="group" aria-label="${t}">${o.map(([v, x]) => `<button data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div>
<ol class="l12b-m">${MOMENTS.map((m, i) => `<li><h4>${m}</h4><div class="dstk">${cards[i].map((c, j) => { const [w, t, kind] = JSON.parse(c); return `<div class="${kind}" data-c="${i}-${j}"><b>${w === 'Nobody' ? 'No protection acts' : w}</b><p>${t}</p></div>`; }).join('')}</div></li>`).join('')}</ol>
<div class="cap">Try the private channel with Defender Plan 1. Then ask yourself which moment is left without a guard.</div></div>`;
  function draw() {
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const now = life(s); el.querySelectorAll('[data-c]').forEach(c => { const [i, j] = c.dataset.c.split('-'); c.classList.toggle('on', cards[i][j] === JSON.stringify(now[i])); });
  }
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); }; });
  draw();
}
