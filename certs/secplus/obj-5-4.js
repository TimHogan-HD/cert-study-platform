// Lesson 5.4: compliance and privacy. The privacy desk is in fig-5-4.js. People, companies, and requests are made up.
const C = { ask: '#3451d1', order: '#8e4ec6', done: '#0e9f8e' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A customer from Ireland writes to the help desk: "Delete everything you know about me." Omar finds a newsletter entry, a shop account, and two invoices. May Omar delete it all? Must Omar?',
    idea: 'Having data does not mean that you may use it, or that you may throw it away. For <b>each record</b>, ask for the reason you have it.',
    points: ['<b>Security:</b> who must not get the data?', '<b>Privacy:</b> may we have it, for what, and how long?', '<b>Compliance:</b> can we prove both?'],
    know: ['Handle a privacy request record by record, and in time', 'Tell the controller from the processor', 'Explain why a legal hold beats every deletion rule', 'Tell an attestation from an acknowledgement', 'Name the consequence of a violation by looking at who acts'],
  },
  aml: {
    id: '54-aml', title: 'Dana checks the payments of a week', q: 'Money laundering hides where dirty money comes from. <b>Which payments should Dana report inside the company?</b>', cols: ['Payment', 'Detail'],
    rows: [
      { c: ['Three times $9,500 in cash', 'One customer, three days in a row'], hit: true, why: 'Each one stays just under $10,000, the US limit for a report. Splitting on purpose is called structuring.' },
      { c: ['A school buys books for $12,000', 'By invoice, paid from the account of the school'], hit: false, why: 'A large amount, but the customer, the reason, and the account fit together.' },
      { c: ['Gift cards for $8,000', 'Paid by five cards with five names. The buyer wants a refund to a sixth account'], hit: true, why: 'Money goes in under many names and comes out clean at another place.' },
      { c: ['A supplier asks for a new account', 'In a third country, in the name of a private person'], hit: true, why: 'The payment hides who gets the money. It could also be simple fraud.' },
      { c: ['A regular customer pays $60 in cash', 'Every month'], hit: false, why: 'A small, usual purchase.' },
    ],
    ok: 'Dana reports to the person responsible in the company, and does <b>not</b> tell the customer. A warned launderer disappears.',
  },
  askAttest: {
    q: 'Marcus signs: "I confirm that all administrator accounts were reviewed on December 1." There was no review. Why is this worse than not having read a policy that one signed for?',
    o: [
      ['It is not worse. Both are only signatures', false, 'Compare the two sentences. What does each one claim about the world?'],
      ['Because Marcus claims a fact, and others rely on it', true, 'This is an <b>attestation</b>. An auditor or customer decides on the basis of it, so a false one can end in court. An acknowledgement only says "I was told".'],
      ['Because only managers may sign acknowledgements', false, 'All staff sign them, for example for the acceptable use policy. Look at what is being confirmed.'],
      ['Because reviews are required by every law', false, 'Not by every law. The problem is the sentence itself. What do others do with it?'],
    ],
  },
  who: {
    title: 'Which consequence is it?', items: [
      { q: 'The data protection authority orders a payment of 2 million euros.', o: ['Financial', 'Contractual', 'Reputational damage', 'Loss of license'], a: 0, why: 'A fine costs money. Compensation and repair are financial consequences too.' },
      { q: 'A large customer ends the agreement, because a clause about encryption was broken.', o: ['Sanctions', 'Contractual', 'Loss of license', 'Legal'], a: 1, why: 'The partner uses its rights from the contract.' },
      { q: 'A clinic may no longer treat patients.', o: ['Reputational damage', 'Financial', 'Loss of license', 'Contractual'], a: 2, why: 'The licensing body takes away the permission to do the work.' },
      { q: 'Nobody has sued yet, but one in five customers has left after the news.', o: ['Legal', 'Sanctions', 'Contractual', 'Reputational damage'], a: 3, why: 'The trust is gone. No authority and no court is needed for that.' },
      { q: 'Four hundred patients take the hospital to court together.', o: ['Legal', 'Loss of license', 'Sanctions', 'Reputational damage'], a: 0, why: 'Lawsuits and criminal charges are legal consequences.' },
      { q: 'For three years, the company may not bid for public contracts.', o: ['Contractual', 'Sanctions', 'Financial', 'Legal'], a: 1, why: 'An authority limits what the company may do.' },
    ],
  },
  askOpt: {
    q: 'The shop shows a box "Yes, send me offers". It is <b>already ticked</b>. Under GDPR, this does not count as consent. Why not?',
    o: [
      ['Because the text does not name the price', false, 'A newsletter is free. What did the customer do to say yes?'],
      ['Because consent must be given on paper', false, 'A tap on a screen is enough. But somebody has to do it. Who ticked this box?'],
      ['Because doing nothing is not a yes', true, 'Opt-in means that nothing happens until the person acts. A ticked box turns it into <b>opt-out</b>: it happens until the person stops it.'],
      ['Because offers may never be sent by email', false, 'They may, with permission. What is missing here for a permission?'],
    ],
  },
  flow: {
    title: 'One request travels to every copy', intro: 'A customer asks Birchline to delete the newsletter entry. Birchline is the controller, so it has to reach all the copies.',
    vb: [700, 230],
    nodes: [{ id: 'cu', x: 75, y: 70, label: 'Customer' }, { id: 'bi', x: 260, y: 70, label: 'Birchline', sub: 'controller' }, { id: 'db', x: 260, y: 180, label: 'DB-01', sub: 'own copy' }, { id: 'le', x: 445, y: 70, label: 'Letterbird', sub: 'processor' }, { id: 'cl', x: 615, y: 70, label: 'Postcloud', sub: 'sub-processor' }],
    edges: [['cu', 'bi'], ['bi', 'db'], ['bi', 'le'], ['le', 'cl']],
    mobile: { vb: [330, 400], pos: { cu: [100, 35], bi: [100, 140], db: [255, 140], le: [100, 250], cl: [100, 360] } },
    steps: [
      { ph: 'Request', color: C.ask, path: ['cu', 'bi'], l: 'Delete me', t: 'The customer writes to the company they know. The <b>one month</b> starts on this day.' },
      { ph: 'Instructions', color: C.order, path: ['bi', 'db'], l: 'Delete', t: 'Birchline deletes the entry in its own database.' },
      { ph: 'Instructions', color: C.order, path: ['bi', 'le'], l: 'Delete', t: 'Letterbird sends the newsletter. It acts only on the instructions of Birchline.' },
      { ph: 'Instructions', color: C.order, path: ['le', 'cl'], l: 'Delete', t: 'Letterbird rents servers from Postcloud. Birchline had to allow this in writing.' },
      { ph: 'Confirmation', color: C.done, path: ['cl', 'le', 'bi'], l: 'Done', t: 'Both confirm. If Postcloud fails, Letterbird answers for it to Birchline.' },
      { ph: 'Answer', color: C.done, path: ['bi', 'cu'], l: 'Deleted', t: 'Birchline tells the customer what is gone, what stays, and why.' },
    ],
  },
  askRole: {
    q: 'Letterbird sends newsletters for Birchline. Now it uses the same addresses to advertise <b>its own</b> product. What has changed?',
    o: [
      ['Nothing, because Letterbird already had the addresses', false, 'Having data is not a permission. Who decided about this new purpose?'],
      ['Letterbird became the owner of the addresses', false, 'Personal data can\'t be taken over like a chair. Which role decides about the purpose?'],
      ['Birchline is now the processor', false, 'Birchline still decides about its own newsletter. Look at the new mailing: who decided on that?'],
      ['Letterbird now decides the purpose, so it counts as a controller', true, 'Whoever decides <b>why</b> data is used carries the duties of a controller. Letterbird has no permission for this purpose, so it breaks both the contract and the law.'],
    ],
  },
  askClock: {
    q: 'Attackers copied customer data on March 1. Birchline noticed it on <b>March 9 at 10:00</b>. When do the 72 hours of GDPR for telling the authority end?',
    o: [
      ['On March 12 at 10:00', true, 'The clock starts when the company becomes <b>aware</b> of the breach. If it needs longer, it gives the reason for the delay.'],
      ['On March 4', false, 'On March 4, nobody knew about it. Can you report what you do not know?'],
      ['One month later, on April 9', false, 'That is the time for answering a request from a person. A breach is more urgent. When does the clock start?'],
      ['When the investigation is finished', false, 'That could take months. You report what you know, and send the rest later. So what starts the clock?'],
    ],
  },
  example: {
    title: 'A gym member wants to be forgotten', q: 'A gym in the EU gets a call on November 3: "Delete all my data." This case is made up.',
    rows: [
      ['The request comes by phone, and not on a form.', 'The way does not matter. But am I talking to the right person? Deleting for a stranger would be a breach.', 'Check the <b>identity</b>. Note the date: the answer is due by <b>December 3</b>.'],
      ['Training diary and photo, saved with consent.', 'The only reason was the consent, and it is gone.', '<b>Delete</b>, also at the maker of the gym app.'],
      ['Two invoices. One is unpaid.', 'Tax law asks for invoices, and the gym still claims money. These are exceptions.', '<b>Keep</b> them, and use them for nothing else.'],
      ['Everything is decided.', 'If I say "all done", the member finds out later about the invoices, and complains.', 'Reply: what is deleted, <b>what stays, and why</b>.'],
    ],
    end: 'who is asking, what is the reason for each record, and what do I answer by which day?',
  },
  desk: {
    title: 'The privacy inbox', end: 'All four people live in the EU, so GDPR applies to Birchline, although it is in Chicago: it sells to them.',
    cases: [
      { id: '54-forget', t: 'Forget me', q: 'Decide what happens to each record, and by when the customer gets an answer.', from: 'Aoife Byrne, Dublin', date: 'Received November 10, 2026', letter: '"I closed my account. Please delete everything that you have about me."',
        rows: [
          { n: 'Newsletter list', d: 'Name and email address', a: 'Delete', no: { Keep: 'Which reason is left? The customer no longer wants anything.', 'Stop use': 'The customer asks for deletion, and nothing speaks against it.' }, hint: 'The customer asks for deletion. Is there any reason to refuse it here?' },
          { n: 'Shop account', d: 'Address, wish list, password hash', a: 'Delete', hint: 'The account is closed. Is there any reason left to have this data?' },
          { n: 'Invoice from March 2025', d: 'Name, address, amount. Tax law requires it', a: 'Keep', no: { Delete: 'A law requires this record. This is one of the exceptions to the right to be forgotten.' }, hint: 'A law says that this record must exist, as it is.' },
          { n: 'Support chat from 2023', d: 'Solved, not needed any more', a: 'Delete', hint: 'No law and no open case needs it. So what does the request ask for?' },
        ],
        ask: { q: 'By when must Birchline answer?', o: [['November 13', '72 hours is the limit for telling the authority about a <b>breach</b>. This is a request from a person.'], ['December 10', ''], ['February 10, 2027', 'Two extra months are only for complex or many requests, and the customer must hear about it in the first month.']] },
        note: 'Three records go, and the invoice stays for the tax office. The answer is due within <b>one month</b>, and it says what stays and why.' },
      { id: '54-hold', t: 'Lawsuit', q: 'This customer is suing Birchline. A legal hold covers the order and all mail about it. What happens to each record?', from: 'Tomasz Wolski, Gdansk', date: 'Received December 8, 2026', letter: '"Delete all my data." The lawyer of Birchline adds: "Newsletter and browsing data are not part of the case."',
        rows: [
          { n: 'Order 4471', d: 'The order in dispute, with delivery times', a: 'Keep', no: { Delete: 'It is evidence. Deleting it could cost you the case, and a court can punish it.', Correct: 'Changing evidence is as bad as deleting it.' }, hint: 'It is evidence, so it must stay exactly as it is.' },
          { n: 'Emails about the order', d: 'They would be deleted automatically after 90 days', a: 'Keep', no: { Delete: 'The hold covers them, and it is stronger than the 90 days <b>and</b> the request.' }, hint: 'The hold covers all mail about the order.' },
          { n: 'Newsletter list', d: 'Name and email address', a: 'Delete', no: { Keep: 'The lawyer says that this is not part of the case. So is there still a reason?' }, hint: 'It is not covered by the hold. What did the customer ask for?' },
          { n: 'Browsing data of the shop', d: 'Pages viewed in the last weeks', a: 'Delete', no: { Keep: 'A hold covers what matters for the case, not everything about a person.' }, hint: 'It is not covered by the hold. What did the customer ask for?' },
        ],
        ask: { q: 'Who ends the legal hold?', o: [['The help desk, when the mailbox is full', 'Then buy more space. Who knows whether the case is over?'], ['The customer, with a second request', 'The customer is the other side in this case. Who gave the order to keep the data?'], ['The lawyer, in writing', '']] },
        note: 'A <b>legal hold</b> beats the deletion schedule and the request, but only for data that matters to the case. The lawyer sets it and ends it, in writing.' },
      { id: '54-wrong', t: 'Wrong data', q: 'This customer stays, but says that two things are wrong. What do you do with each record?', from: 'Ingrid Larsson, Malmo', date: 'Received November 16, 2026', letter: '"My street is Storgatan 21, not 12. And I have never paid late. Do not use that note until you have checked it."',
        rows: [
          { n: 'Delivery address', d: 'Storgatan 12', a: 'Correct', no: { Delete: 'Then the next parcel has no address at all. What does the customer want?', Restrict: 'Nothing has to be checked for long. The right number is in the letter.' }, hint: 'The customer gives the right number.' },
          { n: 'Note "pays late"', d: 'Entered by an employee, source unknown', a: 'Restrict', no: { Correct: 'You do not know yet who is right.', Delete: 'Perhaps the note is true. First someone has to check it.', Keep: 'Then it would still be used, while nobody knows whether it is true.', 'Stop use': 'Close. But the customer does not object to a purpose. While the truth is being checked, which right fits?' }, hint: 'It is not clear who is right. What may happen with the note until then?' },
          { n: 'Invoices from 2025', d: 'With the date of each payment', a: 'Keep', hint: 'The letter does not mention them, and the law requires them.' },
          { n: 'Newsletter list', d: 'With consent from January', a: 'Keep', hint: 'The letter does not mention it, and the consent is still valid.' },
        ],
        ask: { q: 'The note is restricted. What may Birchline still do with it?', o: [['Store it', ''], ['Use it to refuse a credit', 'That is exactly what the customer wants to prevent until it is checked.'], ['Send it to the payment company', 'Passing it on is a use too. Which one thing remains?']] },
        note: 'Wrong data is <b>corrected</b>. Disputed data is <b>restricted</b>: it stays, but nobody uses it until it is checked. The invoices help with the check: they show the payment dates.' },
      { id: '54-ads', t: 'No ads', q: 'This customer objects to advertising, but wants to go on buying. What happens to each record?', from: 'Luca Ferri, Milan', date: 'Received November 24, 2026', letter: '"I object to your advertising. No more offers, please. But I still want my order, and to buy again."',
        rows: [
          { n: 'Newsletter list', d: 'Email address', a: 'Stop use', no: { Delete: 'If you erase it without a trace, the next import adds the address again. A mark "no advertising" prevents that.', Keep: 'Then the next newsletter goes out. The customer has just objected.', Restrict: 'Restriction is for data that is being checked. This is a clear no to one purpose.' }, hint: 'The customer objects to one purpose.' },
          { n: 'Profile for personal offers', d: 'Favorite topics, from past orders', a: 'Stop use', no: { Keep: 'This profile serves advertising too.', Delete: 'Possible, but not what was asked. The objection is against the <b>use</b>.' }, hint: 'What is this profile used for?' },
          { n: 'Shop account', d: 'Address and password hash', a: 'Keep', no: { Delete: 'The customer wants to buy again.' }, hint: 'The customer wants to buy again.' },
          { n: 'Order 5120', d: 'Not delivered yet', a: 'Keep', no: { Delete: 'Then the parcel never arrives.', 'Stop use': 'You need the address to deliver the parcel.' }, hint: 'The customer is waiting for the parcel.' },
        ],
        ask: { q: 'Letterbird sends the newsletter for Birchline. What has to happen?', o: [['Letterbird decides whether it stops', 'A processor does not decide. Who is the controller?'], ['Birchline tells Letterbird to stop', ''], ['The customer has to write to Letterbird', 'The customer gave the address to Birchline. Who gives Letterbird its instructions?']] },
        note: 'An objection to advertising <b>always</b> wins, without any weighing. Everything else goes on. The controller passes the stop on to its processor.' },
    ],
  },
  askHold: {
    q: 'A former employee announces a lawsuit. Mail is deleted automatically after 90 days, "as the policy requires". Why must IT stop this <b>today</b>, before any court has written?',
    o: [
      ['Because 90 days is too short for every company', false, 'It can be fine as a rule. What is special about this mail, since today?'],
      ['Because a hold begins as soon as a lawsuit is to be expected', true, 'From now on, each deleted mail may be evidence. If a court finds that it was lost on purpose, it can assume the worst.'],
      ['Because the former employee asked for a copy', false, 'Nobody asked for that here. What could the court ask for next year?'],
      ['Because deleted mail can always be restored', false, 'If that were true, there would be no hurry. What happens to mail that is 90 days old tomorrow?'],
    ],
  },
  recall: { id: '54', items: [
    ['A customer says "delete everything". Why may some data stay?', ['The right to be forgotten has exceptions:', 'A law requires the data, such as invoices', 'It is needed for a legal claim']],
    ['How do you tell a controller from a processor?', 'Ask who decides <b>why and how</b> the data is used. That is the controller. The processor works on its instructions.'],
    ['What is the difference between an attestation and an acknowledgement?', ['Look at what the signature says:', '<b>Attestation:</b> "This is true"', '<b>Acknowledgement:</b> "I have read this"']],
    ['Why is keeping all data forever not the safe choice?', 'What you have can be stolen, and must be handed over in a lawsuit. Privacy laws also ask you to delete what you no longer need.'],
    ['Police officers call the help desk and ask for the mail of a colleague. What do you do?', 'Hand over nothing yourself. Note the name, the time, and the request, and pass it to the legal department at once.'],
  ] },
};

