// Lesson 3.3a: data types, states, classifications, and the methods that protect data. The data desk is in fig-3-3a.js.
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline has one table with names, passwords, card numbers, and birth dates. The help desk, a payment service, and a university all want "the customer data". Do they all get the same table?',
    idea: 'Nobody needs all of it. For each field, ask what the receiver has to <b>do</b> with it, and then change it so that nothing more is possible.',
    points: ['<b>Only look at a part?</b> Mask it', '<b>Only compare it?</b> Hash it', '<b>Use it again without holding it?</b> Tokenize it', '<b>Get all of it back later?</b> Encrypt it', '<b>No use for it?</b> Do not send it'],
    know: ['Tell structured from unstructured data, and say why it matters', 'Name the state of data and the protection that fits', 'Choose a classification from the harm a leak would do', 'Pick the right method for each field and each receiver', 'Explain why data without names can still point to a person'],
  },
  order: {
    title: 'Data states during an order', intro: 'Follow the card number of one customer. It changes its state several times within a second.',
    lanes: ['Customer', 'WEB-01', 'DB-01'], scen: [{ name: 'Order', steps: [
      { a: 0, b: 1, l: 'Order with card', t: '<b>In transit.</b> It crosses networks that nobody here controls. TLS keeps it unreadable on the way.' },
      { a: 1, b: 1, l: 'Reads the order', t: '<b>In use.</b> The shop program must read the number, so it stands in memory in plain text for a moment.' },
      { a: 1, b: 2, l: 'Saves the order', t: '<b>In transit</b> again, this time inside the company. It needs protection here too.' },
      { a: 2, b: 2, l: 'Writes to disk', t: '<b>At rest.</b> It stays for months. Encryption of the disk or the field protects it, and access rights do the rest.' },
      { a: 1, b: 0, l: 'Order confirmed', t: '<b>In transit</b> back to the customer. The page shows only the last four digits.' },
    ] }],
  },
  askUse: {
    q: 'A shop encrypts its disks and all its connections. Still, malware on a cash register collects <b>full card numbers</b>. Where did it get them?',
    o: [
      ['From the disk, by breaking the encryption', false, 'That would take far too long. Where does the number have to be readable, so that the register can work?'],
      ['From the network, by listening', false, 'The connections are encrypted. What happens to the number before it is sent?'],
      ['From memory, while the program was using them', true, 'To work with data, a program must decrypt it. This is <b>data in use</b>, the state that is hardest to protect.'],
      ['From the backup of the register', false, 'The disks are encrypted, so are copies of them. Think of the third state.'],
    ],
  },
  sortState: {
    title: 'At rest, in transit, or in use?', buckets: ['At rest', 'In transit', 'In use'], items: [
      ['A backup tape in a safe', 'At rest', 'It is stored, and nothing moves.'],
      ['A file on its way to a partner over SFTP', 'In transit', 'It crosses a network.'],
      ['A salary list open on a screen', 'In use', 'Somebody looks at it. Think of a privacy screen.'],
      ['Mail waiting in a mailbox', 'At rest', 'It lies on the disk of the mail server.'],
      ['A key in the memory of a web server', 'In use', 'A running program works with it.'],
      ['A video call', 'In transit', 'It is sent live, and usually not stored.'],
    ],
  },
  askAgg: {
    q: 'A list of delivery addresses is <b>Sensitive</b>. So is a list of vacation dates. A clerk joins both into one table. Why may the result need a <b>higher</b> label?',
    o: [
      ['Because the file is larger', false, 'Size does not cause harm. What can a burglar learn from the joined table?'],
      ['Because every joined table is Restricted', false, 'There is no such rule. Think about what the two lists say only when they are together.'],
      ['Because the clerk is not the owner', false, 'That is a question of who decides. Here, ask what the table can do in the wrong hands.'],
      ['Because together they show which homes are empty, and when', true, 'Harmless pieces can add up to something harmful. This is called <b>aggregation</b>. So judge the set, not each piece.'],
    ],
  },
  label: {
    title: 'Which label fits?', items: [
      { q: 'The opening hours of the three stores.', o: ['Public', 'Sensitive', 'Confidential', 'Restricted'], a: 0, why: 'No harm if anybody reads it. It is even meant to be read.' },
      { q: 'The plan to buy a competitor. Only five named people may know it.', o: ['Public', 'Sensitive', 'Confidential', 'Restricted'], a: 3, why: 'The highest business label: named people, extra controls.' },
      { q: 'An army file. A leak could cause "serious damage" to national security.', o: ['Confidential', 'Secret', 'Top Secret', 'Restricted'], a: 1, why: 'Serious damage is Secret. "Exceptionally grave" would be Top Secret.' },
      { q: 'The order database. If it is lost, no store can sell.', o: ['Public', 'Secret', 'Critical', 'Top Secret'], a: 2, why: 'Critical means that the company can\'t run without it. It is about availability too.' },
      { q: 'A contract with a supplier. Only purchasing and legal may see it.', o: ['Confidential', 'Public', 'Top Secret', 'Critical'], a: 0, why: 'A leak would do real harm, and a limited group works with it. In a company, that is Confidential.' },
    ],
  },
  example: {
    title: 'Protect shared data', q: 'Willow Insurance gets four requests for customer data. This case is made up.',
    rows: [
      ['Developers want data for a <b>test</b> system.', 'Tests need the right form, not real people. Test systems are often badly protected.', '<b>Mask</b> a copy: made-up names, and numbers of the right length.'],
      ['The accounting system must refer to a <b>bank account</b> each month.', 'Masked digits can\'t be charged. But the system does not need to hold the real number either.', '<b>Tokenize:</b> it stores a stand-in, and only the vault knows the number.'],
      ['A researcher wants to count <b>accidents by age</b>.', 'Without names it looks safe. But birth date, ZIP code, and sex together often point to one person.', '<b>Deidentify:</b> age group and region, not the exact values.'],
      ['Mail to an outside address contains a <b>list of policies</b>.', 'Nobody planned this. The best method is not to let it out.', '<b>Filter:</b> the DLP system blocks the mail.'],
    ],
    end: 'ask what the receiver must do with the value. Give exactly that, and nothing that can be turned back.',
  },
  askHash: {
    q: 'To hide phone numbers, a company replaces each one by its <b>SHA-256 hash</b>, without a salt. A hash has no way back. Why is this still not safe?',
    o: [
      ['SHA-256 can be decrypted with enough money', false, 'There is nothing to decrypt. But what if you do not go back, and go forward instead?'],
      ['There are few enough phone numbers to hash all of them and compare', true, 'A US number has ten digits. A computer tries all of them quickly. So a hash hides only what nobody can <b>guess</b>.'],
      ['Two phone numbers would often get the same hash', false, 'With SHA-256, that practically never happens. How many different phone numbers are there?'],
      ['The hash is longer than the number', false, 'It is, but the length gives nothing away. Think about how you would find the number that fits a hash.'],
    ],
  },
  askToken: {
    q: 'Thieves copy a table with 40,000 <b>tokens</b> of card numbers. The vault of the payment service is not touched. What can they do with the tokens?',
    o: [
      ['Work out the card numbers with a fast computer', false, 'That needs some relation between token and number. Where does the token come from?'],
      ['Decrypt them once they find the key', false, 'There is no key, because nothing was encrypted. What links a token to its card?'],
      ['Shop with them like with a card', false, 'A token normally works only for the company it was made for. What is missing in the table?'],
      ['Nothing much, since a token says nothing about the card', true, 'It is a random stand-in. The link exists only in the vault. Stolen encrypted numbers are different: a stolen <b>key</b> opens them all.'],
    ],
  },
  desk: {
    title: 'Practice: protect customer data', end: 'Customers and cards are made up. The hashes and encrypted values are real, shortened to fit, and new each time.',
    fields: [
      { k: 'name', t: 'Name', v: ['Iris Vance', 'Paul Renner'], mask: ['I*** V****', 'P*** R*****'], deid: ['Customer', 'Customer'] },
      { k: 'pw', t: 'Password', v: ['Harbor-41-Lamp', 'reading4ever'], mask: ['H*************', 'r***********'], deid: ['a password', 'a password'] },
      { k: 'card', t: 'Card number', v: ['4111 1111 1111 1111', '5555 5555 5555 4444'], mask: ['**** **** **** 1111', '**** **** **** 4444'], deid: ['Visa', 'Mastercard'] },
      { k: 'born', t: 'Birth date', v: ['1988-03-14', '1961-11-02'], mask: ['****-**-14', '****-**-02'], deid: ['1980 to 1989', '1960 to 1969'] },
    ],
    tasks: [
      { id: '33a-desk', t: 'Help desk', q: 'Omar greets the caller by name and asks for the last four digits of the card. Omar needs nothing else.', want: { name: 'keep', pw: 'drop', card: 'mask', born: 'drop' },
        why: { name: 'Omar must read the name to greet the caller. Leave it.', pw: 'No help desk ever needs a password, in any form. So why send it?', 'card|keep': 'Now Omar sees the full number, and so does everybody who walks by.', 'card|token': 'A token has nothing to do with the digits, so Omar can\'t compare it with the card.', 'card|move': 'Turn it around, and you have the full number. That protects nothing.', card: 'Omar must read four digits, and only four. Which method hides just a part?', born: 'Omar does not ask for the birth date. What nobody needs stays out.' },
        note: 'Four digits are enough to find the right card, and useless for paying. The rest never reached the screen.' },
      { id: '33a-shop', t: 'Web shop', q: 'The shop shows the name, checks the password at sign-in, charges the card each month without storing its number, and mails a coupon on the exact birthday.', want: { name: ['keep', 'crypt'], pw: 'hash', card: 'token', born: ['keep', 'crypt'] },
        why: { name: 'The shop greets the customer by name, so it must get the name back in full.', 'pw|crypt': 'Then somebody with the key can read all passwords. The shop never has to read one. It only compares.', 'pw|keep': 'Whoever copies the table has all passwords, and people use them elsewhere too.', pw: 'The shop never reads the password. It only checks whether the same one is typed again. Which method allows only that?', 'card|crypt': 'Then the number is still in the shop, and so is the way to its key. The task says without storing it.', 'card|mask': 'Nobody can charge "**** 1111". The shop needs something that the payment service recognizes.', 'card|hash': 'A hash has no way back, so the payment service could not charge anything.', card: 'The shop must charge the card again, but must not hold the number. What can stand in for it?', born: 'The coupon needs the exact day, so the shop must get the date back.' },
        note: 'The password can only be compared, and the token works only through the payment service. A thief who copies this table gets neither. Encrypting name and birth date would be even better.' },
      { id: '33a-uni', t: 'University', q: 'Researchers count how many books each age group buys. They must not be able to find out who the customers are.', want: { name: 'drop', pw: 'drop', card: 'drop', born: 'deid' },
        why: { name: 'The study counts books and age groups. No form of the name helps it, and what you do not send can\'t leak.', pw: 'A study about books has no use for passwords.', card: 'A card number points to one person, and the study does not need it.', 'born|keep': 'An exact birth date narrows a customer down to a few people. The study asks for less.', 'born|drop': 'Then the researchers can\'t group by age. They need a part of this information.', 'born|mask': 'The day alone says nothing about the age. Which form keeps the age, but not the person?', born: 'The researchers must still see the age group. Which form gives them that and no more?' },
        note: 'An age group is useful for the study, and it fits thousands of people. This is <b>deidentification</b>.' },
      { id: '33a-back', t: 'Backup', q: 'A disk with all customer data leaves the building each week. After a fire, everything must come back exactly as it was.', want: { name: 'crypt', pw: 'crypt', card: 'crypt', born: 'crypt' },
        why: { name: 'If the disk is lost on the way, this can be read. But you also need it back unchanged. Which method does both?', pw: 'It must come back exactly as it was, and be unreadable on the way.', card: 'A backup must give back the full number. Which method is made to be undone, but only by you?', born: 'The exact date must come back after a fire. Which method allows that?' },
        note: 'Encryption is the only method here that gives everything back, and only to whoever has the key. So keep the key <b>away</b> from the disk.' },
    ],
  },
  askDeid: {
    q: 'A hospital removes all names from its data and publishes <b>birth date, ZIP code, and sex</b> of each patient. A journalist soon finds the record of a mayor. How?',
    o: [
      ['The journalist decrypted the names', false, 'The names were removed, not encrypted. What was left in each row?'],
      ['The three values together fit only one person', true, 'The birthday and town of a mayor are public. Compared with the data, one row remains. So make values <b>coarser</b>, such as year and region.'],
      ['Somebody in the hospital gave the name away', false, 'That was not necessary. How many people in one town share a birth date and sex?'],
      ['The hospital forgot one name', false, 'All names were gone. Look at what the journalist may know about a mayor from the newspaper.'],
    ],
  },
  recall: { id: '33a', items: [
    ['Which state of data is hardest to protect, and why?', 'Data in use. A program has to decrypt data to work with it, so it stands in memory or on a screen in plain text.'],
    ['Why is a password hashed, but a backup encrypted?', ['It depends on what you need back:', '<b>Password:</b> only compared, so nobody should be able to undo it', '<b>Backup:</b> must come back in full, but only with the key']],
    ['Masking or tokenization: when do you need which?', ['Who works with the value?', '<b>Masking:</b> a person who looks at a part of it', '<b>Tokenization:</b> a system that must refer to the real value again']],
    ['Why is data without names not always anonymous?', 'Other values together can point to one person, such as birth date and ZIP code. So these must become coarser too.'],
    ['"Confidential" in a company and in the US government: what is different?', 'In the government it is the lowest of three levels. In a company it is usually high. Read whose label it is.'],
  ] },
};

