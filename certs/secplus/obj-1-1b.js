// Lesson 1.1b: control categories and types. The board is in fig-1-1b.js.
const C = { tech: '#3451d1', man: '#8e4ec6', op: '#0e9f8e', phy: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Marcus asks for "a detective control for the stock room". Omar offers a lock. Priya offers a rule on paper. Neither is what Marcus asked for. How do you know what to buy?',
    idea: 'Every control answers two questions: <b>who or what does it</b>, and <b>what does it do to an attack</b>? The first answer is the category, the second is the type.',
    points: ['<b>Category:</b> technical, managerial, operational, or physical', '<b>Type:</b> preventive, deterring, detective, corrective, compensating, or directive'],
    know: ['Put any control into its category and its type, and give the reason', 'Tell neighbors apart, such as deterring from preventive', 'Recognize a compensating control in a question', 'Find a gap: a risk with prevention but no detection'],
  },
  askCat: {
    q: 'Grace writes a rule: all staff take a security course each year. Then Priya <b>gives</b> the course. Why are these two different categories?',
    o: [
      ['Because Grace works in HR, and Priya in IT', false, 'The department does not decide. Compare what each of the two <b>does</b>: writing and teaching.'],
      ['The rule is a decision by management, the course is daily work by people', true, 'Deciding and planning is managerial. Carrying it out is operational. The same topic can give you one of each.'],
      ['Because a course is technical, and a rule is not', false, 'A person teaches here, not a system. What would a technical control look like?'],
      ['They are the same category, because both are about training', false, 'The topic does not decide. Ask who or what does it.'],
    ],
  },
  burglar: {
    title: 'A burglar meets the controls of the store', rows: [
      ['Before', 'Directive: "Lock the stock room every evening"', 'A rule tells <b>staff</b> what to do. It works only if they follow it.', C.tech],
      ['Before', 'Deterring: a sign and bright lights', 'The burglar reads "Trespassers will be prosecuted" and may go away. Nothing holds them back.', C.tech],
      ['Before', 'Preventive: a steel door with a lock', 'Whoever wants to go in anyway can\'t. The door does not depend on the burglar\'s opinion.', C.tech],
      ['During', 'Detective: a motion sensor', 'A window breaks. The sensor notices it and calls the alarm company. It stops nobody.', C.op],
      ['After', 'Corrective: a new window, stock from insurance', 'The damage is limited and repaired, and the store opens again.', C.phy],
      ['Instead', 'Compensating: a guard until the door is repaired', 'The lock is broken for a week. Something <b>else</b> gives about the same protection.', C.off],
    ],
    end: 'The type says when a control works: before, during, or after. A compensating control can stand at any of these places.',
  },
  askDeter: {
    q: 'A dummy camera without any recording hangs above the door. It looks real. Which job can it still do?',
    o: [
      ['It can detect who came in', false, 'It records nothing. Who would notice something afterwards?'],
      ['It can prevent someone from entering', false, 'The door stays as open as before. A determined person walks past.'],
      ['It can deter someone who believes that it works', true, 'Deterring works <b>in the mind</b>. A real camera deters too, and its recording also detects. So one thing can have two types.'],
      ['It has no job at all', false, 'It has one, as long as nobody knows. What does a burglar think who sees it?'],
    ],
  },
  example: {
    title: 'Which type is this camera?', q: 'A question says: "A store installs cameras. After a theft, staff use the <b>recordings</b> to find out what happened." Which type of control is described?',
    rows: [
      ['A camera, mounted on a wall.', 'What is it made of? It is a device that watches a <b>place</b>.', 'Category: physical. That is one half.'],
      ['The word "camera" also makes you think of deterring.', 'A visible camera can scare thieves away. But does this text say so?', 'Do not answer by the object. Look for the <b>verb</b>.'],
      ['"Use the recordings to find out what happened."', ['Finding out is a job of its own', 'It does not stop the theft', 'It does not bring the goods back'], 'Type: <b>detective</b>.'],
    ],
    end: 'the object gives you the category, the verb in the text gives you the type.',
  },
  board: {
    title: 'Two questions for every control', hint: 'Tap a control, then a field', end: 'In real life, one control often has several types. Here, the text of each control names the job that counts.',
    cats: [['Technical', C.tech], ['Managerial', C.man], ['Operational', C.op], ['Physical', C.phy]],
    types: [['Preventive', 'Stops it'], ['Deterring', 'Scares away'], ['Detective', 'Notices it'], ['Corrective', 'Repairs it'], ['Compensating', 'Stands in'], ['Directive', 'Tells people']],
    boards: [
      { id: '11b-shop', t: 'The store', q: 'Place five controls. First ask who or what does it, then ask what it does to the attack.', items: [
        { t: 'A firewall rule blocks traffic from the internet to the database.', cat: 'Technical', type: 'Preventive', whyCat: 'Who does the blocking? No person, no door, but software.', whyType: 'The traffic never arrives. At which moment does this work: before, during, or after?' },
        { t: 'A motion sensor in the stock room calls the alarm company.', cat: 'Physical', type: 'Detective', whyCat: 'It has electronics inside, but what does it protect? A room.', whyType: 'Does it hold the burglar back? It only notices and reports.' },
        { t: 'A sign on the fence says: "Trespassers will be prosecuted."', cat: 'Physical', type: 'Deterring', whyCat: 'It hangs on the fence and protects a place.', whyType: 'A sign stops nobody who wants to go in. It is also a threat, and not an instruction.' },
        { t: 'The acceptable use policy tells staff what company laptops are for.', cat: 'Managerial', type: 'Directive', whyCat: 'Somebody decided this for the whole company and wrote it down. Who decides such things?', whyType: 'It neither blocks nor notices anything. It says how people should behave.' },
        { t: 'After an attack, a backup program restores the damaged files.', cat: 'Technical', type: 'Corrective', whyCat: 'Who does the work here? The text says: a program.', whyType: 'The damage is already done. What happens to it now?' },
      ], note: 'The object gave you the column, and the verb gave you the row: blocks, calls, warns, tells, restores.' },
      { id: '11b-near', t: 'Neighbors', q: 'Now five that are easy to mix up. Compare them with each other before you place them.', items: [
        { t: 'Priya reads the sign-in logs of the last day every morning.', cat: 'Operational', type: 'Detective', whyCat: 'The logs come from a system. But who finds the problem? A person, as daily work.', whyType: 'The sign-ins have already happened. Priya looks for the odd ones.' },
        { t: 'A system compares network traffic with known attacks and raises an alarm.', cat: 'Technical', type: 'Detective', whyCat: 'No person watches here. A system does it.', whyType: 'It raises an alarm. Does it also stop the traffic? The text does not say so.' },
        { t: 'Before sign-in, a banner says: "Misuse is logged and will be prosecuted."', cat: 'Technical', type: 'Deterring', whyCat: 'The words are on a screen, not on a fence. A system shows them.', whyType: 'It announces a punishment. Does it stop somebody who does not care?' },
        { t: 'Management requires a background check before anybody is hired.', cat: 'Managerial', type: 'Preventive', whyCat: 'It is a requirement by management about how the company works.', whyType: 'The wrong person never gets in. Is that before or after the damage?' },
        { t: 'Priya shows staff how to spot false invoices, so that nobody opens them.', cat: 'Operational', type: 'Preventive', whyCat: 'This is not the rule about training. Somebody gives the training.', whyType: 'What is the goal in the text? "So that nobody opens them."' },
      ], note: 'Numbers 1 and 2 have the same row: both notice something. A person does the first one, and a system does the second.' },
      { id: '11b-old', t: 'Old PC', q: 'The label printer runs on an old PC that <b>can\'t be patched</b>. Place what Birchline does about it.', items: [
        { t: 'Instead of patches, the PC gets its own network that reaches only the printer.', cat: 'Technical', type: 'Compensating', whyCat: 'A separate network is set up in switches and firewalls.', whyType: 'It does prevent something. But the text says "instead of patches". Which type is about standing in?' },
        { t: 'Every Monday, Omar reads the firewall log of this network.', cat: 'Operational', type: 'Detective', whyCat: 'Omar does it, as a routine.', whyType: 'Reading a log stops nothing. What is it for?' },
        { t: 'A rule signed by Marcus says that nobody may plug a USB drive into this PC.', cat: 'Managerial', type: 'Directive', whyCat: 'It is a written rule by management. No software blocks the port.', whyType: 'Someone could still plug one in. The rule only tells people what to do.' },
        { t: 'The lock of the room is broken. Until the repair, a padlock does its job.', cat: 'Physical', type: 'Compensating', whyCat: 'A padlock is a thing you can touch, and it protects a room.', whyType: 'It replaces the normal control for a while. "Until the repair" is the hint.' },
        { t: 'When the PC fails, a technician follows a checklist and sets it up again.', cat: 'Operational', type: 'Corrective', whyCat: 'Who does the work? A person, step by step.', whyType: 'The failure has happened. What does the technician do with it?' },
      ], note: 'Look for the words "instead of" and "until". They are the sign of a <b>compensating</b> control: the normal one is not possible.' },
    ],
  },
  askComp: {
    q: 'A machine can\'t be patched, so it is cut off from the network. A colleague says: "That is corrective, because it corrects the missing patch." What is wrong with that?',
    o: [
      ['Corrective is only for physical damage', false, 'Restoring a file is corrective too. When does a corrective control work?'],
      ['Nothing has happened yet. It stands in for a control that is not possible', true, '<b>Corrective</b> repairs after an event. <b>Compensating</b> replaces a missing control, and it works although there was never an attack.'],
      ['It is detective, because the network is watched', false, 'The text says nothing about watching. What did the company do, and instead of what?'],
      ['Nothing, the colleague is right', false, 'The everyday word fits, the exam term does not. Was there an incident to repair?'],
    ],
  },
  askGap: {
    q: 'A server room has a steel door, a badge reader, and a second lock. Someone got in at night, and it was noticed <b>three weeks later</b>. What was missing?',
    o: [
      ['A detective control', true, 'All three are preventive. When prevention fails, nothing tells you. A sensor or a daily look at the badge log would have.'],
      ['A stronger lock', false, 'That is a fourth preventive control. Why did it take three weeks?'],
      ['A policy that forbids entering', false, 'A burglar does not follow policies. What would have told the company that same night?'],
      ['A warning sign on the door', false, 'It may scare some people off. Does it tell anybody that someone is inside?'],
    ],
  },
  pairs: {
    title: 'Neighbors: which type is it?', items: [
      { q: 'An IPS drops the packets of an attack.', o: ['Detective', 'Preventive', 'Deterring', 'Corrective'], a: 1, why: 'It drops them, so they never arrive. An IDS would only raise an alarm, and that is detective.' },
      { q: '"Wear your badge at all times," says a notice in the hall.', o: ['Deterring', 'Preventive', 'Directive', 'Detective'], a: 2, why: 'It tells people what to do. A deterring sign threatens with something, such as a fine.' },
      { q: 'An infected laptop is moved to quarantine, so that the malware does not spread.', o: ['Corrective', 'Deterring', 'Directive', 'Compensating'], a: 0, why: 'The infection has happened. The quarantine limits the damage.' },
      { q: 'The office is too small to split payments between two people. So the director reviews every payment.', o: ['Directive', 'Deterring', 'Corrective', 'Compensating'], a: 3, why: 'The normal control, two people, is not possible. The review stands in for it.' },
      { q: 'An auditor compares the list of accounts with the list of staff and finds five too many.', o: ['Preventive', 'Detective', 'Compensating', 'Directive'], a: 1, why: 'The audit finds something that already exists. Closing the accounts would come next.' },
    ],
  },
  recall: { id: '11b', items: [
    ['How do you find the category and the type of a control?', ['Ask two questions:', 'Who or what does it? That is the <b>category</b>', 'What does it do to the attack? That is the <b>type</b>']],
    ['Why is a warning sign not preventive?', 'Because a person can ignore it. A preventive control stops them, whatever they think.'],
    ['When is a control compensating?', 'When the normal control is not possible, and something else gives about the same protection. "Instead of" is the sign.'],
    ['Writing a rule and carrying it out: why are these two categories?', 'Deciding and planning is managerial. Daily work by people is operational.'],
    ['Why is prevention alone not enough?', 'Every prevention can fail. Without a detective control nobody notices, and nobody can start to correct.'],
  ] },
};

