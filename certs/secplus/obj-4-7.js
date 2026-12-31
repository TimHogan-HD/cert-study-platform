// Lesson 4.7: incident response. The case (fig-4-7.js) continues the attack of lesson 4.8a, and agrees with its logs.
const C = { prep: '#3451d1', find: '#8e4ec6', look: '#0e9f8e', stop: '#c8333b', talk: '#d4890b', fix: '#0e9f8e', tell: '#8e4ec6', learn: '#3451d1' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'It is 8:10 in the morning. Last night, the file server sent 2.4 GB to an unknown address. Marcus wants to reinstall it, Theo wants to call the customers, Omar wants to turn it off. Who is right?',
    idea: 'All three are right, but <b>not yet</b>. In an incident, the order decides. A right step at the wrong time destroys evidence, or lets the attacker back in.',
    points: ['<b>Understand</b> before you change something', '<b>Stop</b> the damage before you repair', '<b>Learn</b>, so that it does not come back'],
    know: ['Put the eight phases in order, and say what each one is for', 'Cut off a computer without losing evidence', 'Choose between a tabletop exercise, a simulation, and a playbook', 'Say who must be told, and when the clock starts', 'Find a root cause, and not just somebody to blame'],
  },
  phases: {
    title: 'The eight phases of CompTIA', rows: [
      ['1', 'Preparation', 'Before anything happens: plans, people, training, tests.', C.prep],
      ['2', 'Identification', 'Something is odd. Is it an incident, and how bad is it?', C.find],
      ['3', 'Investigation', 'What happened, and where? Keep the evidence unchanged.', C.look],
      ['4', 'Containment', 'Stop it from spreading.', C.stop],
      ['5', 'Negotiation', 'Only if somebody demands money: who talks to them, and about what?', C.talk],
      ['6', 'Eradication/recovery', 'Remove the attacker and the way in. Then bring the systems back.', C.fix],
      ['7', 'Notification/external reporting', 'Tell the people and authorities who must know.', C.tell],
      ['8', 'Post-incident', 'Find the cause, and change something.', C.learn],
    ],
    end: 'Real phases overlap. You go on investigating during containment, and the time limits for notification start early.',
  },
  askOrder: {
    q: 'A server has malware. A technician <b>restores yesterday\'s backup first</b> and looks for the way in later. The next day, the malware is back. Why?',
    o: [
      ['The backup was too old', false, 'An older one might even have been better. What did the technician not know yet?'],
      ['The way in was still open, or the backup already held the malware', true, 'Remove the cause <b>before</b> you restore, and find out <b>when</b> the break-in began. Only a backup from before that day is clean.'],
      ['The server was restored too slowly', false, 'Speed was the goal here, and it did not help. What did the attacker still have?'],
      ['Malware always survives a restore', false, 'It does not, if the backup is clean and the hole is closed. Which of the two was checked?'],
    ],
  },
  tests: {
    title: 'What are they using?', items: [
      { q: 'Six people sit in a room and talk about: "What if the shop is encrypted on Black Friday?" Nobody touches a system.', o: ['Playbook', 'Tabletop exercise', 'Simulation', 'Threat hunting'], a: 1, why: 'They discuss. That is cheap, and it shows gaps in the plan.' },
      { q: 'A test team sends fake phishing, and the analysts react as if it were real.', o: ['Simulation', 'Tabletop exercise', 'Playbook', 'Lessons learned'], a: 0, why: 'People act, and do not only talk.' },
      { q: 'A page says step by step what to do when a laptop is lost.', o: ['Simulation', 'Threat hunting', 'Playbook', 'External advisory'], a: 2, why: 'A playbook holds the steps for one kind of incident.' },
      { q: 'Priya has no alert, but asks: "If somebody used our backup account, where would I see it?"', o: ['External advisory', 'Tabletop exercise', 'Lessons learned', 'Threat hunting'], a: 3, why: 'Hunting starts with an idea, without an alert.' },
      { q: 'The maker of the firewall writes: "Attackers use this flaw. Look for these signs."', o: ['Internal advisory', 'External advisory', 'Playbook', 'Simulation'], a: 1, why: 'The warning comes from outside the company.' },
    ],
  },
  askHunt: {
    q: 'No alarm for 90 days. A manager says: "So nobody is in our network." Why does the analyst still go <b>threat hunting</b>?',
    o: [
      ['Because alarms are always wrong', false, 'Many are right. But what about things for which there is no rule?'],
      ['Because the law asks for it every 90 days', false, 'There is no such general rule. What does silence really prove?'],
      ['Because tools report only what they know how to recognize', true, 'Silence can mean "safe" or "not seen". A hunter assumes that somebody <b>is</b> inside and looks for traces. What is found becomes a new rule.'],
      ['Because the analyst has nothing else to do', false, 'It is planned work with a goal. What could be there without an alarm?'],
    ],
  },
  example: {
    title: 'A strange sign-in at a law firm', q: 'Friday, 16:40. A lawyer\'s mailbox sends 200 mails with a link. This case is made up.',
    rows: [
      ['200 mails in two minutes, and a sign-in from abroad.', 'No person writes that fast. This is real, and it is still going on.', 'Call it an <b>incident</b>, and note the time.'],
      ['The first idea: delete the mailbox, so that it stops.', 'That stops it, but the sent mails and the rules in the mailbox are the <b>evidence</b>.', 'Save the sign-in log and the mailbox first. It takes 5 minutes.'],
      ['The attacker is signed in right now.', 'A new password alone is not enough. An open session goes on.', '<b>Contain:</b> block the sign-in and end all sessions.'],
      ['A new rule in the mailbox forwards every mail to an outside address.', 'With the rule in place, the attacker still reads everything after a new password.', '<b>Eradicate:</b> delete the rule, then set a new password and MFA.'],
    ],
    end: 'save, stop, remove, then bring back. Before each step, ask what it would destroy and what it leaves behind.',
  },
  isolate: {
    title: 'Isolation: cut off, but still switched on',
    intro: 'EDR can isolate a computer from anywhere. After that, the computer talks only to the EDR service.',
    vb: [700, 290],
    nodes: [{ id: 'pc', x: 110, y: 226, label: 'WS-ACCT-07', sub: 'infected' }, { id: 'sw', x: 350, y: 226, label: 'Switch' }, { id: 'fs', x: 590, y: 226, label: 'FS-01', sub: 'file server' }, { id: 'fw', x: 350, y: 138, label: 'Firewall' }, { id: 'c2', x: 170, y: 44, label: 'Attacker', sub: '203.0.113.44' }, { id: 'edr', x: 530, y: 44, label: 'EDR service', sub: 'Priya signs in here' }],
    edges: [['pc', 'sw'], ['sw', 'fs'], ['sw', 'fw'], ['fw', 'c2'], ['fw', 'edr']],
    mobile: { vb: [340, 400], pos: { c2: [85, 40], edr: [250, 40], fw: [170, 140], sw: [170, 235], pc: [85, 345], fs: [255, 345] } },
    steps: [
      { ph: 'Before', color: '#c8333b', path: ['pc', 'sw', 'fw', 'c2'], l: 'Any orders?', t: 'The laptop asks the attacker for orders, once a minute.' },
      { ph: 'Before', color: '#c8333b', path: ['c2', 'fw', 'sw', 'pc'], l: 'Orders', t: 'The orders come back. The attacker can still do anything.' },
      { ph: 'Isolate', color: '#3451d1', path: ['edr', 'fw', 'sw', 'pc'], l: 'Isolate', t: 'Priya selects "Isolate". The command comes as an answer to the EDR program on the laptop.', subs: { pc: 'isolated, still on' } },
      { ph: 'Isolate', color: '#3451d1', path: ['pc', 'sw', 'fw', 'edr'], l: 'Done', t: 'The laptop confirms. From now on, its own EDR program blocks everything else.' },
      { ph: 'After', color: '#0e9f8e', path: ['edr', 'fw', 'sw', 'pc'], l: 'Send memory', t: 'Priya can still ask for evidence, because the computer runs and this one connection is open.' },
      { ph: 'After', color: '#0e9f8e', path: ['pc', 'sw', 'fw', 'edr'], l: 'Memory image', t: 'The evidence arrives. No request goes to the attacker any more, so nothing comes back from there. FS-01 is out of reach as well.', subs: { c2: 'hears nothing' } },
    ],
  },
  askOff: {
    q: 'Omar finds a laptop with an active attacker and wants to <b>pull the power</b>. Why do you isolate it from the network instead, and leave it on?',
    o: [
      ['Because the laptop may not start again', false, 'It probably will. What exists only as long as there is power?'],
      ['Because the attacker would notice it', false, 'The attacker notices both. What is the difference for <b>you</b>?'],
      ['Because the disk would lose its files', false, 'A disk keeps files without power. Where are running programs and keys kept?'],
      ['Because the traces in memory would be gone', true, 'Running programs, connections, and keys are only in memory. Isolation stops the attacker just as well. Power off is the last resort, for example while files are being encrypted.'],
    ],
  },
  askPay: {
    q: 'A company pays the ransom, and the thieves promise to delete the stolen data. What is the company <b>still</b> facing?',
    o: [
      ['Nothing, because the contract is fulfilled', false, 'There is no contract with a thief that a court would enforce. Who checks whether the data is gone?'],
      ['Only the costs of the payment', false, 'What about the customers whose data was copied, and the hole through which the thieves came?'],
      ['The duty to notify, an open hole, and thieves who may come back', true, 'Data that was stolen stays stolen. And if the group is on a sanctions list, the payment itself can break the law.'],
      ['A new backup plan, but no other duty', false, 'Good backups matter. But who else is affected, besides the company?'],
    ],
  },
  run: {
    title: 'Birchline Books: run the incident', end: 'The people, times, and amounts are made up. The case follows the attack in the logs of lesson 4.8a. All times are Chicago time.',
    cases: [
      { id: '47-prep', t: 'Preparation', when: 'November 12, a quiet Thursday', q: 'The team talks through a case: "What if the file server is taken over?" <b>What do you change after this exercise?</b>',
        see: '<p>Priya asks: "Whom do we call first?" Marcus answers: "The list is on the file server." Everybody looks at everybody.</p>',
        o: [['Nothing, because the list exists and is complete', false, 'It exists, on the very server that is gone in this case. When do you need the list?'], ['Print the list, and agree on a way to talk without company email', true], ['Send the list to all staff by company email', false, 'If the attacker is inside, the attacker reads that email too. What works when the network does not?']],
        log: 'Nov 12: Tabletop exercise. Contact list on paper, phone group set up.',
        note: 'This is what a <b>tabletop exercise</b> is for: it finds the gap while nothing is at stake. An attacker can read company email, so you need a second way to talk.' },
      { id: '47-ident', t: 'Identification', when: 'December 9, 08:10', q: 'An alert is on the screen. <b>What do you do first?</b>',
        see: '<pre>FS-01 > 203.0.113.44:443  sent 2.4 GB</pre><p>A warning from outside, sent last week, names the same address.</p>',
        o: [['Close it, because the nightly backup also sends large amounts', false, 'The backup runs from BK-01 to another address. Compare the sender and the target before you explain something away.'], ['Restart FS-01 and see whether it stops', false, 'A restart wipes the memory, and with it the best traces. Do you know yet what is going on?'], ['Compare it with other logs, then declare an incident', true]],
        log: 'Dec 9, 08:10: Alert confirmed. Matches an external advisory. Incident declared.',
        note: 'Now it is official, so the plan applies and somebody leads. The warning from outside is an <b>external advisory</b>. It turned an odd number into a clear sign.' },
      { id: '47-inv', t: 'Investigation', when: 'December 9, 08:25', q: 'Marcus: "I\'ll reinstall FS-01 now, then we are clean by noon." <b>What do you answer?</b>',
        see: '<p>FS-01 is still running. The attacker\'s program may be only in memory. Nobody knows yet how the attacker got in.</p>',
        o: [['First we save memory, disk, and logs, and write down who has them', true], ['Good, the sooner the better', false, 'Then you never learn how the attacker came in, and what was stolen. What does a new installation overwrite?'], ['First I sign in and look through the folders', false, 'Every file you open gets a new access time, and your own traces mix with those of the attacker. Work on a copy.']],
        log: '08:25: Memory and disk of FS-01 imaged. Logs saved. Custody form started.',
        note: 'This is <b>preservation</b>. The <b>chain of custody</b> starts with the first copy. If data were still flowing out, you would isolate FS-01 <b>first</b>: that keeps the memory too.' },
      { id: '47-cont', t: 'Containment', when: 'December 9, 08:50', q: 'The images are safe. <b>How do you stop the attacker?</b>',
        see: '<pre>WS-ACCT-07 looks up:\n08:47:05 cdn-sync.example\n08:48:05 cdn-sync.example\n08:49:05 cdn-sync.example</pre><p>The stolen account <code>svc-backup</code> still works.</p>',
        o: [['Switch off both computers', false, 'The laptop has not been imaged yet, so its memory would be gone. Is there a way to cut it off while it runs?'], ['Isolate both computers, block the address, and disable the account', true], ['Watch for another day, to learn more', false, 'Each minute, the attacker can go to the next computer. Watching is a rare choice, for specialists with approval.']],
        log: '08:50: Laptop and FS-01 isolated, svc-backup disabled, address blocked.',
        note: 'Three doors are closed: the computers, the account, and the address. If you close only one, the attacker uses another. Both computers stay switched on.' },
      { id: '47-neg', t: 'Negotiation', when: 'December 9, 11:30', q: 'Omar forwards a mail to you. <b>What happens with it?</b>',
        see: '<pre>We have your files. 90,000 dollars\nin 48 hours, or we publish them.</pre>',
        o: [['Omar answers and asks for more time', false, 'Whoever answers has begun to negotiate, without a plan and without legal advice. Whose decision is this?'], ['Pay quickly, before the press hears about it', false, 'Nobody can check whether they delete the files. And paying a group on a sanctions list is illegal.'], ['Nobody answers. Management, legal, and the insurer decide', true]],
        log: '11:30: Demand received. Not answered. Legal, insurer, and police contacted.',
        note: 'Trained negotiators can win time and ask for proof that the thieves have the data. Whether to pay is for <b>top management</b>, with legal advice.' },
      { id: '47-erad', t: 'Eradication/recovery', when: 'December 10, 09:00', q: 'The first break-in was on December 8 at 08:47. <b>How do you bring FS-01 back?</b>',
        see: '<pre>Backups of FS-01\nDec 9  01:30   ok\nDec 8  01:30   ok\nDec 7  01:30   ok</pre>',
        o: [['Restore December 9, because it loses the least data', false, 'That copy was made after the break-in. What did the attacker leave on the server by then?'], ['Run antivirus on FS-01, then put it back to work', false, 'It finds what it knows. A new account or a planned task is not a virus. How can you be sure?'], ['Install it new, close the way in, and restore the copy of December 8', true]],
        log: 'Dec 10: FS-01 rebuilt, all service passwords new, data restored from Dec 8, 01:30.',
        note: '<b>Eradication</b> first: a clean system, new passwords, the hole closed. Then <b>recovery</b> from the last backup before the break-in, and a close watch for some weeks.' },
      { id: '47-note', t: 'Notification', when: 'December 9, 15:00, while the repair is still planned', q: 'The stolen files hold names and addresses of 1,900 customers. <b>When do you deal with notification?</b>',
        see: '<p>Theo: "Let us repair everything first. Then we can tell people a complete story."</p>',
        o: [['Now: legal checks which laws apply, and until when', true], ['After the repair, with a complete story', false, 'Many time limits start when you <b>learn</b> of the theft, and not when you have repaired everything. That was this morning.'], ['Now: Lena posts on social media what probably happened', false, 'A guess in public is hard to take back. Who should speak, and what must be certain first?']],
        log: 'Dec 9, 15:00: Legal checks duties and time limits. One person speaks for the company.',
        note: 'This happened <b>before</b> the repair, although it is phase 7 in the list. The clock started when the company learned of the theft.' },
      { id: '47-post', t: 'Post-incident', when: 'December 18, meeting room', q: 'The draft of the report says: "Cause: Dana opened a bad file." <b>What do you do with this sentence?</b>',
        see: '<p>Known facts: the password of <code>svc-backup</code> was guessed at the fifth try. The account could sign in from any computer.</p>',
        o: [['Keep it, because it is true', false, 'It is how it began. But somebody opens a bad file every year. Why could one file cost 2.4 GB?'], ['Ask why again, until you find something that you can fix', true], ['Leave the cause out, so that nobody is blamed', false, 'Without a cause, nothing changes. You can name a cause without blaming a person.']],
        log: 'Dec 18: Root cause: weak password, sign-in from anywhere. Owner Marcus, due Jan 15.',
        note: 'The <b>root cause</b> is the weak service account. It can be fixed. Each action gets an owner and a date, and this goes into the report.' },
    ],
  },
  sort: {
    title: 'Which phase does it belong to?', buckets: ['Containment', 'Eradication', 'Recovery', 'Post-incident'], items: [
      ['Move an infected PC to a separate network', 'Containment', 'It stops the spread. The malware is still there.'],
      ['Put a suspicious attachment into quarantine', 'Containment', 'It is locked up, but not deleted.'],
      ['Delete the account that the attacker created', 'Eradication', 'It removes what the attacker left behind.'],
      ['Install the patch that closes the way in', 'Eradication', 'It removes the cause.'],
      ['Restore the files from a clean backup', 'Recovery', 'Work can go on.'],
      ['Watch the rebuilt server closely for two weeks', 'Recovery', 'You make sure that it stays clean.'],
      ['Write down what should change, and who does it', 'Post-incident', 'These are the lessons learned.'],
    ],
  },
  whys: {
    title: 'Ask why until you can fix it', rows: [
      ['Why 1', 'Why did 2.4 GB leave the company?', 'The attacker was on the file server with <code>svc-backup</code>.', C.stop],
      ['Why 2', 'Why did the attacker have that account?', 'The password was guessed at the fifth try.', C.stop],
      ['Why 3', 'Why was it so weak?', 'It was set by hand in 2019, and never checked.', C.talk],
      ['Why 4', 'Why could it be used on a laptop?', 'Nobody had limited where it may sign in.', C.talk],
      ['Root cause', 'Service accounts have no owner and no rules', 'This can be fixed: an owner, managed passwords, and sign-in from one server only.', C.fix],
    ],
    end: '"Dana opened a file" is where it started. The root cause is what turned one mistake into a disaster.',
  },
  recall: { id: '47', items: [
    ['Why do you isolate a computer, and not switch it off?', 'Isolation stops the attacker too. But the memory stays, with running programs, connections, and keys.'],
    ['Containment and eradication: what is the difference?', '<b>Containment</b> stops the spread, and the attacker\'s things are still there. <b>Eradication</b> removes them and closes the way in.'],
    ['Which backup do you restore after a break-in?', 'The last one from <b>before</b> the break-in began. A later one can hold the attacker\'s changes.'],
    ['Notification is late in the list. Why do you think about it on the first day?', 'Many time limits start when you learn of the breach. Legal has to check at once which ones apply.'],
    ['How do you know that you have found the root cause?', ['Two tests:', 'You can <b>fix</b> it', 'If it had been fixed before, this incident would not have happened']],
  ] },
};

