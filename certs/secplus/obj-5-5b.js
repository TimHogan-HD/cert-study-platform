// Lesson 5.5b: penetration tests, reconnaissance, and the three models for describing an attack. The clues of the
// exercise are the lines of 4.8a (logs.js), shortened. Its figures are in fig-5-5b.js.
const C = { pas: '#0e9f8e', act: '#3451d1', no: '#c8333b', plan: '#5b6475', att: '#d4890b', rep: '#8e4ec6' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const own = name => (el, d) => import('./fig-5-5b.js').then(m => m[name](el, d));
const CHAIN = ['Reconnaissance', 'Weaponization', 'Delivery', 'Exploitation', 'Installation', 'Command and Control', 'Actions on Objectives'];
const TACTICS = ['Reconnaissance', 'Resource Development', 'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation', 'Stealth', 'Defense Impairment', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Command and Control', 'Exfiltration', 'Impact'];
const CLUES = [
  '14:41 mailgw from=billing@paper-invoices.example to=dana.whitfield subject="Overdue invoice INV-20881" links=1',
  '14:49 WS-ACCT-07 started=wscript.exe args="INV-20881.js"',
  '14:49 to 15:00 WS-ACCT-07 asks for cdn-sync.example, once a minute',
  '15:30 to 15:31 FS-01 event=4625 user=svc-backup result=failure, four times',
  '15:31 FS-01 event=4624 user=svc-backup from WS-ACCT-07 result=success',
  '04:22 fw01 src=FS-01 dst=203.0.113.44 sent=2411724800',
];
const rows = (right, why) => CLUES.map((k, i) => ({ k, right: right[i], why: why[i] }));

const data = {
  start: {
    problem: 'The insurance company asks: "How far did the attacker get on December 8?" The board asks: "Could it happen again?" Omar says "they got in", and Marcus says "it was a virus". Who is right?',
    idea: 'Attacks go through steps, and the steps have <b>names</b>. With the names you can say how far an attack got. A penetration test walks the same steps, with permission.',
    points: ['<b>Models</b> describe an attack', '<b>Penetration tests</b> try one out', '<b>Reconnaissance</b> comes first in both'],
    know: ['Place a clue in the Cyber Kill Chain, in MITRE ATT&CK, and in the Diamond Model', 'Choose the right model for a question', 'Choose between a known, partially known, and unknown environment', 'Tell passive from active reconnaissance, and say what each leaves behind', 'Read the result of a port scan'],
  },
  recon: {
    title: 'Passive and active reconnaissance', intro: 'A tester with permission looks at Birchline\'s test shop. Watch whether the path crosses the <b>firewall</b>, because the firewall writes the log.',
    vb: [700, 270],
    nodes: [
      { id: 't', x: 100, y: 140, label: 'Tester', sub: '198.51.100.90' }, { id: 'ct', x: 350, y: 46, label: 'Certificate search', sub: 'public website' },
      { id: 'fw', x: 350, y: 222, label: 'fw01', sub: 'Birchline' }, { id: 's', x: 590, y: 222, label: 'Test shop', sub: '192.0.2.12' },
    ],
    edges: [['t', 'ct'], ['t', 'fw'], ['fw', 's']],
    mobile: { vb: [330, 400], pos: { ct: [230, 40], t: [90, 140], fw: [165, 250], s: [165, 360] } },
    steps: [
      { ph: 'Passive', color: C.pas, path: ['t', 'ct'], l: 'Names?', t: 'The tester asks a <b>public</b> website for all certificates of birchline.example.' },
      { ph: 'Passive', color: C.pas, path: ['ct', 't'], l: 'Four names', t: 'The answer has a forgotten test shop in it. No packet went to Birchline, so its logs show <b>nothing</b>.' },
      { ph: 'Active', color: C.act, path: ['t', 'fw', 's'], l: 'Port 443?', t: 'Now the tester sends packets to the test shop itself. The firewall lets this port through and logs it.' },
      { ph: 'Active', color: C.act, path: ['s', 'fw', 't'], l: 'Yes, nginx', t: 'The server answers, and names its software. nmap calls this port <b>open</b>.' },
      { ph: 'Active, blocked', color: C.no, path: ['t', 'fw'], l: 'Port 3389?', t: 'No rule allows remote desktop. The firewall drops the packet and logs it. <b>Nothing comes back</b>, so nmap calls the port <b>filtered</b>.' },
    ],
  },
  askSilent: {
    q: 'Priya watches every log, day and night. An attacker reads Birchline\'s job ads, old press releases, and public certificates. Why does Priya see nothing?',
    o: [
      ['The log settings are wrong', false, 'They can be perfect. Which computers did the attacker talk to?'],
      ['The attacker used encryption', false, 'Encryption hides the content, and a firewall still logs the connection. Was there a connection to Birchline?'],
      ['The attacker was too slow to be noticed', false, 'Speed matters for a scan. Think about where these three sources are stored.'],
      ['The attacker never touched a system of Birchline', true, 'Passive reconnaissance can\'t be detected. You can only give it less to find: publish less, and take old servers offline.'],
    ],
  },
  sort: {
    title: 'Passive or active?', buckets: ['Passive', 'Active'], items: [
      ['Look up the owner of a domain with whois', 'Passive', 'The answer comes from a public register.'],
      ['Scan the ports of the web server', 'Active', 'The packets reach the target and can be logged.'],
      ['Read job ads: "experience with FortiGate wanted"', 'Passive', 'The ad is on a job portal. It names the firewall.'],
      ['Search certificate logs for host names', 'Passive', 'The logs are public, and far from the target.'],
      ['Connect to port 22 and read the greeting', 'Active', 'This is banner grabbing. The server sees the connection.'],
      ['Call the front desk and ask for the IT manager', 'Active', 'A person at the target is involved, and may remember.'],
      ['Look at photos of the office on social media', 'Passive', 'Only the social network sees it.'],
      ['Run a vulnerability scan', 'Active', 'It sends thousands of requests to the target.'],
    ],
  },
  phases: {
    title: 'A penetration test from start to end', rows: [
      ['Planning', 'Permission and rules, in writing', 'Scope, dates, and contacts are agreed (rules of engagement, 5.3). Nothing is tested yet.', C.plan],
      ['Discovery', 'Learn about the target', 'Reconnaissance first, passive and then active. Then compare the findings with known weaknesses.', C.pas],
      ['Attack', 'Prove it', 'Use a weakness to get in, get more rights, and move on. Each new system leads <b>back to discovery</b>.', C.att],
      ['Reporting', 'Tell the company', 'What was reached, how, how bad it is, and how to fix it. Tools and test accounts are removed, and fixes are tested again.', C.rep],
    ],
    end: 'These are the four phases of NIST SP 800-115.',
  },
  askKnow: {
    q: 'Birchline fears that someone could buy a <b>stolen employee password</b>. It wants to know how far that person would get. How much should the tester know?',
    o: [
      ['Nothing except the company name', false, 'Then the tester spends days on getting in. But in this fear, the attacker is already in. With what?'],
      ['A normal user account, and little else', true, 'This is a <b>partially known environment</b>. It starts where the attacker would start, so the time goes into the question that matters.'],
      ['All diagrams, code, and administrator accounts', false, 'That finds the most weaknesses, but a thief with one password does not have all this. What does the thief have?'],
      ['It makes no difference to the result', false, 'It decides where the test starts, and so what it finds. Where does this attacker start?'],
    ],
  },
  teams: {
    title: 'Choose the test', items: [
      { q: 'A new payment system goes live in two weeks. As many weaknesses as possible must be found.', o: ['Known environment', 'Unknown environment', 'Physical test', 'Integrated test'], a: 0, why: 'With code and diagrams, no time is lost on searching. This finds the most in little time.' },
      { q: 'How would a stranger from the internet see us, with no help at all?', o: ['Known environment', 'Partially known environment', 'Unknown environment', 'Defensive test'], a: 2, why: 'The tester gets only the name of the company, like a real outsider.' },
      { q: 'Can somebody walk into the warehouse and plug something in?', o: ['Physical test', 'Unknown environment', 'Defensive test', 'Vulnerability scan'], a: 0, why: 'Locks, badges, and helpful people are the target of a physical test.' },
      { q: 'Attackers and defenders sit together. After each attack, they improve the alert at once.', o: ['Offensive', 'Defensive', 'Integrated', 'Physical'], a: 2, why: 'Both sides work together, so that the detection gets better on the same day.' },
      { q: 'A team tries to reach the payroll data without being noticed.', o: ['Defensive', 'Offensive', 'Integrated', 'Vulnerability scan'], a: 1, why: 'It plays the attacker with one goal. This also tests whether anybody notices.' },
    ],
  },
  example: {
    title: 'Sort evidence into the Diamond Model', q: 'Another company, another attack. Each clue gets a name in the models. This case is made up.',
    rows: [
      ['An email with a link lies in the mailbox of the front desk.', ['It has <b>arrived</b>. Nothing has run yet.', 'Kill Chain: Delivery', 'ATT&CK asks why: to get in'], 'Delivery. <b>Initial Access</b>.'],
      ['A new task starts an unknown program every morning.', ['It runs already. The task makes it come <b>back</b>.', 'So it is about staying'], 'Installation. <b>Persistence</b>.'],
      ['The program makes a list of all computers in the office.', ['Reconnaissance? No, that happens <b>outside</b>, before the attack.', 'This one is already inside'], 'Actions on Objectives. <b>Discovery</b>.'],
      ['It sends the list to 198.51.100.77.', ['The address is a tool of the attacker, not the attacker.', 'In the Diamond Model it is infrastructure'], '<b>Pivot:</b> which other computers talked to this address?'],
    ],
    end: 'ask what the attacker <b>gained</b> with this step. Arrived, ran, stayed, looked around, moved on, or took something?',
  },
  dia: {
    title: 'The Diamond Model, with an example', corners: [
      ['Adversary', 'Who? Not known yet'], ['Infrastructure', 'Over what? 198.51.100.77 and the sender\'s domain'], ['Capability', 'With what? The malware and its morning task'], ['Victim', 'Against whom? The front desk PC'],
    ],
    end: 'An <b>adversary</b> uses a <b>capability</b> over <b>infrastructure</b> against a <b>victim</b>. The lines are paths: from one known corner you search for the next.',
  },
  askEmpty: {
    q: 'In Priya\'s Diamond Model, the corner <b>adversary</b> says "unknown". A manager wants a name in it before the report goes out. What should Priya do?',
    o: [
      ['Leave it as unknown', true, 'Three known corners already help. The domain and the address lead to other victims and to blocks in the firewall. A guessed name would mislead everybody.'],
      ['Write the owner of the IP address', false, 'Attackers rent servers, or misuse the servers of others. Which corner does the address belong to?'],
      ['Write Dana, who opened the file', false, 'Dana did not attack anybody. Which corner is Dana\'s laptop in?'],
      ['Leave out the Diamond Model', false, 'It works with a gap, too. What can you do with the corners that you know?'],
    ],
  },
  askWhich: {
    q: 'Marcus wants to find out which attacker behavior the alerts would <b>miss</b>. Why does ATT&CK help more here than the Cyber Kill Chain?',
    o: [
      ['ATT&CK shows the exact order of every attack', false, 'It does not. Attackers skip and repeat. Which of the two is a line of steps?'],
      ['The Kill Chain covers only attacks by email', false, 'Delivery can also be a USB stick or a website. How fine are its seven steps?'],
      ['ATT&CK lists hundreds of behaviors, so you can check them off one by one', true, 'For each technique you ask: would we see it? The empty places are the gaps. Seven steps are too coarse for this.'],
      ['ATT&CK blocks the techniques by itself', false, 'It is a knowledge base, not a product. What do you compare with its list?'],
    ],
  },
  map: {
    title: 'Practice: one attack in three models', end: 'The clues are the log lines from lesson 4.8a, shortened. Times are UTC.',
    tasks: [
      { id: 'chain', t: 'Kill Chain', kind: 'line', places: CHAIN, q: 'For the insurance company: how far did the attacker get? <b>Give each clue its step in the Cyber Kill Chain.</b> A step can fit several clues.',
        idle: 'Go by the question: arrived, ran, stayed, calls home, or reached the goal?',
        rows: rows([CHAIN[2], CHAIN[3], CHAIN[5], CHAIN[6], CHAIN[6], CHAIN[6]], [
          'The email reaches the victim, and nothing has run yet. Which step is about arriving?',
          'The script <b>runs</b> now. It arrived before, and nothing here shows that it stays.',
          'A program asks for the same outside name every minute. It waits for orders.',
          'The attacker is inside already and works toward the goal. The Kill Chain has only one step for all of that.',
          'Moving on to a second computer has no step of its own in this model. It counts as work toward the goal.',
          'The files leave. This is what the attacker came for.',
        ]),
        note: 'The attacker reached the <b>last step</b>. No clue shows Installation. That does not mean it did not happen, so look for it. Three different clues share one step: here the model is too coarse.' },
      { id: 'attack', t: 'ATT&CK', kind: 'line', places: TACTICS, q: 'For the team: which behavior should trigger an alert next time? <b>Give each clue its ATT&amp;CK tactic.</b> Ask what the attacker wants with it.',
        idle: 'The tactic is the "why". Look at the table of tactics if you need it.',
        rows: rows([TACTICS[2], TACTICS[3], TACTICS[12], TACTICS[8], TACTICS[10], TACTICS[13]], [
          'With this email, the attacker wants to reach Birchline for the first time.',
          'Here a program starts. Which tactic is about running code?',
          'The laptop reports to the attacker again and again. Which tactic is about steering a system?',
          'Four wrong passwords in a minute. What does somebody want who guesses passwords?',
          'The password is known by now. What is new is a <b>second computer</b>. Which tactic is about reaching other systems?',
          'Look at the direction and the size: 2.4 GB leave the company.',
        ]),
        note: 'Six clues, six tactics. The last three were one step in the Kill Chain. With ATT&CK you see that an alert for guessed passwords would have come almost <b>13 hours</b> before the loss.' },
      { id: 'diamond', t: 'Diamond', kind: 'diamond', places: ['Adversary', 'Infrastructure', 'Capability', 'Victim'], q: 'For Priya: is there more of this attacker? <b>Give each clue its corner in the Diamond Model.</b>',
        idle: 'Ask of each clue: who, over what, with what, or against whom?',
        rows: [
          { k: 'paper-invoices.example', right: 'Infrastructure', why: 'It is a place on the internet over which the attack came. A website is not a weapon and not a person.' },
          { k: 'INV-20881.js', right: 'Capability', why: 'This is the thing that does the harm. With what does the attacker work?' },
          { k: 'WS-ACCT-07, Dana\'s laptop', right: 'Victim', why: 'The laptop belongs to Birchline. Against whom did the attack go?' },
          { k: '203.0.113.44', right: 'Infrastructure', why: 'An address on the internet that received the data. It is not the person behind it.' },
          { k: 'Name of the group: not known', right: 'Adversary', why: 'The clue is about <b>who</b> did it, even if nobody knows yet.' },
          { k: 'Hidden PowerShell script', right: 'Capability', why: 'A tool of the attacker. It ran on the laptop, but it is not the laptop.' },
          { k: 'FS-01, the file server', right: 'Victim', why: 'The server belongs to Birchline, and its files were stolen.' },
        ],
        note: 'Now <b>pivot</b>: search all logs for the two pieces of infrastructure. Any other computer that contacted them is probably a victim, too.' },
    ],
  },
  recall: { id: '55b', items: [
    ['When do you use which model?', ['It depends on the question:', '<b>Kill Chain:</b> how far did it get?', '<b>ATT&CK:</b> what exactly did they do, and would we see it?', '<b>Diamond:</b> what belongs together, and who else is hit?']],
    ['Reconnaissance and discovery sound alike. What is the difference in ATT&CK?', '<b>Reconnaissance</b> happens before the entry, from outside. <b>Discovery</b> happens after it, from inside.'],
    ['Why can\'t you detect passive reconnaissance?', 'No packet reaches your systems, so there is no log line. You can only publish less.'],
    ['Why would a company give a tester its diagrams and accounts?', 'Time costs money. A known environment lets the tester skip the search and go deeper, so more weaknesses are found.'],
    ['What does a penetration test show that a vulnerability scan can\'t?', 'A scan lists what <b>could</b> be weak. A test uses the weakness and proves what an attacker would really reach.'],
  ] },
};

export default {
  id: '5-5b', minutes: 45,
  summary: 'Describe one attack with the Cyber Kill Chain, MITRE ATT&CK, and the Diamond Model. Then plan a penetration test and read its first results.',
  data,
  widgets: { diamond: own('diamond'), mapattack: own('mapattack') },
  sections: [
    { id: 'models', title: 'Three models for one attack', covers: [0], html: `
<p class="lede">The models do not compete. Each one answers a different question.</p>
${T(['', 'Cyber Kill Chain', 'MITRE ATT&amp;CK', 'Diamond Model'], [
  ['<b>Question</b>', 'How far did the attack get?', 'What exactly did the attacker do?', 'Who used what, over what, against whom?'],
  ['<b>Shape</b>', '7 steps in a line', 'A table with 15 columns, the tactics', '4 connected corners'],
  ['<b>Order</b>', 'Fixed, from first to last', 'None. Attackers skip and repeat', 'None. One diamond for each event'],
  ['<b>Strong at</b>', 'A short report. Where could we have stopped it?', 'Finding gaps in detection, planning tests', 'Linking events, finding more victims'],
  ['<b>Weak at</b>', 'Insiders, stolen passwords, cloud', 'Too large for a quick overview', 'Does not show the course of an attack'],
  ['<b>From</b>', 'Lockheed Martin', 'MITRE, a US nonprofit', 'Three security researchers'],
])}
<h3>Cyber Kill Chain</h3>
<p>Break one link, and the attack fails. The earlier you break it, the less it costs.</p>
${T(['Step', 'The attacker', 'You can'], [
  ['<b>1 Reconnaissance</b>', 'looks for targets and addresses', 'publish less, watch for scans'],
  ['<b>2 Weaponization</b>', 'builds the malicious file, on their own computer', 'see almost nothing of it'],
  ['<b>3 Delivery</b>', 'sends an email, a link, or a USB stick', 'filter mail, train people'],
  ['<b>4 Exploitation</b>', 'gets the code to <b>run</b>', 'patch, block macros and scripts'],
  ['<b>5 Installation</b>', 'makes it <b>stay</b>, also after a restart', 'use EDR, allow only known programs'],
  ['<b>6 Command and Control</b>', 'steers the computer from far away', 'filter DNS and outgoing traffic'],
  ['<b>7 Actions on Objectives</b>', 'steals, encrypts, or destroys', 'separate networks, use DLP and backups'],
])}
<div class="callout trap"><b>Exam trap</b> <b>Delivery:</b> it arrives. <b>Exploitation:</b> it runs. <b>Installation:</b> it stays. Read the verb in the question.</div>` },
    { id: 'attack', title: 'MITRE ATT&CK', covers: [0], html: `
<p class="lede">A public collection of what real attackers do. It is built in levels, from why to how exactly.</p>
${T(['Level', 'Question', 'Example'], [
  ['<b>Tactic</b>', 'Why?', 'Initial Access (TA0001)'],
  ['<b>Technique</b>', 'How?', 'Phishing (T1566)'],
  ['<b>Sub-technique</b>', 'How exactly?', 'Spearphishing Attachment (T1566.001)'],
  ['<b>Procedure</b>', 'How did this group do it?', 'A false invoice as a ZIP file, sent on a Tuesday'],
])}
<h3>The 15 tactics</h3>
<p>The first two happen before the attack reaches you. Don't learn the numbers. Learn what the attacker <b>wants</b>:</p>
${T(['Tactic', 'The attacker wants to', 'Example'], [
  ['1 <b>Reconnaissance</b>', 'learn about you, from outside', 'Scan your addresses'],
  ['2 <b>Resource Development</b>', 'get servers, accounts, and tools', 'Register a false domain'],
  ['3 <b>Initial Access</b>', 'get in', 'Send a phishing email'],
  ['4 <b>Execution</b>', 'run code', 'Start a script'],
  ['5 <b>Persistence</b>', 'stay, also after a restart', 'Create a new account'],
  ['6 <b>Privilege Escalation</b>', 'get more rights', 'Become administrator'],
  ['7 <b>Stealth</b>', 'look normal and stay hidden', 'Name malware like a Windows program'],
  ['8 <b>Defense Impairment</b>', 'break or blind the defenses', 'Turn off the antivirus'],
  ['9 <b>Credential Access</b>', 'steal names and passwords', 'Guess passwords, log keys'],
  ['10 <b>Discovery</b>', 'learn about the inside', 'List all computers'],
  ['11 <b>Lateral Movement</b>', 'reach other systems', 'Remote desktop to a server'],
  ['12 <b>Collection</b>', 'gather the data', 'Pack files into one archive'],
  ['13 <b>Command and Control</b>', 'steer the systems', 'Ask for orders every minute'],
  ['14 <b>Exfiltration</b>', 'take the data out', 'Upload 2 GB'],
  ['15 <b>Impact</b>', 'destroy, encrypt, or disturb', 'Start the ransomware'],
])}
<div class="callout trap"><b>Older questions</b> Until April 2026 there were 14 tactics. <b>Defense Evasion</b> was then split into Stealth and Defense Impairment. The exam list is older, so expect the old name.</div>
<div data-w="ask" data-d="askWhich"></div>` },
    { id: 'diamond', title: 'Diamond Model of Intrusion Analysis', covers: [0], html: `
<p class="lede">Here is a new case, step by step. After that, you see it as a diamond.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="diamond" data-d="dia"></div>
<ul><li><b>Infrastructure:</b> addresses, domains, and mail accounts that the attacker uses.</li>
<li><b>Capability:</b> malware, tools, and methods. A phishing <b>domain</b> is infrastructure, a phishing <b>kit</b> is a capability.</li>
<li><b>Pivoting:</b> going from a known corner to the next one, for example from an address to all computers that contacted it.</li></ul>
<div data-w="ask" data-d="askEmpty"></div>` },
    { id: 'map', title: 'Map the attack on Birchline', covers: [0], html: `
<p class="lede">Now your case: the false invoice, the guessed password, and the stolen files. One attack, three models.</p>
<div data-w="mapattack" data-d="map"></div>` },
    { id: 'pentest', title: 'Penetration testing', covers: [1], html: `
<p class="lede">Would it work again? A penetration test finds out, before somebody else does.</p>
${T(['', 'Vulnerability scan', 'Penetration test', 'Red team exercise'], [
  ['<b>Question</b>', 'What could be weak?', 'What can really be reached?', 'Would we notice a real attack?'],
  ['<b>Uses the weakness?</b>', 'No', 'Yes, with permission', 'Yes, and tries to stay unseen'],
  ['<b>Done by</b>', 'A tool, often every week', 'People, often once a year', 'People, over weeks'],
  ['<b>Result</b>', 'A long list', 'Proof, risk, and a fix', 'How well the defenders react'],
])}
<div data-w="steps" data-d="phases"></div>
<h3>How much does the tester know?</h3>
${T(['Environment', 'The tester gets', 'Good for'], [
  ['<b>Known environment</b><br>Old name: white box', 'Diagrams, code, and accounts', 'Depth. It finds the most in little time'],
  ['<b>Partially known environment</b><br>Old name: gray box', 'A part, such as one user account', 'The view of an insider, or of a thief with a password'],
  ['<b>Unknown environment</b><br>Old name: black box', 'Only the name of the company', 'The view of a stranger. Slow, and it misses more'],
])}
<div class="callout trap"><b>Exam trap</b> This is about what the <b>tester</b> knows. Whether the employees know about the test is a different question.</div>
<div data-w="ask" data-d="askKnow"></div>
<h3>What kind of test is it?</h3>
${T(['Kind', 'What happens', 'Question it answers'], [
  ['<b>Physical</b>', 'Testers try doors, badges, and helpful people, or leave USB sticks. They carry a letter with the permission', 'Can a stranger get in?'],
  ['<b>Offensive</b><br>Often called red team', 'A team plays the attacker and has one goal', 'Can the goal be reached, and does anybody notice?'],
  ['<b>Defensive</b><br>Often called blue team', 'A team detects, answers, and closes gaps', 'How quickly do we see and stop it?'],
  ['<b>Integrated</b><br>Often called purple team', 'Both work together and share every step at once', 'Which alert is missing, and does the new one work?'],
])}
<div data-w="pick" data-d="teams"></div>` },
    { id: 'recon', title: 'Reconnaissance', covers: [2], html: `
<p class="lede">Every attack and every test begins with looking. The question is whether the target can notice it.</p>
${T(['', 'Passive', 'Active'], [
  ['<b>Contact with the target</b>', 'None. You ask others', 'Yes. You send something to its systems or people'],
  ['<b>In the target\'s logs</b>', 'Nothing', 'Your address, time, and requests'],
  ['<b>Examples</b>', 'whois, certificate logs, search engines, job ads, social media', 'ping, port scan, reading a greeting, vulnerability scan, phone calls'],
  ['<b>Defense</b>', 'Publish less', 'Close ports, limit requests, set an IDS alert'],
])}
<div data-w="pflow" data-d="recon"></div>
<div data-w="ask" data-d="askSilent"></div>
<h3>What passive sources tell</h3>
<p>None of these commands talks to a server of the target. Point at a command, or tap it, to see its job.</p>
<pre class="code">$ whois birchline.example
Domain Name: BIRCHLINE.EXAMPLE
Registrar: Example Registrar, Inc.
Creation Date: 2014-03-11T09:22:41Z
Registry Expiry Date: 2027-03-11T09:22:41Z
Name Server: NS1.DNSHOST.EXAMPLE
Registrant Organization: REDACTED FOR PRIVACY

$ theHarvester -d birchline.example -b crtsh
[*] Hosts found: 4
---------------------
mail.birchline.example
shop.birchline.example
test-shop.birchline.example
vpn.birchline.example</pre>
<ul><li><b>whois</b> shows who runs the DNS, and when the domain expires. Names of people are mostly hidden today.</li>
<li><b>theHarvester</b> searched public certificates. A <b>test shop</b> is interesting: test systems are often old and forgotten.</li></ul>
<h3>What an active scan tells</h3>
<pre class="code">$ nmap -sV 192.0.2.12
Nmap scan report for test-shop.birchline.example (192.0.2.12)
Host is up (0.021s latency).
Not shown: 997 filtered tcp ports (no-response)
PORT     STATE SERVICE  VERSION
80/tcp   open  http     nginx 1.24.0 (Ubuntu)
443/tcp  open  ssl/http nginx 1.24.0 (Ubuntu)
8080/tcp open  http     Apache Tomcat 9.0.31

Nmap done: 1 IP address (1 host up) scanned in 14.32 seconds</pre>
${T(['State', 'Meaning', 'Here'], [
  ['<b>open</b>', 'A program answers', 'Three web services. Why is 8080 public?'],
  ['<b>closed</b>', 'The computer answers, but no program listens', 'None'],
  ['<b>filtered</b>', 'No answer. Something, such as a firewall, blocks the way', '997 of the 1,000 ports that nmap tries'],
])}
<p>And this is what the firewall saw. One source, many ports, all within seconds:</p>
<pre class="code" style="white-space:pre-wrap;overflow-wrap:anywhere">2027-02-09T15:02:07Z fw01 action=deny proto=tcp src=198.51.100.90 dst=192.0.2.12 dport=21
2027-02-09T15:02:07Z fw01 action=deny proto=tcp src=198.51.100.90 dst=192.0.2.12 dport=22
2027-02-09T15:02:07Z fw01 action=deny proto=tcp src=198.51.100.90 dst=192.0.2.12 dport=3389</pre>
<div data-w="sorter" data-d="sort"></div>
<div class="callout note"><b>Gray area</b> A normal DNS lookup or a visit to the public website can leave a trace at the target. Many courses still call them passive.</div>` },
  ],
  traps: [
    'ATT&CK is a collection, not a fixed order. The Cyber Kill Chain is the one with an order.',
    'Reconnaissance is before the entry. Discovery is after it.',
    'A tactic is the why, a technique is the how.',
    'In the Diamond Model, an IP address or a domain is infrastructure, not the adversary.',
    'Weaponization happens on the attacker\'s own computer, so you do not see it.',
    'Unknown environment means that the tester knows little. It does not mean that the company was not told.',
    'A vulnerability scan does not use the weaknesses that it finds. A penetration test does.',
    'Without written permission, a penetration test is a crime, even with good intentions.',
  ],
  cards: [
    ['Name the seven steps of the Cyber Kill Chain.', 'Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and Control, Actions on Objectives.'],
    ['Delivery, Exploitation, Installation: what is the difference?', 'It arrives, it runs, it stays.'],
    ['What is MITRE ATT&CK?', 'A public collection of tactics and techniques that real attackers use.'],
    ['What is a tactic in ATT&CK?', 'The why: the goal of a step, such as Credential Access.'],
    ['What is a technique in ATT&CK?', 'The how: the way to reach the goal, such as phishing.'],
    ['Which ATT&CK tactic is moving from one computer to the next?', 'Lateral Movement.'],
    ['Which ATT&CK tactic is a new account that the attacker creates to come back?', 'Persistence.'],
    ['Which two tactics replaced Defense Evasion in 2026?', 'Stealth and Defense Impairment.'],
    ['Name the four corners of the Diamond Model.', 'Adversary, capability, infrastructure, victim.'],
    ['What is pivoting in the Diamond Model?', 'Going from a known corner to an unknown one, such as from an address to more victims.'],
    ['What does the tester get in a known environment?', 'Diagrams, code, and accounts. The old name is white box.'],
    ['What does the tester get in an unknown environment?', 'Only the name of the company. The old name is black box.'],
    ['Which test fits the fear of a stolen user password?', 'A partially known environment: the tester starts with one user account.'],
    ['Offensive, defensive, integrated: which colors are common?', 'Red team, blue team, purple team.'],
    ['What does an integrated test do better?', 'Both sides share each step, so detection improves at once.'],
    ['Which phases does NIST describe for a penetration test?', 'Planning, discovery, attack, reporting.'],
    ['What is passive reconnaissance?', 'Collecting information without contact with the target.'],
    ['What is active reconnaissance?', 'Sending something to the target, which can notice and log it.'],
    ['nmap says "filtered". What does it mean?', 'No answer came. Something such as a firewall blocks the port.'],
    ['How does a port scan look in a firewall log?', 'One source, many ports, a few seconds.'],
    ['What is banner grabbing?', 'Connecting to a port and reading the greeting, which often names the software and version.'],
  ],
  quiz: [
    { q: 'An attacker emails a document. A user opens it, and its macro starts. Which step of the Cyber Kill Chain is the start of the macro?', o: ['Delivery', 'Exploitation', 'Installation', 'Weaponization'], a: 1, why: 'The code runs now. Delivery was the arrival of the email, and Installation would make the malware stay.' },
    { q: 'A security team wants to compare its alerts with a detailed list of what attackers really do. Which source fits best?', o: ['Diamond Model', 'Cyber Kill Chain', 'NIST SP 800-115', 'MITRE ATT&CK'], a: 3, why: 'ATT&CK lists hundreds of techniques to compare with. The Kill Chain has only seven steps, which is too coarse.' },
    { q: 'An analyst finds that malware on five computers reports to one domain. In the Diamond Model, what is the domain?', o: ['Infrastructure', 'Capability', 'Adversary', 'Victim'], a: 0, why: 'The attack runs over the domain. The malware is the capability. The adversary is the person or group behind both.' },
    { q: 'Which ATT&CK tactic do these lines show best?', x: 'PC-14 started=whoami.exe\nPC-14 started=ipconfig.exe args="/all"\nPC-14 started=net.exe args="view"', o: ['Reconnaissance', 'Exfiltration', 'Discovery', 'Impact'], a: 2, why: 'The commands ask about the user, the network, and other computers, from inside. Reconnaissance takes place before the entry.' },
    { q: 'A company hires testers and gives them source code, network diagrams, and administrator accounts. What kind of test is this?', o: ['Known environment', 'Unknown environment', 'Partially known environment', 'Physical'], a: 0, why: 'The testers know everything. In a partially known environment, they would get only a part, such as one user account.' },
    { q: 'What did the tester most likely do?', x: '10:14:02 deny 198.51.100.7 port 21\n10:14:02 deny 198.51.100.7 port 23\n10:14:02 deny 198.51.100.7 port 25\n10:14:03 deny 198.51.100.7 port 445\n10:14:03 deny 198.51.100.7 port 3389', o: ['A password guess against one account', 'A search in certificate logs', 'A flood of requests to stop a server', 'A port scan'], a: 3, why: 'One source tries many different ports in two seconds. A search in certificate logs would leave nothing here.' },
    { q: 'A tester must first collect information that the target can\'t notice. Which of the following should the tester use?', o: ['A ping of all addresses', 'Job ads and certificate logs', 'A connection to the mail server', 'A call to the help desk'], a: 1, why: 'Both sources belong to others, so this is passive. The other three contact systems or people of the target.' },
    { q: 'Attackers and defenders of a company work side by side. After each simulated attack, they adjust the alert rules. What is this called?', o: ['Offensive testing', 'Defensive testing', 'Integrated testing', 'Unknown environment testing'], a: 2, why: 'Both sides share what they learn at once. In a purely offensive test, the defenders would learn about it later, from the report.' },
    { q: 'An attacker creates a hidden administrator account, to be able to return after a password change. Which ATT&CK tactic is this?', o: ['Initial Access', 'Lateral Movement', 'Collection', 'Persistence'], a: 3, why: 'The goal is to stay. Lateral Movement would be the step to another system.' },
    { q: 'A company wants to know what a thief could do with the password of one normal user. Which test answers this with the least waste of time?', o: ['Unknown environment', 'Partially known environment', 'Known environment', 'Vulnerability scan'], a: 1, why: 'The tester starts with one user account, just like the thief. In an unknown environment, much time goes into getting in first.' },
    { q: 'What should the tester conclude from this result?', x: 'PORT     STATE    SERVICE\n22/tcp   closed   ssh\n443/tcp  open     https\n3389/tcp filtered ms-wbt-server', o: ['A firewall probably blocks port 3389', 'Remote desktop is ready for sign-in', 'Port 22 is blocked by a firewall', 'No program listens on port 443'], a: 0, why: 'Filtered means that no answer came back. Closed, as on port 22, means that the computer did answer, but nothing listens.' },
    { q: 'A report must show the board in a few lines how far an attack got before it was stopped. Which model fits best?', o: ['Diamond Model', 'MITRE ATT&CK', 'Cyber Kill Chain', 'CVSS'], a: 2, why: 'Seven steps in a line show the progress at a glance. ATT&CK is more exact, but not in a few lines. CVSS rates weaknesses.' },
    { q: 'Which two are part of active reconnaissance?', o: ['Reading the greeting of an SSH server', 'Reading the social media posts of employees', 'Looking up the domain with whois', 'Scanning a server for weaknesses', 'Searching old press releases'], a: [0, 3], why: 'Both send something to the target, which can log it. The other three use public sources.' },
    { q: 'A manager says: "We scan for vulnerabilities each week, so we need no penetration test." What is the best answer?', o: ['Right, both give the same result', 'A scan does not show what an attacker can really reach', 'A penetration test is only required for government agencies', 'A scan is illegal without a penetration test'], a: 1, why: 'A scan lists possible weaknesses. A test uses and combines them, and so proves the real damage.' },
  ],
};
