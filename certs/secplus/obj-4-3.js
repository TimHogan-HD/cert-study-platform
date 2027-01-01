// Lesson 4.3: vulnerability management. The scan report that the reader works through is in fig-4-3.js.
const C = { a: '#3451d1', b: '#d4890b', c: '#0e9f8e', d: '#8e4ec6', e: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'The first scan of Birchline\'s network finds 412 weaknesses. Omar can fix perhaps ten in a week. A colleague says: "Sort by score and start at the top." Why is that not good enough?',
    idea: 'You will never fix everything. So the skill is to fix the <b>right ones first</b>, and then to prove that they are gone.',
    points: ['<b>How bad</b> would it be?', '<b>How likely</b> is it: who can reach it, and is it already used?', '<b>How much</b> does this system matter to us?'],
    know: ['Choose the method that finds a given kind of weakness', 'Put findings in order when the score alone misleads', 'Decide between a patch, a compensating control, and an exception', 'Prove that a fix worked', 'Tell a bounty program from a responsible disclosure policy'],
  },
  loop: {
    title: 'The vulnerability management cycle', rows: [
      ['1', 'Identify', 'Scan, check the cloud settings, read the code, and compare with the list of addresses.', C.a],
      ['2', 'Prioritize', 'Severity, exposure, known attacks, and the value of the system.', C.b],
      ['3', 'Remediate', 'Patch or change the setting. If that is not possible: protect it in another way, or get an exception.', C.c],
      ['4', 'Verify', 'Scan again. A closed ticket is a claim, a clean scan is a proof.', C.d],
      ['5', 'Report', 'Inside to management and technicians, outside to those who must know.', C.e],
    ],
    end: 'New weaknesses appear every day. So the last step leads back to the first.',
  },
  askCred: {
    q: 'The same server is scanned twice. <b>Without</b> a sign-in: 3 findings. <b>With</b> a sign-in: 41. Did someone break something in between?',
    o: [
      ['Yes, the scanner damaged the server', false, 'A scan reads, and seldom breaks things. What can the scanner see only after a sign-in?'],
      ['No, with a sign-in the scanner also sees what is installed inside', true, 'From outside, it sees only open ports. From inside, it reads each version and setting. The 38 others were there all the time.'],
      ['No, the second scan has 38 false alarms', false, 'Usually it is the other way round. Which scan has to guess more?'],
      ['Yes, a sign-in opens new ports', false, 'It opens nothing. Think about what an owner of the house sees, and what a passer-by sees.'],
    ],
  },
  which: {
    title: 'Which method finds it?', items: [
      { q: 'An office PC lacks the update of December.', o: ['Vulnerability scan', 'CSPM', 'IPAM', 'Source code review'], a: 0, why: 'A scanner with a sign-in compares installed versions with a database of known weaknesses.' },
      { q: 'A storage folder in the cloud is open to everybody on the internet.', o: ['Source code review', 'IPAM', 'CSPM', 'Vulnerability scan'], a: 2, why: 'This is a wrong setting in a cloud account. CSPM reads such settings all the time.' },
      { q: 'A range of 200 addresses is in use, and no scanner has ever looked at it.', o: ['CSPM', 'IPAM', 'Source code review', 'Penetration test'], a: 1, why: 'IPAM knows all address ranges. Compared with the scan plan, the gap shows.' },
      { q: 'The shop software contains the password of its database.', o: ['IPAM', 'Vulnerability scan', 'CSPM', 'Source code review'], a: 3, why: 'It is written in the source code. A scan from outside never sees it.' },
      { q: 'An administrator of the cloud account has no MFA.', o: ['CSPM', 'Source code review', 'IPAM', 'Network scan'], a: 0, why: 'Missing MFA is a risky setting in the cloud, and part of every CSPM rule set.' },
    ],
  },
  example: {
    title: 'Choose which finding to fix', q: 'A dentist\'s office has time for one fix tonight. Which one? This case is made up.', rows: [
      ['A: CVSS 9.8 on an old test server. B: CVSS 7.5 on the remote desktop gateway.', 'The score says A. But the base score knows nothing about <b>this</b> office.', 'Ask who can reach each of them.'],
      ['The test server is on a separate network. The gateway is on the internet.', 'Nobody reaches A from outside. The whole world reaches B.', 'B moves up.'],
      ['B is in the KEV list. For A, no attack is known.', 'KEV means that attackers <b>already</b> use it. This is no longer a question of "if".', 'B is urgent.'],
      ['B protects access to patient records. A holds invented names.', 'The value of the system points the same way.', 'Fix B tonight, and plan A for next month.'],
    ],
    end: 'the score says how bad it can be. Exposure, known attacks, and value say how urgent it is for you.',
  },
  askTop: {
    q: 'A finding has a CVSS score of <b>9.8</b> and an EPSS of <b>0.001</b>. Another has <b>7.2</b> and <b>0.94</b>. What does the second number tell you?',
    o: [
      ['The first one is a mistake of the scanner', false, 'It can be real. But the two numbers answer different questions. What does CVSS not say?'],
      ['The second one is far more likely to be attacked soon', true, 'CVSS measures how bad it is. EPSS estimates the chance of an attack within 30 days: 0.1% against 94%.'],
      ['The first one is 9.8 times as dangerous', false, 'A score is not a factor. And danger also needs somebody who attacks. Which number is about that?'],
      ['The second one has already been fixed by most companies', false, 'EPSS says nothing about patches. Think of a weather forecast: what does 94% mean there?'],
    ],
  },
  treat: {
    title: 'What kind of answer is it?', buckets: ['Remediate', 'Mitigate', 'Accept'], items: [
      ['Install the patch', 'Remediate', 'The weakness is gone.'],
      ['Block the attack in the web application firewall', 'Mitigate', 'The hole is still there, but harder to reach.'],
      ['Uninstall a program that nobody uses', 'Remediate', 'What is not there can\'t be attacked.'],
      ['Move an old scanner to its own network', 'Mitigate', 'Fewer computers can reach it. A compensating control.'],
      ['The owner signs an exception until March', 'Accept', 'The company lives with the risk, knowingly and for a limited time.'],
      ['Turn off an unsafe protocol', 'Remediate', 'A wrong setting is repaired.'],
    ],
  },
  askDone: {
    q: 'The patch system reports: "Update installed on <b>all</b> 60 PCs." The next scan still finds the weakness on 9 of them. How is this possible?',
    o: [
      ['The scan is always out of date', false, 'It ran after the update. What can be missing between "installed" and "active"?'],
      ['The nine PCs were attacked and changed', false, 'Possible, but there are simpler reasons. What do many updates need at the end?'],
      ['Some need a restart, or have a second old copy of the program', true, 'Installed is not the same as active. This is why the proof has to come from <b>another</b> tool than the one that did the work.'],
      ['The update was for a different weakness', false, 'Then it would fail on all 60. What is different on just nine?'],
    ],
  },
  disclose: {
    title: 'Responsible disclosure: from the report to the publication', intro: 'Kim, an outside researcher, finds a hole in Birchline\'s shop. A clear policy keeps this calm.',
    lanes: ['Researcher', 'Birchline'], scen: [{ name: 'Report', steps: [
      { a: 0, b: 1, l: 'Private report', t: 'Kim finds the contact in <code>security.txt</code> and reports the hole to the company, and to <b>nobody else</b>.' },
      { a: 1, b: 0, l: 'Thank you, received', t: 'Priya confirms within the time that the policy promises. Silence is the main reason why people publish early.' },
      { a: 1, b: 1, l: 'Checks and repairs', t: 'The team repeats the finding, rates it, and builds the fix.' },
      { a: 1, b: 0, l: 'Fixed. Date?', t: 'Both agree on a day. 90 days after the report is a common limit.' },
      { a: 0, b: 0, l: 'Publishes', t: 'Now everybody can learn from it, and customers are already protected.' },
    ] }],
  },
  askPolicy: {
    q: 'A company has no money for a bounty program. Is a <b>responsible disclosure policy</b> still useful?',
    o: [
      ['No, because nobody reports a hole without pay', false, 'Many people do, if they know where, and if they are not threatened. What does a policy give them?'],
      ['No, because it invites attackers', false, 'Attackers need no invitation. For whom is this text written?'],
      ['Yes, because it replaces the scans', false, 'Reports from outside come by chance. They add to scans and do not replace them. So what is their use?'],
      ['Yes, because honest finders know where to report, and what is allowed', true, 'It costs a web page and a mailbox. Without it, a finder may give up, or publish the hole.'],
    ],
  },
  report: {
    title: 'Who needs which report?', items: [
      { q: 'The owner asks whether security got better this year.', o: ['A list of 412 findings', 'The trend of open critical findings', 'The source code', 'The scan settings'], a: 1, why: 'Management needs direction and risk, not each line.' },
      { q: 'Omar has to install the patches tonight.', o: ['Host, weakness, fix, and deadline', 'A chart of the year', 'The bounty rules', 'A press release'], a: 0, why: 'Technicians need exactly what to do, where, and until when.' },
      { q: 'A stranger writes that the shop has a hole.', o: ['A lawsuit', 'No answer', 'The internal scan report', 'A thank you, and the steps of the disclosure policy'], a: 3, why: 'The policy says how you answer. An internal report shows all your holes and stays inside.' },
      { q: 'You want hundreds of outsiders to search for holes, and you can pay.', o: ['An exception', 'A second scanner', 'A bounty program', 'CSPM'], a: 2, why: 'A bounty program pays for valid findings inside a fixed scope.' },
    ],
  },
  work: { title: 'Work the scan report', end: 'The findings are made up. Real reports also carry the CVE number and a link to the fix.' },
  recall: { id: '43', items: [
    ['Why does a high CVSS score alone not decide what you fix first?', 'The base score says how bad a weakness can be. It does not know who reaches your system, whether attacks happen, and what the system is worth.'],
    ['Why is a false negative worse than a false positive?', 'A false positive costs time. A false negative leaves a real hole open, and nobody knows about it.'],
    ['What do IPAM and CSPM find that a normal scan misses?', ['Two different gaps:', '<b>IPAM:</b> addresses and networks that nobody scans', '<b>CSPM:</b> risky settings in the cloud account']],
    ['When is a compensating control right, and when an exception?', ['Both are for weaknesses that can\'t be fixed now:', '<b>Control:</b> something else lowers the risk', '<b>Exception:</b> the owner accepts it in writing, until a date']],
    ['Why is the scan after the fix not optional?', 'Restarts are missing, hosts are offline, old copies remain. Only a new scan with the same settings shows that the weakness is gone.'],
  ] },
};

