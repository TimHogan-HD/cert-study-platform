// Lesson 4.1c: email security, content filters, and data loss prevention. The mail desk is in fig-4-1c.js.
const C = { good: '#0e9f8e', bad: '#c8333b', dns: '#3451d1', warn: '#d4890b', id: '#8e4ec6' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'An email says it is from Ada Brooks, the CEO. The name and address are right. It came from a server that nobody knows. Why did the mail system not notice, and what would make it notice?',
    idea: 'An email is like a paper letter: anybody can write any sender on it. So the <b>domain owner</b> publishes how to check its mail, and the receiver checks.',
    points: ['<b>SPF:</b> which servers may send for us', '<b>DKIM:</b> our signature on each mail', '<b>DMARC:</b> both must fit the visible sender, and what to do if not'],
    know: ['Read email headers and say whether SPF, DKIM, and DMARC pass', 'Explain why a mail can pass SPF and still be a forgery', 'Bring a domain to full protection without losing real mail', 'Choose between a filter on the device and a central proxy', 'Say which kind of DLP stops a given leak'],
  },
  askTwo: {
    q: 'A mail shows <code>From: ada.brooks@birchline.example</code>. Its Return-Path is <code>x91@bulk-sender.example</code>, and <b>SPF passes</b>. What does this pass prove?',
    o: [
      ['The mail is really from Ada', false, 'SPF never looked at the From line. Which of the two senders did it check?'],
      ['The server may send mail for bulk-sender.example', true, 'SPF checks the <b>envelope</b> sender. It says nothing about the name that Dana reads. That gap is why DMARC was made.'],
      ['Nobody changed the mail on its way', false, 'SPF compares only an IP address with a list. Which method uses a signature?'],
      ['The content of the mail is harmless', false, 'No check here reads the content. What does SPF compare?'],
    ],
  },
  example: {
    title: 'An invoice from Paperworks', q: 'Dana gets a mail from a supplier. The mail server has already written its result into the header. This case is made up.', rows: [
      ['<code>From: billing@paperworks.example</code>', 'This is the sender that Dana sees. So the question is whether <b>this domain</b> stands behind the mail.', 'Note it: paperworks.example.'],
      ['<code>spf=pass</code> and <code>dkim=pass</code>', 'Two passes look good. But a pass always belongs to <b>some</b> domain. Which one?', 'Read on, up to the names behind each pass.'],
      ['<code>smtp.mailfrom</code> and <code>header.d</code> both say bulk-sender.example.', 'The attacker passed the checks for <b>their own</b> domain. Neither one fits the From line.', 'Count both as worthless here.'],
      ['<code>dmarc=fail (p=reject)</code>', 'DMARC compares the domains and comes to the same result. Paperworks asks to refuse such mail.', 'Do not pay. Report it, and call Paperworks on a known number.'],
    ],
    end: 'first the From domain, then the domain behind each pass, and only then the word "pass".',
  },
  flow: {
    title: 'What the receiving server does before anyone sees the mail',
    intro: 'Watch two mails. Both claim to be from Birchline. For each one, the receiver asks Birchline\'s DNS records, not the sender.',
    vb: [700, 300],
    nodes: [
      { id: 'good', x: 100, y: 60, label: 'Birchline mail', sub: '192.0.2.8' }, { id: 'bad', x: 100, y: 230, label: 'Forger', sub: '203.0.113.80' },
      { id: 'mx', x: 350, y: 145, label: 'Receiving server' }, { id: 'dns', x: 590, y: 60, label: 'DNS', sub: 'birchline.example' }, { id: 'box', x: 590, y: 230, label: 'Inbox' },
    ],
    edges: [['good', 'mx'], ['bad', 'mx'], ['mx', 'dns'], ['mx', 'box']],
    mobile: { vb: [330, 420], pos: { good: [82, 50], bad: [250, 50], mx: [165, 170], dns: [165, 285], box: [165, 385] } },
    steps: [
      { ph: 'Real mail', color: C.good, path: ['good', 'mx'], l: 'Signed mail', t: 'Birchline\'s server connects from 192.0.2.8 and hands over a mail with a DKIM signature.' },
      { ph: 'Real mail', color: C.dns, path: ['mx', 'dns'], l: 'Your rules?', t: 'The receiver takes the domains from the mail. It asks for three records: SPF, the DKIM key, and DMARC.' },
      { ph: 'Real mail', color: C.dns, path: ['dns', 'mx'], l: 'Three records', t: 'The address is on the list, and the key fits the signature. Both are for the domain in the From line, so <b>DMARC passes</b>.' },
      { ph: 'Real mail', color: C.good, path: ['mx', 'box'], l: 'Deliver', t: 'The mail goes to the inbox. The sending server gets the reply "accepted".' },
      { ph: 'Forged mail', color: C.bad, path: ['bad', 'mx'], l: 'From: Ada', t: 'The forger writes the same domain into the mail. SMTP lets anybody do this.' },
      { ph: 'Forged mail', color: C.dns, path: ['mx', 'dns'], l: 'Your rules?', t: 'The receiver asks the <b>same</b> records. A forger can\'t change them, because they belong to Birchline.' },
      { ph: 'Forged mail', color: C.dns, path: ['dns', 'mx'], l: 'p=reject', t: '203.0.113.80 is not on the list, and there is no signature. <b>DMARC fails</b>, and the policy says reject.' },
      { ph: 'Forged mail', color: C.bad, path: ['mx', 'bad'], l: 'Refused', t: 'The server refuses the mail. The inbox never sees it, so nothing goes that way.' },
    ],
  },
  askForward: {
    q: 'A college forwards a real Birchline mail to another mailbox. The mail now comes from the <b>college\'s server</b>. SPF fails. Why can DMARC still pass?',
    o: [
      ['DMARC ignores mail that was forwarded', false, 'DMARC does not know that it was forwarded. It only counts passes. Which other check is there?'],
      ['The DKIM signature travels with the mail and is still valid', true, 'The text is unchanged, so the signature fits. DMARC needs <b>one</b> aligned pass, and DKIM gives it. This is why you set up both.'],
      ['The college is added to the SPF record by itself', false, 'Nobody changes your DNS for you. What in the mail itself stays the same on every way?'],
      ['SPF failures are only a warning', false, 'With -all, the failure is real. But is SPF the only check that DMARC looks at?'],
    ],
  },
  roll: {
    title: 'From no protection to reject', rows: [
      ['Step 1', 'List every system that sends mail for you', 'The mail server, the shop, the newsletter service, payroll, the ticket system. The forgotten one breaks later.', C.dns],
      ['Step 2', 'Publish SPF and turn on DKIM', 'Each sender must pass at least one check <b>for your domain</b>.', C.dns],
      ['Step 3', 'DMARC with p=none', 'Nothing is blocked. Reports arrive at the <code>rua</code> address and name who sends in your name.', C.warn],
      ['Step 4', 'Repair what the reports show', 'Usually an outside service that signs with its own domain.', C.warn],
      ['Step 5', 'p=quarantine, then p=reject', 'First to the junk folder, where mistakes can still be found. Then refused.', C.good],
    ],
    end: 'Why not start with reject? You would block your own invoices, and nobody would tell you.',
  },
  askNone: {
    q: 'A company has had <code>p=none</code> for two years. Its customers still get forged mail in its name. What went wrong?',
    o: [
      ['DMARC does not work against forged mail', false, 'It does, with the right setting. What does the word "none" ask the receiver to do?'],
      ['The SPF record must be missing', false, 'Perhaps, but even with a perfect record nothing would be blocked. Which part of the record decides that?'],
      ['The policy only watches, and nobody moved it further', true, 'With <code>p=none</code>, receivers report failures and deliver the mail anyway. It is a stage for finding mistakes, not the goal.'],
      ['The logo is missing', false, 'A logo decorates mail that already passed. It blocks nothing. What does the policy say?'],
    ],
  },
  desk: { title: 'The mail desk: real or forged?', end: 'Headers and records are shortened. In a real mailbox, look for "Show original" or "View message source".' },
  place: {
    title: 'Agent or proxy?', items: [
      { q: 'Sales staff work in hotels, without a VPN. The same web rules must apply there.', o: ['Agent on each laptop', 'Proxy in the office', 'A sign in the lobby', 'SPF record'], a: 0, why: 'The agent travels with the laptop. Traffic from a hotel never reaches a proxy in the office.' },
      { q: 'The guest Wi-Fi is used by phones that you do not manage. Known malware sites must be blocked.', o: ['Agent on each phone', 'BIMI', 'Central filter in the network', 'DKIM'], a: 2, why: 'You can\'t install anything on the phones of guests. But their traffic passes your network.' },
      { q: 'You want one policy and one log for 60 PCs that never leave the office.', o: ['60 separate filters', 'Central proxy', 'DMARC reports', 'A firewall on each PC'], a: 1, why: 'All web traffic passes one point, so there is one place to change and one place to read.' },
      { q: 'The filter must see which file a user copies to a USB stick.', o: ['Central proxy', 'SPF', 'A DNS record', 'Agent on the PC'], a: 3, why: 'A USB stick never touches the network. Only software on the PC can see it.' },
    ],
  },
  dlpSort: {
    title: 'Which DLP can stop or find it?', buckets: ['Endpoint', 'Network', 'Storage or cloud'], items: [
      ['Copying a customer list to a USB stick', 'Endpoint', 'It happens on the PC and never crosses the network.'],
      ['An email with 40 card numbers in a table', 'Network', 'The mail leaves through the gateway.'],
      ['Old card numbers in a forgotten shared folder', 'Storage or cloud', 'The data lies still, so a scan has to look for it.'],
      ['Pasting a contract into a private web mail', 'Network', 'It is an upload that crosses the proxy. An endpoint agent can catch it too.'],
      ['Printing the salary list', 'Endpoint', 'Printing is a use of data on the device.'],
      ['A cloud folder that is shared with everybody', 'Storage or cloud', 'DLP finds the data at rest and can remove the link.'],
    ],
  },
  match: {
    id: '41c-dlp', title: 'Tune the DLP rule', q: 'The rule: <b>stop card numbers that go to people outside the company</b>. Which three messages should it catch?', cols: ['To', 'Content'],
    rows: [
      { c: ['shipper@parcels.example', 'Tracking number 4111 2222 3333 4444'], hit: false, why: 'It has 16 digits, but the checksum is wrong. A rule with a checksum lets it pass.' },
      { c: ['print@cards.example', 'Card 4111 1111 1111 1111, exp. 09/27'], hit: true, why: 'Right pattern, right checksum, and an expiration date next to it.' },
      { c: ['dana.whitfield@birchline.example', 'Card 4111 1111 1111 1111, please refund'], hit: false, why: 'It is bad practice, but it stays inside. This rule is about mail to the outside.' },
      { c: ['lena.home@webmail.example', 'Attachment: customers.xlsx, 312 card numbers'], hit: true, why: 'A private mailbox is outside too, and DLP also reads attachments.' },
      { c: ['press@news.example', 'Our best books for card game fans'], hit: false, why: 'The word card alone means nothing. Keywords without a pattern give false alarms.' },
      { c: ['help@bank.example', 'Two cards: 5555 5555 5555 4444 and 4111 1111 1111 1111'], hit: true, why: 'The bank may be a partner. But card numbers do not belong in plain email.' },
    ],
    ok: 'Pattern, checksum, and direction together leave few false alarms. Each one alone would be too rough.', end: 'These are well-known test numbers that belong to nobody.',
  },
  askDlp: {
    q: 'A new DLP rule goes live in <b>block</b> mode on Monday morning. At 10, the shop can\'t send invoices. What should have come first?',
    o: [
      ['A stricter rule', false, 'A stricter rule would stop even more. How could you have seen the problem without stopping anything?'],
      ['A period in audit mode, which only logs', true, 'The log shows what <b>would</b> have been blocked. You tune the rule, add the exception for invoices, and then block.'],
      ['Training for the shop staff', false, 'They did nothing wrong. The rule met normal work. Where would that have been visible?'],
      ['DLP on more devices', false, 'Then more people would be blocked. What can a rule do besides blocking?'],
    ],
  },
  recall: { id: '41c', items: [
    ['Why can a mail pass SPF and still be forged?', 'SPF checks the envelope sender, and the reader sees the From line. An attacker passes SPF with a domain of their own.'],
    ['What exactly does DMARC add to SPF and DKIM?', ['Three things:', 'The passing domain must <b>fit the From line</b>', 'A <b>policy</b> for mail that fails', '<b>Reports</b> to the owner of the domain']],
    ['Why do you start with p=none and not with p=reject?', 'You do not know all your own senders yet. The reports show them, and until then nothing real is lost.'],
    ['When does an agent beat a central proxy, and when is it the other way round?', ['It depends on where the device is, and whose it is:', '<b>Agent:</b> laptops away from the office, USB and printing', '<b>Proxy:</b> one policy and log, and devices without your software']],
    ['Why does DLP need more than a search for 16 digits?', 'Tracking and order numbers have 16 digits too. A checksum, words nearby, and the direction remove most false alarms.'],
  ] },
};

