// Lesson 1.3a: the life of a group and its team: creation, name, expiration, archive, deletion, access reviews, licenses.
// The people, groups and teams are those of the practice company in tenant.js, which the console runs on.
import { grouplife } from './fig-1-3a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t stk">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const TEMPLATE = '62375ab9-6b52-47ed-826b-58e47e0e304b';
const NEW = `New-MgBetaDirectorySetting -BodyParameter @{ templateId = "${TEMPLATE}" }`;
const LIFE = 'New-MgGroupLifecyclePolicy -GroupLifetimeInDays 365 -ManagedGroupTypes All -AlternateNotificationEmails teams-admins@contoso.com';
const LIMIT = `$setting = Get-MgBetaDirectorySetting | Where-Object DisplayName -eq "Group.Unified"
$group = (Get-MgGroup -Filter "displayName eq 'Group Creators'").Id
`;
const body = (...v) => `$params = @{
  values = @(
${v.map(([n, x]) => `    @{ name = "${n}"; value = ${x} }`).join('\n')}
  )
}
`, UPDATE = 'Update-MgBetaDirectorySetting -DirectorySettingId $setting.Id -BodyParameter $params';

const data = {
  start: {
    problem: 'Contoso has 900 teams. Two are called Payroll, half were not opened this year, and last week a team that people needed just vanished. <b>Which rules bring order, and where do you set them?</b>',
    idea: 'A team is a <b>Microsoft 365 group</b> with chat on top. Rules for birth, name, and end belong to the group. So you set most of them in Entra, not in Teams.',
    points: ['<b>Born:</b> who may create it, and what it is called', '<b>Used:</b> an active group renews itself', '<b>Ended:</b> archived, deleted, or expired', '<b>Restored:</b> only within 30 days'],
    know: ['Limit who can create teams, and explain why there is no switch for it', 'Predict a group name and a blocked word', 'Say on which day a group expires, who is warned, and until when you can restore it', 'Choose between archive, delete, expiration, retention, and an access review', 'Tell which of these needs a license, and for whom'],
  },
  recall: { id: '13a', items: [
    ['Why do you set rules for teams in Entra, and not in Teams?', 'Behind each team is a Microsoft 365 group. Outlook, Planner, and SharePoint make such groups too, so the rule must sit at the group.'],
    ['A group has not been used for a year. What happens, step by step?', ['Its lifetime ends:', 'No renewal about 35 days before', 'Mails 30, 15, and 1 day before', 'Deleted one day after the end', 'Can be restored for 30 days']],
    ['Why is an archived team not safe from deletion?', 'Archiving only makes it read-only. The lifetime runs on, and an archived team gets few visits that could renew it.'],
    ['Why do you restore the group, and not the SharePoint site?', 'The site holds only files. The group ties together team, channels, mailbox, plan, and site, and brings all of it back.'],
    ['When do you need an access review instead of expiration?', 'When the team is fine, but some people should not be in it any more. Expiration can only delete a whole group.'],
  ] },
  askOwner: {
    q: 'Creation is limited to the group Group Creators. Noor makes Omar an <b>owner</b> of that group, not a member. Omar still cannot create a team. Why?',
    o: [
      ['Owners need a Teams Administrator role', false, 'No role is needed to create a team. What does the setting look at?'],
      ['The right belongs to the members of the group', true, 'An owner manages the list, but is not on it. Add Omar as a member too. The same person can be both.'],
      ['Only the first person in the group gets the right', false, 'Everybody on the list gets it. Is Omar on it?'],
      ['It must be created in Outlook first', false, 'The limit covers every app that makes a group, Outlook too. So another app cannot help.'],
    ],
  },
  askExempt: {
    q: 'A Global Administrator makes a team named "Payroll" to test your new naming policy. It works, with no prefix. What is wrong?',
    o: [
      ['The policy needs 24 hours', false, 'Waiting would not change this result. Who is testing here?'],
      ['Blocked words must be in capital letters', false, 'Capital letters do not matter. And the prefix is missing too.'],
      ['The policy covers only teams made in Outlook', false, 'It covers Microsoft 365 groups in all apps. Think about the person instead.'],
      ['Nothing, because this role is exempt', true, 'Global Administrators and User Administrators skip both parts of the policy. Test with an ordinary user. A Teams Administrator is not exempt.'],
    ],
  },
  clock: {
    title: 'The last 35 days of a group nobody uses, and the 30 days after', rows: [
      ['Day 330', 'A last look for activity', 'With a lifetime of 365 days, Entra checks about 35 days before the end. One use of the group is enough to renew it.', 'var(--ac)'],
      ['Day 335', 'First mail', 'It goes to the owners. Teams also shows them a notice. They can renew.', 'var(--warn)'],
      ['Day 350', 'Second mail', '15 days are left. A visit to a channel still saves the group.', 'var(--warn)'],
      ['Day 364', 'Last mail', 'Microsoft never deletes a group before this mail is out.', 'var(--warn)'],
      ['Day 366', 'Deleted', 'One day after the expiration date. The team, mailbox, site, and plan go with the group.', 'var(--bad)'],
      ['Until day 396', 'You can still restore it', '30 days, and no setting makes this longer. Then it is gone for good.', 'var(--mut)'],
    ],
    end: 'Owners can renew in the team settings, with <b>Renew now</b>.',
  },
  vanished: {
    title: 'The archived team that vanished', q: 'Hugo needs a file from the archived team Summer Sale 2025, and the team is gone. Nobody deleted it by hand. This case is made up.',
    rows: [
      ['Hugo says: "But it was archived, so it was safe."', ['Archived means <b>read-only</b>', 'It does not stop the lifetime of the group'], 'Ask first <b>when</b> it was deleted. That decides if you can help.'],
      ['It is listed under <b>Deleted groups</b>, deleted 9 days ago.', ['Restore only the SharePoint site?', 'Then the file is back, but no team and no channels', 'The group holds it all together'], 'Restore the <b>group</b>. Everything is back within 24 hours.'],
      ['The policy says 365 days, for all groups.', ['Add a second policy for this team?', 'There can be only one'], 'Change the scope to <b>Selected</b> and leave this group out. Or have an owner renew it.'],
    ],
    end: 'find the day of deletion, restore the group, then repair the rule that removed it.',
  },
  askArchive: {
    q: 'A project team was archived yesterday. Members cannot post, but Farid still changes its Excel files. What was forgotten?',
    o: [
      ['The tick box that makes the site read-only', true, 'Archiving freezes the conversations. The files are in SharePoint, and stay open for editing unless you tick that box. Owners can edit them even then.'],
      ['Removing the members from the team', false, 'Then they could not read anything either. What should they still be able to do?'],
      ['A retention policy for the files', false, 'Retention keeps a copy. It does not stop anybody from editing.'],
      ['Waiting for the archive job to finish', false, 'The team is archived already, since nobody can post. Where are the files stored?'],
    ],
  },
  rescue: {
    title: 'The rescue desk', items: [
      { q: 'A team was deleted 12 days ago. Its files are needed today.', o: ['Restore the group', 'Restore the SharePoint site', 'Make a new team with that name'], a: 0, why: 'The group brings back team, site, mailbox, and plan together. A new team with the same name is not linked to the old content.' },
      { q: 'A team was deleted 41 days ago. A retention policy covered it.', o: ['Restore the group', 'Search for the content with eDiscovery', 'Restore it from Manage teams'], a: 1, why: 'After 30 days the team is gone. The retained content can still be found and exported.' },
      { q: 'You restored a team an hour ago. Its channels are missing.', o: ['Restore the group again', 'Ask an owner to add them', 'Wait up to 24 hours'], a: 2, why: 'The parts come back one after another. Deleting and restoring again only starts over.' },
      { q: 'One channel was deleted last week. The team is fine.', o: ['Restore it in the team settings', 'Restore the group', 'Restore the SharePoint site'], a: 0, why: 'A channel has its own 30 days. Open Manage team, Channels, Deleted, then Restore.' },
      { q: 'A distribution group was deleted yesterday by mistake.', o: ['Restore it in Entra', 'Create it again', 'Wait 24 hours'], a: 1, why: 'A distribution group is never kept. Only Microsoft 365 groups have the 30 days, and cloud security groups in preview.' },
      { q: 'A finished team is archived. The owner wants to post again.', o: ['Restore the deleted group', 'Create a new team', 'Restore in Manage teams'], a: 2, why: 'It was never deleted. For an archived team, the button Restore makes it active again.' },
    ],
  },
  askReview: {
    q: 'Project Falcon has guests from Fabrikam, and the project ended in spring. The team is used every day. Why does an expiration policy not remove the guests?',
    o: [
      ['Guests have to be removed by their own company', false, 'Your own tenant holds the guest accounts, so you can. What does expiration work on?'],
      ['The lifetime is too long', false, 'With a shorter one, an active group still renews itself. What would happen to a group that is not active?'],
      ['It acts on whole groups, and this one is active', true, 'Expiration deletes a group or leaves it alone. To ask about each person, you need an access review.'],
      ['Guests are renewed with every sign-in', false, 'A person is not renewed. Only the group is. So which tool looks at persons?'],
    ],
  },
  review: {
    title: 'New access review', fields: [
      { k: 'what', t: 'Review', o: [['all', 'All Microsoft 365 groups with guest users'], ['sel', 'Select Teams + groups']] },
      { k: 'who', t: 'Whom', o: [['guest', 'Guest users only'], ['every', 'All users']], when: { what: 'sel' } },
      { k: 'by', t: 'Reviewers', o: [['own', 'Group owners'], ['self', 'Users review themselves'], ['mgr', 'Managers of users'], ['pick', 'Chosen users or groups']] },
      { k: 'freq', t: 'How often', o: [['once', 'One time'], ['q', 'Quarterly'], ['y', 'Annually']] },
      { k: 'none', t: 'If reviewers do not respond', o: [['no', 'No change'], ['rem', 'Remove access'], ['app', 'Approve access'], ['rec', 'Take recommendations']] },
      { k: 'auto', t: 'Apply the results automatically', o: [['on', 'On'], ['off', 'Off']] },
    ],
    tasks: [
      { id: '13a-guests', t: 'Old guests', q: '80 teams have guests from finished projects. <b>Every three months</b>, the owners should confirm them. A guest nobody speaks for must <b>go, without work for you</b>.', want: { what: 'all', by: 'own', freq: 'q', none: 'rem', auto: 'on' }, why: { what: 'Picking 80 teams by hand misses every new one.', by: 'Who knows which guests a team still needs?', freq: 'The goal names a rhythm.', none: 'What happens to a guest when an owner never answers?', auto: 'Without this, somebody has to apply the results by hand.' }, note: 'This choice reviews guests only. It leaves out dynamic groups and role-assignable groups.' },
      { id: '13a-finance', t: 'One team', q: 'The auditors want proof, <b>once a year</b>, that every person in the team <b>Finance</b> still belongs there. Each person\'s <b>manager</b> decides. Before anybody is removed, <b>you want to read the results</b>.', want: { what: 'sel', who: 'every', by: 'mgr', freq: 'y', auto: 'off' }, why: { what: 'This is about a single team.', who: 'The auditors ask about staff too.', by: 'The request names who decides.', freq: 'The request names a rhythm.', auto: 'With this on, people are removed before you have read anything.' }, note: 'Now remember to apply the results. Until then, a denied person keeps the access.' },
    ],
    end: 'In the Entra admin center: <b>ID Governance &gt; Access Reviews &gt; New access review</b>.',
  },
  lic: {
    title: 'What does it take?', buckets: ['Nothing extra', 'Entra ID P1', 'More than P1'],
    items: [
      ['Archive 60 finished teams', 'Nothing extra', 'Archiving is part of Teams.'], ['Restore a deleted team', 'Nothing extra', 'So is restoring.'],
      ['Delete unused teams by themselves', 'Entra ID P1', 'That is an expiration policy.'], ['Put GRP_ in front of every group name', 'Entra ID P1', 'That is the naming policy.'], ['Let only 12 people create teams', 'Entra ID P1', 'Assigned to the 12, and to the administrator.'],
      ['Fill a team from the department field', 'Entra ID P1', 'That is dynamic membership.'], ['Confirm guests every quarter', 'More than P1', 'Access reviews need Entra ID Governance, Entra Suite, or P2 for some abilities.'], ['Give a supplier access for 60 days, with approval', 'More than P1', 'Access packages need P2.'],
    ],
  },
  limitScript: { title: 'Limit creation to one group', setup: NEW, out: true, q: `${LIMIT}${body(['EnableGroupCreation', '"false"'], ['GroupCreationAllowedGroupId', '$group'])}${UPDATE}
(Get-MgBetaDirectorySetting).Values | Select-Object -First 4` },
  shell: {
    title: 'Try it: rules for the life of a group', tasks: [
      { id: '13a-limit', t: 'Who creates', q: 'Only members of <b>Group Creators</b> may create groups. The settings object and the group are already in variables. Complete the body, and send it.', setup: NEW, s: `${LIMIT}$params = @{\n  values = @(\n    @{ name = "EnableGroupCreation"; value = "true" }\n  )\n}\n${UPDATE}`, a: `${LIMIT}${body(['EnableGroupCreation', '"false"'], ['GroupCreationAllowedGroupId', '$group'])}${UPDATE}`, hint: 'Two values are needed: creation off for everybody, and <code>GroupCreationAllowedGroupId</code> with <code>$group</code>.', note: 'Off for everybody, on for one group. With <code>false</code> and no group, only some admin roles could create.' },
      { id: '13a-name', t: 'Name rules', q: 'Set the pattern <b>GRP_[GroupName]_[Department]</b>, and block the words <b>Payroll</b>, <b>CEO</b>, and <b>HR</b>.', setup: NEW, s: `$setting = Get-MgBetaDirectorySetting\n$params = @{\n  values = @(\n    @{ name = "PrefixSuffixNamingRequirement"; value = "" }\n    @{ name = "CustomBlockedWordsList"; value = "" }\n  )\n}\n${UPDATE}`, a: `$setting = Get-MgBetaDirectorySetting\n${body(['PrefixSuffixNamingRequirement', '"GRP_[GroupName]_[Department]"'], ['CustomBlockedWordsList', '"Payroll,CEO,HR"'])}${UPDATE}`, hint: 'The words are one text, with commas between them: <code>"Payroll,CEO,HR"</code>.', note: 'The same object holds both rules, and the creation limit too.' },
      { id: '13a-life', t: 'Expiration', q: 'Make an expiration policy: <b>all</b> groups live for <b>180</b> days. Mails for groups with no owner go to <b>teams-admins@contoso.com</b>.', s: 'New-MgGroupLifecyclePolicy ', a: 'New-MgGroupLifecyclePolicy -GroupLifetimeInDays 180 -ManagedGroupTypes All -AlternateNotificationEmails teams-admins@contoso.com', hint: 'Three parameters: <code>-GroupLifetimeInDays</code>, <code>-ManagedGroupTypes</code> and <code>-AlternateNotificationEmails</code>.', note: 'One policy for the whole organization. A second one is refused.' },
      { id: '13a-change', t: 'Change it', q: '180 days is too short for the finance team, which is used once a year. Change the policy to <b>365</b> days.', setup: LIFE.replace('365', '180'), s: '$policy = Get-MgGroupLifecyclePolicy\n', a: '$policy = Get-MgGroupLifecyclePolicy\nUpdate-MgGroupLifecyclePolicy -GroupLifecyclePolicyId $policy.Id -GroupLifetimeInDays 365', hint: '<code>Update-MgGroupLifecyclePolicy</code> wants <code>-GroupLifecyclePolicyId $policy.Id</code>.', note: 'Entra now counts each group again, from the day it was created.' },
      { id: '13a-selected', t: 'Only some', q: 'From now on, only <b>chosen</b> groups expire. Start with <b>Summer Sale 2025</b>.', setup: LIFE, s: '$policy = Get-MgGroupLifecyclePolicy\n$group = (Get-MgGroup -Filter "displayName eq \'Summer Sale 2025\'").Id\n', a: '$policy = Get-MgGroupLifecyclePolicy\n$group = (Get-MgGroup -Filter "displayName eq \'Summer Sale 2025\'").Id\nUpdate-MgGroupLifecyclePolicy -GroupLifecyclePolicyId $policy.Id -ManagedGroupTypes Selected\nAdd-MgGroupToLifecyclePolicy -GroupLifecyclePolicyId $policy.Id -GroupId $group', hint: 'First change <code>-ManagedGroupTypes</code> to <code>Selected</code>. Then use <code>Add-MgGroupToLifecyclePolicy</code>.', note: 'The list can hold 500 groups. For more, use All.' },
      { id: '13a-renew', t: 'Renew', q: 'The owner of <b>Marketing</b> is on leave, and the group expires tomorrow. Renew it for them.', setup: LIFE, s: '$group = (Get-MgGroup -Filter "displayName eq \'Marketing\'").Id\n', a: '$group = (Get-MgGroup -Filter "displayName eq \'Marketing\'").Id\nInvoke-MgRenewGroup -GroupId $group', hint: 'The command starts with <code>Invoke-Mg</code> and ends with what it does: renew a group.', note: 'The button <b>Renew</b> under Manage teams does the same.' },
    ],
  },
};

