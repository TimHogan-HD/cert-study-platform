// Lesson 2.1b: repair a team at the right place, and predict who is in which frontline team.
import { board, seg } from './fig-1-4a.js';

/* ---------- five places, one team ---------- */
const BASE = { place: 'team', ana: true, ben: 'member', carla: true, type: 'assigned', rule: 'retail', dept: 'Retail', label: 'none', privacy: 'Private', del: true, priv: true, drop: true, mail: true, all: true, sales: 'none', ask: false };
const NAME = { ben: 'the role of Ben', carla: 'Carla\'s membership', type: 'the membership type', rule: 'the rule', dept: 'Carla\'s department', label: 'the label', privacy: 'the privacy', del: 'the permission to delete channels', priv: 'the permission for private channels in this team', drop: 'Dropbox', mail: 'email to channels', all: 'the policy for everybody', sales: 'the policy for sales associates', ask: 'the ownerless policy' };
const LOCK = { conf: 'Private' }, privacy = s => LOCK[s.label] || s.privacy;
export const people = s => (s.type === 'assigned' ? ['Ben', ...(s.carla ? ['Carla'] : [])] : s.rule === 'all' ? ['Everybody at Contoso'] : ['Ben', ...(s.dept === 'Retail' ? ['Carla'] : [])]);
const VIEW = [
  ['Owner', s => [s.ana && 'Ana', s.ben === 'owner' && 'Ben'].filter(Boolean).join(', ') || 'Nobody'],
  ['Members', s => people(s).filter(n => n !== 'Ben' || s.ben !== 'owner').join(', ') || 'Nobody'],
  ['Who can join', s => (privacy(s) === 'Public' ? 'Every colleague' : 'Only with an owner\'s yes')],
  ['New guests', s => (s.label === 'conf' ? 'Blocked by the label' : 'Can be invited')],
  ['Members delete channels here', s => (s.del ? 'Yes' : 'No')],
  ['Ben makes private channels', s => (!s.all && s.sales === 'none') || s.sales === 'no' ? 'No, in no team' : s.priv ? 'Yes' : 'Not in this team'],
  ['A manager makes private channels', s => (!s.all ? 'No, in no team' : s.priv ? 'Yes' : 'Not in this team')],
  ['Dropbox beside the files', s => (s.drop ? 'Offered in all teams' : 'In no team')],
];
const YN = [['true', 'Yes'], ['false', 'No']], OO = [['true', 'On'], ['false', 'Off']];
const PLACES = [
  ['team', 'Manage teams', 'Teams admin center. This one team.', [['ben', 'Role of Ben', [['member', 'Member'], ['owner', 'Owner']]], ['carla', 'Carla is a member', YN], ['label', 'Sensitivity', [['none', 'None'], ['gen', 'General'], ['conf', 'Confidential']]], ['privacy', 'Privacy', [['Private', 'Private'], ['Public', 'Public']]], ['del', 'Members can delete channels', YN], ['priv', 'Members can add private channels', YN]]],
  ['settings', 'Teams settings', 'Teams admin center. Everybody, always.', [['drop', 'Files: Dropbox', OO], ['mail', 'Email to a channel address', OO]]],
  ['policies', 'Teams policies', 'Teams admin center. The people you choose, in every team.', [['all', 'Global: create private channels', OO], ['sales', 'Assigned to the sales associates', [['none', 'No policy'], ['no', 'No private channels']]]]],
  ['entra', 'Entra', 'Entra admin center. The group and its people.', [['type', 'Membership type', [['assigned', 'Assigned'], ['dynamic', 'Dynamic']]], ['rule', 'Rule', [['retail', 'Department is Retail'], ['all', 'All employees']]], ['dept', 'Department of Carla', [['Retail', 'Retail'], ['Logistics', 'Logistics']]]]],
  ['m365', 'Microsoft 365', 'Microsoft 365 admin center. Groups of the organization.', [['ask', 'No owner? Ask active members by email', OO]]],
];
const T = (x, a, first) => { // start, answer, and the hint for a wrong or missing change
  const s = { ...BASE, ...x };
  return { s, a, test: v => { const h = first(v); if (h) return h; const more = Object.keys(NAME).find(k => v[k] !== (k in a ? a[k] : s[k])); return more ? `The goal is reached, but you also changed ${NAME[more]}. Put it back.` : ''; } };
};
const GOALS = [
  { t: 'Nobody owns it', q: 'Ana left Contoso, and the team has no owner. New colleagues wait outside. <b>Somebody must be able to let them in today.</b> Ben is willing.', ...T({ ana: false }, { ben: 'owner', place: 'team' }, s => (s.ben === 'owner' ? '' : s.ask ? 'This sends mails once a week, and hopes for a yes. You know somebody who is willing today.' : 'The team still has no owner.')), ok: 'An administrator can change a role without being in the team. Now find a second owner, so that this does not happen again.' },
  { t: 'Privacy is locked', q: 'Every colleague should be able to <b>join by themselves</b>. The owner cannot change the privacy. Contoso wants <b>a label on every team</b>.', ...T({ label: 'conf' }, { label: 'gen', privacy: 'Public', place: 'team' }, s => (s.label === 'none' ? 'Now the team has no label, and Contoso wants one on every team.' : s.label === 'conf' ? 'What holds the privacy at Private?' : s.privacy !== 'Public' ? 'The lock is gone, but the old privacy stayed. Finish the job.' : '')), ok: 'The label <b>Confidential</b> locks Private. <b>General</b> leaves the choice open. After a change of label, the old privacy stays until you change it.' },
  { t: 'One is missing', q: 'Carla moved from Logistics to Retail, but she is not in the team. The owner finds no button to add her. <b>Bring her in, for good.</b>', ...T({ type: 'dynamic', dept: 'Logistics', carla: false }, { dept: 'Retail', place: 'entra' }, s => (s.type === 'assigned' ? 'Now nobody follows the department any more. The next move goes wrong again.' : s.rule === 'all' ? 'Carla is in, and so is everybody else. Is the rule wrong, or the data?' : s.dept !== 'Retail' ? 'In a dynamic team, a rule decides. What does it see when it looks at Carla?' : '')), ok: 'The rule was fine, the data was old. The team follows within minutes, or up to 2 hours.' },
  { t: 'Only this team', q: 'Members of <b>this team</b> must not delete channels any more. In other teams, they still may.', ...T({}, { del: false, place: 'team' }, s => (s.del ? 'Which place knows only this one team?' : '')), ok: 'This is a setting of the team. The owner could change it too.' },
  { t: 'No Dropbox', q: 'Contoso stores files only in Microsoft 365. <b>Nobody should be offered Dropbox</b> in any team.', ...T({}, { drop: false, place: 'settings' }, s => (s.drop ? 'It is for everybody, without exception. Which place has no names in it?' : '')), ok: 'Teams settings are switches for the whole organization. "Off for the sales team only" is not possible here.' },
  { t: 'Some people', q: 'Sales associates such as Ben must not create private channels, <b>in any team</b>. Managers still need them.', ...T({}, { sales: 'no', place: 'policies' }, s => (!s.all ? 'Now the managers cannot create them either.' : s.sales !== 'no' ? (!s.priv ? 'This stops everybody in <b>one</b> team. Ben can go on in all others.' : 'It is about certain people, wherever they are.') : '')), ok: 'A policy follows the person into every team. The other people keep Global.' },
];
export function teamfix(el) {
  board(el, { cls: 'l21b', title: 'Repair the team Store Opening', hint: 'Five places, six problems', idle: 'Open a place, change something, and watch the team. Then check.', goals: GOALS,
    cap: 'The places are shortened. A mark in the list shows what is different from the start.',
    html: `<div class="l21b-p">${seg('place', PLACES.map(p => [p[0], p[1]]), 'Where do you go?')}<div class="dstk">${PLACES.map(([k, , w, rows]) => `<div data-o="${k}"><p>${w}</p>${rows.map(([p, t, o]) => `<div class="l21b-row"><span>${t}</span>${seg(p, o, t)}</div>`).join('')}</div>`).join('')}</div></div><div class="l21b-v"><h4>The team now</h4><dl></dl></div>`,
    draw(s, root) {
      root.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x.dataset.o === s.place));
      const off = { privacy: !!LOCK[s.label], carla: s.type === 'dynamic', rule: s.type !== 'dynamic' };
      for (const [k, v] of Object.entries(off)) root.querySelectorAll(`[data-set^="${k}="]`).forEach(b => { b.disabled = v; });
      const first = GOALS.find(g => g.t === el.querySelector('[data-i].on span')?.textContent)?.s || s;
      root.querySelector('dl').innerHTML = VIEW.map(([t, f]) => `<div class="${f(s) === f(first) ? '' : 'new'}"><dt>${t}</dt><dd>${f(s)}</dd></div>`).join('');
    } });
}

