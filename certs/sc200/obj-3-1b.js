// Lesson 3.1b: joins, time windows, newest state, packed columns, and patterns over time. Second lesson for the skill
// "Identify threats by using Kusto Query Language (KQL)". All rows and counts come from running the queries on data.js.
import { joinkinds, beforeafter, beat } from './fig-3-1b.js';
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b' };

const PEOPLE = { 'priya.nair': '--d4', 'mei.tanaka': '--d1', 'ana.silva': '--d3' };
const HUES = { '192.0.2.60': '--d1', '198.51.100.23': '--d3', '198.51.100.77': '--d2', '203.0.113.80': '--d5' };
const TI = 'ThreatIntelIndicators\n| where ObservableKey == "ipv4-addr:value"\n';
const RULES = 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| where AccountDisplayName == "Priya Nair"';
const SSH = 'Syslog\n| where SyslogMessage has "Failed password"\n| project SyslogMessage\n| take 3';

const data = {
  start: {
    problem: 'The log says: "Priya signed in from the Netherlands, successful." Is that an attack or a business trip? The row does not tell you. You read 100 more rows, each just as harmless. What is missing?',
    idea: 'One row seldom looks bad. It looks bad <b>next to another row</b>. Every step in this lesson puts the right rows next to each other, so that you can compare them:',
    points: ['The sign-in, and the click three minutes before', 'Today, and the past week without that country', 'One connection, and the same one every five minutes'],
    know: ['Choose the kind of join by asking which rows you must not lose', 'Compare today with the past, and find what is new', 'Use only the latest state of something that changes', 'Get values out of packed columns', 'Tell a program on a timer from a person'],
  },
  askKind: {
    q: 'You join sign-ins with a list of stolen accounts, and you write no kind. Priya has two sign-ins in the log, but your result shows one. Why is this mistake so easy to miss?',
    o: [
      ['Nothing is lost. A join always gives one row for each person', false, 'Compare <b>inner</b> and <b>innerunique</b> in the figure above. How often does Priya appear in each?'],
      ['It looks complete, and nothing says that a row is gone', true, 'Without a kind, the join keeps only one left row for each key, and the lost one could matter. Always write the kind: <code>kind=inner</code> if every event counts.'],
      ['The error message appears only at the end of the result', false, 'There is no error, because the query is valid. So how would you notice that something is missing?'],
      ['The missing sign-in is in the columns on the right', false, 'The right side holds the list of accounts. Sign-ins are on the left. What happens to left rows that share the same key?'],
    ],
  },
  example: {
    title: 'What is new since Monday?', q: 'The question: <b>since Monday, who signed in from a country that they had never signed in from before?</b> The numbers are the real row counts of the practice data.',
    rows: [
      ['"Since Monday, signed in"', 'First the new rows. Only sign-ins that worked: a failed one shows where someone knocked, and not who got in.', '<code>SigninLogs</code><br><code>| where ResultType == "0"</code><br><code>| where TimeGenerated >= datetime(2026-12-14)</code><br><b>39 rows</b>'],
      ['"Never before"', ['I could look for every country except the US. But that is only my guess of what is normal.', 'The log <b>knows</b> what was normal', 'So I make a second list from the days before'], ['<code>let Before = SigninLogs</code> with the same filter, but:', '<code>TimeGenerated &lt; datetime(2026-12-14)</code>', 'then <code>| distinct UserPrincipalName, Location;</code>', '<b>13 rows</b>: 12 people, and Mei twice, because of Canada']],
      ['Two lists. I want the new rows that have <b>no</b> partner in the past.', ['"No partner" is <code>leftanti</code>. But a partner on what?', '<b>On the person alone:</b> 0 rows, because all of them signed in last week', '<b>On the person and the country:</b> right, because the two together are new'], '<code>| join kind=leftanti Before on UserPrincipalName, Location</code><br><b>2 rows</b>: Priya, Netherlands, 08:34 and 09:18'],
    ],
    query: 'let Before = SigninLogs\n    | where ResultType == "0"\n    | where TimeGenerated < datetime(2026-12-14)\n    | distinct UserPrincipalName, Location;\nSigninLogs\n| where ResultType == "0"\n| where TimeGenerated >= datetime(2026-12-14)\n| join kind=leftanti Before on UserPrincipalName, Location',
    end: 'one list of now, one list of before, and <code>leftanti</code> on everything that makes something "the same". New is not proof. It is a short list that is worth a question.',
  },
  askBase: {
    q: 'It is Tuesday, 09:00. A colleague runs the same query, but splits the time at <code>ago(1d)</code> and not at Monday 00:00. The result is <b>empty</b>. Why?',
    o: [
      ['The attacker did not sign in during the last 24 hours', false, 'One of the two sign-ins was on Monday at 09:18, so it is inside the last 24 hours. What does the query compare it with?'],
      ['ago() cannot be used inside a let', false, 'It can, and the next exercises do it. On which side of the split does the sign-in at 08:34 fall now?'],
      ['The join needs kind=inner to find new rows', false, 'That would keep the pairs that <b>do</b> match. The kind is right. Look at what is in <code>Before</code>.'],
      ['The first sign-in of the attack now counts as normal', true, 'The split is now Monday 09:00, so 08:34 is part of the past. The past must end <b>before</b> the attack began. Not sure when that was? Go back further.'],
    ],
  },
  askState: {
    q: 'You put <code>where IsActive == true</code> <b>before</b> the <code>arg_max</code>. What happens to the withdrawn address 192.0.2.60?',
    o: [
      ['It is back on the list of bad addresses', true, 'The filter removes the newest row, which says "withdrawn". Now an old row is the newest, and it says "active". First find the latest state, and then test it.'],
      ['It is gone, because arg_max keeps only the newest row', false, 'It keeps the newest of the rows that it <b>receives</b>. Look at the figure: which of the two rows passes the filter?'],
      ['It appears twice', false, '<code>arg_max</code> gives one row for each address, whatever comes before. The question is which row that is.'],
    ],
  },
  askSpread: {
    q: 'A laptop opens the company portal 20 times in one afternoon. The gaps are 300 seconds <b>on average</b>, just like those of the attacker\'s program. This case is made up. What would tell the two apart?',
    o: [
      ['The number of connections', false, 'A busy person can reach a high number too. Look at the marks in the figure: what differs between the two lanes?'],
      ['Nothing. The same average means that both are programs', false, 'One gap of 10 seconds and one of 590 seconds also give 300 on average. What does an average hide?'],
      ['How much the gaps differ from each other', true, 'A person leaves gaps of ten seconds and of an hour, a timer nearly equal ones. The average hides this. The standard deviation, <code>Spread</code> in the next query, shows it.'],
      ['The time of the first connection', false, 'Both can start at any time. The pattern is in what follows. How would you describe the gaps of a timer?'],
    ],
  },
  recall: { id: '31b', items: [
    ['How do you choose the kind of a join?', ['Ask which rows you must not lose:', '<b>Only pairs:</b> <code>inner</code>', '<b>Everything on the left, with details if there are any:</b> <code>leftouter</code>', '<b>Only what has no partner:</b> <code>leftanti</code>']],
    ['Why is a join on the person not enough to show that a click led to a sign-in?', ['A join compares keys and knows nothing about time.', '<b>The problem:</b> it also pairs the click with sign-ins of last week', '<b>The fix:</b> a <code>where</code> with <code>between</code> keeps those that came shortly after']],
    ['How would you find something that was never there before?', ['Compare two lists:', 'Make one list of now and one of the past', 'Keep the rows of now without a match, with <code>leftanti</code>', 'The past must end before the attack began']],
    ['Why do you filter on the state after arg_max, and not before?', 'If the filter removes the newest row, an old row takes its place and gives you a state that is no longer true.'],
    ['How do you tell a beacon from a person?', 'By the gaps. A timer leaves nearly the same gap each time, so the spread is small compared with the average. A person does not.'],
  ] },
  kinds: {
    title: 'Two small lists, joined seven ways', on: 'User',
    left: 'SigninLogs\n| where IPAddress != "192.0.2.10" and ResultType == "0"\n| project Time = format_datetime(TimeGenerated, "MM-dd HH:mm"), User = tostring(split(UserPrincipalName, "@")[0]), Location',
    right: 'UrlClickEvents\n| where Url has "contoso-billing.example"\n| project User = tostring(split(AccountUpn, "@")[0]), ActionType',
    names: ['Left: sign-ins from outside the office', 'Right: clicks on the bad link'], hues: PEOPLE,
    kinds: [
      ['inner', 'Every pair that matches', 'Priya has two sign-ins and one click, so there are two pairs. Mei and Ana have no partner and are gone.'],
      ['innerunique', 'One left row per key, then its matches', 'This is what you get if you write no kind. One of Priya\'s two sign-ins is missing.'],
      ['leftouter', 'Every left row, matched or not', 'Use it to add details without losing rows. Where nothing matches, the right side is empty.'],
      ['leftanti', 'Left rows with no match', 'Use it for "new" or "missing". Mei signed in from outside but never touched the link.'],
      ['leftsemi', 'Left rows that have a match', 'Works like a filter: no columns come from the right side.'],
      ['rightanti', 'Right rows with no match', 'Ana selected the link but has no sign-in from outside.'],
      ['fullouter', 'Everything from both sides', 'Rarely needed. Rows without a partner have empty columns on one side.'],
    ],
    end: 'The column you join on comes back twice. The right one gets a 1 at the end: <code>User1</code>. Two more kinds, <code>rightouter</code> and <code>rightsemi</code>, are the mirror images of the left ones.',
  },
  union: { q: 'union withsource=Source DeviceLogonEvents, IdentityLogonEvents\n| where Timestamp > ago(1d)\n| where AccountName == "svc-backup"\n| project Timestamp, Source, DeviceName, ActionType\n| sort by Timestamp asc' },
  mailState: { q: 'EmailEvents\n| summarize arg_max(TimeGenerated, *) by NetworkMessageId, RecipientEmailAddress\n| where LatestDeliveryLocation == "Inbox/folder"' },
  joins: {
    title: 'Try it: joins', tasks: [
      { id: '31b-inner', t: 'Alerts and people', q: '<code>AlertInfo</code> has the title and severity, <code>AlertEvidence</code> has the people. <b>For each alert with High severity, show the title and the user.</b> Every pair counts.', s: 'AlertInfo\n| where Severity == "High"\n| join kind= (\n    AlertEvidence\n    | where EntityType == "User"\n    | project AlertId, AccountUpn\n) on AlertId\n| project Title, AccountUpn', a: 'AlertInfo\n| where Severity == "High"\n| join kind=inner (\n    AlertEvidence\n    | where EntityType == "User"\n    | project AlertId, AccountUpn\n) on AlertId\n| project Title, AccountUpn', hint: 'Every matching pair is <code>kind=inner</code>.', note: 'Five alerts, six rows: one alert names two users.' },
      { id: '31b-outer', t: 'Keep them all', q: '<b>List all nine alerts, with the device if there is one.</b> The query below loses the alerts that have no device. Change one word.', s: 'AlertInfo\n| join kind=inner (\n    AlertEvidence\n    | where EntityType == "Machine"\n    | project AlertId, DeviceName\n) on AlertId\n| project Title, DeviceName', a: 'AlertInfo\n| join kind=leftouter (\n    AlertEvidence\n    | where EntityType == "Machine"\n    | project AlertId, DeviceName\n) on AlertId\n| project Title, DeviceName', hint: 'You want every row from the left, matched or not.', note: 'Eleven rows for nine alerts, because two alerts name two devices each. The four without a device are about email and accounts.' },
      { id: '31b-names', t: 'Different names', q: 'The key can have a different name on each side. <b>Which people received the email "Updated bank details" and then selected its link?</b> Show the mailbox and what happened.', s: 'EmailEvents\n| where Subject == "Updated bank details"\n| join kind=inner (\n    UrlClickEvents\n    | where Url has "contoso-billing.example"\n) on \n| project RecipientEmailAddress, ActionType', a: 'EmailEvents\n| where Subject == "Updated bank details"\n| join kind=inner (\n    UrlClickEvents\n    | where Url has "contoso-billing.example"\n) on $left.RecipientEmailAddress == $right.AccountUpn\n| project RecipientEmailAddress, ActionType', hint: 'Write <code>on $left.RecipientEmailAddress == $right.AccountUpn</code>.', note: 'Two of 14 people. Priya got through, and Ana was blocked.' },
      { id: '31b-anti', t: 'Did not click', q: '<b>Who received that email and never selected the link?</b> Show the mailbox only.', s: 'EmailEvents\n| where Subject == "Updated bank details"\n| join kind=inner (\n    UrlClickEvents\n    | where Url has "contoso-billing.example"\n) on $left.RecipientEmailAddress == $right.AccountUpn\n| project RecipientEmailAddress', a: 'EmailEvents\n| where Subject == "Updated bank details"\n| join kind=leftanti (\n    UrlClickEvents\n    | where Url has "contoso-billing.example"\n) on $left.RecipientEmailAddress == $right.AccountUpn\n| project RecipientEmailAddress', hint: 'Left rows with <b>no</b> match is <code>leftanti</code>.', note: 'Twelve people who need a warning, not a new password.' },
    ],
  },
  window: {
    title: 'Who signed in within an hour of a bad click?',
    q: 'UrlClickEvents\n| where ActionType == "ClickAllowed" and ThreatTypes has "Phish"\n| project ClickTime = Timestamp, AccountUpn\n| join kind=inner (\n    SigninLogs\n    | where ResultType == "0"\n    | project SigninTime = TimeGenerated, UserPrincipalName, IPAddress, Location\n) on $left.AccountUpn == $right.UserPrincipalName\n| where SigninTime between (ClickTime .. (ClickTime + 1h))\n| project ClickTime, SigninTime, IPAddress, Location',
    notes: [
      'Every click on a link in email, Teams, and Office apps.',
      'Keep clicks that got through to a phishing page.',
      'Rename the time. After the join there are two times, and the names must say which is which.',
      'Add every sign-in of the same person. A join knows nothing about time, so this includes the whole week.',
      'Keep sign-ins from the click until one hour later. <b>This line turns a match into a sequence.</b>',
      'Keep what you need to read.',
    ],
    result: 'What comes out',
    end: 'Two sign-ins from the Netherlands, 3 and 47 minutes after the click. Without the time line, normal sign-ins from last week would look like evidence.',
  },
  times: {
    title: 'Try it: let and time windows', tasks: [
      { id: '31b-let', t: 'New addresses', q: '<b>Which outside address was contacted in the last day, but never before that?</b> <code>Before</code> already holds the older addresses. Finish the query.', s: 'let Before = DeviceNetworkEvents\n    | where Timestamp < ago(1d)\n    | distinct RemoteIP;\nDeviceNetworkEvents\n| where Timestamp > ago(1d)\n| distinct RemoteIP\n| ', a: 'let Before = DeviceNetworkEvents\n    | where Timestamp < ago(1d)\n    | distinct RemoteIP;\nDeviceNetworkEvents\n| where Timestamp > ago(1d)\n| distinct RemoteIP\n| join kind=leftanti Before on RemoteIP', hint: 'New means: here now, with no match in the past. That is <code>join kind=leftanti Before on RemoteIP</code>.', note: 'One address, the attacker\'s. This is the most useful hunting pattern in the course.' },
      { id: '31b-after', t: 'After the click', q: 'Priya\'s click was at 08:31:10. <b>What happened in Priya\'s Microsoft 365 account in the hour after it?</b> Count the events for each <code>ActionType</code> and <code>IPAddress</code>.', s: 'let Click = datetime(2026-12-14 08:31:10);\nCloudAppEvents\n| where AccountId =~ "priya.nair@contoso.com"\n| where ', a: 'let Click = datetime(2026-12-14 08:31:10);\nCloudAppEvents\n| where AccountId =~ "priya.nair@contoso.com"\n| where Timestamp between (Click .. (Click + 1h))\n| summarize Events = count() by ActionType, IPAddress', hint: '<code>where Timestamp between (Click .. (Click + 1h))</code>, then summarize with <code>count()</code> by the two columns.', note: 'A new inbox rule, 23 reads of the mailbox, and permission for an app, all from the attacker\'s address. The one changed file came from the office: that was Priya.' },
      { id: '31b-run', t: 'Mail to program', q: 'An attachment and a program are the same file if their fingerprint, <code>SHA256</code>, is the same. <b>Which attached file was later run, on which device, and by whom?</b>', s: 'EmailAttachmentInfo\n| project MailTime = Timestamp, SHA256, FileName\n| join kind=inner (\n    DeviceProcessEvents\n    | where isnotempty(SHA256)\n    | project RunTime = Timestamp, SHA256, DeviceName, AccountName\n) on SHA256\n| ', a: 'EmailAttachmentInfo\n| project MailTime = Timestamp, SHA256, FileName\n| join kind=inner (\n    DeviceProcessEvents\n    | where isnotempty(SHA256)\n    | project RunTime = Timestamp, SHA256, DeviceName, AccountName\n) on SHA256\n| where RunTime > MailTime\n| project FileName, DeviceName, AccountName', hint: 'The join is done. Keep rows where <code>RunTime &gt; MailTime</code>, then project the three columns.', note: 'RemoteSupport.exe, run by Sam on Priya\'s laptop less than three minutes after the email.' },
    ],
  },
  newest: {
    title: 'arg_max: from every change to the latest state', wide: true, parts: [
      { t: 'Before: a new row each time a known bad address changes', hues: HUES, q: `${TI}| project Address = ObservableValue, TimeGenerated, Confidence, IsActive\n| sort by Address asc, TimeGenerated asc` },
      { t: 'After: only the newest row for each address', hues: HUES, code: '| summarize arg_max(TimeGenerated, *) by Address', q: `${TI}| project Address = ObservableValue, TimeGenerated, Confidence, IsActive\n| summarize arg_max(TimeGenerated, *) by Address\n| sort by Address asc` },
    ],
    end: '192.0.2.60 was on the list once, and was then withdrawn. It is the company\'s own portal, so a match with the old row would be a false alarm.',
  },
  latest: {
    title: 'Try it: the latest state', tasks: [
      { id: '31b-state', t: 'Quiet devices', q: '<code>DeviceInfo</code> gets a new row for each device every day. <b>Which devices are not "Active" in their newest row?</b> Show the device and its <code>SensorHealthState</code>.', s: 'DeviceInfo\n| summarize \n| where SensorHealthState != "Active"\n| project DeviceName, SensorHealthState', a: 'DeviceInfo\n| summarize arg_max(Timestamp, *) by DeviceName\n| where SensorHealthState != "Active"\n| project DeviceName, SensorHealthState', hint: '<code>summarize arg_max(Timestamp, *) by DeviceName</code>', note: 'Only SQL-01, and its state is empty: it was never connected to Defender. An attacker there would not be seen.' },
      { id: '31b-ti', t: 'False matches', q: 'This compares connections with the list of bad addresses, and reports 14 rows. Most are wrong, because it uses old rows of the list. <b>Use the newest row for each <code>Id</code>, and only active ones.</b>', s: 'let Bad = ThreatIntelIndicators\n    | where ObservableKey == "ipv4-addr:value"\n    | project RemoteIP = ObservableValue, Confidence;\nDeviceNetworkEvents\n| join kind=inner Bad on RemoteIP\n| summarize Connections = count() by DeviceName, RemoteIP, Confidence', a: 'let Bad = ThreatIntelIndicators\n    | summarize arg_max(TimeGenerated, *) by Id\n    | where IsActive == true\n    | where ObservableKey == "ipv4-addr:value"\n    | project RemoteIP = ObservableValue, Confidence;\nDeviceNetworkEvents\n| join kind=inner Bad on RemoteIP\n| summarize Connections = count() by DeviceName, RemoteIP, Confidence', hint: 'Add two lines straight after <code>ThreatIntelIndicators</code>: the arg_max by <code>Id</code>, then <code>where IsActive == true</code>.', note: 'From 14 rows to one, and it is the real one.' },
    ],
  },
  expand: {
    title: 'mv-expand: one packed cell becomes four rows', wide: true, parts: [
      { t: 'Before: one event. The settings of the rule are packed into one cell.', q: `${RULES}\n| project Person = AccountDisplayName, Parameters = RawEventData.Parameters` },
      { t: 'After: one row for each setting', code: '| mv-expand P = RawEventData.Parameters\n| project Person = AccountDisplayName, Name = tostring(P.Name), Value = tostring(P.Value)', q: `${RULES}\n| mv-expand P = RawEventData.Parameters\n| project Person = AccountDisplayName, Name = tostring(P.Name), Value = tostring(P.Value)` },
    ],
    end: 'Every email with the word "bank" goes to a folder nobody opens, marked as read. The attacker hides the replies from Priya.',
  },
  parse: {
    title: 'parse: columns out of a sentence', wide: true, parts: [
      { t: 'Before: a line of text from a Linux server', q: SSH },
      { t: 'After: name the parts, and give the text between them', code: '| parse SyslogMessage with * "for " User " from " SourceIP " port " Port:int " " *', q: `${SSH}\n| parse SyslogMessage with * "for " User " from " SourceIP " port " Port:int " " *\n| project User, SourceIP, Port` },
    ],
    end: 'The star means "anything". Lines that do not fit the pattern stay, with empty columns. <code>parse-where</code> drops them.',
  },
  tools: {
    title: 'The right tool for a packed column', layout: 'chips',
    cmp: { cols: ['Use it when', 'Rows', 'Example'], rows: [
      ['You know the name of the value inside', 'Same', 'LocationDetails.city'],
      ['You will group, join, or compare it', 'Same', 'tostring(LocationDetails.city)'],
      ['The column is text that looks like {"a": 1}', 'Same', 'parse_json(AdditionalFields)'],
      ['The cell holds a list', 'More: one for each item', 'mv-expand P = RawEventData.Parameters'],
      ['The cell is a sentence with a fixed shape', 'Same', 'parse Message with * "from " Address " " *'],
    ] },
    items: [
      { k: 'A dot', color: C.shape, text: 'Goes one level into the cell: <code>DeviceDetail.operatingSystem</code>. Names inside are case-sensitive, and a wrong one gives an empty value, not an error.' },
      { k: 'tostring()', color: C.shape, text: 'A value from a dynamic column has no fixed type. <code>summarize ... by</code> and <code>join ... on</code> refuse it until you give it one.' },
      { k: 'parse_json()', color: C.group, text: 'In most Defender tables <code>AdditionalFields</code> is plain text. This opens it, and after that a dot works.' },
      { k: 'mv-expand', color: C.order, text: 'Multi-value expand. Counting rows after it counts items, not events.' },
      { k: 'parse', color: C.cut, text: 'Easier to read than a regular expression, and Microsoft recommends it over one.' },
    ],
  },
  open: {
    title: 'Try it: open the packed columns', tasks: [
      { id: '31b-city', t: 'City', q: '<code>LocationDetails</code> holds the city, state, and country. <b>How many sign-ins worked from each city?</b>', s: 'SigninLogs\n| where ResultType == "0"\n| summarize Signins = count() by City = ', a: 'SigninLogs\n| where ResultType == "0"\n| summarize Signins = count() by City = tostring(LocationDetails.city)', hint: '<code>tostring(LocationDetails.city)</code>. Without tostring you get an error: try it.' },
      { id: '31b-rule', t: 'Where mail goes', q: 'Two people made an inbox rule this week. <b>To which folder does each rule move mail?</b> Show the person and the folder.', s: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| mv-expand P = RawEventData.Parameters\n| where ', a: 'CloudAppEvents\n| where ActionType == "New-InboxRule"\n| mv-expand P = RawEventData.Parameters\n| where P.Name == "MoveToFolder"\n| project AccountDisplayName, Folder = tostring(P.Value)', hint: 'Keep the row where <code>P.Name</code> is <code>"MoveToFolder"</code>. The folder is in <code>P.Value</code>.', note: 'Grace sorts newsletters. Priya\'s rule hides mail in RSS Subscriptions.' },
      { id: '31b-ssh', t: 'Guessing', q: 'Attackers guess passwords on the Linux server <code>web-01</code>. <b>How many tries came from each address?</b> Take the address out of the text with <code>parse</code>.', s: 'Syslog\n| where SyslogMessage has "Failed password"\n| parse SyslogMessage with \n| summarize Tries = count() by SourceIP', a: 'Syslog\n| where SyslogMessage has "Failed password"\n| parse SyslogMessage with * "from " SourceIP " port" *\n| summarize Tries = count() by SourceIP', hint: 'The address stands between <code>"from "</code> and <code>" port"</code>. Start and end with a star.', note: '90 tries from two addresses. One of them, 198.51.100.77, is also the one behind Sunday\'s password spray.' },
    ],
  },
  gaps: {
    title: 'Files that Raj downloaded each day', wide: true, parts: [
      { t: '<code>summarize ... by bin(Timestamp, 1d)</code>: days with nothing are missing', chart: 'columnchart', q: 'CloudAppEvents\n| where ActionType == "FileDownloaded" and AccountDisplayName == "Raj Patel"\n| summarize Files = count() by bin(Timestamp, 1d)\n| sort by Timestamp asc' },
      { t: '<code>make-series ... step 1d</code>: days with nothing are 0', chart: 'columnchart', q: 'CloudAppEvents\n| where ActionType == "FileDownloaded" and AccountDisplayName == "Raj Patel"\n| make-series Files = count() default = 0 on Timestamp from datetime(2026-12-07) to datetime(2026-12-16) step 1d\n| mv-expand Timestamp to typeof(datetime), Files to typeof(long)' },
    ],
    end: 'The first chart jumps from the 11th to the 14th as if there were no weekend, so an average would be too high. Functions that look for unusual values need the zeros of the second.',
  },
  spike: {
    title: 'Who suddenly did much more than usual?',
    q: 'CloudAppEvents\n| make-series Events = count() default = 0 on Timestamp from ago(7d) to now() step 1h by AccountDisplayName\n| extend (Flag, Score, Usual) = series_decompose_anomalies(Events, 3.0)\n| mv-expand Timestamp to typeof(datetime), Events to typeof(long), Flag to typeof(real)\n| where Flag == 1 and Events > 10\n| project Timestamp, Person = AccountDisplayName, Events\n| sort by Events desc',
    notes: [
      'Everything people did in Microsoft 365 this week.',
      'One row for each person, holding a list of 168 hourly counts.',
      'Compare each hour with that person\'s own pattern. A flag of 1 is unusually high, and -1 unusually low.',
      'Unpack the lists, so that each hour is a row again.',
      'Keep the flagged hours, and drop tiny ones.',
      'Keep what you need to read.',
      'Biggest first.',
    ],
    result: 'What comes out',
    end: 'Priya\'s two hours are the attacker reading mail. Raj\'s 64 files on Friday evening may be a long trip, or someone about to leave. Ask before you accuse.',
  },
  beat: {
    title: 'Monday\'s connections, one mark each', from: '2026-12-14T08:00:00Z', to: '2026-12-14T18:00:00Z', lanes: [
      { t: 'Laptops to the company portal, 192.0.2.60', text: 'People open pages when they need them. The gaps are all different.', q: 'DeviceNetworkEvents\n| where RemoteIP == "192.0.2.60"\n| project Timestamp' },
      { t: 'AP-LT-07 to 203.0.113.80', text: 'A program asks its owner for orders on a timer. The gaps are all the same.', bad: true, q: 'DeviceNetworkEvents\n| where RemoteIP == "203.0.113.80"\n| project Timestamp' },
    ],
    end: 'A steady beat to an outside address is called <b>beaconing</b>. No single connection looks wrong, so you have to measure the gaps.',
  },
  beacon: {
    title: 'Measure the beat',
    q: 'DeviceNetworkEvents\n| where RemoteIPType == "Public"\n| sort by DeviceName asc, RemoteIP asc, Timestamp asc\n| extend SamePair = prev(DeviceName) == DeviceName and prev(RemoteIP) == RemoteIP\n| extend Gap = iff(SamePair, datetime_diff("second", Timestamp, prev(Timestamp)), int(null))\n| where isnotnull(Gap)\n| summarize Times = count(), Average = round(avg(Gap), 1), Spread = round(stdev(Gap), 1) by DeviceName, RemoteIP\n| where Times >= 20 and Spread < Average * 0.1',
    notes: [
      'All connections of the week.',
      'Keep the ones to the internet.',
      'Put each device and address together, in order of time. <b>prev() looks at the row above, so the order matters.</b>',
      'Is the row above about the same device and address?',
      'If so, count the seconds since that row.',
      'The first row of each pair has no gap.',
      'For each pair: how many gaps, how long on average, and how much they differ (the standard deviation).',
      'Keep many gaps that hardly differ.',
    ],
    result: 'What comes out',
    end: 'One pair is left: about 300 seconds each time, give or take 3. Update checkers beat like this too, so look at the program before you decide.',
  },
  series: {
    title: 'Try it: patterns over time', tasks: [
      { id: '31b-chart', t: 'Draw it', q: '<b>Draw the failed Microsoft Entra ID sign-ins per hour.</b> Count them with <code>bin()</code>, name the count <code>Tries</code>, and finish with <code>render columnchart</code>.', s: 'SigninLogs\n| where ResultType != "0"\n| ', a: 'SigninLogs\n| where ResultType != "0"\n| summarize Tries = count() by bin(TimeGenerated, 1h)\n| render columnchart', hint: '<code>summarize Tries = count() by bin(TimeGenerated, 1h)</code>, then a pipe and <code>render columnchart</code>.', note: 'The tall column is Sunday at 02:00, the password spray. render is always the last step.' },
      { id: '31b-fw', t: 'Firewall beat', q: 'The firewall saw the beacon too, but logged it less often. The gaps are already worked out. <b>Keep pairs with 10 or more gaps whose spread is under a tenth of the average.</b>', s: 'CommonSecurityLog\n| sort by SourceIP asc, DestinationIP asc, TimeGenerated asc\n| extend SamePair = prev(SourceIP) == SourceIP and prev(DestinationIP) == DestinationIP\n| extend Gap = iff(SamePair, datetime_diff("minute", TimeGenerated, prev(TimeGenerated)), int(null))\n| where isnotnull(Gap)\n| summarize Times = count(), Average = avg(Gap), Spread = stdev(Gap) by SourceIP, DestinationIP\n| ', a: 'CommonSecurityLog\n| sort by SourceIP asc, DestinationIP asc, TimeGenerated asc\n| extend SamePair = prev(SourceIP) == SourceIP and prev(DestinationIP) == DestinationIP\n| extend Gap = iff(SamePair, datetime_diff("minute", TimeGenerated, prev(TimeGenerated)), int(null))\n| where isnotnull(Gap)\n| summarize Times = count(), Average = avg(Gap), Spread = stdev(Gap) by SourceIP, DestinationIP\n| where Times >= 10 and Spread < Average * 0.1', hint: 'One <code>where</code> with two tests, on <code>Times</code> and on <code>Spread</code>.', note: 'Exactly 15 minutes each time. The beat you measure depends on how often the source writes a log.' },
    ],
  },
  match: {
    title: 'Which step does the job?', items: [
      { q: 'You want programs that ran today but never in the past month.', o: ['join kind=inner', 'join kind=leftanti', 'join kind=leftouter'], a: 1, why: 'New means no match in the past. leftanti keeps exactly those rows.' },
      { q: 'A table has a row for every change to a device, and you want its state now.', o: ['summarize arg_max(Timestamp, *) by DeviceId', 'summarize max(Timestamp) by DeviceId', 'top 1 by Timestamp'], a: 0, why: 'arg_max with a star returns the whole newest row for each device. max returns only the time.' },
      { q: 'One cell holds a list of five attachments, and you want a row for each.', o: ['parse', 'tostring()', 'mv-expand'], a: 2, why: 'mv-expand turns each item of a list into its own row.' },
      { q: 'You want to know how long each connection came after the one before.', o: ['prev() after a sort', 'bin() inside summarize', 'arg_max() by device'], a: 0, why: 'prev() reads the row above. The rows must be in order first.' },
      { q: 'You want hourly counts with a 0 for the quiet hours.', o: ['summarize by bin(Timestamp, 1h)', 'make-series with step 1h', 'mv-expand Timestamp'], a: 1, why: 'summarize leaves out hours with no rows. make-series fills them with the default you give.' },
    ],
  },
  hunt: {
    title: 'Hunt: the harder half of Monday', tasks: [
      { id: '31b-c1', t: 'New programs', q: '<b>Which programs ran in the last day, but never earlier in the week?</b> Compare names in lower case, and list each once.', s: 'let Before = DeviceProcessEvents\n    | where Timestamp < ago(1d)\n    | distinct FileName = tolower(FileName);\nDeviceProcessEvents\n| where Timestamp > ago(1d)\n| ', a: 'let Before = DeviceProcessEvents\n    | where Timestamp < ago(1d)\n    | distinct FileName = tolower(FileName);\nDeviceProcessEvents\n| where Timestamp > ago(1d)\n| distinct FileName = tolower(FileName)\n| join kind=leftanti Before on FileName', hint: 'First the same <code>distinct</code> as above, then <code>leftanti</code> against <code>Before</code>.', note: 'Six names tell the whole story: the tool, three programs that look around, a command window, and the one that deletes backups.' },
      { id: '31b-c2', t: 'Service tickets', q: 'In Kerberoasting, one user asks the domain controller for tickets to many services and then guesses the passwords offline. The service names are a list in <code>AdditionalFields.Spns</code>. <b>Which account asked for how many different services, and from which device?</b>', s: 'IdentityLogonEvents\n| where isnotempty(AdditionalFields.Spns)\n| mv-expand Service = AdditionalFields.Spns to typeof(string)\n| ', a: 'IdentityLogonEvents\n| where isnotempty(AdditionalFields.Spns)\n| mv-expand Service = AdditionalFields.Spns to typeof(string)\n| summarize Services = dcount(Service) by AccountName, DeviceName', hint: 'Count different values: <code>dcount(Service)</code>, by account and device.', note: 'Six services within seconds. One of them, the backup service, runs as svc-backup.' },
      { id: '31b-c3', t: 'New places', q: '<b>On which device did <code>svc-backup</code> sign in during the last day, where it never signed in before?</b>', s: 'let Before = DeviceLogonEvents\n    | where AccountName == "svc-backup" and Timestamp < ago(1d)\n    | distinct DeviceName;\n', a: 'let Before = DeviceLogonEvents\n    | where AccountName == "svc-backup" and Timestamp < ago(1d)\n    | distinct DeviceName;\nDeviceLogonEvents\n| where AccountName == "svc-backup" and Timestamp > ago(1d)\n| distinct DeviceName\n| join kind=leftanti Before on DeviceName', hint: 'Write the same three lines for the last day, then <code>join kind=leftanti</code>.', note: 'JUMP-02. A backup account has no reason to be there, and only a comparison with its past shows it.' },
      { id: '31b-c4', t: 'Data out', q: '<b>Which inside address sent data through the firewall to an outside address that is new in the last day, and how much?</b> Give the sum in gigabytes for each source and destination. <code>SentBytes</code> is in bytes.', s: 'let Before = CommonSecurityLog\n    | where TimeGenerated < ago(1d)\n    | distinct DestinationIP;\nCommonSecurityLog\n| where TimeGenerated > ago(1d)\n| join kind=leftanti Before on DestinationIP\n| summarize GB = ', a: 'let Before = CommonSecurityLog\n    | where TimeGenerated < ago(1d)\n    | distinct DestinationIP;\nCommonSecurityLog\n| where TimeGenerated > ago(1d)\n| join kind=leftanti Before on DestinationIP\n| summarize GB = round(sum(SentBytes) / 1073741824.0, 2) by SourceIP, DestinationIP', hint: '<code>round(sum(SentBytes) / 1073741824.0, 2)</code>, by source and destination.', need: ['SourceIP', 'DestinationIP', 'GB'], note: '3.9 GB left FILE-01 (10.20.2.28) before the files were locked. The other new address is the beacon.' },
    ],
  },
};

