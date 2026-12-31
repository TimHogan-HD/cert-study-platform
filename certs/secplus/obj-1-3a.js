// Lesson 1.3a: encryption, hashing, and digital signatures. The crypto bench (fig-1-3a.js) uses the browser's own cryptography.
const C = { sym: '#0e9f8e', asym: '#3451d1', hash: '#d4890b', sign: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Dana emails Omar a door code and a payment order. On the way, someone could read the code, change the amount, or write a false order in Dana\'s name. Which tool stops which?',
    idea: 'Each tool answers a different question. So never ask "is it encrypted?". Ask what you need:',
    points: ['<b>Nobody else may read it:</b> encryption', '<b>Nobody may change it unseen:</b> a hash', '<b>It must really be from Dana:</b> a digital signature'],
    know: ['Choose between symmetric and asymmetric encryption, and give the reason', 'Say which of four keys locks, opens, signs, or checks', 'Explain why passwords are salted and hashed, not encrypted', 'Pick the level of encryption for a laptop, a file, or a database column', 'Tell hiding data from protecting it'],
  },
  askWhy: {
    q: 'Asymmetric encryption solves the problem of sharing a key. Why do we not use it for <b>everything</b>?',
    o: [
      ['It is less secure than symmetric encryption', false, 'With long enough keys, both are strong. Look at the table again: what else is different?'],
      ['It is far too slow for large amounts of data', true, 'The math is heavy, and one RSA operation fits only a few hundred bytes. So it carries a small key, and that key carries the data.'],
      ['It works only between two people', false, 'Anybody with the public key can use it, so it scales very well. What about a 5 GB video?'],
      ['The public key must be kept secret', false, 'It is made to be shared. Which half must stay secret?'],
    ],
  },
  tls: {
    title: 'How a browser and a website agree on a key',
    intro: 'This is TLS (Transport Layer Security) 1.3 in short. Two strangers agree on a secret, although everybody can listen.',
    lanes: ['Browser', 'Website'], scen: [{ name: 'TLS 1.3', steps: [
      { a: 0, b: 1, l: 'Hello, and my half of a key', t: 'The browser says which protocols and algorithms it knows. It sends its half of a <b>key exchange</b>.' },
      { a: 1, b: 0, l: 'My half, my certificate, my signature', t: 'The website sends its own half. It proves who it is: it <b>signs</b> with its private key, and the certificate holds the matching public key.' },
      { a: 0, b: 0, l: 'Works out the secret', t: 'The browser mixes its own private half with the public half of the website. The website does the same and gets the <b>same secret</b>. The secret itself never travels.' },
      { a: 0, b: 1, l: 'Request, encrypted', t: 'From now on, a <b>symmetric</b> session key protects everything, usually with AES.' },
      { a: 1, b: 0, l: 'Reply, encrypted', t: 'The same key protects the way back. When the connection ends, both throw the key away. The next one starts with new keys.' },
    ] }],
  },
  askForward: {
    q: 'An attacker records a year of encrypted traffic. Then they steal the website\'s <b>private key</b>. With TLS 1.3, what can they read?',
    o: [
      ['Everything they recorded', false, 'That was possible when the private key itself protected the session key. In the third step, was the private key used to send the secret?'],
      ['Only the traffic of the last day', false, 'Nothing here depends on a day. How long does each session key live?'],
      ['None of the old recordings', true, 'The private key only <b>signed</b>. Each session key came from its own exchange and is gone. This is called <b>perfect forward secrecy</b>.'],
      ['Only the certificates', false, 'Certificates are public anyway. Think about what the website used its private key for.'],
    ],
  },
  example: {
    title: 'A download with a hash beside it', q: 'You download a tool. The website shows a SHA-256 hash next to the link. This case is made up.',
    rows: [
      ['Your file gives exactly the same hash as the website shows.', 'The file is what the website offers. It was not damaged on the way.', 'You know it is <b>unchanged</b>. Now ask: compared with what?'],
      ['The file and the hash come from the same web server.', 'Whoever breaks into that server can replace <b>both</b>. Then they match, and the file is still bad.', 'Do not take the hash as proof of <b>who</b> made the file.'],
      ['The file also has a digital signature from the maker.', 'To forge that, an attacker needs the maker\'s <b>private key</b>. It is not on the web server.', 'Check the signature. It covers both questions: unchanged, and from whom.'],
    ],
    end: 'a hash shows that something is the same as before. Only a key that nobody else has shows <b>who</b> stands behind it.',
  },
  askSalt: {
    q: 'A thief steals the password table. The <b>salts are in it, in plain text</b>. Is the salt now useless?',
    o: [
      ['Yes, because a salt works only while it is secret', false, 'It was never meant to be secret. What does a <b>different</b> salt for each user force the thief to do?'],
      ['No, because the thief must now guess for each user separately', true, 'A ready-made list of hashes no longer fits, and one guess tests only one account. The work grows with the number of users.'],
      ['No, because the salt encrypts the password', false, 'Nothing is encrypted here, so there is nothing to decrypt either. What goes into the hash besides the password?'],
      ['Yes, because the hashes can be turned back with it', false, 'A hash has no way back, with or without the salt. So how does a thief find passwords at all?'],
    ],
  },
  askLevel: {
    q: 'A laptop has full disk encryption. Dana signs in, and then malware copies files from it. Did the encryption fail?',
    o: [
      ['Yes, the malware must have broken the key', false, 'It did not have to. Who unlocked the disk this morning, and for how long?'],
      ['No, it protects the disk only until somebody unlocks it', true, 'After sign-in, every program sees normal files. Full disk encryption is for a <b>lost or stolen</b> device. Against malware, you need other controls.'],
      ['Yes, a longer key would have stopped it', false, 'The malware never met the key. Think about what a running program sees after sign-in.'],
      ['No, malware can copy only unencrypted files', false, 'It copied real files here. Why were they readable at that moment?'],
    ],
  },
  recall: { id: '13a', items: [
    ['Why do secure connections use both kinds of encryption?', ['Each covers the weakness of the other:', '<b>Asymmetric</b> lets strangers agree on a key, but is slow', '<b>Symmetric</b> is fast, but both sides need the same key first']],
    ['Omar gets a file that nobody else may read. Omar must also know who sent it. Which keys?', ['Two jobs, two key pairs:', 'Locked with <b>Omar\'s public</b> key, opened with Omar\'s private key', 'Signed with the <b>sender\'s private</b> key, checked with the public one']],
    ['Why are passwords hashed, and not encrypted?', 'Encryption can be undone by whoever has the key. The system never needs the password back. It only has to compare hashes.'],
    ['What does a salt prevent, and what does it not prevent?', ['It stops shortcuts, not guessing:', '<b>Stops:</b> ready-made hash lists, and seeing who shares a password', '<b>Does not stop:</b> guessing one weak password']],
    ['Why is obfuscation not protection?', 'There is no secret key. Whoever knows the trick can undo it. It only slows a reader down.'],
  ] },
  bench: { title: 'The crypto bench', end: 'The bench uses one quick round of SHA-256 to show the idea. Real systems store passwords with a slow method, such as Argon2 or bcrypt.' },
  sort: {
    title: 'Which tool does the job?', buckets: ['Symmetric', 'Asymmetric', 'Hash', 'Signature'], items: [
      ['Protect a 2 TB backup', 'Symmetric', 'Large data needs a fast method.'],
      ['Send a secret to someone you never met', 'Asymmetric', 'You need only their public key.'],
      ['Notice that a log file was changed', 'Hash', 'Compare the hash with the one from before.'],
      ['Prove who approved an order', 'Signature', 'Only the signer has the private key.'],
      ['Encrypt the whole disk of a laptop', 'Symmetric', 'AES is the usual choice for disks.'],
      ['Store passwords so that nobody can read them', 'Hash', 'Salted, and with a slow method.'],
      ['Show that an update comes from its maker', 'Signature', 'This is called code signing.'],
    ],
  },
  level: {
    title: 'Pick the smallest level that covers the risk', items: [
      { q: 'Sales laptops are often left in taxis.', o: ['Full disk', 'Database column', 'One file', 'Transport'], a: 0, why: 'A lost device is what full disk encryption is for. Everything on it is covered, also temporary files.' },
      { q: 'Database administrators may run the database, but must not read card numbers.', o: ['Full disk', 'Volume', 'Record or column', 'Transport'], a: 2, why: 'Disk and volume are open while the server runs. Encrypt the field itself, and keep the key away from the administrators.' },
      { q: 'One contract must go to a lawyer by email.', o: ['Full disk', 'One file', 'Partition', 'Whole database'], a: 1, why: 'File encryption goes with the file, wherever it is copied.' },
      { q: 'Stolen database files and backups must be useless, without changing the application.', o: ['Whole database', 'One file', 'Transport', 'Record or column'], a: 0, why: 'Database encryption covers data files and backups, and applications do not notice it.' },
      { q: 'A PC has a system area that everybody uses, and one area for patient data.', o: ['Transport', 'Record or column', 'Partition', 'One file'], a: 2, why: 'Only that part of the disk needs its own key.' },
    ],
  },
};

