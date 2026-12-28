// Lesson 1.2c: retention policies, sensitivity labels for teams and meetings, and data loss prevention.
// The people and teams are those of the practice company in tenant.js, which the console runs on.
import { retentionline, labeltrio } from './fig-1-2c.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const LOC = ['What people see in Teams', 'Stored in', 'Location in the policy'], KIND = ['', 'Retention policy', 'Retention label', 'eDiscovery hold'], SCOPE = ['', 'Static scope', 'Adaptive scope'], PUB = ['Setting', 'Files and email', 'Meetings', 'Teams and sites'];
const WHO = ['', 'Meeting policy', 'Meeting template', 'Sensitivity label', 'Organizer'], LEAK = ['What leaks', 'DLP location', 'Lowest license'], REACH = ['You choose', '1:1 and group chats', 'Channels'], MODE = ['State in the portal', 'In PowerShell', 'Blocks?', 'Shows tips?'];

const data = {
  start: {
    problem: 'Legal asks for three things today. Chats must disappear after a year. Contracts must stay for seven. And nobody may post a card number. <b>Is that one setting, or three?</b>',
    idea: 'Three tools, three questions. Retention asks <b>how long</b>, a sensitivity label asks <b>who and how</b>, and data loss prevention asks <b>what is inside</b>.',
    points: ['<b>Retention policy:</b> keeps, deletes, or both', '<b>Sensitivity label:</b> protects a team, a meeting, or a file', '<b>DLP policy:</b> finds and blocks sensitive content'],
    know: ['Predict when a message or a file is really gone', 'Say what happens when two retention policies disagree', 'Choose the right label setting for a team and a meeting, and publish it', 'Build a DLP policy that covers chats, channels, and files'],
  },
  example: {
    title: 'One request, three policies', q: 'Support chats must go after 90 days. Posts in the channels of the Support Desk team, and the files there, must stay for 3 years. This case is made up.',
    rows: [
      ['<b>Chats</b> of the support people', ['Where do they belong? To the person', 'So choose people, not teams'], 'Location <b>Teams chats</b>, for the support staff: delete after 90 days.'],
      ['<b>Posts</b> in channels', ['They belong to the team', 'Other period, other action: a policy of its own'], 'Location <b>Teams channel messages</b>, for the team: keep for 3 years.'],
      ['<b>Files</b> in those channels', ['A post only holds a link', 'The file is on the SharePoint site of the team'], 'Location <b>Microsoft 365 Group mailboxes &amp; sites</b>, for the team: keep for 3 years.'],
    ],
    script: '# one policy says where, its one rule says how long\nNew-RetentionCompliancePolicy -Name "Support posts" -TeamsChannelLocation "Support Desk"\nNew-RetentionComplianceRule -Name "Support posts rule" `\n  -Policy "Support posts" -RetentionDuration 1095 `\n  -RetentionComplianceAction Keep',
    end: 'first ask where the thing is stored, then how long. Never start with the period.',
  },
  askSlow: {
    q: 'A new policy deletes chats after 1 day. On Friday, a user still sees messages from Monday. What do you do?',
    o: [
      ['Delete the policy and create it again', false, 'Then the new policy has to spread from the beginning. How long may that take?'],
      ['Wait, because the jobs run only every few days', true, 'A new policy needs up to 7 days to take effect. Then a job collects expired messages every 1 to 7 days.'],
      ['Add the Exchange mailboxes location', false, 'The messages sit in mailboxes, but which location decides about Teams messages?'],
      ['Ask the user to sign out and in again', false, 'The client shows what the service still holds. Has the service already removed them?'],
    ],
  },
  askClash: {
    q: 'One policy deletes all chats after 1 year. A second one, only for Finance, deletes chats after 3 years. Nothing keeps them. When does Mona\'s chat go?',
    o: [
      ['After 1 year, because the shortest deletion wins', false, 'That rule comes last. Does an earlier one already decide? Compare whom the two policies name.'],
      ['Never, because the two policies block each other', false, 'A conflict always has a winner. Four rules decide it, in a fixed order.'],
      ['After 3 years, because that policy names Finance', true, 'No policy keeps the chat, so rules 1 and 2 are silent. Rule 3 decides: a scoped policy is more explicit than one for everybody.'],
      ['After 4 years, because the periods add up', false, 'Both periods start on the day the message was created. They run side by side.'],
    ],
  },
  askGuest: {
    q: 'Project Falcon has two guests. You give the team the label Restricted, which does not allow guests. What happens to Pat and Lena?',
    o: [
      ['They stay, but no new guest can be added', true, 'The label closes the door. It does not send anybody out. Remove current guests by hand.'],
      ['They are removed within 24 hours', false, 'Up to 24 hours is how long a changed label may take. Does a label look at who is already inside?'],
      ['They can still chat but cannot open files', false, 'The setting is about adding guests as members. It has no half version for files.'],
      ['The label cannot be applied to the team', false, 'Nothing blocks the label. It simply does less than you might expect.'],
    ],
  },
  askRecord: {
    q: 'Recording is off in the meeting policy of Hugo. He uses a template that records automatically. The meeting has no label. Is it recorded?',
    o: [
      ['Yes, because the template is closer to the meeting', false, 'A template can beat the organizer. Can it also use a feature that Hugo does not have?'],
      ['Yes, but only if Hugo starts it himself', false, 'Would he see a button for something his policy switches off?'],
      ['No, because templates cannot record', false, 'They can. So look one level higher: what must be true first?'],
      ['No, because his policy switches the feature off', true, 'A template only works with what the policy allows. A label would be different: it records even when the policy says no.'],
    ],
  },
  askSheet: {
    q: 'A DLP policy with only the Teams location blocks card numbers. Ben uploads a sheet full of card numbers to a channel and writes "See file". What is blocked?',
    o: [
      ['The post and the sheet', false, 'Two things, stored in two places. Which of them did the policy look at?'],
      ['Only the post', false, 'What sensitive content does "See file" contain?'],
      ['Nothing at all', true, 'The Teams location reads messages, and this message is clean. The sheet is a file on a SharePoint site, which needs that location.'],
      ['Only the sheet', false, 'Where is a file from a channel stored? Is that place in the policy?'],
    ],
  },
  recall: { id: '12c', items: [
    ['Why does a retention policy for Exchange not delete Teams chats?', 'Teams messages have their own locations. That copies sit in mailboxes does not matter, and it works the same way in reverse.'],
    ['One policy deletes after 1 year, another keeps for 7. What do users see, and what is left?', ['Users stop seeing the message after 1 year', 'A hidden copy stays until year 7, because retention wins over deletion', 'Only compliance tools such as eDiscovery find it']],
    ['Why does a new label not show up for anybody?', 'A label only exists for people once a publishing policy gives it to them. For teams, labels must also be switched on in Entra ID.'],
    ['Who wins: meeting policy, template, label, or organizer?', ['The label beats the template', 'The template beats the organizer', 'A policy that switches a feature off beats the template', 'But not watermark, encryption, or automatic recording from a label']],
    ['Card numbers are blocked in chats, but not in channels. Why?', 'The DLP policy names single accounts. That covers only their chats. Choose a group, and channels are covered too.'],
  ] },
  publish: {
    title: 'From an idea to a label that people see', rows: [
      ['1', 'Create', 'Purview portal, <b>Solutions &gt; Information Protection &gt; Sensitivity labels</b>. The <b>scope</b> decides which settings you get.', 'var(--c-blue)'],
      ['2', 'Order', 'The strictest label goes to the <b>bottom</b> of the list and has the highest number. An item has only one label.', 'var(--c-blue)'],
      ['3', 'Publish', '<b>Publishing policies &gt; Publish label</b>. Choose people or groups, not places. Without this step nobody sees it.', 'var(--c-teal)'],
      ['4', 'Wait', 'Allow 24 hours. The web apps may show it within one hour. After a change of group membership: 24 to 48 hours.', 'var(--c-amber)'],
      ['5', 'Widen', 'Try it with a few people first, then add the rest.', 'var(--c-teal)'],
    ],
    end: 'Publishing policies have an order too. If somebody is in several, the one with the highest number wins where settings conflict.',
  },
  sort: {
    title: 'Which label does it?', buckets: ['Team label', 'Meeting label', 'File label'],
    items: [
      ['Nobody can add guests to the team', 'Team label', 'Guests are about who gets into the room.'],
      ['Outsiders wait in the lobby', 'Meeting label', 'The lobby exists only in a meeting.'],
      ['A copy on a USB stick stays encrypted', 'File label', 'Only protection in the file itself travels with it.'],
      ['The site opens in the browser only on unmanaged devices', 'Team label', 'The site belongs to the team.'],
      ['The shared screen shows a watermark', 'Meeting label', 'It lies over what people see in the meeting.'],
      ['The document says Confidential on every page', 'File label', 'Headers, footers, and watermarks in a document are content markings.'],
      ['Chat text cannot be copied', 'Meeting label', 'Team labels do not control what happens with a message.'],
      ['Channels can be shared only with private teams', 'Team label', 'Sharing a channel is a matter of the container.'],
    ],
  },
  dlp: {
    title: 'Data loss prevention policy', fields: [
      { k: 'loc', t: 'Locations', multi: true, o: [['teams', 'Teams chat and channel messages'], ['sp', 'SharePoint sites'], ['od', 'OneDrive accounts'], ['ex', 'Exchange email']] },
      { k: 'who', t: 'Covers', o: [['user', 'Single accounts'], ['group', 'Members of a group'], ['all', 'Everybody']] },
      { k: 'out', t: 'Content is shared with', o: [['out', 'People outside'], ['in', 'People inside']] },
      { k: 'act', t: 'Action', o: [['tip', 'Only a policy tip'], ['block', 'Restrict access']] },
      { k: 'state', t: 'State', o: [['sim', 'Simulation'], ['simtip', 'Simulation with policy tips'], ['on', 'On']] },
    ],
    tasks: [
      { id: '12c-chan', t: 'Channel gap', q: 'Card numbers of the 60 people in Retail are blocked in chats. <b>In channels they still go through.</b> Change one thing, and nothing for other departments.', start: { loc: ['teams'], who: 'user', out: 'out', act: 'block', state: 'on' }, want: { loc: ['teams'], who: 'group', out: 'out', act: 'block', state: 'on' }, why: { loc: 'The numbers are typed into messages. Which location reads messages?', who: 'Single accounts cover only chats. And other departments are not part of this.', out: 'That part worked.', act: 'That part worked.', state: 'That part worked.' }, note: 'A group covers chats and channels. Security, distribution, and Microsoft 365 groups all work.' },
      { id: '12c-all', t: 'Text and files', q: 'Nobody in the company may give bank details to <b>outsiders in Teams</b>, neither as text nor in a file. Email has its own policy. It must work from today.', start: { loc: ['teams'], who: 'all', out: 'out', act: 'block', state: 'sim' }, want: { loc: ['teams', 'sp', 'od'], who: 'all', out: 'out', act: 'block', state: 'on' }, why: { loc: 'Files from a channel are in one place, files from a chat in another. Email is not part of this.', who: 'Nobody means everybody is covered.', out: 'Who must not get the details?', act: 'A tip alone stops nobody.', state: 'A simulation blocks nothing.' }, note: 'Three locations: messages, files in channels, files in chats.' },
      { id: '12c-pilot', t: 'Pilot', q: 'A new policy for messages shall block health data. First, the group Pilot tries it for a week. <b>Nothing may be blocked yet, but they should see the tips.</b>', start: { loc: [], who: 'all', out: 'out', act: 'block', state: 'on' }, want: { loc: ['teams'], who: 'group', out: 'out', act: 'block', state: 'simtip' }, why: { loc: 'This is about messages only.', who: 'Only the pilot group should be covered.', out: 'Health data must not leave the company.', act: 'Set the action the policy will have later. Another field holds it back for now.', state: 'Which state blocks nothing and still shows something?' }, note: 'A simulation tests the finished policy. So the action stays Restrict access, and the state holds it back.' },
    ],
    end: 'The path is <b>Purview portal &gt; Data loss prevention &gt; Policies &gt; Create policy</b>.',
  },
  switchon: '# labels for teams are off until you do this, once\nConnect-MgGraph -Scopes "Directory.ReadWrite.All"\n$s = Get-MgBetaDirectorySetting | Where-Object { $_.Values.Name -eq "EnableMIPLabels" }\n$params = @{ Values = @( @{ Name = "EnableMIPLabels"; Value = "True" } ) }\nUpdate-MgBetaDirectorySetting -DirectorySettingId $s.Id -BodyParameter $params\n\n# then bring the labels over, which can take up to 24 hours\nConnect-IPPSSession\nExecute-AzureAdLabelSync',
  calls: 'New-AppRetentionCompliancePolicy -Name "Call logs 1 year" `\n  -Applications "User:MicrosoftTeamsCallLog" -ExchangeLocation "All"\nNew-AppRetentionComplianceRule -Name "Call logs rule" -Policy "Call logs 1 year" `\n  -RetentionDuration 365 -RetentionDurationDisplayHint Days `\n  -RetentionComplianceAction Delete',
  shell: {
    title: 'Try it: retention and DLP with PowerShell', tasks: [
      { id: '12c-pol', t: 'Where', q: 'Make a retention policy named <b>Chats 1 year</b> for the chats of everybody.', s: 'New-RetentionCompliancePolicy ', a: 'New-RetentionCompliancePolicy -Name "Chats 1 year" -TeamsChatLocation All', hint: '<code>-Name</code>, then the location <code>-TeamsChatLocation</code> with the value <code>All</code>.', note: 'This says only where. Without a rule, nothing is kept and nothing is deleted.' },
      { id: '12c-rule', t: 'How long', q: 'Now give it the rule <b>Chats 1 year rule</b>: delete after 365 days, and keep nothing.', setup: 'New-RetentionCompliancePolicy -Name "Chats 1 year" -TeamsChatLocation All', s: 'New-RetentionComplianceRule -Name "Chats 1 year rule" -Policy "Chats 1 year" ', a: 'New-RetentionComplianceRule -Name "Chats 1 year rule" -Policy "Chats 1 year" -RetentionDuration 365 -RetentionComplianceAction Delete', hint: '<code>-RetentionDuration</code> takes days. The action is <code>Keep</code>, <code>Delete</code>, or <code>KeepAndDelete</code>.', note: 'One policy has one rule. The number of days can be changed later.' },
      { id: '12c-dlp', t: 'DLP policy', q: 'Make the DLP policy <b>Teams cards</b> for all Teams messages. It starts as a simulation <b>with</b> policy tips.', s: 'New-DlpCompliancePolicy -Name "Teams cards" -TeamsLocation All ', a: 'New-DlpCompliancePolicy -Name "Teams cards" -TeamsLocation All -Mode TestWithNotifications', hint: 'The state is called <code>-Mode</code> here. Notifications are the tips.', note: 'It still needs a rule that says what to look for.' },
      { id: '12c-find', t: 'DLP rule', q: 'Add the rule <b>Block cards outside</b>: credit card numbers that go to people outside are blocked.', setup: 'New-DlpCompliancePolicy -Name "Teams cards" -TeamsLocation All -Mode TestWithNotifications', s: 'New-DlpComplianceRule -Name "Block cards outside" -Policy "Teams cards" `\n  -ContentContainsSensitiveInformation @{Name="Credit Card Number"} `\n  ', a: 'New-DlpComplianceRule -Name "Block cards outside" -Policy "Teams cards" `\n  -ContentContainsSensitiveInformation @{Name="Credit Card Number"} `\n  -AccessScope NotInOrganization -BlockAccess $true', hint: 'Outside is <code>-AccessScope NotInOrganization</code>. Blocking is <code>-BlockAccess $true</code>.', note: 'The first line of a rule says what to find, the last one what to do.' },
      { id: '12c-on', t: 'Go live', q: 'The test went well. <b>Switch the policy Teams cards on.</b>', setup: 'New-DlpCompliancePolicy -Name "Teams cards" -TeamsLocation All -Mode TestWithNotifications', s: 'Set-DlpCompliancePolicy -Identity "Teams cards" ', a: 'Set-DlpCompliancePolicy -Identity "Teams cards" -Mode Enable', hint: 'It is the same <code>-Mode</code>, with the value <code>Enable</code>.', note: 'From now on it blocks. Allow about one hour for changes.' },
    ],
  },
};

