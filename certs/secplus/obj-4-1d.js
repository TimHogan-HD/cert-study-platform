// Lesson 4.1d: application security, secrets, and deception. The workshop is in fig-4-1d.js.
const C = { bad: '#c8333b', trap: '#8e4ec6', ok: '#0e9f8e', warn: '#d4890b', net: '#3451d1' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline\'s firewall is perfect. Still, a visitor types a strange order number into the shop and gets the orders of all customers. Port 443 must stay open. So where does the protection belong?',
    idea: 'A firewall can\'t tell a good order number from a bad one. The <b>program</b> must not trust what comes in. And where an attacker gets through anyway, a <b>trap</b> tells you.',
    points: ['<b>Prevent:</b> check input, protect cookies, keep secrets out of code', '<b>Find early:</b> scan the code before it runs', '<b>Notice:</b> decoys that nobody has a reason to touch'],
    know: ['Say why an input check belongs on the server', 'Choose the right attributes for a session cookie', 'Put the steps after a leaked key in the right order', 'Explain what code signing proves, and what it does not', 'Pick the decoy that fits: honeypot, honeynet, honeyfile, honeytoken, or canary account'],
  },
  example: {
    title: 'A book review with something extra', q: 'The shop lets customers write reviews. One review looks odd. This case is made up.', rows: [
      ['The review reads: <code>Great book &lt;script&gt;...&lt;/script&gt;</code>', 'A review is text. But a browser runs whatever stands between script tags, for <b>every</b> visitor of the page.', 'Treat it as an attack: cross-site scripting.'],
      ['The form allows any 2,000 characters.', 'Can an allow list help here? Only partly: reviews need quotes and signs. A list of digits would be too strict.', 'Limit the length and the type, on the server.'],
      ['The page prints the review exactly as it was typed.', 'This is the real hole. If <code>&lt;</code> is shown as a <b>character</b>, it can\'t start a script.', 'Encode the text when it is shown (output encoding).'],
      ['The session cookie can be read by scripts.', 'If a script gets in anyway, it can take the session.', 'Set <b>HttpOnly</b> as a second layer.'],
    ],
    end: 'ask what good input looks like, what the program does with it, and what still protects you if one layer fails.',
  },
  askClient: {
    q: 'The order form checks the number <b>in the browser</b> and shows a red warning. Why does the attacker\'s input reach the server anyway?',
    o: [
      ['The attacker\'s browser is too old for the check', false, 'Any browser could run it. Does the attacker need the page at all?'],
      ['A request can be sent without the page', true, 'The check runs on a machine that the attacker controls, so they can skip it. Keep it for comfort, and repeat it on the <b>server</b>.'],
      ['The firewall turned the check off', false, 'A firewall does not change your page. Who decides which code runs on the attacker\'s computer?'],
      ['The warning was not strict enough', false, 'A stricter warning runs in the same place. What is wrong with this place?'],
    ],
  },
  askHttpOnly: {
    q: 'A session cookie is set to <b>HttpOnly</b>. A hostile script still runs on the page. What can it <b>still</b> do?',
    o: [
      ['Read the cookie and send it away', false, 'This is the one thing that HttpOnly prevents. What does the browser do by itself with each request?'],
      ['Nothing, the page is safe', false, 'The script is still on the page and can act there. In whose name?'],
      ['Read the password of the customer from the cookie', false, 'A session cookie holds only a random number. Think about requests, not about reading.'],
      ['Send requests in the name of the customer', true, 'The browser adds the cookie to each request, although the script can\'t see it. So HttpOnly limits the damage. The hole itself must be closed.'],
    ],
  },
  askSigned: {
    q: 'An update has a <b>valid</b> signature from its maker. Two days later it turns out to contain malware. How is that possible?',
    o: [
      ['The signature only shows who signed, and that nothing changed since', true, 'If attackers get into the maker\'s build system, the maker signs their code. The signature is right, and the code is still bad.'],
      ['Someone changed the file after it was signed', false, 'Then the check would fail with a hash mismatch. When must the malware have come in?'],
      ['The certificate had expired', false, 'An expired certificate does not add malware. What does a signature say about the content?'],
      ['The update was not encrypted', false, 'Encryption hides content. It does not make it good. What exactly was signed here?'],
    ],
  },
  cookies: {
    title: 'Which attribute stops it?', items: [
      { q: 'A hostile script on the page reads the session cookie.', o: ['Secure', 'HttpOnly', 'SameSite', 'Max-Age'], a: 1, why: 'HttpOnly hides the cookie from JavaScript.' },
      { q: 'The browser sends the cookie over plain HTTP in a cafe.', o: ['HttpOnly', 'SameSite', 'Secure', 'Domain'], a: 2, why: 'With Secure, the cookie travels only over HTTPS.' },
      { q: 'Another website makes the browser send an order to the shop.', o: ['SameSite', 'Secure', 'HttpOnly', 'Path'], a: 0, why: 'SameSite keeps the cookie out of requests that other sites start.' },
      { q: 'A stolen cookie still works three weeks later.', o: ['SameSite', 'Path', 'HttpOnly', 'Max-Age'], a: 3, why: 'A short lifetime makes a stolen cookie worthless sooner.' },
    ],
  },
  leak: {
    title: 'A key was pushed to a public repository. In which order?', steps: ['Revoke the key and make a new one', 'Search the logs for its use', 'Remove the key from the code', 'Clean the history if it is needed', 'Keep the new key in a vault'],
    notes: ['Only this makes copies useless.', 'Did somebody already use it?', 'So that nobody copies it again.', 'Old versions still hold the line.', 'The code asks for it when it runs.'],
  },
  decoys: {
    title: 'Name the decoy', items: [
      { q: 'A fake server with an open file share. Nothing real is on it.', o: ['Honeyfile', 'Honeypot', 'Canary account', 'Honeynet'], a: 1, why: 'A honeypot is one fake system. It rings when somebody connects.' },
      { q: 'A file called salaries-2027.xlsx that sends an alert when it is opened.', o: ['Honeyfile', 'Honeypot', 'Honeynet', 'Canary account'], a: 0, why: 'It is a file, so honeyfile is the exact word.' },
      { q: 'Twelve fake servers and PCs that look like a branch office.', o: ['Honeytoken', 'Honeypot', 'Honeyfile', 'Honeynet'], a: 3, why: 'Several honeypots in one network are a honeynet. You can watch how an intruder moves.' },
      { q: 'A made-up cloud key in a script. Any use of it raises an alarm.', o: ['Canary account', 'Honeynet', 'Honeytoken', 'Honeypot'], a: 2, why: 'A honeytoken is fake data. It works wherever it is carried.' },
      { q: 'The user svc-sync-old, which no person and no program uses.', o: ['Honeynet', 'Honeyfile', 'Honeypot', 'Canary account'], a: 3, why: 'Any sign-in try with this account comes from an intruder.' },
    ],
  },
  flow: {
    title: 'How a honeypot gives an intruder away',
    intro: 'An attacker controls a laptop in sales and looks around. They can\'t know that one of the servers is false.',
    vb: [700, 290],
    nodes: [
      { id: 'pc', x: 105, y: 145, label: 'WS-SALES-03', sub: '10.20.5.22' }, { id: 'sw', x: 330, y: 145, label: 'Switch' },
      { id: 'fs', x: 580, y: 45, label: 'FS-01', sub: 'real' }, { id: 'pot', x: 580, y: 145, label: 'FS-OLD', sub: 'honeypot' }, { id: 'soc', x: 580, y: 245, label: 'Priya', sub: 'security' },
    ],
    edges: [['pc', 'sw'], ['sw', 'fs'], ['sw', 'pot'], ['sw', 'soc']],
    mobile: { vb: [330, 400], pos: { pc: [165, 45], sw: [165, 145], fs: [75, 250], pot: [255, 250], soc: [165, 350] } },
    steps: [
      { ph: 'Looking around', color: C.warn, path: ['pc', 'sw', 'fs'], l: 'Any shares?', t: 'The attacker asks the real file server first. This looks like everyday work, so <b>no alarm</b>.' },
      { ph: 'Looking around', color: C.warn, path: ['fs', 'sw', 'pc'], l: 'Sign in first', t: 'The server answers like on any other day.' },
      { ph: 'Into the trap', color: C.bad, path: ['pc', 'sw', 'pot'], l: 'Any shares?', t: 'Then the attacker tries FS-OLD. No employee and no program ever connects to it.' },
      { ph: 'Into the trap', color: C.bad, path: ['pot', 'sw', 'pc'], l: 'Yes: Finance', t: 'The honeypot plays along and offers false files. The attacker loses time.', subs: { pc: '!found' } },
      { ph: 'Alarm', color: C.trap, path: ['pot', 'sw', 'soc'], l: '10.20.5.22!', t: 'One connection is enough. The alert names the <b>laptop</b> that has to be isolated.' },
      { ph: 'Alarm', color: C.ok, path: ['soc', 'sw', 'pc'], l: 'Isolate', t: 'Priya cuts the laptop off from the network. The decoy did not stop the attack. It showed where it is.', subs: { pc: '!isolated' } },
    ],
  },
  askDecoy: {
    q: 'A web server raises 900 alerts a day. The honeypot raised <b>one</b> this year. Priya looks at the honeypot alert first. Why?',
    o: [
      ['The honeypot holds more valuable data', false, 'It holds nothing real at all. What does this mean for everybody who connects to it?'],
      ['A web server can\'t be attacked', false, 'It is attacked all day, and most of it fails. What is different about traffic to a honeypot?'],
      ['Nobody has a good reason to connect to it', true, 'On the web server, attacks hide among real visits. On a decoy there are no real visits, so a false alarm is very unlikely.'],
      ['Alerts from decoys are always about outsiders', false, 'An insider can trigger it too. The point is the reason for the visit, not the person.'],
    ],
  },
  shop: { title: 'The workshop: repair the shop and set a trap', end: 'The key is made up. The code is shortened to the lines that matter.' },
  recall: { id: '41d', items: [
    ['Why is an allow list better than a block list for input?', 'You know what good input looks like. You can never list everything bad, so a block list always has a hole.'],
    ['What do Secure, HttpOnly, and SameSite each protect against?', ['Three different thieves:', '<b>Secure:</b> somebody who listens on the network', '<b>HttpOnly:</b> a script on the page', '<b>SameSite:</b> another website']],
    ['A key was public for ten minutes, and the line is already deleted. Why is that not enough?', 'The history and every copy still hold it, and the key still works. Only revoking makes it useless.'],
    ['What can static code analysis not see?', 'What only appears when the program runs, such as a wrong server setting. In return, it reads every line early, and names it.'],
    ['Why do decoys cause so few false alarms?', 'Nobody has a reason to touch them. So nearly every contact is an intruder, or somebody who looks where they should not.'],
  ] },
};