export default {
  id: '1-3a', minutes: 40,
  summary: 'Choose the right cryptographic tool for a job, and say which key does what. You encrypt, hash, salt, and sign with real keys in the browser.',
  data,
  widgets: { bench: (el, d) => import('./fig-1-3a.js').then(m => m.bench(el, d)) },
  sections: [
    { id: 'keys', title: 'Two kinds of keys', covers: [0], html: `
<p class="lede">Encryption turns readable text into something only a key can turn back. The question is who has that key.</p>
${T(['', 'Symmetric', 'Asymmetric'], [
  ['<b>Keys</b>', 'One key locks and opens', 'A pair: one half public, one half private'],
  ['<b>In daily life</b>', 'A door key and its copy', 'A mailbox: anybody can drop a letter in, one person can open it'],
  ['<b>Speed</b>', 'Fast, good for any amount of data', 'Slow, only for small things such as keys and hashes'],
  ['<b>The problem</b>', 'How do you hand over the key safely?', 'How do you know whose public key it is?'],
  ['<b>Algorithms</b>', '<b>AES</b>, ChaCha20. Old and broken or retired: DES, 3DES, RC4', '<b>RSA</b>, <b>ECC</b>, Diffie-Hellman for key exchange'],
])}
<div data-w="ask" data-d="askWhy"></div>
<h3>Key length</h3>
<p>One more bit doubles the number of possible keys. But compare lengths only <b>within one algorithm</b>:</p>
${T(['Strength', 'AES', 'RSA', 'ECC'], [
  ['Still accepted (112 bits)', 'Not used', '2048', '224'],
  ['Common today (128 bits)', '128', '3072', '256'],
  ['Highest (256 bits)', '256', '15360', '512 and up'],
])}
<div class="callout trap"><b>Exam trap</b> A 256-bit ECC key is about as strong as a 3072-bit RSA key. Small keys are why phones and smart cards like ECC.</div>` },
    { id: 'exchange', title: 'Key exchange and protocols', covers: [1], html: `
<p class="lede">So how do two strangers get the same symmetric key, while others are listening?</p>
<div data-w="ladder" data-d="tls"></div>
<p>Asymmetric methods start the conversation, and symmetric encryption carries it.</p>
<div data-w="ask" data-d="askForward"></div>
<h3>Protocols that protect data on the move</h3>
${T(['Protocol', 'Protects', 'You meet it in'], [
  ['<b>TLS</b>', 'One connection of an application', 'HTTPS, email servers, many VPNs'],
  ['<b>IPsec</b>', 'All traffic between two addresses, at the network layer', 'VPNs between offices'],
  ['<b>SSH</b>', 'A command line and file copies', 'Managing servers, SFTP'],
  ['<b>S/MIME</b>', 'One email, from sender to reader', 'Signed and encrypted mail'],
])}
<details class="deep"><summary>Old versions, and what comes next <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Turn off:</b> SSL, TLS 1.0, and TLS 1.1. Attackers try to push a connection down to them. That is a <b>downgrade attack</b>.</li>
<li><b>Post-quantum:</b> a large quantum computer could break RSA and ECC. NIST published replacements in August 2024, first of all ML-KEM (FIPS 203) for key exchange.</li>
<li><b>Symmetric is safer there:</b> AES with 256-bit keys is expected to hold.</li></ul></div></details>` },
    { id: 'hash', title: 'Hashes and salts', covers: [3, 4], html: `
<p class="lede">A hash is a fingerprint of data. There is no key and no way back.</p>
${T(['', 'Encryption', 'Hash'], [
  ['<b>Can it be undone?</b>', 'Yes, with the key', 'No'],
  ['<b>Length of the result</b>', 'Grows with the data', 'Always the same. SHA-256: 64 characters'],
  ['<b>Question it answers</b>', 'Who may read it?', 'Has it changed?'],
])}
<ul><li><b>Use:</b> SHA-256 and the rest of the SHA-2 family, or SHA-3.</li>
<li><b>Do not use:</b> MD5 and SHA-1. Attackers can make two different files with the same hash, which is called a <b>collision</b>.</li></ul>
<div data-w="worked" data-d="example"></div>
<h3>Passwords need one thing more</h3>
<p>A thief can hash a list of common passwords once, and compare it with every account. Two steps stop that:</p>
<ul><li><b>Salting:</b> a random value for each user, hashed together with the password. It is stored beside the hash.</li>
<li><b>A slow method:</b> Argon2, bcrypt, scrypt, or PBKDF2 repeat the work many times. This is also called <b>key stretching</b>. <span class="tag">beyond</span></li></ul>
<div data-w="ask" data-d="askSalt"></div>` },
    { id: 'sign', title: 'Digital signatures', covers: [5], html: `
<p class="lede">A signature is a hash that was processed with a private key. Everybody can check it, and only one person can make it.</p>
${T(['Goal', 'Dana uses', 'Omar uses'], [
  ['<b>Only Omar can read it</b>', 'Omar\'s <b>public</b> key', 'Omar\'s <b>private</b> key'],
  ['<b>It is really from Dana</b>', 'Dana\'s <b>private</b> key', 'Dana\'s <b>public</b> key'],
])}
<h3>What a signature gives you</h3>
<ul><li><b>Integrity:</b> a changed message fails the check.</li>
<li><b>Authentication:</b> it came from the owner of the key.</li>
<li><b>Non-repudiation:</b> the owner can't deny it later, because nobody else has the key.</li>
<li><b>Not confidentiality:</b> a signed message can still be read by everybody.</li></ul>
<div class="callout note"><b>HMAC</b> A hash with a <b>shared</b> key also shows that a message is unchanged. But both sides can make it, so it gives no non-repudiation. <span class="tag">beyond</span></div>` },
    { id: 'bench', title: 'Try it with real keys', covers: [0, 3, 4, 5], html: `
<p class="lede">Now do all four jobs yourself. Say what you expect before you change something.</p>
<div data-w="bench" data-d="bench"></div>
<div data-w="sorter" data-d="sort"></div>` },
    { id: 'level', title: 'How much to encrypt', covers: [2, 6], html: `
<p class="lede">Data at rest can be encrypted in large pieces or small ones. A larger piece is easier, but unlocking it opens more.</p>
${T(['Level', 'Covers', 'Protects against'], [
  ['<b>Full disk</b>', 'Everything on the drive, also the system', 'A lost or stolen device'],
  ['<b>Partition</b>', 'One part of a drive', 'The same, for a part with its own key'],
  ['<b>Volume</b>', 'One logical drive, which can span several disks', 'Loss of the disks, or a copy of a cloud drive'],
  ['<b>File</b>', 'One file or folder', 'Other users, and copies in the wrong place'],
  ['<b>Database</b>', 'All data files and backups of a database', 'Stolen files or backups'],
  ['<b>Record</b>', 'One row or field, such as a card number', 'People who may use the database, but not see this value'],
])}
<div data-w="ask" data-d="askLevel"></div>
<div data-w="pick" data-d="level"></div>
<h3>Tools that keep the keys</h3>
<p>Good encryption with a badly kept key is worth nothing. These tools guard the key:</p>
<ul><li><b>TPM</b>: a chip in one computer. It keeps the key of the disk, for example for BitLocker.</li>
<li><b>HSM</b>: a hardened device for servers. It creates keys, uses them, and does not give them out.</li>
<li><b>Key management system:</b> creates, renews, and revokes keys for many applications, often in the cloud.</li>
<li><b>Secure enclave:</b> a separate, protected part of a processor, as in phones.</li></ul>` },
    { id: 'hide', title: 'Obfuscation is not encryption', covers: [7], html: `
<p class="lede">Obfuscation makes something hard to understand. It does not lock it, because there is no key.</p>
${T(['Method', 'What it does', 'Can it be undone?'], [
  ['<b>Code obfuscation</b>', 'Makes a program hard to read. Software makers use it, and so does malware', 'Yes, with patience'],
  ['<b>Encoding</b>, such as Base64', 'Writes data in other characters, so that it survives transport', 'Yes, by anybody, at once'],
  ['<b>Steganography</b> <span class="tag">beyond</span>', 'Hides data inside something harmless, such as a picture', 'Yes, once you know where to look'],
  ['<b>Masking</b>', 'Shows only a part, such as **** 4471', 'No, not from what is shown'],
  ['<b>Tokenization</b>', 'Swaps the value for a stand-in. The real one is kept in a vault', 'Only through the vault'],
])}
<div class="callout trap"><b>Exam trap</b> Base64 looks like encrypted text, but it is only encoding. A password in Base64 is a password in plain text.</div>` },
  ],
  traps: [
    'Encrypt with the public key of the receiver. Sign with the private key of the sender.',
    'A digital signature does not hide the message.',
    'Hashing is not encryption. There is no key and nothing to decrypt.',
    'A salt is not secret. It is random, different for each user, and stored beside the hash.',
    'Longer is stronger only within one algorithm. ECC with 256 bits is about as strong as RSA with 3072.',
    'Full disk encryption protects a device that is off or locked. It does nothing against malware after sign-in.',
    'MD5 and SHA-1 are the wrong answer whenever security matters, because of collisions.',
    'Base64 is encoding. It protects nothing.',
  ],
  cards: [
    ['How many keys does symmetric encryption use?', 'One. Both sides need the same key.'],
    ['How many keys does asymmetric encryption use?', 'A pair for each person: one public, one private.'],
    ['Name the usual symmetric algorithm.', 'AES, with keys of 128, 192, or 256 bits.'],
    ['Name two asymmetric algorithms.', 'RSA and ECC (elliptic curve cryptography).'],
    ['Why does ECC suit phones and smart cards?', 'It reaches the same strength as RSA with much shorter keys, so it needs less work.'],
    ['Which key encrypts a message for Omar?', 'Omar\'s public key.'],
    ['Which key signs a message from Dana?', 'Dana\'s private key.'],
    ['Which key checks a signature from Dana?', 'Dana\'s public key.'],
    ['What three things does a digital signature give?', 'Integrity, authentication, and non-repudiation.'],
    ['What is key exchange?', 'A way for two sides to agree on a shared secret while others listen. Diffie-Hellman is the classic one.'],
    ['What is perfect forward secrecy?', 'Each session has its own key. A stolen private key does not open old recordings.'],
    ['What does TLS use after the handshake?', 'Symmetric encryption, because it is fast.'],
    ['How long is a SHA-256 hash?', '256 bits, written as 64 hexadecimal characters, whatever the size of the input.'],
    ['What is a collision?', 'Two different inputs with the same hash.'],
    ['Which hash algorithms should you avoid?', 'MD5 and SHA-1.'],
    ['What is a salt?', 'A random value for each user that is hashed together with the password.'],
    ['Which encryption level fits a laptop that may be lost?', 'Full disk encryption.'],
    ['Which encryption level hides card numbers from database administrators?', 'Record or column encryption, with the key kept elsewhere.'],
    ['TPM or HSM: which one is a chip in a single computer?', 'The TPM. An HSM serves many servers.'],
    ['What is obfuscation?', 'Making something hard to understand. There is no key, so it can be undone.'],
  ],
  quiz: [
    { q: 'Dana wants to send Omar a file over the internet so that only Omar can open it. They have never shared a key. What should Dana encrypt it with?', o: ['The private key of Dana', 'The public key of Dana', 'The private key of Omar', 'The public key of Omar'], a: 3, why: 'Only the private key of Omar opens what the public key of Omar has locked. With the private key of Dana, everybody could open it.' },
    { q: 'A company must encrypt 40 TB of archive data every night within a short time. Which method fits best?', o: ['RSA with a 4096-bit key', 'AES with a 256-bit key', 'SHA-256 with a salt', 'ECC with a 384-bit key'], a: 1, why: 'Large amounts of data need a symmetric algorithm. RSA and ECC are too slow for that, and SHA-256 does not encrypt.' },
    { q: 'After a breach, an administrator sees that 212 accounts in the stolen table have exactly the same hash. What was missing?', o: ['A salt for each account', 'A longer hash algorithm', 'Encryption in transit', 'A certificate authority'], a: 0, why: 'The same password gave the same hash. A different salt for each account makes the hashes differ. A longer hash would still be the same for all 212.' },
    { q: 'A supplier denies having sent a signed order. The signature checks out with the public key of the supplier. Which property settles the argument?', o: ['Confidentiality', 'Availability', 'Non-repudiation', 'Obfuscation'], a: 2, why: 'Only the supplier has the private key that made the signature. So the supplier can\'t deny it.' },
    { q: 'An auditor wants to know what protects customer data if a sales laptop is stolen from a car while it is switched off. What is the best answer?', o: ['TLS on all connections', 'Full disk encryption', 'Hashing of all files', 'Masking in the sales app'], a: 1, why: 'The data is at rest on a lost device. TLS covers data on the move, and a hash hides nothing.' },
    { q: 'An attacker recorded encrypted traffic for months and then stole the private key of the server. The recordings stay unreadable. Which feature explains this?', o: ['Key escrow', 'Full disk encryption', 'Perfect forward secrecy', 'A self-signed certificate'], a: 2, why: 'Each session used its own short-lived key, which was never sent. Key escrow would do the opposite: it keeps a copy of a key.' },
    { q: 'A script contains the line below. A colleague says that the password is encrypted. What is true?', x: 'pw = decode64("V2ludGVyMjAyNiE=")', o: ['It is hashed, so it is safe', 'It is signed, but not encrypted', 'It is encrypted with a short key', 'It is only encoded, so anybody can read it'], a: 3, why: 'Base64 has no key. Decoding it gives the password at once. The = at the end is typical for it.' },
    { q: 'Database administrators must be able to maintain a payroll database without seeing the salaries. What should be encrypted?', o: ['The salary field, with a key they do not have', 'The disks of the database server', 'The connection between the app and the database', 'The nightly backup of the database'], a: 0, why: 'While the database runs, disk encryption is open to its administrators. Only encryption of the field itself keeps the value from them.' },
    { q: 'Which two are asymmetric algorithms?', o: ['AES', 'RSA', 'SHA-256', 'ECC', 'ChaCha20'], a: [1, 3], why: 'RSA and ECC use key pairs. AES and ChaCha20 are symmetric, and SHA-256 is a hash.' },
    { q: 'A bank must create and use signing keys for its servers, and the keys must never leave protected hardware. Which tool fits?', o: ['A password manager', 'A TPM in each laptop', 'A hardware security module', 'A salted hash table'], a: 2, why: 'An HSM creates and uses keys for servers without giving them out. A TPM guards the keys of the one computer it is built into.' },
    { q: 'A website offers a file and its SHA-256 hash on the same page. The hash of your download matches. What do you know for sure?', o: ['The maker of the software is genuine', 'The file contains no malware', 'The file was encrypted on the way', 'The file is the one the site offers'], a: 3, why: 'A matching hash means unchanged. If somebody took over the site, they could have replaced both the file and the hash.' },
    { q: 'Why does a TLS connection switch to symmetric encryption after the handshake?', o: ['It is much faster for the data that follows', 'It does not need any key', 'It proves the identity of the server', 'It works without a certificate authority'], a: 0, why: 'The handshake uses asymmetric methods to agree on a key. The data itself is protected with a fast symmetric algorithm.' },
    { q: 'A phone maker wants strong public key cryptography with short keys to save battery. Which choice fits?', o: ['RSA 2048', 'ECC 256', 'AES 256', '3DES'], a: 1, why: 'ECC with 256 bits is about as strong as RSA with 3072 bits. AES and 3DES are symmetric.' },
    { q: 'An app must show support staff only the last four digits of a card number. Which method is this?', o: ['Salting', 'Digital signing', 'Masking', 'Key exchange'], a: 2, why: 'Masking shows only a part of the value. The full number stays where it is stored.' },
  ],
};
