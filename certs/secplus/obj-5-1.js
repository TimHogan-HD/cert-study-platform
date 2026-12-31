// Lesson 5.1: which document says what. The document desk is in fig-5-1.js. All documents of the company are made up.
const C = { policy: '#8e4ec6', standard: '#3451d1', procedure: '#0e9f8e', guide: '#d4890b', plan: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Omar finds that Lena\'s laptop is encrypted, but with a 128-bit key. Is that a violation, or fine? Four documents of the company mention laptops. Which one decides?',
    idea: 'Each kind of document answers <b>one question</b>. Know the question, and you know which document to open, and whether you have to obey it.',
    points: ['<b>Policy:</b> what must be true, and why', '<b>Standard:</b> how much, or which one', '<b>Procedure:</b> how, step by step', '<b>Guideline:</b> what is wise, but optional'],
    know: ['Tell a policy, standard, procedure, and guideline apart by one sentence', 'Name the policy that settles a dispute', 'Say when an outside benchmark becomes binding', 'Choose between a runbook and an SOP', 'Explain why continuity and recovery need two plans'],
  },
  chain: {
    title: 'One rule on its way through four documents', rows: [
      ['Policy', 'Company laptops must be encrypted.', '<b>What and why.</b> Senior management signs it. It changes seldom, because it names no product.', C.policy],
      ['Standard', 'BitLocker with XTS-AES 256. The recovery key is stored in the directory.', '<b>How much, which one.</b> You can measure it, so an auditor can check it. It changes with the technology.', C.standard],
      ['Procedure', 'Step 1: open the management console. Step 2: assign the encryption profile. Step 3: ...', '<b>How.</b> The team that does the work writes it, and updates it often.', C.procedure],
      ['Guideline', 'Try not to leave a laptop in a parked car.', '<b>Advice.</b> It helps, but nobody breaks a rule by ignoring it.', C.guide],
    ],
    end: 'Read it downward: each document makes the one above it more exact. Read it upward, and you find the reason for a setting.',
  },
  example: {
    title: 'Four sentences about backups', q: 'Marcus Bell, the IT manager, finds four loose sentences in an old file. Into which document does each one go?',
    rows: [
      ['"The shop must survive the loss of any one building."', 'It is binding ("must"), but I can\'t measure it, and it names no tool. It states a goal.', 'File it as <b>policy</b>. Management has to approve it.'],
      ['"A copy every 4 hours, kept for 30 days, encrypted with AES-256."', 'It says "copy", so it sounds like a task. But there are no steps, only values that I can check.', 'File it as a <b>standard</b>.'],
      ['"3. Select the job Nightly-Shop. 4. Compare the number of files."', 'Two people who follow this do the same thing in the same order.', 'File it as a <b>procedure</b>.'],
      ['"Consider an extra copy before a large change."', '"Consider" leaves the choice to me. Skipping it breaks no rule.', 'File it as a <b>guideline</b>.'],
    ],
    end: 'may I ignore it? Guideline. Can I follow it step by step? Procedure. Can I measure it? Standard. If only the goal is left, it is a policy.',
  },
  askLevel: {
    q: 'The policy says "laptops must be encrypted". Nora suggests adding "with XTS-AES 256" to it. Why does Marcus put that in a standard instead?',
    o: [
      ['Because a policy is not binding, and a standard is', false, 'Both are binding. Think about how often each of them has to change, and who must sign it again.'],
      ['Because key lengths must be kept secret from staff', false, 'A key length is no secret. What happens to this sentence when the technology moves on?'],
      ['Because the value will change, and the goal will not', true, 'With the value in a standard, IT can raise it when technology changes. The policy, signed by the CEO, stays as it is.'],
      ['Because a policy covers only people, not devices', false, 'A policy can cover both. Compare how long the goal lasts with how long the number lasts.'],
    ],
  },
  policies: {
    title: 'Which policy settles it?', items: [
      { q: 'The cleaning staff finds a customer list and a password note on a desk at night.', o: ['Clean desk', 'Data disposal', 'Acceptable use', 'BYOD'], a: 0, why: 'A clean desk policy asks for locked screens and no papers or notes left out.' },
      { q: 'Lena wants to run a private web store on the company laptop in the evening.', o: ['Privacy', 'Acceptable use', 'Access control', 'Clean desk'], a: 1, why: 'The AUP says what staff may and may not do with company systems.' },
      { q: 'Malware is spreading. May the help desk disconnect the file server without asking?', o: ['Information security', 'Acceptable use', 'Incident response', 'Access control'], a: 2, why: 'The incident response policy says who leads and who has the authority to act.' },
      { q: 'How long do we keep old order records, and who may see them?', o: ['Data disposal', 'Incident response', 'BYOD', 'Data classification and retention'], a: 3, why: 'It sets the labels, the handling for each label, and how long to keep the data.' },
      { q: 'Twelve old hard drives have to go. What proof do we need?', o: ['Data disposal', 'Privacy', 'Clean desk', 'Access control'], a: 0, why: 'Data disposal covers how media are destroyed and how that is proven, often with a certificate of destruction.' },
      { q: 'Who approves access to payroll, and how often is the list reviewed?', o: ['Acceptable use', 'Access control', 'Vulnerability disclosure', 'Privacy'], a: 1, why: 'Least privilege, approval, review, and removal of access belong to access control.' },
      { q: 'May the marketing team use the birthdays of customers for a mailing?', o: ['Data disposal', 'Clean desk', 'Privacy', 'Acceptable use'], a: 2, why: 'The privacy policy says which personal data the company uses, and for what.' },
    ],
  },
  askBench: {
    q: 'A consultant writes: "Your servers miss 14 settings of the CIS Benchmark. That is a violation." Birchline never decided to use this benchmark. Is the consultant right?',
    o: [
      ['Yes, every company must follow the benchmark', false, 'A nonprofit group publishes it as good advice. Who can turn advice into a rule for Birchline?'],
      ['No, but it becomes a rule once Birchline adopts it as its baseline', true, 'Outside advice binds nobody by itself. When management makes it the baseline, a missing setting <b>is</b> a violation. The 14 points are still worth a look.'],
      ['No, because a benchmark only measures speed', false, 'In IT support that is a common use of the word. Here it is a list of secure settings. Who makes it binding?'],
      ['Yes, because consultants set the standards', false, 'A consultant can recommend. Who signs the rules in this company?'],
    ],
  },
  askBase: {
    q: 'The baseline turns off 40 services on every server. Nora turned off 45 on the web server. A new colleague reports this as a violation. What do you say?',
    o: [
      ['It is one, because all servers have to be identical', false, 'That would leave no room for a server at higher risk. Is a baseline a floor or a ceiling?'],
      ['It is one, because only the vendor may turn off services', false, 'The company decides about its own servers. What does the word baseline promise?'],
      ['It is fine, because baselines are only advice', false, 'Baselines are binding: fewer than 40 would be a problem. But what about more?'],
      ['It is fine, because a baseline is the minimum', true, 'Stricter is allowed. A system that falls <b>below</b> the baseline has drifted, and that is what you report.'],
    ],
  },
  kinds: {
    title: 'Which kind of guidance is it?', buckets: ['Benchmark', 'Advisory', 'Implementation guide', 'Reference architecture'], items: [
      ['A list of 300 secure settings for one Linux version', 'Benchmark', 'Agreed settings for one product.'],
      ['"Attackers use this VPN flaw now. Patch by Friday"', 'Advisory', 'One current threat, and what to do about it.'],
      ['A drawing of a zero trust network with all its parts', 'Reference architecture', 'It shows how many systems fit together.'],
      ['"Before you install the sensor, open these ports, then ..."', 'Implementation guide', 'It puts one product into service, in order.'],
      ['Level 1 and Level 2 profiles for a web browser', 'Benchmark', 'CIS Benchmarks come in these two levels.'],
      ['A vendor warns of a hole in its firewall software', 'Advisory', 'It is about one flaw, and soon out of date.'],
      ['A tested model for a cloud with three separate networks', 'Reference architecture', 'You reuse the design and adapt it.'],
    ],
  },
  askPlan: {
    q: 'After a flood, IT had all servers back within the planned six hours. But the stores sold nothing that day, because nobody knew how to work without tills. What was missing?',
    o: [
      ['A business continuity plan', true, 'Recovery worked as planned. Continuity asks a different question: how do we keep selling <b>until then</b>, for example on paper?'],
      ['A faster disaster recovery plan', false, 'Even at three hours, the stores would have stood still for three hours. What do people do in the meantime?'],
      ['A standard for backups', false, 'The backups were good, because the servers came back. Who did not know what to do?'],
      ['A better acceptable use policy', false, 'That one says what staff may do with systems. Here there were no systems. What helps then?'],
    ],
  },
  desk: {
    title: 'Birchline Books: which line settles it?', end: 'All documents are made up and shortened. Real ones also name an owner, a version, and a review date.',
    docs: [
      { k: 'is', kind: 'Policy', c: C.policy, t: 'Information security', by: 'Signed by Ada Brooks, CEO', lines: [
        ['is1', 'This policy applies to all staff, suppliers, and systems of Birchline Books.'], ['is2', 'Company laptops must be encrypted.'], ['is3', 'Passwords must be hard to guess, and protected from theft.'], ['is4', 'The IT manager issues standards that put this policy into numbers.']] },
      { k: 'by', kind: 'Policy', c: C.policy, t: 'Bring your own device', by: 'Signed by Ada Brooks, CEO', lines: [
        ['by1', 'Staff may use their own phone for work after enrolling it.'], ['by2', 'The company can see only the work area of the phone.'], ['by3', 'When someone leaves, the company erases the work area and nothing else.'], ['by4', 'The company does not repair private phones.']] },
      { k: 'vd', kind: 'Policy', c: C.policy, t: 'Vulnerability disclosure', by: 'Public, linked from the shop', lines: [
        ['vd1', 'Report flaws to security@birchline.example.'], ['vd2', 'You may test shop.birchline.example. Do not open the data of customers.'], ['vd3', 'If you follow these rules, we take no legal action against you.'], ['vd4', 'We answer within five working days. We do not pay rewards.']] },
      { k: 'en', kind: 'Standard', c: C.standard, t: 'Encryption', by: 'Issued by Marcus Bell, IT manager', lines: [
        ['en1', 'Laptops: BitLocker with XTS-AES 256. The recovery key is stored in the directory.'], ['en2', 'Websites: TLS 1.2 or later.'], ['en3', 'Backups: AES-256. The key is changed once a year.'], ['en4', 'IT checks all laptops on the first working day of each month.']] },
      { k: 'pw', kind: 'Standard', c: C.standard, t: 'Passwords', by: 'Issued by Marcus Bell, IT manager', lines: [
        ['pw1', 'Accounts with MFA: at least 8 characters.'], ['pw2', 'Accounts without MFA: at least 15 characters.'], ['pw3', 'Every new password is compared with a list of stolen passwords.'], ['pw4', 'A password is changed when there is a sign that it was stolen.']] },
      { k: 'rb', kind: 'Runbook', c: C.procedure, t: 'Full disk on FS-01', by: 'Written by the help desk', lines: [
        ['rb1', '1. Run <code>Get-Volume -DriveLetter D</code> and note the free space.'], ['rb2', '2. Delete files in D:\\Temp that are older than 30 days.'], ['rb3', '3. Still below 10% free? Call Marcus Bell at 555-0142, day or night.'], ['rb4', '4. Write what you did in the ticket.']] },
      { k: 'bc', kind: 'Plan', c: C.plan, t: 'Business continuity', by: 'Approved by management, tested yearly', lines: [
        ['bc1', 'Stores: if the tills are down, sell with the paper receipt book.'], ['bc2', 'Office: if the building is closed, everyone works from home.'], ['bc3', 'Orders by phone go to the mobile phone of the shift lead.'], ['bc4', 'What comes first: stores, then the online shop, then payroll.']] },
      { k: 'dr', kind: 'Plan', c: C.plan, t: 'Disaster recovery', by: 'Approved by management, tested yearly', lines: [
        ['dr1', '1. Start the standby servers at the second site.'], ['dr2', '2. Restore DB-01 first, because the tills and the shop need it.'], ['dr3', '3. Restore FS-01.'], ['dr4', '4. Test for one hour, then send the users back.']] },
      { k: 'gl', kind: 'Guideline', c: C.guide, t: 'Working on the road', by: 'Tips from the help desk', lines: [
        ['gl1', 'Prefer a passphrase of four or more words.'], ['gl2', 'Try not to leave a laptop in a parked car.'], ['gl3', 'Consider a privacy filter for your screen on the train.'], ['gl4', 'If you can, use the hotspot of your phone, not public Wi-Fi.']] },
    ],
    tasks: [
      { id: '51-key', t: 'Laptop', q: 'Lena\'s laptop is encrypted with <b>XTS-AES 128</b>. Which line shows that this is not allowed?', want: 'en1', hint: 'You need a line with a value that you can compare with 128.',
        near: { is2: 'The laptop <b>is</b> encrypted, so it meets this line. Which kind of document says how strong?', en4: 'This says when IT looks, not what IT must find.', en3: 'Right document, but this line is about backups.' }, note: 'The policy only asks for encryption. The <b>standard</b> gives the value: 256. So the laptop meets the policy, and still breaks the standard.' },
      { id: '51-pass', t: 'Password', q: 'Sam\'s warehouse account has <b>no MFA</b> and a password of 12 characters. Which line shows that this is not enough?', want: 'pw2', hint: 'Look for a number of characters, and mind the words "no MFA".',
        near: { pw1: 'That line is for accounts <b>with</b> MFA. Sam has none.', gl1: '"Prefer" is advice. Ignoring it breaks no rule. Find the binding line.', is3: 'Is 12 characters "hard to guess"? You can\'t tell from this. Find a number.' }, note: 'Without MFA, the password is the only barrier. So the <b>standard</b> asks for more: 15 characters.' },
      { id: '51-disk', t: 'Alert', q: 'It is 23:10. FS-01 reports a full disk. Omar deleted the old temporary files, and <b>8% is free</b>. What does Omar do now?', want: 'rb3', hint: 'This is one technical event at night. Which kind of document gives steps for it?',
        near: { rb1: 'Omar has the number already: 8%. Read on.', rb2: 'That is done, and it was not enough. Read on.', rb4: 'Later. First, someone has to solve the problem.', dr3: 'Nothing is lost, so there is nothing to restore. The disk is only full.' }, note: 'A <b>runbook</b> is made for this moment. It also says when to stop trying and call somebody.' },
      { id: '51-till', t: 'Tills', q: 'A cable is cut, and the tills in all stores are dead. Customers are waiting. <b>How do the stores go on selling?</b>', want: 'bc1', hint: 'Do not ask how the tills come back. Ask how to sell without them.',
        near: { dr1: 'This brings systems back. The customers are waiting <b>now</b>.', dr2: 'This brings systems back. The customers are waiting <b>now</b>.', bc4: 'This sets the order of importance. It does not say how to sell.', bc3: 'Right plan, but the customers stand in the store.' }, note: 'The <b>business continuity plan</b> keeps the business going. At the same time, IT works through the disaster recovery plan.' },
      { id: '51-byod', t: 'Own phone', q: 'Lena is leaving, and has work mail on a private phone. Lena is worried about family photos. <b>Which line helps?</b>', want: 'by3', hint: 'The phone belongs to Lena. Which policy covers private devices?',
        near: { by2: 'This is about what the company can <b>see</b>. Lena asks what will be erased.', by1: 'This was important on the first day. Now it is the last one.' }, note: 'A <b>BYOD policy</b> has to settle this before the first phone is enrolled: what the company may erase, and what happens when someone leaves.' },
      { id: '51-hole', t: 'Researcher', q: 'A stranger found a flaw in the online shop. They want to report it, but <b>fear a lawsuit</b>. Which line do you send them?', want: 'vd3', hint: 'One of the policies is written for people outside the company.',
        near: { vd1: 'This says <b>where</b> to report. The stranger fears what comes after.', vd2: 'This says what may be tested. What does the company promise in return?', vd4: 'Good to know, but it doesn\'t answer the fear.' }, note: 'A <b>vulnerability disclosure policy</b> opens a safe door. Without it, honest finders stay silent, or publish the flaw.' },
    ],
  },
  recall: { id: '51', items: [
    ['How do you tell a standard from a policy by one sentence?', ['Both are binding. Look for a value:', '<b>Policy:</b> a goal that you can\'t measure', '<b>Standard:</b> a number, a product, or a version that you can check']],
    ['When does a CIS Benchmark become a rule for your company?', 'When the company adopts it as its <b>baseline</b>. Before that, it is good advice from outside.'],
    ['What is the difference between a runbook and an SOP?', ['Both give steps:', '<b>SOP:</b> a routine task, such as a new account', '<b>Runbook:</b> one event or alert, such as a full disk']],
    ['Why does a company need a continuity plan if it has a recovery plan?', 'Recovery brings IT back. Until then, the business still has to work. The continuity plan says how.'],
    ['Why should a company publish a vulnerability disclosure policy?', 'Finders learn where to report, what they may test, and that they will not be sued. So flaws reach the company first.'],
  ] },
};