export default {
  id: '4-7', minutes: 45,
  summary: 'Do the right thing at the right time. You run a data theft through all eight phases, from the exercise before it to the report after it.',
  data,
  widgets: { incident: (el, d) => import('./fig-4-7.js').then(m => m.incident(el, d)) },
  sections: [
    { id: 'order', title: 'Eight phases, and why this order', covers: [0, 1, 2, 3, 4, 5, 6, 7], html: `
<p class="lede">An <b>event</b> is anything you notice. An <b>incident</b> threatens security. A <b>breach</b> means that somebody got at data.</p>
<div data-w="steps" data-d="phases"></div>
<details class="deep"><summary>Other lists of phases <span class="tag">beyond</span></summary><div>
${T(['CompTIA SY0-801', 'Older exam (SY0-701)', 'NIST, 2012', 'NIST, since April 2025'], [
  ['<b>Preparation</b>', 'Preparation', 'Preparation', 'Govern, Identify, Protect'],
  ['<b>Identification, investigation</b>', 'Detection, analysis', 'Detection and analysis', 'Detect, Respond'],
  ['<b>Containment, eradication/recovery</b>', 'Containment, eradication, recovery', 'Containment, eradication, and recovery', 'Respond, Recover'],
  ['<b>Negotiation, notification</b>', 'Not a phase of its own', 'Not a phase of its own', 'Part of Respond and Recover'],
  ['<b>Post-incident</b>', 'Lessons learned', 'Post-incident activity', 'Improvement, all the time'],
])}
<p>NIST SP 800-61 Rev. 3 dropped the fixed circle of phases, because incidents today overlap. For the exam, learn the CompTIA list.</p></div></details>` },
    { id: 'before', title: 'Preparation and identification', covers: [0, 1], html: `
<p class="lede">You can't think clearly at 3 in the morning. So the thinking is done before.</p>
${T(['Preparation', 'What it is', 'What it gives you'], [
  ['<b>Training</b>', 'Everybody learns their own part', 'Nobody asks "What do I do?"'],
  ['<b>Testing</b>', 'Trying out whether the plan works', 'You find gaps before an attacker does'],
  ['<b>Tabletop exercises</b>', 'People <b>talk</b> through a case at a table', 'Cheap, and no risk for systems'],
  ['<b>Simulation</b>', 'People <b>act</b> as if it were real', 'Shows whether it works under pressure'],
  ['<b>Playbooks</b>', 'Written steps for one kind of incident, such as a lost laptop', 'The same good reaction every time'],
  ['<b>Roles</b>', 'Who leads, who analyzes, who speaks, who writes the log', 'One person decides, and nobody does it twice'],
])}
<div class="callout note"><b>Typical roles</b> Incident manager, analysts, forensics, legal, HR, communications, and management. One person writes down every step with its time.</div>
<h3>Identification: how you find out</h3>
<ul><li><b>Detection:</b> a tool raises an alert, or a user calls. Then you ask: is it real, how bad is it, and what is affected?</li>
<li><b>Internal advisory:</b> a warning from inside, such as the security team writing to the help desk.</li>
<li><b>External advisory:</b> a warning from outside: a vendor, an authority such as CISA, the police, or a customer.</li>
<li><b>Threat hunting:</b> a person searches without any alert, because an attacker may be inside unseen.</li></ul>
<p>CompTIA does not define the two advisories. This is their plain meaning.</p>
<div data-w="ask" data-d="askHunt"></div>
<div data-w="pick" data-d="tests"></div>` },
    { id: 'look', title: 'Investigation and containment', covers: [2, 3], html: `
<p class="lede">Now two goals pull in different directions: keep the traces, and stop the attacker. You need both.</p>
${T(['Investigation', 'What it means', 'Remember'], [
  ['<b>Digital forensics</b>', 'Collect, examine, analyze, and report digital traces', 'Work on a copy, never on the original'],
  ['<b>Preservation</b>', 'Keep evidence unchanged', 'No restart, save logs, stop automatic deletion'],
  ['<b>Chain of custody</b>', 'A record of who had the evidence, when, and why', 'One gap is enough for doubt in court'],
  ['<b>E-discovery</b>', 'Find and hand over electronic data for a legal case', 'Led by legal. Also normal mail and documents'],
])}
<div data-w="worked" data-d="example"></div>
<h3>Quarantine/isolation</h3>
<ul><li><b>Isolation:</b> cut a <b>computer</b> or a network off from the rest.</li>
<li><b>Quarantine:</b> lock a <b>file</b>, a mail, or a device in a safe place, where it can be examined but does no harm.</li></ul>
<div data-w="pflow" data-d="isolate"></div>
<div data-w="ask" data-d="askOff"></div>` },
    { id: 'pay', title: 'Negotiation', covers: [4], html: `
<p class="lede">New on this exam: an attacker demands money. Then somebody must decide whether to talk, and who.</p>
${T(['Question', 'Answer', 'Why'], [
  ['<b>Who talks?</b>', 'Specialists, together with legal and the insurer', 'Every answer tells the attacker something'],
  ['<b>Who decides?</b>', 'Top management, with legal advice', 'It is about money, law, and reputation'],
  ['<b>What can it bring?</b>', 'Time, and information. For example, ask them to decrypt <b>one</b> file as proof', 'You see whether they can keep their promise'],
  ['<b>Does paying solve it?</b>', 'Not for sure. The key may not work, and stolen data can still be sold', 'You have only the word of a criminal'],
  ['<b>Is paying allowed?</b>', 'Not always. In the US, paying a group on a <b>sanctions</b> list is illegal, even if you did not know', 'Check first. Tell the police early'],
])}
<div data-w="ask" data-d="askPay"></div>` },
    { id: 'back', title: 'Eradication/recovery', covers: [5], html: `
<p class="lede">CompTIA puts these two into one phase, but the order inside it is fixed: first remove, then restore.</p>
${T(['', 'Containment', 'Eradication', 'Recovery'], [
  ['<b>Question</b>', 'How do we stop it now?', 'How do we get rid of it?', 'How do we work again?'],
  ['<b>Examples</b>', 'Isolate, disable the account, block the address', 'Remove malware and new accounts, close the way in, install the system new', 'Restore a clean backup, return step by step, watch closely'],
  ['<b>Afterwards</b>', 'The attacker is locked in, but still there', 'The attacker is gone', 'The business runs'],
])}
<ul><li><b>Install new, don't clean.</b> You never know whether you found everything. A fresh system from a trusted image is safer.</li>
<li><b>Change passwords after the attacker is out.</b> Otherwise the attacker may read the new ones.</li></ul>
<div data-w="ask" data-d="askOrder"></div>
<div data-w="sorter" data-d="sort"></div>` },
    { id: 'tell', title: 'Notification/external reporting', covers: [6], html: `
<p class="lede">Each group needs something different, and some have a right to be told.</p>
${T(['Who', 'What they need', 'Who speaks'], [
  ['<b>Stakeholders</b>: management, owners, partners, insurer', 'Effect on the business, and what they must decide', 'Incident manager'],
  ['<b>Customers</b>', 'What happened, which data, what they should do now', 'Communications, after legal has read it'],
  ['<b>Law enforcement</b>', 'Facts and evidence. In the US, the FBI takes reports online at ic3.gov', 'Legal or management'],
  ['<b>Mandatory</b> reports to authorities', 'What a law or a contract asks for, <b>in time</b>', 'Legal or the privacy officer'],
])}
<h3>When does the clock start?</h3>
<p>Three examples show that the starting point matters as much as the number: <span class="tag">beyond</span></p>
${T(['Rule', 'Limit', 'Starts when'], [
  ['<b>GDPR</b>: personal data in the EU', '72 hours to the authority', 'The company becomes aware of the breach'],
  ['<b>HIPAA</b>: health data in the US', '60 days at most to the people affected', 'The breach is discovered'],
  ['<b>SEC</b>, the US stock market authority: listed companies', 'Four business days', 'The company decides that the incident is <b>material</b>, so important for investors'],
])}
<div class="callout trap"><b>Exam trap</b> Paying a ransom does not end the duty to notify. The data was still taken.</div>` },
    { id: 'run', title: 'Run the incident', covers: [0, 1, 2, 3, 4, 5, 6, 7], html: `
<p class="lede">Eight phases, eight decisions. You work with Priya, and every right decision goes into the log.</p>
<div data-w="incident" data-d="run"></div>` },
    { id: 'learn', title: 'Post-incident: learn from it', covers: [7], html: `
<p class="lede">Without this phase, you pay for the incident and get nothing for it.</p>
${T(['Step', 'Question', 'Result'], [
  ['<b>Root cause analysis</b>', 'Why could it happen at all?', 'One cause that you can fix'],
  ['<b>Lessons learned</b>', 'What worked, what did not, what do we change?', 'A list of actions, each with an owner and a date'],
  ['<b>Post-incident reporting (PIR)</b>', 'What must others know later?', 'Timeline, damage, cause, actions, and cost on paper'],
])}
<div data-w="steps" data-d="whys"></div>
<ul><li><b>Soon:</b> hold the meeting while people still remember, usually within two weeks.</li>
<li><b>Without blame:</b> people who fear punishment leave out the important part.</li>
<li><b>PIR</b> can also mean post-incident <b>review</b> in other books. It is the same idea.</li></ul>` },
  ],
  traps: [
    'Isolate an infected computer, but leave it on. Without power, the memory is gone.',
    'Containment stops the spread. Eradication removes the cause.',
    'Eradicate before you recover. Otherwise the attacker comes back.',
    'Restore a backup from before the break-in, not simply the newest one.',
    'A tabletop exercise is a discussion. In a simulation, people act.',
    'Threat hunting starts without an alert.',
    'Notification is near the end of the list, but the time limits start on the first day.',
    'Lessons learned look for what to change, not for somebody to blame.',
  ],
  cards: [
    ['Name the eight phases of incident response in CompTIA\'s order.', 'Preparation, identification, investigation, containment, negotiation, eradication/recovery, notification/external reporting, post-incident.'],
    ['What is a tabletop exercise?', 'People talk through a case at a table. No system is touched.'],
    ['What is a simulation?', 'People act as if the incident were real, for example with fake phishing.'],
    ['What is a playbook?', 'Written steps for one kind of incident, such as ransomware.'],
    ['What is threat hunting?', 'Searching for attackers without an alert, starting from an idea.'],
    ['What is an external advisory?', 'A warning from outside, such as from a vendor, an authority, or the police.'],
    ['What is an internal advisory?', 'A warning from inside the company, such as from the security team.'],
    ['What does preservation mean?', 'Keeping evidence unchanged: no restart, logs saved, no automatic deletion.'],
    ['What is a chain of custody?', 'The record of who had the evidence, when, and why.'],
    ['What is e-discovery?', 'Finding and handing over electronic data for a legal case. Legal leads it.'],
    ['What is isolation?', 'Cutting a computer or network off from the rest, while it stays on.'],
    ['What is quarantine?', 'Locking up a file, mail, or device so that it can be examined but does no harm.'],
    ['Who decides about paying a ransom?', 'Top management, with legal advice.'],
    ['Why can paying a ransom be illegal?', 'The group can be on a sanctions list. In the US, not knowing it is no excuse.'],
    ['What is eradication?', 'Removing malware, accounts, and everything else the attacker left, and closing the way in.'],
    ['What is recovery?', 'Bringing systems back from clean backups, and watching them closely.'],
    ['Which backup is safe after a break-in?', 'One that was made before the break-in began.'],
    ['Who may need to be notified?', 'Stakeholders, customers, law enforcement, and authorities where it is mandatory.'],
    ['What is a root cause analysis?', 'Asking why until you find a cause that can be fixed.'],
    ['What does PIR stand for on this exam?', 'Post-incident reporting: timeline, damage, cause, and actions in writing.'],
    ['Event or incident: what is the difference?', 'An event is anything you notice. An incident threatens security.'],
  ],
  quiz: [
    { q: 'EDR reports that malware on a laptop is contacting an outside server. What should the analyst do first to stop the damage and keep the evidence?', o: ['Switch the laptop off and lock it away', 'Isolate the laptop and leave it on', 'Reinstall the laptop from the standard image', 'Delete the malware and close the ticket'], a: 1, why: 'Isolation cuts the attacker off, and the memory stays. Switching off stops the attacker too, but destroys the traces in memory.' },
    { q: 'Managers and technicians meet for two hours and discuss what each of them would do in a ransomware attack. No system is touched. What is this?', o: ['A simulation', 'A threat hunt', 'A root cause analysis', 'A tabletop exercise'], a: 3, why: 'They talk through a case. In a simulation, they would act as if it were real.' },
    { q: 'What is the most likely reason that the malware came back?', x: 'Mar 3  first malware on SRV-2\nMar 9  malware found\nMar 9  restored backup of Mar 8\nMar 10 malware found again', o: ['The backup already held the malware', 'The backup was encrypted', 'The restore was not tested in a simulation', 'The server was isolated too early'], a: 0, why: 'The break-in began on March 3, so the copy of March 8 was not clean. A backup from before March 3 was needed.' },
    { q: 'An analyst has no alert, but suspects that stolen passwords are used at night. The analyst searches the sign-in logs for this pattern. What is this activity?', o: ['Alert tuning', 'E-discovery', 'Threat hunting', 'External advisory'], a: 2, why: 'It starts from an idea and not from an alert. E-discovery collects data for a legal case.' },
    { q: 'A help desk employee receives a mail that demands money for stolen data. What is the best next step?', o: ['Ask the sender for proof that the data is real', 'Give it to the incident manager, unanswered', 'Delete the mail, because it is probably a bluff', 'Reply that the company does not pay'], a: 1, why: 'Every reply is already a negotiation. Management, legal, and specialists decide. Asking for proof can be useful, but it is their job.' },
    { q: 'Which step belongs to eradication?', o: ['Removing the account that the attacker made', 'Moving the server to a separate network', 'Restoring the database from the last clean copy', 'Telling the customers what was stolen'], a: 0, why: 'It removes what the attacker left. The separate network is containment, and restoring is recovery.' },
    { q: 'After an incident, the report says: "Cause: an employee opened an attachment." Why should the team go on asking?', o: ['The employee must be named', 'The report must have five causes', 'Attachments are never the start of an attack', 'It names the start, not a cause that can be fixed'], a: 3, why: 'Somebody will always open an attachment. The question is why one opened file could do so much damage.' },
    { q: 'A company in the EU learns on Monday at 9:00 that personal data was stolen. The repair will take two weeks. When does the time limit for the authority start?', o: ['When the repair is finished', 'When the attacker is identified', 'On Monday, when the company learned of it', 'When the first customer complains'], a: 2, why: 'Under the GDPR, the 72 hours start when the company becomes aware. The repair does not matter for that.' },
    { q: 'Which two actions keep evidence usable?', o: ['Restarting the server to end the malware', 'Writing down who received the disk, and when', 'Opening the files to see what was changed', 'Asking the server team to clean the log', 'Working on a copy of the disk'], a: [1, 4], why: 'The record is the chain of custody, and the copy protects the original. A restart and opening files both change the evidence.' },
    { q: 'What phase does this playbook step belong to?', x: 'Step 4\n- disable the user account\n- end all sessions\n- block 198.51.100.23 on the firewall', o: ['Preparation', 'Containment', 'Recovery', 'Post-incident'], a: 1, why: 'All three stop the attacker from going on. Nothing is removed or repaired yet.' },
    { q: 'Lawyers ask IT for all mails and documents about a supplier from the last two years, because of a lawsuit. What is this?', o: ['E-discovery', 'Digital forensics', 'Threat hunting', 'Quarantine'], a: 0, why: 'E-discovery finds and hands over ordinary electronic data for a legal case. Forensics examines the traces of an attack.' },
    { q: 'During an attack, the team discusses every step by company email. The attacker is always one step ahead. What was missing in the preparation?', o: ['A larger mailbox for the team', 'A faster internet connection', 'A second signature on each mail', 'A way to talk outside the company network'], a: 3, why: 'Somebody who controls the mail system reads along. A phone group or another service keeps the plan secret.' },
    { q: 'A vendor writes that attackers use a flaw in its VPN device, and lists addresses to look for. What should the team do with this external advisory?', o: ['File it for the yearly report', 'Send it on to all customers', 'Check for the device, and search the logs', 'Wait until the monitoring tool raises an alert'], a: 2, why: 'An advisory is only useful if it leads to a search in your own systems. The tool may not know these signs yet.' },
    { q: 'Which result shows best that a lessons learned meeting was useful?', o: ['Each action has an owner and a date', 'The person who made the mistake was found', 'The meeting took place on the day of the attack', 'All logs of the incident were deleted'], a: 0, why: 'Only a change that somebody carries out prevents the next incident. Blame makes people hide facts.' },
  ],
};
