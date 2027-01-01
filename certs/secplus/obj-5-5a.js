// Lesson 5.5a: audits and assessments. The calendar of a SOC 2 report is in fig-5-5a.js.
const C = { gap: '#d4890b', fix: '#5b6475', one: '#8e4ec6', two: '#0e9f8e', rep: '#3451d1' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A school district wants to buy all its books from Birchline. First it wants proof that its student data is safe. Marcus answers: "We checked ourselves, and everything is fine." Why is that not enough?',
    idea: 'A check is worth as much as its <b>checker</b>, its <b>yardstick</b>, and its <b>evidence</b>. So ask first who has to believe the result. Then choose the audit.',
    points: ['<b>Who checks?</b> The team itself, a colleague, or an outsider', '<b>Against what?</b> Own rules, a standard, a law, or other companies', '<b>With what proof?</b> A claim, an answer, or a record'],
    know: ['Choose between a gap analysis, a self-assessment, an internal audit, and an external audit', 'Test a claim with a sample of records', 'Say what an audit charter is for, and who approves it', 'Tell SOC 2 Type 1 from Type 2, and ISO 27001 from both', 'Sort frameworks by industry, region, and international use'],
  },
  askSelf: {
    q: 'Birchline\'s IT team rates its own access controls: "very good". The team is honest and skilled. Why does an outsider still not rely on it?',
    o: [
      ['Because the team does not know its own systems', false, 'It knows them better than anybody else. That is why self-assessments are quick. What else could be the matter?'],
      ['Because a self-assessment is forbidden by most standards', false, 'It is allowed and useful, for example before an audit. But who gains from a good result here?'],
      ['Because people overlook their own mistakes, and want to look good', true, 'Nobody has to lie for this. The team repeats the same wrong thinking when it checks its own work. Independence removes that.'],
      ['Because only a regulator may check access controls', false, 'Many others may check them. What does an outside firm have that the team can\'t have?'],
    ],
  },
  askGap: {
    q: 'Marcus wants to know what Birchline still lacks before it pays for a certification audit. Why is a <b>gap analysis</b> better here than <b>benchmarking</b>?',
    o: [
      ['It compares with the target, and the target is what Birchline must reach', true, 'Other shops may be worse than the standard asks. To be better than them would then still not be enough to pass.'],
      ['It is done by a government body', false, 'Anybody can do a gap analysis, also the company itself. What does each of the two compare with?'],
      ['It ends with a certificate', false, 'It ends with a list of what is missing. The certificate comes later, from somebody else.'],
      ['It needs no information about the company', false, 'Both need to know the current state. What do they hold it against?'],
    ],
  },
  askCharter: {
    q: 'The internal auditor wants to look at the IT manager\'s admin accounts. The manager says: "Not without my approval." What settles this?',
    o: [
      ['The password policy', false, 'It says what passwords must look like. Which document gives the auditor the right to ask?'],
      ['The questionnaire of last year', false, 'That is a way to gather data. Here the question is who may demand access at all.'],
      ['The audit charter, because the board approved it', true, 'The charter gives internal audit its access and its reporting line. If the audited manager could say no, nobody would ever find a problem there.'],
      ['The IT manager, who is responsible for the accounts', false, 'Then the person being checked would decide about the check. Who stands above both?'],
    ],
  },
  askType: {
    q: 'A supplier shows a clean SOC 2 <b>Type 1</b> report, dated June 30. The breach happened in September, through accounts that nobody reviewed. How can both be true?',
    o: [
      ['The auditor must have been paid to look away', false, 'There is a simpler reason. What does a Type 1 look at, and when?'],
      ['A Type 1 shows only that the control was well designed on that one day', true, 'The review existed on paper in June. Whether it took place every month is a question for a <b>Type 2</b>, which covers a period.'],
      ['A SOC 2 report does not cover access to accounts', false, 'Access is a large part of the security criteria. Look at the type and the date.'],
      ['A Type 1 is meant for financial reports only', false, 'You are thinking of SOC <b>1</b>. The <b>type</b> says something else. What?'],
    ],
  },
  example: {
    title: 'Testing the claim "all laptops are encrypted"', q: 'At another company, a manager signs this claim. An auditor has two days to test it. This case is made up.',
    rows: [
      ['The signed claim. In audits it is called an <b>assertion</b>.', 'It tells me what should be true. It is not evidence, however sure the manager is.', 'Turn it into a test: <b>which record</b> would prove it wrong?'],
      ['In an interview, the help desk says that every new laptop is encrypted.', ['That covers new laptops.', 'What about old ones?', 'And are they still encrypted now?'], 'Note it, but do not stop here.'],
      ['The IT team offers a list of 20 laptops to look at.', 'Whoever is checked must not choose. They may pick the 20 good ones, even without bad intent.', 'Take the full list of 300, and draw <b>25 at random</b>.'],
      ['23 are encrypted. Two old ones in a store room are not.', 'The claim said "all", so one exception is enough to break it. That is 8% of the sample.', 'Report it, with the two serial numbers. Then ask <b>why</b> old laptops are missed.'],
    ],
    end: 'take the claim, find the record that could prove it wrong, choose the sample yourself, and count the exceptions.',
  },
  sample: {
    id: '55a-sample', title: 'Check a sample of new accounts', q: 'Birchline claims: "Every new account is approved by a <b>manager</b>, in writing, <b>before</b> it is created." Which records break this claim?',
    cols: ['Account', 'Approved', 'Created'], rows: [
      { c: ['t.novak2', 'Mar 3, 09:10, Ada Brooks', 'Mar 3, 11:42'], hit: false, why: 'Same day, but the approval came first. That is all the claim asks.' },
      { c: ['temp-wh04', 'Mar 11, 08:00, Sam Keller', 'Mar 9, 16:25'], hit: true, why: 'Created two days too early. The approval was added afterwards.' },
      { c: ['j.adler', 'Apr 2, 10:15, Theo Novak', 'Apr 5, 08:30'], hit: false, why: 'Three days between them is slow, but it is the right order.' },
      { c: ['shop-test', 'No record', 'Apr 19, 14:03'], hit: true, why: 'Perhaps somebody said yes in the hallway. Without a record, the auditor counts it as missing.' },
      { c: ['r.osei', 'May 6, 13:20, Grace Lin', 'May 6, 13:55'], hit: false, why: 'A manager approved, 35 minutes before.' },
      { c: ['o.reyes-adm', 'May 20, 09:00, Omar Reyes', 'May 20, 09:04'], hit: true, why: 'Omar approved an admin account for himself. That is not a manager, and nobody else looked at it.' },
      { c: ['l.ortiz2', 'Jun 1, 15:45, Ada Brooks', 'Jun 2, 07:50'], hit: false, why: 'Approved on the day before.' },
      { c: ['k.brandt', 'Jun 14, 11:30, Marcus Bell', 'Jun 15, 09:12'], hit: false, why: 'A manager approved, one day before.' },
    ],
    ok: 'Three exceptions in 8 records, about 38%. The claim is false. For all 40 accounts, say "many" and not "38%", because a small sample can mislead.',
    end: 'All names and dates are made up. Compare who, whether, and when.',
  },
  time: {
    title: 'Birchline\'s way to a SOC 2 report, in 2027', months: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
    rows: [
      ['Gap analysis', 'March: nobody reviews access rights', 0, 0, C.gap],
      ['Close the gaps', 'April and May: start a monthly review', 1, 2, C.fix],
      ['Type 1', 'June 30, one day: the review is well designed', 3, 3, C.one, 'June 30'],
      ['Type 2', 'July to December: the reviews really took place', 4, 9, C.two],
      ['Report', 'January: the auditor writes the opinion', 10, 10, C.rep],
    ],
    end: 'The school district asks for the Type 2. A good plan on one day in June says nothing about October.',
  },
  hand: {
    title: 'How a SOC 2 report is used', intro: 'The school district never visits Birchline. It trusts the report, because the firm that wrote it has nothing to gain.',
    lanes: ['Birchline', 'Audit firm', 'School district'], scen: [{ name: 'SOC 2', steps: [
      { a: 2, b: 0, l: 'Prove that our data is safe', t: 'The customer asks for a report. This is why most companies start a SOC 2 at all.' },
      { a: 0, b: 1, l: 'Claim', t: 'In a signed <b>assertion</b>, management states which controls it has, and that they work.' },
      { a: 1, b: 0, l: 'Request for a sample', t: 'The auditor chooses which records to see, for example 25 access reviews and changes.' },
      { a: 0, b: 1, l: 'Records', t: 'Birchline sends the tickets, lists, and screenshots. A missing record counts as an exception.' },
      { a: 1, b: 0, l: 'Report with an opinion', t: 'The auditor says whether the assertion holds. This signed opinion is an <b>attestation</b>.' },
      { a: 0, b: 2, l: 'Report', t: 'The report names details of the systems, so it goes only to customers who sign an NDA.' },
    ] }],
  },
  sort: {
    title: 'Where does it come from?', buckets: ['Industry', 'International', 'Region'], items: [
      ['PCI DSS', 'Industry', 'It is for everybody who handles payment cards.'],
      ['HITRUST', 'Industry', 'It comes from health care.'],
      ['NERC CIP', 'Industry', 'It is for the power grid.'],
      ['ISO/IEC 27001', 'International', 'ISO standards are used in every country.'],
      ['ISO 22301', 'International', 'An ISO standard, about business continuity.'],
      ['GDPR', 'Region', 'It protects people in the European Union.'],
      ['Essential Eight', 'Region', 'It comes from the Australian government.'],
      ['Cyber Essentials', 'Region', 'It is a program of the United Kingdom.'],
    ],
  },
  plan: {
    title: 'Plan the right check', end: 'Read the need twice: it says who has to believe the result, and what it is compared with.',
    fields: [
      { k: 'kind', t: 'Kind of check', o: [['gap', 'Gap analysis'], ['self', 'Self-assessment'], ['int', 'Internal audit'], ['bench', 'Benchmarking'], ['reg', 'Regulatory examination'], ['third', 'Independent third-party audit']] },
      { k: 'who', t: 'Who does it', o: [['team', 'The team itself'], ['ia', 'Internal audit'], ['firm', 'Outside audit firm'], ['gov', 'Government authority']] },
      { k: 'yard', t: 'Compared with', o: [['own', 'Own policies'], ['std', 'A published standard'], ['law', 'A law'], ['peer', 'Similar companies']] },
      { k: 'data', t: 'Main evidence', o: [['sur', 'Questionnaire'], ['smp', 'Sample of records'], ['ass', 'Only a signed claim']] },
    ],
    tasks: [
      { id: '55a-school', t: 'Customer', q: 'The school district wants proof that Birchline\'s controls worked <b>for six months</b>. It will not trust Birchline\'s own word.',
        want: { kind: 'third', who: 'firm', yard: 'std', data: 'smp' },
        why: { kind: 'The customer does not trust the company\'s own word. Who has no interest in a good result?', who: 'The district needs somebody outside. An authority does not work for a company that wants a report.', yard: 'The district must be able to read the result without knowing Birchline\'s own rules.', data: 'Six months of real work leave traces. A claim or an answer does not prove them.' },
        note: 'This is a SOC 2 Type 2: an outside firm, public criteria, and records from the whole period.' },
      { id: '55a-before', t: 'Before', q: 'Next year Birchline wants an ISO 27001 certificate. Marcus asks: <b>"What are we still missing?"</b> The IT team looks through its own records.',
        want: { kind: 'gap', who: 'team', yard: 'std', data: 'smp' },
        why: { kind: 'Marcus asks for the distance between today and a target. Which check has exactly this result?', who: 'The text says who looks.', yard: 'What does ISO 27001 belong to?', data: 'The text says what the team looks through.' },
        note: 'A gap analysis compares today with a target. The team may do it alone, because nobody outside has to believe it yet.' },
      { id: '55a-board', t: 'Board', q: 'The audit committee asks: do our people <b>follow our own access policy</b>? It wants an employee to check it who does not report to the IT manager.',
        want: { kind: 'int', who: 'ia', yard: 'own', data: 'smp' },
        why: { kind: 'An employee checks, but independent of the team. A self-assessment lacks one of these two.', who: 'Which group works for the company, and reports to the audit committee?', yard: 'Whose rules does the committee ask about?', data: 'The committee asks what people <b>do</b>. What shows this better than what they say?' },
        note: 'Internal audit belongs to the company, and still stays independent: it reports to the board, not to IT.' },
      { id: '55a-peers', t: 'Budget', q: 'Theo asks: <b>"Do we spend more on security than other bookshops of our size?"</b> A trade group sends the same 20 questions to all its members. Theo\'s team answers.',
        want: { kind: 'bench', who: 'team', yard: 'peer', data: 'sur' },
        why: { kind: 'Theo does not ask whether a rule is met. What is the comparison with?', who: 'Who fills in the answers?', yard: 'Look at the bold question. Who are the others?', data: '20 questions, the same for everybody. What is that?' },
        note: 'Benchmarking compares with others. It shows where you stand, but not whether that is good enough.' },
      { id: '55a-gov', t: 'Authority', q: 'After complaints about customer data, a <b>state authority</b> announces a visit. It wants to see how Birchline handled 30 requests for deletion that the law requires.',
        want: { kind: 'reg', who: 'gov', yard: 'law', data: 'smp' },
        why: { kind: 'Birchline did not order this, and can\'t refuse it. Which kind is that?', who: 'The text names who comes.', yard: 'What requires the deletions?', data: '30 requests out of all of them. How is that called?' },
        note: 'A regulatory examination comes from outside, by law. It can end with a fine.' },
      { id: '55a-desk', t: 'Quick look', q: 'By Friday, Grace wants a rough picture: do the <b>three stores keep to the clean desk policy</b>? Each store rates itself on ten points.',
        want: { kind: 'self', who: 'team', yard: 'own', data: 'sur' },
        why: { kind: 'Each store rates itself. Which name says just that?', who: 'Who gives the rating?', yard: 'Whose policy is it?', data: 'Ten points to answer, without a look at records.' },
        note: 'It is quick and cheap, and people are too kind to themselves. So use it to find where to look closer.' },
    ],
  },
  recall: { id: '55a', items: [
    ['Audit and assessment: what is the difference?', ['An <b>audit</b> checks against a fixed yardstick, by somebody independent.', 'An <b>assessment</b> asks how good something is and what to improve. Anybody can do it.']],
    ['Why does the auditor choose the sample, and not the team?', 'The team would choose records that look good, perhaps without noticing. Then the sample says nothing about the rest.'],
    ['How can an internal audit be independent, although the auditor works for the company?', 'By its reporting line. It reports to the board or the audit committee, not to the manager it checks. The audit charter fixes this.'],
    ['Why does a customer prefer a SOC 2 Type 2 to a Type 1?', ['Type 1 shows a good design on one day.', 'Type 2 shows that the controls worked over months.']],
    ['Gap analysis or benchmarking: how do you decide?', ['Ask what you compare with:', 'A <b>target</b>, such as a standard: gap analysis', '<b>Others</b>, such as similar companies: benchmarking']],
  ] },
};

