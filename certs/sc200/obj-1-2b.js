// Lesson 1.2b: tiers and retention for Defender and Microsoft Sentinel tables.
// Loaded on demand, because tools/check.js reads this file outside a browser.
const retain = (el, d) => import('./fig-1-2b.js').then(m => m.retain(el, d));
const C = { hot: '#d4890b', lake: '#3451d1', xdr: '#8e4ec6', off: '#5b6475', bad: '#c8333b', ok: '#1a7f4b' };

const data = {
  start: {
    problem: 'The firewall at Contoso Freight writes more log lines than all other sources together, and the bill grows each month. "Move all logs to the cheap storage," says the manager, and somebody does. The bill shrinks, and so does the number of alerts: detection rules had been reading some of those tables. How do you save money and still detect attacks?',
    idea: 'Fast storage is like your desk, and cheap storage like the archive in the basement. What you use all day must lie on the desk. What you need once a year can wait downstairs, however important it is. So do not ask "How important is this log?" Ask <b>who reads it, how often, and how far back</b>.',
    know: ['Choose a tier for a table, and give the reason', 'Work out how long data is fast, cheap, and gone', 'Explain why a rule stops working after a change of storage', 'Decide which rows to keep fast, keep cheap, or throw away'],
  },
  askImportant: {
    q: 'A manager says: "Sign-ins are our <b>most important</b> log. Keep all five years in the analytics tier." What is wrong with that thought?',
    o: [
      ['Nothing, important data belongs in the fast tier', false, 'Think of the desk and the basement. Who opens a sign-in from four years ago, and how often?'],
      ['Sign-ins are too big for the fast tier', false, 'Rules need them there, so at least the newest part has to be fast. Which part does nobody read in a hurry?'],
      ['Importance does not say how fast it must be read', true, 'Rules read the last hours, and analysts the last weeks. That part has to be fast. The older years are important too, but only an auditor asks for them, and an auditor can wait. The fast tier would not even allow five years: it ends at two.'],
      ['Sign-ins should be only in the data lake', false, 'That is cheap for all five years. But which reader needs them within minutes, and cannot read the lake?'],
    ],
  },
  askInside: {
    q: 'A table has 90 days of analytics retention and 180 days of total retention. You raise <b>analytics</b> retention to 180 days, and leave the total as it is. What changes?',
    o: [
      ['Everything is fast for longer, and deleted on the same day', true, 'Total retention counts from day 0 and says when the data dies. Analytics retention only says how much of that life is fast. Now all of it is, so no part is left that sits only in the lake. You pay for 90 more days of fast storage, and the data does not live one day longer.'],
      ['The data is kept for 270 days', false, 'That adds the two numbers. From which day does total retention count?'],
      ['Nothing, until you raise the total as well', false, 'Look at day 100 in the figure. Before the change, it was in the lake only. Where is it now?'],
    ],
  },
  example: {
    title: 'Three questions for one table', q: 'Contoso also collects the log of its <b>door badges</b>, a small table. A rule raises an alert when somebody signs in at an office PC without having opened the door. This case is made up.',
    rows: [
      ['A detection rule reads the table', 'It is small, and about doors, not computers. You could call it unimportant and send it to the lake. But a rule reads it all day, and a rule cannot go down to the basement.', 'Choose the <b>analytics tier</b>.'],
      ['The rule looks back one day, analysts up to 30 days', 'So 30 days would be enough. But fast storage is free up to day 90. A shorter time saves nothing.', 'Set analytics retention to <b>90 days</b>.'],
      ['Staff were promised: "deleted after 180 days"', 'A year, to be safe? No. This time the number is an upper limit. And it counts from day 0, so there is nothing to add or subtract.', 'Set total retention to <b>180 days</b>. The last 90 are in the lake only.'],
    ],
    end: 'does a rule read it, how far back must it be fast, and when is it deleted? Answer them in this order.',
  },
  askCopy: {
    q: 'You set <code>DeviceLogonEvents</code>, a Defender table, back to its default of 30 and 30 days. A Sentinel <b>analytics rule</b> on it finds nothing from then on. A Defender <b>custom detection</b> on the same table still works. Why?',
    o: [
      ['The custom detection looks back over fewer days', false, 'Time is not the reason: even the newest events are missing for the rule. Where does each of the two read?'],
      ['The rule needs a day to get used to the change', false, 'Waiting does not help here. What exactly did you switch off when you went back to the default?'],
      ['The two were reading different copies', true, 'Defender always keeps its own copy, and custom detections read that one. The analytics rule reads the copy in Sentinel, the one you pay for. Going back to the default <b>stops that copy</b>. So before you save here, look for rules and workbooks that use it.'],
      ['Defender tables cannot feed an analytics rule', false, 'This rule worked until yesterday. What did the table have then that it does not have now?'],
    ],
  },
  askSwap: {
    q: 'A rule needs the <b>blocked</b> connections. You want only those in the fast tier, so you write a condition that matches them. By mistake you save it as a <b>filter rule</b> and not as a split rule. What happens?',
    o: [
      ['Blocked connections go only to the lake', false, 'A filter rule moves nothing to another tier. What does it do with the rows that match?'],
      ['Blocked connections are thrown away', true, 'The same condition means the opposite. A split rule asks "what stays fast?", a filter rule asks "what is thrown away?" The rows that your rule needs are lost for good from then on, and the noise is kept. That is why you first run the condition as a search and look at the rows.'],
      ['Allowed connections are thrown away', false, 'That is what you would get if the filter kept the matching rows. Look at the first row of the table: what does its condition describe?'],
      ['Nothing changes, because the condition is the same', false, 'The condition is the same, but it answers another question. Which question does each kind of rule ask?'],
    ],
  },
  recall: { id: '12b', items: [
    ['How do you choose the tier of a table?', 'By who reads it, how often, and how far back, not by how important it is. A table that an analytics rule reads must be in the analytics tier.'],
    ['Why is 90 days in the analytics tier usually better than 30?', 'For Sentinel tables, storage there is free for the first 90 days. A shorter time saves nothing and makes searches slower sooner.'],
    ['Analytics 90 days, total 180 days. Explain what happens on day 91 and on day 181.', 'On day 91 the row leaves the fast tier and stays in the lake. On day 181 it is gone. Total retention counts from day 0.'],
    ['What do you check before you set a Defender table back to its default?', 'Whether analytics rules or workbooks read the copy in Sentinel. The change stops that copy.'],
    ['Why is a filter rule more dangerous than a split rule?', 'A split rule sends the other rows to the lake, where you can still search them. What a filter rule matches is gone for good.'],
  ] },
  tiers: {
    title: 'The three tiers', layout: 'chips',
    cmp: { cols: ['What is in it', 'Kept for', 'Can detect', 'Search', 'Cost'], rows: [
      ['Tables of the Defender products, such as DeviceProcessEvents', '30 days. 90 days with some licenses', 'Custom detections. Not analytics rules', 'Fast, in advanced hunting', 'Part of the license'],
      ['Sentinel tables, such as SigninLogs, and Defender tables you send there', '30 days to 2 years. The first 90 days are free', 'Analytics rules, and everything else', 'Fast. Searches are included', 'Highest price to bring data in'],
      ['A copy of the analytics tier, and tables you send only here', '30 days to 12 years', 'No analytics rules', 'Slower. You pay for each search', 'Lowest price to bring in and to keep'],
    ] },
    items: [
      { k: 'Defender default (XDR)', color: C.xdr, text: 'XDR is short for the Defender family. You do nothing, and the data is there. The time is fixed: to keep it longer, send the table to one of the other two tiers.' },
      { k: 'Analytics', color: C.hot, text: 'The "hot" tier. Alerts, analytics rules, hunting, and workbooks all read it. It feeds everything in Sentinel, so put here what you detect with.' },
      { k: 'Data lake', color: C.lake, text: 'The "cold" tier. Good for audits and for looking back over years. You search it with KQL, with scheduled KQL jobs, and with notebooks.' },
    ],
  },
  line: {
    title: 'Example: 90 days of analytics retention, 180 days of total retention', rows: [
      ['Day 0', 'A sign-in arrives', 'It goes to the analytics tier. At the same moment a free copy goes to the data lake.', C.hot],
      ['Day 1 to 90', 'In both places', 'Rules, hunting, and workbooks read the fast one.', C.hot],
      ['Day 91 to 180', 'In the data lake only', 'You can still search it, more slowly. Rules no longer see it. You pay for these 90 days of lake storage.', C.lake],
      ['After day 180', 'Deleted', 'Total retention is over. It counts from day 0, so it is <b>not</b> added to the 90 days.', C.bad],
    ],
    end: 'The lake part is always total retention minus analytics retention: 180 - 90 = 90 days.',
  },
  plan: {
    title: 'Plan each table', jobs: [
      { id: '12b-signin', t: 'Sign-ins', table: 'SigninLogs', q: 'Password-spray rules read this table, and analysts look back 90 days. The auditors want sign-ins kept for <b>7 years</b>.', need: { rule: true, fast: 90, keep: 2555 }, want: { tier: 'an', an: 90, tot: 2555 }, note: 'Fast for 90 days, which is free, then cheap for the rest of the 7 years. Analytics retention alone could never do this: it ends at 2 years.' },
      { id: '12b-fw', t: 'Firewall', table: 'CommonSecurityLog', q: 'This is firewall traffic, by far the biggest table. <b>No rule uses it.</b> Once or twice a year an investigator looks back over up to a year.', need: { fast: 0, keep: 365 }, want: { tier: 'lake', an: 30, tot: 365 }, over: 'The analytics tier works, but you pay its high arrival price for the biggest table, and nobody uses the speed.', note: 'Big, seldom read, and no rule needs it. That is what the data lake is for.' },
      { id: '12b-proc', t: 'Programs', table: 'DeviceProcessEvents', xdr: true, start: { tier: 'an', an: 90, tot: 90 }, q: 'This is a Defender table. Contoso reads it with <b>custom detections</b> in Defender and never searches back more than <b>30 days</b>. Someone switched on a copy in Sentinel.', need: { fast: 30, keep: 30 }, want: { tier: 'xdr' }, over: 'Defender already keeps this table for 30 days, and custom detections read it there. You would pay to bring in data that you already have.', note: 'Custom detections and advanced hunting use the Defender copy. Going back to the default stops the paid copy.' },
      { id: '12b-mail', t: 'Email', table: 'EmailEvents', xdr: true, q: 'A Defender table. Analysts hunt in the last <b>30 days</b>. The legal team wants to be able to look back <b>5 years</b>. No analytics rule reads it.', need: { fast: 30, keep: 1825 }, want: { tier: 'lake', an: 30, tot: 1825 }, over: 'You can keep it in both tiers, but hunting has its 30 days in Defender anyway. Send it only to the data lake.', note: 'A Defender table that you send only to the lake still stays in advanced hunting for its first 30 days.' },
      { id: '12b-logon', t: 'Device sign-ins', table: 'DeviceLogonEvents', xdr: true, q: 'A Defender table. An <b>analytics rule</b> in Sentinel compares it with firewall logs, and analysts look back <b>90 days</b>.', need: { rule: true, fast: 90, keep: 90 }, want: { tier: 'an', an: 90, tot: 90 }, note: 'You pay to bring it into Sentinel. Storage is free up to 90 days, and so is the lake copy.' },
      { id: '12b-win', t: 'Windows log', table: 'SecurityEvent', q: 'Rules read this table. Investigators often compare the last <b>6 months</b> and need quick answers. Company policy says to keep it <b>2 years</b>.', need: { rule: true, fast: 180, keep: 730 }, want: { tier: 'an', an: 180, tot: 730 }, note: 'You pay for 90 more days in the fast tier, and for the lake after day 180. Two years in the fast tier would also work, for much more money.' },
      { id: '12b-e5', t: 'With E5', table: 'DeviceNetworkEvents', xdr: true, isoc: true, start: { tier: 'an', an: 90, tot: 90 }, q: 'A Defender table, at a company with <b>Microsoft 365 E5</b> in January 2027. They copy it to Sentinel for one reason: to hunt <b>90 days</b> back.', need: { fast: 90, keep: 90 }, want: { tier: 'xdr' }, over: 'With this license, Defender itself keeps the table for 90 days since November 15, 2026. The copy in Sentinel is paid for twice.', note: 'The 90 days are now included. First point rules and workbooks at the Defender table, then stop the copy.' },
    ],
    end: 'The cost bar compares the choices on this page. It is not a price. Real prices depend on your region and contract.',
  },
  path: {
    title: 'What happens to a row on its way in', rows: [
      ['1', 'Split rule', 'Is the condition true? Then the row goes to the <b>analytics tier</b>. If not, it goes only to the data lake, into a second table whose name ends in <code>_SPLT</code>.', C.hot],
      ['2', 'Scope label', 'The row can get a label, such as a region, that limits who may see it. Lesson 1.2a covers scopes.', C.off],
      ['3', 'Filter rule', 'Is the condition true? Then the row is <b>thrown away</b>, from both tiers and for good.', C.bad],
      ['4', 'Stored', 'Rows in the analytics tier are also copied to the data lake.', C.ok],
      ['5', 'Read back', 'Your rule reads <code>CommonSecurityLog</code>. For the rest, you search <code>CommonSecurityLog_SPLT</code> in the lake.', C.lake],
    ],
    end: 'A new or changed rule can take up to an hour to start. It never changes rows that are already stored.',
  },
  kql: {
    title: 'Try it: write the conditions', tasks: [
      { id: '12b-size', t: 'What is in it', q: 'The firewall table costs too much. First look at what fills it. <b>Count the rows for each value of <code>DeviceAction</code>.</b>', s: 'CommonSecurityLog\n| ', a: 'CommonSecurityLog\n| summarize Rows = count() by DeviceAction', hint: '<code>summarize Rows = count() by DeviceAction</code>', note: '247 allowed connections and 40 blocked ones. In this table 86% of the rows are "accept", which no rule reads.' },
      { id: '12b-split', t: 'Split', q: 'Your rule reads only <b>blocked</b> traffic, and allowed traffic must stay searchable for a year. For a split rule you describe what stays in the analytics tier. <b>Show exactly those rows.</b>', s: 'CommonSecurityLog\n| where ', a: 'CommonSecurityLog\n| where DeviceAction == "deny"', hint: 'The value for blocked traffic is <code>"deny"</code>.', note: 'These 40 rows stay fast. The other 247 go only to the lake, in CommonSecurityLog_SPLT.' },
      { id: '12b-filter', t: 'Filter', q: 'A Linux server logs an hourly cleanup job, <code>CRON</code>, that nobody will ever read. For a filter rule you describe what to <b>throw away</b>. <b>Show exactly those rows of <code>Syslog</code>.</b>', s: 'Syslog\n| where ', a: 'Syslog\n| where ProcessName == "CRON"', hint: 'The column is <code>ProcessName</code>.', note: 'These 24 rows would be gone. Always run the condition as a search first: with != you would throw away all the sign-ins instead.' },
    ],
  },
  sort: {
    title: 'Where should it go?', buckets: ['Analytics tier', 'Data lake only', 'Filter it out'], items: [
      ['Entra ID sign-ins', 'Analytics tier', 'Rules need them. They are primary security data.'],
      ['Alerts from security products', 'Analytics tier', 'They are small, and incidents are built from them.'],
      ['Records of every network connection', 'Data lake only', 'Huge, and useful only when you look back.'],
      ['Web proxy logs, kept in case of an investigation', 'Data lake only', 'High volume, no rule. Someone may still need them.'],
      ['Threat intelligence that rules compare with', 'Analytics tier', 'A rule cannot read it from the lake.'],
      ['Health checks between two of your own servers, never read, no duty to keep them', 'Filter it out', 'Even cheap storage costs something. If nobody can ever need it, do not store it.'],
      ['Who opened which file in storage, for the yearly audit', 'Data lake only', 'The auditor can wait for a slower search.'],
    ],
  },
  which: {
    title: 'What happens next?', items: [
      { q: 'You shorten total retention from 2 years to 1 year, and notice the mistake a week later.', o: ['The old data is already gone for good', 'Set it back, and nothing is lost', 'You must restore it from a backup'], a: 1, why: 'Microsoft waits 30 days before it deletes the data.' },
      { q: 'You raise total retention from 1 year to 3 years.', o: ['It counts only for data that arrives now', 'It counts for all data still there', 'All data starts again at day 0'], a: 1, why: 'What is already deleted stays gone. Everything still there now lives longer.' },
      { q: 'You want two weeks of old lake data in the fast tier, to search it many times.', o: ['Use the restore feature', 'Raise analytics retention', 'Run a KQL job'], a: 2, why: 'Restore does not work for the lake. A KQL job can write its result into the analytics tier.' },
    ],
  },
};
const F = ['', 'Analytics', 'Data lake'], P = ['', 'You pay for'], L = ['', 'Split rule', 'Filter rule'], Y = '<span class="kt-y">Yes</span>', N = '<span class="kt-x">No</span>';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`, head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;

export default {
  id: '1-2b', minutes: 50, widgets: { retain },
  summary: 'Decide for each table where it lives and how long it is kept, so that detections work, auditors are happy, and the bill stays small.',
  sections: [
    { id: 'tiers', title: 'Fast, cheap, or already there', covers: [0], html: `
