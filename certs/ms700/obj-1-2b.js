// Lesson 1.2b: what protects a Teams message at which moment (Defender for Office 365), and who gets into Teams at all
// (Conditional Access).
import { capolicy, msglife } from './fig-1-2b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const PROT = ['Protection', 'Looks at', 'Does', 'License', 'Set in'], ZAP = ['Where', 'Messages that ZAP can remove'], PLAN = ['Plan 1', 'Plan 2 adds'], TARGET = ['Target', 'Good for', 'Problem'], KIND = ['', 'Security defaults', 'Conditional Access', 'Based on risk'], DEV = ['Control', 'Rooms on Windows', 'Rooms on Android, phones, panels'], PRE = ['', 'Built-in protection', 'Standard and Strict presets'];

const data = {
  start: {
    problem: 'On Monday, somebody signs in to Teams with Farid\'s password and sends his team a link. The link looks harmless. An hour later it leads to a fake sign-in page. <b>Where could Contoso have stopped this?</b>',
    idea: 'Protection acts at a <b>moment</b>. Find out at which moment the damage happens, and you know which protection belongs there.',
    points: ['<b>At sign-in:</b> Conditional Access', '<b>When a message is sent or arrives:</b> the built-in protections', '<b>When it is opened, and later:</b> Defender for Office 365'],
    know: ['Say which protection acts when, and what it cannot do', 'Find out why a link, a file, or a message slipped through', 'Build a Conditional Access policy that locks out nobody by mistake', 'Explain why a rule for SharePoint stops people from opening Teams'],
  },
  safeex: {
    title: 'The new policy that made it worse', q: 'Marketing gets its own, stricter Safe Links policy. Since then, bad links in Teams open for Ines without any check. In email they are still blocked.',
    rows: [
      ['Email is protected, Teams is not. Both were fine last week.', ['Is the license missing?', 'Then email would fail too'], 'Look at what changed: the new policy.'],
      ['Before, nobody in Marketing had a policy of their own.', 'Then Built-in protection covered them, and it includes Teams. A custom policy wins over it.', 'Open the new policy and read its settings for Teams.'],
      ['The box for Teams is not ticked.', ['Give the policy a better priority?', 'It wins already. That is the problem'], 'Tick the Teams box, and allow up to 24 hours.'],
    ],
    end: 'when a protection disappears, ask which policy covers the person now. The winning policy counts, with every gap it has.',
  },
  askRewrite: {
    q: 'In Outlook, Ben sees long, rewritten addresses behind links. In Teams the same link looks normal. He asks whether Teams is unprotected. What is true?',
    o: [
      ['Links in Teams are rewritten later, by ZAP', false, 'ZAP does something else: it takes whole messages away. Must a link look different to be checked?'],
      ['Yes, Safe Links only works for email', false, 'There is a setting for Teams in each Safe Links policy. How can it work without changing the text?'],
      ['No, Teams checks the link when he opens it', true, 'The address stays as it is, and the check happens at that moment. So you cannot tell from the look of a link whether it is protected.'],
      ['Only links from guests are left alone', false, 'It makes no difference who sent it. When does the check take place?'],
    ],
  },
  askZap: {
    q: 'A supplier writes to Mona in a <b>one-to-one chat</b>. Three hours later, the message turns out to be phishing. Contoso has Defender Plan 1, and ZAP is on. What happens to the message?',
    o: [
      ['It stays, because an outsider sent it', true, 'In chats, ZAP only acts on internal messages. Safe Links can still block the link, and the built-in protection can still add a warning.'],
      ['It is removed for both of them', false, 'That is what happens to a message from a colleague. What is different about the supplier?'],
      ['It is removed for Mona only', false, 'In a chat, everybody has the same copy, so ZAP removes it for all or for nobody. Which messages in a chat does it cover?'],
      ['Mona gets a notice and can delete it', false, 'Users get no notice from ZAP. First ask whether it acts here at all.'],
    ],
  },
  fix: {
    title: 'Which change solves it?', items: [
      { q: 'A file in a channel is locked as malware, but a user could still download it.', o: ['Turn on ZAP for Teams', 'Set DisallowInfectedFileDownload', 'Block the file type'], a: 1, why: 'A locked file can still be downloaded by default. A SharePoint setting stops that. ZAP removes messages, not files.' },
      { q: 'Nobody should be able to send .iso files in chats.', o: ['Weaponizable file protection', 'Safe Attachments', 'A Safe Links policy'], a: 0, why: 'It blocks the message by file type. Safe Attachments looks for malware inside a file.' },
      { q: 'Safe Attachments should protect only the executives in Teams.', o: ['A policy for that group', 'A ZAP exclusion for the others', 'That is not possible'], a: 2, why: 'For SharePoint, OneDrive, and Teams it is one switch for the whole tenant. Policies for groups cover email.' },
      { q: 'Users read the warning page of Safe Links and continue to the bad site.', o: ['Do not let users continue in the policy', 'Turn off the warnings', 'Shorten the link in the message'], a: 0, why: 'Built-in protection lets people continue. The Standard and Strict presets do not, and a custom policy can forbid it.' },
      { q: 'You excluded the news robot from ZAP, but its messages are still removed.', o: ['Wait for 48 hours', 'Exclude the recipients instead', 'Use another quarantine policy'], a: 1, why: 'Exclusions count for the people who receive a message, not for the sender. All of them must be excluded.' },
      { q: 'A link was harmless when it was sent, and became bad at noon. Protect whoever opens it at 1 p.m.', o: ['A check when it is sent', 'A block list of file types', 'Safe Links'], a: 2, why: 'It checks at the moment of opening. A check at the start cannot know what happens later.' },
    ],
  },
  setup: '# files: one switch for SharePoint, OneDrive, and Teams\nConnect-ExchangeOnline\nSet-AtpPolicyForO365 -EnableATPForSPOTeamsODB $true\n\n# messages: remove them after delivery\nSet-TeamsProtectionPolicy -Identity "Teams Protection Policy" -ZapEnabled $true\n\n# nobody can download a file that was found to be infected\nConnect-SPOService -Url https://contoso-admin.sharepoint.com\nSet-SPOTenant -DisallowInfectedFileDownload $true\n\n# the two built-in protections\nConnect-MicrosoftTeams\nSet-CsTeamsMessagingConfiguration -Identity Global -FileTypeCheck "Enabled" -UrlReputationCheck "Enabled"',
  caex: {
    title: 'A rule for one app, and what it misses', q: 'Security wants MFA (multifactor authentication, a second proof) for Teams. Dan suggests a policy with the target <b>Microsoft Teams Services</b>. Is that enough?',
    rows: [
      ['Hugo opens Teams. He is asked for MFA.', 'It works. But where do the files of a channel lie? In SharePoint.', 'Try the same file without Teams.'],
      ['Hugo opens the SharePoint site in his browser. No MFA.', ['A second policy for SharePoint?', 'And a third for mail?', 'Three rules that drift apart'], 'Look for one target that covers all of them.'],
      ['There is an entry called <b>Office 365</b>.', 'It holds Teams, SharePoint, Exchange, and more as one group. One rule, the same everywhere.', 'Choose it, exclude the emergency account, and start in report-only.'],
    ],
    end: 'ask where else the same data can be opened. Then choose the target that covers all those doors.',
  },
  signin: {
    title: 'What happens when Ana opens Teams',
    rows: [
      ['1', 'She enters her password', 'Conditional Access starts only after this first step.'],
      ['2', 'All matching policies are collected', 'Those for Teams <b>and</b> those for Exchange and SharePoint, because Teams needs both. The order in the list does not matter.'],
      ['3', 'Does one of them say block?', 'Then it ends here. One block is stronger than everything else.', 'var(--bad)'],
      ['4', 'What is still missing?', 'She is asked for it, MFA first. Every matching policy must be satisfied.'],
      ['5', 'Teams opens', '', 'var(--ok)'],
      ['Later', 'She opens Planner, Stream, or Whiteboard in Teams', 'Only now are the policies for that app checked.'],
    ],
    end: 'Exchange and SharePoint are <b>early-bound</b>: checked before Teams opens. Planner, Stream, and Whiteboard are <b>late-bound</b>.',
  },
  askDep: {
    q: 'A new policy lets only compliant devices open <b>SharePoint</b>. Since then, people cannot open <b>Teams</b> at home on their own PC. Nobody changed a policy for Teams. Why?',
    o: [
      ['Teams policies need 24 hours to come back', false, 'Nothing was changed there. What does Teams need before it can open?'],
      ['The policy for SharePoint is first in the list', false, 'There is no order. All matching policies count. Why does this one match when somebody opens Teams?'],
      ['A compliant device is always needed for Teams', false, 'Last week it worked without one. Which part of Teams does the new policy cover?'],
      ['SharePoint must be satisfied before Teams opens', true, 'It is an early-bound dependency. Put the same rule on all of it with the target Office 365, so that nobody is surprised.'],
    ],
  },
  askRoom: {
    q: 'You switch on MFA for all users. The next morning, no meeting room is signed in. What is the best way out?',
    o: [
      ['Register the phone of a facility manager for each room', false, 'Then a room depends on one person, at every new sign-in. What does a room have that never changes?'],
      ['Exclude the rooms, and give them a rule of their own', true, 'Rooms on Windows do not support MFA. A known location together with a compliant device takes its place.'],
      ['Exclude the rooms, and leave it at that', false, 'They work again. But what protects an account now whose password many people know?'],
      ['Turn off MFA for everybody in the offices', false, 'That weakens the protection of all people because of a few devices. Can the rule be split?'],
    ],
  },
  create: 'Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess", "Policy.Read.All"\n\n$params = @{\n  displayName   = "Require MFA for Microsoft 365"\n  state         = "enabledForReportingButNotEnforced"\n  conditions    = @{\n    clientAppTypes = @("all")\n    applications   = @{ includeApplications = @("Office365") }\n    users          = @{ includeUsers = @("All"); excludeGroups = @("<id of the emergency group>") }\n  }\n  grantControls = @{ operator = "OR"; builtInControls = @("mfa") }\n}\nNew-MgIdentityConditionalAccessPolicy -BodyParameter $params',
  devices: 'Install-Module UcLobbyTeams; Install-Module EntraAuth\nConnect-MgGraph -Scopes "Policy.Read.All", "Directory.Read.All"\nTest-UcTeamsDevicesConditionalAccessPolicy -Detailed -ExportCSV -All',
  recall: { id: '12b', items: [
    ['Which protection acts at which moment of a Teams message?', ['In order:', 'Sent: weaponizable file protection blocks file types', 'Arrives: malicious URL protection warns', 'Opened: Safe Links and Safe Attachments', 'Later: ZAP removes the message']],
    ['Why can a new Safe Links policy take protection away?', 'It wins over Built-in protection. If its Teams box is not ticked, links in Teams are no longer checked for these users.'],
    ['Where does ZAP not work in Teams?', 'On messages from outsiders in chats and standard channels, and in private channels at all. In shared channels it covers both.'],
    ['Why can a rule for SharePoint stop people from opening Teams?', 'SharePoint and Exchange are early-bound. Their policies must be satisfied before Teams opens.'],
    ['How do you introduce a new Conditional Access policy safely?', ['Three habits:', 'Exclude the emergency accounts', 'Give rooms and phones a policy of their own', 'Start in report-only, read the sign-in logs, then switch on']],
  ] },
};

