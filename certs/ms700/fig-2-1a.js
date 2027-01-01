// Lesson 2.1a: what a new team is made from, and what comes along. And one team, made with four tools.
import { board, seg } from './fig-1-4a.js';

/* ---------- pick the start, and watch what comes along ---------- */
// What Contoso has in each goal. files, mail, posts: what would be lost with a wrong start.
const HAVE = [
  { name: 'Works Council', kind: 'Microsoft 365 group, no team yet', people: 'Kira, Farid, Ben', files: 'Six years of minutes', posts: 'A group mailbox', group: true, site: true },
  { name: 'Shop Handbook', kind: 'Classic SharePoint team site, without a group', people: 'Permissions on the site', files: '300 pages and pictures', posts: 'Nothing', site: 'classic' },
  { name: 'Summer Sale 2025', kind: 'Team', people: 'Hugo, Ines, Ana', files: 'Last year\'s posters', posts: 'A year of posts', team: true, group: 'has', site: 'has' },
  { name: 'Shop Pilot', kind: 'Team, set up just right', people: 'The staff of the first shop', files: 'Its own rotas', posts: 'Three months of posts', team: true, group: 'has', site: 'has' },
  { name: 'Contoso News', kind: 'SharePoint communication site', people: 'Everybody can read it', files: 'News pages', posts: 'Nothing', site: 'comm' },
];
const PARTS = [['channels', 'Channels'], ['tabs', 'Tabs'], ['settings', 'Settings'], ['apps', 'Apps'], ['members', 'Members']];
const WAYS = [['scratch', 'From scratch'], ['group', 'From a group'], ['site', 'Add Teams to the site'], ['team', 'From another team'], ['template', 'From a template']];
const NOTE = { scratch: 'You type a name, and add people yourself.', group: 'You must own the group. It keeps its name, privacy, and label.', template: 'Your own template can be made from an existing team.' };
const TILES = ['Group', 'People', 'Files', 'Messages', 'Channels', 'Tabs', 'Apps', 'Settings'];
const WORD = { keep: 'Comes along', fresh: 'New', lost: 'Stays behind', none: 'Nothing' };
// The outcome: { no: why it cannot work } or { t: [[kind, text] for each tile] }
export function outcome(s) {
  const h = HAVE[s.g], bare = [['fresh', 'Only General'], ['fresh', 'The usual ones'], ['fresh', 'The usual ones'], ['fresh', 'The defaults']], left = [['lost', h.files], h.posts === 'Nothing' ? ['none', 'There were none'] : ['lost', h.posts]];
  if (s.way === 'scratch') return { t: [['fresh', 'A new group'], ['fresh', 'You add them'], ...left, ...bare] };
  if (s.way === 'template') return { t: [['fresh', 'A new group'], ['fresh', 'You add them'], ...left, ['keep', 'From the template'], ['keep', 'From the template'], ['keep', 'From the template'], ['keep', 'From the template']] };
  if (s.way === 'team') {
    if (!h.team) return { no: 'There is no team here that you could copy.' };
    const p = k => s.parts.includes(k), part = (k, yes, no) => (p(k) ? ['keep', yes] : ['fresh', no]);
    return { t: [['fresh', 'A new group'], part('members', h.people, 'You add them'), ['lost', h.files], ['lost', h.posts], part('channels', 'Standard channels, empty', 'Only General'), part('tabs', 'To be set up again', 'The usual ones'), part('apps', 'Installed', 'The usual ones'), part('settings', 'As in the old team', 'The defaults')] };
  }
  const same = { t: [['keep', 'The same group'], ['keep', h.people], ['keep', h.files], ['keep', 'The group mailbox'], ...bare] };
  if (s.way === 'group') return h.group === 'has' ? { no: 'This group already has a team, and a group can have only one.' } : h.group ? same : { no: 'No Microsoft 365 group belongs to this site.' };
  if (h.site === 'has') return { no: 'This site already belongs to a team.' };
  if (h.site === 'comm') return { no: s.prep ? 'A communication site cannot be connected to a group. So no team can use it.' : 'A communication site has no group, and a team needs one.' };
  if (h.site === 'classic') return s.prep ? { t: [['fresh', 'Made for this site'], ['fresh', 'You add them to the group'], ['keep', h.files], ['none', 'There were none'], ...bare] } : { no: 'A classic site has no group yet, and a team needs one.' };
  return s.prep ? { no: 'This site already has its group. There is nothing to connect.' } : same;
}
const ALL = PARTS.map(p => p[0]), S = (g, way = 'scratch') => ({ g, way, prep: false, parts: [...ALL] });
const GOALS = [
  { t: 'Years of files', q: 'The works council wants a team. Its Microsoft 365 group has a mailbox and six years of files. <b>Give them a team that starts with all of it.</b>', s: S(0), a: { way: 'group' },
    test: s => { const r = outcome(s); return r.no || (r.t[0][0] === 'keep' ? '' : 'You made a <b>second</b> group. Where are the six years of files now?'); }, ok: 'No second group is made. The team is added to the group that is there, so members, files, and mailbox stay.' },
  { t: 'A classic site', q: 'The Shop Handbook lives on an old SharePoint site that has no group. <b>Make a team whose files are this site.</b>', s: S(1), a: { way: 'site', prep: true },
    test: s => { const r = outcome(s); return r.no ? `${r.no} ${s.way === 'site' ? 'What does the site need first?' : ''}` : r.t[2][0] === 'keep' ? '' : 'The team works, but the handbook stays outside. Which start uses this site?'; }, ok: 'Two steps: connect the site to a new Microsoft 365 group, then add Teams. Content and permissions stay.' },
  { t: 'Same again', q: 'Summer Sale 2026 needs the channels, tabs, apps, and settings of last year, but <b>other people</b>. It happens once a year.', s: S(2), a: { way: 'team', parts: ['channels', 'tabs', 'settings', 'apps'] },
    test: s => { const r = outcome(s); if (r.no) return r.no; if (s.way === 'template') return 'That works, but you would first build a template for one single team. There is a shorter way.'; if (s.way !== 'team') return 'Hugo would have to build every channel again.'; if (s.parts.includes('members')) return 'The people of last year come along too.'; const m = PARTS.find(p => !s.parts.includes(p[0]) && p[0] !== 'members'); return m ? `${m[1]} should come from last year as well.` : ''; }, ok: 'A copy is right for one team, made once. Files and posts never come along. Each copied tab must be set up again.' },
  { t: 'Forty shops', q: 'The team Shop Pilot is just right. From Monday, <b>forty shop managers each make their own team</b>, and all must start with the same channels, tabs, and apps.', s: S(3, 'team'), a: { way: 'template' },
    test: s => { const r = outcome(s); if (r.no) return r.no; return s.way === 'template' ? '' : s.way === 'team' ? 'To copy a team, you must be in it. Do you want forty managers in Shop Pilot?' : 'Forty people would build the same channels by hand, each in their own way.'; }, ok: 'Make a template from Shop Pilot, once. Every manager then finds it under <b>New team</b>, without being a member of the pilot.' },
  { t: 'The news site', q: 'The editors of the communication site Contoso News want a team to plan articles. A colleague tried to add Teams to the site. <b>Find a start that works.</b>', s: S(4, 'site'), a: { way: 'scratch' },
    test: s => { const r = outcome(s); return r.no || (s.way === 'scratch' ? '' : 'A template would work too. But the editors asked for no special channels. Take the simplest start.'); }, ok: 'The site stays as it is. Make a new team, and add the news site as a tab.' },
];
export function teamstart(el) {
  board(el, { cls: 'l21a', title: 'Choose how to create the team', hint: 'Five cases', idle: 'Choose a start, and watch what comes along. Then check.', goals: GOALS,
    cap: 'Private and shared channels are not in a template. A copy leaves out shared channels.',
    html: `<div class="l21a-h dstk">${HAVE.map((h, i) => `<div data-h="${i}"><h4>There is: ${h.name}</h4><dl><dt>What it is</dt><dd>${h.kind}</dd><dt>People</dt><dd>${h.people}</dd><dt>Files</dt><dd>${h.files}</dd><dt>Messages</dt><dd>${h.posts}</dd></dl></div>`).join('')}</div>
<div class="l21a-w"><h4>Start the new team</h4>${seg('way', WAYS, 'Start the new team')}<div class="dstk">${WAYS.map(([k]) => `<div data-o="${k}">${k === 'team' ? `<b>Copy these parts</b><div class="l21a-p">${PARTS.map(([v, t]) => `<button data-tog="parts=${v}">${t}</button>`).join('')}</div>` : k === 'site' ? `<b>First connect the site to a new Microsoft 365 group?</b>${seg('prep', [['false', 'No'], ['true', 'Yes']], 'Connect the site first')}` : `<p>${NOTE[k]}</p>`}</div>`).join('')}</div></div>
<div class="l21a-r"></div>`,
    draw(s, root) {
      root.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('on', +x.dataset.h === s.g)); root.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x.dataset.o === s.way));
      const r = outcome(s);
      root.querySelector('.l21a-r').innerHTML = `<h4>${r.no ? 'This does not work' : 'In the new team'}</h4><p>${r.no || (r.t[0][0] === 'keep' ? 'The group stays, and gets a team.' : 'A new group is made, with a new mailbox' + (r.t[2][0] === 'keep' ? '. The site is the old one.' : ' and a new site.'))}</p><ul>${TILES.map((n, i) => { const [k, t] = r.no ? ['none', 'No team, nothing changes'] : r.t[i]; return `<li class="${k}"><small>${n}</small><b>${r.no ? 'Nothing' : WORD[k]}</b><span>${t}</span></li>`; }).join('')}</ul>`;
    } });
}

