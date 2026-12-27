// Lesson 1.2c: workbooks, and the SOC optimization page.
// Loaded on demand, because tools/check.js reads this file outside a browser.
const lazy = n => (el, d) => import('./fig-1-2c.js').then(m => m[n](el, d));
const C = { see: '#3451d1', act: '#0e9f8e', cost: '#d4890b', risk: '#c8333b', ai: '#8e4ec6', off: '#5b6475' };

const data = {
  start: {
    problem: 'Every Monday, the manager asks: "Do we have more failed sign-ins than last week?" An analyst runs the queries again and copies the numbers into slides. On Tuesday, the manager wants the same for one user, and the work starts over. And nobody can say which logs the company pays for without using them. How do you answer such questions once, and not every week?',
    idea: 'Save the <b>question</b>, not the answer. A workbook keeps the queries and asks them again each time somebody opens it, and the reader can change the question with a list. SOC optimization does the same for Sentinel itself: every day it asks what you collect, what you use, and what is missing. Both only <b>show</b>. A person still has to look, and to decide.',
    know: ['Choose between a workbook, a rule, and a query', 'Build a tile that follows the choice of the reader', 'Explain why a tile is empty, or does not change', 'Decide whether to follow a recommendation, and say why'],
  },
  askMonday: {
    q: 'On Monday at 09:00 you save a workbook with the number of failed sign-ins in the <b>last 24 hours</b>. The manager opens it on Friday. Which numbers do they see?',
    o: [
      ['Those from Monday, because you saved it then', false, 'What exactly did you save? Look at the note under the figure: are there any numbers in that file?'],
      ['None, because the data of Monday is no longer there', false, 'The logs are still in the workspace. But the workbook does not look for Monday at all. What does "last 24 hours" mean on Friday?'],
      ['Those up to Friday', true, 'You saved the question, and opening the workbook asks it again. That is what you want for a shift overview. If you need the numbers of one moment, as proof or for a meeting, save the page as a PDF.'],
    ],
  },
  askQuotes: {
    q: 'A tile has the line <code>| where UserPrincipalName == {User}</code>, <b>without quotes</b>. The reader chooses Priya Nair. What happens?',
    o: [
      ['The query fails', true, 'The workbook only swaps text. It makes the line <code>== priya.nair@contoso.com</code>, and in KQL, text without quotes is not a value. Write <code>"{User}"</code>. When a tile fails, imagine the finished line, with the value in its place, and read that.'],
      ['It works, because the workbook knows that a name is text', false, 'The workbook knows nothing about KQL. It puts the value into the line, and no more. Write down the line that comes out. Is it correct KQL?'],
      ['The tile shows all users', false, 'That would need a condition that lets everybody through. Here there is only one. How does it read after the value is filled in?'],
    ],
  },
  exampleTile: {
    title: 'From a question to a tile', q: 'A new mail filter was switched on. The manager asks: "<b>Does it help?</b>" This case is made up.',
    rows: [
      ['The question: does it help?', 'A table with all blocked messages contains everything, so it seems the safest choice. But nobody sees a change in 4,000 rows, and the question is about change.', 'Count the messages for each day, and draw a line over time.'],
      ['Tomorrow, others will ask for a week, or a month', 'Three tiles would do it. But then every correction must be made three times.', 'Make one tile, and let the reader choose the time with a <b>parameter</b>.'],
      ['The line falls from Saturday on', 'It helps! Or does it? People get less mail on a weekend anyway. A picture shows <b>that</b> something changed, not why.', 'Compare the same weekdays of two weeks, and write that next to the chart.'],
    ],
    end: 'first name the question, then choose the picture that answers it, let the reader change what will vary, and ask what else could explain the result.',
  },
  askWall: {
    q: 'A tile reads the <b>data lake</b>. The team puts this workbook on a wall screen and sets auto refresh to 5 minutes, day and night. What is the problem?',
    o: [
      ['The lake is too slow for a chart', false, 'It is slower, but the chart does appear. What happens again every 5 minutes, and is it free on the lake?'],
      ['Each refresh is a paid search', true, 'Each refresh runs the query again, 288 times a day, and on the lake you pay for the data that each run reads. In the analytics tier, searches are included. For a wall screen, let the tile read a small table of totals, for example from a summary rule.'],
      ['The numbers on the screen never change', false, 'Auto refresh runs the queries again, so they do change. That is also where the problem comes from. What does one run on the lake cost?'],
      ['The workbook can no longer raise alerts', false, 'It never could. A workbook only shows. Look at the other side of this: what does each refresh do in the background?'],
    ],
  },
  askCover: {
    q: 'In one afternoon, the team turns on 30 recommended rules. Coverage for ransomware rises <b>from Low to High</b>. What do you know now?',
    o: [
      ['Ransomware would now be found', false, 'That is what everybody hopes. But coverage counts only one thing. Does it look at whether the tables behind the rules hold any data?'],
      ['There was an attack that nobody saw', false, 'The score says nothing about past attacks. What did the team change that afternoon, and what does the score count?'],
      ['The rules work, or the score would not rise', false, 'A rule that is on raises the score, even if its table is empty. So what is still to be checked?'],
      ['Only that the rules are turned on', true, 'Coverage is the share of recommended rules that are on. A rule can be on and read an empty table. So the score shows where you have <b>no</b> detection. Whether you have a good one, you must test: does the data arrive, and does the rule react?'],
    ],
  },
  exampleCard: {
    title: 'A card with good advice for somebody else', q: 'SOC optimization shows a card of the type <b>Similar organizations</b>: others like you collect the audit log of Google Cloud. This case is made up.',
    rows: [
      ['Suggested step: connect the source', 'What is missing here: a rule, data, or a reason? Data is missing, so the answer seems to be "connect it".', 'Do not connect yet. Ask what would write this log.'],
      ['Contoso Freight has nothing in Google Cloud', 'Then the table would stay empty. The page compares you with others. It cannot know <b>why</b> you are different.', 'Leave the source out.'],
      ['The card stays in the list', 'Dismiss fixes nothing, and that is why it is usually wrong. But here nothing is broken.', 'Dismiss it, and write down the reason for the next person who wonders.'],
    ],
    end: 'say what is missing, then ask what you know that the page cannot know. Only then follow the advice, change it, or dismiss it.',
  },
  recall: { id: '12c', items: [
    ['Why does a saved workbook always show current data?', 'It holds only the queries. The logs stay in the workspace, and every opening asks again.'],
    ['The reader chooses a user, and one tile does not change. Where do you look?', 'In the query of that tile. A parameter is only text that is put in. If its name is not in the query, the tile knows nothing about the choice.'],
    ['Why is a workbook with auto refresh no replacement for a rule?', 'It tells only somebody who is looking at it, and refreshing stops when it is closed. A rule runs day and night and raises an alert.'],
    ['Coverage of an attack is High. Why is that no proof?', 'It counts recommended rules that are on. It does not check whether they get data or find anything.'],
    ['A card says that nobody uses a table and suggests stopping it. What do you ask first?', 'Why the table is there. The page sees how a table is used, but not that a law or another team needs it.'],
  ] },
  tools: {
    title: 'A workbook, or something else?', layout: 'chips',
    cmp: { cols: ['Answers', 'Runs', 'Tells you by itself'], rows: [
      ['How are things going? What changed?', 'When someone opens it', 'No'],
      ['Did this bad thing just happen?', 'On a schedule, day and night', 'Yes, with an alert'],
      ['One question, now', 'When you select Run', 'No'],
      ['What are the totals of a huge log?', 'On a schedule. It saves small tables', 'No. A workbook can read them'],
      ['Anything that needs Python or machine learning', 'When you run it, or as a job', 'No'],
    ] },
    items: [
      { k: 'Workbook', color: C.see, text: 'A page with charts, tables, and text. Each tile runs a KQL query when the page opens. Use it at the start of a shift, in an investigation, or for a report.' },
      { k: 'Analytics rule', color: C.risk, text: 'Raises alerts and incidents. If the question contains "tell us when", this is the answer, never a workbook.' },
      { k: 'Hunting query', color: C.act, text: 'You write it in advanced hunting. If you ask the same thing every week, turn it into a workbook tile.' },
      { k: 'Summary rule', color: C.cost, text: 'Keeps a workbook fast: the tile reads a few totals and not a billion rows.' },
      { k: 'Notebook', color: C.ai, text: 'For work that KQL cannot do. Lesson 3.2b covers notebooks.' },
    ],
  },
  flow: {
    title: 'What happens when someone chooses "Last 3 days"', rows: [
      ['Choose', 'The reader changes the TimeRange list', 'A <b>parameter</b> is a named value that the reader can set, such as a time range or a user.', C.see],
      ['Fill in', 'The workbook puts the value into the text of each query', '<code>where TimeGenerated {TimeRange}</code> becomes <code>where TimeGenerated > ago(3d)</code>.', C.ai],
      ['Run', 'Each tile sends its own query to the workspace', 'Only tiles whose query <b>contains</b> the parameter change. The others stay as they were.', C.act],
      ['Draw', 'The answer comes back as rows, and the tile draws them', 'As a table, bars, a line over time, or a single number.', C.cost],
    ],
    end: 'The workbook saves only its own recipe, as a JSON file. The logs stay in the workspace, so an old workbook always shows current data.',
  },
  wb: { title: 'A working workbook: sign-ins at Contoso Freight', end: 'In the portal, the query box, the visualization list, and the parameters are in edit mode, behind the <b>Edit</b> button. Readers see only the tiles and the lists.' },
  make: {
    title: 'Set up a query tile', fields: [
      { k: 'src', t: 'Data source', o: [['logs', 'Logs'], ['lake', 'Sentinel data lake'], ['text', 'Text']] },
      { k: 'time', t: 'Time', help: 'What the tile looks at', o: [['param', 'The TimeRange parameter'], ['ago', 'ago(420d) in the query'], ['fixed', 'A start and an end date in the query']] },
      { k: 'vis', t: 'Visualization', o: [['line', 'Time chart'], ['bar', 'Bar chart'], ['grid', 'Table'], ['query', 'Set by query']] },
    ],
    tasks: [
      { id: '12c-f1', t: 'Shift overview', q: 'The night shift wants to see <b>how the number of failed sign-ins rises and falls</b>. They choose the period themselves, up to the last week. <code>SigninLogs</code> is in the analytics tier.', want: { src: 'logs', time: 'param', vis: 'line' }, why: { src: 'The table is in the analytics tier, which the Logs source reads. Each run on the lake would cost money.', time: 'The shift wants to choose the period, so it must be a parameter.', vis: 'Rises and falls over time are easiest to see as a time chart.' }, note: 'Logs, a parameter, and a time chart: the standard tile.' },
      { id: '12c-f2', t: '14 months', q: 'An auditor asks for one tile with the <b>number of AWS sign-in events per month over the last 14 months</b>, as a line. The table is in the data lake only.', want: { src: 'lake', time: 'fixed', vis: 'line' }, why: { src: 'The table is only in the data lake. The Logs source reads the analytics tier.', time: 'For the lake, relative times such as ago() work only up to 90 days. For 14 months, write the two dates.', vis: 'The lake source does not support Set by query. Choose the time chart yourself.' }, note: 'Each time someone opens this tile, you pay for the data it reads. Filter early, and return monthly totals.' },
      { id: '12c-f3', t: 'Who to call', q: 'The help desk needs the <b>names and last sign-in</b> of accounts that are locked now, for the period they choose. They will call each person.', want: { src: 'logs', time: 'param', vis: 'grid' }, why: { src: 'This is recent data from the analytics tier.', time: 'They choose the period themselves.', vis: 'They need to read names one by one. A chart cannot show that.' }, note: 'A list to work through is a table. Charts are for patterns.' },
    ],
  },
  types: {
    title: 'Kinds of recommendations', layout: 'chips',
    cmp: { cols: ['What it noticed', 'What you do'], rows: [
      ['You pay for a table that no rule used in 30 days', 'Turn on rules for it, move it to a cheaper plan, or stop it'],
      ['A column nobody reads fills your sign-in tables', 'Stop collecting that column'],
      ['An attack you could not detect well', 'Turn on rules, connect data, or both'],
      ['A gap that could cost the business money or trouble', 'The same as for threats'],
      ['Rules without an attack technique', 'Accept the suggested labels'],
      ['Companies like yours collect a log that you do not', 'Connect that source'],
      ['You pay for a Defender table twice', 'Move your content to the Defender data, then stop the copy'],
    ] },
    items: [
      { k: 'Data value', color: C.cost, text: 'Looks only at tables you pay for that received data in the last 30 days. It leaves a table alone if user behavior analytics (UEBA) or threat intelligence matching uses it.' },
      { k: 'Unused columns (preview)', color: C.cost, text: 'So far this is about <code>ConditionalAccessPolicies</code> in two sign-in tables.' },
      { k: 'Threat-based coverage', color: C.risk, text: 'For each kind of attack, such as ransomware, Microsoft has a list of recommended rules. Coverage is the share of them that you turned on.' },
      { k: 'Risk-based (preview)', color: C.risk, text: 'Sorted by what is at stake: operations, money, reputation, compliance, or law.' },
      { k: 'AI tagging (preview)', color: C.ai, text: 'Suggests a tactic and technique of the MITRE ATT&CK list for rules that have none. Accept it for one rule, for all, or for none.' },
      { k: 'Similar organizations', color: C.see, text: 'Not every workspace gets these. <code>Syslog</code>, <code>CommonSecurityLog</code>, custom tables, and custom connectors are never suggested.' },
      { k: 'Lower Defender data costs', color: C.cost, text: 'For customers whose license includes 90 days of Defender data. See lesson 1.2b.' },
    ],
  },
  cards: {
    title: 'Settle the recommendations', cards: [
      { id: '12c-s1', t: 'Flow logs', type: 'Data value', name: 'Low use of the table AWSVPCFlow', facts: [['Rules, 30 days', 'None'], ['Other use', 'Hunting queries, every week'], ['Size', 'One of your biggest tables']], a: 1, o: [['Stop collecting it', 'Hunters use it every week. They would lose their data.'], ['Move it to a cheaper plan', 'Hunters can still search it, and no rule needs the fast tier. Turning on rule templates for it would be the other good answer.'], ['Connect a second source like it', 'More data does not help when you do not use what you have.'], ['Dismiss the card', 'That hides the card. You go on paying.']] },
      { id: '12c-s2', t: 'Ransomware', type: 'Threat-based coverage', name: 'Human-operated ransomware: coverage Low', facts: [['Recommended rules', '22% turned on'], ['Needed data', 'All connected'], ['Missing', 'Rules, for tables you already have']], a: 0, o: [['Turn on the suggested rule templates', 'The data is there, and nothing looks at it. The card links to the right templates in the Content hub.'], ['Connect more data sources', 'All the needed data is connected already.'], ['Raise the retention of the tables', 'Older data does not raise coverage. Rules do.'], ['Build a workbook about ransomware', 'A workbook shows, but it does not detect. It does not count for coverage.']] },
      { id: '12c-s3', t: 'Fraud', type: 'Threat-based coverage', name: 'Business email fraud: rules without data', facts: [['Recommended rules', 'Turned on'], ['Missing', 'The table OfficeActivity is empty'], ['Result', 'These rules never find anything']], a: 2, o: [['Turn on more rule templates', 'More rules would wait for the same missing data.'], ['Run the rules more often', 'An empty table stays empty.'], ['Connect the Microsoft 365 source', 'The rules are ready, and the data is missing. This one is also free of charge in Sentinel.'], ['Mark it as completed', 'Nothing was fixed. Coverage on paper stops no attack.']] },
      { id: '12c-s4', t: 'Unused', type: 'Data value', name: 'The table PrinterEvents_CL was not used', facts: [['Any use, 30 days', 'None'], ['Rule templates', 'None for this table'], ['Legal team', 'Must be kept 3 years']], a: 3, o: [['Stop collecting it', 'Usually right for a table nobody uses. Here the law asks for it, and the page cannot know that.'], ['Turn on rule templates', 'There are none for this table.'], ['Move it to another subscription', 'The cost moves along with it.'], ['Keep it, in long-term storage', 'Cheap storage meets the duty to keep it. Always ask why a table is there before you stop it.']] },
      { id: '12c-s5', t: 'Paid twice', type: 'Lower Defender data costs', name: 'DeviceProcessEvents: completed, but the bill is the same', facts: [['Rules and workbooks', 'Now read the Defender data'], ['Status of the card', 'Completed'], ['Copy to Sentinel', 'Still running']], a: 1, o: [['Wait 24 hours for the page to update', 'The page is recalculated every day, but that changes no bill.'], ['Stop streaming the table to Log Analytics', 'The status is only a note. The cost ends when the copy ends, on the Retention tab of the table.'], ['Reactivate the card', 'That only puts the note back on the list.'], ['Delete the rules that used the table', 'They read the Defender data now, and you need them.']] },
      { id: '12c-s6', t: 'Performance', type: 'Data value', name: 'The table Perf is used only by Azure Monitor', facts: [['Security use', 'None'], ['Other use', 'The server team watches memory and disks'], ['Workspace', 'The Sentinel workspace']], a: 0, o: [['Move it to a workspace without Sentinel', 'In a Sentinel workspace you pay the Sentinel price for every table. These logs are not about security.'], ['Stop collecting it', 'The server team needs it.'], ['Turn on rule templates', 'Memory and disk numbers have little value for detection.'], ['Move it to the data lake', 'The server team needs quick answers, and it would still be in the security workspace.']] },
      { id: '12c-s7', t: 'No labels', type: 'AI MITRE ATT&CK tagging (preview)', name: '18 rules have no tactic or technique', facts: [['Effect', 'They are missing from your coverage map'], ['The rules', 'Work, and raise alerts'], ['Suggestion', 'A label for each rule']], a: 2, o: [['Delete the rules and use templates', 'They work. Only their label is missing.'], ['Connect more data sources', 'Data has nothing to do with labels.'], ['Review the labels, then apply them', 'You can accept them for one rule, for all, or for none. A person should check what the AI suggests.'], ['Dismiss, because the rules work', 'You would not see on the map what you cover, and might build the same rule twice.']] },
    ],
    end: 'The companies, tables, and numbers are examples. The kinds of cards, and what helps, come from Microsoft\'s documentation.',
  },
  cover: { items: [['High', 'Over 75% of the recommended rules are on'], ['Medium', '30% to 74%'], ['Low', '0% to 29%']] },
};
const T = ['', 'What happens', 'Good to know'], K = ['', 'How it saves', 'Remember'];
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`, head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;

export default {
  id: '1-2c', minutes: 50, widgets: { workbook: lazy('workbook'), soccards: lazy('soccards') },
  summary: 'Build a dashboard from live queries that a whole team can steer. Then read what Sentinel recommends, and decide which advice to follow.',
  sections: [
    { id: 'what', title: 'What a workbook is for', covers: [0], html: `
