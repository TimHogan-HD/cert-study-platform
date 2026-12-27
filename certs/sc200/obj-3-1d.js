// Lesson 3.1d: threat intelligence, hunting graphs with blast radius, and Microsoft Sentinel graph.
// The map and the report are made up. Edge names and limits follow Microsoft Learn (December 2026).
import { blast, report, rowsgraph } from './fig-3-1d.js';
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', off: '#5b6475' };

const data = {
  start: {
    problem: 'On Monday, an attacker takes over a laptop in accounts payable. Your manager sends you a news article about such attacks and asks: "Are we affected? And what could they get to next?" Your alerts show only what was noticed so far. How do you answer the rest?',
    idea: 'Keep two lists apart: what <b>has happened</b>, and what <b>could happen</b>. Alerts and logs fill the first list. Weak devices and open paths fill the second. You <b>investigate</b> the first list and <b>close off</b> the second. For each tool in this lesson, ask which list it fills.',
    know: ['Answer "are we affected?" from a threat report, and say what you do not know', 'Read a path on a map and explain why each step is possible', 'Find the one connection that is worth removing', 'Choose between a query and a graph, and give the reason'],
  },
  askUnknown: {
    q: 'An alert names an address with a reputation score of <b>12</b>, which is Unknown. A colleague closes the alert, because "a low score is a good score". What is wrong with that?',
    o: [
      ['The score has to be zero before you may close', false, 'Zero is in the same row of the table as 12. What does this score count: signs of a bad address, or signs of a good one?'],
      ['A new attack address would look the same', true, 'The score adds up signs that an address is <b>bad</b>. Nothing adds up signs that it is good. An address that the attacker set up yesterday may show no signs yet, so decide by what it did in your own logs.'],
      ['A score of 12 means suspicious', false, 'Suspicious starts at 50, so the number was read correctly. What is "few signs found" taken to prove?'],
    ],
  },
  askZero: {
    q: 'A report shows <b>0</b> related incidents, and "Not available" for exposed devices. Your manager asks: "So we are safe?" What do you really know?',
    o: [
      ['That no device here has the weakness', false, 'That would be a count of zero devices. This field shows no count at all. What could be the reason?'],
      ['That the threat has not reached us', false, 'An incident needs a detection first. What if something happened and nothing noticed it?'],
      ['That the report is still loading', false, 'It is a finished report. The words say something about what the report can check, not about time.'],
      ['Only that nothing was detected', true, 'Zero incidents is about the first list, and only about what was noticed. "Not available" means that no weakness or setting is linked to the report, so the second list was never filled. Use the hunting queries in the analyst report to look for yourself.'],
    ],
  },
  example: {
    title: 'Three paths, one repair', q: 'This case is made up. The laptop of Leo, a web designer, is taken over. The map shows <b>three paths</b> from it to a store of payment keys. What do you remove?',
    rows: [
      ['Three paths. Leo\'s account is in the first one.', 'The first thought is to disable Leo. That stops one path. The other two use accounts that also signed in on this laptop.', 'Do not start at the laptop. <b>Read backwards from the target.</b>'],
      ['All three paths end the same way: the group Web team <b>has permissions to</b> the store.', 'The paths differ at the start and share the last step. One cut there closes all three.', 'Before you cut, ask who needs this connection.'],
      ['The group has eleven members. Two of them use the keys for their work.', 'Remove it completely, and those two cannot work, so somebody will put it back. The permission is not wrong. It is given to <b>too many people</b>.', 'Give it to a small group for these two, whose accounts are not on this laptop.'],
      ['The paths are gone from the map.', 'That is the second list: from now on, it cannot happen this way. It says nothing about last night.', 'Search the logs of the store for visits since the laptop was taken over.'],
    ],
    end: 'read back from the target, find the step that the paths share, cut it so that the work can go on, then check the logs.',
  },
  askNone: {
    q: 'You open the menu for a stolen account and it says <b>No blast radius found</b>. Why do you still investigate the account?',
    o: [
      ['The map can miss a path that exists', true, 'It is a calculation, with limits: it knows only documented attack methods, looks at up to seven hops, leaves out what your role may not see, and can lag behind recent changes. Also, the account can still read its own mail and files. That harm needs no path.'],
      ['The message means that the map is broken', false, 'The message is a normal result: no path was calculated. What does the calculation leave out?'],
      ['A blast radius appears only after an attacker has moved on', false, 'The map does not wait for the attacker. It is made from permissions and saved sign-ins. Which of those could it not know about?'],
    ],
  },
  askDraw: {
    q: 'A colleague searches yesterday\'s sign-ins, selects <b>Visualize as graph</b>, and sees no line from the laptop to DC-01. "So the laptop cannot reach it." Why is this wrong?',
    o: [
      ['The picture should be made with GQL', false, 'Another language alone does not help. Think about where the lines in this picture come from.'],
      ['Domain controllers are left out of such pictures', false, 'A domain controller is drawn like any other device, if it is in the data. Which data did the colleague draw?'],
      ['The picture shows only the rows of the search', true, 'It draws sign-ins that <b>happened</b> yesterday. Whether the laptop <b>could</b> reach DC-01 depends on permissions and group members, and those are not in the rows. For that, use blast radius or a hunting graph.'],
      ['It needs more than one day of sign-ins', false, 'More days give more sign-ins. Would they show a permission that nobody has used yet?'],
    ],
  },
  recall: { id: '31d', items: [
    ['A report lists 3 impacted assets and 3 exposed devices. Why do you treat them differently?', 'Impacted means that alerts exist, so something happened: investigate. Exposed means that a weakness is there and no alert: repair it before it is used.'],
    ['Why is a reputation of Unknown not good news?', 'The score counts signs that an address is bad. Few signs can mean harmless, or new. Your own logs must decide.'],
    ['How do you find the best connection to remove on a map?', 'Read backwards from the target and look for the step that all paths share. Then check who needs it for work.'],
    ['The map shows a path to a domain controller. What may you say, and what not?', 'You may say that it could be reached. To say that it was reached, you need evidence from the logs.'],
    ['Why does KQL struggle with "everything within some number of steps"?', 'Each step needs one more join, so you must know the number of steps when you write the query. A graph stores the connections and follows them.'],
  ] },
  where: {
    title: 'Where to look for what', layout: 'chips',
    cmp: { cols: ['The question', 'What you get', 'Your own data in it?'], rows: [
      ['Does this new campaign concern us?', 'A report by Microsoft, matched with your devices and alerts', 'Yes'],
      ['Who is this attacker, and what else is known?', 'Actors, campaigns, tools, and weaknesses, with their links', 'Only what you add'],
      ['What is known about this one address?', 'A reputation score and related facts', 'Yes, where it was seen'],
      ['Did any log match a known bad address?', 'Rows you can join with your logs', 'Yes, you do the matching'],
    ] },
    items: [
      { k: 'Threat analytics', color: C.bad, text: 'Under <b>Threat intelligence &gt; Threat analytics</b>. You can sort by the most active alerts or the highest exposure. Start here when somebody sends you a news article.' },
      { k: 'Intel explorer', color: C.group, text: 'Also under <b>Threat intelligence</b>. You can add your own indicators here, tag them, and share them. The shared format is STIX (Structured Threat Information Expression). The way to send it is TAXII (Trusted Automated Exchange of Intelligence Information).' },
      { k: 'Entity page', color: C.shape, text: 'The page of an address, domain, or host. Select it in an alert or an incident to open it.' },
      { k: 'ThreatIntelIndicators', color: C.cut, text: 'The table with the indicators of your workspace. Threat actors and other objects are in <code>ThreatIntelObjects</code>. Older material names <code>ThreatIntelligenceIndicator</code>, which these two replaced.' },
    ],
  },
  report: {
    title: 'Read the report for your manager', name: 'Fake billing pages that copy a sign-in',
    tabs: [
      ['Overview', '<p>Emails about changed bank details lead to a page that passes the real sign-in through and copies the session.</p><ul><li>Published December 11, updated December 14</li><li>Chart: alerts over time, first one on Monday</li><li>Charts: related incidents, impacted and exposed assets</li></ul>'],
      ['Analyst report', '<ul><li>How the attack works, step by step</li><li>MITRE ATT&CK techniques, such as T1539, Steal Web Session Cookie</li><li>Advanced hunting queries, ready to run</li><li>References and a log of changes</li></ul>'],
      ['Related incidents', '<p class="big">1</p><p>Active incident, severity High: started from a click in accounts payable on Monday.</p>'],
      ['Impacted assets', '<p class="big">3</p><p>Assets with active alerts:</p><ul><li>Devices: AP-LT-07</li><li>Users: Priya Nair</li><li>Mailboxes: Priya Nair</li></ul>'],
      ['Endpoints exposure', '<p class="big">3</p><p>Devices that miss a setting or an update this threat uses:</p><ul><li>OPS-LT-19</li><li>SAL-LT-09</li><li>FIN-LT-08</li></ul><p>None of them has an alert.</p>'],
      ['Recommended actions', '<ul><li>Require sign-in methods that a fake page cannot copy</li><li>Turn on Safe Links for email</li><li>Update the browser on 3 devices</li></ul><p>Each one shows its status and its points in Microsoft Secure Score.</p>'],
      ['Indicators', '<p>Preview. Known bad files, addresses, and domains of this threat.</p><p><b>Your organization has not been verified yet.</b> Verification is needed before the list is shown.</p>'],
    ],
    asks: [
      { id: '31d-hit', q: '"I read about this. <b>Is there already a case about it here?</b>"', a: 2, why: { 0: 'The overview has a small chart. The case itself, with its severity, is in another tab.', 3: 'These are the assets with alerts. The case that holds the alerts is in another tab.', 4: 'Exposure is about what could happen. The question is what did.' }, note: 'One active incident. Open it and find out who is working on it.' },
      { id: '31d-imp', q: '"<b>Which devices and people have active alerts from it?</b>"', a: 3, why: { 4: 'The same number, 3, and a very different meaning. These devices have no alert.', 2: 'It gives the incident. The assets have a tab of their own.' }, note: 'Three impacted assets. Something already happened there, so the first step is to investigate.' },
      { id: '31d-exp', q: '"Good that you found that one. <b>Which other laptops could be hit the same way?</b>"', a: 4, why: { 3: 'Those have alerts already. The question is about the next ones.', 5: 'It says what to change in general. Which devices need it is in another tab.' }, note: 'Three exposed devices. Nothing happened there yet, so the first step is to update them or change the setting.' },
      { id: '31d-how', q: '"<b>How does it work, and is there a query we can run?</b>"', a: 1, why: { 0: 'A short summary only. The details and the queries are in the full report.', 6: 'Indicators are single addresses and files. They do not explain the method.' }, note: 'The analyst report has the method, the techniques, and hunting queries for advanced hunting.' },
      { id: '31d-do', q: '"<b>What should we change so that it does not work here?</b>"', a: 5, why: { 1: 'The full report lists advice too, but it does not show what is done and what is open here.', 4: 'It shows which devices are weak, not the list of measures.' }, note: 'This tab shows only what Secure Score can track. The analyst report can list more.' },
      { id: '31d-ioc', q: '"<b>Send me the bad domains and file fingerprints, so the firewall team can block them.</b>"', a: 6, why: { 1: 'It has queries and techniques. The list of indicators has its own tab.' }, note: 'Right tab, but the organization must be verified first. No role changes that. Until then, use the hunting queries in the analyst report.' },
    ],
    end: '<b>Impacted</b> means it has happened: investigate. <b>Exposed</b> means it could happen: repair.',
  },
  actors: {
    title: 'Names of attackers follow the weather', cap: 'Tap a name to see what it stands for.', testcap: 'Say what each name stands for, then tap to check.',
    items: [
      { front: 'Typhoon', sub: 'China', back: 'means a group linked to China.', color: C.cut, cat: 'State' }, { front: 'Blizzard', sub: 'Russia', back: 'means a group linked to Russia.', color: C.cut, cat: 'State' },
      { front: 'Sandstorm', sub: 'Iran', back: 'means a group linked to Iran.', color: C.cut, cat: 'State' }, { front: 'Sleet', sub: 'North Korea', back: 'means a group linked to North Korea.', color: C.cut, cat: 'State' },
      { front: 'Tempest', sub: 'Money', back: 'means criminals who are after money. Many ransomware groups have this name.', color: C.order, cat: 'Other' }, { front: 'Tsunami', sub: 'Seller', back: 'means a company that sells attack tools.', color: C.order, cat: 'Other' },
      { front: 'Flood', sub: 'Influence', back: 'means a campaign that tries to change opinions.', color: C.order, cat: 'Other' }, { front: 'Storm-1234', sub: 'Not known yet', back: 'has four digits. The group is new, or still being worked out.', color: C.off, cat: 'Other' },
    ],
  },
  ti: {
    title: 'Try it: from the list to your mail', tasks: [
      { id: '31d-ti', t: 'Bad domains', q: '<code>Bad</code> holds the domains that are on the list now. <b>Which of them were in links in email here, and in how many messages?</b> The domain of a link is in <code>EmailUrlInfo.UrlDomain</code>.', s: 'let Bad = ThreatIntelIndicators\n    | summarize arg_max(TimeGenerated, *) by Id\n    | where IsActive == true and ValidUntil > now()\n    | where ObservableKey == "domain-name:value"\n    | project Domain = ObservableValue, Confidence;\nEmailUrlInfo\n| join kind=inner Bad on \n| summarize Messages = count() by Domain, Confidence', a: 'let Bad = ThreatIntelIndicators\n    | summarize arg_max(TimeGenerated, *) by Id\n    | where IsActive == true and ValidUntil > now()\n    | where ObservableKey == "domain-name:value"\n    | project Domain = ObservableValue, Confidence;\nEmailUrlInfo\n| join kind=inner Bad on $left.UrlDomain == $right.Domain\n| summarize Messages = count() by Domain, Confidence', hint: '<code>$left.UrlDomain == $right.Domain</code>', note: 'Fourteen messages on Monday. The domain was added to the list on Tuesday at 05:00, which is why hunting looks back as well.' },
    ],
  },
  blast: {
    title: 'What could the attacker reach next?',
    nodes: [
      { id: 'ap', t: 'AP-LT-07', k: 'Laptop', x: 30, y: 0 }, { id: 'it', t: 'IT-LT-04', k: 'Laptop', x: 83, y: 0 },
      { id: 'priya', t: 'Priya Nair', k: 'User', x: 17, y: 1 }, { id: 'sam', t: 'Sam Ortiz', k: 'User', x: 50, y: 1 }, { id: 'tom', t: 'Tom Reyes', k: 'User', x: 83, y: 1 },
      { id: 'fin', t: 'Finance team', k: 'Group', x: 17, y: 2 }, { id: 'help', t: 'Help desk', k: 'Group', x: 50, y: 2 },
      { id: 'jump', t: 'JUMP-02', k: 'Server', x: 67, y: 3 }, { id: 'svc', t: 'svc-backup', k: 'Service account', x: 67, y: 4 },
      { id: 'pay', t: 'Payments', k: 'Critical storage', x: 17, y: 5, crit: true }, { id: 'file', t: 'FILE-01', k: 'Critical server', x: 50, y: 5, crit: true }, { id: 'dc', t: 'DC-01', k: 'Critical server', x: 83, y: 5, crit: true },
    ],
    edges: [['ap', 'priya', 'has credentials of'], ['ap', 'sam', 'has credentials of'], ['it', 'tom', 'has credentials of'], ['priya', 'fin', 'member of'], ['sam', 'help', 'member of'], ['tom', 'jump', 'has permissions to'], ['help', 'jump', 'has permissions to'], ['jump', 'svc', 'has credentials of'], ['svc', 'file', 'has permissions to'], ['svc', 'dc', 'has permissions to'], ['fin', 'pay', 'has permissions to'], ['fin', 'file', 'has permissions to']],
    tasks: [
      { id: '31d-see', t: 'Look', from: ['ap'], see: true, q: 'The incident is about the laptop AP-LT-07. <b>Mark it as compromised</b> and read which critical assets it can reach.', note: 'All three critical assets, over four paths. Sam once signed in on this laptop, and that opens the way to the servers.' },
      { id: '31d-dc', t: 'One cut', from: ['ap', 'it'], safe: 'dc', cuts: 1, start: 'ap', q: 'DC-01 is the domain controller. It must be safe from <b>both</b> laptops, AP-LT-07 and IT-LT-04. <b>Remove one connection that does it.</b>', note: 'Every way to DC-01 goes through JUMP-02 and svc-backup. A place that many paths share is called a choke point.' },
      { id: '31d-file', t: 'Two ways', from: ['ap'], safe: 'file', cuts: 2, start: 'ap', q: 'Now protect <b>FILE-01</b> from AP-LT-07. One cut is not enough. <b>Use two.</b>', note: 'Two separate paths lead there: one over the servers, one over the Finance team. Closing only the louder one leaves the other open.' },
    ],
    end: 'The map shows what is <b>possible</b>, not what happened. A path to DC-01 is a reason to check its sign-ins, not proof that it was reached.',
  },
  graphs: {
    title: 'Four graphs that look alike', layout: 'chips',
    cmp: { cols: ['It answers', 'Starts from', 'Shows', 'Code needed'], rows: [
      ['What happened in this incident?', 'An incident', 'Alerts and entities that were seen', 'No'], ['What could this reach next?', 'One node in an incident', 'Possible paths to critical assets', 'No'],
      ['Where are risky paths, with or without an incident?', 'Advanced hunting', 'Possible paths for a ready-made scenario', 'No'], ['Any relationship you describe yourself', 'A notebook', 'Your own nodes and edges', 'Yes'],
    ] },
    items: [
      { k: 'Incident graph', color: C.off, text: 'On the <b>Attack story</b> tab of an incident.' },
      { k: 'Blast radius', color: C.bad, text: 'In the incident graph, select a node, then <b>View blast radius</b>. It shows the top eight paths, and <b>View full blast radius list</b> has the rest. It follows a path for up to seven hops. It replaced attack path analysis in the incident graph.' },
      { k: 'Hunting graph', color: C.cut, text: 'In advanced hunting: <b>Create new &gt; Hunting graph &gt; Search with Predefined scenarios</b>. Choose a scenario, fill in its input, add filters, then <b>Run scenario</b>.' },
      { k: 'Custom graph', color: C.group, text: 'Preview. The last section covers it.' },
    ],
  },
  hunt: {
    title: 'Set up a hunting graph',
    fields: [
      { k: 's', t: 'Scenario', o: [['paths', 'Paths between two entities'], ['crit', 'Attack paths to critical asset'], ['map', 'Entity relationship map'], ['choke', 'Choke points to SQL data stores'], ['exfil', 'Potential data exfiltration by device']] },
      { k: 'i', t: 'Input', o: [['none', 'None'], ['laptop', 'AP-LT-07'], ['server', 'FILE-01'], ['both', 'AP-LT-07 and FILE-01']] },
      { k: 'f', t: 'Filter', o: [['off', 'None'], ['short', 'Show only shortest paths'], ['net', 'Source node: is exposed to the internet']] },
    ],
    tasks: [
      { id: '31d-h1', t: 'Two points', q: 'You ask: <b>can this laptop, AP-LT-07, reach that server, FILE-01?</b> Only the quickest ways matter.', start: { f: 'off' }, want: { s: 'paths', i: 'both', f: 'short' }, why: { s: 'You know the start and the end. One scenario takes exactly these two.', i: 'This scenario needs a start and a target.', f: 'You want only the quickest ways. There is a filter for that.' }, note: 'Read the direction of each line. A path from the server to the laptop would answer another question.' },
      { id: '31d-h2', t: 'One target', q: 'No incident. <b>What on the internet side could lead to the file server FILE-01?</b>', start: { f: 'off' }, want: { s: 'crit', i: 'server', f: 'net' }, why: { s: 'You know only the target, and it is a critical asset.', i: 'Name the target. The graph finds the starting points.', f: 'You care about starting points that face the internet. Filter the source node.' }, note: 'Source node filters limit where a path begins. Target node filters limit where it ends.' },
      { id: '31d-h3', t: 'One repair', q: 'The manager asks: <b>which single place should we fix to cut the most ways to our SQL databases?</b>', start: { f: 'off' }, want: { s: 'choke', i: 'none', f: 'off' }, why: { s: 'A place that many paths share is a choke point.', i: 'This scenario looks at all databases, so it needs no input.', f: 'No filter was asked for. A filter could hide some of the ways.' }, note: 'Blast radius could not answer this: it needs a node in an incident.' },
    ],
  },
  rows: {
    title: 'The same two sign-ins', from: 'From', to: 'To', by: 'Account',
    q: 'DeviceLogonEvents\n| where ActionType == "LogonSuccess" and isnotempty(RemoteDeviceName)\n| project From = RemoteDeviceName, To = tostring(split(DeviceName, ".")[0]), Account = AccountName\n| sort by From asc',
    end: 'A <b>node</b> is a thing. An <b>edge</b> is a relationship with a direction. A <b>path</b> is a chain of edges, and each edge in it is one <b>hop</b>. This path has two hops.',
  },
  hop: {
    title: 'Try it: two hops without a graph', tasks: [
      { id: '31d-hop', t: 'Two hops', q: '<code>Hops</code> has one row for each sign-in from one device to another. <b>Join it with itself</b> so that the end of the first hop is the start of the second.', s: 'let Hops = DeviceLogonEvents\n    | where ActionType == "LogonSuccess" and isnotempty(RemoteDeviceName)\n    | project From = RemoteDeviceName, To = tostring(split(DeviceName, ".")[0]);\nHops\n| join kind=inner Hops on \n| project Start = From, Middle = To, End = To1', a: 'let Hops = DeviceLogonEvents\n    | where ActionType == "LogonSuccess" and isnotempty(RemoteDeviceName)\n    | project From = RemoteDeviceName, To = tostring(split(DeviceName, ".")[0]);\nHops\n| join kind=inner Hops on $left.To == $right.From\n| project Start = From, Middle = To, End = To1', hint: '<code>$left.To == $right.From</code>', note: 'One join for two hops. Three hops need another join, and you must know the number in advance. A graph query does not.' },
    ],
  },
  build: {
    title: 'From your data to a graph the team can use', rows: [
      ['Notebook', 'Say what is a node and what is an edge', 'In Visual Studio Code, with the Microsoft Sentinel extension. The data comes from the Sentinel data lake, the cheap long-term storage for logs.', C.cut],
      ['Try', 'Build it in the session', 'This graph is temporary. When the session ends, it is gone.', C.off],
      ['Graph job', 'Publish it', 'Run once, and it is kept for 30 days. Run on a schedule, and it is built again each time.', C.order],
      ['View', 'Microsoft Sentinel > Graphs', 'Open the graph, select a node, and expand its connections.', C.shape],
      ['Ask', 'Query it with GQL (Graph Query Language)', '<code>MATCH (x)-[y]-&gt;(z) RETURN * LIMIT 100</code> shows up to 100 nodes with their connections. KQL cannot query a custom graph.', C.group],
    ],
  },
  tool: {
    title: 'Graph or query?', items: [
      { q: 'How many failed sign-ins were there in each hour?', o: ['KQL', 'Graph'], a: 0, why: 'This is a list and a sum. One table is enough.' },
      { q: 'Who is connected to this user within three steps?', o: ['KQL', 'Graph'], a: 1, why: 'Each step would be one more join in KQL.' },
      { q: 'Did this program run on any device this week?', o: ['KQL', 'Graph'], a: 0, why: 'One table and one filter.' },
      { q: 'Which group gives the most ways to a critical server?', o: ['KQL', 'Graph'], a: 1, why: 'Paths are what a graph stores. The group is a choke point.' },
      { q: 'Each week, show which contractors share devices with administrators.', o: ['Hunting graph', 'Custom graph with a scheduled job', 'Incident graph'], a: 1, why: 'It is your own relationship, and it must be built again each week. A graph job does both.' },
    ],
  },
};