const row = (a, b) => `<tr><td><b>${a}</b></td><td data-l="Meaning">${b}</td></tr>`;

export default {
  id: '3-1b', minutes: 55, widgets: { joinkinds, beforeafter, beat },
  summary: 'Connect tables, compare today with the past, open packed columns, and measure patterns over time. Then use all of it to find what single-table queries miss.',
  sections: [
    { id: 'join', title: 'Join two tables', covers: [0], html: `
<p class="lede">A join puts rows of two tables side by side when a shared value, the <b>key</b>, matches. The name of its kind tells you which rows stay:</p>
<div class="scroll"><table class="t stk"><thead><tr><th>In the name</th><th>What it means</th></tr></thead><tbody>
${row('inner', 'Only pairs')}
${row('left or right', 'The list you look at')}
${row('outer', 'Also rows without a partner')}
${row('semi', 'Only rows that have a partner')}
${row('anti', 'Only rows that have none')}
${row('No kind written', 'You get <b>innerunique</b>, not inner')}
</tbody></table></div>
<div data-w="joinkinds" data-d="kinds"></div>
<div data-w="ask" data-d="askKind"></div>
<div data-w="kql" data-d="joins"></div>
<div class="callout trap"><b>Exam trap</b> On which side does the small table go?<ul>
<li><b><code>join</code>:</b> for speed, the smaller table goes on the <b>left</b>.</li>
<li><b><code>lookup</code>:</b> the small table goes on the <b>right</b>. This is a simpler join that adds columns from a small list.</li></ul></div>
<p><b>Which columns name one program run?</b> Windows uses a <code>ProcessId</code> again after a program ends. So join on one of these:</p>
<ul><li><code>DeviceId</code>, <code>ProcessId</code>, and <code>ProcessCreationTime</code> together</li>
<li><code>ProcessUniqueId</code></li></ul>
<h3>union puts rows below each other</h3>
<ul><li><b>A join makes rows wider:</b> it adds columns where a key matches.</li>
<li><b>A <code>union</code> makes the list longer:</b> it adds the rows of another table, and needs no key.</li></ul>
<p>Use <code>union</code> to see one account in several tables. <code>withsource</code> adds a column with the name of the table.</p>
<div data-w="kqlcode" data-d="union"></div>
<details class="deep"><summary>Make joins fast, and small rules</summary><div><ul class="dense">
<li>Filter both sides by time first, and <code>project</code> only the columns you need.</li>
<li>For a key with very many different values, add <code>hint.shufflekey</code>. For a small left side, up to 100,000 rows, add <code>hint.strategy=broadcast</code>.</li>
<li>A <code>union</code> keeps all columns of all tables and does not remove duplicates.</li>
<li>Keys are compared exactly, including upper and lower case. Use <code>tolower()</code> on both sides if they differ.</li>
<li>To join on two columns, write <code>on DeviceId, AccountName</code>.</li></ul></div></details>` },
    { id: 'time', title: 'Name things, and set a time window', covers: [0], html: `
<p class="lede">Two events about the same person prove little. Two events within minutes are a lead. But a join compares only keys, so you must add the time yourself.</p>
<div data-w="kqlflow" data-d="window"></div>
<h3>let gives a value or a table a name</h3>
<div class="scroll l31b-t"><table class="t stk"><thead><tr><th>You write</th><th>What it holds</th><th>Then use it as</th></tr></thead><tbody>
<tr><td><code>let Click = datetime(2026-12-14 08:31);</code></td><td data-l="Holds">One value</td><td data-l="Use"><code>where Timestamp &gt; Click</code></td></tr>
<tr><td><code>let Bad = dynamic(["203.0.113.80", "203.0.113.45"]);</code></td><td data-l="Holds">A list</td><td data-l="Use"><code>where RemoteIP in (Bad)</code></td></tr>
<tr><td><code>let Before = SigninLogs | where ... ;</code></td><td data-l="Holds">The rows of a query</td><td data-l="Use"><code>join kind=leftanti Before on ...</code></td></tr>
</tbody></table></div>
<ul><li>Each <code>let</code> ends with a semicolon. The query itself comes after the last one.</li>
<li>A <code>let</code> works only inside its own query and saves nothing.</li></ul>
<p>With a named list of the past, you can ask what is <b>new</b>.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askBase"></div>
<div data-w="kql" data-d="times"></div>` },
    { id: 'latest', title: 'Keep only the latest state', covers: [0], html: `
<p class="lede">Some tables work like a diary: nothing is erased, and each change adds a line. For the state now, read only the last line about each thing.</p>
<div data-w="beforeafter" data-d="newest"></div>
<div data-w="ask" data-d="askState"></div>
<div data-w="kql" data-d="latest"></div>
<div class="callout tip"><b>The order is always the same</b> First <code>arg_max</code>, then the filter on the state.</div>
<p>In Sentinel, <code>EmailEvents</code> also gets a new row each time a message changes. One message can go to many people, so the group needs two columns:</p>
<div data-w="kqlcode" data-d="mailState"></div>` },
    { id: 'unpack', title: 'Open packed columns', covers: [0], html: `
<p class="lede">Details that differ from event to event, such as the city of a sign-in, are often packed into one cell. To open it, look at its shape:</p>
<ul><li><b>A name with a value</b> needs a dot.</li>
<li><b>A list</b> needs a row for each item.</li>
<li><b>A sentence</b> must be cut at words that are always the same.</li></ul>
<div data-w="beforeafter" data-d="expand"></div>
<div data-w="beforeafter" data-d="parse"></div>
<div data-w="explorer" data-d="tools"></div>
<div data-w="kql" data-d="open"></div>` },
    { id: 'series', title: 'Spikes and steady beats', covers: [0], html: `
<p class="lede">So far you compared one list with another. Now compare each event with the ones before it:</p>
<ul><li><b>A spike</b> is unusual for <b>this</b> person.</li>
<li><b>A beat</b> is too regular for <b>any</b> person.</li></ul>
<div data-w="beforeafter" data-d="gaps"></div>
<div data-w="kqlflow" data-d="spike"></div>
<p><b>The number in the brackets</b> (3.0) sets how strict the test is. The higher it is, the fewer flags. The default is 1.5.</p>
<div data-w="beat" data-d="beat"></div>
<div data-w="ask" data-d="askSpread"></div>
<div data-w="kqlflow" data-d="beacon"></div>
<p>To draw a result, end the query with <code>render</code>. It is always the last step, and it changes the picture, not the data.</p>
<ul><li><code>timechart</code> draws lines over time.</li>
<li><code>columnchart</code> and <code>barchart</code> compare amounts.</li>
<li><code>piechart</code> shows parts of a whole.</li></ul>
<div data-w="kql" data-d="series"></div>` },
    { id: 'case', title: 'Put it together', covers: [0], html: `
<p class="lede">For each question, ask first: which rows must stand next to each other? With another table, with the past, or with the row above? Then choose the step.</p>
<div data-w="pick" data-d="match"></div>
<div data-w="kql" data-d="hunt"></div>` },
  ],
  data,
  traps: [
    'A join with no kind is innerunique. It keeps one left row for each key and drops the rest without a message.',
    'leftanti keeps left rows with no match. leftouter keeps all left rows.',
    'A join matches keys, not times. Add a where with between, or old events look like evidence.',
    'Join keys are compared exactly, including upper and lower case.',
    'Filter on the state after arg_max, not before. Otherwise an old row can stand in for the newest.',
    'A value from a dynamic column needs tostring() before you can group or join on it.',
    'bin() leaves out empty hours. make-series fills them with the default value.',
    'prev() reads the row above, so it needs a sort first.',
  ],
  cards: [
    ['Which kind of join do you get if you write none?', 'innerunique. It keeps only one left row for each key.'],
    ['Which join keeps every matching pair?', 'kind=inner'],
    ['Which join finds what is new?', 'kind=leftanti: rows on the left with no match in the past.'],
    ['Which join adds details without losing left rows?', 'kind=leftouter'],
    ['What does leftsemi return?', 'Left rows that have a match, with no columns from the right side.'],
    ['How do you join when the key has two different names?', 'on $left.NameA == $right.NameB'],
    ['Which side of a join should hold the smaller table?', 'The left. For lookup it is the right.'],
    ['What must stand at the end of a let line?', 'A semicolon.'],
    ['How do you keep sign-ins within an hour after a click?', 'where SigninTime between (ClickTime .. (ClickTime + 1h))'],
    ['How do you get the newest full row for each device?', 'summarize arg_max(Timestamp, *) by DeviceId'],
    ['Why do you need arg_max for ThreatIntelIndicators?', 'It gets a new row each time an indicator changes, so old states stay in the table.'],
    ['What does mv-expand do?', 'Turns each item of a list in a cell into its own row.'],
    ['How do you group by a value inside a dynamic column?', 'Wrap it in tostring(), such as tostring(LocationDetails.city).'],
    ['parse or parse-where: which drops lines that do not fit?', 'parse-where. parse keeps them with empty columns.'],
    ['How is make-series different from summarize with bin()?', 'It gives a list for each group and fills empty times with a default, usually 0.'],
    ['Which function flags unusual points in a series?', 'series_decompose_anomalies(). 1 is unusually high, -1 unusually low, 0 is normal.'],
    ['What does prev(Timestamp) return?', 'The Timestamp of the row above. Sort the rows first.'],
    ['What is beaconing?', 'A program that contacts its owner on a timer, at nearly equal gaps.'],
    ['How do you spot a beacon in a query?', 'Many gaps with a small spread: the standard deviation is far below the average.'],
    ['Where does render go in a query?', 'Last. It draws the result and changes no rows.'],
  ],
  quiz: [
    { q: 'You join sign-ins with alerts on the account name. The result has fewer sign-ins than the logs show, and there is no error. What is the best change?', x: 'IdentityLogonEvents\n| join (AlertEvidence)\n    on AccountUpn', o: ['Look back 30 days instead of 7', 'Add kind=inner to the join', 'Put distinct AccountName before the join', 'Swap the two tables around'], a: 1, why: 'With no kind, a join keeps one left row for each key. kind=inner keeps every match. distinct would drop even more rows.' },
    { q: 'You need users who signed in today from a country they did not use in the past 13 days. You have one table for today and one for the past. Which join do you use, with today on the left?', o: ['kind=inner', 'kind=leftouter', 'kind=leftanti', 'kind=rightanti'], a: 2, why: 'leftanti returns rows from today with no match in the past. rightanti would return old countries that were not used today.' },
    { q: 'Your list has 40 devices. You want to add the owner from another table, and some devices have no owner. All 40 must stay in the result. Which join fits?', o: ['kind=leftouter', 'kind=inner', 'kind=leftsemi', 'kind=innerunique'], a: 0, why: 'leftouter keeps every left row and leaves the owner empty where there is none. inner would drop the devices without an owner.' },
    { q: 'What does this query wrongly report?', x: 'UrlClickEvents\n| project ClickTime = Timestamp,\n    AccountUpn\n| join kind=inner (\n    DeviceFileEvents\n    | project FileTime = Timestamp,\n        AccountUpn =\n        InitiatingProcessAccountUpn\n) on AccountUpn', o: ['Only one file for each user', 'Files of users who never clicked', 'Clicks that Safe Links never checked', 'Files saved days before the click'], a: 3, why: 'The join matches the person and ignores time, so older files match too. Add where FileTime between (ClickTime .. (ClickTime + 30m)).' },
    { q: 'EmailEvents in Microsoft Sentinel gets a new record each time a message changes. You want one row for each message and recipient, with the final state. Which line does it?', o: ['distinct NetworkMessageId, RecipientEmailAddress', 'summarize arg_max(TimeGenerated, *) by NetworkMessageId, RecipientEmailAddress', 'summarize max(TimeGenerated) by NetworkMessageId, RecipientEmailAddress', 'top 1 by TimeGenerated'], a: 1, why: 'arg_max with a star keeps the whole newest row for each group. max gives the time without the other columns, and top 1 leaves one message in total.' },
    { q: 'You match firewall logs with ThreatIntelIndicators. An address that was withdrawn last week still causes matches. What should the query do first?', o: ['Take the newest row for each indicator, then keep active ones', 'Keep active rows, then take the newest one for each indicator', 'Keep only rows with a confidence of 50 or more', 'Change the join to kind=leftouter'], a: 0, why: 'The old row still says active. If you filter first, that old row becomes the newest one left. Find the newest, then test its state.' },
    { q: 'This query returns an error about the type dynamic. How do you fix it?', x: 'SigninLogs\n| summarize count()\n    by LocationDetails.city', o: ['Add mv-expand LocationDetails before the summarize', 'Use distinct instead of summarize', 'Write tostring(LocationDetails.city)', 'Write LocationDetails["City"]'], a: 2, why: 'A value inside a dynamic column has no fixed type, and grouping needs one. tostring() gives it one. mv-expand is for lists.' },
    { q: 'A cell holds a list of seven network addresses for one device. You want to join each address with another table. Which step comes first?', o: ['parse', 'project', 'arg_max', 'mv-expand'], a: 3, why: 'mv-expand makes one row for each item, so each address can be a key. parse takes parts out of a sentence.' },
    { q: 'You count failed sign-ins per hour with summarize and bin(). Some hours are missing from the chart. Why?', o: ['The chart shows only the busiest hours', 'Hours without any rows are not created', 'bin() rounds quiet hours up to the next one', 'Failed sign-ins are logged only once a day'], a: 1, why: 'summarize makes groups only from rows that exist. make-series with default = 0 fills in the quiet hours.' },
    { q: 'You suspect that a program calls home every ten minutes. Which approach shows it best?', o: ['Count the connections per device and sort them, highest first', 'List the addresses with the most bytes sent', 'Measure the gap between connections and how much it varies', 'Look for connections that failed'], a: 2, why: 'A beacon is regular, not loud. Equal gaps are its sign. A busy web browser would come first in a plain count.' },
    { q: 'A query uses prev(Timestamp) to work out gaps, and many gaps are negative. What is missing?', o: ['A sort before the extend line', 'A summarize before the extend line', 'The kind of the join', 'A render at the end'], a: 0, why: 'prev() reads the row above, whatever it is. Sort by device, address, and time so that the row above is the event before.' },
    { q: 'Which users downloaded far more files than is normal for them? Usage differs a lot between users. What fits best?', o: ['A fixed limit of 100 files per day for everyone', 'make-series by user with series_decompose_anomalies()', 'top 10 by the number of files', 'dcount() of files by user'], a: 1, why: 'The function compares each user with their own past. A fixed limit or a top 10 only finds people whose job involves many files.' },
    { q: 'Which two statements about let are right? (Choose two.)', o: ['It saves the query so that others can run it', 'It can hold a table that you use later in a join', 'It makes the query run on a schedule', 'It must end with a semicolon'], a: [1, 3], why: 'let names a value, a list, or a table for this one query. Saving and scheduling are done in the portal, not in the language.' },
    { q: 'You join two Defender tables on ProcessId alone, and unrelated programs match. What is the best fix?', o: ['Use kind=leftsemi', 'Join on DeviceId, ProcessId, and the time the process was created', 'Join on FileName', 'Sort both tables by time before the join'], a: 1, why: 'Windows uses process numbers again, and each device has its own. The device, the number, and the creation time together name one process.' },
  ],
};
