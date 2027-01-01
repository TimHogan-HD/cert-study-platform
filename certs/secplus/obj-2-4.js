// Lesson 2.4: types of vulnerabilities and attack surfaces. The walk through the company is in fig-2-4.js.
const C = { hid: '#8e4ec6', bad: '#c8333b', known: '#d4890b', fix: '#0e9f8e' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'The scanner at Birchline Books reports 140 missing patches. Marcus installs them all. A week later, a customer finds the staff list on the open internet. What did the scanner miss?',
    idea: 'A patch repairs only what the <b>vendor</b> got wrong. Most weak spots come from somewhere else. Ask of each one:',
    points: ['<b>Is there a fix?</b> Install it, or replace the product', '<b>Did we set it up wrongly?</b> No patch will help', '<b>Does anybody know that it exists?</b> If not, find it first'],
    know: ['Tell unsupported, unpatched, obsolete, and unmanaged systems apart', 'Explain a race condition with time-of-check and time-of-use', 'Say why deleting a leaked password from the code is not enough', 'Protect a system against a flaw that has no patch yet', 'Name the weak spots of an office, a server room, and a cloud account'],
  },
  askOld: {
    q: 'Two servers have the same flaw. On A, the patch has been waiting for three months. On B, the vendor stopped all updates two years ago. Why do they need <b>different</b> plans?',
    o: [
      ['B is older, so its flaw is more serious', false, 'It is the same flaw. What can you do on A this afternoon that you can\'t do on B?'],
      ['A can be patched today, and for B there will never be a patch', true, 'A is <b>unpatched</b>: do it. B is <b>unsupported</b>: replace it, and until then keep it in a separate network.'],
      ['A is managed by the vendor, and B by the company', false, 'Both are yours. Who still makes updates for each of them?'],
      ['B is safe, because attackers have forgotten it', false, 'Old systems are popular, since their flaws stay open forever. What is missing for B?'],
    ],
  },
  race: {
    title: 'Race condition (TOC/TOU)',
    intro: 'A gift card holds $50. A thief sends two orders at the same moment. Watch when the shop <b>checks</b> and when it <b>uses</b>.',
    lanes: ['Order 1', 'Shop server', 'Order 2'], scen: [{ name: 'Race', steps: [
      { a: 0, b: 1, l: 'Pay $50 with card 881', t: 'The first order arrives at 10:15:02.114.' },
      { a: 1, b: 1, l: 'Balance is $50, fine', t: '<b>Time-of-check</b> for order 1. The balance has not been changed yet.' },
      { a: 2, b: 1, l: 'Pay $50 with card 881', t: 'The second order arrives two milliseconds later.' },
      { a: 1, b: 1, l: 'Balance is $50, fine', t: '<b>Time-of-check</b> for order 2. It still sees the old balance, so this check is worthless.' },
      { a: 1, b: 0, l: 'Paid', t: '<b>Time-of-use</b> for order 1. The balance is now $0.' },
      { a: 1, b: 2, l: 'Paid', t: '<b>Time-of-use</b> for order 2. The shop has given away $100 for a card of $50.' },
    ] }],
  },
  askRace: {
    q: 'How does a programmer stop the double payment?',
    o: [
      ['Check the balance twice before paying', false, 'Both checks can still happen before the first payment. What must not happen between check and use?'],
      ['Use a faster server', false, 'The gap gets shorter, but it stays. A thief simply tries more often.'],
      ['Limit gift cards to $25', false, 'The loss gets smaller, and the flaw stays. How can check and use become one?'],
      ['Lock the card, so that check and payment are one single step', true, 'The second order has to wait. When its turn comes, the balance is $0, and it is refused. Programmers call such a step <b>atomic</b>.'],
    ],
  },
  askOpen: {
    q: 'A door controller asks a server whether a badge is valid. The server is down. The program catches the error and <b>opens the door</b>. What is the weakness?',
    o: [
      ['The server should never be down', false, 'Every server fails some day. What should the program do on that day?'],
      ['It fails open: an error counts as permission', true, 'An attacker only has to cause the error. Access should <b>fail closed</b>. Only the way out must stay open, because people come first in a fire.'],
      ['The badge numbers are too short', false, 'The badge was never checked. Look at what happens after the error.'],
      ['The program shows too much in its error message', false, 'That is the other classic mistake. Here nobody reads a message. What does the door do?'],
    ],
  },
  zero: {
    title: 'The life of a zero-day', rows: [
      ['Unknown', 'The flaw exists, and nobody knows it', 'It has been in the program since the day it was written.', C.hid],
      ['Zero-day', 'Attackers find it first', 'The vendor has had <b>zero days</b> to fix it. Scanners do not look for it, and there is no patch.', C.bad],
      ['Known', 'The vendor learns about it and warns', 'Still a zero-day, because there is no patch. But now you can act: turn a function off, or block the attack.', C.known],
      ['Patch', 'The vendor delivers the fix', 'From now on, it is an ordinary flaw. Attackers compare old and new to see what was repaired.', C.fix],
      ['Your turn', 'You install the patch', 'Until you do, your system is simply <b>unpatched</b>. Many attacks happen in this last phase.', C.known],
    ],
    end: 'So "zero-day" does not mean new or bad. It means: no patch exists yet.',
  },
  askZero: {
    q: 'A flaw in the VPN gateway is being attacked, and the vendor has no patch yet. What helps <b>today</b>?',
    o: [
      ['Wait for the patch, because nothing else can be done', false, 'You can\'t repair the flaw. But can you make it harder to reach, or notice its use?'],
      ['Scan the gateway for viruses each hour', false, 'A scanner looks for known files. How would it know something that nobody knew yesterday?'],
      ['Use the workaround of the vendor, limit access, and watch its behavior', true, 'You make the target smaller and look for odd <b>behavior</b> instead of known signs. If all fails, you turn it off for a while.'],
      ['Install the last patch again', false, 'It does not contain this fix. What does the vendor offer until then?'],
    ],
  },
  example: {
    title: 'A key in public code', q: 'A web agency gets an email: "Your cloud key is on a public code site." This case is made up.',
    rows: [
      ['The file <code>deploy.sh</code> holds the key. The project has been public since Friday.', 'Deleting the file is the first impulse. But somebody has already read it, and programs search for keys all day.', 'Treat the key as <b>stolen</b>.'],
      ['The key still works.', ['Deleting the line does not change that.', 'Old versions stay in the history of the project'], '<b>Make a new key, and turn the old one off.</b> This comes first.'],
      ['The cloud log shows a sign-in with this key from an unknown address on Saturday.', 'So it was used. Now this is an incident, not only a cleanup.', 'Tell security, and check what was read or created.'],
      ['The code needs a key again tomorrow.', 'The same mistake waits.', 'Keep it in a <b>secrets vault</b>, and let a tool search the code for keys before it is saved.'],
    ],
    end: 'replace the secret first, then look for its use, then clean the code.',
  },
  askShadow: {
    q: 'The sales team stores customer lists in a free file app that IT never saw. Marcus blocks it. One week later, they use another one. What was missing?',
    o: [
      ['A stricter block list', false, 'There are thousands of such apps. Why does the team want one at all?'],
      ['A good approved way to share files', true, 'Shadow IT shows a need. When the approved way is easy, few people look for another one. Then a block works as well.'],
      ['A punishment for the team', false, 'Then they hide it better, and you know even less. What did they want to get done?'],
      ['Nothing, because the data is public anyway', false, 'Customer lists are not public. Who makes a backup of them, and who sees a theft?'],
    ],
  },
  askBucket: {
    q: 'A cloud folder with staff data was open to everybody. A colleague says: "The cloud provider must pay, <b>security is their job</b>." Is that right?',
    o: [
      ['Yes, because the data was on the provider\'s disks', false, 'The disks were safe. Who decided that everybody may read this folder?'],
      ['Yes, unless the company paid extra for security', false, 'The price does not change who sets the permissions. Who can change them?'],
      ['No, because public folders are not a weakness', false, 'For a price list, that is fine. What was in this one?'],
      ['No, the provider protects the cloud, and the customer sets who may read', true, 'This setting is yours. It is a <b>misconfiguration</b>, so no patch and no provider will correct it.'],
    ],
  },
  remedy: {
    title: 'What repairs it?', buckets: ['A patch', 'A setting', 'New code', 'A replacement'],
    items: [
      ['A cloud folder that everybody can read', 'A setting', 'The storage works as designed. Only the permission is wrong.'],
      ['A server where the update of March is missing', 'A patch', 'The vendor has already delivered the fix.'],
      ['A program whose vendor no longer exists', 'A replacement', 'Nobody will ever write an update for it.'],
      ['A shop that shows its database query after an error', 'New code', 'The company wrote the shop, so its developers must repair it.'],
      ['A router that still has its factory password', 'A setting', 'The router is fine. Somebody has to choose a new password.'],
      ['A radio lock that can only use WEP', 'A replacement', 'It can do nothing better, so no setting helps.'],
    ],
  },
  walk: {
    title: 'Find the vulnerabilities', end: 'All items are made up. Not every name in the list is needed.',
    lists: [
      { id: '24-server', t: 'Server room', q: 'Marcus has written down six things. <b>Name the weakness of each one.</b>',
        names: ['Cryptographic vulnerability', 'Needless service', 'Shadow IT', 'Stale credentials', 'Unmanaged system', 'Unpatched system', 'Unsupported product', 'Zero-day'],
        rows: [
          { n: 'Label printing', x: 'LabelMaker 4.2, vendor closed in 2022', f: 'It works every day.', a: 'Unsupported product', why: 'Who would write an update for it?', near: { 'Unpatched system': 'Unpatched means that a patch is waiting. Can there be one here?', 'Zero-day': 'No flaw is mentioned. What is missing is the vendor.' } },
          { n: 'FS-01', x: '3 updates waiting, oldest 94 days', f: 'The file server was "too busy" for a restart.', a: 'Unpatched system', why: 'What is waiting there, and for how long?', near: { 'Unsupported product': 'The vendor still sends updates. Who has not installed them?', 'Zero-day': 'For a zero-day, no patch exists. Here there are three.' } },
          { n: 'WEB-01', x: 'LISTEN 0.0.0.0:23 telnet', f: 'Nobody has used it since the server was set up.', a: 'Needless service', why: 'Which door is open, and who needs it?', near: { 'Cryptographic vulnerability': 'Telnet does send passwords in plain text. But nobody uses it, so what is the simplest answer?' } },
          { n: 'VM "test-old"', x: 'not in inventory, owner: unknown', f: 'It runs, but nobody updates or watches it.', a: 'Unmanaged system', why: 'Who takes care of this machine?', near: { 'Shadow IT': 'Shadow IT is brought in by staff outside IT. This machine runs on our own host, and nobody cares for it.', 'Unpatched system': 'Probably also true. But why has nobody patched it?' } },
          { n: 'Old mail relay', x: 'protocol: TLS 1.0, cipher: 3DES', f: 'A partner asked for it in 2015.', a: 'Cryptographic vulnerability', why: 'What do you know about TLS 1.0 and 3DES?', near: { 'Unsupported product': 'The product may be fine. Look at how it encrypts.' } },
          { n: 'svc-fax', x: 'last logon 2023-02-11, enabled, admin', f: 'The fax machine was thrown away.', a: 'Stale credentials', why: 'This is not a machine but an account. When was it last used?', near: { 'Unmanaged system': 'Close, but svc-fax is an account and not a system.' } },
        ], note: 'FS-01 can be fixed today. The label software needs a replacement and a separate network until then. Telnet and svc-fax cost nothing: turn them off. And whatever is not in the inventory will be missed by every scan.' },
      { id: '24-office', t: 'Office', q: 'Now Marcus walks through the office and the stores. <b>Name the weakness of each item.</b>',
        names: ['Mobile device', 'Obsolete system', 'Rogue device', 'Shadow IT', 'Stale credentials', 'Unpatched system', 'Wireless communication', 'Zero-day'],
        rows: [
          { n: 'Under a desk', x: 'port 14: unknown router, Wi-Fi "desk5"', f: 'Nobody has permission for it, and nobody admits it.', a: 'Rogue device', why: 'Is this box allowed to be in the network?', near: { 'Wireless communication': 'It does send Wi-Fi. But the main problem is that it is there at all.', 'Shadow IT': 'Close. Shadow IT mostly means apps and services. What do you call an unknown box in the network?' } },
          { n: 'Marketing', x: 'pays for "QuickBoard" by credit card', f: 'Customer plans are in it. IT has never heard of it.', a: 'Shadow IT', why: 'Who chose this service, and who knows about it?', near: { 'Rogue device': 'It is a service on the internet, not a box in the network.' } },
          { n: 'Theo\'s phone', x: 'jailbreak: yes, apps from unknown store: 3', f: 'It receives company email.', a: 'Mobile device', why: 'What does a jailbreak do to the protection of the phone?', near: { 'Rogue device': 'IT knows this phone. The problem is its state.' } },
          { n: 'Store 2', x: 'Wi-Fi: WEP, password unchanged since 2011', f: 'The cash register uses it.', a: 'Wireless communication', why: 'How old is WEP, and how fast can it be broken?', near: { 'Obsolete system': 'WEP is obsolete, that is true. Which area does it belong to: the register, or the radio?' } },
          { n: 'Order terminal', x: 'text screens over a phone line, built 1998', f: 'The whole industry has moved to web orders.', a: 'Obsolete system', why: 'Is it broken, or has the world moved on?', near: { 'Unpatched system': 'There is nothing to install. The technology itself is outdated.' } },
          { n: 'PDF reader', x: 'attacks since yesterday, fix: none yet', f: 'All other updates are installed.', a: 'Zero-day', why: 'Is there a patch that you could install?', near: { 'Unpatched system': 'Everything available is installed. Whose turn is it?' } },
        ], note: 'IT did not know about the router and QuickBoard, so nobody protected them. Take the router off first: it opens a way around the firewall. For the PDF reader, use the workaround and watch closely.' },
      { id: '24-cloud', t: 'Cloud and code', q: 'Nora shows the web shop and the cloud account. <b>Name the weakness of each item.</b>',
        names: ['Hardcoded secret', 'Identity provider', 'Large language model', 'Malicious update', 'Public object storage', 'Race condition', 'Unpatched system', 'Unsafe exception handling'],
        rows: [
          { n: 'config.py', x: 'db_password = "Winter2026!"', f: 'The file is saved with the rest of the code.', a: 'Hardcoded secret', why: 'Who can read this line?', near: { 'Public object storage': 'Nothing says that the file is public. It is a problem even inside the company.' } },
          { n: 'Checkout page', x: 'Error in /srv/shop/pay.py line 88: SELECT * FROM cards', f: 'Every visitor sees this after a wrong date.', a: 'Unsafe exception handling', why: 'What does an attacker learn from this message?', near: { 'Hardcoded secret': 'No password is shown. But the program talks too much after an error.' } },
          { n: 'Gift cards', x: '10:15:02.114 card=881 ok\n10:15:02.116 card=881 ok', f: 'The card had money for one order.', a: 'Race condition', why: 'Look at the two times. When was the balance checked?' },
          { n: 'Backup folder', x: 'GET /hr-export.csv requester=Anonymous 200', f: 'It lies in the cloud storage of the shop.', a: 'Public object storage', why: 'Who is Anonymous, and what does 200 mean?', near: { 'Hardcoded secret': 'This is about a file that everybody can load. Look at the requester.' } },
          { n: 'Admin sign-in', x: 'MFA reset by phone, caller not checked', f: 'One account opens all cloud apps.', a: 'Identity provider', why: 'Which system signs you in to everything?', near: { 'Unsafe exception handling': 'No program made a mistake here. A person reset the key to everything.' } },
          { n: 'Shop chatbot', x: 'reads customer mail, may issue refunds', f: 'Nobody approves what it does.', a: 'Large language model', why: 'What kind of software reads free text and acts on it?', near: { 'Malicious update': 'No update is involved. What reads the mails of strangers here?' } },
        ], note: 'Not one of these six is solved by a vendor patch. They need better code, correct settings, and rules for who may do what. This is why the scanner in Marcus\'s story missed the staff list.' },
    ],
  },
  recall: { id: '24', items: [
    ['Unsupported and unpatched: what is the difference?', ['It is about the vendor:', '<b>Unpatched:</b> a patch exists, but it was not installed', '<b>Unsupported:</b> there will be no more patches']],
    ['Explain time-of-check and time-of-use with an example.', 'A program checks the balance of a card and pays later. If the balance changes between the two, the check is worthless.'],
    ['A password was in public code. Why do you replace it before you clean the code?', 'Somebody has already read it, and it stays in the history. Only a new password makes the old one useless.'],
    ['What can you do against a zero-day?', ['No patch exists, so work around it:', 'Follow the workaround of the vendor', 'Make the system harder to reach', 'Watch for odd behavior']],
    ['Why does no patch help against a misconfiguration?', 'The product does what it was told. The setting is wrong, so only a new setting and a regular check help.'],
  ] },
};