/* ---------- the same team, made with four tools ---------- */
const TOOLS = [
  ['Teams admin center', 'An admin makes <b>one</b> team for others', '<ol><li>Teams, Manage teams, <b>Add</b></li><li>Name, description</li><li>Owner: Ana</li><li>Privacy, label</li><li>Apply</li></ol>'],
  ['Teams app', 'A user makes <b>their own</b> team', '<ol><li>New items (+), <b>New team</b></li><li>Name, description</li><li>Private or public</li><li>Name of the first channel</li><li>Create, add people</li></ol>'],
  ['Teams PowerShell', 'An admin makes <b>many</b> teams', '<pre>$t = New-Team `\n  -DisplayName "Shop Harbor" `\n  -Visibility Private\nAdd-TeamUser `\n  -GroupId $t.GroupId `\n  -User ana.lima@contoso.com `\n  -Role Owner</pre>'],
  ['Microsoft Graph', 'An <b>app</b> makes teams, with nobody watching', '<pre>POST /teams\n{\n  "template@odata.bind": "...",\n  "displayName": "Shop Harbor",\n  "members": [ Ana, owner ]\n}\n202 Accepted: ask again later</pre>'],
];
export function fourtools(el) {
  el.innerHTML = `<div class="fig l21a-f"><div class="bar"><b>Create a team with four tools</b><span class="hintx">The team Shop Harbor, with Ana as its owner</span></div><div class="l21a-t">${TOOLS.map(([n, w, how]) => `<div><h4>${n}</h4><p>${w}</p>${how}</div>`).join('')}</div><div class="l21a-e"><b>Always the same result</b><span>One Microsoft 365 group, with a team, a mailbox, and a SharePoint site. The site is made in the background, so files can take a little longer.</span></div></div>`;
}
