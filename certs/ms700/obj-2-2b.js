// Lesson 2.2b: messaging policies, and what they are not: messaging settings, retention, external access, meeting policies.
// The people and policies are those of the practice company in tenant.js, which the console runs on.
import { chatwindow } from './fig-2-2b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, rows, cls = 't stk') => `<div class="scroll"><table class="${cls}"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>\n${rows.map(r => row(l, ...r)).join('\n')}\n</tbody></table></div>`;
const SET = ['Setting', 'Default', 'In PowerShell', 'Good to know'];

const data = {
  start: {
    problem: 'The legal department says: the finance staff must not change or remove a message after sending it. Mona adds: "and keep every message for seven years." <b>Is that one setting, or two?</b>',
    idea: 'A messaging policy decides which <b>buttons a person has</b> when writing. It does not keep, search, or check messages. For that, there are other tools.',
    points: ['<b>Policy:</b> for a person, in every chat and channel', '<b>Messaging settings:</b> for the whole company', '<b>Purview:</b> for the content of the messages'],
    know: ['Say whose policy decides, the one who writes or the one who reads', 'Choose the settings for a need, and know their defaults', 'Explain why a setting that is on still does nothing', 'Tell a messaging policy from messaging settings and from Purview', 'Create, change, and assign a messaging policy with PowerShell'],
  },
  example: {
    title: 'Stop people from editing messages', q: 'Liam leads the support desk. Agents promise customers a refund in a chat, and later edit the message. This case is made up.',
    rows: [
      ['The agents change their own messages after sending.', ['Tell the agents to stop?', 'The button is still there', 'A policy can remove the button'], 'Look for the setting <b>Edit sent messages</b>.'],
      ['Only the support desk has the problem.', 'If I switch it off in Global, everybody without a custom policy loses it too.', 'Make a <b>custom policy</b>, and assign it to the group of the agents.'],
      ['An agent can still delete a message, and write a new one.', ['Editing and deleting are two settings', 'With only one off, the other is the way around'], 'Switch off <b>Delete sent messages</b> in the same policy.'],
      ['Liam owns the team, and wants to remove rude posts.', 'Liam is another person, with another policy. In the agents\' policy, this would do nothing.', 'Switch on <b>Owners can delete sent messages</b> in <b>Liam\'s</b> policy.'],
    ],
    script: '# the agents\nNew-CsTeamsMessagingPolicy -Identity "Support Agents" `\n  -AllowUserEditMessage $false -AllowUserDeleteMessage $false\n\n# the lead, who owns the team\nNew-CsTeamsMessagingPolicy -Identity "Support Leads" `\n  -AllowOwnerDeleteMessage $true',
    end: 'name the person who acts, then the button. Then ask how the same thing could be done with another button.',
  },
  askGone: {
    q: 'In the policy for finance, <b>Edit</b> and <b>Delete sent messages</b> are now off. Mona asks whether all messages are kept for seven years now. What do you answer?',
    o: [
      ['Yes, because nobody can delete a message', false, 'Farid has no delete button now. But who promises that the messages are still there in seven years?'],
      ['No, that also needs a retention policy', true, 'The messaging policy only takes away buttons. Keeping content for a time is the work of a retention policy in Purview. Legal needs both.'],
      ['No, first the owners must lose their right too', false, 'That closes one more way to delete. But is a missing button the same as a promise to keep something?'],
      ['Yes, if the policy is assigned to a group', false, 'The way of assigning changes who gets it, not what it does. What does it do with old messages?'],
    ],
  },
  askSmall: {
    q: 'In Contoso\'s Global policy, read receipts are <b>On for everyone</b>. In a chat with 38 people, Ines sees none. Why?',
    o: [
      ['Some of the 38 people switched them off', false, 'With this value, nobody can. That was the reason to choose it. What else is special about this chat?'],
      ['Ines needs a policy that allows read receipts', false, 'Contoso has it on in Global, and it works in the other chats of Ines. Compare those chats with this one.'],
      ['Read receipts stop in chats of more than 20 people', true, 'It is a fixed limit, and no policy changes it. Typing indicators, calls from the chat, and sharing stop there too.'],
      ['Read receipts only work between two people', false, 'Groups have them as well. But how large may the group be?'],
    ],
  },
  askSender: {
    q: 'Carla\'s policy does not allow urgent messages. Ana\'s policy does. Ana sends Carla an urgent message. What happens?',
    o: [
      ['It rings for Carla every two minutes', true, 'The policy of the person who <b>sends</b> decides. Carla only lost the right to send one, and cannot switch off receiving them.'],
      ['It arrives as a normal message', false, 'Then Carla\'s policy would decide about Ana\'s button. Whose button is this?'],
      ['Teams refuses to send the message', false, 'Ana\'s policy allows it. Which of the two people is doing something here?'],
      ['It arrives when Carla\'s policy is changed', false, 'Nothing waits. Ask who acts: the one who marks the message, or the one who reads it?'],
    ],
  },
  askTenant: {
    q: 'A few people must be able to send .iso files in Teams. You look for the setting in their messaging policy, and there is none. Why?',
    o: [
      ['The setting only exists in PowerShell', false, 'PowerShell has it, but not in the noun MessagingPolicy. For whom does the protection count?'],
      ['Those people need another license', false, 'This protection needs no extra license. Think about whom the setting is for.'],
      ['Files belong to the policy for apps', false, 'App policies decide about apps, not attachments. Is there one value for each person, or one for all?'],
      ['It protects the whole company, or nobody', true, 'File protection is a messaging setting, with one value for all. An exception for a few people is not possible.'],
    ],
  },
  tools: {
    title: 'Which tool does it?', items: [
      { q: 'Traders must not edit what they have sent.', o: ['Messaging policy', 'Retention policy', 'Messaging settings'], a: 0, why: 'A button for a group of people. Retention would keep a copy, but the button stays.' },
      { q: 'Deleted chats must stay searchable for seven years.', o: ['Messaging policy', 'Retention policy', 'Meeting policy'], a: 1, why: 'Keeping content is the work of Purview.' },
      { q: 'Nobody in the company may send .exe files.', o: ['Messaging policy', 'External access', 'Messaging settings'], a: 2, why: 'Weaponizable file protection has one value for the company.' },
      { q: 'Messages with credit card numbers must be blocked.', o: ['Data loss prevention', 'Messaging policy', 'Messaging settings'], a: 0, why: 'Only a DLP policy in Purview looks at what the message says.' },
      { q: 'Sales must not chat with people of other companies.', o: ['Messaging policy', 'External access', 'Retention policy'], a: 1, why: 'Who may talk to whom outside is external access, with a policy for the group.' },
      { q: 'There should be no chat in the meetings of a department.', o: ['Messaging settings', 'Messaging policy', 'Meeting policy'], a: 2, why: 'Chat in a meeting follows the meeting policy of the organizer.' },
    ],
  },
  school: {
    title: 'Messaging policy: chat permission role', fields: [
      { k: 'who', t: 'Assign the policy to', o: [['stu', 'Students'], ['tea', 'Teachers'], ['sta', 'Office staff']] },
      { k: 'chat', t: 'Chat', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'role', t: 'Chat permission role', o: [['full', 'Full'], ['lim', 'Limited'], ['res', 'Restricted']] },
    ],
    tasks: [
      { id: '22b-tea', t: 'Teachers', q: 'Teachers must be able to start a chat with <b>everybody</b>, and they supervise the students.', want: { who: 'tea', chat: 'on', role: 'full' }, why: { who: 'Read the goal again: who supervises?', chat: 'Without chat there is nothing to supervise.', role: 'With this role, they could not start a chat with a student.' }, note: 'Teachers cannot leave the chats they supervise, and nobody can remove them.' },
      { id: '22b-stu', t: 'Students', q: 'Students may ask a <b>teacher</b> in a chat. They must not start chats with each other or with the office.', want: { who: 'stu', chat: 'on', role: 'res' }, why: { who: 'Read the goal again: whose chats are limited?', chat: 'Then they cannot ask a teacher either.', role: 'With this role, they could also write to people who do not supervise.' }, note: 'Restricted is the default. A forgotten student is safe, and a forgotten teacher will call you.' },
      { id: '22b-sta', t: 'Office', q: 'The office staff chats freely with teachers and with each other. <b>With a student, only when a teacher is in the chat.</b>', want: { who: 'sta', chat: 'on', role: 'lim' }, why: { who: 'Read the goal again: who works in the office?', chat: 'They should chat freely with teachers.', role: 'Compare the three roles. Which one can reach everybody except students?' }, note: 'A teacher starts the chat with the student, and then adds the office.' },
    ],
    end: 'The roles do nothing until <b>Role-based chat permissions</b> is on for the whole company, under <b>Teams &gt; Teams settings</b>. It is off by default.',
  },
  recall: { id: '22b', items: [
    ['Whose messaging policy decides about a button?', 'The policy of the person who uses it. For an urgent message, that is the sender. For deleting posts of others, the team owner.'],
    ['Legal says: no changes, and keep everything for seven years. What do you set up?', ['Two things:', 'A messaging policy with edit and delete switched off', 'A retention policy in Purview']],
    ['Why can Giphy be missing although the policy allows it?', 'It also needs Optional Connected Experiences, a privacy setting of Microsoft 365. The same is true for link previews.'],
    ['How do you get read receipts for everybody in the company?', 'Every messaging policy needs the value On for everyone, or there is only the Global one. It still ends at 20 people in a chat.'],
    ['What is the difference between messaging policies and messaging settings?', 'A policy is for people, and you can have many. Messaging settings have one value for the whole company, such as the blocked file types.'],
  ] },
  shell: {
    title: 'Try it: messaging policies', tasks: [
      { id: '22b-read', t: 'Find it', q: 'Under which messaging policies can people <b>not edit</b> their messages? List only those.', s: 'Get-CsTeamsMessagingPolicy', a: 'Get-CsTeamsMessagingPolicy | Where-Object AllowUserEditMessage -eq $false', hint: 'Pipe it to <code>Where-Object</code>, and compare <code>AllowUserEditMessage</code> with <code>$false</code>.', note: 'Keep Messages is the only one. Without a name, Get returns all policies, Global first.' },
      { id: '22b-new', t: 'Make one', q: 'Make the policy <b>Finance Messages</b>: its people cannot <b>edit</b> or <b>delete</b> what they sent. Assign it to <b>Farid Nasser</b>.', s: 'New-CsTeamsMessagingPolicy ', a: 'New-CsTeamsMessagingPolicy -Identity "Finance Messages" -AllowUserEditMessage $false -AllowUserDeleteMessage $false\nGrant-CsTeamsMessagingPolicy -Identity farid.nasser@contoso.com -PolicyName "Finance Messages"', hint: 'Two settings: <code>AllowUserEditMessage</code> and <code>AllowUserDeleteMessage</code>. Then <b>Grant</b>.', note: 'What you do not name keeps its default.' },
      { id: '22b-group', t: 'To a group', q: 'All shop staff should get the existing policy <b>Keep Messages</b>, also people who start next year.', s: '$group = (Get-MgGroup -Filter "displayName eq \'All Retail\'").Id\n', a: '$group = (Get-MgGroup -Filter "displayName eq \'All Retail\'").Id\nGrant-CsTeamsMessagingPolicy -Group $group -PolicyName "Keep Messages" -Rank 1', hint: '<code>Grant-CsTeamsMessagingPolicy</code> with <code>-Group</code>, <code>-PolicyName</code> and <code>-Rank</code>.', note: 'Messaging policies can go to groups, and that follows the people.' },
      { id: '22b-global', t: 'For everybody', q: 'In the whole company, GIFs should be <b>strictly</b> filtered. Nobody with a custom policy has to be considered.', s: 'Set-CsTeamsMessagingPolicy ', a: 'Set-CsTeamsMessagingPolicy -Identity Global -GiphyRatingType Strict', hint: 'Change <b>Global</b>. The setting is <code>GiphyRatingType</code>.', note: 'Without -Identity, the command also changes Global. That is an easy way to change the whole company by mistake.' },
      { id: '22b-del', t: 'Remove', q: 'The policy <b>Keep Messages</b> is no longer needed, but Ben still has it. Remove it <b>completely</b>.', setup: 'Grant-CsTeamsMessagingPolicy -Identity ben.okafor@contoso.com -PolicyName "Keep Messages"', s: 'Remove-CsTeamsMessagingPolicy -Identity "Keep Messages"', a: 'Grant-CsTeamsMessagingPolicy -Identity ben.okafor@contoso.com -PolicyName $null\nRemove-CsTeamsMessagingPolicy -Identity "Keep Messages"', hint: 'Run it and read the error. First take the policy away from Ben, with <code>$null</code>.', note: 'A policy that somebody has cannot be deleted.' },
      { id: '22b-ten', t: 'Company setting', q: 'Users should no longer be able to use <b>custom emojis</b>, in the whole company. This is a messaging <b>setting</b>, not a policy.', s: 'Get-CsTeamsMessagingConfiguration', a: 'Set-CsTeamsMessagingConfiguration -CustomEmojis $false', hint: 'The noun is <code>CsTeamsMessagingConfiguration</code>, and the setting is <code>CustomEmojis</code>.', note: 'There is one configuration for the company, so there is no name and no Grant.' },
    ],
  },
  filetypes: '# your own list instead of the one from Microsoft\nSet-CsTeamsMessagingConfiguration -Identity Global `\n  -FileTypeCustomizationSetting CustomBlockList `\n  -FileTypeBlockList "exe", "iso", "bat"',
  supervised: '# 1. the role, in a messaging policy\nSet-CsTeamsMessagingPolicy -Identity "Teachers" -ChatPermissionRole Full\n\n# 2. the switch for the whole company\nSet-CsTeamsClientConfiguration -AllowRoleBasedChatPermissions $true',
  files: 'Set-CsTeamsFilesPolicy -Identity Global `\n  -FileSharingInChatsWithExternalUsers Enabled',
};

