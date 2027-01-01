// Lesson 1.4b: the gates a guest passes, from Entra to the site of one team. The reader finds the first closed one.
import { board } from './fig-1-4a.js';
const LEVEL = ['Anyone', 'New and existing guests', 'Existing guests', 'Only people in your organization'];
const INVITE = { everyone: 'Everybody may invite, even guests', members: 'Members and admins may invite', roles: 'Only admin roles may invite', none: 'Nobody may invite' };
// Each gate shows its settings, and says for one case if it lets the guest through: [open, why].
// case x: { who: member or admin (the inviter), dom, isNew: not in the directory yet, add: is somebody being added now, team, files }
export const GATES = [
  { n: 'Entra: external collaboration', set: c => [INVITE[c.who], c.deny.length ? `Blocked domains: ${c.deny.join(', ')}` : 'All domains allowed'],
    test: (c, x) => (!x.isNew ? [true, 'It only governs invitations, and this guest is already in the directory.'] : c.who === 'none' || (c.who === 'roles' && x.who !== 'admin') ? [false, 'The person who invites has no admin role, and only those may invite.'] : c.deny.includes(x.dom) ? [false, `${x.dom} is on the blocked list.`] : [true, `This person may invite, and ${x.dom} is not blocked.`]) },
  { n: 'Entra: cross-tenant access', set: c => [`B2B collaboration, inbound: ${c.inbound ? 'allowed' : 'blocked'}`], test: c => [c.inbound, 'Guests from every tenant may come in.'] },
  { n: 'Teams: guest access', set: c => [`Guest access: ${c.teams ? 'On' : 'Off'}`], test: c => (c.teams ? [true, 'The switch is on. If it were off, no guest could use any team.'] : [false, 'The switch is off, and it counts for every guest and every team.']) },
  { n: 'Microsoft 365: Groups', set: c => [`Owners may add outsiders: ${c.add ? 'yes' : 'no'}`, `Guests may open group content: ${c.open ? 'yes' : 'no'}`],
    test: (c, x) => (x.add && !c.add ? [false, 'Owners may not add people from outside to their groups.'] : !x.add && !c.open ? [false, 'Guests may not open the content of groups.'] : [true, 'Both boxes are ticked, so owners can add and guests can open.']) },
  { n: 'This team: label or group setting', set: (c, x) => [`${x.team}: ${c.label[x.team] ? 'label Internal, no guests' : 'no label, guests allowed'}`],
    test: (c, x) => (!x.add ? [true, 'It only stops guests who are added now. This one is in the team already.'] : c.label[x.team] ? [false, 'The label Internal refuses new guests in this team.'] : [true, 'The team has no label that keeps guests out.']) },
  { n: 'SharePoint: organization', set: c => [`Sharing: ${LEVEL[c.org]}`], test: (c, x) => (!x.files ? [true, 'The complaint is not about files.'] : c.org > 2 ? [false, 'External sharing is off for every site.'] : [true, `The level ${LEVEL[c.org]} includes guests who are in the directory.`]) },
  { n: 'SharePoint: this team\'s site', set: (c, x) => [`${x.team}: ${LEVEL[c.site[x.team] ?? 1]}`], test: (c, x) => (!x.files ? [true, 'The complaint is not about files.'] : (c.site[x.team] ?? 1) > 2 ? [false, 'The site of this team does not share with guests.'] : [true, 'The site lets guests in.']) },
];
const S = (x, c = {}) => ({ pick: -1, x, c: { who: 'everyone', deny: [], inbound: true, teams: true, add: true, open: true, label: { Finance: true }, org: 0, site: {}, ...c } });
export const first = ({ x, c }) => GATES.findIndex(g => !g.test(c, x)[0]);
const G = [
  { t: 'No invitation', q: 'Ines owns the team Project Falcon. She adds a designer from Fabrikam who was never here before, and gets an error. <b>Noor, a User Administrator, can invite the same person.</b>', s: S({ who: 'member', dom: 'fabrikam.com', isNew: true, add: true, team: 'Project Falcon' }, { who: 'roles', org: 2 }), ok: 'Ines is a normal member. Let members invite again, or give her the role Guest Inviter.' },
  { t: 'No files, anywhere', q: 'Pat is a guest in four teams and chats in all of them. <b>The files are closed in every team.</b>', s: S({ who: 'member', dom: 'fabrikam.com', team: 'Project Falcon', files: true }, { who: 'roles', org: 3 }), ok: 'All teams are affected, so it is the organization level. No site can be more open than that.' },
  { t: 'No files here', q: 'Lena opens files in the team Marketing. <b>In Project Falcon she can chat, but its files are closed.</b>', s: S({ who: 'member', dom: 'litware.com', team: 'Project Falcon', files: true }, { site: { 'Project Falcon': 3 } }), ok: 'One team only, and files only: that leaves the site of this team.' },
  { t: 'One team refuses', q: 'Ines added a Fabrikam employee to Project Falcon this morning. <b>Mona tries the same with Pat in the team Finance, and it is refused.</b> Mona owns that team.', s: S({ who: 'member', dom: 'fabrikam.com', add: true, team: 'Finance' }, { org: 1 }), ok: 'Everything for the whole organization works, as Ines shows. The label of Finance refuses new guests.' },
  { t: 'All guests gone', q: 'Since this morning, <b>no guest can open any team</b>. Their names are still in the member lists. Chats with partners by external access still work.', s: S({ who: 'member', dom: 'fabrikam.com', team: 'Project Falcon' }, { teams: false, deny: ['prizes.example'] }), ok: 'One switch for all guests. Their accounts stay, and turning it on brings everybody back.' },
  { t: 'Owners cannot add', q: '<b>No team owner can add a guest</b>, in any team. Ben, who owns no team, can still invite the same people in Entra.', s: S({ who: 'member', dom: 'litware.com', isNew: true, add: true, team: 'Project Falcon' }, { add: false }), ok: 'Invitations work, so Entra is open. What fails is the group owner, and that box is in the Microsoft 365 admin center.' },
];
for (const g of G) {
  g.a = { pick: first(g.s) };
  g.test = s => { const f = first(s); if (s.pick < 0) return 'Tap the gate where this case stops.'; if (s.pick === f) return ''; const [open, why] = GATES[s.pick].test(s.c, s.x); return open ? `${GATES[s.pick].n} is open here. ${why}` : `${GATES[s.pick].n} is closed too, but an earlier one stops it first.`; };
}
export function guestgates(el) {
  board(el, { cls: 'l14b', title: 'Which setting blocks the guest?', hint: 'Read the settings from the top', idle: 'Tap the first gate that stops this case. Then check.', goals: G,
    cap: 'A closed-looking setting is not always the reason. Ask of each gate: does it concern this person, this team, and this action?',
    html: `<ol class="l14b-g">${GATES.map((g, i) => `<li><button data-set="pick=${i}"><i>${i + 1}</i><span><b>${g.n}</b><small></small></span><em></em></button></li>`).join('')}</ol>`,
    draw(s, root, checked) {
      const f = first(s), found = checked && s.pick === f;
      root.querySelectorAll('li').forEach((li, i) => { li.querySelector('small').innerHTML = GATES[i].set(s.c, s.x).join('<br>'); li.className = !found ? '' : i < f ? 'ok' : i === f ? 'bad' : 'off'; li.querySelector('em').textContent = !found ? '' : i < f ? 'Open' : i === f ? 'Closed' : 'Not reached'; });
    } });
}