<p class="lede">Every kind of log has its own table. A <b>tier</b> is the storage a table sits in. You pay for speed, so give it only to the tables that need it.</p>
<div data-w="explorer" data-d="tiers"></div>
<div data-w="ask" data-d="askImportant"></div>
<h3>What still works in each tier</h3>
<p>You can <b>ask</b> the data lake something, and you pay for each question. It does not <b>keep watch</b> for you, so an analytics rule cannot read a table that is only there. Most rows of this table follow from that. Learn only the last two separately.</p>
<div class="scroll"><table class="t stk">${head(['Feature', ...F.slice(1)])}<tbody>
${row(F, 'Analytics rules, alerts, and custom detections on Sentinel tables', Y, N)}
${row(F, 'Workbooks (dashboards)', Y, 'Yes, with the data lake as source')}
${row(F, 'Search jobs: one long search that saves its result', Y, Y)}
${row(F, 'Summary rules: small totals made from big logs', Y, 'Yes, on one table at a time')}
${row(F, 'KQL jobs and notebooks', 'They can write results here', Y)}
${row(F, 'Restore: bring old data back to the fast tier', Y, 'No. Use a KQL job')}
${row(F, 'Export to another service', Y, N)}
</tbody></table></div>
<p>In the data lake you pay for four things: bringing data in, storage, each gigabyte that a search reads, and computing time for notebooks. Storage is billed as if compressed <b>6 to 1</b>, so 600 GB counts as 100 GB.</p>` },
    { id: 'time', title: 'Two numbers: analytics and total', covers: [0], html: `
