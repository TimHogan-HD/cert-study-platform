// Lesson 2.2a: plan a channel. The reader picks the type and the people, and sees who gets in, why, and what comes with it.
import { board, seg } from './fig-1-4a.js';
const TEAM = 'Project Falcon', TYPE = { std: 'Standard', prv: 'Private', shr: 'Shared' };
// key: [name, who they are, in the team at the start, kind of account]
const WHO = { farid: ['Farid', 'member of the team', true, 'own'], lena: ['Lena', 'guest in the team', true, 'guest'], kira: ['Kira', 'colleague in Support Desk', false, 'own'], adele: ['Adele', 'works at Fabrikam', false, 'out'], desk: ['Support Desk', 'another team, with Kira'] };
// Can this person use the channel? [yes or no, the reason].
export function access(s, k) {
  const [, , member, kind] = WHO[k], inTeam = member || (k === 'kira' && s.join), picked = s.who.includes(k);
  if (s.type === 'std') return inTeam ? [true, 'Is in the team'] : [false, 'Is not in the team'];
  if (s.type === 'prv') return !picked ? [false, 'Was not added'] : inTeam ? [true, 'Is in the team, and was added'] : [false, kind === 'out' ? 'Has no account in the team' : 'Must join the team first'];
  if (kind === 'guest') return [false, picked ? 'Guest accounts are refused' : 'Was not added'];
  if (picked) return [true, kind === 'out' ? 'Comes with the Fabrikam account' : 'Was added'];
  return k === 'kira' && s.who.includes('desk') ? [true, 'Comes with the team Support Desk'] : [false, 'Was not added'];
}
const FACT = {
  std: [['Whose list counts', 'The list of the team'], ['Files', 'A folder in the team site'], ['Who runs it', 'Team owners'], ['Fixed for good', 'The type, and the team']],
  prv: [['Whose list counts', 'Its own, chosen from the team'], ['Files', 'A SharePoint site of its own'], ['Who runs it', 'Channel owner Ines'], ['Fixed for good', 'The type, and the team']],
  shr: [['Whose list counts', 'Its own, chosen from anywhere'], ['Files', 'A SharePoint site of its own'], ['Who runs it', 'Channel owner Ines'], ['Fixed for good', 'The type, and the team']],
};
const S = x => ({ type: 'std', mod: false, join: false, who: [], ...x });
// Who must be in and who must stay out. Returns the first person who is wrong.
const people = (s, want) => { for (const k of ['farid', 'lena', 'kira', 'adele']) { const [ok, r] = access(s, k); if (ok !== want.includes(k)) return want.includes(k) ? `${WHO[k][0]} cannot get in: ${r[0].toLowerCase()}${r.slice(1)}.` : `${WHO[k][0]} can read it, and should not.`; } return ''; };
const calm = s => (s.type === 'std' && s.mod ? 'The people are right. But now only moderators can start a post. Nobody asked for that.' : '');
const GOALS = [
  { t: 'Announcements', q: 'A channel for news about the launch. <b>Everybody in the team reads it, also Lena. Only the team owners start posts.</b>', s: S({}), a: { mod: true },
    test: s => (s.type !== 'std' ? 'Everybody in the team should read it. Which type does that without a list to keep?' : people(s, ['farid', 'lena']) || (!s.mod ? 'The right people read it. But all of them can start a post.' : '')), ok: 'Moderation works in standard channels only. Team owners are always moderators.' },
  { t: 'Budget', q: 'Ines prepares the budget with <b>Farid</b>, and with <b>Lena</b>, the auditor. The rest of the team must not read it.', s: S({}), a: { type: 'prv', who: ['farid', 'lena'] },
    test: s => (s.type === 'std' ? 'Farid and Lena get in, but so does everybody else in the team.' : s.type === 'shr' && s.who.includes('lena') ? 'Lena has a guest account. A shared channel refuses it.' : s.join ? 'Kira is in the team now, for nothing.' : people(s, ['farid', 'lena'])), ok: 'A subset of the team, with a guest who is already in it: that is what a private channel is for.' },
  { t: 'Support', q: 'The support staff must follow the launch. <b>Kira, and everybody who joins Support Desk later, should get in. They must not see the rest of Project Falcon.</b>', s: S({}), a: { type: 'shr', who: ['desk'] },
    test: s => (s.join ? 'Now Kira sees all standard channels of Project Falcon, with their files.' : s.type !== 'shr' ? `Kira cannot get in: ${access(s, 'kira')[1].toLowerCase()}. Which type takes people from outside the team?` : !s.who.includes('desk') ? 'Think of the person who joins Support Desk next month. Who will remember to add them?' : s.who.length > 1 ? 'You added more than the goal needs. Support Desk is enough.' : ''), ok: 'You share with the whole team. Its member list does the work, and it counts as one member.' },
  { t: 'Partner', q: '<b>Farid</b> and <b>Adele</b> from Fabrikam build the web shop. Adele should stay in the Teams of Fabrikam, <b>without a guest account</b>. Direct connect is open on both sides.', s: S({}), a: { type: 'shr', who: ['farid', 'adele'] },
    test: s => (s.join ? 'Kira has nothing to do with this work. Take Kira out of the team again.' : s.type !== 'shr' ? 'Adele has no account with you. Only one type takes people with their own account.' : s.who.includes('desk') ? 'Support Desk is not part of this work.' : people(s, ['farid', 'adele'])), ok: 'Adele is an external participant, not a guest. The channel shows up in the Teams of Fabrikam.' },
  { t: 'Mixed group', q: 'A confidential channel for <b>Lena</b> and <b>Kira</b>. Lena keeps the guest account. Ines accepts that Kira may see the rest of the team.', s: S({ type: 'shr', who: ['lena', 'kira'] }), a: { type: 'prv', join: true, who: ['lena', 'kira'] },
    test: s => (s.type === 'shr' ? 'A shared channel never takes Lena\'s guest account. What does the other type ask of Kira?' : s.type === 'std' ? 'Then Farid reads it too, and it is confidential.' : people(s, ['lena', 'kira'])), ok: 'A guest rules out shared. So it is private, and Kira has to join the team first.' },
];
export function channelplan(el) {
  board(el, { cls: 'l22a', title: 'Plan a channel in Project Falcon', hint: 'Ines, a team owner, creates it', idle: 'Choose the type and the people. Read who gets in, and why. Then check.', goals: GOALS,
    cap: 'Ines owns the team and creates the channel, so Ines is always in it. In real life, team owners do not see what is in a private or shared channel unless they were added.',
    html: `<div class="l22a-in"><div><h4>Type</h4>${seg('type', Object.entries(TYPE), 'Channel type')}<h4>Who may start a post</h4><div data-m>${seg('mod', [['false', 'Everybody'], ['true', 'Moderators only']], 'Channel moderation')}</div><h4>Is Kira a member of the team?</h4>${seg('join', [['false', 'No'], ['true', 'Yes, add Kira']], 'Kira joins the team')}</div>
<div><h4>Add to the private or shared channel</h4><div class="l22a-w">${Object.entries(WHO).map(([k, [n, w]]) => `<button data-tog="who=${k}"><b>${n}</b>${w}</button>`).join('')}</div></div></div>
<div class="l22a-r"><div><h4>Who gets in</h4><ul></ul></div><div><h4>What comes with it</h4><dl></dl></div></div>`,
    draw(s, root) {
      if (s.type !== 'std') s.mod = false; else s.who = [];
      if (s.type !== 'shr') s.who = s.who.filter(k => k !== 'desk');
      root.querySelectorAll('[data-m] button').forEach(b => { b.disabled = s.type !== 'std'; });
      root.querySelectorAll('.l22a-w button').forEach(b => { b.disabled = s.type === 'std' || (s.type === 'prv' && b.dataset.tog === 'who=desk'); });
      root.querySelector('.l22a-r ul').innerHTML = ['farid', 'lena', 'kira', 'adele'].map(k => { const [ok, r] = access(s, k); return `<li class="${ok ? 'ok' : ''}"><b>${WHO[k][0]}</b><span>${ok ? 'Gets in' : 'Stays out'}</span><small>${r}</small></li>`; }).join('');
      root.querySelector('.l22a-r dl').innerHTML = FACT[s.type].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    } });
}

/* ---------- three levels of settings, from wide to narrow ---------- */
const LEVEL = [
  ['Policy', 'For a person, in every team', 'Teams administrator', 'May Ben create private channels at all?', 'var(--d2)'],
  ['Team', 'For one team', 'Team owner, or an administrator', 'May members create channels in this team?', 'var(--d1)'],
  ['Channel', 'For one channel', 'Standard: team owner. Private and shared: channel owner', 'Who starts a post here?', 'var(--d3)'],
];
export function levels(el) {
  el.innerHTML = `<div class="fig l22a-l"><div class="bar"><b>Three levels, from wide to narrow</b><span class="hintx">Each can only narrow the one above</span></div><ol>${LEVEL.map(([n, f, w, q, c], i) => `<li style="--c:${c};--i:${i}"><h4>${n}</h4><p>${f}</p><dl><dt>Who sets it</dt><dd>${w}</dd><dt>A question it answers</dt><dd>${q}</dd></dl></li>`).join('')}</ol></div>`;
}
