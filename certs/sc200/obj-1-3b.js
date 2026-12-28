// Lesson 1.3b: Windows Security events, collected directly with the agent or forwarded to a collector.
// Loaded on demand, because tools/check.js reads this file outside a browser.
const dcr = (el, d) => import('./fig-1-3b.js').then(m => m.dcr(el, d));
const C = { ms: '#3451d1', az: '#0e9f8e', agent: '#8e4ec6', warn: '#d4890b', off: '#5b6475' };
const ev = (k, id, t, vol, sets, x = {}) => ({ k, id, t, vol, min: sets > 1, com: sets > 0, ...x });
const EVENTS = [
  ev('4624', 4624, 'Sign-in worked', 12000, 2), ev('4625', 4625, 'Sign-in failed', 300, 2), ev('4634', 4634, 'Sign-out', 11000, 1), ev('4648', 4648, 'Sign-in with a typed password of another account', 600, 1),
  ev('4672', 4672, 'Someone signed in with administrator rights', 5000, 1), ev('who', 4688, 'Program started: whoami.exe', 5, 2, { data: { NewProcessName: 'C:\\Windows\\System32\\whoami.exe' } }), ev('prog', 4688, 'Program started: any other', 20000, 2, { data: { NewProcessName: 'C:\\Windows\\System32\\svchost.exe' } }), ev('4697', 4697, 'Service installed', 10, 1),
  ev('4720', 4720, 'User created', 5, 2), ev('4728', 4728, 'Member added to a domain group', 5, 2, { dc: true }), ev('4740', 4740, 'Account locked', 10, 2, { dc: true }), ev('1102', 1102, 'Security log cleared', 1, 2),
  ev('4768', 4768, 'Kerberos: ticket at sign-in', 3000, 1, { dc: true }), ev('4769', 4769, 'Kerberos: ticket for a service', 9000, 0, { dc: true }), ev('4776', 4776, 'NTLM password check', 2000, 0, { dc: true }), ev('rest', 'Other', 'All other events, such as allowed network connections', 32000, 0),
];
const keys = f => EVENTS.filter(f).map(e => e.k);