<p class="lede">A <b>workbook</b> is an interactive page of charts and tables. Behind each one is a query in Kusto Query Language (KQL). It works only while <b>somebody looks at it</b>.</p>
<p>So ask first: who starts it, a person or a clock? If something must be noticed while nobody is looking, you need a rule, never a workbook.</p>
<div data-w="explorer" data-d="tools"></div>
<h3>How a tile gets its numbers</h3>
<div data-w="steps" data-d="flow"></div>
<div data-w="ask" data-d="askMonday"></div>` },
    { id: 'build', title: 'Build one that works', covers: [0], html: `
<p class="lede">A parameter is only <b>text that is put into the query</b>. If you can imagine the finished line, you can repair almost any tile.</p>
<div data-w="ask" data-d="askQuotes"></div>
<div data-w="worked" data-d="exampleTile"></div>
<p>Now work with a real one. It has two parameters and four tiles. The first two tiles are linked correctly, so you can copy from them.</p>
<div data-w="workbook" data-d="wb"></div>
<details class="deep"><summary>The two parameter lines, explained</summary><div><ul class="dense">
<li><code>| where TimeGenerated {TimeRange}</code>: a time range turns into a whole test, such as <code>&gt; ago(1d)</code>. That is why there is no <code>&gt;</code> in front of it.</li>
<li><code>| where "{User}" == "All" or UserPrincipalName == "{User}"</code>: a list turns into plain text, so it needs quotes. The first half lets every row through when the reader chooses All.</li>
<li>Names of parameters are case-sensitive. <code>{timerange}</code> is not <code>{TimeRange}</code>.</li>
<li>You can also leave the time out of the query and choose <b>TimeRange</b> in the Time Range list of the tile.</li></ul></div></details>` },
    { id: 'make', title: 'Make, save, and share it', covers: [0], html: `
