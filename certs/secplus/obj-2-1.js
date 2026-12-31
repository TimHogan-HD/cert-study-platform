// Lesson 2.1: threats, CVE, and CVSS. The patch queue and the score bars are in fig-2-1.js.
// The scores of Log4Shell are from FIRST's CVSS v4.0 examples. CVE numbers of the year 2099 are made up.
const C = { plan: '#3451d1', get: '#0e9f8e', think: '#8e4ec6', out: '#d4890b', crit: '#c8333b', high: '#d4890b', med: '#3451d1' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Monday, 9:00. Omar\'s scan of Birchline Books lists 212 weaknesses. A training PC has one with 10.0, the highest score there is. The web shop has one with 7.1. There is time for one fix before noon. Which?',
    idea: 'A score says how <b>bad</b> a weakness is, not how <b>likely</b> it hurts you. So never sort by the score alone. Ask first:',
    points: ['<b>Is somebody using it in attacks now?</b>', '<b>Can they reach it?</b>', '<b>What would they get?</b>', 'Only then: <b>how high is the score?</b>'],
    know: ['Keep threat, vulnerability, exploit, and risk apart', 'Read a CVE number and a CVSS vector', 'Say why the same weakness gets three different scores', 'Turn a threat feed into something useful, step by step', 'Put a list of findings in the right order and defend it'],
  },
  askWord: {
    q: 'The mail server has a known weakness. No attack for it exists yet, and only the office can reach the server. A colleague writes: "<b>High risk</b>." What is wrong with that?',
    o: [
      ['Nothing, every weakness is a high risk', false, 'A risk needs more than a weakness. Which two things do you multiply?'],
      ['The weakness must be patched before it can be a risk', false, 'After the patch, this weakness is gone, and the risk with it. Look at the likelihood today.'],
      ['The impact may be large, but little speaks for the likelihood', true, 'Risk is likelihood times impact. No exploit and no way in from outside keep the likelihood low. That can change tomorrow, so somebody has to watch it.'],
      ['A weakness without an exploit is not a vulnerability', false, 'It is one, because the weakness is there. Which other word describes the code that uses it?'],
    ],
  },
  road: {
    title: 'From a found flaw to a line in your scan',
    intro: 'A CVE number does not appear by itself. This is the usual way, when everybody cooperates.',
    lanes: ['Finder', 'Vendor', 'CVE list', 'Your scanner'], scen: [{ name: 'CVE', steps: [
      { a: 0, b: 1, l: 'I found a flaw', t: 'A researcher tells the maker of the software first, in private. That gives time for a fix.' },
      { a: 1, b: 2, l: 'Reserve a number', t: 'Many vendors may assign CVE numbers themselves. Such a body is a <b>CVE Numbering Authority</b>. The record is now <b>Reserved</b>, without details.' },
      { a: 1, b: 2, l: 'Description and link', t: 'When the patch is ready, the record becomes <b>Published</b>. If the report was a mistake, it becomes <b>Rejected</b> and stays visible.' },
      { a: 2, b: 3, l: 'New entry', t: 'The scanner company adds a test for it. From now on, everybody means the same flaw by the same number.' },
      { a: 3, b: 3, l: 'Finds it on WEB-01', t: 'Your report shows the CVE number. With it, you find the patch, the score, and the news about attacks.' },
    ] }],
  },
  bars: {
    title: 'Log4Shell: one flaw, four scores',
    rows: [
      ['Attacked', 9.3, 'Critical', C.crit, 'E:A. Used in real attacks. Also assumed when nobody fills in E.'],
      ['Proof of concept', 8.9, 'High', C.high, 'E:P. Sample code is public, but no attacks are known.'],
      ['Unreported', 8.1, 'High', C.high, 'E:U. No sample code and no attacks are known.'],
      ['Unreported, office network only', 6.3, 'Medium', C.med, 'E:U and MAV:A. You add that only the local network can reach your server.'],
    ],
    end: 'The flaw never changed. What changed is what attackers do (Threat) and where <b>your</b> server stands (Environmental).',
  },
  askBase: {
    q: 'A vendor publishes a score of 9.3. Why is it <b>normal</b> that you work with a different number?',
    o: [
      ['The vendor often gets it wrong', false, 'The vendor describes the flaw itself, and usually well. What can the vendor not know?'],
      ['The vendor can\'t know your network or what your data is worth', true, 'A public score is nearly always only the <b>Base</b> score. Threat and Environmental are your part. They can move the score up or down.'],
      ['The score falls a little each day', false, 'Time alone changes nothing. It changes when attacks begin, or when you put the server elsewhere.'],
      ['Every scanner has a scale of its own', false, 'CVSS exists so that all use the same scale. Which groups does the vendor leave open?'],
    ],
  },
  cycle: {
    title: 'The threat intelligence life cycle at Birchline Books', rows: [
      ['Planning', 'Decide what you need to know', 'Marcus asks: "Who attacks small online shops, and how do they get in?" Without a question, you collect everything and use nothing.', C.plan],
      ['Collection', 'Gather raw data', 'Priya takes in a free feed, a paid feed, reports from the industry group, and the shop\'s own logs.', C.get],
      ['Processing', 'Make it usable', 'Remove doubles, bring dates and addresses into one format, translate. Nobody has judged anything yet.', C.get],
      ['Analysis', 'Decide what it means for us', '"Two groups attack the payment module that we use." This is where data becomes <b>intelligence</b>.', C.think],
      ['Dissemination', 'Give it to those who need it', 'Marcus gets half a page. The firewall gets the list of bad addresses. Each reader gets a form they can use.', C.out],
      ['Feedback', 'Ask whether it helped', '"The list blocked a supplier." So the next round starts with a better question.', C.plan],
    ],
    end: 'Some books count five steps and put feedback into planning. The <b>order</b> is what counts.',
  },
  askFeed: {
    q: 'Birchline buys three more threat feeds. Now 40,000 new addresses arrive each day, and nobody is better protected. Which step is missing most?',
    o: [
      ['Collection, because more sources are always better', false, 'There is plenty of raw data already. What has nobody done with it?'],
      ['Dissemination, because more people should get the list', false, 'Then more people have 40,000 addresses. What would make them worth sending?'],
      ['Analysis, because nobody asked what matters to this company', true, 'A feed is only data. Somebody has to decide what fits your systems, how sure it is, and what to do about it.'],
      ['Processing, because the addresses are in the wrong format', false, 'A program could fix that in a minute. The question would still be open: so what?'],
    ],
  },
  example: {
    title: 'Two findings, one free hour', q: 'A dentist\'s office has a scan report with two rows, and a technician with one hour. This case is made up.',
    rows: [
      ['Row A: CVSS 9.3, on a lab PC that has no network connection.', 'Critical, so it looks like the first job. But an attacker would have to stand in front of it.', 'Do not decide yet. Look at row B.'],
      ['Row B: CVSS 7.1, on the public booking server.', ['Lower score, but the whole internet can reach it.', 'So the next question: does anybody use it?'], 'Look up the CVE number in a list of <b>exploited</b> flaws.'],
      ['The list says: used in attacks since last week.', 'Likelihood is no longer a guess. And the server holds the names and appointments of patients.', '<b>Patch B now.</b> Write A down with a date. It is lower, not gone.'],
    ],
    end: 'attacked now, reachable, valuable, and then the score. Severity is not risk.',
  },
  jobs: {
    title: 'Fix these in the right order', end: 'All of this is made up. A number that is not in the feed has no known attacks. The real list of exploited flaws is called KEV, and the US agency CISA keeps it.',
    cases: [
      { id: '21-monday', t: 'Monday', q: 'This is Omar\'s Monday list, sorted by score. <b>Put the findings in the order in which you would fix them.</b>', start: ['pc', 'vpn', 'fs', 'shop'],
        feed: [['CVE-2099-10233', 'used in attacks on web shops since Friday'], ['CVE-2099-10871', 'sample code published, no attacks seen'], ['CVE-2099-10950', 'no news']],
        list: [
          { id: 'pc', name: 'Training PC', on: 'Practice files', cve: 'CVE-2099-10950', score: 10, sev: 'Critical', reach: 0, worth: 0 },
          { id: 'vpn', name: 'VPN on the firewall fw01', on: 'The way into the network', cve: 'CVE-2099-10871', score: 9.3, sev: 'Critical', reach: 2, worth: 3 },
          { id: 'fs', name: 'File server FS-01', on: 'All company files', cve: 'CVE-2099-10412', score: 8.7, sev: 'High', reach: 1, worth: 3 },
          { id: 'shop', name: 'Web shop WEB-01', on: 'Orders and customers', cve: 'CVE-2099-10233', score: 7.1, sev: 'High', reach: 2, worth: 3, hit: true },
        ], note: 'The lowest score comes first, because attackers use it today. The VPN is next: public sample code can become an attack within days. The 10.0 comes last, because nobody can reach that PC.' },
      { id: '21-same', t: 'Same score', q: 'Four findings, all with <b>8.7</b>. The score can\'t help you now. <b>Which order?</b>', start: ['screen', 'db', 'web', 'bk'],
        feed: [['CVE-2099-11005', 'used by ransomware groups inside company networks'], ['CVE-2099-11318', 'no attacks seen'], ['CVE-2099-11640', 'no attacks seen']],
        list: [
          { id: 'screen', name: 'Screen in the meeting room', on: 'Nothing', cve: 'CVE-2099-11640', score: 8.7, sev: 'High', reach: 1, worth: 0 },
          { id: 'db', name: 'Shop database DB-01', on: 'Orders and customers', cve: 'CVE-2099-11777', score: 8.7, sev: 'High', reach: 1, worth: 3 },
          { id: 'web', name: 'Web shop WEB-01', on: 'Orders and customers', cve: 'CVE-2099-11318', score: 8.7, sev: 'High', reach: 2, worth: 3 },
          { id: 'bk', name: 'Backup server BK-01', on: 'All backups', cve: 'CVE-2099-11005', score: 8.7, sev: 'High', reach: 1, worth: 3, hit: true },
        ], note: 'The backup server is only inside, but ransomware groups attack exactly this flaw, and without backups there is no way back. Then the shop, which the internet can reach. The screen can wait.' },
      { id: '21-noon', t: 'News at noon', q: 'Yesterday\'s order was right. Now the feed has news. <b>What do you change?</b>', start: ['vpn', 'blog', 'fs', 'pr'],
        feed: [['CVE-2099-12040', 'sample code published, no attacks seen'], ['CVE-2099-12266', 'NEW: used in attacks, comes in with a document'], ['CVE-2099-12519', 'no attacks seen']],
        list: [
          { id: 'vpn', name: 'VPN on the firewall fw01', on: 'The way into the network', cve: 'CVE-2099-12040', score: 9.3, sev: 'Critical', reach: 2, worth: 3 },
          { id: 'blog', name: 'Blog of the shop', on: 'Public articles', cve: 'CVE-2099-12519', score: 9.3, sev: 'Critical', reach: 2, worth: 1 },
          { id: 'fs', name: 'File server FS-01', on: 'All company files', cve: 'CVE-2099-12266', score: 8.6, sev: 'High', reach: 1, worth: 3, hit: true },
          { id: 'pr', name: 'Label printer in the warehouse', on: 'Nothing', cve: 'CVE-2099-12803', score: 6.9, sev: 'Medium', reach: 1, worth: 0 },
        ], note: 'No score changed, and still the order did. A document can bring the attack inside, so "office network only" protects less than it seems. This is why the queue is sorted again each day.' },
    ],
  },
  askKev: {
    q: 'A scan finds a flaw with no score in the NVD, the US list of all CVE numbers. The team wants to leave it for later. Why is that a mistake?',
    o: [
      ['No score means that the flaw is critical', false, 'It means neither high nor low. What does an empty field tell you?'],
      ['Only somebody has not scored it there yet', true, 'Since April 2026, NVD works on the most important entries first, and many others get no score from it. Look for the vendor\'s score, for attacks, and for exposure.'],
      ['A flaw without a score has no patch', false, 'Score and patch have nothing to do with each other. Who would tell you about a patch?'],
      ['The scanner must be broken', false, 'It found the CVE number, so it works. Where else could you learn how bad it is?'],
    ],
  },
  which: {
    title: 'Which one answers the question?', items: [
      { q: 'Do the scanner and the vendor mean the same flaw?', o: ['CVE', 'CVSS', 'Threat feed', 'Impact'], a: 0, why: 'A CVE number names exactly one known flaw.' },
      { q: 'How bad could this flaw be, on a scale that everybody uses?', o: ['CVE', 'CVSS', 'Likelihood', 'Threat feed'], a: 1, why: 'CVSS gives a severity from 0 to 10.' },
      { q: 'Which addresses do attackers use this week, in a form the firewall can load?', o: ['CVE', 'CVSS', 'Threat feed', 'Life cycle'], a: 2, why: 'A threat feed is a stream of current data for machines.' },
      { q: 'How much would we lose if the shop database were stolen?', o: ['Likelihood', 'CVE', 'Exploit', 'Impact'], a: 3, why: 'Impact is the damage if it happens. Likelihood is how probable it is.' },
      { q: 'What did industry colleagues see last month, and what does it mean for us?', o: ['Threat intelligence', 'CVSS', 'CVE', 'Patch'], a: 0, why: 'Data that somebody has judged and explained is intelligence.' },
    ],
  },
  recall: { id: '21', items: [
    ['Why does a CVSS of 7.1 sometimes come before a 10.0?', ['The score measures severity, not risk:', 'The 7.1 may be under attack and open to the internet', 'The 10.0 may be on a machine that nobody can reach']],
    ['What do CVE and CVSS each do?', 'CVE gives a flaw its name. CVSS says how severe it is. Neither one is a patch.'],
    ['What can change a CVSS score after it was published?', ['Two groups that you fill in:', '<b>Threat:</b> attacks begin, or stay away', '<b>Environmental:</b> where your system stands, and what it is worth']],
    ['What is the difference between a threat feed and threat intelligence?', 'A feed is raw data for machines. It becomes intelligence when somebody analyzes it and says what it means for this company.'],
    ['Processing or analysis: where is the line?', 'Processing makes data usable: one format, no doubles. Analysis decides what it means and what to do.'],
  ] },
};

