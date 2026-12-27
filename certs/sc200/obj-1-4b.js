// Lesson 1.4b: analytics rules in Microsoft Sentinel.
// The rule tuner runs the real query on the practice data in data.js, so its numbers are always the true ones.
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', off: '#5b6475' };
const SPRAY = 'SigninLogs\n| where ResultType != "0"\n| summarize Tries = count(), Accounts = dcount(UserPrincipalName), TimeGenerated = max(TimeGenerated) by IPAddress\n| where Accounts >= 10';

const data = {
  start: {
    problem: 'On Sunday at 02:10, one address starts to try passwords on 26 accounts at Contoso Freight. It takes about an hour. No account sees more than two tries, so no user notices anything. It is all in the log, but nobody reads logs on a Sunday night. How do you get <b>one</b> clear case into the queue, in time, and not hundreds?',
    idea: 'A rule does not watch the log like a camera. It looks through a <b>window</b>: at fixed times it reads one stretch of time, judges only that, and forgets it again. So the window must be long enough to show the whole pattern, and come often enough to be in time. Windows that overlap see the same thing twice, and grouping puts that back together.',
    know: ['Choose interval, look-back, and threshold for a given attack, and give the reason', 'Explain why a rule misses an attack that is clearly in the log', 'Decide between event grouping, alert grouping, and suppression', 'Choose the kind of rule by asking what you can describe', 'Judge whether a silent rule is healthy'],
  },
  example: {
    title: 'Too many files in two hours', q: 'A company wants to know when somebody copies <b>more than 500 files within two hours</b>. This case is made up. Watch how the settings follow from the pattern.',
    rows: [
      ['In a test, a person copies 900 files in two hours. That is about 40 files every 5 minutes.', 'Fast is good, so run every 5 minutes and look back 5 minutes? Then each run sees about 40 files and never 500. The rule would run all night and find nothing.', 'Start with the look-back. The pattern takes two hours, so <b>look back two hours</b>.'],
      ['With a run every 5 minutes, the test now raises alert after alert.', 'Each run sees almost the same two hours as the one before. Does anybody need to know within 5 minutes? The copying itself takes two hours.', 'Run it <b>every hour</b>. That is soon enough, and there are fewer overlaps.'],
      ['One person still causes more than one alert.', 'I could stop the rule for a day after an alert. But then a second person could copy files, and I would not see it. The alerts are not wrong. They only belong together.', 'Map the account, and <b>group the alerts</b> of the same account into one incident.'],
    ],
    end: 'the length of the attack gives the look-back, the need for speed gives the interval, and grouping takes care of what is found twice.',
  },
  askAdd: {
    q: 'A rule raises an alert at <b>more than 20</b> failed sign-ins. It runs every 5 minutes and looks back 5 minutes. One account fails 3 times in each run, for a whole hour. A colleague says: "That makes 36, so the alert will come." What do you answer?',
    o: [
      ['It comes after 7 runs, when the total passes 20', false, 'That would be so if the rule kept a total. What does a run know about the one before?'],
      ['It comes at the end of the hour', false, 'No setting in this rule says "an hour". How many minutes does the longest window cover?'],
      ['It never comes, because each run starts again from zero', true, 'Each run finds 3, compares 3 with 20, and forgets. The number of runs changes nothing. Only a longer look-back can bring all 36 into one window. On the exam, compare the time in the question with the look-back first.'],
      ['It never comes, because 20 is too high for one account', false, 'The account did fail 36 times, so the number itself could be reached. Why does no run ever see that many?'],
    ],
  },
  askLate: {
    q: 'In the third plan, the rule still looks back 10 minutes, and two windows still overlap. Why does the test on <code>ingestion_time()</code> stop the double alerts?',
    o: [
      ['Each event arrives only once, so it is new for only one run', true, 'The long look-back lets late events in. The test then asks a second question: did this arrive since the last run? Only one run can say yes. So nothing is missed, and nothing counts twice.'],
      ['It makes the rule wait until all events are there', false, 'The rule runs at the same times as before. The test only filters rows. Which rows does it let through?'],
      ['It sets the look-back to 5 minutes again', false, 'Then the late event would be missed again, and in the figure it is found. The two settings look at two different times of an event. Which two?'],
      ['It deletes the second alert afterwards', false, 'The test is inside the query, so it works before there is any alert. What does it ask about each event?'],
    ],
  },
  askStop: {
    q: 'A rule runs every hour, looks back one hour, and stops for 24 hours after an alert. At 02:00 it raises an alert. At 09:00, a <b>different</b> attacker does the same. What do you see?',
    o: [
      ['A second alert, because the address is new', false, 'To notice that the address is new, the rule would have to look. Does it look at 10:00?'],
      ['The same incident, with one more alert in it', false, 'That is what alert grouping does. Suppression does not collect alerts. What does it do to the rule?'],
      ['A late alert, once the rule starts again', false, 'When it starts again, it looks back one hour. Is 09:00 still inside that window?'],
      ['Nothing', true, 'The setting stops the rule itself, for every account and address. When it starts again, its window is far too short to reach back to 09:00. If you only want a shorter queue, group the alerts. Then the rule goes on looking.'],
    ],
  },
  askQuiet: {
    q: 'One of your rules has not raised an alert for three weeks. What do you know now?',
    o: [
      ['That attack did not happen in the past three weeks', false, 'Maybe. But what would you see if the logs had stopped arriving three weeks ago?'],
      ['Very little, until you check that it runs and gets data', true, 'No alert can mean no attack, no logs, or a rule that was turned off. These look exactly alike in the queue. So check the state of the rule, and then its data. Only after that is silence good news.'],
      ['The rule is broken and must be written again', false, 'Possible, but a good rule for a rare attack is also quiet. How could you find out which one it is?'],
      ['The threshold is too high', false, 'That is one possible cause among several. Before you change a setting, what must be true for a rule to find anything at all?'],
    ],
  },
  recall: { id: '14b', items: [
    ['An attack is clearly in the log, but the rule missed it. How can that be?', 'Each run judges only its own window. If the window is shorter than the attack, no single run sees enough to pass the threshold.'],
    ['How do you find the right look-back and interval for an attack?', 'The attack\'s length gives the look-back. The interval depends on how fast you must know, and it can never be longer than the look-back.'],
    ['Why is alert grouping usually better than stopping the rule after an alert?', 'Grouping puts related alerts in one incident, and the rule goes on looking. A stopped rule sees no one, not even a new attacker.'],
    ['Logs arrive late. Why is a longer look-back only half of the answer?', 'The windows overlap more, so the same event is found twice. A test on <code>ingestion_time()</code> lets each event count in one run only.'],
    ['Why is an NRT rule not simply the better scheduled rule?', 'It sees one minute of data at a time. A pattern that needs an hour never fits in. And only 50 can be turned on.'],
  ] },
  chain: {
    title: 'From a log to work for an analyst', rows: [
      ['Events', 'Sign-ins land in a table', 'One row for each try, good or bad. Here the table is <code>SigninLogs</code>.', C.off],
      ['Query', 'The rule asks its question on a schedule', 'For example: every hour, look at the last hour.', C.cut],
      ['Threshold', 'Enough results?', 'The usual setting is "more than 0 results". Below the limit, nothing happens.', C.order],
      ['Alert', 'One alert for the run, or one for each result', 'The alert names the accounts, addresses, and devices involved. Sentinel calls these entities.', C.bad],
      ['Incident', 'Related alerts become one case', 'This is what lands in the queue of the security team.', C.group],
    ],
  },
  query: {
    title: 'The question this rule asks', q: SPRAY,
    notes: [
      'Microsoft Entra ID sign-ins, for the whole practice week.',
      'Keep the failures.',
      'One row for each address. <b>Keep TimeGenerated</b>: a scheduled rule uses it to know which events are in its window.',
      'Ten or more accounts from one address looks like a password spray.',
    ],
    result: 'What the rule would report',
    end: 'There is no time filter in the query. The rule adds one: that is the <b>look up data from the last</b> setting.',
  },
  settings: {
    title: 'Settings of a scheduled rule', layout: 'chips',
    cmp: { cols: ['What it decides', 'Allowed values', 'Usual choice'], rows: [
      ['How often the query runs', '5 minutes to 14 days', '5 minutes or 1 hour'],
      ['How far back each run looks', '5 minutes to 14 days, never shorter than the interval', 'The same as the interval, or a little more'],
      ['How many results of one run it takes to raise an alert', 'More than, fewer than, or exactly a number', 'More than 0'],
      ['One alert per run, or one per result', 'All in one, or one each (up to 150)', 'All in one'],
      ['A pause of the whole rule after an alert', 'Off, or up to 24 hours', 'Off'],
      ['Which columns are the account, address, or device', 'Up to 10 mappings', 'Every one you have'],
      ['Which other columns the analyst sees in the alert', 'Up to 20', 'The ones that help to decide'],
      ['The name, text, severity, and tactics of the alert, taken from the results', 'Up to 3 columns in the name, 3 in the text', 'Only if one text does not fit all'],
      ['Which alerts share an incident', '5 minutes to 7 days, up to 150 alerts', 'When all entities match'],
    ] },
    items: [
      { k: 'Run query every', color: C.cut, text: 'The interval. Each run starts 5 minutes after its planned time, so that late events can still arrive. In preview, you can also set the time of the first run.' },
      { k: 'Look up data from the last', color: C.cut, text: 'The look-back. If it is longer than the interval, runs overlap and can report the same event twice.' },
      { k: 'Alert threshold', color: C.order, text: 'Counted <b>for each run</b>. Results from one run are never added to those of the next.' },
      { k: 'Event grouping', color: C.bad, text: 'Turns results into alerts. With one alert each, results after number 149 share a last summary alert.' },
      { k: 'Suppression', color: C.off, text: 'The setting is called <b>Stop running query after alert is generated</b>. While it is stopped, the rule sees nothing at all, not even a different attacker.' },
      { k: 'Entity mapping', color: C.shape, text: 'Without it, an alert is only text. With it, Defender can connect the alert to others about the same account or device.' },
      { k: 'Custom details', color: C.shape, text: 'Shows values from the results in the alert itself, so that nobody has to open the log for them.' },
      { k: 'Alert details', color: C.shape, text: 'Makes each alert different: a name such as "Spray from 203.0.113.9", or a severity that comes from a column.' },
      { k: 'Alert grouping', color: C.group, text: 'Turns alerts into incidents. It is off until you turn it on, and then each group covers 5 hours unless you change it. There are three ways to group: all entities match (recommended), all alerts of the rule, or only the entities and details you select.' },
    ],
  },
  tune: {
    title: 'Tune it: a password spray on Sunday at 02:10', start: { every: 3e5, back: 3e5, least: 10, group: 0, stop: 0 },
    end: '<b>Goal: one incident, within an hour or so of the attack.</b> One address tries 26 accounts in about an hour. Start by finding out why the rule misses it.',
  },
  late: {
    title: 'Events that arrive late', from: 0, to: 15,
    events: [{ n: 'Late', at: 4, seen: 7, c: '--d3' }, { n: 'On time', at: 8, seen: 8, c: '--d1' }],
    plans: [
      { t: 'Look back 5 minutes', text: 'The late event is not there yet at 08:05. At 08:10 it is too old.', runs: [[0, 5, []], [5, 10, [1]], [10, 15, []]], out: [['Late event: missed', false], ['On-time event: once', true]] },
      { t: 'Look back 10 minutes', text: 'Every event now falls in two runs.', runs: [[-0, 5, []], [0, 10, [0, 1]], [5, 15, [1]]], out: [['Late event: once', true], ['On-time event: twice', false]] },
      { t: 'Look back 10 minutes, but keep only what arrived in the last 5', text: 'Add <code>| where ingestion_time() > ago(5m)</code> to the query.', runs: [[-0, 5, []], [0, 10, [0, 1]], [5, 15, []]], out: [['Late event: once', true], ['On-time event: once', true]] },
    ],
    end: 'TimeGenerated is when it <b>happened</b>. <code>ingestion_time()</code> is when it <b>arrived</b>. The 5-minute delay built into each run is left out here, to keep the times simple. It already covers short delays, so you need this only for slower sources.',
  },
  sort: {
    title: 'Which setting fixes it?', buckets: ['Event grouping', 'Alert grouping', 'Threshold or query', 'Look-back'], items: [
      ['One run finds 8 infected devices, and you want 8 alerts', 'Event grouping', 'Choose one alert for each event.'],
      ['The same host makes 60 incidents in one night', 'Alert grouping', 'Group alerts when all entities match.'],
      ['A known scanner sets the rule off every hour', 'Threshold or query', 'Leave that account out in the query.'],
      ['Attacks spread over an hour are never found by a 5-minute window', 'Look-back', 'Each run must see enough of the attack.'],
      ['Three alerts about one account should be one case', 'Alert grouping', 'Alerts become incidents here.'],
      ['Two failed sign-ins are enough to raise an alert', 'Threshold or query', 'Ask for more before you call it an attack.'],
    ],
  },
  types: {
    title: 'The kinds of analytics rule', layout: 'chips',
    cmp: { cols: ['Who writes the test', 'Runs', 'What comes out', 'In the Defender portal'], rows: [
      ['You, in KQL', 'Every 5 minutes to 14 days. Up to 512 turned on', 'Alerts and incidents', 'Yes'],
      ['You, in KQL, with no threshold', 'Every minute. Up to 50 turned on', 'Alerts and incidents', 'Yes'],
      ['Microsoft, with its own threat indicators', 'By itself', 'Alerts and incidents', 'Yes'],
      ['Machine learning, from a template', 'Set by the template', 'Rows in the Anomalies table, no alerts', 'Yes'],
      ['Machine learning, only on or off', 'By itself', 'Alerts and incidents', 'Not documented'],
      ['Machine learning you cannot see or change', 'By itself', 'Incidents', 'No, Defender does this job'],
      ['Nobody: it passes on alerts from other products', 'At once', 'Incidents', 'No, Defender does this job'],
    ] },
    items: [
      { k: 'Scheduled', color: C.cut, text: 'The one you will write most. The limit of 512 is for each workspace.' },
      { k: 'NRT (near real time)', color: C.cut, text: 'Looks at one minute of data, about two minutes behind. There is no schedule and no threshold to set. One run makes at most 30 alerts. Keep these rules for urgent, simple matches.' },
      { k: 'Threat intelligence', color: C.shape, text: 'Compares your logs with addresses and domains that Microsoft knows are bad. There is one such rule, <b>Microsoft Defender Threat Intelligence Analytics</b>: you turn it on or off. It is free, and reads logs such as <code>CommonSecurityLog</code>, <code>Syslog</code>, DNS, <code>OfficeActivity</code>, and <code>AzureActivity</code>. Allowed traffic gives a high severity, blocked traffic a lower one.' },
      { k: 'Anomaly', color: C.group, text: 'Learns what is normal, then notes what is not. To change one, duplicate it and tune the copy.' },
      { k: 'ML behavior analytics', color: C.group, text: 'In preview. ML stands for machine learning. It finds unusual sign-ins over SSH and RDP (remote desktop), by address, place, and user. For RDP it needs Windows event 4624, and 30 days of data to learn from.' },
      { k: 'Fusion', color: C.off, text: 'Joined many weak signals into one incident. In the Defender portal its place is taken by Defender\'s own correlation. Older study material still gives it as the answer.' },
      { k: 'Microsoft security', color: C.off, text: 'Turned alerts from other Microsoft products into incidents. It is turned off for you when Sentinel joins the Defender portal.' },
    ],
  },
  which: {
    title: 'Which kind of rule?', items: [
      { q: 'The emergency administrator account must never be used. Tell us within minutes if it signs in.', o: ['NRT', 'Scheduled, once a day', 'Anomaly'], a: 0, why: 'A simple match that is urgent. NRT runs every minute.' },
      { q: 'Find an address that fails on ten or more accounts in an hour.', o: ['NRT', 'Scheduled', 'Threat intelligence'], a: 1, why: 'It needs an hour of data. An NRT rule sees one minute at a time.' },
      { q: 'You want to know when a server talks to an address Microsoft knows is bad, without keeping a list.', o: ['Scheduled', 'Anomaly', 'Threat intelligence'], a: 2, why: 'That rule matches your logs with Microsoft\'s own indicators.' },
      { q: 'You want a note of unusual behavior to use in later hunts, with no alert.', o: ['Anomaly', 'NRT', 'Fusion'], a: 0, why: 'Anomaly rules write to the Anomalies table and never raise an alert themselves.' },
      { q: 'Detect a program start in DeviceProcessEvents, which you do not send to Sentinel, and isolate the device.', o: ['Scheduled', 'NRT', 'Custom detection'], a: 2, why: 'A custom detection reads Defender data as it is and can isolate the device itself.' },
    ],
  },
  write: {
    title: 'Try it: write the question', tasks: [
      { id: '14b-time', t: 'Missing time', q: 'This query finds the spray, but a scheduled rule needs <code>TimeGenerated</code> in the result. <b>Add the time of the latest try, under that name.</b>', s: 'SigninLogs\n| where ResultType != "0"\n| summarize Accounts = dcount(UserPrincipalName) by IPAddress\n| where Accounts >= 10', a: 'SigninLogs\n| where ResultType != "0"\n| summarize Accounts = dcount(UserPrincipalName), TimeGenerated = max(TimeGenerated) by IPAddress\n| where Accounts >= 10', hint: 'Inside summarize, after a comma: <code>TimeGenerated = max(TimeGenerated)</code>.', note: 'summarize throws away every column you do not name, and that includes the time.' },
      { id: '14b-noise', t: 'Too noisy', q: 'A rule counts failed sign-ins for each account on each device. Nearly all of its alerts are about <code>svc-scanner</code>, a warehouse scanner with an old password. <b>Leave that one account out.</b>', s: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| summarize Tries = count() by AccountName, DeviceName', a: 'DeviceLogonEvents\n| where ActionType == "LogonFailed"\n| where AccountName != "svc-scanner"\n| summarize Tries = count() by AccountName, DeviceName', hint: 'Add a <code>where</code> with <code>!=</code> before the summarize.', note: 'Now fix the scanner too. An account you leave out is a place where an attacker is not seen.' },
      { id: '14b-risk', t: 'Your own rule', q: 'Write the question for a new rule: <b>sign-ins that worked, but that Entra ID gave a high risk.</b> Show the time, the user, and the address. The risk is in <code>RiskLevelDuringSignIn</code>.', s: 'SigninLogs\n| where ', a: 'SigninLogs\n| where ResultType == "0"\n| where RiskLevelDuringSignIn == "high"\n| project TimeGenerated, UserPrincipalName, IPAddress', need: ['TimeGenerated', 'UserPrincipalName', 'IPAddress'], hint: '<code>ResultType</code> is text, and <code>"0"</code> means it worked. The risk value is <code>"high"</code>.', note: 'Priya, twice, from the address in the Netherlands. With a rule like this, the attack stops on Monday morning.' },
    ],
  },
};

const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const VS = ['', 'Analytics rule', 'Custom detection'], FX = ['', 'Why', 'What to do'];

export default {
  id: '1-4b', minutes: 50,
  summary: 'Build the rules that watch your logs day and night. Tune one until it catches a real attack once, on time, without filling the queue.',
  sections: [
    { id: 'rule', title: 'What a rule does', covers: [0], html: `
<p class="lede">An analytics rule is a saved question that Microsoft Sentinel asks your logs again and again. Each step below turns many things into fewer.</p>
<div data-w="steps" data-d="chain"></div>
<p>One failed sign-in means nothing, because everybody mistypes a password. So the question must describe the <b>pattern</b>, and not the single event. For a password spray, the pattern is one address and many accounts.</p>
<div data-w="kqlflow" data-d="query"></div>
<h3>Where to make one, and who may</h3>
<ul class="dense">
<li>In the Defender portal: <b>Investigation &amp; response &gt; Detection &gt; Analytics</b>, then <b>Create &gt; Scheduled query rule</b> or <b>NRT query rule</b>.</li>
<li>You need the role <b>Microsoft Sentinel Contributor</b>.</li>
<li>Most rules start from a template. Templates come from the Content hub, and you change them to fit.</li>
<li><b>Test with current data</b> in the wizard shows what the last 50 runs would have found.</li></ul>
<details class="deep"><summary>The screens of the wizard</summary><div><ul class="dense">
<li><b>General:</b> name, severity, MITRE ATT&amp;CK techniques, and whether the rule is on.</li>
<li><b>Set rule logic:</b> the query, entity mapping, details, schedule, threshold, event grouping, and suppression.</li>
<li><b>Incident settings:</b> create incidents, and alert grouping.</li>
<li><b>Automated response:</b> automation rules. Then <b>Review and create</b>.</li></ul></div></details>` },
    { id: 'tune', title: 'Schedule and tune', covers: [0], html: `
<p class="lede">The same query can miss an attack, or report it 291 times. The schedule makes the difference, because it decides what each run can see.</p>
<div data-w="worked" data-d="example"></div>
<p>Now tune the rule for the spray. Say what you expect before you change a setting, and then compare.</p>
<div data-w="ruletuner" data-d="tune"></div>
<div data-w="ask" data-d="askAdd"></div>
<p>These are all the settings. The first three decide what a run finds, and the others what becomes of it.</p>
<div data-w="explorer" data-d="settings"></div>` },
    { id: 'late', title: 'Late events', covers: [0], html: `
<p class="lede">Every event has two times: when it happened, and when it reached the log. A letter has them too. If you ask at noon for today's mail, a delayed letter is not there yet.</p>
<div data-w="windows" data-d="late"></div>
<div data-w="ask" data-d="askLate"></div>` },
    { id: 'group', title: 'Fewer, better incidents', covers: [0], html: `
<p class="lede">An analyst works on incidents. So the goal is one incident for each <b>problem</b>, and not one for each result.</p>
<p>Two settings with similar names work at two places. <b>Event grouping</b> turns the results of one run into alerts. <b>Alert grouping</b> turns alerts, also from different runs, into incidents. A third one, suppression, looks like a shortcut.</p>
<div data-w="ask" data-d="askStop"></div>
<div data-w="sorter" data-d="sort"></div>
<p>If the results themselves are wrong, no grouping helps. Then you have to repair the question.</p>
<div data-w="kql" data-d="write"></div>
<div class="callout note"><b>In the Defender portal</b> Defender makes the incidents, not Sentinel. Still leave <b>Create incidents</b> turned on in the rule, or none appear.</div>
<details class="deep"><summary>Grouping in the Defender portal</summary><div><ul class="dense">
<li>Defender may also join alerts in its own way, so the result can differ from your grouping settings.</li>
<li>Reopening a closed incident when a matching alert arrives is not available there.</li></ul></div></details>` },
    { id: 'types', title: 'Choose the kind of rule', covers: [0], html: `
<p class="lede">Ask first: can you describe what you are looking for?</p>
<p>If you can, write a scheduled rule. If it must also be fast and shows itself within one minute, use NRT. If Microsoft knows the bad addresses better than you, use threat intelligence. If you can only say "not like usual", let an anomaly rule learn what is usual.</p>
<div data-w="explorer" data-d="types"></div>
<div data-w="pick" data-d="which"></div>
<h3>Analytics rule or custom detection?</h3>
<p>Microsoft now recommends custom detections for new rules. Both are on the exam. Most rows below follow from one fact: a custom detection is part of Defender, so it can use Defender's own data and actions. An analytics rule is part of Sentinel. Lesson <a href="#obj-1-4a">1.4a</a> builds a custom detection.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>You need to</th><th>Analytics rule</th><th>Custom detection</th></tr></thead><tbody>
${row(VS, 'Read Defender tables without sending them to Sentinel', 'No', '<b>Yes</b>')}
${row(VS, 'Isolate the device as part of the rule', 'No', '<b>Yes</b>')}
${row(VS, 'Start an automation rule', '<b>Yes</b>', 'Planned')}
${row(VS, 'Set your own alert grouping or suppression', '<b>Yes</b>', 'No')}
${row(VS, 'Raise alerts without incidents', '<b>Yes</b>', 'No')}
${row(VS, 'Search several workspaces in one rule', '<b>Yes</b>', 'Planned')}
${row(VS, 'Install it from the Content hub', '<b>Yes</b>', 'Planned')}
</tbody></table></div>` },
    { id: 'manage', title: 'Keep rules healthy', covers: [0], html: `
<p class="lede">You notice a loud rule by yourself. The quiet ones need a visit.</p>
<div data-w="ask" data-d="askQuiet"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>You see</th><th>Why</th><th>What to do</th></tr></thead><tbody>
${row(FX, 'The name starts with <code>AUTO DISABLED</code>', 'It kept failing for a lasting reason, such as a deleted table or lost access', 'Repair the cause, then turn the rule on again')}
${row(FX, 'A run timed out', 'A passing fault. It never turns a rule off', 'If it keeps happening, make the query lighter')}
${row(FX, 'A template says <b>Update</b>', 'Microsoft improved it. Your copy does not change by itself', 'Compare the two, then update yours')}
${row(FX, 'A rule for another tenant stopped', 'It runs with the access of the person who made it, and they lost it', 'Have someone with access make it again')}
${row(FX, 'Alerts, but no incidents', 'Create incidents is off', 'Turn it on in Incident settings')}
</tbody></table></div>
<details class="deep"><summary>More limits worth knowing</summary><div><ul class="dense">
<li>A query can be up to 10,000 characters. It cannot use <code>search *</code> or <code>union *</code>.</li>
<li>Each entity mapping has up to 3 identifiers, such as the name and the domain of an account.</li>
<li>A workspace holds up to 1,024 scheduled rules and 100 NRT rules, if you also count the ones that are turned off.</li>
<li>An alert holds up to 500 entities.</li>
<li>To move rules between workspaces, export and import them as Azure Resource Manager templates.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'The threshold counts per run. Results never add up from one run to the next.',
    'The look-back must be at least as long as the interval, or there are gaps that nobody checks.',
    'A look-back longer than the interval makes runs overlap, so the same event can be reported again.',
    'Event grouping makes alerts. Alert grouping makes incidents.',
    'Suppression stops the whole rule, for every account and device.',
    'Anomaly rules write to the Anomalies table. They never raise an alert themselves.',
    'NRT is not always better: one minute of data at a time, and 50 rules at most.',
    'In the Defender portal, Fusion is not the answer. Defender does its own correlation.',
  ],
  cards: [
    ['What is an analytics rule?', 'A saved query that Sentinel runs on your logs again and again. If it finds enough, it raises an alert.'],
    ['What is the shortest interval for a scheduled rule?', '5 minutes. The longest is 14 days.'],
    ['Which must be longer: the look-back or the interval?', 'The look-back, or they can be equal. A shorter one is not allowed.'],
    ['Why does a scheduled rule run 5 minutes after its planned time?', 'To give late events time to arrive.'],
    ['Which column must the query of a scheduled rule return?', 'TimeGenerated'],
    ['Does the threshold count per run or per day?', 'Per run.'],
    ['How often does an NRT rule run?', 'Every minute, on one minute of data.'],
    ['How many NRT rules can be turned on in a workspace?', '50. For scheduled rules it is 512.'],
    ['What does event grouping decide?', 'Whether a run makes one alert for all results, or one for each.'],
    ['What does alert grouping decide?', 'Which alerts go into the same incident.'],
    ['What is the recommended way to group alerts?', 'When all the entities match.'],
    ['How long can suppression stop a rule?', 'Up to 24 hours.'],
    ['What does entity mapping do?', 'Says which column is the account, address, or device, so alerts can be connected.'],
    ['Where do anomaly rules put their results?', 'In the Anomalies table. They raise no alerts.'],
    ['What does the threat intelligence rule compare your logs with?', 'Microsoft\'s own list of bad addresses and domains.'],
    ['What does AUTO DISABLED mean?', 'The rule kept failing for a lasting reason, and Sentinel turned it off.'],
    ['What is the difference between TimeGenerated and ingestion_time()?', 'TimeGenerated is when it happened. ingestion_time() is when it arrived in the workspace.'],
    ['Which can isolate a device by itself: an analytics rule or a custom detection?', 'A custom detection.'],
    ['Which role can create analytics rules?', 'Microsoft Sentinel Contributor.'],
    ['How many past runs does Test with current data simulate?', '50'],
  ],
  quiz: [
    { q: 'A rule should find an account with more than 20 failed sign-ins in one hour. It runs every 5 minutes, looks back 5 minutes, and never fires, although the logs show such accounts. What should you change?', o: ['Turn on suppression for one hour', 'Lower the severity of the alerts it raises', 'Look up data from the last hour', 'Trigger an alert for each event'], a: 2, why: 'The limit counts per run, and each run sees only 5 minutes. With an hour of data, one run can see all 20 failures.' },
    { q: 'You set a rule to run every hour and look back 30 minutes. What happens?', o: ['The wizard does not accept it', 'It works, but half of the events are checked twice', 'It works, and Sentinel fills the gap by itself', 'It runs every 30 minutes instead'], a: 0, why: 'The look-back must be equal to or longer than the interval. Otherwise half of each hour would never be checked.' },
    { q: 'A rule runs every hour and looks back one day. One attack at 02:00 fills the queue with incidents until the next night. The team wants one incident for the attack, but must still see a different attacker that day. What is best?', o: ['Stop the rule for 24 hours after an alert', 'Group alerts for one day when all entities match', 'Turn off incident creation for the rule', 'Trigger an alert for each event'], a: 1, why: 'Alerts about the same address share an incident, and a new address still gets its own. Stopping the rule would hide the second attacker.' },
    { q: 'An emergency administrator account signs in only in a crisis. The security team wants an alert as fast as possible. Which rule fits?', o: ['Scheduled, every 5 minutes', 'Anomaly', 'NRT', 'Threat intelligence'], a: 2, why: 'NRT runs every minute. A scheduled rule waits for its interval and then 5 minutes more.' },
    { q: 'Which rule type writes its findings to a table and does not raise alerts?', o: ['NRT', 'Anomaly', 'Scheduled', 'Threat intelligence'], a: 1, why: 'Anomaly rules add rows to the Anomalies table. Other rules and hunts can then use them.' },
    { q: 'You want this query in a scheduled rule. What is missing?', x: 'SigninLogs\n| where ResultType != "0"\n| summarize Tries = count()\n    by IPAddress\n| where Tries > 50', o: ['A take at the end, to limit the number of results', 'The TimeGenerated column in the result', 'A sort by Tries', 'A join to a list of known addresses'], a: 1, why: 'summarize dropped TimeGenerated. The rule uses that column for its look-back, so add TimeGenerated = max(TimeGenerated).' },
    { q: 'One run of a rule finds eight infected devices. The team wants eight separate alerts. Which setting does that?', o: ['Alert threshold: greater than 8', 'Group alerts when all entities match', 'Trigger an alert for each event', 'Run query every 5 minutes'], a: 2, why: 'That is event grouping, which turns results into alerts. Alert grouping comes later and turns alerts into incidents.' },
    { q: 'A firewall\'s logs often arrive 12 minutes late. You make the look-back longer, and now some alerts come twice. What should you add?', o: ['A test on ingestion_time() in the query', 'Suppression for 24 hours', 'A second rule with a shorter look-back', 'A higher alert severity'], a: 0, why: 'The longer look-back catches late events. The test on arrival time makes sure that each event counts in only one run.' },
    { q: 'You must detect a program in DeviceProcessEvents and isolate the device at once. The table is not sent to Sentinel. What do you create?', o: ['A scheduled analytics rule', 'An NRT analytics rule', 'A custom detection rule', 'An anomaly rule'], a: 2, why: 'A custom detection reads Defender tables directly and can isolate a device. An analytics rule would first need the data in Sentinel, and has no such action of its own.' },
    { q: 'The name of a rule now starts with AUTO DISABLED. What is the most likely cause?', o: ['One run timed out last night', 'It raised more than 150 alerts in a day', 'Its table was deleted', 'Its template has a newer version'], a: 2, why: 'Sentinel turns a rule off after repeated failures that do not pass by themselves, such as a missing table. A timeout is a passing fault.' },
    { q: 'Your Sentinel workspace moves to the Defender portal. What happens to Fusion?', o: ['You must create it again as a scheduled rule', 'Defender\'s own correlation takes over its job', 'It becomes an NRT rule', 'It keeps running, but you can now edit its logic'], a: 1, why: 'Fusion is turned off there. Defender joins alerts from all products into incidents itself.' },
    { q: 'Why should you map entities in a rule? (Choose two.)', o: ['Alerts about the same account can be grouped into one incident', 'The query runs faster', 'The rule no longer needs a threshold to raise its alerts', 'An analyst can see at once which device or account is involved'], a: [0, 3], why: 'Mapping tells Sentinel what each column means. It does not change how the query runs or when an alert is raised.' },
    { q: 'A harmless backup server sets off a rule every night. What is the best first fix?', o: ['Turn off the rule', 'Leave that server out in the query, and write down why', 'Set the severity to Informational', 'Stop the rule for 24 hours after each alert'], a: 1, why: 'The exception covers only that server. Turning the rule off or stopping it would hide real attacks on every other machine.' },
    { q: 'What does Test with current data in the rule wizard show?', o: ['Whether your role allows you to save the rule', 'How the rule would have done over its last 50 runs', 'How much the data will cost', 'Which other rules use the same table'], a: 1, why: 'It simulates 50 runs with your schedule, so you see before saving whether the rule is too loud or too quiet.' },
  ],
};