<p class="lede">You seldom start from nothing. Templates come from the Content hub, the store for ready-made Sentinel content. A template brings the <b>questions, not the data</b>. If its tiles stay empty, a source is usually not connected.</p>
<p>Old logs often sit in the data lake, the cheap long-term storage. A tile that reads the lake differs in three ways. Every run costs money, relative times such as <code>ago()</code> reach back only 90 days, and you must choose the visualization yourself.</p>
<div data-w="form" data-d="make"></div>
<div class="scroll"><table class="t stk">${head(['You do this', ...T.slice(1)])}<tbody>
${row(T, 'Save a template', 'Makes your own copy, as a resource in Azure', 'First check its <b>Required data types</b>. You cannot delete the template, only your copy')}
${row(T, 'Edit, then Done editing', 'Changes your copy', 'Save as makes a second copy')}
${row(T, 'Turn on auto refresh', 'Runs all queries again every 5 minutes to 1 day', 'Off by default. It turns off again when you close the workbook')}
${row(T, 'Print, or save as PDF', 'Works only in the Azure portal', 'Use <b>Open in Azure</b> in the Defender portal')}
${row(T, 'Delete', 'Removes your copy for good', 'This cannot be undone')}
${row(T, 'Read the data lake', 'Choose <b>Sentinel data lake</b> as data source', 'Beyond 90 days, write exact dates. The visualization <b>Set by query</b> does not work')}
</tbody></table></div>
<p><b>Who may:</b> to open workbooks, <b>Workbook Reader</b>. To create or delete them, <b>Microsoft Sentinel Contributor</b>, or a smaller Sentinel role together with <b>Workbook Contributor</b>.</p>
<div data-w="ask" data-d="askWall"></div>
<details class="deep"><summary>Where to find it, and good templates</summary><div><ul class="dense">
<li>In the Defender portal: <b>Microsoft Sentinel &gt; Threat management &gt; Workbooks</b>. With the Integrated Security Operations Center: <b>Dashboards &amp; Reports &gt; Workbooks</b>.</li>
<li>From a template: <b>Templates</b>, choose one, check <b>Required data types</b>, then <b>Save</b> and <b>View saved workbook</b>.</li>
<li>New: <b>Add workbook &gt; Edit</b>, then add queries, text, and parameters. For a query, choose <b>Logs</b> as data source and <b>Log Analytics</b> as resource type.</li>
<li>Microsoft recommends that queries read a common format called the Advanced Security Information Model (ASIM). The workbook then works with the logs of any vendor.</li>
<li>Good ones to start with: Microsoft Entra sign-ins, Microsoft Entra audit logs, and Data collection health monitoring.</li></ul></div></details>` },
    { id: 'soc', title: 'SOC optimization: the advice page', covers: [1], html: `