export default {
  id: '4-1d', minutes: 45,
  summary: 'Make a web form, a cookie, and a leaked key safe, and set traps that show you an intruder.',
  data,
  widgets: { workshop: (el, d) => import('./fig-4-1d.js').then(m => m.workshop(el, d)) },
  sections: [
    { id: 'input', title: 'Input validation', covers: [2], html: `
<p class="lede">Everything that comes from outside can be false: form fields, addresses, files, cookies. Input validation checks it before it is used.</p>
<h3>How an input becomes an attack</h3>
<p>The program pastes the text into its database query:</p>
<pre class="code">Input:   55120 OR 1=1
Query:   SELECT * FROM orders WHERE id = 55120 OR 1=1</pre>
<p><code>1=1</code> is always true, so the database returns <b>all</b> orders. This is an SQL injection.</p>
${T(['Check', 'Order number', 'What it stops'], [
  ['<b>Type and characters</b>', 'Only digits', 'Injection of commands and scripts'],
  ['<b>Length</b>', '1 to 6 characters', 'Buffer overflow'],
  ['<b>Range</b>', '1 to 999999', 'Negative amounts, impossible dates'],
  ['<b>Format</b>', 'Like an order number, date, or email address', 'Paths such as <code>../../</code>'],
])}
<h3>Allow list or block list?</h3>
${T(['', 'Allow list', 'Block list'], [
  ['<b>Rule</b>', 'Say what is good, refuse the rest', 'Say what is bad, accept the rest'],
  ['<b>New trick</b>', 'Refused by itself', 'Gets through until you add it'],
])}
<div data-w="ask" data-d="askClient"></div>
<div data-w="worked" data-d="example"></div>
<ul><li><b>Parameterized query:</b> sends the input as pure data. This is the main cure for SQL injection. Attack and repair a shop in the <a href="#breakin">break-in lab</a>.</li>
<li><b>Output encoding:</b> shows <code>&lt;</code> as a character. This is the main cure for cross-site scripting.</li>
<li><b>Input validation</b> is a layer in front of both, and does not replace them.</li></ul>` },
    { id: 'cookies', title: 'Secure cookies', covers: [2], html: `
<p class="lede">After the sign-in, a cookie tells the shop who you are. Whoever has the cookie <b>is</b> you, without a password.</p>
<pre class="code">HTTP/1.1 200 OK
Set-Cookie: __Host-session=9f8a1c27d0; Path=/; Max-Age=3600;
  Secure; HttpOnly; SameSite=Lax</pre>
${T(['Attribute', 'What the browser does', 'Protects against'], [
  ['<b>Secure</b>', 'Sends the cookie only over HTTPS', 'Listening on the network'],
  ['<b>HttpOnly</b>', 'Hides it from JavaScript', 'Theft by a script on the page (XSS)'],
  ['<b>SameSite=Strict</b>', 'Sends it only when the request starts on the same site', 'Forged requests from other sites (CSRF)'],
  ['<b>SameSite=Lax</b>', 'Also sends it when a user follows a link to the site', 'Most forged requests'],
  ['<b>SameSite=None</b>', 'Always sends it. Works only together with Secure', 'Nothing. For content inside other sites'],
  ['<b>Max-Age</b> or <b>Expires</b>', 'Deletes it after this time', 'Long use of a stolen cookie'],
])}
<ul><li><b>Without Max-Age or Expires</b>, the cookie ends when the browser closes. This is also called a session cookie.</li>
<li><b>The name <code>__Host-</code></b> makes the browser refuse the cookie unless Secure is set, <code>Path</code> is <code>/</code>, and no <code>Domain</code> is named.</li></ul>
<div data-w="ask" data-d="askHttpOnly"></div>
<div data-w="pick" data-d="cookies"></div>` },
    { id: 'code', title: 'Static code analysis and code signing', covers: [2], html: `
<p class="lede">One looks for mistakes before the program runs. The other proves later that the program is still the one that was tested.</p>
${T(['', 'Static code analysis', 'Code signing'], [
  ['<b>Question</b>', 'Does the source code contain mistakes?', 'Who published this, and was it changed since?'],
  ['<b>When</b>', 'While the code is written', 'When it is released, and at each installation'],
  ['<b>How</b>', 'A tool reads the code without running it', 'The maker signs a hash with a private key, and users check it with the certificate'],
  ['<b>Does not show</b>', 'Faults that appear only when it runs, and many false alarms', 'Whether the code is good'],
])}
<p>Static analysis names the file, the line, and the kind of mistake:</p>
<pre class="code">orders.js:41   HIGH    SQL built from user input
               db.query("... WHERE id = " + req.query.id)
login.js:12    MEDIUM  Cookie without HttpOnly
upload.sh:2    HIGH    Hard-coded secret</pre>
<div class="callout note"><b>Static or dynamic?</b> "Without executing the code" means static. "Against the running application" means dynamic analysis. <span class="tag">beyond</span></div>
<h3>Check a signature on Windows</h3>
<pre class="code">PS C:\\> Get-AuthenticodeSignature .\\setup.exe | Format-List Status
Status : Valid</pre>
<ul><li><b>Valid:</b> a trusted publisher signed it, and it was not changed.</li>
<li><b>NotSigned:</b> there is no signature.</li>
<li><b>HashMismatch:</b> it was changed after signing. Do not run it.</li>
<li><b>Timestamp:</b> it shows <b>when</b> the file was signed. So the signature stays valid after the certificate has expired.</li></ul>
<div data-w="ask" data-d="askSigned"></div>
<p>The signing key belongs in a hardware module. If it is stolen, malware looks trusted, and the certificate must be revoked.</p>` },
    { id: 'repo', title: 'Secrets scanning in repositories', covers: [1], html: `
<p class="lede">A repository holds the code <b>and its whole history</b>. A key that was in it for one minute stays there for good.</p>
<h3>What a scan finds</h3>
<p>Secrets scanning searches code for passwords, API keys, tokens, and private keys. A finding looks like this:</p>
<pre class="code">upload.sh:2   rule=cloud-access-key
  commit=9f2c1ab  author=nora.patel
  match=CK-77******</pre>
${T(['Where it scans', 'What it can do'], [
  ['<b>On the PC, before a commit</b>', 'The key never enters the history. This is the best moment'],
  ['<b>At the push to the server</b>', 'The server refuses the push. This is called push protection'],
  ['<b>The whole history</b>', 'Finds keys from earlier. They were already out, so revoke them'],
  ['<b>Build logs and container images</b>', 'Finds keys that a script printed or copied'],
])}
<div data-w="order" data-d="leak"></div>
<div class="callout trap"><b>Exam trap</b> "Delete the line" and "make the repository private" sound right. The first step is always to <b>revoke or rotate</b> the key.</div>` },
    { id: 'decoy', title: 'Deception and disruption technology', covers: [0], html: `
<p class="lede">You place something false that looks valuable. Nobody has a reason to touch it, so any touch is an alarm.</p>
${T(['Decoy', 'What it is', 'Rings when', 'Example'], [
  ['<b>Honeypot</b>', 'A fake system', 'Somebody connects', 'Server FS-OLD with an open share'],
  ['<b>Honeynet</b>', 'A network of honeypots', 'Somebody moves around in it', 'A fake branch office'],
  ['<b>Honeyfile</b>', 'A fake document', 'Somebody opens or copies it', '<code>passwords-2026.xlsx</code>'],
  ['<b>Honeytoken</b>', 'Fake data of any kind', 'Somebody uses it', 'A false cloud key in a script'],
  ['<b>Canary account</b>', 'An account that nobody uses', 'Any sign-in try', '<code>svc-sync-old</code>'],
])}
<div class="callout note"><b>Which word in a question?</b> A honeyfile and a canary account are special honeytokens. Choose the <b>most exact</b> word that fits.</div>
<div data-w="pflow" data-d="flow"></div>
<p>A canary account shows up in the sign-in log of the domain controller:</p>
<pre class="code">2026-12-14T08:13:44Z DC-01 event=4625 user=svc-sync-old
  from=10.20.5.22 logon_type=3 result=failure</pre>
<p>The account is not the problem. The computer <b>10.20.5.22</b> is trying names, so isolate that one.</p>
<div data-w="ask" data-d="askDecoy"></div>
<h3>Rules for a good decoy</h3>
<ul><li><b>Keep it apart.</b> Block its way out, or an intruder uses it as a base against others.</li>
<li><b>Low interaction</b> only imitates a service: safe, but you learn little. <b>High interaction</b> is a real system: you learn more, and risk more. <span class="tag">beyond</span></li>
<li><b>Disruption</b> means that false targets also cost the attacker time and make them doubt what is real.</li>
<li><b>It warns, it does not protect.</b> Patches and firewalls are still needed.</li></ul>
<div data-w="pick" data-d="decoys"></div>` },
    { id: 'shop', title: 'Repair the shop, and set the trap', covers: [0, 1, 2], html: `
<p class="lede">Four jobs for one afternoon. Choose, watch the code change, and let the tests show whether it holds.</p>
<div data-w="workshop" data-d="shop"></div>` },
  ],
  traps: [
    'A check in the browser is comfort. Only the check on the server is security.',
    'Prefer an allow list for input. A block list always misses something.',
    'HttpOnly stops scripts from reading the cookie. It does not stop cross-site scripting.',
    'Secure on a cookie means HTTPS only. It does not encrypt the cookie on the computer.',
    'A leaked key must be revoked first. Deleting the line leaves it in the history.',
    'Code signing proves the publisher and that nothing changed. It does not prove that the code is safe.',
    'Static analysis reads code without running it.',
    'A honeypot detects and delays. It does not block an attack.',
  ],
  cards: [
    ['What is input validation?', 'Checking type, length, range, and format of everything that comes from outside, before it is used.'],
    ['Where must input validation run?', 'On the server. A check in the browser can be skipped.'],
    ['Allow list or block list for input?', 'Allow list: accept only what is known to be good.'],
    ['What is the main cure for SQL injection?', 'Parameterized queries. Input validation is an extra layer.'],
    ['What does the cookie attribute Secure do?', 'The browser sends the cookie only over HTTPS.'],
    ['What does the cookie attribute HttpOnly do?', 'It hides the cookie from JavaScript, so a script can\'t steal it.'],
    ['What does SameSite protect against?', 'Requests that another website starts with your cookie (CSRF).'],
    ['SameSite: what is the difference between Strict and Lax?', 'Lax also sends the cookie when a user follows an ordinary link to the site.'],
    ['What is static code analysis?', 'A tool reads the source code without running it and reports mistakes with file and line.'],
    ['What does static analysis miss?', 'Faults that appear only at run time, and wrong settings of the server.'],
    ['What two things does code signing prove?', 'Who published the code, and that it was not changed since.'],
    ['Why does signed code get a timestamp?', 'So that the signature stays valid after the certificate expires.'],
    ['What does the status HashMismatch mean?', 'The file was changed after it was signed.'],
    ['What is secrets scanning?', 'Searching code and its history for passwords, API keys, tokens, and private keys.'],
    ['What is the first step after a key was leaked?', 'Revoke or rotate it. Then look in the logs for its use.'],
    ['What is a honeypot?', 'A fake system that raises an alarm when somebody connects.'],
    ['What is a honeynet?', 'A network of several honeypots, to watch how an intruder moves.'],
    ['What is a honeyfile?', 'A fake document that raises an alarm when it is opened or copied.'],
    ['What is a honeytoken?', 'Fake data, such as a key or a record, that raises an alarm when it is used.'],
    ['What is a canary account?', 'An account that nobody uses. Any sign-in try is an alarm.'],
  ],
  quiz: [
    { q: 'A web form checks the length of a field with JavaScript. A tester sends a longer value directly to the server, and it is accepted. Which of the following fixes this?', o: ['A longer limit in the JavaScript', 'The same check on the server', 'An HttpOnly cookie for the form', 'A signature on the JavaScript file'], a: 1, why: 'The tester skipped the page, so its JavaScript never ran. A signature on the script does not change that.' },
    { q: 'An analyst finds this line in the web log. Which control would most directly have prevented the result?', x: 'GET /order?id=1%20OR%201=1  200\nrows returned: 48211', o: ['Secure cookies', 'Code signing', 'A canary account', 'Input validation'], a: 3, why: 'The id is not a number, and the server used it in its query. An allow list for digits refuses it. Cookies have nothing to do with the query.' },
    { q: 'A script in a product review sends the session cookies of visitors to another site. Which cookie attribute would have kept the cookies from the script?', o: ['HttpOnly', 'Secure', 'SameSite', 'Max-Age'], a: 0, why: 'HttpOnly hides the cookie from JavaScript. Secure only demands HTTPS, and the script runs on an HTTPS page.' },
    { q: 'A server sends the header below. The security team wants the cookie never to travel over unencrypted connections. What is missing?', x: 'Set-Cookie: sid=71cf; Path=/;\n  HttpOnly; SameSite=Lax', o: ['Domain', 'Expires', 'Secure', 'SameSite=Strict'], a: 2, why: 'Secure limits the cookie to HTTPS. SameSite is about which site starts the request, not about encryption.' },
    { q: 'A developer pushed a cloud key to a public repository ten minutes ago. What should happen first?', o: ['Revoke the key at the cloud provider', 'Delete the file and push the code again', 'Set the repository to private', 'Ask the developer for a report'], a: 0, why: 'The key may already be copied, and it works until it is revoked. The other steps leave a working key in strange hands.' },
    { q: 'A company wants to find coding mistakes such as unsafe queries before the program is ever started. Which of the following fits best?', o: ['Code signing', 'A penetration test', 'A security benchmark', 'Static code analysis'], a: 3, why: 'Static analysis reads the source code without running it. A penetration test needs a running target.' },
    { q: 'A technician checks a downloaded installer and gets the result below. What is the most likely explanation?', x: 'PS C:\\> Get-AuthenticodeSignature\n  .\\setup.exe | Format-List Status\nStatus : HashMismatch', o: ['The file was never signed', 'The file was changed after signing', 'The certificate has expired', 'The file is encrypted'], a: 1, why: 'The hash of the file no longer fits the signed one. A file without a signature would show NotSigned.' },
    { q: 'Priya wants to know at once when an intruder looks through the finance share. No extra server is allowed. Which decoy fits best?', o: ['Honeynet', 'Honeypot', 'Honeyfile', 'Sandbox'], a: 2, why: 'A tempting file can lie in the share itself. A honeypot and a honeynet are extra systems.' },
    { q: 'The sign-in log shows the line below. The account belongs to nobody and is never used. What should happen first?', x: 'DC-01 event=4625 user=svc-sync-old\nfrom=10.20.5.22 result=failure', o: ['Reset the password of svc-sync-old', 'Isolate the computer 10.20.5.22', 'Delete the account from the directory', 'Restart the domain controller'], a: 1, why: 'The canary account did its job: it shows which computer is trying names. The danger is on that computer, not in the account.' },
    { q: 'A company builds six fake servers and PCs in a separate network to study how attackers move. What is this called?', o: ['A screened subnet', 'A honeyfile', 'A canary account', 'A honeynet'], a: 3, why: 'Several honeypots that form a network are a honeynet. A screened subnet holds real public servers.' },
    { q: 'Which two does a valid code signature prove?', o: ['The code comes from the named publisher', 'The code has no vulnerabilities', 'The code was not changed after signing', 'The code was tested by the operating system', 'The code is encrypted'], a: [0, 2], why: 'A signature covers origin and integrity. It says nothing about quality, and signed code can still be read.' },
    { q: 'Scans find new passwords in the code every month, always after they were published. What change stops this best?', o: ['A scan of the history once a week', 'Shorter passwords in the code', 'A scan that refuses the push', 'A repository with fewer branches'], a: 2, why: 'A check before or at the push keeps the secret out of the repository. A weekly scan finds it after it is out.' },
    { q: 'A developer removes the characters \' and ; from all input. Attacks still get through. What is the best advice?', o: ['Accept only input in the expected format', 'Remove ten more characters', 'Check the input in the browser too', 'Hide the error messages'], a: 0, why: 'A block list always misses a variant. An allow list describes good input and refuses the rest.' },
    { q: 'Security wants to run a high-interaction honeypot. Which of the following is the most important protection for the company?', o: ['A public notice about the honeypot', 'Blocked outbound traffic from it', 'The same passwords as in production', 'A place on the production server'], a: 1, why: 'An intruder could use a real system as a base against others. So it must not reach the outside or the real network.' },
  ],
};
