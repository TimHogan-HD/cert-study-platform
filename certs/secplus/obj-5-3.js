// Lesson 5.3: choosing, binding, and watching vendors. The document desk is shared with lesson 5.1 (fig-5-1.js). All companies are made up.
const C = { ask: '#3451d1', check: '#8e4ec6', sign: '#d4890b', watch: '#0e9f8e', end: '#c8333b', doc: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline wants another company to run its online shop. One year later, that company is hacked, and customers call Birchline. Nobody there knows what was agreed. What should have been done, and when?',
    idea: 'You can hand over the <b>work</b>, but not the <b>responsibility</b>. So everything you will need on a bad day has to be settled before you sign.',
    points: ['<b>Choose</b> with open eyes', '<b>Write down</b> what each side owes', '<b>Keep checking</b> what you were promised', '<b>Know how to leave</b>'],
    know: ['Pick the right request: RFI, RFP, RFQ, or EOI', 'Name an agreement by reading its clauses', 'Work out how much downtime an SLA allows', 'Say what a right to audit gives you', 'Spot what is missing in the rules for a penetration test'],
  },
  life: {
    title: 'One vendor, from the first call to the last day', rows: [
      ['Ask', 'Information first, then offers', 'Birchline knows little about hosting, so it sends an RFI. Then it describes the problem in an RFP and asks for full offers.', C.ask],
      ['Check', 'Secrecy and due diligence', 'Before anybody shows plans, both sides sign an NDA. Then Priya reads reports, references, and the history of breaches.', C.check],
      ['Sign', 'Three papers', 'An MSA for the general terms, an SOW for the move of the shop, and an SLA for the promised availability.', C.sign],
      ['Watch', 'Monitoring', 'Birchline measures the availability itself, and assesses the vendor again every year.', C.watch],
      ['Leave', 'Return and delete', 'The data comes back in an open format. The vendor deletes its copies, and Omar closes its accounts.', C.end],
    ],
    end: 'Real purchases skip steps or change the order. What matters is that each question is answered <b>before</b> you depend on the vendor.',
  },
  askReq: {
    q: 'Marcus wants someone to watch the network at night. Marcus does not know which kinds of service exist, or what they cost. Why is an RFQ the wrong start?',
    o: [
      ['Because an RFQ is only for hardware', false, 'You can also ask the price of a service. What does Marcus have to know before asking for a price?'],
      ['Because an RFQ asks for the price of something you can already describe exactly', true, 'Marcus can\'t describe it yet, so the prices would be for different things. An <b>RFI</b> comes first: what exists, and how does it work?'],
      ['Because an RFQ binds the buyer to the cheapest offer', false, 'Asking for a price does not oblige you to buy. Think about what the vendors would have to guess.'],
      ['Because an RFQ must follow an SLA', false, 'An SLA is part of a contract, so it comes later. What is missing at the very beginning?'],
    ],
  },
  requests: {
    title: 'Which request fits?', buckets: ['EOI', 'RFI', 'RFP', 'RFQ'], items: [
      ['"40 laptops, model X2, delivered in May. Your price?"', 'RFQ', 'Everything is fixed except the price.'],
      ['"Our tills fail too often. Propose a solution, with price and staff"', 'RFP', 'The problem is known. The solution is up to the vendor.'],
      ['"Which ways are there to store backups in the cloud?"', 'RFI', 'You collect information. Nobody makes an offer yet.'],
      ['"We plan a new warehouse. Who would like to take part? Reply by March 1"', 'EOI', 'You only find out who is interested.'],
      ['"Offers are rated: 60% quality, 40% price"', 'RFP', 'Full offers are compared by more than the price.'],
      ['"200 door badges, white, with chip type B. Price per piece?"', 'RFQ', 'An exact product, so only the price is open.'],
      ['"Tell us how you protect customer data, and what you could offer"', 'RFI', 'You learn about the vendor and the market.'],
    ],
  },
  dd: {
    id: '53-dd', title: 'Due diligence on Harborline Hosting', q: 'Priya has collected these findings. <b>Which ones need an answer before Birchline signs?</b>', cols: ['Finding', 'Source'],
    rows: [
      { c: ['The head of sales is the sister of Marcus Bell, who will choose the vendor', 'A colleague'], hit: true, why: 'A conflict of interest. Marcus declares it, and somebody else decides.' },
      { c: ['The SOC 2 report covers the email product, not the hosting', 'SOC 2 report, section "scope"'], hit: true, why: 'The proof is about something you do not buy.' },
      { c: ['A certificate for ISO 27001 covers the hosting and is valid until 2028', 'Certificate'], hit: false, why: 'Right scope, still valid. This speaks for the vendor.' },
      { c: ['The company has lost money three years in a row', 'Yearly report'], hit: true, why: 'If it closes, your shop goes offline. Ask, and plan an exit.' },
      { c: ['The office is small and has no reception', 'Visit'], hit: false, why: 'It says little about security. The data center matters more.' },
      { c: ['Backups go to a subcontractor. The name and the country are not given', 'Answer to question 14'], hit: true, why: 'You must know who holds your data, and which law applies there.' },
      { c: ['Two customers of the same size are satisfied', 'References'], hit: false, why: 'Good news. Still check the rest.' },
    ],
    ok: 'Each of the four can cost you later: a biased choice, a proof without value, a vendor that disappears, and data in unknown hands.',
  },
  example: {
    title: 'Was the promise kept?', q: 'A mail provider promises 99.9% for each month. Its report for November says: "99.95%, all good." This case is made up.',
    rows: [
      ['November has 30 days. The contract allows 0.1% downtime.', '30 days x 24 hours x 60 minutes are 43,200 minutes. 0.1% of that is 43.2.', 'Limit: <b>43.2 minutes</b> in this month.'],
      ['Your own monitoring counted 90 minutes without mail.', 'More than the report says. But is everything counted that way? Read the exceptions in the contract first.', 'Look up what does <b>not</b> count.'],
      ['The contract leaves out planned maintenance. 40 of the 90 minutes were announced.', '90 minus 40 are 50 minutes. That is still more than 43.2.', 'The promise was <b>broken</b>. Send your log and claim the credit.'],
    ],
    end: 'turn the percentage into minutes, take away the exceptions, and compare with your <b>own</b> measurement.',
  },
  askSla: {
    q: 'A hospital picks the provider with the higher promise: 99.99%, or 10% of the monthly fee back. Its director says: "Now we can\'t have a long outage." What is wrong?',
    o: [
      ['An SLA sets a price for an outage. It does not prevent it', true, 'If the provider fails for a day, the hospital gets 10% back and has still been offline for a day. It needs a plan of its own.'],
      ['99.99% is a lower promise than 99.9%', false, 'It is higher: about 4 minutes a month and not 43. What happens if the provider misses it anyway?'],
      ['An SLA is not binding', false, 'It is part of a contract, so it binds. But what exactly does the hospital get when it is broken?'],
      ['Nothing, the provider has to keep its promise', false, 'It should. But machines fail in spite of contracts. What does the hospital have on that day?'],
    ],
  },
  desk: {
    title: 'Read the clause, name the agreement', end: 'All texts are made up and shortened. Whether a paper is binding depends on its wording, not on its title.',
    kinds: ['SLA', 'SLO', 'MOU', 'MOA', 'NDA', 'MSA', 'SOW'],
    kindWhy: {
      SLA: 'An SLA promises a <b>level</b> that you can measure, such as 99.9%, and says what happens if it is missed. Is there one here?',
      SLO: 'An SLO is only a target number that a team sets for itself. This is a paper between two sides.',
      MOU: 'An MOU speaks of wishes: "intend to", "if possible". Nobody owes anything. Is this paper really so open?',
      MOA: 'In an MOA, both sides share a joint task, and each one has its own duty. Is that the case here?',
      NDA: 'An NDA is about one thing: keeping information secret. Is that the main topic here?',
      MSA: 'An MSA holds general terms for all later work. Is this text general, or about one matter?',
      SOW: 'An SOW buys one project: tasks, dates, price. Do you see all of these?',
    },
    docs: [
      { k: 'd1', kind: '', c: C.doc, t: 'Paper 1', by: 'Birchline Books and Harborline Hosting', lines: [
        ['a1', 'The shop server is available for 99.9% of each calendar month.'], ['a2', 'It is measured once a minute from outside. Planned maintenance on Sundays from 02:00 to 04:00 does not count.'], ['a3', 'Urgent tickets are answered within 1 hour, day and night.'], ['a4', 'If the availability is missed, the customer gets back 10% of the monthly fee.']] },
      { k: 'd2', kind: '', c: C.doc, t: 'Paper 2', by: 'Birchline Books and Harborline Hosting', lines: [
        ['b1', 'Each side may show the other its plans, prices, and test results.'], ['b2', 'During the talks, the other side uses them only to prepare or to judge an offer.'], ['b3', 'They stay secret for five years, even if no contract follows.'], ['b4', 'Information that is already public is not covered.']] },
      { k: 'd3', kind: '', c: C.doc, t: 'Paper 3', by: 'Birchline Books and Harborline Hosting', lines: [
        ['c1', 'These terms apply to every project that the two sides agree on later.'], ['c2', 'Invoices are paid within 30 days.'], ['c3', 'Once a year, the customer or its auditor may inspect systems and records.'], ['c4', 'At the end, the supplier returns all data in an open format and deletes its copies.']] },
      { k: 'd4', kind: '', c: C.doc, t: 'Paper 4', by: 'Birchline Books and Harborline Hosting', lines: [
        ['e1', 'The supplier moves shop.birchline.example to the new servers.'], ['e2', 'Ready for testing on June 1, live on June 30.'], ['e3', 'Price: $18,000. Half at the start, half after acceptance.'], ['e4', 'Not included: changes to the design of the shop.']] },
      { k: 'd5', kind: '', c: C.doc, t: 'Paper 5', by: 'Birchline Books and Riverside Library', lines: [
        ['f1', 'Both sides want more people in the neighborhood to read.'], ['f2', 'They intend to hold events together, if staff and time allow.'], ['f3', 'Neither side owes the other money or services.'], ['f4', 'Each side can leave at any time by email.']] },
      { k: 'd6', kind: '', c: C.doc, t: 'Paper 6', by: 'Birchline Books and Lakeside Toys', lines: [
        ['g1', 'Both companies share the emergency generator in the warehouse.'], ['g2', 'Birchline pays for the fuel. Lakeside Toys tests the generator every month.'], ['g3', 'Each side names one contact person.'], ['g4', 'This runs until December 31, 2027.']] },
    ],
    tasks: [
      { id: '53-1', t: 'Outage', doc: 'd1', name: 'SLA', want: 'a4', q: 'In June, the shop was down for <b>60 minutes</b> on a Tuesday. What does Birchline get?', hint: 'First ask whether the promise was broken. Then look for what follows.',
        near: { a1: 'This is the promise. 60 minutes is more than the 43.2 it allows, so it was broken. What follows from that?', a2: 'A Tuesday is not the planned maintenance, so all 60 minutes count. And then?' }, note: 'It is an <b>SLA</b>: a level, how it is measured, and what happens if it is missed. 60 minutes is over the limit, so 10% comes back.' },
      { id: '53-2', t: 'Secret', doc: 'd2', name: 'NDA', want: 'b3', q: 'The talks with Harborline failed. May Marcus describe their network plans to a friend <b>next year</b>?', hint: 'The talks are over. Look for a line about the time after them.',
        near: { b2: 'This is about the time during the talks. They are over now.', b4: 'Are the plans public? Marcus saw them only in the talks.' }, note: 'It is an <b>NDA</b>, here in both directions. The answer is no, for five years. An NDA can\'t stop a leak, but it gives you the right to sue.' },
      { id: '53-3', t: 'Inspection', doc: 'd3', name: 'MSA', want: 'c3', q: 'Priya wants to see how Harborline protects the data. The vendor says: "<b>Nobody comes in here.</b>" Which line helps?', hint: 'Look for a line that gives Birchline a right to look.',
        near: { c4: 'Important on the last day. Priya wants to look today.', c1: 'This says that the terms are valid for all projects. Which term does Priya need?' }, note: 'This clause is a <b>right to audit</b>. It stands in the <b>MSA</b>, so it is valid for every later project. Without it, Priya could only ask politely.' },
      { id: '53-4', t: 'New design', doc: 'd4', name: 'SOW', want: 'e4', q: 'Lena asks Harborline to change the colors of the shop during the move. The vendor wants <b>extra money</b>. Which line decides?', hint: 'Is the wish part of the work that was bought?',
        near: { e1: 'Moving the shop was bought. Does it say anything about colors?', e3: 'This is the price of the agreed work. Do the colors belong to it?' }, note: 'It is a <b>SOW</b>: one project, with tasks, dates, and a price. It also says what is <b>not</b> included, and that avoids the dispute.' },
      { id: '53-5', t: 'Canceled', doc: 'd5', name: 'MOU', want: 'f3', q: 'The library cancels an evening. Nora wants the library to <b>pay for the posters</b>. Which line answers Nora?', hint: 'Nora wants money. Which line speaks of money?',
        near: { f2: 'This explains why canceling is allowed: "if staff and time allow". But who pays?', f4: 'The library cancels one evening. It does not leave.' }, note: 'It is an <b>MOU</b>: a common goal and good intentions. "Intend to" and "neither side owes" are the typical words.' },
      { id: '53-6', t: 'Generator', doc: 'd6', name: 'MOA', want: 'g2', q: 'The generator did not start. It had not been tested since summer. <b>Whose task was the test?</b>', hint: 'Look for a line that gives each side its own duty.',
        near: { g1: 'Both use it. But who does what?', g3: 'A contact person is someone to call. Who had to test?' }, note: 'It is an <b>MOA</b>: a joint matter, and a clear duty for each side. An MOU would only say that both want a working generator.' },
    ],
  },
  askLock: {
    q: 'A cloud service costs half as much as the others. Your data can be exported only in a format that no other product reads. Why is this offer perhaps the <b>most expensive</b>?',
    o: [
      ['Because the format needs more storage space', false, 'Space is cheap. Think about the day on which the vendor doubles the price.'],
      ['Because private formats are against the law', false, 'They are allowed. The problem shows only when you want to go. What then?'],
      ['Because leaving would cost more than staying at any price', true, 'This is <b>vendor lock-in</b>. The vendor can raise prices, and you can\'t go. An open format and a tested export keep the door open.'],
      ['Because cheap services are always insecure', false, 'Price alone says little about security. Look at what the text says about the export.'],
    ],
  },
  askBreach: {
    q: 'The company that sends Birchline\'s newsletter was hacked, and customer addresses are public. A colleague says: "That is their problem." What do you answer?',
    o: [
      ['Right, because the hack happened in their network', false, 'The place is right. But to whom did the customers give their addresses?'],
      ['Right, if the contract includes an SLA', false, 'An SLA covers availability and response times. Who has to explain the leak to the customers?'],
      ['Wrong, because Birchline chose the cheapest vendor', false, 'Nobody said that. And even the best vendor can be hacked. Who stays responsible?'],
      ['Wrong, because the customers gave their data to Birchline', true, 'The work was handed over, the responsibility was not. So look up in the <b>vendor registry</b> what data they hold, call the contact, and inform the people affected.'],
    ],
  },
  askRoe: {
    q: 'A penetration tester is hired for <code>shop.birchline.example</code>. During the test, the tester finds a way into the payroll server, which the rules do not name. What is right?',
    o: [
      ['Go on, because attackers would do the same', false, 'An attacker has no permission at all. What makes the tester different from one?'],
      ['Stop there, and call the contact named in the rules', true, 'Outside the scope there is no permission, so it could be a crime. Birchline can extend the scope in writing.'],
      ['Go on, but leave it out of the report', false, 'That hides a real problem and does not make the access legal. Who may allow more?'],
      ['Repair the payroll server at once', false, 'A tester who changes systems can break them. Who has to decide about the next step?'],
    ],
  },
  limits: {
    title: 'What limits the choice?', items: [
      { q: 'The vendor stores all data in a country whose courts can demand access to it.', o: ['Geography and jurisdiction', 'Staffing', 'Vendor lock-in', 'Environment'], a: 0, why: 'The place of the data decides whose laws and courts apply.' },
      { q: 'The new security agent does not run on the old label printer PC.', o: ['Financial', 'Environment', 'Assurance mechanisms', 'Staffing'], a: 1, why: 'The systems you have limit what you can use.' },
      { q: 'A cheap tool sends 300 alerts a day, and there is one technician.', o: ['Jurisdiction', 'Vendor lock-in', 'Staffing', 'Legal and regulatory'], a: 2, why: 'A tool that nobody can watch protects nothing.' },
      { q: 'The vendor refuses any audit and offers only a friendly letter.', o: ['Resource availability', 'Environment', 'Financial', 'Assurance mechanisms'], a: 3, why: 'You can\'t get enough proof that its controls work.' },
      { q: 'The test system is free only in July, but the project starts in May.', o: ['Resource availability', 'Jurisdiction', 'Vendor lock-in', 'Assurance mechanisms'], a: 0, why: 'Budget, hardware, and time are resources.' },
    ],
  },
  recall: { id: '53', items: [
    ['How do you tell an RFP from an RFQ?', ['Ask what the buyer already knows:', '<b>RFP:</b> the problem. Vendors propose a solution', '<b>RFQ:</b> the exact product. Vendors name a price']],
    ['An SLA promises 99.9%. What does that mean for a month of 30 days?', '43,200 minutes x 0.1% = 43.2 minutes of downtime are allowed. More than that breaks the promise.'],
    ['Why do companies sign an MSA and an SOW, and not one large contract?', 'General terms are negotiated once, in the MSA. Each new project then needs only a short SOW.'],
    ['Why must a right to audit be in the contract before you sign?', 'Afterwards, the vendor has no reason to agree. Without the clause, you can only ask.'],
    ['What do rules of engagement protect, and whom?', ['Both sides:', 'The <b>customer</b>, from damage and surprises', 'The <b>tester</b>, because the permission is in writing']],
  ] },
};

