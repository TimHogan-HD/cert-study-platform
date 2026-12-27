// Lesson 2.3b: Microsoft Graph activity logs, or what an app did with the access it got.
import { graphapps, graphstop } from './fig-2-3b.js';
const C = { sign: '#3451d1', audit: '#8e4ec6', graph: '#0e9f8e', pur: '#d4890b', bad: '#c8333b' };
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
  logs: {
    title: 'Four logs that sound alike', layout: 'chips',
    cmp: { cols: ['The question it answers', 'Shows reading', 'On from the start'], rows: [
      ['Who got in?', 'No', 'Yes'],
      ['What was changed in the directory?', 'No', 'Yes'],
      ['What was asked for, once inside?', 'Yes, every request', 'No, you must turn it on'],
      ['What was done in email and files?', 'Yes, for mail and files', 'Yes'],
    ] },
    items: [
      { k: 'Entra sign-in logs', color: C.sign, text: 'Table <code>SigninLogs</code>. It ends where the Graph log begins: at the moment the token is given out.' },
      { k: 'Entra audit logs', color: C.audit, text: 'Table <code>AuditLogs</code>. A new user, a new role, a new app. Looking at a list of users changes nothing, so it is not here.' },
      { k: 'Graph activity logs', color: C.graph, text: 'Table <code>MicrosoftGraphActivityLogs</code>. One row for each request.' },
      { k: 'Purview Audit', color: C.pur, text: 'See <a href="#obj-2-3a">2.3a</a>. When an app reads mail, use both: Graph shows the request, and Purview shows which message was opened.' },
    ],
  },
  which: {
    title: 'Which log do you open?', buckets: ['Sign-in logs', 'Entra audit logs', 'Graph activity logs'], items: [
      ['From which country did Priya\'s account sign in?', 'Sign-in logs', 'Place and address of a sign-in.'],
      ['Did the sign-in need a second factor?', 'Sign-in logs', 'It shows how the person proved who they are.'],
      ['Who gave Tom an admin role?', 'Entra audit logs', 'A change in the directory.'],
      ['Who created this new app?', 'Entra audit logs', 'A change in the directory.'],
      ['Who downloaded the list of all users last night?', 'Graph activity logs', 'Reading changes nothing, so only this log has it.'],
      ['Which mailboxes did this app ask for?', 'Graph activity logs', 'The mailbox is in the RequestUri.'],
      ['Did a script try to change a role, and fail?', 'Graph activity logs', 'You see the request and the result 403.'],
    ],
  },
  codes: {
    title: 'What does the result say?', pairs: [
      ['200', 'It worked'],
      ['401', 'No valid sign-in came with the request'],
      ['403', 'Signed in, but not allowed to do this'],
      ['429', 'Too many requests, please slow down'],
    ],
  },
  apps: { title: 'Four apps in one log' },
  hunt: {
    title: 'Try it: follow the calls', tasks: [
      { id: '23b-apps', t: 'All apps', q: 'Start with an overview. <b>Count the calls for each <code>AppId</code>, <code>UserAgent</code>, and <code>IPAddress</code>.</b>', s: 'MicrosoftGraphActivityLogs\n| ', a: 'MicrosoftGraphActivityLogs\n| summarize Calls = count() by AppId, UserAgent, IPAddress', hint: '<code>summarize Calls = count() by AppId, UserAgent, IPAddress</code>', note: 'Four apps, and two addresses that are not yours. Counting alone does not find the thief: the tool made the fewest calls.' },
      { id: '23b-tool', t: 'The tool', q: 'See what was asked from the thief\'s address, <code>203.0.113.45</code>. The path is already taken out of the full address. <b>Count the calls for each <code>RequestMethod</code>, <code>Path</code>, and <code>ResponseStatusCode</code>.</b>', s: 'MicrosoftGraphActivityLogs\n| where IPAddress == "203.0.113.45"\n| extend Path = tostring(parse_url(RequestUri).Path)\n| ', a: 'MicrosoftGraphActivityLogs\n| where IPAddress == "203.0.113.45"\n| extend Path = tostring(parse_url(RequestUri).Path)\n| summarize Calls = count() by RequestMethod, Path, ResponseStatusCode', hint: '<code>summarize Calls = count() by</code> and the three columns.', note: 'Users, groups, roles, apps, and Priya\'s mail. The only POST wanted to add someone to an admin role. The answer was 403, so it failed.' },
      { id: '23b-join', t: 'Whose sign-in', q: 'Connect the calls to risky sign-ins. <code>Risky</code> holds the user and address of each high-risk sign-in, once. <b>Join it on both <code>UserId</code> and <code>IPAddress</code>, then count the calls for each <code>UserPrincipalName</code> and <code>AppId</code>.</b>', s: 'let Risky = SigninLogs\n| where RiskLevelDuringSignIn == "high"\n| distinct UserId, UserPrincipalName, IPAddress;\nMicrosoftGraphActivityLogs\n| ', a: 'let Risky = SigninLogs\n| where RiskLevelDuringSignIn == "high"\n| distinct UserId, UserPrincipalName, IPAddress;\nMicrosoftGraphActivityLogs\n| join kind=inner Risky on UserId, IPAddress\n| summarize Calls = count() by UserPrincipalName, AppId', hint: '<code>join kind=inner Risky on UserId, IPAddress</code>, then <code>summarize</code>.', note: '16 calls. There were two risky sign-ins, so without <code>distinct</code> each call would count twice. Priya\'s own Teams calls drop out, because their address does not match. App 4 is missing here too. Why?' },
      { id: '23b-alone', t: 'No user', q: 'A join on the user never finds an app that signs in as itself. <b>Find the calls with an empty <code>UserId</code>. For each <code>AppId</code>, <code>IPAddress</code>, and <code>Roles</code>, show the count, the first, and the last time.</b>', s: 'MicrosoftGraphActivityLogs\n| ', a: 'MicrosoftGraphActivityLogs\n| where isempty(UserId)\n| summarize Calls = count(), First = min(TimeGenerated), Last = max(TimeGenerated) by AppId, IPAddress, Roles', hint: '<code>where isempty(UserId)</code>, then <code>summarize</code> with <code>count()</code>, <code>min()</code>, and <code>max()</code>.', note: 'One app is your nightly HR job. The other started on Monday at 09:30, and has the role Mail.Read.' },
      { id: '23b-after', t: 'After noon', q: 'Suppose that Priya\'s password was reset on Monday at 12:00. The query finds all calls to Priya\'s mailbox by its ID. <b>Keep the calls after that time, and count them for each <code>AppId</code>.</b>', s: 'let Reset = datetime(2026-12-14 12:00);\nMicrosoftGraphActivityLogs\n| where RequestUri has "533d322d-e86d-17d2-9748-e610025d5295"\n| ', a: 'let Reset = datetime(2026-12-14 12:00);\nMicrosoftGraphActivityLogs\n| where RequestUri has "533d322d-e86d-17d2-9748-e610025d5295"\n| where TimeGenerated > Reset\n| summarize Calls = count() by AppId', hint: '<code>where TimeGenerated > Reset</code>', note: '41 more calls, as if nothing had happened. The app has its own secret and does not need Priya\'s password.' },
    ],
  },
  stop: { title: 'Which action stops the calls?' },
  how: {
    title: 'From one sign-in to an app that stays', rows: [
      ['08:34', 'The thief signs in as Priya', 'With the stolen session. The sign-in log shows it.', C.sign],
      ['09:19', 'A script looks around', 'Users, groups, roles, apps. Only the Graph log shows it.', C.graph],
      ['09:26', 'The thief lets an app in', 'Priya\'s account agrees to the app Invoice Sync. To read mail as itself, the app also needs an administrator.', C.audit],
      ['09:28', 'An administrator approves it', 'Tom Reyes gives the app the permission Mail.Read. The audit log shows both steps.', C.audit],
      ['09:30', 'The app reads the mail', 'It signs in with its own secret, from another address. The Graph log shows each call.', C.graph],
      ['12:00', 'Priya gets a new password, and her sessions end', 'The thief\'s way in through the account is closed.', C.sign],
      ['12:30', 'The app goes on', 'New token, same secret. Nobody asks for Priya\'s password.', C.bad],
    ], end: 'Two ways in, so there are two things to close: the account and the app.',
  },
  setup: {
    title: 'Set up the log', fields: [
      { k: 'who', t: 'Who does it', o: [['rep', 'Reports Reader'], ['sec', 'Security Administrator'], ['sen', 'Sentinel Reader']] },
      { k: 'cat', t: 'Category', o: [['sign', 'SignInLogs'], ['aud', 'AuditLogs'], ['graph', 'MicrosoftGraphActivityLogs']] },
      { k: 'to', t: 'Send to', o: [['law', 'Log Analytics workspace'], ['sto', 'Storage account'], ['hub', 'Event Hubs']] },
    ],
    tasks: [
      { id: '23b-query', t: 'Query it', q: 'The team wants to <b>query all Graph requests in Sentinel</b>.', start: { who: 'rep', cat: 'aud' }, want: { who: 'sec', cat: 'graph', to: 'law' }, why: { who: 'Making a diagnostic setting needs the role Security Administrator. The two reader roles can only look.', cat: 'AuditLogs and SignInLogs are the two other logs. They do not hold the requests.', to: 'Sentinel works on a Log Analytics workspace. A storage account keeps files, and Event Hubs passes data on.' }, note: 'From now on, new requests are recorded. Older ones do not come back.' },
      { id: '23b-siem', t: 'Another product', q: 'A partner company runs a <b>SIEM from another vendor</b> and must get the Graph requests as a live stream.', start: { who: 'sec', cat: 'graph', to: 'law' }, want: { who: 'sec', cat: 'graph', to: 'hub' }, why: { to: 'Which place hands data on to other products as a stream?' }, note: 'Event Hubs is the usual way to a product outside of Azure.' },
      { id: '23b-keep', t: 'Only keep it', q: 'The law asks you to <b>keep the requests for five years at a low price</b>. Nobody plans to query them.', start: { who: 'sec', cat: 'sign', to: 'hub' }, want: { who: 'sec', cat: 'graph', to: 'sto' }, why: { cat: 'Sign-ins are not requests. Look for the category with Graph in its name.', to: 'You only want to store it. Which place is made for files that nobody opens?' }, note: 'Storage is made for keeping. To query the data, you would send it to a workspace.' },
    ],
  },
};
const WH = ['', 'For a user', 'As itself'], TW = ['', 'Sentinel', 'Defender'], CO = ['', 'What it tells you', 'In the thief\'s call'];

