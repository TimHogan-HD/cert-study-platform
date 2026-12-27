// Lesson 1.3d: threat indicators and custom log tables. The numbers come from the practice data in data.js.
const C = { list: '#3451d1', push: '#8e4ec6', ms: '#0e9f8e', hand: '#5b6475', log: '#d4890b', bad: '#c8333b' };
const BAD = 'let Bad = ThreatIntelIndicators\n| summarize arg_max(TimeGenerated, *) by Id\n| where IsActive;\n';

const data = {
  start: {
    problem: 'Three requests reach you in one morning. A partner shares a list of bad addresses that changes every day. The police send a spreadsheet once. And the script that watches the dock doors should store its records in Sentinel. There are eight ways in. How do you choose without learning them by heart?',
    idea: 'Ask two questions. <b>What is it?</b> A list of threats goes into the table that threat rules read, and an ordinary log goes into a table of its own. Then: <b>who can start the transfer?</b> Either Sentinel asks, or the other side sends, or a person does it once. A list of threats finds nothing by itself. A rule must compare it with your logs.',
    know: ['Choose the way in from what the data is and who can start the transfer', 'Explain why an indicator raises no alert by itself, and why it needs an end date', 'Match indicators with logs without counting old or cleared ones', 'Set up a table of your own that a scheduled rule can search', 'Tell from an error message where the setup is wrong'],
  },
  askEnd: {
    q: 'In spring, an attacker used the address 198.51.100.40, and you added it as an indicator <b>without an end date</b>. In autumn the hosting company rents the address to a small online shop. What happens?',
    o: [
      ['The indicator is removed when the attacker leaves', false, 'Who would tell Sentinel that the attacker has gone? It knows only what is written in the record.'],
      ['Visits to the shop raise alerts', true, 'The address is the same, and the rule compares only that. An end date, or somebody who clears old entries, keeps such false alerts away.'],
      ['Nothing, because the shop does no harm', false, 'The rule cannot see whether a visit does harm. What does it compare with the list?'],
      ['The shop is blocked for your users', false, 'An indicator in Sentinel does not stop traffic. It is a record in a table. What reads that table?'],
    ],
  },
  askStart: {
    q: 'Your own threat platform stands in an inner network. It may open connections to the internet, but <b>nobody can connect to it from outside</b>. Which way in can work?',
    o: [
      ['The TAXII connector, because Sentinel then asks the platform', false, 'Sentinel is outside. Can its question reach the platform?'],
      ['The TAXII connector, if you ask only once a day', false, 'How often does not matter if the first connection is refused. Who has to start it?'],
      ['The upload API, because the platform starts the transfer', true, 'The platform may go out, so it calls Sentinel and hands over the objects. With TAXII, Sentinel would have to come in.'],
      ['None, because threat data must always be fetched', false, 'Compare the first two rows of the table. In one of them, somebody other than Sentinel moves the data.'],
    ],
  },
  example: {
    title: 'A list from the insurance company', q: 'This case is made up. Contoso\'s insurer keeps a list of <b>file hashes</b> of known malware. A hash is a fingerprint of a file. The list changes every hour. You get a web address that returns it in the insurer\'s own JSON layout. JSON is a common text layout for data.',
    rows: [
      ['A list of bad files, from an online service.', 'An online service sounds like a codeless connector. But that fills a table of my own, and the rules for threat indicators do not look there. The question is what the data <b>is</b>: threats.', 'Leave out all ways in for ordinary logs.'],
      ['A web address, but no API root and no collection ID.', 'It is not a TAXII server, so Sentinel cannot ask it. A file import would work, but the list is old after an hour.', 'Let something of yours fetch the list and send it: the upload API.'],
      ['The list has the insurer\'s own layout.', 'The upload API takes only the STIX layout. Nobody translates it for me.', 'Write a small script that fetches, translates, and sends, up to 100 objects in a request.'],
      ['The script must sign in.', 'Nobody types a password for a script, so it needs an identity of its own. It adds threat objects to Sentinel, so its right must be on the workspace. Reading would not be enough.', 'Register an app, with the role <b>Microsoft Sentinel Contributor</b> on the workspace.'],
    ],
    end: 'threats or log, then who starts, then which layout, and only at the end which right.',
  },
  askOrder: {
    q: 'A colleague puts the lines in another order: first <code>where IsActive</code>, then <code>summarize arg_max(...) by Id</code>. What goes wrong?',
    o: [
      ['The address that was cleared comes back', true, 'Its newest row says "not active". That row is thrown away first. Then the older row, which still says "active", is the newest one <b>left</b>. So: first find the latest state of each indicator, and only then ask what that state is.'],
      ['Nothing, the order of the two lines does not matter', false, 'Follow the cleared address. It has an old row that says active, and a new row that says not active. Which of the two reaches the second line?'],
      ['Every indicator is counted twice', false, 'The second line still leaves one row for each Id. But which row does it have to choose from?'],
      ['The query stops with an error', false, 'It runs, and that is the danger: the result looks right. Think of an address with one active and one inactive row.'],
    ],
  },
  askKey: {
    q: 'With the old way, a script sent data with a <b>shared key</b>. A former employee still has a copy of that script. Why is this worse than with the new way?',
    o: [
      ['The old key can read every log in the workspace', false, 'The question here is about sending. The table says what somebody with the key may do. What could a stranger do to your logs with it?'],
      ['The old script can send larger calls', false, 'It can, but size is not the danger. Who can check which person or program is using the key?'],
      ['The old key works only from inside the company', false, 'Nothing ties the key to a place, which makes things worse. What does the service know about the sender?'],
      ['Whoever has the key can send made-up records', true, 'A key says nothing about who uses it, and it covers the whole workspace. An app is <b>one</b> known sender. It may send only through the collection rules on which it has a role, and you can take that role away.'],
    ],
  },
  recall: { id: '13d', items: [
    ['A new source is waiting. Which two questions do you ask first, and what does each answer decide?', 'What is it: threats or an ordinary log? That decides the table. Who can start the transfer: Sentinel, the other side, or a person once? That decides the way in.'],
    ['Why does one indicator have several rows, and how do you deal with it?', 'Rules look back 14 days at most, so Sentinel writes all indicators again every 7 to 10 days to keep them in view. Take the newest row for each Id first, and then keep the active ones.'],
    ['A script signs in and gets error 403. Why does a stronger role on the workspace not help?', 'Records go in through the data collection rule, and the right to send is checked there. The app needs Monitoring Metrics Publisher on that rule.'],
    ['You added a column to a custom table, and it stays empty. Why?', 'The collection rule has its own list of columns and drops what it does not know. The table and the rule must both be changed.'],
  ] },
  chain: {
    title: 'From a bad address to an alert', rows: [
      ['Source', 'Somebody finds a bad address', 'A sharing group, a company that sells lists, Microsoft, or you.', C.hand],
      ['Way in', 'It enters your workspace', 'Through a connector, a program, a file, or by hand.', C.list],
      ['Table', 'It is stored as one indicator', 'In <code>ThreatIntelIndicators</code>. Threat actors, attack patterns, and the links between them go to <code>ThreatIntelObjects</code>.', C.ms],
      ['Rule', 'A rule compares it with your logs', 'Did any device talk to this address? Did mail come from this domain?', C.push],
      ['Alert', 'A match raises an alert', 'With no rule, nothing happens. <b>An indicator alone never raises an alert.</b>', C.bad],
    ],
  },
  ways: {
    title: 'Ways in for threat indicators', layout: 'chips',
    cmp: { cols: ['Who moves the data', 'What it accepts', 'Choose it when'], rows: [
      ['Sentinel asks a server', 'Threat objects in STIX layout', 'You get an API root and a collection ID (a TAXII server)'],
      ['Your platform or script sends', 'Threat objects in STIX layout', 'A program of yours holds the list'],
      ['Sentinel, once you connect it', 'Indicators', 'You want the list of Microsoft'],
      ['You, once', 'CSV up to 50 MB: indicators. JSON up to 250 MB: any object', 'The list comes one time'],
      ['You, by hand', 'Any object', 'You found one thing yourself'],
    ] },
    items: [
      { k: 'TAXII connector', color: C.list, text: 'You enter the API root (the address of the server), the collection ID (which list), the sign-in, and how often to ask. Works with TAXII 2.0 and 2.1.' },
      { k: 'Upload API', color: C.push, text: 'In preview. Needs no connector, only an app in Microsoft Entra ID with the role Microsoft Sentinel Contributor. Up to 100 objects in a request and 100 requests a minute.' },
      { k: 'Defender Threat Intelligence', color: C.ms, text: 'Standard: public lists, free. Premium: also what Microsoft\'s own researchers find. Premium needs the license called MDTI API Access.' },
      { k: 'File import', color: C.hand, text: 'For a list that comes once. A file does not update itself.' },
      { k: 'By hand', color: C.hand, text: 'In the Defender portal: <b>Threat intelligence &gt; Intel explorer</b>. Give it a date when it ends, because addresses change owner.' },
    ],
  },
  logs: {
    title: 'Ways in for your own logs', layout: 'chips',
    cmp: { cols: ['Who moves the data', 'You make', 'Choose it when'], rows: [
      ['The agent on a server reads a text file', 'A table with TimeGenerated and RawData, and a collection rule', 'A program writes a log file and cannot be changed'],
      ['Your script or program sends', 'A table, a collection rule, and an app', 'Your code can call a web address'],
      ['Sentinel asks an online service', 'A connector definition', 'The service has an interface, and you want no server'],
    ] },
    items: [
      { k: 'Custom Logs via AMA', color: C.log, text: 'For text files. For some known programs, such as Apache and NGINX, you choose the name from a list and the table is named for you.' },
      { k: 'Logs Ingestion API', color: C.log, text: 'You decide the columns. A small query in the collection rule can clean each record before it is stored.' },
      { k: 'Codeless connector', color: C.log, text: 'Built with the Codeless Connector Framework: you describe the service in a file, and Sentinel does the asking. The table is made with the connector.' },
    ],
  },
  choose: { title: 'Connect eight sources at Contoso Freight' },
  newest: {
    title: 'Count indicators, not rows', q: 'ThreatIntelIndicators\n| summarize arg_max(TimeGenerated, *) by Id\n| where IsActive',
    notes: [
      'All rows. One indicator can have several.',
      '<b>Keep only the newest row for each Id.</b> <code>arg_max</code> finds the latest time, and the star keeps the other columns.',
      'Drop indicators that are no longer active. One address was cleared on December 10.',
    ],
  },
  hunt: {
    title: 'Try it: match indicators with logs', tasks: [
      { id: '13d-old', t: 'The silent rule', q: 'A colleague copied this rule from an old book. The real Sentinel shows no error, only nothing new. The table was replaced in 2025. <b>Repair it: use the new table and its columns, and list the active indicators with their value and confidence.</b> Keep only the newest row for each <code>Id</code>.', s: 'ThreatIntelligenceIndicator\n| summarize arg_max(TimeGenerated, *) by IndicatorId\n| where Active\n| project NetworkIP, ConfidenceScore', a: 'ThreatIntelIndicators\n| summarize arg_max(TimeGenerated, *) by Id\n| where IsActive\n| project ObservableValue, Confidence', hint: 'New names: <code>ThreatIntelIndicators</code>, <code>Id</code>, <code>IsActive</code>, <code>ObservableValue</code>, <code>Confidence</code>.', note: 'Seven active indicators. The old table gets no new data since July 31, 2025, so a rule that reads it stays quiet forever.' },
      { id: '13d-match', t: 'Too many hits', q: 'This match finds 188 connections to bad addresses. Most are false: 148 belong to an address that was cleared, and the rest are counted twice. <b>Match only with the newest, active indicators.</b>', s: 'CommonSecurityLog\n| join kind=inner ThreatIntelIndicators on $left.DestinationIP == $right.ObservableValue\n| summarize Hits = count() by SourceIP, DestinationIP', a: BAD + 'CommonSecurityLog\n| join kind=inner Bad on $left.DestinationIP == $right.ObservableValue\n| summarize Hits = count() by SourceIP, DestinationIP', hint: 'Start with <code>let Bad = ThreatIntelIndicators | summarize arg_max(TimeGenerated, *) by Id | where IsActive;</code> and join with <code>Bad</code>.', note: '20 connections, all from one laptop to 203.0.113.80. The cleared address was the company\'s own portal.' },
      { id: '13d-mail', t: 'Another log', q: 'Indicators can also be domains. <b>Count the messages in <code>EmailEvents</code> for each sender domain that is an active indicator.</b> The column is <code>SenderFromDomain</code>.', s: BAD + 'EmailEvents\n| ', a: BAD + 'EmailEvents\n| join kind=inner Bad on $left.SenderFromDomain == $right.ObservableValue\n| summarize count() by SenderFromDomain', hint: 'Join like before, but with <code>$left.SenderFromDomain</code>.', note: '14 messages with the false bank details, and 9 about prizes. The first has a confidence of 95, the second 50. A rule can use that number to set the severity.' },
    ],
  },
  make: {
    title: 'Create a custom table', fields: [
      { k: 'way', t: 'Send the data with', o: [['api', 'Logs Ingestion API'], ['ama', 'Custom Logs via AMA']] },
      { k: 'plan', t: 'Table plan', o: [['an', 'Analytics'], ['ba', 'Basic'], ['aux', 'Auxiliary (data lake)']] },
      { k: 'time', t: 'Time column', o: [['keep', 'Keep it as when'], ['now', 'TimeGenerated = now()'], ['map', 'TimeGenerated = when']], when: { way: 'api' } },
      { k: 'id', t: 'Number column', o: [['keep', 'Keep it as id'], ['ren', 'DoorEventId = id']], when: { way: 'api' } },
      { k: 'role', t: 'Role for the app', o: [['sen', 'Microsoft Sentinel Contributor, on the workspace'], ['pub', 'Monitoring Metrics Publisher, on the collection rule'], ['read', 'Log Analytics Reader, on the table']], when: { way: 'api' } },
      { k: 'cols', t: 'Columns', o: [['each', 'One for each value in the line'], ['raw', 'TimeGenerated and RawData']], when: { way: 'ama' } },
      { k: 'first', t: 'Make first', o: [['rule', 'The collection rule'], ['table', 'The table']], when: { way: 'ama' } },
    ],
    tasks: [
      { id: '13d-door', t: 'The dock script', q: 'Your script sends this record: <code>{ "when": "2026-12-14T13:05:00Z", "id": 4411, "door": 4, "state": "open" }</code>. It runs in the cloud and can call a web address. A <b>scheduled analytics rule</b> must search the table.', want: { way: 'api', plan: 'an', time: 'map', id: 'ren', role: 'pub' }, why: { way: 'The script can send its own records. There is no text file for an agent to read.', plan: 'Scheduled analytics rules need the data in the Analytics plan.', time: 'Every table needs TimeGenerated, and it should say when the door opened. With now() you would get the time when the record arrived.', id: 'The name id is reserved, so a custom table cannot have a column with that name. Give it a better one.', role: 'The app sends data through the collection rule, so it needs the right to publish there. A role on the workspace does not give it that.' }, note: 'The portal adds _CL to the name: DockDoors becomes DockDoors_CL. New rights can take up to 30 minutes to work.' },
      { id: '13d-bill', t: 'The billing file', q: 'The billing program writes one line of text for each event into a file on a Linux server. Nobody can change the program. A <b>scheduled analytics rule</b> must search the lines.', want: { way: 'ama', plan: 'an', cols: 'raw', first: 'table' }, why: { way: 'The program would have to call Microsoft itself, and nobody can change it. The agent can read its file.', plan: 'Scheduled analytics rules need the data in the Analytics plan.', cols: 'The agent delivers the time and the whole line. You split the line in your query, or with a transformation.', first: 'The rule asks for a table to send to, so the table must exist.' }, note: 'If the lines come through a log forwarder, the second column is called Message instead of RawData.' },
    ],
    end: 'A <b>transformation</b> is a small query in the collection rule. It runs on each record before it is stored: <code>source | project TimeGenerated = when, DoorEventId = id, door, state</code>',
  },
  reply: {
    title: 'The script gets an answer. What now?', items: [
      { q: 'Error 403. The sign-in worked, and the app has Microsoft Sentinel Contributor on the workspace.', o: ['Make a new secret for the app', 'Give the app Monitoring Metrics Publisher on the rule', 'Send fewer records in each of the calls to the service'], a: 1, why: '403 means: I know you, but you may not do this. The right to send is given on the collection rule.' },
      { q: 'Error 413. The script sends the records of a whole day in one call.', o: ['Split the data into calls of less than 1 MB', 'Wait 30 minutes and send the same call again', 'Change the table to the Basic plan'], a: 0, why: '413 means that the call is too big. The limit is 1 MB.' },
      { q: 'Error 429. Some calls work, others do not.', o: ['Rename the columns that are refused', 'Give the app a role with more rights on the workspace', 'Slow down and try again after a pause'], a: 2, why: '429 means too many calls in a short time.' },
      { q: 'The upload API for threat objects answers 200, but two indicators are missing.', o: ['Nothing is wrong, wait for ten days', 'Read the answer: it can name errors', 'The app has lost its role'], a: 1, why: 'For the upload API, 200 means that the request was received. Single objects can still be refused, and the answer names them.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const O = ['', 'Old: HTTP Data Collector API', 'New: Logs Ingestion API'], M = ['', 'Templates named "TI map"', 'Microsoft matching rule'];

export default {
  id: '1-3d', minutes: 50,
  summary: 'Choose the right way into Microsoft Sentinel for lists of known threats and for logs that no connector covers. Then match those threats with your logs, and build a table of your own.',
  sections: [
    { id: 'what', title: 'What a threat indicator is', covers: [0], html: `
<p class="lede">A threat indicator is a known bad address, domain, link, or file. Somebody else was attacked first and tells you what to look for.</p>
<div data-w="steps" data-d="chain"></div>
<div data-w="ask" data-d="askEnd"></div>
<div class="callout note"><b>Two names to know</b> <b>STIX</b> is the common layout for a record about a threat. <b>TAXII</b> is the common way to hand such records from one server to another.</div>` },
    { id: 'ways', title: 'The ways in', covers: [0, 1], html: `
<p class="lede">First ask: is it a list of threats, or an ordinary log? The first table is for threats, the second for logs. Then read down the first column: who moves the data?</p>
<p>You do not have to learn the rows. The ways differ in who starts the transfer. If Sentinel asks, it needs an address to go to. If your side sends, it needs an identity, so that not everybody can send.</p>
<div data-w="explorer" data-d="ways"></div>
<div data-w="explorer" data-d="logs"></div>
<div data-w="ask" data-d="askStart"></div>` },
    { id: 'choose', title: 'Choose for each source', covers: [0, 1], html: `
<p class="lede">The best way needs the least work of yours and still brings each change.</p>
<div data-w="worked" data-d="example"></div>
<p>Now your turn, with eight sources. Ask the same questions in the same order.</p>
<div data-w="intake" data-d="choose"></div>
<h3>Set up a connector for threat indicators</h3>
<ol class="dense">
<li>In the Content hub, install the solution <b>Threat Intelligence</b>. It brings the connectors, the rule templates, and a workbook. A workbook is a page of charts. You need Microsoft Sentinel Contributor on the resource group.</li>
<li>Open <b>Microsoft Sentinel &gt; Configuration &gt; Data connectors</b>, choose the connector, and connect.</li>
<li>If you want to filter, add <b>ingestion rules</b>. They change or drop indicators as they arrive, such as old ones with low confidence. They work for data connectors only, not for the upload API or items made by hand.</li>
<li>See the result in the Defender portal under <b>Threat intelligence &gt; Intel explorer</b>.</li></ol>` },
    { id: 'match', title: 'Match them with your logs', covers: [0], html: `
<p class="lede">The table is a diary, not a list. It keeps every state that an indicator ever had, so you must ask for the last one.</p>
<p>There is a reason for the many rows. A rule can look back 14 days at most. An indicator that was written once would then drop out of view. So Sentinel writes all of them again every 7 to 10 days.</p>
<div data-w="kqlflow" data-d="newest"></div>
<div data-w="ask" data-d="askOrder"></div>
<div data-w="kql" data-d="hunt"></div>
<h3>Rules that do the matching for you</h3>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Templates named "TI map"</th><th>Microsoft matching rule</th></tr></thead><tbody>
${row(M, 'Whose indicators', 'Yours, from every way in', 'Microsoft\'s')}
${row(M, 'Kind of rule', 'Scheduled', 'Threat intelligence')}
${row(M, 'Can you change it?', 'Yes', 'No, only on or off')}
${row(M, 'How many', 'One for each pair of log and indicator type', 'One')}
</tbody></table></div>
<p>Lesson <a href="#obj-1-4b">1.4b</a> shows how to set up and tune analytics rules.</p>` },
    { id: 'table', title: 'Make your own table', covers: [1], html: `
<p class="lede">When no connector fits, you define a table and tell Azure how to fill it. That makes two parts, and both must agree.</p>
<p>The <b>table</b> is the store, with a name and columns. The <b>data collection rule</b> is the door in front of it. It checks who may send, cleans each record, and lets through only the columns it knows. You make both in the Azure portal, in the Log Analytics workspace: <b>Tables &gt; Create &gt; New custom log (DCR based)</b>.</p>
<div class="scroll"><table class="t"><thead><tr><th>Rule</th><th>Detail</th></tr></thead><tbody>
<tr><td>The name ends in <code>_CL</code></td><td>It stands for custom log. The portal adds it for you. With other tools, you write it yourself.</td></tr>
<tr><td>There is a <code>TimeGenerated</code> column</td><td>Every table needs it. If your data has another name for the time, a transformation renames it.</td></tr>
<tr><td>Some column names are taken</td><td>Such as <code>id</code>, <code>Title</code>, <code>Type</code>, and <code>TenantId</code>.</td></tr>
<tr><td>You choose a plan</td><td><b>Analytics</b> is the default. Scheduled rules need it. Basic and Auxiliary are cheaper, for data you rarely search.</td></tr>
<tr><td>The rule knows the columns too</td><td>Change the table, and you must change the data collection rule as well.</td></tr>
</tbody></table></div>
<div data-w="form" data-d="make"></div>
<details class="deep"><summary>Step by step in the portal</summary><div><ol class="dense">
<li>In the Azure portal, open the Log Analytics workspace, then <b>Tables &gt; Create &gt; New custom log (DCR based)</b>. DCR stands for data collection rule.</li>
<li>Give it a name and a plan, and choose or make a collection rule.</li>
<li>Upload a sample record in JSON. The portal suggests the columns.</li>
<li>Edit the transformation if you need to, then create the table.</li>
<li>Register an app in Microsoft Entra ID and give it Monitoring Metrics Publisher on the collection rule.</li>
<li>In the script, use the address, the ID of the rule, and the stream name <code>Custom-DockDoors_CL</code>.</li></ol>
<p>The address is an endpoint of the collection rule itself, if the rule has the kind Direct. If not, you make a separate <b>data collection endpoint (DCE)</b>.</p></div></details>
<div data-w="pick" data-d="reply"></div>
<h3>Three jobs, three roles</h3>
<div class="scroll"><table class="t"><thead><tr><th>Job</th><th>Role</th></tr></thead><tbody>
<tr><td>Make the table</td><td>Log Analytics Contributor</td></tr>
<tr><td>Make the data collection rule</td><td>Monitoring Contributor</td></tr>
<tr><td>Send records (the app)</td><td><b>Monitoring Metrics Publisher</b>, on the data collection rule</td></tr>
</tbody></table></div>` },
    { id: 'old', title: 'Old names in study material', covers: [0, 1], html: `
<p class="lede">Both topics changed recently. Many older questions still give the old answer.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Old: HTTP Data Collector API</th><th>New: Logs Ingestion API</th></tr></thead><tbody>
${row(O, 'Sign-in', 'Workspace ID and a shared key', 'An app in Microsoft Entra ID')}
${row(O, 'Who may send', 'Anyone who has the key', 'Only an app with a role on the rule')}
${row(O, 'Columns', 'Created automatically from the data', 'You define them')}
${row(O, 'Clean records on the way in', 'No', 'Yes, with a transformation')}
${row(O, 'Largest call', '30 MB', '1 MB')}
${row(O, 'Support', 'Ended September 14, 2026', 'Current')}
</tbody></table></div>
<div data-w="ask" data-d="askKey"></div>
<div class="callout trap"><b>Exam trap</b> The table <code>ThreatIntelligenceIndicator</code> gets no new data since July 31, 2025. A rule that reads it shows no error. The new table is <code>ThreatIntelIndicators</code>.</div>
<p>The connector <b>Threat Intelligence Platforms</b> is also on its way out. It takes indicators only. Its place is taken by the upload API.</p>
<details class="deep"><summary>More limits worth knowing</summary><div><ul class="dense">
<li>A workspace can have 500 custom tables, and a table 500 columns.</li>
<li>A column name has 2 to 45 characters, starts with a letter, and uses letters, digits, and underscores.</li>
<li>If you add a column to a built-in table, its name ends in <code>_CF</code>.</li>
<li>The Logs Ingestion API takes 2 GB and 12,000 calls a minute for each collection rule.</li>
<li>On indicators from a partner you can change only the tags, the end date, the confidence, and whether they are revoked.</li></ul></div></details>
<details class="deep"><summary>Who may see an indicator: the traffic light</summary><div><p>Shared records carry a color of the Traffic Light Protocol. White may be public. Green stays inside the community. Amber stays inside your organization. Red stays with the people who were told.</p></div></details>` },
  ],
  data, widgets: { intake: (el, d) => import('./fig-1-3d.js').then(m => m.intake(el, d)) },
  traps: [
    'An indicator alone raises no alert. A rule must compare it with your logs.',
    'TAXII means that Sentinel asks. The upload API means that your side sends.',
    'Threat actors come in through TAXII or the upload API, not through the old platforms connector.',
    'One indicator has many rows. Keep the newest row for each Id.',
    'ThreatIntelligenceIndicator is the old table. It gets no new data and shows no error.',
    'Ingestion rules work for data connectors only, not for the upload API.',
    'To send logs, the app needs Monitoring Metrics Publisher on the data collection rule. Sentinel Contributor does not help.',
    'A new column in the table stays empty until the data collection rule knows it too.',
  ],
  cards: [
    ['What is a threat indicator?', 'A known bad address, domain, link, or file hash.'],
    ['What is STIX?', 'A common layout for records about threats.'],
    ['What is TAXII?', 'A common way to hand threat records from one server to another.'],
    ['Which two values do you need for a TAXII server?', 'The API root and the collection ID.'],
    ['Which TAXII versions does Sentinel read?', '2.0 and 2.1'],
    ['Which role does the app for the upload API need?', 'Microsoft Sentinel Contributor on the workspace.'],
    ['How many objects fit in one upload API request?', '100'],
    ['Which table holds indicators?', 'ThreatIntelIndicators'],
    ['Which table holds threat actors and attack patterns?', 'ThreatIntelObjects'],
    ['Which old table gets no new indicators since July 31, 2025?', 'ThreatIntelligenceIndicator'],
    ['How do you keep the newest row for each indicator?', 'summarize arg_max(TimeGenerated, *) by Id'],
    ['Why does an indicator have many rows?', 'Each change adds a row, and Sentinel writes all of them again every 7 to 10 days.'],
    ['What are the templates named "TI map" for?', 'They compare your own indicators with one kind of log each.'],
    ['What does the name of a custom table end in?', '_CL'],
    ['Which column must every table have?', 'TimeGenerated'],
    ['Which plan does a table need for scheduled analytics rules?', 'Analytics.'],
    ['Which role lets an app send data with the Logs Ingestion API?', 'Monitoring Metrics Publisher, on the data collection rule.'],
    ['What is the largest call to the Logs Ingestion API?', '1 MB'],
    ['Which columns does a table for Custom Logs via AMA have?', 'TimeGenerated and RawData.'],
    ['What replaced the HTTP Data Collector API?', 'The Logs Ingestion API.'],
  ],
  quiz: [
    { q: 'A sharing group for your industry gives you an API root, a collection ID, and a sign-in. You want its indicators in Sentinel. What do you set up?', o: ['The upload API', 'The TAXII connector', 'A custom table with a data collection rule', 'The Defender Threat Intelligence connector'], a: 1, why: 'API root and collection ID describe a TAXII server, and the connector asks it by itself. The upload API would need a program that fetches and sends.' },
    { q: 'Your threat intelligence platform must send indicators and threat actors to Sentinel. Which route fits?', o: ['The Threat Intelligence Platforms connector', 'A CSV file import', 'The upload API', 'The Logs Ingestion API'], a: 2, why: 'The upload API takes all kinds of threat objects. The older platforms connector and CSV files hold indicators only.' },
    { q: 'You connected a feed. ThreatIntelIndicators fills up, and firewall logs show traffic to one of the addresses. There is no alert. What is missing?', o: ['An analytics rule that compares the two', 'A premium threat intelligence license', 'A longer retention time for the indicators', 'An ingestion rule for the feed'], a: 0, why: 'Indicators do nothing until a rule matches them with logs. The templates named "TI map" do this.' },
    { q: 'What is wrong with this rule?', x: 'ThreatIntelligenceIndicator\n| where TimeGenerated > ago(14d)\n| where Active', o: ['It needs a join to the Syslog table', 'It reads a table that gets no new data', 'Its look-back is too long for indicators', 'It must run as a near real time rule'], a: 1, why: 'New data goes to ThreatIntelIndicators only. The old table stopped on July 31, 2025, and a query on it gives no error.' },
    { q: 'A report says that you have 48,000 indicators. The threat intelligence page shows 12,000. What is the reason?', o: ['The page hides indicators from partners', 'Three of four indicators have been revoked', 'The report counts rows, and each indicator has several', 'The page shows only the last 7 days'], a: 2, why: 'Sentinel adds rows when an indicator changes and again every 7 to 10 days. Keep the newest row for each Id before you count.' },
    { q: 'A script signs in and calls the Logs Ingestion API. It gets error 403. The app has the role Microsoft Sentinel Contributor on the workspace. What do you do?', o: ['Give it Owner on the workspace', 'Give it Monitoring Metrics Publisher on the data collection rule', 'Give it Log Analytics Contributor on the table', 'Give it Security Administrator in Microsoft Entra ID'], a: 1, why: 'The right to send is checked on the data collection rule. Roles on the workspace allow other things, however strong they are.' },
    { q: 'A program on a Linux server writes a text file that you want in Sentinel. The program cannot be changed. What do you use?', o: ['Syslog via AMA', 'The Logs Ingestion API', 'A codeless connector', 'Custom Logs via AMA'], a: 3, why: 'The agent reads the file and sends its lines to your table. Syslog via AMA takes only messages that go through the syslog daemon.' },
    { q: 'You create the table DockDoors in the portal with the option New custom log. Under which name do you query it?', o: ['DockDoors', 'Custom_DockDoors', 'DockDoors_CL', 'DockDoors_CF'], a: 2, why: 'Custom tables end in _CL, and the portal adds that by itself. The ending _CF is for a column added to a built-in table.' },
    { q: 'A new column in your custom table is always empty, although the script sends it. What do you check?', o: ['The columns in the data collection rule', 'The daily limit of the workspace', 'The plan of the custom table', 'The role of the app'], a: 0, why: 'The rule has its own list of columns and drops what it does not know. If the role were wrong, no data would arrive at all.' },
    { q: 'A scheduled analytics rule must run on your new custom table. Which plan do you choose?', o: ['Basic', 'Auxiliary', 'Any plan, if the retention is long enough', 'Analytics'], a: 3, why: 'Scheduled rules need the data in the Analytics plan. The cheaper plans are for data that you rarely search.' },
    { q: 'You find one bad domain during an investigation. No list has it. What is the fastest way to use it in your threat intelligence rules?', o: ['Add it by hand in Intel explorer', 'Write it to a custom table', 'Send it with a script to the upload API', 'Ask the sharing group to add it to its TAXII server'], a: 0, why: 'Typing in one item takes a minute, and it lands in the same table as all the others. The rules do not look in a custom table.' },
    { q: 'You want to drop indicators with low confidence before they are stored. For which source does an ingestion rule work?', o: ['Objects sent with the upload API', 'Indicators typed in by an analyst', 'Indicators from the TAXII connector', 'Records sent with the Logs Ingestion API'], a: 2, why: 'Ingestion rules apply to data connectors only. A program that uses the upload API must filter before it sends.' },
    { q: 'You move a script from the HTTP Data Collector API to the Logs Ingestion API. Which two things change? (Choose two.)', o: ['The script signs in with an app in place of a shared key', 'Columns are now created automatically', 'You define the table and its columns first', 'One call can now hold 30 MB', 'The script must run on an Azure virtual machine'], a: [0, 2], why: 'The new way uses an app, and you define the columns. Columns created automatically and calls of 30 MB belong to the old way.' },
    { q: 'An online service offers an interface that must be asked for new records. You do not want to run any server or code. What do you build?', o: ['A log forwarder with the CEF via AMA connector', 'A script that uses the Logs Ingestion API', 'A connector with the Codeless Connector Framework', 'A TAXII server that holds the records'], a: 2, why: 'Sentinel then does the asking for you. A script would work too, but somebody has to run it somewhere.' },
  ],
};
