// Lesson 3.1c: choosing the right table, and the advanced hunting page. The table picker shows real rows of the practice data.
import { tablepick, takeaction, TABLES_QUIZ } from './fig-3-1c.js';
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', off: '#5b6475' };

const data = {
  families: {
    title: 'The first word tells you the source', layout: 'chips',
    cmp: { cols: ['Filled by', 'What it knows', 'Time column'], rows: [
      ['Defender for Endpoint', 'Programs, files, connections, and sign-ins on a device', 'Timestamp'],
      ['Defender Vulnerability Management', 'Installed software and its weaknesses', 'None: it is the current state'],
      ['Defender for Office 365', 'Messages, their links and files, and clicks', 'Timestamp'],
      ['Defender for Identity, mostly', 'Sign-ins, lookups, and changes in Active Directory', 'Timestamp'],
      ['Defender for Cloud Apps', 'What people do in Microsoft 365 and other cloud apps', 'Timestamp'],
      ['Every Defender product', 'Alerts, and the things they are about', 'Timestamp'],
      ['Connectors in Microsoft Sentinel', 'Entra ID, Azure, firewalls, servers, and more', 'TimeGenerated'],
    ] },
    items: [
      { k: 'Device', color: C.cut, text: 'One table for each kind of event. Most have <code>InitiatingProcess</code> columns, which name the program that did it. That often saves a join.' },
      { k: 'DeviceTvm', color: C.cut, text: 'TVM stands for threat and vulnerability management. A name that ends in <code>KB</code> (knowledge base) describes something in general and never names your devices.' },
      { k: 'Email, UrlClick', color: C.shape, text: '<code>EmailEvents</code>, <code>EmailUrlInfo</code>, <code>EmailAttachmentInfo</code>, <code>EmailPostDeliveryEvents</code>, and <code>UrlClickEvents</code>. Join them on <code>NetworkMessageId</code>. For Teams there are matching <code>Message</code> tables.' },
      { k: 'Identity', color: C.group, text: 'Active Directory is the company\'s own directory of users and computers. These tables see it from the servers that run it.' },
      { k: 'CloudApp', color: C.order, text: 'Also holds mailbox activity, such as a new inbox rule. That surprises people who look in the email tables.' },
      { k: 'Alert', color: C.bad, text: '<code>AlertInfo</code> has the title and severity. <code>AlertEvidence</code> has the devices, people, and files. Join them on <code>AlertId</code>.' },
      { k: 'Sentinel tables', color: C.off, text: '<code>SigninLogs</code>, <code>SecurityEvent</code>, <code>Syslog</code>, <code>CommonSecurityLog</code>. They appear in the same page once a workspace is connected.' },
    ],
  },
  tables: TABLES_QUIZ,
  pairs: {
    title: 'Pairs that look alike', pairs: [
      ['EmailUrlInfo', 'The link was in the message'], ['UrlClickEvents', 'Someone selected the link'], ['AlertInfo', 'Title and severity of an alert'], ['AlertEvidence', 'Devices and people in an alert'],
      ['DeviceNetworkEvents', 'Connections a device made'], ['DeviceNetworkInfo', 'Adapters and addresses of a device'], ['IdentityQueryEvents', 'Lookups in the directory'], ['IdentityDirectoryEvents', 'Changes in the directory'],
    ],
  },
  find: {
    title: 'Try it: get to know a table', tasks: [
      { id: '31c-search', t: 'Where is it?', q: 'You have a name and no idea which table holds it. <b>In which tables does <code>RemoteSupport.exe</code> appear, and how often?</b> <code>search</code> looks in every table, and <code>$table</code> is the name of the table.', s: 'search "RemoteSupport.exe"\n| ', a: 'search "RemoteSupport.exe"\n| summarize Rows = count() by $table', hint: '<code>summarize Rows = count() by $table</code>', note: 'Six tables tell parts of one story. In a real tenant, name the tables: <code>search in (DeviceFileEvents, EmailAttachmentInfo) "..."</code>. Without that it may be refused as too large.' },
      { id: '31c-types', t: 'What is in it?', q: '<code>ActionType</code> says what kind of event a row is. <b>Which kinds are in <code>CloudAppEvents</code>, and how many of each?</b>', s: 'CloudAppEvents\n| ', a: 'CloudAppEvents\n| summarize Events = count() by ActionType', hint: 'Summarize with <code>count()</code> by <code>ActionType</code>.', note: 'Do this with every new table. In the portal, the schema reference lists all possible values.' },
      { id: '31c-join', t: 'Both alert tables', q: '<b>Which High severity alerts are about the device <code>file-01.contoso.com</code>?</b> Show the title. The severity is in <code>AlertInfo</code>, and the device is in <code>AlertEvidence</code>.', s: 'AlertInfo\n| where Severity == "High"\n| join kind=inner (\n    AlertEvidence\n    | where \n    | distinct AlertId\n) on AlertId\n| project Title', a: 'AlertInfo\n| where Severity == "High"\n| join kind=inner (\n    AlertEvidence\n    | where DeviceName =~ "file-01.contoso.com"\n    | distinct AlertId\n) on AlertId\n| project Title', hint: '<code>where DeviceName =~ "file-01.contoso.com"</code> on the right side.', note: 'One alert: the attacker deleted the backups that Windows keeps on the disk.' },
    ],
  },
  page: {
    title: 'A hunt on the page, from top to bottom', rows: [
      ['Open', 'Investigation & response > Hunting > Advanced hunting', 'Choose <b>Create new &gt; Query in KQL</b>. <b>Query in builder</b> is the guided mode, with menus in place of text.', C.off],
      ['Schema', 'Look up the table', 'On the <b>Schema</b> tab, the three dots beside a table open its reference: columns, sample rows, and the values of ActionType.', C.shape],
      ['Time range', 'Set it in the menu above the query', 'Choose <b>Set in query</b> only if your query has its own time filter.', C.cut],
      ['Run', 'Read the rows, or draw a chart', '<b>Inspect record</b> opens one row. <b>Go hunt</b> starts a new query about one device, person, or file.', C.group],
      ['Act', 'Take actions, or Link to incident', 'Select rows first. The next section shows both.', C.bad],
      ['Keep', 'Save, or Create detection rule', 'A saved query waits for you. A detection rule runs by itself.', C.ok],
    ],
  },
  modes: {
    title: 'Two ways to write a query', layout: 'chips', cmp: { cols: ['You use', 'Good for', 'Data it can read'], rows: [['Menus and conditions', 'A first look, with no query language', 'Defender only'], ['Text in KQL', 'Joins, functions, and anything complex', 'Defender and Sentinel']] },
    items: [{ k: 'Guided mode', color: C.shape, text: 'Also called the query builder. You can turn the result into text and go on in advanced mode.' }, { k: 'Advanced mode', color: C.cut, text: 'The one in this course, and in most exam questions.' }],
  },
  take: {
    title: 'Which columns does the action need?',
    sets: {
      file: { q: 'DeviceFileEvents\n| where FileName == "RemoteSupport.exe"', cols: ['Timestamp', 'DeviceName', 'DeviceId', 'FileName', 'SHA1'] },
      mail: { q: 'EmailEvents\n| where Subject == "Updated bank details"\n| where LatestDeliveryLocation == "Inbox/folder"', cols: ['Subject', 'RecipientEmailAddress', 'NetworkMessageId', 'EmailDirection', 'SenderFromAddress'] },
      user: { q: 'CloudAppEvents\n| where ActionType == "New-InboxRule" and CountryCode == "NL"', cols: ['Timestamp', 'AccountDisplayName', 'AccountObjectId', 'IPAddress'] },
      sentinel: { q: 'SigninLogs\n| where RiskLevelDuringSignIn == "high"', cols: ['TimeGenerated', 'UserPrincipalName', 'UserId', 'IPAddress'], sentinel: true },
    },
    actions: [['Isolate device', ['DeviceId']], ['Quarantine file', ['DeviceId', 'SHA1']], ['Disable user', ['AccountObjectId']], ['Move email to a folder', ['NetworkMessageId', 'RecipientEmailAddress']], ['Delete email', ['NetworkMessageId', 'RecipientEmailAddress', 'EmailDirection', 'SenderFromAddress']]],
    tasks: [
      { id: '31c-iso', t: 'Isolate', set: 'file', start: ['Timestamp', 'DeviceName', 'FileName'], want: 'Isolate device', q: 'You found the laptop with the attacker\'s tool. <b>Make it possible to isolate it from this page.</b>', note: 'Actions on a device need DeviceId. The name alone is not enough. The same column allows a scan, an investigation package, and more.' },
      { id: '31c-quar', t: 'Quarantine', set: 'file', start: ['DeviceName', 'FileName'], want: 'Quarantine file', q: '<b>Now quarantine the file itself.</b>', note: 'The fingerprint says which file, and DeviceId says where. SHA256 works in place of SHA1.' },
      { id: '31c-mail', t: 'Delete email', set: 'mail', start: ['Subject', 'RecipientEmailAddress'], want: 'Delete email', q: 'Three copies of the bad email are still in mailboxes. <b>Make it possible to delete them.</b>', note: 'NetworkMessageId and RecipientEmailAddress name one copy. For Delete, Microsoft also asks for the direction and the sender, because it can remove the sender\'s copy too.' },
      { id: '31c-user', t: 'Disable user', set: 'user', start: ['AccountDisplayName', 'IPAddress'], want: 'Disable user', q: 'Priya\'s account made a rule from the Netherlands. <b>Make it possible to disable the user.</b>', note: 'This is an Entra ID account, so AccountObjectId is needed. For an account in Active Directory, it is a security identifier (SID) column such as AccountSid.' },
      { id: '31c-sent', t: 'Sentinel rows', set: 'sentinel', start: ['TimeGenerated'], want: null, q: 'These rows come from <code>SigninLogs</code>. <b>Which column turns on an action?</b> Try them.', note: 'None. Take actions works on Defender data only. Find the same user in a Defender table, or act from the user page.' },
    ],
    end: 'If an action is gray, look at the columns first. A query that ends in <code>summarize count() by DeviceName</code> has thrown DeviceId away.',
  },
  keep: {
    title: 'Five ways to keep a query', layout: 'chips',
    cmp: { cols: ['Runs by itself', 'Raises alerts', 'Data', 'Use it when'], rows: [
      ['No', 'No', 'Any', 'You or the team will run it again by hand'], ['No', 'No', 'Any', 'Many queries need the same steps'], ['Yes', 'Yes, and it can act', 'Defender and Sentinel', 'It must be caught each time'], ['Yes', 'Yes', 'Sentinel', 'It needs automation rules or its own alert grouping'], ['No, except favorites when the page opens', 'No', 'Sentinel', 'It is part of a regular hunt'],
    ] },
    items: [
      { k: 'Saved query', color: C.off, text: 'Under <b>My queries</b> for you, or <b>Shared queries</b> for the team. Saving does not schedule anything.' },
      { k: 'Function', color: C.shape, text: 'A query with a name that other queries call, like a table of your own.' },
      { k: 'Custom detection', color: C.bad, text: 'Choose <b>Create detection rule</b> above the query. Lesson 1.4a builds one.' },
      { k: 'Analytics rule', color: C.group, text: 'Lesson 1.4b tunes one.' },
      { k: 'Hunting query', color: C.order, text: 'Lives on the hunting page of Sentinel. Lesson 3.2a covers it.' },
    ],
  },
  next: {
    title: 'What do you do with the result?', items: [
      { q: 'The query is good. The team lead wants an alert each time it finds something.', o: ['Save it under Shared queries', 'Create a detection rule', 'Link the rows to an incident'], a: 1, why: 'Only a rule runs by itself. A shared query waits until someone runs it.' },
      { q: 'You found five rows that belong to an open incident.', o: ['Export them and mail the file', 'Create a detection rule', 'Link them to the incident'], a: 2, why: 'Link to incident adds them as an alert, so everyone who works on the case sees them.' },
      { q: 'Fourteen devices run a bad file right now. DeviceId is in the result.', o: ['Take actions: isolate the devices', 'Create a detection rule that isolates', 'Save the query for the next shift'], a: 0, why: 'Take actions works at once on the rows you select. A rule acts at its next run.' },
      { q: 'Ten queries all begin with the same six lines.', o: ['Put them in a function', 'Put them in a detection rule', 'Save ten shared queries'], a: 0, why: 'Change the function once and all ten queries follow.' },
    ],
  },
  fix: {
    title: 'Try it: read the message, repair the query', tasks: [
      { id: '31c-f1', t: 'Copied from Sentinel', q: 'This query came from a Sentinel workbook. It should list programs started on <code>file-01</code> in the last day.', s: 'DeviceProcessEvents\n| where TimeGenerated > ago(1d)\n| where DeviceName startswith "file-01"\n| project FileName, ProcessCommandLine', a: 'DeviceProcessEvents\n| where Timestamp > ago(1d)\n| where DeviceName startswith "file-01"\n| project FileName, ProcessCommandLine', hint: 'Which time column does a Defender table use?' },
      { id: '31c-f2', t: 'Missing column', q: 'You want to isolate devices with a new program that starts at sign-in, but the action is gray. <b>Add the column it needs</b> and keep the others.', s: 'DeviceRegistryEvents\n| where RegistryKey has @"CurrentVersion\\Run"\n| where RegistryValueName == "RemoteSupport"\n| project Timestamp, DeviceName, RegistryValueData', a: 'DeviceRegistryEvents\n| where RegistryKey has @"CurrentVersion\\Run"\n| where RegistryValueName == "RemoteSupport"\n| project Timestamp, DeviceName, RegistryValueData, DeviceId', hint: 'Actions on a device need <code>DeviceId</code>.' },
      { id: '31c-f3', t: 'Wrong table', q: 'No error and no rows. The question is: <b>who selected the link to contoso-billing.example, and was it allowed?</b> Show <code>AccountUpn</code> and <code>ActionType</code>.', s: 'EmailPostDeliveryEvents\n| where RecipientEmailAddress has "contoso-billing.example"\n| project RecipientEmailAddress, ActionType', a: 'UrlClickEvents\n| where Url has "contoso-billing.example"\n| project AccountUpn, ActionType', hint: 'Clicks have their own table. Test its <code>Url</code> column.', note: 'No rows did not mean "nobody". It meant "not here".' },
    ],
  },
};

