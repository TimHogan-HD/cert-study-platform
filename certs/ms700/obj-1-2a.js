// Lesson 1.2a: which role, which license, and which portal a security feature of Teams needs, and the two kinds of alerts.
import { rolepicker, licpicker } from './fig-1-2a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const ROLE = ['Role', 'Opens', 'Does not open'], OWN = ['Control', 'Portal', 'Where in it'], OUT = ['Job', 'Least role'], LIC = ['Feature', 'E3 is enough', 'E5 class or an add-on'], ADD = ['Feature', 'E5 IP&amp;G', 'E5 Insider Risk', 'Purview Suite', 'Office 365 E5', 'Microsoft 365 E5'], TWO = ['', 'Teams admin center rules', 'Defender alert policies'], TRIG = ['The alert fires', 'License'], SEE = ['To do this', 'You need'];

const data = {
  start: {
    problem: 'Dan, from the help desk, needs to look at bad calls, so somebody made him Teams Administrator. It works. Six months later his password is stolen. <b>What can the thief change now, and what should Dan have had?</b>',
    idea: 'Every security feature has a role that may change it and a license that includes it. Choose the <b>smallest</b> one that covers the whole job.',
    points: ['<b>Too small</b> shows up at once: something does not work', '<b>Too big</b> stays hidden until it hurts or costs money'],
    know: ['Pick the least role for a job, in Teams and around it', 'Say whether E3 is enough, and what to add if not', 'Name the portal that owns a setting', 'Choose the right kind of alert, and explain why one stays silent'],
  },
  example: {
    title: 'The technician who wants everything', q: 'A technician looks after the desk phones in all 40 shops. He asks for the role Teams Administrator, "to be safe". This case is made up.',
    rows: [
      ['He restarts phones, updates them, and gives them their settings.', ['Teams Administrator can do all of that', 'But what else comes with it?'], 'List the tasks first, and forget the role he named.'],
      ['All three tasks are about devices. None is about a person or a call.', 'Then the role with "device" in its name should cover them. Is anything missing?', 'Compare the list with <b>Teams Device Administrator</b>.'],
      ['Later he also wants to see why calls from one shop sound bad.', ['Device Administrator shows no call data', 'Go back to Teams Administrator?', 'No, that would open every policy'], 'Add <b>Teams Communications Support Specialist</b>, only if he really looks up calls.'],
    ],
    end: 'write the tasks down, find the smallest role for each, and add a second small role before you take a large one.',
  },
  askSpec: {
    q: 'Dan is now a Teams Communications Support <b>Specialist</b>. He looks up Ben\'s bad call with Mona. What does he see about Mona?',
    o: [
      ['Everything, because she was in the same call', false, 'That would let him read about anyone who ever spoke to Ben. Which of the two support roles is made for that?'],
      ['Nothing, until Mona agrees to it', false, 'Nobody asks the participants. What does the role itself allow, for the person he searched for and for others?'],
      ['No details, only those of Ben, whom he searched for', true, 'The Specialist works with basic tools and one user at a time. If the fault is on Mona\'s side, he passes the case to an Engineer.'],
      ['Her chats, but not her call quality', false, 'No support role shows chats. This is about the quality of calls. Whose?'],
    ],
  },
  askUnit: {
    q: 'Omar should give phone numbers to the people of his region only. The numbers come from a Microsoft <b>Calling Plan</b>. You make him a Teams Administrator for that administrative unit. What happens?',
    o: [
      ['He can assign them, but only to his region', false, 'It would be neat. But a scoped admin does not get every task of the role. Which kind of number is on the short list?'],
      ['He cannot assign these numbers at all', true, 'With a scope, only Direct Routing numbers can be assigned. Calling Plan and Operator Connect numbers need a role for the whole tenant.'],
      ['He can assign them to everybody in the company', false, 'The scope does hold for users. Ask instead which tasks exist inside a scope.'],
      ['He needs one more license for each number', false, 'A license does not change what a scoped role may do. Where do these numbers come from?'],
    ],
  },
  askLic: {
    q: 'Contoso has Microsoft 365 E3. A DLP policy blocks card numbers in shared files. Farid adds the location for Teams chats to the policy. Card numbers in chats still get through. Why?',
    o: [
      ['The senders have no license for DLP in chats', true, 'The location is there to select, but the feature is not in E3. The file is protected by its place in SharePoint or OneDrive. The message is not.'],
      ['A policy can only have one location', false, 'One policy may cover several. What is different about a chat message and a file?'],
      ['Farid has the wrong role for the policy', false, 'He did edit it, so the role was right. What else must be there before a feature works for a user?'],
      ['The policy only checks messages from guests', false, 'It would be strange to watch guests only. Think about what E3 includes.'],
    ],
  },
  askAlert: {
    q: 'At 10:00 you create an alert policy in the Defender portal. At 11:00 the activity happens, and no alert comes. What do you do?',
    o: [
      ['Delete the policy and create it again', false, 'Then the waiting starts again from zero. How long may a new policy need?'],
      ['Ask for a higher role, because you see no alerts', false, 'You could create the policy. Before you look for a fault, ask whether there is one.'],
      ['Move the rule to the Teams admin center', false, 'That center has a fixed list of rules for other things. Think about time.'],
      ['Wait, and test it again tomorrow', true, 'A new or changed policy needs up to 24 hours before it can fire. An hour of silence proves nothing.'],
    ],
  },
  skus: 'Connect-MgGraph -Scopes Organization.Read.All\nGet-MgSubscribedSku | Select-Object SkuPartNumber, ConsumedUnits',
  assign: 'Connect-MgGraph -Scopes "RoleManagement.ReadWrite.Directory", "User.Read.All"\n\n$user = Get-MgUser -UserId "dan.whitlock@contoso.com"\n$role = Get-MgRoleManagementDirectoryRoleDefinition -Filter "displayName eq \'Teams Communications Support Specialist\'"\n\n# "/" is the whole tenant. "/administrativeUnits/<id>" is one unit\nNew-MgRoleManagementDirectoryRoleAssignment -PrincipalId $user.Id -RoleDefinitionId $role.Id -DirectoryScopeId "/"',
  newalert: 'Connect-IPPSSession\n\nNew-ProtectionAlert -Name "Content search deleted" -Category Others -NotifyUser noor.aziz@contoso.com -ThreatType Activity -Operation SearchRemoved -AggregationType None -Description "Tracks deleted content searches"',
  life: {
    title: 'From a new Defender policy to your inbox',
    rows: [
      ['Day 0', 'You create or change the policy', 'Nothing fires for up to <b>24 hours</b>.'],
      ['Up to 7 days', 'Only for "unusual activity": the policy learns what is normal', 'No alerts at all in this time. A fixed threshold needs no learning.'],
      ['Event', 'Somebody does what the policy watches', 'It is checked against the trigger: every time, a threshold, or unusual.'],
      ['Repeats', 'The same thing happens again at once', 'It joins the open alert if it comes within <b>1 minute</b> (E5, Plan 2, or an E5 add-on) or <b>15 minutes</b> (E1, E3, Plan 1).'],
      ['Alert', 'It shows on the Alerts page and goes out by email', 'Up to the daily limit that you set.'],
    ],
    end: 'So an alert that stays silent is often young, still learning, or already counted in an older one.',
  },
  which: {
    title: 'Rule or alert policy?', buckets: ['Teams admin center rule', 'Defender alert policy'], items: [
      ['A phone at the reception goes offline', 'Teams admin center rule', 'Defender knows nothing about the health of devices.'],
      ['Audio gets bad in a meeting that is still running', 'Teams admin center rule', 'Live meeting quality is one of the rules there.'],
      ['Staff talk to an unknown outside domain far more than usual', 'Teams admin center rule', 'The rule for external domain anomalies does this. It is off by default.'],
      ['A new app was submitted for approval', 'Teams admin center rule', 'App submissions have their own rule there.'],
      ['Somebody opened a malicious link from a chat', 'Defender alert policy', 'The two Safe Links alerts also cover Teams chats.'],
      ['A user reported a message as a security risk', 'Defender alert policy', 'A built-in alert policy with the severity Low.'],
      ['Someone deleted a content search', 'Defender alert policy', 'It is an audited activity, so you can write your own policy for it.'],
      ['A file with malware was found', 'Defender alert policy', 'Malware belongs to the category Threat management.'],
    ],
  },
  recall: { id: '12a', items: [
    ['Why is it wrong to give a role that is a bit too big?', 'It works, so nobody notices. Whoever gets into that account gets everything the role opens.'],
    ['How do the two support roles differ?', 'The Specialist sees the one user they search for. The Engineer sees every participant of the call. Neither changes anything.'],
    ['How do you decide whether E3 is enough?', ['Ask what the feature does:', 'Fixed rules for files, places, and sign-ins: E3', 'Reads messages, judges people, or decides by itself: E5 class']],
    ['Who needs the license for a security feature?', 'Everybody who benefits from it, also when one switch covers the whole tenant.'],
    ['When do you use a rule in the Teams admin center, and when a Defender alert policy?', 'A rule for operations: devices, live meeting quality, odd outside domains. A policy for security: audited activity, malware, bad links, reports.'],
  ] },
};

