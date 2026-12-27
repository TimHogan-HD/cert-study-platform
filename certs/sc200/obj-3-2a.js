// Lesson 3.2a: hunting queries, KQL jobs in the data lake, and summary rules, next to search jobs and restore.
// Limits and names follow Microsoft Learn (December 2026).
import { finder, jobwindow, sumrule } from './fig-3-2a.js';
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', off: '#5b6475' };

const data = {
  start: {
    problem: 'The firewall writes millions of rows a day. Keeping them all in fast storage costs too much, so after a while they are only in cheap, slow storage. Now you want to know: did any computer contact this address in spring? And please tell us each night if it happens again. How do you search what you cannot afford to keep at hand?',
    idea: 'Read the large pile <b>once</b>, and keep only the <b>small part you need</b> in fast storage. After that, all the quick tools can work with the small part. The tools in this lesson differ in three things: which pile they read, what they bring back, and how often.',
    know: ['Choose a search from where the data is, what you need, and how often', 'Explain why a job must stop reading 15 minutes before now', 'Turn rows from cheap storage into an alert', 'Decide which columns a summary must keep, before the full log is gone'],
  },
  ways: {
    title: 'Five ways to use an archive', rows: [
      ['Hunting query', 'Look through the papers on your desk', 'Recent logs, any question, an answer at once.', C.cut],
      ['KQL job', 'Send somebody to the basement with a list', 'They compare, count, and put a short result on your desk. Once, or every night.', C.shape],
      ['Search job', '"Bring me each page with this name on it"', 'You get the pages. Nobody counts or compares them for you.', C.group],
      ['Restore', 'Carry a few boxes back up', 'Everything in them is at hand again, and takes up space that you pay for.', C.bad],
      ['Summary rule', 'Write down the day\'s totals before the papers go down', 'It works from today on. It knows nothing about last month.', C.order],
    ],
  },
  example: {
    title: 'A supplier was hacked in May', q: 'This case is made up. It is December. A supplier asks: "Did anybody use our network to sign in to your accounts <b>since May</b>? Which accounts, and how often?" Your sign-in logs stay in fast storage for 90 days. Older ones are only in the data lake.',
    rows: [
      ['Since May. That is longer than 90 days.', 'A hunting query would run and show some rows. That is the danger: it finds September to December and <b>looks complete</b>. No error says that May is missing.', 'Read from the data lake.'],
      ['Which accounts, and how often.', 'A search job reaches back to May too. But it brings back rows. It cannot count them for each account.', 'You need full KQL on old data.'],
      ['One question, asked once.', 'Restore allows full KQL too, but not for logs that are only in the data lake. And you pay for the whole period, which is worth it for many different questions, not for one.', 'Run a <b>KQL job, one time</b>.'],
      ['The result will have one row for each account.', 'The heavy reading happens once. What is left is tiny, so fast storage for it costs little.', 'Let the job save it in the analytics tier, and ask the next questions there.'],
    ],
    end: 'where is the data, what must come back, how often? Each answer removes tools from the list. Also ask what a quick query would leave out <b>without telling you</b>.',
  },
  askDelta: {
    q: 'A query found 40 results yesterday and 40 today. Results delta is <b>0</b>. Can there still be something new?',
    o: [
      ['No, because the same 40 rows were found again', false, 'The page did not compare the rows. Which two numbers did it subtract?'],
      ['Yes, because the delta compares counts, not rows', true, 'If ten old results stop and ten new ones start, the count stays at 40. So the delta is good for choosing <b>where to look first</b>. It does not prove that nothing changed.'],
      ['Yes, because 0 means that the data source is missing', false, 'A missing source shows N/A. Here the query ran twice and found something both times. What is lost when 40 rows become one number?'],
      ['No, because an attack always raises the number', false, 'It often does. Now think of a day on which some harmless results also disappear.'],
    ],
  },
  askCopy: {
    q: 'A colleague wants to make it simpler: "Let the job copy <b>all</b> firewall rows to the analytics tier. Then the rule can look for the bad addresses itself." What is the drawback?',
    o: [
      ['An analytics rule cannot compare two tables', false, 'It can: its query may join tables. Think about the amount of data that the job would move.'],
      ['A job can save only rows that match something', false, 'A job saves whatever its query returns, also all rows. Why were these rows in the lake and not in the analytics tier?'],
      ['You pay for fast storage of every row', true, 'It would work, but the lake was chosen to avoid exactly that cost. The job should do the heavy comparing <b>next to the pile</b> and bring up only the few matches.'],
    ],
  },
  askLate: {
    q: 'Your hourly job uses <code>ago(75m) .. ago(15m)</code>. The logs of one branch office reach the lake <b>40 minutes</b> late. What happens to them?',
    o: [
      ['Many are never saved', true, 'A row from 20 minutes before the run lies inside the window, but it has not arrived yet. The next run reads the next hour and does not look back. So the gap at the end must be as long as the <b>slowest</b> source: here at least 40 minutes, with both ends of the window moved.'],
      ['The next run picks them up', false, 'The next run chooses rows by the time in <code>TimeGenerated</code>. Which hour does it ask for?'],
      ['They are saved twice', false, 'That needs two runs whose windows overlap. Do these windows overlap?'],
      ['The job waits until they have arrived', false, 'A job does not know that rows are missing. It reads what is there at that moment and ends.'],
    ],
  },
  askGone: {
    q: 'A summary rule has kept <b>connections per destination and day</b> for a year. The full log is deleted after 30 days. Today you learn that a destination was bad in spring. You add <code>SourceIP</code> to the rule. What will it tell you about spring?',
    o: [
      ['Which computers connected, after the next run', false, 'The next run reads the next slice of new data. Where would it find the rows of spring?'],
      ['How many computers connected, but not which', false, 'To count computers, you would need to tell them apart. Did the old totals keep anything about the computer?'],
      ['Which computers connected, once a year has passed', false, 'Waiting adds new days only. What is left of the days in spring?'],
      ['Nothing new', true, 'The totals show that connections were made, not by whom. The rule cannot go back, and the rows are deleted. So choose the columns by the questions you may ask <b>later</b>, and keep the full log long enough to investigate.'],
    ],
  },
  recall: { id: '32a', items: [
    ['Which three questions choose the search for you?', 'Where is the data, what must come back (all rows, totals, or answers to many questions), and how often?'],
    ['Why does an alert from data lake logs need two tools?', 'An analytics rule cannot read the lake, and a KQL job cannot raise an alert. The job saves the matches in the analytics tier, and the rule reads them there.'],
    ['Why does the window of a job end 15 minutes ago, and not now?', 'New rows need up to 15 minutes to reach the lake. A window that ends now misses the late ones, and the next run does not look back.'],
    ['Why should a summary rule have no time filter of its own?', 'The rule already gives each run its slice of time. Your filter would cut a part out of that slice, and those rows would be missing from the totals.'],
    ['When is restore better than a KQL job?', 'When you have many different questions about one old period. You pay for its size and for the days that you keep it, and not for a new scan with each question.'],
  ] },
  find: {
    title: 'Which search fits?', tasks: [
      { id: '32a-f1', t: 'An idea', a: 'hunt', set: { w: 'now', n: 'look', r: 'once' }, q: 'You have a new idea about <b>last week\'s sign-ins</b>. It may turn out to be nothing. You want to join two tables and look.', note: 'Recent data, one look, full KQL. Nothing is faster or cheaper.' },
      { id: '32a-f2', t: 'One address', a: 'search', set: { w: 'old', n: 'rows', r: 'once' }, q: 'The police ask about one address. You need <b>each firewall row with it from ten months ago</b>. The analytics table is huge.', note: 'One table, one simple filter, a very large scan. The rows land in a table that ends in _SRCH.' },
      { id: '32a-f3', t: 'Each night', a: 'job', set: { w: 'lake', n: 'look', r: 'again' }, q: 'Firewall logs are kept <b>only in the data lake</b>. Each night they must be <b>matched with the list of bad addresses</b>.', note: 'A join, on the lake, on a schedule. Save the matches to the analytics tier, and an analytics rule can raise the alert.' },
      { id: '32a-f4', t: 'Next year', a: 'sum', set: { w: 'next', n: 'totals', r: 'again' }, q: 'In a year, management wants a chart of <b>refused connections per day</b>. Keeping all rows for a year costs too much. Start today.', note: 'The rule saves a few rows each day. The full log can be deleted much earlier.' },
      { id: '32a-f5', t: 'Audit', a: 'restore', set: { w: 'old', n: 'many', r: 'once' }, q: 'Five investigators must work through <b>two weeks from last spring</b>, from a table in the analytics tier with long-term retention. They will run <b>many different queries</b> for days.', note: 'Once the two weeks are back, all KQL works at full speed. Remove it when the work is done, because the cost runs until then. For logs that are only in the data lake, restore does not work: use a KQL job.' },
      { id: '32a-f6', t: 'Last half year', a: 'job', set: { w: 'lake', n: 'totals', r: 'once' }, q: 'The same chart of refused connections, but for <b>the past six months</b>. One time. The rows are <b>only in the data lake</b>.', note: 'A summary rule starts today and cannot fill in the past. For both, use a job for the past and a rule from now on.' },
    ],
  },
  queue: {
    title: 'Read the queries page', items: [
      { q: 'Which query do you open first?', o: ['Encoded PowerShell', 'New inbox rules', 'Rare countries', 'Refused connections'], a: 1, why: 'Zero before, six now. A change on a rare event says more than a large number that is always there.' },
      { q: 'What does N/A for Rare countries mean?', o: ['No rare country was found', 'The query is still running', 'The table is missing: check the connector'], a: 2, why: 'N/A means that the query could not look. Zero would mean that it looked and found nothing.' },
      { q: 'Encoded PowerShell shows 412 results each day. Should it become an analytics rule?', o: ['Yes, it always finds something', 'Not as it is: filter the known causes first'], a: 1, why: 'A person can skim noisy hunting results. A rule would raise alerts for the same noise each day.' },
      { q: 'You want to change a query that came with a solution.', o: ['Edit it', 'Clone it, then edit the copy', 'Delete it and write a new one'], a: 1, why: 'Only queries with the source Custom can be edited.' },
    ],
  },
  delta: {
    title: 'Try it: results delta', tasks: [
      { id: '32a-delta', t: 'What changed', q: 'The page compares the last 24 hours with the 24 hours before. <b>Fill in <code>Before</code></b> and sort by the largest change.', s: 'CloudAppEvents\n| where ActionType == "FileDownloaded"\n| summarize Results = countif(Timestamp > ago(1d)),\n    Before = countif(Timestamp between ( .. ))\n    by Person = AccountDisplayName\n| extend Delta = Results - Before\n| sort by Delta desc', a: 'CloudAppEvents\n| where ActionType == "FileDownloaded"\n| summarize Results = countif(Timestamp > ago(1d)),\n    Before = countif(Timestamp between (ago(2d) .. ago(1d)))\n    by Person = AccountDisplayName\n| extend Delta = Results - Before\n| sort by Delta desc', ordered: true, hint: 'From two days ago until one day ago: <code>ago(2d) .. ago(1d)</code>', note: 'Compare it with a normal week before you worry: the day before was mostly Sunday, when few people work.' },
    ],
  },
  purpose: {
    title: 'Three ways to use the same KQL', layout: 'chips',
    cmp: { cols: ['Made for', 'Alerts?', 'Noise allowed', 'Response'], rows: [
      ['Something you are not sure of', 'No', 'Much: a person reads it', 'None'], ['Something you want to hear about each time', 'Yes', 'Little', 'Through automation rules'], ['The same, on Defender data', 'Yes', 'Little', 'Built in: device, user, file, email'],
    ] },
    items: [
      { k: 'Hunting query', color: C.cut, text: 'Runs when you select it. Queries marked as <b>favorites</b> also run when the page opens.' },
      { k: 'Analytics rule', color: C.bad, text: 'Runs on a schedule. From a proven hunting query, choose <b>New alert rule</b>.' },
      { k: 'Custom detection', color: C.group, text: 'Made from a query in advanced hunting.' },
    ],
  },
  hunts: {
    title: 'A hunt: one idea from start to end', rows: [
      ['Idea', 'Write down what you think', '"Somebody creates inbox rules to hide mail." This sentence is the hypothesis.', C.off],
      ['Queries', 'Add queries to the hunt', 'The hunt gets its own copies. Changing one does not change the original.', C.cut],
      ['Evidence', 'Run them and note what you find', 'Rows, accounts, devices, and comments stay with the hunt.', C.shape],
      ['Result', 'Validated or invalidated', 'Both are useful. An idea that proved wrong saves the next person the work.', C.order],
      ['Next', 'Incident or rule', 'Found something: open an incident. Proven query: turn it into a rule.', C.ok],
    ],
  },
  tiers: {
    title: 'Two places for logs', layout: 'chips',
    cmp: { cols: ['Speed', 'Cost to keep', 'How long', 'Feeds analytics rules'], rows: [['Fast', 'Higher', 'Months', 'Yes'], ['Slower', 'Lower, but each query costs by the amount it reads', 'Up to 12 years', 'No']] },
    items: [
      { k: 'Analytics tier', color: C.cut, text: 'Hunting queries, analytics rules, and workbooks read from here.' },
      { k: 'Data lake tier', color: C.shape, text: 'KQL jobs and notebooks read from here. Data in the analytics tier is copied here too, at no extra charge.' },
    ],
  },
  path: {
    title: 'From a cheap log to an alert', rows: [
      ['Lake', 'Firewall logs arrive', 'It takes up to 15 minutes until they can be queried.', C.shape],
      ['Job', 'A KQL job runs each night', 'It joins the logs with the bad addresses, and keeps only the matches.', C.order],
      ['Table', 'FirewallMatches_KQL_CL', 'A small table in the analytics tier. The ending is added for you. A table saved in the lake ends in _KQL (preview).', C.cut],
      ['Rule', 'An analytics rule reads the table', 'It raises the alert. The job itself never does.', C.bad],
    ],
  },
  window: {
    title: 'An hourly job, and rows that come late', q: 'Rows need a few minutes to reach the lake. <b>Choose the window that saves each row exactly once.</b>',
    runs: ['10:00', '11:00', '12:00', '13:00'], rows: [['09:20', '09:26'], ['09:50', '10:04'], ['10:10', '10:18'], ['10:46', '10:57'], ['10:55', '11:08'], ['11:30', '11:41'], ['11:52', '12:05']],
    opts: [
      { t: 'ago(1h) .. now()', from: 60, to: 0, note: 'Rows from the last minutes are not there yet when the job runs. The next run starts after them.' },
      { t: 'ago(75m) .. now()', from: 75, to: 0, note: 'Nothing is lost, but two runs overlap by 15 minutes. The second one saves the same row again.' },
      { t: 'ago(75m) .. ago(15m)', from: 75, to: 15, note: 'Still one hour long, but it ends 15 minutes ago. By then the rows have arrived, and no two runs overlap.' },
    ],
  },
  jobs: {
    title: 'Try it: the query inside a job', tasks: [
      { id: '32a-late', t: 'Leave a gap', q: 'This query is for an hourly job. <b>Move the window</b> so that it ends 15 minutes ago and is still one hour long.', s: 'CommonSecurityLog\n| where TimeGenerated > ago(1h)\n| summarize Connections = count() by DestinationIP', a: 'CommonSecurityLog\n| where TimeGenerated between (ago(75m) .. ago(15m))\n| summarize Connections = count() by DestinationIP', hint: '<code>between (ago(75m) .. ago(15m))</code>', note: 'The numbers differ from the first version, because the window moved. The next run will take the last 15 minutes.' },
      { id: '32a-ioc', t: 'Match', q: 'The nightly job. <code>Bad</code> holds the bad addresses. <b>Join the firewall log with it</b> on the destination.', s: 'let Bad = ThreatIntelIndicators\n    | summarize arg_max(TimeGenerated, *) by Id\n    | where IsActive == true and ObservableKey startswith "ipv4"\n    | project BadIP = ObservableValue;\nCommonSecurityLog\n| where TimeGenerated between (ago(1455m) .. ago(15m))\n| join kind=inner Bad on \n| summarize Connections = count() by SourceIP, DestinationIP', a: 'let Bad = ThreatIntelIndicators\n    | summarize arg_max(TimeGenerated, *) by Id\n    | where IsActive == true and ObservableKey startswith "ipv4"\n    | project BadIP = ObservableValue;\nCommonSecurityLog\n| where TimeGenerated between (ago(1455m) .. ago(15m))\n| join kind=inner Bad on $left.DestinationIP == $right.BadIP\n| summarize Connections = count() by SourceIP, DestinationIP', hint: '<code>$left.DestinationIP == $right.BadIP</code>', note: 'One laptop, 20 connections. 1,455 minutes are 24 hours and 15 minutes.' },
    ],
  },
  form: {
    title: 'Create the job',
    fields: [
      { k: 'd', t: 'Save results in', o: [['an', 'Analytics tier'], ['lake', 'Data lake tier (preview)']] }, { k: 'r', t: 'Run', o: [['one', 'One time'], ['hour', 'Hourly'], ['day', 'Daily']] },
      { k: 'w', t: 'Window in the query', o: [['h', 'ago(1h) .. now()'], ['h15', 'ago(75m) .. ago(15m)'], ['d15', 'ago(1455m) .. ago(15m)'], ['half', 'ago(180d) .. ago(15m)']] },
    ],
    tasks: [
      { id: '32a-j1', t: 'Alert', q: '<b>Each night</b>, match a day of firewall logs with the bad addresses. An <b>analytics rule</b> will read the result.', want: { d: 'an', r: 'day', w: 'd15' }, why: { d: 'Analytics rules cannot read the data lake tier.', r: 'The task says each night.', w: 'A day of logs, ending 15 minutes ago so that late rows are in.' }, note: 'The first run must be at least 30 minutes after you create the job.' },
      { id: '32a-j2', t: 'Look back', q: 'Count connections per day for <b>the past six months</b>. You need this <b>once</b>. It will be <b>read rarely and must be cheap to keep</b>.', want: { d: 'lake', r: 'one', w: 'half' }, why: { d: 'Read rarely and cheap to keep: that is the lake.', r: 'You need it once.', w: 'Six months are about 180 days.' }, note: 'A one-time job starts when you submit it. Editing it later runs it again at once.' },
      { id: '32a-j3', t: 'Hourly', q: '<b>Each hour</b>, copy admin sign-ins from the lake for a <b>workbook and a rule</b>. No row may be missed or saved twice.', want: { d: 'an', r: 'hour', w: 'h15' }, why: { d: 'Workbooks and rules read the analytics tier.', r: 'The task says each hour.', w: 'One hour long, but it must end 15 minutes ago.' }, note: 'Allow another 15 to 30 minutes before the saved rows appear in advanced hunting.' },
    ],
  },
  sum: {
    title: 'Build a summary rule',
    tasks: [
      { id: '32a-s1', t: 'Chart', cols: ['DestinationPort', 'DeviceAction'], bin: 1440, q: 'A yearly chart: <b>refused connections per day, one line for each port</b>. As few rows as possible.', miss: { DestinationPort: 'Without the port, there is one line only.', DeviceAction: 'Without <code>DeviceAction</code>, refused and accepted connections are in one total. Nobody can split them later.' }, tbin: 'The chart has one point per day.', note: '287 rows became 27. A real firewall writes millions of rows, and this table would hardly grow.' },
      { id: '32a-s2', t: 'Large transfer', cols: ['SourceIP', 'DestinationIP'], bin: 60, q: 'Later you want to see <b>which computer sent a lot of data, to which address, and in which hour</b>.', miss: { SourceIP: 'You would see where the data went, but not which computer sent it.', DestinationIP: 'You would see the computer, but not where the data went.' }, tbin: 'The question asks for the hour. A larger bin hides it, and a smaller one makes more rows.', note: 'Look at the top row: about 4.2 billion bytes (3.9 GB) in one hour on Monday evening, to an address outside the company. Below it is the nightly backup.' },
      { id: '32a-s3', t: 'Bad addresses', cols: ['DestinationIP'], bin: 60, q: 'A rule compares <b>the destinations of each hour</b> with the list of bad addresses. It needs <b>nothing else</b>.', miss: { DestinationIP: 'The rule needs the destination to compare it.' }, tbin: 'The rule looks at each hour.', note: 'The rule reads one short list per hour instead of the whole log. If it finds a match, open the full log to see which computer it was.' },
    ],
  },
  sumform: {
    title: 'Repair the summary rule', items: [
      { q: 'The query has | where TimeGenerated > ago(1h), and the bin is six hours. Five of six hours are missing.', o: ['Make the bin one hour', 'Remove the time filter', 'Add a delay of five hours'], a: 1, why: 'The rule sets the window for each run. Your own filter cuts pieces out of it.' },
      { q: 'The logs of one appliance arrive 40 minutes late, and their rows are missing.', o: ['Set a longer delay', 'Set a larger bin', 'Run the rule twice'], a: 0, why: 'The delay makes each run wait for late logs. It can be up to 1,440 minutes.' },
      { q: 'The table has a gap since Tuesday, and the rule shows as suspended.', o: ['The table is full', 'Eight runs in a row failed', 'The rule reached the end of the year'], a: 1, why: 'After eight failed bins, the rule stops. LASummaryLogs shows the errors, if its diagnostic setting is on.' },
    ],
  },
  five: {
    title: 'All five side by side', layout: 'chips',
    cmp: { cols: ['Reads', 'Runs', 'KQL', 'Result table', 'You pay for'], rows: [
      ['Analytics tier', 'When you select it', 'Full', 'None', 'Nothing extra'], ['Data lake, up to 12 years', 'Once or on a schedule', 'Nearly full, with joins', '_KQL_CL or _KQL', 'Data read, and saving to the analytics tier'],
      ['New rows only', 'Always on a schedule', 'Most, one workspace', '_CL', 'Saving the results'], ['One table, also old data', 'Once, up to 24 hours', 'Simple filters', '_SRCH', 'Old data read, and saving the results'], ['One analytics table, old data. Not the data lake', 'Once', 'Full, when it is ready', '_RST', 'Size and days, at least 2 TB and 12 hours'],
    ] },
    items: [
      { k: 'Hunting query', color: C.cut, text: 'The first choice for recent data. It answers at once.' },
      { k: 'KQL job', color: C.shape, text: 'Old data with joins, once or on repeat. In the data lake, you pay for each gigabyte that is read, so always filter on time.' },
      { k: 'Summary rule', color: C.order, text: 'Long trends from noisy logs. When the source has the cheap Basic or Auxiliary plan, you also pay for the data read.' },
      { k: 'Search job', color: C.group, text: 'Each row with one value, from one table. It allows <code>where</code>, <code>extend</code>, <code>project</code>, and <code>parse</code>, but not <code>summarize</code>, <code>join</code>, or <code>contains</code>. Use <code>has</code>.' },
      { k: 'Restore', color: C.bad, text: 'Many questions about one old period. It works for the Analytics and Basic plans, not for a table that is only in the data lake. It costs money until you remove it.' },
    ],
  },
  errors: {
    title: 'What does the message mean?', left: 'Message', right: 'What to do', pairs: [
      ['No time range set.', 'Add a filter on time'], ['Query execution has exceeded the allowed limits.', 'Use a job, or return fewer rows'], ['The query output schema does not match the schema of the destination table.', 'Return the same columns as the existing table'], ['KQL job name must be unique.', 'Choose a name nobody in the tenant uses'],
    ],
  },
};

