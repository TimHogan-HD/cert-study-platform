// Lesson 2.1a: plan the rollout with Advisor, make a team with four tools, start from what exists, templates and their policies.
// The people, groups and teams are those of the practice company in tenant.js, which the console runs on.
import { teamstart, fourtools } from './fig-2-1a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t stk">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const c = s => `<code>${s}</code>`, G = 'https://graph.microsoft.com/v1.0';
const CHANNELS = '$old = (Get-Team -DisplayName "Summer Sale 2025").GroupId\nNew-TeamChannel -GroupId $old -DisplayName "Posters"\nNew-TeamChannel -GroupId $old -DisplayName "Prices"';
const COPY = (parts, extra = '') => `$old = (Get-Team -DisplayName "Summer Sale 2025").GroupId
$params = @{
  displayName  = "Summer Sale 2026"
  partsToClone = "${parts}"${extra}
}
Copy-MgTeam -TeamId $old -BodyParameter $params`;
const SHOP = tpl => `$params = @{
  "template@odata.bind" = "${G}/teamsTemplates('${tpl}')"
  displayName = "Shop Harbor"
  members = @(
    @{
      "@odata.type" = "#microsoft.graph.aadUserConversationMember"
      roles = @("owner")
      "user@odata.bind" = "${G}/users('ana.lima@contoso.com')"
    }
  )
}
New-MgTeam -BodyParameter $params`;

