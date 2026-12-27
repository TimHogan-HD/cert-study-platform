// Lesson 3.1a: Kusto Query Language basics, for the skill "Identify threats by using Kusto Query Language (KQL)".
// The figures run real queries on the practice data in data.js, so the row counts are always the true ones.
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b' };

const data = {
  start: {
    problem: 'On Monday morning your manager asks: "Did anyone try to guess passwords this weekend?" The answer is in the logs, but they hold thousands of rows and no row says "I am an attack". How do you turn a question in plain words into something the logs can answer?',
    idea: 'You do not invent a query. You <b>take your question apart</b>. What happened? That is the table. Which ones? That is <code>where</code>. Counted for each what? That is <code>summarize ... by</code>. How much is too much? That is one more <code>where</code>. Each part becomes one line, and each line hands a shorter list to the next.',
    know: ['Turn a question in words into a query, one line at a time', 'Choose the right text test, and explain why another one finds nothing', 'Choose what to count by, so that the attack becomes visible', 'Find out why a query fails, or why its result is empty'],
  },
  askOrder: {
    q: 'You want the ten newest program starts and write <code>DeviceProcessEvents | take 10 | sort by Timestamp desc</code>. What do you get?',
    o: [
      ['The ten newest starts, with the newest on top', false, 'That is what you hoped for. Follow the rows from desk to desk: how many are left when the sort begins, and who chose them?'],
      ['An error, because sort must come before take', false, 'Both orders are allowed, so no message warns you. What does <code>sort</code> receive from the line above it?'],
      ['Any ten starts, put in order of time', true, '<code>take</code> hands on any ten rows. After that, <code>sort</code> can only arrange those ten. A step never sees what an earlier step left out. So sort first and then take, or write <code>top 10 by Timestamp</code>.'],
      ['Every start of the week, sorted', false, 'The list was cut before it was sorted. Which line cut it?'],
    ],
  },
  askWord: {
    q: 'PowerShell started 55 times this week. You filter with <code>FileName has "shell"</code> and get <b>no rows</b>. Why?',
    o: [
      ['"shell" is not a whole word in powershell.exe', true, 'Text is cut into words at every sign that is not a letter or a digit. <code>powershell.exe</code> gives <code>powershell</code> and <code>exe</code>, and nothing else. <code>has</code> looks in this list of words, which also makes it fast. For a piece of a word you need <code>contains</code>, which reads every value and is slower.'],
      ['has is strict about upper and lower case', false, 'Look at the table again. Which tests care about capitals? And would capitals explain why not even the lower-case names match?'],
      ['has only works on long text, such as command lines', false, 'It works on every text column. Cut <code>powershell.exe</code> into words, as the index does. Which words do you get?'],
    ],
  },
  askGone: {
    q: 'After <code>summarize Tries = count() by AccountName</code> you add <code>| where Timestamp > ago(1h)</code>. You get an error. Why?',
    o: [
      ['The time filter must be the first line of a query', false, 'First is best for speed, but it is not a rule. Look at the columns that are left after the summarize.'],
      ['One hour is too short for a count', false, 'A short time gives fewer rows, not an error. What does one row stand for now?'],
      ['A count cannot be compared with a time', false, 'The line does not use the count. It asks for a column. Is that column still there?'],
      ['A row is now a group and has no single time', true, 'One account can have many tries, each at its own time. The new row can hold only what you asked for: the account and the count. If you need a time, ask for it inside the summarize, as in <code>Last = max(Timestamp)</code>. To count only the last hour, filter first.'],
    ],
  },
  example: {
    title: 'From a question to a query, one line at a time', q: 'The question: <b>did anyone take an unusual number of files out of Microsoft 365 this week?</b> The numbers are the real row counts of the practice data.',
    rows: [
      ['"Files out of Microsoft 365", "this week"', 'What happened? Someone did something in a cloud app. So I need a table of activity there, and not the table of files on a device. Time comes first, because it removes the most work.', '<code>CloudAppEvents</code><br><code>| where Timestamp > ago(7d)</code><br><b>487 rows</b>'],
      ['The rows are mixed: files opened, files changed, inbox rules.', 'Which ones? "Take out" means download. The values are fixed words, so <code>==</code> is right.', '<code>| where ActionType == "FileDownloaded"</code><br><b>149 rows</b>'],
      ['149 downloads by many people.', '"Anyone" means for each person. My first thought is to count by person and stop. Raj leads with 74. But a busy week of small downloads would give a high number too. "Unusual" means <b>many in a short time</b>, so the hour belongs in the group.', '<code>| summarize Files = count() by AccountDisplayName, bin(Timestamp, 1h)</code><br><b>80 rows</b>'],
      ['The largest number is 64. The next one is 2.', 'I choose the limit after I have seen what is normal, and not before. Here, anything well above 2 will do.', '<code>| where Files > 20</code><br><b>1 row</b>: Raj Patel, Friday at 21:00, 64 files'],
    ],
    query: 'CloudAppEvents\n| where Timestamp > ago(7d)\n| where ActionType == "FileDownloaded"\n| summarize Files = count() by AccountDisplayName, bin(Timestamp, 1h)\n| where Files > 20',
    end: 'what happened is the table, "which ones" is a filter, "for each" goes after <code>by</code>, and "unusual" is a limit that you set after a look at the numbers. The row is a reason to ask Raj, and not yet proof.',
  },
  askBy: {
    q: 'One address tried 26 accounts, once or twice each. A colleague counts the failures <code>by UserPrincipalName</code> and says: "Nobody has more than a few. All fine." What went wrong?',
    o: [
      ['The time range was too short', false, 'The failures are in the result already. They are only spread out. Over what are they spread?'],
      ['The tries were split over 26 groups', true, 'What you put after <code>by</code> decides which rows end up together. A <b>password spray</b> is one source and many accounts, so group by address and count the accounts. <b>Brute force</b> is many tries on one account. For that one, your colleague\'s query would work.'],
      ['The query should count successes too', false, 'That is a good next question, but it does not explain why the attack stayed hidden. What do all of the 26 rows have in common?'],
      ['The limit was too high', false, 'With a lower limit, everyone who mistyped a password would be on the list. What could you group by, so that the tries add up?'],
    ],
  },
  recall: { id: '31a', items: [
    ['How do you turn a question in words into a query?', 'Take it apart. What happened is the table. Which ones is <code>where</code>. For each what goes after <code>by</code>. How much is too much is one more <code>where</code>.'],
    ['Why does the order of the lines matter?', 'Each step gets only what the step before it hands on. A row or a column that was dropped is gone for all later steps.'],
    ['Why is has faster than contains, and what does that cost you?', '<code>has</code> looks in a ready-made list of whole words. <code>contains</code> reads every value. The cost is that <code>has</code> cannot find a piece of a word.'],
    ['How would you look for a password spray, and why that way?', 'Count the different accounts for each address. Each account sees only one or two tries, so a count for each account hides it.'],
    ['Your query gives no rows and no error. Why is that not yet an answer?', 'The test may be wrong and not the world. Check the time range, the capitals, a test that is too strict, and whether the table gets such events at all.'],
  ] },
  read: {
    title: 'One query, read from the top',
    q: 'DeviceProcessEvents\n| where Timestamp > ago(1d)\n| where FileName =~ "powershell.exe"\n| project Timestamp, DeviceName, AccountName, ProcessCommandLine\n| sort by Timestamp desc',
    notes: [
      'Start with a table. This one has a row for every program that started.',
      'Keep the last day. Always cut by time first. Defender tables call this column Timestamp, and Sentinel tables call it TimeGenerated.',
      'Keep PowerShell, a command tool that attackers like to use. After time, use the test that removes the most rows.',
      'Keep four columns out of 69. The rows stay the same.',
      'Put the newest row on top.',
    ],
    result: 'What comes out',
    end: 'Nine of these are normal: a daily inventory script and a nightly backup job. The one from <b>sam.ortiz</b> hides its window (<code>-W Hidden</code>) and hides its command (<code>-enc</code>). That is the row to investigate.',
  },
  steps: {
    title: 'The steps you will use most', layout: 'chips',
    cmp: { cols: ['What it does', 'Rows', 'Columns', 'Watch out'], rows: [
      ['Keeps rows that pass a test', 'Fewer', 'Same', 'Compare with == or =~, never a single ='],
      ['Keeps only the columns you name', 'Same', 'Fewer', 'Later steps cannot use a column you dropped'],
      ['Adds a column you work out', 'Same', 'One more', 'An existing name is replaced'],
      ['Turns many rows into one per group', 'Fewer', 'New ones', 'Only the groups and the results are left'],
      ['Keeps each different combination once', 'Fewer', 'Only those named', 'It does not count them'],
      ['Puts rows in order', 'Same', 'Same', 'Largest or newest first unless you add asc'],
      ['Sorts, then keeps the first few', 'Fewer', 'Same', 'Needs by: top 10 by Timestamp'],
      ['Keeps any few rows', 'Fewer', 'Same', 'Not the newest. Any rows at all'],
      ['Counts the rows', 'One', 'One, called Count', 'For counts per group, use summarize'],
    ] },
    items: [
      { k: 'where', color: C.cut, text: '<code>| where ActionType == "LogonFailed"</code><br>Use one where per idea. They add up, and each is easy to remove again.' },
      { k: 'project', color: C.shape, text: '<code>| project Timestamp, Who = AccountName</code><br>The new name goes first, then =, then the old column.' },
      { k: 'extend', color: C.shape, text: '<code>| extend Hour = bin(Timestamp, 1h)</code><br>Everything else in the row stays.' },
      { k: 'summarize', color: C.group, text: '<code>| summarize Tries = count() by AccountName</code><br>Read it as: work this out, once for each account.' },
      { k: 'distinct', color: C.group, text: '<code>| distinct DeviceName, AccountName</code><br>Good for "which accounts used which devices?"' },
      { k: 'sort by', color: C.order, text: '<code>| sort by Tries desc</code><br><code>order by</code> is the same step under another name.' },
      { k: 'top', color: C.order, text: '<code>| top 10 by Timestamp</code><br>The short way to write sort by, then take.' },
      { k: 'take', color: C.cut, text: '<code>| take 10</code><br>The quickest way to see what a table looks like. <code>limit</code> is the same step.' },
      { k: 'count', color: C.group, text: '<code>| count</code><br>Run it after each filter to see how far you have narrowed things down.' },
    ],
  },
  words: {
    title: 'What does each test catch?', query: 'DeviceProcessEvents\n| where Timestamp > ago(1d)\n| where ProcessCommandLine has "{word}"', words: ['powershell.exe', 'powershell', 'power', '-enc'],
    values: ['powershell.exe', 'PowerShell.exe', 'PowerShell.exe -W Hidden -enc VAByAGE', 'powershell.exe -EncodedCommand UwB0AG', 'C:\\Windows\\WindowsPowerShell\\v1.0'],
    tests: ['==', '=~', 'has', 'contains', 'startswith'],
    end: '<code>has</code> looks for a whole word. A word ends at anything that is not a letter or a digit, so <code>PowerShell.exe</code> holds two words. <code>power</code> is only part of one.',
  },
  tests: {
    title: 'Which text test to use', layout: 'chips',
    cmp: { cols: ['Matches', 'Upper and lower case', 'Speed', 'Use it for'], rows: [
      ['The whole value', 'Must match', 'Fastest', 'Fixed values, such as an ActionType'],
      ['The whole value', 'Ignored', 'Slower than ==', 'File, device, and account names'],
      ['Any whole value in a list', 'in must match, in~ ignores', 'Fast', 'Several names at once'],
      ['A whole word', 'Ignored', 'Fast, uses the index', 'Command lines and web addresses'],
      ['Any of several whole words', 'Ignored', 'Fast, uses the index', 'Signs of an attack in a command line'],
      ['Characters anywhere', 'Ignored', 'Slow, reads every value', 'Part of a word, when has cannot work'],
      ['The start of the value', 'Ignored', 'Slower than has', 'Folders and name prefixes'],
      ['A pattern', 'Must match', 'Slowest', 'Last choice'],
    ] },
    items: [
      { k: '==', color: C.cut, text: '<code>ActionType == "LogonFailed"</code>. Its opposite is <code>!=</code>.' },
      { k: '=~', color: C.cut, text: '<code>FileName =~ "cmd.exe"</code>. Windows writes the same name in different ways, so this is the safe choice. Its opposite is <code>!~</code>.' },
      { k: 'in, in~', color: C.cut, text: '<code>FileName in~ ("cmd.exe", "powershell.exe")</code>. Put <code>!</code> in front for "none of these".' },
      { k: 'has', color: C.ok, text: '<code>ProcessCommandLine has "whoami"</code>. The index is a ready-made list of words, so nothing has to be read twice.' },
      { k: 'has_any', color: C.ok, text: '<code>ProcessCommandLine has_any ("-enc", "-EncodedCommand")</code>. <code>has_all</code> wants every word.' },
      { k: 'contains', color: C.order, text: '<code>FileName contains "shell"</code> also finds PowerShell.' },
      { k: 'startswith', color: C.order, text: '<code>FolderPath startswith @"C:\\Users"</code>. The <code>@</code> makes a backslash plain text. <code>endswith</code> checks the other end.' },
      { k: 'matches regex', color: C.bad, text: 'A regular expression is a pattern for text. Microsoft advises other tests first, because this one is costly.' },
    ],
  },
  first: {
    title: 'Try it: your first filters', tasks: [
      { id: '31a-look', t: 'Look', q: 'You have never seen the sign-in table for devices, <code>DeviceLogonEvents</code>. Show any 10 rows from it.', s: 'DeviceLogonEvents\n| ', a: 'DeviceLogonEvents\n| take 10', hint: 'The step that keeps any few rows is <code>take</code>.', note: 'Do this with every new table before you write a filter.' },
      { id: '31a-fail', t: 'Failed sign-ins', q: 'How many sign-ins to a device <b>failed</b> in the last day?', s: 'DeviceLogonEvents\n| where Timestamp > ago(1d)\n| ', a: 'DeviceLogonEvents\n| where Timestamp > ago(1d)\n| where ActionType == "LogonFailed"\n| count', hint: 'Filter on <code>ActionType</code>, which is <code>"LogonFailed"</code> here. Then finish with <code>count</code>.' },
      { id: '31a-case', t: 'All PowerShell', q: 'This query finds 36 PowerShell starts. The device timelines show 55. Change one thing so that it finds them all.', s: 'DeviceProcessEvents\n| where FileName == "powershell.exe"\n| count', a: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| count', hint: 'Some rows say <code>PowerShell.exe</code>, with capitals.', note: '<code>==</code> was right about the spelling and wrong about the capitals. A longer time range would not have helped.' },
      { id: '31a-enc', t: 'Hidden commands', q: 'Find every program start with a hidden (encoded) command. The option is written <code>-enc</code> or <code>-EncodedCommand</code>. Show the time, device, account, and the program that started it.', s: 'DeviceProcessEvents\n| where \n| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName', a: 'DeviceProcessEvents\n| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")\n| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName', need: ['Timestamp', 'DeviceName', 'AccountName', 'InitiatingProcessFileName'], hint: 'The options are in <code>ProcessCommandLine</code>. Use <code>has_any</code> with both words in brackets.', note: 'Six come from the nightly backup. One was started by RemoteSupport.exe on Priya\'s laptop.' },
    ],
  },
  group: {
    title: 'summarize: seven rows become five', by: 'UserDisplayName',
    before: 'SigninLogs\n| where ResultType != "0" and IPAddress == "192.0.2.10"\n| project TimeGenerated, UserDisplayName\n| sort by UserDisplayName asc, TimeGenerated asc',
    after: 'SigninLogs\n| where ResultType != "0" and IPAddress == "192.0.2.10"\n| project TimeGenerated, UserDisplayName\n| sort by UserDisplayName asc, TimeGenerated asc\n| summarize Tries = count(),\n    Last = max(TimeGenerated)\n    by UserDisplayName',
    notes: ['Before: one row for each failed sign-in from the office', 'After: one row for each person'],
    end: 'Rows with the same color are one group. After summarize, only the <code>by</code> column and the results exist. The separate times are gone.',
  },
  aggs: {
    title: 'What you can work out for each group', layout: 'chips',
    cmp: { cols: ['Gives you', 'Name if you give none', 'Question it answers'], rows: [
      ['How many rows', 'count_', 'How many tries?'],
      ['How many rows pass a test', 'countif_', 'How many of them failed?'],
      ['How many different values (an estimate)', 'dcount_ and the column', 'How many different accounts?'],
      ['A list of the different values', 'set_ and the column', 'Which accounts?'],
      ['The earliest and the latest', 'min_, max_ and the column', 'When did it start and stop?'],
      ['The whole newest row', 'The column names', 'What is the latest state?'],
      ['The total or the average of a number', 'sum_, avg_ and the column', 'How many bytes were sent?'],
      ['A time rounded down, used after by', 'The column name', 'In which hour?'],
    ] },
    items: [
      { k: 'count()', color: C.group, text: '<code>summarize Tries = count() by AccountName</code>' },
      { k: 'countif()', color: C.group, text: '<code>summarize Failed = countif(ResultType != "0"), All = count() by IPAddress</code>' },
      { k: 'dcount()', color: C.group, text: '<code>summarize Accounts = dcount(UserPrincipalName) by IPAddress</code><br>It is quick because it estimates. For small numbers the estimate is exact.' },
      { k: 'make_set()', color: C.shape, text: '<code>summarize Who = make_set(AccountName, 20) by DeviceName</code><br>The number is the most items to keep. <code>make_list()</code> keeps repeats too.' },
      { k: 'min(), max()', color: C.order, text: '<code>summarize First = min(Timestamp), Last = max(Timestamp) by DeviceName</code>' },
      { k: 'arg_max()', color: C.order, text: '<code>summarize arg_max(Timestamp, *) by DeviceName</code><br>The star means "bring every column of that newest row". <code>arg_min()</code> gives the oldest row.' },
      { k: 'sum(), avg()', color: C.order, text: '<code>summarize Bytes = sum(SentBytes) by SourceIP</code>' },
      { k: 'bin()', color: C.cut, text: '<code>summarize count() by bin(Timestamp, 1h)</code><br>08:59 becomes 08:00. Hours with no rows do not appear.' },
    ],
  },
  spray: {
    title: 'Finding a password spray',
    q: 'SigninLogs\n| where TimeGenerated > ago(7d)\n| where ResultType != "0"\n| summarize Tries = count(), Accounts = dcount(UserPrincipalName) by IPAddress\n| where Accounts >= 10',
    notes: [
      'Microsoft Entra ID sign-ins. This is a Microsoft Sentinel table, so its time column is TimeGenerated.',
      'Look at the last week.',
      'Keep failures. ResultType is text, and "0" means success.',
      'One row for each address: how many tries, and on how many different accounts.',
      'Keep addresses that tried ten or more accounts.',
    ],
    result: 'What comes out',
    end: 'One address tried 26 accounts, once or twice each.',
  },
  patterns: {
    title: 'Seven ways to tell bad from normal', layout: 'chips',
    cmp: { cols: ['The idea', 'Shape of the query', 'Example'], rows: [
      ['You were given a bad address, file, or domain', 'where Column in (list)', 'Did anyone visit this domain?'],
      ['Normal programs do not act this way', 'where Column has_any (words)', 'A command that hides itself'],
      ['Too many, too fast', 'summarize count() by, then where', 'Hundreds of files renamed in an hour'],
      ['One source, many targets', 'summarize dcount() by source', 'Password spray'],
      ['Almost nobody has it', 'summarize dcount(DeviceId) by, then where == 1', 'A program on one device only'],
      ['It was not there before', 'join kind=leftanti (lesson 3.1b)', 'First sign-in from a country'],
      ['One thing led to another', 'join plus a time window (lesson 3.1b)', 'Click, then file, then program'],
    ] },
    items: [
      { k: 'Known bad', color: C.bad, text: 'The easiest hunt and the easiest to dodge: attackers change addresses and files often.' },
      { k: 'Behavior', color: C.bad, text: 'Harder to dodge, because the attacker still has to do the job. Expect some normal work to match too.' },
      { k: 'Volume', color: C.group, text: 'Choose the limit after you see what is normal. A broken device can be louder than an attacker.' },
      { k: 'Spread', color: C.group, text: 'Count different targets, not tries.' },
      { k: 'Rare', color: C.order, text: 'Rare is not the same as bad. It is a short list worth reading.' },
      { k: 'New', color: C.order, text: 'Needs a past period to compare with, called a baseline.' },
      { k: 'Sequence', color: C.cut, text: 'The strongest evidence, because separate events line up in time.' },
    ],
  },
  match: {
    title: 'Which pattern fits?', items: [
      { q: 'Another company warns you about one web address used in phishing (trick emails).', o: ['Known bad', 'Rare', 'Volume'], a: 0, why: 'You have the exact value, so filter on it.' },
      { q: 'You want programs that ran on only one of your 600 laptops.', o: ['Volume', 'Rare', 'Known bad'], a: 1, why: 'Count the different devices for each program, then keep the ones equal to 1.' },
      { q: 'One address tries the password "Winter2026!" on every account.', o: ['Rare', 'Spread', 'New'], a: 1, why: 'Count different accounts for each address: dcount(UserPrincipalName) by IPAddress.' },
      { q: 'Word starts a command window.', o: ['Volume', 'Known bad', 'Behavior'], a: 2, why: 'The program is normal and what it does is not.' },
      { q: 'One account renames 48 files in a minute.', o: ['Volume', 'New', 'Known bad'], a: 0, why: 'Count per account and per hour with bin(), then set a limit.' },
    ],
  },
  fix: {
    title: 'Try it: fix the query', tasks: [
      { id: '31a-fix1', t: 'One equals sign', q: 'This should list blocked email. Run it, read the message, and fix it.', s: 'EmailEvents\n| where DeliveryAction = "Blocked"\n| project Timestamp, SenderFromAddress, Subject', a: 'EmailEvents\n| where DeliveryAction == "Blocked"\n| project Timestamp, SenderFromAddress, Subject', hint: 'One <code>=</code> gives something a name. A test needs two.' },
      { id: '31a-fix2', t: 'Wrong time column', q: 'This should count the last day of Microsoft Entra ID sign-ins.', s: 'SigninLogs\n| where Timestamp > ago(1d)\n| count', a: 'SigninLogs\n| where TimeGenerated > ago(1d)\n| count', hint: 'Sentinel tables call the time column something else.', note: 'Defender tables use Timestamp. Sentinel tables use TimeGenerated.' },
      { id: '31a-fix3', t: 'Lost column', q: 'This should list what ran on Priya\'s laptop, <code>ap-lt-07.contoso.com</code>. Keep the same two columns in the result.', s: 'DeviceProcessEvents\n| project Timestamp, FileName\n| where DeviceName =~ "ap-lt-07.contoso.com"', a: 'DeviceProcessEvents\n| where DeviceName =~ "ap-lt-07.contoso.com"\n| project Timestamp, FileName', hint: '<code>project</code> threw away the column that the next line needs. Swap the two lines.' },
      { id: '31a-fix4', t: 'Unnamed count', q: 'This should show devices with more than 50 failed sign-ins.', s: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| summarize count() by DeviceName\n| where count > 50', a: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| summarize Tries = count() by DeviceName\n| where Tries > 50', hint: 'Give the count a name in the summarize line, then use that name.', note: 'It is a warehouse scanner with an old password. Loud, and harmless.' },
      { id: '31a-fix5', t: 'No error, no rows', q: 'No message this time, only an empty result. It should list emails with malware (harmful software), and there are eight.', s: 'EmailEvents\n| where ThreatTypes == "Malware"\n| project Timestamp, RecipientEmailAddress, ThreatTypes', a: 'EmailEvents\n| where ThreatTypes has "Malware"\n| project Timestamp, RecipientEmailAddress, ThreatTypes', hint: 'Take a few rows and look at the column. It can hold more than one threat.', note: 'The value is "Malware, Phish". An empty result can mean that your test was too strict.' },
    ],
  },
  hunt: {
    title: 'Hunt: Monday at Contoso Freight', tasks: [
      { id: '31a-c1', t: 'The email', q: 'Priya Nair in accounts reports a strange email, "Updated bank details". Defender later removed most copies. <b>Which mailboxes still have it?</b> Look for a <code>LatestDeliveryLocation</code> of <code>Inbox/folder</code>.', s: 'EmailEvents\n| where ', a: 'EmailEvents\n| where Subject == "Updated bank details"\n| where LatestDeliveryLocation == "Inbox/folder"\n| project RecipientEmailAddress', need: ['RecipientEmailAddress'], hint: 'Two filters: one on <code>Subject</code>, one on <code>LatestDeliveryLocation</code>. Then project <code>RecipientEmailAddress</code>.', note: 'Three of 14 copies are left. Those need removing now.' },
      { id: '31a-c2', t: 'The click', q: 'The link goes to <code>contoso-billing.example</code>. <b>Who clicked it, when, and was the click allowed?</b>', s: 'UrlClickEvents\n| where ', a: 'UrlClickEvents\n| where Url has "contoso-billing.example"\n| project Timestamp, AccountUpn, ActionType', need: ['Timestamp', 'AccountUpn', 'ActionType'], hint: 'Test <code>Url</code> with <code>has</code>. Show <code>Timestamp</code>, <code>AccountUpn</code>, and <code>ActionType</code>.', note: 'Priya got through at 08:31. Ana was blocked at 09:47.' },
      { id: '31a-c3', t: 'The sign-ins', q: 'Priya clicked at 08:31. <b>From which addresses and countries has Priya signed in since Monday 08:31?</b> Give one row for each address and country, with a count.', s: 'SigninLogs\n| where TimeGenerated > datetime(2026-12-14 08:31)\n| where ', a: 'SigninLogs\n| where TimeGenerated > datetime(2026-12-14 08:31)\n| where UserPrincipalName =~ "priya.nair@contoso.com"\n| summarize Signins = count() by IPAddress, Location', hint: 'Filter on <code>UserPrincipalName</code>, then summarize with <code>count()</code> by <code>IPAddress</code> and <code>Location</code>.', note: 'The Netherlands, three minutes after the click. Somebody is using the stolen session.' },
      { id: '31a-c4', t: 'The program', q: 'On Monday afternoon <code>RemoteSupport.exe</code> ran on Priya\'s laptop. <b>Which device connected out because of it, to which address, and how many times?</b>', s: 'DeviceNetworkEvents\n| where InitiatingProcessFileName =~ "RemoteSupport.exe"\n| ', a: 'DeviceNetworkEvents\n| where InitiatingProcessFileName =~ "RemoteSupport.exe"\n| summarize Connections = count() by DeviceName, RemoteIP', hint: 'One row for each <code>DeviceName</code> and <code>RemoteIP</code>, with a <code>count()</code>.', note: '59 connections in five hours, about one every five minutes. A steady beat like that is called beaconing.' },
      { id: '31a-c5', t: 'Rare programs', q: 'What else is unusual? <b>Which programs ran on only one device all week?</b> Give the program name and the number of devices. Treat upper and lower case as the same.', s: 'DeviceProcessEvents\n| summarize Devices = dcount(DeviceId) by FileName = tolower(FileName)\n| ', a: 'DeviceProcessEvents\n| summarize Devices = dcount(DeviceId) by FileName = tolower(FileName)\n| where Devices == 1', hint: 'You already have the number of devices for each program. Keep the ones where it is 1.', note: 'The attacker\'s tool, three commands that look around the network, and vssadmin.exe, which was used to delete backups.' },
      { id: '31a-c6', t: 'The damage', q: '<b>Which device had more than 20 file events of one kind within one hour?</b> Show the kind of event, the device, the hour, and the number.', s: 'DeviceFileEvents\n| summarize Files = count() by ', a: 'DeviceFileEvents\n| summarize Files = count() by ActionType, DeviceName, bin(Timestamp, 1h)\n| where Files > 20', hint: 'Group by three things: <code>ActionType</code>, <code>DeviceName</code>, and <code>bin(Timestamp, 1h)</code>.', note: '48 files renamed on FILE-01 at 18:00. That is ransomware at work: it locks files so the attacker can demand money.' },
    ],
  },
};

const row = (...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${['', 'Message', 'What to change'][i]}"` : ''}>${x}</td>`).join('')}</tr>`;

export default {
  id: '3-1a', minutes: 50,
  summary: 'Learn to read and write the query language behind Microsoft Defender and Microsoft Sentinel, then use it to follow an attack through a week of practice data.',
  sections: [
    { id: 'read', title: 'How a query reads', covers: [0], html: `
<p class="lede">A query is a list of steps. Each pipe, <code>|</code>, hands the rows to the next step.</p>
<p>Think of a pile of paper forms that goes along a row of desks. The first clerk throws out the old forms, the next one crosses out some boxes, and the last one counts what is left. Nobody can work on a form that an earlier desk threw away. That is why the order matters.</p>
<div data-w="kqlflow" data-d="read"></div>
<p>Every step does something to the rows, to the columns, or to both. If you know which, you know what the next step still has to work with.</p>
<div data-w="explorer" data-d="steps"></div>
<div data-w="ask" data-d="askOrder"></div>
<details class="deep"><summary>Rules that catch beginners</summary><div><ul class="dense">
<li>Names of tables, columns, and functions are case-sensitive. <code>filename</code> is not <code>FileName</code>.</li>
<li>Text goes in quotes. Numbers, and lengths of time such as <code>7d</code>, <code>12h</code>, or <code>30m</code>, do not. There is no unit for weeks.</li>
<li>Times are in Coordinated Universal Time (UTC). Write a fixed time as <code>datetime(2026-12-14 08:30)</code>.</li>
<li>Everything after <code>//</code> on a line is a note to yourself.</li></ul></div></details>
<details class="deep"><summary>More steps to recognize in an exam query</summary><div><ul class="dense">
<li><code>project-away</code> drops the columns you name and keeps the rest. <code>project-rename</code> only changes a name.</li>
<li><code>iff(test, a, b)</code> gives one of two values. <code>case()</code> does the same for more than two.</li>
<li><code>getschema</code> lists the columns of a table and their types.</li>
<li><code>externaldata</code> reads a file from a web address, such as a list of bad addresses.</li>
<li><code>ipv4_is_private()</code> tells an inside address from an outside one. <code>ipv4_is_in_range()</code> tests an address against a range.</li></ul></div></details>` },
    { id: 'filter', title: 'Filter: find the right rows', covers: [0], html: `
<p class="lede">Two questions choose the test for you. Must the <b>whole</b> value match, one <b>word</b> in it, or only a <b>piece</b>? And can the capitals differ?</p>
<div data-w="kqltests" data-d="words"></div>
<div data-w="explorer" data-d="tests"></div>
<div data-w="ask" data-d="askWord"></div>
<div class="callout trap"><b>Exam trap</b> <code>has</code> is not a shorter <code>contains</code>. <code>"KustoExplorerQueryRun" has "Explorer"</code> is false, and with <code>contains</code> it is true. If both would find the rows, choose <code>has</code>, because it is faster. Its index covers words of three or more characters.</div>
<p>Attackers add spaces, quotes, and other signs to a command. So test <code>FileName</code> for the program, and <code>ProcessCommandLine</code> for a few small words. Do not test for one exact line.</p>
<div data-w="kql" data-d="first"></div>
<details class="deep"><summary>Combining tests, and empty values</summary><div><ul class="dense">
<li><code>and</code> is read before <code>or</code>. Use brackets: <code>where (A or B) and C</code>.</li>
<li>A range includes both ends: <code>where Timestamp between (ago(2d) .. ago(1d))</code>.</li>
<li>Missing text is empty, not null. Test it with <code>isempty()</code> or <code>isnotempty()</code>. For numbers and dates, use <code>isnull()</code>.</li>
<li><code>where RemotePort != 443</code> also keeps rows with no port at all.</li>
<li><code>has_cs</code> and <code>contains_cs</code> are the versions that care about upper and lower case.</li></ul></div></details>` },
    { id: 'group', title: 'Summarize: from rows to an answer', covers: [0], html: `
<p class="lede">Sort the forms into piles, and then write one line about each pile. What you put after <code>by</code> says what the piles are.</p>
<div data-w="kqlgroup" data-d="group"></div>
<div data-w="ask" data-d="askGone"></div>
<p>Each function answers a different question about one pile. Choose the question first.</p>
<div data-w="explorer" data-d="aggs"></div>` },
    { id: 'hunt', title: 'Hunting patterns', covers: [0], html: `
<p class="lede">You can now write each line. The hard part is to choose them. Watch how a question becomes a query.</p>
<div data-w="worked" data-d="example"></div>
<p>That was one pattern, <b>volume</b>. Other attacks look different, because the attacker needs something different. A guesser needs many accounts, and a new tool has never run here before. So ask first how the attack differs from normal work.</p>
<div data-w="explorer" data-d="patterns"></div>
<div data-w="kqlflow" data-d="spray"></div>
<div data-w="ask" data-d="askBy"></div>
<div data-w="pick" data-d="match"></div>
<div class="callout trap"><b>Exam trap</b> A password spray is <b>one source, many accounts</b>: count the accounts <code>by IPAddress</code>. Brute force is <b>many tries, one account</b>: count the tries <code>by UserPrincipalName</code>.</div>` },
    { id: 'fix', title: 'When a query fails', covers: [0], html: `
<p class="lede">An error is the easy case, because it tells you that something is wrong. An empty result is worse: it looks like good news.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>You wrote</th><th>Message</th><th>What to change</th></tr></thead><tbody>
${row('<code>where FileName = "x"</code>', 'The expression must have the type bool.', 'Use <code>==</code> or <code>=~</code>. (Bool means true or false.)')}
${row('<code>where FileName == cmd</code>', "The name 'cmd' does not refer to any known column&hellip;", 'Put text in quotes.')}
${row('<code>DeviceProcessEvent</code>', "The name 'DeviceProcessEvent' does not refer to any known table&hellip;", 'Check the spelling and the capitals.')}
${row('<code>wher FileName =~ "x"</code>', 'Query operator expected.', 'The word after the pipe is not a step.')}
${row('<code>where Timestamp &gt; "2026-12-14"</code>', "The operator '&gt;' is not defined for the operand types datetime and string.", 'Write <code>datetime(2026-12-14)</code>.')}
${row('<code>project count()</code>', "The aggregate function 'count' is not allowed in this context.", 'Counting belongs in <code>summarize</code>.')}
</tbody></table></div>
<div class="callout note"><b>No error, no rows?</b> Check in this order: the time range, upper and lower case, a test that is too strict, then whether this table gets that kind of event at all.</div>
<div data-w="kql" data-d="fix"></div>` },
    { id: 'case', title: 'Put it together', covers: [0], html: `
<p class="lede">Six short queries follow one attack, from a trick email to locked files. Before you type, take each question apart: what happened, which ones, and for each what?</p>
<div data-w="kql" data-d="hunt"></div>
<details class="deep"><summary>What would you do about it?</summary><div><p>Remove the last three emails and block the sender and the link. Sign Priya out everywhere and reset the password. Isolate Priya's laptop, which means cutting it off from the network while Defender can still reach it. The lessons in domain 2 cover each action and the order to do them in.</p></div></details>` },
  ],
  data,
  traps: [
    '== and in care about upper and lower case. =~ and in~ do not. File, device, and account names are safer with =~.',
    'has finds whole words and is fast. contains finds any characters and is slow.',
    'Defender tables use Timestamp. Sentinel tables use TimeGenerated.',
    'take 10 gives any ten rows. For the newest ten, write top 10 by Timestamp.',
    'After project or summarize, columns you did not keep are gone for every later step.',
    'dcount() is an estimate. count() counts rows, not different values.',
    'ResultType in SigninLogs is text, and "0" means the sign-in worked.',
    'Filter on time first, then on the test that removes the most rows.',
  ],
  cards: [
    ['What does the pipe | do in a query?', 'It passes the rows from one step to the next step.'],
    ['Which step keeps only rows that pass a test?', 'where'],
    ['project or extend: which one drops the columns you do not name?', 'project. extend keeps them all and adds one.'],
    ['What does take 10 return?', 'Any ten rows, in no promised order.'],
    ['How do you get the ten newest rows?', 'top 10 by Timestamp'],
    ['Which way does sort by go if you do not say?', 'Descending: largest or newest first.'],
    ['== or =~: which ignores upper and lower case?', '=~'],
    ['What is the difference between has and contains?', 'has finds a whole word and uses an index. contains finds characters anywhere and is slower.'],
    ['Does "PowerShell.exe" has "power" match?', 'No. power is only part of the word PowerShell.'],
    ['How do you test for any of several words in a command line?', 'ProcessCommandLine has_any ("word1", "word2")'],
    ['Which time column do Defender tables use?', 'Timestamp'],
    ['Which time column do Sentinel tables use?', 'TimeGenerated'],
    ['How do you write "the last seven days"?', 'where Timestamp > ago(7d)'],
    ['What does summarize count() by AccountName give?', 'One row for each account, with the number of rows it had.'],
    ['What is the column called if you write summarize count() with no name?', 'count_'],
    ['Which function counts different values?', 'dcount(). It is an estimate.'],
    ['What does arg_max(Timestamp, *) by DeviceName return?', 'The whole newest row for each device.'],
    ['What does bin(Timestamp, 1h) do?', 'Rounds each time down to the hour, so you can count per hour.'],
    ['Password spray or brute force: one address, many accounts?', 'Password spray. Use dcount of accounts by address.'],
    ['What does ResultType "0" mean in SigninLogs?', 'The sign-in worked. Any other value is a failure.'],
  ],
  quiz: [
    { q: 'You need the 20 most recent failed sign-ins from DeviceLogonEvents. Which last step gives you those?', o: ['| take 20', '| top 20 by Timestamp', '| sort by Timestamp asc | take 20', '| summarize count() by Timestamp'], a: 1, why: 'top sorts newest first unless you say otherwise, then keeps 20. take alone keeps any 20 rows, and asc puts the oldest first.' },
    { q: 'The query below finds nothing, but the device timeline shows PowerShell running today. What is the best change?', x: 'DeviceProcessEvents\n| where Timestamp > ago(1d)\n| where FileName == "PowerShell.EXE"', o: ['Look back 30 days instead of 1', 'Change == to =~', 'Use DeviceEvents as the table', 'Add | take 100 at the end'], a: 1, why: '== needs the capitals to match exactly, and =~ does not. The timeline already shows an event in the time range, so a longer range does not fix the test.' },
    { q: 'You want command lines that contain the word whoami, in a table with many millions of rows. Which filter is the best choice?', o: ['where ProcessCommandLine contains "whoami"', 'where ProcessCommandLine has "whoami"', 'where ProcessCommandLine matches regex "whoami"', 'where ProcessCommandLine == "whoami"'], a: 1, why: 'has uses the index of whole words, so it is fast. contains and regex have to read every value. == misses whoami /all.' },
    { q: 'Which value does the test has "shell" match?', o: ['PowerShell.exe', 'D:\\shell-old', 'WindowsPowerShell', 'shellcode.bin'], a: 1, why: 'shell stands alone there, between a backslash and a hyphen. In the other values it is only part of a longer word.' },
    { q: 'One outside address may be trying a common password on many accounts. Which line shows it best?', o: ['summarize count() by UserPrincipalName', 'summarize dcount(UserPrincipalName) by IPAddress', 'summarize dcount(IPAddress) by UserPrincipalName', 'summarize max(TimeGenerated), count() by IPAddress'], a: 1, why: 'A spray is one source and many accounts, so count different accounts for each address. Counting per account shows only one or two tries each.' },
    { q: 'What is wrong with this query?', x: 'DeviceNetworkEvents\n| project Timestamp, RemoteIP\n| where DeviceName =~ "jump-02.contoso.com"', o: ['project removed DeviceName before where needed it', 'where must come straight after the table name', '=~ works on numbers and dates, but not on text such as names', 'RemoteIP is not in this table'], a: 0, why: 'project keeps only the columns you name. Filter first, then project. A where can go anywhere, as long as its column still exists.' },
    { q: 'A query for SigninLogs starts with where Timestamp > ago(1d) and returns an error. Why?', o: ['ago() does not accept days', 'The table calls its time column TimeGenerated', 'SigninLogs does not keep a time for each row', 'A time filter must be the last step'], a: 1, why: 'SigninLogs is a Sentinel table, and those use TimeGenerated. Defender tables use Timestamp.' },
    { q: 'You need one row for each device, holding everything from its latest record. Which line does it?', o: ['summarize max(Timestamp) by DeviceName', 'summarize arg_max(Timestamp, *) by DeviceName', 'sort by Timestamp | distinct DeviceName, Timestamp', 'top 1 by Timestamp'], a: 1, why: 'arg_max with a star brings back the whole newest row for each group. max gives only the time, and top 1 gives one row in total.' },
    { q: 'What does this query return?', x: 'EmailEvents\n| where Timestamp > ago(7d)\n| where EmailDirection == "Inbound"\n| summarize Messages = count()\n    by DeliveryAction', o: ['The total number of emails, as one number', 'Every inbound email with its delivery action', 'One row per delivery action with its number of emails', 'The number of different delivery actions for each sender'], a: 2, why: 'summarize makes one row for each different value after by, so you see how many were delivered, junked, or blocked.' },
    { q: 'A program runs on one device out of 5,000. Which steps find programs like that?', o: ['summarize Devices = dcount(DeviceId) by SHA1, then where Devices == 1', 'summarize Runs = count() by DeviceId, DeviceName, then where Runs == 1', 'distinct FileName, then take 1', 'where DeviceId == 1, then count by FileName'], a: 0, why: 'Count the different devices for each program, here by SHA1 (its fingerprint), and keep the ones seen on a single device.' },
    { q: 'You run summarize count() by DeviceName and next want devices with more than 100 rows. Which line works?', o: ['where count > 100', 'where count() > 100', 'where count_ > 100', 'where DeviceName > 100'], a: 2, why: 'A count with no name of its own is called count_. Naming it, as in Total = count(), is easier to read.' },
    { q: 'Which filter finds both of these command lines? (Choose the best one.)', x: 'powershell.exe -enc SQBFAFgA\nPowerShell.exe -EncodedCommand SQBFAFgA', o: ['ProcessCommandLine has "-enc"', 'ProcessCommandLine has_any ("-enc", "-EncodedCommand")', 'ProcessCommandLine == "-enc"', 'ProcessCommandLine has_all ("-enc", "-EncodedCommand", "powershell")'], a: 1, why: 'has looks for whole words, so -enc does not match -EncodedCommand. has_any accepts either word. has_all needs both in the same command.' },
    { q: 'A server shows 2,000 failed sign-ins in a day, all for one service account, from one printer. What should you do first?', o: ['Treat it as a password spray and block all sign-ins to that server', 'Check whether the printer has an old saved password', 'Ignore it, because attackers never use printers', 'Delete the service account'], a: 1, why: 'One source and one account, at a steady rate, is often a saved password that expired. Check before you act. It could still be brute force, so do not ignore it.' },
    { q: 'A query returns no rows and no error. Which two causes are likely? (Choose two.)', o: ['The time range is too short', 'The query has a spelling mistake in a column name', 'The test uses == and the capitals differ', 'A pipe is missing between two steps'], a: [0, 2], why: 'Both give a valid query that matches nothing. A misspelled column or a missing pipe gives an error message instead.' },
  ],
};