const data = {
  start: {
    problem: 'An attacker was on the server FILE-01 on Monday. Your manager asks a simple question: which programs did they run? You search Sentinel and find sign-ins, but not one program start. Why, and could you have known before?',
    idea: 'A Windows log is like a security camera. It must be switched on, somebody decides which footage to keep, and <b>what was not kept cannot be watched later</b>.',
    points: ['<b>Write:</b> Windows must be set to record the event', '<b>Send:</b> you decide which events go to Sentinel', '<b>Gap:</b> each thing you leave out saves money and hides something. Know your gaps'],
    know: ['Choose an event set, and say what you will no longer see', 'Write and test a small filter for one event', 'Find out at which step an event was lost', 'Decide when to use forwarding and not an agent on each machine', 'Plan a forwarding subscription, and explain each choice'],
  },
  askFilter: {
    q: 'To save money, a colleague collects <b>all</b> events and adds <code>where EventID == 4625</code> to every query. What is the effect on the bill?',
    o: [
      ['It goes down, because fewer rows are shown', false, 'The query only hides rows that are already stored. Look at the last step of the figure: what do you pay for?'],
      ['None, because everything has already arrived', true, 'You pay for what arrives in the table. Only the filter in the data collection rule saves money, because it works <b>on the server</b>, before anything is sent.'],
      ['It goes up, because each query adds a filter', false, 'A filter in a query is not what costs money here. At which step of the path do costs begin?'],
    ],
  },
  askOut: {
    q: 'Minimal keeps sign-ins (4624) but leaves out sign-outs (4634). Why does that make sense for a set that looks for <b>signs of an attack</b>?',
    o: [
      ['Windows writes sign-outs to another log', false, 'Both are in the Security log, and Common collects both. So the reason is not technical. What would a sign-out tell you about a break-in?'],
      ['You can work out a sign-out from the sign-in', false, 'You cannot. A session may last a minute or a day. That is a real loss, so there must be a reason to accept it.'],
      ['Attackers never sign out', false, 'Some do, and nobody can count on it. Compare the two events: which one helps you to notice a stranger?'],
      ['There are many of them, and they seldom reveal a break-in', true, 'A stranger shows up when they come <b>in</b>. Sign-outs cost a lot and say little about that. An auditor needs them, though, to see how long someone was there.'],
    ],
  },
  askCopy: {
    q: 'Your filter collects only the start of <code>C:\\Windows\\System32\\net.exe</code>. An attacker copies that program to <code>C:\\Temp\\tool.exe</code> and runs the copy. What arrives in Sentinel?',
    o: [
      ['Nothing', true, 'The filter compares the whole value, and the copy has another path. Worse, no trace shows that something was left out. A narrow filter is cheap, and easy to avoid.'],
      ['The event, because it is the same program', false, 'The filter does not know what a program does. It compares text with text. Are the two paths equal?'],
      ['The event, with a warning about the path', false, 'A filter knows only two answers: send or do not send. Which one does it give here?'],
      ['An error, because the file has moved', false, 'The filter is valid, and it goes on working. It simply compares the path in each event with yours. What does it do when they differ?'],
    ],
  },
  example: {
    title: 'A new service on a server', q: 'Attackers like to install a service, because it can start by itself after a restart. In this made-up case, 30 servers send the set <b>Minimal</b>. Contoso wants event <b>4697</b>, service installed.',
    rows: [
      ['There is no 4697 in <code>SecurityEvent</code>.', 'Tempting: change the event set. But does Windows write the event at all? No set can send what does not exist.', 'Install a harmless test service on one server and look in its own Security log.'],
      ['The event is there, on the server.', ['So it is lost at the filter. Two ways to bring it:', '<b>Common</b> contains 4697, but also every sign-out of 30 servers, and nobody asked for those', '<b>A small filter</b> brings only 4697'], 'Keep Minimal, and add a second small rule.'],
      ['The new filter: <code>Security!*[System[(EventID=4697)]]</code>', 'If I made a typing mistake, I would get silence, and silence looks normal here. New services are rare.', 'Test it on the server where I made the event. The event comes back, so the filter works.'],
      ['A day later, 29 servers have rows of some kind in the table. One has none.', 'No 4697 would mean nothing. But no row <b>at all</b> means that this server is not sending.', 'Look for the agent on that server.'],
    ],
    end: 'first ask if Windows writes it, then add the smallest filter that brings it, then prove it with an event you made yourself.',
  },
  askDown: {
    q: 'The collector is down for one hour at noon, and then comes back. What happens to the events that 500 computers wrote in that hour?',
    o: [
      ['They are lost, because nobody received them', false, 'Forwarding copies events. Where were they written first, before any copy was sent?'],
      ['Sentinel fetches them from the computers', false, 'Only the collector has an agent. Sentinel does not know these computers. Which two sides talk to each other here?'],
      ['They wait in the local logs and arrive later', true, 'Each computer goes on where it stopped. After a long break, the oldest events are overwritten, and <b>nothing tells you</b> about the gap. So make the local log larger.'],
      ['Another computer takes over as collector', false, 'That happens only if you set up a second collector. With one, think of the place where an event is written before it is sent.'],
    ],
  },
  recall: { id: '13b', items: [
    ['An event is missing in Sentinel. In which order do you look, and why?', ['Follow the path, because a later step cannot bring what an earlier one never had:', '<b>Server:</b> does Windows write the event?', '<b>Filter:</b> is it let through?', '<b>Table:</b> does this server send anything at all?']],
    ['How do you decide between Minimal and Common?', ['Ask what the events are for:', '<b>To notice an attack:</b> Minimal is enough, and costs less', '<b>To show what each user did,</b> from sign-in to sign-out: Common']],
    ['Why does a filter in the rule save money, and a filter in a query not?', 'The rule filters on the server, before the data is sent. The query runs when everything has arrived and is paid for.'],
    ['Why does forwarding suit 800 plant computers, and what is its price?', ['Only the collector needs an agent, and Group Policy tells new computers where to send. The price:', 'The events land in WindowsEvent, so many built-in rules do not match', 'If the collector stops, no computer reports']],
  ] },
  path: {
    title: 'How an event travels', rows: [
      ['Windows', 'Windows writes the event', 'Only if the <b>audit policy</b> says so. What Windows does not write, nobody can collect.', C.off],
      ['Rule', 'The data collection rule filters', 'A <b>data collection rule (DCR)</b> is made in Azure and linked to machines. It says which events to send, and where. To create one, you need <b>Monitoring Contributor</b>.', C.az],
      ['Agent', 'The agent sends what is left', 'The <b>Azure Monitor Agent (AMA)</b> reads the log and applies the filter on the server. It installs itself on machines you add to the rule. Machines outside Azure need <b>Azure Arc</b> first.', C.agent],
      ['Table', 'The event lands in Sentinel', 'With the connector Windows Security Events via AMA, that is <code>SecurityEvent</code>. You pay for what arrives.', C.ms],
    ],
    end: 'One rule can serve many machines, and one machine can have several rules. The rule may be in another subscription, but must be in the <b>same tenant</b> as the machines.',
  },
  build: {
    title: 'Build a data collection rule', events: EVENTS,
    rules: [
      ['Password guessing', ['4625'], 'Reads 4625'], ['Security log cleared', ['1102'], 'Reads 1102'], ['Length of each session', ['4624', '4634'], 'Reads 4624 and 4634'],
      ['Unusual user behavior', ['4624', '4625', '4648', '4672', 'who', 'prog'], 'Reads 4624, 4625, 4648, 4672, 4688'], ['Kerberos ticket theft', ['4769'], 'Reads 4769'], ['NTLM password checks', ['4776'], 'Reads 4776'],
    ],
    tasks: [
      { id: '13b-common', t: 'Audit trail', on: ['az', 'dc'], q: 'Auditors want to follow each user, <b>from sign-in to sign-out</b>, on all machines. The budget is limited, so do not collect everything.', need: keys(e => e.com), allow: keys(e => e.com), show: { on: ['az', 'dc'], arc: '1', set: 'com' }, note: 'Common keeps a full trail of each user. All costs far more. Still missing: 4769 and 4776.' },
      { id: '13b-min', t: 'Warnings', on: ['az'], q: 'The servers in Azure need <b>only the likely signs of an attack</b>, with as few events as possible. Nobody needs an audit trail. Use a ready-made set.', start: { set: 'com' }, need: keys(e => e.min && !e.dc), allow: keys(e => e.min), show: { on: ['az'], arc: '', set: 'min' }, note: 'Minimal is made for this. The price: no sign-outs, no 4648, and no 4672.' },
      { id: '13b-kerb', t: 'Tickets', on: ['dc'], q: 'Common runs already. Now a rule must also see <b>event 4769, and only that one</b>. Build a <b>second</b> data collection rule for the domain controllers.', start: { set: 'cus' }, need: ['4769'], allow: ['4769'], show: { on: ['dc'], arc: '1', set: 'cus', x: 'Security!*[System[(EventID=4769)]]' }, note: 'A second small rule adds what the ready-made set leaves out. The big jump to All was not needed.' },
      { id: '13b-two', t: 'Two numbers', on: ['dc'], q: 'Now the same rule must bring <b>4769 and 4776</b>. Change the filter.', start: { on: ['dc'], arc: '1', set: 'cus', x: 'Security!*[System[(EventID=4769)]]' }, need: ['4769', '4776'], allow: ['4769', '4776'], show: { on: ['dc'], arc: '1', set: 'cus', x: 'Security!*[System[(EventID=4769 or EventID=4776)]]' }, note: 'Both arrive. Joined with "and", nothing would match, because one event never has two numbers.' },
      { id: '13b-who', t: 'One program', on: ['az'], q: 'On the servers in Azure, collect the start of <b>whoami.exe</b> and of no other program. Attackers run it to see which account they have. A colleague wrote this filter, and it is refused. Repair it. The file is <code>C:\\Windows\\System32\\whoami.exe</code>.', start: { on: ['az'], set: 'cus', x: "Security!*[System[(EventID=4688)]] and *[EventData[contains(Data, 'whoami')]]" }, need: ['who'], allow: ['who'], show: { on: ['az'], arc: '', set: 'cus', x: "Security!*[System[(EventID=4688)]] and *[EventData[Data[@Name='NewProcessName']='C:\\Windows\\System32\\whoami.exe']]" }, note: 'XPath compares whole values here, so a copy of the program in another folder would be missed.' },
      { id: '13b-all', t: 'Everything', on: ['az', 'dc'], q: 'By law, Contoso must keep <b>every event of the Security log</b>, from all machines.', need: keys(() => true), allow: keys(() => true), show: { on: ['az', 'dc'], arc: '1', set: 'all' }, note: 'All means the whole Security log, plus the AppLocker logs. It does not include the Application and System logs.' },
    ],
    end: 'The amounts are made up for this exercise. Your own servers will differ, so measure for a few days before you decide.',
  },
  look: {
    title: 'Try it: what do we collect?', tasks: [
      { id: '13b-ids', t: 'Which events', q: 'A new data collection rule was saved. Check it. <b>Count the rows for each <code>EventID</code>, with the largest number first.</b>', s: 'SecurityEvent\n| ', a: 'SecurityEvent\n| summarize Rows = count() by EventID\n| order by Rows', hint: 'Use <code>summarize</code> with <code>count()</code>, then <code>order by</code>.', note: 'Failed sign-ins (4625) lead with 66 rows. There are no sign-outs (4634) at all.' },
      { id: '13b-out', t: 'Per server', q: 'Now see it for each server. <b>For each <code>Computer</code>, make a set of the event numbers it sends.</b>', s: 'SecurityEvent\n| summarize ', a: 'SecurityEvent\n| summarize Events = make_set(EventID) by Computer', hint: '<code>make_set(EventID)</code> collects the different numbers in one cell.', note: 'Only JUMP-02 sends 4688. Without it on FILE-01, you cannot see which programs ran there.' },
      { id: '13b-proc', t: 'Worth it', q: 'Is 4688 worth its volume? <b>Show the time, <code>Account</code>, and <code>CommandLine</code> of each program start.</b>', s: 'SecurityEvent\n| where ', a: 'SecurityEvent\n| where EventID == 4688\n| project TimeGenerated, Account, CommandLine', hint: 'Filter on 4688, then <code>project</code> the three columns.', note: 'Three commands by svc-backup within 18 seconds. A backup account that looks around on JUMP-02 is a strong sign of an attack.' },
    ],
  },
  wef: {
    title: 'Forwarding, from computer to table', rows: [
      ['Computer', 'An event is written to the local log', 'This log is the only buffer. If it is full before forwarding, the oldest events are lost.', C.off],
      ['Group Policy', 'The computer asks for its orders', 'Group Policy tells it the address of the collector. The collector answers with a <b>subscription</b>: which events to send, and how fast.', C.warn],
      ['Collector', 'Events arrive at one Windows server', 'They go into its log <b>Forwarded Events</b>. Plan for about 3,000 events per second for each collector.', C.az],
      ['Agent', 'Only the collector has the agent', 'A data collection rule from the connector <b>Windows Forwarded Events</b> reads that log.', C.agent],
      ['Table', 'Events land in WindowsEvent', 'This is another table than <code>SecurityEvent</code>, also for events of the Security log.', C.ms],
    ],
    end: 'Windows Event Forwarding only passes on what exists. It cannot turn on auditing or make a log larger.',
  },
  plan: {
    title: 'Plan the forwarding',
    fields: [
      { k: 'type', t: 'Subscription type', help: 'Who starts?', o: [['src', 'Source initiated'], ['col', 'Collector initiated']] },
      { k: 'how', t: 'Computers learn of it by', o: [['gpo', 'Group Policy with the collector address'], ['list', 'A list of names on the collector']] },
      { k: 'mode', t: 'Delivery mode', help: 'How fast?', o: [['norm', 'Normal'], ['band', 'Minimize Bandwidth'], ['lat', 'Minimize Latency']] },
      { k: 'port', t: 'Sign-in and port', o: [['kerb', 'Kerberos, HTTP on 5985'], ['cert', 'Certificates, HTTPS on 5986']] },
      { k: 'agent', t: 'Agent goes on', o: [['all', 'Every computer'], ['wec', 'The collector']] },
    ],
    tasks: [
      { id: '13b-plant', t: '800 computers', q: '800 plant computers, all in the domain. New ones join each month. Agents are forbidden on them. <b>Events must arrive within a minute.</b>', start: { agent: 'all' }, want: { type: 'src', how: 'gpo', mode: 'lat', port: 'kerb', agent: 'wec' }, why: { type: 'A list of 800 names would need care every month. Let the computers come by themselves.', how: 'Group Policy reaches new computers without extra work.', mode: 'Normal can wait 15 minutes, and Minimize Bandwidth 6 hours. Minimize Latency sends every 30 seconds.', port: 'Computers in the domain can use Kerberos. The content is encrypted, also over HTTP.', agent: 'Agents are forbidden on the computers.' }, note: 'This is the usual design for a large number of computers.' },
      { id: '13b-few', t: 'Four servers', q: 'Four domain servers, always the same. The collector should <b>fetch</b> the events. A delay of up to 15 minutes is fine.', start: { type: 'src', how: 'gpo' }, want: { type: 'col', how: 'list', mode: 'norm', port: 'kerb', agent: 'wec' }, why: { type: 'If the collector fetches the events, it is the one that starts.', how: 'The collector needs the names of the servers.', mode: 'Normal is the mode where the collector fetches, at most 15 minutes late.', port: 'They are in the domain, so Kerberos works.', agent: 'With forwarding, only the collector needs it.' }, note: 'Fine for a few machines. With many, the list becomes a burden.' },
      { id: '13b-work', t: 'Not in the domain', q: '60 test computers that are <b>not in the domain</b>, on a <b>slow line</b>. Events may arrive hours later. The list changes often.', start: { port: 'kerb', mode: 'lat' }, want: { type: 'src', how: 'gpo', mode: 'band', port: 'cert', agent: 'wec' }, why: { type: 'The list changes often, so let the computers start.', how: 'The address of the collector is a policy setting. Outside the domain you set it in the local policy of each computer.', mode: 'A slow line and no hurry: send in large batches.', port: 'Kerberos needs the domain. Without it, both sides prove who they are with certificates.', agent: 'With forwarding, only the collector needs it.' }, note: 'Without a domain, the certificates are most of the work. Each computer needs one.' },
    ],
  },
  faults: {
    title: 'Forwarding is broken. Why?', items: [
      { q: 'Events of the System log arrive at the collector. Events of the Security log do not.', o: ['The collector has too many sources', 'NETWORK SERVICE may not read the log', 'The delivery mode is set to Normal'], a: 1, why: 'The Security log is more protected than the System log. Forwarding runs as the account NETWORK SERVICE, which may not read it. Add it to the group Event Log Readers on the computers.' },
      { q: 'All events are in Sentinel, but a built-in rule for event 4625 never fires.', o: ['The rule reads SecurityEvent', 'The event set is Minimal', 'The agent is out of date'], a: 0, why: 'Forwarded events are in WindowsEvent. Change the query, or use a rule that reads a common format (ASIM).' },
      { q: 'Alerts from one group of computers always come hours late.', o: ['The log of the collector is full', 'Azure Arc is missing on them', 'The mode is Minimize Bandwidth'], a: 2, why: 'This mode sends every 6 hours. Choose Minimize Latency for security events.' },
    ],
  },
};
const G = ['Where', 'What to do', 'How'], E = ['', 'Minimal', 'Common', 'All', 'Custom'], A = ['', 'Agent on each machine', 'Forwarding'], V = ['What happened', 'Event', 'Collected by'], W = ['Subscription', 'Who starts', 'What it needs', 'Made for'], M = ['', 'Who starts', 'Longest wait', 'Choose it when'];
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`, head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`, t = x => `<code>${x}</code>`;

