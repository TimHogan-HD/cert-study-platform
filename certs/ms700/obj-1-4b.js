// Lesson 1.4b: guest access. The gates in four admin centers, the exception for one team, and removing guests again.
// Second of three lessons about outsiders, after external access (1.4a) and before shared channels (1.4c).
import { outways } from './fig-1-4a.js';
import { guestgates } from './fig-1-4b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || /<code/.test(rows) ? ' stk' : ''}">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const PAT = 'pat_fabrikam.com#EXT#@contoso.onmicrosoft.com', LENA = 'lena_litware.com#EXT#@contoso.onmicrosoft.com';

const data = {
  start: {
    problem: 'Chatting with Pat is no longer enough. Pat must work in the team Project Falcon, with its files. Ines adds Pat, and Teams says no. <b>Settings in four admin centers could be the reason. Which one is it?</b>',
    idea: 'A guest passes a row of gates, and <b>each gate can only say no</b>. So the strictest one wins, and opening one gate never opens another.',
    points: ['<b>Get in:</b> Entra, then Teams, then Microsoft 365 Groups', '<b>Get into this team:</b> its label or group setting', '<b>Get to the files:</b> SharePoint'],
    know: ['Find the closed gate from a complaint', 'Decide who may invite guests, and what guests may see', 'Keep guests out of one team and allow them in the others', 'Remove a guest from a team, or from the whole organization'],
  },
  example: {
    title: 'Invitations to Litware fail', q: 'Hugo adds two new people from Litware to the team Marketing. Both fail. This case is made up.',
    rows: [
      ['Hugo added somebody from Fabrikam an hour ago.', ['Is guest access off?', 'Then Fabrikam would fail too', 'Same team, same Hugo: only the company differs'], 'Look for a setting that knows domains.'],
      ['Lena, also from Litware, still works in Project Falcon.', 'She is in the directory already. So something stops <b>new</b> invitations, not all of Litware.', 'Go to the gate for invitations: Entra.'],
      ['In <b>External collaboration settings</b>, litware.com is on the blocked list.', 'This list only counts when somebody is invited. That fits both facts.', 'Ask who blocked it, then remove the domain.'],
    ],
    end: 'ask who can still do it. Another company, another team, or a guest from before: each one rules out gates.',
  },
  askStrict: {
    q: 'The Microsoft 365 admin center lets group owners add guests. In Entra, only admin roles may invite. An owner invites somebody new. What happens?',
    o: [
      ['It works, because the owner setting is more specific', false, 'That would let one gate open another. Can a gate do more than say no?'],
      ['It works, but the guest cannot open files', false, 'Files come at the end of the row. Does this person get that far?'],
      ['It fails, because Entra stands above the other settings', true, 'Entra decides on every invitation, wherever it starts. The box for owners only matters after that.'],
      ['The owner is asked to choose one of the settings', false, 'Nobody asks. Each gate checks in its turn. Which comes first?'],
    ],
  },
  askBlock: {
    q: 'You put a company on the blocked domains in Entra today. Next week, its three guests still work in your teams. Why?',
    o: [
      ['The list only stops new invitations', true, 'The three have accepted already, so they pass this gate no more. To end their access, remove them.'],
      ['The change needs more than a week', false, 'Waiting would not help. At which moment is the list checked?'],
      ['Team owners can overrule the list', false, 'No owner can open a gate in Entra. Think about when these three came in.'],
      ['The list only counts for SharePoint', false, 'SharePoint has a list of its own. What does this one control?'],
    ],
  },
  askLabel: {
    q: 'You give the team Finance a label that does not allow guests. Two guests are members already. What happens to them?',
    o: [
      ['Teams removes them within 24 hours', false, 'A label needs time to arrive. But which moment does it control?'],
      ['They stay, until somebody removes them', true, 'Like the invitation list, the label is checked when a guest is added. Apply the label and remove the two.'],
      ['They can chat, but the files are closed', false, 'The label can also close the site, but only if you set that too. The question is about membership.'],
      ['They become normal members', false, 'A label never changes what kind of account someone has.'],
    ],
  },
  askGone: {
    q: 'A contractor from Fabrikam finishes today. The guest is in eight teams and has links to some files. What do you do?',
    o: [
      ['Remove the guest from the eight teams', false, 'Then the account still exists. What about the files that were shared by link?'],
      ['Turn off guest access in Teams', false, 'Who else would lose access?'],
      ['Block the domain fabrikam.com in Entra', false, 'That stops new invitations. Is this guest invited again?'],
      ['Delete the guest account in Entra', true, 'One step ends every team and every shared file. For 30 days you can restore the account with its groups.'],
    ],
  },
  recall: { id: '14b', items: [
    ['A guest can chat but not open files. Where do you look, and in which order?', ['In SharePoint, because the guest is already inside Teams:', 'All teams affected: the organization level', 'One team affected: the site of this team']],
    ['Why does an existing guest pass a blocked domain?', 'The list is only checked when somebody is invited. Guests who accepted before are not touched.'],
    ['How do you keep guests out of just one team?', 'Apply a sensitivity label without external user access, and remove the guests who are already there. Without labels, use the group setting AllowToAddGuests.'],
    ['Why is removing a guest from a team often not enough?', 'The account stays in the directory, with its other teams and shared files. Only deleting it ends everything.'],
    ['Who can invite when only admin roles may invite guests?', 'People with an admin role such as User Administrator, and people with the role Guest Inviter.'],
  ] },
  entra: {
    title: 'External collaboration settings', fields: [
      { k: 'inv', t: 'Guest invite settings', o: [['all', 'Anyone, including guests'], ['mem', 'Members and admin roles'], ['role', 'Only admin roles'], ['none', 'No one']] },
      { k: 'see', t: 'Guest user access', o: [['same', 'Same access as members'], ['lim', 'Limited access'], ['own', 'Only their own directory objects']] },
      { k: 'dom', t: 'Collaboration restrictions', o: [['any', 'Allow any domain'], ['deny', 'Deny the listed domains'], ['allow', 'Allow only the listed domains']] },
      { k: 'role', t: 'Extra role for project leads', o: [['no', 'None'], ['inv', 'Guest Inviter'], ['user', 'User Administrator']] },
    ],
    tasks: [
      { id: '14b-leads', t: 'Project leads', q: 'Six project leads should invite guests. <b>Nobody else without an admin role may do it.</b> Give the leads as few rights as possible.', start: { inv: 'all', see: 'lim', dom: 'any', role: 'no' }, want: { inv: 'role', see: 'lim', dom: 'any', role: 'inv' }, why: { inv: 'Could an ordinary member still invite with this choice? And could the leads?', see: 'This is about who invites, not about what guests see. Leave the default.', dom: 'Nobody asked for a limit on companies.', role: 'The leads need a role that can invite, and nothing more than that.' }, note: 'Guest Inviter works with "Only admin roles". It would not help with "No one".' },
      { id: '14b-rival', t: 'Rival suppliers', q: 'Guests from two rival suppliers work in different teams. <b>They must not see other users or groups in the directory.</b>', start: { inv: 'mem', see: 'lim', dom: 'any', role: 'no' }, want: { inv: 'mem', see: 'own', dom: 'any', role: 'no' }, why: { inv: 'Inviting is fine as it is.', see: 'With this choice, a guest still sees more than their own profile.', dom: 'Both suppliers are welcome.', role: 'Nobody needs a role for this.' }, note: 'The most closed of the three. The default still shows the members of groups that are not hidden.' },
      { id: '14b-known', t: 'Known partners', q: 'Members invite guests, and that is good. <b>Guests must not invite anybody.</b> And only Fabrikam and Litware may be invited.', start: { inv: 'all', see: 'lim', dom: 'any', role: 'no' }, want: { inv: 'mem', see: 'lim', dom: 'allow', role: 'no' }, why: { inv: 'Can guests still invite, or have you stopped the members too?', see: 'What guests see is not the question here.', dom: 'Two companies are welcome, all others are not. Which kind of list says that?', role: 'Members can invite without a role.' }, note: 'By default, guests can invite other guests. Many companies change that first.' },
    ],
    end: 'The page is <b>Entra ID &gt; External Identities &gt; External collaboration settings</b> in the Entra admin center.',
  },
  symptoms: { title: 'Which admin center?', pairs: [
    ['Invitations fail for one company', 'Entra: collaboration restrictions'],
    ['Only administrators can invite guests', 'Entra: guest invite settings'],
    ['Guests may not use video', 'Teams: guest access, Meeting'],
    ['No owner can add a guest to a team', 'Microsoft 365: Org settings, Groups'],
    ['Files are closed in all teams', 'SharePoint: Policies, Sharing'],
    ['Files are closed in one team', 'SharePoint: Active sites'],
    ['A guest sees an MFA or device message', 'Entra: Conditional Access and trust'],
  ] },
  shell: {
    title: 'Try it: guests with PowerShell', tasks: [
      { id: '14b-list', t: 'Who is here?', q: 'List all <b>guest accounts</b> in the directory, with their names and email addresses.', s: 'Get-MgUser ', a: 'Get-MgUser -Filter "userType eq \'Guest\'" -All | Select-Object DisplayName, Mail, Id', need: ['DisplayName', 'Mail'], hint: 'Every account has a <code>userType</code>, Member or Guest. Filter on it: <code>-Filter "userType eq \'Guest\'"</code>.', note: 'Their sign-in names have the form name_company#EXT#@yourtenant. Commands want that form.' },
      { id: '14b-inv', t: 'Who may invite', q: 'Only admin roles and Guest Inviters may invite from now on.', s: 'Update-MgPolicyAuthorizationPolicy ', a: 'Update-MgPolicyAuthorizationPolicy -AllowInvitesFrom adminsAndGuestInviters', hint: 'The parameter is <code>-AllowInvitesFrom</code>, and the value names both groups: <code>adminsAndGuestInviters</code>.', note: 'The Microsoft 365 admin center has a switch for the same setting: Let users add new guests.' },
      { id: '14b-now', t: 'No instant meetings', q: 'Guests must not start instant meetings in channels. Everything else stays as it is.', s: 'Set-CsTeamsGuestMeetingConfiguration ', a: 'Set-CsTeamsGuestMeetingConfiguration -Identity Global -AllowMeetNow $false', hint: 'The setting is called <code>AllowMeetNow</code>. It wants <code>$false</code>.', note: 'This is not a policy. It counts for all guests at once.' },
      { id: '14b-fin', t: 'Not in Finance', q: 'Contoso has no sensitivity labels yet. <b>Stop new guests in the group Finance</b> with a group setting.', s: '$template = (Get-MgBetaDirectorySettingTemplate | Where-Object { $_.DisplayName -eq "Group.Unified.Guest" }).Id\n$group = (Get-MgBetaGroup -Filter "DisplayName eq \'Finance\'").Id\n$body = @{ templateId = $template; values = @(@{ name = "AllowToAddGuests"; value = "true" }) }\n', a: '$template = (Get-MgBetaDirectorySettingTemplate | Where-Object { $_.DisplayName -eq "Group.Unified.Guest" }).Id\n$group = (Get-MgBetaGroup -Filter "DisplayName eq \'Finance\'").Id\n$body = @{ templateId = $template; values = @(@{ name = "AllowToAddGuests"; value = "false" }) }\nNew-MgBetaGroupSetting -GroupId $group -BodyParameter $body', hint: 'Two things are missing: the value must be <code>"false"</code>, and <code>New-MgBetaGroupSetting</code> must send the body to the group.', note: 'If a group has the setting already, change it with Update-MgBetaGroupSetting and its -DirectorySettingId.' },
      { id: '14b-team', t: 'Leave one team', q: 'Pat no longer works on the web shop, but still on other things. <b>Remove Pat from the team Project Falcon only.</b>', s: '$team = (Get-Team -DisplayName "Project Falcon").GroupId\n', a: `$team = (Get-Team -DisplayName "Project Falcon").GroupId\nRemove-TeamUser -GroupId $team -User "${PAT}"`, hint: `<code>Remove-TeamUser</code> wants <code>-GroupId</code> and <code>-User</code>. The user is <code>${PAT}</code>.`, note: 'The command answers at once. In the Teams app it can take up to an hour.' },
      { id: '14b-gone', t: 'Leave for good', q: 'Litware is no longer a partner. <b>Delete Lena\'s guest account</b>, so that every access ends.', s: '', a: `Remove-MgUser -UserId "${LENA}"`, hint: `<code>Remove-MgUser</code> wants <code>-UserId</code>: the object ID, or the sign-in name <code>${LENA}</code>.`, note: 'The account can be restored for 30 days, with its groups.' },
    ],
  },
};
const INV = ['Choice', 'Who can invite', 'In Graph'], SEE = ['Choice', 'What guests see of your directory'], GATE = ['Admin center', 'Setting', 'Default', 'If it is closed'], ONE = ['', 'Sensitivity label', 'Group setting AllowToAddGuests'], REM = ['Action', 'This team', 'Other teams', 'Shared files', 'Undo'], XT = ['', 'External collaboration', 'Cross-tenant access'], TG = ['Area', 'Setting', 'Default'];