export default {
  id: '4-1c', minutes: 45,
  summary: 'Decide from real headers whether an email is genuine, bring a domain to full protection, and stop private data from leaving.',
  data,
  widgets: { maildesk: (el, d) => import('./fig-4-1c.js').then(m => m.maildesk(el, d)) },
  sections: [
    { id: 'two', title: 'Every email has two senders', covers: [1], html: `
<p class="lede">SMTP, the protocol that carries mail, does not check the sender. And one mail can name two different ones.</p>
<pre class="code">Return-Path: &lt;x91@bulk-sender.example&gt;
From: Ada Brooks &lt;ada.brooks@birchline.example&gt;
To: dana.whitfield@birchline.example
Subject: Urgent payment today</pre>
${T(['', 'Envelope from', 'Header from'], [
  ['<b>Where you see it</b>', '<code>Return-Path</code>', '<code>From:</code>'],
  ['<b>Paper letter</b>', 'The sender on the envelope', 'The name in the letterhead'],
  ['<b>Used for</b>', 'Returning mail that can\'t be delivered', 'What the reader sees'],
  ['<b>Checked by</b>', 'SPF', 'DMARC'],
])}
<div data-w="ask" data-d="askTwo"></div>` },
    { id: 'three', title: 'Three checks against forged senders', covers: [1], html: `
<p class="lede">The sending domain publishes three short texts in its DNS. Only its owner can write them, so a forger can't.</p>
${T(['Name', 'Question it answers', 'What it checks', 'Record is at'], [
  ['<b>SPF</b>', 'May this server send for the domain?', 'IP address against a list', 'The domain itself'],
  ['<b>DKIM</b>', 'Who signed it, and is it unchanged?', 'A digital signature', '<code>s1._domainkey</code> under the domain'],
  ['<b>DMARC</b>', 'Does a pass fit the From line, and what if not?', 'The two results', '<code>_dmarc</code> under the domain'],
])}
<p>You can look the records up yourself. Point at a command, or tap it, to see its job.</p>
<pre class="code">$ dig txt birchline.example +short
"v=spf1 ip4:192.0.2.8 -all"
$ dig txt s1._domainkey.birchline.example +short
"v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQ..."
$ dig txt _dmarc.birchline.example +short
"v=DMARC1; p=reject; rua=mailto:dmarc@birchline.example"</pre>
<div data-w="pflow" data-d="flow"></div>
<h3>SPF: the ending decides</h3>
${T(['Ending', 'All other servers', 'Use'], [
  ['<code>-all</code>', 'Fail', 'The goal'],
  ['<code>~all</code>', 'Soft fail: suspicious, but not refused', 'While you are still looking for senders'],
  ['<code>?all</code>', 'Neutral: no statement', 'Of little use'],
  ['<code>+all</code>', 'Pass, for everybody on the internet', 'Never'],
])}
<ul><li><b><code>include:</code></b> adds the list of a service that sends for you.</li>
<li><b>One record only.</b> Two SPF records for a domain are an error, and so are more than 10 DNS lookups. Then the check ends in an error.</li>
<li><b>Weak point:</b> forwarding. The forwarding server is not on your list.</li></ul>
<h3>DKIM: a signature on the mail</h3>
<ul><li><b>The private key</b> stays on the mail server and signs the text and chosen headers. The public key is in DNS.</li>
<li><b><code>d=</code></b> names the domain that signed. <b><code>s=</code></b> is the selector: which of its keys was used. So keys can be changed one by one.</li>
<li><b>It does not encrypt.</b> Everybody can still read the mail.</li>
<li><b>Weak point:</b> a mailing list that adds a footer changes the text, and the signature breaks.</li></ul>
<h3>DMARC: it must fit the From line</h3>
<div class="callout note"><b>The rule</b> DMARC passes if SPF passes <b>or</b> DKIM passes, and that pass is for the domain in the From line. This fit is called <b>alignment</b>.</div>
<ul><li><b>Relaxed alignment</b> is the standard: <code>mail.birchline.example</code> fits <code>birchline.example</code>. <b>Strict</b> means exactly the same name.</li>
<li><b>Policy <code>p=</code>:</b> <code>none</code> only watches, <code>quarantine</code> treats failed mail as suspicious (junk), <code>reject</code> asks to refuse it.</li>
<li><b>Reports:</b> <code>rua=</code> gets daily summaries of who sent in your name, <code>ruf=</code> gets single failures.</li></ul>
<h3>The result in the header</h3>
<p>The receiving server writes its result into the mail. Here everything fits:</p>
<pre class="code">Return-Path: &lt;bounce@mail.birchline.example&gt;
From: Birchline Books &lt;orders@birchline.example&gt;
Authentication-Results: mx.college.example;
  spf=pass smtp.mailfrom=mail.birchline.example;
  dkim=pass header.d=birchline.example header.s=s1;
  dmarc=pass (p=reject) header.from=birchline.example</pre>
<div class="callout trap"><b>Whose result is it?</b> Trust only the line that <b>your own</b> server wrote. An attacker can put a false one into the mail.</div>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askForward"></div>` },
    { id: 'desk', title: 'Judge five emails', covers: [1], html: `
<p class="lede">Now you are the mail server. Compare the message with the records, and fill in the results yourself.</p>
<div data-w="maildesk" data-d="desk"></div>
<div class="callout trap"><b>Exam trap</b> A look-alike domain can pass SPF, DKIM, and DMARC. They prove <b>which domain</b> sent the mail, and not that the sender is honest.</div>` },
    { id: 'roll', title: 'Turn it on without losing mail', covers: [1], html: `
<p class="lede">A strict policy also blocks your own senders that you forgot. So the order matters.</p>
<div data-w="steps" data-d="roll" data-noacr></div>
<div data-w="ask" data-d="askNone"></div>
<h3 data-noacr>BIMI: the logo beside the mail</h3>
<p>BIMI shows the company's logo next to its mail in the inbox. It is a reward for protected domains, not a filter.</p>
${T(['It needs', 'Why'], [
  ['<span data-noacr>DMARC</span> with <code>quarantine</code> or <code>reject</code>', 'A logo beside forged mail would help the forger. So <code>none</code> is not enough'],
  ['A DNS record at <code>default._bimi</code>', 'It says where the logo is'],
  ['The logo as an SVG picture over HTTPS', 'The mail program has to fetch it'],
  ['Often a certificate for the logo (VMC or CMC)', 'It proves that the logo is yours. A VMC needs a registered trademark'],
])}
<pre class="code">$ dig txt default._bimi.birchline.example +short
"v=BIMI1; l=https://birchline.example/logo.svg; a=https://birchline.example/vmc.pem"</pre>
<div class="callout note"><b>Newer than most books</b> The DMARC standard was renewed in May 2026 (RFC 9989). The old field <code>pct=</code>, a share of the mail, is gone. You may still see it in questions.</div>` },
    { id: 'filter', title: 'Content filters', covers: [0], html: `
<p class="lede">A content filter decides which websites and files users may reach. It blocks by category, reputation, address, or file type.</p>
${T(['', 'Agent-based', 'Centralized proxy'], [
  ['<b>Where it runs</b>', 'Software on every device', 'One server or cloud service that all web traffic passes'],
  ['<b>Works at home</b>', 'Yes, on any network', 'Only through a VPN, or if the proxy is in the cloud'],
  ['<b>Devices you do not manage</b>', 'No', 'Yes, while they are on your network'],
  ['<b>Work for you</b>', 'Install it and keep it running on each device', 'One policy and one log'],
  ['<b>If it fails</b>', 'One device is unprotected', 'Nobody can browse: a single point of failure'],
])}
<p>This is what a proxy writes when it stops a visit to a fake sign-in page:</p>
<pre class="code">2026-12-14T17:20:05Z user=lena.ortiz src=10.20.5.22
  method=CONNECT host=login-birchline.example:443
  category=newly-registered action=BLOCK policy=web-standard</pre>
<ul><li><b>Why "newly registered"?</b> Attackers use a domain for a few days. Real companies seldom need one that is a day old.</li>
<li><b>HTTPS:</b> the proxy sees only a host name. To read more, it decrypts with its own certificate, which every PC must trust. Leave out banks and health sites.</li>
<li><b>Forward or reverse:</b> a forward proxy stands in front of users who go out. A <b>reverse proxy</b> stands in front of your servers.</li></ul>
<div data-w="pick" data-d="place"></div>` },
    { id: 'dlp', title: 'Data loss prevention', covers: [0], html: `
<p class="lede">CompTIA lists DLP under content filters. The direction is the difference: a web filter asks where users go, and DLP asks what leaves.</p>
${T(['Kind', 'Data is', 'It watches'], [
  ['<b>Endpoint DLP</b>', 'In use', 'USB sticks, printing, the clipboard, uploads'],
  ['<b>Network DLP</b>', 'In transit', 'Email and web traffic that leave the company'],
  ['<b>Storage or cloud DLP</b>', 'At rest', 'Shares, mailboxes, cloud folders. It finds data in the wrong place'],
])}
<div data-w="sorter" data-d="dlpSort"></div>
<h3>How it recognizes private data</h3>
<ul><li><b>Pattern and checksum:</b> 16 digits that also pass the check that every card number has.</li>
<li><b>Keywords:</b> such as "confidential", best together with a pattern.</li>
<li><b>Fingerprint:</b> a hash of a known document or form, or of a customer list.</li>
<li><b>Label:</b> the file is marked, for example as Restricted.</li></ul>
<div data-w="triage" data-d="match"></div>
<p>A match can be <b>logged</b>, <b>warn</b> the user and ask for a reason, <b>encrypt</b>, <b>quarantine</b>, or <b>block</b>.</p>
<div data-w="ask" data-d="askDlp"></div>
<div class="callout trap"><b>What DLP can't see</b> A photo of the screen, a file that is already encrypted, and data that no rule describes.</div>` },
  ],
  traps: [
    'SPF checks the envelope sender (Return-Path), not the From line that the reader sees.',
    'DMARC needs one aligned pass, from SPF or DKIM. It does not need both.',
    'DKIM signs. It does not encrypt, so the mail stays readable for everybody.',
    'p=none protects nobody. It only collects reports.',
    'BIMI shows a logo for mail that already passed. DMARC does the blocking.',
    'A look-alike domain can pass all three checks.',
    'A forward proxy protects users who go out. A reverse proxy protects servers.',
    'Network DLP does not see a USB stick. Endpoint DLP does.',
  ],
  cards: [
    ['What does SPF check?', 'Whether the IP address of the sending server is on the list that the domain of the Return-Path publishes.'],
    ['What does DKIM prove?', 'Which domain signed the mail, and that the signed parts were not changed.'],
    ['What does DMARC add?', 'The pass must fit the From domain, a policy for failures, and reports.'],
    ['When does DMARC pass?', 'When SPF or DKIM passes for the domain in the From line. One is enough.'],
    ['Name the three DMARC policies.', 'none (watch), quarantine (treat as suspicious), reject (refuse).'],
    ['What is alignment?', 'The domain that passed SPF or DKIM is the same as the domain in the From line.'],
    ['Where is the DMARC record of a domain?', 'In a TXT record at _dmarc under the domain.'],
    ['What is a DKIM selector?', 'The name of one key, such as s1. It lets a domain use several keys and change them.'],
    ['What does -all at the end of an SPF record mean?', 'All servers that are not listed fail. ~all is only a soft fail.'],
    ['Which check breaks when mail is forwarded?', 'SPF, because the forwarding server is not on the list. DKIM usually survives.'],
    ['What goes to the rua address?', 'Aggregate reports: who sent mail in the name of your domain, and with which result.'],
    ['What does BIMI do?', 'It shows the logo of the brand beside mail from a domain that enforces DMARC.'],
    ['What does BIMI need first?', 'DMARC with quarantine or reject.'],
    ['What is a content filter?', 'It allows or blocks websites and files by category, reputation, address, or type.'],
    ['What is the strength of an agent-based filter?', 'It works on every network, also at home, because it runs on the device.'],
    ['What is the strength of a centralized proxy?', 'One policy and one log for all traffic, also for devices without your software.'],
    ['Forward proxy or reverse proxy: which one filters the browsing of staff?', 'The forward proxy.'],
    ['Which DLP finds card numbers in old shared folders?', 'Storage DLP. The data is at rest.'],
    ['Which DLP stops a copy to a USB stick?', 'Endpoint DLP. The data is in use on the device.'],
    ['Why does a DLP rule start in audit mode?', 'To see what it would block, and to tune it before it disturbs real work.'],
  ],
  quiz: [
    { q: 'Customers get forged invoices that show the company\'s own domain in the From line. SPF and DKIM are already published. Which of the following should the company add?', o: ['A BIMI record with the company logo', 'A second SPF record for the invoices', 'An enforcing DMARC policy', 'A content filter on the office network'], a: 2, why: 'Only DMARC ties the checks to the From line and tells receivers to refuse failures. A second SPF record is an error, and BIMI blocks nothing.' },
    { q: 'An analyst reads this header. Which of the following best explains the result?', x: 'From: billing@birchline.example\nAuthentication-Results: mx.example;\n spf=pass smtp.mailfrom=bulk-x.example;\n dkim=pass header.d=bulk-x.example;\n dmarc=fail header.from=birchline.example', o: ['The passes are for a different domain', 'The DKIM signature was damaged on the way', 'The DNS server of the sender did not answer', 'The SPF record of birchline.example has two entries'], a: 0, why: 'Both checks passed for bulk-x.example. Neither is aligned with birchline.example, so DMARC fails. A damaged signature would show dkim=fail.' },
    { q: 'A company wants to see who sends mail in its name, without any risk for real mail. Which DMARC policy fits best?', o: ['p=reject', 'p=none', 'p=quarantine', 'No record at all'], a: 1, why: 'none delivers everything and still sends reports. Without a record, there are no reports.' },
    { q: 'An administrator looks up a domain and gets this answer. What is the most serious problem?', x: '$ dig txt shop.example +short\n"v=spf1 ip4:192.0.2.8 +all"', o: ['The record has no DKIM key', 'The IP address is private', 'The record must be at _dmarc', 'Every server passes'], a: 3, why: '+all lets everybody pass, so the list in front of it is useless. A DKIM key has its own record.' },
    { q: 'Mail from a company reaches a partner through a forwarding service. SPF fails, and DKIM passes for the company\'s domain. What does DMARC report?', o: ['Fail, because both checks must pass', 'Fail, because SPF counts more than DKIM', 'Pass, because one aligned pass is enough', 'None, because forwarded mail is not checked'], a: 2, why: 'DMARC needs SPF or DKIM, aligned with the From line. Here DKIM gives it.' },
    { q: 'Marketing wants the company logo to appear beside its mail in customers\' inboxes. The DMARC policy is p=none. What must happen first?', o: ['The policy must become quarantine or reject', 'The logo must be attached to every single mail', 'The mail must be encrypted', 'The SPF record must be deleted'], a: 0, why: 'BIMI works only for domains that enforce DMARC. Attaching a picture does not put a logo into the inbox list.' },
    { q: 'Employees travel for weeks and use hotel networks without a VPN. The company wants the same web filter everywhere. Which of the following is best?', o: ['A proxy server at headquarters', 'Agent-based filtering on the laptops', 'A stricter firewall at headquarters', 'A DNS record with a filter policy'], a: 1, why: 'The agent runs on the device, so the network does not matter. Traffic from a hotel never reaches a proxy at headquarters.' },
    { q: 'An employee copies a customer list from a laptop to a USB stick. Which control would most likely have stopped this?', o: ['Network DLP at the mail gateway', 'A reverse proxy', 'Storage DLP on the file server', 'Endpoint DLP'], a: 3, why: 'The copy never crossed the network. Only software on the laptop can see the USB port.' },
    { q: 'A web proxy blocked the request below. Which rule of the content filter did this?', x: 'user=lena.ortiz method=CONNECT\nhost=parcel-refund.example:443\ncategory=newly-registered action=BLOCK', o: ['A file type rule', 'A keyword rule', 'A category rule', 'A quota for bandwidth'], a: 2, why: 'The log names the category. New domains are typical for phishing. The proxy did not read any content here.' },
    { q: 'A DLP rule for card numbers blocks hundreds of mails with tracking numbers each day. Which change helps most?', o: ['Switch the rule off', 'Check the checksum as well', 'Block all mail with attachments', 'Scan only mail from the finance team'], a: 1, why: 'Real card numbers pass a checksum, and most tracking numbers do not. Watching only finance would miss everybody else.' },
    { q: 'A user gets a mail from pay@birchline-books.example. The real company uses birchline.example. SPF, DKIM, and DMARC all pass. What is the best explanation?', o: ['The attacker owns the look-alike domain', 'The attacker stole the DKIM key of the company', 'The mail server skipped the checks', 'The company forgot its DMARC record'], a: 0, why: 'The checks confirm the domain that sent the mail. An attacker can set them up for a domain of their own.' },
    { q: 'Which two are signs that a mail was changed or signed by someone else, and not only sent from a wrong server?', o: ['The DKIM body hash does not match', 'The IP address is not in the SPF record', 'The d= value names an unknown domain', 'The Return-Path is empty', 'The DMARC policy is none'], a: [0, 2], why: 'The body hash shows a change, and d= shows who signed. SPF looks only at the sending server.' },
    { q: 'A newsletter service sends for the company. Its mail passes SPF and DKIM for the service\'s own domain and lands in junk. What is the best fix?', o: ['Set the DMARC policy to none for good', 'Tell customers to check their junk folder', 'Ask the service to use a new IP address', 'Let the service sign with the company\'s domain'], a: 3, why: 'With d= set to the company\'s domain, DKIM is aligned and DMARC passes. A lasting p=none would let forgers through as well.' },
    { q: 'A company plans a central web proxy that also reads HTTPS traffic. Which of the following is needed on every PC?', o: ['The private key of each website', 'A DKIM selector', 'Trust in the certificate of the proxy', 'A copy of the web filter log'], a: 2, why: 'The proxy decrypts and encrypts again with its own certificate. PCs that do not trust it show a warning on every site.' },
  ],
};