<p class="lede">A SOC is a security operations center, the team that watches for attacks. <b>SOC optimization</b> compares three lists: what you <b>collect</b>, what your rules <b>use</b>, and what attacks <b>need</b>.</p>
<p>A card appears where two lists do not match. Collected but not used costs money. Needed but not used, or not collected, leaves a gap.</p>
<div data-w="explorer" data-d="types"></div>
<h3>Coverage: how much is turned on</h3>
<div data-w="keyfacts" data-d="cover"></div>
<div data-w="ask" data-d="askCover"></div>` },
    { id: 'cards', title: 'Read the cards and decide', covers: [1], html: `
<p class="lede">Each recommendation is a card. Ask: what is missing, the <b>rule</b>, the <b>data</b>, or the <b>reason to keep it</b>?</p>
<div data-w="worked" data-d="exampleCard"></div>
<p>Now settle seven cards yourself.</p>
<div data-w="soccards" data-d="cards"></div>
<h3>Working with the page</h3>
<ul class="dense">
<li>Select <b>SOC optimization</b> in the Defender portal, then <b>View details</b> on a card. At the bottom is a link to the place where you can act, such as the Content hub or <b>Change plan</b>.</li>
<li>Recommendations are calculated every 24 hours. A card you reactivate can take up to an hour.</li>
<li>Status: Active, In progress, Completed, or Dismissed. Most cards complete themselves when your environment changes. <b>Lower Defender data costs never does</b>: set it yourself.</li>
<li>Dismiss removes a card from the list. It fixes nothing.</li></ul>` },
    { id: 'cost', title: 'More ways to spend less', covers: [1], html: `