export default {
  id: '5-1', minutes: 40,
  summary: 'Know which document answers which question, and which ones you have to obey. You settle six disputes at Birchline Books by finding the line that decides.',
  data,
  widgets: { docdesk: (el, d) => import('./fig-5-1.js').then(m => m.docdesk(el, d)) },
  sections: [
    { id: 'four', title: 'Four kinds of documents', covers: [], html: `
<p class="lede">All four are about the same laptop. Only their questions differ.</p>
${T(['', 'Policy', 'Standard', 'Procedure', 'Guideline'], [
  ['<b>Answers</b>', 'What, and why', 'How much, which one', 'How, in order', 'What is wise'],
  ['<b>Must I obey?</b>', 'Yes', 'Yes', 'Yes, if you do the task', '<b>No</b>'],
  ['<b>Approved by</b>', 'Senior management', 'IT or security management', 'The team or its lead', 'An expert or a team'],
  ['<b>Changes</b>', 'Seldom', 'With the technology', 'Often', 'Often'],
  ['<b>Typical words</b>', 'must, all, applies to', 'at least, version, days', 'Step 1, then, select', 'should, prefer, consider'],
])}
<div data-w="steps" data-d="chain"></div>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askLevel"></div>` },
    { id: 'policies', title: 'Ten policies, ten disputes', covers: [4], html: `
<p class="lede">Most policies exist because somebody once argued about exactly this. Learn the dispute, and the name follows.</p>
${T(['Policy', 'Settles', 'Example'], [
  ['<b>Information security</b>', 'The goals, the roles, and the authority behind all other documents', '"The CEO makes the IT manager responsible"'],
  ['<b>Acceptable use policy (AUP)</b>', 'What staff may and may not do with company systems. They sign it', '"No private business on company laptops"'],
  ['<b>Bring your own device (BYOD)</b>', 'Private phones and laptops at work: enrollment, support, what may be erased', '"We erase only the work area"'],
  ['<b>Clean desk</b>', 'No papers, notes, or unlocked screens left out', '"Lock the customer list away at night"'],
  ['<b>Access control</b>', 'Least privilege, who approves access, when it is reviewed and removed', '"The head of the department approves"'],
  ['<b>Data classification and retention</b>', 'Labels, handling for each label, and how long to keep the data', '"Confidential: seven years, then delete"'],
  ['<b>Data disposal</b>', 'How data and media are destroyed, and how that is proven', '"Drives leave only with a certificate of destruction"'],
  ['<b>Incident response</b>', 'What counts as an incident, who leads, who must be told', '"Priya may disconnect any system"'],
  ['<b>Vulnerability disclosure</b>', 'How outsiders report flaws, what they may test, and that they are not sued', '"Write to security@birchline.example"'],
  ['<b>Privacy</b>', 'Which personal data the company uses, why, and what rights people have', '"Birthdays are not used for marketing"'],
])}
<div data-w="pick" data-d="policies"></div>
<h3>How a finder reaches you</h3>
<p>A small text file on the website points to the disclosure policy. Its place is fixed, so people and tools find it:</p>
<pre class="code">$ curl https://birchline.example/.well-known/security.txt
Contact: mailto:security@birchline.example
Expires: 2027-12-31T23:59:00Z
Policy: https://birchline.example/disclosure</pre>
<div class="callout trap"><b>Exam trap</b> A disclosure policy is not a <b>bug bounty</b>. A bounty pays for flaws. A disclosure policy only makes it safe to report them.</div>` },
    { id: 'standards', title: 'Standards: rules you can measure', covers: [1], html: `
<p class="lede">A standard turns "secure" into something you can check. If you can\'t check it, it is not a standard.</p>
${T(['Standard', 'What it fixes', 'Example'], [
  ['<b>Baselines</b>', 'The minimum settings that every system of one type must have', '"Every server: firewall on, SMB version 1 off"'],
  ['<b>Passwords</b>', 'Length, checks, and when to change', '"At least 15 characters without MFA"'],
  ['<b>Physical security</b>', 'Locks, badges, cameras, visitors, in numbers', '"Camera pictures are kept for 30 days"'],
  ['<b>Encryption</b>', 'Allowed algorithms, key lengths, and versions, for stored data and data on the move', '"TLS 1.2 or later, AES-256 for backups"'],
  ['<b>Request for comments (RFC)</b>', 'How the protocols of the internet work, so that all products understand each other', 'RFC 9116 describes the file security.txt'],
])}
<div data-w="ask" data-d="askBase"></div>
<h3>Measure it</h3>
<p>On a Windows laptop, one command shows whether the encryption standard is met. This is Lena's laptop, shortened:</p>
<pre class="code">PS C:\\&gt; manage-bde -status C:
    Conversion Status:    Fully Encrypted
    Percentage Encrypted: 100.0%
    Encryption Method:    <b>XTS-AES 128</b>
    Protection Status:    Protection On</pre>
<h3>Passwords: old advice and new</h3>
<p>NIST SP 800-63B-4 (2025) changed the US advice. Long beats complicated, because people answer strict rules with <code>Summer2026!</code>.</p>
${T(['', 'Older rule', 'NIST now'], [
  ['<b>Length</b>', '8 characters', '15 if the password stands alone, 8 with MFA'],
  ['<b>Special characters</b>', 'Required', 'Not required'],
  ['<b>Change</b>', 'Every 60 or 90 days', 'Only after a sign of theft'],
  ['<b>Extra check</b>', 'None', 'Compare with a list of common and stolen passwords'],
])}
<ul><li><b>Not every rule agrees.</b> PCI DSS, for card payments, asks for 12 characters. A system under two rules has to meet the stricter one.</li>
<li><b>An RFC never changes</b> after it is published. A new number updates or replaces it.</li>
<li><b>Not every RFC is a standard.</b> Some only inform, or describe an experiment.</li></ul>` },
    { id: 'guidelines', title: 'Guidelines: advice from people who know', covers: [0], html: `
<p class="lede">Nobody has to invent secure settings alone. Four kinds of guidance exist, and each helps at another moment.</p>
${T(['Guidance', 'Tells you', 'Use it when', 'Example'], [
  ['<b>Benchmarks</b>', 'Secure settings for one product', 'You harden a system', 'CIS Benchmarks'],
  ['<b>Advisories</b>', 'One current threat or flaw, and what to do', 'Something happens now', 'A CISA alert, a vendor bulletin'],
  ['<b>Implementation guides</b>', 'How to put one product into service', 'You install it', 'A vendor\'s setup guide, a DISA STIG'],
  ['<b>Reference architecture</b>', 'A proven design for many systems together', 'You plan', 'The zero trust models in NIST SP 800-207'],
])}
<ul><li><b>CIS Level 1</b> is quick to apply and disturbs little. <b>Level 2</b> protects more, but can break things.</li>
<li><b>Test first.</b> Even good settings can stop an old program, so try them outside production.</li></ul>
<div data-w="ask" data-d="askBench"></div>
<div data-w="sorter" data-d="kinds"></div>` },
    { id: 'steps', title: 'Procedures and plans', covers: [2, 3], html: `
<p class="lede">A standard operating procedure (SOP) is for work you expect. A plan is for the day on which something large goes wrong.</p>
${T(['', 'SOP', 'Runbook'], [
  ['<b>Used for</b>', 'A routine task', 'One event or alert'],
  ['<b>Example</b>', 'Set up an account for a new colleague', '"Full disk on FS-01"'],
  ['<b>Goal</b>', 'The same result, whoever does it', 'A fast and correct reaction, also at night'],
  ['<b>Automated?</b>', 'Seldom', 'Often in part'],
])}
<div class="callout note"><b>Playbook</b> Usually wider than a runbook: a whole kind of incident, with roles, decisions, and messages. Vendors mix the two words, so read the description in the question. <span class="tag">beyond</span></div>
<h3>Two plans for the same bad day</h3>
${T(['', 'Business continuity', 'Disaster recovery'], [
  ['<b>Question</b>', 'How do we keep working <b>without</b> the systems?', 'How do we get the systems <b>back</b>?'],
  ['<b>Covers</b>', 'People, buildings, suppliers, and IT', 'IT systems and data'],
  ['<b>At 09:20</b>', 'Stores sell with paper receipts', 'IT starts the standby servers'],
  ['<b>At 13:00</b>', 'Staff type the paper receipts into the system', 'The database is restored and tested'],
  ['<b>Relation</b>', 'The wider plan', 'Usually a part of the continuity plan'],
])}
<div data-w="ask" data-d="askPlan"></div>` },
    { id: 'desk', title: 'Find the line that decides', covers: [0, 1, 2, 3, 4], html: `
<p class="lede">Now you work at the help desk. Six people want an answer. Ask what kind of question it is before you open a document.</p>
<div data-w="docdesk" data-d="desk"></div>` },
  ],
  traps: [
    'Guidelines are optional. Policies, standards, and procedures are not.',
    'A baseline is the minimum, not the ideal. Stricter is allowed.',
    'A CIS Benchmark is outside advice until the company adopts it.',
    'A sentence with a number or a version is a standard, even if it stands under the title "policy".',
    'Working on paper during an outage is continuity. Restoring the server is recovery.',
    'A runbook is for one event. An SOP is for a routine task.',
    'RFC can mean request for comments (internet documents) or request for change (change management). The context decides.',
    'A disclosure policy allows safe reports. A bug bounty pays for them.',
  ],
  cards: [
    ['Which question does a policy answer?', 'What must be true, and why. Senior management approves it.'],
    ['Which question does a standard answer?', 'How much, or which one. You can measure it.'],
    ['Which question does a procedure answer?', 'How a task is done, step by step.'],
    ['Which of the four documents is optional?', 'The guideline.'],
    ['What is a baseline?', 'The minimum settings that every system of one type must have.'],
    ['What is configuration drift?', 'A system no longer matches its baseline.'],
    ['What is a benchmark in security?', 'A list of agreed secure settings for one product, such as a CIS Benchmark.'],
    ['CIS Level 1 or Level 2: which one can disrupt work?', 'Level 2. It adds more protection.'],
    ['What is an advisory?', 'A notice about one current threat or flaw, and what to do about it.'],
    ['What is an implementation guide?', 'Instructions for putting one product or control into service.'],
    ['What is a reference architecture?', 'A proven design that shows how many systems fit together.'],
    ['What is an RFC?', 'A numbered document that describes how the internet works. It never changes after publication.'],
    ['Password length in NIST SP 800-63B-4?', 'At least 15 characters if it is the only factor, at least 8 with MFA.'],
    ['When does NIST want a password changed?', 'When there is a sign that it was stolen. Not on a schedule.'],
    ['What is an SOP?', 'Fixed steps for a routine task, so that everyone gets the same result.'],
    ['What is a runbook?', 'Steps for one event or alert, often partly automated.'],
    ['What does a business continuity plan do?', 'It keeps the business working during a disruption, if needed by hand.'],
    ['What does a disaster recovery plan do?', 'It brings IT systems and data back.'],
    ['What does an acceptable use policy cover?', 'What users may and may not do with company systems. Users sign it.'],
    ['What must a BYOD policy settle?', 'Enrollment, support, what the company may see and erase, and what happens when someone leaves.'],
    ['What does a clean desk policy ask for?', 'No papers, notes, or unlocked screens left out.'],
    ['What does a data disposal policy cover?', 'How data and media are destroyed, and the proof of it.'],
    ['What does a vulnerability disclosure policy promise?', 'A place to report, rules for testing, and no legal action against people who follow them.'],
    ['Which policy stands above all other security documents?', 'The information security policy. It gives the others their authority.'],
  ],
  quiz: [
    { q: 'A document says: "All servers must run TLS 1.2 or later. Certificates must use RSA keys of at least 2048 bits." Which kind of document is this most likely?', o: ['A policy', 'A standard', 'A guideline', 'A procedure'], a: 1, why: 'It is binding and can be measured: versions and key lengths. A policy would name only the goal.' },
    { q: 'During an outage of the ordering system, nurses in a clinic write orders on prepared paper forms. Which document told them to do this?', o: ['Disaster recovery plan', 'Acceptable use policy', 'Incident response policy', 'Business continuity plan'], a: 3, why: 'The clinic keeps working without the system. The disaster recovery plan describes how the system comes back.' },
    { q: 'A company allows staff to read email on their own phones. After a phone was lost, IT erased all of it, and the owner complained. Which document should have prevented the dispute?', o: ['BYOD policy', 'Clean desk policy', 'Data retention policy', 'Password standard'], a: 0, why: 'A BYOD policy says in advance what the company may erase on a private device. Retention is about how long data is kept.' },
    { q: 'An administrator hardens 30 new web servers and wants settings that experts have agreed on for this product. Which of the following fits BEST?', o: ['A security advisory', 'A reference architecture', 'A benchmark', 'An acceptable use policy'], a: 2, why: 'A benchmark lists secure settings for one product. A reference architecture shows how many systems fit together.' },
    { q: 'A technician checks a laptop against the company standard: XTS-AES 256, protection on. What should the technician report?', x: 'Conversion Status:    Fully Encrypted\nPercentage Encrypted: 100.0%\nEncryption Method:    XTS-AES 128\nProtection Status:    Protection On', o: ['The laptop is not encrypted', 'The protection is suspended', 'The laptop meets the standard', 'The key length is below the standard'], a: 3, why: 'The disk is fully encrypted and protected, but with 128 bits and not 256. The method line decides.' },
    { q: 'At night, an alert says that a mail queue is stuck. The person on duty has never seen this. Which document helps MOST at this moment?', o: ['The runbook for this alert', 'The information security policy', 'The email encryption standard', 'The guideline for writing emails'], a: 0, why: 'A runbook gives the steps for one event. Policies and standards say what should be true, not what to do now.' },
    { q: 'A security researcher publishes a flaw in an online shop. The researcher says that nobody at the shop could be reached and that there were no rules for reporting. What should the shop introduce FIRST?', o: ['A clean desk policy', 'A vulnerability disclosure policy', 'An acceptable use policy', 'A data classification policy'], a: 1, why: 'It says where to report, what may be tested, and that honest finders are safe. An AUP is for the company\'s own staff.' },
    { q: 'Which statement about the text below is correct?', x: 'Employees should consider a privacy\nfilter when they work on a train.\nWhere possible, use a mobile hotspot.', o: ['It is a procedure, because it covers a task', 'It is a standard, because it names a device', 'It is a guideline, so ignoring it breaks no rule', 'It is a policy, so every employee must sign it'], a: 2, why: '"Should consider" and "where possible" leave the choice to the reader. That is advice.' },
    { q: 'A server is checked against the baseline. It has all required settings, and three stricter ones that the owner added. What is the correct result?', o: ['It complies, because a baseline is the minimum', 'It has drifted, because it differs from the baseline', 'It fails, because only identical systems comply', 'It complies, because baselines are optional'], a: 0, why: 'More protection than the minimum is allowed. Drift that matters is a setting that falls below the baseline.' },
    { q: 'After an office move, 40 old hard drives with customer data are left. The auditor asks how the company proves that the data is gone. Which policy should cover this?', o: ['Clean desk', 'Access control', 'Privacy', 'Data disposal'], a: 3, why: 'Data disposal describes how media are destroyed and which proof is kept. Privacy says why the data was used at all.' },
    { q: 'A company still makes users change passwords every 60 days and asks for special characters. Which change follows the current NIST guidance?', o: ['Change them every 30 days instead', 'Longer passwords, changed only after a sign of theft', 'Shorter passwords with more special characters', 'Keep the rules, but add a security question'], a: 1, why: 'NIST SP 800-63B-4 asks for length and a check against stolen passwords. It drops scheduled changes, character rules, and security questions.' },
    { q: 'Which two documents are binding for the people they apply to?', o: ['A vendor advisory', 'An access control policy', 'A CIS Benchmark that was never adopted', 'A password standard', 'A guideline for travel'], a: [1, 3], why: 'Policies and standards of the company must be followed. Advisories, benchmarks, and guidelines are advice until the company adopts them.' },
    { q: 'A company wants to build a zero trust network and looks for a proven overall design with all components and their connections. What should it look for?', o: ['A security advisory', 'A configuration baseline', 'A reference architecture', 'A standard operating procedure'], a: 2, why: 'A reference architecture shows how the parts fit together. A baseline covers the settings of one type of system.' },
    { q: 'Two engineers disagree about how a protocol must react to a bad request. Where do they find the answer that applies to all vendors?', o: ['In the RFC of the protocol', 'In the runbook of the network team', 'In the acceptable use policy', 'In the advisory of one vendor'], a: 0, why: 'RFCs describe how internet protocols work. A runbook or advisory covers one company or one product.' },
    { q: 'A helper resets accounts in a different way than the colleagues, and some resets fail. Which document would BEST give everybody the same result?', o: ['An information security policy', 'A password guideline', 'A business continuity plan', 'A standard operating procedure'], a: 3, why: 'An SOP fixes the steps of a routine task. A guideline would leave each person the choice.' },
    { q: 'Which document should say who may order a system to be taken offline during an attack, and who has to be informed?', o: ['The data retention policy', 'The incident response policy', 'The encryption standard', 'The implementation guide of the firewall'], a: 1, why: 'The incident response policy defines roles and authority before anything happens. An implementation guide explains setup.' },
  ],
};
