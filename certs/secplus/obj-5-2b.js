// Lesson 5.2b: risk in numbers. The calculator and the bars are in fig-5-2b.js.
const C = { one: '#3451d1', year: '#8e4ec6', ok: '#0e9f8e', cost: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  heat: {
    title: 'A risk matrix, also called a heat map', risks: [
      ['A', 'Phishing takes over a mailbox', 5, 3], ['B', 'Ransomware on the file server', 3, 5], ['C', 'Laptop left in a taxi', 4, 2], ['D', 'Flood in the server room', 1, 5], ['E', 'Coffee on a keyboard', 4, 1],
    ],
    end: 'Score = likelihood x impact. B and A both score 15, so the matrix alone can\'t say which comes first. That needs a decision, or numbers.',
  },
  start: {
    problem: 'You ask for $22,000 a year for ransomware protection. The owner asks: "It has never happened to us. Why should I pay that every year?" What do you answer?',
    idea: 'Turn the risk into a price for <b>one year</b>. Then it can stand next to the price of the protection, and the owner can compare them.',
    points: ['<b>What does it cost once?</b>', '<b>How often does it happen in a year?</b>', '<b>How much of that does the control take away?</b>'],
    know: ['Work out SLE, ARO, and ALE from a short text', 'Say whether a control is worth its price', 'Choose between a qualitative and a quantitative analysis', 'Explain what a business impact analysis adds', 'Tell risk appetite from residual risk'],
  },
  example: {
    title: 'Calculate the loss from a flood', q: 'A shop keeps $80,000 of stock in a cellar. A flood ruins half of it. That happens about once in ten years. This case is made up.',
    rows: [
      ['The stock is worth $80,000. Half of it is lost.', 'The loss is not the whole value. One flood costs $80,000 x 50%.', '<b data-noacr>SLE = $40,000.</b> This is one single event.'],
      ['It happens once in ten years.', ['How often is that in <b>one</b> year?', 'Not 10 times', '1 divided by 10'], '<b data-noacr>ARO = 0.1.</b>'],
      ['You have both numbers.', 'In most years nothing happens, and in one year $40,000 is gone. Spread over ten years, that is $40,000 x 0.1.', '<b data-noacr>ALE = $4,000</b> a year.'],
      ['Somebody offers a pump for $6,000 a year.', 'Even a perfect pump saves only $4,000 a year. It costs more than the risk.', 'Look for something cheaper: put the stock on <b>shelves</b>.'],
    ],
    end: 'one event, times events per year, gives the loss per year. A control has to cost less than the loss it takes away.',
  },
  askAro: {
    q: 'A server fails about once in <b>four years</b>. A colleague writes ARO = 4. What goes wrong with the result?',
    o: [
      ['Nothing, the ALE is right', false, 'With ARO = 4, the sum assumes four failures in one year. Is that what the text says?'],
      ['The ALE comes out 4 times too high', false, 'The right number is 0.25. How many times larger is 4 than 0.25?'],
      ['The ALE comes out 16 times too high', true, 'The right ARO is 1 divided by 4, so 0.25. And 4 is 16 times as much. You would then buy protection that costs far too much.'],
      ['The SLE comes out too high', false, 'The SLE is about one event, so it does not depend on how often. Which number does?'],
    ],
  },
  askSave: {
    q: 'A control lowers the ALE from $60,000 to $15,000. It costs $22,000 a year. What is its <b>net value</b> in a year, after its cost?',
    o: [
      ['$45,000', false, 'That is the loss it takes away. But the control is not free. What do you still have to subtract?'],
      ['$23,000', true, '$60,000 minus $15,000 minus $22,000. It is above zero, so the control pays for itself. And $15,000 of risk <b>stays</b>.'],
      ['$38,000', false, 'That is the old ALE minus the cost. It forgets that some loss is left with the control.'],
      ['$22,000', false, 'That is the price, not the value. Compare what goes away with what you pay.'],
    ],
  },
  askQual: {
    q: 'A company wants to rank 60 risks <b>this week</b>. It has no records of past losses. Why does it start with high, medium, and low?',
    o: [
      ['Because words are more exact than numbers', false, 'They are less exact. What does an exact number need that this company does not have?'],
      ['Because the law asks for it', false, 'The law seldom says which method to use. Look at the two facts in the question.'],
      ['Because it needs no loss data and still shows what comes first', true, 'Experts can judge 60 risks in a few days. The few at the top can then be worked out in dollars.'],
      ['Because then nobody has to own the risks', false, 'Every risk needs an owner, with either method. What is missing for a sum in dollars?'],
    ],
  },
  askZero: {
    q: 'After all controls, an ALE of $15,000 is left. A manager asks for it to be <b>zero</b>. What is the best answer?',
    o: [
      ['We can reach zero with enough controls', false, 'Each step costs more and takes away less. What happens to the price long before zero?'],
      ['Some risk always stays. The question is whether we accept it', true, 'This is the <b>residual risk</b>. Management compares it with the risk appetite, and then signs for it or pays for more.'],
      ['Then the first calculation was wrong', false, 'The sum is fine. A control lowers a risk. Does it remove it?'],
      ['We should delete the risk from the register', false, 'The risk is still there, so it must stay visible. Who should decide about it?'],
    ],
  },
  calc: {
    title: 'Calculate the value of a control', end: 'The amounts are made up. In real life they are estimates too, so note where each number comes from.',
    cases: [
      { id: '52b-laptop', t: 'Laptops', q: 'Six laptops are stolen every year. Each one is a full loss. Is the plan worth it?', av: 2000, ef: 1, aro: 6, every: '6 times a year', control: 'Cable locks and training', cost: 3000, aro2: 2, left: '2 thefts a year', decide: 'buy', note: 'The loss falls from $12,000 to $4,000. After the cost of $3,000, the plan still brings $5,000 a year.' },
      { id: '52b-flood', t: 'Flood', q: 'A flood can destroy a part of the server room. Should the room move to the second floor?', av: 400000, ef: .25, aro: .05, every: 'Once in 20 years', control: 'Move and rent a new room', cost: 30000, aro2: 0, left: 'No more floods', decide: 'skip', note: 'One flood costs $100,000, but in an average year only $5,000. Paying $30,000 for that is too much. Insurance (transfer) or a water sensor (mitigate) fits better.' },
      { id: '52b-ransom', t: 'Ransomware', q: 'Ransomware could stop the web shop. Answer the owner: is the protection worth its price?', av: 600000, ef: .4, aro: .25, every: 'Once in 4 years', control: 'EDR and offline backups', cost: 22000, ef2: .1, left: 'Only 10% lost', decide: 'buy', note: 'The control does not make attacks rarer. It makes each one <b>cheaper</b>. The ALE falls from $60,000 to $15,000, so $23,000 a year is left after the cost.' },
    ],
  },
  bars: {
    title: 'Ransomware: a year without and with the control', rows: [['Loss today', 60000, C.bad], ['Loss with the control', 15000, C.year], ['Cost of the control', 22000, C.cost], ['Saved after all costs', 23000, C.ok]],
    end: 'The middle two together are $37,000. That is less than $60,000, so the control pays. The $15,000 is the residual risk.',
  },
  sort: {
    title: 'Which kind of analysis is it?', buckets: ['Qualitative', 'Quantitative'], items: [
      ['"The likelihood is high, the impact is medium"', 'Qualitative', 'Words on a scale.'],
      ['"We lose $18,000 in an average year"', 'Quantitative', 'An amount of money.'],
      ['A heat map in red, yellow, and green', 'Qualitative', 'Colors stand for levels.'],
      ['SLE x ARO', 'Quantitative', 'This is the ALE.'],
      ['A workshop in which experts rank 40 risks', 'Qualitative', 'It rests on judgment.'],
      ['Five years of insurance claims, averaged', 'Quantitative', 'It rests on loss data.'],
      ['"This risk scores 4 out of 5"', 'Qualitative', 'A score without a unit is still only a level.'],
    ],
  },
  terms: {
    title: 'Name the term', items: [
      { q: '"We accept downtime of the blog, but never the loss of customer data."', o: ['Residual risk', 'Risk appetite', 'ARO', 'Asset value'], a: 1, why: 'It says how much risk the company is willing to take to reach its goals.' },
      { q: '"With the new firewall in place, $8,000 a year is still at risk."', o: ['Risk appetite', 'SLE', 'Residual risk', 'Likelihood'], a: 2, why: 'It is what is left after the controls.' },
      { q: '"Payroll may be down for two days, the shop for one hour."', o: ['Business impact analysis', 'Risk register', 'ALE', 'Risk transfer'], a: 0, why: 'A BIA finds what an outage does to each business process, and how long it can last.' },
      { q: '"One stolen truck costs us $45,000."', o: ['ALE', 'ARO', 'Risk appetite', 'SLE'], a: 3, why: 'It is the cost of one single event.' },
    ],
  },
  recall: { id: '52b', items: [
    ['How do you get from an asset to a loss per year?', ['Two multiplications:', 'Asset value x share lost = <b>SLE</b>', 'SLE x times per year = <b>ALE</b>']],
    ['Something happens once in five years. What is the ARO, and why?', '0.2. The ARO counts events in <b>one</b> year, so divide 1 by 5.'],
    ['When is a control too expensive?', 'When it costs more in a year than the loss it takes away. The loss that is <b>left</b> does not count as saved.'],
    ['Why do many companies use words first and dollars later?', 'Words are quick and need no data, so they sort a long list. Dollars take work, and are worth it for the few risks at the top.'],
    ['Who decides whether the residual risk is acceptable, and against what?', 'Management decides, not the technician. It compares the risk with the risk appetite.'],
  ] },
};

