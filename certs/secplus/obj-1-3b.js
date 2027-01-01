// Lesson 1.3b: PKI and certificates. The certificate desk and the chain are in fig-1-3b.js.
// The request and the certificate shown here were made with OpenSSL 3.0 and shortened where the text says so.
const C = { root: '#8e4ec6', mid: '#3451d1', leaf: '#0e9f8e', warn: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// One case: what the laptop knows, and what is on the certificate.
const ctx = (addr, x = {}) => [['Address', `<code>${addr}</code>`], ['Date', x.date || 'Dec 31, 2026'], ['Trusted roots', `<span data-noacr>${x.roots || 'Example Root CA'}</span>`], ['Revoked serials', x.crl || '7B:02, C4:90']];
const rows = (names, x = {}) => [['Names', names], ['Issued by', x.by || 'Example Issuing CA'], ['Valid from', x.from || 'Nov 2, 2026'], ['Valid until', x.to || 'May 20, 2027'], ['Serial number', x.sn || '5A:11'], ['Sent with it', x.sent || 'Example Issuing CA']];
const fix = (a, o) => ({ l: 'What repairs it?', a, o });

const data = {
  start: {
    problem: 'Anybody can make a pair of keys and say "I am your bank". The encryption would be perfect, with the wrong partner. How does your browser know whose key it has?',
    idea: 'Somebody you already trust has <b>signed</b> a note: this key belongs to this name. The note is the certificate, and the signer is a certificate authority.',
    points: ['<b>The name</b> must be the one you asked for', '<b>The signer</b> must lead to someone you trust', '<b>The time</b> must fit, and nobody has cancelled it'],
    know: ['Read a certificate and find out why a browser refuses it', 'Choose between a public, an internal, a self-signed, and a wildcard certificate', 'Put the steps of a certificate request in order, and say where the private key stays', 'Explain what to do when a private key is stolen', 'Tell a CRL from OCSP'],
  },
  askEscrow: {
    q: 'A company keeps copies of the <b>encryption</b> keys of its staff, but never of their <b>signing</b> keys. Why this difference?',
    o: [
      ['Signing keys are too long to store', false, 'Both are small files. What would a second holder of a signing key be able to do?'],
      ['With a copy of the signing key, someone else could sign in that person\'s name', true, 'Then the person can deny every signature. Encrypted files are different: without a copy of the key, they are lost when someone leaves.'],
      ['Encryption keys are not secret', false, 'The private one is. Think about what each key is used for, and what is lost without it.'],
      ['The law forbids any copy of a key', false, 'Copies are allowed, and sometimes required. What does a signature have to prove?'],
    ],
  },
  chain: {
    title: 'The chain of trust', links: [
      { c: C.root, t: 'Root CA', n: 'Example Root CA', rows: [['Signed by', 'Itself'], ['Where is it?', 'In the trust store of your device, since you bought it'], ['How is it kept?', 'Offline, in a safe']] },
      { c: C.mid, t: 'Intermediate CA', n: 'Example Issuing CA', rows: [['Signed by', 'The root CA'], ['Where is it?', 'The web server sends it along'], ['How is it kept?', 'Online, it signs every day']] },
      { c: C.leaf, t: 'Server certificate', n: 'shop.birchline.example', rows: [['Signed by', 'The intermediate CA'], ['Where is it?', 'The web server sends it'], ['How is it kept?', 'Its private key stays on WEB-01']] },
    ],
    end: 'Your browser reads it backwards, from the server up: who signed this, and who signed that? It stops at a root that it already knows.',
  },
  askRoot: {
    q: 'Attackers break into the <b>intermediate</b> CA. Why is that bad, but not the end for everybody who trusts the root?',
    o: [
      ['The intermediate has no private key', false, 'It has one, that is how it signs. What can the root do about it?'],
      ['Browsers do not look at the intermediate', false, 'They do, otherwise the chain has a gap. Who has signed the intermediate, and can take that back?'],
      ['The root can revoke it and sign a new intermediate', true, 'The root key was offline and safe. A stolen root is much worse: it must be removed from every device in the world.'],
      ['The certificates of websites do not depend on it', false, 'They were signed by it, so they have to be replaced. But what does not have to change?'],
    ],
  },
  csr: {
    title: 'From a key to a certificate',
    intro: 'Nora needs a certificate for the shop. Watch what travels, and what does not.',
    lanes: ['WEB-01', 'Certificate authority'], scen: [{ name: 'CSR', steps: [
      { a: 0, b: 0, l: 'Makes a key pair', t: 'A private and a public key. The <b>private key never leaves</b> this server.' },
      { a: 0, b: 0, l: 'Builds the request', t: 'The CSR holds the name, the company, and the <b>public</b> key. It is signed with the private key, which proves that Nora has it.' },
      { a: 0, b: 1, l: 'The request (CSR)', t: 'It holds no secret. Even by email it would be harmless.' },
      { a: 1, b: 0, l: 'Prove that the name is yours', t: 'The CA asks for a sign that only the owner can give, such as a code in the DNS of the domain.' },
      { a: 0, b: 1, l: 'The code is in place', t: 'The CA looks it up. This check of the <b>name</b> is what you pay a CA for, or what a free one does by itself.' },
      { a: 1, b: 0, l: 'Signed and sent', t: 'The CA signs the name and the public key together, and sends the intermediate certificate too.' },
      { a: 0, b: 0, l: 'Installs both', t: 'The server uses the certificate, the intermediate, and its own private key. Then Nora tests it, and sets up the renewal.' },
    ] }],
  },
  askCsr: {
    q: 'A certificate shop on the web writes: "Please send us your <b>private key</b> too, so that we can finish your certificate." What do you do?',
    o: [
      ['Send it over an encrypted connection', false, 'The connection is not the problem. Who may ever have this key?'],
      ['Send it, but change the password of the server', false, 'The password has nothing to do with it. What could the shop do with the key?'],
      ['Refuse. A CA needs only the public key and the name', true, 'With the private key, the shop could pretend to be your server. The signature on the CSR already proves that you have the key.'],
      ['Send half of the key', false, 'There is no reason for any part of it. What does the CA really sign?'],
    ],
  },
  match: {
    title: 'Choose the certificate', items: [
      { q: 'The public web shop, for customers on any device', o: ['Third-party CA', 'Internal CA', 'Self-signed', 'Wildcard from the internal CA'], a: 0, why: 'Customers\' devices already trust the root of a public CA. They don\'t know your internal one.' },
      { q: '40 internal servers, used only by managed laptops', o: ['Self-signed', 'Internal CA', 'No certificate', 'One certificate for each laptop'], a: 1, why: 'You install your own root on the managed laptops once. After that, they trust all 40 servers.' },
      { q: 'One test box on a desk, used by one developer for a day', o: ['Third-party CA', 'Wildcard', 'Self-signed', 'Root CA'], a: 2, why: 'Encryption works, and the only user knows the box. For anything more, it is the wrong habit.' },
      { q: 'shop, mail, and help under birchline.example, with one certificate', o: ['Self-signed', 'Root CA', 'Key escrow', 'Wildcard'], a: 3, why: '*.birchline.example covers all names one level below. Remember that all these servers then share one private key.' },
      { q: 'birchline.example and birchline-books.example, with one certificate', o: ['A certificate that lists both names', 'A wildcard for birchline.example', 'A self-signed certificate', 'A certificate without a name'], a: 0, why: 'A wildcard works in only one domain. The list of names on a certificate can hold different domains.' },
    ],
  },
  example: {
    title: 'A certificate warning on one laptop', q: 'Sam\'s laptop shows <code>ERR_CERT_DATE_INVALID</code> on the shop page. All other computers open it without a warning. Is the certificate of the shop expired?',
    rows: [
      ['The certificate is valid from Nov 2, 2026 to May 20, 2027.', 'Today is Dec 31, 2026. That fits. So the certificate is not the problem.', 'Do <b>not</b> renew anything. Look at the other side.'],
      ['Only this laptop fails, and it fails on other websites too.', ['What do all these pages have in common?', 'Not the server', 'The laptop'], 'Compare what the <b>laptop</b> brings: its clock, and its trusted roots.'],
      ['Its clock says January 1, 2019.', 'For this laptop, no certificate is valid yet. "Date invalid" can mean expired or <b>not yet valid</b>.', 'Set the clock, and let it take the time from the network.'],
    ],
    end: 'one computer fails: check the computer. All fail: check the server. Then compare name, dates, signer, and serial number, one by one.',
  },
  desk: {
    title: 'Why does the browser refuse this certificate?', hint: 'Compare, tap, repair', save: 'cert', rowq: 'The certificate. Tap the row that causes the error:', need: 'Compare each row of the certificate with the four facts above it.', idle: 'Compare the certificate with the facts above, then tap a row.',
    end: 'The facts on top are what the laptop knows. The rows are what the server sent. Every error is a place where the two do not fit.',
    cases: [
      { id: '13b-date', t: 'Shop', q: 'All customers see <code>ERR_CERT_DATE_INVALID</code>. Yesterday the shop still worked.', ctx: ctx('shop.birchline.example'), rows: rows('shop.birchline.example', { from: 'Jun 13, 2026', to: 'Dec 30, 2026', sn: '3E:07' }), want: [3], near: { 2: 'It began in June, that is in the past. Which other date is there?' }, miss: 'This row fits the facts. The error speaks of a date.',
        ask: [fix(1, [['Set back the clock of the server', 'The browser uses its own clock. And a wrong clock causes new faults.'], ['Get a new certificate and automate the renewal', ''], ['Tell customers to skip the warning', 'Then they also skip it when a real attacker stands in the middle.'], ['Take the serial number off the list', 'It is not on the list. The certificate simply ended.']])], note: 'It ended on December 30. Certificates have an end date so that old keys and old names disappear. Automate the renewal, and nobody has to remember it.' },
      { id: '13b-name', t: 'Name', q: 'A new address for the shop shows <code>ERR_CERT_COMMON_NAME_INVALID</code>.', ctx: ctx('store.birchline.example'), rows: rows('shop.birchline.example'), want: [0], miss: 'This row fits the facts. Which row has to match the address that the user typed?',
        ask: [fix(2, [['Renew the same certificate', 'Then it has a new date and the same wrong name.'], ['Make the key longer', 'A longer key does not change the name.'], ['Get a certificate that also lists store', ''], ['Install the intermediate certificate', 'It is already sent along. The chain is complete.']])], note: 'The address must be on the certificate, letter by letter. Browsers look at the <b>subject alternative names</b>, and one certificate can list several.' },
      { id: '13b-wild', t: 'Wildcard', q: 'The company has a wildcard certificate. Still, the test shop shows a <b>name</b> error.', ctx: ctx('test.shop.birchline.example'), rows: rows('*.birchline.example<br>birchline.example', { sn: '61:D8' }), want: [0], miss: 'This row fits. Count the dots in the address, and compare.',
        ask: [fix(0, [['Get a certificate for test.shop.birchline.example', ''], ['Add test to the trusted roots', 'Roots are certificate authorities, not server names.'], ['Wait until the wildcard is renewed', 'The new one has the same pattern, and the same gap.'], ['Use a self-signed certificate', 'Then the name fits, but nobody has vouched for it. You get the next error.']])], note: 'The star stands for <b>one</b> level: <code>mail.birchline.example</code> fits, <code>test.shop.birchline.example</code> does not.' },
      { id: '13b-self', t: 'Storage', q: 'The internal storage box shows <code>ERR_CERT_AUTHORITY_INVALID</code> on every laptop.', ctx: ctx('nas.birchline.example', { roots: 'Example Root CA, Birchline Internal CA' }), rows: rows('nas.birchline.example', { by: 'nas.birchline.example', from: 'Jan 9, 2026', to: 'Jan 9, 2036', sn: '01', sent: 'Nothing' }), want: [1], near: { 5: 'There is nothing to send, that is right. But why not? Look at who signed it.', 3: 'Ten years are long, but today lies within them.' }, miss: 'This row fits. The error says that the <b>authority</b> is unknown.',
        ask: [fix(3, [['Tell staff to accept the warning', 'They would learn to accept every warning, also on the day of an attack.'], ['Give the certificate twenty years', 'The date is not the problem. Who vouches for the box?'], ['Remove encryption from the box', 'Then the warning is gone, and so is the protection.'], ['Get a certificate from Birchline Internal CA', '']])], note: 'It has signed itself. That is a <b>self-signed</b> certificate. The laptops already trust the internal CA, so a certificate from there works without a warning.' },
      { id: '13b-crl', t: 'Stolen', q: 'A stolen server backup held a private key. Now browsers show <code>ERR_CERT_REVOKED</code>.', ctx: ctx('shop.birchline.example', { crl: '7B:02, 5A:11' }), rows: rows('shop.birchline.example'), want: [4], miss: 'This row fits the facts. Look at the fourth fact: what is it a list of?',
        ask: [fix(2, [['Renew the certificate with the same key', 'The thief has this key. A new certificate for it helps the thief too.'], ['Wait until the certificate ends', 'Until May, the shop would not open. And the key would still be stolen.'], ['Make a new key pair, and get a new certificate', ''], ['Remove the number from the list', 'A revocation because of a stolen key is final, and that is good.']])], note: 'The serial number is on the revocation list. The browser refuses the certificate, although the date is fine. Only a <b>new key pair</b> locks out the thief.' },
      { id: '13b-chain', t: 'Phones', q: 'The shop opens on Nora\'s computer, but some phones show <code>ERR_CERT_AUTHORITY_INVALID</code>.', ctx: ctx('shop.birchline.example'), rows: rows('shop.birchline.example', { sent: 'Nothing' }), want: [5], near: { 1: 'The issuer is real. The root on the phone has signed it. But how can the phone know that?' }, miss: 'This row fits. Follow the chain from the shop up to the trusted root. Where is the gap?',
        ask: [fix(1, [['Install the root on every customer\'s phone', 'It is already there, look at the facts. And you can\'t reach the phones of customers.'], ['Install the intermediate certificate on the server', ''], ['Get a wildcard certificate', 'The name is right already.'], ['Turn off the check for revoked certificates', 'Nothing is revoked here. The chain is broken.']])], note: 'The phone knows only the root. The server must send the certificate in between. Nora\'s computer had kept it from an earlier visit, which hides the mistake.' },
    ],
  },
  ocsp: {
    title: 'A browser asks whether a certificate still counts',
    intro: 'The key of the shop was stolen, and Nora has had the certificate revoked. A thief now uses it on a false shop.',
    vb: [700, 270],
    nodes: [{ id: 'pc', x: 110, y: 200, label: 'Customer', sub: 'browser' }, { id: 'bad', x: 580, y: 200, label: 'False shop', sub: 'stolen key' }, { id: 'ca', x: 345, y: 50, label: 'Server of the CA', sub: 'OCSP' }],
    edges: [['pc', 'bad'], ['pc', 'ca']],
    mobile: { vb: [330, 330], pos: { ca: [165, 40], pc: [85, 180], bad: [240, 285] } },
    steps: [
      { ph: 'Connect', color: C.mid, path: ['pc', 'bad'], l: 'Hello', t: 'An attacker has led the customer to the false shop. The address looks right.' },
      { ph: 'Connect', color: C.bad, path: ['bad', 'pc'], l: 'Certificate', t: 'It is the real certificate of the shop. Name, date, and signature are fine, and the thief has the key.' },
      { ph: 'Ask', color: C.root, path: ['pc', 'ca'], l: 'Is 5A:11 good?', t: 'The browser asks the CA about this <b>one</b> serial number. This is OCSP.' },
      { ph: 'Ask', color: C.root, path: ['ca', 'pc'], l: 'Revoked', t: 'The answer is signed by the CA. It can be good, revoked, or unknown.' },
      { ph: 'Decide', color: C.leaf, path: ['pc', 'bad'], l: 'No, thanks', t: 'The browser ends the connection and shows an error. No password has been sent.', subs: { bad: '!refused' } },
    ],
  },
  askSoft: {
    q: 'The OCSP server does not answer. Many browsers then <b>open the page anyway</b>. Why is that a gap, although it is meant well?',
    o: [
      ['The page is then not encrypted', false, 'The encryption is the same. What does the browser not know?'],
      ['An attacker in the network can block the question, and the stolen certificate works', true, 'This is called <b>soft fail</b>. The browser prefers an open page to an error. A list that is already on the device can\'t be blocked like that.'],
      ['The certificate loses its name', false, 'Nothing on the certificate changes. Who might want that no answer arrives?'],
      ['The CA forgets the certificate', false, 'The CA still knows it is revoked. But does the browser hear about it?'],
    ],
  },
  recall: { id: '13b', items: [
    ['What does a certificate prove, and what not?', ['It ties a <b>name</b> to a public key.', 'It does not say that the owner is honest', 'False shops have valid certificates too']],
    ['A browser refuses a certificate. What do you compare?', ['Four things:', 'The <b>name</b> with the address', 'The <b>dates</b> with the clock', 'The <b>issuer</b> with the trusted roots', 'The <b>serial number</b> with the revocations']],
    ['Why is the root CA kept offline?', 'Everything hangs on its key. A stolen intermediate can be revoked, but a stolen root must be removed from every device.'],
    ['Why does the private key not go into the CSR?', 'Whoever has it can pretend to be the server. The CA signs only the name and the public key.'],
    ['A private key was stolen. Why is a renewal not enough?', 'The thief still has a working key. Revoke the certificate, make a new key pair, and get a new certificate for it.'],
    ['CRL or OCSP: what is the difference?', 'A CRL is a complete list that you download. OCSP answers a question about one certificate, at this moment.'],
  ] },
};

export default {
  id: '1-3b', minutes: 45,
  summary: 'Read certificates like a browser does. Find out why six of them are refused, repair them, and follow a request from the key to the signature.',
  data,
  widgets: { certdesk: (el, d) => import('./fig-1-3b.js').then(m => m.certdesk(el, d)), chain: (el, d) => import('./fig-1-3b.js').then(m => m.chain(el, d)) },
  sections: [
    { id: 'pki', title: 'Public and private keys', covers: [0], html: `
<p class="lede"><b>PKI</b> is everything that ties a public key to a name: the authorities, their rules, and the certificates.</p>
${T(['', 'Public key', 'Private key'], [
  ['<b>Who has it?</b>', 'Everybody. It stands on the certificate', 'Only the owner'],
  ['<b>Used to</b>', 'Encrypt to the owner, and check the owner\'s signature', 'Decrypt, and sign'],
  ['<b>If it gets out</b>', 'Nothing happens. It is meant to', 'Anybody can pretend to be the owner'],
])}
<h3>Key escrow</h3>
<p>With <b>key escrow</b>, a copy of a private key is kept in a safe place, often by a third party.</p>
<ul><li><b>Why:</b> someone leaves the company, and their encrypted mail must still be read. Or a court orders it.</li>
<li><b>The risk:</b> the store of keys is a rich target. So two people are needed to take a key out.</li></ul>
<div data-w="ask" data-d="askEscrow"></div>` },
    { id: 'cert', title: 'What a certificate says', covers: [1], html: `
<p class="lede">A certificate is an ID card for a key. Here is a real one, with the long numbers cut short.</p>
<pre class="code">$ openssl x509 -in shop.crt -noout -text
Serial Number: 21:48:6e:4c:04:51:5c...
Issuer: O = Example Trust,
        CN = Example Issuing CA
Validity
    Not Before: Dec 31 19:59:00 2026 GMT
    Not After : Jul  9 19:59:00 2027 GMT
Subject: O = Birchline Books,
         CN = shop.birchline.example
Public Key Algorithm: id-ecPublicKey
    Public-Key: (256 bit)
X509v3 Subject Alternative Name:
    DNS:shop.birchline.example
X509v3 CRL Distribution Points:
    URI:http://crl.trust.example/issuing.crl
Signature Algorithm: sha256WithRSAEncryption</pre>
${T(['Field', 'Question it answers'], [
  ['<b>Subject alternative name</b>', 'For which addresses does it count? Browsers check this field, not the older common name (CN)'],
  ['<b>Issuer</b>', 'Who has signed it?'],
  ['<b>Validity</b>', 'From when to when?'],
  ['<b>Public key</b>', 'Which key belongs to this name?'],
  ['<b>Serial number</b>', 'Which certificate is it exactly? Needed to cancel it'],
  ['<b>CRL distribution point</b>', 'Where can I see whether it has been cancelled?'],
])}
<p>The private key is <b>not</b> in it. A file of type PFX or P12 can hold both, so treat such a file like a password.</p>
<h3>Why do you trust the signer?</h3>
<p>Because someone above has signed for it, up to a <b>root of trust</b>: the start that you accept without proof.</p>
<div data-w="chain" data-d="chain"></div>
<div data-w="ask" data-d="askRoot"></div>
<div class="callout note"><b>Root of trust has two meanings</b> With certificates, it is the root CA. In hardware, it is the part that is trusted first when a device starts, such as a TPM.</div>` },
    { id: 'csr', title: 'Asking for a certificate', covers: [2], html: `
<p class="lede">To get a certificate, you send a <b>certificate signing request</b>. This step is called CSR generation. The private key stays at home.</p>
<div data-w="ladder" data-d="csr"></div>
<h3>The same on the server</h3>
<pre class="code">$ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out shop.key
$ openssl req -new -key shop.key -out shop.csr
$ openssl req -in shop.csr -noout -text
Certificate Request:
    Subject: O = Birchline Books,
             CN = shop.birchline.example
    Public Key Algorithm: id-ecPublicKey
        Public-Key: (256 bit)
    Requested Extensions:
        X509v3 Subject Alternative Name:
            DNS:shop.birchline.example
    Signature Algorithm: ecdsa-with-SHA256</pre>
<ul><li><b>shop.key</b> is the secret. Only the web server may read it.</li>
<li><b>shop.csr</b> goes to the CA. You see a name, a public key, and a signature.</li></ul>
<div data-w="ask" data-d="askCsr"></div>
<details class="deep"><summary>How closely does the CA look? <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Domain validation (DV):</b> you control the domain name. This takes minutes, and can be automated.</li>
<li><b>Organization validation (OV):</b> the company exists, too.</li>
<li><b>Extended validation (EV):</b> a deeper check of the company. The encryption is the same for all three.</li></ul></div></details>` },
    { id: 'kinds', title: 'Which kind do you need?', covers: [1], html: `
<p class="lede">Ask one question first: who has to trust it? Strangers, your own devices, or only you?</p>
${T(['Kind', 'Signed by', 'Trusted by', 'Fits'], [
  ['<b>Third-party</b>', 'A public CA', 'All common devices', 'Public websites'],
  ['<b>Internal CA</b>', 'Your own CA', 'Devices on which you installed its root', 'Internal servers, staff Wi-Fi'],
  ['<b>Self-signed</b>', 'Its own key', 'Nobody, until someone accepts it', 'A short test'],
])}
<p>The other question is how many names it covers:</p>
${T(['Names', 'Covers', 'Does not cover', 'Weak point'], [
  ['<b>One name</b>', '<code>shop.birchline.example</code>', 'Anything else', 'Many certificates to look after'],
  ['<b>Wildcard</b><br><code>*.birchline.example</code>', '<code>shop</code>, <code>mail</code>, <code>help</code>: one level', '<code>a.b.birchline.example</code>, and the bare <code>birchline.example</code>', 'One private key on many servers. One break-in hits them all'],
  ['<b>Several names</b>', 'Every name on its list, also in other domains', 'A name that is not on the list', 'A new name needs a new certificate'],
])}
<div data-w="pick" data-d="match"></div>
<div class="callout trap"><b>Exam trap</b> Self-signed does not mean weak encryption. The encryption is just as strong. What is missing is someone who vouches for the <b>name</b>.</div>` },
    { id: 'revoke', title: 'Certificate revocation', covers: [3], html: `
<p class="lede">A key is stolen in January, and the certificate runs until May. Somebody must tell the world. There are two ways.</p>
${T(['', 'CRL', 'OCSP'], [
  ['<b>What it is</b>', 'A signed <b>list</b> of all revoked serial numbers', 'A <b>question</b> about one certificate'],
  ['<b>How it works</b>', 'You download the list now and then', 'You ask the CA at this moment'],
  ['<b>Answer</b>', 'On the list, or not', 'Good, revoked, or unknown'],
  ['<b>Weak point</b>', 'Can be large, and is old between two updates', 'One more request, and the CA learns which site you visit'],
  ['<b>Words in a question</b>', '"Published list"', '"Real time", "status of one certificate"'],
])}
<div data-w="pflow" data-d="ocsp"></div>
<div data-w="ask" data-d="askSoft"></div>
<div class="callout note"><b data-noacr>OCSP stapling</b> The web server fetches the signed answer itself, and hands it over with the certificate. That is faster, and the CA no longer learns who visits. <span class="tag">beyond</span></div>
<h3>What is new in practice <span class="tag">beyond</span></h3>
<p>The exam lists both CRL and OCSP. Public websites are moving on:</p>
<ul><li><b>OCSP is optional</b> for public CAs (rules of 2023), and CRLs are required. Let's Encrypt switched its OCSP service off in August 2025. Private CAs still use it.</li>
<li><b>Certificates live shorter.</b> For public websites, the limit is 200 days since March 15, 2026.</li>
<li><b>And even shorter soon:</b> 100 days from March 2027, and 47 days from March 2029.</li>
<li><b>So automate the renewal.</b> The less time a stolen key works, the less you depend on revocation.</li></ul>` },
    { id: 'desk', title: 'Find the fault', covers: [0, 1, 3], html: `
<p class="lede">A browser compares four things. If one does not fit, it shows an error, and you are called.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="certdesk" data-d="desk"></div>
<h3>What the error tells you</h3>
${T(['Browser error', 'What does not fit', 'Look at'], [
  ['<code>ERR_CERT_DATE_INVALID</code>', 'Expired, or not valid yet', 'End date, and the clock of the computer'],
  ['<code>ERR_CERT_COMMON_NAME_INVALID</code>', 'The address is not on the certificate', 'The list of names'],
  ['<code>ERR_CERT_AUTHORITY_INVALID</code>', 'The signer is unknown', 'Self-signed, a missing intermediate or root, or an attacker in the middle'],
  ['<code>ERR_CERT_REVOKED</code>', 'It was cancelled', 'Why was it revoked? Then a new key'],
])}` },
  ],
  traps: [
    'The private key never goes to the CA. The CSR holds only the public key.',
    'A padlock means that the name fits and the traffic is encrypted. It does not mean that the site is honest.',
    'Self-signed encryption is as strong as any other. Only the proof of the name is missing.',
    'A wildcard covers one level only: mail.corp.example, but not a.b.corp.example.',
    'After a key theft, a renewal with the same key is useless. You need a new key pair.',
    'CRL is a list, OCSP is a live question about one certificate.',
    'A date error on one single computer usually means that its clock is wrong.',
    'Do not put signing keys in escrow. Someone else could then sign in that person\'s name.',
  ],
  cards: [
    ['What does PKI do?', 'It ties public keys to names, with authorities, rules, and certificates.'],
    ['Which key stands on a certificate?', 'The public key. The private key is never on it.'],
    ['What is key escrow?', 'A copy of a private key is kept safely, so that data can be recovered later.'],
    ['Which keys should not go into escrow?', 'Signing keys, because non-repudiation would be lost.'],
    ['What does a certificate authority do?', 'It checks who asks, and signs the name together with the public key.'],
    ['What is the root of trust with certificates?', 'The root CA certificate in the trust store of your device.'],
    ['Why is a root CA kept offline?', 'A stolen root key would break the trust in everything below it.'],
    ['What does an intermediate CA do?', 'It signs certificates every day, so that the root key can stay offline.'],
    ['What is a self-signed certificate?', 'One that is signed with its own key. Nobody else vouches for the name.'],
    ['What is a third-party certificate?', 'One from a public CA that common devices already trust.'],
    ['When is an internal CA a good choice?', 'For internal servers and managed devices, on which you can install its root.'],
    ['What does *.corp.example cover?', 'All names one level below corp.example, such as mail.corp.example.'],
    ['What is the weak point of a wildcard certificate?', 'The same private key lies on many servers.'],
    ['What is a CSR?', 'A certificate signing request: the name and the public key, signed with the private key.'],
    ['What is the first step on the way to a certificate?', 'Making the key pair on the server.'],
    ['What is a CRL?', 'A signed list of the serial numbers of revoked certificates.'],
    ['What is OCSP?', 'A live question to the CA about one certificate. The answer is good, revoked, or unknown.'],
    ['What do you do when a private key is stolen?', 'Revoke the certificate, make a new key pair, and get a new certificate.'],
    ['Which field do browsers compare with the address?', 'The subject alternative name.'],
    ['A site works on some devices and fails on others with "unknown authority". What is likely?', 'The server does not send the intermediate certificate.'],
    ['What is OCSP stapling?', 'The web server hands over the signed OCSP answer itself.'],
  ],
  quiz: [
    { q: 'Users see a warning on an internal site. An administrator runs a check. What is the most likely cause?', x: '$ openssl x509 -in site.crt -noout \\\n    -subject -issuer\nsubject=CN = files.corp.example\nissuer=CN = files.corp.example', o: ['The certificate is self-signed', 'The certificate has expired', 'The certificate is on a revocation list', 'The certificate is a wildcard'], a: 0, why: 'Subject and issuer are the same, so it signed itself, and nobody else vouches for it. The output shows no date and no revocation.' },
    { q: 'An administrator needs a certificate for a public website. Which of the following is sent to the certificate authority?', o: ['The private key together with the domain name', 'The root certificate of the browser', 'A signed request with the public key', 'The password of the web server'], a: 2, why: 'The CSR holds the name and the public key, and is signed with the private key. The private key itself never leaves the server.' },
    { q: 'A private key was copied by an attacker. The certificate is valid for four more months. What should the company do?', o: ['Renew the certificate with the same key', 'Revoke it, and get a new one for a new key pair', 'Move the website to a new server with the same key', 'Wait until it expires, and watch the logs closely'], a: 1, why: 'The old key must be cancelled and replaced. A renewal with the same key would also work for the attacker.' },
    { q: 'An application must know the current status of one certificate before each payment, without a large download. Which of the following fits best?', o: ['A CRL', 'A CSR', 'Key escrow', 'OCSP'], a: 3, why: 'OCSP answers for one certificate at that moment. A CRL is a whole list, and may be hours old.' },
    { q: 'A company has a certificate for *.corp.example. For which of these addresses will a browser show a name error?', o: ['eu.mail.corp.example', 'mail.corp.example', 'vpn.corp.example', 'shop.corp.example'], a: 0, why: 'The star stands for exactly one level. In eu.mail there are two levels before corp.example.' },
    { q: 'An employee has left, and the company must read this person\'s encrypted project files. Which of the following makes that possible?', o: ['A certificate revocation list', 'A self-signed certificate', 'Key escrow', 'A wildcard certificate'], a: 2, why: 'With escrow, a copy of the encryption key was kept for such a case. Revocation only cancels a certificate and opens no files.' },
    { q: 'A company runs 60 internal web servers. All users have managed laptops. Which of the following avoids warnings with the least effort and cost?', o: ['A self-signed certificate on each server', 'An internal CA whose root is on all laptops', 'A written instruction to accept the warnings', 'Plain HTTP inside the network'], a: 1, why: 'The laptops trust the root, and with it every certificate that the CA signs. With 60 self-signed ones, each must be accepted alone.' },
    { q: 'What does this output tell you?', x: '$ openssl x509 -in shop.crt -noout -dates\nnotBefore=Mar 20 00:00:00 2026 GMT\nnotAfter=Oct  5 23:59:59 2026 GMT\n$ date\nThu Dec 31 09:12:44 CST 2026', o: ['The certificate is not valid yet', 'The clock of the server is wrong', 'The certificate was revoked in October', 'The certificate has expired'], a: 3, why: 'It ended on October 5, and today is December 31. Dates never show a revocation. For that, you need a CRL or OCSP.' },
    { q: 'A user gets a certificate error on every website, but colleagues in the same office do not. Which of the following should be checked first?', o: ['The date and time of the laptop', 'The certificates of the websites', 'The rules of the office firewall', 'The contract with the public CA'], a: 0, why: 'Only this laptop fails, and it fails everywhere. With a wrong clock, every certificate looks expired or not valid yet.' },
    { q: 'Why do certificate authorities keep the root key offline and sign with an intermediate?', o: ['An intermediate can use much longer keys than a root', 'Browsers do not accept a root', 'A stolen intermediate can be revoked and replaced', 'Offline keys never expire'], a: 2, why: 'The damage stays limited. A stolen root would have to be removed from every device that trusts it.' },
    { q: 'After a new certificate was installed, desktop browsers open a site, but a payment partner\'s program reports this error. What is the best fix?', x: 'error 20 at 0 depth lookup: unable to\nget local issuer certificate', o: ['Ask the partner to turn off this check', 'Install the intermediate on the server', 'Order a certificate with a longer key', 'Create a new CSR with a wildcard'], a: 1, why: 'The program can\'t find the certificate that signed this one, so the chain has a gap. Desktop browsers often have the intermediate stored already.' },
    { q: 'A phishing site shows a padlock and a valid certificate from a public CA. How is this possible?', o: ['The attacker has stolen the root key', 'The browser did not check the certificate', 'The certificate was made with a weak hash', 'The attacker controls the false domain'], a: 3, why: 'The CA checks that the applicant controls the domain, for example a name that looks similar. It does not check whether they are honest.' },
    { q: 'What is the correct order for getting a certificate?', o: ['Key pair, CSR, check by the CA, signed certificate', 'CSR, key pair, signed certificate, check by the CA', 'Check by the CA, CSR, key pair, signed certificate', 'Key pair, signed certificate, CSR, check by the CA'], a: 0, why: 'The CSR needs the public key, so the pair comes first. The CA checks the name before it signs.' },
    { q: 'One server of a group is hacked. All 12 servers share one wildcard certificate. What is the main consequence?', o: ['Only the hacked server needs a new certificate', 'The root CA must be replaced', 'The key of all 12 servers must be replaced', 'The other 11 servers become self-signed'], a: 2, why: 'They all use the same private key, and the attacker may have it now. This is the price for having only one certificate.' },
    { q: 'Which two statements about a certificate are true?', o: ['It holds the private key of the owner', 'It ties a name to a public key', 'It proves that a company is honest', 'It carries the signature of its issuer', 'It hides the name of the website'], a: [1, 3], why: 'Name, public key, and signature of the issuer are its core. The private key stays with the owner, and honesty is not checked.' },
    { q: 'Which of the following is a root of trust for a laptop that opens websites?', o: ['The certificate of the website', 'The root CA certificates in its trust store', 'The answer of the OCSP server', 'The CSR of the web server'], a: 1, why: 'The laptop accepts these roots without further proof. Everything else, also an OCSP answer, is trusted because it leads back to one of them.' },
  ],
};
