// Lesson 3.2b: hunting with notebooks, and the Microsoft Sentinel MCP server.
// The notebook's outputs are worked out from the practice data by fig-3-2b.js. Tool names follow Microsoft Learn (December 2026).
import { notebook, askmcp, STEADY } from './fig-3-2b.js';
const C = { cut: '#3451d1', shape: '#0e9f8e', group: '#8e4ec6', order: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', off: '#5b6475' };

const data = {
  start: {
    problem: 'A program may be calling an attacker\'s server at steady times, among thousands of connections. A colleague says: "Just ask the AI assistant." Which way do you choose, and how do you know if the answer is true?',
    idea: 'An answer is only as good as <b>the steps behind it</b>. The more a tool does on its own, the more you must <b>look at what it did</b>:',
    points: ['<b>A query</b> is one step that you write.', '<b>A notebook</b> is many steps that you write, with each result in view.', '<b>An assistant</b> writes the steps for you.'],
    know: ['Say when a query is enough and when a notebook is worth the wait', 'Follow a hunting notebook and explain its result', 'Choose machines and storage for a notebook, and explain the choice', 'Predict what an AI assistant can and cannot see', 'Check an answer from an assistant before you pass it on'],
  },
  askPip: {
    q: 'A notebook works in Azure Machine Learning. A colleague copies it into a data lake notebook, and it stops at the first line, <code>pip install</code>. Why?',
    o: [
      ['The colleague needs a stronger role', false, 'A role decides which data you may read and what you may save. Is installing a package about data?'],
      ['Data lake notebooks do not run Python', false, 'They do: PySpark is Python. The language is the same in both. What about the machine it runs on?'],
      ['The machines are not the colleague\'s own', true, 'In Azure Machine Learning, the machine is yours. Microsoft runs those at the data lake, with a fixed set of libraries. First ask which packages the work needs.'],
      ['The pool is too small for the package', false, 'A larger pool has more power. It has the same libraries. Who decides what is installed there?'],
    ],
  },
  askRandom: {
    q: 'A smarter attacker lets the program wait <b>a random time, from 5 to 25 minutes</b>, between two connections. The spread rises from 0 to about 350 seconds. Would the laptop still stand out in this table?',
    o: [
      ['No, because the gaps are not equal anymore', false, 'That would be true for a search for exactly 0. This notebook sorts instead. Compare 350 with the spread in the second row.'],
      ['Yes, because the average stays about the same', false, 'The average may stay at 15 minutes, but the list is not sorted by it. Two pairs can share an average and differ in rhythm. Which column shows it?'],
      ['Yes, because the other pairs vary far more', true, 'The others are above 74,000 seconds. Sorting finds what a fixed limit would miss. In a large company, harmless programs are steady too, so also check the bad addresses.'],
    ],
  },
  example: {
    title: 'Check an answer of the assistant', q: 'This case is made up. You asked the assistant: "Did anybody try to break into Ana\'s account <b>in the last month</b>?" It answers: "No, there were no failed sign-ins."',
    rows: [
      ['A clear, friendly "No".', ['It is tempting to pass it on. But "nothing found" has two possible reasons, and the sentence does not tell you which:', 'Nothing is there', 'The search <b>looked in the wrong place</b>'], 'Open the tool call and read the query.'],
      ['The query has <code>TimeGenerated &gt; ago(7d)</code>.', 'You asked about a month, and it looked at a week. It is correct KQL, so no error came, and the assistant noticed nothing.', 'Ask again with exact dates: "from November 14 to December 14".'],
      ['Now it says: "41 failed sign-ins. The account is under attack."', ['One sentence is a fact, the other is not:', '"41" is a number from the data', '"Under attack" is <b>the assistant\'s opinion</b>. A phone with an old password also fails again and again'], 'Look at the rows: from which address and app, and did a sign-in succeed afterwards?'],
    ],
    end: 'compare the question with the query, then the query with the sentence. Pass on what the rows show, not how sure it sounds.',
  },
  askSees: {
    q: 'You ask the assistant for open incidents about DC-01. It says that there are none. A colleague sees two of them in the portal. What is the most likely reason?',
    o: [
      ['Your own account may not see them', true, 'It signs in <b>as you</b>, so what is hidden from you is hidden from it, without a warning. "None" means "none that this account can see". Compare your roles.'],
      ['The MCP server has no permission of its own yet', false, 'It never gets any. So whose permission does it use when it looks for incidents?'],
      ['The assistant read the data lake, which is slower', false, 'A slow answer would still be an answer. Two people look at the same incidents. What is different between the two?'],
      ['Assistants cannot read incidents', false, 'They can, with the triage collection. The tool ran and brought back an empty list. What could make the list empty for you only?'],
    ],
  },
  askSame: {
    q: 'Two colleagues type <b>the same question</b> and get 26 and 32 attacked accounts. Both have the same role. How is that possible?',
    o: [
      ['One of the numbers was made up by the assistant', false, 'That could happen, but there is a simpler reason. Remember the exercise: both numbers came out of a real query.'],
      ['The logs changed between the two questions', false, 'Possible in a live system, but you just saw both numbers come from the same logs. What was different?'],
      ['One of them asked in a language it reads less well', false, 'It was the same sentence. What does the assistant do between the sentence and the number?'],
      ['The assistant wrote a different query each time', true, '"How many" can become <code>count()</code> or <code>dcount()</code>. If a number must be the same each time, save one tested query as a tool.'],
    ],
  },
  recall: { id: '32b', items: [
    ['When is a notebook worth the wait, although KQL is faster?', ['When the work does one of these:', 'has many steps that build on each other', 'needs machine learning or your own charts', 'covers a very long time']],
    ['Why does a small spread of the gaps point to a program?', 'Spread says how different the gaps are. People connect at uneven times. A program with a timer waits the same time again and again.'],
    ['Why does pip work in one kind of notebook and not in the other?', 'In Azure Machine Learning the machine is yours. The machines at the data lake are run by Microsoft and have a fixed set of libraries.'],
    ['A colleague gets more from the same question to the assistant. Why?', 'The assistant works with the rights of the person who signed in. The colleague\'s account can see more.'],
    ['The assistant says "nothing found". What do you check?', ['Two things:', '<b>The query:</b> did it use the right table, the right time, and the right filter?', '<b>Your account:</b> may it see the data at all?']],
  ] },
  three: {
    title: 'Three ways to ask the same data', layout: 'chips',
    cmp: { cols: ['You write', 'Best for', 'Weak at'], rows: [['A query', 'One clear question, answered in seconds', 'Machine learning, and work in many steps'], ['Python, in small steps', 'A year of data, machine learning, your own charts', 'Quick questions: it needs minutes to start'], ['A sentence', 'Many small lookups, and a first look at an incident', 'Exact, repeatable results: check what it ran']] },
    items: [{ k: 'KQL', color: C.cut, text: 'Start here. Move on only when KQL cannot do it.' }, { k: 'Notebook', color: C.order, text: 'A page that holds notes, code, and results together. The next person can read it and run it again.' }, { k: 'AI assistant with MCP', color: C.group, text: 'The assistant picks tools, runs them, and puts the results into words.' }],
  },
  kinds: {
    title: 'Two kinds of Sentinel notebooks', layout: 'chips',
    cmp: { cols: ['Where you work', 'Reads', 'Add packages?', 'Schedule', 'Main tools'], rows: [['Visual Studio Code, with the Microsoft Sentinel extension', 'Data lake tier', 'No', 'Yes, as a notebook job', 'PySpark, which is Python for many machines at once'], ['Browser, in an Azure Machine Learning workspace. Opened from Investigation & response > Notebooks', 'Analytics tier, through queries', 'Yes, with pip, Python\'s installer', 'Not from Sentinel', 'MSTICPy']] },
    items: [{ k: 'Data lake notebook', color: C.shape, text: 'Runs on a group of machines that Microsoft starts for you. It splits the work, so years of logs are possible. In the code, <code>MicrosoftSentinelProvider</code> reads and saves tables.' }, { k: 'Azure Machine Learning notebook', color: C.cut, text: 'Runs on a machine that you create and pay for. <b>MSTICPy</b> is Microsoft\'s Python library for threat hunting. It can also ask outside services about an address.' }],
  },
  book: {
    title: 'A hunt for steady connections', cells: [
      { md: '<p><b>Question:</b> a program that calls home often does so at a fixed interval. People do not. <b>Which computer connects to one address at steady times?</b></p>' },
      { does: 'Connect to the data lake and read one table from the workspace <code>soc-ws</code>. <code>spark</code> is the session that does the work.', code: 'from sentinel_lake.providers import (\n    MicrosoftSentinelProvider)\nfrom pyspark.sql import Window\nfrom pyspark.sql import functions as F\n\nlake = MicrosoftSentinelProvider(spark)\nlogs = lake.read_table(\n    "CommonSecurityLog",\n    "soc-ws")\nlogs = logs.filter(\n    F.col("DeviceAction") == "accept")\nlogs.count()', q: 'CommonSecurityLog\n| where DeviceAction == "accept"\n| summarize Rows = count()' },
      { does: 'For each pair of computer and address, sort by time and measure the gap to the connection before.', code: 'pair = Window.partitionBy(\n    "SourceIP", "DestinationIP"\n).orderBy("TimeGenerated")\nt = F.unix_timestamp("TimeGenerated")\ngaps = logs.withColumn(\n    "Gap", t - F.lag(t).over(pair))' },
      { does: 'Now one row per pair: the average gap in seconds, and how much the gaps differ. <b>A small spread means steady.</b>', code: 'result = gaps.groupBy(\n    "SourceIP", "DestinationIP"\n).agg(\n    F.count("Gap").alias("Gaps"),\n    F.avg("Gap").alias("Average"),\n    F.stddev("Gap").alias("Spread"))\nresult = result.filter("Gaps >= 5")\nresult = result.orderBy("Spread")\nresult.show(4)', q: STEADY, label: 'Output, rounded' },
      { does: 'Draw the first three pairs. Each mark is one connection, and each line runs <b>from the first to the last connection</b> of that pair.', code: 'keys = ["SourceIP", "DestinationIP"]\ntop = result.limit(3).select(keys)\ntimes = logs.join(top, keys).toPandas()\n# then draw them with matplotlib', dots: true },
      { does: 'Save the result, so that others can query it.', code: 'lake.save_as_table(\n    result, "SteadyConnections_SPRK")', text: 'A new table in the data lake tier.' },
      { md: '<p><b>Result:</b> one laptop connected 20 times, exactly every 900 seconds. The address is also on the list of bad addresses. The third row is the nightly backup, which goes to a known address. <b>Next step:</b> open the device page of the laptop.</p>' },
    ], end: 'You do not need to write Python for the exam. Know what each part does, and why this work suits a notebook.',
  },
  read: {
    title: 'Read the notebook', items: [
      { q: 'What does Spread 0 mean in the first row?', o: ['All gaps are the same length', 'No connection was made', 'The computer sent no data'], a: 0, why: 'The gaps do not differ at all. A person does not work like that, a program does.' },
      { q: 'The backup also runs every night. Why is it not at the top?', o: ['It is not in the log', 'Its gaps are not all the same', 'It uses another port'], a: 1, why: 'The log has no backup on two of the nights, so some gaps are longer.' },
      { q: 'Where does SteadyConnections_SPRK live?', o: ['In the analytics tier', 'In the data lake tier', 'Only in the notebook'], a: 1, why: 'The ending _SPRK is a table in the lake. In the analytics tier it would be _SPRK_CL.' },
      { q: 'An analytics rule must read the result. What do you change?', o: ['Save it to a table in the analytics tier', 'Run the notebook on a larger pool', 'Export the chart'], a: 0, why: 'Analytics rules cannot read the lake tier.' },
    ],
  },
  form: {
    title: 'Set up the work',
    fields: [
      { k: 'k', t: 'Tool', o: [['kql', 'KQL query'], ['lake', 'Data lake notebook'], ['job', 'Data lake notebook job'], ['aml', 'Azure Machine Learning notebook']] },
      { k: 'p', t: 'Machines', o: [['none', 'None to choose'], ['s', 'Small pool'], ['l', 'Large pool'], ['own', 'Your own machine']] },
      { k: 't', t: 'Data', o: [['an', 'Analytics tier'], ['lake', 'Data lake tier']] },
    ],
    tasks: [
      { id: '32b-t1', t: 'Quick', q: 'How many failed sign-ins were there <b>yesterday</b>, by country?', want: { k: 'kql', p: 'none', t: 'an' }, why: { k: 'One question on recent data. A notebook would still be starting.', p: 'A query needs no machine from you.', t: 'Yesterday is in the fast tier.' }, note: 'The simplest tool that answers the question is the right one.' },
      { id: '32b-t2', t: 'First try', q: 'You write <b>new code</b> for sign-ins from last year, and test it step by step on <b>a few rows</b>. Keep the cost low.', want: { k: 'lake', p: 's', t: 'lake' }, why: { k: 'You try it step by step, so work in the notebook itself. The logs are a year old.', p: 'Tests on a few rows need little power.', t: 'Last year is in the long-term tier.' }, note: 'Microsoft names three pools: Small for tests, Medium for joins and training, Large for the heaviest work.' },
      { id: '32b-t3', t: 'Each week', q: 'The code works. Now train a <b>very large</b> model on two years of logs, <b>every Sunday, with nobody at the computer</b>.', want: { k: 'job', p: 'l', t: 'lake' }, why: { k: 'Nobody is there to run the cells. It needs a schedule.', p: 'Two years and a very large model: use the strongest pool.', t: 'Two years of logs are in the lake.' }, note: 'A notebook job may run for 8 hours. Three run at once, and a fourth waits in a queue.' },
      { id: '32b-t4', t: 'Own package', q: 'You need <b>a Python package that is not built in</b>. It asks an outside service about addresses in <b>last week\'s</b> alerts.', want: { k: 'aml', p: 'own', t: 'an' }, why: { k: 'Data lake notebooks do not allow extra packages.', p: 'Here you create the machine yourself.', t: 'Last week is in the fast tier.' }, note: 'MSTICPy has such lookups ready to use.' },
    ],
  },
  connect: {
    title: 'Connect Visual Studio Code to Sentinel', rows: [
      ['Add', 'Ctrl + Shift + P, then MCP: Add Server', 'Choose <b>HTTP</b>. There is nothing to install: Microsoft runs the server.', C.off],
      ['Address', 'Paste the address of one collection', '<code>https://sentinel.microsoft.com/mcp/data-exploration</code>', C.cut],
      ['Name', 'Give it a name', 'And choose: this project only, or all projects.', C.off],
      ['Sign in', 'Select Allow and use your work account', 'You need at least <b>Security Reader</b>. The assistant now works as you.', C.order],
      ['Check', 'Open the chat in Agent mode', '<b>Configure Tools</b> must list the Sentinel tools.', C.shape],
      ['Ask', 'Type a question', 'The assistant calls a tool. The answer comes back through the same connection, and it writes a reply.', C.ok],
    ],
  },
  sets: {
    title: 'Three collections of tools', layout: 'chips',
    cmp: { cols: ['Good for', 'Reads', 'Address ends in'], rows: [['Finding tables, long-term data, a verdict on a user or link', 'Data lake and graph', '/mcp/data-exploration'], ['Incidents, alerts, devices, files, recent hunting', 'Defender', '/mcp/triage'], ['Building an agent for Security Copilot', 'Your description', '/mcp/security-copilot-agent-creation']] },
    items: [{ k: 'Data exploration', color: C.shape, text: '<code>search_tables</code>, <code>query_lake</code>, <code>analyze_user_entity</code>, <code>analyze_url_entity</code> for a link or domain, <code>find_blastradius</code> (preview)' }, { k: 'Triage', color: C.bad, text: '<code>ListIncidents</code>, <code>GetIncidentById</code>, <code>RunAdvancedHuntingQuery</code>, <code>GetDefenderMachine</code>' }, { k: 'Agent creation', color: C.group, text: 'An agent is an assistant with one fixed job, such as writing a report after each incident.' }],
  },
  ask: {
    title: 'Ask the assistant', sets: [['data', 'Data exploration'], ['triage', 'Triage'], ['agent', 'Agent creation']],
    roles: [['reader', 'Security Reader is enough'], ['copilot', 'Also Security Copilot Contributor'], ['graph', 'Also read access to Exposure Management'], ['own', 'What you can already open in Defender']],
    tasks: [
      { id: '32b-m1', q: 'Which tables tell me about failed sign-ins, and who had the most last spring?', set: 'data', role: 'reader', why: { triage: 'Its hunting tool reads the recent tables of Defender. Last spring is in the data lake.', agent: 'It builds agents. It does not answer questions about logs.', role: 'It only reads tables in the lake. No extra role is needed.' }, calls: [['search_tables', 'Finds SigninLogs and its columns'], ['query_lake', 'Runs KQL on last spring']], note: 'It first looked for the right table, then wrote the query. You pay for the data that the query reads.' },
      { id: '32b-m2', q: 'List the open incidents and tell me which one is most urgent.', set: 'triage', role: 'own', why: { data: 'Its tools read tables in the lake. Incidents have a collection of their own.', agent: 'It builds agents. It does not read incidents.', role: 'Triage tools use the permissions you already have. If you cannot see an incident in the portal, the assistant cannot either.' }, calls: [['ListIncidents', 'Gets the incidents that are New or Active'], ['GetIncidentById', 'Reads the alerts of the most severe one']], note: 'The order is a suggestion. You decide what to open first.' },
      { id: '32b-m3', q: 'Was this user taken over in the last five days? Give me a verdict.', set: 'data', role: 'copilot', why: { triage: 'It can list the alerts of a user. The tool that gives a verdict is in another collection.', agent: 'It builds agents. It does not judge a user.', role: 'The verdict uses Security Copilot capacity. The account needs a role for that.' }, calls: [['analyze_user_entity', 'Starts the analysis. It may take minutes'], ['get_entity_analysis', 'Fetches the verdict and the reasons']], note: 'It covers seven days at most, and only users in Entra ID. A user who exists only on your own servers does not work.' },
      { id: '32b-m4', q: 'What could an attacker reach from this laptop?', set: 'data', role: 'graph', why: { triage: 'It can describe the device. Paths come from the graph tools, which are elsewhere.', agent: 'It builds agents. It does not look at your devices.', role: 'The graph comes from Security Exposure Management. The account must be able to read that.' }, calls: [['find_blastradius', 'Follows the paths to critical assets']], note: 'The same graph as in the portal. The graph tools are in preview.' },
      { id: '32b-m5', q: 'Which devices have the file with this fingerprint?', set: 'triage', role: 'own', why: { data: 'Defender keeps this answer ready, and the tool for it is in another collection.', agent: 'It builds agents. It does not look for files.', role: 'Triage tools use the permissions you already have in Defender.' }, calls: [['GetDefenderFileInfo', 'Reads the name, size, and signer of the file'], ['GetDefenderFileRelatedMachines', 'Lists the devices that had it']], note: 'Give it the SHA-1 fingerprint. The second tool does not take SHA-256.' },
    ], end: 'The assistant never gets more rights than the account that signed in.',
  },
  check: {
    title: 'Try it: check the assistant', tasks: [
      { id: '32b-check', t: 'Wrong number', q: 'The assistant says: "The address 198.51.100.77 attacked <b>32 accounts</b>." This is the query it ran. <b>Repair it so that each account counts once.</b>', s: 'SigninLogs\n| where IPAddress == "198.51.100.77"\n| summarize Accounts = count()', a: 'SigninLogs\n| where IPAddress == "198.51.100.77"\n| summarize Accounts = dcount(UserPrincipalName)', hint: '<code>count()</code> counts rows. <code>dcount(UserPrincipalName)</code> counts different accounts.', note: '26 accounts, 32 tries. The sentence sounded right, and the query ran without an error. Only reading the query shows the mistake.' },
    ],
  },
};

const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const LM = ['', 'Notebook job', 'KQL job'];

export default {
  id: '3-2b', minutes: 50, widgets: { notebook, askmcp },
  summary: 'Read a hunting notebook from question to result. Then connect an AI assistant to Microsoft Sentinel, and know which tools it uses and with whose permissions.',
  sections: [
    { id: 'why', title: 'When KQL is not enough', covers: [0], html: `
<p class="lede">A query takes one step, and a notebook takes many:</p>
<ul><li><b>A query</b> is like a pocket calculator: one question in, one result out.</li>
<li><b>A notebook</b> is like a page of written arithmetic: each step builds on the one before, and anybody can check it.</li></ul>
<p>A notebook takes minutes to start, so use it only when the steps are worth the wait.</p>
<div data-w="explorer" data-d="three"></div>
<p>There are two kinds of notebooks. The difference that explains most others is <b>whose machine</b> does the work.</p>
<div data-w="explorer" data-d="kinds"></div>
<div data-w="ask" data-d="askPip"></div>` },
    { id: 'book', title: 'A notebook, cell by cell', covers: [0], html: `
<p class="lede">No single connection looks bad here. The clue is in the rhythm, so the notebook must first work out the gaps, and then compare them.</p>
<ul><li>Read it from top to bottom. A box with code is called a <b>cell</b>.</li>
<li>Each cell does one small thing, and the next one uses its result.</li></ul>
<div data-w="notebook" data-d="book"></div>
<div data-w="pick" data-d="read"></div>
<div data-w="ask" data-d="askRandom"></div>` },
    { id: 'run', title: 'Choose machines and data', covers: [0], html: `
<p class="lede">A data lake notebook runs on a <b>pool</b>, a group of machines. A larger pool is faster and costs more.</p>
<ul><li><b>While you write code,</b> most runs are tests that fail or show a few rows. Nobody needs strong machines for that.</li>
<li><b>When the code works and the data is large,</b> pay for power.</li></ul>
<div data-w="form" data-d="form"></div>
<p>There are three pools: <b>Small</b> for writing and testing, <b>Medium</b> for joins and training, and <b>Large</b> for the heaviest work.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Limit</th><th>Notebook job</th><th>KQL job</th></tr></thead><tbody>
${row(LM, '<b>May run for</b>', '8 hours. A query that you run by hand in a notebook: 2 hours', '1 hour')}${row(LM, '<b>At once</b>', '3. More wait in a queue', '5. More are rejected')}${row(LM, '<b>Table in the lake</b>', 'ends in _SPRK', 'ends in _KQL')}${row(LM, '<b>Table in the analytics tier</b>', 'ends in _SPRK_CL', 'ends in _KQL_CL')}
</tbody></table></div>
<p>To read a table name, look at its end:</p>
<ul><li><code>_SPRK</code> comes from a notebook, and <code>_KQL</code> from a KQL job.</li>
<li>If <code>_CL</code> follows, the table is in the analytics tier, and a rule can read it.</li></ul>
<details class="deep"><summary>Start your first data lake notebook</summary><div><ol class="dense">
<li>Install the <b>Microsoft Sentinel</b> extension in Visual Studio Code and sign in.</li>
<li>Create a file that ends in <code>.ipynb</code>.</li>
<li>Choose <b>Microsoft Sentinel</b> and a pool. The session needs a few minutes to start.</li>
<li>Run the cells one after another.</li>
<li>To repeat it, right-click the notebook and create a scheduled job. You can watch it in the Defender portal, under <b>Data lake exploration &gt; Jobs</b>.</li></ol></div></details>
<h3>Who may do what</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>To do this</th><th>You need</th></tr></thead><tbody>
<tr><td>Read all workspaces in a data lake notebook</td><td data-l="You need">An Entra ID role such as Security Reader</td></tr>
<tr><td>Read one workspace only</td><td data-l="You need">An Azure role on that workspace</td></tr>
<tr><td>Schedule a notebook job, or save a table</td><td data-l="You need">Security Operator, Security Administrator, or Global Administrator</td></tr>
<tr><td>Use an Azure Machine Learning notebook</td><td data-l="You need">Microsoft Sentinel Contributor, and Contributor on the machine learning workspace</td></tr>
</tbody></table></div>
<details class="deep"><summary>Customers who joined after September 23, 2026</summary><div><ul><li><b>Notebooks:</b> Microsoft points them to notebooks in Microsoft Fabric, its data platform. These run in the browser and also use Spark.</li>
<li><b>MCP server:</b> they query the lake with the triage collection.</li></ul></div></details>` },
    { id: 'mcp', title: 'Connect an AI assistant', covers: [0], html: `
<p class="lede">An AI assistant alone can only write text. It has never seen your logs. MCP is a standard way to give it tools:</p>
<ul><li><b>The Sentinel MCP server</b> gives it tools for your security data.</li>
<li><b>You sign in with your own account.</b> That decides what the assistant can see.</li></ul>
<div data-w="steps" data-d="connect"></div>
<ul><li><b>Other assistants</b> can connect too, such as Security Copilot, Copilot Studio, and Microsoft Foundry.</li>
<li><b>Tools come in collections,</b> and you connect each one by its address. An assistant without the right collection cannot answer, however well you ask.</li></ul>
<div data-w="explorer" data-d="sets"></div>` },
    { id: 'ask', title: 'Which tool, and whose permission', covers: [0], html: `
<p class="lede">Two things limit each answer: the collections you connected, and the data that your account may see. To find the collection, ask where the answer is kept:</p>
<ul><li><b>In Defender:</b> incidents, alerts, and devices. That is triage.</li>
<li><b>In the data lake:</b> old logs. That is data exploration.</li></ul>
<div data-w="askmcp" data-d="ask"></div>
<div data-w="ask" data-d="askSees"></div>
<h3>The tools by name</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Tool</th><th>Collection</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>search_tables</code></td><td data-l="Collection">Data exploration</td><td data-l="What it does">Finds the tables that fit a question</td></tr>
<tr><td><code>query_lake</code></td><td data-l="Collection">Data exploration</td><td data-l="What it does">Runs KQL on the data lake</td></tr>
<tr><td><code>list_sentinel_workspaces</code></td><td data-l="Collection">Data exploration</td><td data-l="What it does">Lists the workspaces you can use</td></tr>
<tr><td><code>analyze_user_entity</code>, <code>analyze_url_entity</code></td><td data-l="Collection">Data exploration</td><td data-l="What it does">Gives a verdict on a user, or on a link or domain</td></tr>
<tr><td><code>find_blastradius</code> (preview)</td><td data-l="Collection">Data exploration</td><td data-l="What it does">Shows what an attacker could reach</td></tr>
<tr><td><code>ListIncidents</code>, <code>GetIncidentById</code></td><td data-l="Collection">Triage</td><td data-l="What it does">Lists incidents, or reads one</td></tr>
<tr><td><code>RunAdvancedHuntingQuery</code></td><td data-l="Collection">Triage</td><td data-l="What it does">Runs KQL in advanced hunting</td></tr>
<tr><td><code>GetDefenderFileInfo</code>, <code>GetDefenderMachine</code></td><td data-l="Collection">Triage</td><td data-l="What it does">Reads about one file or one device</td></tr>
</tbody></table></div>
<p>A verdict on a user or a link has conditions:</p>
<ul><li><b>Cost:</b> Security Compute Units, the capacity of Security Copilot.</li>
<li><b>Role:</b> Security Copilot Contributor, in addition to Security Reader.</li>
<li><b>For a user:</b> it covers seven days at most, and the user must be in Entra ID.</li></ul>
<h3>Check before you believe</h3>
<div data-w="worked" data-d="example"></div>
<p>Now you check one. Again, the query runs without an error.</p>
<div data-w="kql" data-d="check"></div>
<div data-w="ask" data-d="askSame"></div>
<h3>Make your own tool</h3>
<p>With your own tool, the assistant runs your query and does not write its own.</p>
<ul><li><b>How:</b> in advanced hunting, save a tested query with <b>Save as tool</b>.</li>
<li><b>Parts that change</b> go in braces, such as <code>{UserName}</code>.</li>
<li><b>Role:</b> Security Operator or higher.</li></ul>
<details class="deep"><summary>What it costs</summary><div><ul class="dense">
<li>The server itself is free. Reading the data lake costs the same as any other lake query.</li>
<li>The triage tools have no extra cost.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Azure Machine Learning notebooks and data lake notebooks are two different things. Check where the data is.',
    'Data lake notebooks do not allow pip. Extra packages need Azure Machine Learning.',
    'A fourth notebook job waits in a queue. A sixth KQL job is rejected.',
    'A table ending in _SPRK is in the lake, so an analytics rule cannot read it.',
    'The MCP server gives no new rights. The assistant sees what the signed-in account sees.',
    'Incidents are in the triage collection. The data lake is in the data exploration collection.',
    'A verdict on a user needs a Security Copilot role and covers seven days at most.',
    'An answer from an assistant can be wrong even when its query runs. Read the query.',
  ],
  cards: [
    ['What is a notebook?', 'A page that holds notes, code, and results together.'],
    ['When is a notebook better than KQL?', 'For machine learning, your own charts, and long work in many steps.'],
    ['Where do you write a data lake notebook?', 'In Visual Studio Code, with the Microsoft Sentinel extension.'],
    ['What is MSTICPy?', 'Microsoft\'s Python library for threat hunting.'],
    ['Which notebook allows extra Python packages?', 'Azure Machine Learning'],
    ['What does MicrosoftSentinelProvider do?', 'It lets a data lake notebook read and save tables.'],
    ['Which pool fits a small test?', 'Small. It costs least and is slower.'],
    ['How long may a notebook job run?', '8 hours'],
    ['How many notebook jobs run at once?', 'Three. More wait in a queue.'],
    ['What do _SPRK and _SPRK_CL mean?', 'Tables saved by a notebook. _SPRK is in the lake, _SPRK_CL in the analytics tier.'],
    ['What is MCP?', 'Model Context Protocol, a standard way to connect an AI assistant to tools and data.'],
    ['What do you install to run the Sentinel MCP server?', 'Nothing. Microsoft runs it.'],
    ['Which role do you need at least for the Sentinel MCP tools?', 'Security Reader'],
    ['Which collection reads the data lake?', 'Data exploration'],
    ['Which collection reads incidents and alerts?', 'Triage'],
    ['Which tool finds the right table for a question?', 'search_tables'],
    ['What does analyze_user_entity need besides Security Reader?', 'The role Security Copilot Contributor, because it uses Security Copilot capacity.'],
    ['How do you check that Visual Studio Code is connected?', 'Open the chat in Agent mode and look for the Sentinel tools under Configure Tools.'],
    ['How do you make an assistant always run the same query?', 'Save the query in advanced hunting with Save as tool.'],
    ['What do you check in each answer of an assistant?', 'The query it ran, and whether it fits your question.'],
  ],
  quiz: [
    { q: 'You want to train a model on two years of sign-ins from the data lake. Which tool fits?', o: ['Advanced hunting', 'A summary rule', 'A data lake notebook', 'The triage collection of the MCP server'], a: 2, why: 'Training a model needs Python and a long range of data. KQL in advanced hunting and the triage tools are made for lookups.' },
    { q: 'A hunter\'s code needs a package from the internet. In the data lake notebook, the installation fails. What should the hunter do?', o: ['Use a larger pool', 'Use an Azure Machine Learning notebook', 'Ask for the role Security Administrator', 'Schedule the notebook as a job'], a: 1, why: 'Data lake notebooks allow only the built-in libraries. A larger pool or a stronger role does not change that.' },
    { q: 'What does this part of a notebook do?', x: 'df = data_provider.read_table("SigninLogs", "soc-ws")\ndf.groupBy("UserPrincipalName").count()', o: ['Reads a lake table and counts rows per user', 'Copies sign-ins to the analytics tier', 'Counts how many users there are', 'Creates a table for each user'], a: 0, why: 'groupBy with count gives one row per user, like summarize count() by. Nothing is saved without save_as_table.' },
    { q: 'A notebook lists computers with the average gap between connections and the spread of the gaps. Which row deserves the first look?', x: 'Computer    Gaps   Average   Spread\nPC-04       212    640       2210\nPC-11       96     600       3\nPC-19       8      70200     65400\nPC-23       145    310       1875', o: ['PC-04', 'PC-23', 'PC-19', 'PC-11'], a: 3, why: 'A spread of 3 seconds means that the connections come at a fixed rhythm, like a program. PC-04 has more connections, but at uneven times.' },
    { q: 'Four notebook jobs start at the same time. What happens?', o: ['The fourth waits until one has finished', 'The fourth is rejected and must be started again', 'All four run, but slower', 'All four stop'], a: 0, why: 'Three run at once, and later ones wait in a queue. Rejection is what happens to a sixth KQL job.' },
    { q: 'A nightly notebook saves its result in FailedLogins_SPRK. An analytics rule cannot find the table. What do you change?', o: ['Give the rule the role Security Reader', 'Run the notebook every hour', 'Save to a table in the analytics tier', 'Rename the table to FailedLogins_CL'], a: 2, why: 'The ending _SPRK means the lake tier, which rules cannot read. A new name alone does not move the data.' },
    { q: 'You add the Sentinel MCP server to Visual Studio Code. What do you need to install on a server?', o: ['A container in Azure', 'Nothing', 'The Azure Monitor Agent', 'A gateway in your network'], a: 1, why: 'Microsoft runs the server. You add its address, sign in, and the tools appear.' },
    { q: 'You ask the assistant for the five newest incidents. It says that it has no tool for that. Only the data exploration collection is connected. What do you do?', o: ['Ask for the role Security Administrator', 'Rewrite the question in KQL', 'Turn on the data lake', 'Add the triage collection'], a: 3, why: 'Incident tools such as ListIncidents are in the triage collection. A stronger role does not add tools.' },
    { q: 'Two analysts ask the assistant the same question. One gets data from three workspaces, the other from one. Why?', o: ['The assistant answers at random', 'Their accounts have different access', 'One of them uses an older collection', 'The data lake allows one user at a time'], a: 1, why: 'The assistant works with the rights of the person who signed in. The MCP server adds none.' },
    { q: 'You have the role Security Reader. query_lake works, but analyze_user_entity is refused. What is missing?', o: ['The role Security Copilot Contributor', 'The role Microsoft Sentinel Contributor', 'A subscription to Microsoft Foundry', 'A larger pool'], a: 0, why: 'The verdict uses Security Copilot capacity, so the account needs a role there. Reading tables needs only Security Reader.' },
    { q: 'You ask analyze_user_entity about the last 30 days of a user. What is the problem?', o: ['It works only with links', 'It needs a notebook', 'It covers seven days at most', 'It reads only email'], a: 2, why: 'The tool is limited to seven days. For a longer period, query the lake.' },
    { q: 'An assistant reports "48 devices contacted the bad address." This is its query. What do you tell your manager?', x: 'DeviceNetworkEvents\n| where RemoteIP == "203.0.113.80"\n| summarize Devices = count()', o: ['48 devices are affected', 'The number is of connections, so the query must be repaired first', 'The address is harmless', 'The assistant needs a stronger role'], a: 1, why: 'count() counts rows. dcount(DeviceId) counts devices. The query ran without an error and still answered another question.' },
    { q: 'Your team wants the assistant to run one tested query in exactly the same way each time. What do you set up?', o: ['A longer question with more details', 'A notebook on a Large pool', 'A favorite in the hunting page', 'A custom tool from the saved query'], a: 3, why: 'Save as tool turns the query into a tool, so the assistant does not write its own. A longer question can still lead to a different query.' },
    { q: 'Which two questions belong to the data exploration collection? (Choose two.)', o: ['Which table has sign-ins of applications?', 'Who is working on incident 214?', 'Who signed in from this address eleven months ago?', 'Which alerts does this device have?'], a: [0, 2], why: 'search_tables finds tables, and query_lake reads old data. Incidents and the alerts of a device are in the triage collection.' },
  ],
};
