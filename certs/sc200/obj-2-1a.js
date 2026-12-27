// Lesson 2.1a: email threats in Microsoft Defender for Office 365.
// Every count quoted here comes from running the query on the practice data in data.js.
const C = { mail: '#3451d1', auto: '#8e4ec6', miss: '#c8333b', fix: '#0e9f8e', warn: '#d4890b', off: '#5b6475' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const TE = ['', 'Real-time detections', 'Threat Explorer'], TL = ['', 'Tool'], ZP = ['', 'What ZAP does', 'Already read?'], AL = ['', 'Severity', 'Do this first'], NOT = ['', 'Use', 'Why not the other one'];

const data = {
  start: {
    problem: 'On Monday at 08:12, 14 people at Contoso Freight get the same harmful email. At 08:42 an alert says that it was <b>removed after delivery</b>. The severity is Informational, the lowest one. It looks as if the system has done its job, and you could close the alert. What would you overlook?',
    idea: 'A harmful email leaves three problems behind: the <b>copies</b> that are still there, the <b>next one</b> that is already on its way, and the <b>people</b> who have used the link. Each needs its own answer. Deleting blocks nothing, blocking deletes nothing, and neither helps somebody who has given away a password.',
    know: ['Explain what an automatic cleanup cannot undo', 'Find every copy of a message, even when the sender changes', 'Choose between soft delete, hard delete, block, and a proposal', 'Explain why a stolen session survives multifactor authentication', 'Read from an email alert whether the danger is over'],
  },
  askUndo: {
    q: 'The message arrived at 08:12. The automatic purge took it out of 11 mailboxes from 08:41 on. What can the purge <b>not</b> undo in these 11 mailboxes?',
    o: [
      ['The copies that somebody had already read', false, 'It takes these too, because this is phishing. The table above shows it. So the messages are gone. What else could have happened in half an hour?'],
      ['Nothing, these 11 are finished', false, 'The mailboxes are clean. But a harmful email does its damage through what people do with it. What could they have done before 08:41?'],
      ['The copies that arrived before the link was known', false, 'These are exactly the ones it is made for: it goes back to mail that was already delivered. Think of the people, and not of the messages.'],
      ['What people did with the message before 08:41', true, 'For about half an hour the link was there to be selected. If someone signed in on the fake page, the attacker has that sign-in, with or without the email. So "removed" answers the question about the copies, and not the one about the people.'],
    ],
  },
  askLatest: {
    q: 'You want the list of copies to delete. By mistake you filter on <code>DeliveryLocation</code>, and not on <code>LatestDeliveryLocation</code>. The value is <code>"Inbox/folder"</code>. What do you get?',
    o: [
      ['The 3 that are left, because both columns say the same', false, 'They say the same only for a message that nobody has moved. How many of the 14 were moved?'],
      ['All 14, because each of them first landed in an inbox', true, 'The first location is history and does not change when a message is moved. It answers "who could have seen it?". The latest location answers "where is there still work to do?". You need both questions, but at different moments.'],
      ['The 11 that were moved to quarantine', false, 'Quarantine is where these are now. The column without "Latest" speaks of an earlier moment. Where were they then?'],
      ['No rows, because the messages were removed', false, 'The log keeps its row, even when the message is gone from the mailbox. What does that row say about the moment of arrival?'],
    ],
  },
  example: {
    title: 'A parcel notice', q: 'A user reports an email: "Your parcel is waiting". This case is made up. Watch how one report becomes a complete cleanup.',
    rows: [
      ['One report, one mailbox. The severity is Low.', 'Delete it and close? An attacker who writes to one person usually writes to more. The report tells me that <b>somebody noticed</b>, and not how many got it.', 'Search all mailboxes before you delete anything.'],
      ['The sender\'s address leads to 6 copies. The link leads to 31, from three senders.', 'A new sender address costs the attacker nothing. But all of the messages must lead to the fake page. So the link is the better thread to follow.', 'Work with the list of 31.'],
      ['22 copies are in inboxes, and 9 in junk folders.', 'Junk sounds safe. But users can open that folder, and the link still works.', 'Remove all 31, in a way that users could undo if you are wrong. Then block the link and the three senders.'],
      ['Two people selected the link yesterday.', 'For these two, my cleanup comes too late. The email is no longer the problem. Their accounts may be.', 'Look at their sign-ins since then.'],
    ],
    end: 'find all copies by the part that the attacker cannot easily change. Remove them, stop the next one, and then look after the people.',
  },
  askBlock: {
    q: 'You know that three copies are still in inboxes. You add block entries for the sender\'s domain and the link, and go home. What about the three copies?',
    o: [
      ['They stay where they are', true, 'A block entry is checked when a message arrives or a link is selected. It does not go through the mailboxes to clean up. That is why you always do two things: remove what is there, and block what comes next.'],
      ['They move to quarantine because of the new entry', false, 'That would be a cleanup of the past. A block entry is like a new lock on the front door. What does it do about someone already inside?'],
      ['The automatic purge takes them tonight', false, 'It has already gone through these mailboxes and missed the three. If it fails, it is up to you. So which action works on delivered mail?'],
      ['They are deleted when the entry expires', false, 'The end of a block only means that such mail can arrive again. Does any part of a block entry touch mail that was delivered?'],
    ],
  },
  askMfa: {
    q: 'Priya signed in on the fake page with a second factor. The attacker does not have that factor. Why can the attacker still use the account?',
    o: [
      ['The attacker guessed the code of the second factor', false, 'Nothing had to be guessed. Priya did everything right, on the wrong page. Where did that page send what Priya entered?'],
      ['The second factor is only asked for on new devices', false, 'Here it was asked for, and Priya answered it. Think about what Microsoft gives out <b>after</b> a successful sign-in.'],
      ['The attacker copied the session that the sign-in produced', true, 'The fake page passed everything on to the real one, so the sign-in was real. The attacker kept a copy of the session, and whoever shows it is not asked again. So a new password alone is not enough. You must end the sessions.'],
      ['Priya\'s password was too weak', false, 'A strong password would have been passed on in the same way. What does the attacker hold that needs no password at all?'],
    ],
  },
  recall: { id: '21a', items: [
    ['An alert says that harmful email was removed. Why is your work not finished?', 'Some copies may have been missed, the sender can try again, and people may have used the link before the removal.'],
    ['Why do you search by the link, and not only by the sender?', 'A sender address is easy to change. The messages of one attack still have to lead to the same page.'],
    ['Why do you need both a delete and a block?', 'A delete works on mail that has arrived. A block works on future mail and clicks. Neither does the job of the other.'],
    ['How do you choose between a soft and a hard delete?', 'Ask who may get the message back. After a soft delete, the user can. After a hard delete, only an administrator, and the calendar entry of an invitation is gone too.'],
    ['Why does multifactor authentication not help against a fake page that passes the sign-in on?', 'The sign-in is real, and the attacker copies the session that comes out of it. A session is not asked for a second factor again, so you must end it.'],
  ] },
  story: {
    title: 'Monday morning at Contoso Freight', rows: [
      ['08:12', '14 copies arrive', '"Updated bank details", from a fake billing company. Nobody knows yet that the link is bad, so all 14 land in the inbox.', C.mail],
      ['08:31', 'Priya selects the link', 'Priya works in accounts payable. The page looks like the Microsoft sign-in page, so Priya signs in.', C.miss],
      ['08:41', 'Automatic purge starts', 'Microsoft now knows the link is bad. Defender goes back to the mailboxes and moves 11 copies to quarantine.', C.auto],
      ['After that', '3 copies are still there', 'The alert says that email was removed. It does not say that <b>all</b> of it was removed.', C.warn],
      ['You', 'Find, remove, block, follow up', 'Every copy, then the sender and the link, then the person who selected it.', C.fix],
    ],
    end: 'The automatic step has a name to remember: <b>zero-hour auto purge (ZAP)</b>. It removes bad email that was already delivered.',
  },
  hunt: {
    title: 'Try it: find every copy', tasks: [
      { id: '21a-all', t: 'Every copy', q: 'You know one thing: the sender\'s domain is <code>contoso-billing.example</code>. <b>Who got the message, and where is each copy now?</b> Show the recipient and the latest location.', s: 'EmailEvents\n| where SenderFromDomain == ""\n| project ', a: 'EmailEvents\n| where SenderFromDomain == "contoso-billing.example"\n| project RecipientEmailAddress, LatestDeliveryLocation', need: ['RecipientEmailAddress', 'LatestDeliveryLocation'], hint: 'The columns are <code>RecipientEmailAddress</code> and <code>LatestDeliveryLocation</code>.', note: '14 copies. DeliveryLocation says where a message first landed. LatestDeliveryLocation says where it is now.' },
      { id: '21a-link', t: 'By the link', q: 'Attackers change the sender and keep the link. Start from the link instead: join the links with the messages, then <b>count the copies in each latest location</b>. Name the count <code>Copies</code>.', s: 'EmailUrlInfo\n| where UrlDomain == "contoso-billing.example"\n| join kind=inner EmailEvents on NetworkMessageId\n| summarize ', a: 'EmailUrlInfo\n| where UrlDomain == "contoso-billing.example"\n| join kind=inner EmailEvents on NetworkMessageId\n| summarize Copies = count() by LatestDeliveryLocation', hint: '<code>summarize Copies = count() by LatestDeliveryLocation</code>. The join connects the two tables on the message number.', note: '11 in quarantine and 3 in the inbox. That makes 14 again, so no second sender used this link.' },
      { id: '21a-zap', t: 'What ZAP did', q: 'Did ZAP do that, or a person? Look at what happened after delivery to messages from <code>accounts@contoso-billing.example</code>. <b>Count the rows for each action type.</b> Name the count <code>Copies</code>.', s: 'EmailPostDeliveryEvents\n| where SenderFromAddress == "accounts@contoso-billing.example"\n| summarize ', a: 'EmailPostDeliveryEvents\n| where SenderFromAddress == "accounts@contoso-billing.example"\n| summarize Copies = count() by ActionType', hint: 'The column is <code>ActionType</code>.', note: 'Phish ZAP, 11 times. There is no row here for a failure, so this table alone would not show you the three that were missed.' },
      { id: '21a-missed', t: 'The three missed', q: 'Now the list you will act on. <b>Show the copies that are still in an inbox:</b> the recipient and the message number.', s: 'EmailEvents\n| where SenderFromDomain == "contoso-billing.example"\n| where ', a: 'EmailEvents\n| where SenderFromDomain == "contoso-billing.example"\n| where LatestDeliveryLocation == "Inbox/folder"\n| project RecipientEmailAddress, NetworkMessageId', need: ['RecipientEmailAddress', 'NetworkMessageId'], hint: 'The value for the inbox is <code>"Inbox/folder"</code>. The message number is <code>NetworkMessageId</code>.', note: 'Priya, Omar, and Ana. You can use the NetworkMessageId to find the same message in Threat Explorer.' },
    ],
  },
  act: {
    title: 'Take action on email', fields: [
      { k: 'sel', t: 'Messages', o: [['all', 'Every copy that was sent'], ['box', 'Copies still in a mailbox'], ['one', 'Only the one Priya opened']] },
      { k: 'act', t: 'Move or delete', o: [['inbox', 'Release to the inbox'], ['junk', 'Junk folder'], ['soft', 'Soft delete'], ['hard', 'Hard delete'], ['ask', 'Propose remediation']], help: 'What happens to the messages' },
      { k: 'sub', t: 'Tell Microsoft', o: [['clean', 'I confirmed it is clean'], ['threat', 'I confirmed it is a threat'], ['no', 'Do not submit']] },
      { k: 'block', t: 'Block from now on', multi: true, o: [['dom', 'Sender domain'], ['url', 'The link'], ['own', 'contoso.com']], help: 'You may choose none' },
    ],
    tasks: [
      { id: '21a-act3', t: 'Three missed copies', q: 'You hold every role you need. <b>Remove the bank details phish from the three mailboxes.</b> If you turn out to be wrong, the user must be able to get it back. Microsoft should learn that its filter missed it, and the next copy must not arrive.', start: { sel: 'all' }, want: { sel: 'box', act: 'soft', sub: 'threat', block: ['dom', 'url'] }, why: { sel: '11 of the 14 are in quarantine already. Choose the ones that are still in a mailbox, or your cleanup is harder to follow.', act: 'The user must be able to get it back. Soft delete does that. Junk leaves the link one tap away, and a hard delete can only be undone by an administrator.', sub: 'You are sure that it is a threat, and Microsoft wants to know.', block: 'Block the sender\'s domain and the link. The domain contains the billing company\'s name but is not theirs. Never block your own domain.' }, note: 'Three messages gone. The block entries last 30 days unless you change that.' },
      { id: '21a-actinv', t: 'A fake meeting', q: 'A fake meeting invitation with a harmful link is in 40 mailboxes, and in 40 calendars. <b>Remove both. Users must not be able to bring it back themselves.</b> The next copy must be stopped, and Microsoft told.', start: {}, want: { sel: 'box', act: 'hard', sub: 'threat', block: ['dom', 'url'] }, why: { sel: 'Choose the copies that people can still open.', act: 'Only a hard delete also removes the calendar entry, and users cannot restore the message.', sub: 'It is a threat, and you are sure.', block: 'Without the sender\'s domain and the link, the next invitation gets in.' }, note: 'An administrator can still recover a hard-deleted message for a while, through single item recovery.' },
      { id: '21a-actjr', t: 'You lack the role', q: 'You are new. You can open Threat Explorer, but nobody has given you the <b>Search and Purge</b> role. A senior colleague is online. <b>Start the removal of a phish from 4,200 mailboxes.</b>', start: { sub: 'no' }, want: { sel: 'box', act: 'ask' }, why: { sel: 'Choose the copies that are still in a mailbox.', act: 'You may not delete anything yourself. Propose it, and your colleague approves it in the Action center.' }, note: 'This is called two-step approval. The proposed action is a soft delete. With more than 100 messages selected, it is this or Move or delete, and nothing else.' },
      { id: '21a-actok', t: 'A real invoice', q: 'A supplier calls. Their real invoice sits in quarantine, and you have checked that it is genuine. <b>Give it to the recipient, and teach the filter.</b>', start: { sel: 'one' }, want: { act: 'inbox', sub: 'clean', block: [] }, why: { act: 'The recipient needs the message. Release it.', sub: 'Tell Microsoft that it is clean. You cannot simply write an allow entry for a high confidence phishing verdict.', block: 'Blocking the supplier would stop the next real invoice as well.' }, note: 'A submission can also create a temporary allow entry. That is the supported way to let such mail through.' },
    ],
    end: 'A practice version of the <b>Take action</b> screen in Threat Explorer. The real one has more options.',
  },
  remove: {
    title: 'Ways to remove an email', layout: 'chips',
    cmp: { cols: ['Where it goes', 'Who can get it back', 'Needs approval?'], rows: [
      ['Junk folder, or quarantine', 'It depends on the policy', 'No, it is automatic'],
      ['The Junk or Deleted Items folder', 'The user', 'No, if you have the role'],
      ['A hidden folder for deleted items', 'The user or an administrator', 'No, if you have the role'],
      ['It is purged, and a meeting is removed from the calendar', 'Only an administrator', 'No, if you have the role'],
      ['The hidden folder, after approval', 'The user or an administrator', 'Yes, by another person'],
    ] },
    items: [
      { k: 'ZAP', color: C.auto, text: 'Users are not told. They can only <b>ask</b> for the release of malware and high confidence phishing, and an administrator decides. In Threat Explorer, filter <b>Additional action</b> to ZAP to see its work.' },
      { k: 'Move', color: C.off, text: 'Fine for spam. For a harmful link it is weak, because the message is still easy to open.' },
      { k: 'Soft delete', color: C.fix, text: 'The normal choice for phishing. The folder is called Recoverable Items\\Deletions. If the sender is a colleague, <b>Delete sender\'s copy</b> also cleans their Sent Items.' },
      { k: 'Hard delete', color: C.miss, text: 'For mail that users must never open again. With the newer unified permissions you also need Email &amp; collaboration content (read).' },
      { k: 'Propose remediation', color: C.warn, text: 'For people without the Search and Purge role. The request waits in the Action center.' },
    ],
  },
  tool: {
    title: 'Which tool?', items: [
      { q: 'The phish is out of every mailbox. The same sender will try again tonight.', o: ['Another soft delete, tonight', 'Tenant Allow/Block List', 'Threat Explorer'], a: 1, why: 'A block entry works on future mail. Deleting works on mail that has arrived.' },
      { q: 'A harmful message from 45 days ago is still in 12 mailboxes.', o: ['Threat Explorer, All email view', 'Zero-hour auto purge', 'Search and purge in eDiscovery'], a: 2, why: 'Threat Explorer holds 30 days, and ZAP looks back 48 hours.' },
      { q: 'You run a phishing test for your staff, and the filter keeps removing it.', o: ['Advanced delivery policy', 'An allow entry for each link', 'A mail flow rule'], a: 0, why: 'Simulations have their own setting. An allow entry would open a hole for real mail too.' },
      { q: 'Clusters of malicious files should be deleted without waiting for approval.', o: ['Automation level of the device group', 'MDO automation settings', 'A block entry for each file'], a: 1, why: 'Email has its own switch, under Email & collaboration. The device group level is about laptops and servers.' },
      { q: 'A link that is clean was called phishing, and your partner is upset.', o: ['A mail flow rule', 'Delete the alert', 'Submissions'], a: 2, why: 'Submissions tell Microsoft that the verdict was wrong, and can add a temporary allow entry.' },
    ],
  },
  who: {
    title: 'Try it: follow the link', tasks: [
      { id: '21a-click', t: 'Who selected it', q: 'Find everyone who selected the link. <b>Show the time, the account, and what happened,</b> oldest first.', s: 'UrlClickEvents\n| where Url has "contoso-billing.example"\n| project ', a: 'UrlClickEvents\n| where Url has "contoso-billing.example"\n| project Timestamp, AccountUpn, ActionType\n| sort by Timestamp asc', need: ['Timestamp', 'AccountUpn', 'ActionType'], hint: 'The columns are <code>Timestamp</code>, <code>AccountUpn</code>, and <code>ActionType</code>.', note: 'Two people. Priya got through at 08:31. Ana tried at 09:47 and was blocked, because the link was known by then. That copy was one of the three.' },
      { id: '21a-after', t: 'What came next', q: 'Priya got through to the page. <b>Show Priya\'s sign-ins after 08:31</b> with the time, the address, the country, and the risk. Oldest first.', s: 'SigninLogs\n| where UserPrincipalName == "priya.nair@contoso.com"\n| where TimeGenerated > datetime(2026-12-14 08:31)\n| project ', a: 'SigninLogs\n| where UserPrincipalName == "priya.nair@contoso.com"\n| where TimeGenerated > datetime(2026-12-14 08:31)\n| project TimeGenerated, IPAddress, Location, RiskLevelDuringSignIn\n| sort by TimeGenerated asc', need: ['TimeGenerated', 'IPAddress', 'Location', 'RiskLevelDuringSignIn'], hint: 'The columns are <code>TimeGenerated</code>, <code>IPAddress</code>, <code>Location</code>, and <code>RiskLevelDuringSignIn</code>.', note: 'Three minutes after that, a sign-in from the Netherlands with a high risk. The account is now the problem, and no longer the email.' },
      { id: '21a-others', t: 'Anyone else?', q: 'The address of that sign-in is <code>203.0.113.45</code>. <b>Count its sign-ins for each account.</b> Name the count <code>Times</code>.', s: 'SigninLogs\n| where ', a: 'SigninLogs\n| where IPAddress == "203.0.113.45"\n| summarize Times = count() by UserPrincipalName', hint: 'Filter on <code>IPAddress</code>, then <code>summarize Times = count() by UserPrincipalName</code>.', note: 'Only Priya, twice. One stolen account, as far as sign-ins show.' },
    ],
  },
};

export default {
  id: '2-1a', minutes: 50,
  summary: 'Find every copy of a harmful email, remove the ones that the automatic cleanup missed, and find out who selected the link. Choose between the many ways to delete and block.',
  sections: [
    { id: 'story', title: 'One phish, 14 mailboxes', covers: [0], html: `
<p class="lede">Microsoft Defender for Office 365 checks email, links, attachments, and Teams messages. But a link can look harmless on arrival, and turn out to be bad later.</p>
<div data-w="steps" data-d="story"></div>
<p>ZAP looks back <b>48 hours</b> after delivery, and works only on mailboxes in Exchange Online. What it does depends on how sure and how serious the verdict is. The two worst go to quarantine in any case. For the others, your own policy decides.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Verdict on the message</th><th>What ZAP does</th><th>Already read?</th></tr></thead><tbody>
${row(ZP, 'Malware', 'Moves it to quarantine', 'Still removed')}
${row(ZP, 'High confidence phishing', 'Moves it to quarantine', 'Still removed')}
${row(ZP, 'Phishing', 'Follows your anti-spam policy', 'Still removed')}
${row(ZP, 'Spam, and high confidence spam', 'Follows your anti-spam policy', '<b>Left alone</b>')}
</tbody></table></div>
<div data-w="ask" data-d="askUndo"></div>
<details class="deep"><summary>Why ZAP can miss a copy</summary><div><ul class="dense">
<li>The message is older than 48 hours, or it is in a mailbox on your own server and not in Exchange Online.</li>
<li>Your anti-spam policy only marks the message, redirects it, or deletes it. In those cases ZAP does nothing.</li>
<li>In Teams, ZAP covers chats inside the company, and standard and shared channels. It does not cover private channels.</li>
<li>When ZAP fails, an alert says <b>Messages containing malicious entity not removed after delivery</b>. ZAP will not fix that for you. Remove them by hand.</li></ul></div></details>` },
    { id: 'hunt', title: 'Find every copy', covers: [0], html: `
<p class="lede">If you clean one mailbox, you have solved one report. First find out how far the message went.</p>
<div data-w="worked" data-d="example"></div>
<p>In the logs, no single table has the whole story. A message is sent once, but it can hold many links, move several times, and be used by many people. So each of these has its own table.</p>
<div class="fig"><div class="bar"><b>Four tables tell the story of an email</b></div><div class="scroll"><table class="t stk"><thead><tr><th>Table</th><th>It answers</th></tr></thead><tbody>
${row(['', 'It answers'], '<code>EmailEvents</code>', 'Who sent it, who got it, and where is it now?')}
${row(['', 'It answers'], '<code>EmailUrlInfo</code>', 'Which links were inside?')}
${row(['', 'It answers'], '<code>EmailPostDeliveryEvents</code>', 'What was done to it after delivery, and by whom or what?')}
${row(['', 'It answers'], '<code>UrlClickEvents</code>', 'Who selected a link, and were they let through?')}
</tbody></table></div><div class="cap">The first three share <code>NetworkMessageId</code>, a number that identifies the message. If a message has several recipients, each of them has a row. Clicks usually have the number too.</div></div>
<div data-w="kql" data-d="hunt"></div>
<div data-w="ask" data-d="askLatest"></div>
<h3>The same search without a query</h3>
<p>Open <b>Email &amp; collaboration &gt; Explorer &gt; All email</b>, and filter by sender, subject, link, or Network Message ID. Which tool you see there depends on your plan of Defender for Office 365:</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Real-time detections</th><th>Threat Explorer</th></tr></thead><tbody>
${row(TE, 'License', 'Plan 1', '<b>Plan 2</b>')}
${row(TE, 'Views', 'Malware, phishing, and similar', 'Also All email, Campaigns, and URL clicks')}
${row(TE, 'Move or delete mail', 'No', '<b>Yes</b>')}
${row(TE, 'Data', '30 days', '30 days')}
</tbody></table></div>
<p>If you start from an incident, act on the tab <b>Evidence and response</b>. Microsoft recommends that place.</p>` },
    { id: 'remove', title: 'Remove and block', covers: [0], html: `
<p class="lede">You have the list. Three copies are left. Decide what happens to them, and to the next one.</p>
<p>The ways to delete differ in one point above all: <b>who can bring the message back</b>. If you could be wrong, leave the user a way back. If nobody may ever open it again, do not.</p>
<div data-w="explorer" data-d="remove"></div>
<div data-w="ask" data-d="askBlock"></div>
<div data-w="form" data-d="act"></div>
<div data-w="pick" data-d="tool"></div>
<div class="scroll"><table class="t"><thead><tr><th>You want to</th><th>Tool</th></tr></thead><tbody>
${row(TL, 'Remove mail from the last 30 days', 'Threat Explorer. Needs the role <b>Search and Purge</b>')}
${row(TL, 'Remove older mail', 'Search and purge in eDiscovery')}
${row(TL, 'Stop future mail and clicks', '<b>Tenant Allow/Block List</b>. A block lasts 30 days unless you change that, and wins over an allow')}
${row(TL, 'Correct a wrong verdict', '<b>Submissions</b>. You cannot write an allow entry yourself for malware or high confidence phishing')}
${row(TL, 'Let a phishing simulation through', 'Advanced delivery policy')}
</tbody></table></div>
<p>You follow a cleanup in <b>Action center &gt; History</b>.</p>
<details class="deep"><summary>Limits and roles</summary><div><ul class="dense">
<li>With up to 100 messages selected, you can do several things at once. From 101 to 200,000 you can only move or delete, or propose.</li>
<li>Microsoft recommends batches of 50,000 or fewer. An organization can have 50 remediations running.</li>
<li>By default, only the role groups Data Investigator and Organization Management have Search and Purge.</li>
<li>You cannot remove mail that was hard deleted already, that is outside your company, or that is on your own mail server.</li>
<li>A block for a domain, address, file, or link can last up to 90 days, or never end. Blocks for spoofed senders and IP addresses never end. A block also stops your own people from writing to that address.</li>
<li>Your action raises an alert of its own, named Administrative action submitted by an Administrator.</li></ul></div></details>` },
    { id: 'click', title: 'Who selected the link?', covers: [0], html: `
<p class="lede">Deleting the email does nothing for somebody who has already signed in on the fake page. A sign-in creates a <b>session</b>, the proof that this person was checked. From then on, the account is the problem.</p>
<p>So follow the trail: who selected the link, who got through, and what did their accounts do next?</p>
<div data-w="kql" data-d="who"></div>
<div data-w="ask" data-d="askMfa"></div>
<p>This attack is called <b>adversary in the middle (AiTM)</b>, or attacker in the middle. Treat such an account as stolen. Lesson <a href="#obj-2-1b">2.1b</a> shows how.</p>
<details class="deep"><summary>Clean up a stolen mailbox, in order</summary><div>
<ol class="dense"><li>Disable the account, or reset its password. Reset it twice if the account comes from Active Directory in your office.</li><li>End its open sessions.</li><li>Remove multifactor authentication methods and devices that the user does not know.</li><li>Remove apps that the attacker was given access to.</li><li>Remove administrator roles that should not be there.</li><li>Remove forwarding and inbox rules, hidden ones too.</li></ol>
<p>Then read the logs, turn the account on again, and check the page <b>Restricted entities</b>. An account that sent a lot of bad mail stays blocked there until you remove it.</p></div></details>` },
    { id: 'alerts', title: 'Read the alert', covers: [0], html: `
<p class="lede">Ask two questions about each alert: is the message still there, and has a person already done something with it? The name usually tells you.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Alert</th><th>Severity</th><th>Do this first</th></tr></thead><tbody>
${row(AL, 'Email messages containing malicious URL removed after delivery', 'Informational', 'ZAP worked. Check who selected the link before that')}
${row(AL, 'Messages containing malicious entity not removed after delivery', 'Medium', 'ZAP failed. Remove the messages by hand')}
${row(AL, 'A potentially malicious URL click was detected', 'High', 'Check the sign-ins and the device of the user')}
${row(AL, 'A user clicked through to a potentially malicious URL', 'High', 'The same, faster: the user went past a warning')}
${row(AL, 'User restricted from sending email', 'High', 'Treat the account as stolen. At the end, release it on the page <b>Restricted entities</b>')}
${row(AL, 'Suspicious email sending patterns detected', 'Medium', 'An early sign of a stolen account. Check its sign-ins')}
${row(AL, 'Creation of forwarding/redirect rule', 'Informational', 'Compare it with the sign-ins and the risk of the user')}
${row(AL, 'Suspicious email forwarding activity', 'High', 'Look at inbox rules and forwarding')}
${row(AL, 'Email reported by user as malware or phish', 'Low', 'Decide whether it is one, then look for more copies')}
</tbody></table></div>
<div class="callout note"><b>Severity is not urgency.</b> The Informational alert in our story was the only one about 14 mailboxes, and three of them still held the phish.</div>
<p>With <b>Plan 2</b>, many of these alerts start an <b>automated investigation and response (AIR)</b>. It finds similar messages and proposes to delete them. By default it <b>waits for your approval</b> in the Action center.</p>
<details class="deep"><summary>Let it delete without approval</summary><div><ul class="dense">
<li>You can let it soft delete by itself for similar files, similar links, or several similar attributes. Go to <b>Settings &gt; Email &amp; collaboration &gt; MDO automation settings</b>. A group of more than 10,000 messages still waits.</li>
<li>In queries, such an action has the trigger Automation.</li></ul></div></details>` },
    { id: 'disrupt', title: 'When Defender steps in', covers: [0], html: `
<p class="lede">Automatic attack disruption stops an attacker without asking you, when Defender is almost certain. The purge goes after the message. Disruption goes after the attacker, who by then no longer needs the message.</p>
<div class="fig"><div class="bar"><b>Two kinds of automatic help</b></div><div class="scroll"><table class="t stk"><thead><tr><th></th><th>Zero-hour auto purge</th><th>Attack disruption</th></tr></thead><tbody>
${row(['', 'Zero-hour auto purge', 'Attack disruption'], 'It looks at', 'One message and its verdict', 'The whole incident: email, sign-ins, apps, and devices')}
${row(['', 'Zero-hour auto purge', 'Attack disruption'], 'It acts on', 'The email', 'The attacker\'s account, sessions, and app')}
${row(['', 'Zero-hour auto purge', 'Attack disruption'], 'Example', 'Moves 11 copies to quarantine', 'Disables an account that is used for payment fraud')}
${row(['', 'Zero-hour auto purge', 'Attack disruption'], 'What is left for you', 'Copies it missed, and people who selected the link', 'Check it, clean up, then turn the account on')}
</tbody></table></div><div class="cap">Lesson <a href="#obj-2-2b">2.2b</a> shows what attack disruption does on devices, and how to undo it.</div></div>
<div class="callout trap"><b>Exam trap</b> Attack disruption does not delete email. For email fraud and stolen sessions, its useful actions are to disable the user, revoke sessions, and act on a harmful app.</div>
<details class="deep"><summary>What it needs for email attacks</summary><div><ul class="dense">
<li>The mailboxes are in Exchange Online.</li>
<li>Mailbox auditing records at least these actions: MailItemsAccessed, UpdateInboxRules, MoveToDeletedItems, SoftDelete, and HardDelete.</li>
<li>The incident then has the tag <b>Attack Disruption</b>.</li></ul></div></details>` },
  ],
  data,
  traps: [
    '"Removed after delivery" does not mean that every copy was removed, or that nobody selected the link.',
    'ZAP leaves spam alone once it has been read. It removes phishing and malware, read or not.',
    'Soft delete: the user can get it back. Hard delete: only an administrator can.',
    'The Tenant Allow/Block List works on future mail and clicks. It does not empty a mailbox.',
    'Without the Search and Purge role, choose Propose remediation. A colleague approves it.',
    'Email has its own automation setting. The automation level of a device group does not touch it.',
    'Links for a phishing simulation belong in the advanced delivery policy, not in an allow entry.',
    'A password reset does not remove inbox rules or the access of an app.',
  ],
  cards: [
    ['What is zero-hour auto purge (ZAP)?', 'It goes back to delivered email and Teams messages, and removes those that turn out to be bad.'],
    ['How far back does ZAP look?', '48 hours after delivery.'],
    ['Which delivered messages does ZAP skip if they were read?', 'Spam. Phishing and malware are removed anyway.'],
    ['Which table shows what ZAP did?', 'EmailPostDeliveryEvents'],
    ['Which column shows where a message is now?', 'LatestDeliveryLocation in EmailEvents. DeliveryLocation is where it first landed.'],
    ['Which table shows who selected a link?', 'UrlClickEvents'],
    ['Which column connects the email tables?', 'NetworkMessageId'],
    ['Threat Explorer or Real-time detections: which one can delete mail?', 'Threat Explorer. It needs Defender for Office 365 Plan 2.'],
    ['How many days does Threat Explorer hold?', '30'],
    ['What does a soft delete do?', 'Moves the message to Recoverable Items\\Deletions. The user can still get it back.'],
    ['What does a hard delete do besides purging the message?', 'It removes the calendar entry of a meeting invitation.'],
    ['Which role is needed to move or delete mail in Threat Explorer?', 'Search and Purge.'],
    ['What is Propose remediation?', 'A request for a soft delete that another person approves in the Action center.'],
    ['How long does a block entry for a link last by default?', '30 days. You can choose up to 90 days, or never.'],
    ['What wins if an entry is both allowed and blocked?', 'The block.'],
    ['How do you let through mail that got a high confidence phishing verdict?', 'Report it through Submissions, which can add a temporary allow entry.'],
    ['Where do phishing simulation links go?', 'In the advanced delivery policy.'],
    ['By default, does automated investigation of email delete by itself?', 'No. It waits for approval until you change the MDO automation settings.'],
    ['What does the alert User restricted from sending email suggest?', 'A stolen account that sent bad mail. Clean it up, then remove it from Restricted entities.'],
    ['Which attack disruption actions help against email fraud?', 'Disable the user, revoke sessions, and act on a harmful app.'],
  ],
  quiz: [
    { q: 'An alert says that email with a malicious link was removed after delivery. The severity is Informational. What should you do first?', o: ['Close the alert, because the messages are gone', 'Check whether anyone selected the link before the removal', 'Raise the severity and isolate every recipient\'s device', 'Report the messages to Microsoft as clean'], a: 1, why: 'ZAP works after delivery, so there was a time when people could select the link. Closing it at once would miss a stolen account.' },
    { q: 'A phish is in 3,000 mailboxes. You must remove it, and users must be able to restore it in case you are wrong. What do you choose in Threat Explorer?', o: ['Hard delete', 'A block entry for the sender', 'Soft delete', 'Submit to Microsoft for review'], a: 2, why: 'After a soft delete the user and an administrator can recover the message. A block entry does not touch mail that has arrived.' },
    { q: 'Tom can open Threat Explorer but does not have the Search and Purge role. Tom finds a phish in 900 mailboxes. What is the quickest correct step?', o: ['Propose remediation', 'Ask each user to delete the message', 'Create a mail flow rule', 'Wait for zero-hour auto purge'], a: 0, why: 'Somebody with the role approves the proposal in the Action center. A mail flow rule works on mail in transit, and not in mailboxes.' },
    { q: 'You see the alert "Messages containing malicious entity not removed after delivery". What does it mean for you?', o: ['The messages wait for your approval in the Action center', 'The messages were blocked before delivery', 'Zero-hour auto purge will try again within 48 hours', 'You must remove the messages yourself'], a: 3, why: 'The automatic removal failed. Remove the messages in Threat Explorer, and then look for the reason.' },
    { q: 'What does this query show?', x: 'EmailEvents\n| where SenderFromDomain == "bad.example"\n| where LatestDeliveryLocation ==\n    "Inbox/folder"', o: ['Messages that first landed in an inbox', 'Messages that are still in an inbox', 'Messages that ZAP moved out of an inbox', 'Messages whose link was selected'], a: 1, why: 'The latest location is where the message is now. DeliveryLocation, without "Latest", is where it first landed.' },
    { q: 'A fake meeting invitation reached 60 people. The message and the calendar entry must both go. Which action does that?', o: ['Soft delete with the sender\'s copy', 'Move to Deleted Items', 'Hard delete', 'A block entry for the sender'], a: 2, why: 'A hard delete purges the message together with the calendar entry of the invitation.' },
    { q: 'Spam was delivered at 09:00. Lee read it at 09:10, and Kim did not. At 10:00 it is recognized as spam. The policy sends spam to Junk. What does zero-hour auto purge do?', o: ['Moves both copies', 'Moves neither copy', 'Moves only Lee\'s copy', 'Moves only Kim\'s copy'], a: 3, why: 'For spam it acts on unread messages only. If the verdict were phishing, it would act on both.' },
    { q: 'You removed a phish from all mailboxes. The attacker is expected to send it again from the same domain with the same link. What do you add?', o: ['An alert tuning rule', 'Block entries in the Tenant Allow/Block List', 'A second soft delete, on a schedule', 'An entry in the advanced delivery policy'], a: 1, why: 'Block entries for the domain and the link stop future mail and clicks. Advanced delivery lets simulations through.' },
    { q: 'Your company has Defender for Office 365 Plan 1. Which statement is true?', o: ['You have Real-time detections, and it cannot delete delivered mail', 'You have Threat Explorer, and it keeps 7 days', 'You have Threat Explorer, but only for administrators', 'You have neither, and must use a query'], a: 0, why: 'Plan 1 has Real-time detections. Threat Explorer, with its move and delete actions, comes with Plan 2.' },
    { q: 'Grace selected a phishing link and signed in on the fake page, with multifactor authentication. The email has been deleted. What now?', o: ['Nothing, because of the multifactor authentication', 'Run an antivirus scan on the laptop and close the incident', 'Treat the account as compromised and end its sessions', 'Add Grace to the advanced delivery policy'], a: 2, why: 'Such a page can pass the sign-in on to the real one and keep the session. The second factor does not protect a session that was stolen after it.' },
    { q: 'You want automated investigation to soft delete groups of messages with the same malicious file, without approval. Where do you set this?', o: ['In the automation level of the device group', 'In the MDO automation settings', 'In an analytics rule in Microsoft Sentinel', 'In the anti-phishing policy'], a: 1, why: 'Email has its own setting, under Settings, Email & collaboration. The device group level controls laptops and servers.' },
    { q: 'A mailbox has a rule that sends its mail to an outside address, right after a risky sign-in. In which order should you work?', o: ['Delete the rule, then watch the account for a week', 'Report the outside address to Microsoft, then delete the rule', 'Ask the user about the rule, then close the incident', 'Block the account, end its sessions, then remove the rule'], a: 3, why: 'While the attacker is still signed in, a deleted rule can be made again. Shut them out first.' },
    { q: 'Which two sources help you to find all copies of a phish whose sender address changes but whose link stays the same? (Choose two.)', o: ['EmailUrlInfo', 'IdentityLogonEvents', 'EmailEvents', 'DeviceRegistryEvents'], a: [0, 2], why: 'EmailUrlInfo finds the messages with the link. EmailEvents, joined on NetworkMessageId, adds the recipients and the location.' },
    { q: 'What does automatic attack disruption do in an email fraud attack?', o: ['It deletes all email from the attacker\'s domain', 'It disables the account that the attacker controls', 'It asks an analyst to approve each action', 'It moves the victim\'s mailbox to quarantine'], a: 1, why: 'It acts on what the attacker controls, such as accounts, sessions, and apps, without waiting. Removing email is the job of ZAP and of you.' },
  ],
};