export default {
  id: '4-3', minutes: 42,
  summary: 'Work a scan report from the first look to the proof: find what matters, fix it, check it, and report it to the right people.',
  data,
  widgets: { scanwork: (el, d) => import('./fig-4-3.js').then(m => m.scanwork(el, d)) },
  sections: [
    { id: 'find', title: 'Identification: four ways to find weaknesses', covers: [0], html: `
<p class="lede">No method sees everything. Each one looks at a different place, so you combine them.</p>
<div data-w="steps" data-d="loop"></div>
${T(['Method', 'Looks at', 'Finds', 'Does not see'], [
  ['<b>Scanning</b>', 'Computers and network devices', 'Missing patches, weak settings, open ports', 'Networks that nobody told it about'],
  ['<b>IPAM</b>', 'The plan of all IP addresses', 'Unknown devices, networks without a scan', 'Weaknesses: it only shows where to look'],
  ['<b>CSPM</b>', 'Settings of the cloud account', 'Public storage, open ports, no MFA', 'Missing patches inside a server'],
  ['<b>Source code review</b>', 'The code itself', 'Logic mistakes, hard-coded secrets', 'Settings of the server it runs on'],
])}
<p>One line from each shows the difference:</p>
<pre class="code">Scan   FS-01 10.20.1.21 tcp/445  CVSS 8.8  remote code execution
IPAM   10.20.60.0/24  31 addresses in use  scan plan: none
CSPM   CRITICAL storage/shop-invoices  public read is allowed
Code   upload.sh:2  hard-coded secret</pre>
<h3>Kinds of scans</h3>
${T(['Choice', 'One way', 'Other way'], [
  ['<b>Sign-in</b>', '<b>Credentialed:</b> sees versions and settings, few false alarms', '<b>Non-credentialed:</b> sees what an attacker sees from outside'],
  ['<b>Place</b>', '<b>Internal:</b> what an intruder inside could use', '<b>External:</b> what the internet can reach'],
  ['<b>Manner</b>', '<b>Active:</b> sends requests to each device', '<b>Passive:</b> only listens. Safe for old medical and industrial devices'],
])}
<div data-w="ask" data-d="askCred"></div>
<h3>When the scan is wrong</h3>
<ul><li><b>False positive:</b> reported, but not there. It costs time.</li>
<li><b>False negative:</b> there, but not reported. This is worse, because nobody knows.</li></ul>
<div data-w="pick" data-d="which"></div>` },
    { id: 'prio', title: 'Prioritization: severity assessment', covers: [1], html: `
<p class="lede">There are always more findings than hours. So you sort by risk, and not only by score.</p>
${T(['Source', 'Answers', 'Looks like'], [
  ['<b>CVE</b>', 'Which weakness is it?', 'A number for one weakness'],
  ['<b>CVSS</b>', 'How bad can it be?', '0.0 to 10.0'],
  ['<b>EPSS</b> <span class="tag">beyond</span>', 'How likely is an attack in the next 30 days?', '0 to 1, so 0.94 is 94%'],
  ['<b>KEV</b> <span class="tag">beyond</span>', 'Is it already used in attacks?', 'It is on the list, or not'],
  ['<b>You</b>', 'Who reaches it, and what is it worth to us?', 'Internet or inside, shop or test server'],
])}
${T(['CVSS score', '0.1 to 3.9', '4.0 to 6.9', '7.0 to 8.9', '9.0 to 10.0'], [['<b>Severity</b>', 'Low', 'Medium', 'High', 'Critical']])}
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askTop"></div>
<div class="callout note"><b>Current practice</b> Since June 2026, US federal agencies set deadlines by four questions: Is it exposed, is it in KEV, can the attack be automated, and how much control does it give?</div>` },
    { id: 'pen', title: 'Penetration test report review', covers: [1], html: `
<p class="lede">A scan lists what could be open. A <b>penetration test</b> walks in, to show what an attacker can really do.</p>
${T(['Part of the report', 'What you check'], [
  ['<b>Scope and dates</b>', 'What was tested, and what was left out? A clean report covers only this'],
  ['<b>Summary</b>', 'The main risks in plain words, for management'],
  ['<b>Findings with evidence</b>', 'Can we repeat it, and is it still true?'],
  ['<b>Attack path</b>', 'Do small findings lead together to a big one?'],
  ['<b>Recommendations</b>', 'Who fixes what, until when? And who tests it again?'],
])}
<p>An attack path shows why three "medium" findings can be one critical:</p>
<pre class="code">1. Medium  Printer shows the user name svc-scan without a sign-in
2. Medium  Its password is Scan2024
3. Medium  svc-scan may read all folders on FS-01
Result     All salary files read, starting from a printer</pre>
<div class="callout trap"><b>Keep it locked up</b> This report is a guide for attackers. Encrypt it, and give it only to people who need it.</div>` },
    { id: 'fix', title: 'Remediation and verification', covers: [2], html: `
<p class="lede">Remediation removes the weakness. When this is not possible, you must lower the risk in another way, or accept it openly.</p>
${T(['Answer', 'Means', 'Use it when'], [
  ['<b>Patch or upgrade</b>', 'The faulty code is replaced', 'Nearly always the first choice'],
  ['<b>Change the setting</b>', 'An unsafe option is turned off', 'There is no bug, only a bad setting'],
  ['<b>Remove</b>', 'Uninstall the software', 'Nobody needs it'],
  ['<b>Compensating control</b>', 'Another protection, such as segmentation or a WAF rule', 'The patch does not exist yet, or breaks something'],
  ['<b>Exception</b>', 'Written, signed by the risk owner, with an end date', 'The company decides to live with it for a while'],
])}
<div data-w="sorter" data-d="treat"></div>
<h3>The way of a patch</h3>
<ol><li><b>Test</b> the patch on a few computers.</li><li><b>Approve</b> it through change management, with a way back.</li><li><b>Pilot group</b> first, then everybody.</li><li><b>Verify</b> with a new scan.</li></ol>
<h3>Verification</h3>
<ul><li><b>Scan again</b> with the same settings and the same sign-in. Otherwise you compare two different things.</li>
<li><b>Look yourself</b> at the version or the setting.</li>
<li><b>Retest:</b> the penetration tester tries the same way in once more.</li></ul>
<div data-w="ask" data-d="askDone"></div>` },
    { id: 'tell', title: 'Reporting', covers: [3], html: `
<p class="lede">The same data becomes different reports. What counts is what the reader has to decide.</p>
${T(['', 'Internal reporting', 'External reporting'], [
  ['<b>For whom</b>', 'Management, and technicians', 'Customers, authorities, suppliers, researchers'],
  ['<b>Contains</b>', 'Management: trend, risk, share fixed in time. Technicians: host, fix, deadline', 'What they need to protect themselves, and no more'],
  ['<b>Example</b>', '"Critical findings open longer than 14 days: 3, last month 11"', '"Update the shop app to version 4.2"'],
])}
<h3>When outsiders find something</h3>
${T(['', 'Bounty program', 'Responsible disclosure policy'], [
  ['<b>Idea</b>', 'Pay outsiders for valid findings', 'Tell finders how to report, and what is allowed'],
  ['<b>Costs</b>', 'Rewards, and work to check many reports', 'A web page and a mailbox'],
  ['<b>Rules</b>', 'Scope, amounts, forbidden methods', 'Contact, time to answer, no lawsuit for good-faith research'],
  ['<b>Good for</b>', 'Mature companies that can fix quickly', 'Every company'],
])}
<div data-w="ladder" data-d="disclose"></div>
<p>The contact stands in a small text file on the website:</p>
<pre class="code">https://birchline.example/.well-known/security.txt

Contact: mailto:security@birchline.example
Expires: 2027-06-30T00:00:00Z
Policy: https://birchline.example/disclosure</pre>
<ul><li><b>Coordinated disclosure</b> is the newer name for responsible disclosure.</li>
<li><b>Full disclosure</b> means to publish everything at once. Attackers then know it before the fix exists.</li></ul>
<div data-w="ask" data-d="askPolicy"></div>
<div data-w="pick" data-d="report"></div>` },
    { id: 'work', title: 'Work a scan report', covers: [0, 1, 2], html: `
<p class="lede">Your turn: six findings, one week, and a rescan at the end. The score is only one of the columns.</p>
<div data-w="scanwork" data-d="work"></div>` },
  ],
  traps: [
    'The highest CVSS score is not always first. Exposure and known attacks count too.',
    'A vulnerability scan finds and lists. A penetration test exploits.',
    'IPAM finds no weaknesses. It shows what you forgot to scan.',
    'CSPM checks settings of the cloud account, not patches inside a server.',
    'A credentialed scan has fewer false positives than one without a sign-in.',
    'A ticket marked "done" is no proof. A rescan is.',
    'A bounty program pays. A responsible disclosure policy only sets the rules.',
    'An exception needs an owner, a signature, and an end date.',
  ],
  cards: [
    ['Name the steps of vulnerability management.', 'Identify, prioritize, remediate, verify, report. Then again.'],
    ['What does a credentialed scan see?', 'Installed versions and settings from the inside, with few false positives.'],
    ['What does a non-credentialed scan show?', 'What an attacker without an account can see.'],
    ['When do you use a passive scan?', 'For sensitive devices, such as old medical or industrial ones. It only listens.'],
    ['What is a false positive?', 'A finding that is reported, but does not exist.'],
    ['What is a false negative?', 'A weakness that exists, but is not reported.'],
    ['What is IPAM?', 'A tool that plans and records all IP addresses. It shows unknown devices and unscanned networks.'],
    ['What does CSPM find?', 'Risky settings in cloud accounts, such as public storage or missing MFA.'],
    ['What does a source code review find?', 'Logic mistakes and hard-coded secrets that a scan from outside does not see.'],
    ['Which CVSS scores are critical?', '9.0 to 10.0'],
    ['Which CVSS scores are high?', '7.0 to 8.9'],
    ['What does the KEV list say?', 'Which weaknesses are already used in attacks.'],
    ['What do you check in a penetration test report?', 'Scope and dates, evidence, attack path, owner of each fix, and the retest.'],
    ['What is remediation?', 'Removing the weakness, for example with a patch or a changed setting.'],
    ['What is a compensating control?', 'Another protection for a weakness that can\'t be fixed now, such as segmentation.'],
    ['What belongs in an exception?', 'The reason, the signature of the risk owner, and an end date.'],
    ['How do you verify a fix?', 'Scan again with the same settings and sign-in.'],
    ['What is a bounty program?', 'It pays outsiders for valid findings, within a fixed scope.'],
    ['What is a responsible disclosure policy?', 'It tells finders how to report a weakness, what is allowed, and how the company reacts.'],
    ['What do managers need in a report, and what do technicians need?', 'Managers: trend and risk. Technicians: host, fix, and deadline.'],
  ],
  quiz: [
    { q: 'A scan gives the results below. Which finding should be fixed first?', x: 'A 9.8 lab server, isolated, no exploit\nB 7.5 VPN gateway, internet, in KEV\nC 8.1 file server, internal, no exploit\nD 5.3 printer, internal, no exploit', o: ['Finding A', 'Finding B', 'Finding C', 'Finding D'], a: 1, why: 'B can be reached from the internet, and attackers already use it. A has the highest score, but nobody can reach it.' },
    { q: 'A scanner reports an old OpenSSH version on a Linux server. The maker of the system says that the bug was patched, but the version number stayed the same. What is this finding?', o: ['A false negative', 'A zero-day', 'A compensating control', 'A false positive'], a: 3, why: 'The weakness is reported, but it is not there. A false negative would be a real weakness that the scan missed.' },
    { q: 'A company wants to be told at once when a cloud storage folder becomes public. Which tool fits best?', o: ['CSPM', 'IPAM', 'A credentialed server scan', 'Source code review'], a: 0, why: 'CSPM checks the settings of cloud accounts all the time. A server scan looks inside machines, not at the settings of the account.' },
    { q: 'After an incident, the team learns that the attacked camera server was never scanned. Nobody knew its network. Which of the following would have shown the gap?', o: ['A higher CVSS limit', 'A bounty program', 'IP address management', 'A second scan of known networks'], a: 2, why: 'IPAM lists all address ranges in use. Comparing it with the scan plan shows what is missing.' },
    { q: 'A critical patch for a web shop breaks the payment page. A repaired patch comes in two weeks. What is the best action until then?', o: ['Wait, because the patch will come', 'Install it and lose the payments', 'Close the finding as accepted', 'Block the attack with a WAF rule'], a: 3, why: 'A rule in the web application firewall is a compensating control. Waiting leaves a critical hole open on the internet.' },
    { q: 'All tickets for a weakness are closed. What should the security team do next?', o: ['Repeat the scan with the same settings', 'Delete the old scan report', 'Raise the score of the finding', 'Start the next bounty program'], a: 0, why: 'Only a rescan proves that the weakness is gone. Missing restarts and offline hosts are common.' },
    { q: 'Two scans of the same server give very different results. What is the most likely reason?', x: 'scan 1: credentials=none   findings=4\nscan 2: credentials=ok     findings=57', o: ['The server was attacked in between', 'The second scan could read installed versions', 'The first scan used the wrong CVSS version', 'The second scan was passive'], a: 1, why: 'With a sign-in, the scanner sees software and settings inside the server. A passive scan would see less, not more.' },
    { q: 'A penetration test report has three medium findings and no high ones. What should the reviewer pay attention to?', o: ['Whether the logo of the tester is correct', 'Whether medium findings can be deleted', 'Whether the findings form an attack path', 'Whether the report has enough pages'], a: 2, why: 'Several small findings can lead together to full access. The rating of each single one does not show that.' },
    { q: 'A company wants outsiders to test its app all year and is ready to pay for valid findings. Which of the following should it set up?', o: ['A responsible disclosure policy', 'An annual audit', 'A CSPM tool', 'A bounty program'], a: 3, why: 'A bounty program pays for valid findings in a fixed scope. A disclosure policy only says how to report.' },
    { q: 'A researcher reports a hole and gets no answer for four months. The researcher then publishes it. What would have lowered this risk most?', o: ['A policy with a contact and a time to answer', 'A firewall rule against the researcher', 'A secret list of all findings', 'A higher price for the product'], a: 0, why: 'A disclosure policy tells finders what happens next. People usually publish early because nobody answers.' },
    { q: 'A hospital must check old infusion pumps that may crash when they are scanned. Which scan fits best?', o: ['An external scan', 'A credentialed scan', 'A passive scan', 'A scan at double speed'], a: 2, why: 'A passive scan only listens to traffic and sends nothing. A credentialed scan actively signs in to the device.' },
    { q: 'Which two belong into a proper exception for a weakness that can\'t be fixed?', o: ['A higher CVSS score', 'The signature of the risk owner', 'The removal from the inventory', 'An end date', 'A bounty for the finder'], a: [1, 3], why: 'An exception is a decision by the responsible person, for a limited time. The system stays in the inventory.' },
    { q: 'The board asks how vulnerability management is going. Which of the following is most useful for them?', o: ['The full list of 412 findings', 'The change in overdue critical findings', 'The version of the scanner', 'The commands for each patch'], a: 1, why: 'Leaders need the trend and the risk. Lists and commands are for the technicians who do the work.' },
    { q: 'A password was written into the source code of an internal program. Which method would most likely find it?', o: ['A network scan from outside', 'IP address management', 'A review of the source code', 'A check of the cloud settings'], a: 2, why: 'The password is in the code, so somebody or some tool must read the code. A network scan sees only open ports and answers.' },
  ],
};