const EGC = ['EnableGroupCreation', 'Allowed group', 'Who can create'], RULE = ['Rule', 'What to know'], ROLE = ['Role', 'Can still create in'], ACT = ['App', 'Renews the group'];
const END = ['', 'Archive', 'Delete', 'Expiration', 'Retention policy'], SYM = ['You see', 'Likely cause', 'Do this'], TOOL = ['Problem', 'Best tool', 'Why'];
const LICENSE = ['To do this', 'You need', 'For whom', 'Assign it?'], CH = ['Choice', 'Options'];

export default {
  id: '1-3a', minutes: 60, widgets: { grouplife },
  summary: 'Set the rules for the whole life of a team: who creates it, what it is called, when it expires, how it ends, and how you bring it back.',
  sections: [
    { id: 'birth', title: 'Birth: who creates it, and its name', covers: [1, 3], html: `
<p class="lede">By default, every user can create Microsoft 365 groups. Each new team is one, so teams multiply faster than anybody can sort them.</p>
<h3>Limit who can create</h3>
<ul><li><b>One group holds the right.</b> Need more than one? Put the others inside it.</li>
<li><b>Members count,</b> not owners.</li>
<li><b>All apps are covered:</b> Teams, Outlook, SharePoint, Planner, Viva Engage, Power BI (classic workspaces), Project for the web, and Roadmap.</li>
<li><b>No switch.</b> Neither the Teams admin center nor the Microsoft 365 admin center has one. You use Microsoft Graph PowerShell.</li>
<li><b>Wait 30 minutes or more</b> before you test, with an ordinary user.</li></ul>
${table(EGC, [['<b>True</b>, the default', 'Any', 'Everyone'], ['<b>False</b>', 'Set', 'Its members, and some admin roles'], ['<b>False</b>', 'Empty', 'Only some admin roles']])}
<div data-w="ask" data-d="askOwner"></div>
<details class="deep"><summary>Admin roles that can still create groups</summary><div>
${table(ROLE, [['Global Administrator', 'Microsoft 365 admin center, Planner, Exchange, SharePoint. Not in the Teams client'], ['Teams Administrator', 'Teams admin center, Entra'], ['Groups Administrator, Directory Writers', 'Entra'], ['Exchange Administrator', 'Exchange admin center, Entra'], ['SharePoint Administrator', 'SharePoint admin center, Entra'], ['User Administrator', 'Microsoft 365 admin center, Entra'], ['Partner Tier 1 and 2', 'Microsoft 365 and Exchange admin centers, Entra']])}
<ul class="dense"><li><b>Not the same:</b> the Entra setting for creating security groups, and Teams policies, do not limit teams.</li>
<li><b>Users can create Microsoft 365 groups in Azure portals, API or PowerShell</b> is a switch in Entra. It sets <code>EnableGroupCreation</code>, so No also stops new teams. It cannot name the group that still may.</li>
<li><b>Outside the group?</b> Those people can still be members and owners of teams that others create.</li>
<li><b>Fails only in Outlook?</b> Check the Outlook on the web mailbox policy.</li></ul></div></details>
<h3>Control the name</h3>
<p>A naming policy adds a fixed pattern. Ines from Marketing types <b>Launch</b>, and the pattern <code>GRP_[GroupName]_[Department]</code> makes <b>GRP_Launch_Marketing</b>.</p>
${table(RULE, [['<b>Pattern</b>', 'Prefix, then <code>[GroupName]</code> once, then suffix. Fixed text or user attributes'], ['<b>Attributes</b>', 'Department, Company, Office, StateOrProvince, CountryOrRegion, Title. From the person who <b>creates</b> the group'], ['<b>Length</b>', '63 characters, with the group name'], ['<b>Blocked words</b>', 'Up to 5,000. Whole words only, capitals do not matter'], ['<b>Applies to</b>', 'The name and the email alias, in all apps'], ['<b>Old groups</b>', 'Keep their names until somebody edits the name'], ['<b>Exempt</b>', 'Global Administrator and User Administrator']])}
<div class="callout trap"><b>Whole words</b> Blocking HR does not stop "HRTeam" or "Chris". Each form needs its own entry, and there are no wildcards.</div>
<div data-w="ask" data-d="askExempt"></div>
<h3>Where you do it</h3>
<ol><li>In the Entra admin center, open <b>Groups &gt; Naming policy</b>.</li>
<li><b>Blocked words:</b> <b>download</b> the current list, add your words, upload it. The upload replaces the old list.</li>
<li><b>Group naming policy:</b> add a prefix or suffix, then <b>Save</b>.</li></ol>
<details class="deep"><summary>Naming policy: roles and special cases</summary><div><ul class="dense">
<li><b>Who may set it:</b> Global Administrator, Groups Administrator, or Directory Writer.</li>
<li><b>Empty Department</b> in the user's profile gives an odd name, such as <code>GRP_Launch_</code>.</li>
<li><b>Other attributes</b>, such as <code>[PostalCode]</code>, are written as plain text. Custom attributes do not work.</li>
<li><b>Exchange has its own group naming policy.</b> If both exist, the one in Entra wins.</li>
<li><b>New-Team</b> then needs <code>-MailNickName</code>, and it must follow the policy.</li>
<li><b>Delete policy</b> removes the pattern and the blocked words together.</li></ul></div></details>` },
    { id: 'expire', title: 'Use it or lose it: expiration', covers: [2], html: `
<p class="lede">An expiration policy gives groups a lifetime. A used group renews itself. An unused one asks its owners, and is deleted if nobody answers.</p>
<div data-w="steps" data-d="clock"></div>
<ul><li><b>One policy</b> for the organization. It is <b>off</b> by default.</li>
<li><b>Lifetime:</b> 180 days, 365 days, or your own number, <b>30</b> at least.</li>
<li><b>Scope:</b> All, Selected (up to <b>500</b> groups), or None.</li>
<li><b>No owner?</b> The mails go to the address that you enter for such groups.</li>
<li><b>Already older than the lifetime</b> when you switch it on? Such a group gets <b>35 days</b>.</li></ul>
<h3>What counts as use</h3>
${table(ACT, [['<b>Teams</b>', 'Visit a channel'], ['<b>SharePoint</b>', 'View, edit, download, move, share, or upload a <b>file</b>. Opening a page does not count'], ['<b>Outlook</b>', 'Join, read or write a group message, or like one'], ['<b>Viva Engage</b>', 'View a post'], ['<b>Forms</b>', 'View, create, or edit a form, or answer one']])}
<div class="callout trap"><b>Archived teams expire too</b> Expiration does not archive. It deletes. Read-only teams get few visits, so they are the first to go.</div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>Set it:</b> Entra, <b>Groups &gt; All groups &gt; Expiration</b>. As Groups Administrator or User Administrator.</li>
<li><b>Renew by hand:</b> Teams admin center, <b>Teams &gt; Manage teams</b>. Filter by expiration date (next 7, 14, or 30 days), then <b>Renew</b>.</li></ul>
<details class="deep"><summary>Changes, retention, and holds</summary><div><ul class="dense">
<li>Change the lifetime, and Entra counts every group again from the day it was created.</li>
<li>Scope <b>None</b> stops expiration. It does not bring back groups that already expired.</li>
<li>A retention policy keeps the content in the background, even when the group is gone. A mailbox on legal hold is kept too.</li>
<li>Entra's audit log lists the groups that renewed themselves.</li></ul></div></details>` },
    { id: 'live', title: 'One life, all rules', covers: [1, 2, 3], html: `
<p class="lede">Now put the rules together. First watch somebody follow a group backwards, from the loss to the rule behind it.</p>
<div data-w="worked" data-d="vanished"></div>
<p><b>Your turn.</b> Read from the top to the bottom. Each rule decides what the next one gets to see.</p>
<div data-w="grouplife"></div>` },
    { id: 'end', title: 'The end: archive, delete, restore', covers: [4, 5], html: `
<p class="lede">Two questions decide how a team should end. Will anybody read it again? And must the law be able to?</p>
${table(END, [['<b>Readable in Teams</b>', 'Yes', 'No', 'No', 'Depends on the team'], ['<b>Undo</b>', 'Any time', '30 days', '30 days', 'Not needed'], ['<b>Counts toward a user\'s 1,000 teams</b>', 'Yes', 'No', 'No', 'Yes, while the team exists'], ['<b>Best for</b>', 'Finished, may be read later', 'Made by mistake', 'Dead teams nobody knows', 'Content the law says to keep']])}
<h3>Archive</h3>
<ul><li><b>Frozen:</b> posts, replies, reactions, and channel changes, in private channels too. Everybody can still read and search.</li>
<li><b>Not frozen:</b> members and roles, and also Planner, Forms, the group mailbox, Power BI, and Power Automate.</li>
<li><b>Files stay open</b> unless you tick <b>Make the SharePoint site read-only for team members</b>. Owners can edit even then.</li>
<li><b>Back again:</b> the button is <b>Restore</b>. It may take a moment, and the team may stay hidden in the user's list.</li></ul>
<div data-w="ask" data-d="askArchive"></div>
<h3>Where you do it</h3>
<ol><li>Open <b>Teams &gt; Manage teams</b> in the Teams admin center. You need the Teams Administrator role. Owners do it in Teams.</li>
<li>Tick one team, or many.</li>
<li>Select <b>Archive</b>, <b>Restore</b>, or <b>Delete</b>.</li></ol>
<div data-w="pscode" data-d="archiveScript"></div>
<h3>Restore a deleted group</h3>
<p>Deleting a team deletes its group, with mailbox, site, notebook, and plan. For 30 days, restoring the <b>group</b> brings all of it back.</p>
<div data-w="pick" data-d="rescue"></div>
${table(SYM, [['Not under Deleted groups', 'More than 30 days, or deleted for good', 'Look for retained content with eDiscovery'], ['Team or files are missing', 'Still coming back', 'Wait up to 24 hours'], ['Mail to the group bounces (<code>550 5.1.10</code>)', 'Too early', 'Wait at least 1 hour after the restore'], ['A dynamic group is empty', 'Its rule is still running', 'Wait up to another 24 hours'], ['A user cannot find it in Outlook', 'They were not an owner', 'An administrator restores it']])}
<details class="deep"><summary>Four places to restore, and who may</summary><div><ul class="dense">
<li><b>Entra:</b> Groups &gt; All groups &gt; <b>Deleted groups</b> &gt; Restore group.</li>
<li><b>Microsoft 365 admin center:</b> Groups &gt; <b>Deleted groups</b> &gt; Restore group.</li>
<li><b>Teams admin center:</b> Manage teams &gt; Actions &gt; <b>View deleted teams</b> &gt; Restore. It works through the group too.</li>
<li><b>Owners:</b> in Outlook on the web, Groups &gt; Deleted &gt; Restore. Only groups they own.</li>
<li><b>Any group:</b> Global, Groups, or Intune Administrator, and Partner Tier 2.</li>
<li><b>Any group except those with the Global Administrator role:</b> User Administrator and Partner Tier 1.</li></ul></div></details>
<details class="deep"><summary>What comes back, and what never left</summary><div><ul class="dense">
<li><b>Back:</b> members, addresses, shared inbox and calendar, site, OneNote, Planner, channels and tabs, Viva Engage content, classic Power BI workspace.</li>
<li><b>Never deleted with the group:</b> guest accounts in Entra, and Stream videos and Power Automate flows, which belong to a person.</li>
<li><b>Security groups:</b> cloud security groups can be restored too, in <b>preview</b>. Older material says never.</li>
<li><b>A single channel</b> can be archived, or restored for 30 days after deletion.</li>
<li><b>A single file</b> comes back from the recycle bin of the SharePoint site.</li>
<li><b>Gone at once:</b> <code>Remove-MgDirectoryDeletedItem</code> deletes a group for good. There is no undo.</li>
<li><b>A flow</b> that posts to an archived channel fails.</li></ul></div></details>` },
    { id: 'review', title: 'Access reviews: do these people still belong?', covers: [6], html: `
<p class="lede">All rules so far act on the whole group. An access review acts on its people. It asks a person: should they still have access?</p>
<div data-w="ask" data-d="askReview"></div>
${table(TOOL, [['Guests who never left', '<b>Access review</b>', 'Somebody confirms each one'], ['Teams nobody uses', '<b>Expiration policy</b>', 'Removes the group'], ['Members should always equal a department', '<b>Dynamic membership</b>', 'A rule adds and removes them'], ['Access on request, with approval and an end date', '<b>Access package</b> (entitlement management)', 'Controls the way in'], ['A team lost its owner', '<b>Ownerless group policy</b>', 'Asks active members to take over'], ['Content must be kept', '<b>Retention policy</b>', 'Acts on content, not on people']])}
<p>Use a review also when people changed jobs, when a group guards sensitive data, or when an auditor wants proof.</p>
<div data-w="form" data-d="review"></div>
<div class="callout trap"><b>A review can do nothing</b> If nobody answers and the setting is <b>No change</b>, everybody stays. If you do not apply the results, denied people stay too.</div>
<details class="deep"><summary>All choices, and the limits of a review</summary><div>
${table(CH, [['Whom', 'Guests only, or everyone. Only inactive users if you like, up to 730 days'], ['Reviewers', 'Owners, chosen people, the users themselves, or managers. Fallback reviewers step in when there is no owner or manager'], ['How often', 'Once, weekly, monthly, quarterly, twice a year, yearly'], ['Stages', 'Up to 3'], ['Denied guests', 'Leave the group. Or: sign-in is blocked for 30 days, then the account leaves the tenant'], ['Recommendation', 'Based on no sign-in for 30 days']])}
<ul class="dense"><li><b>Who sets it up:</b> Identity Governance Administrator or User Administrator. Group owners only if an administrator allows it.</li>
<li><b>Members are a snapshot</b> from the start of the review. A reminder goes out halfway.</li>
<li><b>Only direct members</b> can be removed. Not people from a nested group, and not from a dynamic group, where the rule decides.</li>
<li><b>Shared channels:</b> people from outside are included only if you select the team itself, in a review with one stage.</li></ul></div></details>` },
    { id: 'license', title: 'What needs a license', covers: [0], html: `
<p class="lede">Rules that Entra runs by itself need a paid Entra license. Things you do by hand are free.</p>
${table(LICENSE, [['<b>Create, archive, delete, restore</b>', 'Nothing beyond Teams', 'Nobody', 'No'], ['<b>Expiration policy</b>', 'Entra ID P1 or P2', 'Members of all groups it covers', 'No, own enough'], ['<b>Naming policy</b>', 'Entra ID P1, or Basic EDU', 'Each member of a Microsoft 365 group', 'No, own enough'], ['<b>Dynamic membership</b>', 'Entra ID P1, or Intune for Education', 'Each member of a dynamic group', 'No, own enough'], ['<b>Limit creation</b>', 'Entra ID P1, P2, or Basic EDU', 'The administrator, and the allowed creators', '<b>Yes</b>'], ['<b>Access reviews</b>', 'Entra ID Governance or Entra Suite. P2 for some abilities', 'See the plan', 'See the plan']])}
<ul><li><b>Own enough</b> means: you bought as many as you need. Nobody has to switch them on for each person.</li>
<li><b>Assigned</b> means: the person has it on their account.</li>
<li><b>Limiting creation</b> is the cheap one. People who only join teams need nothing.</li></ul>
<div data-w="sorter" data-d="lic"></div>
<details class="deep"><summary>More features, and where to look</summary><div><ul class="dense">
<li><b>Access packages:</b> Entra ID P2.</li>
<li><b>Ownerless group policy:</b> a plan such as Business Premium, E3, E5, F1, F3, G3, G5, A3, or A5, or Entra P1 or P2.</li>
<li><b>Sensitivity labels on teams:</b> at least one active Entra ID P1 in the organization.</li>
<li><b>Retention policies:</b> no Entra license, but Microsoft 365 or Office 365 E3 or above.</li>
<li><b>Custom policy packages:</b> Teams Premium.</li>
<li><b>What you own:</b> Microsoft 365 admin center, <b>Billing &gt; Licenses</b>.</li>
<li><b>Older material</b> says that access reviews just need P2.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [1, 2, 3], html: `
<p class="lede">Creation limits, names, and blocked words are values in one object, called <code>Group.Unified</code>. You read it, change a value, and send it back.</p>
<div data-w="pscode" data-d="limitScript"></div>
<ul class="dense"><li><b>Beta:</b> Microsoft's own scripts use <code>Get-MgBetaDirectorySetting</code>, from the module <code>Microsoft.Graph.Beta</code>.</li>
<li><b>No object yet?</b> Make it once with <code>New-MgBetaDirectorySetting</code>, from the template with that name.</li>
<li><b>Undo:</b> set <code>EnableGroupCreation</code> to <code>"true"</code>, and the group to <code>""</code>.</li>
<li><b>Sign in:</b> <code>Connect-MgGraph -Scopes "Directory.ReadWrite.All","Group.Read.All"</code>.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Check afterwards</b> Read <code>.Values</code> again after every update. The Graph reference asks for the whole set of values, but Microsoft's examples send only the changed ones.</div>
<details class="deep"><summary>Other values in the same object, and old commands</summary><div><ul class="dense">
<li><code>AllowToAddGuests</code> and <code>AllowGuestsToAccessGroups</code>: true by default.</li>
<li><code>AllowGuestsToBeGroupOwner</code>: false by default.</li>
<li><code>EnableMIPLabels</code>: false by default. It turns on sensitivity labels for groups.</li>
<li><code>UsageGuidelinesUrl</code> and <code>GuestUsageGuidelinesUrl</code>: a link to your rules.</li>
<li><code>ClassificationList</code>: old labels that are only text. <code>EnableMSStandardBlockedWords</code> is out of use.</li>
<li><code>NewUnifiedGroupWritebackDefault</code>: true by default. It writes new groups back to your own servers.</li>
<li>For one group only, use the template <code>Group.Unified.Guest</code>.</li>
<li><code>Remove-MgGroupLifecyclePolicy</code> switches expiration off.</li>
<li>Older material uses <code>Set-AzureADDirectorySetting</code>. That module is out of use since March 30, 2024.</li></ul></div></details>` },
  ],
  data: { ...data, archiveScript: { title: 'Many at once, from a list', q: 'Set-TeamArchivedState -GroupId $id -Archived $true -SetSpoSiteReadOnlyForMembers $true\n\n# every team in a file\nImport-Csv .\\finished.csv | ForEach-Object {\n  Set-TeamArchivedState -GroupId $_.GroupId -Archived $true\n}' } },
  traps: [
    'There is no switch for group creation in the Teams admin center. It is a value in Group.Unified, set with PowerShell.',
    'Only one group can hold the right to create, and only its members count, not its owners.',
    'Blocked words match whole words. Uploading a new list replaces the old one.',
    'Global Administrators and User Administrators are exempt from the naming policy, so they cannot test it.',
    'An archived team still expires, and still counts toward the 1,000 teams of a user.',
    'You restore the group, not only the site. After 30 days nothing brings it back.',
    'Expiration removes groups, not guests. An access review removes guests, not groups.',
    'Archiving needs no license. Limiting creation needs P1 assigned to the administrator and the creators.',
  ],
  cards: [
    ['Who can create Microsoft 365 groups by default?', 'Every user.'],
    ['Which two values limit group creation?', 'EnableGroupCreation set to false, and GroupCreationAllowedGroupId with the ID of one group.'],
    ['How many groups can hold the right to create?', 'One. Other groups can be nested inside it.'],
    ['How long do you wait before testing a creation limit?', '30 minutes or more.'],
    ['Who is exempt from the group naming policy?', 'Global Administrator and User Administrator.'],
    ['Whose department does [Department] in a naming policy use?', 'The person who creates the group.'],
    ['How many blocked words can you have, and how do they match?', '5,000. As whole words, in any case.'],
    ['What happens to old groups when you add a naming policy?', 'Nothing, until somebody edits the name.'],
    ['Where do you set the expiration policy?', 'Entra admin center, Groups, All groups, Expiration.'],
    ['What is the shortest group lifetime?', '30 days. The presets are 180 and 365.'],
    ['When do owners get mails about expiration?', '30, 15, and 1 day before.'],
    ['Who gets the mail when a group has no owner?', 'The address that you set in the expiration policy.'],
    ['When does an active group renew itself?', 'About 35 days before it would expire.'],
    ['Which use in Teams renews a group?', 'A visit to a channel.'],
    ['How many groups can the scope Selected hold?', '500'],
    ['How long can you restore a deleted Microsoft 365 group?', '30 days. This cannot be changed.'],
    ['How long can a restore take?', 'Up to 24 hours for all content.'],
    ['Do archived teams expire?', 'Yes.'],
    ['What stays editable in an archived team by default?', 'The files in SharePoint, unless you make the site read-only for members.'],
    ['What do you restore to get a deleted team back?', 'Its Microsoft 365 group.'],
    ['Which tool removes guests who are no longer needed?', 'An access review.'],
    ['What happens to denied users when results are not applied?', 'They keep their access.'],
    ['Which license do expiration and naming policies need?', 'Entra ID P1. You must own enough for the members, but not assign them.'],
    ['Who needs an assigned license when creation is limited?', 'The administrator who sets it, and the members of the allowed group.'],
    ['Who may set the expiration policy?', 'Groups Administrator or User Administrator.'],
    ['Which command renews a group by hand?', 'Invoke-MgRenewGroup'],
  ],
  quiz: [
    { q: 'Contoso wants only its team leads and its IT staff to create teams. Each has its own security group. What should you do?', o: ['Enter both group IDs in the setting', 'Put both groups into one, and allow that one', 'Make a Teams policy for each group', 'Give both groups the Groups Administrator role'], a: 1, why: 'The setting takes one group, and other groups can be nested in it. A Teams policy cannot limit who creates teams, and an admin role gives far more than needed.' },
    { q: 'You limit group creation with PowerShell. Ten minutes later, a user outside the allowed group still creates a team. What should you do first?', o: ['Wait at least 30 minutes and test again', 'Remove the license from the user', 'Run the script again as Global Administrator', 'Create a second settings object'], a: 0, why: 'The change needs 30 minutes or more. Running it again changes nothing, and there is one settings object for all groups.' },
    { q: 'You read this output. Who can create Microsoft 365 groups now?', x: 'Name                          Value\n----                          -----\nEnableGroupCreation           False\nGroupCreationAllowedGroupId', o: ['Every user with a Teams license', 'Only the owners of existing teams', 'Nobody, not even a Global Administrator', 'Only people with certain admin roles'], a: 3, why: 'Creation is off, and no group is allowed. Some admin roles, such as Teams Administrator, can still create groups in admin centers.' },
    { q: 'The word Payroll is blocked in the Entra naming policy. A user creates a team named "PayrollHelp". Why was this possible?', o: ['The user is an owner of another team', 'Teams checks the list only once a day', 'Blocked words match only whole words', 'The policy covers only groups from Outlook'], a: 2, why: 'No part of a word is searched, so "PayrollHelp" needs its own entry. The policy covers groups in all apps.' },
    { q: 'You upload a file with three new blocked words. The next day, users can again use words that were blocked for years. What happened?', o: ['The upload replaced the whole list', 'The list reached its limit of 500 words', 'Blocked words expire after 365 days', 'The naming policy was switched off'], a: 0, why: 'An upload takes the place of the old list. Download it first and add to it. The limit is 5,000, and entries do not expire.' },
    { q: 'Groups at Fabrikam expire after 180 days. One team is used only at the end of the year and must not be lost. Other unused teams must still go. What should you do?', o: ['Archive the team after each use', 'Add a second policy with 365 days for this team', 'Set the scope to Selected, without this team', 'Set the group lifetime to 30 days'], a: 2, why: 'Then only the chosen groups expire. Archived teams still expire, there is only one policy, and a shorter lifetime removes the team sooner.' },
    { q: 'A group has no owner. Expiration is on. Who receives the mails before the group expires?', o: ['Every member of the group', 'All Global Administrators', 'Nobody, so it never expires', 'The address set in the policy'], a: 3, why: 'You enter an address for groups with no owner. The group expires in any case, so read that mailbox.' },
    { q: 'A team in daily use has reached the last weeks of its lifetime. Its owner is on leave and answers no mail. What happens?', o: ['It is archived until the owner is back from leave', 'It renews by itself, because people use it', 'It is deleted one day after it expires', 'Its members are asked to vote on it'], a: 1, why: 'One channel visit is enough to renew it, about 35 days before the end. Expiration never archives a team.' },
    { q: 'A project ended. Auditors must be able to read its channels and files in Teams for two years, and nobody may change them. What should you do?', o: ['Delete the team, and use a retention policy', 'Set the group lifetime to 730 days', 'Remove every member except the auditors', 'Archive it, with a site that is read-only for members'], a: 3, why: 'Archiving keeps it readable in Teams, and the tick box covers the files. After a deletion, auditors could not browse it in Teams.' },
    { q: 'You must archive 60 class teams whose IDs are in a CSV file. Which command do you run for each line?', o: ['Set-Team', 'Remove-Team', 'Set-TeamArchivedState', 'Update-MgGroupLifecyclePolicy'], a: 2, why: 'Set-TeamArchivedState with -Archived $true archives a team, and with $false it makes it active again. Set-Team changes names and settings.' },
    { q: 'A team was deleted 20 days ago. Users need its channels, files, and plan. What should you do?', o: ['Restore the site in the SharePoint admin center', 'Restore the Microsoft 365 group in Entra', 'Create a team with the same name and owner', 'Export the content with eDiscovery'], a: 1, why: 'The group brings everything back, and 20 days is within the 30. The site alone would not bring back the team.' },
    { q: 'You restored a group 30 minutes ago. The team shows no channels, and mail to the group bounces. What should you do?', o: ['Wait, because the restore is still running', 'Delete the group and restore it once more', 'Add yourself as an owner of the group', 'Create the missing channels again'], a: 0, why: 'All content can take 24 hours, and mail at least one hour. Starting over only makes it longer.' },
    { q: 'Many active teams still have guests from old projects. Team owners should confirm each guest every quarter. What should you use?', o: ['An expiration policy', 'An access review', 'A retention policy', 'A naming policy'], a: 1, why: 'A review asks about each person and can repeat. Expiration works on the whole group, and these teams are active.' },
    { q: 'An access review is finished. Several guests were denied, but they can still open the team. Which two actions could fix this? (Choose two.)', o: ['Start the same review again', 'Apply the results of the review', 'Turn on automatic apply for the next reviews', 'Shorten the lifetime of the group', 'Set "No change" for missing answers'], a: [1, 2], why: 'Decisions have no effect until they are applied, by hand or automatically. A new review would end the same way.' },
    { q: 'A supplier needs access to one team for 60 days, after a manager approves the request. What should you use?', o: ['An access review every 60 days', 'A group lifetime of 60 days', 'A dynamic membership rule', 'An access package'], a: 3, why: 'Entitlement management controls the way in: request, approval, end date. A review only looks at people who are already inside.' },
    { q: 'Only 12 project managers will be allowed to create teams. The company has 900 users, and nobody has Entra ID P1. Who needs it?', o: ['All 900 users', 'Only the administrator', 'The 12 managers and the administrator', 'Everybody who is a member of any team'], a: 2, why: 'Limiting creation needs assigned licenses for the creators and for the administrator who sets it. People who only join teams need none.' },
    { q: 'A company without any Entra ID P1 wants to keep its finished teams, read-only. What must it buy?', o: ['Nothing', 'Entra ID P1 for the owners', 'Entra ID P2 for all members', 'Teams Premium for the owners'], a: 0, why: 'Archiving is part of Teams. P1 is needed for rules that Entra runs by itself, such as expiration and naming.' },
    { q: 'A team has been archived for a year. A manager asks what archiving did to it. Which statement is true?', o: ['Its lifetime is paused', 'It no longer counts for its members', 'Its members cannot be changed', 'It can still expire'], a: 3, why: 'Archiving freezes conversations, not the clock. Archived teams also count toward the limit of 1,000, and members can be changed.' },
  ],
};
