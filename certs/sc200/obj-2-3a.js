// Lesson 2.3a: Purview Audit (who did what) and Content search in eDiscovery (what is written in it).
import { mailread, keyql } from './fig-2-3a.js';
const C = { audit: '#8e4ec6', search: '#d4890b', hunt: '#3451d1', sent: '#0e9f8e', bad: '#c8333b' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
  start: {
    problem: 'On Monday, a thief was in Priya\'s mailbox. The password is changed, but the lawyers have questions. Which messages did the thief open? What did the thief change? Is the harmful email still in other mailboxes? Where do you find an answer that you can prove?',
    idea: 'Think of a library. The <b>loan register</b> shows who took which book and when, but not what the book says. The <b>shelves</b> hold the books, but do not tell you who read them. Microsoft 365 has both: the audit log is the register, and Content search looks through the shelves. First decide which of the two your question is about.',
    know: ['Decide whether a question is about an action or about content', 'Build an audit search, and say what an empty result means', 'Work out which mail a thief could read, from Sync and Bind records', 'Predict what a KeyQL search finds, and remove a message from all mailboxes'],
  },
  example: {
    title: 'A price list is for sale', q: 'It is Tuesday, 23:00. A customer warns you that your new price list is offered for sale online. The file is on your sales site. This case is made up. Read how an analyst searches.',
    rows: [
      ['A file has left the company.', 'Search for the file itself? That finds copies, but not <b>who took it</b>. The question is about an action, so it is one for the audit log.', 'Search for <code>FileDownloaded</code>, and leave the user field empty. I do not know yet who it was.'],
      ['Noor\'s account downloaded the list at 21:10, with 240 other files in four minutes.', 'So it was Noor? The record names an <b>account</b>, not a person. And nobody picks 240 files by hand in four minutes.', 'Compare the address, the program, and the session with Noor\'s records from the afternoon.'],
      ['All three are different from Noor\'s normal work.', 'Someone else uses the account. Then the files may be only a part of it. A search for one activity shows only that activity.', 'Search again: all activities of this account since 21:00.'],
      ['The last record is from 21:50.', 'The thief stopped then? It is 23:00, and new records need <b>60 to 90 minutes</b> to show up.', 'End the sessions of the account now. Write "not known yet" for the last hour, and search again later.'],
    ],
    end: 'turn the question into an <b>action</b>, search without assuming who did it, then compare address, program, and session. An empty result proves nothing until the records have had time to arrive.',
  },
  askEmpty: {
    q: 'The next morning, you run the last search of the example again, with the same settings. Yesterday at 23:00, its last record was from 21:50. Now it is from <b>22:40</b>. What is the most likely reason?',
    o: [
      ['The thief changed the log during the night', false, 'A thief would want fewer records, not more. Think about what the search could see at 23:00.'],
      ['Some records had not arrived yet at 23:00', true, 'At 23:00, an action from 22:40 was only 20 minutes old, and its record was still on the way. So a result that ends early can mean two things: the thief stopped, or the log is not complete yet. Never report "it is over" from the last hour alone.'],
      ['The first search used the wrong activity', false, 'It asked for all activities, and both searches were the same. So what changed in the meantime?'],
    ],
  },
  askSync: {
    q: 'A Bind record lists its messages. A Sync record names only a folder. <b>Why?</b>',
    o: [
      ['During a sync, no message is copied yet', false, 'It is the other way around: a sync copies the messages to the computer. How many can that be at once?'],
      ['The thief hid the message IDs', false, 'The service writes the record, not the thief. Think of the amount: what would a list of each copied message look like?'],
      ['The messages were copied, but nobody read them', false, 'The log cannot know that. Once they are on the thief\'s computer, they can be read without a connection. So why does it not list them at least?'],
      ['A sync copies a whole folder at once', true, 'One record for each copied message would be far too many. It is like taking a whole shelf home: the register says "shelf 3" and no titles. So the missing IDs mean <b>more</b> loss, not less. Count every message in the folder.'],
    ],
  },
  askSpace: {
    q: 'You want the mail from <code>pay@shop.example</code>, but not its newsletters. You write <code>from:pay@shop.example not subject:newsletter</code>, with a small "not". What do you get?',
    o: [
      ['The mail from the shop, without its newsletters', false, 'That is what you wanted. But what is a small "not" for this search: an instruction or a word?'],
      ['Only the newsletters of the shop', false, 'Then both conditions would have to be true at once. What does a space between two conditions mean?'],
      ['Also the newsletters of all other senders', true, 'The small "not" is only a word to look for, and each space means OR. An item now counts if it is from the shop, <b>or</b> contains "not", <b>or</b> has "newsletter" in the subject. So you asked for the very thing that you wanted to leave out. Write NOT in capitals.'],
    ],
  },
  askTen: {
    q: 'A purge removes at most 10 items per mailbox in one run. Why is that usually enough for a list that was sent to 300 people by mistake?',
    o: [
      ['Each person has only one or a few copies', true, 'The limit counts for each <b>mailbox</b>, not in total. The purge is made for such accidents, one message in many mailboxes. It is not made to empty mailboxes. If a search finds more than 10 in one of them, it takes several runs.'],
      ['The purge repeats itself until nothing is left', false, 'It does not. If more items match, you have to run it again. How many copies does one person have here?'],
      ['Defender removes the other copies by itself', false, 'Zero-hour auto purge acts on threats, and a salary list is not one. Is the limit for the whole company, or for each mailbox?'],
    ],
  },
  recall: { id: '23a', items: [
    ['How do you decide between the audit log and Content search?', 'By the question. Who did something, and when, is in the audit log. What is written, and where copies are, is a case for Content search.'],
    ['Why is a Sync record worse than a Bind record?', 'A Sync copies a whole folder to the thief\'s computer, where it can be read without a trace. So every message in the folder counts. A Bind names the messages that were opened.'],
    ['How do you tell the thief\'s records from those of the user?', 'Both use the same account, so compare the address, the program, and the session. The same session from a new address is still the thief.'],
    ['Why can a new retention policy not bring back old records?', 'It applies only to new records. The old ones were deleted when their time was over.'],
    ['Why does a wrong KeyQL search usually find too much, and why does that matter before a purge?', 'Unknown words become search words, and a space means OR. A purge deletes what the search found, so check the results first.'],
  ] },
  which: {
    title: 'Four places to search', layout: 'chips',
    cmp: { cols: ['The question it answers', 'Goes back', 'You search with'], rows: [
      ['Who did what, when, and from where?', '180 days, or up to 10 years', 'A form'],
      ['Which email, chat, or file says this?', 'As long as the item exists', 'Words, in KeyQL'],
      ['What happened on devices, in email, and in apps?', '30 days', 'Queries, in KQL'],
      ['How do these logs fit with our other logs?', 'As long as you pay to keep them', 'Queries, in KQL'],
    ] },
    items: [
      { k: 'Purview Audit', color: C.audit, text: 'The <b>unified audit log</b>: what users and admins did in Microsoft 365. It says that a message was opened, not what it says.' },
      { k: 'Content search', color: C.search, text: 'Part of <b>eDiscovery</b> in Purview. It finds the items themselves: email, Teams chats, and files.' },
      { k: 'Advanced hunting', color: C.hunt, text: 'The table <code>CloudAppEvents</code> has many of the same actions as the audit log. It is fast, but short.' },
      { k: 'Sentinel', color: C.sent, text: 'The table <code>OfficeActivity</code> holds Microsoft 365 actions, next to logs from firewalls and other products.' },
    ],
  },
  pickone: {
    title: 'Where do you look?', buckets: ['Purview Audit', 'Content search', 'Advanced hunting', 'Sentinel'], items: [
      ['Who deleted a file on the finance site five months ago?', 'Purview Audit', 'An action, and too old for hunting.'],
      ['Which messages did the thief open, for a report to the lawyers?', 'Purview Audit', 'MailItemsAccessed records are the proof.'],
      ['Which chats and files contain the code word of a secret project?', 'Content search', 'You are looking for words in the content.'],
      ['Find every copy of a file that was sent to the wrong people', 'Content search', 'Email, chats, and sites in one search.'],
      ['Which laptops ran the attachment yesterday?', 'Advanced hunting', 'That is in the Device tables.'],
      ['Which users selected the link this morning?', 'Advanced hunting', 'That is in UrlClickEvents.'],
      ['Raise an alert each time an inbox rule and a firewall hit come together', 'Sentinel', 'A rule over logs from two products.'],
      ['Compare file downloads with firewall logs from the last year', 'Sentinel', 'Two sources, and longer than 30 days.'],
    ],
  },
  audit: {
    title: 'Build an audit search', fields: [
      { k: 'day', t: 'Date and time range (UTC)', o: [['d9', 'Dec 9'], ['d10', 'Dec 10'], ['d14', 'Dec 14']] },
      { k: 'act', t: 'Activities', multi: true, o: [['mail', 'MailItemsAccessed'], ['new', 'New-InboxRule'], ['set', 'Set-InboxRule'], ['upd', 'UpdateInboxRules'], ['down', 'FileDownloaded'], ['del', 'FileDeleted']] },
      { k: 'user', t: 'Users', o: [['all', 'Empty (everyone)'], ['priya', 'priya.nair'], ['raj', 'raj.patel']] },
    ],
    tasks: [
      { id: '23a-read', t: 'Mail that was read', q: 'The thief was in Priya\'s mailbox on Monday, December 14. <b>Which of Priya\'s messages were opened that day?</b>', start: { day: 'd14', act: ['down'], user: 'all' }, want: { day: 'd14', act: ['mail'], user: 'priya' }, why: { act: 'FileDownloaded is about files in SharePoint and OneDrive. Which activity is about mail items?', user: 'Everyone reads mail all day. Without a user you get thousands of records.' }, note: 'You get Priya\'s own reading as well as the thief\'s. How to tell them apart comes next.' },
      { id: '23a-rules', t: 'Hidden rules', q: 'The same thief may have been in other mailboxes too. <b>Find every inbox rule that anyone made or changed on December 14</b>, in the browser and in Outlook on the desktop.', start: { day: 'd14', act: ['new'], user: 'priya' }, want: { day: 'd14', act: ['new', 'set', 'upd'], user: 'all' }, why: { act: 'New-InboxRule finds only new rules made in the browser. A changed rule and a rule from desktop Outlook each have their own activity.', user: 'The question is about all mailboxes, not only Priya\'s.' }, note: 'One question often needs several activities. A search for one of them would look finished, and be wrong.' },
      { id: '23a-utc', t: 'Local time', q: 'Raj is on a trip, two hours ahead of UTC. <b>On December 10 at 01:30 by Raj\'s clock, one of Raj\'s files disappeared.</b> Find out who deleted it.', start: { day: 'd10', act: ['down'], user: 'raj' }, want: { day: 'd9', act: ['del'], user: 'all' }, why: { day: 'The search uses UTC. 01:30 for Raj is 23:30 UTC on the day before.', act: 'You want to know who deleted it, not who downloaded it.', user: 'The user field means the person who <b>did</b> it. You do not know yet who that was.' }, note: 'The user field is the person who acted, not the owner of the file. And always change local times to UTC first.' },
    ],
  },
  read: { title: 'What mail did the thief read?' },
  hunt: {
    title: 'Try it: the same records in hunting', tasks: [
      { id: '23a-binds', t: 'From where', q: '<b>In <code>CloudAppEvents</code>, count the <code>MailItemsAccessed</code> records for each <code>IPAddress</code>. Add the first and the last time.</b>', s: 'CloudAppEvents\n| where ActionType == "MailItemsAccessed"\n| ', a: 'CloudAppEvents\n| where ActionType == "MailItemsAccessed"\n| summarize Records = count(), First = min(Timestamp), Last = max(Timestamp) by IPAddress', hint: '<code>summarize Records = count(), First = min(Timestamp), Last = max(Timestamp) by IPAddress</code>', note: 'The practice data holds only the thief\'s records. In a real company this list is long, and you compare each address with the user\'s own.' },
      { id: '23a-type', t: 'Sync or Bind', q: 'The type is deep inside <code>RawEventData</code>, the full record. The query already takes it out. <b>Count the records for each <code>Type</code>.</b>', s: 'CloudAppEvents\n| where ActionType == "MailItemsAccessed"\n| extend Type = tostring(RawEventData.OperationProperties[0].Value)\n| ', a: 'CloudAppEvents\n| where ActionType == "MailItemsAccessed"\n| extend Type = tostring(RawEventData.OperationProperties[0].Value)\n| summarize Records = count() by Type', hint: '<code>summarize Records = count() by Type</code>', note: 'Only Bind. The thief opened single messages and did not download a folder.' },
    ],
  },
  still: {
    title: 'Is the record still there?', items: [
      { q: 'Kim has an E3 license and downloaded a file 7 months ago. Is the record in the audit log?', o: ['Yes, E3 records stay for one year', 'No, records stay for 180 days', 'No, records stay for 90 days', 'Yes, if an E5 user does the search'], a: 1, why: 'Audit Standard keeps 180 days. The license of the person who <b>acted</b> counts, not of the one who searches. 90 days is the old answer, from before October 2023.' },
      { q: 'Lee has an E5 license and opened mail 10 months ago. Nobody made a retention policy.', o: ['Still there, Exchange records stay for a year', 'Gone, a policy was needed to keep them', 'Gone, everything ends after 180 days', 'Still there, E5 records stay for ten years'], a: 0, why: 'With Audit Premium, records of Exchange, SharePoint, OneDrive, and Entra ID stay for one year by default.' },
      { q: 'You need records from 2 years ago. Today you buy the 10-year add-on and make a policy. What happens?', o: ['The old records come back after 24 hours', 'The old records come back if auditing was on', 'Only new records are kept longer, the old ones are gone', 'Records of the last 5 years are restored, but no more'], a: 2, why: 'A retention policy never works backward.' },
    ],
  },
  keyql: { title: 'Search mail, chats, and files' },
  purge: {
    title: 'Remove a message from all mailboxes', rows: [
      ['Search', 'Find the message', 'In Content Search, or in PowerShell with <code>New-ComplianceSearch</code> and <code>Start-ComplianceSearch</code>.', C.search],
      ['Check', 'Look at what was found', 'Look at samples, or export a report. A wrong search deletes the wrong mail.', C.hunt],
      ['Connect', 'Open the right PowerShell session', '<code>Connect-IPPSSession -EnableSearchOnlySession</code><br>If you made the search in the portal, run it again here with <code>Start-ComplianceSearch</code>, and check that it finds the same.', C.audit],
      ['Purge', 'Delete what the search found', '<code>New-ComplianceSearchAction -SearchName "Salary list" -Purge -PurgeType SoftDelete</code><br><code>SoftDelete</code> moves the message to the Recoverable Items folder, where the user can still recover it for a time. With <code>HardDelete</code>, the user cannot recover it.', C.bad],
      ['Repeat', 'Search again', 'One run removes at most <b>10 items</b> from each mailbox.', C.sent],
    ], end: 'It works on mailboxes, not on SharePoint or OneDrive files. Teams messages that the search finds are not deleted.',
  },
};
const OP = ['', 'Activity'], SP = ['', 'Audit Standard', 'Audit Premium'], TH = ['', 'Threat Explorer', 'Content search'], RO = ['', 'Role'];