export default {
  id: '2-4', minutes: 45,
  summary: 'Where weak spots come from: old systems, code, settings, forgotten accounts, and the cloud. You walk through a company and name eighteen of them.',
  data,
  widgets: { weakspots: (el, d) => import('./fig-2-4.js').then(m => m.weakspots(el, d)) },
  sections: [
    { id: 'old', title: 'Unpatched, unsupported, and misconfigured', covers: [0, 1], html: `
<p class="lede">Four words sound alike and mean four different things. The question is always: can it still be patched, and by whom?</p>
${T(['Term', 'Meaning', 'Is there a patch?', 'What to do'], [
  ['<b>Unpatched system</b>', 'The fix exists, but nobody has installed it', 'Yes', 'Install it'],
  ['<b>Unsupported product</b>', 'The vendor has stopped making updates', 'No more', 'Replace it. Until then, separate it from the network'],
  ['<b>Obsolete system</b>', 'Its technology is outdated, although it may still run', 'Usually no', 'Plan the replacement, add other protection'],
  ['<b>Unmanaged system</b>', 'Nobody in IT takes care of it', 'Nobody knows', 'Find it, then manage it or remove it'],
])}
<ul><li><b>Example:</b> normal support for Windows 10 ended on October 14, 2025. From that day on, it was an unsupported product.</li></ul>
<div data-w="ask" data-d="askOld"></div>
<h3>Ports and services</h3>
<p>Every open port is a door, and a program waits behind it. This is how a Linux server lists its doors, shortened to two columns:</p>
<pre class="code">$ ss -tln
State  Local Address:Port
LISTEN       0.0.0.0:22
LISTEN       0.0.0.0:443
LISTEN       0.0.0.0:23
LISTEN     127.0.0.1:3306</pre>
<ul><li><b>0.0.0.0</b> means that the door is open on all networks. <b>127.0.0.1</b> means only for this computer itself.</li>
<li><b>Port 23</b> is Telnet. It sends passwords in plain text, so turn it off. FTP on port 21 has the same problem.</li>
<li><b>Ports 445 and 3389</b>, file sharing and remote desktop, must never face the internet.</li></ul>
<div class="callout note"><b>Rule</b> What does not run can't be attacked. So turn a service off instead of only blocking it.</div>` },
    { id: 'code', title: 'Applications and code', covers: [2, 3], html: `
<p class="lede">Some flaws lie in the order of steps, some in one careless line, and some arrive with an update.</p>
${T(['Weakness', 'What goes wrong', 'What stops it'], [
  ['<b>Race condition</b>', 'Two actions run at the same time, and the result depends on which one is first', 'Check and use in one locked step'],
  ['<b>Malicious update</b>', 'The update itself is bad: the vendor was hacked, a code package was taken over, or the pop-up is false', 'Signed updates, only from the source, and a test group first'],
  ['<b>Hardcoded secrets</b>', 'A password, key, or certificate stands in the code', 'A secrets vault, and tools that search code for secrets'],
  ['<b>Unsafe exception handling</b>', 'After an error, the program shows too much or lets somebody in', 'A short message for users, details for the log, and fail closed'],
])}
<h3>Time-of-check and time-of-use</h3>
<p>The <b>TOC</b> is the moment when a program checks something. The <b>TOU</b> is the moment when it acts. Attackers use the gap:</p>
<div data-w="ladder" data-d="race"></div>
<div data-w="ask" data-d="askRace"></div>
<h3>One file, two mistakes</h3>
<p>This small piece of the shop has a hardcoded secret and unsafe exception handling:</p>
<pre class="code">db_password = "Winter2026!"        # 1

try:
    allowed = check_user(name)
except Exception as error:
    show_page(error)               # 2
    allowed = True                 # 3</pre>
<ul><li><b>1:</b> whoever reads the code has the password of the database.</li>
<li><b>2:</b> the visitor sees the inner error, with paths and table names.</li>
<li><b>3:</b> when the check breaks, everybody is let in. This is called <b>fail open</b>.</li></ul>
<div data-w="ask" data-d="askOpen"></div>
<div data-w="worked" data-d="example"></div>` },
    { id: 'system', title: 'Operating systems, virtualization, and zero-days', covers: [4, 5], html: `
<p class="lede">The lower a flaw sits, the more it opens. An application falls alone. A host falls with everything on it.</p>
${T(['Layer', 'Typical weaknesses', 'What stops them'], [
  ['<b>OS-based</b>', 'Missing patches, needless services, weak permissions, accounts from the factory', 'A secure standard setup for every machine, and quick patches'],
  ['<b>Virtualization: the host</b>', 'One flaw in the hypervisor touches all virtual machines. Breaking out of one is called VM escape', 'Patch the hypervisor first, and give it a separate management network'],
  ['<b>Virtualization: the machines</b>', 'Forgotten machines, called VM sprawl <span class="tag">beyond</span>. Old snapshots that bring old flaws back', 'An owner and an end date for each one'],
  ['<b>Shared resources</b>', 'Data of one machine stays in memory or on disk and reaches the next one', 'Wipe before reuse'],
])}
<h3>Zero-day</h3>
<p>For all other flaws, the fix is somewhere. For a <b>zero-day</b>, it does not exist yet:</p>
<div data-w="steps" data-d="zero"></div>
<div data-w="ask" data-d="askZero"></div>` },
    { id: 'secret', title: 'Encryption and credentials', covers: [6], html: `
<p class="lede">The math behind encryption is almost never broken. What breaks is the way it is used.</p>
${T(['Cryptographic vulnerability', 'Examples', 'Use instead'], [
  ['<b>Weak algorithm</b>', 'MD5, SHA-1, DES, 3DES, RC4', 'AES, and SHA-256 or longer'],
  ['<b>Short key</b>', 'RSA with less than 2048 bits', 'RSA with 2048 or more, or ECC with 256'],
  ['<b>Old protocol</b>', 'SSL, and TLS versions 1.0 and 1.1', 'TLS 1.2 or 1.3'],
  ['<b>Bad handling</b>', 'One key used everywhere, an expired certificate, random numbers that can be guessed', 'A key management system'],
  ['<b>None at all</b>', 'Passwords or backups in plain text', 'Encrypt at rest and on the way'],
])}
<h3>Unmanaged and stale credentials</h3>
${T(['', 'Unmanaged', 'Stale'], [
  ['<b>Meaning</b>', 'Nobody owns the account or key', 'Not used for a long time, but still active'],
  ['<b>Example</b>', 'An API key that no list mentions', 'The account of somebody who left in May'],
  ['<b>Why it is dangerous</b>', 'Nobody changes it after a leak', 'Nobody notices when it is used'],
  ['<b>What stops it</b>', 'A list with an owner for each one', 'Close it on the last day, and regular reviews'],
])}
<p>In the log, a stale account looks like this. The person left in May, and the sign-in is from December:</p>
<pre class="code">2026-12-02T03:18:44Z FS-01 event=4624
  user=j.ortega from=10.20.5.90 logon_type=3 result=success</pre>` },
    { id: 'hidden', title: 'Unmanaged systems and wireless', covers: [7, 8], html: `
<p class="lede">You can't protect a thing that you do not know. Three words describe how things slip past IT:</p>
${T(['', 'Unmanaged system', 'Rogue device', 'Shadow IT'], [
  ['<b>What it is</b>', 'A system that nobody takes care of', 'A device that is not allowed to be there', 'Apps and services that staff use without IT'],
  ['<b>Who brought it</b>', 'Often IT itself, long ago', 'An attacker, or a careless colleague', 'Staff who want to get work done'],
  ['<b>Example</b>', 'A forgotten test server', 'A router under a desk', 'Customer lists in a free file app'],
  ['<b>How to find it</b>', 'Compare a scan with the inventory', 'Network access control, wireless scan', 'DNS logs, credit card bills'],
])}
<div data-w="ask" data-d="askShadow"></div>
<h3>Wireless, low-powered, and mobile</h3>
${T(['Surface', 'Weak spots', 'What stops them'], [
  ['<b>Wireless</b> (Wi-Fi)', 'Open networks, WEP, the first WPA, a weak password, the WPS PIN', 'WPA3, or WPA2 with a long password. WPS off'],
  ['<b>Low-powered communications</b>', 'Bluetooth LE, Zigbee, and LoRaWAN devices have little power for strong protection. Factory keys, few updates', 'New keys, a network of their own'],
  ['<b>Mobile devices</b>', 'Jailbreak or root removes the protection. Side loading brings unchecked apps. Late updates', 'MDM that checks the phone before it gets company data'],
])}` },
    { id: 'cloud', title: 'Cloud, identity, and language models', covers: [9, 10], html: `
<p class="lede">The newest weak spots need no broken software. One wrong setting, one trusted system, and the door is open.</p>
${T(['Surface', 'Why it is attacked', 'What stops it'], [
  ['<b>Identity providers</b>', 'One sign-in opens everything, so one break-in does, too. Weak points: resets by phone, old sign-in ways without MFA', 'Strong MFA for administrators, and a check of the caller before each reset'],
  ['<b>LLMs</b>', 'They read text from strangers, may know company data, and may use tools', 'Few rights, and a person who approves actions. More in lesson 2.6'],
  ['<b>Misconfiguration</b>', 'The product is fine, but the setup is not: factory password, test mode, "Everybody: full control"', 'Secure templates, and regular checks of the settings'],
  ['<b>Public repositories</b>', 'Code that everybody can read, by mistake or with a key inside', 'Private by default, and a search for secrets'],
  ['<b>Public object storage</b>', 'A cloud folder, called a bucket, that everybody can read', 'Block public access for the whole account'],
])}
<p>This line from a storage log is an alarm. Two words are enough to see it:</p>
<pre class="code">GET birchline-backup/hr-export.csv requester=Anonymous status=200</pre>
<ul><li><b>Anonymous:</b> nobody had to sign in.</li>
<li><b>200:</b> the file was delivered. So treat the data as leaked, and do not only close the folder.</li></ul>
<div data-w="ask" data-d="askBucket"></div>
<div data-w="sorter" data-d="remedy"></div>
<div class="callout note"><b>Old folders keep old settings</b> Amazon has blocked public access for new buckets by default since April 2023. Buckets from before that date did not change by themselves.</div>` },
    { id: 'walk', title: 'Practice: find the vulnerabilities', covers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], html: `
<p class="lede">Eighteen things, three places. One word or number in each row tells you what is wrong.</p>
<div data-w="weakspots" data-d="walk"></div>` },
  ],
  traps: [
    'Unpatched: a fix exists. Unsupported: there will be no fix.',
    'A zero-day is not just any new flaw. It is a flaw without a patch.',
    'After the patch is out, a system without it is unpatched, not hit by a zero-day.',
    'Deleting a password from the code does not help. Replace the password first.',
    'Time-of-check comes first, time-of-use second. The attack happens between them.',
    'Shadow IT has good intentions. A rogue device is simply not allowed to be there.',
    'The cloud provider does not decide who may read your storage. You do.',
    'No patch fixes a misconfiguration.',
  ],
  cards: [
    ['What is an unsupported product?', 'A product for which the vendor makes no more updates.'],
    ['What is an unpatched system?', 'A system for which a fix exists that nobody has installed.'],
    ['What is an obsolete system?', 'A system with outdated technology that newer things have replaced. It may still run.'],
    ['What is an unmanaged system?', 'A system that nobody in IT takes care of.'],
    ['Why should Telnet be turned off?', 'It sends everything in plain text, also passwords. It uses port 23.'],
    ['What does 0.0.0.0 mean in a list of listening ports?', 'The service accepts connections on all networks.'],
    ['What is a race condition?', 'The result depends on which of two actions finishes first.'],
    ['What do TOC and TOU stand for?', 'Time-of-check and time-of-use.'],
    ['How do you prevent a TOC/TOU flaw?', 'Do check and use in one locked step.'],
    ['What is a malicious update?', 'An update that is itself harmful, because the vendor or the source was taken over, or because it is false.'],
    ['What are hardcoded secrets?', 'Passwords, keys, or certificates that stand in the code.'],
    ['What do you do first with a leaked key?', 'Replace it and turn the old one off.'],
    ['What are the two classic mistakes in exception handling?', 'Showing too much in the error message, and failing open.'],
    ['What does fail closed mean?', 'After an error, access is refused.'],
    ['What is a zero-day?', 'A flaw for which no patch exists yet.'],
    ['What is VM escape?', 'Breaking out of a virtual machine into the host.'],
    ['Name three weak algorithms.', 'For example MD5, SHA-1, DES, 3DES, and RC4.'],
    ['What are stale credentials?', 'Accounts or keys that nobody has used for a long time, but that still work.'],
    ['What is a rogue device?', 'A device in the network that has no permission to be there.'],
    ['What is shadow IT?', 'Apps, services, or devices that staff use without the approval of IT.'],
    ['Which old Wi-Fi protection can be broken quickly?', 'WEP. Use WPA3, or WPA2 with a long password.'],
    ['What do jailbreaking and side loading do?', 'Jailbreaking removes the protection of a phone. Side loading installs apps from outside the official store.'],
    ['Why are identity providers a target?', 'One sign-in opens many systems, so one break-in does as well.'],
    ['What is public object storage?', 'A cloud folder that everybody on the internet can read.'],
  ],
  quiz: [
    { q: 'A company still uses software whose vendor ended all updates last year. It can\'t be replaced before spring. What is the best measure until then?', o: ['Install the latest patch each week', 'Rename the server in the network', 'Separate it from the other systems', 'Scan it for viruses twice a day'], a: 2, why: 'An unsupported product gets no patches. Separation limits who can reach it and what an attacker gets from there.' },
    { q: 'Two withdrawals run at the same moment. Both see the full balance, and both are paid. What is this flaw called?', o: ['Race condition', 'Buffer overflow', 'Fail open', 'Zero-day'], a: 0, why: 'The balance changed between time-of-check and time-of-use. In a fail open case, an error would let somebody in.' },
    { q: 'What is wrong in this code?', x: 'api_key = "shop-4f81a0c27be9"\nclient = connect(api_key)\nprint(client.status())', o: ['The program can\'t handle an error', 'The key is too short', 'The update is not signed', 'The secret stands in the code'], a: 3, why: 'Everybody who reads the code has the key. It belongs in a secrets vault.' },
    { q: 'A developer finds out that a password was in a public repository for two days. What should happen first?', o: ['Delete the file from the repository', 'Change the password', 'Make the repository private', 'Tell the team to be careful'], a: 1, why: 'The password must be treated as stolen. Deleting or hiding the file does not make it secret again.' },
    { q: 'Which service on this server should be turned off first?', x: 'LISTEN 0.0.0.0:22    sshd\nLISTEN 0.0.0.0:443   nginx\nLISTEN 0.0.0.0:23    telnetd\nLISTEN 127.0.0.1:25  postfix', o: ['Port 23', 'Port 443', 'Port 22', 'Port 25'], a: 0, why: 'Telnet sends passwords in plain text, and SSH already does its job. Port 25 listens only for the server itself.' },
    { q: 'Attackers use a flaw in a mail server. The vendor has confirmed it and is working on a fix. Which term fits?', o: ['Unpatched system', 'Misconfiguration', 'Zero-day', 'Obsolete system'], a: 2, why: 'No patch exists yet. The system becomes "unpatched" only when a fix is out and has not been installed.' },
    { q: 'After a wrong entry, a shop page shows the text below. What is the main risk?', x: 'ERROR at /srv/app/user.php line 214\nquery: SELECT * FROM customers WHERE id=\nserver: db02.corp.example', o: ['Visitors can\'t finish their order', 'The database is deleted by the error', 'The page loads too slowly', 'Attackers learn paths, tables, and server names'], a: 3, why: 'The message shows how the system is built. Users should get a short text, and the details belong in the log.' },
    { q: 'A department stores contracts in an online service that IT has never approved. What is this called?', o: ['Rogue device', 'Shadow IT', 'Stale credentials', 'Virtualization'], a: 1, why: 'Staff chose a service without IT to get work done. A rogue device would be hardware in the network.' },
    { q: 'What does this line show?', x: 'GET corp-files/payroll.csv\n  requester=Anonymous status=200', o: ['An unknown person loaded a payroll file', 'A blocked attempt to read the payroll file', 'An administrator who made a backup', 'A file that does not exist'], a: 0, why: 'Anonymous means without sign-in, and 200 means delivered. A blocked attempt would show 403.' },
    { q: 'An audit finds 40 active accounts of people who left over a year ago. Which process failed?', o: ['Patch management', 'Data backup', 'Removing access when people leave', 'Encryption of the directory'], a: 2, why: 'These are stale credentials. Closing accounts on the last day and regular reviews prevent them.' },
    { q: 'A server hosts 30 virtual machines. A flaw allows breaking out of a virtual machine. What should be patched first?', o: ['The oldest virtual machine', 'The machine with the most users', 'All web browsers', 'The hypervisor'], a: 3, why: 'The hypervisor stands between the machines and the host. With this flaw, one bad machine endangers all 30.' },
    { q: 'Which two are cryptographic vulnerabilities?', o: ['A server that accepts TLS 1.0', 'A user with administrator rights', 'Passwords hashed with MD5', 'A port that nobody uses', 'An app from an unknown store'], a: [0, 2], why: 'TLS 1.0 and MD5 are outdated and weak. The others are problems of rights, services, and mobile devices.' },
    { q: 'An attacker calls the help desk, claims to be an administrator, and gets a new MFA device registered. Which attack surface was used?', o: ['The object storage', 'The identity provider', 'The hypervisor', 'The wireless network'], a: 1, why: 'The identity provider signs people in everywhere. A reset without checking the caller opens all connected systems.' },
    { q: 'A storage folder in the cloud was set to public by an administrator. Who is responsible for this weakness?', o: ['The customer', 'The cloud provider', 'The internet provider', 'The maker of the browser'], a: 0, why: 'The provider protects the platform. Who may read a folder is a setting of the customer.' },
    { q: 'A door system unlocks all doors to the server room when its database can\'t be reached. How should this be changed?', o: ['It should show a longer error message', 'It should use a faster database', 'It should fail closed and keep the way out open', 'It should count the errors of each day'], a: 2, why: 'An error must not count as permission. People inside must still be able to leave.' },
    { q: 'A wireless scan shows an access point with the company\'s network name that is not in the inventory. What is it most likely?', o: ['An unsupported product', 'Shadow data', 'A guest network', 'A rogue device'], a: 3, why: 'It is not known and copies the company\'s name. It could collect passwords, so find it and take it off.' },
  ],
};