export default {
  id: '1-2b', minutes: 50, widgets: { capolicy, msglife },
  summary: 'Know which protection acts at which moment of a Teams message, repair the gaps, and build Conditional Access policies that stop the right sign-ins.',
  sections: [
    { id: 'moments', title: 'Four moments of a message', covers: [0], html: `
<p class="lede">A message is sent, arrives, is opened, and stays. A different protection guards each of these moments.</p>
<div data-w="msglife"></div>
<p>So no single one is enough. A check at the start cannot know what a link will do at noon.</p>
<div class="scroll"><table class="t stk">${head(PROT)}<tbody>
${row(PROT, '<b>Weaponizable file protection</b>', 'File type, such as exe, bat, iso, msi, docm', 'Blocks the whole message', 'Any Teams', 'Teams admin center')}
${row(PROT, '<b>Malicious URL protection</b>', 'Link in the message', 'Adds a warning, does <b>not</b> block', 'Any Teams', 'Teams admin center')}
${row(PROT, '<b>Safe Links</b>', 'Link, at the moment it is opened', 'Blocks the page', 'Plan 1 or 2', 'Defender')}
${row(PROT, '<b>Safe Attachments</b>', 'What a file does, in a sandbox (a sealed test machine)', 'Locks the file', 'Plan 1 or 2', 'Defender')}
${row(PROT, '<b>ZAP</b> (zero-hour auto purge)', 'The whole message, after it arrived', 'Removes it, into quarantine', 'Plan 1 or 2', 'Defender')}
</tbody></table></div>
<ul class="dense"><li><b>"Plan 1"</b> means Microsoft Defender for Office 365 Plan 1, an add-on or part of a larger plan.</li>
<li><b>Older material</b> places ZAP for Teams in Plan 2. It moved to Plan 1 in January 2026.</li></ul>` },
    { id: 'builtin', title: 'Built in with every Teams license', covers: [0], html: `
<p class="lede">Two protections are on by default. You find both under <b>Messaging &gt; Messaging settings &gt; Messaging safety</b>.</p>
<ul><li><b>Bad links:</b> the warning also covers links in QR codes. It can still appear up to 48 hours after delivery.</li>
<li><b>Risky files:</b> only the type counts, not the content. The message is blocked with everything in it.</li>
<li><b>Your own list of types:</b> 1 to 250 of them. From then on, Microsoft no longer updates the list for you.</li>
<li><b>Exception:</b> a chat with yourself is not checked for file types.</li></ul>
<div class="callout note"><b>With other companies</b> If one organization in the conversation has a protection on, it applies to everybody in it.</div>
<div class="callout trap"><b>A warning is not a block</b> When a task says that users must not reach the page, malicious URL protection is not the answer. Safe Links is.</div>
<details class="deep"><summary>What is new at the end of 2026</summary><div><ul class="dense">
<li>Protection against risky file types: since November 13, 2025. Your own list of types: since December 16, 2026.</li>
<li>Phishing detection with AI for the first chat with an outsider: since December 2, 2026.</li></ul></div></details>` },
    { id: 'defender', title: 'Defender for Office 365 in Teams', covers: [0], html: `
<p class="lede">Safe Links and Safe Attachments are known from email. In Teams they behave differently.</p>
<h3>Safe Links</h3>
<ul><li><b>Same address:</b> links in Teams are not rewritten. The check happens on desktop, web, and mobile.</li>
<li><b>Each policy has a box for Teams.</b> A change can take up to 24 hours.</li></ul>
<div class="scroll"><table class="t stk">${head(PRE)}<tbody>
${row(PRE, '<b>For whom</b>', 'Everybody without another policy', 'The people you assign them to')}
${row(PRE, '<b>Links in Teams</b>', 'Checked', 'Checked')}
${row(PRE, '<b>Can users continue to the page?</b>', 'Yes', '<b>No</b>')}
</tbody></table></div>
<div data-w="worked" data-d="safeex"></div>
<div data-w="ask" data-d="askRewrite"></div>
<h3>Safe Attachments</h3>
<ul><li><b>One switch</b> for SharePoint, OneDrive, and Teams together. Not for single users, and not for Teams alone.</li>
<li><b>In the background:</b> a file can be opened before the test is over, and not every file is tested.</li>
<li><b>A bad file is locked:</b> no opening, copying, moving, or sharing. <b>Downloading still works</b>, until you forbid it in SharePoint.</li></ul>
<h3>ZAP for Teams</h3>
<p>It removes a message for everybody, up to 48 hours after delivery, if it is malware or high confidence phishing.</p>
<table class="t">${head(ZAP)}<tbody>
${row(ZAP, 'Chats and standard channels', 'Internal messages only')}
${row(ZAP, '<b>Shared</b> channels', 'Internal <b>and external</b> messages')}
${row(ZAP, '<b>Private</b> channels', 'None')}
<tr><td>GCC, GCC High, and DoD clouds</td><td>None</td></tr>
</tbody></table>
<ul><li><b>Exclusions</b> count for recipients, not for the sender. A chat is only skipped if <b>all</b> recipients are excluded.</li>
<li><b>Quarantine:</b> only admins see these messages. Users get no notice.</li></ul>
<div data-w="ask" data-d="askZap"></div>` },
    { id: 'setup', title: 'Set it up, and repair it', covers: [0], html: `
<p class="lede">Go through the layers in the same order in every tenant. Then no gap stays open by accident.</p>
<ol><li><b>Files:</b> Defender portal &gt; Email &amp; collaboration &gt; Policies &amp; rules &gt; Threat policies &gt; Safe Attachments &gt; Global settings.</li>
<li><b>Links:</b> next to it, <b>Safe Links</b>. Open every custom policy, tick Teams, and do not let users continue to the original address.</li>
<li><b>Messages:</b> Settings &gt; Email &amp; collaboration &gt; <b>Microsoft Teams protection</b>, ZAP on.</li>
<li><b>Reports:</b> Settings &gt; Email &amp; collaboration &gt; <b>Teams user reported settings</b>.</li>
<li><b>Built-in:</b> Teams admin center &gt; Messaging &gt; Messaging settings &gt; Messaging safety.</li></ol>
<div data-w="pick" data-d="fix"></div>
<div class="callout trap"><b>Two switches for user reports</b> "Report a security concern" in the Teams messaging policy, <b>and</b> "Monitor reported items in Microsoft Teams" in Defender. In older tenants, the second one is off.</div>
<h3>Plan 1 or Plan 2?</h3>
<table class="t">${head(PLAN)}<tbody>
${row(PLAN, 'Safe Links, Safe Attachments, ZAP, quarantine', 'Remove a user from a chat')}
${row(PLAN, 'Tenant Allow/Block List, message details for investigators, user reports', 'Hunting through Teams messages, calls, meetings, and deepfake detections')}
</tbody></table>
<details class="deep"><summary>Roles, waiting times, and PowerShell</summary><div><ul class="dense">
<li><b>Defender settings:</b> Security Administrator. <b>Messaging safety and the report switch in Teams:</b> Teams Administrator. <b>Download of infected files:</b> SharePoint Administrator.</li>
<li><b>Waiting:</b> up to 30 minutes for most new Defender policies, up to 24 hours for Safe Links in Teams.</li>
<li><b>Reports</b> from a shared channel go to the company that owns the channel. They do not exist in US government clouds.</li>
<li><b>One</b> Teams protection policy exists per tenant. No command removes it.</li></ul>
<div data-w="pscode" data-d="setup"></div></div></details>` },
    { id: 'ca', title: 'Conditional Access: who gets in', covers: [1], html: `
<p class="lede">A Conditional Access policy is one sentence: <b>if</b> these people open this app in this situation, <b>then</b> block them or ask for something.</p>
<ul><li><b>Inside a policy,</b> all conditions must fit: the right user <b>and</b> app <b>and</b> place.</li>
<li><b>Several controls:</b> you decide between "require all" (the default) and "require one".</li>
<li><b>Several policies:</b> all that fit must be satisfied. One block wins. There is no order.</li>
<li><b>Exclude</b> is stronger than include.</li>
<li><b>All users</b> includes guests.</li></ul>
<div data-w="worked" data-d="caex"></div>
<div class="scroll"><table class="t stk">${head(TARGET)}<tbody>
${row(TARGET, '<b>Office 365</b>', 'The same rule for Teams, files, and mail. Best practice', 'Covers more than Teams')}
${row(TARGET, '<b>Microsoft Teams Services</b>', 'A rule for Teams only', 'Files and mail stay open when opened directly')}
${row(TARGET, '<b>Office 365 SharePoint Online</b>', 'Protecting files', 'Also stops people from opening Teams')}
</tbody></table></div>
<p>Now build five policies. Five terms you need:</p>
<ul class="dense"><li><b>Compliant device:</b> Intune manages it, and it meets the company's rules.</li>
<li><b>App protection policy:</b> Intune protects the data inside an app, also on a private phone.</li>
<li><b>Trusted location:</b> a network that you marked as your own.</li>
<li><b>Emergency account</b> ("break-glass"): an admin account for the day when nothing else works.</li>
<li><b>Report-only:</b> the policy writes into the sign-in logs what it would do, and does nothing.</li></ul>
<div data-w="capolicy"></div>` },
    { id: 'depend', title: 'Why Teams asks for more than Teams', covers: [1], html: `
<p class="lede">Teams is built on Exchange and SharePoint. So their rules also decide whether Teams opens.</p>
<div data-w="steps" data-d="signin"></div>
<div data-w="ask" data-d="askDep"></div>
<div class="callout note"><b>First place to look</b> "We are asked for MFA in Teams, but there is no Teams policy." Read the sign-in log, and check the policies for Exchange and SharePoint.</div>
<h3>Which license for which rule?</h3>
<div class="scroll"><table class="t stk">${head(KIND)}<tbody>
${row(KIND, '<b>License</b>', 'None', 'Entra ID P1', 'Entra ID P2')}
${row(KIND, '<b>Your own rules</b>', 'No', 'Yes', 'Yes, with the risk of a user or a sign-in')}
</tbody></table></div>
<h3>When somebody must be out at once</h3>
<p>Teams supports <b>continuous access evaluation</b>. An open session ends within minutes, not at the next sign-in, after one of these:</p>
<ul class="dense"><li>The account is disabled.</li><li>The password is reset.</li><li>An admin revokes the sessions.</li></ul>
<p>This works without any Conditional Access policy.</p>` },
    { id: 'special', title: 'Rooms, phones, guests, and rollout', covers: [1], html: `
<p class="lede">The accounts that break first are those without a person in front of them.</p>
<div data-w="ask" data-d="askRoom"></div>
<div class="scroll"><table class="t stk">${head(DEV)}<tbody>
${row(DEV, 'Compliant device', 'Yes', 'Yes')}
${row(DEV, 'Location, device filter', 'Yes', 'Yes')}
${row(DEV, '<b>MFA</b>', '<b>No</b>', 'Works, but do not enforce it: the sign-in is no longer seamless')}
${row(DEV, 'Block device code flow', 'Yes', '<b>No</b>, it breaks remote sign-in')}
${row(DEV, 'Authentication strength', 'No', 'No')}
${row(DEV, 'Hybrid joined device, approved app, app protection, terms of use', 'No', 'No')}
${row(DEV, 'Sign-in frequency and other session controls', 'No', '<b>No</b>, phones sign out at random')}
</tbody></table></div>
<h3>Phones of the staff, guests, and partners</h3>
<ul><li><b>Private phones:</b> use <b>Require app protection policy</b>. The older "Require approved client app" has been read-only since June 30, 2026.</li>
<li><b>Guests:</b> always require MFA. Leave them out of rules for compliant devices and for risk.</li>
<li><b>Shared channels:</b> the policy must target external users and Office 365 SharePoint Online.</li>
<li><b>MFA done at the partner</b> only counts if you trust it in the inbound settings for that company.</li></ul>
<h3>Bring a policy into service</h3>
<ol><li>Open <b>Entra ID &gt; Conditional Access &gt; Policies &gt; New policy</b>.</li>
<li><b>Users:</b> include all, exclude the emergency accounts and the rooms.</li>
<li><b>Target resources:</b> Office 365. Then the conditions, then <b>Grant</b>.</li>
<li>Set <b>Enable policy</b> to <b>Report-only</b>, and create it.</li>
<li>Read the sign-in logs for some days, then switch to <b>On</b>.</li></ol>
<ul class="dense"><li><b>What If</b> tests one sign-in on paper, before anybody signs in.</li>
<li><b>Roles:</b> Conditional Access Administrator creates, Security Reader views. Teams Administrator cannot create them.</li></ul>
<details class="deep"><summary>With PowerShell, and a check for rooms and phones</summary><div>
<div data-w="pscode" data-d="create"></div>
<p>This module tests whether your policies use something that Teams devices do not support:</p>
<div data-w="pscode" data-d="devices"></div>
<ul class="dense"><li>In a device filter for phones, "Equals" can fail. Use In, StartsWith, or Contains.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Malicious URL protection only warns. Safe Links blocks.',
    'Links in Teams are not rewritten. That happens in email.',
    'A custom Safe Links policy without the Teams box takes away the protection that the preset gave.',
    'Safe Attachments for Teams is one switch for the whole tenant. It cannot be set for some users.',
    'ZAP does not act on messages from outsiders in a chat, and never in a private channel.',
    'Excluding a sender from ZAP does nothing. Only recipients count.',
    'A Conditional Access policy for SharePoint also decides whether Teams opens.',
    'Conditional Access policies have no order. All that match apply, and one block wins.',
  ],
  cards: [
    ['Which protection blocks a Teams message because of its file type?', 'Weaponizable file protection, with any Teams license.'],
    ['What does malicious URL protection do with a bad link?', 'It adds a warning, up to 48 hours after delivery. It does not block.'],
    ['How many file types can your own list hold?', '1 to 250. Microsoft then stops updating the list for you.'],
    ['When does Safe Links check a link in Teams?', 'At the moment it is opened. The link is not rewritten.'],
    ['How long can a change to Safe Links for Teams take?', 'Up to 24 hours.'],
    ['Can users continue to a blocked page with Built-in protection?', 'Yes. With the Standard and Strict presets they cannot.'],
    ['Can Safe Attachments for Teams be limited to a group?', 'No. It is one switch for SharePoint, OneDrive, and Teams.'],
    ['What can users still do by default with a file locked by Safe Attachments?', 'Download it. DisallowInfectedFileDownload in SharePoint stops that.'],
    ['What does ZAP for Teams remove?', 'Messages found to be malware or high confidence phishing, up to 48 hours after delivery, for everybody.'],
    ['In which channels does ZAP cover external messages?', 'Only in shared channels.'],
    ['Where is ZAP for Teams not available?', 'In private channels, and in the GCC, GCC High, and DoD clouds.'],
    ['Who can see Teams messages in quarantine?', 'Only admins. Users get no notice.'],
    ['Which two switches does user reporting in Teams need?', 'Report a security concern in the messaging policy, and Monitor reported items in Microsoft Teams in Defender.'],
    ['What does Defender Plan 2 add for Teams?', 'Removing users from chats, and advanced hunting on messages, calls, meetings, and deepfake detections.'],
    ['Which least role changes Safe Links and ZAP?', 'Security Administrator.'],
    ['Which Conditional Access target is best practice for Teams?', 'Office 365. It gives Teams, SharePoint, and Exchange the same rule.'],
    ['Which services are early-bound to Teams?', 'Exchange and SharePoint. Their policies must be satisfied before Teams opens.'],
    ['Which services are late-bound to Teams?', 'Planner, Stream, and Whiteboard. They are checked when they are opened.'],
    ['Two Conditional Access policies match. Which one counts?', 'Both. If one of them blocks, the user is blocked.'],
    ['Which accounts do you always exclude from Conditional Access?', 'Emergency access ("break-glass") accounts.'],
    ['Report-only or What If?', 'Report-only logs what real sign-ins would meet. What If tests one sign-in on paper.'],
    ['What replaces MFA for Teams Rooms?', 'A known location together with a compliant device.'],
    ['What replaced Require approved client app?', 'Require app protection policy. The old control has been read-only since June 30, 2026.'],
    ['What does continuous access evaluation do in Teams?', 'It ends access within minutes after an account is disabled, a password is reset, or sessions are revoked.'],
    ['Which roles create and view Conditional Access policies?', 'Conditional Access Administrator creates. Security Reader views.'],
    ['Why should desk phones not get a sign-in frequency rule?', 'It is not supported, and the phones sign out at random.'],
  ],
  quiz: [
    { q: 'A company has Teams licenses without Defender for Office 365. A user opens a known malicious link in a chat, although a warning was shown. The company wants such pages to be blocked. What should you recommend?', o: ['Turn on malicious URL protection', 'License Defender Plan 1 and use Safe Links', 'Add the links to the list of file types', 'License Defender Plan 2 and use hunting'], a: 1, why: 'The built-in protection has done its job: it warns. Blocking at the moment of opening is Safe Links, and Plan 1 is enough for it.' },
    { q: 'After you create a custom Safe Links policy for the group Sales, links in Teams are no longer checked for its members. Email is still protected. What should you do?', o: ['Raise the priority of the new policy', 'Add the group to the Built-in protection', 'Turn on ZAP for Teams for the group', 'Turn on the Teams option in the new policy'], a: 3, why: 'The custom policy wins over Built-in protection, so its missing Teams option counts. A better priority changes nothing, because it already applies.' },
    { q: 'Safe Attachments locked an infected file in a channel, but a user was able to download it. How do you prevent this for infected files?', o: ['Run Set-SPOTenant -DisallowInfectedFileDownload $true', 'Run Set-TeamsProtectionPolicy with -ZapEnabled $true', 'Create a Safe Attachments policy for the team', 'Add the file extension to weaponizable file protection'], a: 0, why: 'By default, a locked file can still be downloaded, and only the SharePoint setting changes that. ZAP removes messages, and blocking the extension would also stop good files.' },
    { q: 'A company wants Safe Attachments to protect files in Teams, but only for its 20 executives. What should you tell them?', o: ['Create a policy for a group of the executives', 'Assign the Strict preset to the executives', 'It can only be set for the whole tenant', 'It needs Defender Plan 2 for each executive'], a: 2, why: 'For SharePoint, OneDrive, and Teams there is one global switch. Policies and presets for groups cover attachments in email.' },
    { q: 'ZAP for Teams is on. A colleague\'s account is stolen and sends phishing to four places. In which place does the message stay after ZAP has found it?', o: ['A group chat with six colleagues', 'A standard channel', 'A shared channel', 'A private channel'], a: 3, why: 'ZAP does not work in private channels. The message is internal, so it is removed from the chat and the standard channel, and shared channels are covered too.' },
    { q: 'A robot posts test messages into a group chat of the security team. ZAP removes them. You exclude the robot from ZAP, but nothing changes. What should you do?', o: ['Exclude all members of the chat', 'Exclude one member of the chat', 'Wait until 48 hours are over', 'Move the chat to a shared channel'], a: 0, why: 'Exclusions count for recipients, and a chat is skipped only if all of them are excluded. The sender does not matter, and shared channels are covered by ZAP too.' },
    { q: 'Users should be able to report a suspicious Teams message, and the security team wants to see the reports. "Report a security concern" is on in the messaging policy. The tenant is five years old, and no reports arrive. What should you check?', o: ['Whether Safe Links includes Teams', 'Whether Defender monitors Teams items', 'Whether ZAP for Teams is on', 'Whether all users have Defender Plan 2'], a: 1, why: 'It takes two switches, and in tenants that existed before, the one in Defender stays off until you turn it on. Reporting is part of Plan 1.' },
    { q: 'A Conditional Access policy requires a compliant device for SharePoint Online. Now users on private PCs can no longer open Teams. There is no policy for Teams. Why?', o: ['Teams checks SharePoint only when a user opens a file', 'Policies for SharePoint always include every app', 'Teams opens only after SharePoint is satisfied', 'Teams on private PCs always needs a compliant device'], a: 2, why: 'SharePoint is an early-bound dependency of Teams. Checking on opening is how late-bound services such as Planner work.' },
    { q: 'You want the same MFA rule for Teams, its files, and mail, with as few policies as possible. Which target should you choose?', o: ['Office 365', 'Microsoft Teams Services', 'Office 365 SharePoint Online', 'Office 365 Exchange Online'], a: 0, why: 'The Office 365 group covers all parts with one rule. A policy for Teams alone leaves files and mail open when somebody opens them directly.' },
    { q: 'Two policies match a sign-in. The first requires MFA. The second blocks access from outside trusted locations. The user is at home and completes MFA. What happens?', o: ['The user gets in, because MFA was completed', 'The user gets in, because the first policy wins', 'The user is asked for a compliant device', 'The user is blocked'], a: 3, why: 'All matching policies apply, and a block ends the sign-in. The order of policies has no meaning.' },
    { q: 'You are about to switch on MFA for all users in Office 365. Which two groups of accounts should you exclude? (Choose two.)', o: ['Emergency access accounts', 'Guests from partner companies', 'Accounts of Teams Rooms on Windows', 'Users who work in the head office', 'Users with the Teams Administrator role'], a: [0, 2], why: 'Emergency accounts must work when everything else fails, and rooms on Windows do not support MFA. Guests and admins are the accounts that need MFA most.' },
    { q: 'You plan a policy that blocks Microsoft 365 outside the company network. First you must learn which users it would affect during a normal week. No one may be interrupted. What should you do?', o: ['Test a user with the What If tool', 'Assign the policy to a small group', 'Create the policy in report-only mode', 'Turn on the security defaults first'], a: 2, why: 'Report-only checks real sign-ins and writes the result to the log. What If tests one made-up sign-in, and a small group would really be blocked.' },
    { q: 'Employees use Teams on private phones that the company does not manage. Company data must stay in apps that Intune protects. Which grant control should you use in a new policy?', o: ['Require approved client app', 'Require app protection policy', 'Require device to be marked as compliant', 'Require Microsoft Entra hybrid joined device'], a: 1, why: 'It protects the data in the app without managing the phone. Require approved client app did something similar, but has been read-only since June 30, 2026.' },
    { q: 'Read the policy. Desk phones in the shops sign out at random. Which line do you change for them?', x: 'Users      All users\nTarget     Office 365\nGrant      Require compliant device\nSession    Sign-in frequency: 12 hours\nState      On', o: ['Session', 'Target', 'Grant', 'State'], a: 0, why: 'Teams phones do not support sign-in frequency, so they sign out at random. A compliant device is supported on phones, and Office 365 is the recommended target.' },
    { q: 'MFA should be required for Teams only when Microsoft rates the sign-in as risky. Users have Microsoft 365 E3. What do you need?', o: ['Security defaults', 'Entra ID P1', 'Entra ID P2', 'Defender Plan 2'], a: 2, why: 'Conditions based on risk need P2. P1 is part of E3 and covers fixed conditions only, and security defaults have no rules of your own.' },
    { q: 'An employee is dismissed at 10:00, and you disable the account at once. The employee still has Teams open. What happens?', o: ['Teams stays open until the next sign-in', 'Teams loses access within minutes', 'Teams stays open for up to 24 hours', 'Teams closes only with a block policy'], a: 1, why: 'Teams supports continuous access evaluation, which reacts to disabled accounts within minutes. It needs no Conditional Access policy for this.' },
  ],
};