export default {
  id: '2-3a', minutes: 55, widgets: { mailread, keyql },
  summary: 'Find out what a stolen account did in Microsoft 365, with the audit log. Then find the messages and files themselves, with Content search.',
  sections: [
    { id: 'which', title: 'Actions or content', covers: [0, 1], html: `
<p class="lede">Look for the verb in your question. Who opened, deleted, or changed something is about an <b>action</b>. Which items say something is about <b>content</b>.</p>
<div data-w="explorer" data-d="which"></div>
<div data-w="sorter" data-d="pickone"></div>` },
    { id: 'audit', title: 'Search the audit log', covers: [0], html: `
<p class="lede">You ask the register three things: when, what, and who. Leave out what you do not know yet, and do not guess it.</p>
<div data-w="worked" data-d="example"></div>
<p>The log knows exact names for activities, not questions. One question can need several names, because each program can have its own: a rule made in the browser is recorded differently from one made in desktop Outlook.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Question</th><th>Activity</th></tr></thead><tbody>
${row(OP, 'Was mail opened?', '<code>MailItemsAccessed</code>')}
${row(OP, 'Was a mail rule made or changed?', '<code>New-InboxRule</code>, <code>Set-InboxRule</code>, and <code>UpdateInboxRules</code> for desktop Outlook')}
${row(OP, 'Which files left?', '<code>FileDownloaded</code>')}
${row(OP, 'What did they search for in mail?', '<code>SearchQueryInitiated</code>. You must turn it on first, for each mailbox')}
${row(OP, 'Was mail deleted for good?', '<code>HardDelete</code>')}
${row(OP, 'Did someone get an admin role?', '<code>Add member to role.</code>')}
</tbody></table></div>
<div data-w="form" data-d="audit"></div>
<div data-w="ask" data-d="askEmpty"></div>
<details class="deep"><summary>Where it is, and what else to know</summary><div><ul class="dense">
<li>Purview portal &gt; <b>Audit</b> &gt; <b>Search</b>. The search runs as a job, also after you close the browser. You can then filter and export the results.</li>
<li>One search covers up to 180 days. Results stay for 30 days.</li>
<li>An admin can have 10 searches running, and only one of them without filters.</li>
<li>In PowerShell the command is <code>Search-UnifiedAuditLog</code>, in <b>Exchange Online PowerShell</b>.</li>
<li>To check that auditing is on, run <code>Get-AdminAuditLogConfig | Format-List UnifiedAuditLogIngestionEnabled</code> in the same place. In Security &amp; Compliance PowerShell it always says False.</li>
<li>The use of Microsoft 365 Copilot is recorded in the audit log too.</li>
<li>The keyword box looks only at common fields, not at the full record.</li></ul></div></details>` },
    { id: 'mail', title: 'What mail was read', covers: [0], html: `
<p class="lede">Did the thief open single messages, or copy a whole folder? Each <code>MailItemsAccessed</code> record answers this with one word: <b>Bind</b> or <b>Sync</b>.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Type</th><th>What happened</th><th>What counts as read</th></tr></thead><tbody>
${row(['', 'What happened', 'What counts as read'], '<b>Sync</b>', 'Desktop Outlook downloaded a folder', 'Every message in the folder')}
${row(['', 'What happened', 'What counts as read'], '<b>Bind</b>', 'One message was opened', 'The messages named by their ID')}
</tbody></table></div>
<div data-w="ask" data-d="askSync"></div>
<p>Priya and the thief use the same account, so the name does not tell them apart. Compare the address, the program, and the session. If only the address changes and the session stays the same, it is still the same visitor.</p>
<div data-w="mailread" data-d="read"></div>
<div data-w="kql" data-d="hunt"></div>
<details class="deep"><summary>Details of these records</summary><div><ul class="dense">
<li>The columns to compare are <code>ClientIPAddress</code>, <code>ClientInfoString</code> (the program), and <code>SessionId</code>.</li>
<li>Bind records from the same two minutes are put together in one record.</li>
<li>The same access within one hour is recorded only once.</li>
<li>After a Sync, the thief can read offline. No log can show that. If you are not sure, Microsoft says to treat the mail as stolen.</li>
<li>These records are part of Audit Standard, and are on for E3 and E5 users. Older material says that you need Audit Premium.</li></ul></div></details>` },
    { id: 'keep', title: 'How long records stay', covers: [0], html: `
<p class="lede">The register is not kept forever. The license of the person who <b>did</b> it decides how long, not the license of the person who searches.</p>
<p>When the time is over, the record is deleted, and no later purchase brings it back. So decide how long you need records <b>before</b> something happens.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Audit Standard</th><th>Audit Premium</th></tr></thead><tbody>
${row(SP, 'License', 'Most business plans, and E3', 'E5, or an add-on')}
${row(SP, 'On by default', 'Yes', 'Yes, with the license')}
${row(SP, 'Kept by default', '<b>180 days</b>', '<b>1 year</b> for Exchange, SharePoint, OneDrive, and Entra ID, and 180 days for the rest')}
${row(SP, 'Your own retention policies', 'No', 'Yes, up to 1 year, or <b>10 years</b> with an add-on for each user')}
${row(SP, 'Intelligent insights', 'No', 'Yes')}
${row(SP, 'Search and export', 'Yes', 'Yes')}
${row(SP, 'Speed for programs that fetch the log (API)', 'Normal', 'About twice as fast')}
</tbody></table></div>
<div data-w="pick" data-d="still"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Someone needs to</th><th>Role</th></tr></thead><tbody>
${row(RO, 'Search and export the audit log', '<b>Audit Reader</b>')}
${row(RO, 'Also turn auditing on or off', '<b>Audit Manager</b>')}
</tbody></table></div>
<details class="deep"><summary>Retention policies in detail</summary><div><ul class="dense">
<li>An organization can have 50 policies. The one with the <b>lowest</b> priority number wins, and your own policies win over the default one.</li>
<li>To make a policy you need the role Organization Configuration.</li>
<li>Records made by apps, without a user, stay for one year. Policies do not change that.</li></ul></div></details>` },
    { id: 'content', title: 'Content search', covers: [1], html: `
<p class="lede">Content search looks into mailboxes, Teams, SharePoint, and OneDrive at the same time. It uses its own language, <b>KeyQL</b> (Keyword Query Language).</p>
<p>Two rules explain almost every surprise. What the search does not know as an instruction, it takes as a <b>word to look for</b>. And a <b>space</b> between two terms means OR. Repair the three searches with these rules in mind.</p>
<div data-w="keyql" data-d="keyql"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>You write</th><th>It means</th></tr></thead><tbody>
${row(['', 'It means'], '<code>from:a subject:b</code>', 'One <b>or</b> the other. A space is an OR')}
${row(['', 'It means'], '<code>from:a AND subject:b</code>', 'Both. AND, OR, NOT, and NEAR must be in capitals')}
${row(['', 'It means'], '<code>subject:"bank details"</code>', 'These words together')}
${row(['', 'It means'], '<code>to: sam</code>', 'The word "sam" anywhere, because of the space')}
${row(['', 'It means'], '<code>received&gt;=2026-12-01 AND received&lt;=2026-12-14</code>', 'Mail that arrived between these two dates')}
${row(['', 'It means'], '<code>sal*</code>', 'Words that start with sal. A star in front does not work')}
${row(['', 'It means'], 'Nothing', 'Everything in all the places you chose')}
</tbody></table></div>
<div data-w="ask" data-d="askSpace"></div>
<div class="callout trap"><b>Exam trap</b> KeyQL is not the KQL of hunting. AND and OR work only in the <b>KeyQL</b> field, and not in the simple Keyword field next to it.</div>
<div class="callout note"><b>Old names</b> Content search used to be its own tool in the compliance portal, which is retired. It is now a case named <b>Content Search</b> inside <b>eDiscovery</b> in the Purview portal.</div>
<details class="deep"><summary>Run it in the real portal</summary><div><ul class="dense">
<li>Purview portal &gt; <b>eDiscovery</b> &gt; Content Search &gt; <b>Create a search</b>. Add the places to search and the conditions, and select <b>Run query</b>.</li>
<li><b>Statistics</b> gives you counts. <b>Sample</b> lets you look at some items.</li>
<li>Exports are downloaded in the browser, and expire after 14 days.</li>
<li>All times are UTC.</li>
<li><b>Premium features</b>, which need E5, are turned on for each case. Examples are review sets, reading text in images (OCR), and showing a conversation as a whole.</li></ul></div></details>` },
    { id: 'purge', title: 'Remove what you found', covers: [1], html: `
<p class="lede">A purge deletes exactly what your search found, also if the search was wrong. That is why checking comes before deleting.</p>
<div data-w="steps" data-d="purge"></div>
<div data-w="ask" data-d="askTen"></div>
<p>Threat Explorer knows threats, and Content search knows words. So a phishing campaign is work for the first, and a harmless email that must go is work for the second.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Threat Explorer</th><th>Content search</th></tr></thead><tbody>
${row(TH, 'Best for', 'A phishing campaign', 'A leaked list, or proof for lawyers')}
${row(TH, 'License', 'Defender for Office 365 <b>Plan 2</b>', 'No Defender license')}
${row(TH, 'Finds mail by', 'Threat, sender, link, delivery', 'Words in the content')}
${row(TH, 'Goes back', '30 days', 'As long as the item exists')}
${row(TH, 'Removes', 'Up to 200,000 emails in one action', '10 items per mailbox in one run')}
</tbody></table></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Someone needs to</th><th>Role</th></tr></thead><tbody>
${row(RO, 'Search and export in their own cases', '<b>eDiscovery Manager</b>')}
${row(RO, 'See all cases', '<b>eDiscovery Administrator</b>')}
${row(RO, 'Delete with a purge', '<b>Search And Purge</b>')}
</tbody></table></div>
<details class="deep"><summary>When mail must not be lost</summary><div><ul class="dense">
<li>To stop people from deleting evidence, put a <b>hold</b> on the mailbox. A search does not protect anything.</li>
<li>Microsoft does not support search and purge for a mailbox on <b>litigation hold</b>. Only 10 items disappear from the user's view, and they are not permanently deleted. Another run does not reach the rest.</li>
<li>A thief with admin rights can use eDiscovery to steal mail. An export that nobody asked for is a warning sign. The alert is called <b>eDiscovery search started or exported</b>.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The audit log shows that mail was opened, not what it says.',
    'Sync means the whole folder. Bind means single messages.',
    'New audit records usually need 60 to 90 minutes. Nothing found does not mean nothing happened.',
    'Standard keeps 180 days. The answer 90 days is out of date.',
    'The license of the person who acted counts, not of the person who searches.',
    'A new retention policy does not bring back old records.',
    'In KeyQL a space means OR, and an empty search finds everything.',
    'A purge removes 10 items per mailbox in one run, and never files in SharePoint.',
  ],
  cards: [
    ['What does the unified audit log answer?', 'Who did what in Microsoft 365, when, and from where.'],
    ['What does Content search find?', 'The items themselves: email, Teams chats, and files.'],
    ['How long does Audit Standard keep records?', '180 days.'],
    ['How long does Audit Premium keep Exchange records by default?', 'One year.'],
    ['What do you need for 10 years of audit records?', 'Audit Premium, the 10-year add-on, and a retention policy.'],
    ['How soon do audit records show up?', 'Usually after 60 to 90 minutes.'],
    ['Which activity shows that mail was opened?', 'MailItemsAccessed'],
    ['What does a Sync record mean?', 'Desktop Outlook downloaded a folder. Count every message in it.'],
    ['What does a Bind record mean?', 'Single messages were opened. The record names them.'],
    ['How do you tell the thief\'s records from the user\'s?', 'By address, client program, and session ID.'],
    ['Which activity shows a rule made in desktop Outlook?', 'UpdateInboxRules'],
    ['In which PowerShell is Search-UnifiedAuditLog?', 'Exchange Online PowerShell.'],
    ['Which role can search the audit log, but not turn it off?', 'Audit Reader'],
    ['Which time zone do Audit and eDiscovery use?', 'UTC.'],
    ['In KeyQL, what does a space between two terms mean?', 'OR.'],
    ['How must AND and OR be written in KeyQL?', 'In capitals.'],
    ['What does an empty Content search return?', 'Everything in the chosen places.'],
    ['How many items does one purge remove per mailbox?', '10'],
    ['What stops people from deleting evidence?', 'A hold on the mailbox or site.'],
    ['What is the difference between eDiscovery Manager and Administrator?', 'A Manager sees their own cases. An Administrator sees all.'],
  ],
  quiz: [
    { q: 'A stolen account had one MailItemsAccessed record of type Sync for the Inbox, from the thief\'s address. Lawyers ask which messages were exposed. What do you tell them?', o: ['None, because the record has no message IDs', 'Only messages that also have a Bind record', 'All messages in the Inbox', 'Only the messages that were unread'], a: 2, why: 'A Sync downloads the folder to the thief\'s computer. After that, no log can show what was read.' },
    { q: 'It is 10:05. A user says that a strange inbox rule was made at 09:50. Your audit search finds nothing. What is the best next step?', o: ['Search again later, since records arrive with a delay', 'Tell the user that no rule was ever made', 'Turn auditing off and on again', 'Buy Audit Premium to see the record'], a: 0, why: 'Records usually take 60 to 90 minutes. In the meantime you can look at the rules in the mailbox itself.' },
    { q: 'An outside auditor must search and export audit records, but must not be able to switch auditing off. Which role group fits?', o: ['Audit Manager', 'eDiscovery Manager', 'Organization Management', 'Audit Reader'], a: 3, why: 'Audit Manager could also turn auditing off. eDiscovery Manager is for content, not for the audit log.' },
    { q: 'A user with an E3 license may have copied files 8 months ago. You make a retention policy today. What will you find?', o: ['The records, once the policy is active', 'Nothing, because those records are already gone', 'The records, if an E5 user runs the search', 'Only the names of the files, but no times'], a: 1, why: 'E3 records stay for 180 days, and a policy covers only new records.' },
    { q: 'You run this KeyQL search to find mail from one sender about one invoice, and get thousands of results. Why?', x: 'from:pay@shop.example and subject:"Invoice 77"', o: ['The sender must be in quotation marks', 'The search has no time range', 'The word "and" is not in capitals', 'Subjects can\'t be searched in KeyQL'], a: 2, why: 'In small letters it is just a word, and the spaces mean OR. You get all mail from the sender, all with the subject, and all that contain "and".' },
    { q: 'By mistake, a list of salaries was sent to 300 people. The email is not harmful. How do you remove it from all mailboxes?', o: ['With zero-hour auto purge', 'With a Safe Attachments policy', 'With an audit retention policy', 'With a content search and a purge'], a: 3, why: 'Zero-hour auto purge acts only on threats. Search for the message, check the results, and purge.' },
    { q: 'A phishing email reached 8,000 mailboxes this morning. You have Defender for Office 365 Plan 2. What do you use to remove it?', o: ['Threat Explorer', 'Search and purge', 'Purview Audit', 'An eDiscovery hold'], a: 0, why: 'Threat Explorer is made for this and handles up to 200,000 emails in one action. Microsoft recommends it over a purge.' },
    { q: 'A purge ended without an error. In some mailboxes a few copies are still there. What is the most likely reason?', o: ['A purge works only on unread mail', 'The purge needs 24 hours to finish its work', 'More than 10 items matched in those mailboxes', 'Those users have an E3 license'], a: 2, why: 'One run removes up to 10 items per mailbox. Run it again until nothing is found.' },
    { q: 'You must find out who changed a file on a SharePoint site 4 months ago. Where do you look?', o: ['Advanced hunting', 'Purview Audit', 'Content search', 'The device timeline'], a: 1, why: 'It is an action, and it is older than the 30 days of hunting. Content search finds the file, but not who changed it.' },
    { q: 'Two Bind records have different addresses but the same SessionId. The first is known to be from the thief. What do you do with the second?', o: ['Ignore it, because the address is different', 'Count it as the thief\'s, too', 'Count it as the user\'s own reading', 'Ask for a Sync record before you decide'], a: 1, why: 'The session is what was stolen. A thief can change the network and go on with the same session.' },
    { q: 'An analyst with the role Security Administrator can\'t open a content search. What is the smallest change that helps?', o: ['Make them a Global Administrator', 'Make them an Audit Reader', 'Give them an E5 license', 'Add them to eDiscovery Manager'], a: 3, why: 'eDiscovery has its own role groups in Purview. Global Administrator would give far too much.' },
    { q: 'You want to be sure that a user can\'t destroy messages while you investigate. What do you set up?', o: ['A hold', 'A content search', 'An audit retention policy', 'An inbox rule'], a: 0, why: 'A hold keeps the content even when the user deletes it. An audit policy keeps only the records of actions.' },
    { q: 'Which two statements about MailItemsAccessed are true? (Choose two.)', o: ['A Bind record names the messages that were opened', 'It is available only with Audit Premium', 'It shows the text of each message', 'Sync records come from desktop Outlook', 'It must be switched on for each E5 user'], a: [0, 3], why: 'It is part of Audit Standard and on for E3 and E5 users. For the text of a message you need Content search.' },
    { q: 'You search for a deleted file. The user, who is at UTC+2, says it vanished at 01:00 on March 5. Which start time do you enter?', o: ['March 5, 01:00', 'March 5, 03:00', 'March 4, 22:30', 'March 5, 00:30'], a: 2, why: '01:00 at UTC+2 is 23:00 UTC on March 4. Start a little earlier. The other times would all miss it.' },
  ],
};
