// Lesson 1.2a: choose the smallest set that does the whole job. rolepicker uses admin roles, licpicker uses license add-ons.
// Both work the same way: every item opens some abilities, every need asks for some. The check compares the two.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const union = (items, keys) => new Set(keys.flatMap(k => items[k].can));
const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

// d: { items: { key: { t, g: group, can: [abilities], is: what it is for } }, abilities: { key: text }, goals: [{ t, q, need: [[text, [abilities]]], a: [keys], ok }] }
// Returns ['ok' | 'bad' | 'tip', heading, text] and, for each need, the names of the items that give it.
export function judge(d, goal, sel) {
  const have = union(d.items, sel), names = goal.need.map(([, c]) => (c.every(x => have.has(x)) ? sel.filter(k => d.items[k].can.some(x => c.includes(x))).map(k => d.items[k].t) : null));
  const lost = goal.need.findIndex((n, i) => !names[i]);
  if (lost >= 0) {
    const [t, c] = goal.need[lost], idle = sel.find(k => !d.items[k].can.some(x => goal.need.some(n => n[1].includes(x)))), part = c.some(x => have.has(x));
    return { names, msg: ['bad', sel.length ? 'Not everything is covered' : d.none, `<b>${t}:</b> ${idle ? `${d.items[idle].t} does not help here. ${d.items[idle].is}` : part ? d.half : sel.length ? `nothing you chose does this. ${d.items[sel[0]].is}` : d.empty}`] };
  }
  const spare = sel.find(k => { const h = union(d.items, sel.filter(x => x !== k)); return goal.need.every(([, c]) => c.every(x => h.has(x))); });
  if (spare) return { names, msg: ['tip', 'It works, but one is not needed', `Without ${d.items[spare].t}, every line would still be covered.`] };
  const best = union(d.items, goal.a), more = [...have].filter(x => !best.has(x));
  if (more.length && [...best].every(x => have.has(x))) return { names, msg: ['tip', 'It works, but it is too much', `${d.extra} ${list(more.slice(0, 3).map(x => d.abilities[x]))}. ${d.smaller}`] };
  return { names, msg: ['ok', 'Right', goal.ok] };
}
function picker(el, d) {
  let cur = 0, sel = [];
  const done = new Set(), groups = [...new Set(Object.values(d.items).map(x => x.g))], most = Math.max(...d.goals.map(g => g.need.length));
  el.innerHTML = `<div class="fig l12a"><div class="bar"><b>${d.title}</b><span class="hintx">${d.sub}</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.goals.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(g.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.goals.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
<div class="l12a-n" style="--n:${most}"><h4>${d.needs}</h4><div class="dstk">${d.goals.map((g, i) => `<ul data-n="${i}">${g.need.map(([t]) => `<li><b>${t}</b><span></span></li>`).join('')}</ul>`).join('')}</div></div>
<div class="l12a-s">${groups.map(g => `<div><h4>${g}</h4><div>${Object.entries(d.items).filter(([, x]) => x.g === g).map(([k, x]) => `<button data-k="${k}" aria-pressed="false">${esc(x.t)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div><div class="cap">${d.cap}</div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw(names) {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-n]').forEach(q => q.classList.toggle('on', +(q.dataset.q ?? q.dataset.n) === cur));
    el.querySelectorAll('[data-k]').forEach(b => { const on = sel.includes(b.dataset.k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelectorAll(`[data-n="${cur}"] li`).forEach((li, i) => { li.className = names ? (names[i] ? 'ok' : 'bad') : ''; li.lastChild.textContent = !names ? 'Not checked yet' : !names[i] ? 'Not covered' : names[i].length ? names[i].join(' and ') : d.free; });
  }
  const idle = () => say('', 'Not checked yet', d.idle), go = i => { cur = i; sel = []; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => { const r = judge(d, d.goals[cur], sel); if (r.msg[0] === 'ok') done.add(cur); draw(r.names); say(...r.msg); };
  el.querySelector('[data-a=show]').onclick = () => { sel = [...d.goals[cur].a]; draw(); say('tip', 'The smallest answer', 'Compare it with the list of needs, then check it.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(0);
}

const T = 'Teams roles', O = 'Other Microsoft Entra roles';
const AB = { one: 'see one user\'s calls', all: 'see everybody in a call', building: 'upload building data', meet: 'change meeting policies', num: 'assign phone numbers', voice: 'change voice apps', msg: 'change messaging policies', org: 'open the company to outsiders', teams: 'manage every team', dev: 'restart devices', read: 'read the Teams settings', acct: 'create user accounts', threat: 'change threat policies', partner: 'change partner access', ca: 'change Conditional Access', keep: 'change retention and DLP policies' };
export const ROLES = {
  title: 'Who gets which role?', sub: 'Pick one or more', needs: 'What this person must do', cap: 'A role that opens too much still works. That is why nobody notices it, until the account is stolen.',
  none: 'No role chosen', half: 'that is half of it. This job needs two roles together.', empty: 'choose at least one role.', idle: 'Choose the smallest role that covers every line. Some jobs need two.', extra: 'This person could also', smaller: 'A smaller choice does the job.', abilities: AB,
  items: {
    ta: { t: 'Teams Administrator', g: T, can: ['one', 'all', 'building', 'meet', 'num', 'voice', 'msg', 'org', 'teams', 'dev', 'read'], is: 'It covers all of Teams, but nothing outside it.' },
    tca: { t: 'Teams Communications Administrator', g: T, can: ['one', 'all', 'building', 'meet', 'num', 'voice'], is: 'It covers meetings and calling, not messages, teams, or outsiders.' },
    tta: { t: 'Teams Telephony Administrator', g: T, can: ['num', 'voice'], is: 'It covers calling and phone numbers only.' },
    eng: { t: 'Teams Communications Support Engineer', g: T, can: ['one', 'all'], is: 'It reads call data and changes nothing.' },
    spec: { t: 'Teams Communications Support Specialist', g: T, can: ['one'], is: 'It shows the calls of the one user you search for, and nobody else.' },
    dev: { t: 'Teams Device Administrator', g: T, can: ['dev'], is: 'It covers phones and other devices, without any call data.' },
    read: { t: 'Teams Reader', g: T, can: ['read'], is: 'It only reads settings, and call details stay hidden.' },
    user: { t: 'User Administrator', g: O, can: ['acct'], is: 'It creates accounts. It does not open any Teams setting.' },
    sec: { t: 'Security Administrator', g: O, can: ['threat', 'partner', 'ca'], is: 'It covers threats and sign-in rules, not Teams settings or retention.' },
    comp: { t: 'Compliance Administrator', g: O, can: ['keep'], is: 'It covers what Purview does with content: keep it, label it, protect it.' },
    cond: { t: 'Conditional Access Administrator', g: O, can: ['ca'], is: 'It covers the rules at sign-in and nothing else.' },
    ga: { t: 'Global Administrator', g: O, can: Object.keys(AB), is: '' },
  },
  goals: [
    { t: 'Help desk', q: '<b>Dan</b> takes the first call when something does not work. He must not see details about other people in a call.', need: [['See why one user\'s call was bad', ['one']]], a: ['spec'], ok: 'The Specialist sees only the user they search for. The name sounds more senior than Engineer, but it opens less.' },
    { t: 'Second line', q: '<b>Kira</b> gets the hard cases. A call with six people was bad, and she has to say who caused it.', need: [['Compare all participants of a call', ['all']]], a: ['eng'], ok: 'Engineer means every participant. She can read it all and still change nothing.' },
    { t: 'Numbers', q: 'A <b>telecom contractor</b> looks after the phone numbers. The contract does not cover meetings.', need: [['Assign phone numbers', ['num']], ['Change calling policies', ['num']]], a: ['tta'], ok: 'Telephony is calling only. The Communications Administrator would add meetings and call data.' },
    { t: 'Menu', q: 'The <b>same contractor</b> now builds an auto attendant, a menu that answers calls. It needs a resource account of its own.', need: [['Set up the voice app', ['voice']], ['Create its resource account', ['voice', 'acct']]], a: ['tta', 'user'], ok: 'A resource account is a Teams object <b>and</b> a user account. So a voice role alone is never enough.' },
    { t: 'Calls', q: '<b>Hugo</b> takes over meetings and their quality. Chats and teams stay with Noor.', need: [['Create meeting policies', ['meet']], ['Upload building data for call quality', ['building']]], a: ['tca'], ok: 'Meetings plus calling is the Communications Administrator. The two support roles can look at quality, but upload nothing.' },
    { t: 'Audit', q: 'An <b>auditor</b> checks for two weeks how Teams is set up.', need: [['View the settings', ['read']]], a: ['read'], ok: 'The Reader changes nothing. Teams, call details, and alert rules stay hidden, so agree on that first.' },
    { t: 'Teams', q: '<b>Noor</b> decides who can write to whom, inside and outside the company.', need: [['Create messaging policies', ['msg']], ['Turn on guest access', ['org']]], a: ['ta'], ok: 'Messaging, teams, and org-wide settings belong to one Teams role only. When you read those words, look no further.' },
    { t: 'Threats', q: '<b>Liam</b> joins the security team. He works with bad links and with partner companies.', need: [['Edit Safe Links', ['threat']], ['Change inbound B2B direct connect for a partner', ['partner']]], a: ['sec'], ok: 'Both are about Teams, and both sit outside of it: in Defender and in Microsoft Entra. No Teams role reaches them.' },
    { t: 'Rules', q: '<b>Farid</b> writes the company\'s rules into two portals.', need: [['Keep channel messages for 7 years', ['keep']], ['Require MFA to open Teams', ['ca']]], a: ['comp', 'cond'], ok: 'Two small roles are better than one large one. The Security Administrator can also do the second job, but opens Defender too.' },
  ],
};

const A = 'Add-ons for Microsoft 365 E3', B = 'Or a bigger plan';
const P = { dlp: 'check the text of chats', adapt: 'use adaptive scopes', cc: 'find offensive messages', irm: 'find risky insiders', audit: 'keep audit records for a year', thr: 'alert on a threshold', hunt: 'hunt through messages', risk: 'react to risky sign-ins', label: 'use the E5 label features', prem: 'use Teams Premium meetings' };
export const PLANS = {
  title: 'Does E3 do it?', sub: 'Everybody here has Microsoft 365 E3', needs: 'What the company wants', cap: 'Every user who benefits needs the license, not only the admin who switches the feature on.',
  none: 'You say that E3 is enough', half: 'that is half of it. This one needs two licenses together.', empty: 'E3 does not include it. Does it read messages, judge people, or decide by itself?', idle: 'Choose the smallest add-ons. Choose nothing if E3 is enough.', extra: 'The company would also pay to', smaller: 'A smaller add-on covers the list.', free: 'Included in E3', abilities: P,
  items: {
    p2: { t: 'Entra ID P2', g: A, can: ['risk'], is: 'It adds the risk of a sign-in or a user to Conditional Access.' },
    ipg: { t: 'E5 Information Protection & Governance', g: A, can: ['dlp', 'adapt'], is: 'It is about content: protect it, and keep it.' },
    ins: { t: 'E5 Insider Risk Management', g: A, can: ['irm', 'cc'], is: 'It is about people: what they do, and how they write.' },
    aud: { t: 'E5 eDiscovery & Audit', g: A, can: ['audit', 'thr'], is: 'It is about finding out later what happened.' },
    mdo: { t: 'Defender for Office 365 Plan 2', g: A, can: ['hunt', 'thr'], is: 'It is for the team that investigates attacks.' },
    prem: { t: 'Teams Premium', g: A, can: ['prem'], is: 'It adds meeting features. It brings no labels of its own.' },
    ps: { t: 'Purview Suite', g: B, can: ['dlp', 'adapt', 'irm', 'cc', 'audit', 'thr', 'label'], is: 'It holds all Purview features, but none of Defender or Entra.' },
    e5: { t: 'Microsoft 365 E5', g: B, can: ['dlp', 'adapt', 'irm', 'cc', 'audit', 'thr', 'label', 'hunt', 'risk'], is: 'It holds nearly everything, except Teams Premium.' },
  },
  goals: [
    { t: 'Card numbers', q: 'Customers\' <b>card numbers</b> must not spread through Teams.', need: [['Block them in shared files', []], ['Block them in the text of a chat', ['dlp']]], a: ['ipg'], ok: 'E3 checks the file, because it lies in SharePoint or OneDrive. Reading the message itself is the step up.' },
    { t: 'Basics', q: 'A list from the <b>works council</b>. Which add-ons does it need?', need: [['Keep all channel messages for 7 years', []], ['Require MFA for Teams', []], ['Label a team Confidential and block guests', []]], a: [], ok: 'All three are fixed rules for everybody or for a place. MFA and the team label use Entra ID P1, which is part of E3.' },
    { t: 'Risky sign-ins', q: 'People complain about MFA. It should only come up <b>when the sign-in looks risky</b>.', need: [['Ask for MFA when sign-in risk is high', ['risk']]], a: ['p2'], ok: 'P1 follows fixed conditions, such as a place or a device. P2 judges each sign-in.' },
    { t: 'Meeting labels', q: 'Finance wants a label that <b>forces the lobby and a watermark</b> in its Teams meetings.', need: [['Labels for meetings', ['label']], ['Label enforces the meeting settings', ['label', 'prem']]], a: ['ps', 'prem'], ok: 'It takes both: labels of the E5 class, and Teams Premium for the meeting. Either one alone is the usual wrong answer.' },
    { t: 'People', q: 'Human Resources wants to notice <b>insults in chats</b>, and people who <b>copy files before they leave</b>.', need: [['Review offensive messages', ['cc']], ['Find people who take data along', ['irm']]], a: ['ins'], ok: 'One add-on holds both. The first is communication compliance, the second insider risk management.' },
    { t: 'Investigate', q: 'The security team wants to be told when <b>50 files are shared outside within an hour</b>, and to search Teams messages for an attack.', need: [['Alert only from a threshold', ['thr']], ['Hunt through Teams messages', ['hunt']]], a: ['mdo'], ok: 'Plan 2 brings hunting, and it also unlocks thresholds in alert policies. E3 alone can only alert on every event.' },
  ],
};
export const rolepicker = el => picker(el, ROLES);
export const licpicker = el => picker(el, PLANS);
