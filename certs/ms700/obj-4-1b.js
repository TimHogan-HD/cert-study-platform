// Lesson 4.1b: usage reports, the audit log, reports about guests, and feedback policies.
// The company is the one of tenant.js, and the numbers are those of js/teams/cmds-monitor.js.
import { reportdesk } from './fig-4-1b.js';
const table = (cols, rows) => `<div class="scroll"><table class="t${cols.length > 2 ? ' stk' : ''}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const STATE = [['def', 'Not configured'], ['on', 'Enabled'], ['off', 'Disabled']], YES = ['def', 'on'];

const data = {
  start: {
    problem: 'Monday brings three questions. Who deleted our team? Which team fills the storage? Does anybody use the app we pay for? There are more than twenty reports. <b>How do you find the right one without opening them all?</b>',
    idea: 'Look at the verb. Some tools <b>count</b>, one <b>records who did what</b>, and one <b>knows the accounts</b>. A tool cannot answer a question of another kind.',
    points: ['<b>How much?</b> A usage report', '<b>Who did it, and when?</b> The audit log', '<b>Who is this account?</b> Microsoft Entra'],
    know: ['Choose the report that has the answer, and read it', 'Explain why a report shows codes instead of names', 'Find out who created or deleted a team', 'Follow guests from invitation to clean-up', 'Decide who may send feedback to Microsoft, and what it may hold'],
  },
  example: {
    title: '"Nobody in Sales uses Teams"', q: 'A sales manager has 30 people. The Teams usage report shows 4 active users in the Sales team. This case is made up.',
    rows: [
      ['4 active users in the team, for the last 30 days.', ['So 26 people do not use Teams?', 'This report counts people who are active <b>inside the team</b>', 'Chats do not count here'], 'Open Teams user activity, which has a row for each person.'],
      ['27 of the 30 have chats, calls, and meetings.', 'They work in Teams every day. Only the channels are empty.', 'Tell the manager: the tool is used, the team is not.'],
      ['The names are long codes, such as 7F2A09C1.', ['Does the manager need a higher role?', 'A role decides who opens a report', 'The codes come from a privacy setting'], 'Ask a Global Administrator to change that setting, if the company allows it.'],
    ],
    end: 'before you believe a number, ask what exactly the column counts, and what it leaves out.',
  },
  askStorage: {
    q: 'Support Desk writes the most messages of all teams. Marketing writes little, but its team is almost full. Why can the Teams usage report not warn you?',
    o: [
      ['It only covers the last 7 days', false, 'It goes back up to 180 days. The period is not the reason. Where do the files of a team lie?'],
      ['It counts activity, and files lie in SharePoint', true, 'Teams keeps no files itself. Storage shows in the Groups activity report and in the SharePoint admin center. Private and shared channels have sites of their own there.'],
      ['It hides teams with few messages', false, 'Marketing is in the list. Read the column heads: which kind of thing is counted?'],
      ['It needs a Teams Premium license', false, 'This report needs no extra license. Think about what a message count can say about a video file.'],
    ],
  },
  askNames: {
    q: 'A project lead has the role Reports Reader. The export shows codes in place of user names. What is the reason?',
    o: [
      ['The role shows only totals', false, 'There is a role like that, but it would show no rows for people at all. Here the rows exist.'],
      ['The people have hidden their names', false, 'Users have no such switch. Who can decide this for the whole company?'],
      ['The export was made too early', false, 'Fresh data can be missing for up to two days. It does not turn names into codes.'],
      ['Names in reports are hidden by default', true, 'Since September 2021, every company starts with hidden names. One setting shows them, and it changes all usage reports at once.'],
    ],
  },
  askActor: {
    q: 'The Teams audit log says that Liam added a new member. Liam swears he did not. The change was made in the Microsoft 365 admin center. How can the log be wrong?',
    o: [
      ['Teams did not see who acted there, and names an owner', true, 'For changes made outside Teams, the record names an owner of the team. The Entra audit log has the real person.'],
      ['The log mixes up people with the same role', false, 'It does not guess by role. What does Teams know about a change made somewhere else?'],
      ['The record is older than 180 days', false, 'Then it would be gone, not wrong. Think about where the change was made.'],
      ['Liam\'s account has been stolen', false, 'Possible, but check the simple cause first. Which system really made this change?'],
    ],
  },
  askShared: {
    q: 'Your list of guests is complete and checked. Yet twelve people from Fabrikam write in one of your channels, and none is on the list. Why?',
    o: [
      ['Their guest accounts are too new for the list', false, 'New accounts are in the directory at once. Do these people have an account with you?'],
      ['A list of guests leaves out partner companies', false, 'Guests are nearly always from partners. There is another way to work in a channel.'],
      ['They use a shared channel, without a guest account', true, 'In a shared channel, people stay in their own tenant. The Teams usage report counts them as active external users.'],
      ['The owner of the team has hidden them', false, 'An owner cannot do that. Look at the type of channel.'],
    ],
  },
  recall: { id: '41b', items: [
    ['How do you decide which tool answers a question?', 'How much: a usage report. Who did it: the audit log. Accounts and sign-ins: Entra. One meeting: the attendance report of its organizer.'],
    ['Why can someone be active in Teams but missing in the Teams usage report?', 'That report counts people active inside a team. Someone who only chats or calls appears in Teams user activity.'],
    ['A team was deleted yesterday. What do you do?', ['Two separate jobs:', 'Search Purview Audit for Deleted team, to find who did it', 'Restore the group within 30 days']],
    ['How do you find guests who no longer need access?', 'The inactive guest report shows who has not signed in for 90 days. An access review asks the owners who should stay.'],
    ['Why use Cloud Policy for feedback, and not only Teams PowerShell?', 'Cloud Policy covers Teams, Office, and Copilot together, and goes to groups. The Teams feedback policy covers only Teams.'],
  ] },
  who: {
    title: 'Which role is enough?', items: [
      { q: 'Finance wants totals of Teams usage each month, and must not see any person.', o: ['Reports Reader', 'Usage Summary Reports Reader', 'Teams Administrator'], a: 1, why: 'It sees totals only. Reports Reader also gets the rows for each person.' },
      { q: 'An analyst needs usage for each user, but must not change anything.', o: ['Reports Reader', 'User Experience Success Manager', 'Global Administrator'], a: 0, why: 'It reads reports with user detail. The other small role shows totals only.' },
      { q: 'The names in all usage reports must be shown again.', o: ['Teams Administrator', 'Reports Reader', 'Global Administrator'], a: 2, why: 'Only this role can change the privacy setting for reports.' },
      { q: 'A security analyst must search for deleted teams in Purview.', o: ['Teams Administrator', 'View-Only Audit Logs', 'Usage Summary Reports Reader'], a: 1, why: 'Searching the audit log needs a role for audit logs. Teams Administrator alone is not one.' },
    ],
  },
  hunt: {
    title: 'Try it: search the audit log and read reports', tasks: [
      { id: '41b-on', t: 'Is it on?', q: 'Before you trust an empty result, check that auditing is on. <b>Show the audit configuration.</b>', s: 'Get-', a: 'Get-AdminAuditLogConfig', hint: 'The command is <code>Get-AdminAuditLogConfig</code>.', note: 'Look for UnifiedAuditLogIngestionEnabled: True. Run it in Exchange Online PowerShell, because in Security &amp; Compliance PowerShell it always says False.' },
      { id: '41b-del', t: 'Deleted', q: 'Show every team that was <b>deleted</b> between November 1 and December 14, 2026.', s: 'Search-UnifiedAuditLog -StartDate 2026-11-01 -EndDate 2026-12-15 ', a: 'Search-UnifiedAuditLog -StartDate 2026-11-01 -EndDate 2026-12-15 -RecordType MicrosoftTeams -Operations TeamDeleted', hint: 'Add <code>-Operations</code> and the name of the operation, <code>TeamDeleted</code>.', note: 'Two teams. The name of the team is not in the table. It is inside AuditData.' },
      { id: '41b-which', t: 'Which team?', q: 'Now show the <b>details</b> of these two records: the property AuditData.', s: 'Search-UnifiedAuditLog -StartDate 2026-11-01 -EndDate 2026-12-15 -Operations TeamDeleted', a: 'Search-UnifiedAuditLog -StartDate 2026-11-01 -EndDate 2026-12-15 -Operations TeamDeleted | Select-Object -ExpandProperty AuditData', hint: 'Pipe it to <code>Select-Object -ExpandProperty AuditData</code>.', note: 'Ines deleted Web Shop Ideas on December 2.' },
      { id: '41b-guest', t: 'New guest', q: 'Somebody added a guest to Project Falcon in <b>December</b>. Show the details of that record.', s: 'Search-UnifiedAuditLog -StartDate 2026-12-01 -EndDate 2026-12-15 ', a: 'Search-UnifiedAuditLog -StartDate 2026-12-01 -EndDate 2026-12-15 -Operations MemberAdded | Select-Object -ExpandProperty AuditData', hint: 'The operation for new members is <code>MemberAdded</code>. The details are in AuditData.', note: 'Hugo added Pat Jensen. UserId is who acted, and Members is who was added.' },
      { id: '41b-chat', t: 'No channels', q: 'Get the 30-day report of all users. Show the people <b>without a single channel post</b>.', s: 'Get-MgReportTeamUserActivityUserDetail -Period D30 -OutFile users.csv\nImport-Csv users.csv', a: 'Get-MgReportTeamUserActivityUserDetail -Period D30 -OutFile users.csv\nImport-Csv users.csv | Where-Object \'Team Chat Message Count\' -eq 0', hint: 'Pipe the rows to <code>Where-Object</code>. The column is called <code>\'Team Chat Message Count\'</code>, in quotes.', note: 'Farid sends 412 private chats. Omar has not been active since November 20.' },
    ],
  },
  export: { title: 'Export created and deleted teams of the last 30 days', q: 'Connect-ExchangeOnline\n\nSearch-UnifiedAuditLog -StartDate (Get-Date).AddDays(-30) -EndDate (Get-Date) `\n  -RecordType MicrosoftTeams -Operations TeamCreated,TeamDeleted -ResultSize 5000 |\n  Select-Object CreationDate,UserIds,Operations,AuditData |\n  Export-Csv C:\\Temp\\TeamsLifecycle.csv -NoTypeInformation' },
  guests: { title: 'Every guest with the last sign-in', q: 'Connect-MgGraph -Scopes "User.Read.All","AuditLog.Read.All"\n\nGet-MgUser -All -Filter "userType eq \'Guest\'" `\n  -Property DisplayName,Mail,CreatedDateTime,SignInActivity |\n  Select-Object DisplayName,Mail,CreatedDateTime,\n    @{n=\'LastSignIn\';e={$_.SignInActivity.LastSignInDateTime}} |\n  Export-Csv C:\\Temp\\Guests.csv -NoTypeInformation' },
  attendance: { title: 'No attendance report for one meeting policy', q: 'Set-CsTeamsMeetingPolicy -Identity "Clinical" -AllowEngagementReport Disabled' },
  fbps: { title: 'A Teams feedback policy: no reports, no surveys', q: 'New-CsTeamsFeedbackPolicy -Identity "New Hire Feedback Policy" `\n  -UserInitiatedMode Disabled -ReceiveSurveysMode Disabled\n\nGrant-CsTeamsFeedbackPolicy -Identity ben.okafor@contoso.com `\n  -PolicyName "New Hire Feedback Policy"' },
  feedback: {
    title: 'Cloud Policy: feedback settings', fields: [
      { k: 'who', t: 'Applies to', o: [['all', 'All users'], ['new', 'Group: New Hires'], ['lab', 'Group: Research']] },
      { k: 'send', t: 'Allow users to submit feedback to Microsoft', o: STATE },
      { k: 'ask', t: 'Allow users to receive and respond to in-product surveys', o: STATE },
      { k: 'pic', t: 'Allow users to include screenshots and attachments', o: STATE },
      { k: 'log', t: 'Allow users to include log files and relevant content samples', o: STATE },
    ],
    tasks: [
      { id: '41b-new', t: 'New hires', q: 'New hires are annoyed by <b>pop-up surveys</b>. They should still be able to report problems. Nobody else is affected.', start: { send: 'def', ask: 'def', pic: 'def', log: 'def' }, want: { who: 'new', send: YES, ask: 'off', pic: YES, log: YES }, why: { who: 'Who complained? The others keep what they have.', send: 'This takes away the button for reporting a problem.', ask: 'Which setting is about Microsoft asking the user?', pic: 'Nobody asked to change the pictures.', log: 'Nobody asked to change the logs.' }, note: 'Surveys are "Microsoft asks". Submitting is "the user sends". One does not switch off the other.' },
      { id: '41b-pic', t: 'Legal', q: 'The legal team forbids that <b>pictures of the screen</b> leave the company, from any Microsoft 365 app. Reports without pictures are fine.', start: { send: 'def', ask: 'def', pic: 'def', log: 'def' }, want: { who: 'all', send: YES, ask: YES, pic: 'off', log: YES }, why: { who: 'The rule is for the whole company.', send: 'Reports are allowed. Only one kind of attachment is not.', ask: 'Surveys do not send pictures.', pic: 'Left as it is, it behaves as Enabled.', log: 'The rule is about pictures. Logs help Microsoft to find the fault.' }, note: 'One policy covers Teams, Office, and Copilot. A Teams feedback policy would leave Word open.' },
      { id: '41b-lab', t: 'Research', q: 'The research group works on secret products. Its people should send <b>nothing at all</b> and get no surveys. Everybody else keeps the default.', start: { send: 'def', ask: 'def', pic: 'def', log: 'def' }, want: { who: 'lab', send: 'off', ask: 'off' }, why: { who: 'The others keep the default. Which group is this about?', send: 'Not configured behaves as Enabled.', ask: 'They would still get surveys.' }, note: 'Without the feedback button there is nothing to attach, so the other two no longer matter.' },
    ],
    end: 'You find it at <code>config.office.com</code>, under <b>Customization &gt; Policy management</b>. A change takes a few hours.',
  },
};