<p class="lede"><b>Total retention</b> is the whole life of the data. <b>Analytics retention</b> is the fast part of that life. One lies inside the other, so you never add them.</p>
<div data-w="steps" data-d="line"></div>
<div data-w="ask" data-d="askInside"></div>
<div data-w="keyfacts" data-d="facts"></div>
<div class="callout note"><b>30 or 90 days?</b> Microsoft's pages give both as the default for Sentinel tables. What is certain: <b>the first 90 days are free</b>. Look at the value of each table, and raise it to 90 if it is lower.</div>
<h3>When you change a number</h3>
<ul class="dense"><li><b>Shorter total retention:</b> Microsoft waits <b>30 days</b> before it deletes the data, so you can undo it.</li>
<li><b>Longer total retention:</b> counts for all data that is still there.</li>
<li><b>Analytics retention:</b> a change takes effect at once.</li></ul>
<details class="deep"><summary>Older names you may meet</summary><div><ul class="dense">
<li><b>Archive</b> is the old name for the time after analytics retention. With the data lake, that part is now lake retention.</li>
<li><b>Interactive retention</b> means analytics retention.</li>
<li><b>Basic logs</b> is an older cheap plan. The Defender portal shows such tables, but you can only change them in the Log Analytics workspace.</li></ul></div></details>` },
    { id: 'plan', title: 'Plan it: seven tables', covers: [0], html: `