const data = {
  start: {
    problem: 'The works council needs a team. Somebody makes a new one, and then <b>six years of files are in the wrong place</b>. Next month forty shops need a team, and all forty look different. What went wrong?',
    idea: 'Before you make a team, ask <b>what is there already</b>. People and files: add Teams to them. One good team: copy it. The same need again and again: make a template.',
    points: ['<b>Nothing yet:</b> from scratch', '<b>A group or a site:</b> add Teams to it', '<b>A team, once more:</b> copy it', '<b>The same for many:</b> a template'],
    know: ['Say what Teams Advisor builds, and what it leaves to you', 'Choose between admin center, app, PowerShell, and Graph', 'Pick the right start, and say what comes along', 'Make a template, and hide templates from some people'],
  },
  recall: { id: '21a', items: [
    ['Why do you not make a new team for people who already have a Microsoft 365 group?', 'You would get a second group, with its own mailbox and site. The old files and mails would stay behind.'],
    ['What does a copy of a team bring along, and what never?', ['Your choice of five parts: channels, tabs, settings, apps, members', 'Never files or posts', 'Never shared channels', 'Copied tabs must be set up again']],
    ['When is a template better than a copy?', 'When many people need the same start. Everybody can pick a template. Only members of a team can copy it, and each copy is made once.'],
    ['Why does a new channel in a template not appear in older teams?', 'A template is used once, when a team is made. Afterwards there is no link between the two.'],
    ['Which site can never be connected to a team, and what do you do instead?', 'A communication site, a root site, or a subsite. Make a new team, and add the site as a tab.'],
    ['What does a templates policy do, and who can get it?', 'It hides templates. Everything else is shown, new ones too. It goes to people, one by one or in a batch, not to a group.'],
  ] },
  advisor: {
    title: 'What does Advisor do for you?', buckets: ['Advisor does it', 'You do it', 'Another tool'], items: [
      ['Make a team named Deployment, with a channel for each workload', 'Advisor does it', 'It builds one project team, and adds a channel when you add a workload.'],
      ['Fill a Planner plan with the tasks of a rollout', 'Advisor does it', 'The plan is ready. Who does what is still your decision.'],
      ['Show that no expiration policy is set', 'Advisor does it', 'This is one of the readiness checks. It gets an orange triangle.'],
      ['Set the naming policy that a check asks for', 'You do it', 'Advisor only recommends. It never changes a setting of your organization.'],
      ['Assign the tasks to your colleagues', 'You do it', 'Open the Deployment team, and give each task an owner.'],
      ['Calculate the bandwidth of the head office', 'Another tool', 'That is the job of the network planner, from lesson 1.1a.'],
      ['Give a survey to the first users', 'Advisor does it', 'A Forms survey for feedback is part of the Deployment team.'],
      ['Get help from Microsoft staff', 'Another tool', 'FastTrack brings people and advice. Its experts also work with Advisor.'],
    ],
  },
  askPublic: {
    q: 'A company has 14,000 employees. The management wants <b>one team with everybody in it</b>, and people join and leave the company each week. What do you make?',
    o: [
      ['An org-wide team', false, 'It would keep itself up to date. But how many people may the company have for one?'],
      ['A private team, with everybody added by an import', false, 'Who adds and removes the people of next week? And one import takes 3,500 people.'],
      ['A team whose members come from a rule', true, 'The rule follows the company, and a team holds 25,000 members. Make the team while the group is small, then add the rule. An org-wide team ends at 10,000 users.'],
      ['Two org-wide teams, with 7,000 people each', false, 'Such a team always takes the whole organization. You cannot divide it.'],
    ],
  },
  start4: {
    title: 'What can this team be made from?', items: [
      { q: 'A Microsoft 365 group with 12,000 members should get a team.', o: ['Add a team to it', 'Not possible with this group', 'Connect its site first'], a: 1, why: 'The group must have fewer than 10,000 members when it gets its team. The team may grow to 25,000 later.' },
      { q: 'The distribution list "Night Shift" should become a team.', o: ['Create a team from the group', 'Copy it as a team', 'Make a new team, and import its people'], a: 2, why: 'A distribution list is no Microsoft 365 group, so no team can be added to it. An import takes up to 3,500 people from it, as they are today.' },
      { q: 'A Microsoft 365 group was made two minutes ago by a script. The Graph request for its team answers 404.', o: ['Try again a little later', 'Make the group again', 'Add a license'], a: 0, why: 'A group younger than 15 minutes may not be known everywhere. Try three times, 10 seconds apart.' },
      { q: 'A group has no owner, and you want to add a team with PowerShell.', o: ['Run New-Team with a name', 'Give the group an owner first', 'Change it to public'], a: 1, why: 'A group needs at least one owner before it can get a team.' },
      { q: 'A modern SharePoint team site is used by a project. It already has a Microsoft 365 group.', o: ['Add Teams to the site', 'Connect it to a new group first', 'Copy its files into a new team'], a: 0, why: 'Its group is ready. Only a classic site must be connected first.' },
      { q: 'A Viva Engage community has its own group, and wants a team.', o: ['Add a team to its group', 'Rename the group first', 'Make a new team'], a: 2, why: 'A group that belongs to Viva Engage cannot be used for a team.' },
    ],
  },
  askSite: {
    q: 'Farid connects a classic site to a new Microsoft 365 group. An hour later the files are there, but <b>no team</b>. What did he miss?',
    o: [
      ['He must wait up to 24 hours', false, 'The first step is finished, as the group shows. Time will not bring the second one.'],
      ['He still has to add Teams to the site', true, 'Connecting a site only gives it a group. The team is a second step, which an owner starts.'],
      ['The site must be a communication site', false, 'Such a site cannot be connected at all.'],
      ['The files must first be moved into a channel', false, 'A channel exists only when there is a team. How does one come about?'],
    ],
  },
  askTemplate: {
    q: 'You add the channel <b>Returns</b> to your template Contoso Shop. Two days later, the 40 shops that used it still have no such channel. Why?',
    o: [
      ['A template is used only while a team is made', true, 'There is no link afterwards. Add the channel to the 40 teams with a script. New teams get it from the template.'],
      ['The change needs more than two days', false, 'A change shows within 24 hours, for the next team that somebody makes. What about the old ones?'],
      ['The owners must accept the change', false, 'Nobody is asked, because nothing is sent to them.'],
      ['A templates policy hides the channel', false, 'Such a policy hides whole templates in a list. It never touches a team.'],
    ],
  },
  choice: {
    title: 'Three requests for a team', q: 'Noor answers three requests. For each, she first asks what exists. The case is made up.',
    rows: [
      ['"HR has a group with a mailbox. We want a team."', ['The people and mails are there already', 'A new team would split them in two'], 'Create the team <b>from the group</b>. Nothing has to move.'],
      ['"Repeat last year\'s fair, with a new crew."', ['One team, and it exists', 'It happens once, so a template is too much work'], '<b>Copy</b> it, and leave out the part Members.'],
      ['"Every new project needs the same six channels."', ['It comes again and again', 'Many people make the teams, not one'], 'Make a <b>template</b> from the best project team.'],
    ],
    end: 'what exists, how often is it needed, and by whom? These three questions choose the start.',
  },
  policy: {
    title: 'A templates policy', fields: [
      { k: 'hide', t: 'Hide these templates', multi: true, o: [['project', 'Manage a Project'], ['hospital', 'Hospital'], ['bank', 'Bank Branch'], ['store', 'Manage a Store'], ['shop', 'Contoso Shop']], help: 'Everything you do not choose stays visible.' },
      { k: 'to', t: 'Who gets the policy', o: [['global', 'Everybody (Global)'], ['batch', 'People, in a batch'], ['one', 'One person']] },
    ],
    tasks: [
      { id: '21a-hospital', t: 'Not our trade', q: 'Contoso has shops, and no hospital or bank. <b>Nobody</b> should see those two templates.', want: { hide: ['hospital', 'bank'], to: 'global' }, why: { hide: 'Choose what should <b>disappear</b>. The others stay by themselves.', to: 'This is for the whole company.' }, note: 'With no policy, everybody sees every template. Changes can take 24 hours.' },
      { id: '21a-managers', t: 'Only our own', q: 'The 40 shop managers should see <b>only Contoso Shop</b>. Other people keep all templates.', want: { hide: ['project', 'hospital', 'bank', 'store'], to: 'batch' }, why: { hide: 'You cannot say "show only this". So what do you have to hide?', to: 'Forty people, and nobody else. A group is not possible here.' }, note: 'A template that Microsoft adds next year will be visible until you hide it too.' },
    ],
    end: 'The page is <b>Teams &gt; Templates policies</b> in the Teams admin center.',
  },
  bulk: `Import-Csv .\\teams.csv | ForEach-Object {
  $t = New-Team -DisplayName $_.Name -Visibility $_.Visibility
  Add-TeamUser -GroupId $t.GroupId -User $_.Owner -Role Owner
}`,
  jobs: {
    title: 'Try it: make teams with commands', tasks: [
      { id: '21a-two', t: 'Two shops', q: 'Make two <b>private</b> teams, <b>Shop Harbor</b> and <b>Shop Airport</b>. <b>Ana Lima</b> is an owner of both.', s: '"Shop Harbor", "Shop Airport" | ForEach-Object {\n  $t = New-Team -DisplayName $_ -Visibility Private\n  \n}', a: '"Shop Harbor", "Shop Airport" | ForEach-Object {\n  $t = New-Team -DisplayName $_ -Visibility Private\n  Add-TeamUser -GroupId $t.GroupId -User ana.lima@contoso.com -Role Owner\n}', hint: 'Inside the loop, <code>$t.GroupId</code> is the team just made. Use <code>Add-TeamUser</code> with <code>-Role Owner</code>.', note: 'With 2 names or 200, the script is the same. That is the reason to use PowerShell.' },
      { id: '21a-wrong', t: 'From a group', q: 'This script gives the <b>Works Council</b> a second group, far away from its files. <b>Change it</b>, so that the team is added to the group that exists.', s: '$group = Get-UnifiedGroup -Identity "Works Council"\nNew-Team -DisplayName "Works Council" -Visibility Private', a: '$group = Get-UnifiedGroup -Identity "Works Council"\nNew-Team -GroupId $group.ExternalDirectoryObjectId', hint: 'Use <code>-GroupId</code>, and leave out name and visibility. In Exchange the identifier is <code>ExternalDirectoryObjectId</code>.', note: 'Name, privacy, and members come from the group, so you may not send them again.' },
      { id: '21a-outlook', t: 'Show in Outlook', q: 'Marketing wants to see its team mailbox in Outlook. A team made in Teams is hidden there. <b>Show the group Marketing.</b>', s: 'Get-UnifiedGroup -Identity "Marketing"', a: 'Set-UnifiedGroup -Identity "Marketing" -HiddenFromExchangeClientsEnabled:$false', hint: '<code>Set-UnifiedGroup</code> with <code>-HiddenFromExchangeClientsEnabled:$false</code>.', note: 'Read the name slowly: hidden is false, so it is shown. This command belongs to Exchange Online.' },
      { id: '21a-count', t: 'Templates', q: 'Which templates come with <b>more than 5 channels</b>?', s: 'Get-CsTeamTemplateList', a: 'Get-CsTeamTemplateList | Where-Object ChannelCount -GT 5', hint: 'Filter the property <code>ChannelCount</code> with <code>-GT</code>, which means greater than.', note: 'This list also shows templates that a policy hides from your users.' },
    ],
  },
  graph: {
    title: 'Try it: copy and template through Graph', tasks: [
      { id: '21a-copy', t: 'Copy a team', setup: CHANNELS, q: 'Make <b>Summer Sale 2026</b> from last year\'s team, with everything that can be copied <b>except the people</b>. The script copies too much.', s: COPY('apps,channels,members,settings,tabs'), a: COPY('apps,channels,settings,tabs'), hint: 'Look at <code>partsToClone</code>. Which of the five words brings Hugo, Ines, and Ana along?', note: 'Graph answers 202: accepted. Ask for the state about every 5 seconds until it says succeeded.' },
      { id: '21a-template', t: 'From a template', q: 'This request makes a plain team. Shop Harbor should start with the channels of the template <b>Manage a Store</b>. Its identifier ends in <b>retailStore</b>.', s: SHOP('standard'), a: SHOP('retailStore'), hint: 'Change one word in the first line of the body.', note: 'Look at the result with <code>Get-Team -DisplayName "Shop Harbor" | Get-TeamChannel</code>.' },
      { id: '21a-put', t: 'Team for a group', q: 'Give the group <b>Works Council</b> its team with a Graph request. The method is wrong.', s: `$id = (Get-MgGroup -Filter "displayName eq 'Works Council'").Id\nInvoke-MgGraphRequest -Method POST -Uri "${G}/groups/$id/team"`, a: `$id = (Get-MgGroup -Filter "displayName eq 'Works Council'").Id\nInvoke-MgGraphRequest -Method PUT -Uri "${G}/groups/$id/team"`, hint: 'You put a team <b>on</b> something that is there already.', note: 'The address names the group. So the group stays the same, and gets a team.' },
    ],
  },
};
const KIND = ['', 'Private', 'Public', 'Org-wide'], TOOL = ['', 'Admin center', 'Teams app', 'PowerShell', 'Graph'], FROM = ['', 'Group', 'Site', 'Copy'], CHECK = ['Check', 'Asked in which plan'], NAME = ['Template', 'ID ends in', 'Channels besides General'], VS = ['', 'Team template', 'Templates policy'], WAYS = ['You want', 'Command or request'];