const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const SC = ['', 'Means', 'Why', 'What you do'], WH = ['', 'You need'], SN = ['', 'Input', 'Use it to'];

export default {
  id: '3-1d', minutes: 50, widgets: { blast, report, rowsgraph },
  summary: 'Read a threat report and say whether it concerns you. Then use graphs to see what an attacker could reach next, and which connection to remove first.',
  sections: [
    { id: 'intel', title: 'Knowledge about attackers', covers: [0], html: `
<p class="lede">Threat intelligence is what is known about attackers: who they are, how they work, and which addresses and files they use. It becomes useful when you compare it with your own data.</p>
<p>A news article describes an attack on somebody. It cannot say whether you are next. So look at the last column first: it tells you whether a place can answer <b>"and what about us?"</b></p>
<div data-w="explorer" data-d="where"></div>
<h3>Reputation score of an address or domain</h3>
<p>Microsoft checks an address against many rules, for example about who hosts it and where its name was registered. The score rises with the signs that it is <b>bad</b>. No sign proves that it is good.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Score</th><th>Means</th><th>Why</th><th>What you do</th></tr></thead><tbody>
${row(SC, '75 to 100', '<b>Malicious</b>', 'It is on Microsoft\'s list of known bad ones', 'Block it, and look for devices that contacted it')}
${row(SC, '50 to 74', '<b>Suspicious</b>', 'Three or more signs', 'Look for more traffic to it before you decide')}
${row(SC, '25 to 49', '<b>Neutral</b>', 'Two signs', 'Judge by what else you see')}
${row(SC, '0 to 24', '<b>Unknown</b>', 'One sign, or none', 'Judge by what else you see. This is not a clean result')}
</tbody></table></div>
<div data-w="ask" data-d="askUnknown"></div>
<div class="callout note"><b>Older material</b> The separate Defender Threat Intelligence portal closed on August 1, 2026. Its content is now in the Defender portal, with no extra license.</div>` },
    { id: 'report', title: 'Read a threat analytics report', covers: [0], html: `
<p class="lede">"Are we affected?" is really two questions. Did it happen here? And could it happen here? A report has a separate tab for each.</p>
<div data-w="report" data-d="report"></div>
<div data-w="ask" data-d="askZero"></div>
<p>A report is written later than the attack. So also look back: did a domain that is on the list today arrive in last week's mail?</p>
<div data-w="kql" data-d="ti"></div>
<details class="deep"><summary>How Microsoft names attackers</summary><div><div data-w="flipgrid" data-d="actors"></div><p><b>Cyclone</b> means a group linked to Vietnam.</p></div></details>
<details class="deep"><summary>Who may read reports</summary><div><ul class="dense">
<li><b>Security data basics (read)</b> shows incidents and alerts in the report.</li>
<li><b>Vulnerability management (read)</b> and <b>Exposure Management (read)</b> show exposure and recommended actions.</li>
<li>You can get an email for each new report, export one to PDF, and link a custom detection to a report so that its alerts count there.</li>
<li>Any Defender license includes the reports, except Defender for Endpoint Plan 1.</li></ul></div></details>` },
    { id: 'blast', title: 'Blast radius', covers: [1], html: `
<p class="lede">An account or device is lost. Blast radius asks: which important things can be reached from here?</p>
<p>A path needs no secret trick. It is a chain of ordinary facts: an account <b>is saved</b> on a laptop, the account <b>is in</b> a group, the group <b>may open</b> a server. Each one is there for a good reason. Together they lead an attacker to the server. Remove one, and the chain breaks.</p>
<div data-w="worked" data-d="example"></div>
<p>Now a map of your own. Try to say each path aloud, connection by connection.</p>
<div data-w="blast" data-d="blast"></div>
<div data-w="ask" data-d="askNone"></div>` },
    { id: 'hunt', title: 'Hunting graphs', covers: [1], html: `
<p class="lede">Blast radius starts from something that is already lost. A hunting graph lets you look for the open paths before that happens.</p>
<div data-w="explorer" data-d="graphs"></div>
<p>To set one up, ask what you already know. Do you know both ends of the path, only the target, or neither? That decides the scenario and its input.</p>
<div data-w="form" data-d="hunt"></div>
<h3>More scenarios to know</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Scenario</th><th>Input</th><th>Use it to</th></tr></thead><tbody>
${row(SN, 'Access to key vaults', 'A key vault', 'See who could get at secrets after a break-in')}
${row(SN, 'Users with access to sensitive data', 'A storage account', 'Check unusual access to confidential files')}
${row(SN, 'OAuth applications with privileged access', 'None', 'Review risky apps')}
${row(SN, 'Paths to domain admins', 'None', 'Find hidden ways to full control of Active Directory')}
${row(SN, 'Kerberoast and AS-REP roast paths', 'None', 'Find weak accounts whose passwords can be cracked, and what they lead to')}
</tbody></table></div>
<p>Filters can also limit the <b>kind of edge</b>, such as "member of" or "has permissions to", and its direction.</p>
<h3>What the marks mean</h3>
<ul class="dense"><li>A <b>crown</b> is a critical asset.</li><li>A <b>red bug</b> is a weakness.</li><li>A <b>blue plus</b> means that more connections can be opened.</li></ul>
<details class="deep"><summary>Who can use them</summary><div><ul class="dense">
<li>Hunting graph: access to advanced hunting, and at least read access to Security Exposure Management.</li>
<li>Blast radius: <b>Exposure management (read)</b>.</li>
<li>Both need a tenant that joined the Sentinel data lake before September 23, 2026.</li>
<li>You see only what your role lets you see, so two analysts can get different graphs.</li></ul></div></details>` },
    { id: 'sentinel', title: 'Microsoft Sentinel graph', covers: [2], html: `
<p class="lede">Sentinel graph is the engine under blast radius and the hunting graph. It stores things and the connections between them.</p>
<p>A log is a list of events, one row for each. That is good for counting. But the chain from the first laptop to the last server is not in any single row. You have to find it by joining rows. A graph keeps the connections, so it can simply follow them.</p>
<div data-w="rowsgraph" data-d="rows"></div>
<div data-w="kql" data-d="hop"></div>
<h3>Build your own: custom graphs <span class="tag">preview</span></h3>
<div data-w="steps" data-d="build"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>To do this</th><th>You need</th></tr></thead><tbody>
${row(WH, 'Build a custom graph in a notebook', '<b>Data (manage)</b> in Defender\'s own roles')}
${row(WH, 'Publish it with a graph job', 'Security Operator, Security Administrator, or Global Administrator')}
${row(WH, 'Query a published graph', '<b>Security data basics (read)</b>')}
</tbody></table></div>
<h3>Three names that sound alike</h3>
<p><b>Sentinel graph</b> connects security data. <b>Visualize as graph</b> in advanced hunting only draws the rows of your query. <b>Microsoft Graph</b> has nothing to do with either: it is a programming interface for Microsoft 365 and other services.</p>
<div data-w="ask" data-d="askDraw"></div>
<p>To choose, look at the question. <b>How many, or which rows?</b> Use KQL. <b>What is connected, over any number of steps?</b> Use a graph.</p>
<div data-w="pick" data-d="tool"></div>
<details class="deep"><summary>Tenants that joined after September 23, 2026</summary><div><p>They use Microsoft Fabric, Microsoft's data platform, for this: its notebooks and Fabric Graph. If a new customer cannot find <b>Graphs</b> in the menu, a stronger role does not help.</p></div></details>` },
  ],
  data,
  traps: [
    'Impacted means alerts exist. Exposed means it could happen. The first needs investigation, the second a repair.',
    'No related incidents does not mean safe. Check Endpoints exposure as well. "Not available" there means that the report has no linked weakness, not that zero devices are exposed.',
    'A reputation of Unknown means that few or no bad signs were found. It is not a clean result.',
    'A blast radius shows possible paths. It is not proof that anything was reached.',
    'Blast radius starts from a node in an incident. Without an incident, use the hunting graph.',
    'A custom graph is queried with GQL, not with KQL.',
    'A graph built in a notebook session is temporary until a graph job publishes it.',
    'Sentinel graph, Microsoft Graph, and Visualize as graph are three different things.',
  ],
  cards: [
    ['What is threat intelligence?', 'What is known about attackers, their methods, and the addresses, domains, and files they use.'],
    ['Which tab shows devices with active alerts from a threat?', 'Impacted assets'],
    ['Which tab shows devices that could be attacked but have no alert?', 'Endpoints exposure'],
    ['Which tab has hunting queries and MITRE techniques?', 'Analyst report'],
    ['What must happen before the Indicators tab shows data?', 'Your organization must be verified. The tab is in preview.'],
    ['What does "Not available" mean under exposed devices?', 'The report has no linked weakness or setting. It does not mean zero devices.'],
    ['What does a reputation score of 58 mean?', 'Suspicious. 50 to 74 is suspicious, and 75 and up is malicious.'],
    ['What are STIX and TAXII?', 'STIX is the format for threat data. TAXII is the way to send it.'],
    ['Which table holds threat indicators in a workspace?', 'ThreatIntelIndicators'],
    ['What does Storm- with four digits mean in an attacker\'s name?', 'A new group, or one still being worked out.'],
    ['What does the name Tempest mean?', 'Criminals who are after money.'],
    ['What are a node and an edge?', 'A node is a thing, such as a user. An edge is a relationship, such as "member of".'],
    ['What is a choke point?', 'A node that many paths share. Fixing it cuts many paths at once.'],
    ['What does blast radius show?', 'Critical assets that a node in an incident could reach, and the paths to them.'],
    ['How many paths does blast radius show at first?', 'The top eight. A list shows the rest.'],
    ['How do you open the hunting graph?', 'In advanced hunting: Create new, then Hunting graph.'],
    ['Which scenario answers "can this laptop reach that server"?', 'Paths between two entities'],
    ['Which language queries a custom graph?', 'GQL, Graph Query Language'],
    ['How do you keep a custom graph?', 'Publish it with a graph job. On demand it is kept 30 days. A schedule builds it again.'],
    ['Where do you build a custom graph?', 'In a notebook in Visual Studio Code, with the Microsoft Sentinel extension.'],
  ],
  quiz: [
    { q: 'A manager sends you an article about a new campaign and asks if the company is at risk. The threat analytics report shows no related incidents. What do you do next?', o: ['Answer that the company is not affected', 'Read Endpoints exposure', 'Block every address in the article', 'Wait for the first related alert'], a: 1, why: 'No incidents means nothing was detected. Devices can still have the weakness that this campaign uses, and that is in Endpoints exposure.' },
    { q: 'A report shows 4 impacted assets and 4 exposed devices. How do you handle the two groups?', o: ['Investigate the impacted ones, patch the exposed', 'Patch the impacted ones, and isolate the exposed ones', 'They are the same devices, so handle one list', 'Isolate all of them'], a: 0, why: 'Impacted assets already have alerts. Exposed devices have a weakness but no alert, so updating them comes first.' },
    { q: 'An address in an alert has a reputation score of 62. How should you treat it?', o: ['As confirmed malicious: block it everywhere', 'As clean, because the score is below 75', 'As suspicious: look for other traffic to it', 'As unknown, because no source has data about it'], a: 2, why: '50 to 74 is suspicious. Below 75 is not proof of an attack, and it is not a clean result either.' },
    { q: 'You want file hashes from the Indicators tab of a report, but it asks for verification. You are a Security Administrator. What should you do?', o: ['Ask for the Global Administrator role', 'Export the report to PDF', 'Turn on Defender for Endpoint Plan 2', 'Complete the verification, and use the hunting queries until then'], a: 3, why: 'The block is about the organization, not about your role. The analyst report has queries you can already run.' },
    { q: 'An incident shows a stolen session of a finance user. You must decide which systems to protect first. What is the quickest way?', o: ['View blast radius on the user', 'Build a custom graph of the finance team', 'Run the scenario Choke points to SQL data stores', 'Query AlertInfo for all High severity alerts'], a: 0, why: 'It starts from the node in the incident and lists the critical assets in reach. A custom graph takes a notebook and time.' },
    { q: 'A blast radius shows a path from a laptop to a domain controller. A colleague wants to report the controller as breached. What do you say?', o: ['Agree, because the path is proof', 'Agree, if the path has fewer than five hops', 'Check the sign-ins of the controller first', 'Disagree: a domain controller cannot be part of a blast radius'], a: 2, why: 'Paths come from permissions and saved sign-ins, not from events. The logs of the controller show whether someone used the path.' },
    { q: 'There is no incident. You want to know which one change would close the most ways to the SQL databases. What do you use?', o: ['The incident graph', 'The hunting graph', 'Blast radius', 'Threat analytics'], a: 1, why: 'The hunting graph has a scenario for choke points to SQL data stores, with no input needed. Blast radius needs a node in an incident.' },
    { q: 'Read these connections. An attacker has LT-1. What is the choke point on the way to DB-9?', x: 'LT-1   has credentials of   Ada\nLT-1   has credentials of   Ben\nAda    member of   Operators\nBen    member of   Operators\nOperators  has permissions to  DB-9', o: ['LT-1', 'Ada', 'Ben', 'Operators'], a: 3, why: 'Both paths go through the group Operators. Removing Ada or Ben leaves the other path open. LT-1 is the starting point.' },
    { q: 'Yesterday you built a custom graph in a notebook, and today it is gone. How do you keep the next one?', o: ['Publish it with a graph job', 'Save the notebook in another folder', 'Ask for more storage in the workspace', 'Export the graph as a KQL function'], a: 0, why: 'A graph from an interactive session is temporary. A graph job publishes it, once or on a schedule.' },
    { q: 'An analyst opens a published custom graph under Microsoft Sentinel > Graphs and wants to query it. Which language is used?', o: ['KQL', 'PySpark', 'GQL', 'SQL'], a: 2, why: 'Custom graphs are queried with Graph Query Language. PySpark builds the graph in the notebook, and KQL queries tables.' },
    { q: 'Which question suits a graph better than a KQL query?', o: ['How many emails were blocked last week', 'Which devices are linked to this user within three steps', 'Which device had the most failed sign-ins', 'When was this file first seen'], a: 1, why: 'Each step would be another join in KQL. The other three are counts or a single lookup in one table.' },
    { q: 'You run a query in advanced hunting and choose Visualize as graph. What do you see?', o: ['Paths to critical assets that are possible', 'A drawing of the rows in your result', 'A custom graph that is stored in the data lake', 'The incident graph of the newest incident'], a: 1, why: 'It only draws your rows. It adds nothing from Sentinel graph, so possible paths do not appear.' },
    { q: 'Two analysts run the same hunting graph scenario and see different results. What is the most likely reason?', o: ['One of them used the wrong time zone', 'The graph is random for large tenants', 'Their roles let them see different devices', 'The scenario can run only once a day'], a: 2, why: 'Results respect what each person may see. Compare their roles and device groups before you compare the graphs.' },
    { q: 'Which two needs does the hunting graph have? (Choose two.)', o: ['Read access to Security Exposure Management', 'A notebook in Visual Studio Code', 'A tenant that joined the Sentinel data lake before September 23, 2026', 'An open incident'], a: [0, 2], why: 'It also needs access to advanced hunting. Notebooks are for custom graphs, and an incident is where blast radius starts.' },
  ],
};
