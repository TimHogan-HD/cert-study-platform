// Lesson 2.3b: which kind of extension fits a need, how a paid app is bought, and how a custom app gets into Teams.
// Second of two lessons about apps. Who may use an app, and its consent, is in 2.3a.
import { extmap, uploadlab } from './fig-2-3b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || l === SELF ? ' stk' : ''}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const TESTERS = 'New-CsTeamsAppSetupPolicy -Identity "App Testers" -AllowSideLoading $true';

const data = {
  start: {
    problem: 'Shop staff report broken shelves on paper. Ines found a paid app, Ben wrote one himself, and Dan says a workflow is enough. <b>Which do you choose, and how does it reach 40 shops?</b>',
    idea: 'Start with what people do, and take the <b>simplest</b> thing that does it. After that, a bought app needs licenses, and an own app needs approval.',
    points: ['<b>Extend:</b> tab, bot, workflow, or something else', '<b>Buy:</b> allowing an app does not pay for it', '<b>Upload:</b> to test it, or for all'],
    know: ['Choose the right extension for a need, and say why the others are more work', 'Explain what replaced the old connectors', 'Say who buys a paid app and where, and stop staff from buying alone', 'Let testers upload apps, and publish an app for all'],
  },
  example: {
    title: 'The leave requests of the warehouse', q: 'The warehouse sends leave requests by email. The manager loses them, and wants "an app like the others have". This case is made up.',
    rows: [
      ['A person fills in a form. The manager says yes or no.', ['Build a bot, because it feels modern?', 'Nobody has a conversation here', 'It is one step after another'], 'Look for something that runs steps: a workflow.'],
      ['Workflows has templates for approvals. No code is needed.', 'That covers the whole need. A custom app would cost weeks, and somebody must maintain it.', 'Start with the template.'],
      ['The workflow would belong to the manager, who retires in May.', ['Does it belong to the team?', 'No, always to a person', 'It would lose its owner'], 'Add a second person as <b>co-owner</b> on the first day.'],
    ],
    end: 'name what the person does: look, ask, write, meet, or wait for a result. The verb points to the extension.',
  },
  askBot: {
    q: 'Marketing wants to keep one dashboard in view for everybody in a channel. A developer offers a bot that posts it every morning. Why is a tab better?',
    o: [
      ['A bot cannot post in channels', false, 'Bots work in personal chats, group chats, and channels. What do people want to do with the dashboard?'],
      ['A tab is safer, because it needs no consent', false, 'A tab can need consent too. Think of the work, not of the permission.'],
      ['People want to look at something, and a tab stays in its place', true, 'A post moves up and is out of date by noon. A tab shows the page itself, always at the top of the channel.'],
      ['Only admins can add a bot', false, 'Who may add an app is a question of availability. What makes a post a poor place for a page?'],
    ],
  },
  askOwner: {
    q: 'A workflow posted alarms to a channel for a year. Last week it stopped. The team and the channel are unchanged. What should you check first?',
    o: [
      ['Whether the person who made it has left', true, 'A workflow belongs to a person, not to the team. Without a co-owner, it has nobody left when that person goes.'],
      ['Whether the team has enough owners', false, 'The team is not the owner of a workflow. Who is?'],
      ['Whether the channel is standard or private', false, 'The webhook of a workflow supports private channels too, and the channel did not change. What else could have?'],
      ['Whether the connector must be renewed', false, 'Connectors are gone, and this is a workflow. To whom does it belong?'],
    ],
  },
  askSwitch: {
    q: 'You turn <b>Upload custom apps</b> off for everybody. A developer still sends an app for the whole company. Is something wrong?',
    o: [
      ['Yes, the policy has not arrived yet', false, 'It may take hours, but waiting changes nothing here. What is the difference between uploading and submitting?'],
      ['Yes, the org-wide setting must be off too', false, 'That also stops only the use of untested apps. What still stands between a submitted app and the users?'],
      ['No, developers have a right to upload', false, 'Upload rights come only from you, for developers too. Which way did the app take?'],
      ['No, submitting needs your approval anyway', true, 'A submitted app waits as Blocked until you publish it. So there is no need to stop it, and no setting for that.'],
    ],
  },
  recall: { id: '23b', items: [
    ['How do you choose between a tab, a bot, and a messaging extension?', ['By what people do:', 'Tab: look at a page that stays', 'Bot: ask in a conversation', 'Messaging extension: use something while writing, or on a message']],
    ['A service must post alerts to a channel. What do you use, and what do you add?', 'A workflow with a webhook. Add a co-owner, because a workflow belongs to a person.'],
    ['Why does allowing a paid app not make it work for all?', 'Three things are separate: buying the subscription, giving licenses, and making the app available.'],
    ['Which three settings decide if a member can upload an app to a team?', ['All three must be on:', 'Custom apps in preview, for the organization', 'Upload custom apps, in the setup policy', 'Members may upload, in the team']],
    ['What happens between Submit and the store?', 'The app waits as Submitted and Blocked. After you publish it, it is Published and Allowed.'],
  ] },
  needs: { title: 'What is the simplest thing that works?', items: [
    { q: 'A price list on a web page should stay at the top of a channel.', o: ['A tab', 'A bot', 'A custom app'], a: 0, why: 'A page that stays in view is a tab. Nobody has to build anything.' },
    { q: 'Each Friday at 15:00, a reminder should appear in a channel.', o: ['An outgoing webhook', 'A workflow', 'A meeting extension'], a: 1, why: 'A schedule can start a workflow. A webhook needs somebody to call it.' },
    { q: 'While writing a chat message, people want to search the product list and insert a card.', o: ['A personal app', 'A tab', 'A messaging extension'], a: 2, why: 'It works in the compose box, exactly where they write.' },
    { q: 'Trainers want to show a quiz on the stage of a meeting.', o: ['A bot', 'A meeting extension', 'A workflow'], a: 1, why: 'The stage and the side panel of a meeting belong to meeting extensions.' },
    { q: 'An old guide says: add an Incoming Webhook connector to the channel.', o: ['Follow the guide', 'Use Microsoft Graph', 'Use a workflow webhook'], a: 2, why: 'Connectors are retired. A workflow does the same job, without code.' },
  ] },
  buy: { title: 'Who can do what?', buckets: ['Teams Administrator', 'Teams and Billing Administrator together', 'Global Administrator', 'Global or Billing Administrator'], items: [
    ['Buy app licenses with a credit card', 'Teams Administrator', 'Paying by card needs only this role.'],
    ['Buy app licenses by invoice', 'Teams and Billing Administrator together', 'One account needs both roles.'],
    ['See the purchases of all admins in the billing account', 'Global Administrator', 'A Teams Administrator manages only their own purchases.'],
    ['Stop staff from buying apps themselves', 'Global or Billing Administrator', 'Self-service purchase is a billing setting, not a Teams policy.'],
    ['Assign licenses that you bought', 'Teams Administrator', 'To users, or to a whole team.'],
  ] },
  way: { title: 'Put the way of a custom app in order', steps: ['The developer builds the app package, a .zip file', 'A person with upload rights tests it alone or in one team', 'The developer submits it for the whole organization', 'It appears on Manage apps as Submitted and Blocked', 'You review it and select Publish', 'People find it under Built for your org'], notes: ['Developer Portal for Teams can make the package.', 'No approval, but three settings must allow it.', 'In the Teams client, or by the App Submission API.', 'The widget Pending approval shows it too.', 'Status: Published and Allowed. Check its permissions first.', 'You can now limit, install, or pin it, as in lesson 2.3a.'] },
  shell: {
    title: 'Try it: custom apps with PowerShell', tasks: [
      { id: '23b-own', t: 'Our own', q: 'Which apps did Contoso make itself? <b>List only the apps of your own organization.</b>', s: 'Get-TeamsApp', a: 'Get-TeamsApp -DistributionMethod organization', hint: 'The property <code>DistributionMethod</code> tells them apart. Your own catalog is called <b>organization</b>.', note: 'Apps from the store have the value global.' },
      { id: '23b-new', t: 'Publish', q: 'The developer sent you <code>C:\\apps\\rota-board.zip</code>. <b>Put the app into the catalog for the whole organization.</b>', s: 'New-TeamsApp ', a: 'New-TeamsApp -DistributionMethod organization -Path "C:\\apps\\rota-board.zip"', hint: 'Two parameters: <code>-DistributionMethod</code> and <code>-Path</code>.', note: 'An admin\'s upload needs no approval. In real life, people see it after a few hours.' },
      { id: '23b-tester', t: 'A tester', q: 'The setup policy <b>App Testers</b> allows uploads. Give it to Ben Okafor.', setup: TESTERS, s: 'Get-CsTeamsAppSetupPolicy', a: 'Grant-CsTeamsAppSetupPolicy -Identity ben.okafor@contoso.com -PolicyName "App Testers"', hint: 'As with every policy, <b>Grant</b> assigns it. It wants <code>-Identity</code> and <code>-PolicyName</code>.', note: 'In the policy, this right is called AllowSideLoading.' },
      { id: '23b-group', t: 'All testers', q: 'New testers join often. Give <b>App Testers</b> to the group Feature Testers, with rank 1.', setup: TESTERS, s: '$group = (Get-MgGroup -Filter "displayName eq \'Feature Testers\'").Id\n', a: '$group = (Get-MgGroup -Filter "displayName eq \'Feature Testers\'").Id\nGrant-CsTeamsAppSetupPolicy -Group $group -PolicyName "App Testers" -Rank 1', hint: 'The same command, with <code>-Group</code> and <code>-Rank</code> in place of <code>-Identity</code>.', note: 'Setup policies can go to groups.' },
      { id: '23b-del', t: 'Delete', q: 'Shelf Check was a failed experiment. <b>Remove it from the catalog.</b>', s: '$app = (Get-TeamsApp -DisplayName "Shelf Check").Id\n', a: '$app = (Get-TeamsApp -DisplayName "Shelf Check").Id\nRemove-TeamsApp -Id $app', hint: 'The command is <code>Remove-TeamsApp</code>. It wants the identifier.', note: 'Current users lose the app too.' },
    ],
  },
};
const EXT = ['People want to', 'Take', 'Because'], HOOK = ['', 'Workflow webhook', 'Outgoing webhook'], PLACE = ['Task', 'Old place', 'New place'], PATHS = ['Way', 'Who', 'Reaches', 'Approval', 'Can you turn it off?'], THREE = ['Setting', 'Where', 'If it is off'], STAT = ['Moment', 'Publishing status', 'Status'], SELF = ['Value', 'Effect'];