export default {
  id: '5-2b', minutes: 35,
  summary: 'Put a price on a risk and compare it with the price of a control. You work out three cases and decide what the company should buy.',
  data,
  widgets: { riskgrid: (el, d) => import('./fig-5-2b.js').then(m => m.riskgrid(el, d)), riskcalc: (el, d) => import('./fig-5-2b.js').then(m => m.riskcalc(el, d)), lossbars: (el, d) => import('./fig-5-2b.js').then(m => m.lossbars(el, d)) },
  sections: [
    { id: 'sum', title: 'What a risk costs in a year', covers: [1], html: `
<p class="lede">Three short terms carry the whole lesson. Each one answers a plain question.</p>
${T(['Term', 'Question', 'How to get it'], [
  ['<b>SLE</b>', 'What does it cost <b>once</b>?', 'Asset value x exposure factor'],
  ['<b>ARO</b>', 'How often in <b>one year</b>?', 'Events divided by years'],
  ['<b>ALE</b>', 'What does it cost in an <b>average year</b>?', 'SLE x ARO'],
])}
<ul><li><b>Asset value (AV):</b> what the thing is worth to the company. Count more than the price: also lost sales and the work to replace it.</li>
<li><b>Exposure factor (EF):</b> the share that one event destroys, from 0% to 100%. CompTIA's list does not name it, but you need it for the SLE.</li></ul>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askAro"></div>
<h3>Working backwards</h3>
<p>Some questions give the result and ask for one of the parts. Then divide:</p>
${T(['You look for', 'Divide', 'Example'], [
  ['<b>SLE</b>', 'ALE / ARO', '$4,000 / 0.1 = $40,000'],
  ['<b>ARO</b>', 'ALE / SLE', '$4,000 / $40,000 = 0.1'],
  ['<b>Exposure factor</b>', 'SLE / asset value', '$40,000 / $80,000 = 50%'],
])}` },
    { id: 'worth', title: 'Cost and benefit of a control', covers: [1], html: `
<p class="lede">A control can make an event rarer, or make it cheaper. Both lower the ALE. Then subtract what it costs.</p>
<div class="callout note"><b>Value of a control</b> ALE today, minus ALE with the control, minus the yearly cost of the control. Above zero, it pays for itself.</div>
<div data-w="riskcalc" data-d="calc"></div>
<div data-w="ask" data-d="askSave"></div>
<div data-w="lossbars" data-d="bars"></div>` },
    { id: 'kinds', title: 'Words or numbers', covers: [0], html: `
<p class="lede">Every risk has two sides: how <b>likely</b> it is, and how large the <b>impact</b> is. You can express both in words or in numbers.</p>
${T(['', 'Qualitative', 'Quantitative'], [
  ['<b>Uses</b>', 'Levels: low, medium, high, or 1 to 5', 'Money and rates'],
  ['<b>Result</b>', 'A ranking or a heat map', 'An amount, such as the ALE'],
  ['<b>Needs</b>', 'People who know the business', 'Data about values and past events'],
  ['<b>Strong at</b>', 'Speed, and things without a price, such as reputation', 'Comparing a risk with a budget'],
  ['<b>Weak at</b>', 'Two people may judge differently', 'It looks exact, even when the data is a guess'],
])}
<div data-w="riskgrid" data-d="heat"></div>
<div data-w="ask" data-d="askQual"></div>
<div data-w="sorter" data-d="sort"></div>
<div class="callout note"><b>Likelihood or probability?</b> In everyday use they mean the same. In a qualitative analysis you often see <b>likelihood</b> as a level, and in a quantitative one <b>probability</b> as a number.</div>` },
    { id: 'business', title: 'What matters to the business', covers: [2], html: `
<p class="lede">The sum gives one number. The business decides what it means.</p>
${T(['Term', 'Plain meaning', 'Example'], [
  ['<b>Business impact analysis (BIA)</b>', 'Which processes matter most, what do they depend on, and how long may they be down?', 'The shop: one hour. Payroll: two days'],
  ['<b>Risk appetite</b>', 'How much risk do we want to take to reach our goals?', '"We try new products early, but take no risk with customer data"'],
  ['<b>Residual risk</b>', 'What is left after the controls?', '$15,000 a year'],
])}
<ul><li><b>The BIA comes first.</b> It says what an outage of each process costs. Without it, you guess the values in your sum.</li>
<li><b>Risk tolerance</b> is close to appetite: how far one single case may go beyond the goal. <span class="tag">beyond</span></li>
<li><b>Inherent risk</b> is the risk before any control. <span class="tag">beyond</span></li></ul>
<div data-w="ask" data-d="askZero"></div>
<div data-w="pick" data-d="terms"></div>` },
    { id: 'who', title: 'Other factors in the decision', covers: [3], html: `
<p class="lede">A control can cost more than it saves and still be right. The sum is not the only voice.</p>
${T(['Voice', 'What it adds', 'Effect on the decision'], [
  ['<b>Stakeholders</b>', 'The people who use, own, or depend on the system', 'They know the real impact, and must live with the control'],
  ['<b>Management oversight</b>', 'Leaders who carry the responsibility', 'They set the appetite, approve the budget, and accept what is left'],
  ['<b>Regulatory</b>', 'Rules for an industry, such as health or card payments', 'Some controls are required, whatever the ALE says'],
  ['<b>Legal</b>', 'Laws and contracts', 'Fines and lawsuits belong in the impact. Some risks may not be accepted at all'],
])}
<div class="callout trap"><b>Exam trap</b> A technician calculates and recommends. Only the risk owner or management may <b>accept</b> a risk.</div>` },
  ],
  traps: [
    'SLE is for one event. ALE is for one year.',
    'Once in 10 years is an ARO of 0.1, not 10.',
    'The SLE is only the whole asset value if one event destroys all of it.',
    'The value of a control is what it saves minus what it costs.',
    'A heat map or a score from 1 to 5 is qualitative, although it can contain numbers.',
    'Residual risk is what is left after controls. Risk appetite is what you are willing to take.',
    'A control that the law requires is not optional, even if it costs more than the ALE.',
    'A business impact analysis looks at processes and outages, not at attackers.',
  ],
  cards: [
    ['What does SLE stand for?', 'Single loss expectancy: the cost of one event.'],
    ['How do you calculate the SLE?', 'Asset value x exposure factor.'],
    ['What does ARO stand for?', 'Annualized rate of occurrence: how often it happens in one year.'],
    ['What does ALE stand for?', 'Annualized loss expectancy: the loss in an average year.'],
    ['How do you calculate the ALE?', 'SLE x ARO.'],
    ['What is the ARO of something that happens once in 5 years?', '0.2'],
    ['What is the ARO of something that happens every month?', '12'],
    ['What is the exposure factor?', 'The share of the asset that is lost in one event, as a percentage.'],
    ['Asset $50,000, exposure factor 20%. What is the SLE?', '$10,000'],
    ['SLE $10,000, once in 2 years. What is the ALE?', '$5,000'],
    ['How do you work out the value of a control?', 'ALE before, minus ALE after, minus the yearly cost of the control.'],
    ['You know the ALE and the ARO. How do you get the SLE?', 'Divide the ALE by the ARO.'],
    ['What is a qualitative risk analysis?', 'It uses levels such as low, medium, and high, based on judgment.'],
    ['What is a quantitative risk analysis?', 'It uses money and rates, based on data.'],
    ['When is a qualitative analysis the better start?', 'When there are many risks, little time, and no loss data.'],
    ['What is a business impact analysis?', 'It finds which business processes matter most and what an outage of each one costs.'],
    ['What is risk appetite?', 'How much risk a company is willing to take to reach its goals.'],
    ['What is residual risk?', 'The risk that is left after the controls are in place.'],
    ['Who may accept a risk?', 'The risk owner or management. Not the technician who calculated it.'],
    ['In which two ways can a control lower the ALE?', 'It makes the event rarer (ARO), or it makes each event cheaper (SLE).'],
    ['Why can a control be right although it costs more than it saves?', 'A law, a rule, or a contract can require it.'],
  ],
  quiz: [
    { q: 'A warehouse is worth $500,000. A fire would destroy 30% of it and is expected once in 25 years. What is the ALE?', o: ['$150,000', '$20,000', '$6,000', '$3,750,000'], a: 2, why: 'SLE = $500,000 x 0.3 = $150,000. ARO = 1 / 25 = 0.04. ALE = $6,000. The largest answer comes from multiplying by 25.' },
    { q: 'A company loses five phones a year. Each costs $800 to replace. What are the SLE and the ALE?', o: ['SLE $800, ALE $4,000', 'SLE $4,000, ALE $800', 'SLE $800, ALE $160', 'SLE $4,000, ALE $20,000'], a: 0, why: 'One phone is one event: $800. Five events a year give $4,000.' },
    { q: 'An ALE of $40,000 falls to $10,000 with a tool that costs $35,000 a year. What should the analyst say about the cost?', o: ['The tool saves $30,000 a year', 'The tool saves $5,000 a year', 'The tool breaks even', 'The tool costs $5,000 a year more than it saves'], a: 3, why: 'The loss falls by $30,000, and the tool costs $35,000. The result is minus $5,000 a year.' },
    { q: 'A team has to rank 80 risks in two days and has no data about past losses. Which method fits?', o: ['A quantitative analysis', 'A qualitative analysis', 'A penetration test', 'A calculation of the ALE for each'], a: 1, why: 'Levels such as high and low need no loss data and are quick. An ALE needs values and rates that the team does not have.' },
    { q: 'A bank encrypts its laptops. Its report says that a loss of about $9,000 a year is still expected. What is this amount called?', o: ['Residual risk', 'Risk appetite', 'Exposure factor', 'Single loss expectancy'], a: 0, why: 'Residual risk is what remains after the controls. Risk appetite is what the bank is willing to take.' },
    { q: 'Before a company plans its disaster recovery, it wants to know which processes must come back first. What should it do?', o: ['A vulnerability scan', 'A tabletop exercise', 'A business impact analysis', 'A code review'], a: 2, why: 'A BIA ranks the processes by the damage of an outage. A tabletop exercise tests a plan that already exists.' },
    { q: 'A system is attacked twice in ten years. Which ARO is right?', o: ['20', '5', '2', '0.2'], a: 3, why: 'Two events divided by ten years are 0.2 events a year. 5 is the number of years between two attacks.' },
    { q: 'The board says: "We enter new markets quickly, but we take no risk with patient records." What has the board described?', o: ['Residual risk', 'Risk appetite', 'Risk transfer', 'Asset value'], a: 1, why: 'It states how much risk the company is willing to take, and where. Nothing is handed to another party.' },
    { q: 'A control costs $50,000 a year and lowers the ALE by $20,000. The company still has to buy it. What is the most likely reason?', o: ['A regulation requires it', 'The ARO is below 1', 'The analysis was qualitative', 'The asset has no owner'], a: 0, why: 'Regulatory and legal duties are not a question of price. An ARO below 1 is normal for rare events.' },
    { q: 'New backups do not make ransomware rarer, but recovery now takes hours, not weeks. Which value does this lower directly?', o: ['The ARO', 'The asset value', 'The SLE', 'The risk appetite'], a: 2, why: 'Each attack now costs less, so the single loss falls. The number of attacks, the ARO, stays the same.' },
    { q: 'An engineer finds that a risk is small and closes it in the register without asking anybody. What went wrong?', o: ['The risk should have been avoided', 'Only a quantitative analysis may close a risk', 'Small risks do not belong in a register', 'Only the risk owner or management may accept it'], a: 3, why: 'Accepting a risk is a decision for the person who is responsible for it. The engineer calculates and recommends.' },
    { q: 'Which two are signs of a quantitative analysis?', o: ['A heat map in three colors', 'A loss of $12,000 per event', 'A workshop that votes on levels', 'A rate of 0.5 events a year', 'A score of "medium"'], a: [1, 3], why: 'Amounts of money and rates are quantitative. Colors, votes, and levels are qualitative.' },
    { q: 'A database is worth $200,000. A breach would cost 60% of that. What is the SLE?', o: ['$12,000', '$120,000', '$200,000', '$333,333'], a: 1, why: 'SLE = asset value x exposure factor = $200,000 x 0.6 = $120,000. No rate is needed for the SLE.' },
    { q: 'Two managers rate the same risk, one as "high" and one as "low". Which weakness does this show?', o: ['Quantitative analysis needs too much data', 'The ALE was calculated wrongly', 'Qualitative analysis depends on judgment', 'The risk has no residual part'], a: 2, why: 'Levels are opinions, so people can differ. Clear definitions for each level reduce this.' },
  ],
};