export default {
  id: '4-1b', minutes: 50, widgets: { reportdesk },
  summary: 'Find the report that answers a question and read it. See who created or deleted a team, keep an eye on guests, and control the feedback that goes to Microsoft.',
  sections: [
    { id: 'kinds', title: 'Count, trace, or look up', covers: [0, 1, 2], html: `
<p class="lede">Reports about Teams come from three sources. Know what each one can see, and most exam questions answer themselves.</p>
${table(['', 'Usage reports', 'Audit log', 'Microsoft Entra'], [
  ['Question', 'How much, how many?', 'Who did what, when?', 'Which accounts, last seen when?'],
  ['Example', '3 people use this app', 'Ines deleted this team', 'Lena signed in 108 days ago'],
  ['Where', 'Teams and Microsoft 365 admin centers', 'Purview portal, Audit', 'Entra admin center'],
  ['Cannot say', 'Who created or deleted something', 'How much something is used', 'What people do in a team'],
])}
<p>None of them describes how good a call was. That is lesson 4.1a.</p>
<div data-w="worked" data-d="example"></div>` },
    { id: 'usage', title: 'Usage reports', covers: [0], html: `
<p class="lede">In the Teams admin center: <b>Analytics &amp; reports &gt; Usage reports</b>. Choose a report and a period, then <b>Run report</b>.</p>
${table(['You want to know', 'Report'], [
  ['Activity in each team: active users, channels, posts, guests', 'Teams usage'],
  ['Messages, calls, and meetings of each person', 'Teams user activity'],
  ['Which apps are used, and by how many', 'App usage'],
  ['Windows, Mac, iOS, or Android', 'Teams device usage'],
  ['Version and ring of each desktop app', 'Teams desktop client usage'],
  ['Phone minutes and phone calls', 'The PSTN reports'],
])}
<ul><li><b>Periods:</b> 7, 30, 90, or 180 days. You can export to Excel or CSV.</li>
<li><b>Delay:</b> 24 to 48 hours in the Teams admin center, 24 to 72 hours in the Microsoft 365 admin center. Dates are in UTC.</li>
<li><b>Active user</b> in Teams usage means active <b>inside a team</b>. In user activity, it means active anywhere in Teams.</li></ul>
<p>The Microsoft 365 admin center has its own page, <b>Reports &gt; Usage</b>, for Teams next to Exchange, SharePoint, and the other services.</p>
<h3>Storage is somewhere else</h3>
<div data-w="ask" data-d="askStorage"></div>
${table(['Place', 'Shows'], [
  ['Microsoft 365 admin center, Reports &gt; Usage, Groups activity', 'Site storage in MB, mailbox storage, members, external members, deleted or not'],
  ['Microsoft 365 admin center, Reports &gt; Usage, SharePoint, Site usage', 'Storage of every site'],
  ['SharePoint admin center, Active sites', 'Storage of every site, today'],
])}
<p>Files that people share in a chat are in the OneDrive of the sender, not in a team.</p>
<details class="deep"><summary>What the single reports leave out</summary><div><ul class="dense">
<li><b>App usage</b> counts apps installed since October 2021. Custom apps that somebody uploaded only for themselves are missing. Not in GCC High or DoD.</li>
<li><b>Desktop client usage</b> has no web or mobile. It shows only the last PC of each platform a day, and may list guests and rooms.</li>
<li>Desktop client usage is missing in GCC High and DoD.</li>
<li><b>User activity</b> counts the whole meeting as audio or video time, even if someone sent or received it only briefly.</li>
<li><b>Members and owners</b> see numbers of their own teams in the app: <b>Manage team &gt; Analytics</b>. No admin role needed. Not in GCC High or DoD.</li>
<li>More reports: events, Teams Premium features, information protection licenses, frontline, Virtual Appointments, Walkie Talkie, user-reported security, and security detections.</li></ul></div></details>` },
    { id: 'desk', title: 'Your turn: the report desk', covers: [0, 1, 2], html: `
<p class="lede">Say first which kind of question it is: count, trace, or look up. Then open the report.</p>
<div data-w="reportdesk"></div>
<h3>Reports about one meeting</h3>
<p>The <b>organizer</b> finds the attendance report in the meeting chat or calendar entry, under <b>Attendance</b>. An administrator cannot open it. A meeting policy decides what it holds:</p>
${table(['Setting', 'Choices', 'Default'], [
  ['Attendance and engagement report', 'On. On, but organizers can turn it off. Off', 'On, but organizers can turn it off'],
  ['Include attendees in the report', 'Always. Yes, but attendees can opt out. No, but attendees can opt in. Never', 'Yes, but attendees can opt out'],
  ['Attendee information', 'Show everything. Only show who attended', 'Show everything'],
])}
<ul class="dense"><li>The path is <b>Meetings &gt; Meeting policies &gt; Meeting scheduling</b>.</li>
<li>As an administrator, you see joins, leaves, and devices on the user's page, under <b>Meetings &amp; calls</b>.</li></ul>
<div data-w="pscode" data-d="attendance"></div>
<p>The other values are <code>Enabled</code> and <code>ForceEnabled</code>.</p>` },
    { id: 'access', title: 'Codes for names, and who may look', covers: [0], html: `
<p class="lede">Two locks protect people in reports. A role decides who opens a report. A privacy setting decides whether it shows names.</p>
<div data-w="ask" data-d="askNames"></div>
<ul><li><b>Where:</b> Microsoft 365 admin center, <b>Settings &gt; Org settings &gt; Services &gt; Reports</b>.</li>
<li><b>What:</b> clear <b>Display concealed user, group, and site names in all reports</b>.</li>
<li><b>Who:</b> only a Global Administrator. It changes both admin centers, Microsoft Graph, and Power BI.</li></ul>
${table(['Role', 'Sees'], [
  ['Global Administrator, Teams Administrator', 'All Teams reports'],
  ['Global Reader', 'Teams admin center: totals of the company, no users or teams'],
  ['Reports Reader', 'Microsoft 365 usage reports, <b>with</b> user detail'],
  ['Usage Summary Reports Reader', 'Microsoft 365 totals, <b>no</b> user detail'],
  ['User Experience Success Manager', 'Microsoft 365 totals, no user detail'],
])}
<div data-w="pick" data-d="who"></div>` },
    { id: 'audit', title: 'Who created or deleted a team?', covers: [1], html: `
<p class="lede">Usage reports show that a team exists or is gone. Only the audit log in Microsoft Purview has the person and the time.</p>
<ol><li>Open the Purview portal, then <b>Solutions &gt; Audit</b>.</li>
<li>Set the dates. The default is the last 7 days.</li>
<li>Under <b>Activities</b>, choose <b>Created team</b> and <b>Deleted team</b>.</li>
<li>Search, and export the result.</li></ol>
${table(['Activity', 'Operation'], [
  ['Created team, Deleted team', '<code>TeamCreated</code>, <code>TeamDeleted</code>'],
  ['Added members, Removed members', '<code>MemberAdded</code>, <code>MemberRemoved</code>'],
  ['Deleted channel', '<code>ChannelDeleted</code>'],
  ['Teams Admin Action: a setting changed in the admin center or PowerShell', '<code>TeamsAdminAction</code>'],
])}
<ul><li><b>On by default,</b> but nothing exists from before auditing was turned on.</li>
<li><b>Records arrive</b> about 60 to 90 minutes after the action, without a guarantee.</li>
<li><b>Kept for 180 days,</b> even with Audit (Premium). Older texts say 90 days.</li>
<li><b>Role:</b> Audit Logs or View-Only Audit Logs. Teams Administrator alone is not enough.</li></ul>
<div class="callout trap"><b>Premium is not one year for Teams</b> The year counts for Entra, Exchange, SharePoint, and OneDrive. For Teams, add an audit retention policy: up to 1 year, or 10 years with an add-on.</div>
<div data-w="ask" data-d="askActor"></div>
<div data-w="pwsh" data-d="hunt"></div>
<div class="callout note"><b>Practice output</b> The console is already signed in to Exchange Online and Microsoft Graph. The real records hold more details.</div>
<h3>A warning instead of a search</h3>
<ul><li><b>Several teams deleted at once:</b> an <b>activity policy</b> in Microsoft Defender for Cloud Apps, for example 2 or more in 30 minutes.</li>
<li><b>It can</b> send an alert or suspend the user. It sees only what happens after you made it.</li>
<li><b>The alert rules</b> in the Teams admin center know nothing about deleted teams.</li></ul>
<details class="deep"><summary>Large searches, and the whole script</summary><div><ul class="dense">
<li>The command returns 100 records, up to 5,000 with <code>-ResultSize</code>, and up to 50,000 in pages.</li>
<li>About 5,000 results in the portal mean that there are more. Narrow the search or export.</li>
<li>The two roles belong to the role groups Compliance Management and Organization Management.</li>
<li>A restored team can take up to 24 hours to come back. See lesson 1.3a.</li></ul><div data-w="pscode" data-d="export"></div></div></details>` },
    { id: 'guests', title: 'Keep an eye on guests', covers: [2], html: `
<p class="lede">A guest has an account in your directory. So Teams can count guests, but Entra knows who they are, who invited them, and when they last came.</p>
${table(['Question', 'Tool'], [
  ['How many guests are active in each team?', 'Teams usage, column Guests'],
  ['Who invited this guest, or added them to a group?', 'Entra <b>audit logs</b>: "Invite external user", "Add member to group"'],
  ['Who added the guest to the team?', 'Purview Audit, Added members'],
  ['Which guests have not signed in lately?', 'Entra, <b>ID Governance</b>, View inactive guests'],
  ['Who should keep access?', 'An <b>access review</b> for guests only'],
  ['Was the sign-in of a guest blocked?', 'Entra <b>sign-in logs</b>, user type Guest'],
  ['Tell me when an outsider is added', 'An activity policy in Defender for Cloud Apps'],
])}
<div data-w="ask" data-d="askShared"></div>
<ul><li><b>Inactive</b> means no sign-in for 90 days by default. The report is new every day, and needs Entra ID Governance or Entra Suite.</li>
<li><b>An access review</b> can block a denied guest for 30 days and then remove the account. A deleted guest can be restored for 30 days.</li>
<li><b>A sponsor</b> is the person in your company who answers for a guest.</li></ul>
<div class="callout trap"><b>The account stays</b> Turning off guest access in Teams, or removing a guest from a team, does not delete the account in Entra.</div>
<details class="deep"><summary>Paths, roles, and a script</summary><div><ul class="dense">
<li>Audit and sign-in logs: Entra admin center, <b>Monitoring &amp; health</b>. Reports Reader is enough to read them.</li>
<li>Inactive guests: <b>ID Governance &gt; Dashboard &gt; Guest access governance</b>.</li>
<li>A dynamic group of all guests uses the rule <code>(user.userType -eq "Guest")</code>.</li>
<li>The last sign-in in this script can be 24 hours old.</li></ul><div data-w="pscode" data-d="guests"></div></div></details>` },
    { id: 'feedback', title: 'Feedback to Microsoft', covers: [3], html: `
<p class="lede">Two things look alike. The user <b>sends</b> feedback, or Microsoft <b>asks</b> with a survey. Each has its own switch.</p>
<ul><li><b>The user sends:</b> <b>Settings and more &gt; Feedback &gt; Report a problem</b>. On a phone: <b>Settings &gt; Help &amp; feedback</b>.</li>
<li><b>It goes to Microsoft,</b> with a comment, and perhaps screenshots and logs. Your help desk does not get a ticket.</li></ul>
${table(['', 'Cloud Policy', 'Teams feedback policy', 'Rate My Call'], [
  ['Covers', 'Teams, Office, and Copilot together', 'Teams only', 'A rating after about 1 call in 10'],
  ['Set in', '<code>config.office.com</code>', 'PowerShell only', 'Not part of these policies'],
  ['Assigned to', 'Entra groups', 'Users', 'Users'],
  ['Results', 'Microsoft 365 admin center, <b>Health &gt; Product feedback</b>', 'The same', 'Call Quality Dashboard'],
])}
<p>Microsoft now uses Cloud Policy for all apps. Older study material shows only the Teams commands. The Teams admin center has no page for either.</p>
<div data-w="form" data-d="feedback"></div>
<div class="callout trap"><b>Not configured means yes</b> A feedback setting that nobody has touched behaves as Enabled.</div>
<div data-w="pscode" data-d="fbps"></div>
<ul class="dense"><li><code>UserInitiatedMode</code>: the user sends. Enabled by default, or Disabled.</li>
<li><code>ReceiveSurveysMode</code>: Microsoft asks. Enabled, Disabled, or <code>EnabledUserOverride</code>, where the user can opt out.</li></ul>
<details class="deep"><summary>Who reads the results, more settings, and exceptions</summary><div><ul class="dense">
<li><b>Global and Compliance Administrators</b> see feedback with the names, export it, and delete it. Other administrators and readers see it without names.</li>
<li><b>Cloud Policy</b> needs Office Apps, Security, or Global Administrator. The commands need Teams Administrator.</li>
<li>Two more settings: whether Microsoft may follow up, and access to the feedback portal. The portal setting has no Group Policy version.</li>
<li>Log files can hold Copilot prompts and answers. Microsoft still advises to leave submitting and logs enabled for Copilot.</li>
<li>Schools: feedback and surveys are on for teachers and off for students.</li>
<li>US government: Not configured allows only thumbs and fixed choices, and Enabled adds written comments. Never logs, prompts, screenshots, surveys, or the portal.</li>
<li>More switches in PowerShell: <code>AllowScreenshotCollection</code>, <code>AllowLogCollection</code>, <code>AllowEmailCollection</code>, <code>EnableFeatureSuggestions</code>.</li>
<li>Anonymous people in meetings get the survey too. <code>FeedbackSurveyForAnonymousUsers</code> in the Teams meeting configuration turns it off.</li>
<li>Rate My Call changes from stars to thumbs. The dashboard stores down as 1 and up as 5.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Who deleted it is always a question for the audit log, never for a usage report.',
    'No Teams report shows storage. Use Groups activity or the SharePoint admin center.',
    'Codes in place of names come from a privacy setting, not from a missing role.',
    'Reports Reader sees people. Usage Summary Reports Reader sees only totals.',
    'Audit (Premium) does not keep Teams records longer than 180 days by itself.',
    'People in a shared channel have no guest account, so lists of guests miss them.',
    'Turning off guest access does not delete a single guest account.',
    'Turning off surveys does not stop people from sending feedback, and the other way round.',
  ],
  cards: [
    ['Which report shows what each person does in Teams?', 'Teams user activity.'],
    ['Which report shows activity for each team?', 'Teams usage.'],
    ['What is an active user in the Teams usage report?', 'Someone who was active inside a team. Chats alone do not count.'],
    ['Which periods do usage reports offer?', '7, 30, 90, and 180 days.'],
    ['How old is the data in the Teams admin center reports?', '24 to 48 hours.'],
    ['Where do you see the storage of a team?', 'Groups activity, SharePoint site usage, or Active sites in the SharePoint admin center.'],
    ['Which report shows the version of each desktop app?', 'Teams desktop client usage. It has no web or mobile clients.'],
    ['Who can open the attendance report of a meeting?', 'Its organizer. Administrators use the Meetings & calls tab of the user.'],
    ['What is the default for the attendance and engagement report?', 'On, but organizers can turn it off.'],
    ['Why do usage reports show codes instead of names?', 'Names are hidden by default since September 2021.'],
    ['Who can show the names again?', 'A Global Administrator, in the Org settings of the Microsoft 365 admin center.'],
    ['Which role sees only totals of usage?', 'Usage Summary Reports Reader.'],
    ['Where do you find who deleted a team?', 'Microsoft Purview Audit, activity Deleted team.'],
    ['What are the operation names for a created and a deleted team?', 'TeamCreated and TeamDeleted.'],
    ['Which command searches the audit log?', 'Search-UnifiedAuditLog, in Exchange Online PowerShell.'],
    ['How long are Teams audit records kept by default?', '180 days, also with Audit (Premium).'],
    ['How soon does an action appear in the audit log?', 'Usually after 60 to 90 minutes.'],
    ['Which roles can search the audit log?', 'Audit Logs and View-Only Audit Logs.'],
    ['How do you get an alert when someone deletes several teams?', 'An activity policy in Microsoft Defender for Cloud Apps.'],
    ['Where do you see guests who have not signed in lately?', 'Entra, ID Governance, inactive guests. The default is 90 days.'],
    ['Which tool asks owners if guests should keep access?', 'An access review for guest users only.'],
    ['Which service controls feedback for Teams, Office, and Copilot together?', 'Cloud Policy, at config.office.com.'],
    ['What does Not configured mean for a feedback setting?', 'It behaves as Enabled.'],
    ['UserInitiatedMode or ReceiveSurveysMode: which one is about surveys?', 'ReceiveSurveysMode. UserInitiatedMode is about feedback that the user sends.'],
    ['Where do you read the feedback of your users?', 'Microsoft 365 admin center, Health, Product feedback.'],
  ],
  quiz: [
    { q: 'The team of a project disappeared last week. Management wants to know who removed it. What should you do?', o: ['Run the Teams usage report for the last 30 days', 'Search Microsoft Purview Audit for the activity Deleted team', 'Open the Groups activity report and look for the deleted mark', 'Open Teams, Manage teams, in the Teams admin center'], a: 1, why: 'Only the audit log names the person and the time. The Groups activity report shows that a group is deleted, but not by whom.' },
    { q: 'You must list the teams that use more than 100 GB of storage. Which source do you use?', o: ['The Teams usage report', 'The Teams user activity report', 'The Teams device usage report', 'Active sites in the SharePoint admin center'], a: 3, why: 'Files of a team are in its SharePoint site. No report in the Teams admin center has a column for storage.' },
    { q: 'A department exports the Teams user activity report. In place of names, it shows random codes. The department needs the names. What is the solution?', o: ['A Global Administrator changes the setting for reports', 'You assign the Reports Reader role to the department', 'You run the report again after 48 hours', 'You export the report from the other admin center'], a: 0, why: 'Names are hidden by default for the whole tenant, in both admin centers. A role only decides who may open the report.' },
    { q: 'The finance team needs monthly totals of Microsoft 365 usage. It must not see data about single users. Which role do you assign?', o: ['Reports Reader', 'Global Reader', 'Usage Summary Reports Reader', 'Teams Administrator'], a: 2, why: 'It gives totals without user detail. Reports Reader also shows a row for each user.' },
    { q: 'Read the report. A manager says that Farid does not use Teams. What is the right answer?', x: 'User: farid.nasser@contoso.com\nPeriod: 30 days\n\nChannel messages      0\nPrivate chats       412\n1:1 calls            25\nMeetings             16', o: ['The manager is right, because the channel messages are at zero', 'He only takes part in meetings', 'He uses Teams, but not the channels', 'The report has no data for him yet'], a: 2, why: 'He chats, calls, and meets. In the Teams usage report he would not count, because that one looks only inside teams.' },
    { q: 'A company must be able to show for one year who created teams. All users have E5 licenses with Audit (Premium). What should you do?', o: ['Create an audit retention policy for Microsoft Teams', 'Nothing, because Premium keeps all records for one year', 'Export the Teams usage report every 180 days', 'Turn on auditing in the Teams admin center'], a: 0, why: 'The one-year default covers Entra, Exchange, SharePoint, and OneDrive. Teams records are kept for 180 days unless a retention policy says more.' },
    { q: 'Security wants a warning when a user deletes several teams within half an hour. What do you configure?', o: ['An alert rule in the Teams admin center', 'A saved search in Microsoft Purview Audit', 'A weekly review of the Groups activity report', 'An activity policy in Defender for Cloud Apps'], a: 3, why: 'It watches repeated activities and sends an alert, or suspends the user. The audit log waits until someone searches, and Teams alert rules do not cover deletions.' },
    { q: 'The Teams audit log says that a team owner added a member. The owner denies it. The change was made in the Microsoft 365 admin center. Where do you find the real person?', o: ['In the Teams user activity report', 'In the audit records of Entra', 'In the list of owners of the team', 'In the attendance report of the owner'], a: 1, why: 'For changes made outside Teams, the Teams record names an owner. The directory where the change was made knows who did it.' },
    { q: 'You run Search-UnifiedAuditLog with only -StartDate, -EndDate and -Operations. The company had 700 matching events. How many records do you get?', o: ['100', '700', '5,000', '50,000'], a: 0, why: 'The default is 100. With -ResultSize you get up to 5,000 in one call, and with pages up to 50,000.' },
    { q: 'You need a list of guests who have not signed in for 90 days. Which source fits best?', o: ['The Guests column in the Teams usage report', 'The Teams user activity report', 'The inactive guest report in Microsoft Entra', 'The external sharing report of a SharePoint site'], a: 2, why: 'It counts the days since the last sign-in, 90 by default. The Teams reports show activity in a period, not the last sign-in of an account.' },
    { q: 'Every quarter, the owners of all teams should confirm which guests keep access. Denied guests should lose it automatically. What do you use?', o: ['An activity policy in Defender for Cloud Apps', 'An access review for guest users only', 'An export of the Teams usage report', 'An expiration policy for the groups'], a: 1, why: 'A review asks the owners on a schedule and applies their answer. An expiration policy ends whole groups, not the access of single guests.' },
    { q: 'You turn off guest access in the Teams admin center. A week later, an auditor still finds 300 guest accounts in the directory. What is the reason?', o: ['The change needs 30 days to finish', 'The guests are members of shared channels', 'The accounts are kept for the audit log', 'The switch does not delete any accounts'], a: 3, why: 'It only closes Teams for guests. Accounts live in Entra and must be removed there. People in shared channels have no guest account.' },
    { q: 'Screenshots must not be sent to Microsoft with feedback, from Teams, Word, or Copilot. What do you configure?', o: ['The setting for screenshots and attachments in Cloud Policy', 'A Teams feedback policy with UserInitiatedMode Disabled', 'A meeting policy that blocks screen sharing', 'A messaging policy that blocks images in chats'], a: 0, why: 'Cloud Policy covers all these apps with one setting. A Teams feedback policy reaches only Teams, and this value would also stop all other feedback.' },
    { q: 'With a Teams feedback policy, users should be able to report problems but get no surveys. Which settings do you choose?', o: ['UserInitiatedMode Disabled, ReceiveSurveysMode Enabled', 'UserInitiatedMode Disabled, ReceiveSurveysMode Disabled', 'UserInitiatedMode Enabled, ReceiveSurveysMode EnabledUserOverride', 'UserInitiatedMode Enabled, ReceiveSurveysMode Disabled'], a: 3, why: 'UserInitiatedMode is what the user sends, and ReceiveSurveysMode is what Microsoft asks. EnabledUserOverride still sends surveys until the user opts out.' },
    { q: 'Which two sources can tell you who brought a certain guest into the company or a team? (Choose two.)', o: ['The Teams usage report', 'The Entra audit logs', 'The Teams device usage report', 'Microsoft Purview Audit', 'The inactive guest report'], a: [1, 3], why: 'Entra records the invitation, and Purview records that a member was added to a team. The others count guests or show their last sign-in.' },
    { q: 'A manager wants to see who attended a training in Teams, and for how long. The trainer organized the meeting. What do you recommend?', o: ['You open the Teams usage report for the day', 'You search the audit log for joined members', 'The trainer shares the attendance report', 'You assign the manager Reports Reader'], a: 2, why: 'The report belongs to the organizer, with join and leave times. Usage reports only have totals of meetings.' },
  ],
};