export default {
  id: '2-3b', minutes: 45, widgets: { extmap, uploadlab },
  summary: 'Turn a wish into the right kind of extension, buy paid apps the right way, and bring your own apps safely from a test to the whole company.',
  sections: [
    { id: 'extend', title: 'From a wish to the right extension', covers: [0], html: `
<p class="lede">People ask for "an app". What they need is often smaller. The simplest thing that fits is built sooner, and breaks less.</p>
${table(EXT, [['<b>Look at a page</b> that stays in place', 'Tab', 'It pins a web page in a channel, chat, or personal app'], ['<b>Ask,</b> or get answers and alerts in a conversation', 'Bot or agent', 'It talks in personal chats, group chats, and channels'], ['<b>Use another system while writing,</b> or act on a message', 'Messaging extension', 'It sits in the compose box, the command box, and on messages'], ['<b>See or vote on something in a meeting</b>', 'Meeting extension', 'It has a side panel, the stage, and dialogs, and knows the roles'], ['<b>Have a page of their own</b>', 'Personal app', 'Only that person sees it'], ['<b>Have something happen by itself</b>', 'Workflow', 'A trigger or a schedule starts it, without code']])}
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Eight wishes. For each one, tap the place in Teams where the answer lives.</p>
<div data-w="extmap"></div>
<div data-w="ask" data-d="askBot"></div>
<ul><li><b>One app can hold several</b> of these parts, such as a tab and a bot.</li>
<li><b>Scope</b> says where it works: personal, team, chat, or meeting.</li>
<li><b>Who starts?</b> A messaging extension waits for a person. A bot can write first.</li></ul>` },
    { id: 'flows', title: 'Workflows, and the end of connectors', covers: [0], html: `
<p class="lede">For years, other services posted to channels through connectors. Those are gone, and many books and answers on the web still name them.</p>
<div class="callout trap"><b>Out of date</b> Office 365 connectors in Teams, with their <b>Incoming Webhook</b>, retired in spring 2026. An answer that sets one up is wrong. Use a workflow.</div>
<p>A <b>webhook</b> is a web address that waits for a message. The direction tells the two kinds apart:</p>
${table(HOOK, [['<b>Direction</b>', 'A service posts <b>into</b> Teams', 'A mention in Teams goes <b>out</b> to a service'], ['<b>Starts with</b>', 'The other service', 'A person who writes the @mention'], ['<b>Needs</b>', 'No code. Made with Power Automate', 'Your own web service']])}
<h3>Set up an alert</h3>
<ol><li>At the channel, select <b>More options &gt; Workflows</b>.</li>
<li>Choose a webhook template. Its trigger is <b>When a Teams webhook request is received</b>.</li>
<li>Pick the team and the channel.</li>
<li>Copy the address into the service that sends the alerts.</li></ol>
<div data-w="ask" data-d="askOwner"></div>
<div data-w="pick" data-d="needs"></div>
<details class="deep"><summary>Details about workflows</summary><div><ul class="dense">
<li><b>Who can make one:</b> any user, if the Workflows app is available to them. That availability is your control.</li>
<li><b>Private channels</b> work too.</li>
<li><b>Formats:</b> Adaptive Card or the older MessageCard. Buttons on a MessageCard that send something back do not work.</li>
<li><b>Since February 2026,</b> a newer Workflows app makes simple automations in at most three steps.</li></ul></div></details>` },
    { id: 'buy', title: 'Paid apps', covers: [1], html: `
<p class="lede">Some third-party apps are free to add but need a paid subscription to be useful. So you have three separate jobs.</p>
<ol><li><b>Buy</b> the subscription, for a number of licenses.</li>
<li><b>Give</b> the licenses to people.</li>
<li><b>Make the app available,</b> with consent, as in lesson 2.3a. Buying does not do this.</li></ol>
<h3>The place is changing</h3>
${table(PLACE, [['<b>Buy</b>', 'Teams admin center: <b>Manage apps</b>', '<b>Microsoft Marketplace</b>'], ['<b>Subscriptions and licenses</b>', 'Teams admin center: the app, <b>Licenses</b>', '<b>Microsoft 365 admin center</b>'], ['<b>Stop staff from buying</b>', 'PowerShell module MSCommerce', 'The same, or the Microsoft 365 admin center']])}
<div class="callout note"><b>Know both</b> Microsoft is retiring purchases inside Teams and its admin center, and gives no date. The exam list still names the store, so learn the old steps too.</div>
<details class="deep"><summary>The steps in the Teams admin center</summary><div><ol>
<li>On <b>Manage apps</b>, read the column <b>Licenses</b>: <b>Purchase</b>, <b>Purchased</b>, or <b>-&nbsp;-</b> if there is nothing to buy.</li>
<li>Select <b>Purchase</b>. On <b>Plans and pricing</b>, choose a plan, then <b>Buy</b>.</li>
<li>Enter the number of licenses and the payment, then <b>Place order</b>.</li>
<li>Select <b>Set up subscription</b> to activate it on the developer's website.</li>
<li>In the app's tab <b>Licenses</b>, select <b>Assign licenses</b>: users, or a team with fewer members than you have licenses.</li></ol>
<ul class="dense"><li>The tab <b>Subscriptions</b> changes plans, licenses, and payment, cancels, and shows invoices.</li>
<li>A <b>private plan</b> is a price that you agreed with the developer.</li></ul></div></details>
<h3>Who may do it, and how to pay</h3>
<ul><li><b>By card:</b> a Teams Administrator.</li>
<li><b>By invoice:</b> one account with Teams Administrator <b>and</b> Billing Administrator. The first time, a credit check takes 24 to 48 hours.</li>
<li><b>No invoice</b> for plans with a free trial of 30 days.</li>
<li><b>Purchases of others:</b> Global Administrators manage all in their billing account, Teams Administrators only their own.</li></ul>
<div data-w="sorter" data-d="buy"></div>
<h3>Stop people from buying themselves</h3>
<p>By default, staff can buy many products with their own card. This is called <b>self-service purchase</b>, and no Teams policy controls it.</p>
${table(SELF, [['<code>Enabled</code>', 'People may buy, and start trials'], ['<code>OnlyTrialsWithoutPaymentMethod</code>', 'Only trials without a payment method. For Microsoft products only'], ['<code>Disabled</code>', 'Neither']])}
<div data-w="pscode" data-d="commerce"></div>
<ul><li><b>One product or offer type at a time.</b> No command turns off everything, and new products start as allowed.</li>
<li><b>Not backward:</b> what was bought stays.</li>
<li><b>Role:</b> Global or Billing Administrator. A Global Reader can look.</li>
<li><b>Purchases inside an app</b> come with app purchasing. To stop them, block the app.</li></ul>
<details class="deep"><summary>One product, and what the module needs</summary><div><div data-w="pscode" data-d="product"></div>
<ul class="dense"><li>Paid Teams apps from other companies are set by offer type, <code>SaaS</code>. Microsoft products are set by product ID.</li>
<li>The module runs on Windows 10 or later.</li>
<li>In the Microsoft 365 admin center, the page is about self-service purchases and trials.</li></ul></div></details>` },
    { id: 'upload', title: 'Test your own app', covers: [2], html: `
<p class="lede">A custom app is a .zip package. It skipped the review of the store, so the question is always: who has looked at it?</p>
${table(PATHS, [['<b>Upload</b> for oneself or a team', 'People you allow', 'That person or team', 'None', '<b>Yes</b>'], ['<b>Submit</b> in Teams', 'Any user', 'All, after approval', 'An admin publishes', 'No, only reject'], ['<b>Submit</b> by the App Submission API', 'Any developer', 'All, after approval', 'An admin publishes', 'No, only reject'], ['<b>Upload in the admin center</b>', 'Teams or Global Administrator', 'All', 'None', 'No']])}
<p>Only the first way brings an app to people without an admin. So only this way has switches, and all three must say yes:</p>
${table(THREE, [['<b>Let users interact with custom apps in preview</b>', 'Org-wide app settings', 'Nobody can upload anywhere'], ['<b>Upload custom apps</b>', 'App setup policy of the person', 'This person cannot upload'], ['<b>Allow members to upload custom apps</b>', 'The team: <b>Manage team &gt; Settings</b>', 'In this team, only owners can']])}
<p>The three work from the top down. A lower setting never opens what a higher one closed.</p>
<div data-w="uploadlab"></div>
<div data-w="ask" data-d="askSwitch"></div>
<details class="deep"><summary>Two setups to know by heart</summary><div><ul class="dense">
<li><b>Only some developers may upload:</b> org-wide setting on, Upload custom apps off in Global, and a custom setup policy with it on for the developers.</li>
<li><b>Only owners, in some teams:</b> org-wide setting on, the setting of those teams off, and a setup policy with upload on for the owners.</li>
<li><b>No upload at all:</b> developers can test in a tenant made for tests.</li>
<li><b>Older name</b> of the org-wide setting: Allow interaction with custom apps.</li></ul></div></details>
<details class="deep"><summary>Agents from Copilot Studio</summary><div><ul class="dense">
<li>An agent that is shared by its <b>installation link</b> counts as a preview, so the org-wide setting controls it.</li>
<li>After an admin has put it in the catalog, it does not. Then its availability counts.</li></ul></div></details>` },
    { id: 'publish', title: 'Publish it for everybody', covers: [2], html: `
<p class="lede">The catalog of your organization is the finish. What is in there has been approved by somebody, and people find it under <b>Built for your org</b>.</p>
<div data-w="order" data-d="way"></div>
<h3>Read the status</h3>
${table(STAT, [['<b>Just submitted</b>', 'Submitted', 'Blocked'], ['<b>After Publish</b>', 'Published', 'Allowed'], ['<b>A new version was submitted</b>', 'Update submitted', 'The old version keeps working'], ['<b>You reject the new version</b>', 'Published', 'The old version stays']])}
<h3>Where you do it</h3>
<ul class="dense"><li><b>Approve:</b> <b>Teams apps &gt; Manage apps</b>, the app, <b>Publishing status &gt; Publish</b>.</li>
<li><b>Upload it yourself:</b> <b>Manage apps &gt; Actions &gt; Upload new app &gt; Upload</b>, then the .zip file. No approval.</li>
<li><b>New version:</b> the page of the app, <b>Upload file</b>. Its policies stay.</li>
<li><b>Delete:</b> the app, <b>Actions &gt; Delete</b>. People who use it lose it too.</li></ul>
<div class="callout trap"><b>Two switches, two worlds</b> The setting for custom apps <b>in preview</b> ends at the catalog. For a published app, change its availability or block it.</div>
<details class="deep"><summary>Get a message, and check old apps</summary><div><ul class="dense">
<li>A message for each new submission: <b>Notifications &amp; alerts &gt; Rules &gt; App submissions</b>. It is off by default.</li>
<li>It goes to the channel <b>App submissions</b> in the team Admin Alerts and Notifications, to a channel you choose, or to a webhook.</li>
<li>Uploaded apps reach people after a few hours.</li>
<li>Since October 2026, Manage apps marks custom apps that need an update for private and shared channels.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [2], html: `
<p class="lede">Two families of commands meet here. <b>TeamsApp</b> handles the catalog, and <b>CsTeamsAppSetupPolicy</b> says who may test.</p>
<ul class="dense"><li><code>New-TeamsApp</code> adds a package, <code>Set-TeamsApp</code> puts in a new version, <code>Remove-TeamsApp</code> deletes.</li>
<li><code>Grant-CsTeamsAppSetupPolicy</code> gives a setup policy to a person or a group.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Make policies in the admin center</b> Microsoft asks you not to use <code>New-CsTeamsAppSetupPolicy</code>, so App Testers already exists here. Reading and assigning by PowerShell is fine.</div>
<details class="deep"><summary>Names of the settings in a setup policy</summary><div><ul class="dense">
<li><code>AllowSideLoading</code> is Upload custom apps. <code>AllowUserPinning</code> is User pinning.</li>
<li><code>PinnedAppBarApps</code> are the pins in the app bar, <code>PinnedMessageBarApps</code> the messaging extensions.</li>
<li><code>AppPresetList</code> are the installed apps.</li></ul></div></details>` },
  ],
  data: { ...data,
    commerce: { title: 'Paid apps from other companies: nobody buys alone', q: 'Import-Module MSCommerce\nConnect-MSCommerce\nGet-MSCommerceProductPolicies -PolicyId AllowSelfServicePurchase -Scope OfferType\nUpdate-MSCommerceProductPolicy -PolicyId AllowSelfServicePurchase -OfferType SaaS -Value "Disabled"' },
    product: { title: 'One Microsoft product', q: 'Get-MSCommerceProductPolicies -PolicyId AllowSelfServicePurchase\nUpdate-MSCommerceProductPolicy -PolicyId AllowSelfServicePurchase -ProductId $id -Value "Disabled"' },
  },
  traps: [
    'An Incoming Webhook connector is no longer a right answer. Connectors are retired, and a workflow takes their place.',
    'A workflow belongs to a person, not to the team. Without a co-owner, it is left without an owner.',
    'A tab shows, and a bot talks. A messaging extension starts with the person who writes.',
    'Allowing an app does not buy it, and buying it does not make it available.',
    'Self-service purchase is not a Teams policy. It is set per product or offer type, never for all at once.',
    'Submit is not upload. Everybody can submit, and nobody sees the app until an admin publishes it.',
    'A setup policy with upload on does nothing while the org-wide setting for custom apps in preview is off.',
    'Turning off custom apps in preview does not stop an app that is already in the catalog.',
  ],
  cards: [
    ['Which extension keeps a web page in view in a channel?', 'A tab.'],
    ['Which extension works in the compose box and on messages?', 'A messaging extension.'],
    ['Which extension answers questions in a conversation?', 'A bot or an agent.'],
    ['Where does a meeting extension show?', 'In the side panel, on the stage, and in dialogs of a meeting.'],
    ['What replaced Incoming Webhook connectors?', 'Workflows, with the trigger When a Teams webhook request is received.'],
    ['Who owns a workflow?', 'The person who made it. Add a co-owner, so that it is not left alone.'],
    ['What does an outgoing webhook do?', 'It sends a channel @mention to your own web service, which answers.'],
    ['How do you control who can make workflows?', 'By the availability of the Workflows app.'],
    ['Where does Microsoft move the purchase of Teams apps?', 'Buying to Microsoft Marketplace, subscriptions and licenses to the Microsoft 365 admin center.'],
    ['What do Purchase, Purchased, and - - mean on Manage apps?', 'A subscription is offered, you have licenses, or there is nothing to buy.'],
    ['Which roles does paying by invoice need?', 'Teams Administrator and Billing Administrator on one account.'],
    ['How long does the first credit check for invoices take?', '24 to 48 hours.'],
    ['When is an invoice not possible?', 'Before the credit check is done, and for plans with a 30-day free trial.'],
    ['How do you stop staff from buying third-party apps?', 'Set AllowSelfServicePurchase to Disabled for the offer type SaaS, with the module MSCommerce.'],
    ['Which roles can change self-service purchase?', 'Global Administrator or Billing Administrator.'],
    ['Which three settings must be on for a member to upload an app to a team?', 'Custom apps in preview (organization), Upload custom apps (setup policy), and Allow members to upload custom apps (team).'],
    ['Who can still upload to a team whose own upload setting is off?', 'Its owners, if the organization and their setup policy allow it.'],
    ['Who can submit a custom app for approval?', 'Any user. It cannot be turned off, only rejected.'],
    ['Which status has a newly submitted app?', 'Publishing status Submitted, Status Blocked.'],
    ['Which status has the app after Publish?', 'Published and Allowed.'],
    ['Which roles can upload an app for the whole organization?', 'Teams Administrator or Global Administrator, without approval.'],
    ['What is the package of a Teams app?', 'A .zip file.'],
    ['Which command adds a package to the catalog?', 'New-TeamsApp -DistributionMethod organization -Path, with the .zip file.'],
    ['What is Upload custom apps called in PowerShell?', 'AllowSideLoading, in the app setup policy.'],
  ],
  quiz: [
    { q: 'A monitoring service must post alerts to a Teams channel. Contoso has no developers. The solution must keep working when one employee leaves. What should you do?', o: ['Add an Incoming Webhook connector to the channel', 'Register an outgoing webhook that calls the monitoring service', 'Create a workflow with a webhook and add a co-owner', 'Build a bot and pin it with a setup policy'], a: 2, why: 'A workflow webhook needs no code, and the co-owner keeps it from losing its owner. Connectors are retired, and an outgoing webhook sends from Teams to a service.' },
    { q: 'Support staff want to turn a customer\'s chat message into a ticket, without typing the text again. Which type of extension do you recommend?', o: ['A messaging extension', 'A tab in the channel', 'A meeting extension', 'A personal app with a form'], a: 0, why: 'A messaging extension can act on a message. In a tab, they would type or copy the text again.' },
    { q: 'All members of a channel need the same sales dashboard, which is a web page. It must always be easy to find. What is the simplest solution?', o: ['A bot that posts the dashboard daily', 'A workflow that sends the link', 'A messaging extension that finds it', 'A tab that shows the dashboard'], a: 3, why: 'A tab keeps the page in the channel itself. Posts and links move out of view.' },
    { q: 'Your developers have a web service with stock data. People should write @Stock in a channel and get an answer from it. You do not want to build a full app. What do you use?', o: ['A workflow webhook', 'An outgoing webhook', 'A static tab', 'A meeting extension'], a: 1, why: 'An outgoing webhook sends the mention to your service. A workflow webhook receives messages from a service instead.' },
    { q: 'Managers want to vote on proposals during a Teams meeting, in a panel next to the video. Which type of extension fits?', o: ['A channel tab', 'A workflow', 'A messaging extension', 'A meeting extension'], a: 3, why: 'Only meeting extensions use the side panel and stage of a running meeting.' },
    { q: 'Employees buy subscriptions for third-party Teams apps with company credit cards. You must stop new purchases by employees. What should you use?', o: ['An app setup policy', 'The org-wide app settings', 'The MSCommerce PowerShell module', 'The Customize store page'], a: 2, why: 'Self-service purchase is a commerce setting, set with AllowSelfServicePurchase. The org-wide app settings decide who can use apps, not who can buy.' },
    { q: 'A Teams Administrator buys licenses for an app and wants to pay by invoice. The choice does not appear. No credit check was ever done. Which two things are needed?', o: ['The role Billing Administrator', 'A completed credit check', 'A plan with a 30-day free trial', 'The role Global Reader', 'Consent for the organization'], a: [0, 1], why: 'An invoice needs both admin roles on the account and a credit check, which takes 24 to 48 hours. A plan with a free trial rules an invoice out.' },
    { q: 'You bought 50 licenses for a third-party app and assigned them to Marketing. The users say that they cannot find the app in Teams to add it. What is the most likely cause?', o: ['The licenses need 24 hours for the credit check', 'The app is not available to Marketing', 'The subscription must be paid by invoice', 'The users have no Billing Administrator role'], a: 1, why: 'Buying and assigning licenses does not make an app available. Set its availability. Credit checks matter only before an invoice purchase.' },
    { q: 'A developer has a setup policy with Upload custom apps on. The option to upload is missing in Teams, in every team and for personal use. What should you check?', o: ['The org-wide setting for custom apps in preview', 'The member permissions of each team that the developer is in', 'The publishing status of the app', 'The consent for the app\'s permissions'], a: 0, why: 'When the org-wide setting is off, nobody can upload, whatever the policy says. The setting of a team would not stop personal use.' },
    { q: 'An exhibit shows an app on Manage apps. Users cannot find it in the store. What should you do?', x: 'Name:               Rota Board\nPublishing status:  Submitted\nStatus:             Blocked', o: ['Ask the developer to upload it again', 'Turn on Upload custom apps for all', 'Add it to the Global setup policy', 'Review the app, then publish it'], a: 3, why: 'A submitted app waits for an admin. Publish changes the status to Published and Allowed. Upload rights have nothing to do with it.' },
    { q: 'Only five developers may upload untested apps. All other users must not. What should you configure?', o: ['Org-wide setting off, and a setup policy with upload on for the five', 'Org-wide setting on, upload off in Global, and a policy with it on for the five', 'Org-wide setting on, and upload on in the Global setup policy', 'Org-wide setting off, and the five as owners of a test team'], a: 1, why: 'The org-wide setting must be on, or nobody can upload. The Global policy then stops everyone who does not have the custom policy.' },
    { q: 'In the team Finance, members must not add custom apps that nobody reviewed. They must keep the right to test apps for themselves. What should you change?', o: ['The upload setting in their setup policy', 'The org-wide setting for custom apps', 'The member permissions of the team Finance', 'The availability of all custom apps'], a: 2, why: 'The setting in the team limits only that team. The setup policy and the org-wide setting would also stop personal testing.' },
    { q: 'You turn off the org-wide setting for custom apps in preview. A custom app that you published last month still works for all users. You must limit it to one department. What should you do?', o: ['Edit the availability of the app', 'Turn off upload in the setup policies', 'Wait until the setting has arrived', 'Reject the app in Publishing status'], a: 0, why: 'The preview setting does not count for apps in the catalog. Those follow their availability.' },
    { q: 'A developer submits a new version of a published app. You find an error and reject it. What do users get?', o: ['No app, until the next version', 'The new version, marked as preview', 'The earlier version, as before', 'The app only in personal scope'], a: 2, why: 'A rejected update leaves the published version in place.' },
    { q: 'You receive an app package from an outside developer. The app should be in your catalog for the whole organization, with as few steps as possible. You are a Teams Administrator. What should you do?', o: ['Submit the app in the Teams client', 'Upload the app on Manage apps', 'Ask a Global Administrator to publish it', 'Send the package to the Teams store'], a: 1, why: 'An upload by a Teams or Global Administrator goes to the catalog without approval. Submitting adds a step, and the public store is not needed.' },
    { q: 'You want a message in Teams whenever a developer submits a custom app. What should you configure?', o: ['The rule App submissions under Notifications & alerts', 'A workflow with a webhook in the team of the developers', 'The user requests in the org-wide app settings', 'The Pending approval column on Manage apps'], a: 0, why: 'This rule is off by default and posts to a channel or webhook. User requests are about people who ask for blocked store apps.' },
  ],
};