export default {
  id: '1-3b', minutes: 50, widgets: { dcr },
  summary: 'Decide which Windows events reach Sentinel, and see what each choice costs and hides. Plan event forwarding for computers that cannot have an agent.',
  sections: [
    { id: 'path', title: 'From the server to the table', covers: [0], html: `
<p class="lede">Windows servers record sign-ins, program starts, and group changes in the <b>Security log</b>. An event can be lost at each of four steps on its way.</p>
<div data-w="steps" data-d="path"></div>
<div data-w="ask" data-d="askFilter"></div>
<p>For the filter, Microsoft offers ready-made sets. Each one answers a different question.</p>
<div class="fig"><div class="bar"><b>Four choices on the tab Collect</b></div><div class="scroll"><table class="t stk">${head(E)}<tbody>
${row(E, 'Question it answers', 'Is somebody attacking us?', 'What did each user do?', 'What happened, whatever it was?', 'Your own')}
${row(E, 'What you get', 'Likely signs of an attack', 'A full trail of each user', 'The whole Security log, and AppLocker', 'What your XPath filters match')}
${row(E, 'Volume', 'Low', 'Medium', 'High', 'You decide')}
${row(E, 'Audit trail', 'No', 'Yes', 'Yes', 'You decide')}
${row(E, 'Sign-out, 4634', 'No', 'Yes', 'Yes', 'If you add it')}
${row(E, 'Kerberos service tickets, 4769, and NTLM checks, 4776', 'No', '<b>No</b>', 'Yes', 'If you add it')}
</tbody></table></div><div class="cap"><b>Kerberos</b> and <b>NTLM</b> are the two ways Windows checks who you are in a domain.</div></div>
<div data-w="ask" data-d="askOut"></div>
<div class="fig"><div class="bar"><b>Event numbers to know</b></div><div class="scroll"><table class="t stk">${head(V)}<tbody>
${row(V, 'Sign-in worked, or failed', '4624, 4625', 'Minimal and Common')}
${row(V, 'Program started', '4688', 'Minimal and Common')}
${row(V, 'Security log cleared', '1102', 'Minimal and Common')}
${row(V, 'User created', '4720', 'Minimal and Common')}
${row(V, 'Member added to a security group', '4728, 4732, 4756', 'Minimal and Common')}
${row(V, 'Account locked', '4740', 'Minimal and Common')}
${row(V, 'Sign-in with the typed password of another account', '4648', '<b>Common only</b>')}
${row(V, 'Sign-in with administrator rights', '4672', '<b>Common only</b>')}
${row(V, 'Service installed', '4697', '<b>Common only</b>')}
${row(V, 'Kerberos ticket at sign-in, or its failed check', '4768, 4771', '<b>Common only</b>')}
</tbody></table></div><div class="cap">The set All brings every one of them. User behavior analytics reads 4624, 4625, 4648, 4672, and 4688. With Minimal, it misses two of them.</div></div>` },
    { id: 'xpath', title: 'Read and test an XPath filter', covers: [0], html: `
<p class="lede">When no ready-made set fits, choose Custom. You write a small filter in <b>XPath</b>, the filter language of the Windows event log.</p>
<div class="fig"><div class="bar"><b>Read it from left to right, like an address</b></div><div class="scroll"><table class="t stk">${head(['Part', 'Meaning'])}<tbody>
${row(['', 'Meaning'], t('Security!'), '<b>Which log</b> to read. Always first, with an exclamation mark')}
${row(['', 'Meaning'], t('*[System[(EventID=4688)]]'), '<b>Which event</b> in it, by number. Join several with ' + t('or'))}
${row(['', 'Meaning'], t("and *[EventData[Data[@Name='NewProcessName']='...']]"), '<b>Which value</b> inside that event. The field must have exactly this value')}
</tbody></table></div><div class="cap">Only XPath version 1.0 works. The functions ${t('contains')} and ${t('starts-with')} are refused.</div></div>
<h3>Test it on a server first</h3>
<p>In Sentinel, a wrong filter and a quiet server look the same: no rows. On a server, the answers differ.</p>
<ul><li><b>When:</b> before you put the filter in the rule.</li>
<li><b>How:</b> leave out the log name and the exclamation mark.</li></ul>
<pre class="l13b-code">$XPath = '*[System[(EventID=4769)]]'
Get-WinEvent -LogName 'Security' -FilterXPath $XPath</pre>
<div class="scroll"><table class="t stk">${head(['The answer', 'What it means'])}<tbody>
${row(['', 'Meaning'], 'A list of events', 'The filter works')}
${row(['', 'Meaning'], 'No events were found', 'The filter is valid. There is just no such event now')}
${row(['', 'Meaning'], 'The specified query is invalid', 'The filter has a mistake')}
</tbody></table></div>
<div data-w="ask" data-d="askCopy"></div>
<details class="deep"><summary>Limits, and where to find it</summary><div><ul class="dense">
<li>Up to 20 expressions in a box, and up to 100 boxes in a rule.</li>
<li>Where: <b>Microsoft Sentinel &gt; Configuration &gt; Data connectors &gt; Windows Security Events via AMA &gt; Open connector page &gt; Create data collection rule</b>.</li>
<li>Besides Monitoring Contributor, you need read and write permission on the workspace, and rights on the machines to install the agent.</li></ul></div></details>` },
    { id: 'build', title: 'Build the rule', covers: [0], html: `
<p class="lede">First watch how an engineer closes one gap without paying for everything. Then do it yourself.</p>
<div data-w="worked" data-d="example"></div>
<p><b>Your turn.</b> Choose machines and events, and watch two things: what your rules can see, and how much you pay for it.</p>
<div data-w="dcr" data-d="build"></div>` },
    { id: 'look', title: 'Check what arrives', covers: [0], html: `
<p class="lede">Do not wait for an attack to find your gaps. After you save a rule, ask the table which events you have, and which you do not.</p>
<div data-w="kql" data-d="look"></div>` },
    { id: 'wef', title: 'Forwarding without an agent', covers: [1], html: `
<p class="lede"><b>Windows Event Forwarding (WEF)</b> is part of Windows. Many computers send events to one server, the <b>collector</b>, and only that server needs the agent.</p>
<div data-w="steps" data-d="wef"></div>
<div data-w="ask" data-d="askDown"></div>
<div class="scroll"><table class="t stk">${head(A)}<tbody>
${row(A, 'Agent, and Azure Arc outside Azure', 'On every machine', 'Only on the collector')}
${row(A, 'Connector', 'Windows Security Events via AMA', 'Windows Forwarded Events')}
${row(A, 'Table', t('SecurityEvent'), t('WindowsEvent'))}
${row(A, 'Built-in rules', 'Match', 'Many must be changed, or read a common format (ASIM)')}
${row(A, 'Weak point', 'You must install the agent everywhere', 'If the collector stops, all go silent')}
${row(A, 'Choose it when', 'You can. This is the normal way', 'Agents are not allowed, or forwarding runs already')}
</tbody></table></div>
<h3>What forwarding needs</h3>
<div class="scroll"><table class="t stk">${head(G)}<tbody>
${row(G, 'Collector', 'Start the collector service', t('wecutil qc'))}
${row(G, 'Computers', 'Start Windows Remote Management, and set the address of the collector', 'Group Policy, setting <b>SubscriptionManager</b>')}
${row(G, 'Computers', 'Let <b>NETWORK SERVICE</b> read the Security log', 'Group <b>Event Log Readers</b>')}
${row(G, 'Line between them', 'In the domain: Kerberos. Content is encrypted, also over HTTP', 'Port 5985')}
${row(G, 'Line between them', 'Outside the domain: certificates and HTTPS', 'Port 5986')}
</tbody></table></div>` },
    { id: 'plan', title: 'Plan it, and repair it', covers: [1], html: `
<p class="lede">Two questions decide a subscription: who should start the conversation, and how long may an event wait?</p>
<div class="scroll"><table class="t stk">${head(W)}<tbody>
${row(W, '<b>Collector initiated</b>', 'The collector', 'A list with the name of each computer. Somebody must keep it up to date', 'A few machines')}
${row(W, '<b>Source initiated</b>', 'The computers', 'Only one address. A new computer gets it by Group Policy', 'Many machines')}
</tbody></table></div>
<p>The delivery mode is a trade between a busy line and a long wait.</p>
<div class="scroll"><table class="t stk">${head(['Delivery mode', ...M.slice(1)])}<tbody>
${row(M, 'Normal', 'The collector fetches', '15 minutes, or 5 events', 'A delay is fine')}
${row(M, 'Minimize Bandwidth', 'The computer sends', '6 hours', 'The line is slow')}
${row(M, 'Minimize Latency', 'The computer sends', '<b>30 seconds</b>', 'You need alerts quickly')}
</tbody></table></div>
<div data-w="form" data-d="plan"></div>
<div data-w="pick" data-d="faults"></div>
<details class="deep"><summary>Set it up, step by step</summary><div><ol class="dense">
<li>On the collector, run ${t('winrm qc -q')}, then ${t('wecutil qc /q')}. The first starts remote management, the second starts the collector service.</li>
<li>With Group Policy, start the service Windows Remote Management (WinRM) on the computers.</li>
<li>With Group Policy too, give them the address of the collector: <b>Computer Configuration &gt; Administrative Templates &gt; Windows Components &gt; Event Forwarding</b>, setting <b>SubscriptionManager</b>.</li>
<li>Add <b>NETWORK SERVICE</b> to the group <b>Event Log Readers</b> on the computers. Without it, the Security log is not sent.</li>
<li>Create the subscription in Event Viewer, or with ${t('wecutil cs file.xml')}. Check it with ${t('wecutil gr')} and its name.</li>
<li>If the collector is outside Azure, install Azure Arc. Then add it to a rule of the connector <b>Windows Forwarded Events</b>.</li></ol>
<p>Good to know:</p>
<ul class="dense"><li><b>Format:</b> choose <b>Events</b>. The other one, Rendered Text, is two to three times larger.</li>
<li><b>Existing events:</b> only new ones are sent, unless you ask for existing ones.</li>
<li><b>Size:</b> above 1,000 computers, Event Viewer becomes slow.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Minimal has no sign-outs (4634) and no audit trail.',
    'Common does not include 4769 and 4776. Add them with a custom filter.',
    'All means the Security log and AppLocker, not Application or System.',
    'contains and starts-with do not work in an XPath filter.',
    '"No events were found" means that the filter is valid.',
    'If the audit policy does not record an event, no rule can collect it.',
    'Forwarded events land in WindowsEvent, even those of the Security log.',
    'With forwarding, the Security log is sent only if NETWORK SERVICE may read it.',
  ],
  cards: [
    ['What does a data collection rule (DCR) decide?', 'Which events the agent sends from which machines, and where they go.'],
    ['Where does the filter of a data collection rule run?', 'On the machine, before anything is sent.'],
    ['What are the four choices for Windows Security events?', 'All, Common, Minimal, and Custom.'],
    ['Which event set gives a full user audit trail at medium volume?', 'Common'],
    ['Which event set has no audit trail?', 'Minimal'],
    ['Which two known events are in neither Minimal nor Common?', '4769 (Kerberos service ticket) and 4776 (NTLM check).'],
    ['What is event 4625?', 'A failed sign-in.'],
    ['What is event 4688?', 'A program was started.'],
    ['What is event 1102?', 'The Security log was cleared.'],
    ['What is event 4634, and which small set leaves it out?', 'A sign-out. Minimal leaves it out.'],
    ['How does an XPath filter for a data collection rule begin?', 'With the name of the log and an exclamation mark, such as Security!'],
    ['Which command tests an XPath filter?', 'Get-WinEvent with -FilterXPath'],
    ['Does a data collection rule have to be in the same tenant as the machines?', 'Yes. The subscription and the resource group can differ.'],
    ['What is Windows Event Forwarding (WEF)?', 'A Windows feature that sends events from many computers to one collector server.'],
    ['Which table holds forwarded events?', 'WindowsEvent'],
    ['Source initiated or collector initiated for hundreds of computers?', 'Source initiated, with the address set by Group Policy.'],
    ['Which delivery mode sends every 30 seconds?', 'Minimize Latency'],
    ['Which delivery mode sends every 6 hours?', 'Minimize Bandwidth'],
    ['Which account must be able to read the Security log for forwarding?', 'NETWORK SERVICE, through the group Event Log Readers.'],
    ['About how many events per second should you plan for each collector?', '3,000'],
  ],
  quiz: [
    { q: 'Auditors want to follow each user from sign-in to sign-out on all servers. The budget does not allow the whole Security log. Which event set do you choose?', o: ['Minimal', 'Common', 'All', 'Custom, with event 4625'], a: 1, why: 'Common holds a full user trail, including sign-outs. Minimal leaves out 4634, and All costs more than needed.' },
    { q: 'You collect the Common set. A rule for stolen Kerberos tickets reads event 4769 and never fires. What is the best fix with the least extra volume?', o: ['Change the set to All', 'Change the set to Minimal', 'Turn on Azure Arc for the servers', 'Add a rule with a filter for 4769'], a: 3, why: 'Event 4769 is not in Common. A custom XPath filter brings only that event. All would work too, but adds a great deal of volume.' },
    { q: 'This filter is refused by the data collection rule. Why?', x: "Security!*[System[(EventID=4688)]]\nand *[EventData[contains(Data,'whoami')]]", o: ['The function contains is not supported', 'Event 4688 cannot be collected', 'The log name must come last', 'The filter needs two equals signs'], a: 0, why: 'Windows supports only a small part of XPath 1.0. Compare the whole value of a named field.' },
    { q: 'You test a filter with Get-WinEvent and get "No events were found that match the specified selection criteria". What do you know?', o: ['The filter has a mistake', 'The agent is not installed', 'The filter is valid', 'The log is turned off'], a: 2, why: 'A mistake would give "The specified query is invalid". This answer means only that no such event exists on this server now.' },
    { q: 'You add a custom filter for event 4688, and it is valid. The agent works, but no 4688 arrives from any server. What do you check?', o: ['Whether the audit policy records program starts', 'Whether the workspace is in the same region', 'Whether 4688 is part of the Common set', 'Whether the servers have a collector'], a: 0, why: 'A rule can send only what Windows writes. Program starts are not recorded until the audit policy turns them on.' },
    { q: 'A plant forbids agents on its 800 computers. All are in the domain, and new ones join each month. How do you bring their Security events to Sentinel?', o: ['Azure Arc on each computer', 'A collector initiated subscription with 800 names', 'Source initiated forwarding to a collector', 'A diagnostic setting on each computer'], a: 2, why: 'Computers find the collector through Group Policy, also new ones. Only the collector needs an agent. Azure Arc is software on each computer too.' },
    { q: 'Forwarded events arrive in Sentinel. This built-in rule never fires, although many sign-ins failed. What should you change?', x: 'SecurityEvent\n| where EventID == 4625\n| summarize count() by IpAddress', o: ['Collect with the set All', 'Use the table WindowsEvent', 'Set the mode to Minimize Latency', 'Run the rule more often'], a: 1, why: 'The connector Windows Forwarded Events writes to WindowsEvent, also for events of the Security log. The field names differ too, so test the new query.' },
    { q: 'The collector receives events of the System log, but none of the Security log. What is the most likely reason?', o: ['The port 5985 is closed', 'The computers are not in the domain', 'The collector gets over 3,000 events a second', 'NETWORK SERVICE cannot read the Security log'], a: 3, why: 'Add NETWORK SERVICE to Event Log Readers on the computers. A closed port would stop all logs, not just one.' },
    { q: 'Alerts from forwarded events come up to six hours late. What do you change?', o: ['The delivery mode, to Minimize Latency', 'The format, to Rendered Text', 'The event set, to Minimal', 'The type, to collector initiated'], a: 0, why: 'Six hours is the batch time of Minimize Bandwidth. Minimize Latency sends every 30 seconds.' },
    { q: 'Which two events does the Minimal set include? (Choose two.)', o: ['4634, sign-out', '4625, failed sign-in', '4672, administrator rights at sign-in', '4769, Kerberos service ticket', '1102, Security log cleared'], a: [1, 4], why: 'Minimal keeps likely signs of an attack. 4634 and 4672 come with Common, and 4769 is in neither set.' },
    { q: 'Domain controllers in your own building are missing from the list of machines when you create the rule. What do you do first?', o: ['Install the agent on them by hand', 'Connect them to Azure Arc', 'Create the rule in another tenant', 'Set up a Linux forwarder'], a: 1, why: 'Azure must know a machine before it can be linked to a rule. After Azure Arc, the agent is installed by itself.' },
    { q: 'You need events 4769 and 4776 from the Security log. Which filter is right?', o: ['Security!*[System[(EventID=4769 and EventID=4776)]]', 'SecurityEvent | where EventID in (4769, 4776)', 'Security!*[System[(EventID=4769 or EventID=4776)]]', '*[System[(EventID=4769)]]!Security'], a: 2, why: 'The log comes first, and "or" joins the numbers. An event has one number, so "and" matches nothing. The second one is KQL.' },
    { q: 'User and entity behavior analytics should learn from Windows servers. Why is the Minimal set a poor choice?', o: ['It leaves out 4648 and 4672', 'It leaves out 4624 and 4625', 'It writes to another table', 'It works only with forwarding'], a: 0, why: 'The analysis reads 4624, 4625, 4648, 4672, and 4688. Minimal lacks two of them. Common has all five.' },
    { q: 'Laptops are often offline for weeks. After they return, some events were never forwarded. What helps?', o: ['Send the events in Rendered Text', 'Make a second collector', 'Give the laptops a larger Security log', 'Use certificates and not Kerberos'], a: 2, why: 'Until the laptop reaches the collector, its local log is the only buffer. When it is full, old events are overwritten.' },
  ],
};