export default {
  id: '3-3a', minutes: 40,
  summary: 'Give each receiver exactly the data they need. You mask, hash, tokenize, and encrypt a customer table and see what comes out.',
  data,
  widgets: { datadesk: (el, d) => import('./fig-3-3a.js').then(m => m.datadesk(el, d)) },
  sections: [
    { id: 'types', title: 'Structured and unstructured data', covers: [0], html: `
<p class="lede">You can only protect what you can find. How easy that is depends on the form of the data.</p>
${T(['', 'Structured', 'Unstructured'], [
  ['<b>Form</b>', 'Fixed fields in rows and columns', 'No fixed form'],
  ['<b>Examples</b>', 'Database, spreadsheet, payroll table', 'Mail, documents, chat, photos, recordings'],
  ['<b>Find card numbers</b>', 'Look in the column "card"', 'Search every text for a pattern'],
  ['<b>Protect them</b>', 'Mask or encrypt the column', 'Label the files, and let DLP check them'],
])}
<div class="callout note"><b>Why this matters</b> A customer list starts in a database. Then somebody pastes a part of it into a mail. Now it is unstructured, and the rules of the database no longer reach it.</div>` },
    { id: 'states', title: 'The three states of data', covers: [1], html: `
<p class="lede">The same data can be stored, on its way, or in use. Each state has its own thief, so each needs its own lock.</p>
${T(['State', 'Where', 'Danger', 'Protection'], [
  ['<b>Data at rest</b>', 'Disk, backup, USB drive, cloud storage', 'Theft, wrong permissions', 'Encryption of disk, file, or database; access control'],
  ['<b>Data in transit</b>', 'Network, mail, Wi-Fi', 'Somebody listens or changes it on the way', 'TLS, IPsec, SSH'],
  ['<b>Data in use</b>', 'Memory, processor, screen', 'Malware that reads memory, a look over the shoulder', 'Secure enclave, access control, privacy screen, screen lock'],
])}
<div data-w="ladder" data-d="order"></div>
<div data-w="ask" data-d="askUse"></div>
<div data-w="sorter" data-d="sortState"></div>
<div class="callout note"><b>Other names</b> "In motion" and "in flight" both mean in transit.</div>` },
    { id: 'classes', title: 'Data classifications', covers: [2], html: `
<p class="lede">A classification says how much harm a leak or loss would do. It tells everybody how to handle the data, without asking each time.</p>
<h3>In the US government</h3>
${T(['Level', 'A leak could cause'], [
  ['<b>Top Secret</b>', '<b>Exceptionally grave</b> damage to national security'],
  ['<b>Secret</b>', '<b>Serious</b> damage to national security'],
  ['<b>Confidential</b>', 'Damage to national security'],
])}
<h3>In a company</h3>
<p>There is no single standard, so each company defines its own. These labels are common:</p>
${T(['Label', 'Meaning', 'Example at Birchline'], [
  ['<b>Public</b>', 'No harm', 'Opening hours'],
  ['<b>Sensitive</b>', 'Needs care, could do harm', 'Staff phone list'],
  ['<b>Confidential</b>', 'Real harm. Only a limited group', 'Contracts, customer data'],
  ['<b>Restricted</b>', 'The highest. Only named people, with extra controls', 'Encryption keys, plan to buy a competitor'],
  ['<b>Critical</b>', 'The company can\'t run without it. About availability as much as secrecy', 'Order database'],
])}
<ul><li><b>Who decides:</b> the owner of the data, not IT.</li>
<li><b>Mixed content:</b> the most sensitive item sets the label for the whole file.</li></ul>
<div class="callout trap"><b>Exam trap</b> "Confidential" is the lowest of the three government levels, but high in a company. Look for a clue: army or agency, or a business?</div>
<div data-w="ask" data-d="askAgg"></div>
<div data-w="pick" data-d="label"></div>` },
    { id: 'methods', title: 'Methods to secure data', covers: [3], html: `
<p class="lede">One question separates all these methods: <b>can it be turned back, and by whom?</b> Here is one card number, treated in eight ways.</p>
${T(['Method', 'Result', 'Turned back?', 'Use it for'], [
  ['<b>Masking</b>', '<code>**** **** **** 1111</code>', 'Not from what is shown', 'Screens, receipts, test copies'],
  ['<b>Hashing</b>', '<code>6a7e0e79b018...</code>', 'No', 'Passwords, and to see if something changed'],
  ['<b>Filtering</b>', '(not sent)', 'There is nothing to turn back', 'Mail going out, reports without that column'],
  ['<b>Tokenization</b>', '<code>tok_8f3c21ab90</code>', 'Only through the vault', 'Card numbers in shops'],
  ['<b>Encryption</b>', '<code>q7Xb0f...Zk4=</code>', 'Yes, with the key', 'Disks, backups, connections'],
  ['<b>Data transpose</b>', '<code>1111 1111 1111 1114</code>', 'Yes, by anybody who knows the pattern', 'Light disguise only'],
  ['<b>Deidentification</b>', 'A Visa card', 'It should not be possible', 'Research, statistics'],
  ['<b>Obfuscation</b>', '<code>NDExMSAxMTEx...</code>', 'Often, with patience', 'Slowing readers down'],
])}
<ul><li><b>Data transpose</b> rearranges: the same characters, in new places. CompTIA gives no definition, so take this as the plain reading.</li>
<li><b>Masking</b> can change a copy for good (static), or only the view, while the database keeps the full value (dynamic).</li>
<li><b>Obfuscation</b> is the umbrella word for making something hard to understand. The example is Base64, which has no key.</li></ul>
<div data-w="worked" data-d="example"></div>` },
    { id: 'pairs', title: 'Similar methods compared', covers: [3], html: `
<p class="lede">Most wrong answers come from two neighbors. Put them side by side.</p>
${T(['Pair', 'First', 'Second'], [
  ['<b>Hashing, encryption</b>', 'One way, no key', 'Both ways, with a key'],
  ['<b>Masking, tokenization</b>', 'For <b>eyes</b>: shows a part', 'For <b>systems</b>: a stand-in that still works'],
  ['<b>Tokenization, encryption</b>', 'Random. The link is only in the vault', 'Calculated. Whoever has the key gets it back'],
  ['<b>Masking, filtering</b>', 'The field stays, partly hidden', 'The field or the message is stopped'],
  ['<b>Deidentification, pseudonym</b> <span class="tag">beyond</span>', 'No way back to the person', 'A code for the name. Whoever has the list can go back, so EU law still treats it as personal data'],
])}
<div data-w="ask" data-d="askHash"></div>
<div data-w="ask" data-d="askToken"></div>` },
    { id: 'desk', title: 'Prepare the data', covers: [3], html: `
<p class="lede">Four receivers, one table. Choose the method for each field, and look at what arrives.</p>
<div data-w="datadesk" data-d="desk"></div>
<div class="callout trap"><b>Card data has its own rules</b> The security code on the back of a card may never be stored after the payment is approved, not even encrypted.</div>
<div data-w="ask" data-d="askDeid"></div>` },
  ],
  traps: [
    'Hashing is not encryption. There is no key and no way back.',
    'Encryption at rest does not stop malware that runs while the disk is unlocked.',
    'In the US government, Confidential is the lowest of three levels. In a company it is high.',
    'A token has no mathematical link to the original. Encrypted data has one, through the key.',
    'Masking is for people who look. Tokenization is for systems that must use the value again.',
    'Data without names can still point to one person.',
    'Critical data is about availability too, not only about secrecy.',
    'A plain hash does not hide values that can be guessed, such as phone numbers.',
  ],
  cards: [
    ['What is structured data?', 'Data in fixed fields, such as a database or a spreadsheet.'],
    ['Name three examples of unstructured data.', 'Mail, documents, photos. Also chat and recordings.'],
    ['Why is unstructured data harder to protect?', 'It has no fixed fields, so sensitive parts are hard to find.'],
    ['What are the three data states?', 'At rest, in transit, and in use.'],
    ['How do you protect data in transit?', 'With an encrypted connection: TLS, IPsec, or SSH.'],
    ['Where is data in use?', 'In memory, in the processor, or on a screen.'],
    ['What protects data in use?', 'A secure enclave, access control, a privacy screen, and a screen lock.'],
    ['Order the US government levels from the highest.', 'Top Secret, Secret, Confidential.'],
    ['Which government level means serious damage?', 'Secret.'],
    ['What does the label Critical say?', 'The company can\'t run without this data.'],
    ['What does the label Restricted say?', 'The highest business level: only named people, with extra controls.'],
    ['Who sets the classification?', 'The data owner.'],
    ['What is aggregation?', 'Harmless pieces together reveal something harmful, so the label can rise.'],
    ['What does masking do?', 'It hides a part of a value, such as **** 1111.'],
    ['What does tokenization do?', 'It replaces a value with a random stand-in. The real value is kept in a vault.'],
    ['What is filtering?', 'Letting only allowed data through, such as blocking mail with card numbers.'],
    ['What is deidentification?', 'Removing or changing everything that points to a person.'],
    ['What is obfuscation?', 'Making something hard to understand. There is no key.'],
    ['Which method suits a backup that must come back in full?', 'Encryption.'],
    ['Which method suits stored passwords?', 'Hashing, with a salt.'],
  ],
  quiz: [
    { q: 'A shop wants to charge its customers each month, but it must not keep card numbers. Which method fits best?', o: ['Masking', 'Hashing', 'Tokenization', 'Obfuscation'], a: 2, why: 'The token stands for the card, and only the payment service can turn it back. A masked or hashed number can\'t be charged.' },
    { q: 'Support staff should see only the last four digits of a customer\'s ID number. The full number stays in the database. Which method is this?', o: ['Masking', 'Deidentification', 'Encryption', 'Tokenization'], a: 0, why: 'Masking hides a part on the screen. Deidentification would remove the link to the person, but staff work with this customer.' },
    { q: 'A laptop with an encrypted disk is running and unlocked. Malware reads a document that is open on it. In which state was the data?', o: ['At rest', 'In transit', 'Archived', 'In use'], a: 3, why: 'The document is open, so it is in memory in plain text. The disk encryption protects only stored data on a locked device.' },
    { q: 'What was done to the card number in this record?', x: 'order   88213\nname    Iris Vance\ncard    tok_5d10be77c2\nvault   pay.example', o: ['It was hashed with a salt', 'It was replaced by a token', 'It was masked for display', 'It was encrypted with a key'], a: 1, why: 'The value is a random stand-in, and the vault holds the real number. A mask would show some digits of the card.' },
    { q: 'A government file is marked so that a leak "could cause exceptionally grave damage". What is its level?', o: ['Top Secret', 'Secret', 'Confidential', 'Restricted'], a: 0, why: 'Exceptionally grave belongs to Top Secret. Serious damage is Secret. Restricted is a business label.' },
    { q: 'A company searches for customer data in ten years of mail, contracts, and scanned letters. What makes this difficult?', o: ['The data is in transit', 'The data is classified as public', 'The data is unstructured', 'The data has been tokenized'], a: 2, why: 'There are no fixed fields that could be searched. Tools must look for patterns in each document.' },
    { q: 'A company sends a report to a partner. A rule removes the column with social security numbers before it leaves. What is this called?', o: ['Hashing', 'Filtering', 'Data transpose', 'Salting'], a: 1, why: 'Filtering lets only allowed data through. A hash would still send a value, and social security numbers can be guessed.' },
    { q: 'Which stored value was protected with a one-way method?', x: 'A  user=ana  pw=Summer2026\nB  user=ben  pw=U3VtbWVyMjAyNg==\nC  user=cho  pw=S*********\nD  user=dee  pw=$argon2id$v=19$m=65536', o: ['A', 'B', 'C', 'D'], a: 3, why: 'Argon2 is a slow hash for passwords. A is plain text, B is Base64 that anybody can decode, and C is only masked.' },
    { q: 'A study publishes patient data without names, but with exact birth dates and ZIP codes. What is the main risk?', o: ['Patients can be identified again', 'The data can no longer be counted', 'The data is now encrypted', 'The hash values can collide'], a: 0, why: 'The values together can fit only one person. Ranges and regions would lower this risk.' },
    { q: 'What is the best protection for a database backup on a drive that a courier carries?', o: ['Masking all fields', 'Hashing the whole backup', 'Encryption, with the key kept elsewhere', 'Rearranging the characters'], a: 2, why: 'The backup must come back in full, and only the company may do that. A masked or hashed backup could not be restored.' },
    { q: 'The plan for a merger may be read by six named people only. Which business label fits best?', o: ['Public', 'Restricted', 'Sensitive', 'Critical'], a: 1, why: 'Restricted is for named people with extra controls. Critical would say that the company can\'t run without the file.' },
    { q: 'Which two protect data in transit?', o: ['Full disk encryption', 'TLS', 'A privacy screen', 'IPsec', 'A locked server room'], a: [1, 3], why: 'Both encrypt data while it crosses a network. Disk encryption and a locked room protect stored data, and a privacy screen data in use.' },
    { q: 'A factory can\'t work for even an hour without its control data. The data is not secret. Which label shows its importance?', o: ['Top Secret', 'Confidential', 'Public', 'Critical'], a: 3, why: 'Critical is about running the business. The other labels describe how secret something is.' },
    { q: 'Developers need a copy of the customer table that looks real, but contains no real customers. What should they get?', o: ['A masked copy with made-up values', 'An encrypted copy with its key', 'The real table with a warning', 'The real table over TLS'], a: 0, why: 'The form stays right, but no real person is in it. An encrypted copy with the key is the same as the real table.' },
  ],
};