<p class="lede">Ask three questions for each table. Does a rule read it? How far back must a search be fast? When may it be deleted? First watch how it is done.</p>
<div data-w="worked" data-d="example"></div>
<p>Now plan seven others. If two plans both work, take the cheaper one.</p>
<div data-w="retain" data-d="plan"></div>` },
    { id: 'xdr', title: 'Defender tables and their cost', covers: [0], html: `
<p class="lede">Defender keeps its own tables for 30 days, and the license pays for that. If you ask for more, Sentinel makes a <b>second copy</b>, and you pay to bring it in.</p>
<div class="scroll"><table class="t stk">${head(['Analytics and total retention', 'You pay for'])}<tbody>
${row(P, '30 and 30 days (the default)', 'Nothing extra')}
${row(P, '90 and 90 days', 'Bringing the data into Sentinel. Storage is free')}
${row(P, '90 and 180 days', 'Bringing it in, and 90 days in the lake')}
${row(P, '180 days and 1 year', 'Bringing it in, 90 days in the fast tier, and 185 days in the lake')}
${row(P, 'Data lake only, 5 years', 'Bringing it into the lake, and 5 years of lake storage. Hunting keeps its 30 days')}
</tbody></table></div>
<div data-w="ask" data-d="askCopy"></div>
<div class="callout trap"><b>Exam trap</b> Setting a Defender table back to 30 and 30 days <b>stops</b> the copy to Sentinel. Analytics rules that read that copy go silent.</div>
<h3>With Microsoft 365 E5</h3>
<p>Since <b>November 15, 2026</b>, customers with Microsoft 365 E5, E7, or the Defender Suite get <b>90 days</b> included for most Defender tables. Microsoft calls this experience the Integrated Security Operations Center.</p>
<ul class="dense"><li>More than 90 days starts at <b>180 days</b>, for new data only.</li>
<li>If a table is still copied to Sentinel, you pay for data you already have. Turn it off with <b>Stop streaming to Log Analytics</b> on the Retention tab. There is no button to turn it on again: you raise the analytics retention instead.</li></ul>
<details class="deep"><summary>Tables that do not follow the rule</summary><div><ul class="dense">
<li><code>IdentityInfo</code> can be viewed on the Tables page, but not changed.</li>
<li><code>AgentsInfo</code> and <code>IdentityAccountInfo</code> stay at 30 days, even with E5.</li>
<li>Some tables must stay in the analytics tier, because Microsoft's own detections read them.</li></ul></div></details>` },
    { id: 'split', title: 'Split or filter the rows', covers: [0], html: `
<p class="lede">A tier is a choice for a whole table. But often a rule needs only a few of its rows, and the rest makes the bill. So sort the rows as they arrive.</p>
<div data-w="steps" data-d="path"></div>
<div class="scroll"><table class="t stk">${head(['', ...L.slice(1)])}<tbody>
${row(L, 'The condition describes', 'What stays <b>fast</b>', 'What is <b>thrown away</b>')}
${row(L, 'The other rows', 'Go to the lake only', 'Are stored as usual')}
${row(L, 'Can you get them back?', 'Yes, search the lake', 'No')}
${row(L, 'Use it for', 'Firewall: blocked traffic fast, allowed traffic cheap', 'Noise that nobody will ever need')}
</tbody></table></div>
<div data-w="ask" data-d="askSwap"></div>
<div data-w="kql" data-d="kql"></div>` },
    { id: 'do', title: 'Change it, and what follows', covers: [0], html: `
<p class="lede">Before you change a table, ask who reads it today. A rule that has lost its data finds nothing, and that looks just like a quiet day.</p>
<div data-w="sorter" data-d="sort"></div>
<p>Microsoft calls the logs you detect with <b>primary</b> security data, and the bulky logs for looking back <b>secondary</b> security data.</p>
<div data-w="pick" data-d="which"></div>
<div class="callout note"><b>Where, and who</b> You set both numbers and the tier on the <b>Tables</b> page of the Defender portal: choose the table, then the <b>Retention</b> tab. You need <b>Log Analytics Contributor</b> on the workspace, or <b>Data (manage)</b> in the Defender unified roles.</div>
<details class="deep"><summary>The full path, and what must be ready</summary><div><ul class="dense">
<li>In the Defender portal: <b>Setup &amp; Configuration &gt; Data management &gt; Data &amp; connectors &gt; Tables</b>. Choose a table, then the <b>Retention</b> tab. The page is in preview. Older pages show it under <b>Microsoft Sentinel &gt; Configuration &gt; Tables</b>.</li>
<li>The workspace must be connected to the Defender portal and be in a region that has the data lake.</li>
<li>Split and filter rules are on the same page, and work only on tables that support data collection rules.</li></ul></div></details>
<details class="deep"><summary>Can advanced hunting read the lake?</summary><div><p>Microsoft announced in September 2026 that it can, without restoring data first. Its list of known issues still says that for a table with longer lake retention, advanced hunting reaches only the analytics period, and that older data needs a search job. Expect this to change.</p></div></details>` },
  ],
  data,
  traps: [
    'Total retention includes analytics retention. 90 and 180 means 90 more days, not 180 more.',
    'Analytics retention ends at 2 years. Anything longer is total retention, up to 12 years.',
    'A table that is only in the data lake cannot feed an analytics rule.',
    'A filter condition says what to throw away. A split condition says what to keep fast.',
    'Setting a Defender table back to 30 and 30 days stops its copy to Sentinel.',
    'Restore does not work on the data lake. Use a KQL job to copy data up.',
    'Shortening total retention does not delete at once. Microsoft waits 30 days.',
    'Older material calls the cheap, long part "archive". The answer today is the data lake.',
  ],
  cards: [
    ['What are the three tiers?', 'The Defender default (XDR), Analytics, and Data lake.'],
    ['Which tier can analytics rules read?', 'Only the analytics tier.'],
    ['How long does Defender keep its tables by default?', '30 days. 90 days for most tables with Microsoft 365 E5, E7, or the Defender Suite.'],
    ['What is the range for analytics retention?', '30 days to 2 years.'],
    ['What is the longest total retention?', '12 years.'],
    ['How long is storage free in the analytics tier for Sentinel tables?', '90 days.'],
    ['What does the copy in the data lake cost for as long as analytics retention lasts?', 'Nothing. The mirror is free for the same period.'],
    ['Analytics 90 days, total 180 days: how long is the data only in the lake?', '90 days, from day 91 to day 180.'],
    ['What does total retention mean?', 'The time from arrival until deletion, in all tiers together.'],
    ['How do you pay for searches in the data lake?', 'By the amount of data that each search reads.'],
    ['Which compression does lake storage billing assume?', '6 to 1. 600 GB of raw data is billed as 100 GB.'],
    ['What does a split rule do?', 'Rows that match stay in the analytics tier. The rest go only to the lake.'],
    ['What does a filter rule do?', 'It discards the rows that match, from both tiers.'],
    ['What is a table with the ending _SPLT?', 'The lake part of a table that has a split rule.'],
    ['In which order do the rules on a table run?', 'Split, then scope label, then filter.'],
    ['How long can a new split or filter rule take to start?', 'Up to one hour.'],
    ['What happens when you shorten total retention?', 'The data is removed after 30 days. Until then you can change your mind.'],
    ['A Defender table goes to the data lake only. Can you still hunt in it?', 'Yes, for its first 30 days.'],
    ['Which role can change retention?', 'Log Analytics Contributor, or Data (manage) in the Defender unified roles.'],
    ['Where does high-volume data such as network connection records belong?', 'In the data lake.'],
  ],
  quiz: [
    { q: 'Contoso must detect attacks in SigninLogs in real time and keep the table for 5 years at the lowest cost. What do you set?', o: ['Data lake tier with 5 years of retention', 'Analytics retention 90 days, total retention 5 years', 'Analytics retention 2 years, total retention 5 years', 'Analytics retention 5 years'], a: 1, why: 'Rules need the analytics tier, and 90 days there are free. The rest sits in the lake. Two years in the fast tier works but costs more, and 5 years is not allowed there.' },
    { q: 'How long is this table only in the data lake?', x: 'Table:               SecurityEvent\nTier:                Analytics\nAnalytics retention: 180 days\nTotal retention:     1 year', o: ['90 days', '180 days', '185 days', '365 days'], a: 2, why: 'Total retention counts from the first day: 365 - 180 = 185. The two numbers are not added.' },
    { q: 'You move a table from the analytics tier to the data lake to save money. The next day an analytics rule on it finds nothing. Why?', o: ['Rules cannot read a table that is only in the data lake', 'The rule must be changed to run once a day', 'The move takes 30 days to finish', 'The rule needs a longer look-back'], a: 0, why: 'Alerts, rules, and hunting need the analytics tier. No change of schedule or look-back helps.' },
    { q: 'Firewall logs are 80% of the cost. A rule uses only the denied connections. The allowed ones must stay searchable for a year. What do you create?', o: ['A filter rule that matches allowed connections', 'A filter rule that matches denied connections', 'A split rule that matches allowed connections', 'A split rule that matches denied connections'], a: 3, why: 'A split condition describes what stays in the analytics tier. The filter on allowed connections would also save money, but those rows would be lost.' },
    { q: 'You save this as the condition of a filter rule on Syslog. What is the result?', x: 'SeverityLevel != "info"', o: ['Only info messages are discarded', 'Everything except info messages is discarded', 'Info messages go to the data lake', 'Warnings and errors stay in the fast tier'], a: 1, why: 'A filter throws away the rows that match. Here these are the warnings and errors, exactly the rows you wanted. The condition should be == "info".' },
    { q: 'A company without a special license keeps EmailEvents at the default. An investigator needs messages from 60 days ago. What is true?', o: ['They are in advanced hunting', 'They are in the data lake, as a free copy', 'They can be restored for 30 days', 'They are gone from Defender'], a: 3, why: 'The default is 30 days, and by default nothing is copied to the analytics tier or the lake. Longer retention must be set before you need it.' },
    { q: 'Which two are limits for a Sentinel table? (Choose two.)', o: ['Analytics retention up to 2 years', 'Analytics retention up to 12 years', 'Total retention up to 7 years', 'Total retention up to 12 years', 'Data lake retention from 7 days'], a: [0, 3], why: 'Analytics retention runs from 30 days to 2 years. Total and lake retention go up to 12 years, and the lake also starts at 30 days.' },
    { q: 'A company with Microsoft 365 E5 streams DeviceEvents to Sentinel only to hunt 90 days back. In January 2027 it wants to cut costs. What is the best step?', o: ['Move the copy to the data lake', 'Update the content, then stop streaming the table', 'Lower analytics retention to 30 days', 'Add a filter rule for old events'], a: 1, why: 'Defender now includes 90 days for this table with E5. The copy is paid for twice, so point rules and workbooks at the Defender data, then stop it.' },
    { q: 'By mistake you change total retention from 3 years to 1 year. You notice after 10 days. What happens if you set it back?', o: ['You get back only the data of the last 10 days', 'You must open a support request to restore it', 'Nothing was deleted yet, so all of it stays', 'The older data is lost, and new data is kept 3 years'], a: 2, why: 'After a shorter total retention, Microsoft waits 30 days before it removes data.' },
    { q: 'The legal team wants a Defender table kept for 5 years. No analytics rule reads it, and hunters look back 2 weeks. What costs least?', o: ['Send it only to the data lake, for 5 years', 'Analytics retention 90 days, total retention 5 years', 'Leave it at the Defender default', 'Analytics retention 2 years, then export it'], a: 0, why: 'A Defender table that goes only to the lake keeps its 30 days in advanced hunting. The analytics tier would add its higher arrival price for nothing.' },
    { q: 'A hunter wants two weeks of old data in the analytics tier, to search it many times. It is 8 months old and only in the data lake. What should they use?', o: ['The restore feature', 'A data export', 'A KQL job that writes to the analytics tier', 'A split rule'], a: 2, why: 'A KQL job copies the rows you need up to the analytics tier. Restore works on analytics tables, not on the lake, and a split rule changes only new data.' },
    { q: 'Which data should go straight to the data lake?', o: ['Alerts from Defender products', 'Records of every network connection', 'Entra ID sign-ins that rules read', 'Threat indicators used for matching'], a: 1, why: 'It is high in volume and useful mostly when you look back. The other three feed detections, so they belong in the analytics tier.' },
    { q: 'Which permission does an engineer need to change the retention of a table, with the fewest rights?', o: ['Microsoft Sentinel Responder', 'Microsoft Sentinel Contributor', 'Log Analytics Contributor', 'Security data basics (read)'], a: 2, why: 'Table settings belong to the Log Analytics workspace. Security data basics (read) shows the settings but cannot change them.' },
    { q: 'You set analytics retention of a Sentinel table to 90 days and total retention to 90 days. What do you pay for storage?', o: ['Nothing, in either tier', 'Lake storage for 90 days', 'Analytics storage for 60 days', 'Lake storage for 60 days'], a: 0, why: 'The first 90 days are free in the analytics tier, and the lake copy is free for the same period. You pay only for bringing the data in.' },
  ],
};
data.facts = { items: [['30 days', 'Shortest time you can set, in both tiers'], ['90 days', 'Free storage for Sentinel tables'], ['2 years', 'Longest analytics retention'], ['12 years', 'Longest total retention']] };
