// Lesson 3.3b: data roles, handling, life cycle, and compliance. The figure "Who is responsible?" is in fig-3-3b.js.
const C = { a: '#3451d1', b: '#0e9f8e', c: '#d4890b', d: '#8e4ec6', e: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A list of 900 customers lies on an old laptop. Nobody knows who may delete it. IT says: "Not our data." Sales says: "Not our server." Who decides?',
    idea: 'Every piece of data needs one person who <b>decides</b>, and others who <b>carry it out</b>. Then follow the data from its first day to its last:',
    points: ['<b>Who</b> decides, and who does the work?', '<b>Where</b> is it, and who may take it there?', '<b>When</b> does it have to go?', '<b>Which rules</b> apply to it?'],
    know: ['Tell owner, steward, custodian, and operator apart', 'Say who answers for a mistake of a supplier\'s supplier', 'Mark, label, place, and fence in data', 'Plan retention and disposal, also for SSDs', 'Match a kind of data to the rules that protect it'],
  },
  askOwner: {
    q: 'The payroll files are on a server that <b>IT</b> runs. A manager wants access. Marcus from IT could switch it on in a minute. Why should Marcus not decide?',
    o: [
      ['Because IT is not able to set such permissions', false, 'IT sets them every day. Doing something and deciding it are two jobs. What does Marcus not know?'],
      ['Because Marcus runs the storage, but does not answer for the content', true, 'The <b>owner</b>, here the head of HR, knows who needs salaries and carries the damage. The <b>custodian</b> then sets what the owner decided.'],
      ['Because only the manager\'s boss may read payroll files', false, 'Perhaps, but who makes that rule for this data?'],
      ['Because the files belong to the person who typed them', false, 'Typing is daily work with the data. Who would have to explain a leak to the board?'],
    ],
  },
  example: {
    title: 'A blocked patient list', q: 'At Lakeside Clinics, an assistant tries to mail a patient list to a private address. This case is made up.',
    rows: [
      ['<code>dlp01 BLOCK user=k.dorn label=Restricted match=patient_id count=212</code>', 'The mail was stopped. It worked because the file carried a <b>label</b> that the system can read.', 'Nothing left the clinic. Now ask who has to act.'],
      ['The file came from the patient database.', 'Who can judge what 212 patient names would mean outside? Not IT.', 'The <b>data owner</b>, the head of care, judges the harm.'],
      ['Somebody has to save the logs and tighten the rule.', 'That is technical work on systems. No decision about the data is needed.', 'The <b>custodian</b>, IT, does it.'],
      ['Other files of this kind have no label at all.', 'Then the next mail would go through. Who looks after labels and quality?', 'The <b>steward</b> finds and labels them.'],
      ['The assistant works with the list every day.', 'This is the <b>operator</b>. The person had a reason to open it, but not to send it home.', 'Explain the rule, and offer a safe way to work.'],
    ],
    end: 'the owner judges, the steward keeps order, the custodian runs the systems, the operator works by the rules.',
  },
  duty: {
    title: 'Who is responsible?', end: 'People and companies are made up. In small companies, one person can hold several roles.',
    cases: [
      { id: '33b-in', t: 'Daily work', q: 'It is about the customer orders of Birchline. Give each job to the right person.', cast: [['own', 'Theo', 'Finance director. Answers to the board for the order data'], ['ste', 'Dana', 'Keeps the order data correct, defined, and labeled'], ['cus', 'Marcus', 'IT manager. Runs the servers and backups'], ['ope', 'Lena', 'Sales. Enters and looks up orders all day']],
        jobs: [
          { t: 'Decide that only sales and finance may see the orders.', who: 'own', why: { cus: 'Marcus can set the permission. But who has to explain it if the wrong people see them?', any: 'This is a decision about who may use the data. Who answers for it?' } },
          { t: 'Set exactly these permissions on the server.', who: 'cus', why: { own: 'Theo has decided already. Who has the technical access to carry it out?', any: 'This is technical work on the server. Who runs it?' } },
          { t: 'Find out why 300 orders have no label, and correct them.', who: 'ste', why: { cus: 'Marcus takes care of the server, not of what the fields mean. Who looks after the content?', any: 'This is about quality and labels. Who keeps them in order?' } },
          { t: 'Type in the new address of a customer.', who: 'ope', why: { any: 'This is daily use of the data. Who works with orders all day?' } },
          { t: 'Decide that orders are kept for seven years.', who: 'own', why: { cus: 'Marcus could keep them forever, or delete them tonight. How long is right depends on law and business.', any: 'How long data lives is a decision, not a task. Who decides about this data?' } },
          { t: 'Delete the orders after that time, also from the backups.', who: 'cus', why: { own: 'Theo set the time. Who has access to servers and backups?', any: 'Somebody must reach the backups for this. Who runs them?' } },
        ],
        note: 'Theo is the <b>data owner</b>, Dana the <b>data steward</b>, Marcus the <b>data custodian</b>, and Lena a <b>data operator</b>.' },
      { id: '33b-out', t: 'Suppliers', q: 'Birchline lets PayWell calculate its salaries. PayWell rents its servers from CloudNorth. Who has to do what?', cast: [['con', 'Birchline', 'Employs the staff'], ['pro', 'PayWell', 'Calculates the salaries for Birchline'], ['sub', 'CloudNorth', 'Hosts the servers of PayWell']],
        jobs: [
          { t: 'Decide why and how the staff data is used.', who: 'con', why: { pro: 'PayWell calculates, but only because somebody asked for it. Whose staff is it?', any: 'CloudNorth only rents out servers. Who needs the salaries in the first place?' } },
          { t: 'Calculate the salaries, exactly as the contract says.', who: 'pro', why: { any: 'Look at what each company does. Who was hired for this?' } },
          { t: 'Keep the servers with the salary files running.', who: 'sub', why: { any: 'Whose servers are they?' } },
          { t: 'Give written permission before a new hosting company is used.', who: 'con', why: { pro: 'PayWell has to ask for it. Whom?', any: 'The permission comes from the one who decides about the data.' } },
          { t: 'Put the same data protection duties into the contract with the host.', who: 'pro', why: { con: 'Birchline has no contract with CloudNorth. Who signed that one?', any: 'Who hired CloudNorth?' } },
          { t: 'Answer to Birchline for a mistake that CloudNorth makes.', who: 'pro', why: { sub: 'CloudNorth caused it. But with whom does Birchline have a contract?', any: 'Birchline knows only one of the two. Who chose CloudNorth?' } },
        ],
        note: 'Birchline is the <b>data controller</b>, PayWell the <b>processor</b>, and CloudNorth the <b>data subprocessor</b>. Duties go down the chain. Responsibility goes back up.' },
      { id: '33b-leak', t: 'A leak', q: 'Lena mailed a list of 900 customers to a wrong address. Who takes which step?', cast: [['own', 'Theo', 'Finance director. Answers to the board for the order data'], ['ste', 'Dana', 'Keeps the order data correct, defined, and labeled'], ['cus', 'Marcus', 'IT manager. Runs the servers and backups'], ['ope', 'Lena', 'Sales. Enters and looks up orders all day']],
        jobs: [
          { t: 'Report at once that the mail went to a wrong address.', who: 'ope', why: { any: 'Nobody else knows about it yet. Who sent the mail?' } },
          { t: 'Pull the mail log and save it.', who: 'cus', why: { any: 'The log is on a server. Who runs the servers?' } },
          { t: 'Judge how much harm the list can do.', who: 'own', why: { cus: 'Marcus knows the systems, not the value of the customers. Who answers for this data?', any: 'It is a judgment about the data itself. Who answers for it?' } },
          { t: 'Check why the list had no "Confidential" label.', who: 'ste', why: { cus: 'The label describes the content. Marcus runs what lies below it.', any: 'Who looks after labels?' } },
          { t: 'Set up a rule that stops such mails.', who: 'cus', why: { own: 'Theo may ask for it. Who can build it?', any: 'A technical rule belongs to those who run the systems.' } },
          { t: 'Decide whether sales may still export such lists.', who: 'own', why: { cus: 'Marcus can switch the export off. But is that a decision for IT?', any: 'It is again about who may do what with the data. Who decides that?' } },
        ],
        note: 'The person who made the mistake reports it, and is not the one who judges it. Decisions stay with the owner, even in a hurry.' },
    ],
  },
  chain: {
    title: 'Breach notification from a subprocessor', intro: 'Attackers copy salary files from CloudNorth. The news has to travel up, one contract at a time.',
    lanes: ['CloudNorth', 'PayWell', 'Birchline', 'Authority'], scen: [{ name: 'Breach', steps: [
      { a: 0, b: 1, l: 'Data stolen', t: 'The <b>subprocessor</b> tells the company that hired it. It normally does not know whose staff is in the files.' },
      { a: 1, b: 2, l: 'Your staff is affected', t: 'The <b>processor</b> tells the controller without undue delay. It stays fully liable to Birchline, even though CloudNorth made the mistake.' },
      { a: 2, b: 2, l: 'Judges the risk', t: 'The <b>controller</b> decides what the leak means for its people. It is the one who owes them an answer.' },
      { a: 2, b: 3, l: 'Report', t: 'Where the GDPR applies, the controller reports within <b>72 hours</b> of learning about it, unless a risk to people is unlikely.' },
    ] }],
  },
  askGeo: {
    q: 'A geofence allows the customer list only inside the US. An employee in Lisbon turns on a VPN with an exit in Chicago, and the list opens. Why?',
    o: [
      ['The geofence was switched off for employees', false, 'It worked, and it said yes. What did it see?'],
      ['The data had been moved to Lisbon', false, 'The data did not move at all. What does a geofence look at?'],
      ['The fence judged the address of the VPN exit, not the person', true, 'It works with signals such as the IP address or GPS, and those can be changed. So use it as <b>one</b> of several checks, with device and user.'],
      ['Geofences work only for phones', false, 'They work for any device with a known place. How did this one learn the place?'],
    ],
  },
  fence: {
    title: 'Which part of data handling is it?', items: [
      { q: 'A header on each page says "Restricted", so that readers see it.', o: ['Marking', 'Geofencing', 'Data placement', 'Retention'], a: 0, why: 'Marking is for people. A label in the file properties is for systems.' },
      { q: 'A sales app stops working when the tablet leaves the country.', o: ['Data location', 'Geofencing', 'Labeling', 'Disposal'], a: 1, why: 'A virtual border decides by the place of the device.' },
      { q: 'An auditor asks in which countries copies of the data lie, backups included.', o: ['Marking', 'Geofencing', 'Data location', 'Endpoint control'], a: 2, why: 'Location is about where the data really is. Backups and copies count.' },
      { q: 'A company decides to keep health data on its own encrypted server, and brochures in the public cloud.', o: ['Disposal', 'Marking', 'Geofencing', 'Data placement'], a: 3, why: 'Placement is the choice of a place that fits the class of the data.' },
      { q: 'A lost laptop is wiped over the internet.', o: ['Endpoint control', 'Labeling', 'Data location', 'Marking'], a: 0, why: 'Laptops, phones, and USB drives are endpoints. Data gets lost there most easily.' },
    ],
  },
  life: {
    title: 'The life of a customer order', rows: [
      ['1', 'Creation', 'The customer orders. Collect only what you need, and <b>classify and label it now</b>. Later nobody does it.', C.a],
      ['2', 'Management', 'Store, protect, correct, and back up. Check regularly who has access.', C.b],
      ['3', 'Distribution', 'Share it by need, encrypted, and with an agreement. Each copy is one more thing to protect.', C.d],
      ['4', 'Retention', 'Keep it as long as law or business requires, and no longer. A <b>legal hold</b> stops every deletion.', C.c],
      ['5', 'Disposal', 'Destroy it so that nobody can get it back, copies and backups too. Keep a record of it.', C.e],
    ],
    end: 'The most common gap is between 4 and 5: data that nobody needs, and nobody deletes.',
  },
  askHold: {
    q: 'Birchline deletes mail after three years. A former supplier files a <b>lawsuit</b>. Next week, the mail from that time is due for deletion. What now?',
    o: [
      ['Delete it, because the policy says three years', false, 'Normally yes. But the mail may now be evidence. What would a judge say?'],
      ['Delete it quickly, before somebody asks for it', false, 'Destroying evidence is an offense of its own. What must happen to the normal schedule?'],
      ['Keep everything forever from now on', false, 'That goes too far, and gives thieves more. Which data is the lawsuit about?'],
      ['Stop the deletion for everything that concerns the case', true, 'This is a <b>legal hold</b>. It stands above the retention schedule, until the lawyers lift it. Other data is deleted as planned.'],
    ],
  },
  askSsd: {
    q: 'A company holds each old drive against a strong magnet (<b>degaussing</b>), and then sells it. Last month it switched to SSDs. Why is this a problem?',
    o: [
      ['The magnet damages the case of the SSD', false, 'The case is not the point. How does an SSD store its data?'],
      ['An SSD does not store data magnetically, so everything is still there', true, 'It stores charges in chips. Use its own <b>sanitize</b> command or cryptographic erase, or destroy it.'],
      ['SSDs must be degaussed twice', false, 'Twice nothing is still nothing. What does a magnet change in a memory chip?'],
      ['SSDs delete themselves when power is off', false, 'They keep data for a long time without power. That is what they are for.'],
    ],
  },
  dispose: {
    title: 'Is the data really deleted?', buckets: ['Can come back', 'Gone'], items: [
      ['File deleted, recycle bin emptied', 'Can come back', 'Only the entry is gone. The content stays until it is overwritten.'],
      ['Hard disk degaussed', 'Gone', 'The magnetic data is destroyed, and the drive too.'],
      ['SSD degaussed', 'Can come back', 'Chips do not care about a magnet.'],
      ['Encrypted SSD, key destroyed', 'Gone', 'This is cryptographic erase. Without the key, only noise is left.'],
      ['SSD melted down', 'Gone', 'Physical destruction works for every medium.'],
      ['Quick format of a USB drive', 'Can come back', 'It writes a new, empty table of contents. The old content is still there.'],
    ],
  },
  rules: {
    title: 'Which rule comes to mind first?', items: [
      { q: 'A shop stores card numbers of its customers.', o: ['PCI DSS', 'HIPAA', 'FERPA', 'COPPA'], a: 0, why: 'Everybody who handles payment cards has to follow it, by contract.' },
      { q: 'A US clinic sends lab results to a doctor.', o: ['SOX', 'HIPAA', 'PCI DSS', 'FERPA'], a: 1, why: 'HIPAA protects health data in the US.' },
      { q: 'A game app collects the voices of eight-year-old players in the US.', o: ['HIPAA', 'GLBA', 'COPPA', 'SOX'], a: 2, why: 'COPPA covers children under 13. Voices count, and the parents have to agree first.' },
      { q: 'A US shop sells to customers in Germany and stores their addresses.', o: ['FERPA', 'GLBA', 'SOX', 'GDPR'], a: 3, why: 'The GDPR applies to people in the EU, also when the company is somewhere else.' },
      { q: 'A competitor wants the unpublished design of a new e-book reader.', o: ['Intellectual property', 'Health data', 'Minor data', 'Legal data'], a: 0, why: 'A design that nobody knows yet is a trade secret. Contracts and DLP protect it.' },
    ],
  },
  recall: { id: '33b', items: [
    ['Owner and custodian: who does what?', ['One decides, one carries it out:', '<b>Owner:</b> classification, who may use it, how long it is kept', '<b>Custodian:</b> storage, permissions, backup, as the owner decided']],
    ['A hosting company of your payroll service leaks data. Who answers to you, and why?', 'The payroll service. You have a contract with it, and it chose the host. It stays fully liable for its subprocessor.'],
    ['Why is keeping data too long a risk?', 'Everything you still have can be stolen, and must be searched in a lawsuit. Some laws also forbid it.'],
    ['Why does disposal depend on the kind of drive?', 'A magnet clears hard disks only. SSDs need their sanitize command, cryptographic erase, or destruction.'],
    ['PCI DSS is not a law. Why must a shop follow it?', 'The shop agreed to it in its contract with the card companies or its bank. Breaking it can cost fines, or the right to take cards.'],
  ] },
};

