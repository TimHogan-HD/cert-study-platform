// Lesson 2.1b: owners and members, Manage teams, Teams settings and policies, labels, and the teams of frontline workers.
// The people, groups and teams are those of the practice company in tenant.js, which the console runs on.
import { teamfix, shopteams } from './fig-2-1b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t stk">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const c = s => `<code>${s}</code>`;
const ONE = 'Get-Team | Where-Object {\n  @(Get-TeamUser -GroupId $_.GroupId -Role Owner).Count -eq 1\n}';
const MKT = '$id = (Get-Team -DisplayName "Marketing").GroupId\n';
const RETAIL = `$group = Get-MgGroup -Filter "displayName eq 'All Retail'"\n`;

const data = {
  start: {
    problem: 'Three calls before nine o\'clock. A team has no owner. A colleague cannot be added. And a member deleted a channel. <b>Every setting exists, but in five different places.</b> Where do you go?',
    idea: 'Ask <b>who the change is for</b>. One team: change the team. Certain people: give them a policy. Everybody: use Teams settings. The place follows from the answer.',
    points: ['<b>One team:</b> Manage teams', '<b>Some people:</b> a policy', '<b>Everybody:</b> Teams settings', '<b>The group behind it:</b> Entra'],
    know: ['Say what owners, members, and guests can do', 'Explain why nobody can be added by hand to a dynamic team', 'Choose the right level for a setting', 'Say what a label controls, and turn labels on in the right order', 'Deploy teams for many shops, and predict who is in them'],
  },
  recall: { id: '21b', items: [
    ['Which question tells you where a setting is changed?', ['Who is it for?', 'One team: the settings of the team', 'Certain people: a Teams policy', 'Everybody: Teams settings']],
    ['Why can the owner of a dynamic team not add a member?', 'A rule in Entra decides, and reads the data of each person. So you repair the data or the rule. Only owners are set by hand.'],
    ['A team lost its last owner. What works at once, and what works slowly?', 'At once: an administrator makes a member the owner in Manage teams. Slowly: the ownerless policy asks active members by email, once a week.'],
    ['Why can an owner not change the privacy of some teams?', 'A sensitivity label can lock it. Only another label, or no label, opens the lock.'],
    ['Labels work in Word but not in Teams. What do you check?', ['The setting EnableMIPLabels in Entra', 'The label sync command', 'The scope Groups &amp; sites', 'A label policy for the users']],
    ['How do flexible frontline teams differ from an ordinary dynamic team?', 'Managers can add and remove people by hand, and their change wins over Entra. An ordinary dynamic team follows only its rule.'],
  ] },
  askDynamic: {
    q: 'Farid owns a team. One morning, <b>Add member</b> is gone from its menu, and two people have disappeared from the team. What happened?',
    o: [
      ['Farid lost his role as an owner', false, 'He would miss much more than one button. And why would two people disappear?'],
      ['The team was archived', false, 'An archived team keeps its people. Nothing would remove two of them.'],
      ['The group got a rule for its members', true, 'With dynamic membership, the buttons are hidden. The change also removes everybody who does not match the rule.'],
      ['The team has too many members', false, 'A full team would still keep the people it has. Who decides about them now?'],
    ],
  },
  levels: {
    title: 'Which level is it?', buckets: ['Teams settings', 'A policy', 'Settings of the team'], items: [
      ['Nobody at Contoso may see Google Drive in a team', 'Teams settings', 'It is for everybody. The Files section has a switch for each outside storage.'],
      ['Interns must not create private channels', 'A policy', 'It is for certain people, in every team.'],
      ['In the team Finance, members must not delete channels', 'Settings of the team', 'One team only. Its member permissions decide.'],
      ['Channels accept email only from fabrikam.com', 'Teams settings', 'The list of domains is valid for every channel of the organization.'],
      ['The board members can find private teams in the search', 'A policy', 'Discover private teams is a Teams policy setting. It is off by default.'],
      ['Guests may create channels in Project Falcon', 'Settings of the team', 'Guest permissions belong to one team. They are off by default.'],
      ['Nobody should see the Organization tab', 'Teams settings', 'One switch, for all users.'],
      ['Marketing should not use stickers in its own team', 'Settings of the team', 'These are the fun settings of one team.'],
    ],
  },
  askSpam: {
    q: 'Channels at Contoso get spam by email. Real mails come from two partner companies. The mails should go on. What do you do?',
    o: [
      ['Turn off email to channels', false, 'That stops the spam and the partners. Is there a finer tool in the same section?'],
      ['Enter the domains of the two partners in Teams settings', true, 'Only listed domains get through. This list counts for all channels, even if a channel has its own list.'],
      ['Give the channel owners a stricter messaging policy', false, 'Such a policy is about writing in chats. The mails come from outside.'],
      ['Make the affected teams private', false, 'Privacy decides who joins. A channel address works all the same.'],
    ],
  },
  askLabel: {
    q: 'The team "Merger" has the label Confidential. Mona downloads an Excel file from it and sends it to her private mailbox. <b>Can she open it there?</b>',
    o: [
      ['No, the label encrypts every file in the team', false, 'A label on a team protects the place. Does it touch what is stored there?'],
      ['No, Confidential blocks people outside', false, 'It keeps outsiders out of the team. The file has left the team.'],
      ['Yes, the file itself has no label', true, 'The label of a team is not passed on to its files. A file needs a label of its own to be protected everywhere.'],
      ['Yes, but only for 24 hours', false, 'There is no such time limit. Ask what exactly carries the label.'],
    ],
  },
  turnon: {
    title: 'Turn on labels for teams', steps: ['Set EnableMIPLabels to True in Entra', 'Run Execute-AzureAdLabelSync', 'Create a label with the scope Groups & sites', 'Publish it with a label policy', 'Choose it in a team'],
    notes: ['Entra has to know that groups may carry labels. You use Microsoft Graph PowerShell for this.', 'It copies the labels to Entra. First sign in with Connect-IPPSSession.', 'Without this scope, a label works only for files, emails, or meetings.', 'Users see only labels that a policy brings to them. Wait an hour or more for a new label.', 'The owner does it in Teams, or an administrator in Manage teams.'],
  },
  triage3: {
    title: 'Three support calls', q: 'Dan at the help desk takes three calls. Each time, he first asks who the change is for. The cases are made up.',
    rows: [
      ['"Nobody answers join requests in our team."', ['One team', 'Manage teams shows <b>0 owners</b>'], 'Open the team, <b>Members</b>, and make an active member the owner.'],
      ['"We need Box in our teams, but it is not there."', ['Nobody has it, so it is no policy', 'A switch for all'], '<b>Teams settings</b>, section Files. Turn on Box for everybody, or for nobody.'],
      ['"I cannot make a private channel. Kira can, in the same team."', ['Same team, two people', 'So the team is fine, and the person differs'], 'Compare their <b>Teams policies</b>.'],
    ],
    end: 'one team, all people, or some people? Compare two people or two teams, and you see the level.',
  },
  deploy: {
    title: 'Dynamic frontline teams for all shops', steps: ['Clean the location data in Entra', 'Choose the groups of workers', 'Choose the attribute for the location', 'Set the prefix and the template', 'Choose the owners', 'Finish the setup, and wait some hours', 'Deploy the locations you choose'],
    notes: ['Each different value becomes a team. Harbor and Harbour would be two shops.', 'The people who will become members.', 'City, for example, or your own field that starts with extension_.', 'The names become prefix-location. The template must be in US English.', 'Each location needs at least one, with a Teams license.', 'Teams reads the people and their locations.', 'Making the teams takes some hours again.'],
  },
  static: `New-CsBatchTeamsDeployment -TeamsFilePath "C:\\Shops\\Teams.csv" \`
  -UsersFilePath "C:\\Shops\\Users.csv" \`
  -UsersToNotify "noor.aziz@contoso.com"
Get-CsBatchTeamsDeploymentStatus -OrchestrationId "<the ID from the first command>"`,
  jobs: {
    title: 'Try it: manage teams with commands', tasks: [
      { id: '21b-second', t: 'Second owner', q: 'The script finds every team with one owner. <b>Give each of them Omar Farah as a second owner</b>, in one go.', s: ONE, a: `${ONE} | ForEach-Object {\n  Add-TeamUser -GroupId $_.GroupId -User omar.farah@contoso.com -Role Owner\n}`, hint: 'Add <code>| ForEach-Object { }</code> after the last bracket. Inside, use <code>Add-TeamUser</code> with <code>$_.GroupId</code>.', note: 'First look at the list, then change it. The half you got shows you what will be changed.' },
      { id: '21b-team', t: 'One team', q: 'The team <b>Marketing</b> should become <b>private</b>, and its members must not <b>delete channels</b>.', s: `${MKT}Get-Team -GroupId $id | Format-List`, a: `${MKT}Set-Team -GroupId $id -Visibility Private -AllowDeleteChannels $false`, hint: '<code>Set-Team</code> with <code>-Visibility</code> and <code>-AllowDeleteChannels</code>. Run the start first to see the names.', note: 'If a label locked the privacy, you would have to change the label instead.' },
      { id: '21b-dropbox', t: 'Everybody', q: '<b>Turn off Dropbox</b> for the whole organization. A colleague tried it with a policy, and PowerShell refuses the line.', s: 'Set-CsTeamsChannelsPolicy -Identity Global -AllowDropBox $false', a: 'Set-CsTeamsClientConfiguration -Identity Global -AllowDropBox $false', hint: 'It is no policy, but <code>Set-CsTeamsClientConfiguration</code>. There is only one, named <code>Global</code>.', note: 'This is the page Teams settings as a command. It has no version for single people.' },
      { id: '21b-policy', t: 'Some people', q: 'The staff in <b>All Retail</b> must not create private channels. The policy is made in line 1. <b>Give it to the group</b>, with rank 1.', s: `New-CsTeamsChannelsPolicy -Identity "No private channels" -AllowPrivateChannelCreation $false\n${RETAIL}`, a: `New-CsTeamsChannelsPolicy -Identity "No private channels" -AllowPrivateChannelCreation $false\n${RETAIL}Grant-CsTeamsChannelsPolicy -Group $group.Id -PolicyName "No private channels" -Rank 1`, hint: '<code>Grant-CsTeamsChannelsPolicy</code> with <code>-Group $group.Id</code>, <code>-PolicyName</code>, and <code>-Rank 1</code>.', note: 'In the admin center, the page is called Teams policies. The command says ChannelsPolicy.' },
    ],
  },
};
const CAN = ['', 'Owner', 'Member', 'Guest'], MEM = ['', 'Assigned', 'Dynamic'], WHERE = ['Task', 'Teams', 'Microsoft 365', 'Entra'], LEVEL = ['', 'Teams settings', 'Policy', 'Team'], SET = ['Section', 'What you set', 'At first'], POL = ['Teams policy setting', 'At first', 'Name in PowerShell'], PRIV = ['', 'Privacy', 'Label', 'Classification'], CTRL = ['The label decides', 'Choices'], FLW = ['', 'Flexible', 'Static', 'Pilot'], EXP = ['Experience', 'What it gives', 'Remember'], CSV = ['File', 'Columns'];