export default {
  id: '5-4', minutes: 45,
  summary: 'Prove that rules are kept, and treat personal data the way the law asks. You work through four privacy requests, record by record.',
  data,
  widgets: { reqdesk: (el, d) => import('./fig-5-4.js').then(m => m.reqdesk(el, d)) },
  sections: [
    { id: 'train', title: 'Compliance training', covers: [0], html: `
<p class="lede">Compliance means keeping the rules, and being able to prove it. It starts with people who know the rules.</p>
${T(['Topic', 'What staff learn', 'A mistake that it prevents'], [
  ['<b>Data handling</b>', 'Who may see, send, print, store, and destroy which kind of data', 'Lena sends the customer list to a private mailbox'],
  ['<b>Anti-money laundering/counter-terrorism financing (AML/CTF)</b>', 'Know the customer, notice strange payments, report them inside the company', 'Dana refunds $8,000 to an unknown account'],
  ['<b>Anti-bribery</b>', 'No gift or favor to win a decision, also not through a middleman', 'A supplier pays for Marcus\'s vacation before the contract is given'],
])}
<h3>Two directions of dirty money</h3>
<ul><li><b>Money laundering</b> hides where money <b>comes from</b>. It is placed, moved around many times, and spent as if it were clean.</li>
<li><b>Terrorism financing</b> hides where money <b>goes</b>. The money can be clean at the start, such as donations.</li>
<li><b>Banks must report.</b> In the US, a suspicious activity report is due within 30 days, and the customer must not be told.</li></ul>
<div data-w="triage" data-d="aml"></div>
<div class="callout note"><b>Gifts at work</b> Typical company rules: a limit for the value, a register for all gifts, and ask <b>before</b> you accept. A gift during a purchase is a no.</div>` },
    { id: 'prove', title: 'Compliance monitoring', covers: [1], html: `
<p class="lede">An auditor does not ask whether you are good. An auditor asks for the paper. Two kinds of signatures are easy to mix up.</p>
${T(['', 'Acknowledge&shy;ment', 'Attestation'], [
  ['<b>Says</b>', '"I have received and read this"', '"This is true"'],
  ['<b>Proves</b>', 'That a person was told', 'That somebody responsible vouches for a fact'],
  ['<b>Signed by</b>', 'Every employee', 'A person with responsibility, or an independent auditor'],
  ['<b>Example</b>', '"I have read the acceptable use policy. Sam Keller"', '"All access to payroll was reviewed on December 1. Theo Novak"'],
  ['<b>If it is false</b>', 'The person can\'t say "nobody told me"', 'It can lead to dismissal, or to court'],
])}
<div data-w="ask" data-d="askAttest"></div>` },
    { id: 'cost', title: 'Consequences of non-compliance', covers: [2], html: `
<p class="lede">One leak often has several consequences. To name one, ask <b>who acts</b>.</p>
${T(['Consequence', 'Who acts', 'What happens'], [
  ['<b>Reputational damage</b>', 'Customers, the press', 'Trust is lost, and buyers go elsewhere'],
  ['<b>Financial</b>', 'Authorities, victims', 'Fines, compensation, repair costs'],
  ['<b>Legal</b>', 'Courts', 'Lawsuits, and sometimes criminal charges'],
  ['<b>Contractual</b>', 'Business partners', 'A penalty from the contract, or its end'],
  ['<b>Sanctions</b>', 'An authority or an industry body', 'Limits and exclusions, such as no public contracts'],
  ['<b>Loss of license</b>', 'The body that gave the permission', 'The work may not go on: a bank, a clinic, card payments'],
])}
<div data-w="pick" data-d="who"></div>
<div class="callout note"><b>How high can a fine be?</b> GDPR has two levels: up to 10 million euros or 2% of worldwide yearly sales, and up to 20 million or 4%. The <b>higher</b> amount counts.</div>` },
    { id: 'roles', title: 'Privacy: who decides', covers: [3], html: `
<p class="lede">Personal data is everything about a person who can be identified. The first question is who decides what happens to it.</p>
${T(['', 'Controller', 'Processor'], [
  ['<b>Decides</b>', '<b>Why and how</b> data is used', 'Nothing about the purpose'],
  ['<b>Works for</b>', 'Its own goals', 'The controller, on written instructions'],
  ['<b>Example</b>', 'Birchline Books', 'Letterbird, the newsletter service'],
  ['<b>After a breach</b>', 'Tells the authority, and if needed the people', 'Tells the controller without delay'],
  ['<b>At the end</b>', 'Answers for the whole chain', 'Returns or deletes the data'],
])}
<div data-w="ask" data-d="askRole"></div>
<div data-w="pflow" data-d="flow"></div>
<h3>Ownership inside the company</h3>
<p>GDPR knows no "owner" of data. Companies use the word for the people who take care of it:</p>
${T(['Role', 'Job', 'At Birchline'], [
  ['<b>Data owner</b>', 'A manager who is accountable for a set of data, and approves access', 'Grace Lin, for staff files'],
  ['<b>Data custodian</b>', 'Runs storage and backup', 'Marcus Bell\'s team'],
  ['<b>Data steward</b>', 'Keeps data correct and clearly described', 'Lena Ortiz, for customer names'],
  ['<b>Data subject</b>', 'The <b>person</b> the data is about', 'A customer in Dublin'],
])}
<h3>Opt-in or opt-out</h3>
${T(['', 'Opt-in', 'Opt-out'], [
  ['<b>If I do nothing</b>', 'Nothing happens', 'It happens'],
  ['<b>The box</b>', 'Empty, and I tick it', '"Stop selling my data" is my task'],
  ['<b>Typical for</b>', 'Consent under GDPR', 'Sale of data under the California law'],
])}
<div data-w="ask" data-d="askOpt"></div>` },
    { id: 'rights', title: 'Privacy: what people can ask for', covers: [3], html: `
<p class="lede">Each right answers another wish. Listen to the wish, and the right follows.</p>
${T(['Right', 'The wish', 'What you do', 'GDPR'], [
  ['<b>Right to be forgotten</b>', '"Delete it"', 'Delete, unless an exception applies', 'Article 17'],
  ['<b>Data correction</b>', '"It is wrong"', 'Fix it', 'Article 16'],
  ['<b>Processing restrictions</b>', '"Do not use it until you have checked"', 'Store it, but do not use it', 'Article 18'],
  ['<b>Processing prevention</b>', '"Stop using it for this"', 'Stop. For advertising, always', 'Article 21, objection'],
])}
<div class="callout note"><b>Processing prevention</b> CompTIA lists this name without a definition, and no law uses it. The right to object is the closest match.</div>
<h3>The clocks</h3>
${T(['Clock', 'Starts', 'Time'], [
  ['<b>GDPR: a person asks</b>', 'When the request arrives', 'One month. Two more if it is complex, and the person is told so'],
  ['<b>GDPR: a breach</b>', 'When the controller becomes aware', '72 hours to tell the authority, unless a risk to people is unlikely'],
  ['<b>HIPAA: a breach</b>', 'When it is discovered', 'At most 60 days to tell the patients'],
  ['<b>CCPA: a person asks</b>', 'When the request arrives', '45 days, and 45 more if needed'],
])}
<div data-w="ask" data-d="askClock"></div>
<div data-w="worked" data-d="example"></div>
<h3>Your turn</h3>
<p>Four requests wait in the inbox. Look for the reason behind every record:</p>
<div data-w="reqdesk" data-d="desk"></div>` },
    { id: 'legal', title: 'Legal compliance', covers: [4], html: `
<p class="lede">Three rules pull at the same data. One says keep it, one says delete it, and one says hand it over.</p>
${T(['', 'What it is', 'What you do'], [
  ['<b>Data retention requirements</b>', 'How long a law makes you keep data, and when privacy law wants it gone', 'Follow the schedule, and let the system delete on time'],
  ['<b>Legal hold</b>', 'The order to keep everything about a lawsuit or an investigation, running or expected', 'Stop all deletion for this data. The hold <b>beats</b> the schedule'],
  ['<b>Legal orders</b>', 'A demand from outside: subpoena, warrant, or court order', 'Hand over nothing yourself. Pass it to the legal department'],
])}
<ul><li><b>Subpoena:</b> hand over documents, or testify.</li>
<li><b>Warrant:</b> a judge allows a search.</li>
<li><b>Court order:</b> a court tells you to do something, or to stop.</li></ul>
<h3>What a legal hold looks like</h3>
<pre class="code">From: legal@birchline.example
To: IT, Sales
Subject: LEGAL HOLD, order 4471

Do NOT delete or change:
 - all emails about order 4471
 - the order in DB-01, and its backups
 - the laptop WS-SALES-03 (no reinstall)
Turn off automatic deletion TODAY.
Reply "read and understood" by Friday.
This is valid until we end it in writing.</pre>
<div data-w="ask" data-d="askHold"></div>
<h3>Laws and standards by name</h3>
${T(['Name', 'Protects', 'Applies to'], [
  ['<b>GDPR</b>', 'Personal data of people in the EU', 'Companies anywhere that sell to them or watch their behavior'],
  ['<b>CCPA</b>', 'Personal data of people in California', 'Larger companies that do business there'],
  ['<b>HIPAA</b>', 'Health data in the US', 'Clinics, health insurers, and their service companies'],
  ['<b>PCI DSS</b>', 'Payment card data', 'Everybody who handles cards. It is a <b>contract duty</b>, not a law'],
  ['<b>SOX</b>', 'Correct financial reports', 'Companies on US stock exchanges'],
  ['<b>GLBA</b>', 'Customer data at financial firms', 'US banks, lenders, insurers'],
])}` },
  ],
  traps: [
    'The right to be forgotten has exceptions: legal duties and legal claims are the most common.',
    'A legal hold beats the retention schedule and a request for deletion.',
    'The 72 hours start when the company becomes aware of the breach, not when the attack happened.',
    'PCI DSS is an industry standard that works through contracts. It is not a law.',
    'The controller decides why and how. A processor that decides for itself becomes a controller.',
    'Restriction means store, but do not use. It is not deletion.',
    'An acknowledgement says "I read it". An attestation says "it is true".',
    'A box that is already ticked is opt-out, not opt-in.',
  ],
  cards: [
    ['What does training in data handling cover?', 'Who may see, send, print, store, and destroy which kind of data.'],
    ['What does AML stand for in compliance training?', 'Anti-money laundering: rules against hiding where dirty money comes from.'],
    ['How does terrorism financing differ from money laundering?', 'It hides where the money goes. The money can be clean at the start.'],
    ['Why must a customer not be told about a suspicious activity report?', 'A warned person could hide the money and the traces.'],
    ['What is an attestation?', 'A signed statement by somebody responsible that something is true.'],
    ['What is an acknowledgement?', 'A person confirms that they received and read something.'],
    ['Name six consequences of non-compliance.', 'Reputational damage, financial, legal, contractual, sanctions, loss of license.'],
    ['A partner ends the contract after a violation. Which consequence?', 'Contractual.'],
    ['What is the right to be forgotten?', 'A person can ask for their data to be deleted, if no exception applies.'],
    ['Opt-in or opt-out: nothing happens until I say yes?', 'Opt-in.'],
    ['What are processing restrictions?', 'The data may be stored, but not used, for example while it is checked.'],
    ['What is the closest GDPR right to "processing prevention"?', 'The right to object (Article 21).'],
    ['What does a controller do?', 'It decides why and how personal data is used.'],
    ['What does a processor do?', 'It uses the data for the controller, on written instructions.'],
    ['Data owner or data custodian: who runs the backup?', 'The custodian. The owner is accountable and approves access.'],
    ['What is a data subject?', 'The person the data is about.'],
    ['How long does a company have to answer a GDPR request?', 'One month, plus two more if it is complex.'],
    ['How long does a controller have to report a breach under GDPR?', '72 hours after becoming aware of it.'],
    ['What is the highest GDPR fine?', '20 million euros or 4% of worldwide yearly sales, whichever is higher.'],
    ['How long does HIPAA give to tell patients about a breach?', 'At most 60 days after discovery.'],
    ['What is a legal hold?', 'The order to keep all data that matters for a lawsuit or investigation, running or expected.'],
    ['Legal hold or retention schedule: which one wins?', 'The legal hold.'],
    ['What do you do with a subpoena at the help desk?', 'Hand over nothing yourself. Pass it to the legal department and note time and sender.'],
    ['Is PCI DSS a law?', 'No. It is an industry standard that card companies enforce through contracts.'],
  ],
  quiz: [
    { q: 'A person in the EU asks a shop to delete all their data. Tax law requires the shop to keep invoices. What should the shop do?', o: ['Delete everything, because the right is absolute', 'Refuse the whole request, because of the tax law', 'Delete all but the invoices, and say why', 'Delete the invoices, and keep a paper copy of them'], a: 2, why: 'A legal duty is an exception, but only for the records it covers. The rest is deleted, and the person is told what stays.' },
    { q: 'An airline decides which passenger data it collects and why. A hosting company stores the data on its instructions. What is the hosting company?', o: ['The processor', 'The controller', 'The data subject', 'The data owner'], a: 0, why: 'It works on instructions and does not decide about the purpose. The airline is the controller.' },
    { q: 'A company expects a lawsuit about a product fault. Emails are deleted automatically after 60 days. What should happen FIRST?', o: ['Wait for the letter from the court', 'Delete the emails before the lawsuit begins', 'Ask each employee to print the important emails', 'Stop the automatic deletion of this data'], a: 3, why: 'The duty to preserve starts when a lawsuit is expected. Deleting evidence can be punished by the court.' },
    { q: 'After a breach, a hospital group finds this timeline. When does the time limit of GDPR for telling the authority start?', x: 'Mar 02 01:12  attacker signs in\nMar 04 03:40  data is copied\nMar 11 09:05  analyst confirms breach\nMar 13 16:00  report is finished', o: ['On March 2 at 01:12', 'On March 11 at 09:05', 'On March 4 at 03:40', 'On March 13 at 16:00'], a: 1, why: 'The 72 hours start when the controller becomes aware. Waiting for the finished report would be too late.' },
    { q: 'Each year, employees tick a box: "I have received and read the acceptable use policy." What is this?', o: ['An acknowledgement', 'An attestation of compliance', 'A legal hold', 'A sanction'], a: 0, why: 'It shows that the person was told. An attestation would claim that something is true, such as "all access was reviewed".' },
    { q: 'A payment company loses the right to process cards after it ignored security rules for years. Which consequence is described BEST?', o: ['Reputational damage', 'Loss of license', 'Opt-out', 'Data correction'], a: 1, why: 'It may no longer do this work. Its name suffers as well, but the text describes the lost permission.' },
    { q: 'A customer says that a debt in their record is not theirs. The company needs two weeks to check. How should the record be treated until then?', o: ['Deleted at once', 'Used as before', 'Sent to the customer\'s bank', 'Stored, but not used'], a: 3, why: 'This is a restriction of processing. Deleting would make the check impossible, and using it could harm the customer.' },
    { q: 'A cashier sees that a customer pays $9,800 in cash on four days in a row. What is the BEST action?', o: ['Ask the customer whether the money is stolen', 'Ignore it, because each payment is below the limit', 'Report it inside the company, and stay silent', 'Refuse the customer, and post a warning in the store'], a: 2, why: 'Splitting payments to stay under a limit is a sign of laundering. The customer must not be warned.' },
    { q: 'A supplier that wants a contract offers the IT manager tickets worth $2,000. Which training should have prepared the manager?', o: ['Anti-bribery', 'Data handling', 'Counter-terrorism financing', 'Data correction'], a: 0, why: 'A gift that could influence a decision is a bribe, whatever it is called.' },
    { q: 'A shop in the US sells only at home, and accepts credit cards. A consultant says that PCI DSS does not matter, because it is not a law. What is correct?', o: ['It is a US law, so the shop must follow it', 'It applies only to banks and card makers', 'It applies only if the shop also sells to the EU', 'It applies through the contract for accepting cards'], a: 3, why: 'The card companies require it by contract from everybody who handles card data. A violation can cost the right to accept cards.' },
    { q: 'A newsletter service uses the addresses of its client to advertise its own software. Which statement is correct?', o: ['It acts as a processor, because it holds the data', 'It acts as a controller, as it sets the purpose', 'It is the data subject, because it sends the mail', 'It needs no permission, because the client has one'], a: 1, why: 'Whoever decides why data is used is a controller. The permission of the client covers only the newsletter of the client.' },
    { q: 'Read the message. What should the administrator do with the 90-day deletion rule for this mailbox?', x: 'Subject: Preservation notice\nKeep all mail of a.reed from 2025\nuntil further notice from Legal.', o: ['Leave it on, because it is company policy', 'Leave it on, but make a copy of the last week', 'Turn it off until the legal department ends the hold', 'Turn it off for 90 days, then turn it on again'], a: 2, why: 'A legal hold beats the retention schedule, and only the legal department ends it. A fixed date would be a guess.' },
    { q: 'Which two are examples of opt-in?', o: ['A box that is already ticked', 'An empty box that the user ticks', 'Emails until the user unsubscribes', 'A button "Yes, share my location"', 'Sharing data unless the user objects'], a: [1, 3], why: 'With opt-in, the person acts first. In the other cases, something happens until the person stops it.' },
    { q: 'An officer phones the help desk and asks for the sign-in records of an employee, "very urgent". What should the technician do?', o: ['Send the records, because the police may ask', 'Pass the request to the legal department', 'Delete the records to protect the employee', 'Tell the employee about the investigation'], a: 1, why: 'The caller may be false, and even a real request has to be checked by legal. Deleting records could be a crime.' },
    { q: 'A company keeps all customer data forever, "to be on the safe side". What is the main problem?', o: ['Backups can\'t store data for that long', 'Old data can\'t be encrypted any more', 'Unneeded data adds to the risk', 'The data belongs to the backup administrator'], a: 2, why: 'Privacy laws ask for deletion when data is no longer needed. And what is not there can\'t leak.' },
    { q: 'Which statement is an attestation?', o: ['"All servers were patched by May 31. M. Bell"', '"I have received the BYOD policy. S. Keller"', '"Please review the new password rules"', '"The training starts on Monday at 9:00"'], a: 0, why: 'A responsible person confirms a fact that others rely on. The second one only confirms that something was received.' },
  ],
};
