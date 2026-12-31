// Lesson 4.8a: reading logs. The log viewer (js/logs.js) shows the practice logs of a made-up company in logs.js.
// Names, times and numbers in this lesson come from there.
const C = { net: '#3451d1', host: '#0e9f8e', id: '#8e4ec6', place: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'On Wednesday morning, 2.4 GB of files have left Birchline Books, a small company. Seven systems wrote logs that night, with thousands of lines. Where do you start, and how do you prove what happened?',
    idea: 'No single log tells the story. Each one answers <b>one question</b>, so ask the question first, and then open the log that knows the answer.',
    points: ['<b>Who?</b> Sign-in and door logs', '<b>What ran?</b> Endpoint logs', '<b>Where did it go?</b> DNS, proxy, and firewall logs'],
    know: ['Name the log that answers a given question', 'Read a line you have never seen: time, who, what, from where, result', 'Filter, exclude, and count to find the one line that matters', 'Line up logs from different time zones', 'Choose between flow records and a packet capture'],
  },
  which: {
    title: 'Which log do you open first?', items: [
      { q: 'Did this user really work from the office on Tuesday?', o: ['Door badge log', 'DNS log', 'Vulnerability scan', 'Packet capture'], a: 0, why: 'Physical access logs show who came in. A sign-in shows only that somebody used the account.' },
      { q: 'Which program started the strange PowerShell window?', o: ['Firewall log', 'Endpoint log', 'Door badge log', 'Web server log'], a: 1, why: 'Endpoint logs record each program and its parent, the program that started it.' },
      { q: 'How many bytes went from the file server to an unknown address?', o: ['Sign-in log', 'Email log', 'Flow records', 'Audit log'], a: 2, why: 'Flow records count the bytes of every conversation. Many firewalls log this too.' },
      { q: 'Who changed the permissions on the finance folder?', o: ['DNS log', 'Flow records', 'Web proxy log', 'Audit log'], a: 3, why: 'An audit log records changes: who did what to which object.' },
      { q: 'Exactly which text was sent in an unencrypted web form?', o: ['Packet capture', 'Flow records', 'Dashboard', 'Door badge log'], a: 0, why: 'Only a packet capture holds the content. Flow records know who, when, and how much.' },
    ],
  },
  line: {
    title: 'One line, taken apart', rows: [
      ['When', '2026-12-08T15:31:49Z', 'Date, then time. The <b>Z</b> at the end means UTC, the world time.', C.off],
      ['Where', 'FS-01', 'The computer that <b>wrote</b> the line. Here it is the file server, not the attacker\'s computer.', C.host],
      ['What', 'event=4624', 'Windows numbers its events. 4624 is a successful sign-in, 4625 a failed one.', C.net],
      ['Who', 'user=svc-backup', 'The account that was used. That is not always the person who owns it.', C.id],
      ['From where', 'from=10.20.5.17 logon_type=3', 'The other computer, and the way in. Type 3 is over the network, type 10 is remote desktop.', C.place],
      ['Result', 'result=success', 'Read this last, and never skip it. A failure and a success tell two different stories.', C.bad],
    ],
    end: 'The names of the fields differ from product to product. The questions stay the same.',
  },
  askType: {
    q: 'At night, <code>svc-backup</code> signs in from the backup server. At 15:31 it signs in from <b>Dana\'s laptop</b>. Both lines say success. Why is the second one a problem?',
    o: [
      ['Because a service account must never sign in', false, 'It has to, or there would be no backup. What is different between the two lines?'],
      ['Because 15:31 is outside working hours', false, '15:31 UTC is 9:31 in Chicago. Look at another field than the time.'],
      ['Because a service account has fixed habits, and this breaks them', true, 'A program always signs in from the same place, at the same time. So any new origin means that somebody else has the password.'],
      ['Because Dana is not allowed to use a laptop', false, 'Dana may. But whose account was used on it?'],
    ],
  },
  askTime: {
    q: 'The door log says that Dana left at <b>17:32 CST</b>. The laptop log shows Dana\'s remote sign-in at <b>04:05 UTC</b> the next day. CST is six hours behind UTC. What does this tell you?',
    o: [
      ['Dana signed in before leaving', false, 'Put both on one clock first. 17:32 plus six hours is what in UTC?'],
      ['Dana had been gone for more than four hours', true, '17:32 CST is 23:32 UTC. The sign-in came at 04:05, about four and a half hours later. And it came from the file server, not from home.'],
      ['The two logs contradict each other, so one is wrong', false, 'They only use different clocks. What do you have to do before you compare them?'],
      ['Nothing, because the dates are different', false, 'Midnight in UTC is 6 in the evening in Chicago. Convert one of the times.'],
    ],
  },
  example: {
    title: 'A web server under attack', q: 'A shop\'s web server log has 90,000 lines for one day. You suspect an attack. This case is made up.',
    rows: [
      ['A count by address: one address made 41,000 requests. The next one made 300.', 'Large numbers can be harmless, such as a search engine. A count shows where to look, and not what it is.', 'Filter for that <b>one address</b>.'],
      ['A count by status code: 40,980 times 404, and 20 times 200.', ['404 means not found, so it is guessing names.', 'The failures are only noise', 'The <b>200</b> lines are where a guess worked'], 'Leave the noise out: filter for the address, <b>without 404</b>.'],
      ['One of the 20 lines: <code>GET /view?file=../../../etc/passwd</code> with status 200 and 1,944 bytes.', '<code>../</code> climbs out of the web folder. The server answered with data. So this one <b>succeeded</b>.', 'Note the time, keep the original log, and report a directory traversal.'],
    ],
    end: 'count to find the odd one, filter for it, then throw out the failures. What is left is what worked.',
  },
  askBig: {
    q: 'The backup server sends about 5 GB to the cloud every night. The file server normally sends nothing out. Today\'s log: <b>5.2 GB</b> from the backup server, <b>2.4 GB</b> from the file server. Which one first?',
    o: [
      ['The 5.2 GB, because it is the largest', false, 'Large is not the same as unusual. Compare it with the other nights.'],
      ['The 2.4 GB, although it is smaller', true, 'Compare with <b>normal</b>, not with zero. The backup runs each night to the same address. The file server has no reason to talk to an outside address.'],
      ['Neither, because both were allowed', false, 'The firewall allows whatever fits a rule. Does allowed mean harmless?'],
      ['Neither, because servers always send data', false, 'Some do. What does the text say about each of these two?'],
    ],
  },
  desk: {
    title: 'Birchline Books: follow the attack', end: 'All names and addresses are made up. Six lines from six logs make one story: the invoice, the script, the hidden contact, the stolen account, the empty chair, and the data.',
    tasks: [
      { id: '48a-in', t: 'Arrival', src: 'web', q: 'On Tuesday, Dana got an odd invoice by email. <b>Which line shows the file coming in?</b>', want: 'zip', find: ['web', 'dana paper'], hint: 'Look for a download by Dana from a site that belongs to no supplier. The address ends with the name of a file.',
        near: { page: 'Close. This line opens the page. The file came 11 seconds later.', mail: 'This is the bait. The message holds only a link. Which log shows what Dana did with it?', paperworks: 'That is a real invoice from a known supplier. Compare the names of the two sites letter by letter.' },
        note: 'At 14:47:41, a ZIP file of 48 KB came from <code>paper-invoices.example</code>. Status 200 means that it arrived. The site has almost the name of a real supplier.' },
      { id: '48a-run', t: 'Start', src: 'proc', q: '<b>Which line shows the "invoice" running as a program?</b>', want: 'script', find: ['proc', 'INV-20881'], hint: 'An invoice should open in a PDF reader. Look for the number of the invoice, and at the program that opened it.',
        near: { ps: 'This is the next step. Look at its parent: which program started PowerShell?' },
        note: 'The file ended in <code>.js</code>, so Windows ran it with <code>wscript.exe</code>. Two seconds later, that program started a hidden PowerShell window. Follow the parents, and you find the origin.' },
      { id: '48a-dns', t: 'Contact', src: 'dns', q: 'The laptop now reports to the attacker. <b>Tap any lookup that belongs to this contact.</b>', want: Array.from({ length: 12 }, (_, i) => `beacon${i}`), find: ['dns', 'cdn-sync'], hint: 'Count by name. People look things up at uneven times, and programs do not.',
        note: 'Twelve lookups, exactly one minute apart, always at second 05. This is a <b>beacon</b>. The name sounds harmless, but the rhythm gives it away.' },
      { id: '48a-acc', t: 'Account', src: 'auth', q: 'The attacker guesses the password of a second account. <b>Which line shows that it worked?</b>', want: 'stolen', find: ['auth', 'svc-backup 10.20.5.17 success'], hint: 'Look for several failures in a row, and then for the line that is different.',
        near: { nightly: 'This is the usual nightly backup: right account, right server, right time. Where else does this account sign in from?' },
        note: 'Four failures within a minute, then a success, from Dana\'s laptop. Event 4624 is the one that matters. The failures alone would only be an attempt.' },
      { id: '48a-door', t: 'Presence', src: 'auth', q: 'At 04:05 UTC, Dana\'s account signs in to the laptop. <b>Which line proves that Dana was not at the desk?</b>', want: 'left', find: ['door', 'dana out'], hint: 'You need to know where the <b>person</b> was, not the account. And mind the time zone of that system.',
        near: { rdp: 'This is the sign-in itself. It shows where the account was used, and not where Dana was.', next: 'This is the next morning. It does not say when Dana had left.' },
        note: 'Dana left at 17:32 CST, which is 23:32 UTC. The sign-in came four and a half hours later, by remote desktop from the file server. Physical logs help here.' },
      { id: '48a-out', t: 'Loss', src: 'fw', q: '<b>Which line shows the company\'s files leaving?</b>', want: 'out', find: ['fw', '203.0.113.44 -10.20.5.17'], hint: 'Look at the bytes sent, and ask who is on the other end. You know the bad address from the DNS log.',
        near: { cloud: 'The most bytes, but it is the nightly backup to the cloud, sent by the backup server. Which <b>other</b> server sends a lot?', small: 'Right address, but only 1,822 bytes. This is the laptop reporting in.' },
        note: 'The file server sent 2,411,724,800 bytes, about 2.4 GB, to the address from the DNS log. Port 443 looks like normal web traffic, so the port alone tells you nothing.' },
    ],
  },
  path: {
    title: 'The way of the attack through the network',
    intro: 'This is what the six lines describe. Watch who starts each conversation, and that every request gets a reply.',
    vb: [700, 300],
    nodes: [
      { id: 'pc', x: 110, y: 230, label: 'WS-ACCT-07', sub: '10.20.5.17' }, { id: 'sw', x: 350, y: 230, label: 'Switch' }, { id: 'fs', x: 590, y: 230, label: 'FS-01', sub: '10.20.1.21' },
      { id: 'fw', x: 350, y: 140, label: 'Firewall' }, { id: 'bait', x: 170, y: 44, label: 'Fake invoice site', sub: '198.51.100.62' }, { id: 'c2', x: 530, y: 44, label: 'Attacker', sub: '203.0.113.44' },
    ],
    edges: [['pc', 'sw'], ['sw', 'fs'], ['sw', 'fw'], ['fw', 'bait'], ['fw', 'c2']],
    mobile: { vb: [330, 400], pos: { bait: [92, 40], c2: [250, 40], fw: [165, 140], sw: [165, 235], pc: [80, 345], fs: [250, 345] } },
    steps: [
      { ph: 'Way in', color: '#d4890b', path: ['pc', 'sw', 'fw', 'bait'], l: 'Request', t: 'Dana follows the link in the email. The <b>proxy log</b> has this line.' },
      { ph: 'Way in', color: '#d4890b', path: ['bait', 'fw', 'sw', 'pc'], l: 'ZIP file', t: 'The reply brings the false invoice, 48 KB. It runs, and the <b>endpoint log</b> shows PowerShell.' },
      { ph: 'Contact', color: '#8e4ec6', path: ['pc', 'sw', 'fw', 'c2'], l: 'Any orders?', t: 'The laptop asks the attacker for orders, once a minute. The <b>DNS log</b> shows the rhythm.' },
      { ph: 'Contact', color: '#8e4ec6', path: ['c2', 'fw', 'sw', 'pc'], l: 'Orders', t: 'The orders come back as a <b>reply</b>. So the firewall lets them in: the laptop started the conversation.' },
      { ph: 'Next computer', color: '#3451d1', path: ['pc', 'sw', 'fs'], l: 'svc-backup', t: 'The laptop signs in to the file server with the stolen account. This traffic never meets the firewall. Only the <b>sign-in log</b> has it.' },
      { ph: 'Next computer', color: '#3451d1', path: ['fs', 'sw', 'pc'], l: 'Welcome', t: 'The server answers with a success, event 4624.', subs: { fs: '!taken over' } },
      { ph: 'Way out', color: '#c8333b', path: ['fs', 'sw', 'fw', 'c2'], l: '2.4 GB', t: 'The file server sends the files to the attacker. The <b>firewall log</b> counts the bytes.' },
      { ph: 'Way out', color: '#c8333b', path: ['c2', 'fw', 'sw', 'fs'], l: 'Received', t: 'Only small confirmations come back. Much out and little in is the typical shape of stolen data.' },
    ],
  },
  recall: { id: '48a', items: [
    ['An account signed in at night. Why is that not proof that the person did it?', 'A log shows which <b>account</b> was used. For the person, you need another source, such as the door log, a camera, or the origin of the sign-in.'],
    ['You have 100,000 lines. How do you find the one that matters?', ['In three steps:', '<b>Count</b> by address, user, or result to find the odd one', '<b>Filter</b> for it', '<b>Leave out</b> what failed or what is known']],
    ['Why do you convert times before anything else?', 'Systems write in different time zones. Without one clock, the order of events is wrong, and with it the whole story.'],
    ['When are flow records not enough?', 'When you need the <b>content</b>. They show who talked to whom, when, and how much. What was said is only in a packet capture.'],
    ['Why should logs be copied to another system at once?', 'An attacker with administrator rights can clear the local log. The copy in the central system is out of reach.'],
  ] },
};
const LOGT = ['Log type', 'Answers', 'Typical source'];