export default {
  id: '2-1b', minutes: 70, widgets: { teamfix, shopteams },
  summary: 'Find the right place to change a team, its people, or its rules, protect it with a label, and run teams for hundreds of shops.',
  sections: [
    { id: 'people', title: 'Owners and members', covers: [0], html: `
<p class="lede">Owners run a team, members work in it, and guests visit. Most trouble starts when there is no owner left, or when a rule chooses the people.</p>
${table(CAN, [['Rename, archive, delete the team', 'Yes', 'No', 'No'], ['Add to a private team', 'Yes', 'Can ask an owner', 'No'], ['Add to a public team', 'Yes', 'Yes', 'No'], ['Make somebody an owner', 'Yes', 'No', 'No'], ['Create standard channels', 'Yes', 'If allowed', 'Off at first'], ['Create private channels', 'Yes', 'If allowed', 'No'], ['Create shared channels', 'Yes', 'No', 'No']])}
<ul class="dense"><li><b>A guest</b> cannot become an owner.</li><li><b>The last owner</b> cannot be removed with ${c('Remove-TeamUser')}. First add another one.</li><li><b>Taking the role away</b> does not remove the person. They stay a member.</li></ul>
<h3>Who chooses the members?</h3>
${table(MEM, [['Who decides', 'The owners', 'A rule about each person'], ['Add or remove by hand', 'Yes', '<b>No</b>, the buttons are hidden'], ['Owners', 'By hand', '<b>Also by hand</b>'], ['License', 'None', 'Entra ID P1 for each member'], ['A change shows', 'In minutes', 'In minutes, or up to 2 hours']])}
<p>A rule looks like ${c('(user.department -eq "Retail")')}. You set it in Entra, in the properties of the group.</p>
<div data-w="ask" data-d="askDynamic"></div>
<div class="callout trap"><b>A security group is not a live link</b> When you add one to a team, its people of today are copied. Whoever joins the group tomorrow is not in the team.</div>
<h3>A team without an owner</h3>
<ol><li><b>Find it:</b> Manage teams shows 0 owners. The Microsoft 365 admin center has the filter <b>Ownerless groups</b>.</li><li><b>Repair it now:</b> make a member the owner.</li><li><b>Prevent it:</b> two owners in each team, and the ownerless policy.</li></ol>
<details class="deep"><summary>The ownerless policy, step by step</summary><div><ul class="dense"><li><b>Place:</b> Microsoft 365 admin center, Settings, Org settings, Services, <b>Microsoft 365 Groups</b>.</li><li><b>Who sets it:</b> an Exchange Administrator or a Groups Administrator.</li><li><b>What it does:</b> it asks the most active members by email, each week, for 1 to 7 weeks. The first mail comes within 24 hours.</li><li><b>How many:</b> up to 90 members are asked, and up to 2 can accept.</li><li><b>For:</b> all groups, or up to 50 that you choose.</li><li><b>Sender:</b> a user or a group mailbox, never a shared mailbox.</li><li><b>Nobody accepts?</b> Nothing more happens, and an administrator must choose an owner.</li><li><b>Only in the public cloud.</b></li></ul></div></details>
<details class="deep"><summary>More about dynamic teams, and delays</summary><div><ul class="dense"><li><b>The first fill</b> of a dynamic group can take 24 hours.</li><li><b>Changing a team to dynamic</b> removes everybody who does not match.</li><li><b>Private and shared channels</b> have their own members, always by hand.</li><li><b>A change made in the group</b>, not in Teams, can take 24 hours or more to show in the team.</li></ul></div></details>` },
    { id: 'center', title: 'Manage teams', covers: [1], html: `
<p class="lede">The page <b>Teams &gt; Manage teams</b> lists every team. An administrator can repair a team there without being a member of it.</p>
<div class="l21a-c"><div><b>What you see</b><ul><li>Owners, members, and guests, as numbers</li><li>Standard, private, and shared channels</li><li>Privacy, sensitivity, group ID</li><li>Status: Active, Archived, or Expiring</li><li>Expiration date</li></ul></div><div><b>What you do</b><ul><li>Add, edit, archive, restore, renew, delete</li><li>Members: add, remove, change the role</li><li>Channels: add, edit, delete, but never General</li><li>Settings: name, privacy, label, permissions</li></ul></div></div>
<h3>Which admin center?</h3>
${table(WHERE, [['Channels', 'Yes', 'No', 'No'], ['Members and owners', 'Yes', 'Yes', 'Yes'], ['Restore a deleted team', 'Yes', 'Yes', 'Yes'], ['Rule for dynamic members', 'No', 'No', 'Yes'], ['Names and expiration', 'No', 'No', 'Yes'], ['Ownerless policy', 'No', 'Yes', 'No']])}
<ul class="dense"><li><b>Deleted teams:</b> Manage teams, Actions, <b>View deleted teams</b>, then Restore.</li><li><b>Renew</b> is a button here. How long a group lives is set in Entra (lesson 1.3a).</li><li><b>Messages</b> cannot be read in the admin center.</li><li><b>Changes</b> to the group go to the audit log. Changes to Teams settings also show in General.</li><li><b>One region only?</b> An <b>administrative unit</b> limits an administrator to certain teams.</li></ul>` },
    { id: 'levels', title: 'Settings for all, some, or one', covers: [2, 1], html: `
<p class="lede">The same wish can live on three levels. Teams settings know no names, policies follow people, and team settings stay in one team.</p>
${table(LEVEL, [['For', 'Everybody', 'Certain people', 'One team'], ['Changed by', 'Admin', 'Admin', 'Owner or admin'], ['Example', 'No Dropbox', 'No private channels for interns', 'Members cannot delete channels']])}
<div data-w="sorter" data-d="levels"></div>
<h3>Teams settings: one switch for the organization</h3>
${table(SET, [['<b>Files</b>', 'Citrix, Dropbox, Box, Google Drive, Egnyte. SharePoint and OneDrive are always there', 'All on'], ['<b>Email integration</b>', 'Mails to a channel address, and from which domains', 'On, from everywhere'], ['<b>Tagging</b>', 'Who manages tags, own tags, tags from Shifts', 'Owners and members'], ['<b>Search by name</b>', 'People find only those in their address book policy', 'Off'], ['<b>Safety</b>', 'Role-based chat permissions, for supervised chat', 'Off'], ['<b>Organization</b>', 'Show the Organization tab', 'On'], ['<b>Notifications</b>', 'Suggested feeds in the activity feed', 'On']])}
<div data-w="ask" data-d="askSpam"></div>
<h3>Teams policies: for people</h3>
${table(POL, [['Discover private teams', 'Off', c('EnablePrivateTeamDiscovery')], ['Create private channels', 'On', c('AllowPrivateChannelCreation')], ['Create shared channels', 'On', c('AllowSharedChannelCreation')], ['Invite outsiders to shared channels', 'On', c('AllowChannelSharingToExternalUser')], ['Join shared channels of others', 'On', c('AllowUserToParticipateInExternalSharedChannel')]])}
<details class="deep"><summary>Small print on Teams settings</summary><div><ul class="dense"><li><b>Devices:</b> second sign-in for meeting content, a content PIN, and mail from Surface Hub. These rows are old.</li><li><b>Shared channels:</b> a link to your own support page. It is off at first.</li><li><b>Search by name</b>, when on, also hides the box Search teams and the list of public teams.</li><li><b>A channel for team members only</b> stays so, whatever domains you list.</li><li><b>Tags</b> have no command in PowerShell. Owners can change who manages them, unless you turn that off.</li><li><b>Org-wide teams</b> have a setting in the Teams policy too, but only in PowerShell: ${c('AllowOrgWideTeamCreation')}.</li></ul></div></details>` },
    { id: 'labels', title: 'Privacy and sensitivity labels', covers: [3], html: `
<p class="lede">Privacy decides who can join. A sensitivity label does much more with one choice, and the owner cannot undo single parts of it.</p>
${table(PRIV, [['Decides', 'Who can join', 'Privacy, guests, sharing, devices', '<b>Nothing</b>, it is only a word'], ['Made in', 'The team', 'Purview', 'Entra, the old way'], ['Together', 'The label locks it', '<b>Wins</b>', 'Replaced by labels']])}
<h3>What a label can control</h3>
${table(CTRL, [['<b>Privacy</b>', 'Public, Private, or None. With None, the owner chooses'], ['<b>Guests</b>', 'New guests allowed, or not. Guests who are in the team stay'], ['<b>Private team discovery</b>', 'Can people find the private team?'], ['<b>Shared channels</b>', 'Internal only, same label only, private team only'], ['<b>Sharing from the site</b>', 'Anyone, new and existing guests, existing guests, only your organization'], ['<b>Unmanaged devices</b>', 'Full access, web only, or blocked. Needs Conditional Access'], ['<b>Channel meetings</b>', 'A default label for them']])}
<div data-w="ask" data-d="askLabel"></div>
<h3>Turn labels on, once</h3>
<p>Lesson 1.2c shows labels for files and meetings. For teams, two more steps come first.</p>
<div data-w="order" data-d="turnon"></div>
<div class="callout trap"><b>The label is missing in Teams</b> The usual reasons are a forgotten sync, or a label without the scope Groups &amp; sites.</div>
<details class="deep"><summary>Waiting times and exceptions</summary><div><ul class="dense"><li><b>First sync:</b> up to 24 hours. <b>New label:</b> 1 hour, or 24 with rules for shared channels. <b>Changed label:</b> 24 hours.</li><li><b>Delete a label:</b> take it out of its policies, wait 1 hour, then delete it.</li><li><b>Also for:</b> Microsoft 365 groups, SharePoint sites, Viva Engage communities, Loop workspaces.</li><li><b>Channels:</b> private and shared channels take the label of the team. Class teams cannot have one.</li><li><b>A stricter file in a weaker team</b> is allowed. A mail reports "Incompatible sensitivity label detected".</li><li><b>License:</b> at least one active Entra ID P1. <b>Authentication context</b> can ask for a stronger sign-in.</li></ul></div></details>` },
    { id: 'fix', title: 'Repair a team', covers: [0, 1, 2, 3], html: `
<p class="lede">Now the whole job. Listen to the problem, ask who it is for, and go to the one place that solves it.</p>
<div data-w="worked" data-d="triage3"></div>
<p>At Contoso, the label Confidential means a private team without new guests. The label General leaves the privacy to the owner.</p>
<div data-w="teamfix" data-d="x"></div>
<h3>The same with PowerShell</h3>
<div data-w="pwsh" data-d="jobs"></div>` },
    { id: 'frontline', title: 'Teams for frontline workers', covers: [4], html: `
<p class="lede">Frontline workers are in shops, hospitals, and factories. They change often, and there are hundreds of places. So Teams makes one team for each place, all at once.</p>
${table(FLW, [['Made with', 'Teams admin center', 'PowerShell, two CSV files', 'A wizard'], ['Members from', 'Entra, plus changes by managers', 'The file', 'Picked by hand'], ['Stays up to date', '<b>By itself</b>', 'Run it again', 'By hand'], ['How many', 'Every location', '500 teams per batch', 'Up to 5'], ['Choose it when', 'Entra knows the location', 'There is no such data', 'You want to test'], ['State', 'Ready', 'Ready', 'Preview']])}
<h3>Flexible teams, from start to finish</h3>
<p>You find them under <b>Frontline deployment &gt; Manage frontline teams</b>.</p>
<div data-w="order" data-d="deploy"></div>
<ul class="dense"><li><b>A new shop:</b> Deploy, then <b>Refresh location</b>.</li><li><b>A location is missing in the list?</b> No owner has this location.</li><li><b>A new prefix</b> renames the old teams too. <b>A new template</b> is only for new teams.</li><li><b>License:</b> F1, F3, E3, or E5.</li></ul>
<h3>Who is in the team tomorrow?</h3>
<div data-w="shopteams" data-d="x"></div>
<h3>Static teams, from files</h3>
<div data-w="pscode" data-d="static"></div>
${table(CSV, [['<b>Teams.csv</b>', 'Team Name, Existing Team ID, Visibility, Team Template ID'], ['<b>Users.csv</b>', `User Full Name, User UPN or ID, Team Name, ActionType (${c('AddMember')} or ${c('RemoveMember')}), Owner or Member`]])}
<ul class="dense"><li><b>One batch:</b> up to 500 teams, and up to 25 users per team at a time. Five people can get the report.</li><li><b>An existing team</b> gets or loses people when you enter its ID.</li></ul>
<h3>More for the frontline</h3>
${table(EXP, [['<b>Shifts</b>', 'Schedules and a time clock', 'Can go to many teams at once'], ['<b>Task publishing</b>', 'Head office sends tasks to all shops', 'Needs the operational hierarchy'], ['<b>Operational hierarchy</b>', 'A tree of regions and shops', 'A CSV with DisplayName, ParentName, TeamId'], ['<b>Targeted messages</b>', 'Mention people by job title or department', 'Needs this data in Entra'], ['<b>Walkie Talkie</b>', 'Push a button and talk', 'An app that you pin'], ['<b>Usage report</b>', 'Use of Teams by location', 'Up to 72 hours old']])}
<details class="deep"><summary>Pilot, hierarchy, and existing teams in detail</summary><div><ul class="dense"><li><b>Pilot:</b> Frontline hub, Start a pilot. Ready in about 30 minutes, pinned apps in up to 24 hours. Run it for 30 days or more.</li><li><b>Its apps</b> come from a setup policy for a group, with rank 1. A direct policy still wins. Deleting the pilot leaves the team.</li><li><b>Hierarchy file:</b> UTF-8, names up to 100 characters. To delete the tree, upload an empty file.</li><li><b>Existing teams</b> can become flexible with a CSV of team IDs. They must be static first, and nobody is removed.</li><li><b>The usage report</b> covers 7, 30, 90, or 180 days.</li><li><b>Menu names</b> differ between pages. Look for Frontline deployment, Frontline management, or Frontline hub.</li></ul></div></details>` },
  ],
  data: { ...data, x: {} },
  traps: [
    { t: '"The owner just adds the missing person."', d: 'Not in a dynamic team. Repair the data of the person in Entra, or the rule.' },
    { t: '"The ownerless policy gives us an owner today."', d: 'It sends mails once a week, and somebody must accept. Choose an owner in Manage teams.' },
    { t: '"I switch off Google Drive for Sales."', d: 'Teams settings have no exceptions. They are for everybody.' },
    { t: '"A policy stops members from deleting channels in Finance."', d: 'One team is meant, so change the settings of that team.' },
    { t: '"The team is Confidential, so its files are too."', d: 'Files do not take the label of the team. They need their own.' },
    { t: '"Set-Team -Visibility Public solves it."', d: 'Not when a label locks the privacy. Change the label.' },
    { t: '"The label has the scope Files, so teams can use it."', d: 'Teams need the scope Groups & sites, and a sync.' },
    { t: '"Entra adds the removed worker again."', d: 'In flexible teams, the change of a manager wins. A manager must add the person.' },
  ],
  cards: [
    ['Path to change the owner of any team', 'Teams admin center, Teams, Manage teams, the team, Members'],
    ['Who creates shared channels in a team', 'Only owners'],
    ['Can a guest own a team?', 'No'],
    ['Dynamic membership: license', 'Entra ID P1 for each member'],
    ['Dynamic membership: how are owners set?', 'By hand. The rule covers only members'],
    ['Delay of a dynamic change in Teams', 'Minutes, or up to 2 hours'],
    ['Changing a team to dynamic membership', 'Removes everybody who does not match the rule'],
    ['Ownerless policy: place', 'Microsoft 365 admin center, Org settings, Microsoft 365 Groups'],
    ['Ownerless policy: limits', '1 to 7 weeks, 90 members asked, 2 can accept, 50 chosen groups or all'],
    ['Status values in Manage teams', 'Active, Archived, Expiring'],
    ['Limit an administrator to some teams', 'Administrative unit'],
    ['Teams settings are for', 'The whole organization, without exceptions'],
    ['Turn off Dropbox with PowerShell', 'Set-CsTeamsClientConfiguration -Identity Global -AllowDropBox $false'],
    ['PowerShell name of the Teams policy', 'CsTeamsChannelsPolicy'],
    ['Discover private teams: default', 'Off'],
    ['Stop spam to channel addresses', 'List the trusted domains in Teams settings, Email integration'],
    ['Scope of a label for teams', 'Groups & sites'],
    ['Turn on labels for teams, in order', 'EnableMIPLabels, Execute-AzureAdLabelSync, create, publish, choose'],
    ['What classification enforces', 'Nothing. It is only a word'],
    ['A label on a team, and its files', 'Files do not take it over'],
    ['Flexible frontline teams: source of the members', 'Location data in Entra, plus changes by managers'],
    ['Flexible teams for a new shop', 'Deploy, Refresh location'],
    ['Command for static frontline teams', 'New-CsBatchTeamsDeployment, up to 500 teams per batch'],
    ['Task publishing needs', 'An operational hierarchy, uploaded as a CSV file'],
  ],
  quiz: [
    { q: 'The only owner of a team has left the company. A project starts today, and join requests are waiting. What should you do first?', o: ['Turn on the ownerless policy for this one group', 'Make a member the owner in Manage teams', 'Restore the account of the old owner', 'Create the team again'], a: 1, why: 'An administrator can set an owner at once. The ownerless policy works with weekly mails, and somebody must accept.' },
    { q: 'An owner cannot find a button to add a member. The team has a rule on the department. A new colleague is missing. What should you check?', o: ['The department of the colleague in Entra', 'The Teams policy that is assigned to the owner', 'The guest access setting', 'The privacy of the team'], a: 0, why: 'The rule reads the department. When it is right, the person appears by itself. In a dynamic team, the buttons are hidden for every owner.' },
    { q: 'You add the security group "Night Shift" to a team. A week later, a new person joins the group. What happens in the team?', o: ['The person is added within 24 hours', 'The person gets a request to join', 'The owner gets a mail to approve it', 'Nothing, the person is not added'], a: 3, why: 'Adding a group copies the people of that moment. A dynamic rule would follow later changes.' },
    { q: 'Who can be an owner of a team at Contoso?', o: ['Any guest whom an owner invited to the team', 'Everybody with the label Confidential', 'A colleague whom an owner or admin chooses', 'Only a Teams Administrator'], a: 2, why: 'Owners and administrators give the role to people of the organization. A guest cannot have it.' },
    { q: 'In one team, members keep deleting channels by mistake. In other teams, this is no problem. What should you change?', o: ['A Teams policy for the members of this team', 'The Teams settings', 'The label of all teams', 'The member permissions of the team'], a: 3, why: 'One team is meant, so its own settings are enough. A policy would follow these people into every team.' },
    { q: 'An administrator in Germany should manage only the German teams in the admin center. What do you use?', o: ['An administrative unit', 'A Teams policy', 'Ownership of each team', 'A sensitivity label'], a: 0, why: 'An administrative unit limits a role to certain objects. Ownership of each team would not cover the next new team.' },
    { q: 'Contoso wants no outside storage beside its files, for anybody. Where do you change this?', o: ['Teams policies', 'SharePoint sharing settings', 'Teams settings, section Files', 'The settings of each team'], a: 2, why: 'The switches for Dropbox, Box, and others are for the whole organization. The SharePoint settings control the sharing of files.' },
    { q: 'You read this output. A user wants to send a mail from litware.com to a channel address. What happens?', x: 'AllowEmailIntoChannel : True\nRestrictedSenderList  : fabrikam.com', o: ['It arrives, because email is on', 'It is refused, because of the domain', 'It waits for an owner to approve it', 'It arrives if the channel allows everybody'], a: 1, why: 'When the list is filled, only its domains get through. It also overrides the list of each channel.' },
    { q: 'Interns must not create private channels. All other people may. What do you create?', o: ['A Teams policy for the interns', 'A new Global setting in Teams settings', 'A label with the control Private', 'An app permission policy'], a: 0, why: 'Certain people, in every team: that is a policy. Teams settings cannot make an exception for the interns.' },
    { q: 'An owner wants to make a team public, but the choice is gray. The team has a label. What is the reason?', o: ['The team has guests', 'The owner needs a higher role in Entra first', 'The label sets the privacy to Private', 'A naming policy blocks the change'], a: 2, why: 'A label with a fixed privacy locks this choice. The owner can choose another label that leaves it open.' },
    { q: 'Labels work in Word and Outlook, but nobody sees them when creating a team. Which <b>two</b> things should you check?', o: ['Does the label have the scope Groups & sites?', 'Do all users have a guest account?', 'Did somebody run Execute-AzureAdLabelSync?', 'Is the expiration policy on?'], a: [0, 2], why: 'A label for teams needs its own scope, and Entra must know the labels. EnableMIPLabels must be True as well.' },
    { q: 'The label of a team allows guests. You change the label, so that it no longer does. Two guests are in the team already. What happens to them?', o: ['They are removed at once', 'They become members', 'They stay until somebody removes them', 'They can read, but no longer write anything'], a: 2, why: 'The label counts for new guests. Check the people who are in the team, and remove guests by hand.' },
    { q: 'Contoso has 300 shops. Entra knows the shop of each worker, and workers move often. How should the teams be made?', o: ['With New-Team in a loop', 'As flexible frontline teams', 'As static teams from a CSV file', 'With 300 pilots'], a: 1, why: 'Flexible teams follow the location in Entra by themselves. Static teams change only when you run the files again, and there can be up to 5 pilots.' },
    { q: 'In a flexible frontline team, the manager removed Ben by hand. Ben now works there again, and his location is right. Why is he still missing?', o: ['The location list must be refreshed', 'He has no owner role', 'The rule reads Entra once a month', 'The change by the manager wins'], a: 3, why: 'Whoever was removed by hand is not added by the rule again. The manager has to add Ben. Refresh location is for new shops.' },
    { q: 'Contoso opens a new shop. Its people and its manager have the new location in Entra. What do you do for the flexible team?', o: ['Run the whole setup again for all shops', 'Refresh the location, then deploy it', 'Create the team with New-Team', 'Upload a new hierarchy'], a: 1, why: 'Refresh location brings the new value into the list. Then you deploy just this location.' },
    { q: 'Temporary workers have no location in Entra. You have a list of them, and need 200 teams this week. What should you use?', o: ['Flexible teams with an empty field', 'A dynamic group for each shop', 'New-CsBatchTeamsDeployment with two files', 'The pilot wizard'], a: 2, why: 'Static teams take people from a file, up to 500 teams per batch. Flexible and dynamic teams need data in Entra.' },
  ],
};