export default {
  id: '1-4b', minutes: 60, widgets: { outways: outways(1), guestgates },
  summary: 'Set up guest access in four admin centers and find the one setting that stops a guest. You can also close a single team, and remove guests completely.',
  sections: [
    { id: 'guest', title: 'What a guest is', covers: [1], html: `
<p class="lede">In lesson 1.4a, Pat stayed outside and you talked. Now Pat gets a <b>visitor badge</b>: an account in your directory, of the type Guest.</p>
<div data-w="outways"></div>
<p>Pat signs in with the usual Fabrikam account, or with Gmail, and then switches to Contoso in Teams. The Entra name for this is <b>B2B collaboration</b>.</p>
${table(['Guests can', 'Guests can never'], [['Chat, post in channels, and call over the internet', 'Create or own a team, find public teams, or add other outsiders'], ['Work on channel files', 'Use OneDrive, or share a file in a chat'], ['Join meetings', 'Schedule meetings, or see schedules'], ['Create channels, if the owner allows it', 'Add tabs, bots, or connectors. Have a phone number or voicemail']])}
<ul><li><b>In a team first:</b> a guest must be in at least one team before the guest features work.</li>
<li><b>Patience:</b> after you add a guest, access can take up to 12 hours.</li>
<li><b>Address:</b> invite people with a work or school account by their UPN, which can differ from their email.</li></ul>
<details class="deep"><summary>Smaller facts about guests</summary><div><ul class="dense">
<li>Add a guest straight to the Microsoft 365 group, and it works. But no invitation email is sent.</li>
<li>Guests cannot search inside files, and cannot make or get calls by external access.</li>
<li>At sign-in, guests now land on the page of their <b>own</b> organization first. This is complete since the end of 2025.</li></ul></div></details>` },
    { id: 'gates', title: 'The row of gates', covers: [1], html: `
<p class="lede">Learn this row once. Almost every exam question about guests describes a complaint and asks for the gate.</p>
${table(GATE, [['<b>1. Entra</b>', 'External collaboration: who invites, which domains', 'Everybody, any domain', 'New invitations fail'], ['<b>2. Entra</b>', 'Cross-tenant access: B2B collaboration, inbound', 'Allowed', 'People of that tenant are blocked'], ['<b>3. Teams</b>', 'Guest access', 'On', 'No guest can use any team'], ['<b>4. Microsoft 365</b>', 'Groups: owners add outsiders, guests open content', 'Both on', 'Owners cannot add, or guests open nothing'], ['<b>5. Purview or Entra</b>', 'The team\'s label, or its group setting', 'Guests allowed', 'This team refuses new guests'], ['<b>6. SharePoint</b>', 'Sharing for the organization', 'Anyone', 'Files closed in every team'], ['<b>7. SharePoint</b>', 'Sharing for the site of the team', 'New and existing guests', 'Files closed in this team']])}
<p>The numbers are a teaching order. Microsoft states the rules behind it:</p>
<ul><li><b>Entra stands above</b> the sharing settings of Microsoft 365.</li>
<li><b>The Teams switch</b> must be on, or the other guest settings do not matter.</li>
<li><b>A site</b> is never more open than the SharePoint organization level.</li></ul>
<div data-w="ask" data-d="askStrict"></div>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Six complaints. Some settings look strict but do not matter for the person in question.</p>
<div data-w="guestgates"></div>
<h3>Set it up in this order</h3>
<ol><li><b>Entra admin center:</b> External collaboration settings allow the invitation.</li>
<li><b>Teams admin center:</b> <b>Users &gt; Guest access</b>, On. Newer menu: <b>External collaboration &gt; B2B Guest Access</b>.</li>
<li><b>Microsoft 365 admin center:</b> <b>Settings &gt; Org settings &gt; Microsoft 365 Groups</b>, tick both guest boxes.</li>
<li><b>SharePoint admin center:</b> <b>Policies &gt; Sharing</b>, at least New and existing guests.</li>
<li>Create the team, and check its site under <b>Active sites</b>.</li>
<li><b>The owner adds the guest</b> in Teams: <b>Add member</b>, type the address, edit the name.</li></ol>
<div data-w="matcher" data-d="symptoms"></div>
<div class="callout note"><b>After all gates</b> Conditional Access can still stop a guest at sign-in, for example without MFA. That looks like a sign-in message, not like a missing team.</div>` },
    { id: 'entra', title: 'Gate 1: who may invite', covers: [0], html: `
<p class="lede">Entra keeps your directory, so it has the first word: who may bring in outsiders, from where, and how much they see.</p>
${table(INV, [['<b>Anyone,</b> including guests and non-admins. The default', 'Everybody. Guests too, through Entra', '<code>everyone</code>'], ['<b>Member users</b> and specific admin roles', 'Your people, but not guests', '<code>adminsGuestInvitersAndAllMembers</code>'], ['<b>Only specific admin roles</b>', 'User Administrator, Guest Inviter', '<code>adminsAndGuestInviters</code>'], ['<b>No one</b>', 'Nobody, not even administrators', '<code>none</code>']])}
<p>The role <b>Guest Inviter</b> can invite guests and nothing else. It is the answer when a few people without admin work must invite.</p>
${table(SEE, [['<b>Same access as members</b>', 'Everything a member can read'], ['<b>Limited access.</b> The default', 'Members of groups that are not hidden, but no list of all users'], ['<b>Only their own directory objects</b>', 'Their own profile. No groups, no other users']])}
<div data-w="form" data-d="entra"></div>
<h3>Which companies</h3>
<ul><li><b>Collaboration restrictions:</b> any domain (default), deny the listed, or allow only the listed.</li>
<li><b>One list</b> for the tenant, up to 25 KB, or about 1,600 domains.</li>
<li><b>Pending invitations</b> to a domain that you block now will fail.</li></ul>
<div data-w="ask" data-d="askBlock"></div>
<details class="deep"><summary>Two pages in Entra that look alike</summary><div>${table(XT, [['<b>Controls</b>', 'Who invites, domains, what guests see', 'Which tenants, users, and apps'], ['<b>Direction</b>', 'Guests coming in', 'In and out'], ['<b>Gmail and other addresses</b>', 'Yes', 'No, only Entra tenants'], ['<b>Shared channels</b>', 'No', 'Yes, lesson 1.4c'], ['<b>Trust MFA and devices</b>', 'No', 'Yes'], ['<b>Smallest role</b>', 'External Identity Provider Administrator', 'Security Administrator']])}<p>Both are checked when somebody is invited. Both must allow it.</p></div></details>
<details class="deep"><summary>Leaving, roles, and the twin switch</summary><div><ul class="dense">
<li><b>External user leave settings:</b> guests can remove themselves, by default. You can change it only after you add privacy information to the tenant.</li>
<li><b>Role:</b> Global Administrator can do all of this. For the domain list, one page names only this role.</li>
<li><b>Twin switch:</b> <b>Let users add new guests to the organization</b> changes the same setting. Microsoft 365 admin center, <b>Org settings &gt; Security &amp; privacy &gt; Sharing</b>.</li>
<li>These settings do not affect sharing with guests who are already in the directory.</li></ul></div></details>` },
    { id: 'teams', title: 'Gate 3: what guests may do in Teams', covers: [1], html: `
<p class="lede">The Teams page has one main switch and a list of small ones. They are <b>not policies</b>: they count for every guest in the same way.</p>
${table(TG, [['<b>All</b>', 'Guest access', 'On'], ['<b>Calling</b>', 'Make private calls', 'On'], ['<b>Meeting</b>', 'Video conferencing', 'On'], ['<b>Meeting</b>', 'Screen sharing', 'Entire screen. Or Single application, Not enabled'], ['<b>Meeting</b>', 'Meet now in channels', 'On'], ['<b>Messaging</b>', 'Edit and delete messages, delete chat, chat', 'On'], ['<b>Messaging</b>', 'Giphy, with a content rating', 'On, Moderate'], ['<b>Messaging</b>', 'Memes, stickers, immersive reader', 'On']])}
<ul><li><b>Turn it off,</b> and guests lose access. They stay listed in the teams, and can still be mentioned.</li>
<li><b>Turn it on again,</b> and everything returns. Allow up to 24 hours before you search for another fault.</li></ul>
<div class="callout trap"><b>Not the meeting policy</b> A meeting policy is for your own people. To stop guests from starting meetings, use the guest setting <b>Meet now in channels</b>.</div>
<details class="deep"><summary>Chat with somebody who does not use Teams</summary><div><ul class="dense">
<li>Your user starts a chat with any email address. Teams makes a guest account in that moment. The feature page still calls this a preview.</li>
<li>You control it for each user in the messaging policy: <code>UseB2BInvitesToAddExternalUsers</code>. An external access policy does not stop it.</li>
<li>It respects the invite settings and the domain list in Entra. The outsider cannot start such a chat.</li></ul></div></details>
<details class="deep"><summary>PowerShell names, and a test tool</summary><div><ul class="dense">
<li>Main switch: <code>Set-CsTeamsClientConfiguration -AllowGuestUser</code></li>
<li>Calls: <code>Set-CsTeamsGuestCallingConfiguration</code></li>
<li>Meetings: <code>Set-CsTeamsGuestMeetingConfiguration</code></li>
<li>Messages: <code>Set-CsTeamsGuestMessagingConfiguration</code></li>
<li>The Microsoft 365 admin center has a diagnostic for guest access: <b>Run Tests</b>.</li></ul></div></details>` },
    { id: 'team', title: 'Gate 5: an exception for one team', covers: [2], html: `
<p class="lede">Guests everywhere, except in Finance: the Teams switch cannot do that. You need something that belongs to the team.</p>
${table(ONE, [['<b>Where</b>', 'Purview portal', 'Graph PowerShell, beta module'], ['<b>Microsoft recommends</b>', '<b>Yes</b>', 'If you do not use labels'], ['<b>Also sets</b>', 'Privacy, sharing of the site, unmanaged devices', 'Nothing else'], ['<b>New teams</b>', 'The creator can choose the label', 'A script for each group'], ['<b>Site of the team</b>', 'The label can close it', 'You close it yourself'], ['<b>License</b>', 'For labels, and Entra ID P1', 'Entra ID P1']])}
<h3>With a label</h3>
<ol><li>Once: switch on labels for groups. Set <code>EnableMIPLabels</code> in Entra, then run <code>Execute-AzureAdLabelSync</code>.</li>
<li>In Purview: <b>Information Protection &gt; Sensitivity labels</b>. Create a label with the scope <b>Groups &amp; sites</b>.</li>
<li>Under <b>Privacy and external user access</b>, clear <b>External user access</b>.</li>
<li>Publish it in a label policy, wait, and apply it to the team.</li></ol>
<div data-w="ask" data-d="askLabel"></div>
<h3>With the group setting</h3>
<ul><li>The template is <code>Group.Unified.Guest</code>, the value <code>AllowToAddGuests</code>. The default is true.</li>
<li><b>False for the whole tenant wins.</b> For guests in a few teams only: leave the tenant at true, and set the other groups to false.</li>
<li><b>A label wins too.</b> With labels switched on and a guest rule in the label, the group setting is read-only.</li></ul>
<div class="callout trap"><b>Both only stop new guests</b> And a label for a team protects the container. It does not encrypt or mark the files inside.</div>
<details class="deep"><summary>Waiting times and roles</summary><div><ul class="dense">
<li>A new label: wait at least 1 hour, or 24 hours if it also controls shared channels.</li>
<li>A changed label: wait at least 24 hours.</li>
<li>The article about the group setting names Global Administrator.</li>
<li>In Teams, only owners of the group change the label of a team.</li>
<li>For departments that create teams all the time, make the label the default in their label policy.</li></ul></div></details>` },
    { id: 'remove', title: 'Say goodbye to a guest', covers: [3], html: `
<p class="lede">Taking Pat out of a team is like closing one door. The badge still works on the others. Only deleting the account takes the badge back.</p>
${table(REM, [['<b>Remove from the team</b>', 'Ends', 'Stay', 'Stay', 'Add again'], ['<b>Block sign-in</b>', 'Ends', 'End', 'End', 'Enable again'], ['<b>Delete the guest</b>', 'Ends', 'End', 'End', 'Restore within 30 days'], ['<b>Turn off guest access in Teams</b>', 'Ends <b>for all guests</b>', 'End', 'Stay', 'Turn on']])}
<div data-w="ask" data-d="askGone"></div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>Owner, one team:</b> <b>Manage team &gt; Members</b> in Teams.</li>
<li><b>Admin, one team:</b> Teams admin center, <b>Teams &gt; Manage teams</b>, the team, <b>Members &gt; Remove members</b>.</li>
<li><b>Whole tenant:</b> Entra admin center, <b>Users</b>, the guest, <b>Delete user</b>. Or Microsoft 365 admin center, <b>Users &gt; Guest users</b>.</li>
<li><b>Role</b> for deleting: at least User Administrator. For a team: its owner, or a Teams Administrator.</li></ul>
<h3>Many guests, and nobody knows them</h3>
<p>Let the owners decide with an <b>access review</b> in Entra:</p>
<ul><li><b>Scope:</b> Guest users only. Tick <b>Inactive users</b> and give a number of days.</li>
<li><b>At the end:</b> remove access automatically. Or <b>block sign-in for 30 days, then remove from the tenant</b>.</li>
<li>That second choice needs <b>Select teams + groups</b>. It is not offered for all groups with guests.</li></ul>
<div class="callout trap"><b>Deleted by mistake?</b> Restore the account within 30 days. A new invitation makes a new account, without the old teams.</div>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0, 2, 3], html: `
<p class="lede">Teams commands know teams. The directory belongs to Entra, so accounts and invitations need Microsoft Graph.</p>
${table(['Job', 'Module', 'Permission to ask for'], [['Read and delete guests', 'Microsoft Graph', '<code>User.ReadWrite.All</code>'], ['Change who may invite', 'Microsoft Graph', '<code>Policy.ReadWrite.Authorization</code>'], ['Group setting for one team', 'Microsoft Graph, beta', '<code>Directory.ReadWrite.All</code>'], ['Remove from a team, guest settings', 'MicrosoftTeams', 'Teams Administrator']])}
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Practice output</b> The console is signed in to both modules already. In real life, start with <code>Connect-MicrosoftTeams</code> and <code>Connect-MgGraph -Scopes</code>.</div>
<details class="deep"><summary>What guests see, as identifiers</summary><div>${table(['Guest user access', 'Identifier'], [['Same as members', '<code>a0b1b346-4d3e-4e8b-98f8-753987be4970</code>'], ['Limited, the default', '<code>10dae51f-b6af-4016-8d66-8c2a99b929b3</code>'], ['Only their own objects', '<code>2af84b1e-32c8-42b7-82bc-daa82404023b</code>']])}<p>You set it with <code>Update-MgPolicyAuthorizationPolicy -GuestUserRoleId</code>.</p></div></details>` },
  ],
  data,
  traps: [
    'The strictest gate wins. Opening one never opens another.',
    'Blocking a domain in Entra does not remove guests who are already in.',
    'By default, guests can invite other guests.',
    'Guest Inviter works with Only admin roles, not with No one.',
    'Chat works but files do not: check SharePoint, not Teams.',
    'Guest settings in Teams count for all guests. They cannot be assigned like a policy.',
    'A label or group setting without guests leaves the present guests in the team.',
    'Removing a guest from a team does not delete the account or its file shares.',
  ],
  cards: [
    ['What is a guest?', 'A person from outside with an account of the type Guest in your directory.'],
    ['Which admin center stands above all other guest settings?', 'Entra, with External collaboration settings.'],
    ['Who can invite guests by default?', 'Everybody in the organization, even guests.'],
    ['Which role may invite guests and nothing else?', 'Guest Inviter'],
    ['What can guests see in the directory by default?', 'Limited access: members of groups that are not hidden, but no list of all users.'],
    ['Which setting hides other users and groups from guests?', 'Guest user access: only their own directory objects.'],
    ['What do collaboration restrictions control?', 'Which domains may get guest invitations. Any, deny a list, or allow only a list.'],
    ['Where do you allow owners to add guests?', 'Microsoft 365 admin center, Org settings, Microsoft 365 Groups.'],
    ['How long can the Teams guest switch take?', 'Up to 24 hours.'],
    ['What happens to guests when you turn off guest access in Teams?', 'They lose access but stay in the member lists. Turning it on brings them back.'],
    ['Files are closed for guests in all teams. Where do you look?', 'SharePoint admin center, Policies, Sharing.'],
    ['Files are closed for guests in one team. Where do you look?', 'Its site in SharePoint, Active sites, or its label.'],
    ['How do you stop guests from starting instant channel meetings?', 'Guest access, Meeting: Meet now in channels off.'],
    ['Which two ways keep guests out of one team?', 'A sensitivity label for Groups and sites, or the group setting AllowToAddGuests.'],
    ['Which one does Microsoft recommend?', 'The sensitivity label.'],
    ['AllowToAddGuests: tenant false, group true. Who wins?', 'The tenant. No group can add guests.'],
    ['What must be switched on before labels work for teams?', 'EnableMIPLabels in Entra, then Execute-AzureAdLabelSync.'],
    ['How long can you restore a deleted guest?', '30 days, with groups and permissions.'],
    ['Which role is needed at least to delete a guest?', 'User Administrator'],
    ['How does a guest\'s sign-in name look in PowerShell?', 'name_company.com#EXT#@yourtenant.onmicrosoft.com'],
    ['How do you find and remove inactive guests in a controlled way?', 'An access review for guest users only, with Inactive users.'],
    ['Which policy stops B2B invitations from a chat?', 'The messaging policy, with UseB2BInvitesToAddExternalUsers. Not external access.'],
    ['Name three things guests can never do.', 'Create a team, use OneDrive, and schedule meetings.'],
    ['How long can it take until a new guest gets into a team?', 'Up to 12 hours.'],
  ],
  quiz: [
    { q: 'Project leads must be able to invite guests. Other employees must not. The leads should get as few rights as possible. What should you do?', o: ['Allow members to invite, and block guests from it', 'Limit it to admin roles, and give the leads Guest Inviter', 'Limit it to admin roles, and give the leads User Administrator', 'Set it to No one, and give the leads Guest Inviter'], a: 1, why: 'Guest Inviter can invite and nothing else. User Administrator could also create and delete accounts, and with No one not even administrators can invite.' },
    { q: 'Guests from competing suppliers work with your company. They must not see each other or your groups in the directory. Which setting do you change?', o: ['Guest user access in Entra', 'Guest messaging in Teams', 'Guest invite settings in Entra', 'Sharing in SharePoint'], a: 0, why: 'The choice for only their own directory objects hides other users and groups. Turning off chat in Teams does not hide the directory.' },
    { q: 'You add a former partner\'s domain to the blocked domains in Entra. Its guests still open teams. What should you do?', o: ['Wait 24 hours for the list to arrive', 'Block the domain in external access too', 'Turn the guest switch off and on again', 'Remove these guests from the directory'], a: 3, why: 'The list stops new invitations only. External access is about chats without an account, so it does not touch guests either.' },
    { q: 'Guests in all teams can chat, but Files shows an error. Guest access in Teams is on. What should you do first?', o: ['Tick the guest boxes for Microsoft 365 Groups again', 'Invite one of the guests again with another address', 'Raise the sharing level for the organization in SharePoint', 'Give the guests an external access policy with Allow all'], a: 2, why: 'The guests are inside, and only files fail, in every team. That points to the SharePoint organization level.' },
    { q: 'One team owner can add guests. Another owner in the same tenant gets an error, for the same guest. What should you check?', o: ['The sensitivity label of the second team', 'The guest access switch in the Teams admin center', 'The collaboration restrictions in Entra', 'The sharing level for the organization'], a: 0, why: 'The other three count for the whole tenant, so they would stop both owners. Only a label or a group setting belongs to one team.' },
    { q: 'Read the settings. Omar, a team owner without an admin role, invites a new guest from fabrikam.com. Which setting stops him?', x: 'Entra invites     Only admin roles\nBlocked domains   litware.com\nTeams guests      On\nOwners add guests Yes\nSharePoint org    Existing guests', o: ['The blocked domain', 'The SharePoint level', 'The invite setting in Entra', 'The guest switch in Teams'], a: 2, why: 'Omar has no admin role, so Entra refuses. The blocked domain is another company, and SharePoint only decides about files.' },
    { q: 'You turned on guest access in Teams 40 minutes ago. New guests still cannot use Teams. All other settings are right. What should you do?', o: ['Delete the guests and invite them again', 'Wait, because it can take up to 24 hours', 'Assign a Microsoft Teams license to each guest', 'Change the site of the team to Anyone'], a: 1, why: 'The switch needs time. Guests need no Teams license, and Anyone would only open files.' },
    { q: 'Guests must not be able to start instant meetings in channels. Your own staff must keep this feature. What should you change?', o: ['The meeting policy for the whole organization', 'The external access policy of the team owners', 'The channel settings in each of the teams', 'The Meeting section of the guest access page'], a: 3, why: 'Meet now for guests is a guest setting. A meeting policy counts for your own people, who must not lose the feature.' },
    { q: 'The team HR must never have guests. All other teams may. Owners in HR often create new teams, and these must be closed too. What do you recommend?', o: ['A sensitivity label that is the default for HR', 'A monthly script that removes guests from HR', 'Guest access off, with a policy for the others', 'The HR sites set to Only people in your organization'], a: 0, why: 'A label without external user access closes each team that gets it, and as a default it reaches new ones. The guest switch has no exceptions, and a site level only stops file sharing.' },
    { q: 'A team gets a label that does not allow guests. Three guests were members before. An auditor finds them in the team a month later. Why?', o: ['The label was published less than 24 hours ago', 'The label only blocks adding new guests', 'The guests have a role as team owners', 'The label needs guest access to be off'], a: 1, why: 'A label is checked when a guest is added. Somebody has to remove the three.' },
    { q: 'Only two groups may have guests. You set AllowToAddGuests to false for the tenant, and to true for the two groups. No group can add guests now. What should you do?', o: ['Wait 24 hours for the two groups', 'Set the two groups to false as well', 'Set the tenant to true, and other groups to false', 'Make the two owners Guest Inviters'], a: 2, why: 'False for the tenant overrides the value of a group. So the tenant must be true, and the exceptions are set to false.' },
    { q: 'A contractor worked in eight teams and got several files by link. The contract ends today, and all access must end. What should you do?', o: ['Remove the guest from all eight teams', 'Turn off external sharing in SharePoint', 'Turn off guest access in the Teams admin center', 'Delete the guest account in Entra ID'], a: 3, why: 'Deleting the account ends teams and file shares in one step. Removing the team memberships would leave the account and the shared files.' },
    { q: 'You deleted a guest by mistake ten days ago. The guest was in six teams. What is the fastest way to bring everything back?', o: ['Restore the account from the deleted users', 'Invite the guest again to one of the teams', 'Turn guest access in Teams off and on again', 'Ask all six owners to add the guest again'], a: 0, why: 'Within 30 days, the account returns with its groups. A new invitation makes a new account that is in no team.' },
    { q: 'Your tenant has 1,200 guests, and nobody knows who is still active. Owners should decide, and unused guests should go automatically. What should you use?', o: ['A retention policy for guest messages', 'An access review of inactive guest users', 'A block list with the guests\' domains', 'A script that deletes the oldest accounts'], a: 1, why: 'An access review asks the owners, knows the last sign-in, and can apply the result by itself. The age of an account does not tell you if it is used.' },
    { q: 'Which two settings must allow it before a team owner can invite a completely new guest? (Choose two.)', o: ['The external access policy of the owner', 'The guest invite settings in Entra ID', 'The meeting policy of the team owner', 'The owner box for Microsoft 365 Groups', 'The personal accounts in external access'], a: [1, 3], why: 'Entra decides on the invitation, and the Groups setting lets owners add outsiders. External access is another feature, and guests do not need it.' },
    { q: 'Members should no longer turn unknown email addresses into guests by starting a chat. Which policy do you change?', o: ['The external access policy', 'The Teams channels policy', 'The messaging policy', 'The app setup policy'], a: 2, why: 'Chat with people who do not use Teams is controlled by UseB2BInvitesToAddExternalUsers in the messaging policy. External access sounds right, but it does not stop B2B invitations.' },
  ],
};