const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const QL = ['', 'Results', 'Results delta', 'Source'];

export default {
  id: '3-2a', minutes: 55, widgets: { finder, jobwindow, sumrule },
  summary: 'Choose the right way to search old, large, or repeating data. Then build a KQL job that misses no rows, and a summary rule that keeps only what you need.',
  sections: [
    { id: 'choose', title: 'Choose the search', covers: [0, 1, 2], html: `
<p class="lede">Logs are like paper files. The recent ones are on your desk, the old ones are in the basement. How you search depends on where the paper is.</p>
<p>The desk is the <b>analytics tier</b>: fast, and expensive to fill. The basement is the <b>data lake</b>: cheap, large, and slow. Here is what each tool would be in that office.</p>
<div data-w="steps" data-d="ways"></div>
<p>To choose, ask three questions: where is the data, what must come back, and how often?</p>
<div data-w="worked" data-d="example"></div>
<div data-w="finder" data-d="find"></div>` },
    { id: 'hunting', title: 'Hunting queries', covers: [0], html: `
<p class="lede">The Hunting page holds saved questions. Each looks for one trick of attackers. Run them at least once a week.</p>
<p>Nobody can read thousands of results. So look at what <b>changed</b>, not at what is large: a high number that is there each day is usually how your company works.</p>
<p><b>Example page.</b> The numbers are made up. <b>Results delta</b> compares the last 24 hours with the 24 hours before.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Query</th><th>Results</th><th>Results delta</th><th>Source</th></tr></thead><tbody>
${row(QL, '<b>Encoded PowerShell</b>', '412', '+3', 'Solution')}${row(QL, '<b>New inbox rules</b>', '6', '+6', 'Custom')}${row(QL, '<b>Rare countries</b>', 'N/A', 'N/A', 'Solution')}${row(QL, '<b>Refused connections</b>', '9,120', '-240', 'Solution')}
</tbody></table></div>
<div data-w="pick" data-d="queue"></div>
<div data-w="kql" data-d="delta"></div>
<div data-w="ask" data-d="askDelta"></div>
<ul class="dense">
<li><b>N/A</b> means that the data source is missing. <b>0</b> means that the query looked and found nothing.</li>
<li>Queries come with solutions from the <b>Content hub</b>, or you write your own. You can edit only those with the source <b>Custom</b>. <b>Clone</b> any other one, and edit the copy.</li>
<li>A new query has a name, KQL, mapped entities, and MITRE ATT&amp;CK tactics and techniques.</li>
<li>A query marked as a <b>favorite</b> runs each time the page opens. It still raises no alert.</li>
<li>To monitor hunting as a whole, watch for N/A, jumps in the delta, and hunts that nobody closes.</li></ul>
<p>A hunting query may be noisy, because a person reads the result. Once a rule raises an alert for each row, the noise becomes work for the whole team. That is the difference between these three:</p>
<div data-w="explorer" data-d="purpose"></div>
<h3>Keep the work together: hunts <span class="tag">preview</span></h3>
<div data-w="steps" data-d="hunts"></div>
<div class="callout note"><b>Older material</b> <b>Livestream</b> no longer exists. Use an analytics rule or a KQL job. <b>Bookmarks</b> can be created only in the Azure portal. In the Defender portal, use <b>Link to incident</b> in advanced hunting.</div>
<details class="deep"><summary>Where it is, and who may do it</summary><div><ul class="dense">
<li>In the Defender portal: <b>Investigation &amp; response &gt; Hunts</b>, then the <b>Queries</b> tab.</li>
<li>The older menu says <b>Microsoft Sentinel &gt; Threat management &gt; Hunting</b>.</li>
<li>Creating queries and hunts needs <b>Microsoft Sentinel Contributor</b>. Reader can look.</li>
<li>Old bookmarks are in the table <code>HuntingBookmark</code>.</li></ul></div></details>` },
    { id: 'jobs', title: 'KQL jobs in the data lake', covers: [1], html: `
<p class="lede">The data lake keeps logs for years at a low price, but the rules that raise alerts cannot read it. A KQL job closes that gap: it reads the lake and saves the useful rows in a table.</p>
<div data-w="explorer" data-d="tiers"></div>
<div data-w="steps" data-d="path"></div>
<div data-w="ask" data-d="askCopy"></div>
<h3>Which slice of time should each run read?</h3>
<p>Think of a mail round every hour. If you collect up to this very minute, a letter that is still on its way misses the round. The next round does not look for it either.</p>
<div data-w="jobwindow" data-d="window"></div>
<div data-w="ask" data-d="askLate"></div>
<div data-w="kql" data-d="jobs"></div>
<div data-w="form" data-d="form"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>About a KQL job</th><th>What to know</th></tr></thead><tbody>
<tr><td><b>Create it</b></td><td>Microsoft Sentinel &gt; Data lake exploration &gt; KQL queries, then <b>Create job</b></td></tr>
<tr><td><b>Manage it</b></td><td>Data lake exploration &gt; <b>Jobs</b>: see its history, edit, disable, run, or delete it</td></tr>
<tr><td><b>Schedule</b></td><td>Once, or by minute, hour, day, week, or month. The first run is at least 30 minutes after you create it</td></tr>
<tr><td><b>Role</b></td><td>Security Operator, Security Administrator, or Global Administrator</td></tr>
<tr><td><b>New table in the analytics tier</b></td><td>The managed identity of the lake also needs <b>Log Analytics Contributor</b> on the workspace</td></tr>
<tr><td><b>At once</b></td><td>Five in a tenant. A sixth is <b>rejected</b> and does not wait, so spread the start times</td></tr>
<tr><td><b>Old events</b></td><td>If <code>TimeGenerated</code> is more than two days old, it is replaced with the load time. Save the real time in another column, such as <code>EventTime = TimeGenerated</code></td></tr>
</tbody></table></div>
<details class="deep"><summary>Small rules for jobs</summary><div><ul class="dense">
<li>Disabling or deleting a job does not stop a run that has started.</li>
<li>If a job runs out of time, a part of the result may still be saved.</li>
<li>No <code>#</code> or <code>-</code> in the name. You cannot change the output columns later.</li>
<li><code>externaldata()</code>, <code>ingestion_time()</code>, and your own saved functions do not work.</li></ul></div></details>
<details class="deep"><summary>Customers who joined after September 23, 2026</summary><div><p>They turn the lake on in <b>Table management</b> and query it directly in advanced hunting. For heavy work on the lake, Microsoft points them to Microsoft Fabric, its data platform. The exam still names KQL jobs.</p></div></details>` },
    { id: 'summary', title: 'Summary rules', covers: [2], html: `
<p class="lede">A summary rule counts new rows on a schedule and saves only the totals. The totals stay small, so you can keep them for years.</p>
<p>Each run covers one slice of time, called a <b>bin</b>. The rule adds its start in <code>_BinStartTime</code>. Two choices decide what you can ask later: <b>which columns</b> you keep and <b>how long</b> a bin is. Each extra column and each shorter bin gives more detail, and more rows.</p>
<div data-w="sumrule" data-d="sum"></div>
<div data-w="ask" data-d="askGone"></div>
<p>Because the rule sets the slice of time by itself, most repairs are about time.</p>
<div data-w="pick" data-d="sumform"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>About a summary rule</th><th>What to know</th></tr></thead><tbody>
<tr><td><b>Create it</b></td><td>Investigation &amp; response &gt; Summary rules &gt; <b>Create</b>. Role: <b>Microsoft Sentinel Contributor</b></td></tr>
<tr><td><b>Time</b></td><td>Write <b>no time filter</b>. The rule sets the window</td></tr>
<tr><td><b>Bin size</b></td><td>20, 30, 60, 120, 180, 360, 720, or 1,440 minutes (20 minutes to 1 day)</td></tr>
<tr><td><b>Late logs</b></td><td>Set a <b>delay</b>, up to 1,440 minutes</td></tr>
<tr><td><b>Past data</b></td><td>Not possible. For the past, run a one-time KQL job</td></tr>
<tr><td><b>Result</b></td><td>An analytics table that ends in <code>_CL</code>. An analytics rule can read it</td></tr>
<tr><td><b>Failures</b></td><td>A bin is tried up to 10 times in 8 hours, and then skipped. After 8 failed bins in a row, the rule is suspended</td></tr>
<tr><td><b>Monitor</b></td><td>Turn on the diagnostic setting for summary logs, and query <code>LASummaryLogs</code></td></tr>
</tbody></table></div>
<details class="deep"><summary>Small rules for the query</summary><div><ul class="dense">
<li>Each result row also gets <code>_RuleName</code>, <code>_RuleLastModifiedTime</code>, and <code>_BinSize</code>.</li>
<li>The older menu says <b>Microsoft Sentinel &gt; Configuration &gt; Summary rules</b>. Templates are in the Content hub (preview).</li>
<li>Do not use <code>workspace()</code>, <code>union *</code>, or your own saved functions. From a Basic table, use <code>lookup</code> to add details.</li></ul></div></details>` },
    { id: 'five', title: 'The whole picture', covers: [0, 1, 2], html: `
<p class="lede">You have now seen why each tool exists. Now compare what they read and what you pay for.</p>
<p>The ending of a table name tells you which tool made it. For KQL jobs, <code>_CL</code> at the very end means that the table is in the analytics tier, so a rule can read it.</p>
<div data-w="explorer" data-d="five"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Tool</th><th>May run for</th><th>Limits</th><th>Role</th></tr></thead><tbody>
<tr><td><b>Hunting query</b></td><td data-l="May run for">10 minutes</td><td data-l="Limits">No fixed number</td><td data-l="Role">Microsoft Sentinel Contributor to create, Reader to look</td></tr>
<tr><td><b>KQL job</b></td><td data-l="May run for">1 hour</td><td data-l="Limits">5 at once in a tenant. A sixth is <b>rejected</b> and does not wait. 100 enabled</td><td data-l="Role">Security Operator, Security Administrator, or Global Administrator</td></tr>
<tr><td><b>Summary rule</b></td><td data-l="May run for">10 minutes for each bin</td><td data-l="Limits">100 active rules in a workspace</td><td data-l="Role">Microsoft Sentinel Contributor</td></tr>
<tr><td><b>Search job</b></td><td data-l="May run for">24 hours</td><td data-l="Limits">10 at once, 200 a day, 100 million rows in a result</td><td data-l="Role">Log Analytics Contributor, for example</td></tr>
<tr><td><b>Restore</b></td><td data-l="May run for">Until you remove it</td><td data-l="Limits">2 at once, 4 a week for one table, 60 TB. At least 2 days of data</td><td data-l="Role">Log Analytics Contributor, for example</td></tr>
</tbody></table></div>
<p>A search job allows no <code>join</code>, no <code>summarize</code>, and no <code>contains</code>. Search jobs and restore start on the page <b>Microsoft Sentinel &gt; Search</b>. None of these five tools raises an alert. For that, you need an analytics rule.</p>
<div data-w="matcher" data-d="errors"></div>` },
  ],
  data,
  traps: [
    'A hunting query never raises an alert. Turn it into an analytics rule for that.',
    'N/A means that the table is missing. Zero means that the query looked and found nothing.',
    'Livestream is gone, although many older practice questions still use it.',
    'A KQL job does not alert. Save the result to the analytics tier and point a rule at it.',
    'A sixth KQL job at the same time is rejected. It does not wait.',
    'A summary rule cannot fill in the past. It starts with new data.',
    'Do not put a time filter in a summary rule. The rule sets the window.',
    'A search job returns rows from one table. It cannot join or count.',
  ],
  cards: [
    ['What is a hunting query?', 'A saved question you run by hand. It shows rows and never raises an alert.'],
    ['What does Results delta show?', 'The change between the last 24 hours and the 24 hours before.'],
    ['What does N/A mean on the hunting page?', 'The data source is missing.'],
    ['How do you change a query that came with a solution?', 'Clone it and edit the copy. Only Custom queries can be edited.'],
    ['What is a hunt?', 'A case file for one idea, with its own copies of queries, its evidence, and a result.'],
    ['What replaced livestream?', 'Analytics rules, KQL jobs, or playbooks'],
    ['What is the data lake tier for?', 'Keeping logs up to 12 years at a low price. It is slower, and analytics rules cannot read it.'],
    ['What is a KQL job?', 'A query on the data lake, run once or on a schedule, that saves its result in a table.'],
    ['What do _KQL_CL and _KQL mean?', 'Tables made by KQL jobs. _KQL_CL is in the analytics tier, _KQL in the lake.'],
    ['Why does a job\'s window end 15 minutes ago?', 'New rows need up to 15 minutes to reach the lake.'],
    ['How many KQL jobs can run at once?', 'Five in a tenant. More are rejected.'],
    ['How long may a KQL job run?', 'One hour'],
    ['Which roles can create a KQL job?', 'Security Operator, Security Administrator, or Global Administrator'],
    ['What is a summary rule?', 'A rule that counts new rows on a schedule and saves only the totals.'],
    ['What is a bin?', 'The slice of time that one run of a summary rule covers, from 20 minutes to one day.'],
    ['Which table shows the runs of summary rules?', 'LASummaryLogs, after you turn on the diagnostic setting.'],
    ['When is a summary rule suspended?', 'After eight bins in a row failed.'],
    ['What does a table ending in _SRCH hold?', 'The rows found by a search job.'],
    ['When is restore the right choice?', 'When you need many different queries on one old period.'],
    ['Which text operator is blocked in a search job?', 'contains. Use has.'],
  ],
  quiz: [
    { q: 'You are testing an idea about sign-ins from the last five days. You expect many harmless rows. What do you use?', o: ['A hunting query', 'A scheduled analytics rule', 'A search job', 'A summary rule'], a: 0, why: 'A person will read the rows, and the data is recent. An analytics rule would raise alerts for an idea that is not proven.' },
    { q: 'A hunting query on firewall logs shows N/A in the Results column. What do you do first?', o: ['Mark the idea as invalidated', 'Check that the firewall logs still arrive', 'Widen the time range of the query', 'Turn the query into an analytics rule'], a: 1, why: 'N/A means that the data source is missing. The query did not look, so it says nothing about the idea.' },
    { q: 'You must be told each time a hunting query returns a row. What do you set up?', o: ['Livestream for the query', 'A favorite, so that it runs by itself', 'A hunt with the query in it', 'A scheduled analytics rule'], a: 3, why: 'Only a rule raises alerts. Livestream no longer exists, and favorites run only when somebody opens the page.' },
    { q: 'Firewall logs are only in the data lake tier. You need an alert each day when a computer contacts a known bad address. What works?', o: ['An analytics rule on the lake table', 'A daily KQL job that writes matches to the analytics tier, and a rule on them', 'A daily hunting query with email', 'A daily search job'], a: 1, why: 'Rules read only the analytics tier. The job brings the matches there, and the rule raises the alert.' },
    { q: 'This job runs each hour. A few rows are missing after every run. What do you change?', x: 'CommonSecurityLog\n| where TimeGenerated > ago(1h)\n| project TimeGenerated, SourceIP, DestinationIP', o: ['Run it every 30 minutes instead', 'Save the result in the data lake tier', 'Use between (ago(75m) .. ago(15m))', 'Remove the time filter completely'], a: 2, why: 'Rows need up to 15 minutes to reach the lake. Running more often still misses late rows, and saves others twice.' },
    { q: 'Twelve KQL jobs are set to start at midnight. In the morning, several have no result. What is the most likely reason?', o: ['Jobs cannot run at midnight', 'More than five started at once, and the rest were rejected', 'A tenant can have ten jobs', 'They are waiting and will run in the next night'], a: 1, why: 'Five run at once in a tenant. The others are not put in a queue, so spread the start times. A tenant can have 100 enabled jobs.' },
    { q: 'A KQL job copies events from last year. In the new table, all rows have today\'s date in TimeGenerated. How do you keep the real time?', o: ['Save it in another column in the query', 'Set the job to the time zone of the logs', 'Write to the data lake tier', 'Edit the rows after the job'], a: 0, why: 'TimeGenerated is replaced when it is more than two days old. A line such as extend EventTime = TimeGenerated keeps the original.' },
    { q: 'Management wants a chart of blocked traffic for the next 12 months. The full logs are kept for 30 days. What is the cheapest fit?', o: ['Restore the logs each month', 'Run a search job each month', 'A summary rule with daily totals', 'Keep the full logs in the analytics tier for a year'], a: 2, why: 'The rule saves a few rows per day, and they can be kept for a year. Restore and search jobs bring back full rows and cost more.' },
    { q: 'You create a summary rule today. Management also wants the totals for the last six months. The logs are in the data lake. What do you add?', o: ['A second summary rule with an older start date', 'A one-time KQL job', 'A larger bin size', 'A longer delay'], a: 1, why: 'Summary rules work only with new data. A job can read the past six months and save the same totals.' },
    { q: 'What is wrong with this summary rule? Its bin size is 360 minutes.', x: 'CommonSecurityLog\n| where TimeGenerated > ago(1h)\n| summarize count() by SourceIP', o: ['CommonSecurityLog cannot be a source', 'The bin must be 60 minutes or less', 'It needs a project line', 'The time filter drops most of the bin'], a: 3, why: 'The rule sets the window itself. With this filter, five of six hours are not counted. 360 minutes is an allowed bin size.' },
    { q: 'You need every row with one address from a very large table, eight months back. You will do this once. What fits best?', o: ['Restore of the eight months', 'A summary rule', 'A search job', 'A hunting query with a longer time range'], a: 2, why: 'A search job scans one large table for up to 24 hours. Restore pays for the whole volume, and a hunting query reads recent data.' },
    { q: 'A search job is refused. What must change?', x: 'CommonSecurityLog\n| where Message contains "198.51.100.77"\n| project TimeGenerated, SourceIP, Message', o: ['Replace contains with has', 'Remove the project line', 'Add summarize at the end', 'Join it with a second table'], a: 0, why: 'contains is blocked in search jobs because it is slow. project is allowed. summarize and join are not.' },
    { q: 'A team needs to run many complex queries, for a week, on ten days of old logs from an analytics table. What do you use?', o: ['One search job for each query', 'One KQL job for each query', 'A summary rule', 'Restore'], a: 3, why: 'Restore makes the ten days fast again for any query. With jobs, each question scans the data again. Remove the restored table afterwards.' },
    { q: 'Which two statements about hunts and hunting queries are true? (Choose two.)', o: ['A query in a hunt is a copy', 'A hunting query opens an incident when it finds a row', 'A hunt ends as validated or invalidated', 'Queries from solutions can be edited directly'], a: [0, 2], why: 'Changing the copy leaves the original alone, and both results are useful. Queries open nothing by themselves, and those from solutions must be cloned first.' },
  ],
};
