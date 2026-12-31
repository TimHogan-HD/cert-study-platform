// Lesson 5.2a: from a worry to a line in the risk register. The register desk is in fig-5-2a.js. The company and its scale are made up.
const C = { find: '#3451d1', rate: '#8e4ec6', own: '#d4890b', reg: '#5b6475', treat: '#0e9f8e', again: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const L = ['Less than once in 10 years', 'Once in 4 to 10 years', 'Once in 1 to 3 years', '2 to 11 times a year', 'Every month or more'];
const I = ['Under $5,000', '$5,000 to $25,000', '$25,000 to $100,000', '$100,000 to $500,000', 'Over $500,000'];

const data = {
  start: {
    problem: 'The team meets to talk about security. Priya fears ransomware, Sam an old PC, Lena a flood in a store. After an hour, everybody is worried and nothing is decided. What was missing?',
    idea: 'A worry becomes manageable once it is <b>one line in a list</b>: what could happen, how bad it is, who owns it, and what we decided.',
    points: ['<b>Write it as a sentence:</b> weakness, threat, effect', '<b>Score it,</b> with the controls you really have', '<b>Give it an owner,</b> who chooses one of four treatments'],
    know: ['Turn a weakness into a complete risk sentence', 'Score a risk before and after its controls', 'Name the person who owns a risk, and say why it is seldom IT', 'Choose between transfer, accept, avoid, and mitigate', 'Keep a risk register alive with reviews'],
  },
  loop: {
    title: 'The way of a risk, from worry to review', rows: [
      ['1 Identify', 'What do we have, and what could happen to it?', 'List the assets. Give each one an owner. Write the risk as a sentence.', C.find],
      ['2 Assess', 'How bad is it?', 'Score likelihood and impact, and put the risk into a category.', C.rate],
      ['3 Analyze', 'Who owns it, and what protects us already?', 'Name one owner. Then score again, with the controls that work today.', C.own],
      ['4 Register', 'Where is it written down?', 'One line in the risk register, so that nobody forgets it.', C.reg],
      ['5 Treat', 'What do we do about it?', 'The owner chooses: transfer, accept, avoid, or mitigate.', C.treat],
      ['6 Review', 'Is it still true?', 'Look again on a schedule, and whenever something changes. Then the circle starts over.', C.again],
    ],
    end: 'Companies cut these steps differently. NIST, for example, counts the analysis as a part of the assessment.',
  },
  parts: {
    title: 'Asset, threat, vulnerability, or risk?', buckets: ['Asset', 'Threat', 'Vulnerability', 'Risk'], items: [
      ['The customer database', 'Asset', 'It has value, and we would miss it.'],
      ['A web server without the latest patch', 'Vulnerability', 'It is a weakness. Nothing has to happen yet.'],
      ['A gang that sells stolen customer data', 'Threat', 'Someone who could do harm.'],
      ['A thief could use the missing patch to steal customer data, and we would be fined', 'Risk', 'Weakness, threat, and effect together.'],
      ['A storm', 'Threat', 'A threat does not have to be a person.'],
      ['A door that does not lock', 'Vulnerability', 'A weakness in a building.'],
      ['The knowledge of an experienced employee', 'Asset', 'People and knowledge count as assets too.'],
    ],
  },
  askOwner: {
    q: 'The payroll server fails on payday. IT runs the server. Theo, the finance director, runs payroll. Who should <b>own the risk</b> of this outage?',
    o: [
      ['The IT department, because it runs the server', false, 'IT looks after the machine. But can a department decide, and who has to explain missing salaries?'],
      ['The security analyst who found the risk', false, 'Then nobody would ever report a risk again. Who feels the loss, and may spend money on it?'],
      ['Theo, because the loss hits payroll', true, 'An owner feels the damage and can decide about money. IT advises and runs the control, for example a second server.'],
      ['The maker of the server', false, 'A maker may repair the server. Will it also pay your staff?'],
    ],
  },
  heat: {
    title: 'Four risks on the matrix, before any control', risks: [
      ['A', 'Fraud mail tricks accounts payable', 4, 4], ['B', 'The only parcel service goes on strike', 3, 3], ['C', 'A door badge is lost', 5, 1], ['D', 'Fire in the main office', 1, 5],
    ],
    end: 'The colors are the bands of this company: 1 to 7 is low, 8 to 14 is medium, 15 and more is high. Other companies draw the lines elsewhere.',
  },
  askScore: {
    q: 'One risk scores 20, and another one scores 10. A manager says: "So the first will cost us twice as much." What is wrong with that?',
    o: [
      ['Nothing, that is what the score means', false, 'A 4 for "likely" is a place on a scale. Is it an amount of money?'],
      ['The scores only put risks in order', true, 'Levels are ranks, not amounts. The 20 comes before the 10, and more you can\'t say. For money you need the sums of lesson 5.2b.'],
      ['The scores must be added, not multiplied', false, 'Multiplying is common and fine. The mistake is in how the manager reads the result.'],
      ['A higher score means a smaller risk', false, 'Higher is worse here. But <b>how much</b> worse, does the score say that?'],
    ],
  },
  example: {
    title: 'Tablets without a PIN', q: 'A check shows that the tablets of the sales team open without a PIN. Watch how this becomes an entry in the register.',
    rows: [
      ['"The tablets have no PIN."', 'That is only a weakness. Who could use it, and what would follow?', 'Write: "Because the tablets have no PIN, <b>a thief</b> could read customer data, <b>and we would lose customers</b>."'],
      ['About two tablets are lost every year. A leak would cost about $60,000.', 'Twice a year is level 4 on the scale. $60,000 is level 3.', 'Score before controls: 4 x 3 = <b>12</b>, medium.'],
      ['Lost tablets can be erased from afar. This was tested and works, if someone reports the loss.', 'A tested control counts. A leak is now likely only once in 2 years: level 3. The damage stays the same.', 'Score with today\'s controls: 3 x 3 = <b>9</b>, still medium.'],
      ['Lena leads sales. A PIN can be forced on all tablets, at no cost.', 'Lena feels the loss, so Lena decides. And 9 is above the limit for "low".', 'Owner: Lena. Treatment: <b>mitigate</b>. Then score again.'],
    ],
    end: 'sentence, score, controls, score again, owner, decision. In this order, each step gives you what the next one needs.',
  },
  askTest: {
    q: 'The register says: "Ransomware. Control: nightly backup. Score with controls: 4, low." Nobody has ever tried to <b>restore</b> from this backup. What do you do?',
    o: [
      ['Keep the 4, because a control is in place', false, 'It is in place, but does it work? What would you know on the day of the attack?'],
      ['Set the score to zero, because backups solve ransomware', false, 'No control removes all of a risk. And what do you know about this one?'],
      ['Delete the entry, because the risk is treated', false, 'A treated risk still exists, and must be watched. Look at the word "ever".'],
      ['Test the restore, and do not count the control until it works', true, 'An untested control makes the list look better than the truth. Until the test succeeds, score the risk as if the backup were not there.'],
    ],
  },
  askInsure: {
    q: 'Birchline buys cyber insurance. A colleague says: "Good, now ransomware is the problem of the insurer." What stays with Birchline?',
    o: [
      ['The outage, the lost trust, and the responsibility', true, 'Insurance moves a part of the <b>cost</b>. The stores still stand still, and customers gave their data to Birchline, not to the insurer.'],
      ['Nothing, that is the point of a transfer', false, 'The insurer sends money, later. Does it also sell books in the stores while the systems are down?'],
      ['Only the yearly price of the insurance', false, 'Think about the day of the attack. Who has to answer the customers?'],
      ['The full cost, because insurance never pays', false, 'It usually pays a part, under conditions. But some damage can\'t be paid for. Which?'],
    ],
  },
  sort: {
    title: 'Which treatment is it?', buckets: ['Transfer', 'Accept', 'Avoid', 'Mitigate'], items: [
      ['Insurance against water damage', 'Transfer', 'Someone else carries the cost.'],
      ['The owner signs: "The repair costs more than the damage"', 'Accept', 'A decision with a signature.'],
      ['The company stops collecting birthdays', 'Avoid', 'Data that you do not have can\'t be stolen.'],
      ['MFA for all accounts', 'Mitigate', 'It makes an attack less likely.'],
      ['The new app is not launched, because it is too risky', 'Avoid', 'Without the activity, the risk is gone.'],
      ['Card payments run through a payment provider, under a contract', 'Transfer', 'The provider takes over a part of the risk.'],
      ['A generator that starts when the power fails', 'Mitigate', 'It lowers the impact.'],
      ['A test system stays unpatched for a week. The owner agrees and sets a date', 'Accept', 'Known, decided, and limited in time.'],
    ],
  },
  askIgnore: {
    q: 'An old server has been risky for two years. Everybody knows it, and nobody has done anything. A colleague says: "So we <b>accepted</b> the risk." Is that right?',
    o: [
      ['Yes, because doing nothing means accepting', false, 'From outside, both look the same. What would you show an auditor who asks who decided?'],
      ['Yes, because everybody knows about it', false, 'Knowing is only the first step. Who may decide, and where is it written?'],
      ['No, because nobody decided, signed, and set a date', true, 'Accepting is a decision by the <b>owner</b>, in writing, with a date for the next review. What happened here is ignoring.'],
      ['No, because risks may never be accepted', false, 'Small risks are accepted every day. What makes the difference between that and forgetting?'],
    ],
  },
  desk: {
    title: 'Fill in the risk register', scale: { l: L, i: I }, end: 'The numbers are made up. A real entry also gets a due date and a date for the next review.',
    cases: [
      { id: '52a-r1', t: 'Files', q: 'Because the backups of FS-01 are always online, ransomware could encrypt them too, and all orders would stop.',
        facts: [['Who depends on it', 'Finance: orders and invoices are on FS-01'], ['Before any control', 'About once in 2 years. A week without orders costs about $600,000'], ['Controls today', 'EDR, tested: a successful attack is now likely only once in 5 years. The backup would be lost too, so the damage stays the same'], ['Possible next step', 'An offline copy for $4,000 a year. Then a day is lost, not a week']],
        owners: [['Marcus Bell, IT manager', 'Marcus runs the server and the backup, but the loss hits another department. Who stands still without orders and invoices?'], ['Priya Raman, security analyst', 'Priya found the risk and gives advice. An owner has to feel the loss and decide about money.'], ['Theo Novak, finance director', ''], ['The IT department', 'A department can\'t sign or decide. You need one person, from the part of the business that suffers.']],
        want: [3, 5, 2, 5], treat: 'Mitigate', why: { l1: 'The facts say once in 2 years. Find that row in the scale.', i1: 'The facts say $600,000. Find that row in the scale.', l2: 'With EDR, it is once in 5 years. Find that row in the scale.', i2: 'If the attack succeeds, the online backup is gone as well. So does the backup make the damage smaller?' },
        not: { Accept: 'The score is 10, medium. This company accepts only low risks. And there is a cheap next step.', Avoid: 'Then the company would have to work without a file server. Look at the possible next step.', Transfer: 'Insurance would pay a part later, but the week without orders stays. What does the possible next step change?' },
        note: 'The first control brings 15 down to 10. The online backup brings nothing. An offline copy cuts the damage, so Theo <b>mitigates</b>.' },
      { id: '52a-r2', t: 'Label PC', q: 'Because the PC for shipping labels runs an old system, malware could stop it, and labels would be written by hand.',
        facts: [['Who depends on it', 'The warehouse, led by Sam Keller'], ['Before any control', 'About once in 2 years. Half a day of handwriting costs about $2,000'], ['Controls today', 'The PC is in a network of its own, without internet, tested: now about once in 8 years. The cost would be the same'], ['Possible next step', 'A new PC and new software for $9,000. A new printer is planned for May anyway']],
        owners: [['Sam Keller, warehouse', ''], ['Omar Reyes, help desk', 'Omar repairs the PC. But who writes the labels by hand when it fails?'], ['Marcus Bell, IT manager', 'IT advises and runs the network. The loss is in the warehouse.'], ['The maker of the PC', 'A risk of your company can\'t belong to somebody outside it.']],
        want: [3, 1, 2, 1], treat: 'Accept', why: { l1: 'The facts say once in 2 years. Find that row in the scale.', i1: 'The facts say $2,000. Find that row in the scale.', l2: 'In its own network, it is once in 8 years. Find that row in the scale.', i2: 'A separate network makes malware rarer. Half a day of handwriting stays half a day.' },
        not: { Mitigate: 'The network already mitigates it. The next step costs $9,000 to save $2,000 once in 8 years.', Avoid: 'Then nobody could send parcels. That is far too much for a score of 2.', Transfer: 'Nobody insures half a day of handwriting, and the score is only 2.' },
        note: 'A score of 2 is low, and the next step costs more than the loss. Sam <b>accepts</b> it in writing, with a review in May, when the new printer comes.' },
      { id: '52a-r3', t: 'Old form', q: 'Because an old web form still stores ID scans of 9,000 job applicants, a thief could steal them, and the company would be fined.',
        facts: [['Who depends on it', 'Nobody. Grace Lin in HR has used another system since 2024'], ['Before any control', 'About once in 3 years. Fines and letters would cost about $700,000'], ['Controls today', 'A filter in front of the website. In the October test, the testers got past it, so it changes nothing'], ['Possible next steps', 'Turn off the form and delete the scans, or rebuild the form for $30,000']],
        owners: [['Nora Patel, web developer', 'Nora can turn off the form, but the data was collected for another department. Whose data is it?'], ['Ada Brooks, CEO', 'In the end, everything belongs to the CEO. But then no risk has an owner. Who is closer to this data?'], ['Priya Raman, security analyst', 'Priya tested the filter. Who is responsible for data about applicants?'], ['Grace Lin, HR', '']],
        want: [3, 5, 3, 5], treat: 'Avoid', why: { l1: 'The facts say once in 3 years. Find that row in the scale.', i1: 'The facts say $700,000. Find that row in the scale.', l2: 'The testers got past the filter. May you count a control that failed its test?', i2: 'Nothing here makes a theft less expensive. So what changes?' },
        not: { Accept: '15 is high, and this company accepts only low risks. Does anybody need this form?', Mitigate: 'You could rebuild it for $30,000. But why protect something that nobody needs?', Transfer: 'Insurance does not bring the ID scans back. Look at who uses the form.' },
        note: 'Nobody needs the form, so remove it and the data. This is the only treatment that takes the risk away completely. The failed filter does not count, so the score stays 15.' },
      { id: '52a-r4', t: 'Flood', q: 'Because store 2 stands beside a river, a flood could destroy the stock and close the store for weeks.',
        facts: [['Who depends on it', 'Sales: Lena Ortiz runs the three stores'], ['Before any control', 'About once in 8 years. Damage of about $300,000'], ['Controls today', 'A water alarm, tested: staff can save a part of the stock. The damage falls to about $150,000'], ['Possible next steps', 'Move the store for $400,000, or insure it against floods for $3,000 a year']],
        owners: [['The river authority', 'It can\'t decide anything for Birchline. Who loses sales when store 2 is closed?'], ['Lena Ortiz, sales', ''], ['Marcus Bell, IT manager', 'Books get wet here, not servers. Not every risk is an IT risk.'], ['All store staff together', 'If all own it, nobody does. You need one person who can decide.']],
        want: [2, 4, 2, 4], treat: 'Transfer', why: { l1: 'The facts say once in 8 years. Find that row in the scale.', i1: 'The facts say $300,000. Find that row in the scale.', l2: 'Does an alarm stop the river? Compare how often a flood comes with and without it.', i2: 'The damage falls to $150,000. Find that row in the scale, even if the result surprises you.' },
        not: { Accept: 'The score is 8, medium. This company accepts only low risks.', Avoid: 'Moving takes the risk away, but it costs $400,000. Compare that with the damage.', Mitigate: 'The alarm already does what it can. Which next step has a sensible price?' },
        note: 'Rare but expensive is the classic case for insurance: <b>transfer</b>. The alarm halved the damage, and the score did not move. Levels are rough, so write the facts beside them.' },
    ],
  },
  recall: { id: '52a', items: [
    ['Why is "the server has no patch" not a risk yet?', ['It is only a weakness. A risk needs three parts:', 'The weakness', 'Somebody or something that uses it', 'The effect on the business']],
    ['Who should own a risk, and why is it seldom the security team?', 'The person whose part of the business feels the loss, and who can decide about money. Security advises and runs controls.'],
    ['Why do you score a risk twice?', 'Once before controls, and once with the controls that work today. The difference shows what the controls are worth. The second score decides what comes next.'],
    ['What do you need for a proper acceptance?', 'A decision by the owner, in writing, with a reason and a date for the next review.'],
    ['When do you review an entry early?', 'After an incident, a failed test, a new system or supplier, a new law, or a merger. Something in the entry may no longer be true.'],
  ] },
};

export default {
  id: '5-2a', minutes: 40,
  summary: 'Turn a worry into an entry in the risk register: a sentence, two scores, an owner, and a decision. You complete four entries for Birchline Books.',
  data,
  widgets: { regdesk: (el, d) => import('./fig-5-2a.js').then(m => m.regdesk(el, d)), riskgrid: (el, d) => import('./fig-5-2b.js').then(m => m.riskgrid(el, d)) },
  sections: [
    { id: 'find', title: 'Find the risks', covers: [0], html: `
<p class="lede">You can\'t protect what you do not know about. So risk management starts with a list of what you have.</p>
<div data-w="steps" data-d="loop"></div>
<h3>Asset identification</h3>
${T(['Kind', 'Examples', 'Easy to forget'], [
  ['<b>Hardware</b>', 'Laptops, servers, tills', 'The old PC that prints labels'],
  ['<b>Software and services</b>', 'Shop system, email, cloud storage', 'An app that sales bought without asking (shadow IT)'],
  ['<b>Data</b>', 'Customers, invoices, salaries', 'Copies in old web forms'],
  ['<b>People</b>', 'Staff and their knowledge', 'The only person who knows the payroll program'],
  ['<b>Suppliers and buildings</b>', 'Parcel service, stores', 'A river beside the store'],
])}
<div class="callout note"><b>The risk sentence</b> Because of [<b>weakness</b>], [<b>threat</b>] could [<b>event</b>], which would lead to [<b>effect</b>].</div>
<div data-w="sorter" data-d="parts"></div>
<h3>Stakeholder ownership</h3>
<p>Every asset and every risk needs <b>one person</b> as its owner. Without one, everybody waits for somebody else.</p>
<div data-w="ask" data-d="askOwner"></div>` },
    { id: 'score', title: 'Assess: scoring and categories', covers: [1], html: `
<p class="lede">Two questions give the score: how likely is it, and how bad would it be? Multiply the two levels.</p>
${T(['Level', 'Likelihood', 'Impact'], [5, 4, 3, 2, 1].map(n => [`<b>${n}</b>`, L[n - 1], I[n - 1]]))}
<p>A scale like this belongs to one company. It must be written down, or two people will score the same risk differently.</p>
<div data-w="riskgrid" data-d="heat"></div>
<div data-w="ask" data-d="askScore"></div>
<h3>Categorization</h3>
<p>Sort risks into groups, so that each one reaches the people who understand it:</p>
${T(['Category', 'Example', 'Goes to'], [
  ['<b>Strategic</b>', 'A rival sells books by subscription', 'Management'],
  ['<b>Operational</b>', 'The parcel service goes on strike', 'Warehouse and sales'],
  ['<b>Financial</b>', 'A false invoice is paid', 'Finance'],
  ['<b>Compliance</b>', 'Customer data is kept too long', 'Legal and HR'],
  ['<b>Technical</b>', 'The file server fails', 'IT'],
  ['<b>Reputational</b>', 'News about a data leak', 'Management'],
])}
<div class="callout trap"><b>Exam trap</b> A CVSS score rates a <b>flaw</b>. It ignores your company. The same flaw is a high risk on the web shop, and a low one on an offline test PC.</div>` },
    { id: 'analyze', title: 'Analyze: owner and current mitigations', covers: [2], html: `
<p class="lede">Three people have to do with one risk, and only one of them decides.</p>
${T(['Role', 'Does', 'For the payroll risk'], [
  ['<b>Risk owner</b>', 'Decides on the treatment, pays for it, or accepts the risk', 'Theo, finance director'],
  ['<b>Control owner</b>', 'Runs the control and proves that it works', 'Marcus, who runs the backup'],
  ['<b>Custodian</b>', 'Looks after the system day to day', 'Omar, who installs updates'],
])}
<h3>Current mitigations</h3>
<p>Write down which controls work today, and score again:</p>
${T(['', 'Inherent risk', 'Residual risk'], [
  ['<b>Means</b>', 'Before any control', 'With the controls that work'],
  ['<b>Answers</b>', 'How dangerous is it by nature?', 'How dangerous is it for us, today?'],
  ['<b>If you skip it</b>', 'You can\'t see what a control is worth', 'Everything looks critical'],
])}
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askTest"></div>` },
    { id: 'treat', title: 'Treat: four choices', covers: [4], html: `
<p class="lede">There are only four things you can do with a risk. The clue is what happens to the <b>activity</b> and who pays.</p>
${T(['Choice', 'What happens', 'Fits when', 'What stays'], [
  ['<b>Transferring</b>', 'Someone else carries a part of the loss: insurance, a contract', 'It is rare but expensive', 'Your responsibility and your name'],
  ['<b>Accepting</b>', 'You know it, decide, and sign', 'Protection costs more than the loss', 'The whole risk'],
  ['<b>Avoiding</b>', 'You stop the activity', 'Nobody really needs it', 'Nothing, but also no benefit'],
  ['<b>Mitigating</b>', 'A control lowers likelihood or impact', 'A good control has a fair price', 'A smaller risk'],
])}
<ul><li><b>Mixing is normal.</b> MFA (mitigate), insurance (transfer), and a signature for the rest (accept).</li>
<li><b>Avoiding is not blocking.</b> A firewall that stops an attack mitigates. Avoiding means that the activity ends.</li></ul>
<div data-w="ask" data-d="askInsure"></div>
<div data-w="sorter" data-d="sort"></div>
<div data-w="ask" data-d="askIgnore"></div>` },
    { id: 'register', title: 'The risk register', covers: [3], html: `
<p class="lede">The register holds all known risks in one list. Each line shows who decided what, and until when.</p>
${T(['ID', 'Risk', 'Owner', 'Before', 'Now', 'Treatment', 'Review'], [
  ['<b>R‑01</b>', 'Because sales tablets have no PIN, a thief could read customer data', 'Lena Ortiz', '12', '9', 'Mitigate: PIN by January 15', 'Monthly'],
  ['<b>R‑02</b>', 'Because payments are approved by email, a fraud mail could steal money', 'Theo Novak', '16', '8', 'Mitigate: call back before each new account', 'Monthly'],
  ['<b>R‑03</b>', 'Because door badges get lost, a stranger could enter the warehouse', 'Sam Keller', '5', '3', 'Accept, signed December 1', 'Yearly'],
])}
<h3>Now you write the entries</h3>
<p><b>The rule of Birchline:</b> an owner may accept a low risk, 1 to 7. From 8 upward, it must be treated.</p>
<div data-w="regdesk" data-d="desk"></div>
<h3>Communication</h3>
<p>A register that nobody sees changes nothing. Tell each group what it can act on:</p>
${T(['Who', 'Wants to know', 'Form'], [
  ['<b>Management</b>', 'The top risks, and whether they grow or shrink', 'One page with a heat map'],
  ['<b>Risk owners</b>', 'Their own risks, and what is due', 'Their lines of the register'],
  ['<b>Technicians</b>', 'What to do until when', 'Tickets with a date'],
])}
<h3>Reviews</h3>
<ul><li><b>On a schedule:</b> for example top risks every month, all others every quarter or year.</li>
<li><b>On an event:</b> an incident, a failed test, a new system or supplier, a new law, a merger.</li>
<li><b>Check each time:</b> the score, the owner, the due date, and whether an acceptance has run out.</li></ul>
<details class="deep"><summary>Words that appear around a register <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Risk threshold:</b> the point at which you must act. In this lesson, a score of 8.</li>
<li><b>Key risk indicator:</b> a number that warns early, such as the count of unpatched servers.</li>
<li><b>Exception and exemption:</b> an exception to a rule ends on a date. An exemption is meant to last.</li></ul></div></details>` },
  ],
  traps: [
    'A missing patch is a vulnerability. It becomes a risk when you name who could use it and what would follow.',
    'The risk owner is a person from the business who can decide. Not a department, and seldom the security team.',
    'A score of 20 is not twice as bad as 10. Scores only put risks in order.',
    'Insurance transfers a part of the cost. The responsibility stays with you.',
    'Accepting needs a decision, a signature, and a review date. Doing nothing is ignoring.',
    'Avoiding means stopping the activity. Blocking an attack is mitigating.',
    'A control that was never tested, or failed its test, does not lower the score.',
    'A CVSS score rates a flaw, not the risk for your company.',
  ],
  cards: [
    ['Which parts make a complete risk sentence?', 'Weakness, threat, event, and effect.'],
    ['Threat or vulnerability: an unlocked door?', 'A vulnerability. The thief is the threat.'],
    ['Why does risk management start with a list of assets?', 'You can\'t protect what you do not know about.'],
    ['What is shadow IT?', 'Hardware, software, or cloud services that staff use without the knowledge of IT.'],
    ['Who should own a risk?', 'One person in the business who feels the loss and can decide about money.'],
    ['Risk owner or control owner: who runs the backup?', 'The control owner. The risk owner decides whether the backup is enough.'],
    ['How is a risk usually scored?', 'Likelihood x impact, each on a scale such as 1 to 5.'],
    ['Likelihood 4, impact 5. What is the score?', '20'],
    ['What can a risk score not tell you?', 'An amount of money. It only puts risks in order.'],
    ['Why are risks sorted into categories?', 'So that each one reaches the people who understand it and can act.'],
    ['What is inherent risk?', 'The risk before any control.'],
    ['What are current mitigations?', 'The controls that already work today and lower the likelihood or the impact.'],
    ['What is a risk register?', 'A living list of all known risks, with owner, scores, treatment, and review date.'],
    ['Name the four risk treatments.', 'Transfer, accept, avoid, mitigate.'],
    ['Cyber insurance is an example of which treatment?', 'Transferring.'],
    ['A company deletes data that it does not need. Which treatment?', 'Avoiding. Data that is gone can\'t be stolen.'],
    ['MFA is an example of which treatment?', 'Mitigating. It lowers the likelihood.'],
    ['When does accepting make sense?', 'When the risk is low, or when protection costs more than the loss.'],
    ['Which events should start an early review?', 'An incident, a failed test, a new system or supplier, a new law, or a merger.'],
    ['What does management need from the register?', 'The top risks and their trend, on one page.'],
  ],
  quiz: [
    { q: 'A company learns that its online survey tool leaks data. The tool is hardly used, so the company closes it and deletes the data. Which risk treatment is this?', o: ['Mitigating', 'Avoiding', 'Transferring', 'Accepting'], a: 1, why: 'The activity ends, so the risk is gone. Mitigating would keep the tool and add a control.' },
    { q: 'A scan finds an outdated library on a server. An analyst writes "outdated library" in the risk register. What is missing MOST?', o: ['The CVSS score of the library', 'The name of the scanner', 'The price of a new server with support', 'What could happen, and its effect'], a: 3, why: 'An outdated library is a weakness. A risk also names the threat and the effect on the business. A CVSS score rates only the flaw.' },
    { q: 'A hospital wants to assign an owner for the risk that its patient scheduling system fails. Who fits BEST?', o: ['The head of patient services', 'The administrator of the server', 'The security analyst on duty', 'The IT department'], a: 0, why: 'The owner feels the loss and can decide about money. The administrator only looks after the system, and a department is not a person.' },
    { q: 'Look at the entry. Which part should a reviewer question FIRST?', x: 'Risk:     ransomware on file server\nBefore:   4 x 5 = 20\nControl:  nightly backup\n          (restore never tested)\nNow:      4 x 1 = 4\nDecision: accept', o: ['The likelihood before any controls', 'The category of the risk', 'The score that rests on the backup', 'The number of lines in the entry'], a: 2, why: 'The impact fell from 5 to 1 because of a backup that nobody has tested. If the restore fails, the real score is still 20.' },
    { q: 'An old printer server scores 2 out of 25. Replacing it costs far more than any damage. The owner signs a note and sets a review in six months. Which treatment is this?', o: ['Transferring', 'Avoiding', 'Mitigating', 'Accepting'], a: 3, why: 'The owner knows the risk and decides in writing to live with it. Nothing about the server or the cost changes.' },
    { q: 'A company buys insurance against data breaches. A breach follows, and the insurer pays most of the cost. What does the company still carry?', o: ['Nothing, because the risk was transferred', 'The responsibility and the damage to its name', 'The full cost of the breach', 'Only the cost of the forensic work after the breach'], a: 1, why: 'A transfer moves money, not responsibility. Customers will still hold the company to account.' },
    { q: 'Two teams use the same 1 to 5 scale, but rate the same risk as 6 and as 20. What would help MOST?', o: ['A written definition for each level', 'A larger scale, with levels from 1 to 10', 'A second insurance', 'A review by the vendor'], a: 0, why: 'Without definitions, "4" means something different to each person. A larger scale would only make the differences larger.' },
    { q: 'Which event should lead to a review of the risk register before the planned date?', o: ['A colleague changes desks', 'The monthly report about the backups arrives on time', 'The company buys a competitor', 'A printer runs out of toner'], a: 2, why: 'A merger brings new systems, people, and suppliers, so scores and owners may be wrong. The other events change no risk.' },
    { q: 'A shop installs a web application firewall in front of its site. Attacks still happen, but fewer succeed. Which two statements are correct?', o: ['The risk is transferred to the vendor', 'The risk is mitigated', 'The risk is avoided', 'The likelihood is lower, but some risk stays', 'The risk can be removed from the register'], a: [1, 3], why: 'A control that lowers the likelihood mitigates. The site is still online, so nothing is avoided, and the entry stays in the register.' },
    { q: 'An analyst has five minutes with the board. What should the analyst bring from the risk register?', o: ['The complete list with all 140 entries', 'The top risks and how they changed', 'The CVSS scores of all servers', 'The settings of each control'], a: 1, why: 'Communication fits the audience. The board decides on the few large risks. Details belong to owners and technicians.' },
    { q: 'What is the difference between the two scores in this entry?', x: 'R-31  likelihood  impact  score\nA         4          4      16\nB         2          4       8\nB includes: MFA, tested in May', o: ['A is qualitative, and B is quantitative', 'A is a threat, and B is a vulnerability', 'A is after the treatment, and B is before the treatment', 'A is before controls, and B is with them'], a: 3, why: 'B names the control that works today. MFA made the attack less likely, and the impact stayed at 4.' },
    { q: 'A team wants to begin with risk management in a new branch. Which step comes FIRST?', o: ['List the assets and their owners', 'Buy insurance', 'Score each risk from 1 to 25', 'Choose the controls'], a: 0, why: 'Without a list of what is there, risks are only guesses. Scores and controls build on it.' },
    { q: 'A supplier takes over card payments. The contract says that it pays for losses from stolen card data. Which treatment is this mainly?', o: ['Accepting', 'Avoiding', 'Transferring', 'Ignoring'], a: 2, why: 'The contract moves the financial loss to the supplier. Card payments continue, so the risk is not avoided.' },
    { q: 'An auditor finds a high risk that has been known for three years. There is no owner, no decision, and no date. How should the auditor describe it?', o: ['Accepted', 'Not managed', 'Transferred', 'Mitigated'], a: 1, why: 'Accepting needs an owner who decides in writing. Without that, the risk was only ignored.' },
  ],
};