export default {
  id: '2-3b', minutes: 45, widgets: { graphapps, graphstop },
  summary: 'See every request that an app sent to Microsoft 365 and Entra ID. Tell normal apps from a thief\'s tool, and stop an app that keeps reading mail.',
  sections: [
    { id: 'logs', title: 'What the other logs miss', covers: [0], html: `
<p class="lede"><b>Microsoft Graph</b> is the door through which apps reach mail, files, and users. This log writes down every request at that door.</p>
<div data-w="explorer" data-d="logs"></div>
<div class="callout trap"><b>Exam trap</b> "Who listed all users last night?" The Entra audit log can't answer, because nothing was changed. Only the Graph activity log shows <b>reading</b>.</div>
<div data-w="sorter" data-d="which"></div>` },
    { id: 'read', title: 'Read one request', covers: [0], html: `
<p class="lede">Each row says who asked, from where, for what, and how it ended.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Column</th><th>What it tells you</th><th>In the thief's call</th></tr></thead><tbody>
${row(CO, '<code>AppId</code>', 'Which app. You must look up the name yourself', '<code>14d82eec-…</code>')}
${row(CO, '<code>UserId</code>', 'The ID of the user, or empty', 'Priya\'s ID')}
${row(CO, '<code>IPAddress</code>', 'Where the request came from', '<code>203.0.113.45</code>')}
${row(CO, '<code>UserAgent</code>', 'Which program sent it', '<code>python-requests</code>')}
${row(CO, '<code>RequestMethod</code>', 'GET reads. POST, PATCH, and DELETE change something', '<code>GET</code>')}
${row(CO, '<code>RequestUri</code>', 'What was asked for', '<code>/v1.0/users</code>')}
${row(CO, '<code>ResponseStatusCode</code>', 'How it ended', '<code>200</code>')}
</tbody></table></div>
<div data-w="matcher" data-d="codes"></div>
<p>An app can work in two ways, and the log shows which:</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>For a user</th><th>As itself</th></tr></thead><tbody>
${row(WH, 'UserId', 'Filled in', 'Empty')}
${row(WH, 'Permissions are in', '<code>Scopes</code>', '<code>Roles</code>')}
${row(WH, 'Signs in with', 'The user\'s sign-in', 'Its own secret or certificate')}
${row(WH, 'Stops with a new password?', 'Not at once. Also revoke the sessions', '<b>No</b>')}
</tbody></table></div>
<details class="deep"><summary>How to find the name of an app, and how it signs in</summary><div><ul class="dense">
<li>Entra admin center &gt; <b>Enterprise applications</b>. Search for the application ID.</li>
<li>In Defender, the table <code>OAuthAppInfo</code> lists apps with their permissions.</li>
<li><code>ClientAuthMethod</code> is 0 for an app without a secret, 1 for a client secret, and 2 for a certificate.</li>
<li>Permissions in <code>Roles</code> must be approved by an admin. If you find a planted app with one, ask which admin approved it. Here it was <b>Tom Reyes</b>, on Monday at 09:28. The practice table <code>CloudAppEvents</code> has the event.</li></ul></div></details>` },
    { id: 'apps', title: 'Normal or not', covers: [0], html: `
<p class="lede">Four apps used Graph this week. Two belong here.</p>
<div data-w="graphapps" data-d="apps"></div>
<div class="callout trap"><b>Exam trap</b> Many 403 results and then a 200 for the same request is worse than only 403 results. The thief may have gained the permission.</div>` },
    { id: 'query', title: 'Follow the calls', covers: [0], html: `
<p class="lede">Now do the same with queries: from all apps to the one that nobody noticed.</p>
<div data-w="kql" data-d="hunt"></div>
<details class="deep"><summary>Match a call to its exact sign-in</summary><div>
<p>The real tables also share an ID for the token. The practice data does not have it.</p>
<pre class="code">MicrosoftGraphActivityLogs
| join kind=leftouter SigninLogs
    on $left.SignInActivityId == $right.UniqueTokenIdentifier</pre>
<p>Apps that sign in as themselves are in <code>AADServicePrincipalSignInLogs</code>. Calls by some Microsoft apps have no matching sign-in.</p></div></details>` },
    { id: 'stop', title: 'Stop the app', covers: [0], html: `
<p class="lede">A new password locks out the thief. It does not lock out an app that the thief has left behind.</p>
<div data-w="steps" data-d="how"></div>
<div data-w="graphstop" data-d="stop"></div>
<div class="callout trap"><b>Exam trap</b> An app still reads mail after the password was reset. The answer is to <b>disable the app</b>, and not another reset. A token that the app already has still works until it runs out, normally 60 to 90 minutes after it was issued.</div>` },
    { id: 'setup', title: 'Turn the log on', covers: [0], html: `
<p class="lede">This log is off until you turn it on. If it was off during the attack, nothing can bring it back.</p>
<div data-w="form" data-d="setup"></div>
<p>Defender has a similar table of its own:</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Sentinel</th><th>Defender</th></tr></thead><tbody>
${row(TW, 'Table', '<code>MicrosoftGraphActivityLogs</code>', '<code>GraphAPIAuditEvents</code>')}
${row(TW, 'Where', 'Log Analytics workspace', 'Advanced hunting')}
${row(TW, 'To get it', 'Diagnostic setting, and you pay for the data', 'No diagnostic setting')}
${row(TW, 'Goes back', 'As long as you pay to keep it', '30 days')}
${row(TW, 'User column', '<code>UserId</code>', '<code>AccountObjectId</code>')}
${row(TW, 'App column', '<code>AppId</code>', '<code>ApplicationId</code>')}
</tbody></table></div>
<div class="callout trap"><b>Exam trap</b> The diagnostic setting has no filter. To pay less, use a <b>workspace transformation</b>, which drops rows or columns before they are stored.</div>
<details class="deep"><summary>License, delay, and size</summary><div><ul class="dense">
<li>You need Entra ID P1 or P2, and an Azure subscription.</li>
<li>Entra admin center &gt; Monitoring &amp; health &gt; <b>Diagnostic settings</b>.</li>
<li>Requests usually show up within 30 minutes, and sometimes after 2 hours.</li>
<li>1,000 users make about 15 GiB of data in a month.</li>
<li>Another way to save is the Basic plan for the table, which can do less.</li>
<li>You see only requests to your own organization. What your app does at a customer is in the log of the customer.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Only the Graph activity log shows reading. The Entra audit log shows changes.',
    'The log is off by default, and never shows requests from before you turned it on.',
    'An empty UserId means that the app signed in as itself.',
    'A password reset does not stop an app with its own secret. Disable the app.',
    'A join on UserId never finds apps that work without a user.',
    '403 means signed in, but not allowed. 401 means not signed in.',
    'The diagnostic setting can\'t filter. A workspace transformation can.',
    'A firewall in your office does not see calls from the thief\'s server to Microsoft.',
  ],
  cards: [
    ['What do Microsoft Graph activity logs record?', 'Every request that Graph received for your organization.'],
    ['Which log shows that someone read the list of users?', 'The Graph activity log.'],
    ['Which log shows that a role was given?', 'The Entra audit log.'],
    ['Is the Graph activity log on by default?', 'No. You need a diagnostic setting.'],
    ['Which role can set up the log?', 'Security Administrator'],
    ['Which license does the log need?', 'Entra ID P1 or P2.'],
    ['What is the table called in Sentinel?', 'MicrosoftGraphActivityLogs'],
    ['What is the similar table in advanced hunting?', 'GraphAPIAuditEvents'],
    ['What does an empty UserId mean?', 'The app signed in as itself, without a user.'],
    ['Where are the permissions of an app that acts for a user?', 'In Scopes.'],
    ['Where are the permissions of an app that acts as itself?', 'In Roles.'],
    ['What does ClientAuthMethod 2 mean?', 'The app signed in with a certificate.'],
    ['What does the result 403 mean?', 'Signed in, but not allowed.'],
    ['What does the result 429 mean?', 'Too many requests. Often a script.'],
    ['Which column shows the program that sent the request?', 'UserAgent'],
    ['How do you connect a call to its exact sign-in?', 'SignInActivityId here, and UniqueTokenIdentifier in the sign-in log.'],
    ['An app reads mail after a password reset. What do you do?', 'Disable the app, and check who approved it.'],
    ['How do you lower the cost of the log?', 'With a workspace transformation, or the Basic plan.'],
    ['How soon do requests show up in the log?', 'Usually within 30 minutes, at most about 2 hours.'],
    ['How do you send the log to a SIEM from another vendor?', 'Through Event Hubs.'],
  ],
  quiz: [
    { q: 'An account had a risky sign-in last night. You need to know whether the thief downloaded the list of all users. The Entra audit log shows nothing. Where do you look?', o: ['In the sign-in log, under failed sign-ins', 'In the Graph activity log', 'In the audit log of last week', 'Nowhere, it did not happen'], a: 1, why: 'Reading a list changes nothing, so the audit log has no entry. The Graph activity log records reading too.' },
    { q: 'You reset a user\'s password after an attack. Two days later, an app still reads the user\'s mailbox every 30 minutes. What do you do?', o: ['Reset the password again', 'Block the address on the office firewall', 'Ask the user to sign out of Outlook', 'Disable the app in Entra ID'], a: 3, why: 'The app has its own secret and does not use the password. Its calls go straight to Microsoft, so your firewall does not see them.' },
    { q: 'What can you say about the sender of this request?', x: 'UserId:             (empty)\nServicePrincipalId: 3f0c...\nRoles:              Mail.Read\nClientAuthMethod:   1', o: ['An app that signed in as itself, with a secret', 'A user who signed in with a password', 'An app that acts for a user', 'A user with an admin role'], a: 0, why: 'There is no user, and the permission is in Roles. For an app that acts for a user, UserId and Scopes are filled in.' },
    { q: 'You turn on the Graph activity log on Wednesday. The attack was on Monday. What will you find about Monday?', o: ['All requests, after about 2 hours', 'Only the requests that failed', 'Nothing', 'Only the requests of admins'], a: 2, why: 'Recording starts with the diagnostic setting. That is why it must be on before something happens.' },
    { q: 'The cost of your workspace doubled after you turned on the Graph activity log. You do not need requests by one busy app. What do you do?', o: ['Filter the app in the diagnostic setting', 'Use a workspace transformation to drop those rows', 'Disable the busy app', 'Send the log to Event Hubs and to the workspace as well'], a: 1, why: 'The diagnostic setting has no filter. A transformation drops rows before they are stored and billed.' },
    { q: 'A colleague with the role Reports Reader can read the sign-in log, but can\'t create the diagnostic setting for Graph. Which role is the smallest that works?', o: ['Global Administrator', 'Sentinel Contributor', 'Application Administrator', 'Security Administrator'], a: 3, why: 'Security Administrator is the supported role with the fewest rights for this. Global Administrator would give far too much.' },
    { q: 'What do these results most likely show?', x: '02:10  POST /directoryRoles/..  403\n02:11  POST /directoryRoles/..  403\n02:19  POST /directoryRoles/..  201', o: ['Graph was busy, and then recovered', 'The app was slowed down for a while', 'Someone gained a permission', 'The user typed the wrong password twice'], a: 2, why: '403 means not allowed. A few minutes later the same request works, so a permission was added. A slowdown would be 429, and a bad sign-in 401.' },
    { q: 'You join the Graph activity log with SigninLogs on UserId to find all calls by a thief. The planted app does not show up. Why?', o: ['The app\'s calls have no UserId', 'The app made too few calls', 'A join finds only failed calls', 'SigninLogs holds only 7 days'], a: 0, why: 'An app that signs in as itself has no user. Look for calls with an empty UserId, or join with the sign-ins of service principals.' },
    { q: 'An app lists all users every night at 02:00, from your own server, with a certificate. It has done so for a year. What do you do first?', o: ['Disable it at once', 'Check with its owner, and then treat it as normal', 'Reset the passwords of all users', 'Revoke the sessions of all admins'], a: 1, why: 'The same request can be harmless or not. Your own address, a steady time, and a certificate all point to a known job.' },
    { q: 'You have no diagnostic setting for Graph, but you use Defender XDR. Where can you still query Graph requests of the last days?', o: ['In AuditLogs', 'In CommonSecurityLog', 'In GraphAPIAuditEvents', 'In EmailEvents'], a: 2, why: 'GraphAPIAuditEvents is a table in advanced hunting. The three others hold directory changes, firewall logs, and email.' },
    { q: 'Requests from one app end with 429 again and again. What does that suggest?', o: ['A script that sends too many requests', 'An app without a valid sign-in', 'An app without the right permission', 'A mailbox that does not exist'], a: 0, why: 'Graph slows down callers that ask too much. That can be a badly written app, or a tool that copies data in a hurry.' },
    { q: 'Security logs must go to a SIEM from another vendor, as a live stream. Which destination do you choose in the diagnostic setting?', o: ['Log Analytics workspace', 'Storage account', 'A Sentinel playbook', 'Event Hubs'], a: 3, why: 'Event Hubs passes data on to other products. A workspace is for queries in Azure, and storage is for keeping files.' },
    { q: 'Which two facts can you read directly from one row of MicrosoftGraphActivityLogs? (Choose two.)', o: ['The display name of the app', 'The address that the request came from', 'The text of the message that was read', 'Whether the request worked', 'Which admin approved the app'], a: [1, 3], why: 'IPAddress and ResponseStatusCode are columns. The name must be looked up with the AppId, and the approval is in the Entra audit log.' },
    { q: 'A thief used a stolen session, listed users, and left behind an app that reads mail. Which set of actions closes every way in?', o: ['Reset the password, and scan the laptop', 'Revoke the sessions, and delete the inbox rules', 'Reset the password, revoke the sessions, and disable the app', 'Disable the app, and block its address on the firewall of the office'], a: 2, why: 'The account and the app are two separate ways in. Each of the other answers leaves one of them open.' },
  ],
};