export default {
  id: '1-2c', minutes: 60, widgets: { retentionline, labeltrio },
  summary: 'Decide how long messages and files stay, protect teams and meetings with labels, and stop sensitive content in chats, channels, and files.',
  sections: [
    { id: 'keep', title: 'Keep it, delete it, or both', covers: [0], html: `
<p class="lede">Teams keeps every message for good, unless somebody deletes it. A <b>retention policy</b> changes that. It has two parts: where, and how long.</p>
<div class="scroll"><table class="t stk">${head(LOC)}<tbody>
${row(LOC, '<b>Chats:</b> 1:1, group, meeting, and chat with yourself', 'Mailboxes', '<b>Teams chats</b>')}
${row(LOC, '<b>Posts</b> in standard, private, and shared channels', 'Mailboxes', '<b>Teams channel messages</b>')}
${row(LOC, '<b>Files</b> in standard channels, and recordings of channel meetings', 'SharePoint site of the team', 'Microsoft 365 Group mailboxes &amp; sites')}
${row(LOC, '<b>Files</b> in private and shared channels', 'Own SharePoint site', 'SharePoint classic and communication sites')}
${row(LOC, '<b>Files</b> in chats, and recordings of other meetings', 'OneDrive of the person', 'OneDrive accounts')}
</tbody></table></div>
<div class="callout trap"><b>Exchange does not count</b> Copies of messages are stored in mailboxes. Still, a policy for <b>Exchange mailboxes</b> never touches Teams messages, and a Teams policy never touches email.</div>
<div data-w="worked" data-d="example"></div>
<p>A message can be in one of three states. Learn them before you try the figure:</p>
<ul><li><b>Visible:</b> everybody in the chat sees it.</li>
<li><b>Hidden:</b> gone from Teams, but a copy waits in a hidden mailbox folder, <b>SubstrateHolds</b>. Only compliance search tools, called <b>eDiscovery</b>, find it.</li>
<li><b>Gone:</b> deleted for good.</li></ul>
<p><b>Your turn.</b> Four requests. Say what will happen to each item before you change a policy.</p>
<div data-w="retentionline"></div>` },
    { id: 'rules', title: 'Time, conflicts, and limits', covers: [0], html: `
<p class="lede">"Delete after 1 day" can take 16 days. That is no fault. Two jobs work one after the other, and neither runs every day.</p>
<ol><li><b>Created.</b> The period always counts from here, even if you choose "last modified".</li>
<li><b>Expired.</b> Within 1 to 7 days, a job takes the message out of Teams.</li>
<li><b>Hidden.</b> It stays in the folder for at least 1 day.</li>
<li><b>Gone.</b> The next run, 1 to 7 days later, deletes it.</li></ol>
<p>Three more times to know:</p>
<ul class="dense"><li><b>New policy:</b> up to 7 days until it takes effect.</li>
<li><b>Deleted by the user:</b> the message leaves Teams at once, and moves to the hidden folder after 21 days.</li>
<li><b>Edited under a keep policy:</b> the original is kept too, hidden.</li></ul>
<div data-w="ask" data-d="askSlow"></div>
<h3>When two policies disagree</h3>
<p>Go down this list and stop at the first rule that decides:</p>
<ol><li><b>Keeping beats deleting.</b> An eDiscovery hold counts as keeping.</li>
<li><b>The longest keeping wins.</b></li>
<li><b>For deleting, the more explicit wins.</b> A label beats a policy, and a scoped policy beats one for everybody.</li>
<li><b>The shortest deleting wins.</b></li></ol>
<div data-w="ask" data-d="askClash"></div>
<h3>Whom does it cover?</h3>
<div class="scroll"><table class="t stk">${head(SCOPE)}<tbody>
${row(SCOPE, '<b>Members</b>', 'All, or a list you keep', 'A query, such as department is Finance. It updates itself')}
${row(SCOPE, '<b>Limit for each policy</b>', '1,000 users for chats, 500 teams for channels', 'None')}
${row(SCOPE, '<b>Preservation Lock</b>', 'Yes', 'No')}
${row(SCOPE, '<b>License</b>', 'Most plans', 'Microsoft 365 E5 or a Purview add-on')}
</tbody></table></div>
<div class="callout trap"><b>Preservation Lock</b> Once locked, nobody can switch the policy off, delete it, or make it weaker. Not even a Global Administrator. You can only add locations or make the period longer.</div>
<div class="scroll"><table class="t stk">${head(KIND)}<tbody>
${row(KIND, '<b>Works on</b>', 'A whole location, people, or teams', 'One file or email', 'People or sites in a legal case')}
${row(KIND, '<b>Teams messages?</b>', 'Yes', '<b>No</b>', 'Yes')}
${row(KIND, '<b>Can delete?</b>', 'Yes', 'Yes', 'No')}
${row(KIND, '<b>Made for</b>', 'The normal life of data', 'Exceptions', 'A lawsuit')}
</tbody></table></div>
<h3>Where you do it</h3>
<ul class="dense"><li><b>Path:</b> Purview portal, <b>Solutions &gt; Data Lifecycle Management &gt; Policies &gt; Retention policies &gt; New retention policy</b>.</li>
<li><b>Order:</b> name, adaptive or static, locations, keep or delete, period.</li>
<li><b>Who may:</b> Compliance Administrator, or a role group with the role <b>Retention Management</b>. Teams Administrator is not enough.</li>
<li><b>Later:</b> you can change the period, but not the name or the kind of scope.</li></ul>
<details class="deep"><summary>What is kept, and what is not</summary><div><ul class="dense">
<li><b>Kept:</b> text, video clips, embedded images, tables, links, and cards.</li>
<li><b>Not kept:</b> reactions, code snippets, voice memos from phones, thumbnails, and announcement images.</li>
<li>A delete policy removes the message for everyone in the chat, also for people outside. Mailboxes of guests are not covered.</li>
<li>If the file goes before the message, the link stays and says "File not found".</li>
<li>For files, unlike messages, the period can also count from the last change.</li>
<li>Private and shared channels follow the policy of their parent team.</li></ul></div></details>
<details class="deep"><summary>Private channels, call logs, Copilot, and errors</summary><div><ul class="dense">
<li>From late 2025, private channel messages moved to group mailboxes. Older material uses the location <b>Teams private channel messages</b>, which cannot be combined with other Teams locations.</li>
<li>Since late April 2026, call logs need a policy of their own, made only with PowerShell. It covers only new logs.</li>
<li>From January 15, 2027, the location "Teams chats and Copilot interactions" covers only Teams. Make a policy for <b>Microsoft Copilot experiences</b> before that.</li>
<li>A company can have 10,000 policies. Each retention policy has one rule.</li>
<li>Policy shows an error? Try <code>Set-RetentionCompliancePolicy -Identity "name" -RetryDistribution</code>.</li></ul>
<div data-w="pscode" data-d="calls"></div></div></details>` },
    { id: 'labels', title: 'Sensitivity labels', covers: [1], html: `
<p class="lede">A <b>sensitivity label</b> is a tag such as Confidential, with rules behind it. What the rules can do depends on where you put it.</p>
<div data-w="labeltrio"></div>
<div class="callout trap"><b>The room is not the paper</b> A team with the label Confidential does not make its files confidential. Each file needs a label of its own.</div>
<div data-w="sorter" data-d="sort"></div>
<div data-w="ask" data-d="askGuest"></div>
<h3>Labels for teams: switch them on first</h3>
<p>In a new tenant the scope <b>Groups &amp; sites</b> is greyed out. One setting in Entra ID, <code>EnableMIPLabels</code>, opens it:</p>
<div data-w="pscode" data-d="switchon"></div>
<ul class="dense"><li><b>Who may label a team:</b> an owner or a Groups Administrator, if the label is published to them.</li>
<li><b>Try it</b> with a few users for at least 1 hour. With rules for shared channels, 24 hours.</li>
<li><b>Before you delete it:</b> take it out of every publishing policy and wait 1 hour. Otherwise creating teams can fail.</li>
<li><b>A stricter file in a weaker team</b> is not blocked. There is an audit event and an email.</li>
<li><b>License:</b> Entra ID P1.</li></ul>
<details class="deep"><summary>Team label settings in detail</summary><div><ul class="dense">
<li><b>Privacy:</b> Public, Private, or None. With None, the owner decides. A set value is locked.</li>
<li><b>External sharing:</b> replaces the sharing level of the SharePoint site.</li>
<li><b>Unmanaged devices:</b> full, limited to the web, or blocked. Also needs a matching Conditional Access policy.</li>
<li><b>Authentication context:</b> an extra sign-in rule for the site. The Teams web app does not support it. Needs E5.</li>
<li><b>Shared channels:</b> only inside the company, only with the same label, or only with private teams.</li>
<li><b>Default label for channel meetings and chat:</b> you find it only when you <b>edit</b> an existing label.</li>
<li>Members sharing the site: only in PowerShell, <code>Set-Label -AdvancedSettings @{MembersCanShare="MemberShareNone"}</code>.</li></ul></div></details>` },
    { id: 'publish', title: 'Publish a label', covers: [1], html: `
<p class="lede">Creating a label changes nothing. People get labels through a <b>publishing policy</b>, and that policy has settings of its own.</p>
<div data-w="steps" data-d="publish"></div>
<div class="scroll"><table class="t stk">${head(PUB)}<tbody>
${row(PUB, '<b>Default label</b>', 'Yes', 'Yes', 'Yes')}
${row(PUB, '<b>Label is required</b>', 'Yes', 'Yes', 'Yes, when it is created')}
${row(PUB, '<b>Give a reason for a lower label</b>', 'Yes', 'Yes', '<b>No</b>')}
${row(PUB, '<b>Take the label from shared files</b>', 'Does not apply', 'Yes', 'Does not apply')}
${row(PUB, '<b>Label recordings and notes like the meeting</b>', 'Does not apply', 'Yes, if labels for MP4 files are switched on', 'Does not apply')}
</tbody></table></div>
<ul class="dense"><li><b>Missing setting?</b> The policy shows only what fits the scopes of its labels.</li>
<li><b>Who may:</b> Information Protection, Information Protection Admins, Compliance Administrator, Compliance Data Administrator, or Security Administrator.</li>
<li><b>In PowerShell:</b> <code>New-LabelPolicy</code> with <code>-Labels</code>. Test a script before you use it.</li></ul>` },
    { id: 'meetings', title: 'Labels for meetings', covers: [1], html: `
<p class="lede">Four people can have an opinion about the lobby: the Teams admin, the template, the label, and the organizer. Learn who has the last word.</p>
<div class="scroll"><table class="t stk">${head(WHO)}<tbody>
${row(WHO, '<b>Applies to</b>', 'People', 'One meeting', 'One meeting', 'One meeting')}
${row(WHO, '<b>Set in</b>', 'Teams admin center', 'Teams admin center', 'Purview portal', 'Meeting options')}
${row(WHO, '<b>Lobby</b>', 'Gives the default', 'Default, or fixed', 'Can fix it', 'If nobody fixed it')}
${row(WHO, '<b>Who can present</b>', 'Gives the default', 'No setting', 'Can fix it', 'If nobody fixed it')}
${row(WHO, '<b>Watermark, encryption, automatic recording</b>', 'Makes it available or not', 'Only if the policy allows it', '<b>Even if the policy is off</b>', 'If allowed')}
${row(WHO, '<b>License</b>', 'Mostly standard', 'Teams Premium', 'E5 <b>and</b> Teams Premium', 'Depends on the option')}
</tbody></table></div>
<ul><li><b>Label beats template, template beats organizer.</b></li>
<li><b>A policy that switches a feature off</b> beats a template. It does not beat watermark, encryption, or automatic recording from a label.</li></ul>
<div data-w="ask" data-d="askRecord"></div>
<h3>Make one</h3>
<ol><li>Create the label with <b>Files</b>, <b>Emails</b>, <b>and</b> <b>Meetings</b> as scope. Meetings alone is not possible.</li>
<li>Choose <b>Protect Teams meetings and chat</b>, and set the options.</li>
<li>Publish it. A Teams admin can use it in a template only if it is published to that admin too.</li></ol>
<div class="callout note"><b>What it cannot do</b><ul><li>Label a meeting because of its content.</li><li>Stop a screenshot.</li><li>Give single dates of a series different labels.</li></ul></div>
<details class="deep"><summary>More limits of meeting labels</summary><div><ul class="dense">
<li>Watermark, encryption, and automatic recording do not work in <b>Meet now</b>.</li>
<li>A new label during a meeting changes recording, encryption, and watermark only after the meeting is started again.</li>
<li>The mailbox of the organizer must be in Exchange Online.</li>
<li><b>Webinars and town halls:</b> Microsoft's pages disagree. The release notes added labels in November 2024, but the comparison of event types says no. Test it.</li>
<li>Checking a shared screen for sensitive content came in July 2025. Labels passed on to recordings came in July 2026.</li></ul></div></details>` },
    { id: 'dlp', title: 'Data loss prevention', covers: [2], html: `
<p class="lede"><b>Data loss prevention (DLP)</b> reads what people share and looks for patterns, such as card numbers. It does not ask who wrote it, or how old it is.</p>
<ul><li><b>After sending:</b> the message goes out, and DLP removes it within seconds. It does not lock the Send button.</li>
<li><b>The sender</b> sees "This message was blocked", and <b>What can I do?</b> There, you can allow an override or a report of a false match.</li>
<li><b>The recipient</b> only sees that a message was blocked.</li></ul>
<div class="scroll"><table class="t stk">${head(LEAK)}<tbody>
${row(LEAK, '<b>Text</b> in a chat or channel', 'Teams chat and channel messages', 'Microsoft 365 E5 or a Purview add-on')}
${row(LEAK, '<b>File</b> in a channel', 'SharePoint sites', 'E3')}
${row(LEAK, '<b>File</b> in a chat', 'OneDrive accounts', 'E3')}
</tbody></table></div>
<div data-w="ask" data-d="askSheet"></div>
<h3>Whom does the Teams location cover?</h3>
<div class="scroll"><table class="t stk">${head(REACH)}<tbody>
${row(REACH, '<b>Single accounts</b>', 'Covered', '<b>Not covered</b>')}
${row(REACH, '<b>Security or distribution group</b>', 'Covered', 'Covered')}
${row(REACH, '<b>Microsoft 365 group</b>', 'Covered', 'Covered')}
</tbody></table></div>
<h3>Four states: test before you block</h3>
<div class="scroll"><table class="t stk">${head(MODE)}<tbody>
${row(MODE, '<b>Keep it off</b>', '<code>Disable</code>', 'No', 'No')}
${row(MODE, '<b>Simulation</b>', '<code>TestWithoutNotifications</code>', 'No', 'No')}
${row(MODE, '<b>Simulation with policy tips</b>', '<code>TestWithNotifications</code>', 'No', '<b>Yes</b>')}
${row(MODE, '<b>Turn it on right away</b>', '<code>Enable</code>', '<b>Yes</b>', 'As you set it')}
</tbody></table></div>
<div class="callout note"><b>Simulation</b> <ul><li>Runs up to 15 days, and results stay for 30.</li><li>In Teams, it checks only new messages.</li><li>One option switches the policy on by itself after 15 days without an edit.</li></ul></div>
<div data-w="form" data-d="dlp"></div>
<ul class="dense"><li><b>Several rules match?</b> The strictest one applies, and only its tip is shown.</li>
<li><b>Changes</b> need about 1 hour.</li>
<li><b>Who may:</b> Compliance Administrator, Compliance Data Administrator, Information Protection, Information Protection Admins, or Security Administrator.</li></ul>
<details class="deep"><summary>Partners, shared channels, emails, and new files</summary><div><ul class="dense">
<li><b>Chat with another company:</b> only the policy of the tenant that hosts the chat counts, and only for its own users.</li>
<li><b>Shared channels:</b> Microsoft's pages disagree about whose policy counts, the sender's or the host's. Test it.</li>
<li><b>No emails to users:</b> for Teams messages, the policy tip is the only notice. Incident reports to admins come from no-reply@teams.mail.microsoft.com.</li>
<li><b>Sensitive by default:</b> a SharePoint setting that closes a new file to outsiders until DLP has read it.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0, 2], html: `
<p class="lede">Both tools use the same pattern: a <b>policy</b> says where, and a <b>rule</b> says what happens. One without the other does nothing.</p>
<ul class="dense"><li>Sign in with <code>Connect-IPPSSession</code>. It opens the compliance commands, not the Teams ones.</li>
<li>Locations are parameters, such as <code>-TeamsChannelLocation</code>, <code>-TeamsChatLocation</code>, and <code>-OneDriveLocation</code>.</li></ul>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Practice output</b> The console knows the commands of this lesson. The real module shows more properties, and a change there takes hours or days to arrive.</div>` },
  ],
  data,
  traps: [
    'An Exchange retention policy does not cover Teams messages, although they sit in mailboxes.',
    'Teams messages and files always need separate retention policies.',
    'Delete after 1 day can take up to 16 days. Do not create the policy again.',
    'Keeping beats deleting. The message leaves Teams, but a hidden copy stays.',
    'A keep policy does not stop users from deleting. It keeps a copy they cannot see.',
    'A label that is not in a publishing policy is seen by nobody.',
    'A team label does not remove current guests, and does not label the files inside.',
    'A DLP policy for single accounts leaves channels open.',
  ],
  cards: [
    ['Which retention location covers 1:1, group, and meeting chats?', 'Teams chats'],
    ['Which retention location covers files shared in a chat?', 'OneDrive accounts'],
    ['Which retention location covers files in a standard channel?', 'Microsoft 365 Group mailboxes & sites'],
    ['Which retention location covers files in private and shared channels?', 'SharePoint classic and communication sites'],
    ['How long can Delete after 1 day really take?', 'Up to 16 days.'],
    ['How long until a new retention policy takes effect?', 'Up to 7 days.'],
    ['What is SubstrateHolds?', 'A hidden mailbox folder for expired or deleted Teams messages. eDiscovery can search it.'],
    ['When does a message that a user deleted move to SubstrateHolds?', 'After 21 days.'],
    ['What are the four principles of retention?', 'Keeping beats deleting. The longest keeping wins. For deleting, the more explicit wins. Then the shortest deleting wins.'],
    ['Limits of a static retention policy for Teams?', '1,000 users for chats, 500 teams for channel messages.'],
    ['When do you need an adaptive scope?', 'When membership should follow an attribute such as department, or lists get too long. Needs E5.'],
    ['What does Preservation Lock do?', 'Nobody can switch off, delete, or weaken the policy any more. Only static scopes.'],
    ['Do retention labels work on Teams messages?', 'No. Only on files and email.'],
    ['Where does the most restrictive sensitivity label go?', 'To the bottom of the list, with the highest number.'],
    ['What makes a label visible to users?', 'A publishing policy. Allow 24 hours.'],
    ['What is EnableMIPLabels?', 'The Entra ID setting that allows sensitivity labels on groups and teams.'],
    ['Which scopes does a meeting label need?', 'Files, Emails, and Meetings.'],
    ['Which license do labels with Teams meeting settings need?', 'An E5 class license and Teams Premium.'],
    ['Label, template, organizer: who wins?', 'Label beats template, template beats organizer.'],
    ['What can a label enforce even if the meeting policy is off?', 'Watermark, end-to-end encryption, and automatic recording.'],
    ['Which publishing setting does not exist for teams and sites?', 'Giving a reason for a lower label.'],
    ['Which DLP location checks text in chats and channels?', 'Teams chat and channel messages'],
    ['Why does a DLP policy for single accounts miss channels?', 'Accounts cover only their chats. Groups cover chats and channels.'],
    ['Which DLP mode shows tips but blocks nothing?', 'Simulation with policy tips, TestWithNotifications.'],
    ['How long does a DLP simulation run?', 'Up to 15 days. Its results are kept for 30 days.'],
    ['Which tool opens the compliance commands in PowerShell?', 'Connect-IPPSSession'],
  ],
  quiz: [
    { q: 'A company must delete Teams chats after 30 days. Contracts that are shared in those chats must be kept for 5 years. What should you create?', o: ['One retention policy with the locations Teams chats and OneDrive accounts', 'One retention policy for Teams chats, and a retention label for the chats', 'A policy for Teams chats, and a second policy for OneDrive accounts', 'A policy for Teams chats, and a second policy for Exchange mailboxes'], a: 2, why: 'Files from chats are in OneDrive. Teams locations cannot be combined with other locations, so one policy for both is not possible.' },
    { q: 'An administrator created a retention policy that deletes items in Exchange mailboxes after 90 days. Teams chats from last year are still visible. What is the reason?', o: ['Teams messages need the Teams locations', 'The policy needs 16 days to finish', 'Chats are stored in SharePoint sites', 'Teams chats can only be kept, not deleted'], a: 0, why: 'Copies of chats sit in mailboxes, but only a policy with the location Teams chats covers them. Waiting does not help.' },
    { q: 'All chats are deleted after 1 year. A second policy keeps the chats of the legal department for 7 years. What happens to a chat message from that department after 1 year?', o: ['It is deleted for good, because the shorter period wins', 'It leaves Teams, and a hidden copy stays until year 7', 'It stays visible in Teams until the end of year 7', 'It is moved to the OneDrive account of its sender'], a: 1, why: 'Keeping beats deleting, but the delete policy still takes the message out of Teams. Only compliance tools find the copy.' },
    { q: 'A policy must keep the chats of 1,400 people in three departments for 7 years. Members change often, and the company has Microsoft 365 E5. What should you use?', o: ['A static policy that lists the 1,400 users', 'A static policy that lists their three teams', 'A retention label published to the users', 'An adaptive scope based on the department'], a: 3, why: 'A static chat policy stops at 1,000 users, and somebody has to keep the list. Teams are for channel messages, and labels do not work on chats.' },
    { q: 'A regulator demands that no administrator can shorten or switch off a retention policy. Which two statements are true? (Choose two.)', o: ['Preservation Lock does this for a policy with a static scope', 'Only a Global Administrator can weaken a locked policy', 'The period of a locked policy can still be made longer', 'Preservation Lock also works with an adaptive scope'], a: [0, 2], why: 'The lock binds everybody, including Global Administrators. A locked policy can grow but not shrink. Adaptive scopes do not support it.' },
    { q: 'A policy that deletes chats after 1 day was created yesterday. A manager complains that older messages are still there. What should you do?', o: ['Delete the policy and create it again', 'Set the period to 0 days instead of 1', 'Wait, because removal can take days', 'Run the policy again with a static scope'], a: 2, why: 'A new policy takes up to 7 days, and expired messages are collected every 1 to 7 days. Creating it again starts the wait from the beginning.' },
    { q: 'You created the sensitivity label Restricted for teams. In the Create team window, no user sees any label. EnableMIPLabels is True, and the labels were synced. What is missing?', o: ['A Teams Premium license for each user', 'A publishing policy with the label', 'A meeting template with the label', 'A retention policy for the same teams'], a: 1, why: 'Labels reach people only through a publishing policy. Teams Premium is needed for meeting labels, not for team labels.' },
    { q: 'In the label wizard, the scope Groups & sites is greyed out. What should you do first?', o: ['Set EnableMIPLabels to True and sync the labels', 'Assign yourself the role Teams Administrator', 'Publish the label to all Microsoft 365 groups', 'Move the label to the bottom of the label list'], a: 0, why: 'Labels for groups are off until this Entra ID setting is on. A label without that scope cannot get it by publishing.' },
    { q: 'A team with five guests gets a label whose setting does not let owners add guests. The security team wants no guests in it by tonight. What else is needed?', o: ['Wait 24 hours until the label removes them', 'Publish the label to the five guests as well', 'Set the label for all files of the team too', 'Remove the five current guests by hand'], a: 3, why: 'The label only stops new guests. It never removes people who are already members, however long you wait.' },
    { q: 'Watermarks are switched off for everybody in the meeting policy, and that must stay. Board meetings must always have a watermark. The company has all licenses. What should you use?', o: ['A meeting template with the watermark on', 'A meeting policy for the organizer only', 'A sensitivity label with the watermark on', 'A guide for organizers of board meetings'], a: 2, why: 'A label enforces the watermark even when the policy is off. A template works only with features that the policy allows.' },
    { q: 'A template lets everybody skip the lobby. The meeting also has a label that lets only people in the company skip it. An outsider joins. What happens?', o: ['They wait in the lobby, because the label wins', 'They get in, because the template was set first', 'They get in, because the more open setting wins', 'They cannot join, because the two conflict'], a: 0, why: 'A label beats a template. The conflict does not stop the meeting. The label simply decides.' },
    { q: 'Card numbers are blocked in the chats of the sales staff, but not in their channels. The policy is below. What should you change?', x: 'Name       Sales cards\nLocation   Teams messages\nScope      45 user accounts\nAction     Block\nState      On', o: ['Add the location SharePoint sites', 'Scope the policy to a sales group', 'Change the action to restrict access', 'Turn on simulation with policy tips'], a: 1, why: 'Single accounts cover only 1:1 and group chats. A group covers channels too. SharePoint would check files, not posts.' },
    { q: 'A DLP policy for Teams has run for a week. The report shows many matches, but users say that all messages arrive. Users do not see any tips. In which state is the policy?', o: ['Keep it off', 'Turn it on right away', 'Simulation with policy tips', 'Simulation without policy tips'], a: 3, why: 'Matches are counted, so it is not off. Nothing is blocked and no tips are shown, which is the plain simulation.' },
    { q: 'A company with Microsoft 365 E3 wants to stop outsiders from opening files with bank details that are shared in chats and channels. What should you do?', o: ['Buy E5 and use the Teams location of DLP', 'Use DLP for SharePoint sites and OneDrive', 'Use information barriers for SharePoint sites', 'Create a retention policy for the files'], a: 1, why: 'Files from Teams are stored in SharePoint and OneDrive, and DLP for those is part of E3. The Teams location only reads messages.' },
    { q: 'A user posts a message with a passport number, and your DLP policy blocks it. What does the sender get?', o: ['An email from the DLP service', 'A warning before the message is sent', 'A notice in Teams on the message', 'Nothing, only the admin is informed'], a: 2, why: 'DLP acts after sending, and the notice in Teams is the only one. For Teams messages there are no notification emails to users.' },
    { q: 'You run New-RetentionCompliancePolicy with a name and -TeamsChatLocation All. After two weeks, nothing was deleted. What did you forget?', o: ['To publish the retention policy to users', 'To add -ExchangeLocation for the mailboxes', 'To start a simulation of the new policy', 'To create a rule with a period and an action'], a: 3, why: 'The policy says only where. New-RetentionComplianceRule says how long and what to do. Exchange locations do not cover chats.' },
  ],
};