export default {
  id: '5-5a', minutes: 40,
  summary: 'Choose who checks, against what, and with which proof. You test a claim with a sample and plan six checks for one company.',
  data,
  widgets: { soctime: (el, d) => import('./fig-5-5a.js').then(m => m.soctime(el, d)) },
  sections: [
    { id: 'kinds', title: 'Audits and assessments', covers: [2], html: `
<p class="lede">Two words are often mixed up. The difference is the yardstick.</p>
${T(['', 'Audit', 'Assessment'], [
  ['<b>Question</b>', 'Is the rule met, yes or no?', 'How good is it, and what should we improve?'],
  ['<b>Yardstick</b>', 'Fixed: a standard, a law, a policy', 'Open: judgment and good practice'],
  ['<b>Who</b>', 'Somebody independent', 'Anybody, also the team itself'],
  ['<b>Result</b>', 'An opinion or a certificate', 'Advice'],
])}
<h3>The engagement types</h3>
<p>An <b>engagement</b> is one agreed piece of audit work. The third column tells you how far to trust the result.</p>
${T(['Type', 'Question it answers', 'Who does it'], [
  ['<b>Gap analysis</b>', 'What is missing between today and the target?', 'Anybody. Often before a certification'],
  ['<b>Benchmarking</b>', 'How do we compare with others, or with best practice?', 'Anybody who has comparable numbers'],
  ['<b>Internal: self-assessment</b>', 'How do we rate ourselves?', 'The team itself. Quick, but biased'],
  ['<b>Internal: compliance</b>', 'Do we follow our rules and the law?', 'Internal audit or a compliance team'],
  ['<b>Internal: audit committee</b>', 'Who oversees the audits, and hears bad news?', 'Some members of the board, independent of management'],
  ['<b>External: assessment</b>', 'How strong are we, and what should we improve?', 'A consultant'],
  ['<b>External: examination</b>', 'Do we formally meet the criteria?', 'A bank examiner, or a CPA firm'],
  ['<b>External: regulatory</b>', 'Do we obey this law?', 'An authority. You can\'t refuse'],
  ['<b>External: independent third-party audit</b>', 'Can our customers trust this?', 'A firm with no interest in the result'],
])}
<div data-w="ask" data-d="askSelf"></div>
<div data-w="ask" data-d="askGap"></div>
<div class="callout note"><b>Three parties</b> First party: you check yourself. Second party: your customer checks you. <b>Third party:</b> somebody independent checks you. <span class="tag">beyond</span></div>` },
    { id: 'scope', title: 'Scope: what, how often, and by what right', covers: [1], html: `
<p class="lede">An auditor asks unpleasant questions. So the right to ask them must be settled before.</p>
${T(['', 'Audit charter', 'Audit plan'], [
  ['<b>Says</b>', 'Purpose, authority, and reporting line of internal audit', 'Systems, dates, and people of <b>one</b> audit'],
  ['<b>Approved by</b>', 'The <b>board</b>', 'The head of internal audit, for that audit'],
  ['<b>Lasts</b>', 'For years, with regular reviews', 'Until this audit ends'],
])}
<div data-w="ask" data-d="askCharter"></div>
<h3>Frequency</h3>
<p>Two things decide how often: a rule that names a period, and the risk.</p>
${T(['Example', 'How often'], [
  ['<b>PCI DSS:</b> penetration test', 'At least once a year, and after a significant change'],
  ['<b>PCI DSS:</b> vulnerability scan', 'At least every three months'],
  ['<b>ISO/IEC 27001:</b> certificate', 'Valid for three years, with a smaller audit each year'],
  ['<b>By risk:</b> your own systems', 'The shop more often than an old archive'],
])}
<div class="callout trap"><b>Exam trap</b> "Once a year" is not the whole answer. A <b>large change</b>, such as a new payment system, calls for a new check at once.</div>` },
    { id: 'data', title: 'Gather evidence', covers: [0], html: `
<p class="lede">People tell you how it should be. Records show how it was.</p>
${T(['Way', 'Strong at', 'Weak at'], [
  ['<b>Questionnaires, surveys</b>', 'Many people, quick and cheap', 'People rate themselves, and nobody checks'],
  ['<b>Interviews</b>', 'How the work is really done, and why', 'One person\'s view. Confirm it with records'],
  ['<b>Assertion</b>', 'States clearly what management claims', 'It is only a claim, until somebody tests it'],
  ['<b>Sampling</b>', 'Real records, without reading all of them', 'The sample can mislead, if it is small or badly chosen'],
])}
<ul><li><b>Assertion:</b> management makes a claim.</li>
<li><b>Evidence:</b> records support the claim, or break it.</li>
<li><b>Attestation:</b> an independent person signs an opinion about the claim. Outside of audits, a manager\'s signed statement has this name too (5.4).</li></ul>
<div data-w="worked" data-d="example"></div>
<h3>Now test a claim yourself</h3>
<div data-w="triage" data-d="sample"></div>
<details class="deep"><summary>Four ways to choose a sample <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Random:</b> each record has the same chance.</li>
<li><b>Systematic:</b> every 20th record.</li>
<li><b>Stratified:</b> some from each group, such as each store.</li>
<li><b>Judgmental:</b> the auditor picks what looks risky. It finds problems, but says nothing about the rest.</li></ul></div></details>` },
    { id: 'test', title: 'Functional and behavioral testing', covers: [4], html: `
<p class="lede">An auditor can also try a control instead of reading about it.</p>
${T(['', 'Functional testing', 'Behavioral testing'], [
  ['<b>Question</b>', 'Does it do what it should?', 'How does it, or a person, act in a real situation?'],
  ['<b>Method</b>', 'Put something in, and compare with the expected result', 'Create a situation, and watch over time'],
  ['<b>A system</b>', 'Sign in without MFA. It has to refuse', 'Does EDR notice a normal tool that is used in a strange way?'],
  ['<b>People</b>', 'Can the help desk lock an account within ten minutes?', 'Does the staff report a test email, or stay silent?'],
])}
<div class="callout note"><b>No official definition</b> CompTIA lists both terms without explaining them. This table gives the common meaning.</div>` },
    { id: 'frames', title: 'Frameworks and standards', covers: [3], html: `
<p class="lede">A shared yardstick saves work. One report then answers a hundred customers.</p>
${T(['Kind', 'Names', 'Pick it when'], [
  ['<b>Industry-based</b>', '<b>PCI DSS</b> (payment cards), <b>HITRUST</b> (health care), <b>NERC CIP</b> (power grid), <b>SOC 2</b> (service companies)', 'Your line of business or your customers ask for it'],
  ['<b>International</b>', 'From ISO and its partner IEC: <b>ISO/IEC 27001</b> (security), <b>27701</b> (privacy), <b data-noacr>ISO 22301</b> (business continuity), <b data-noacr>ISO 31000</b> (risk), <b>IEC 62443</b> (industrial systems)', 'You have customers in many countries'],
  ['<b>Region-specific</b>', '<b>US:</b> FedRAMP (cloud services), CMMC (defense suppliers)<br><b>EU:</b> GDPR (privacy), NIS2 (essential services), DORA (finance)<br><b>UK:</b> Cyber Essentials (basics). <b>Australia:</b> Essential Eight (basics)', 'A law or an authority there asks for it'],
])}
<div data-w="sorter" data-d="sort"></div>
<h3>Three that you will meet most often</h3>
${T(['', 'ISO/IEC 27001', 'SOC 2', 'NIST CSF 2.0'], [
  ['<b>What it is</b>', 'Requirements for managing security', 'A report about a service company', 'A voluntary framework'],
  ['<b>Proof</b>', 'A certificate, for three years', 'An opinion by a CPA firm', 'None. You use it yourself'],
  ['<b>Content</b>', '93 controls in four themes: organizational, people, physical, technological', 'Five criteria: security (always), availability, processing integrity, confidentiality, privacy', 'Six functions: Govern, Identify, Protect, Detect, Respond, Recover'],
  ['<b>Remember</b>', '<b>27002</b> explains the controls. Nobody can be certified against it', 'Shared under NDA. <b data-noacr>SOC 3</b> is the short public version', '<b>Govern</b> is new in 2.0. It is from the US, and used worldwide'],
])}
<h3>SOC 2: Type 1 or Type 2?</h3>
<div data-w="soctime" data-d="time"></div>
<div data-w="ask" data-d="askType"></div>
<div data-w="ladder" data-d="hand"></div>
<div class="callout trap"><b>Exam trap</b> SOC 1 and SOC 2 differ in the <b>subject</b>: financial reporting or security. Type 1 and Type 2 differ in the <b>time</b>: one day or a period.</div>
<details class="deep"><summary data-noacr>CIS Controls and FedRAMP <span class="tag" style="flex:none">beyond</span></summary><div><ul class="dense">
<li><b>CIS Controls v8.1:</b> 18 controls with 153 steps, called safeguards. A small company starts with the 56 of Implementation Group 1.</li>
<li><b>FedRAMP:</b> a cloud service is checked once, and many US agencies reuse the result.</li>
<li><b>New in 2026:</b> its levels Low, Moderate, and High became Class B, C, and D. Older books show the old names.</li></ul></div></details>` },
    { id: 'plan', title: 'Plan the right check', covers: [0, 2, 3], html: `
<p class="lede">Six people at Birchline need an answer. Each time, find out who must believe it.</p>
<div data-w="form" data-d="plan"></div>` },
  ],
  traps: [
    'A gap analysis compares with a target. Benchmarking compares with others.',
    'An assertion is a claim by management. It is not evidence.',
    'The board approves the audit charter, not the IT manager.',
    'The auditor chooses the sample. If the team chooses it, the result is worth nothing.',
    'SOC 2 Type 2 is not for bigger companies. It covers a period, and Type 1 covers one day.',
    'ISO 27001 ends with a certificate. SOC 2 ends with a report and an opinion.',
    'Compliant does not mean secure. It means that a minimum was met when somebody looked.',
    'An internal audit can be independent, if it reports to the board or the audit committee.',
  ],
  cards: [
    ['What does a gap analysis compare?', 'The current state with a target, such as a standard.'],
    ['What does benchmarking compare?', 'You with other companies, or with best practice.'],
    ['What is an audit charter?', 'The document that gives internal audit its purpose, authority, and reporting line.'],
    ['Who approves the audit charter?', 'The board.'],
    ['What is an assertion?', 'A claim by management that an auditor then tests.'],
    ['What is an attestation?', 'A signed opinion by an independent person about a claim.'],
    ['Why do auditors use sampling?', 'To judge a large set of records without reading all of them.'],
    ['Who chooses the sample?', 'The auditor, never the team that is checked.'],
    ['What is the weak point of a questionnaire?', 'People rate themselves, and nobody checks the answers.'],
    ['What is the weak point of an interview?', 'It gives one person\'s view. Confirm it with records.'],
    ['What is an audit committee?', 'Members of the board who oversee audits, independent of management.'],
    ['What is the weak point of a self-assessment?', 'It is biased, because the team rates its own work.'],
    ['Which external engagement can a company not refuse?', 'A regulatory one, because the law orders it.'],
    ['What makes an independent third-party audit believable?', 'The auditor has no interest in the result.'],
    ['What does a SOC 2 Type 1 report show?', 'That the controls were well designed on one day.'],
    ['What does a SOC 2 Type 2 report show?', 'That the controls worked over a period, usually 3 to 12 months.'],
    ['What is SOC 1 about?', 'Controls that affect the financial reports of customers.'],
    ['Can a company be certified against ISO 27002?', 'No. ISO/IEC 27001 is the one with certificates. 27002 explains the controls.'],
    ['Name the six functions of NIST CSF 2.0.', 'Govern, Identify, Protect, Detect, Respond, Recover.'],
    ['Who has to follow PCI DSS?', 'Everybody who stores, processes, or transmits payment card data.'],
  ],
  quiz: [
    { q: 'A clinic plans to get certified next year. Its manager wants a list of everything that is still missing. Which of the following should come first?', o: ['A regulatory examination', 'A gap analysis', 'Benchmarking', 'A penetration test'], a: 1, why: 'A gap analysis compares the current state with the target. Benchmarking would compare the clinic with other clinics, which may be missing the same things.' },
    { q: 'An auditor asks a manager how leavers lose their access. The manager signs a statement: "All accounts are disabled within one day." What does the auditor have now?', o: ['An independent opinion', 'A certificate', 'An audit charter', 'An assertion'], a: 3, why: 'It is a claim by management, which must still be tested. An independent opinion can follow only after the test.' },
    { q: 'A customer wants to see that the security controls of a hosting company worked during the whole last year. Which document fits best?', o: ['SOC 2 Type 2', 'SOC 2 Type 1', 'SOC 1 Type 2', 'SOC 3'], a: 0, why: 'Type 2 covers a period and tests whether controls worked. A SOC 1 covers a period too, but its subject is financial reporting.' },
    { q: 'An auditor asks for 25 of 600 change tickets. The IT manager offers to pick them. What should the auditor do?', o: ['Accept, because the manager knows the tickets best', 'Accept, but ask for 50 tickets', 'Choose the 25 tickets from the full list', 'Replace the tickets with an interview'], a: 2, why: 'The team that is checked must not choose the sample. A larger sample does not help if the wrong person picks it.' },
    { q: 'An auditor compares this record with the policy "Approval before access." What is the finding?', x: 'user        approved    access given\na.moss      2026-05-04  2026-05-04\nb.lang      2026-05-11  2026-05-08\nc.ruiz      2026-05-12  2026-05-13\nd.weber     2026-05-20  2026-05-22', o: ['No exceptions', 'One exception: a.moss', 'Two exceptions: c.ruiz and d.weber', 'One exception: b.lang'], a: 3, why: 'b.lang got access three days before the approval. For the others, the approval is on the same day or earlier.' },
    { q: 'A company\'s internal audit team is part of IT and reports to the IT manager. It has just checked the firewall rules of the IT team. What is the main problem?', o: ['It lacks independence', 'It used no benchmark', 'Firewalls can\'t be audited', 'Only a regulator may do this'], a: 0, why: 'The people who are checked are also the bosses of the auditors. Internal audit should report to the board or the audit committee.' },
    { q: 'A department head refuses to show records to internal audit. Which document gives the auditor the right to see them?', o: ['The risk register', 'The service-level agreement', 'The audit charter', 'The acceptable use policy'], a: 2, why: 'The charter is approved by the board and gives internal audit its authority. A risk register only lists risks.' },
    { q: 'A CFO wants to know if the company\'s security budget is normal for its size and industry. What does the CFO need?', o: ['A self-assessment', 'Benchmarking', 'A gap analysis', 'An audit committee'], a: 1, why: 'The question is about other companies. A gap analysis would need a target, and there is none here.' },
    { q: 'What does this text most likely come from?', x: 'In our opinion, the controls were\nsuitably designed and operated\neffectively from July 1, 2026,\nto December 31, 2026, to meet the\ncriteria for security and availability.', o: ['An ISO 27001 certificate', 'A SOC 2 Type 1 report', 'A SOC 2 Type 2 report', 'A management assertion'], a: 2, why: 'An independent opinion, a period of months, and "operated effectively" point to Type 2. A Type 1 names one date and only the design.' },
    { q: 'An online shop begins to accept card payments and stores part of the card data. Which standard applies because of its line of business?', o: ['PCI DSS', 'ISO 22301', 'HITRUST', 'NERC CIP'], a: 0, why: 'PCI DSS is for everybody who handles payment cards. HITRUST comes from health care, and NERC CIP is for the power grid.' },
    { q: 'A software company from Texas wants one security certificate that customers in Asia, Europe, and South America know. Which of the following fits best?', o: ['Cyber Essentials', 'NIST CSF', 'ISO/IEC 27002', 'ISO/IEC 27001'], a: 3, why: 'ISO/IEC 27001 is international and ends with a certificate. 27002 only explains the controls, and NIST CSF has no certificate.' },
    { q: 'A company passed its yearly PCI DSS penetration test in March. In June it replaces its whole payment system. What should it do?', o: ['Test again after the change', 'Wait until March', 'Ask the vendor for an assertion', 'Change the audit charter'], a: 0, why: 'A significant change needs a new test, whatever the calendar says. The test in March looked at a system that is gone.' },
    { q: 'Which two are signs that an audit result can be trusted by an outside customer?', o: ['The team rated its own work', 'The auditor chose the sample', 'The IT manager wrote the opinion', 'The auditor has no stake in the company', 'The answers came from a survey'], a: [1, 3], why: 'Independence and a sample that the auditor chose make the result reliable. Self-ratings and surveys show only what people say.' },
    { q: 'In a survey, all 40 managers answer that they review access rights every quarter. What should the auditor do next?', o: ['Close the topic, because all 40 agree', 'Send the survey a second time', 'Look at the records of some reviews', 'Report that the control works'], a: 2, why: 'A survey shows what people say about themselves. Records of the reviews show whether they took place.' },
  ],
};