export default {
  id: '1-1b', minutes: 35,
  summary: 'Sort any security control by two questions: who or what does it, and what does it do to an attack? You place fifteen controls on a board.',
  data,
  widgets: { board: (el, d) => import('./fig-1-1b.js').then(m => m.board(el, d)) },
  sections: [
    { id: 'cat', title: 'Category: who or what does it?', covers: [0], html: `
<p class="lede">CompTIA uses four categories. Three of them have two names, so learn both.</p>
${T(['Category', 'Who or what does it', 'Examples'], [
  ['<b>Technical / logical</b>', 'Hardware or software does it by itself', 'Firewall, encryption, MFA, antivirus, permissions'],
  ['<b>Managerial / administrative</b>', 'Management decides, plans, and judges risks', 'Risk assessment, policies, approval of changes, choice of suppliers'],
  ['<b>Operational</b>', 'People do it as part of their daily work', 'Security training, reading logs, following a checklist'],
  ['<b>Physical / environmental</b>', 'It protects a place, or the equipment in it', 'Fence, lock, badge reader, camera, fire suppression, cooling'],
])}
<div data-w="ask" data-d="askCat"></div>
<ul><li><b>Administrative</b> does not mean administrator account. It means the administration of a company.</li>
<li><b>Environmental</b> here means heat, water, fire, and power, and not nature.</li></ul>
<div class="callout note"><b>Other lists exist</b> Health rules in the US, for example, know only administrative, physical, and technical safeguards. For this exam, use the four above.</div>` },
    { id: 'type', title: 'Type: what does it do to an attack?', covers: [1], html: `
<p class="lede">Follow one attack from start to end. Each type has its own moment.</p>
<div data-w="steps" data-d="burglar"></div>
${T(['Type', 'Its job', 'When', 'Examples'], [
  ['<b>Preventive</b>', 'Stops it', 'Before', 'Lock, firewall rule, MFA, closing the account of someone who leaves'],
  ['<b>Deterring</b>', 'Makes someone decide not to try', 'Before', 'Warning sign, lighting, visible camera, sign-in banner'],
  ['<b>Detective</b>', 'Notices and records it', 'During or after', 'IDS, log review, motion sensor, audit'],
  ['<b>Corrective</b>', 'Limits and repairs the damage', 'After', 'Restoring a backup, quarantine, sprinkler'],
  ['<b>Compensating</b>', 'Stands in for a control that is not possible', 'Any time', 'Isolating a machine that can\'t be patched'],
  ['<b>Directive</b>', 'Tells people what to do', 'Before', 'Policy, work instruction, "Authorized staff only"'],
])}
<div data-w="ask" data-d="askDeter"></div>
<div class="callout note"><b>One word, two forms</b> The older exam and many books say <b>deterrent</b>. The current list says <b>deterring</b>. Both mean the same.</div>` },
    { id: 'board', title: 'Place the controls', covers: [0, 1], html: `
<p class="lede">First watch how a question is taken apart. Then do it yourself, on a board with both directions.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="board" data-d="board"></div>
<div data-w="ask" data-d="askComp"></div>` },
    { id: 'near', title: 'Neighbors that look alike', covers: [1], html: `
<p class="lede">Wrong answers on the exam are usually the neighbor of the right one. One question separates each pair.</p>
${T(['Pair', 'Ask this', 'First one', 'Second one'], [
  ['<b>Deterring or preventive</b>', 'Can a determined person ignore it?', 'Yes: a sign', 'No: a locked door'],
  ['<b>Detective or preventive</b>', 'Does it report, or does it stop?', 'An IDS raises an alarm', 'An IPS drops the traffic'],
  ['<b>Directive or deterring</b>', 'Does it instruct, or does it threaten?', '"Wear your badge"', '"Violators will be prosecuted"'],
  ['<b>Corrective or compensating</b>', 'Did something happen, or is a control missing?', 'A restore after an attack', 'Isolation, because no patch exists'],
])}
<div data-w="pick" data-d="pairs"></div>` },
    { id: 'mix', title: 'Fill the gaps', covers: [0, 1], html: `
<p class="lede">A company with ten locks and no alarm has one kind of protection. The two lists show where something is missing.</p>
<div data-w="ask" data-d="askGap"></div>
<h3>Every type exists in every category</h3>
<p>Read a row to see how one job can be done in four ways:</p>
${T(['Type', 'Technical', 'Managerial', 'Operational', 'Physical'], [
  ['<b>Preventive</b>', 'Firewall', 'Required background check', 'Security training', 'Door lock'],
  ['<b>Deterring</b>', 'Sign-in banner', 'Written penalties', 'Visible patrol', 'Fence with a sign'],
  ['<b>Detective</b>', 'Alarm of a SIEM', 'Review of audit reports', 'Daily log review', 'Motion sensor'],
  ['<b>Corrective</b>', 'Restore from backup', 'Policy changed after an incident', 'Work of the response team', 'Sprinkler'],
  ['<b>Compensating</b>', 'Isolated network', 'Extra approval, where one person does two jobs', 'Check by hand, where a tool is missing', 'Padlock, while the reader is broken'],
  ['<b>Directive</b>', 'Prompt that shows the rule', 'Acceptable use policy', 'Work instruction', '"Staff only" sign'],
])}
<div class="callout note"><b>Not every case is clear</b> A guard deters, prevents, and detects. Books also disagree on the category. So the exam gives you a text, and its <b>verb</b> decides.</div>` },
  ],
  traps: [
    'Category and type are two different questions. A firewall is technical and preventive.',
    'Technical does not mean preventive. A SIEM is technical and detective.',
    'Compensating does not mean paying or repairing. It means an alternative to a control that is not possible.',
    'A sign deters or directs. It never prevents.',
    'Writing the training rule is managerial. Giving the training is operational.',
    'An IDS detects, an IPS prevents.',
    'One control can have several types. The verb in the question decides.',
    'Restoring a backup is corrective. Making the backup is not a repair.',
  ],
  cards: [
    ['Which four control categories does CompTIA use?', 'Technical, managerial, operational, and physical.'],
    ['What is another name for technical controls?', 'Logical controls.'],
    ['What is another name for managerial controls?', 'Administrative controls.'],
    ['What is another name for physical controls on the list?', 'Environmental controls.'],
    ['Which six control types does CompTIA use?', 'Preventive, deterring, detective, corrective, compensating, and directive.'],
    ['What does a preventive control do?', 'It stops an attack before it succeeds.'],
    ['What does a deterring control do?', 'It makes someone decide not to try.'],
    ['What does a detective control do?', 'It notices and records an event. It does not stop it.'],
    ['What does a corrective control do?', 'It limits and repairs the damage after an event.'],
    ['What does a compensating control do?', 'It stands in for a control that is not possible, with about the same protection.'],
    ['What does a directive control do?', 'It tells people what to do.'],
    ['Security training: which category?', 'Operational. People carry it out.'],
    ['Risk assessment: which category?', 'Managerial. Management judges risks and decides.'],
    ['Fire suppression: which category and type?', 'Physical, and corrective: it limits the damage of a fire.'],
    ['IDS: which category and type?', 'Technical and detective.'],
    ['IPS: which category and type?', 'Technical and preventive.'],
    ['Acceptable use policy: which category and type?', 'Managerial and directive.'],
    ['Sign-in banner with a warning: which type?', 'Deterring.'],
    ['An unpatchable machine is isolated. Which type?', 'Compensating.'],
    ['Which words in a question point to a compensating control?', '"Instead of", "cannot", "until the repair", or "as an alternative".'],
    ['How do you tell deterring from preventive?', 'Ask whether a determined person can ignore it. If yes, it is deterring.'],
  ],
  quiz: [
    { q: 'A hospital can\'t update the software of a scanner because the vendor does not allow it. The team moves the scanner to a separate network with strict rules. Which type of control is this?', o: ['Corrective', 'Compensating', 'Detective', 'Directive'], a: 1, why: 'The normal control, the update, is not possible, so another one stands in. Corrective would repair damage after an event.' },
    { q: 'A company posts "This area is under video surveillance" at the entrance, and nothing else. Which type of control is the notice?', o: ['Preventive', 'Detective', 'Corrective', 'Deterring'], a: 3, why: 'The notice works on the mind of the reader. It stops nobody and records nothing. The cameras themselves would be detective.' },
    { q: 'Which of the following is an operational control?', o: ['An analyst who reviews alerts daily', 'A firewall that blocks a port', 'A fence around a parking lot', 'A risk assessment by the board'], a: 0, why: 'A person does it as daily work. The firewall is technical, the fence is physical, and the risk assessment is managerial.' },
    { q: 'A manager signs a document that says which data staff may store on private phones. Which category and type fit best?', o: ['Technical and preventive', 'Operational and detective', 'Managerial and directive', 'Physical and deterring'], a: 2, why: 'It is a decision by management, and it tells people what to do. No system enforces it, so it is not technical.' },
    { q: 'After a malware attack, a team restores three servers from clean backups. Which type of control is the restore?', o: ['Preventive', 'Corrective', 'Compensating', 'Deterring'], a: 1, why: 'The damage has happened, and the restore repairs it. Nothing stands in for a missing control here.' },
    { q: 'A system writes this line. Which two types of control does it show at work?', x: '03:14:22 fw01 DENY src=10.20.9.15\n         dst=10.20.1.21 dport=445\n         rule=isolate-labelpc', o: ['Preventive and detective', 'Deterring and directive', 'Corrective and directive', 'Compensating and deterring'], a: 0, why: 'The rule stopped the traffic, so it prevented. The line in the log records the attempt, so it detects. Nobody was threatened or instructed.' },
    { q: 'A company wants to know at once when someone enters the server room at night. Which of the following should it add?', o: ['A second lock on the door', 'A sign that forbids access', 'A policy about working hours', 'A motion sensor'], a: 3, why: '"To know at once" asks for a detective control. The lock prevents, the sign deters, and the policy directs.' },
    { q: 'Which of the following best describes the difference between a managerial and an operational control?', o: ['Managerial controls need software, operational ones do not', 'Managerial controls work after an attack, operational ones before', 'Managerial controls set rules, operational ones are done by people', 'Managerial controls protect buildings, operational ones protect data'], a: 2, why: 'Management decides and plans. Staff then do the work, such as training or log review. The moment of the attack is a question of type.' },
    { q: 'A small firm has only one person in accounting, so two people can\'t share the payment process. The owner now checks each payment afterwards. Which type is this check?', o: ['Directive', 'Compensating', 'Deterring', 'Corrective'], a: 1, why: 'The usual control, two people, is not possible. The check replaces it. Corrective would mean that a wrong payment is repaired.' },
    { q: 'An organization has locks, firewalls, and MFA. An intruder was in the network for two months before anybody saw it. Which type of control does it need most?', o: ['Preventive', 'Directive', 'Deterring', 'Detective'], a: 3, why: 'All listed controls prevent. Nothing notices when they fail. More prevention would not shorten the two months.' },
    { q: 'Which of the following is a physical control that limits damage after an event has started?', o: ['A sprinkler system', 'A badge reader', 'A fence with lights', 'A camera in the lobby'], a: 0, why: 'A sprinkler fights a fire that already burns, so it is corrective. The reader prevents, the fence with lights deters, and the camera detects.' },
    { q: 'A login page shows: "Use of this system is monitored. Misuse will be prosecuted." How is this best classified?', o: ['Physical and directive', 'Operational and detective', 'Technical and deterring', 'Managerial and corrective'], a: 2, why: 'A system shows it, and it threatens with a punishment. An instruction such as "Lock your screen" would be directive.' },
    { q: 'Which of the following is technical and detective?', o: ['An IPS that drops packets', 'A SIEM that raises an alert', 'A guard who checks bags', 'A disk that is encrypted'], a: 1, why: 'A SIEM is software, and it notices. The IPS and the encryption are technical too, but they prevent.' },
    { q: 'Which two controls are preventive?', o: ['Closing accounts on the last working day', 'Reviewing the badge log each week', 'Restoring a deleted folder', 'Requiring a second factor at sign-in', 'Reading a report about failed sign-ins'], a: [0, 3], why: 'Both stop access before it happens. Reviews and reports detect, and a restore corrects.' },
  ],
};