export default {
  id: '5-3', minutes: 45,
  summary: 'Choose a vendor, bind it with the right agreement, and keep checking. You read six papers, find the clause that decides, and name the agreement.',
  data,
  widgets: { docdesk: (el, d) => import('./fig-5-1.js').then(m => m.docdesk(el, d)) },
  sections: [
    { id: 'choose', title: 'Choose a vendor', covers: [0], html: `
<p class="lede">Which request you send depends on one question: <b>how much do you already know?</b></p>
${T(['Request', 'You know', 'You ask for', 'You compare'], [
  ['<b>EOI</b>', 'You will need somebody', 'Are you interested, and able?', 'Who gets on the list'],
  ['<b>RFI</b>', 'Little about the market', 'Information, options, rough prices', 'Ways to solve it'],
  ['<b>RFP</b>', 'The problem, not the solution', 'A full solution with price, terms, and staff', 'Quality and price'],
  ['<b>RFQ</b>', 'Exactly what you want', 'A price', 'The price'],
])}
<div data-w="ask" data-d="askReq"></div>
<div data-w="sorter" data-d="requests"></div>
<h3>Look before you sign</h3>
<ul><li><b>Due diligence</b> is the research before the contract: finances, breaches in the past, certificates, insurance, references, subcontractors, place of the data.</li>
<li><b>Conflict of interest</b> means that somebody who decides also gains from the decision. Cure: declare it, and let others decide.</li></ul>
<div data-w="triage" data-d="dd"></div>` },
    { id: 'agree', title: 'Seven kinds of agreements', covers: [1], html: `
<p class="lede">The names look alike. The typical words in them do not.</p>
${T(['Agreement', 'Purpose', 'Binding?', 'Typical words'], [
  ['<b>SLA</b>', 'A promised level of service, and what follows if it is missed', 'Yes', '99.9%, credit, within 1 hour'],
  ['<b>SLO</b>', 'The target number, often only inside the team', 'Not by itself', 'our goal is'],
  ['<b>MOU</b>', 'A common wish', 'Usually not', 'intend to, if possible'],
  ['<b>MOA</b>', 'A joint task with duties for each side', 'Often', 'each side shall'],
  ['<b>NDA</b>', 'Keep information secret', 'Yes', 'confidential, five years'],
  ['<b>MSA</b>', 'General terms for all later work', 'Yes', 'applies to all projects'],
  ['<b>SOW</b>', 'One project: tasks, dates, price', 'Yes, under the MSA', 'deliver by June 30'],
])}
<ul><li><b>MSA has a twin.</b> A <i>managed service account</i> is a Windows account and has nothing to do with contracts.</li>
<li><b>MOU or MOA?</b> Sources differ on how far they bind. Look at the content: a wish, or a duty for each side.</li></ul>
<div data-w="steps" data-d="life"></div>
<h3>What 99.9% means</h3>
<p>A percentage sounds perfect until you turn it into minutes:</p>
${T(['Promise', 'In 30 days', 'In a year'], [
  ['<b>99%</b>', '7 hours 12 minutes', '3.65 days'],
  ['<b>99.9%</b>', '43.2 minutes', '8.76 hours'],
  ['<b>99.95%</b>', '21.6 minutes', '4.38 hours'],
  ['<b>99.99%</b>', '4.3 minutes', '53 minutes'],
])}
<div class="callout note"><b>SLO and SLA together</b> A team promises 99.9% to customers (SLA), and aims at 99.95% (SLO). So it notices a problem <b>before</b> the promise is broken.</div>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askSla"></div>` },
    { id: 'desk', title: 'Read the papers', covers: [1, 2], html: `
<p class="lede">Six papers without a title, and six disputes. Find the line that decides, and name the kind of agreement.</p>
<div data-w="docdesk" data-d="desk"></div>` },
    { id: 'limits', title: 'What limits your choice', covers: [3], html: `
<p class="lede">The best product on paper is often not the best for you. Check these eight limits before you compare features.</p>
${T(['Limit', 'Question', 'Example'], [
  ['<b>Staffing limitations</b>', 'Who will run and watch it?', 'One technician for 40 vendors'],
  ['<b>Resource availability</b>', 'Do we have the money, hardware, and time?', 'The test system is free only in July'],
  ['<b>Environment</b>', 'Does it fit our systems and places?', 'No agent for the old label PC'],
  ['<b>Legal and regulatory factors</b>', 'Does a law forbid or require something?', 'Health data needs a special contract with the vendor'],
  ['<b>Geography and jurisdiction</b>', 'Where is the data, and whose law applies?', 'Backups in another country'],
  ['<b>Financial, return on investment (ROI)</b>', 'Is the benefit larger than the cost?', 'See the sum below'],
  ['<b>Vendor lock-in</b>', 'Can we leave again?', 'Export only in a private format'],
  ['<b>Assurance mechanisms</b>', 'How much proof can we get?', 'No audit, only a letter'],
])}
<h3>ROI in one line</h3>
<p>A service costs $20,000 a year and prevents losses of $50,000:</p>
<pre class="code">ROI = (benefit - cost) / cost
    = ($50,000 - $20,000) / $20,000
    = 1.5, or 150%</pre>
<div data-w="ask" data-d="askLock"></div>
<div data-w="pick" data-d="limits"></div>` },
    { id: 'watch', title: 'Keep checking', covers: [2], html: `
<p class="lede">A vendor that was good on the day you signed can be bad a year later. Six tools show you in time.</p>
${T(['Tool', 'What you get', 'Watch out'], [
  ['<b>Right to audit</b>', 'A clause that lets you or your auditor inspect', 'Large cloud providers usually offer reports, not visits'],
  ['<b>Service-level monitoring</b>', 'Your own measurement of availability and response', 'Do not rely only on the vendor\'s report'],
  ['<b>Vendor registry</b>', 'One list of all vendors', 'Only useful if somebody keeps it current'],
  ['<b>Vendor assessment</b>', 'Questions, evidence, and interviews, before signing and then regularly', 'More often for vendors with a high risk'],
  ['<b>Compliance attestation</b>', 'Signed proof, such as a SOC 2 Type 2 report', 'Read the scope, the period, and the exceptions'],
  ['<b>Penetration testing</b>', 'A summary of their test, or your own test', 'Your own test needs their written permission'],
])}
<h3>Your own measurement</h3>
<p>This made-up monitor asks the shop for a page every minute. Two lines from June:</p>
<pre class="code">2026-06-16T14:19:00Z shop.birchline.example status=200 month=99.94 promised=99.90 OK
2026-06-16T14:52:00Z shop.birchline.example <b>status=503</b> month=99.86 promised=99.90 <b>BREACH</b></pre>
<h3>The vendor registry</h3>
<p>When a vendor is hacked, this list tells you within a minute what is affected:</p>
${T(['Vendor', 'Owner', 'Holds', 'Risk', 'Contract ends', 'Checked'], [
  ['<b>Harborline Hosting</b>', 'Nora Patel', 'Shop, customer accounts', 'High', 'June 2028', 'May 2026'],
  ['<b>Letterbird</b> (newsletter)', 'Lena Ortiz', 'Names, email addresses', 'Medium', 'March 2027', 'March 2026'],
  ['<b>Green Clean</b> (cleaning)', 'Grace Lin', 'Door badges', 'Low', 'Yearly', 'January 2025'],
])}
<div data-w="ask" data-d="askBreach"></div>` },
    { id: 'roe', title: 'Rules of engagement', covers: [4], html: `
<p class="lede">A penetration test is an attack with permission. The rules of engagement are that permission, in detail and in writing.</p>
<pre class="code">RULES OF ENGAGEMENT, web shop test
<b>Scope</b>      shop.birchline.example
           (172.16.50.10)
<b>Off limits</b> all other systems,
           data of customers
<b>When</b>       January 11 to 15, 2027
           20:00 to 02:00
<b>Allowed</b>    scans, web attacks
<b>Forbidden</b>  overload, phishing,
           changing data
<b>Emergency</b>  Priya Raman, 555-0117.
           Stop at once
<b>Data found</b> encrypt, delete after
           the report
<b>Report</b>     January 29. Critical
           flaws the same day
<b>Signed</b>     Ada Brooks, CEO</pre>
${T(['Paper', 'Answers'], [
  ['<b>Rules of engagement</b>', 'How does the test run?'],
  ['<b>SOW</b>', 'What is bought, and for how much?'],
  ['<b>Authorization letter</b> <span class="tag">beyond</span>', 'What do I show the guard or the police?'],
])}
<div data-w="ask" data-d="askRoe"></div>
<div class="callout trap"><b>Exam trap</b> The person who signs must have the authority. If the system runs at a hosting company, you need the rules of that company too.</div>` },
  ],
  traps: [
    'RFP asks for a solution. RFQ asks for a price.',
    'An SLA does not prevent an outage. It says what you get for one.',
    'An SLO is a target. An SLA is a promise to a customer.',
    'An MOU states intentions. An MOA gives each side duties.',
    'The MSA holds the general terms, and the SOW describes one project.',
    'Handing over the work does not hand over the responsibility.',
    'Without a right to audit in the contract, you can only ask the vendor for proof.',
    'A penetration test without a written scope and signature is an attack.',
  ],
  cards: [
    ['When do you send an RFI?', 'When you know little about the market and want information.'],
    ['When do you send an RFP?', 'When you know the problem and want full solutions with a price.'],
    ['When do you send an RFQ?', 'When you know exactly what you want and need only a price.'],
    ['What is an expression of interest?', 'The first step: who is interested and able? It is not an offer.'],
    ['What is due diligence?', 'Research about a vendor before you sign: finances, breaches, certificates, references, subcontractors.'],
    ['What is a conflict of interest?', 'Somebody who decides also gains from the decision.'],
    ['What does an SLA contain?', 'A service level, how it is measured, and what happens if it is missed.'],
    ['SLA or SLO: which one is the internal target?', 'The SLO. It is often stricter than the SLA.'],
    ['How much downtime does 99.9% allow in 30 days?', '43.2 minutes'],
    ['What is an MOU?', 'A statement that two sides intend to work together. Usually not binding.'],
    ['What is an MOA?', 'An agreement on a joint task, with specific duties for each side.'],
    ['What does an NDA do?', 'It obliges people to keep information secret, one-way or both ways.'],
    ['What is an MSA in contracts?', 'The general terms for all later work with a vendor.'],
    ['What is in an SOW?', 'One project: tasks, deliverables, dates, and price.'],
    ['What is a right to audit?', 'A contract clause that lets you or your auditor inspect the vendor.'],
    ['What does a vendor registry tell you?', 'Who your vendors are, what data they hold, who is the owner, and when the contract ends.'],
    ['What is a compliance attestation?', 'Signed proof that a vendor meets a standard, such as a SOC 2 report.'],
    ['What is vendor lock-in?', 'Leaving a vendor costs so much that you have to stay.'],
    ['How do you calculate ROI?', '(Benefit minus cost) divided by cost.'],
    ['Why does jurisdiction matter for a cloud service?', 'The place of the data and of the vendor decides whose laws and courts apply.'],
    ['What do rules of engagement contain?', 'Scope, times, allowed methods, contacts, emergency stop, handling of data, and a signature.'],
    ['What are assurance mechanisms?', 'The ways to get proof that a vendor\'s controls work, such as audits and reports.'],
  ],
  quiz: [
    { q: 'A company wants to replace its phone system. It can describe its needs, but not which product would meet them. It wants full offers with price, staff, and schedule. Which document should it send?', o: ['RFQ', 'NDA', 'RFP', 'SLO'], a: 2, why: 'An RFP describes the problem and asks for complete solutions. An RFQ fits only if the exact product is known.' },
    { q: 'An organization knows that it needs 300 licenses of one specific product and wants to compare what they cost. What fits BEST?', o: ['RFQ', 'RFI', 'EOI', 'MOU'], a: 0, why: 'Everything is fixed except the price, so a request for a quote is enough. An RFI collects general information.' },
    { q: 'A provider promises 99.9% availability in a month of 30 days. The log shows these outages, none of them planned. What is true?', x: 'June  3   12 minutes\nJune 14   25 minutes\nJune 22    9 minutes\ntotal     46 minutes', o: ['The SLA was met, because no outage was long', 'The SLA was met, because 60 minutes are allowed', 'The SLA covers response times only', 'The SLA was missed, because 43.2 minutes are allowed'], a: 3, why: '0.1% of 43,200 minutes is 43.2. The total counts, not the single outage.' },
    { q: 'Two universities write that they "intend to share research on malware, as far as time and budget permit". No duties and no payments are named. What is this?', o: ['An SOW', 'An MOU', 'An SLA', 'An MSA'], a: 1, why: 'Intentions without duties are typical for an MOU. An SOW would name tasks, dates, and a price.' },
    { q: 'Before a vendor shows its unpublished network plans to a customer, both want to make sure that nothing is passed on. What should they sign FIRST?', o: ['NDA', 'SOW', 'SLA', 'MOA'], a: 0, why: 'An NDA obliges both sides to keep the information secret. The other papers describe services or tasks.' },
    { q: 'A company will buy many small projects from the same consulting firm over the next years. It wants to negotiate liability and payment only once. Which pair fits?', o: ['An NDA, and an SLO for each project', 'An RFI, and an RFQ for each project', 'An MOU, and an SLA for each project', 'An MSA, and an SOW for each project'], a: 3, why: 'The MSA holds the general terms. Each SOW then adds the tasks, dates, and price of one project.' },
    { q: 'A vendor refuses to let a customer check its data center. The customer has signed a contract. What was MOST likely forgotten?', o: ['An expression of interest', 'A right-to-audit clause', 'A service-level objective', 'A return on investment'], a: 1, why: 'Without this clause, the customer has no right to inspect. An SLO is a target for the service.' },
    { q: 'A payroll provider reports a breach. A company wants to know at once which of its data the provider holds, and who is responsible for the contract. Where should it look?', o: ['In the vendor registry', 'In the rules of engagement', 'In the latest RFP', 'In the SLO of the provider'], a: 0, why: 'The registry lists each vendor with its owner, data, and access. Rules of engagement belong to a penetration test.' },
    { q: 'Look at the paper below. What is missing MOST?', x: 'PENETRATION TEST\nTester:   Northgate Security\nWhen:     March 1 to 5, 22:00 to 04:00\nMethods:  scans, web attacks\nContact:  555-0133\nSigned:   CEO', o: ['The name of the scanner', 'The price of the test', 'The systems that are in scope', 'The SLA of the tester'], a: 2, why: 'Without a scope, nobody knows which systems may be attacked, and which are off limits. The price belongs in the SOW.' },
    { q: 'The person who selects a new cloud provider owns shares in one of the bidders. What is the BEST next step?', o: ['Choose another bidder to be safe', 'Declare it and leave the decision to others', 'Ask that bidder for a discount', 'Continue, because shares are a private matter'], a: 1, why: 'This is a conflict of interest. Declaring it and stepping back keeps the choice fair, also for the bidder.' },
    { q: 'After five years, a company wants to change its provider. It finds that the data can be exported only in a format that no one else can read. What is this problem called?', o: ['Data sovereignty', 'Conflict of interest', 'Resource availability', 'Vendor lock-in'], a: 3, why: 'Leaving costs so much that the customer has to stay. Data sovereignty is about whose laws apply.' },
    { q: 'A security service costs $30,000 a year and avoids losses of $75,000 a year. What is the ROI?', o: ['40%', '150%', '250%', '45%'], a: 1, why: '(75,000 - 30,000) / 30,000 = 1.5, so 150%. 250% comes from dividing without subtracting the cost first.' },
    { q: 'Which two belong to the monitoring of a vendor AFTER the contract is signed?', o: ['An expression of interest', 'A yearly vendor assessment', 'A request for information', 'Measuring the service level yourself', 'A comparison of bids'], a: [1, 3], why: 'Assessments and service-level monitoring continue during the contract. The others belong to the selection.' },
    { q: 'A team promises its customers 99.9% and works toward 99.95% internally. What is the 99.95%?', o: ['An SLA', 'An MOA', 'An SLO', 'An RFQ'], a: 2, why: 'An internal target is a service-level objective. The promise to the customers is the SLA.' },
    { q: 'A vendor sends a security report by an independent auditor. What should the customer check FIRST?', o: ['Whether the service it buys is in the scope', 'Whether the auditor is a large company', 'Whether the report is longer than last year', 'Whether the report names all other customers'], a: 0, why: 'A report about another product proves nothing for you. After that, check the period and the exceptions.' },
    { q: 'A company in one country stores its data with a provider in another. A court there orders the provider to hand over data. Which constraint should have been examined before signing?', o: ['Staffing limitations', 'Return on investment', 'Vendor lock-in', 'Geography and jurisdiction'], a: 3, why: 'The place of the data and of the provider decides which courts can give orders. Lock-in is about the cost of leaving.' },
  ],
};