<p class="lede">The bill follows the amount of data that arrives. So there are three ways to save: <b>send less</b>, pay less <b>for each gigabyte</b>, or store it <b>somewhere cheaper</b>.</p>
<div class="scroll"><table class="t stk">${head(['Method', ...K.slice(1)])}<tbody>
${row(K, 'Commitment tier', 'A lower price if you promise an amount, from 100 GB a day (a 50 GB tier is in preview)', 'Data above the amount gets the same lower price. Raise it any time. Lower it only after 31 days')}
${row(K, 'Dedicated cluster', 'Workspaces in one region share a commitment tier', 'Together they need 100 GB a day')}
${row(K, 'Pre-purchase plan', 'You buy units in advance, at a discount', 'Use them within 1 year')}
${row(K, 'Separate workspace', 'Logs that are not about security do not pay the Sentinel price', 'Move performance logs out')}
${row(K, 'Data lake', 'Bulk logs at a low price', 'Rules cannot read them there')}
${row(K, 'Filter at the source', 'Unwanted Windows events are never sent', 'Lesson 1.3b builds such a filter')}
${row(K, 'Defender for Servers Plan 2', '500 MB a day for each server is free, for security tables such as <code>SecurityEvent</code>', 'The amounts of all servers are added together')}
</tbody></table></div>
<div class="callout note"><b>Free to bring in</b> <code>AzureActivity</code>, <code>OfficeActivity</code>, <code>SentinelHealth</code>, and alerts and incidents from Defender. Raw Defender and Entra ID logs are <b>not</b> free.</div>
<p>One gap the page does not close for you: the Tables page shows that a source went quiet, but it cannot alert anybody. For that, write a scheduled rule on <code>SentinelHealth</code>.</p>` },
  ],
  data,
  traps: [
    'A workbook never raises an alert. For that, use an analytics rule.',
    'A tile follows a parameter only if its query contains that parameter.',
    'Printing and saving as PDF exist only in the Azure portal.',
    'On the data lake, ago() reaches back only 90 days. Use exact dates for more.',
    'An empty workbook usually means missing data, not a broken query.',
    'Rules on but no data: connect the source. Data there but no rules: turn on templates.',
    'Completing a card about Defender data costs saves nothing until you stop the copy.',
    'Coverage is the share of recommended rules that are on. It does not measure quality.',
  ],
  cards: [
    ['What is a workbook?', 'An interactive page of charts, tables, and text, built from KQL queries.'],
    ['What is a parameter in a workbook?', 'A value the reader chooses, such as a time range, that is put into the queries.'],
    ['How do you use the parameter TimeRange in a query?', '| where TimeGenerated {TimeRange}'],
    ['What does {TimeRange} turn into for the last 24 hours?', '> ago(1d)'],
    ['A tile ignores the User list. Why?', 'Its query does not contain the parameter.'],
    ['Where do workbook templates come from?', 'From the Content hub, inside a solution or on their own.'],
    ['What is stored when you save a workbook?', 'Its JSON definition, as an Azure resource. No log data.'],
    ['How often can a workbook refresh by itself?', 'Every 5 minutes to once a day. It is off by default.'],
    ['Where can you save a workbook as a PDF?', 'Only in the Azure portal.'],
    ['Smallest access to create workbooks?', 'A Sentinel role such as Reader, plus Workbook Contributor.'],
    ['How often are SOC optimization recommendations calculated?', 'Every 24 hours.'],
    ['What are the coverage levels?', 'High is over 75%, Medium is 30 to 74%, Low is 0 to 29%.'],
    ['Which tables does a data value recommendation look at?', 'Tables you pay for that received data in the last 30 days.'],
    ['Rules are on, but coverage has no data. What do you do?', 'Connect the missing data source.'],
    ['The data is there, but no rule uses it. What do you do?', 'Turn on the suggested rule templates, or move the table to a cheaper plan.'],
    ['Which recommendation never completes by itself?', 'Lower Defender data costs.'],
    ['What does Dismiss do?', 'It hides the recommendation. Nothing is fixed.'],
    ['Where do commitment tiers start?', 'At 100 GB a day. A tier of 50 GB is in preview.'],
    ['When can you lower a commitment tier?', 'After 31 days. You can raise it any time.'],
    ['Name two sources that are free to bring into Sentinel.', 'Azure activity (AzureActivity) and Microsoft 365 activity (OfficeActivity).'],
  ],
  quiz: [
    { q: 'The team wants to be told within minutes when an emergency account signs in. A colleague suggests a workbook with auto refresh. What do you answer?', o: ['Good, with the shortest refresh interval of 5 minutes', 'Use an analytics rule: a workbook never alerts', 'Good, if someone adds a User parameter', 'Use a notebook, because it can run as a job'], a: 1, why: 'A workbook informs only a person who is looking at it. Auto refresh also stops when the workbook is closed.' },
    { q: 'A workbook has a TimeRange parameter. This tile always shows all data in the table. What is wrong?', x: 'SigninLogs\n| where ResultType != "0"\n| summarize count() by IPAddress', o: ['The summarize must come first', 'The query does not use the parameter', 'The table does not support parameters', 'The parameter must be named Time'], a: 1, why: 'A parameter works only where it is written or chosen. Add | where TimeGenerated {TimeRange}, or choose TimeRange in the time list of the tile.' },
    { q: 'Which line uses a time range parameter named TimeRange correctly?', o: ['| where TimeGenerated > ago({TimeRange})', '| where TimeGenerated == "{TimeRange}"', '| where TimeGenerated > {TimeRange}', '| where TimeGenerated {TimeRange}'], a: 3, why: 'The parameter turns into a whole test, such as > ago(1d). With another > or ago() in front of it, the query has an error.' },
    { q: 'Contoso works in the Defender portal. A manager needs a workbook as a PDF for a meeting. What do you do?', o: ['Export the JSON of the workbook', 'Take the PDF from the Content hub', 'Open it in Azure, and save it as a PDF there', 'Give the manager Workbook Contributor'], a: 2, why: 'Printing and saving as PDF exist only in the Azure portal. The JSON is the recipe of the workbook, without data.' },
    { q: 'You save a workbook from a firewall template. Every tile is empty, and the queries show no errors. What do you check first?', o: ['Whether the required data is arriving', 'Whether auto refresh is turned on', 'Whether you have Microsoft Sentinel Contributor', 'Whether the template has a newer version'], a: 0, why: 'A query without errors and without rows means that there is no data. The template lists its required data types.' },
    { q: 'A workbook tile must show 14 months of a table that is only in the data lake. Which two choices are needed? (Choose two.)', o: ['Data source: Logs', 'Data source: Sentinel data lake', 'A filter with ago(420d)', 'A filter with exact start and end dates', 'Visualization: Set by query'], a: [1, 3], why: 'On the lake, relative times reach back only 90 days, and Set by query is not supported. Logs reads the analytics tier.' },
    { q: 'An analyst has Microsoft Sentinel Reader and must create workbooks, but must not change analytics rules. What do you add?', o: ['Workbook Reader', 'Microsoft Sentinel Contributor', 'Microsoft Sentinel Responder', 'Workbook Contributor'], a: 3, why: 'Together with a Sentinel role, Workbook Contributor is enough. Sentinel Contributor would open the rules too.' },
    { q: 'SOC optimization shows ransomware coverage as Low. All needed data sources are connected. What raises the coverage?', o: ['Turning on the recommended rules', 'Connecting another endpoint source', 'Raising analytics retention to one year', 'Dismissing the recommendation'], a: 0, why: 'Coverage is the share of recommended rules that are on. The data is there, so only rules are missing. Dismiss just hides the card.' },
    { q: 'A recommendation says that a large table was used by hunting queries, but by no rule, in the last 30 days. What is the best way to cut its cost?', o: ['Stop collecting the table', 'Move the table to a cheaper plan', 'Delete the hunting queries', 'Move the table to another region'], a: 1, why: 'Hunters still need it, so do not stop it. No rule needs the fast tier, so a cheaper plan fits. Turning on rules would raise its value instead.' },
    { q: 'You complete a "Lower Defender data costs" recommendation. A month later the bill is the same. Why?', o: ['Savings start after 90 days', 'The recommendation needs a second approval', 'The table is still copied to Sentinel', 'The status must be set to Dismissed'], a: 2, why: 'The status is only a note. The cost ends when you stop streaming the table to Log Analytics.' },
    { q: 'Which share of recommended rules gives Medium coverage?', o: ['10%', '25%', '60%', '80%'], a: 2, why: 'Medium is 30% to 74%. Below that is Low, and over 75% is High.' },
    { q: 'Contoso brings in a steady 140 GB a day and pays by the gigabyte. Growth is uncertain. Which step saves money with little risk?', o: ['A commitment tier of 200 GB a day', 'A commitment tier of 100 GB a day', 'A second workspace for half of the data', 'A daily limit of 100 GB'], a: 1, why: 'The 40 GB above the commitment get the same discounted rate. With 200 GB you would pay for data you do not have, and a daily limit loses logs.' },
    { q: 'A table in the Sentinel workspace holds only performance counters for the server team. What does SOC optimization suggest?', o: ['Move it to a workspace without Sentinel', 'Stop collecting it in all workspaces', 'Turn on behavior analytics for the table', 'Create a workbook for it'], a: 0, why: 'In a Sentinel workspace every table pays the Sentinel price. The team still needs the data, so move it and do not stop it.' },
    { q: 'A recommendation says that a table was not used at all in 30 days and suggests stopping it. What should you do before that?', o: ['Wait for the next daily calculation', 'Raise its retention to 2 years', 'Turn on every rule template for it', 'Ask whether it is kept for compliance'], a: 3, why: 'The page sees how a table is used, not why it exists. If a law asks for it, move it to cheap storage and do not stop it.' },
  ],
};
