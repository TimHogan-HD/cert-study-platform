// Lesson 1.1a: the goals of security. The incident desk is in fig-1-1a.js.
const C = { c: '#3451d1', i: '#8e4ec6', a: '#0e9f8e', warn: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// In the cases: the three goals, and the four things that make a person answerable.
const goal = a => ({ l: 'Which goal is broken?', a, o: [['Confidentiality', 'Ask who could <b>read</b> something. Does the evidence show a reader who should not be there?'], ['Integrity', 'Ask whether data was <b>changed</b>. Does the evidence show a wrong or altered value?'], ['Availability', 'Ask whether people could still <b>use</b> it. Does the evidence show that something was out of reach?']] });
const step = a => ({ l: 'Which one is it about?', a, o: [['Authentication', 'This is about proving who you are at sign-in. Is the sign-in itself the problem here?'], ['Authorization', 'This is about what an account may do. Is a permission the problem here?'], ['Accounting', 'This is about the record of who did what. Is the record the problem here?'], ['Non-repudiation', 'This is about a person who denies an action. Does anybody deny something here?']] });

const data = {
  start: {
    problem: 'Three calls before lunch at Birchline Books: the shop is down, a price list has wrong prices, and Sales can open the salary file. Everybody shouts "security problem". What do you do about each?',
    idea: 'Do not start with a tool. First ask <b>which goal is broken</b>. Each goal has its own controls, and a control for one goal does little for another.',
    points: ['<b>Someone could read it:</b> confidentiality', '<b>Someone changed it:</b> integrity', '<b>Nobody can use it:</b> availability'],
    know: ['Name the broken goal from the evidence, and choose a control that fits it', 'Tell a failed sign-in from a missing permission', 'Explain why a shared account or a shared key proves nothing about a person', 'Set rights with least privilege, and build layers of defense', 'Explain how Zero Trust decides on a single request'],
  },
  askRansom: {
    q: 'An attacker <b>copies</b> the customer files, and then encrypts them on the server. Birchline restores everything from last night\'s backup within an hour. Which goal is still broken?',
    o: [
      ['Availability', false, 'People could work again after an hour. What did the backup not undo?'],
      ['Integrity', false, 'The restored files are the good version. Think about the copy that the attacker has.'],
      ['Confidentiality', true, 'No backup can bring back a copy. Outsiders have read the data, and that stays so. Backups help availability, not secrecy.'],
      ['None, because the backup worked', false, 'The backup repaired the server. Where else are the files now?'],
    ],
  },
  askDenied: {
    q: 'Lena signs in with password and phone code, and it works. Then the campaign folder says <b>Access denied</b>. A colleague wants to reset the password. Why does this not help?',
    o: [
      ['The password must first expire', false, 'The password was accepted a minute ago. At which step did the system say no?'],
      ['The system knows who Lena is, but that account has no right to the folder', true, 'Authentication worked. Authorization said no. So change the <b>permission</b>, for example the group, and not the password.'],
      ['The phone code was wrong', false, 'Then the sign-in would have failed. What happened after it?'],
      ['The folder is damaged', false, 'A damaged folder gives a different error. Who decides whether an account may open something?'],
    ],
  },
  askShared: {
    q: 'Two partners use one <b>shared secret key</b> to seal their orders. One of them denies an order. The seal is correct. Why can a judge still not say who made it?',
    o: [
      ['Both have the same key, so either of them could have made it', true, 'The seal shows that the order is unchanged and came from one of the two. For one person, you need a key that <b>only that person</b> has: a digital signature.'],
      ['A seal does not show changes', false, 'It does. A changed order would not match. What about the question of who made it?'],
      ['The key was too short', false, 'The length does not matter here. How many people hold this key?'],
      ['Orders must be encrypted first', false, 'Encryption hides the content. Does it say who wrote it?'],
    ],
  },
  example: {
    title: 'A stolen tablet', q: 'A tablet for stock counts has been stolen from a Birchline store. The thief knows no PIN. The app on it was still signed in as <code>store2</code>.',
    rows: [
      ['The storage is encrypted, and the screen was locked.', 'The thought "stolen, so the data is out" comes quickly. But who can read it without the PIN?', 'Confidentiality <b>most likely holds</b>. Still end the open session, in case someone gets past the lock.'],
      ['The stock list lives on the server. Another tablet shows it at once.', 'The device is gone, the service is not.', 'Availability holds. A lost device is a cost, not an outage.'],
      ['The log shows changes to the stock by <code>store2</code> on the day before. Four people use that name.', ['Who made them?', 'The log names an account, not a person', 'Nobody can be asked'], '<b>Accounting</b> is broken, and it was so before the theft. Give each person an account.'],
    ],
    end: 'ask all the questions one by one, and look for evidence for each. The loud problem is not always the real one.',
  },
  desk: {
    title: 'Practice: six security incidents', hint: 'Read, tap, decide', save: 'desk', rowq: 'Tap the line that proves it:', end: 'Names, addresses, and lines are made up. In the first three cases a goal is broken. In the last three, ask which step around the account it is about.',
    cases: [
      { id: '11a-shop', t: 'Shop', mono: true, q: 'Customers complain about the online shop. What happened?', ctx: [['System', 'WEB-01'], ['Reported by', 'Lena Ortiz, sales']],
        rows: ['09:58 GET /books 200 OK 142 ms', '10:00 login user=n.patel result=success', '10:01 requests per second: 48,200 (normal: 40)', '10:02 GET /books 503 Service Unavailable'], want: [2, 3], miss: 'This line looks like a normal day. Look for something far from normal, or for an error.',
        ask: [goal(2), { l: 'Which control fits best?', a: 1, o: [['Encrypt the disks of the server', 'That stops someone from reading a stolen disk. Will the shop answer again?'], ['Filter and limit the flood of requests', ''], ['Sign the web pages', 'A signature shows changes. Nothing was changed here.'], ['Ask customers for a second factor', 'The flood needs no sign-in at all, so a second factor does not touch it.']] }],
        note: 'This is a DDoS attack: a flood of requests keeps real customers out. That is <b>availability</b>, so choose a control that keeps the service up.' },
      { id: '11a-price', t: 'Prices', mono: true, q: 'Books for $48.00 sell for $4.80 today. What happened to the price list?', ctx: [['File', 'prices.csv'], ['Reported by', 'Theo Novak, finance']],
        rows: ['07:00 export prices.csv sha256=9c1e44...', '07:05 copy to transfer folder, 212 KB', '07:30 import prices.csv sha256=e07b2a...', '07:31 import finished, 5,120 rows'], want: [2], near: { 0: 'This is the fingerprint before the trip. It proves nothing alone. Compare it with a later line.' }, miss: 'This line would look the same with a good file. What tells you that two files are not the same?',
        ask: [goal(1), { l: 'Which control fits best?', a: 2, o: [['A second web server', 'Then two servers would show the wrong price. That helps when one server fails.'], ['Encrypt the transfer folder', 'That keeps readers out. The import would still accept a changed file.'], ['Sign the file, and check it before the import', ''], ['A daily backup of the shop', 'You could go back afterwards, but the wrong prices would go live first.']] }],
        note: 'The two hashes differ, so the file was changed between export and import. That is <b>integrity</b>. A signature check stops the import, and also shows who made the file.' },
      { id: '11a-pay', t: 'Salaries', mono: true, q: 'Someone in Sales knows what everybody earns. How could that happen?', ctx: [['Folder', 'FS-01, HR, Salaries'], ['Reported by', 'Grace Lin, HR']],
        rows: ['Owner: g.lin (HR)', 'HR-Team: read, write', 'Everyone: read', 'Last backup: 02:00, complete'], want: [2], near: { 1: 'HR needs these rights for its work. Is there someone on the list who does not?' }, miss: 'That is as it should be. Look for the entry that lets too many people in.',
        ask: [goal(0), { l: 'Which control fits best?', a: 3, o: [['More frequent backups', 'A backup brings files back. It does not decide who reads them.'], ['A hash of the salary file', 'A hash shows changes. Nobody has changed the file.'], ['A faster file server', 'The folder works fine. It works for too many people.'], ['Give access to the HR group only', '']] }],
        note: 'Everyone in the company could read the folder. That is <b>confidentiality</b>. Fix the permission, and give only what each job needs: <b>least privilege</b>.' },
      { id: '11a-folder', t: 'Denied', mono: true, q: 'Lena can\'t open the campaign folder. Which step says no?', ctx: [['User', 'l.ortiz'], ['Computer', 'WS-SALES-03']],
        rows: ['08:02:10 password accepted user=l.ortiz', '08:02:21 phone code accepted user=l.ortiz', '08:02:22 session started WS-SALES-03', '08:04:40 open Campaign denied: not in group'], want: [3], miss: 'This step worked. Look for the step that did not.',
        ask: [step(1), { l: 'What do you do?', a: 0, o: [['Ask the folder owner, then add Lena to its group', ''], ['Reset the password', 'The password was accepted. A new one gives no new rights.'], ['Make Lena an administrator', 'That works, and also opens everything else. It breaks least privilege.'], ['Register the phone again', 'The phone code was accepted too. Look at the last line.']] }],
        note: 'Sign-in worked, the permission is missing. That is <b>authorization</b>. The owner of the folder decides, and the group gives exactly this right.' },
      { id: '11a-front', t: 'Refund', mono: true, q: 'A refund of $900 looks wrong. Theo wants to know who made it.', ctx: [['System', 'Cash desk, store 2'], ['On shift', 'Three people']],
        rows: ['17:40 login user=frontdesk from=TILL-2', '17:52 refund 900.00 by=frontdesk', '18:00 lock user=frontdesk', 'Note: password of frontdesk is on the desk'], want: [1, 0, 3], miss: 'Locking the screen is good. Look for the reason why nobody can say <b>who</b> it was.',
        ask: [step(2), { l: 'Which control fits best?', a: 2, o: [['A longer password for frontdesk', 'Then three people share a longer password. The log still says frontdesk.'], ['Delete old log lines sooner', 'Then you know even less.'], ['A personal account for each person', ''], ['A second cash desk', 'That helps when one breaks. It names nobody.']] }],
        note: 'The log is complete, and still useless: three people are one name. <b>Accounting</b> needs a unique account for each person.' },
      { id: '11a-deny', t: 'Order', q: 'Partner Jon Ross says about an order: "That was not me." What would settle it?', ctx: [['Amount', '$18,400'], ['Partner', 'Pine Street Fair']], rowq: 'Tap the row that leaves the question open:',
        rows: [['Order', '2,000 books, to be sent to Pine Street'], ['Received', 'December 3, 14:12, through the partner page'], ['Sealed with', 'A key that both companies hold'], ['Check of the seal', 'Correct, the order is unchanged']], want: [2], near: { 3: 'This proves that nobody changed the order. It does not say who made it.' }, miss: 'Nobody argues about this. What should prove <b>who</b> ordered?',
        ask: [step(3), { l: 'Which control fits best?', a: 1, o: [['Encrypt the order', 'Then nobody else can read it. Jon can still deny it.'], ['A digital signature with Jon\'s own private key', ''], ['A stronger shared key', 'However strong it is, two companies hold it. Either could have made the seal.'], ['A copy of the order in the backup', 'You would have the same order twice, and the same open question.']] }],
        note: 'Only Jon holds Jon\'s private key, so a signature can be shown to a third party. That is <b>non-repudiation</b>.' },
    ],
  },
  depth: {
    title: 'Defense in depth, layer by layer', rows: [
      ['Layer 1', 'Mail filter: missed', 'The sender is new and on no list, so the message reaches Sam in the warehouse.', C.warn],
      ['Layer 2', 'Training: missed', 'Sam expects a parcel and opens the link. This happens to everybody some day.', C.warn],
      ['Layer 3', 'Web filter: missed', 'The website is one hour old. The filter does not know it yet.', C.warn],
      ['Layer 4', 'Endpoint protection: held', 'The file tries to start a hidden program. This behavior is blocked, whatever the file is called.', C.a],
      ['Layer 5', 'Least privilege: not needed today', 'Had it run, it would only have had the rights of Sam\'s account, and not those of an administrator.', C.off],
    ],
    end: 'Three layers failed, and nothing happened. The layers are of <b>different kinds</b>, so one trick does not pass them all.',
  },
  askDepth: {
    q: 'A company puts a <b>second, identical firewall</b> with the same rules behind the first one and calls it defense in depth. What does an attack that passes the first one do?',
    o: [
      ['It stops at the second one, because two are stronger', false, 'The second has the same rules and the same flaws. What will it decide about the same traffic?'],
      ['It becomes slower, and gives up', false, 'The delay is tiny. Compare the rules of the two.'],
      ['It is stopped if the first one breaks down', false, 'That is about a broken device. Here the first one works, and lets it pass.'],
      ['It passes the second one too', true, 'Same rules, same decision. A twin helps when a device <b>breaks</b>: that is redundancy. Depth needs a different kind of control.'],
    ],
  },
  zt: {
    title: 'One request under Zero Trust',
    intro: 'Lena opens the orders app from a desk in the office. Being inside the building counts for nothing.',
    vb: [700, 290],
    nodes: [
      { id: 'pc', x: 90, y: 215, label: 'WS-SALES-03', sub: 'Lena' }, { id: 'pep', x: 350, y: 215, label: 'Enforcement', sub: 'the gate' }, { id: 'app', x: 610, y: 215, label: 'Orders app' }, { id: 'pdp', x: 350, y: 60, label: 'Decision point', sub: 'policy' },
    ],
    edges: [['pc', 'pep'], ['pep', 'app'], ['pep', 'pdp']],
    mobile: { vb: [330, 360], pos: { pdp: [165, 46], pep: [165, 180], pc: [78, 320], app: [255, 320] } },
    steps: [
      { ph: 'Ask', color: C.c, path: ['pc', 'pep'], l: 'Orders, please', t: 'The request reaches the <b>policy enforcement point</b>. It stands in the way of every request.' },
      { ph: 'Ask', color: C.i, path: ['pep', 'pdp'], l: 'May Lena?', t: 'It asks the <b>policy decision point</b>, and sends what it knows: user, device, and place.' },
      { ph: 'Ask', color: C.i, path: ['pdp', 'pep'], l: 'Yes, this once', t: 'Second factor passed, laptop is healthy, Sales may use this app. The answer is yes, for <b>this session</b> and this app only.' },
      { ph: 'Use', color: C.a, path: ['pc', 'pep', 'app'], l: 'Show orders', t: 'Only now is the way open. Lena reaches one app, and not the whole network.' },
      { ph: 'Use', color: C.a, path: ['app', 'pep', 'pc'], l: 'The orders', t: 'The reply comes back the same way. Everything on it is encrypted, also inside the building.' },
      { ph: 'Something changes', color: C.bad, path: ['pdp', 'pep'], l: 'Stop it', t: 'Ten minutes later the laptop reports malware. The decision point takes its yes <b>back</b>.' },
      { ph: 'Something changes', color: C.bad, path: ['pep', 'pc'], l: 'Session ended', t: 'The gate closes in the middle of the session. A yes from the morning is not a yes for the day.', subs: { pc: '!not healthy' } },
    ],
  },
  askZt: {
    q: 'A thief plugs a laptop into a network socket in a meeting room. The company follows <b>Zero Trust</b>. What does the thief reach?',
    o: [
      ['Everything, because the socket is inside the building', false, 'That is the old picture: outside is bad, inside is good. What does a gate check before each request?'],
      ['No app, because the place alone gives no access', true, 'No known user, no managed device, so the answer is no. The inside network is treated like the internet.'],
      ['Everything except the servers with a password', false, 'There is a check before every resource, not only before some. What is missing from this laptop?'],
      ['Nothing, because Zero Trust switches off all sockets', false, 'It is not about sockets. A cable may well work. What does the thief need next?'],
    ],
  },
  sort: {
    title: 'Which principle is it?', buckets: ['Least privilege', 'Defense in depth', 'Zero Trust'], items: [
      ['Omar may reset passwords, but not change servers', 'Least privilege', 'It limits the rights of one account to the job.'],
      ['A mail filter, then training, then endpoint protection', 'Defense in depth', 'Several different layers stand behind each other.'],
      ['A device in the office is checked like one at home', 'Zero Trust', 'The place gives no trust.'],
      ['The backup program may read files, but not delete them', 'Least privilege', 'Programs get only what they need too.'],
      ['Access ends when the laptop is no longer healthy', 'Zero Trust', 'A decision is checked again during the session.'],
      ['A lock on the server room, and encrypted disks inside', 'Defense in depth', 'If the lock fails, the encryption still holds.'],
    ],
  },
  recall: { id: '11a', items: [
    ['A system was attacked. Why do you first ask which goal is broken?', 'Because each goal has its own controls. Encryption does not bring a website back, and a backup does not bring a secret back.'],
    ['Somebody can\'t open a file. How do you tell authentication from authorization?', ['Look at where the no comes from:', 'The sign-in is refused: <b>authentication</b>', 'Sign-in works, the file is refused: <b>authorization</b>']],
    ['Why does a shared account break accounting?', 'The log names the account, not the person. With several people behind one name, nobody can be held responsible.'],
    ['Why does a digital signature give non-repudiation, and a shared key not?', 'Only one person has the private key. A shared key is held by two or more, so any of them could have done it.'],
    ['Why are two identical firewalls not defense in depth?', 'The same trick passes both. Depth needs layers of different kinds, so that one flaw does not open them all.'],
    ['What does Zero Trust change for a laptop in the office?', 'The place counts for nothing. User, device, and situation are checked for each session, and again while it runs.'],
  ] },
};
const desk = (el, d) => import('./fig-1-1a.js').then(m => m.goaldesk(el, d));

export default {
  id: '1-1a', minutes: 40,
  summary: 'Find out which security goal an incident has broken, and choose the control that fits. You work through six cases, and follow one request through Zero Trust.',
  data,
  widgets: { goaldesk: desk },
  sections: [
    { id: 'cia', title: 'Confidentiality, integrity, and availability', covers: [1], html: `
<p class="lede">Confidentiality, integrity, and availability are the three goals of security. Together they are called <b data-noacr>CIA</b>.</p>
${T(['Goal', 'Question', 'Broken by', 'Protected by'], [
  ['<b>Confidentiality</b>', 'Who can <b>read</b> it?', 'A wrong permission, a stolen laptop, someone listening on the network', 'Encryption, access control, MFA'],
  ['<b>Integrity</b>', 'Is it <b>unchanged</b> and correct?', 'A changed invoice, an edited log', 'Hashes, digital signatures, version control'],
  ['<b>Availability</b>', 'Can the right people <b>use</b> it now?', 'DDoS, ransomware, a power cut', 'Backups, a second server, UPS, patches'],
])}
<h3>How the exam says it</h3>
<ul><li><b>Unauthorized disclosure:</b> confidentiality.</li>
<li><b>Unauthorized modification:</b> integrity.</li>
<li><b>Disruption of access:</b> availability.</li></ul>
<p>One attack can break several goals. Ransomware is the best example:</p>
<div data-w="ask" data-d="askRansom"></div>
<div class="callout note"><b>The goals compete</b> Locking an account after three wrong passwords protects secrets. But now an attacker can lock people out on purpose, so it costs availability.</div>` },
    { id: 'aaa', title: 'Authentication, authorization, and accounting', covers: [2], html: `
<p class="lede">AAA stands for three steps, always in this order. A fourth one comes before them.</p>
${T(['Step', 'Question', 'Lena at 08:02'], [
  ['Identification', 'Who do you say you are?', 'Types <code>l.ortiz</code>'],
  ['<b>1. Authentication</b>', 'Can you <b>prove</b> it?', 'Password and phone code'],
  ['<b>2. Authorization</b>', 'What <b>may</b> you do?', 'Sales folders yes, salary folder no'],
  ['<b>3. Accounting</b>', 'What <b>did</b> you do?', 'The log keeps sign-in, files, and session length'],
])}
<p>A sign-in server for Wi-Fi writes one line for each step. It uses UTC, six hours ahead of Chicago:</p>
<pre class="code">14:02:11Z AUTH  accept user=l.ortiz
14:02:11Z AUTHZ user=l.ortiz role=staff
23:31:40Z ACCT  stop session=34169s</pre>
<ul><li><b>AUTH</b> is authentication: the proof was accepted.</li>
<li><b>AUTHZ</b> is authorization: Lena gets the staff network, and nothing more.</li>
<li><b>ACCT</b> is accounting: the session lasted 34,169 seconds, about nine and a half hours.</li></ul>
<div data-w="ask" data-d="askDenied"></div>
<details class="deep"><summary>Two protocols for this job <span class="tag">beyond</span></summary><div>${T(['', 'RADIUS', 'TACACS+'], [
  ['<b>Typical use</b>', 'Letting users into Wi-Fi and VPN', 'Letting administrators into routers and switches'],
  ['<b>Transport</b>', 'UDP 1812 for authentication and authorization, UDP 1813 for accounting', 'TCP 49'],
  ['<b>What it hides</b>', 'In its classic form only the password', 'The whole body of the message'],
  ['<b>The three steps</b>', 'Authentication and authorization come together', 'All three are separate'],
])}</div></details>` },
    { id: 'deny', title: 'Non-repudiation', covers: [3], html: `
<p class="lede"><b>Non-repudiation</b> means that a person can't credibly deny an action. The proof must convince a third party, also later.</p>
${T(['Proof', 'What it shows', 'Can one person deny it?'], [
  ['<b>Hash</b>', 'The file is unchanged', 'Yes. Anybody can make a hash'],
  ['<b>Shared key</b>', 'It came from someone who has the key', 'Yes. Two or more people have it'],
  ['<b>Shared account</b>', 'The account was used', 'Yes. Several people know the password'],
  ['<b>Digital signature</b>', 'It was made with the private key of one person', '<b>No.</b> Nobody else has that key'],
])}
<p>Authentication convinces <b>the system</b>, now. Non-repudiation convinces <b>a judge</b>, next year.</p>
<div data-w="ask" data-d="askShared"></div>` },
    { id: 'desk', title: 'Practice: six cases', covers: [1, 2, 3], html: `
<p class="lede">Every case gives you evidence. Find the line that proves it, name what failed, and choose the control.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="goaldesk" data-d="desk"></div>` },
    { id: 'limit', title: 'Limit the damage', covers: [0, 5], html: `
<p class="lede">Some control will fail one day. Two principles make sure that this is not the end.</p>
<h3>Least privilege: small rights</h3>
<p>Every user, program, and device gets only the access that its task needs. A stolen account can then do little.</p>
<ul><li><b>Example:</b> Omar at the help desk resets passwords for staff. So Omar gets that one right, and not the domain administrator role.</li>
<li><b>Also for programs:</b> the backup account may read files. It has no reason to sign in to laptops.</li></ul>
${T(['Often mixed up', 'The question it answers'], [
  ['<b>Least privilege</b>', 'How <b>much</b> may this account do?'],
  ['<b>Need to know</b> <span class="tag">beyond</span>', 'Does this person need this <b>information</b> for the job?'],
  ['<b>Separation of duties</b> <span class="tag">beyond</span>', 'Must a <b>second person</b> take part, such as in a payment?'],
  ['<b>Just-in-time access</b>', '<b>For how long</b> does the right last?'],
])}
<h3>Defense in depth: several layers</h3>
<p>Different layers stand behind each other: rules and training, doors, network, computers, applications, and the data itself.</p>
<div data-w="steps" data-d="depth"></div>
<div data-w="ask" data-d="askDepth"></div>` },
    { id: 'zt', title: 'Zero Trust', covers: [4], html: `
<p class="lede">The old idea was a wall: outside is dangerous, inside is safe. Zero Trust gives no trust for the <b>place</b>.</p>
<h3>Three principles</h3>
${T(['Principle', 'In practice'], [
  ['<b>Verify explicitly</b>', 'Check user, device health, place, and behavior before each session. All traffic is encrypted, also inside'],
  ['<b>Use least privilege</b>', 'Open one app for one session, and not the whole network'],
  ['<b>Assume breach</b>', 'Act as if an attacker is already inside: small zones, log everything, check again'],
])}
<div data-w="pflow" data-d="zt"></div>
<h3>The parts and their names</h3>
<p>The names come from the NIST guide on Zero Trust, SP 800-207.</p>
${T(['Part', 'Job'], [
  ['<b>Policy engine</b>', 'Decides: grant, deny, or take back'],
  ['<b>Policy administrator</b>', 'Carries the decision out: opens or closes the way'],
  ['<b>Policy decision point (PDP)</b>', 'The two above together'],
  ['<b>Policy enforcement point (PEP)</b>', 'Stands in the way of the traffic, and lets it pass or stops it'],
  ['<b>Control plane</b>', 'Where these parts talk to each other and decide'],
  ['<b>Data plane</b>', 'Where the real traffic of the app flows, after a yes'],
  ['<b>Implicit trust zone</b>', 'The area behind the gate, where nobody checks again. Keep it as small as possible'],
])}
<div data-w="ask" data-d="askZt"></div>
<div data-w="sorter" data-d="sort"></div>
<div class="callout trap"><b>Exam trap</b> Zero Trust is not a product, and it does not mean "no access". It means: no access <b>without a check</b>. The architecture is in lesson 3.2b.</div>` },
  ],
  traps: [
    'Encryption protects confidentiality. For integrity, you need a hash, a signature, or an encryption mode that also checks for changes.',
    'A backup restores availability. It does not undo a leak.',
    '"Access denied" after a good sign-in is authorization, not authentication.',
    'A hash shows that something changed, not who did it.',
    'A shared key or a shared account never gives non-repudiation.',
    'Two identical devices are redundancy. Defense in depth needs different kinds of controls.',
    'Least privilege is about how much an account may do. Separation of duties is about a second person.',
    'Zero Trust checks again during a session. One good sign-in in the morning is not enough.',
  ],
  cards: [
    ['What does CIA stand for in security?', 'Confidentiality, integrity, and availability.'],
    ['Which goal does "unauthorized disclosure" break?', 'Confidentiality.'],
    ['Which goal does "unauthorized modification" break?', 'Integrity.'],
    ['Which goal does a DDoS attack break?', 'Availability.'],
    ['Name two controls for integrity.', 'Hashes and digital signatures. Version control and file integrity monitoring help too.'],
    ['Name two controls for availability.', 'Backups and redundancy. A UPS and patches help too.'],
    ['What are the three As, in order?', 'Authentication, authorization, accounting.'],
    ['What is identification?', 'Saying who you are, such as typing a user name. It proves nothing yet.'],
    ['What is authentication?', 'Proving who you are, for example with a password and a code.'],
    ['What is authorization?', 'The decision about what an account may do.'],
    ['What is accounting?', 'The record of what an account did, and for how long.'],
    ['What does accounting need to be useful?', 'A unique account for each person.'],
    ['What is non-repudiation?', 'A person cannot credibly deny an action later.'],
    ['Which control gives non-repudiation?', 'A digital signature, because only one person has the private key.'],
    ['What is least privilege?', 'Only the access that a task needs, for users, programs, and devices.'],
    ['What is defense in depth?', 'Several different layers of protection, so that one failure does not mean a breach.'],
    ['Defense in depth or redundancy: what is the difference?', 'Redundancy keeps a service running when a part breaks. Depth stops an attacker when a control fails.'],
    ['What are the three short principles of Zero Trust?', 'Verify explicitly, use least privilege, assume breach.'],
    ['What does a policy enforcement point do?', 'It stands in the path of the traffic, and opens or closes it.'],
    ['Which two parts form the policy decision point?', 'The policy engine, which decides, and the policy administrator, which carries it out.'],
    ['Control plane or data plane: where does the app traffic flow?', 'In the data plane. The control plane is where the decision is made.'],
    ['What is an implicit trust zone?', 'The area behind the last check, where everything is trusted. It should be as small as possible.'],
  ],
  quiz: [
    { q: 'An employee opens a spreadsheet on a shared drive and sees the home addresses of all customers, which the job does not require. Which security goal has been violated?', o: ['Integrity', 'Confidentiality', 'Availability', 'Non-repudiation'], a: 1, why: 'Someone can read data without a need for it. Nothing was changed, and the file is available, even to too many people.' },
    { q: 'A technician checks a firmware file before installing it. What does the output show?', x: '$ sha256sum -c firmware.sha256\nfirmware.bin: FAILED\nsha256sum: WARNING: 1 computed checksum\ndid NOT match', o: ['The file is encrypted with an unknown key', 'The maker of the file is not trusted', 'The server of the maker is not available', 'The file is not the one the hash was made from'], a: 3, why: 'A hash is about integrity. If it does not match, the file is different or damaged. It says nothing about who made it.' },
    { q: 'A user passes the sign-in with a smart card and a PIN, but the payroll application shows "You do not have permission". Which of the following should the administrator check first?', o: ['The role of the user in the application', 'The certificate on the smart card', 'The number of failed PIN attempts', 'The log settings of the application'], a: 0, why: 'Authentication worked. The message is about authorization, so check the role or group. The card and the PIN were already accepted.' },
    { q: 'A company wants to be able to prove in court that a certain manager approved a contract. Which of the following is the best choice?', o: ['A SHA-256 hash of the contract', 'An encrypted copy of the contract', 'A digital signature by the manager', 'A code made with a key that the department shares'], a: 2, why: 'Only the manager has the private key. A shared key can be used by the whole department, and a hash can be made by anybody.' },
    { q: 'Three nurses use one account on a ward computer. A record was deleted. Which of the following is affected most by the shared account?', o: ['Authorization', 'Accounting', 'Availability', 'Confidentiality'], a: 1, why: 'The log shows the account, not the person. The account was allowed to delete, so authorization worked as configured.' },
    { q: 'An attacker gets the password of a contractor. The contractor could only read one project folder, so the attacker gets little. Which principle limited the damage?', o: ['Non-repudiation', 'Redundancy', 'Defense in depth', 'Least privilege'], a: 3, why: 'The account had only the rights its task needed. Defense in depth would be further layers, which the text does not mention.' },
    { q: 'Which of the following is the best example of defense in depth for a file server?', o: ['A locked room, network rules, file permissions, and encrypted disks', 'Two power supplies, two disks, and two network cards in the server', 'Two firewalls of the same model that share one set of rules', 'A backup every hour, every night, and every weekend'], a: 0, why: 'These are four layers of different kinds. The second set of parts and the backups help availability, but they are not layers against an attacker.' },
    { q: 'A company moves to Zero Trust. Which of the following changes for an employee whose laptop is connected by cable in the main office?', o: ['The laptop is trusted because the cable is inside', 'The laptop no longer needs an update', 'The user and the laptop are checked like anywhere else', 'The user signs in once and keeps access for the whole week'], a: 2, why: 'In Zero Trust, the network location gives no trust. Long access without new checks is what it wants to avoid.' },
    { q: 'In a Zero Trust design, which component sits in the path of the traffic and starts or ends the connection?', o: ['The policy engine', 'The enforcement point', 'The policy administrator', 'The control plane'], a: 1, why: 'The enforcement point is the gate. The engine decides, and the administrator tells the gate what to do.' },
    { q: 'An analyst reads these lines from a sign-in server. Which one is about authorization?', x: 'A AUTH  accept user=o.reyes\nB AUTHZ user=o.reyes role=helpdesk\nC ACCT  start user=o.reyes\nD ACCT  stop user=o.reyes time=5400s', o: ['Line A', 'Line C', 'Line D', 'Line B'], a: 3, why: 'Line B gives the user a role, so it says what the user may do. Line A is the proof of identity. C and D are the record.' },
    { q: 'After a storm, a data center runs on batteries and then on a generator. Customers notice nothing. Which goal did these controls protect?', o: ['Availability', 'Integrity', 'Confidentiality', 'Accounting'], a: 0, why: 'The service stayed usable. No data was read or changed by the storm.' },
    { q: 'A bank locks each account after three wrong passwords. An attacker now enters wrong passwords for thousands of customers on purpose. Which of the following is the result?', o: ['The attacker can read the accounts of the customers', 'The balances of the customers are changed', 'The customers can no longer sign in', 'The customers can deny their payments'], a: 2, why: 'The control protects confidentiality, but here the attacker uses it against availability. No account was opened, and nothing was changed.' },
    { q: 'A user has access to an application. Ten minutes later, the device reports malware, and the access ends at once. Which Zero Trust idea does this show?', o: ['Trust is based on the network segment', 'Access is checked again while it is in use', 'Every user must be an administrator', 'All applications share one session'], a: 1, why: 'Access depends on the current state, also of the device. The segment gives no trust in this model.' },
    { q: 'Which two controls mainly protect integrity?', o: ['A digital signature on an update', 'A second internet line', 'Full disk encryption on laptops', 'File integrity monitoring on a server', 'A generator in the basement'], a: [0, 3], why: 'Both show whether something was changed. The line and the generator help availability, and disk encryption helps confidentiality.' },
  ],
};