export default {
  id: '2-2b', minutes: 45, widgets: { chatwindow },
  summary: 'Create and manage messaging policies: whose policy counts, what each setting does, and when another tool is the right one.',
  sections: [
    { id: 'who', title: 'What a messaging policy controls', covers: [0], html: `
<p class="lede">Every person has exactly one messaging policy. It decides which buttons that person finds next to a message, in chats and in channels.</p>
<ul><li><b>Everybody starts with Global.</b> A custom policy replaces it, for a user or a group. Lesson 1.3b shows which one wins.</li>
<li><b>The person who acts counts,</b> not the one who receives.</li></ul>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Five wishes from the shops. Ben is a member of the team Shop Floor, and Ana owns it.</p>
<div data-w="chatwindow"></div>
<div data-w="ask" data-d="askSender"></div>` },
    { id: 'settings', title: 'The settings', covers: [0], html: `
<p class="lede">Almost everything is on by default. So first learn the few settings that are <b>off</b>, or that have more than two values.</p>
<h3>Change and remove</h3>
${table(SET, [
    ['<b>Edit sent messages</b>', 'On', '<code>AllowUserEditMessage</code>', 'Own messages'],
    ['<b>Delete sent messages</b>', 'On', '<code>AllowUserDeleteMessage</code>', 'Own messages. Off counts for team owners too'],
    ['<b>Owners can delete sent messages</b>', '<b>Off</b>', '<code>AllowOwnerDeleteMessage</code>', 'Messages of others, not their own'],
    ['<b>Delete chat</b>', 'On', '<code>AllowUserDeleteChat</code>', 'The chat goes away for this person only'],
    ['<b>Delete messages sent by bots</b>', '<b>Off</b>', '<code>UsersCanDeleteBotMessages</code>', 'In all chats, channels, and meetings'],
    ['<b>Remove users from group chats</b>', 'On', '<code>AllowRemoveUser</code>', 'The history stays'],
  ])}
<h3>Write and notice</h3>
${table(SET, [
    ['<b>Chat</b>', 'On', '<code>AllowUserChat</code>', 'Off: no new chats between two people or in groups'],
    ['<b>Read receipts</b>', 'User controlled', '<code>ReadReceiptsEnabledType</code>', '<code>UserPreference</code>, <code>Everyone</code>, <code>None</code>. Up to 20 people'],
    ['<b>Send urgent messages</b>', 'On', '<code>AllowPriorityMessages</code>', 'Rings every 2 minutes for 20 minutes, or until read. Cannot be edited'],
    ['<b>Create voice messages</b>', 'Chats and channels', '<code>AudioMessageEnabledType</code>', '<code>ChatsAndChannels</code>, <code>ChatsOnly</code>, <code>Disabled</code>'],
  ])}
<h3>Fun and links</h3>
${table(SET, [
    ['<b>Use Giphy</b>', 'On', '<code>AllowGiphy</code>', 'Needs Optional Connected Experiences'],
    ['<b>Giphy content rating</b>', 'Moderate', '<code>GiphyRatingType</code>', '<code>Strict</code>, <code>Moderate</code>, <code>NoRestriction</code>'],
    ['<b>Memes, stickers</b>', 'On', '<code>AllowMemes</code> <code>AllowStickers</code>', 'Owners can switch them off for a team'],
    ['<b>URL previews</b>', 'On', '<code>AllowUrlPreviews</code>', 'Needs Optional Connected Experiences'],
    ['<b>Upload custom emojis</b>', 'On', '<code>CreateCustomEmojis</code>', 'Up to 5,000 for the company'],
    ['<b>Delete custom emojis</b>', '<b>Off</b>', '<code>DeleteCustomEmojis</code>', 'Teams administrators always can'],
  ])}
<div class="callout trap"><b>On, and still nothing?</b> Look for a second gate: Connected Experiences for Giphy and link previews, 20 people for read receipts, or the fun settings of the team.</div>
<div data-w="ask" data-d="askSmall"></div>
<details class="deep"><summary>All other settings</summary><div><ul class="dense">
<li><b>Report inappropriate content:</b> goes to communication compliance (lesson 1.2d).</li>
<li><b>Report a security concern:</b> needs Defender for Office 365. Plan 1 is enough since February 2026 (lesson 1.2b).</li>
<li><b>Chat with groups</b> <code>AllowChatWithGroup</code>: start a chat with a distribution, mail-enabled security, or Microsoft 365 group.</li>
<li><b>Translate messages, immersive reader, suggested replies:</b> on. <b>Text predictions</b> have a switch of their own.</li>
<li><b>Video messages,</b> <b>Viva Engage experiences,</b> and <b>Designer</b> for backgrounds, which is on.</li>
<li><b>Favorite channels above recent chats</b> on phones: not enabled.</li></ul></div></details>
<details class="deep"><summary>Limits of a chat</summary><div><ul class="dense">
<li><b>250 people</b> in a chat, and at most 200 added at a time.</li>
<li><b>More than 20 people:</b> no read receipts, typing indicator, calls, or sharing. Also no delivery options such as urgent, and no automatic replies or status messages.</li>
<li><b>One message:</b> about 100 KB, with up to 10 files.</li></ul></div></details>
<div class="callout note"><b>Not in eDiscovery</b> Voice messages and read receipts cannot be found in an eDiscovery search. If legal needs every word, switch voice messages off.</div>` },
    { id: 'make', title: 'Make and assign one', covers: [0], html: `
<p class="lede">Change Global when the rule is for everybody. Make a custom policy when it is for some.</p>
<ol><li>Teams admin center: <b>Messaging policies &gt; Add</b>. Role: Teams Administrator.</li>
<li>Give it a name and a description.</li>
<li>Choose the settings, then <b>Save</b>.</li>
<li>Assign it to users, in a batch, or to a group.</li></ol>
<ul><li><b>The newer view:</b> <b>Settings &amp; policies</b>, then Messaging. One tab holds the Global values, another one the custom policies.</li>
<li><b>One policy for each person.</b> Two are never mixed.</li>
<li><b>Delete a policy?</b> Only when nobody has it any more.</li>
<li><b>Changed, but nothing happens?</b> Restart Teams on the device.</li></ul>
<div class="callout note"><b>Microsoft's own example</b> "Retain sent messages" switches off three settings: owners can delete, users can delete, users can edit. It keeps nothing for a set time, in spite of the name.</div>
<div data-w="pwsh" data-d="shell"></div>` },
    { id: 'tenant', title: 'Messaging settings', covers: [0], html: `
<p class="lede">The names are close, the reach is not. <b>Messaging settings</b> have one value for the whole company.</p>
${table(['', 'Messaging policy', 'Messaging settings'], [
    ['<b>Counts for</b>', 'The people who have it', 'The whole company'],
    ['<b>How many</b>', 'Global, and as many as you need', 'One'],
    ['<b>About</b>', 'Buttons and features', 'Safety, custom emojis, captions'],
    ['<b>In PowerShell</b>', '<code>CsTeamsMessagingPolicy</code>', '<code>CsTeamsMessagingConfiguration</code>'],
    ['<b>In the menu</b>', '<b>Messaging policies</b>', '<b>Messaging &gt; Messaging settings</b>'],
  ])}
<h3>Messaging safety</h3>
<ul><li><b>Malicious URL protection:</b> warns about a bad link, but does not block it. <code>UrlReputationCheck</code></li>
<li><b>Weaponizable file protection:</b> blocks the whole message for file types such as exe or iso. <code>FileTypeCheck</code></li>
<li><b>Report incorrect security detections:</b> users can say that a warning was wrong.</li></ul>
<p>All three are on by default, and need no extra license. Lesson 1.2b compares the two protections with Safe Links and ZAP.</p>
<div data-w="ask" data-d="askTenant"></div>
<div class="callout trap"><b>One is enough</b> If any company in a chat has file or link protection on, it counts for everybody in that chat.</div>
<details class="deep"><summary>Your own list of file types, and more details</summary><div><div data-w="pscode" data-d="filetypes"></div><ul class="dense">
<li>1 to 250 file types, each up to 30 characters.</li>
<li>With your own list, updates from Microsoft no longer arrive. <b>Reset to default</b> brings them back.</li>
<li>A chat with yourself is not checked.</li>
<li>Link protection also reads QR codes. New tenants cannot switch it off.</li>
<li>Captions of video messages: <code>EnableVideoMessageCaptions</code>. English only.</li></ul></div></details>` },
    { id: 'tools', title: 'Policy, or another tool?', covers: [0], html: `
<p class="lede">Many exam questions name a wish about chat. Ask what it is about: a button, a file type, a partner, or the content.</p>
${table(['The wish is about', 'Tool', 'Where'], [
    ['<b>A button</b> for some people', 'Messaging policy', 'Teams admin center'],
    ['<b>File types or links,</b> for all', 'Messaging settings', 'Teams admin center'],
    ['<b>Chat in meetings</b>', 'Meeting policy', 'Teams admin center'],
    ['<b>Chat with other companies</b>', 'External access', 'Teams admin center'],
    ['<b>Keeping or deleting</b> after a time', 'Retention policy', 'Microsoft Purview'],
    ['<b>What a message says,</b> such as card numbers', 'DLP', 'Microsoft Purview'],
    ['<b>Files in chats with outsiders</b>', 'Files policy', 'PowerShell only'],
  ], 't')}
<div data-w="ask" data-d="askGone"></div>
<div data-w="pick" data-d="tools"></div>
<details class="deep"><summary>The files policy</summary><div><div data-w="pscode" data-d="files"></div></div></details>` },
    { id: 'school', title: 'Supervised chat', covers: [0], html: `
<p class="lede">A school does not want students alone in a chat, but teachers must reach them. The messaging policy has a role for that.</p>
${table(['Role', 'Can start a chat with', 'Made for'], [
    ['<b>Full</b>', 'Everybody', 'Teachers. They cannot leave or be removed'],
    ['<b>Limited</b>', 'Full and Limited', 'Other staff'],
    ['<b>Restricted,</b> the default', 'Full only', 'Students'],
  ], 't')}
<p>A Limited person can be in a chat with a student, when somebody with Full is there. Guests always count as Limited.</p>
<div data-w="form" data-d="school"></div>
<h3>The order matters</h3>
<ol><li>Give everybody the right role.</li>
<li>Switch on <b>Role-based chat permissions</b> in the Teams settings.</li>
<li>Only then switch on <b>Chat</b> for the students.</li></ol>
<p>In another order, students could start chats without supervision. And old chats stay as they are, because the rule only counts for new ones.</p>
<details class="deep"><summary>When a teacher leaves, and PowerShell</summary><div><ul class="dense">
<li>First add another teacher to the chats. Without one, the others can go on writing, but nobody can be added any more.</li>
<li><b>Users with full chat permissions can delete any message</b> is off by default. It covers group chats and meeting chats.</li>
<li>Supervised chat is for the whole company, not for a part of it.</li></ul><div data-w="pscode" data-d="supervised"></div></div></details>` },
  ],
  data,
  traps: [
    'A messaging policy takes away buttons. It never keeps messages for a set time. That is a retention policy.',
    'Owners can delete sent messages is off by default, and must be on in the policy of the owner.',
    'Edit and delete are two settings. With only one off, a message can still change or disappear.',
    'Read receipts end at 20 people in a chat, whatever the policy says.',
    'Giphy and URL previews also need Optional Connected Experiences.',
    'Messaging settings count for the whole company. No exception for a group is possible.',
    'Set-CsTeamsMessagingPolicy without -Identity changes Global.',
    'Chat permission roles do nothing until Role-based chat permissions is on in the Teams settings.',
  ],
  cards: [
    ['What does a messaging policy control?', 'Which chat and channel message features a person has.'],
    ['How many messaging policies can a person have?', 'One at a time. Without a custom one, it is Global.'],
    ['Whose policy decides whether a message can be marked as urgent?', 'The policy of the sender. The receiver cannot switch it off.'],
    ['Which common messaging setting is off by default?', 'Owners can delete sent messages.'],
    ['Delete sent messages is off. Can a team owner delete their own message?', 'No. The setting counts for owners too.'],
    ['What are the three values of read receipts?', 'User controlled, On for everyone, and Off: UserPreference, Everyone, None.'],
    ['In how large a chat do read receipts work?', 'Up to 20 people.'],
    ['How do you turn read receipts on for a whole company?', 'Give every messaging policy the same value, or use only the Global one.'],
    ['How often does an urgent message notify?', 'Every 2 minutes for 20 minutes, or until it is read.'],
    ['Can an urgent message be edited?', 'Not after it was sent.'],
    ['What are the three Giphy ratings, and which is the default?', 'Strict, Moderate, and No restriction. Moderate is the default.'],
    ['Giphy is allowed in the policy but missing. What do you check?', 'Optional Connected Experiences, then the fun settings of the team.'],
    ['Delete chat: who loses the messages?', 'Only the person who deletes the chat.'],
    ['Which messages does eDiscovery not find?', 'Voice messages. Read receipts are not captured either.'],
    ['Messaging policy or messaging settings: file types that are blocked?', 'Messaging settings, for the whole company.'],
    ['What is the PowerShell noun of messaging settings?', 'CsTeamsMessagingConfiguration'],
    ['What happens to the list from Microsoft when you use your own file types?', 'It no longer updates by itself.'],
    ['When can you delete a messaging policy?', 'When it is not assigned to anybody any more.'],
    ['What are the three chat permission roles?', 'Full, Limited, and Restricted. Restricted is the default.'],
    ['Where do you switch on supervised chat?', 'Teams settings, Role-based chat permissions. It is off by default.'],
    ['How many people fit in a group chat?', '250, and up to 200 can be added at a time.'],
    ['Which setting lets some people chat but not leave voice messages in channels?', 'Create voice messages, with the value ChatsOnly.'],
  ],
  quiz: [
    { q: 'A bank must prevent its traders from changing or removing messages after sending them. Other employees keep these rights. What should you configure?', o: ['The Global messaging policy with edit and delete off', 'A custom messaging policy with edit and delete off', 'A retention policy for the chats of the traders', 'A sensitivity label for the team of the traders'], a: 1, why: 'It is about buttons, for one group of people. Global would hit everybody. Retention keeps a copy, but the traders could still delete a message from the chat.' },
    { q: 'Mona, a team owner, cannot delete an offensive post that a member wrote in a channel. All policies have their default values. What should you change?', o: ['Delete sent messages, in the policies of the member and the owner', 'Channel moderation, in the settings of the channel', 'Delete chat, in the policy of the owner', 'Owners can delete sent messages, in the policy of the owner'], a: 3, why: 'This setting is off by default, and the person who deletes needs it. Moderation decides who starts posts, not who removes them.' },
    { q: 'Giphy is on in the messaging policy of every user. Nobody finds the GIF button. What is the most likely cause?', o: ['Optional Connected Experiences is off', 'The content rating is set to Moderate', 'Weaponizable file protection blocks GIFs', 'The users have no Teams Premium license'], a: 0, why: 'Giphy and link previews need this privacy setting too. Moderate only filters what can be found, and gif is not a blocked file type.' },
    { q: 'A company wants read receipts for all users, and nobody may switch them off. It has the Global policy and four custom messaging policies. What should you do?', o: ['Set On for everyone in the Global policy', 'Set User controlled in all five policies', 'Set On for everyone in all five policies', 'Turn read receipts on in the messaging settings'], a: 2, why: 'People with a custom policy do not get the value from Global. User controlled lets them switch it off, and there is no such messaging setting.' },
    { q: 'Read receipts are On for everyone. A project chat with 45 people shows none. What should you tell the project lead?', o: ['A member has turned them off', 'They work in chats of up to 20 people', 'They only work in channels', 'The policy needs 24 hours to arrive'], a: 1, why: 'The limit is fixed. With On for everyone, no member can turn them off, and waiting does not change the size of the chat.' },
    { q: 'Legal needs all chats of the finance team for ten years, also if a user deletes a message. What should you configure?', o: ['A messaging policy with Delete chat off', 'A messaging policy with Delete sent messages off', 'Messaging safety in the messaging settings', 'A retention policy in Microsoft Purview'], a: 3, why: 'Only retention keeps content for a set time, even after a user deletes it. A messaging policy removes a button and promises nothing about time.' },
    { q: 'Shop staff should send voice messages to each other in chats, but not in channels. Which value do you choose for Create voice messages?', o: ['Allowed in chats only', 'Allowed in chats and channels', 'Not enabled', 'User controlled'], a: 0, why: 'The setting has three values, and this one fits exactly. User controlled belongs to read receipts.' },
    { q: 'A hospital wants only doctors to be able to send messages that notify again and again until they are read. What should you do?', o: ['Turn on read receipts for the doctors', 'Allow urgent messages in the policy of all nurses', 'Turn urgent messages off in Global, and on for the doctors', 'Turn urgent messages on in the messaging settings'], a: 2, why: 'The policy of the sender decides. It is on by default, so it must go off in Global. Nurses still receive the messages of the doctors.' },
    { q: 'An administrator runs the command in the exhibit. The plan was to change only the policy Interns. What happened?', x: 'PS> Set-CsTeamsMessagingPolicy `\n      -AllowGiphy $false', o: ['Nothing, because the name is missing', 'Giphy is off in the Global policy', 'Giphy is off in every policy', 'Giphy is off for the administrator'], a: 1, why: 'Without -Identity, the command changes Global. Interns and all other custom policies stay as they were.' },
    { q: 'You try to delete the messaging policy Trainees. Teams refuses. What should you do first?', o: ['Rename the policy, and wait 30 days', 'Set all of its settings back to default', 'Assign another policy to its users', 'Reset the Global messaging policy'], a: 2, why: 'A policy that is assigned cannot be deleted. Its settings do not matter.' },
    { q: 'Developers want to send .iso files in Teams messages. All other employees must stay protected. What should you tell them?', o: ['The protection counts for the whole company', 'They need a messaging policy of their own', 'They need Defender for Office 365 Plan 2', 'The protection ends in private channels'], a: 0, why: 'Weaponizable file protection is a messaging setting with one value for all. No policy and no license makes an exception for a group.' },
    { q: 'You replace the list of blocked file types with your own list. What else changes?', o: ['Links are no longer checked', 'Only external chats are checked', 'Users can choose to send the file anyway', 'Updates from Microsoft no longer arrive'], a: 3, why: 'Your list replaces the one that Microsoft keeps up to date. Reset to default brings that one back. Link protection is a separate setting.' },
    { q: 'A school gives teachers the chat permission role Full and students the role Restricted. Students can still start chats with each other. What is missing?', o: ['Role-based chat permissions in the Teams settings', 'Channel moderation in all class teams', 'A retention policy for the students', 'The role Limited for all students'], a: 0, why: 'The roles only count when the switch for the whole company is on, and it is off by default. Limited would give students more rights, not fewer.' },
    { q: 'Office staff of a school should chat with teachers and with each other. A chat with a student should only be possible when a teacher takes part. Which role fits the office staff?', o: ['Full', 'Restricted', 'Limited', 'No role, with chat off'], a: 2, why: 'Limited people can start chats with Full and Limited, not with Restricted. A teacher can bring them into a chat with a student.' },
    { q: 'Which two needs can you meet with a messaging policy? (Choose two.)', o: ['Block messages with credit card numbers', 'Remove memes and stickers for one group', 'Stop chats with a certain company', 'Block .exe files for all users', 'Stop a group from sending voice messages'], a: [1, 4], why: 'Both are features for some people. Card numbers need DLP, other companies need external access, and file types are in the messaging settings.' },
    { q: 'A user deletes a chat with three colleagues. What do the colleagues see?', o: ['The chat without the messages of the user', 'A note that an administrator must confirm', 'An empty chat, for the next 30 days', 'The whole chat, with all messages'], a: 3, why: 'Delete chat only removes it for the person who does it. To remove a single message for everybody, the user deletes that message.' },
  ],
};