export default {
  id: '3-3b', minutes: 45,
  summary: 'Know who decides about data and who carries it out. Then follow the data from creation to disposal, and find the rules that apply.',
  data,
  widgets: { duty: (el, d) => import('./fig-3-3b.js').then(m => m.duty(el, d)) },
  sections: [
    { id: 'roles', title: 'Data protection roles', covers: [0], html: `
<p class="lede">There are two families of roles. One is about people <b>inside</b> a company, the other about <b>companies</b> that share data.</p>
<h3>Inside the company</h3>
${T(['Role', 'Question it answers', 'Typical person'], [
  ['<b>Data owner</b>', 'Who may use it, how is it classified, how long is it kept? The owner <b>decides</b>', 'Head of HR for staff data'],
  ['<b>Data steward</b>', 'Is it correct, defined, and labeled? Looks after the <b>content</b>', 'A data specialist in HR'],
  ['<b>Data custodian</b>', 'Is it stored, backed up, and locked as decided? Looks after the <b>container</b>', 'IT, database administrator'],
  ['<b>Data operator</b>', 'Works with it every day', 'Payroll clerk'],
])}
<h3>Between companies</h3>
${T(['Role', 'What it does', 'Example'], [
  ['<b>Data controller</b>', 'Decides <b>why and how</b> personal data is used', 'Birchline, for its staff'],
  ['<b>Data processor</b> <span class="tag">beyond</span>', 'Works with the data on the orders of the controller', 'The payroll service'],
  ['<b>Data subprocessor</b>', 'Hired by the processor to help', 'The cloud host of the payroll service'],
])}
<ul><li><b>Operator:</b> CompTIA gives no definition, so take the everyday reading. Some laws use the word for a processor.</li>
<li><b>One company, two roles:</b> PayWell is a processor for Birchline, but the controller for its own staff.</li></ul>
<div data-w="ask" data-d="askOwner"></div>
<div data-w="worked" data-d="example"></div>` },
    { id: 'duty', title: 'Practice: assign the roles', covers: [0], html: `
<p class="lede">For each job, ask: is this a decision, care for the content, work on the systems, or daily use?</p>
<div data-w="duty" data-d="duty"></div>
<h3>When something goes wrong further down</h3>
<div data-w="ladder" data-d="chain"></div>
<p>Before a processor may use a subprocessor, the GDPR asks for this:</p>
<ul><li><b>Permission:</b> the controller agrees in writing, for one company or in general.</li>
<li><b>Notice:</b> with a general permission, the processor announces changes, so that the controller can object.</li>
<li><b>Same duties:</b> the contract passes on the same data protection duties.</li>
<li><b>Limits:</b> a processor that starts to decide on its own why and how counts as a controller.</li></ul>` },
    { id: 'handling', title: 'Data handling', covers: [1], html: `
<p class="lede">A classification helps only if people and systems can see it, and if the data stays where it belongs.</p>
${T(['Term', 'Meaning', 'Example'], [
  ['<b>Endpoints</b>', 'Laptops, phones, USB drives. Data leaves most easily from here', 'Encrypt them, limit copies, wipe lost ones'],
  ['<b>Marking</b>', 'Visible to <b>people</b>', 'Header "Confidential", sticker on a tape'],
  ['<b>Labeling</b>', 'Readable for <b>systems</b>', 'A tag in the file that DLP checks'],
  ['<b>Geofencing</b>', 'A virtual border. The place of the device decides', 'The app opens only inside the US'],
  ['<b>Data location</b>', 'Where the data <b>is</b>, with all copies and backups', 'Data center in Ohio, backup in Dublin'],
  ['<b>Data placement</b>', 'Where you <b>decide</b> to put it', 'Restricted data only on the encrypted server'],
])}
<ul><li><b>Marking and labeling:</b> many books use both words for the same thing. The difference between people and systems still helps.</li>
<li><b>Location matters for the law:</b> data usually falls under the rules of the country in which it lies.</li></ul>
<h3>Why the label matters</h3>
<p>This is what a DLP system writes when it reads a label:</p>
<pre class="code">2026-12-08T16:42:10Z dlp01 BLOCK user=l.ortiz action=mail_external
  to=list@parcels.example label=Confidential match=customer_id count=340</pre>
<div data-w="ask" data-d="askGeo"></div>
<div data-w="pick" data-d="fence"></div>` },
    { id: 'life', title: 'The data management life cycle', covers: [2], html: `
<p class="lede">Data has a first and a last day. Every stage in between has its own duty.</p>
<div data-w="steps" data-d="life"></div>
${T(['Kept', 'Risk'], [
  ['<b>Too short</b>', 'You break the law, or miss the proof you need in a dispute'],
  ['<b>Too long</b>', 'More to steal, more to search, and sometimes also illegal'],
])}
<div data-w="ask" data-d="askHold"></div>
<h3>Disposal: three strengths</h3>
<p>The US standard is NIST SP 800-88. Its newest version, Revision 2, is from September 2025.</p>
${T(['Method', 'How', 'Resists'], [
  ['<b>Clear</b>', 'Overwrite the data', 'Simple recovery tools'],
  ['<b>Purge</b>', 'Cryptographic erase, the sanitize command of the drive, or degaussing for magnetic media', 'Recovery in a laboratory'],
  ['<b>Destroy</b>', 'Melt, burn, or shred', 'Everything. The medium can\'t be used again'],
])}
<ul><li><b>SSDs:</b> overwriting misses spare cells, and a magnet does nothing. Use sanitize or cryptographic erase, or destroy the drive.</li>
<li><b>Shredding:</b> study books name it first. Revision 2 prefers melting or burning for modern drives, because small pieces can still hold data.</li>
<li><b>Proof:</b> a disposal company gives you a <b>certificate of destruction</b>. Keep it.</li></ul>
<div data-w="ask" data-d="askSsd"></div>
<div data-w="sorter" data-d="dispose"></div>` },
    { id: 'rules', title: 'Data compliance', covers: [3], html: `
<p class="lede">The kind of data tells you which rules apply. So first ask: what is it, and about whom?</p>
${T(['Kind', 'Example', 'Rules to know'], [
  ['<b>Health data</b>', 'Diagnosis, insurance number', 'HIPAA in the US. It calls such data PHI'],
  ['<b>Personal information</b>', 'Name, ID number, IP address', 'GDPR in the EU, laws of US states'],
  ['<b>Financial</b>', 'Card and account numbers', 'PCI DSS for cards, GLBA for financial firms, SOX for reports of listed companies'],
  ['<b>Child/minor data</b>', 'Name, voice, or location of a child', 'COPPA for children under 13 online, FERPA for school records'],
  ['<b>Intellectual property</b>', 'Designs, source code, recipes', 'Patent, copyright, trademark, trade secret'],
  ['<b>Legal data</b>', 'Contracts, case files, mail under legal hold', 'Legal hold, secrecy between lawyer and client'],
])}
<h3>Law or standard?</h3>
<p>Both can bind you, but in different ways.</p>
${T(['', 'Law', 'Standard'], [
  ['<b>Binds you because</b>', 'It covers you, whether you agree or not', 'You signed a contract, or chose it'],
  ['<b>Examples</b>', 'HIPAA, GDPR, COPPA', 'PCI DSS, ISO/IEC 27001, NIST frameworks'],
  ['<b>If you break it</b>', 'Fines and lawsuits', 'Loss of a certificate or a contract, or penalties in it'],
])}
<div class="callout trap"><b>Exam trap</b> PCI DSS sounds like a law, but it is a standard of the card industry. It binds a shop by contract.</div>
<ul><li><b>PII or PHI?</b> PII points to a person. PHI is health data about a known person, held by a clinic, an insurer, or their partners.</li>
<li><b>New in COPPA:</b> since April 22, 2026, companies need a written retention policy, and may not keep children's data without an end.</li></ul>
<div data-w="pick" data-d="rules"></div>` },
  ],
  traps: [
    'IT is usually the custodian, not the owner, even if the data is on its servers.',
    'The steward looks after the content, the custodian after the systems.',
    'The controller is normally a company, not the person at the keyboard.',
    'If a subprocessor fails, the processor still answers to the controller.',
    'Deleting a file is not disposal. The content stays until it is overwritten or destroyed.',
    'Degaussing does nothing to an SSD.',
    'A legal hold stands above the retention schedule.',
    'PCI DSS is a standard that binds by contract. It is not a law.',
  ],
  cards: [
    ['What does a data owner decide?', 'Classification, who may use the data, and how long it is kept.'],
    ['What does a data custodian do?', 'Stores, protects, and backs up the data, as the owner decided.'],
    ['What does a data steward do?', 'Keeps data correct, defined, and labeled.'],
    ['Who is the data controller?', 'The one who decides why and how personal data is used. Normally a company.'],
    ['What is a data processor?', 'A company that works with data on the orders of the controller.'],
    ['What is a data subprocessor?', 'A company that a processor hires to help with the data.'],
    ['What does a processor need before it uses a subprocessor?', 'The written permission of the controller, under the GDPR.'],
    ['Marking or labeling: which one is for people?', 'Marking. Labels are read by systems such as DLP.'],
    ['What is geofencing?', 'A virtual border: the place of a device decides whether access is allowed.'],
    ['What is the weak spot of geofencing?', 'A VPN or a false GPS position can pretend another place.'],
    ['Data location or data placement: which one is a decision?', 'Placement. Location is where the data really is.'],
    ['Name the five stages of the data life cycle.', 'Creation, management, distribution, retention, disposal.'],
    ['When should data be classified?', 'When it is created.'],
    ['What is a legal hold?', 'An order to keep data for a legal case, even past its retention period.'],
    ['Name the three levels of NIST SP 800-88.', 'Clear, purge, and destroy.'],
    ['What is cryptographic erase?', 'Destroying the key of encrypted data, so that the data can never be read again.'],
    ['How do you dispose of an SSD?', 'With its sanitize command or cryptographic erase, or by destroying it. Not with a magnet.'],
    ['What proves that a supplier destroyed your drives?', 'A certificate of destruction.'],
    ['Which rules cover payment cards?', 'PCI DSS.'],
    ['Which US law protects health data?', 'HIPAA.'],
    ['Which US law protects children under 13 online?', 'COPPA.'],
    ['Name four kinds of intellectual property protection.', 'Patent, copyright, trademark, trade secret.'],
  ],
  quiz: [
    { q: 'The head of HR decides who may read staff files and how long they are kept. Which role is this?', o: ['Data custodian', 'Data owner', 'Data operator', 'Data subprocessor'], a: 1, why: 'The owner decides about access, classification, and retention. The custodian carries it out.' },
    { q: 'A database administrator makes nightly backups and sets the permissions that finance has asked for. Which role is this?', o: ['Data custodian', 'Data owner', 'Data steward', 'Data controller'], a: 0, why: 'The administrator runs the storage by the decisions of others. A steward would look after the content, such as wrong or missing values.' },
    { q: 'An online shop uses a mail service for its newsletter. The mail service stores its data at a hosting company. What is the hosting company?', o: ['The controller', 'The data owner', 'The processor', 'The subprocessor'], a: 3, why: 'The shop is the controller and the mail service the processor. Whoever the processor hires is a subprocessor.' },
    { q: 'What stopped this file?', x: 'dlp01 BLOCK action=usb_copy\nuser=s.keller file=prices.xlsx\nreason=label:Restricted', o: ['A geofence around the building', 'A header that the user read', 'A label that the system read', 'A legal hold on the file'], a: 2, why: 'The rule reacted to the label in the file. A visible header is a marking, and a system can\'t count on people to follow it.' },
    { q: 'A company sells used laptops with SSDs. Which of the following is the best way to clean them first?', o: ['Degauss each drive', 'Empty the recycle bin', 'Quick format each drive', 'Cryptographic erase'], a: 3, why: 'Without the key, the content is only noise, and the drive still works. A magnet does nothing to an SSD, and the other two leave the content in place.' },
    { q: 'Which entry should worry the data owner most?', x: 'dataset        keep     oldest\norders         7 years  2020\njob applicants 6 months 2017\nweb logs       90 days  Oct 2026\ncontracts      10 years 2018', o: ['Job applicants', 'Orders', 'Web logs', 'Contracts'], a: 0, why: 'They should be gone after six months, but some are from 2017. The other sets are inside their time, seen from December 2026.' },
    { q: 'Birchline learns that it will be sued over a contract. The mail of that year is due for deletion on Friday. What should happen first?', o: ['Delete it as planned', 'Put a legal hold on it', 'Move it to the public cloud', 'Encrypt it with a new key'], a: 1, why: 'Possible evidence must be kept. The hold stops the deletion for this data until the case is over.' },
    { q: 'A US website for children asks for name and photo at sign-up. Most users are 9 to 11 years old. Which rule is most important?', o: ['SOX', 'FERPA', 'COPPA', 'PCI DSS'], a: 2, why: 'COPPA covers online services that collect data of children under 13. FERPA is about school records.' },
    { q: 'A contract says that customer data must stay in Canada. The database is in Toronto. What else has to be checked?', o: ['Where the backups are stored', 'Which color the label has', 'Who typed in the data', 'How long the password is'], a: 0, why: 'Data location covers every copy. A backup in another country would break the contract.' },
    { q: 'A processor uses customer data to build a product of its own, without asking the controller. How does the GDPR see this company for that use?', o: ['As a subprocessor', 'As a data steward', 'As a custodian', 'As a controller'], a: 3, why: 'Whoever decides why and how data is used is a controller, with all duties. A subprocessor would only follow orders.' },
    { q: 'What is the difference between HIPAA and PCI DSS?', o: ['HIPAA covers cards, PCI DSS covers health data', 'HIPAA is a law, PCI DSS binds by contract', 'HIPAA is for the EU, PCI DSS for the US', 'HIPAA is optional, PCI DSS is a law'], a: 1, why: 'HIPAA is a US law about health data. PCI DSS is a standard of the card industry, which shops accept in their contracts.' },
    { q: 'Which two are tasks of a data owner?', o: ['Replacing a broken disk', 'Setting the classification', 'Testing the backup', 'Approving who gets access', 'Entering new records'], a: [1, 3], why: 'Both are decisions. Disk and backup belong to the custodian, and entering records to the operator.' },
    { q: 'At which stage should a new document get its classification?', o: ['Retention', 'Distribution', 'Creation', 'Disposal'], a: 2, why: 'From the first day, it has to be handled correctly. If it is labeled only before sharing, it lay unprotected until then.' },
    { q: 'A tablet app for inspectors works only within the borders of one state. One inspector gets around it with a VPN. Which control was bypassed?', o: ['Geofencing', 'Data marking', 'Retention', 'Tokenization'], a: 0, why: 'The place of the device decided about access, and the VPN pretended another place. So geofencing should be only one of several checks.' },
    { q: 'A cloud host loses files of your payroll service. The service says: "Not our fault, talk to the host." What is the best answer?', o: ['The host is now our processor', 'We must sue the host first', 'Nobody is liable for a subprocessor', 'You are liable to us for your subprocessor'], a: 3, why: 'The processor chose the host and has the contract with the controller. So it stays fully liable for what the host does.' },
  ],
};