export default {
  id: '1-2a', minutes: 45, widgets: { rolepicker, licpicker },
  summary: 'Choose the least role and the smallest license for a security job in Teams, and know which portal and which kind of alert it belongs to.',
  sections: [
    { id: 'roles', title: 'Seven Teams roles', covers: [2], html: `
<p class="lede">An admin role opens a part of the Teams admin center, and the PowerShell commands that belong to it. Read the list from large to small.</p>
<div class="scroll"><table class="t stk">${head(ROLE)}<tbody>
${row(ROLE, '<b>Teams Administrator</b>', 'All of it: messaging, teams, apps, devices, org-wide and external access settings. Also Microsoft 365 groups', 'Anything outside Teams: user accounts, licenses, partner access in Microsoft Entra')}
${row(ROLE, '<b>Teams Communications Administrator</b>', 'Meetings <b>and</b> calling: policies, conference bridges, numbers. Full call quality data, and uploads of building data', 'Messaging policies, teams, org-wide settings')}
${row(ROLE, '<b>Teams Telephony Administrator</b>', 'Calling only: policies, numbers, voice apps, PSTN usage reports, support tickets', 'Meetings')}
${row(ROLE, '<b>Teams Communications Support Engineer</b>', 'Call details of <b>every</b> participant', 'Changing any setting')}
${row(ROLE, '<b>Teams Communications Support Specialist</b>', 'Call details of the <b>one</b> user you search for', 'Other participants')}
${row(ROLE, '<b>Teams Device Administrator</b>', 'Devices: settings profiles, updates, health, restart', 'Call quality data')}
${row(ROLE, '<b>Teams Reader</b>', 'Most of the admin center, read only', 'Teams, users\' meetings and calls, alert rules, frontline deployment, collaboration insights')}
</tbody></table></div>
<p>Four words in a task tell you most of it:</p>
<ul><li><b>Messaging, teams, guests, org-wide settings:</b> only Teams Administrator.</li>
<li><b>Meetings:</b> Communications Administrator.</li>
<li><b>Only numbers and calling:</b> Telephony Administrator.</li>
<li><b>Look, but do not change:</b> a support role for calls, the Reader for settings.</li></ul>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askSpec"></div>
<div class="callout trap"><b>Old answers may be too large</b> Older material lists five Teams roles. Teams Reader and Teams Telephony Administrator came later.</div>` },
    { id: 'around', title: 'Roles outside Teams', covers: [2], html: `
<p class="lede">Much of Teams security does not live in Teams. Find the portal first, and the role follows from it.</p>
<div class="scroll"><table class="t stk">${head(OWN)}<tbody>
${row(OWN, 'Warnings about bad links, blocked file types', '<b>Teams admin center</b>', 'Messaging &gt; Messaging settings &gt; Messaging safety')}
${row(OWN, 'Rules for devices and meeting quality', '<b>Teams admin center</b>', 'Notifications &amp; alerts &gt; Rules')}
${row(OWN, 'Safe Links, Safe Attachments', '<b>Defender</b>', 'Email &amp; collaboration &gt; Policies &amp; rules &gt; Threat policies')}
${row(OWN, 'Removing bad messages later (ZAP)', '<b>Defender</b>', 'Settings &gt; Email &amp; collaboration &gt; Microsoft Teams protection')}
${row(OWN, 'Alert policies', '<b>Defender</b>', 'Email &amp; collaboration &gt; Policies &amp; rules &gt; Alert policy')}
${row(OWN, 'Retention, labels, DLP, barriers, communication compliance, insider risk', '<b>Purview</b>', 'One solution each')}
${row(OWN, 'Conditional Access', '<b>Microsoft Entra</b>', 'Entra ID &gt; Conditional Access &gt; Policies')}
${row(OWN, 'Assigning the roles themselves', '<b>Microsoft Entra</b>', 'Entra ID &gt; Roles &amp; admins, or Roles in the Microsoft 365 admin center')}
</tbody></table></div>
<p>DLP is data loss prevention: rules that stop card numbers and the like. These jobs are for roles without "Teams" in the name:</p>
<table class="t">${head(OUT)}<tbody>
${row(OUT, 'Edit Safe Links and other threat policies', '<b>Security Administrator</b>')}
${row(OUT, 'Change partner access for shared channels (B2B direct connect)', '<b>Security Administrator</b>')}
${row(OUT, 'Create retention, DLP, or label policies', '<b>Compliance Administrator</b>')}
${row(OUT, 'Create a Conditional Access policy', '<b>Conditional Access Administrator</b>')}
${row(OUT, 'Create a resource account', 'A Teams voice role <b>plus User Administrator</b>')}
</tbody></table>
<div class="callout note"><b>Resource account</b> An account that belongs to a service, such as the menu that answers a phone number. Even Teams Administrator needs User Administrator to create one.</div>
<div data-w="rolepicker"></div>` },
    { id: 'assign', title: 'Assigning a role, and only for a region', covers: [2], html: `
<p class="lede">A role can also be cut down to a part of the company. That part is called an administrative unit.</p>
<ol><li>In the Microsoft Entra admin center, open <b>Entra ID &gt; Roles &amp; admins</b> and the role.</li>
<li>Choose <b>Add assignments</b>, then a user or a group. The group must be made for roles (role-assignable).</li>
<li>For a region: open the <b>administrative unit &gt; Roles and administrators</b>, and assign it there.</li></ol>
<ul><li><b>Who may:</b> Global Administrator or Privileged Role Administrator. For Teams roles on a unit, Microsoft names the Global Administrator.</li>
<li><b>License for units:</b> Entra ID P1 or P2 for each admin with a scope.</li>
<li><b>License for voice work:</b> the admin account itself needs a Teams license.</li></ul>
<h3>What a scoped admin can do</h3>
<div class="scroll"><table class="t">${head(['Yes, for the people of the unit', 'No, whatever the role'])}<tbody>
<tr><td>Assign policies</td><td>Teams and channels, apps, policy packages</td></tr>
<tr><td>Assign Direct Routing numbers</td><td>Calling Plan and Operator Connect numbers</td></tr>
<tr><td>Look into calls and meetings</td><td>Guest access, external access, tenant settings</td></tr>
<tr><td>Manage their devices</td><td>Auto attendants, call queues, resource accounts, emergency addresses</td></tr>
</tbody></table></div>
<p>The rule behind it: a setting that belongs to the whole tenant cannot be cut into regions.</p>
<div data-w="ask" data-d="askUnit"></div>
<details class="deep"><summary>With PowerShell, and with two units</summary><div>
<div data-w="pscode" data-d="assign"></div>
<ul class="dense"><li>An admin with two units works in one at a time in the admin center. In PowerShell, all units count at once.</li></ul></div></details>` },
    { id: 'licenses', title: 'Which license does it need?', covers: [0], html: `
<p class="lede">Before anybody configures a feature comes the question "Can we do this with E3?" You can work out most answers.</p>
<ul><li><b>E3 follows fixed rules</b> for files, places, and sign-ins.</li>
<li><b>E5 reads, judges, and decides:</b> the text of messages, the behavior of people, the risk of a sign-in.</li></ul>
<div class="scroll"><table class="t stk">${head(LIC)}<tbody>
${row(LIC, '<b>Retention</b> of chats and channels', 'Yes. Even Business Basic, F1, F3, or Office 365 E1', 'Adaptive scopes, which find their members by themselves')}
${row(LIC, '<b>DLP</b>', 'Files and mail. Also Business Premium', 'The <b>text</b> of chats and channel messages')}
${row(LIC, '<b>Sensitivity labels</b>', 'Set by hand on files and mail. On teams: with Entra ID P1', 'Set automatically, or on meeting invites. To force meeting settings, <b>also Teams Premium</b>')}
${row(LIC, '<b>Conditional Access</b>', 'Entra ID P1. Also in Business Premium', 'Rules based on risk: Entra ID P2')}
${row(LIC, '<b>Defender for Office 365</b>', 'Plan 1, in E3 since July 1, 2026. Also Business Premium', 'Plan 2: hunting, removing users from chats')}
${row(LIC, '<b>Audit</b>', 'Standard, in every plan', 'Premium: 1 year. 10 years is one more add-on')}
${row(LIC, '<b>eDiscovery</b>', 'Standard', 'Premium')}
${row(LIC, '<b>Behavior</b>', 'Nothing', 'Communication compliance, insider risk management, information barriers')}
</tbody></table></div>
<div class="callout trap"><b>Two traps in one table</b> "E3 has DLP" is true for files and false for chat text. And "E3 has no Safe Links" was true until July 2026.</div>
<div data-w="ask" data-d="askLic"></div>
<h3>What needs no plan at all</h3>
<ul><li><b>Security defaults:</b> basic MFA (multifactor authentication, a second proof at sign-in) for every tenant.</li>
<li><b>Built-in message safety:</b> warnings about bad links, and blocked file types, with any Teams license.</li></ul>
<div data-w="licpicker"></div>` },
    { id: 'addons', title: 'Add-ons, and who needs them', covers: [0], html: `
<p class="lede">You rarely need a whole E5. Add-ons for E3 bring one group of features each.</p>
<div class="scroll"><table class="t stk">${head(ADD)}<tbody>
${row(ADD, 'DLP for chat text', '<b>Yes</b>', 'No', '<b>Yes</b>', 'Sources disagree', '<b>Yes</b>')}
${row(ADD, 'Adaptive scopes', '<b>Yes</b>', 'No', '<b>Yes</b>', '<b>Yes</b>', '<b>Yes</b>')}
${row(ADD, 'Labels set automatically', '<b>Yes</b>', 'No', '<b>Yes</b>', '<b>Yes</b>', '<b>Yes</b>')}
${row(ADD, 'Communication compliance', 'No', '<b>Yes</b>', '<b>Yes</b>', '<b>Yes</b>', '<b>Yes</b>')}
${row(ADD, 'Insider risk management', 'No', '<b>Yes</b>', '<b>Yes</b>', '<b>No</b>', '<b>Yes</b>')}
${row(ADD, 'Audit (Premium)', 'No', 'No', '<b>Yes</b>', '<b>Yes</b>', '<b>Yes</b>')}
</tbody></table></div>
<ul class="dense"><li><b>E5 IP&amp;G</b> is short for E5 Information Protection &amp; Governance.</li>
<li><b>Purview Suite</b> is the new name of E5 Compliance.</li>
<li><b>E5 eDiscovery &amp; Audit</b> brings Audit (Premium) and the premium eDiscovery.</li></ul>
<div class="callout trap"><b>Not all E5 are equal</b> Office 365 E5 has communication compliance, but not insider risk management. Microsoft 365 E5 has both.</div>
<h3>Who must have the license?</h3>
<ul><li><b>Everybody who benefits,</b> even if one switch covers the whole tenant. One license for the admin is never enough.</li>
<li><b>Retention for a team:</b> its owners and members.</li>
<li><b>Information barriers:</b> the users in the segments of the policy.</li>
<li><b>Conditional Access that ran out:</b> policies stay active. You can view and delete them, but no longer edit them.</li></ul>
<details class="deep"><summary>See what you own, and what changed in 2026</summary><div>
<div data-w="pscode" data-d="skus"></div>
<ul class="dense"><li>In the portal: <b>Microsoft 365 admin center &gt; Billing &gt; Licenses</b>. Teams Administrator cannot assign licenses. User Administrator can.</li>
<li><b>January 2026:</b> ZAP for Teams and its quarantine moved from Defender Plan 2 to Plan 1.</li>
<li><b>February 2026:</b> reporting messages in Teams moved to Plan 1.</li>
<li><b>July 1, 2026:</b> Defender Plan 1 became part of Office 365 E3 and Microsoft 365 E3. One of Microsoft's plan tables still says no.</li></ul></div></details>` },
    { id: 'alerts', title: 'Two kinds of alerts', covers: [1], html: `
<p class="lede">Teams has two alert systems that know nothing of each other. One watches how well Teams runs, the other whether somebody does harm.</p>
<div class="scroll"><table class="t stk">${head(TWO)}<tbody>
${row(TWO, '<b>Watches</b>', 'Device state, live meeting audio, video and sharing, app submissions, odd outside domains', 'Audited activity, malware, bad links, reports from users')}
${row(TWO, '<b>Your own?</b>', 'No. You set up the rules on the list', 'Yes')}
${row(TWO, '<b>Tells you by</b>', 'A Teams channel or a webhook', 'Email and the Alerts page')}
${row(TWO, '<b>Role</b>', 'Teams Administrator', 'Manage Alerts or Organization Configuration')}
${row(TWO, '<b>License</b>', 'Live meeting quality: Teams Premium or Teams Rooms Pro for the watched attendee', 'Thresholds and unusual activity: E5 class')}
</tbody></table></div>
<div data-w="sorter" data-d="which"></div>
<h3>When does a Defender policy fire?</h3>
<table class="t">${head(TRIG)}<tbody>
${row(TRIG, '<b>Every time</b> it happens', 'E1 or E3 is enough')}
${row(TRIG, 'From a <b>threshold</b>, such as 50 times in an hour', 'E5, or E1 and E3 with Defender Plan 2, Purview Suite, or eDiscovery &amp; Audit')}
${row(TRIG, 'When it is <b>unusual</b>', 'The same')}
</tbody></table>
<div data-w="steps" data-d="life"></div>
<div data-w="ask" data-d="askAlert"></div>` },
    { id: 'alertset', title: 'Set up an alert, and see it', covers: [1], html: `
<p class="lede">Look first whether a built-in policy already does the job. Many do.</p>
<ul><li><b>Built-in policies</b> (type System) are on. You can turn them off, change who gets the email, and set the daily limit. Nothing else.</li>
<li><b>Other conditions?</b> Then create your own policy.</li>
<li><b>For Teams:</b> message or call reported as a security risk, and as not a security risk.</li>
<li><b>From Safe Links, also for chats:</b> "A potentially malicious URL click was detected", which looks back 48 hours, and "A user clicked through to a potentially malicious URL".</li></ul>
<h3>Create your own</h3>
<ol><li><b>Defender portal &gt; Email &amp; collaboration &gt; Policies &amp; rules &gt; Alert policy &gt; New alert policy.</b></li>
<li>Set the name, the severity, and the category.</li>
<li>Choose the activity and its conditions, then when it fires.</li>
<li>Add recipients and a daily limit, and turn it on.</li></ol>
<div data-w="pscode" data-d="newalert"></div>
<p>With <code>-AggregationType None</code> it fires every time. That is why an E3 tenant can create it.</p>
<h3>Who sees which alert?</h3>
<table class="t">${head(SEE)}<tbody>
${row(SEE, 'View alert policies', 'View-Only Manage Alerts')}
${row(SEE, 'See alerts of the category Threat management', 'Security Administrator or Security Reader. <b>Not</b> Compliance Administrator')}
${row(SEE, 'See DLP alerts', 'Compliance Administrator, Security Administrator, Security Reader, or a DLP or Information Protection role')}
</tbody></table>
<div class="callout trap"><b>Not a broken policy</b> A Compliance Administrator who sees no phishing alerts has the wrong role for them. The alert is there.</div>
<details class="deep"><summary>Rules in the Teams admin center, categories, and severity</summary><div><ul class="dense">
<li><b>Path:</b> Notifications &amp; alerts &gt; Rules, the rule, then scope, threshold, and channel or webhook. Set Status to on, and save.</li>
<li><b>External domain anomalies</b> is off by default. It posts to a Teams channel.</li>
<li><b>Clouds:</b> these rules exist only in the commercial cloud and in GCC.</li>
<li><b>Categories in Defender:</b> Data loss prevention, Information governance, Mail flow, Permissions, Threat management, Others.</li>
<li><b>Severity:</b> Low, Medium, High, Informational.</li>
<li><b>Links in channels</b> raise alerts too, but some details of the message can be missing.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The Support Specialist sees less than the Support Engineer, although the name sounds more senior.',
    'Teams Administrator alone cannot create a resource account. It also takes User Administrator.',
    'Teams Device Administrator sees no call quality data.',
    'Safe Links, retention, and Conditional Access are not opened by any Teams role.',
    'E3 protects files in Teams with DLP, but not the text of chats.',
    'Teams Premium alone gives no meeting labels. E5-class labels are needed too.',
    'Office 365 E5 does not include insider risk management.',
    'A new Defender alert policy can stay silent for 24 hours, and an unusual activity policy for 7 days.',
  ],
  cards: [
    ['Which Teams role creates messaging policies?', 'Only Teams Administrator.'],
    ['Which Teams role handles meetings and calling, but not messaging?', 'Teams Communications Administrator.'],
    ['Which role handles phone numbers and calling, but no meetings?', 'Teams Telephony Administrator.'],
    ['Support Specialist or Support Engineer: who sees all participants of a call?', 'The Engineer. The Specialist sees only the user searched for.'],
    ['Which least role uploads building data to the Call Quality Dashboard?', 'Teams Communications Administrator.'],
    ['Which two roles create a resource account?', 'A Teams voice role (Teams, Communications, or Telephony Administrator) plus User Administrator.'],
    ['What can Teams Reader not see?', 'Teams, users\' meetings and calls, alert rules, frontline deployment, and collaboration insights.'],
    ['Which least role edits Safe Links?', 'Security Administrator.'],
    ['Which least role creates Conditional Access policies?', 'Conditional Access Administrator.'],
    ['Which least role creates retention, DLP, and label policies?', 'Compliance Administrator.'],
    ['What is an administrative unit?', 'A part of the company that you can limit an admin role to. The admin needs Entra ID P1 or P2.'],
    ['Which phone numbers can a scoped Teams admin assign?', 'Only Direct Routing numbers.'],
    ['Does E3 include DLP for Teams?', 'For files yes, for the text of chats and channel messages no.'],
    ['What does a label need to enforce Teams meeting settings?', 'E5-class labels plus Teams Premium.'],
    ['Which license does risk-based Conditional Access need?', 'Entra ID P2. Without risk, P1 is enough.'],
    ['Which E5 lacks insider risk management?', 'Office 365 E5. It does have communication compliance.'],
    ['Since when is Defender for Office 365 Plan 1 in E3?', 'July 1, 2026.'],
    ['Who needs a license for a Purview feature?', 'Every user who benefits from it.'],
    ['What happens to Conditional Access policies when the license runs out?', 'They stay active. You can view and delete them, but not edit them.'],
    ['Which alerts belong to the Teams admin center?', 'Device state, live meeting quality, app submissions, and external domain anomalies.'],
    ['How long can a new Defender alert policy take to work?', 'Up to 24 hours. Unusual activity learns for up to 7 days.'],
    ['What can you change in a built-in alert policy?', 'On or off, the recipients, and the daily limit. Not the conditions.'],
    ['Which alert triggers does E3 alone support?', 'Only an alert for every event.'],
    ['Who cannot see Threat management alerts?', 'Compliance Administrator. Security Administrator and Security Reader can.'],
  ],
  quiz: [
    { q: 'A help desk employee must check why single users had bad calls. They must not see details about the other people in those calls. Which role should you assign?', o: ['Teams Communications Support Engineer', 'Teams Communications Administrator', 'Teams Communications Support Specialist', 'Teams Device Administrator'], a: 2, why: 'The Specialist sees only the user they search for. The Engineer is the tempting answer, but it shows every participant.' },
    { q: 'A contractor manages phone numbers and calling policies for Fabrikam. The contractor must not be able to change meeting policies. Which role gives the least access?', o: ['Teams Telephony Administrator', 'Teams Communications Administrator', 'Teams Administrator', 'User Administrator'], a: 0, why: 'Telephony covers calling only. The Communications Administrator can do the job too, but it also opens meetings.' },
    { q: 'You ask a colleague with the role Teams Administrator to create a resource account for a new auto attendant. It fails for lack of permission. What should you do?', o: ['Assign Teams Telephony Administrator as well', 'Assign User Administrator as well', 'Assign a Teams Premium license to them', 'Limit the role to an administrative unit'], a: 1, why: 'A resource account is also a user account, which no Teams role may create. Telephony adds nothing that Teams Administrator lacks, and a scoped admin cannot create resource accounts at all.' },
    { q: 'An employee must turn on guest access and create messaging policies. Which role should you assign?', o: ['Teams Communications Administrator', 'Security Administrator', 'Compliance Administrator', 'Teams Administrator'], a: 3, why: 'Messaging and org-wide settings belong to Teams Administrator only. The Communications Administrator covers meetings and calling.' },
    { q: 'A manager for the northern region should assign messaging policies, but only to users in that region. What should you do?', o: ['Assign Teams Administrator for an administrative unit', 'Assign Teams Communications Administrator for the tenant', 'Create a role-assignable group with all users of that region', 'Assign Teams Reader, scoped to an administrative unit'], a: 0, why: 'A scoped Teams Administrator can assign policies to the users of the unit. The group would give its members a role, not limit one, and the Communications Administrator has no messaging policies.' },
    { q: 'Which two roles together let an employee create retention policies and Conditional Access policies with the least access? (Choose two.)', o: ['Teams Administrator', 'Compliance Administrator', 'Global Administrator', 'Security Administrator', 'Conditional Access Administrator'], a: [1, 4], why: 'Each covers exactly one of the jobs. The Security Administrator could create Conditional Access policies, but also opens Defender. The Global Administrator opens everything.' },
    { q: 'A company with Microsoft 365 E3 must stop passport numbers in the text of Teams chats. What should you do first?', o: ['Add the Teams location to the DLP policy that exists', 'Add a Teams Premium license for everyone who uses chats', 'Add E5 Information Protection & Governance for the users', 'Add Entra ID P2 for the compliance administrators'], a: 2, why: 'DLP for messages is not in E3, and everyone who benefits needs the license. The location can be selected without it, but it does not protect unlicensed users.' },
    { q: 'Organizers should apply a label that forces the lobby and a watermark in Teams meetings. The company has Microsoft 365 E3. What does it need?', o: ['Teams Premium only', 'Purview Suite only', 'Entra ID P2 together with Teams Premium', 'Purview Suite and Teams Premium'], a: 3, why: 'The label feature is E5 class, and Teams Premium supplies the meeting settings that it enforces. Teams Premium alone is the usual mistake.' },
    { q: 'A company uses Office 365 E5. It wants policies that detect employees who copy data before they leave. What should you recommend?', o: ['Use the communication compliance they already have', 'Add E5 Insider Risk Management for the users', 'Use the insider risk policies of their plan', 'Add Defender for Office 365 Plan 2'], a: 1, why: 'Insider risk management is not part of Office 365 E5. Communication compliance is, but it reviews messages and not what people do with files.' },
    { q: 'Users should be asked for MFA in Teams only when the risk of the sign-in is high. The company has Microsoft 365 E3. What is missing?', o: ['Entra ID P2', 'Entra ID P1', 'Teams Premium', 'Purview Suite'], a: 0, why: 'E3 includes P1, which is enough for Conditional Access without risk. Sign-in and user risk need P2.' },
    { q: 'The phones at the reception of a hotel often go offline, and nobody notices. You want a message in a Teams channel when it happens. What should you configure?', o: ['An alert policy in the Defender portal', 'A communication compliance policy', 'The device state rule in the Teams admin center', 'A Conditional Access policy for the devices'], a: 2, why: 'Device state is one of the rules under Notifications & alerts, and it can post to a channel. Defender alert policies have no signal for the health of devices.' },
    { q: 'A company has Microsoft 365 E3 without add-ons. An administrator wants an alert only when more than 50 files are shared outside within an hour, but cannot select a threshold. Why?', o: ['The administrator lacks the role Manage Alerts', 'Thresholds need an E5-class license', 'The policy must first learn for 7 days', 'Thresholds only exist in built-in policies'], a: 1, why: 'E3 alone can only alert on every event. The learning time belongs to unusual activity, and the administrator could open the page, so the role is right.' },
    { q: 'A user with the role Compliance Administrator sees DLP alerts, but no alerts about phishing. The security team sees both. What should you do?', o: ['Turn on the built-in phishing alert policies', 'Wait 24 hours for the alert policy to start', 'Create an alert policy with this user as recipient', 'Assign the role Security Reader to the user'], a: 3, why: 'Alerts of the category Threat management are hidden from Compliance Administrator. The security team sees them, so the policy works. A notification would not open the alerts themselves.' },
    { q: 'Read the notes. Why was there no alert on Tuesday?', x: 'Policy    Unusual file sharing\nTrigger   Volume becomes unusual\nCreated   Friday, 09:00\nEvent     Tuesday, 14:00\nLicense   Microsoft 365 E5', o: ['The license has no unusual activity', 'A new policy needs 24 hours', 'It is still learning what is normal', 'The event joined an older alert'], a: 2, why: 'Unusual activity needs up to 7 days to learn the normal level, without alerts. The 24 hours were over on Saturday, and E5 includes this trigger.' },
    { q: 'You want to receive the built-in alert for reported Teams messages only when at least 10 messages are reported. What should you do?', o: ['Change the threshold of the built-in policy', 'Create a custom alert policy with the threshold', 'Set the daily limit of the policy to 10', 'Create a rule in the Teams admin center'], a: 1, why: 'In a built-in policy you can only change on or off, recipients, and the daily limit. The limit caps the emails and does not wait for ten reports.' },
    { q: 'An external auditor must view the settings and policies in the Teams admin center for two weeks. The auditor must not change anything. Which role should you assign?', o: ['Teams Communications Support Engineer', 'Security Reader', 'Teams Administrator', 'Teams Reader'], a: 3, why: 'Teams Reader is the read-only role for the Teams admin center. The Engineer reads call data, not settings, and the Security Reader is for security data.' },
  ],
};