export default {
  id: '2-1', minutes: 40,
  summary: 'Read CVE numbers and CVSS vectors, use threat feeds, and decide which weakness to fix first. You sort three real-looking patch lists.',
  data,
  widgets: { queue: (el, d) => import('./fig-2-1.js').then(m => m.queue(el, d)), scorebars: (el, d) => import('./fig-2-1.js').then(m => m.scorebars(el, d)) },
  sections: [
    { id: 'words', title: 'Four words that are not the same', covers: [0], html: `
<p class="lede">These words often stand next to each other as answers. Each one means something else.</p>
${T(['Word', 'Plain meaning', 'At Birchline Books'], [
  ['<b>Vulnerability</b>', 'A weakness', 'The VPN gateway is missing a patch'],
  ['<b>Threat</b>', 'Somebody or something that could use it and do harm', 'A gang that looks for such gateways'],
  ['<b>Exploit</b>', 'The code or method that uses the weakness', 'A script that opens the gateway'],
  ['<b>Risk</b>', 'What it means for <b>us</b>: likelihood x impact', 'High: it faces the internet and leads to all files'],
])}
<p>You can patch a vulnerability. You can\'t patch a threat, you can only keep it away from your weaknesses.</p>
${T(['', 'Likelihood', 'Impact'], [
  ['<b>Question</b>', 'How probable is it?', 'How bad is it if it happens?'],
  ['<b>Goes up with</b>', 'Contact with the internet, a public exploit, attackers who want what you have', 'Valuable data, long downtime, danger to people, fines, a damaged reputation'],
  ['<b>Goes down with</b>', 'Patches, MFA, fewer open services', 'Backups, separated networks, less data stored'],
])}
<div data-w="ask" data-d="askWord"></div>` },
    { id: 'cve', title: 'One name for one flaw', covers: [1], html: `
<p class="lede">Without a <b>CVE</b> number, a scanner, a vendor, and the news would call the same flaw three things.</p>
<pre class="code">CVE-2021-44228
    |    |
    |    running number, 4+ digits
    year in which it was given out</pre>
<ul><li><b>It is a name,</b> not a score and not a patch.</li>
<li><b>The year</b> is not always the year in which the flaw was found.</li>
<li><b>Who runs it:</b> the MITRE organization, paid by the US agency CISA.</li></ul>
<div data-w="ladder" data-d="road"></div>
<h3>Vulnerability types</h3>
<p>Every flaw has an origin. The origin tells you who has to fix it:</p>
${T(['Type', 'Example', 'Fixed by'], [
  ['<b>Software flaw</b>', 'A program trusts input that it should check', 'A patch from the vendor'],
  ['<b>Missing patch</b>', 'The fix exists, but nobody installed it', 'You, today'],
  ['<b>Misconfiguration</b>', 'A storage folder is open to everybody', 'You, by changing the setting'],
  ['<b>Weak or default credentials</b>', 'The camera still uses admin / admin', 'You, with new passwords and MFA'],
  ['<b>Design flaw</b>', 'A protocol without any sign-in', 'Often nobody. Replace it or shield it'],
  ['<b>Human weakness</b>', 'Somebody trusts a caller too quickly', 'Training and a clear procedure'],
])}
<div class="callout note"><b>Not every weakness has a CVE number.</b> CVE covers flaws in products. Your own wrong setting or weak password will never be in the list.</div>` },
    { id: 'cvss', title: 'How severe is it?', covers: [1], html: `
<p class="lede">CVSS turns the properties of a flaw into a number from 0 to 10. The current version is 4.0.</p>
${T(['Severity', 'Score'], [
  ['<b>None</b>', '0.0'], ['<b>Low</b>', '0.1 to 3.9'], ['<b>Medium</b>', '4.0 to 6.9'], ['<b>High</b>', '7.0 to 8.9'], ['<b>Critical</b>', '9.0 to 10.0'],
])}
<h3>The vector shows where the number comes from</h3>
<p>This is the real vector of Log4Shell, CVE-2021-44228. It scores <b>9.3 Critical</b>:</p>
<pre class="code">CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A</pre>
${T(['Part', 'It asks', 'Here', 'Other values'], [
  ['<b>AV</b> Attack Vector', 'From where?', '<b>N</b>etwork: from anywhere', 'Adjacent (same network), Local, Physical'],
  ['<b>AC</b> Attack Complexity', 'Is there a protection to beat?', '<b>L</b>ow: no', 'High'],
  ['<b>AT</b> Attack Requirements', 'Must the situation be right?', '<b>N</b>one', 'Present, such as perfect timing'],
  ['<b>PR</b> Privileges Required', 'Is an account needed?', '<b>N</b>one', 'Low, High (administrator)'],
  ['<b>UI</b> User Interaction', 'Must a user help?', '<b>N</b>one', 'Passive (sees a page), Active (opens a file)'],
  ['<b>VC VI VA</b>', 'Harm to this system: confidentiality, integrity, availability', '<b>H</b>igh, all three', 'Low, None'],
  ['<b>SC SI SA</b>', 'Harm to the systems behind it', '<b>N</b>one', 'Low, High'],
  ['<b>E</b> Exploit Maturity', 'Do attackers use it?', '<b>A</b>ttacked', 'Proof of concept, Unreported'],
])}
<div class="callout trap"><b>Exam trap</b> N is not always "none". In <code>AV:N</code> it means Network, the worst value. In <code>PR:N</code> it means none, and that is bad too: no account is needed.</div>
<h3>Four groups of metrics</h3>
${T(['Group', 'Describes', 'Filled in by', 'Changes the score?'], [
  ['<b>Base</b>', 'The flaw itself, the same everywhere', 'Vendor', 'Yes'],
  ['<b>Threat</b>', 'What attackers do right now', 'You', 'Yes'],
  ['<b>Environmental</b>', 'Your network, and what the system is worth to you', 'You', 'Yes'],
  ['<b>Supplemental</b>', 'Extra facts, such as danger to people', 'Vendor, if it wants to', '<b>No</b>'],
])}
<div data-w="scorebars" data-d="bars"></div>
<div data-w="ask" data-d="askBase"></div>
<details class="deep"><summary>Older scores: version 3.1 <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Never compare across versions.</b> Log4Shell has 10.0 in version 3.1 and 9.3 in version 4.0.</li>
<li><b>New names:</b> Threat was called Temporal. AT and the split between SC, SI, SA and VC, VI, VA are new.</li></ul></div></details>` },
    { id: 'intel', title: 'Know what attackers do', covers: [0], html: `
<p class="lede">No company sees every attack. So you use what others have seen, and you check whether it fits you.</p>
<ul><li><b>Threat feeds</b> bring bad addresses, domains, and file hashes in a form that a SIEM, a firewall, or EDR loads by itself.</li>
<li><b>Intelligence sources</b> are all the places from which you learn about threats:</li></ul>
${T(['Source', 'Examples', 'Strong at', 'Weak at'], [
  ['<b>Open source</b>, OSINT', 'News, vendor blogs, public advisories', 'Free, fast', 'You sort truth from rumor'],
  ['<b>Closed or proprietary</b>', 'Paid feeds and reports', 'Checked, with support', 'Price, and not made for you'],
  ['<b>Government</b>', 'Advisories from CISA', 'Reliable, with clear advice', 'Not always the first'],
  ['<b>Sharing groups</b>', 'Companies of one industry warn each other, often in an ISAC', 'Fits your business', 'Works only if members share'],
  ['<b>Dark web</b>', 'Sites where stolen data is sold', 'Shows whether your data is out', 'Needs experts'],
  ['<b>Your own logs</b>', 'Past incidents, blocked mail', 'Fits you exactly', 'Shows only what has reached you'],
])}
<ul><li><b>Judge a source</b> by four things: is it current, is it about us, is it correct, and how sure is it?</li></ul>
<h3>From data to a decision: the life cycle</h3>
<p>The <b>threat intelligence life cycle</b> is a circle of steps. Each one makes the result more useful:</p>
<div data-w="steps" data-d="cycle"></div>
<div data-w="ask" data-d="askFeed"></div>
<details class="deep"><summary>Formats and labels for sharing <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>STIX and TAXII:</b> STIX is the language in which threat data is written. TAXII is the way it travels.</li>
<li><b>TLP:</b> a label says how far you may pass something on. RED is for named people only, CLEAR is for everybody.</li></ul></div></details>` },
    { id: 'order', title: 'What to fix first', covers: [1, 0], html: `
<p class="lede">No team can fix everything at once. <b>Prioritization</b> puts the few that matter on top.</p>
${T(['Ask in this order', 'Where you find the answer', 'Why it comes here'], [
  ['<b>1. Is it attacked now?</b>', 'Threat feeds, the KEV list of CISA', 'Likelihood is no longer a guess'],
  ['<b>2. Who can reach it?</b>', 'Network plan, firewall rules', 'Millions of attackers, or only people inside'],
  ['<b>3. What is on it?</b>', 'Your inventory', 'This is the impact on you'],
  ['<b data-noacr>4. How high is the CVSS?</b>', 'Scan report', 'Decides when the rest is equal'],
])}
<div data-w="worked" data-d="example"></div>
<div data-w="queue" data-d="jobs"></div>
<div data-w="ask" data-d="askKev"></div>
<div data-w="pick" data-d="which"></div>
<details class="deep"><summary>Three more lists that help <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>KEV:</b> flaws with a CVE number, proof of real attacks, and a known fix. Sample code alone is not enough to get in.</li>
<li><b>EPSS:</b> the chance, from 0 to 1, that a flaw is attacked within 30 days. 0.05 means 5%. It says likely, not bad.</li>
<li><b>CWE:</b> the kind of mistake behind a flaw. CWE-89 is SQL injection. One CWE stands behind thousands of CVEs.</li></ul></div></details>` },
  ],
  traps: [
    'CVE is the name of a flaw. CVSS is its severity. Neither one is a patch.',
    'Severity is not risk. A 10.0 on a machine that nobody can reach can wait.',
    'A public score is normally only the Base score. Threat and Environmental are your job.',
    'Supplemental metrics never change the score.',
    'High starts at 7.0 and Critical at 9.0.',
    'AV:N means that the whole network can attack. It is the worst value, not "none".',
    'A threat feed is data. It becomes intelligence only through analysis.',
    'Processing cleans the data. Analysis decides what it means.',
  ],
  cards: [
    ['What is a vulnerability?', 'A weakness that somebody could use.'],
    ['What is an exploit?', 'The code or method that uses a vulnerability.'],
    ['Which two things make up a risk?', 'Likelihood and impact.'],
    ['What does CVE stand for, and what is it?', 'Common Vulnerabilities and Exposures: a public list that gives each known flaw its own number.'],
    ['What does the year in a CVE number mean?', 'When the number was given out. The flaw can be older.'],
    ['Name the three states of a CVE record.', 'Reserved, Published, and Rejected.'],
    ['What is a CNA?', 'A CVE Numbering Authority. It may assign CVE numbers. Many vendors are one.'],
    ['What does CVSS measure?', 'The severity of a vulnerability, from 0.0 to 10.0.'],
    ['Which CVSS range is Critical?', '9.0 to 10.0'],
    ['Which CVSS range is High?', '7.0 to 8.9'],
    ['Which CVSS range is Medium?', '4.0 to 6.9'],
    ['Name the four metric groups of CVSS 4.0.', 'Base, Threat, Environmental, and Supplemental.'],
    ['Which CVSS group never changes the score?', 'Supplemental.'],
    ['What does PR:N in a CVSS vector mean?', 'Privileges Required: none. The attacker needs no account.'],
    ['What is a threat feed?', 'A stream of current threat data, such as bad addresses, that security tools load by themselves.'],
    ['Name four intelligence sources.', 'For example open source, paid feeds, government advisories, and sharing groups of an industry. Your own logs count too.'],
    ['Name the steps of the threat intelligence life cycle.', 'Planning, collection, processing, analysis, dissemination, feedback.'],
    ['What happens in the processing step?', 'Raw data becomes usable: one format, no doubles, translated.'],
    ['What does dissemination mean?', 'Giving the result to the people and systems that need it, in a form they can use.'],
    ['What do you ask first when you prioritize a finding?', 'Is it used in attacks right now?'],
  ],
  quiz: [
    { q: 'A scan lists four findings. Which one should the team fix first?', o: ['CVSS 9.8 on a test server without a network', 'CVSS 8.6 on an internal print server', 'CVSS 7.2 on the public web server, now attacked', 'CVSS 9.1 on a public server, only sample code exists'], a: 2, why: 'Active attacks and contact with the internet weigh more than the score. The 9.1 comes next. The 9.8 can\'t be reached.' },
    { q: 'A technician and a vendor talk about a flaw in a mail server and want to be sure that they mean the same one. What should they use?', o: ['The CVE number', 'The CVSS score', 'The name of the server', 'The date of the scan'], a: 0, why: 'A CVE number stands for exactly one flaw. Thousands of flaws share the same CVSS score.' },
    { q: 'What does this vector say about the attacker?', x: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:H/UI:N/...', o: ['No account is needed, but physical access to the device is', 'A user with an account has to open a file first', 'The attacker must sit in the same local network', 'Any network will do, with an administrator account'], a: 3, why: 'AV:N is Network and PR:H is high privileges. UI:N means that no user has to help.' },
    { q: 'A vendor rates a flaw 9.3. The affected server at your company can only be reached from one locked room. Which metric group lets you adjust the score?', o: ['Base', 'Environmental', 'Supplemental', 'Threat'], a: 1, why: 'Environmental describes your own setup. Threat describes what attackers do. Base is the same for everybody.' },
    { q: 'An analyst removes doubles from a list of bad addresses and brings all of them into one format. Which step of the intelligence life cycle is this?', o: ['Collection', 'Dissemination', 'Processing', 'Analysis'], a: 2, why: 'Processing makes raw data usable. Analysis comes after it and asks what the data means.' },
    { q: 'A company wants its firewall to block addresses that attackers use this week, without manual work. What does it need?', o: ['A threat feed', 'A CVSS calculator', 'A yearly penetration test', 'A list of CVE numbers'], a: 0, why: 'A threat feed delivers current data that a firewall can load by itself. CVE numbers name flaws, not addresses.' },
    { q: 'Which finding is rated Critical?', x: 'ID  Host     CVSS 4.0\n1   web02    8.9\n2   db01     6.9\n3   vpn01    9.0\n4   print03  3.9', o: ['Finding 1', 'Finding 2', 'Finding 4', 'Finding 3'], a: 3, why: 'Critical starts at 9.0. The value 8.9 is still High.' },
    { q: 'A database server has a weakness. No exploit is known, and it sits in a separated network. It holds all patient records. How is the risk best described?', o: ['High likelihood, low impact', 'Low likelihood, high impact', 'High likelihood, high impact', 'Low likelihood, low impact'], a: 1, why: 'Without an exploit and without easy access, the likelihood is low. Patient records make the impact high.' },
    { q: 'A flaw had a CVSS of 8.1. A week later, the same flaw on the same server is rated 9.3. What is the most likely reason?', o: ['Attackers have started to use it', 'The server got a new address', 'The CVE number was changed', 'The patch was installed'], a: 0, why: 'When the exploit maturity rises to Attacked, the Threat metric raises the score. An address changes nothing, and a patch removes the finding.' },
    { q: 'Priya sends the managers half a page on current attacks, and sends the SIEM a file with 300 addresses. Which step is this?', o: ['Planning', 'Collection', 'Dissemination', 'Feedback'], a: 2, why: 'Dissemination gives each reader the result in a form they can use. Feedback would be their answer.' },
    { q: 'A manager says: "The finding has a CVE number, so we can just install the patch." What is the best reply?', o: ['Right, a CVE number is given out only together with a patch', 'Right, but only if the score is above 7.0', 'Wrong, patches exist only for critical flaws', 'Wrong, a CVE number says nothing about a patch'], a: 3, why: 'CVE is a name. Whether a patch exists is a separate question, and the vendor answers it.' },
    { q: 'Which two raise the likelihood that a vulnerability is attacked?', o: ['The system holds valuable data that is backed up', 'An exploit for it is freely available', 'The system can be reached from the internet', 'The system is described in the inventory', 'The scan report was sent to management'], a: [1, 2], why: 'A ready exploit and easy access make an attack more probable. Backups lower the impact, not the likelihood.' },
    { q: 'A hospital wants to learn about attacks that hit other hospitals, soon after they happen. Which source fits best?', o: ['A general news site', 'A sharing group for the health industry', 'The national list of CVE numbers', 'The hospital\'s own firewall log'], a: 1, why: 'Members of an industry group warn each other about attacks on their kind of business. The own log shows only what has already arrived.' },
    { q: 'What is the threat in this sentence? "A gang uses a stolen script against an unpatched VPN gateway to encrypt company files."', o: ['The gang', 'The script', 'The unpatched gateway', 'The company files'], a: 0, why: 'The gang could do the harm. The script is the exploit, the missing patch is the vulnerability, and the files are the asset.' },
  ],
};