const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const LIM = ['', 'Value', 'What it means'], ERR = ['', 'What happened', 'What to do'];

export default {
  id: '3-1c', minutes: 45, widgets: { tablepick, takeaction },
  summary: 'Choose the table that can answer the question, and see why the others cannot. Then use the advanced hunting page: its limits, its actions, and its error messages.',
  sections: [
    { id: 'families', title: 'Where the answers live', covers: [0], html: `
<p class="lede">A table holds one kind of event. The first word of its name tells you which product fills it.</p>
<div data-w="explorer" data-d="families"></div>
<div class="callout trap"><b>Exam trap</b> A table is empty if its product is not in use. No Defender for Identity means no useful rows in <code>IdentityQueryEvents</code>, and no error tells you.</div>` },
    { id: 'choose', title: 'Choose the table', covers: [0], html: `
<p class="lede">Ask what the answer must contain. Then check that the table has a column for each part.</p>
<div data-w="tablepick" data-d="tables"></div>
<div data-w="matcher" data-d="pairs"></div>
<div data-w="kql" data-d="find"></div>
<details class="deep"><summary>Names that changed</summary><div><ul class="dense">
<li><code>AADSignInEventsBeta</code> is now <code>EntraIdSignInEvents</code>, and <code>AADSpnSignInEventsBeta</code> is now <code>EntraIdSpnSignInEvents</code>. Older study material uses the old names.</li>
<li><code>EntraIdSignInEvents</code> needs a Microsoft Entra ID P2 license.</li>
<li>Sign-ins by apps are in the second table. "Spn" stands for service principal, the identity of an app.</li></ul></div></details>` },
    { id: 'page', title: 'The advanced hunting page', covers: [1], html: `
<p class="lede">One page to query, draw, act, and turn a query into a rule.</p>
<div data-w="steps" data-d="page"></div>
<div data-w="explorer" data-d="modes"></div>
<h3>Limits to remember</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Limit</th><th>Value</th><th>What it means</th></tr></thead><tbody>
${row(LIM, 'How far back, Defender data', '<b>30 days</b>', 'Up to 90 days with some licenses since November 2026')}
${row(LIM, 'How far back, Sentinel data', 'What the table keeps', 'The retention of its analytics tier')}
${row(LIM, 'Rows in a result', '<b>100,000</b>', 'And 64 MB in size. Beyond that you see a part')}
${row(LIM, 'Run time', '<b>10 minutes</b>', 'After that, the query is stopped')}
${row(LIM, 'Processing', 'A share for the whole company', 'Counted in 15-minute blocks. At 100%, queries are blocked until the next one')}
</tbody></table></div>
<details class="deep"><summary>Who may hunt, and who used up the share</summary><div><ul class="dense">
<li>Security Reader is enough to read all Defender data. In Defender's own roles, email needs <b>Email &amp; collaboration metadata (read)</b>, and alerts need <b>Security data basics (read)</b>.</li>
<li>For Sentinel tables you need at least Microsoft Sentinel Reader on the workspace.</li>
<li>If you may see only some device groups, you get rows for those devices only.</li>
<li>The <b>query resources report</b> shows who ran what in the last 30 days, and rates each query Low, Medium, or High.</li>
<li>If a Defender table is also sent to Sentinel, set the time in the menu. A time in the query can switch you to the copy in Sentinel, which may hold fewer rows.</li></ul></div></details>` },
    { id: 'act', title: 'Act on what you find', covers: [1], html: `
<p class="lede">Select rows, then <b>Take actions</b>. It works only if the right columns are in the result.</p>
<div data-w="takeaction" data-d="take"></div>
<h3>Link to incident</h3>
<p>This saves the rows you select as an alert, in a new incident or an existing one.</p>
<ol class="dense"><li>Select the rows, then <b>Link to incident</b>.</li><li>Give the alert a title, severity, category, and description.</li><li>Say which columns are <b>impacted assets</b> (devices, accounts, mailboxes) and which are <b>related evidence</b> (files, addresses, links). Defender data is filled in for you. For Sentinel data, you do it by hand.</li><li>Select <b>Done</b>. To find these alerts later, filter on the detection source <b>Manual</b>.</li></ol>
<div class="callout note"><b>Older material</b> In the Defender portal, Link to incident does the job of <b>bookmarks</b>. You can no longer add a bookmark there.</div>
<details class="deep"><summary>Roles for actions</summary><div><ul class="dense">
<li>Devices and files: <b>Response (manage)</b>.</li><li>Email: <b>Email &amp; collaboration advanced actions (manage)</b>.</li><li>Every action is listed in the Action center, under History.</li></ul></div></details>` },
    { id: 'keep', title: 'Keep the query', covers: [1], html: `
<p class="lede">A good query should not live only in your browser. What should happen next time decides where it goes.</p>
<div data-w="explorer" data-d="keep"></div>
<div data-w="pick" data-d="next"></div>` },
    { id: 'errors', title: 'When it does not run', covers: [0, 1], html: `
<p class="lede">The message says which kind of problem you have: spelling, a missing column, or too much data.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Message in the portal</th><th>What happened</th><th>What to do</th></tr></thead><tbody>
${row(ERR, 'A recognition error occurred.', 'A word or sign was not understood', 'Check spelling, quotes, and pipes')}
${row(ERR, "Failed to resolve scalar expression named 'x'", 'The column does not exist at this step', 'Check the schema, and any earlier project or summarize')}
${row(ERR, 'Query exceeded the timeout period.', 'It ran for more than 10 minutes', 'Filter earlier, on a shorter time')}
${row(ERR, 'The query cannot run because it exceeds the allowed size limit when processed.', 'A search or union over everything', 'Name the tables')}
${row(ERR, 'You have exceeded processing resources allocated to this tenant.', 'The company used up its share', 'Wait for the next block, then find the heavy query in the report')}
</tbody></table></div>
<div data-w="kql" data-d="fix"></div>` },
  ],
  data,
  traps: [
    'EmailUrlInfo proves that a link was in the message. Only UrlClickEvents proves a click.',
    'AlertInfo has no device or user column. They are in AlertEvidence.',
    'Tables that end in KB describe something in general. They never name your devices.',
    'DeviceLogonEvents is the view of the device. IdentityLogonEvents is the view of the directory.',
    'A new inbox rule is in CloudAppEvents, not in the email tables.',
    'Saving or sharing a query does not schedule it.',
    'Take actions works on Defender data only, and needs columns such as DeviceId or NetworkMessageId.',
    'When queries are blocked for the whole team, it is the processing share, not a missing permission.',
  ],
  cards: [
    ['Which table proves that a user selected a link?', 'UrlClickEvents'],
    ['Which table shows what zero-hour auto purge removed?', 'EmailPostDeliveryEvents'],
    ['Which table holds a new inbox rule?', 'CloudAppEvents, with ActionType New-InboxRule.'],
    ['Which table holds the devices and accounts of an alert?', 'AlertEvidence. AlertInfo has the title and severity.'],
    ['Lookups in Active Directory: which table?', 'IdentityQueryEvents'],
    ['Changes in Active Directory: which table?', 'IdentityDirectoryEvents'],
    ['Which of your devices have a certain CVE: which table?', 'DeviceTvmSoftwareVulnerabilities'],
    ['What does KB at the end of a table name mean?', 'Knowledge base: it describes things in general, not your devices.'],
    ['Which table holds antivirus and attack surface reduction events?', 'DeviceEvents'],
    ['Which column do email tables share, so you can join them?', 'NetworkMessageId'],
    ['What is the new name of AADSignInEventsBeta?', 'EntraIdSignInEvents'],
    ['How far back does advanced hunting reach in Defender data?', '30 days. With some licenses up to 90 since November 2026.'],
    ['How many rows can one result have?', '100,000, and no more than 64 MB.'],
    ['How long may one query run?', '10 minutes'],
    ['Which column do device actions need?', 'DeviceId'],
    ['Which columns do you need to quarantine a file?', 'DeviceId, plus SHA1 or SHA256.'],
    ['Which two columns name one copy of an email?', 'NetworkMessageId and RecipientEmailAddress'],
    ['What does Link to incident create?', 'An alert from the rows you selected, in a new or existing incident. Its detection source is Manual.'],
    ['Which data can guided mode query?', 'Defender data only.'],
    ['What does the query resources report show?', 'Who ran which queries, and how heavy they were.'],
  ],
  quiz: [
    { q: 'A user reports a suspicious link in an email. You must find out whether the user got through to the site. Which table do you query?', o: ['EmailUrlInfo', 'UrlClickEvents', 'EmailEvents', 'DeviceNetworkInfo'], a: 1, why: 'UrlClickEvents records the click and what Safe Links did. EmailUrlInfo only shows that the link was in the message.' },
    { q: 'You need the names of the devices tied to every High severity alert. How do you get them?', o: ['Query AlertInfo and project DeviceName', 'Query DeviceInfo and filter on ExposureLevel', 'Join AlertInfo with AlertEvidence on AlertId', 'Join AlertInfo with DeviceEvents on Timestamp'], a: 2, why: 'The severity is in AlertInfo and the devices are in AlertEvidence. AlertInfo has no DeviceName column.' },
    { q: 'A tool on a workstation sends its own queries to a domain controller to list all administrators. No other program starts. Which table shows it?', o: ['IdentityQueryEvents', 'IdentityDirectoryEvents', 'DeviceProcessEvents', 'CloudAppEvents'], a: 0, why: 'Lookups are in IdentityQueryEvents, seen from the domain controller. DeviceProcessEvents would only show a program such as net.exe, and there is none.' },
    { q: 'A manager wants a list of laptops that still have a certain CVE. Your query returns one row and no device names. Which table did you use by mistake?', o: ['DeviceTvmSoftwareInventory', 'DeviceTvmSoftwareVulnerabilitiesKB', 'DeviceTvmSoftwareVulnerabilities', 'DeviceInfo'], a: 1, why: 'The KB table describes each CVE once. The table without KB has a row for each affected device.' },
    { q: 'You find 14 devices with a bad file and want to isolate them at once, but the action is not available. What should you change?', x: 'DeviceFileEvents\n| where SHA1 == "<hash>"\n| summarize count() by DeviceName', o: ['Ask for the Global Administrator role', 'Save the query as a custom detection and wait for it to run', 'Look back 7 days instead of 30', 'Add DeviceId to the by part of the summarize'], a: 3, why: 'Device actions need DeviceId in the result. A custom detection could isolate too, but only when it next runs.' },
    { q: 'At 10:20 every analyst gets a message that the processing resources of the tenant are used up. What should you do?', o: ['Wait for the next 15-minute block, then check the query resources report', 'Give the analysts the Security Administrator role', 'Turn off custom detections until the evening', 'Shorten the retention of the workspace'], a: 0, why: 'The share is refilled in 15-minute blocks. The report shows which query was heavy. Permissions have nothing to do with it.' },
    { q: 'You copy a query for DeviceNetworkEvents that begins with where TimeGenerated > ago(1d). The query returns an error. What is the fix?', o: ['Use ago(24h)', 'Use Timestamp', 'Add tostring() around TimeGenerated', 'Remove the time filter'], a: 1, why: 'Defender tables use Timestamp, and Sentinel tables use TimeGenerated. Removing the filter makes the query slow.' },
    { q: 'An attacker made a rule that moves mail with the word "invoice" to a hidden folder. Where do you look for the time and the address it was made from?', o: ['EmailEvents', 'EmailPostDeliveryEvents', 'CloudAppEvents', 'SigninLogs'], a: 2, why: 'Creating a rule is an activity in Exchange Online, so it is in CloudAppEvents. EmailPostDeliveryEvents covers what Defender or an administrator moved.' },
    { q: 'You find eight rows that belong to an incident another analyst is working on. How do you add them to the case?', o: ['Save the query under Shared queries', 'Create a bookmark', 'Create a detection rule', 'Select the rows and use Link to incident'], a: 3, why: 'Link to incident turns the rows into an alert inside that incident. Bookmarks can no longer be created in the Defender portal.' },
    { q: 'A new colleague knows no KQL and wants to filter DeviceLogonEvents with menus. What do you suggest?', o: ['Guided mode', 'A function', 'The query resources report', 'A Sentinel workbook'], a: 0, why: 'Guided mode builds the query from conditions. It reads Defender data only, which is enough here.' },
    { q: 'Which question can DeviceNetworkEvents not answer?', o: ['Which program opened a connection', 'Which remote port was used', 'How many bytes were sent', 'Which device connected to an address'], a: 2, why: 'It has no size column. Firewall logs in CommonSecurityLog count the bytes.' },
    { q: 'You must search sign-ins to Entra ID over the last five months. The Sentinel workspace keeps them for a year. Which table and column do you use?', o: ['EntraIdSignInEvents and Timestamp', 'SigninLogs and TimeGenerated', 'SigninLogs and Timestamp', 'IdentityLogonEvents and Timestamp'], a: 1, why: 'The Defender tables do not reach back five months. SigninLogs goes back as far as the workspace keeps it, and its time column is TimeGenerated.' },
    { q: 'You want to delete copies of a phishing email from the result of a query. Which two columns name each copy? (Choose two.)', o: ['Subject', 'NetworkMessageId', 'SenderIPv4', 'RecipientEmailAddress', 'DeliveryAction'], a: [1, 3], why: 'One message to several people can have the same message ID in each mailbox, so you need the recipient too. A subject can belong to many messages.' },
    { q: 'A query with search "invoice.exe" stops with a message about the allowed size limit. What is the best change?', o: ['Name a few tables: search in (DeviceFileEvents, EmailAttachmentInfo) "invoice.exe"', 'Add take 100 at the end of the query', 'Run it again in guided mode', 'Replace search with print'], a: 0, why: 'Without table names, search reads everything. A take at the end does not help, because the reading comes first.' },
  ],
};