/* ---------- frontline teams: who is where after this day? ---------- */
const WHO = { ben: ['Ben', 'worker'], carla: ['Carla', 'worker'], ana: ['Ana', 'manager'], omar: ['Omar', 'manager'] }, SHOPS = ['Harbor', 'Airport'];
const D = (ben, carla, ana, omar) => ({ ben, carla, ana, omar }), H = ['Harbor'], A = ['Airport'], B = ['Harbor', 'Airport'];
const DAYS = [
  { t: 'First deploy', q: 'You deploy a team for each shop. Entra knows the shop of three people. Carla\'s field is <b>empty</b>. Who gets into which team?', e: ['Harbor', 'empty', 'Harbor', 'Airport'], s: D([], [], [], []), a: D(H, [], H, A), no: { carla: 'Nobody told Teams where Carla works. Can it guess?' }, ok: 'The location in Entra makes the teams. An empty field means no team. So clean the data first.' },
  { t: 'A worker moves', q: 'Carla was added to Harbor in the meantime. Today <b>Ben moves to the Airport shop</b>, and HR changes his location in Entra.', e: ['Airport', 'Harbor', 'Harbor', 'Airport'], s: D(H, H, H, A), a: D(A, H, H, A), no: { ben: 'Ben is a worker, and nobody touched his teams by hand. So the data in Entra decides alone.' }, ok: 'A worker follows the location: out of the old team, into the new one.' },
  { t: 'Taken out by hand', q: 'Ana <b>removes Carla</b> from the Harbor team by hand. The next night, Entra is read again. Carla\'s location is still Harbor.', e: ['Airport', 'Harbor', 'Harbor', 'Airport'], s: D(A, H, H, A), a: D(A, [], H, A), no: { carla: 'A manager made a decision. Who wins here: the manager, or the data?' }, ok: 'Changes by hand win over Entra. If Carla should come back, a manager must add her.' },
  { t: 'Helping out', q: 'Ana added Carla again last week. Now <b>Omar adds Carla</b> to his Airport team, since she helps there. Her location stays Harbor.', e: ['Airport', 'Harbor', 'Harbor', 'Airport'], s: D(A, H, H, A), a: D(A, B, H, A), no: { carla: 'She still belongs to one shop, and a manager let her into the other.' }, ok: 'This is why these teams are called flexible. In an ordinary dynamic team, nobody could add her by hand.' },
  { t: 'A manager moves', q: '<b>Ana becomes manager of the Airport shop.</b> HR changes her location in Entra.', e: ['Airport', 'Harbor', 'Airport', 'Airport'], s: D(A, B, H, A), a: D(A, B, B, A), no: { ana: 'Ana is an owner. Would Teams take the owner away from the old shop?' }, ok: 'An owner gets the new team and also keeps the old one. Remove her from Harbor by hand, once it has another owner.' },
];
export function shopteams(el) {
  board(el, { cls: 'l21b-s', title: 'Who is in which team tonight?', hint: 'Five days with flexible teams', idle: 'You see the teams from this morning. Change them to the state of tonight, then check.', cap: 'The location is a field in Entra, for example City. Each value becomes one team.',
    goals: DAYS.map((d, i) => ({ t: d.t, q: d.q, s: { ...d.s, day: i }, a: d.a, ok: d.ok, test: s => { const bad = Object.keys(WHO).filter(k => [...s[k]].sort().join() !== [...d.a[k]].sort().join()); const k = bad.find(x => d.no[x]) || bad[0]; return k ? d.no[k] || `Look at ${WHO[k][0]} again. ${d.e[Object.keys(WHO).indexOf(k)]} is the location in Entra.` : ''; } })),
    html: `<table class="t"><thead><tr><th>Person</th><th>Location in Entra</th>${SHOPS.map(x => `<th>Team ${x}</th>`).join('')}</tr></thead><tbody>${Object.entries(WHO).map(([k, [n, j]]) => `<tr><td><b>${n}</b><small>${j}</small></td><td data-e="${k}"></td>${SHOPS.map(x => `<td><button data-tog="${k}=${x}" aria-label="${n} in team ${x}"></button></td>`).join('')}</tr>`).join('')}</tbody></table>`,
    draw(s, root) {
      Object.keys(WHO).forEach((k, i) => { const v = DAYS[s.day].e[i], was = s.day && DAYS[s.day - 1].e[i] !== v; root.querySelector(`[data-e=${k}]`).innerHTML = was ? `<b>${v}</b>` : v; });
      root.querySelectorAll('[data-tog]').forEach(b => { const [k, x] = b.dataset.tog.split('='); b.textContent = s[k].includes(x) ? (WHO[k][1] === 'manager' ? 'Owner' : 'Member') : 'Not in'; });
    } });
}