export default {
  id: '4-8a', minutes: 45,
  summary: 'Follow an attack through seven logs, line by line. Know which log answers which question, and how to find one line among thousands.',
  data,
  sections: [
    { id: 'types', title: 'Which log knows the answer', covers: [0], html: `
<p class="lede">Do not learn these as a list. Learn the question that each type answers.</p>
${T(LOGT, [
  ['<b>Access and accounting: logical</b>', 'Which account used which system or file?', 'File server, VPN, applications'],
  ['<b>Access and accounting: physical</b>', 'Who came through which door?', 'Badge readers, visitor list'],
  ['<b>Authentication</b>', 'Who signed in, from where, and did it work?', 'Windows security log, identity provider'],
  ['<b>Endpoint</b>', 'Which programs ran, and what started them?', 'EDR on laptops and servers'],
  ['<b>Device</b>', 'What happened to this piece of equipment?', 'Router, switch, phone, printer'],
  ['<b>Server</b>', 'What did the system and its services do?', 'Windows event log, Linux syslog'],
  ['<b>Application</b>', 'What did users do inside one program?', 'Web server, database, payroll'],
  ['<b>Network</b>', 'Which addresses talked, and how much?', 'Firewall, IDS/IPS, DNS, proxy'],
  ['<b>Communication</b>', 'Who wrote to whom, and when?', 'Email gateway, chat, phone system'],
  ['<b>Audit</b>', 'Who changed what?', 'Admin portals, directory, databases'],
  ['<b>Metadata</b>', 'What do we know about the data, without its content?', 'Email headers, file dates, photo location'],
])}
<div data-w="pick" data-d="which"></div>` },
    { id: 'line', title: 'Read any line', covers: [0], html: `
<p class="lede">Every product writes its logs differently. The questions you ask of a line are always the same.</p>
<pre class="l48a-line">2026-12-08T15:31:49Z FS-01 event=4624 user=svc-backup from=10.20.5.17 logon_type=3 result=success</pre>
<div data-w="steps" data-d="line"></div>
<div data-w="ask" data-d="askType"></div>
<h3>Codes worth knowing</h3>
<p>You can look up rare codes. These appear everywhere, so know them by heart:</p>
${T(['Where', 'Code', 'Meaning'], [
  ['<b>Windows security log</b>', '<code>4624</code>, <code>4625</code>', 'Sign-in worked, sign-in failed'],
  ['', '<code>4740</code>', 'Account locked out'],
  ['', '<code>4720</code>', 'User account created'],
  ['', '<code>1102</code>', 'The audit log was cleared. Treat it as an alarm'],
  ['<b>Web server or proxy</b>', '<code>200</code>', 'It worked, and data was sent'],
  ['', '<code>301</code>, <code>302</code>, <code>304</code>', 'Moved, or not changed since the last visit'],
  ['', '<code>401</code>, <code>403</code>, <code>404</code>', 'Not signed in, not allowed, not found'],
  ['', '<code>500</code>', 'The server failed. Many in a row can mean that somebody is trying things'],
])}
<details class="deep"><summary>Syslog severity, 0 to 7</summary><div><p>Syslog marks each message with a number. <b>Lower is worse.</b> It is on the exam: lesson 4.4 has an example for each.</p><ol start="0">
<li>Emergency</li><li>Alert</li><li>Critical</li><li>Error</li><li>Warning</li><li>Notice</li><li>Informational</li><li>Debug</li></ol></div></details>` },
    { id: 'time', title: 'One clock for all', covers: [0, 2], html: `
<p class="lede">Two logs can only be compared on the same clock. So convert first, and compare then.</p>
${T(['Event', 'In the log', 'In UTC'], [
  ['Dana leaves the building', 'Door: 8 Dec, 17:32 CST', '<b>8 Dec, 23:32</b>'],
  ['Dana\'s account signs in', 'Laptop: 9 Dec, 04:05 UTC', '<b>9 Dec, 04:05</b>'],
])}
<div data-w="ask" data-d="askTime"></div>
<ul><li><b>Same time everywhere:</b> let all devices take their time from NTP (Network Time Protocol). A clock that is five minutes off puts events in the wrong order.</li>
<li><b>One time zone:</b> store logs in UTC. Convert only for people who read them.</li></ul>` },
    { id: 'parse', title: 'From thousands of lines to one', covers: [2], html: `
<p class="lede">Nobody reads 90,000 lines. You ask the log to do the work.</p>
${T(['Technique', 'What it does', 'Use it when'], [
  ['<b>Filter</b>', 'Shows only lines with a word', 'You know the user, address, or file'],
  ['<b>Exclude</b>', 'Hides lines with a word', 'Known, normal lines are in the way'],
  ['<b>Count</b>', 'Adds up lines for each value', 'You do not know yet what to look for'],
  ['<b>Sort</b>', 'Puts the largest or the first on top', 'You look for the most bytes, or the first event'],
  ['<b>Split into fields</b>', 'Cuts a line into time, user, address', 'You want to count or compare one part'],
  ['<b>Correlate</b>', 'Joins logs by a shared value, such as an address', 'One log shows only a part of the story'],
])}
<div data-w="worked" data-d="example"></div>
<h3>The same on the command line</h3>
<p>On Linux, small programs are chained with <code>|</code>. Each one passes its result to the next. Point at one, or tap it, to see its job.</p>
<pre class="code">$ grep "10.20.5.17" auth.log
$ grep -v "result=success" auth.log
$ awk '{print $5}' auth.log | sort | uniq -c | sort -nr</pre>
<ul><li><b>Line 1</b> filters for one address, and <b>line 2</b> leaves out what worked.</li>
<li><b>Line 3</b> takes the fifth field of each line and counts equal ones, the most frequent first.</li>
<li><b>Regular expressions</b> describe a pattern: <code>[0-9]+</code> means one or more digits.</li></ul>` },
    { id: 'desk', title: 'Follow the attack', covers: [0, 2], html: `
<p class="lede">Now it is your case. Six questions, seven logs, one line each time.</p>
${T(['Name', 'Address', 'What it is'], [
  ['<b>WS-ACCT-07</b>', '10.20.5.17', 'Laptop of Dana Whitfield, accounts payable'],
  ['<b>FS-01</b>', '10.20.1.21', 'File server'],
  ['<b>BK-01</b>', '10.20.1.10', 'Backup server. Each night it signs in to FS-01 as <code>svc-backup</code>'],
])}
<div data-w="logdesk" data-d="desk"></div>
<div data-w="pflow" data-d="path"></div>
<div data-w="ask" data-d="askBig"></div>
<div class="callout trap"><b>One more line</b> At 04:31, <code>svc-backup</code> cleared the audit log of FS-01. The other lines survived only because each log is <b>copied to a central system</b> at once.</div>` },
    { id: 'sources', title: 'More than logs', covers: [1], html: `
<p class="lede">Logs show what a system chose to write down. Other sources fill the gaps.</p>
${T(['Source', 'Shows', 'Limits'], [
  ['<b>Vulnerability scan</b>', 'Which weaknesses the attacker could have used', 'What was open, not what was used'],
  ['<b>Automated report</b>', 'A summary at fixed times, such as failed sign-ins of the week', 'Hides details, and comes late'],
  ['<b>Dashboard</b>', 'The state right now, and trends', 'A starting point, not evidence'],
  ['<b>NetFlow, IPFIX</b>', 'Who talked to whom, when, on which port, and how many bytes', 'No content'],
  ['<b>Packet capture</b>', 'Everything that crossed the wire, with content', 'Huge. Encrypted content stays unreadable'],
  ['<b>Surveillance footage</b>', 'Who was really there', 'Often overwritten after days or weeks'],
  ['<b>Security tools</b>', 'Alerts from antivirus, EDR, IDS, or DLP', 'Only what the tool recognizes'],
])}
<ul><li><b>NetFlow</b> comes from Cisco. <b>IPFIX</b> is the open standard, based on NetFlow version 9. Think of a phone bill: every call, but not a word of it.</li>
<li><b>A packet capture</b> is the recording of the call. Wireshark and tcpdump make and read them.</li></ul>
<div class="callout trap"><b>Exam trap</b> "How much data was sent?" needs flow records. "What was in it?" needs a packet capture.</div>` },
  ],
  traps: [
    'A sign-in log names the account, not the person.',
    'Failed attempts are noise. Look for the success that follows them.',
    'NetFlow and IPFIX hold no content. Only a packet capture does.',
    'Convert to one time zone before you compare two logs.',
    'The largest number is not always the problem. Compare with what is normal for that system.',
    'Event 1102 means that somebody cleared the Windows audit log.',
    'Port 443 does not prove normal web traffic. Attackers use it because it is open everywhere.',
    'A vulnerability scan shows what could be attacked, not what was attacked.',
  ],
  cards: [
    ['Which log shows which program started another one?', 'The endpoint log. It records each program and its parent.'],
    ['Which log proves that a person was in the building?', 'The physical access log, such as badge readers. Camera footage helps too.'],
    ['What does Windows event 4624 mean?', 'A successful sign-in.'],
    ['What does Windows event 4625 mean?', 'A failed sign-in.'],
    ['What does Windows event 1102 mean?', 'The audit log was cleared.'],
    ['What does Windows event 4740 mean?', 'An account was locked out.'],
    ['What does the Z at the end of a time stamp mean?', 'The time is in UTC.'],
    ['Logon type 3 or 10: which one is remote desktop?', 'Type 10. Type 3 is over the network, such as a file share.'],
    ['What do flow records contain?', 'Who talked to whom, when, on which ports, and how many bytes. No content.'],
    ['What is IPFIX?', 'The open standard for flow records, based on NetFlow version 9.'],
    ['When do you need a packet capture?', 'When you need the content of the traffic, or every detail of a connection.'],
    ['What is a beacon?', 'Regular contact from an infected computer to the attacker\'s server.'],
    ['How do you spot a beacon in a DNS log?', 'The same name again and again, at even intervals.'],
    ['What is metadata?', 'Data about data: sender, time, size, or location, without the content.'],
    ['What does an audit log record?', 'Changes: who did what to which object, and when.'],
    ['Many 404 answers to one address: what is likely?', 'Somebody is guessing names of pages or files.'],
    ['Why do all devices use NTP?', 'So that their clocks agree and events can be put in the right order.'],
    ['Why send logs to a central system at once?', 'An attacker can clear the local log, but not the copy.'],
    ['What does grep -v do?', 'It hides the lines that contain the pattern.'],
    ['What does it mean to correlate logs?', 'To join lines from several logs through a shared value, such as an address or a user.'],
  ],
  quiz: [
    { q: 'An analyst must find out how much data a server sent to an outside address last week. The content is not needed, and storage is limited. Which source fits best?', o: ['Full packet capture', 'Flow records', 'Vulnerability scan', 'Endpoint process log'], a: 1, why: 'Flow records count the bytes of each conversation and need little space. A packet capture would also work, but takes far more storage.' },
    { q: 'What does this log most likely show?', x: '09:14:02 amy   from 198.51.100.9 FAIL\n09:14:03 ben   from 198.51.100.9 FAIL\n09:14:05 carla from 198.51.100.9 FAIL\n09:14:06 derek from 198.51.100.9 OK', o: ['Password spraying that found an account', 'A user who forgot a password', 'An account lockout policy at work', 'Impossible travel'], a: 0, why: 'One address tries many accounts, one time each, and derek gives way. A forgetful user would fail with one account.' },
    { q: 'An employee says: "I was at home when my account opened those files at the office PC." Which source helps most to check this?', o: ['The DNS log of the office', 'The last vulnerability scan', 'The badge reader log', 'The firewall rule list'], a: 2, why: 'The question is about the person, not the account. A physical access log shows who came into the building.' },
    { q: 'A firewall logs in UTC. A door system logs in local time, five hours behind UTC. The door opened at 22:10 local time. Which firewall time matches?', o: ['17:10 the same day', '22:10 the same day', '05:10 the next day', '03:10 the next day'], a: 3, why: 'Local time is five hours behind, so add five hours: 22:10 becomes 03:10 on the next day. 17:10 comes from subtracting.' },
    { q: 'What happened on this workstation?', x: 'outlook.exe  started winword.exe\nwinword.exe  started powershell.exe\npowershell.exe connected to 203.0.113.8', o: ['A normal Windows update', 'A document from an email ran a command', 'A user opened PowerShell from the menu', 'A brute force attack on the email account'], a: 1, why: 'Follow the parents: mail program, document, PowerShell, outside address. Word has no normal reason to start PowerShell.' },
    { q: 'On a server, the security log is empty before 02:14, and the first line is event 1102. What should the analyst conclude?', o: ['The server was installed at 02:14', 'Logging stopped because the disk was full', 'Somebody cleared the log', 'The clock of the server is wrong'], a: 2, why: 'Event 1102 says that the audit log was cleared. The next step is the copy in the central log system.' },
    { q: 'A web server log has 60,000 lines from one address with status 404 and 12 with status 200. Where should the analyst look first?', o: ['At the 12 lines with status 200', 'At the first of the 404 lines', 'At the lines of all other addresses', 'At the last line of the log'], a: 0, why: 'The 404 lines are guesses that failed. The 200 lines show what the attacker got.' },
    { q: 'A computer looks up the same unknown name every 300 seconds, day and night. What does this suggest?', o: ['DNS cache poisoning', 'A user who visits a favorite site', 'A slow internet connection', 'Malware that contacts its server'], a: 3, why: 'People are irregular, and programs are not. An even rhythm to an unknown name is typical for a beacon.' },
    { q: 'An investigator needs the exact text that was sent through an unencrypted web form. Which source holds it?', o: ['NetFlow records', 'A packet capture', 'A SIEM dashboard', 'The DNS log'], a: 1, why: 'Only a packet capture records the content. NetFlow knows addresses, ports, times, and sizes.' },
    { q: 'Which command shows how often each address appears in a file that holds one address per line?', o: ['grep -v address file', 'cat file | cut -c1', 'sort file | uniq -c', 'tail -f file'], a: 2, why: 'uniq -c counts equal lines that stand next to each other, so the file is sorted first. grep -v only hides lines.' },
    { q: 'What is the best reason to send all logs to a central system at once?', o: ['An attacker on the server can\'t change the copy', 'The servers no longer need the right time', 'Local logs may then be turned off', 'It makes encryption unnecessary'], a: 0, why: 'Whoever takes over a server can clear its log. The copy is out of reach, and logs from many systems can be connected.' },
    { q: 'What does this line show?', x: 'GET /img?name=../../../../etc/shadow 403', o: ['A directory traversal that worked', 'An SQL injection that failed', 'A normal request for a picture', 'A directory traversal that was refused'], a: 3, why: 'The ../ parts try to leave the web folder. Status 403 means that the server did not allow it.' },
    { q: 'Which two facts can be read from email metadata without opening the message?', o: ['The text of the message', 'The sending server', 'The mood of the writer', 'The time it was sent', 'The content of an attachment'], a: [1, 3], why: 'Metadata describes the message: sender, servers, time, and size. The text and the attachment are content.' },
    { q: 'An unknown account got administrator rights yesterday. Which log most directly shows who gave them?', o: ['Flow records', 'The web proxy log', 'The audit log of the directory', 'The endpoint process log'], a: 2, why: 'An audit log records changes to accounts and permissions, and who made them.' },
  ],
};