export default {
  id: '2-1a', minutes: 60, widgets: { teamstart, fourtools },
  summary: 'Plan a rollout with Teams Advisor, choose the best start for a new team, and give many people the same start with templates.',
  sections: [
    { id: 'advisor', title: 'Plan with Teams Advisor', covers: [0], html: `
<p class="lede">A rollout has many small jobs, and it is easy to forget one. Teams Advisor gives you a ready plan, and checks if your organization is prepared.</p>
<ol><li><b>Open it:</b> Teams admin center, <b>Planning &gt; Teams Advisor</b>. Or <b>Start</b> on the Dashboard card Deploying Teams workload.</li><li><b>Add a plan:</b> start with <b>Chat, teams, channels, and apps</b>. Meetings and conferencing comes second.</li><li><b>Read the assessment:</b> a green tick is fine, an orange triangle needs a look.</li><li><b>Add the project team</b>, and deploy. Then assign the tasks in Teams.</li></ol>
<div data-w="sorter" data-d="advisor"></div>
<h3>What it checks</h3>
${table(CHECK, [['Own domain name, licenses for Teams, Exchange, and SharePoint, guest access, external access', 'Every plan'], ['Group naming policy, group expiration policy', 'Chat, teams, channels, and apps'], ['Licenses for Audio Conferencing', 'Meetings and conferencing']])}
<div class="callout trap"><b>Orange is not always wrong</b> No expiration policy can be your choice. After a change, a check can stay orange for up to 24 hours.</div>
<ul class="dense"><li><b>Not in the menu?</b> You have no Teams license. The tasks also need Planner and Forms.</li><li><b>An error when you start?</b> The Deployment team exists already. Ask its owner to add you.</li><li><b>The welcome post</b> in General comes from a bot, with links and next steps.</li></ul>
<details class="deep"><summary>Small print: plans, licenses, and clouds</summary><div><ul class="dense"><li><b>Smallest license:</b> Microsoft 365 Business Basic.</li><li><b>Other plans:</b> an old Skype for Business upgrade, and Education, only for schools.</li><li><b>Clouds:</b> not in GCC High and DoD. In GCC the survey is not pinned as a tab.</li><li><b>Stream licenses</b> are still on the list of checks for meetings. Parts of Advisor are old.</li></ul></div></details>` },
    { id: 'make', title: 'Four ways to create a team', covers: [1], html: `
<p class="lede">You can make the same team in four places. Ask who does it, how many teams there are, and whether a person sits at the keyboard.</p>
<div data-w="fourtools" data-d="x"></div>
<h3>What each tool can do at once</h3>
${table(TOOL, [['Name, privacy', 'Yes', 'Yes', 'Yes', 'Yes'], ['Label', 'Yes', 'Yes', 'No', 'No'], ['First channel', 'No', 'Yes', 'Afterwards', 'Yes'], ['Template', 'No', 'Yes', 'Only for schools', 'Yes'], ['People', 'Yes', 'Yes', 'Afterwards', 'Yes'], ['Finished', 'At once', 'At once', 'At once', '202, then ask']])}
<div class="callout note"><b>A label with PowerShell or Graph</b> Make a Microsoft 365 group with the label first. Then add the team to this group.</div>
<ul class="dense"><li><b>Who may:</b> in the app, everybody who may create groups (lesson 1.3a). In the admin center, a Teams Administrator.</li><li><b>Owners:</b> whoever makes a team owns it. Give it a second owner at once.</li><li><b>Graph</b> needs the permission ${c('Team.Create')}. An app without a user must name an owner.</li><li><b>${c('New-Team')}</b> makes a private team unless you say otherwise. Signed in with a certificate, it needs ${c('-Owner')}.</li></ul>
<h3>Private, public, or org-wide</h3>
${table(KIND, [['Who gets in', 'Added or approved', 'Anyone in the organization', 'Everybody, by itself'], ['Who makes it', 'Anyone allowed', 'Anyone allowed', 'Global Administrator'], ['Largest size', '25,000', '25,000', '10,000'], ['Leave', 'Yes', 'Yes', 'No'], ['Guests', 'Yes', 'Yes', 'Not added by itself']])}
<div data-w="ask" data-d="askPublic"></div>
<details class="deep"><summary>More about org-wide teams, and all limits</summary><div><ul class="dense">
<li><b>Five</b> org-wide teams are possible in one organization. A new tenant with up to 5,000 users can get one by itself.</li><li><b>Owners</b> are the Global and Teams Administrators. Owners can remove a person, but nobody can leave.</li><li><b>Not added:</b> guests, blocked accounts, room and equipment accounts, shared mailboxes.</li><li><b>An existing team</b> can become org-wide. An org-wide team cannot be copied.</li>
<li><b>A team:</b> 25,000 members, 100 owners, 1,000 channels. Deleted channels count for 30 days.</li><li><b>A person:</b> in 1,000 teams, archived ones too. A user can create 250 directory objects, a Global Administrator 500,000.</li><li><b>The organization:</b> 500,000 teams, archived ones too.</li><li><b>Over 10,000 members</b>, nobody can mention the whole team or channel.</li></ul></div></details>` },
    { id: 'exist', title: 'Start from what exists', covers: [2], html: `
<p class="lede">People and files are often there before the team. Adding Teams keeps them. Copying a team repeats its structure, without the content.</p>
${table(FROM, [['Group', '<b>The same one</b>', '<b>The one of the site</b>', 'A new one'], ['Files', 'Stay', 'Stay', '<b>Never copied</b>'], ['People', 'Stay', 'Stay', 'If you choose it'], ['Channels, tabs, apps', 'New', 'New', 'If you choose it'], ['Messages', 'Mails stay', 'None', '<b>Never copied</b>'], ['You are', 'Owner of the group', 'Owner of the site', 'Member of the team']])}
<h3>What each start asks for</h3>
<ul class="dense"><li><b>A group:</b> fewer than 10,000 members, at least one owner, no team yet, and not from Viva Engage.</li><li><b>A modern team site</b> has a group already. A <b>classic</b> one first needs <b>Connect to new Microsoft 365 group</b>.</li><li><b>Never possible:</b> communication sites, the root site, and subsites.</li><li><b>A copy:</b> shared channels stay behind, and each tab must be set up again.</li></ul>
<div data-w="ask" data-d="askSite"></div>
<div data-w="pick" data-d="start4"></div>
<details class="deep"><summary>Where you find it in the Teams app</summary><div><ul class="dense"><li><b>Group or copy:</b> New items (+), New team, <b>More create team options</b>. Then <b>From a group</b> or <b>From another team</b>.</li><li><b>Site:</b> open the site as an owner, and add Microsoft Teams there.</li><li><b>Copy:</b> tick channels, tabs, settings, apps, and members, each by itself.</li></ul></div></details>` },
    { id: 'template', title: 'Start from a template', covers: [3], html: `
<p class="lede">A template is a finished structure of channels, tabs, and apps. It helps teams of the same kind to look alike, whoever makes them.</p>
<div class="l21a-c"><div><b>Comes with it</b><ul><li>Channels, tabs, apps</li><li>Name, description, privacy</li><li>Team settings</li></ul></div><div><b>You add it yourself</b><ul><li>Members and team picture</li><li>Files and connectors</li><li>Channel settings</li><li>Private and shared channels</li></ul></div></div>
<h3>Some that Microsoft offers</h3>
${table(NAME, [['<b>Manage a Project</b>', c('ManageAProject'), 'Announcements, Resources, Planning'], ['<b>Onboard Employees</b>', c('OnboardEmployees'), 'Announcements, Employee Chat, Training'], ['<b>Organize Help Desk</b>', c('OrganizeHelpDesk'), 'Announcements, FAQ'], ['<b>Manage a Store</b>', c('retailStore'), 'Shift Handoff, Store Readiness, Learning'], ['<b>Frontline Collaboration</b>', c('Frontline'), 'Announcements, Shift Handoff, Operations, Learning']])}
<div data-w="ask" data-d="askTemplate"></div>
<ul class="dense"><li><b>Afterwards</b> the owner can change everything. A template forces nothing.</li><li><b>In the app:</b> New items (+), New team, choose a template, look at its channels, give it a name.</li></ul>
<details class="deep"><summary>The other templates, and the full identifier</summary><div><p>Every built-in identifier starts with ${c('com.microsoft.teams.template.')}.</p><ul class="dense"><li><b>For everybody:</b> Manage an Event, Adopt Office 365, Incident Response, Crisis Communications.</li><li><b>For one trade:</b> Bank Branch, Patient Care, Hospital, Quality and Safety, Retail for Managers, Manage Volunteers.</li><li><b>Seven also bring a SharePoint template</b> with pages and lists: project, event, onboarding, help desk, crisis, store, and retail managers.</li></ul></div></details>` },
    { id: 'choose', title: 'Choose the start', covers: [2, 3], html: `
<p class="lede">Now put it together. Three questions lead you: what exists, how often is it needed, and who needs it?</p>
<div data-w="worked" data-d="choice"></div>
<p>In this figure you see at once what each start brings along.</p>
<div data-w="teamstart" data-d="x"></div>` },
    { id: 'manage', title: 'Your own templates, and who sees them', covers: [4], html: `
<p class="lede">Two different things have nearly the same name. The template says what is <b>in</b> a new team. The policy says who can <b>see</b> which template.</p>
${table(VS, [['Question', 'What does the new team contain?', 'Which templates can Ana pick?'], ['Set for', 'The whole organization', 'People'], ['Place', 'Teams &gt; Team templates', 'Teams &gt; Templates policies'], ['Starts with', '15 from Microsoft', 'Nothing hidden'], ['Limit', '15 channels, 20 tabs per channel, 50 apps', '100 hidden templates'], ['Shows after', 'Up to 24 hours', 'Up to 24 hours']])}
<h3>Make a template</h3>
<ol><li><b>Teams &gt; Team templates &gt; Add.</b></li><li>Start with an empty one, from an <b>existing team</b>, or from an <b>existing template</b>.</li><li>Give it a name, a short and a long description, and a language.</li><li>Add channels, tabs, and apps. Then <b>Submit</b>.</li></ol>
<div class="callout trap"><b>You cannot edit a template from Microsoft</b> Duplicate it, change the copy, and hide the original with a policy.</div>
<h3>Hide templates</h3>
<div data-w="form" data-d="policy"></div>
<ul class="dense"><li><b>A policy hides, it never allows.</b> New templates are visible until you hide them too.</li><li><b>Not for groups.</b> Assign it to people, one by one or in a batch (lesson 1.3b).</li><li><b>Hiding all of them</b> does not stop new teams. <b>From scratch</b> is still there.</li></ul>` },
    { id: 'shell', title: 'With PowerShell and Graph', covers: [1, 2, 3], html: `
<p class="lede">For one team, use the app or the admin center. For fifty, let a script do it. Lesson 1.3c explains how to read these commands.</p>
${table(WAYS, [['A new team', `${c('New-Team -DisplayName')} or ${c('POST /teams')}`], ['A team for a group', `${c('New-Team -GroupId')} or ${c('PUT /groups/{id}/team')}`], ['A copy', `${c('Copy-MgTeam')} or ${c('POST /teams/{id}/clone')}`], ['A team from a template', `${c('New-MgTeam')} or ${c('POST /teams')}, with ${c("teamsTemplates('...')")}`], ['The list of templates', c('Get-CsTeamTemplateList')]])}
<p>This makes a team for each line of a file, and gives it an owner.</p>
<div data-w="pscode" data-d="bulk"></div>
<div data-w="pwsh" data-d="jobs"></div>
<div data-w="pwsh" data-d="graph"></div>
<details class="deep"><summary>More commands for templates</summary><div><ul class="dense"><li>${c('Get-CsTeamTemplate')} shows one template as text, which you can save and change.</li><li>${c('New-CsTeamTemplate')} makes a template from such a text. There are also ${c('Update-')} and ${c('Remove-CsTeamTemplate')}.</li><li><b>Templates policy:</b> assign it with ${c('New-CsBatchPolicyAssignmentOperation')} and the type ${c('TeamsTemplatePermissionPolicy')}. Create it in the admin center.</li></ul></div></details>` },
  ],
  data: { ...data, x: {} },
  traps: [
    { t: '"Advisor sets up Teams for you."', d: 'It makes one team with a plan, and shows what is missing. Every setting is still yours to change.' },
    { t: '"The group has files, so I make a team and move them."', d: 'Add the team to the group. Its files, people, and mails stay where they are.' },
    { t: '"I copy the team as a backup."', d: 'A copy has no files and no posts. It repeats the structure only.' },
    { t: '"Any SharePoint site can get a team."', d: 'Communication sites, the root site, and subsites cannot. A classic site needs a group first.' },
    { t: '"Connecting a site to a group makes a team."', d: 'It makes only the group. Adding Teams is a second step.' },
    { t: '"I change the template, and all teams follow."', d: 'A template works once, at the start. Older teams need a script.' },
    { t: '"The templates policy goes to the group Nurses."', d: 'This type cannot go to a group. Use a batch.' },
    { t: '"202 means the team is ready."', d: 'It means accepted. Ask for the state again until it says succeeded.' },
  ],
  cards: [
    ['Path to Teams Advisor', 'Teams admin center, Planning, Teams Advisor'],
    ['What Teams Advisor creates', 'A team named Deployment, a channel for each workload, a Planner plan, a Forms survey'],
    ['First plan to choose in Advisor', 'Chat, teams, channels, and apps'],
    ['Teams Advisor is missing in the menu', 'You have no Teams license'],
    ['Error when a second person starts a plan in Advisor', 'The Deployment team exists. Its owner must add you'],
    ['Best tool for one team for somebody else', 'Teams admin center'],
    ['Best tool when an app makes the teams', 'Microsoft Graph'],
    ['Default privacy with New-Team', 'Private'],
    ['Org-wide team: size, number, who creates it', 'Up to 10,000 users, five per organization, Global Administrator'],
    ['Largest team, and most owners', '25,000 members, 100 owners'],
    ['Group that can get a team', 'Fewer than 10,000 members, an owner, no team yet, not from Viva Engage'],
    ['Classic SharePoint site to team', 'Connect to new Microsoft 365 group, then add Teams'],
    ['Sites that can never get a team', 'Communication sites, the root site, subsites'],
    ['Five parts you can choose for a copy', 'Channels, tabs, settings, apps, members'],
    ['Never part of a copied team', 'Files, posts, shared channels'],
    ['State of the tabs after copying a team', 'They must be set up again'],
    ['A template does not carry', 'Members, picture, files, connectors, channel settings, private and shared channels'],
    ['Limits of a custom template', '15 channels, 20 tabs per channel, 50 apps'],
    ['Change a template from Microsoft', 'Duplicate it, and change the copy'],
    ['What a templates policy does', 'Hides templates, up to 100. All others stay visible'],
    ['Assign a templates policy', 'To a person or in a batch, not to a group. Up to 24 hours'],
    ['Team for an existing group, with PowerShell and Graph', 'New-Team -GroupId, or PUT /groups/{id}/team'],
    ['Copy a team with Graph', 'POST /teams/{id}/clone, or Copy-MgTeam'],
    ['Make a team group visible in Outlook', 'Set-UnifiedGroup -HiddenFromExchangeClientsEnabled:$false'],
  ],
  quiz: [
    { q: 'A new administrator starts a Teams rollout. They want a ready list of tasks, a place for the project, and a survey for users. What should they use?', o: ['Network planner', 'Teams Advisor', 'A templates policy', 'Call quality dashboard'], a: 1, why: 'Advisor builds a Deployment team with a Planner plan and a Forms survey. The network planner only calculates bandwidth.' },
    { q: 'Kira starts a plan in Teams Advisor and gets an error. Omar used Advisor last week without a problem. What should happen?', o: ['Kira gets the Global Administrator role', 'The Deployment team is deleted', 'Omar adds Kira to the Deployment team', 'Kira waits 24 hours'], a: 2, why: 'There is one Deployment team, and Omar owns it. Once Kira is in it, she can work with it. Deleting it would destroy the plan.' },
    { q: 'In Advisor, the check for the group expiration policy shows an orange triangle. What does this mean?', o: ['Advisor will create a policy for you', 'The rollout cannot start before this is fixed', 'Some teams have expired already', 'No policy is set, and you decide if you need one'], a: 3, why: 'Advisor recommends and never changes a setting. Having no expiration policy can be a choice.' },
    { q: 'An HR application must make a team for each new project, at any hour, without a person. What should the developers use?', o: ['Microsoft Graph', 'Teams admin center', 'Teams Advisor', 'A templates policy'], a: 0, why: 'Graph is made for apps that work alone. The admin center always needs somebody who fills in the form.' },
    { q: 'Creating groups is limited to a few people. Dan is a manager outside that circle and needs one team. What should you do?', o: ['Allow everybody to create groups', 'Give Dan the Teams Administrator role until the team exists', 'Create an org-wide team for Dan', 'Create the team in the admin center, with Dan as owner'], a: 3, why: 'An administrator makes the one team and hands it over. A role or an open door would give far more than one team.' },
    { q: 'An app sends a request to create a team, and Graph answers 202. The next line adds a channel and fails. Why?', o: ['The team is not finished yet', '202 means that the request was wrong', 'Channels cannot be added with Graph', 'The app has no license'], a: 0, why: '202 means accepted. The app has to ask for the state until it says succeeded.' },
    { q: 'A company with 6,000 employees wants a team with everybody in it, always up to date. Who can create an org-wide team?', o: ['Every owner of a team', 'Teams Administrator', 'Global Administrator', 'Groups Administrator'], a: 2, why: 'The company is below the limit of 10,000 users, and only a Global Administrator can create this type of team.' },
    { q: 'Finance has a Microsoft 365 group with a mailbox and five years of files. It needs a team. What should you do?', o: ['Copy another team, and name it Finance', 'Create the team from the group', 'Make a new team, and move the files', 'Connect the site to a new group'], a: 1, why: 'The team is added to the same group, so nothing moves. The site already has its group.' },
    { q: 'You must give a team to a classic SharePoint site that has no group. Put the first step first: what do you do now?', o: ['Add Teams to the site', 'Copy the files to OneDrive', 'Change the site into a communication site first', 'Connect the site to a new Microsoft 365 group'], a: 3, why: 'A team needs a group. When the site is connected, you can add Teams. A communication site could never be connected.' },
    { q: 'You read this script. What will be missing in the new team?', x: '$p = @{\n  displayName  = "Fair 2027"\n  partsToClone = "apps,channels,tabs"\n}\nCopy-MgTeam -TeamId $id -BodyParameter $p', o: ['The members of the old team', 'The standard channels', 'The installed apps', 'The tabs in the channels'], a: 0, why: 'Only the three named parts are copied. Members and settings are not on the list. The tabs come along, but must be set up again.' },
    { q: 'Which two things can you <b>not</b> bring into a new team when you copy an existing one?', o: ['Files', 'Members', 'Installed apps', 'Posts in the channels'], a: [0, 3], why: 'A copy repeats the structure, and members if you choose them. The content stays in the old team.' },
    { q: 'Fifty project leaders will each make a team this year. All teams must start with the same channels, tabs, and apps. What should you prepare?', o: ['A policy package', 'A custom team template', 'One team that they all copy', 'A dynamic group'], a: 1, why: 'Everybody can pick the template. To copy a team, all fifty would have to be in it. A policy package gives permissions, not channels.' },
    { q: 'A team is made from a template. The manager says that the private channel "Salaries" is missing. What is the reason?', o: ['A templates policy hides the channel', 'It appears within 24 hours', 'Templates do not support private channels', 'The manager is no owner'], a: 2, why: 'Private and shared channels are not part of a template. An owner adds the channel to the new team.' },
    { q: 'You want the built-in template "Manage a Project" with one more channel. What should you do?', o: ['Edit the built-in template in the Teams admin center', 'Add the channel with a templates policy', 'Create a policy package', 'Make a new template from it, and change that one'], a: 3, why: 'Built-in templates cannot be edited, only duplicated. A templates policy can then hide the original.' },
    { q: 'Nurses should see only two of all templates. Which plan works?', o: ['A policy that hides the others, assigned to the nurses in a batch', 'A policy that allows only the two templates, assigned to the group Nurses', 'Deleting the other templates', 'A setup policy with the two templates pinned'], a: 0, why: 'A templates policy only hides, and it cannot go to a group. Setup policies are for apps.' },
    { q: 'You finish a custom template at 9:00. At 10:00 a user does not see it. No templates policy was ever changed. What should you do?', o: ['Create the template again', 'Assign it to the user', 'Wait up to 24 hours', 'Shorten its description'], a: 2, why: 'New templates can take up to 24 hours, and are visible to everybody by default. A template itself is never assigned.' },
  ],
};
