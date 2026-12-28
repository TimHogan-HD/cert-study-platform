// Lesson 2.3a: who can use an app, who has it installed and pinned, what data it may read, and the look of the store page.
// First of two lessons about apps: control them (here), extend Teams with them (2.3b).
import { appgates, storelook } from './fig-2-3a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || l === SP ? ' stk' : ''}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const MARKETING = '$group = (Get-MgGroup -Filter "displayName eq \'Marketing\'").Id\n', RETAIL = MARKETING.replace('Marketing', 'All Retail'), APP = n => `$app = (Get-TeamsApp -DisplayName "${n}").Id\n`;

const data = {
  start: {
    problem: 'Ines asks for a planning app. You find it in the Teams admin center, and it says Allowed. She still cannot use it, and a colleague sees a request for approval. <b>What else must be right?</b>',
    idea: 'An app passes <b>several gates</b> before it reaches a person. To let it in, every gate must be open. To stop it, one closed gate is enough.',
    points: ['<b>Status:</b> is the app allowed at all?', '<b>Availability:</b> may this person use it?', '<b>Consent:</b> may it read our data?', '<b>Setup policy:</b> only arranges what got through'],
    know: ['Find the gate that keeps an app from a person', 'Set a default for thousands of apps, and exceptions for a few', 'Tell available, installed, and pinned apart', 'Say who may approve which data access'],
  },
  example: {
    title: 'The poll app that only some can add', q: 'Liam in Support wants Litware Polls. Hugo in Marketing uses it every day. This case is made up.',
    rows: [
      ['On <b>Manage apps</b>, the status is Allowed.', ['Block and allow it again?', 'Hugo uses it, so the first gate is open', 'The difference is the person'], 'Look at the app\'s tab <b>Users and groups</b>.'],
      ['Available to: <b>Specific users or groups</b>, with the group Marketing.', 'Liam is in Support. The app was saved by hand, so the org-wide default does not reach it.', 'Leave the default alone. This is about one app.'],
      ['The owner of the app agrees that Support may have it.', ['Choose Everyone, because it is faster?', 'Then guests get it too', 'Add one group instead'], 'Add the Support group, and tell Liam to wait up to 24 hours.'],
    ],
    script: '# who may use it now?\n$app = (Get-TeamsApp -DisplayName "Litware Polls").Id\n(Get-M365TeamsApp -Id $app).AvailableTo\n\n# add one more group ($support holds its identifier)\nUpdate-M365TeamsApp -Id $app -AppAssignmentType UsersAndGroups -OperationType Add -Groups $support',
    end: 'compare a person who has the app with one who does not. What differs names the gate.',
  },
  askDefault: {
    q: 'You turn the default for third-party apps off. A day later, one of these apps still works for the whole company. Why?',
    o: [
      ['The switch only counts for apps that come later', false, 'That was so before the change to app centric management, with two switches. Today one switch covers old and new apps. What makes this app special?'],
      ['The app is pinned by a setup policy', false, 'A pin places an app. Can it open a gate that is closed?'],
      ['Somebody once saved its availability by hand', true, 'The default only fills in where nobody made a choice. This app was saved as Everyone, so you change the app itself.'],
      ['The app is installed, so it stays', false, 'An app needs to be available, also when it is installed. Who decided that it is available here?'],
    ],
  },
  askPin: {
    q: 'A setup policy pins only the app Shelf Check. On PCs it shows up. On phones the app bar has not changed. Why?',
    o: [
      ['The policy needs at least two pinned apps for phones', true, 'With fewer than two, the mobile app ignores the list and keeps what it had. Add a second app.'],
      ['Setup policies are only for the desktop app', false, 'Phones show pinned apps at the bottom, so policies reach them. Count what is in this policy.'],
      ['The staff must allow the app on the phone first', false, 'If the app were not allowed, would it show on their PCs?'],
      ['User pinning is off', false, 'Off means that people cannot arrange the bar themselves. Would that keep an admin\'s pin away?'],
    ],
  },
  askConsent: {
    q: 'You are a Teams Administrator. You allow an app for everyone, yet users see that an admin must approve it. What is missing?',
    o: [
      ['The change has not arrived yet', false, 'If the app had not arrived, they could not start it. What does the message ask for?'],
      ['The app must be in the setup policy', false, 'A pin saves people a search. Does it give an app access to mail or files?'],
      ['The users need another license', false, 'Then the message would speak about buying. This one speaks about access.'],
      ['A Global Administrator must approve its data access', true, 'Using an app and reading company data are two decisions. The second can expose everything, so the admin center leaves it to the highest role.'],
    ],
  },
  recall: { id: '23a', items: [
    ['Which gates does an app pass, and which rule holds for them?', ['All must be open, and one closed gate stops the app:', 'Status: allowed or blocked', 'Availability, by hand or by default', 'Consent to its data access']],
    ['Why does an app ignore the org-wide default?', 'Somebody saved its availability by hand, or blocked it. The default only counts for new apps and for apps that nobody edited.'],
    ['How do available, installed, and pinned differ?', ['Three steps, each more convenient:', 'Available: the person may add it', 'Installed: it is there without any action', 'Pinned: it has a place in the bar']],
    ['How do you give an app to guests?', 'Set it to Everyone. A list of users or groups never counts for guests, even when they are in the group.'],
    ['An app wants to read the messages of one team. Who approves that?', 'The owner of that team, with resource-specific consent. Approval for the whole organization would open far more than needed.'],
  ] },
  touch: { id: '23a-touch', title: 'What does the switch change?', q: 'You turn <b>Let users install and use available apps by default</b> off for third-party apps. Which apps does nobody get any more <b>because of this switch</b>?', cols: ['App', 'Before'], rows: [
    { c: ['<b>Adatum Notes</b>', 'New in the store since this morning'], hit: true, why: 'New apps follow the default.' },
    { c: ['<b>Fabrikam Boards</b>', 'Never edited. 200 people use it'], hit: true, why: 'Nobody made a choice for this app, so the default decides. How many use it does not matter.' },
    { c: ['<b>Litware Polls</b>', 'Saved for the group Marketing'], hit: false, why: 'Saved by hand. Marketing keeps it.' },
    { c: ['<b>Northwind Signs</b>', 'Saved by an admin as Everyone'], hit: false, why: 'Also saved by hand. To stop it, change the app itself.' },
    { c: ['<b>Woodgrove Pay</b>', 'Blocked last year'], hit: false, why: 'It was stopped before. The switch changes nothing here.' },
    { c: ['<b>Tailwind Maps</b>', 'Never edited. Pinned by a setup policy'], hit: true, why: 'A pin is not a choice about availability. The app follows the default, and the pin does nothing.' },
    { c: ['<b>Shelf Check</b>', 'Made by your own company, never edited'], hit: false, why: 'Custom apps have a switch of their own.' },
  ], ok: 'The default fills in where nobody made a choice for the single app.' },
  aims: { title: 'Which setting reaches the goal?', items: [
    { q: 'Sales may use an app, if somebody wants to.', o: ['Install it for Sales', 'Availability for Sales', 'A setup policy for Sales'], a: 1, why: 'Available means that they may add it from the store.' },
    { q: 'Sales should have an app without doing anything.', o: ['Install it for Sales', 'Availability for Sales', 'The org-wide default'], a: 0, why: 'Installing also makes it available to them, so one step is enough.' },
    { q: 'Shop staff should see their app first in the app bar.', o: ['Install it for them', 'Add it to their team', 'A setup policy'], a: 2, why: 'Only a setup policy pins. The app must be available to them too.' },
    { q: 'Every project team made from now on should contain an app.', o: ['Add to team', 'A team template', 'A setup policy'], a: 1, why: 'A template works for future teams. Add to team works for teams that exist.' },
    { q: 'One existing team should get an app.', o: ['Add to team', 'A team template', 'Customize store'], a: 0, why: 'Open the app on Manage apps, then Add to team.' },
    { q: 'New third-party apps must not appear before you reviewed them.', o: ['Block each new app', 'A setup policy', 'The org-wide default'], a: 2, why: 'Turn the default for third-party apps off. Then allow single apps.' },
  ] },
  consent: { title: 'Who can approve this?', buckets: ['An admin only', 'Each user, if you let them', 'The owner of the team', 'A member of the chat'], items: [
    ['Read all mailboxes, with nobody signed in', 'An admin only', 'An application permission. It can never count as low risk.'],
    ['Read all users in the company, as an application permission', 'An admin only', 'Application permissions always need an admin.'],
    ['Read the profile of the user who signed in, set as low risk', 'Each user, if you let them', 'A delegated permission that you classed as low risk.'],
    ['Read the messages of this team: ChannelMessage.Read.Group', 'The owner of the team', 'The ending .Group means one team.'],
    ['Create channels in this team: Channel.Create.Group', 'The owner of the team', 'The ending .Group means one team.'],
    ['Read the messages of this chat: ChatMessage.Read.Chat', 'A member of the chat', 'The ending .Chat means one chat.'],
  ] },
  shell: {
    title: 'Try it: apps with PowerShell', tasks: [
      { id: '23a-look', t: 'Who has it?', q: 'Liam asks who may use <b>Litware Polls</b>. Show the app with its availability. The variable <code>$app</code> already holds its identifier.', s: APP('Litware Polls'), a: `${APP('Litware Polls')}Get-M365TeamsApp -Id $app`, need: ['AvailableTo'], hint: 'The command is <code>Get-M365TeamsApp</code>, and it wants <code>-Id</code>.', note: 'UsersandGroups means a list. (Get-M365TeamsApp -Id $app).AvailableTo shows the groups in it.' },
      { id: '23a-group', t: 'One group', q: 'Everyone can use <b>Fabrikam Boards</b> today. <b>Limit it to Marketing.</b>', s: APP('Fabrikam Boards') + MARKETING, a: `${APP('Fabrikam Boards')}${MARKETING}Update-M365TeamsApp -Id $app -AppAssignmentType UsersAndGroups -OperationType Add -Groups $group`, hint: 'Use <code>Update-M365TeamsApp</code> with <code>-AppAssignmentType UsersAndGroups</code>. Then say what to do with the list: <code>-OperationType Add</code> and <code>-Groups</code>.', note: 'From now on, the org-wide default does not touch this app.' },
      { id: '23a-install', t: 'Install it', q: 'Shop staff need <b>Shelf Check</b> without doing anything. Nobody may use it yet. <b>Install it for the group All Retail.</b>', s: APP('Shelf Check') + RETAIL, a: `${APP('Shelf Check')}${RETAIL}Update-M365TeamsApp -Id $app -AppInstallType UsersAndGroups -InstallForOperationType Add -InstallForGroups $group`, hint: 'The parameters for installing have their own names: <code>-AppInstallType</code>, <code>-InstallForOperationType</code>, <code>-InstallForGroups</code>.', note: 'Installing also made it available to the group. Look at AvailableTo.' },
      { id: '23a-block', t: 'Block it', q: 'Boards has a security hole. <b>Block it for everybody.</b> Do not change who it is available to.', s: APP('Fabrikam Boards'), a: `${APP('Fabrikam Boards')}Update-M365TeamsApp -Id $app -IsBlocked $true`, hint: 'The setting is <code>-IsBlocked</code>. Write <code>$true</code> with the dollar sign.', note: 'With $false, the app comes back for the same people as before.' },
    ],
  },
};
const FOUR = ['', 'Org-wide settings', 'The app\'s availability', 'Setup policy'], SEC = ['Section', 'What it decides'], ST = ['Step', 'What the person sees', 'Where you set it'], WHO = ['Available to', 'Who can use it', 'Guests'], SP = ['Setting', 'Global policy at the start', 'Good to know'], CO = ['', 'Admin consent', 'User consent', 'Resource-specific'], BL = ['Way', 'Effect'], LOOK = ['Item', 'Size', 'File', 'Shows'], OLD = ['Before', 'After the move'];

export default {
  id: '2-3a', minutes: 50, widgets: { appgates, storelook },
  summary: 'Decide which apps your people can use, put the right ones in front of them, and keep control of the data that apps may read.',
  sections: [
    { id: 'four', title: 'Three settings that sound alike', covers: [0, 1], html: `
<p class="lede">Teams has thousands of apps. You cannot judge each one, so you set a default, make exceptions, and arrange the important ones.</p>
${table(FOUR, [['<b>Answers</b>', 'What happens to apps nobody looked at?', 'Who can use <b>this app</b>?', 'What is pinned for <b>this person</b>?'], ['<b>Counts for</b>', 'The whole organization, for each kind of app', 'One app', 'A user or a group'], ['<b>Can install</b>', 'No', 'Yes', 'No longer'], ['<b>Can pin</b>', 'No', 'No', 'Yes'], ['<b>Arrives after</b>', 'A few hours', 'Up to 24 hours, rarely 6 days', 'A few hours']])}
<p>The apps come in four kinds:</p>
<ul class="dense"><li><b>Core:</b> parts of Teams itself, such as Chat and Calendar.</li>
<li><b>Microsoft:</b> Planner or Bookings, for example.</li>
<li><b>Third-party:</b> made by other companies, from the store.</li>
<li><b>Custom:</b> made for your company only. Lesson 2.3b shows how they get in.</li></ul>
<div data-w="worked" data-d="example"></div>
<details class="deep"><summary>Where are the app permission policies?</summary><div>
<p>Older books use <b>app permission policies</b>: lists of allowed apps, given to users. <b>App centric management</b> replaces them, so now you choose people for each app.</p>
${table(OLD, [['A custom permission policy', 'One security group with its users, assigned to the allowed apps'], ['A blocked app', 'Shows as unblocked, but available to <b>No one</b>'], ['An app allowed for all', 'Available to Everyone'], ['Consent already given', 'Stays'], ['Installs in a setup policy', 'Existing ones stay and can only be deleted. They do not move to the new page']])}
<ul class="dense"><li>Tenants move by themselves since April 2025, and there is no way back.</li>
<li>Check apps that Global allowed and a custom policy blocked. Their result after the move can surprise you.</li>
<li>A tenant that has not moved still uses the policies, with Allow all, Allow specific, Block specific, and Block all.</li>
<li>Permission policies cannot be assigned to groups.</li></ul></div></details>
<details class="deep"><summary>The same apps in the Microsoft 365 admin center</summary><div><ul class="dense">
<li><b>Unified app management</b> links the Teams admin center with <b>Integrated apps</b> in the Microsoft 365 admin center.</li>
<li>With it, one change in either place is enough. Without it, set both places the same.</li>
<li><b>Built-in Teams agents,</b> such as Facilitator, have their own page: <b>Teams apps &gt; Built-in Teams agents</b>. The switch for Microsoft apps does not control them.</li></ul></div></details>` },
    { id: 'org', title: 'The default for all apps', covers: [0], html: `
<p class="lede">The org-wide app settings answer one question: what happens to an app until you decide about it?</p>
${table(SEC, [['<b>Tailored apps</b>', '<b>Show tailored apps</b> pins the most useful apps for people with a frontline license (F license)'], ['<b>Microsoft apps</b>', 'Default for apps from Microsoft'], ['<b>Third-party apps</b>', 'Default for apps from other companies, new and existing'], ['<b>Custom apps</b>', 'Default for your own apps, and if people may use uploaded test versions'], ['<b>User requests</b>', 'What people see when they ask for an app']])}
<p>The three middle sections use the same switch: <b>Let users install and use available apps by default</b>.</p>
<div data-w="triage" data-d="touch"></div>
<div data-w="ask" data-d="askDefault"></div>
<h3>Where you do it</h3>
<ol><li>Teams admin center: <b>Teams apps &gt; Manage apps</b>.</li>
<li>Select <b>Actions &gt; Org-wide app settings</b>.</li>
<li>Change the switches, then <b>Save</b>. A Teams Administrator may do this.</li></ol>
<details class="deep"><summary>When people ask for an app</summary><div><ul class="dense">
<li>People see blocked apps in the store, and can send a <b>request</b>. You find it on Manage apps, under <b>User requests</b>.</li>
<li>For a blocked app you choose <b>Approve and unblock</b> or <b>Approve and keep blocked</b>. While it stays blocked, nobody can use it.</li>
<li>Your own text for requests has up to 300 characters. You can also send people to your own form.</li>
<li>Requests do not exist for custom apps, or in GCC, GCC High, and DoD.</li></ul></div></details>
<details class="deep"><summary>Certified apps, and government</summary><div><ul class="dense">
<li>Since May 2026, the default can let in only third-party apps that are <b>Microsoft 365 certified</b>.</li>
<li>In the US government cloud GCC, all third-party apps start blocked. GCC High and DoD have none at all.</li>
<li>Before the move to app centric management, there were two switches: one for new third-party apps, one for existing ones.</li></ul></div></details>` },
    { id: 'people', title: 'Available, installed, pinned', covers: [1], html: `
<p class="lede">Think of a tool in a workshop. You may borrow it, it lies on your desk, or it hangs on the wall in front of you.</p>
${table(ST, [['<b>Available</b>', 'The app in the store, with Add', 'The app: <b>Users and groups &gt; Availability</b>'], ['<b>Installed</b>', 'The app is already there. Users cannot remove it', 'The app: <b>Users and groups &gt; Installs</b>'], ['<b>Pinned</b>', 'The app in the app bar', 'Setup policy']])}
<p>Installing also makes an app available. Pinning does not: a pin on an app that somebody may not use shows nothing.</p>
<h3>Who can use this app?</h3>
${table(WHO, [['<b>Everyone</b>', 'All users, also new ones', 'Yes'], ['<b>Specific users or groups</b>', 'The people on the list', '<b>Never,</b> even if they are in the group'], ['<b>No one</b>', 'Nobody', 'No']])}
<ul><li><b>Groups:</b> security, Microsoft 365, dynamic, and distribution groups. Groups inside groups count too, unlike for policies.</li>
<li><b>At most 99</b> users or groups at a time. The search shows 20 results, so type the exact name.</li>
<li><b>Many apps at once</b> need PowerShell. The admin center changes one app at a time.</li>
<li><b>One person's apps:</b> <b>Users &gt; Manage users</b>, the person, the tab <b>Apps</b>.</li></ul>
<h3>Setup policies arrange the bar</h3>
${table(SP, [['<b>Upload custom apps</b>', 'Off', 'Lets a person test their own apps (lesson 2.3b)'], ['<b>User pinning</b>', 'On', 'Off: people lose their own pins'], ['<b>Installed apps</b>', 'None', 'Only in tenants without app centric management'], ['<b>Pinned apps</b>', 'Activity, Chat, Teams, Calendar, Calling, Files', 'Admin pins stand above the user\'s own']])}
<ul><li><b>Two apps or more</b> must be pinned, or phones ignore the policy. There is no upper limit.</li>
<li><b>Four places,</b> each with its own order: app bar, messaging extensions, meeting extensions, calling extensions.</li>
<li><b>In a meeting,</b> two apps show, and the others are under More.</li>
<li><b>Two policies</b> are ready: <b>Global</b>, and <b>FirstlineWorker</b>, which you cannot edit.</li></ul>
<div data-w="ask" data-d="askPin"></div>
<div data-w="pick" data-d="aims"></div>
<h3>Where you do it</h3>
<ol><li>Open <b>Teams apps &gt; Setup policies</b>, then <b>Add</b>.</li>
<li>Under <b>Pinned apps</b>, select <b>Add apps</b>, and put them in order.</li>
<li><b>Save</b>, then assign the policy to users or a group.</li></ol>
<details class="deep"><summary>Copilot, tabs, teams, and Graph</summary><div><ul class="dense">
<li><b>Copilot</b> is pinned for people with its license, although the policy does not list it. Taking it out of the policy does not unpin it.</li>
<li><b>Custom apps with a tab that must be configured</b> cannot be added in a setup policy.</li>
<li><b>One existing team:</b> open the app, then <b>Add to team</b>. <b>Future teams:</b> put the app in a team template.</li>
<li><b>Microsoft Graph</b> installs for one user. An unattended script needs <code>TeamsAppInstallation.ReadWriteForUser.All</code>.</li></ul>
<div data-w="pscode" data-d="graph"></div></div></details>` },
    { id: 'consent', title: 'What the app may read', covers: [2], html: `
<p class="lede">Letting people use an app is one decision. Letting the app read mail, files, or calendars is another, and it is called <b>consent</b>.</p>
<h3>Who may approve depends on the kind</h3>
<ul><li><b>Delegated:</b> the app acts for the signed-in person, and sees only what that person sees.</li>
<li><b>Application:</b> the app acts alone, with nobody signed in. It can see everything of that kind, so only an admin approves.</li></ul>
${table(CO, [['<b>Given by</b>', 'An admin', 'The person', 'The team owner, or a chat member'], ['<b>Covers</b>', 'The whole organization', 'That person', 'One team or one chat'], ['<b>Kind</b>', 'Delegated and application', 'Only delegated', 'Written in the app\'s manifest'], ['<b>You set it in</b>', 'Teams or Entra admin center', 'Entra admin center', 'The person adds the app']])}
<div class="callout trap"><b>The role</b> In the Teams admin center, only a <b>Global Administrator</b> can give consent for everybody. A Teams Administrator can read the permissions, but not accept them.</div>
<div data-w="ask" data-d="askConsent"></div>
<h3>Give it, renew it, take it back</h3>
<ul><li><b>Give:</b> <b>Manage apps</b>, the app, <b>Permissions &gt; Review permissions &gt; Accept</b>. Not needed for Microsoft's own apps.</li>
<li><b>Renew:</b> an update that asks for more needs new consent. Until then, people cannot use the new version.</li>
<li><b>Take back:</b> Entra admin center, <b>Enterprise applications</b>, the app, <b>Permissions &gt; Admin consent &gt; Revoke Permission</b>.</li></ul>
<p><b>Resource-specific consent</b> (RSC) keeps an app inside one room. Its names end in <code>.Group</code> for a team and in <code>.Chat</code> for a chat.</p>
<div data-w="sorter" data-d="consent"></div>
<details class="deep"><summary>What may people approve themselves?</summary><div><ul class="dense">
<li><b>In Entra,</b> choose: no user consent, or consent only for selected low-risk permissions. Microsoft recommends the second.</li>
<li><b>You mark</b> which delegated permissions are low risk. An application permission can never be one.</li>
<li><b>Roles for this:</b> Application Administrator, Cloud Application Administrator, or Global Administrator.</li></ul></div></details>
<details class="deep"><summary>Limits for resource-specific consent</summary><div><ul class="dense">
<li>The tenant has one of four states: <code>ManagedByMicrosoft</code> (the default), <code>EnabledForAllApps</code>, <code>EnabledForPreApprovedAppsOnly</code>, <code>DisabledForAllApps</code>.</li>
<li>Approving apps in advance is in developer preview, with the beta of Microsoft Graph PowerShell.</li></ul>
<div data-w="pscode" data-d="rsc"></div></div></details>
<details class="deep"><summary>How to judge an app before you allow it</summary><div><ul class="dense">
<li><b>Certification:</b> publisher attestation is what the maker says. Microsoft 365 certification has been checked.</li>
<li><b>Security and compliance</b> is a tab on the page of each app.</li>
<li><b>Ratings:</b> each permission has a risk rating, and since 2026 there is an Organization Trust Score.</li>
<li><b>Blocked by publisher</b> means that the maker wants an admin to configure the app first.</li></ul></div></details>` },
    { id: 'gates', title: 'Block it, or let it through', covers: [0, 1, 2], html: `
<p class="lede">Several ways stop an app. They differ in who is hit, and in what is left afterwards.</p>
${table(BL, [['<b>Manage apps &gt; Block</b>', 'Nobody can use it. The list of people stays'], ['<b>Available to No one</b>', 'Nobody can use it. The list is replaced'], ['<b>Org-wide default off</b>', 'Stops apps of that kind that nobody edited'], ['<b>Revoke consent in Entra</b>', 'The app loses its data access, but still shows']])}
<div class="callout trap"><b>Blocking is not revoking</b> A blocked app keeps the consent it was given. If you will never use it again, revoke the consent too.</div>
<p><b>Your turn.</b> Five requests about one app. Before you change anything, find the red gate.</p>
<div data-w="appgates"></div>` },
    { id: 'store', title: 'The look of the store', covers: [3], html: `
<p class="lede">The store has a page <b>Built for your org</b> with your company's own apps. Your logo and colors tell people that these apps are approved.</p>
<div data-w="storelook"></div>
${table(LOOK, [['<b>Logo</b>', '240 x 60 pixels, or scaled', 'svg, png, jpg, up to 5 MB', 'Top right'], ['<b>Background picture</b>', '1212 x 100 pixels, or scaled', 'svg, png, jpg, under 5 MB', 'Banner'], ['<b>Background color</b>', 'Your choice', 'None', 'Banner'], ['<b>Text color</b>', 'Your choice', 'None', 'Name of the organization']])}
<ol><li>Teams admin center: <b>Teams apps &gt; Customize store</b>.</li>
<li>Choose the logo, the background, and the text color. The background is the Teams default, a picture, or a color.</li>
<li>Select <b>Preview</b>, then <b>Save</b>. A Teams Administrator may do this.</li></ol>
<div class="callout trap"><b>Only this page</b> The order of apps is a setup policy. The look of meetings is a meeting customization policy, with Teams Premium. The sign-in page is company branding in Entra.</div>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0, 1, 2], html: `
<p class="lede">The admin center changes one app at a time. A script changes fifty, and it is the same command each time.</p>
<ul class="dense"><li><code>Get-TeamsApp</code> finds the identifier by name.</li>
<li><code>Get-M365TeamsApp</code> shows status, availability, and installs.</li>
<li><code>Update-M365TeamsApp</code> changes them.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<details class="deep"><summary>The org-wide default, and a setup policy</summary><div><div data-w="pscode" data-d="more"></div>
<ul class="dense"><li>The names of the settings are DefaultApp, GlobalApp, PrivateApp, and EnableCopilotExtensibility. Microsoft's page does not explain which one is which, so read the values first.</li>
<li>Make and change setup policies in the admin center. Microsoft asks you not to use <code>New-CsTeamsAppSetupPolicy</code>. Assigning by PowerShell is fine.</li></ul></div></details>
<div class="callout note"><b>Practice output</b> The four apps in the console are examples. On Microsoft's page for this command, one example says that <code>IsBlocked</code> set to true unblocks an app. It blocks it.</div>` },
  ],
  data: { ...data,
    graph: { title: 'Install an app for one user, with Graph', q: 'POST /users/{user-id}/teamwork/installedApps\n\n{ "teamsApp@odata.bind": "https://graph.microsoft.com/v1.0/appCatalogs/teamsApps/{app-id}" }' },
    rsc: { title: 'Only apps that you approved in advance (preview)', q: 'Set-MgBetaTeamRscConfiguration -State EnabledForPreApprovedAppsOnly' },
    more: { title: 'Defaults, and assigning a policy', q: '# read the org-wide defaults, then change one\nGet-M365UnifiedTenantSettings\nUpdate-M365UnifiedTenantSettings -SettingName GlobalApp -SettingValue None\n\n# give a setup policy to a user\nGrant-CsTeamsAppSetupPolicy -Identity ana.lima@contoso.com -PolicyName "Shop staff"' },
  },
  traps: [
    'The org-wide default does not change an app that somebody saved by hand, not even one saved as Everyone.',
    'Specific users or groups never includes guests. Guests need Everyone.',
    'A pinned app that a person may not use does not work. Pinning opens no gate.',
    'A setup policy with fewer than two pinned apps does nothing on phones.',
    'A Teams Administrator cannot give consent for the organization. A Global Administrator can.',
    'Blocking an app does not revoke its consent, and allowing it does not grant consent.',
    'Permission policies are the old way to choose who may use an app. App permissions are about data. Only the first was replaced.',
    'Customize store changes the page Built for your org. It does not change the order of apps or the look of meetings.',
  ],
  cards: [
    ['Which gates must be open before a person can use an app?', 'Status, availability, and consent to its data access.'],
    ['Where are the Org-wide app settings?', 'Teams admin center: Teams apps, Manage apps, Actions, Org-wide app settings.'],
    ['Which apps follow the org-wide default?', 'New apps, and existing apps whose availability nobody saved.'],
    ['What replaces app permission policies?', 'App centric management: you choose the people for each app.'],
    ['Which three values can an app\'s availability have?', 'Everyone, Specific users or groups, No one.'],
    ['How do guests get an app?', 'Only if it is available to Everyone.'],
    ['How long does a change of availability take?', 'Up to 24 hours. In rare cases, up to 6 days in the client.'],
    ['How many users or groups can you add to an app at a time?', '99'],
    ['What does installing an app for a group do to its availability?', 'It makes the app available to that group too.'],
    ['Which setting pins apps?', 'An app setup policy.'],
    ['How many pinned apps does a phone need?', 'At least two. With fewer, the phone ignores the policy.'],
    ['In which four places can a setup policy pin apps?', 'App bar, messaging extensions, meeting extensions, and calling extensions.'],
    ['What happens when User pinning is off?', 'People lose their own pins and see only those of the admin.'],
    ['Which built-in setup policy cannot be edited?', 'FirstlineWorker.'],
    ['Is Upload custom apps on in the Global setup policy?', 'No. It is off by default.'],
    ['Who gives org-wide consent in the Teams admin center?', 'Only a Global Administrator.'],
    ['Which permissions can users approve themselves, if you let them?', 'Delegated ones that you classed as low risk. Never application permissions.'],
    ['Where do you revoke consent?', 'Entra admin center: Enterprise applications, the app, Permissions, Admin consent.'],
    ['What is resource-specific consent?', 'Permission for one team or chat, given by the team owner or a chat member. Names end in .Group or .Chat.'],
    ['What does Blocked by publisher mean?', 'The maker wants an admin to configure the app before it is allowed.'],
    ['Which sizes do logo and banner have in Customize store?', 'Logo 240 x 60 pixels, background 1212 x 100 pixels.'],
    ['Which page does Customize store change?', 'Built for your org, in the Teams app store.'],
    ['How do you add an app to all future project teams?', 'Put it in the team template.'],
    ['Which command blocks an app?', 'Update-M365TeamsApp with -Id and -IsBlocked $true.'],
  ],
  quiz: [
    { q: 'Contoso wants to review every third-party app before staff can use it. The app Fabrikam Boards is saved for the group Marketing and must keep working there. What should you do?', o: ['Block all third-party apps one by one', 'Turn off the org-wide default for third-party apps', 'Create a setup policy without third-party apps', 'Set Fabrikam Boards to Everyone, then turn off the default'], a: 1, why: 'The default covers new and untouched apps. Fabrikam Boards was saved by hand and keeps its group. Setting it to Everyone would open it to people who should not have it.' },
    { q: 'The org-wide default for third-party apps is off. One third-party app is still available to all users. What is the most likely reason?', o: ['The app is pinned in the Global setup policy', 'The app was installed before the change', 'The app has consent for the organization', 'An admin saved the app as available to Everyone'], a: 3, why: 'The default does not touch apps saved individually. A pin or a consent does not make an app available.' },
    { q: 'An app is available to the group Project Falcon. Members can use it, but guests in the group cannot. The guests need the app. What should you do?', o: ['Set the availability to Everyone', 'Add the guests as single users', 'Install the app for the group', 'Move the guests to a security group'], a: 0, why: 'Specific users or groups never works for guests, whether you add them directly, by a group, or by an install.' },
    { q: 'Nurses should find a scheduling app at the top of their app bar. They must not be able to rearrange the bar. The app is available to them. What should you configure?', o: ['An install of the app for the nurses', 'The tailored apps in the org-wide settings', 'A setup policy with User pinning off', 'A team template with the scheduling app'], a: 2, why: 'Only a setup policy pins and controls user pinning. An install puts the app on the client, but in no fixed place.' },
    { q: 'You assign a setup policy that pins one app. It works on desktops. Phones still show the old app bar after two days. What should you do?', o: ['Assign the policy directly to each user', 'Add a second pinned app to the policy', 'Turn on User pinning in the policy', 'Install the app for all phone users'], a: 1, why: 'Phones need at least two pinned apps, or they keep their old layout. The policy reaches the users already, as the desktops show.' },
    { q: 'A Teams Administrator allows a third-party app for everyone. Users who open it see that an administrator must approve it. Who can solve this in the Teams admin center?', o: ['The Teams Administrator', 'A Billing Administrator', 'Each team owner', 'A Global Administrator'], a: 3, why: 'Org-wide consent in the Teams admin center needs a Global Administrator. A Teams Administrator only sees the permissions.' },
    { q: 'An app worked for months. After an update this morning, users cannot use it until an administrator approves it. What happened?', o: ['The new version asks for more permissions', 'The setup policy of the users has expired', 'The org-wide default was switched off', 'The developer removed it from the store'], a: 0, why: 'New permissions that need admin consent stop the new version until consent is given again. The default would not lead to a request for approval of data access.' },
    { q: 'The owner of one team wants an app to read the messages in that team. The app must not reach any other team. Which kind of permission fits?', o: ['An application permission with admin consent', 'A delegated permission classed as low risk', 'Resource-specific consent by the team owner', 'A permission policy assigned to the team'], a: 2, why: 'Resource-specific consent covers one team or chat. An application permission would cover the whole organization.' },
    { q: 'You need to stop an app for everyone during an investigation. It is available to 14 groups. Afterwards, the same groups must have it again with the least effort. What should you do?', o: ['Set the availability to No one', 'Block the app on Manage apps', 'Revoke the consent in Entra', 'Turn off the org-wide default'], a: 1, why: 'Blocking keeps the list of groups. No one replaces the list, and the default does not touch an app saved by hand.' },
    { q: 'Staff in Sales should have an app in Teams without any action of their own. The tenant uses app centric management. What should you do?', o: ['Add the app to Installed apps in a setup policy', 'Make the app available to the Sales group', 'Install the app for the Sales group on its page', 'Turn on the default for third-party apps'], a: 2, why: 'With app centric management, installs belong to the app. In setup policies, old installs can only be deleted. Available alone means that people must add it.' },
    { q: 'Company logo and colors should appear above the apps that your own developers made. Which page of the Teams admin center do you open?', o: ['Setup policies', 'Meeting customization policies', 'Org-wide app settings', 'Customize store'], a: 3, why: 'Customize store brands the page Built for your org. Meeting customization policies brand meetings only.' },
    { q: 'The name of your organization is hard to read on the banner of the page Built for your org. Which two settings can solve it? Each answer solves it alone.', o: ['The text color', 'The logo file', 'The background', 'The pinned apps', 'The sign-in branding'], a: [0, 2], why: 'Readable text needs contrast between the name and the banner. Either side can change. The logo sits on the right and does not affect the name.' },
    { q: 'You review an app that asks for this. What must be true before anyone can use it with this permission?', x: 'Permission: Mail.Read\nType:       Application\nConsent:    Not granted', o: ['An admin gave consent', 'Each user gave consent', 'A team owner gave consent', 'It was classed as low risk'], a: 0, why: 'Application permissions work without a signed-in user, so only an admin can approve them. They can never be classed as low risk.' },
    { q: 'You must change the availability of 60 apps from Everyone to one group. What should you use?', o: ['A custom app setup policy', 'Update-M365TeamsApp in a script', 'Edit availability for all 60 at once', 'The org-wide app settings'], a: 1, why: 'The admin center has no bulk change of availability. PowerShell has. The default would not touch apps that were saved by hand, and it knows no groups.' },
    { q: 'Your company has frontline workers with F licenses. They should get the most relevant apps pinned, without you building a policy. What do you turn on?', o: ['User pinning in the Global policy', 'Upload custom apps for the group', 'Show tailored apps in the org-wide settings', 'The default for Microsoft apps'], a: 2, why: 'Tailored apps is made for people with an F license. User pinning only lets people arrange apps themselves.' },
    { q: 'A user asks for a blocked third-party app. You choose Approve and keep blocked. What can the user do now?', o: ['Use the app in personal scope only', 'Use the app after 24 hours', 'Use the app after giving consent', 'Nothing yet, until the app is unblocked'], a: 3, why: 'The request is approved, but the app itself is still blocked. The user is told only when it is unblocked.' },
  ],
};
