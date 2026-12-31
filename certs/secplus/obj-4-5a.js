// Lesson 4.5a: accounts, permissions, and access models. The practice screen (fig-4-5a.js) cleans up four accounts.
const C = { a: '#3451d1', b: '#0e9f8e', c: '#d4890b', d: '#8e4ec6', bad: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const KTR = [['keep', 'Keep'], ['limit', 'On request, 2 hours'], ['drop', 'Remove']], KR = [['keep', 'Keep'], ['drop', 'Remove']];

const data = {
  start: {
    problem: 'Nora Patel moved from the help desk to web development. Nora\'s account can still reset every password, and even read the finance folder. Nobody decided that. How did it happen, and how do you undo it?',
    idea: 'An account is a set of keys. Keys are handed out when somebody asks, and <b>nobody asks to give one back</b>. So taking back needs its own process.',
    points: ['<b>Give</b> only what the job needs', '<b>Take back</b> when the job changes or ends', '<b>Check</b> regularly what is still there'],
    know: ['Set up, change, and close an account in the right order', 'Name the account type and the rule that goes with it', 'Recognize six access control models from a short description', 'Clean up an account with too many rights', 'Run an access review, and say who has to decide'],
  },
  cycle: {
    title: 'The life of an account', rows: [
      ['Joiner', 'Somebody starts: provisioning', 'HR reports the new person. After the identity check, IT creates the account, adds it to the groups of the job, and hands over a device.', C.b],
      ['Mover', 'Somebody changes jobs', 'Add the new groups <b>and remove the old ones on the same day</b>. This step is forgotten most often, because nobody complains about too many rights.', C.c],
      ['Leaver', 'Somebody leaves: deprovisioning', 'Disable the account at once, end open sessions, and take back devices and tokens. Change shared passwords that the person knew. Delete later.', C.bad],
    ],
    end: 'Old rights that pile up are called <b>privilege creep</b>. It comes from the middle step.',
  },
  askDisable: {
    q: 'Sam Keller leaves today. A colleague wants to <b>delete</b> the account at once, "to be safe". Why do you disable it first?',
    o: [
      ['Because a deleted account can still sign in for some days', false, 'Deleting stops the sign-in too. Think about what else disappears with the account.'],
      ['Because a disabled account keeps its files, history, and identity', true, 'Nobody can sign in, so it is just as safe. But files can be handed over, and evidence stays. Deleting can\'t simply be undone.'],
      ['Because only HR may delete accounts', false, 'IT does it after HR gives the word. What might you need from this account next month?'],
      ['Because the license ends only at the end of the month', false, 'A license is a small matter here. What is lost for good when the account is gone?'],
    ],
  },
  proof: {
    title: 'Identity proofing: is this person who they say they are?', rows: [
      ['1', 'Resolution: which person is it?', 'Collect enough facts to point to exactly one person: name, date of birth, address.', C.a],
      ['2', 'Validation: is the evidence real?', 'Check that the passport or license is genuine, still valid, and says the same.', C.d],
      ['3', 'Verification: does it belong to this person?', 'Compare the face with the photo, on the spot or by video. A real passport can be a stolen one.', C.b],
    ],
    end: 'The three steps come from NIST. Only after them does the person get an account.',
  },
  askProof: {
    q: 'A caller says: "I\'m Theo Novak, I lost my phone. Reset my MFA." The caller knows Theo\'s <b>birthday and employee number</b>. What do you do?',
    o: [
      ['Reset it, because only Theo knows both', false, 'A birthday is on social media, and an employee number is on many papers. Who else could know them?'],
      ['Ask for one more fact, such as the street name', false, 'That is one more thing that can be looked up. Knowing facts <b>about</b> Theo is not being Theo. What can\'t a stranger do?'],
      ['Call Theo back at the number in the HR record', true, 'A stranger can know facts, but does not answer Theo\'s known phone. Approval by the manager, or video with an ID, works too.'],
      ['Refuse, because MFA may never be reset', false, 'People really do lose phones. You need a safe way to help the right person. How can you reach the real Theo?'],
    ],
  },
  askLocal: {
    q: 'All 60 laptops have the <b>same local administrator password</b>. Malware steals its hash from one laptop. How many laptops are in danger?',
    o: [
      ['One, because a local account works on one machine only', false, 'The account is local, but look at the password. What happens when you try it next door?'],
      ['None, because a hash is not a password', false, 'In Windows, some attacks sign in with the hash itself. Where else does the same hash fit?'],
      ['Only those where an administrator is signed in', false, 'The thief does not need a person who is signed in. The thief has something that fits. Where?'],
      ['All 60, because the same secret opens each of them', true, 'So every machine needs its <b>own</b> password. Windows LAPS does that: it sets a random one for each machine and changes it regularly.'],
    ],
  },
  exWho: {
    title: 'A contractor account that nobody closed', q: 'You check the accounts of a small clinic. One of them looks odd. This case is made up.',
    rows: [
      ['<code>ext-paint02</code>, a contractor. Last sign-in: eight months ago.', 'It is <b>dormant</b>: nobody uses it. Nobody would notice either if a stranger did.', 'Find out who asked for the account.'],
      ['The person who asked for it left in spring.', 'Now it is also <b>orphaned</b>: nobody is responsible for it.', 'Ask the head of the department. No answer means: <b>not needed</b>.'],
      ['It is in the groups <code>VPN-Users</code> and <code>Files-All</code>.', ['Two different doors:', 'VPN: from anywhere in the world', 'Files: to everything inside'], 'Disable the account today. Remove both groups.'],
      ['It has no end date.', 'A person had to remember to close it, and that failed. A date does not forget.', 'New rule: every third-party account <b>expires</b> with its contract.'],
    ],
    end: 'ask who needs it, when it was last used, and what it opens. Then fix the account <b>and</b> the process that let it grow old.',
  },
  fix: {
    title: 'Clean up the account', end: 'The rights and dates are made up. In a real review, the manager or the owner of the data decides, and IT carries it out.',
    cases: [
      { id: '45a-mover', t: 'Mover', q: 'Nora moved from the help desk to web development. Leave <b>only what the new job needs</b>.',
        who: [['Account', 'nora.patel'], ['Type', 'User'], ['Job', 'Web developer, since January 2025'], ['Before that', 'Help desk']],
        rows: [
          { n: 'Staff', u: 'Email, intranet, printers. Used today', o: KTR, at: 'keep', a: 'keep', why: { drop: 'Everybody at the company needs email and printers. Without this group, Nora can\'t work.', limit: 'Nora needs email all day. A limit is for rare, powerful rights.' } },
          { n: 'Web-Developers', u: 'Code and test server of the shop. Used today', o: KTR, at: 'keep', a: 'keep', risk: { keep: 'Change code on the test server' }, why: { drop: 'This is Nora\'s job now, and it was used today.', limit: 'Nora uses it every day. A request every two hours only gets in the way.' } },
          { n: 'HelpDesk-Password-Reset', u: 'Last used: December 2024', o: KTR, at: 'keep', a: 'drop', risk: { keep: 'Reset the password of every employee', limit: 'Ask for the right to reset passwords' }, why: { keep: 'It belongs to the old job and was last used before the move. A thief could take over any account with it.', limit: 'Is this part of the new job at all? If not, there is nothing to limit.' } },
          { n: 'Finance-Read', u: 'For one project, May 2023. Last used: May 2023', o: KTR, at: 'keep', a: 'drop', risk: { keep: 'Read invoices and bank details', limit: 'Ask for access to the finance folder' }, why: { keep: 'The project ended long ago. Being handy one day is not a need.', limit: 'The project is over, so there is no reason left, not even for two hours.' } },
          { n: 'DB-01 administrator', u: 'Needed about once a month, for a new release', o: KTR, at: 'keep', a: 'limit', risk: { keep: 'Copy or delete the whole shop database, at any time', limit: 'Ask for the shop database, but somebody must approve' }, why: { keep: 'Nora needs it one hour a month. The rest of the time it only helps a thief.', drop: 'Then the next release fails. Nora does need it, but how often?' } },
        ],
        note: 'The daily rights stay, the old ones go, and the powerful one exists only when it is needed. That last model is <b>just-in-time</b> access.' },
      { id: '45a-vendor', t: 'Vendor', q: 'The contract with the cooling company <b>ended in October</b>. Today is December 14. Close the door properly.',
        who: [['Account', 'ext-cooling01'], ['Type', 'Third-party'], ['Contract', 'Ended October 31, 2026'], ['Last sign-in', 'December 14, 05:41 UTC (last night)']],
        rows: [
          { n: 'Account', u: 'Enabled, no end date', o: [['on', 'Leave enabled'], ['off', 'Disable'], ['del', 'Delete now']], at: 'on', a: 'off', risk: { on: 'Sign in with an old password' }, why: { on: 'The contract is over, so nobody has a reason to sign in. Yet somebody did, last night.', del: 'Look at the last sign-in. Somebody has to investigate it, and deleting destroys traces.' } },
          { n: 'VPN-Users', u: 'Used last night from 203.0.113.45, without MFA', o: KR, at: 'keep', a: 'drop', risk: { keep: 'Reach the office network from anywhere' }, why: { keep: 'If somebody enables the account by mistake, the way in is open again.' } },
          { n: 'Building-Control', u: 'Temperature of the server room', o: KR, at: 'keep', a: 'drop', risk: { keep: 'Turn off the cooling of the server room' }, why: { keep: 'Only a company with a contract may control the cooling. This one has none.' } },
          { n: 'The sign-in of last night', u: 'Six weeks after the contract ended', o: [['skip', 'Ignore'], ['report', 'Report to security']], at: 'skip', a: 'report', why: { skip: 'Who signs in six weeks after the job is over? It may be a thief with a leaked password. Someone has to look.' } },
        ],
        note: 'Disabled, not deleted, because the sign-in of last night has to be examined. An <b>end date</b> on the account would have closed it in October.' },
      { id: '45a-svc', t: 'Service', q: 'A program copies files from FS-01 every night with <code>svc-backup</code>. Give it <b>exactly what that needs</b>.',
        who: [['Account', 'svc-backup'], ['Type', 'Service'], ['Used by', 'Backup program on BK-01'], ['Needs', 'Read all files on FS-01, every night']],
        rows: [
          { n: 'Backup right on FS-01', u: 'Used every night at 1:30', o: KTR, at: 'keep', a: 'keep', risk: { keep: 'Read the files on FS-01' }, why: { drop: 'Then there is no backup tonight. This is the one thing it needs.', limit: 'A program can\'t ask for approval in the middle of the night.' } },
          { n: 'Domain Admins', u: 'Added in 2022 "because the backup did not work"', o: KTR, at: 'keep', a: 'drop', risk: { keep: 'Control every computer of the company', limit: 'Ask for control over every computer' }, why: { keep: 'It makes everything work, also for a thief. Reading files on one server does not need power over the domain.', limit: 'A program can\'t request approval, and the job does not need this right at all.' } },
          { n: 'Interactive sign-in', u: 'At a keyboard or by remote desktop', o: [['yes', 'Allow'], ['no', 'Deny']], at: 'yes', a: 'no', risk: { yes: 'Work at the desktop of a server like a person' }, why: { yes: 'A program never sits at a keyboard. Whoever signs in that way is a person, and probably a thief.' } },
          { n: 'May sign in from', u: 'The program runs only on BK-01', o: [['any', 'Any computer'], ['bk', 'Only BK-01']], at: 'any', a: 'bk', risk: { any: 'Use the password from any laptop' }, why: { any: 'The program always starts from the same server. From anywhere else, it is not the program.' } },
        ],
        note: 'A program can\'t answer an MFA prompt. So you limit <b>what</b> it may do, <b>how</b>, and <b>from where</b>. A stolen password is then worth much less.' },
      { id: '45a-glass', t: 'Emergency', q: 'This account is for the day when <b>nobody else can sign in</b>. Make it ready for that, and useless for anything else.',
        who: [['Account', 'emergency-01'], ['Type', 'Emergency access'], ['For', 'Normal sign-in is down'], ['Last sign-in', 'Every Monday, by Marcus']],
        rows: [
          { n: 'Global administrator', u: 'Full rights over the cloud tenant', o: KTR, at: 'keep', a: 'keep', risk: { keep: 'Change every setting in the cloud' }, why: { drop: 'In an emergency, this account has to repair everything. Without the right, it is useless.', limit: 'On that day, the system that approves requests may be down as well.' } },
          { n: 'Sign-in rule that blocks unknown places', u: 'A faulty rule could lock out everybody', o: [['in', 'Applies'], ['out', 'Leave out']], at: 'in', a: 'out', why: { in: 'If this rule has a mistake, it locks out all administrators, and this account with them. Then who corrects it?' } },
          { n: 'How it signs in', u: 'At the moment: a password only', o: [['pw', 'Password only'], ['key', 'Security key in the safe']], at: 'pw', a: 'key', risk: { pw: 'Get in with one stolen password' }, why: { pw: 'It is the most powerful account of all. One leaked password must not be enough.' } },
          { n: 'When somebody uses it', u: 'It should happen almost never', o: [['none', 'Nothing'], ['alert', 'Alert at once']], at: 'none', a: 'alert', risk: { none: 'Work without anybody noticing' }, why: { none: 'Every use is either an emergency or an attack. In both cases you want to know now.' } },
          { n: 'Weekly work by Marcus', u: 'Marcus has another administrator account for this', o: [['ok', 'Allow'], ['stop', 'Stop']], at: 'ok', a: 'stop', why: { ok: 'If the account is used every Monday, an alert means nothing. Marcus has an account for this work.' } },
        ],
        note: 'It keeps its power and skips the rule that could lock it out. In exchange it gets a strong key, an alert, and no daily use. Test it regularly.' },
    ],
  },
  models: {
    title: 'Which access control model is it?', items: [
      { q: 'Lena made a folder and gives Omar access to it.', o: ['Discretionary', 'Mandatory', 'Role-based', 'Time-based'], a: 0, why: 'The owner decides, at their own discretion.' },
      { q: 'A file is marked Secret. Even its author can\'t open it to a colleague without clearance.', o: ['Discretionary', 'Mandatory', 'Rule-based', 'Just-in-time'], a: 1, why: 'Labels and clearances decide, and the system enforces them. Not even the owner can change that.' },
      { q: 'Every new cashier gets the group "Cashiers" and can use the till.', o: ['Rule-based', 'Mandatory', 'Role-based', 'Discretionary'], a: 2, why: 'The right follows from the job.' },
      { q: 'Traffic to port 22 is refused, whoever sends it.', o: ['Role-based', 'Discretionary', 'Time-based', 'Rule-based'], a: 3, why: 'A fixed condition for everybody. The person does not matter.' },
      { q: 'Store staff can sign in from 7 a.m. to 9 p.m.', o: ['Time-based', 'Just-in-time', 'Role-based', 'Mandatory'], a: 0, why: 'The clock decides whether the sign-in works.' },
      { q: 'An administrator asks for a right, gets it for two hours, and then it is gone.', o: ['Time-based', 'Just-in-time', 'Discretionary', 'Rule-based'], a: 1, why: 'The right does not exist before the request or after the two hours.' },
    ],
  },
  askJit: {
    q: 'Marcus uses administrator rights two hours a week. How does <b>just-in-time</b> access help when a thief steals Marcus\'s password on a Sunday?',
    o: [
      ['The password can\'t be stolen any more', false, 'It can be stolen as before. What is the account able to do on a Sunday?'],
      ['The thief gets an account without administrator rights', true, 'A right that exists only two hours a week can only be misused in those two hours. Rights that are always there are called <b>standing privilege</b>.'],
      ['The account can\'t sign in on a Sunday', false, 'That would be time-based access: the clock controls the sign-in. What does just-in-time control?'],
      ['The rights move to another administrator', false, 'Nobody receives them. What does Marcus have to do before the rights exist?'],
    ],
  },
  policy: {
    title: 'Rule on paper, or enforced by a system?', buckets: ['Logical/technical', 'Administrative/business'], items: [
      ['An account locks after 10 wrong passwords', 'Logical/technical', 'The system does it by itself.'],
      ['"Managers answer an access request within two days"', 'Administrative/business', 'People have to follow it.'],
      ['Sign-in from abroad needs a security key', 'Logical/technical', 'The sign-in system checks it each time.'],
      ['"Contractors need a signed agreement before they get an account"', 'Administrative/business', 'A step in a business process.'],
      ['A Group Policy that sets the length of passwords', 'Logical/technical', 'Windows refuses a shorter one.'],
      ['"Nobody approves their own access"', 'Administrative/business', 'A written rule. A system can enforce it later.'],
    ],
  },
  recall: { id: '45a', items: [
    ['Why does privilege creep happen mostly when somebody changes jobs?', 'The new rights are missed at once, so they are added. The old ones disturb nobody, so nobody removes them.'],
    ['What do you do when an employee leaves, and in which order?', ['Stop access first, clean up later:', '<b>Disable</b> the account and end open sessions', 'Take back devices and tokens, and change shared passwords', 'Hand over files, and <b>delete</b> after a set time']],
    ['How are time-based and just-in-time access different?', '<b>Time-based:</b> the clock decides when somebody may sign in. <b>Just-in-time:</b> a right is given on request for a short time and then removed.'],
    ['Why is an emergency account left out of some sign-in rules, although it is so powerful?', 'A faulty rule must not lock it out too. A security key, an alert on each use, and regular tests make up for it.'],
    ['Who decides in an access review, and why not IT?', 'The manager or the owner of the data. IT can see <b>which</b> rights exist, but not whether the job still <b>needs</b> them.'],
  ] },
};

export default {
  id: '4-5a', minutes: 40,
  summary: 'Give people the rights they need, and take them back in time. You clean up four accounts: a mover, a vendor, a service, and an emergency account.',
  data,
  widgets: { access: (el, d) => import('./fig-4-5a.js').then(m => m.access(el, d)) },
  sections: [
    { id: 'life', title: 'From the first day to the last', covers: [0], html: `
<p class="lede"><b>Provisioning</b> user accounts gives people access. <b>Deprovisioning</b> takes it away. In between, the job can change.</p>
<div data-w="steps" data-d="cycle"></div>
<div data-w="ask" data-d="askDisable"></div>
<div class="callout note"><b>Leaving on bad terms</b> If somebody is dismissed, disable the account <b>before or during</b> the talk with HR. Afterwards, an angry person still has access.</div>
<h3>First, know who it is</h3>
<p><b>Identity proofing</b> comes before the account, once. A sign-in later proves only that the same person is back.</p>
<div data-w="steps" data-d="proof"></div>
<div data-w="ask" data-d="askProof"></div>` },
    { id: 'rights', title: 'Permissions: assignments and implications', covers: [0], html: `
<p class="lede">Assign permissions to <b>groups</b>, and put people into groups. Then a new job means a new group, and nothing else.</p>
${T(['Mistake', 'What follows', 'Better'], [
  ['<b>Too many rights</b>', 'A mistake, or malware in that account, does far more damage', 'Least privilege: only what the job needs'],
  ['<b>Too few rights</b>', 'People share passwords or send files by private email', 'A quick way to ask for more'],
  ['<b>Rights given to one person</b>', 'Nobody finds them again when the person moves', 'Give them to a group'],
  ['<b>Groups inside groups</b>', 'The real rights are hidden, two levels down', 'Check what a person can <b>effectively</b> do'],
  ['<b>One person does it all</b>', 'The same person can order and pay, and nobody notices fraud', 'Separation of duties: two people for a risky task <span class="tag">beyond</span>'],
])}
<h3>How permissions add up</h3>
<p>These rules decide what somebody can really do:</p>
<ul><li><b>Windows groups add up.</b> Read from one group and write from another give both.</li>
<li><b>Deny wins</b> over allow, when both are set directly on the same file or folder.</li>
<li><b>Over the network,</b> share permissions and file (NTFS) permissions both apply. The stricter one wins.</li>
<li><b>Linux</b> shows owner, group, and others. Below, Grace may read and write, the group <code>hr</code> may read, and everybody else gets nothing.</li></ul>
<pre class="code">$ ls -l payroll.csv
-rw-r----- 1 grace hr 48213 Dec  8 09:12 payroll.csv</pre>` },
    { id: 'types', title: 'Account types', covers: [1], html: `
<p class="lede">The type of an account tells you which rule protects it.</p>
${T(['Type', 'Used by', 'The rule'], [
  ['<b>User</b>', 'One person, for daily work', 'No administrator rights, never shared'],
  ['<b>Privileged, global</b>', 'Administrators of a whole domain or cloud tenant', 'Very few, separate from the daily account, with strong MFA'],
  ['<b>Privileged, local</b>', 'Administrators of <b>one</b> machine: <code>Administrator</code>, <code>root</code>', 'A different password on every machine'],
  ['<b>Service</b>', 'A program, such as the backup', 'No sign-in at a keyboard, few rights, a managed password'],
  ['<b>Third-party</b>', 'A vendor, contractor, or partner', 'One account per person, with an end date tied to the contract'],
  ['<b>Emergency access</b>', 'Whoever repairs things when normal sign-in fails', 'Locked away, alert on every use, tested'],
])}
<div data-w="ask" data-d="askLocal"></div>
<div class="callout note"><b>Also called break glass</b> Like the hammer behind glass: everybody sees when it was used. Microsoft recommends at least two such accounts in the cloud.</div>
<div data-w="worked" data-d="exWho"></div>` },
    { id: 'models', title: 'Six access control models', covers: [2], html: `
<p class="lede">Ask one question of each model: <b>who or what decides?</b></p>
${T(['Model', 'What decides', 'Typical words in a question'], [
  ['<b>Discretionary</b>', 'The owner of the file', '"The owner shares the folder"'],
  ['<b>Mandatory</b>', 'Labels on data and clearance of people. The system enforces it', '"Top secret", "clearance", SELinux'],
  ['<b>Role-based</b>', 'The job', '"All nurses can", "group"'],
  ['<b>Rule-based</b>', 'A fixed condition, the same for everybody', '"If the traffic comes from", firewall'],
  ['<b>Time-based</b>', 'Clock and calendar', '"Weekdays from 7 to 19"'],
  ['<b>Just-in-time</b>', 'A request that is approved for a short time', '"For two hours, then removed"'],
])}
<div class="callout trap"><b>Two pairs of twins</b> Role-based and rule-based share the short form RBAC, so read the whole word. And MAC can mean mandatory access control or the address of a network card.</div>
<p>In Windows, one command sets the hours for an account in a domain:</p>
<pre class="code">C:\\&gt; net user sam.keller /times:M-F,07:00-19:00 /domain
The command completed successfully.</pre>
<div data-w="ask" data-d="askJit"></div>
<div data-w="pick" data-d="models"></div>
<p><b>Attribute-based</b> access looks at many facts together: person, device, place, and data. It was on the older exam. <span class="tag">beyond</span></p>` },
    { id: 'fix', title: 'Clean up four accounts', covers: [0, 1, 2], html: `
<p class="lede">Now it is your turn. For every line, ask: does the job need this, and does it need it <b>all the time</b>?</p>
<div data-w="access" data-d="fix"></div>` },
    { id: 'manage', title: 'Authentication and policies', covers: [3], html: `
<p class="lede">Access management answers three questions, always in this order.</p>
${T(['Step', 'Question', 'Example'], [
  ['<b>Authentication</b>', 'Who are you?', 'Dana signs in with a password and a phone'],
  ['<b>Authorization</b>', 'What may you do?', 'Dana may open invoices, but not salaries'],
  ['<b>Accounting</b>', 'What did you do?', 'The log says that Dana opened invoice 20881'],
])}
<h3>Policies come in two forms</h3>
<ul><li><b>Administrative/business policy:</b> a written rule for people. "Access ends on the last working day."</li>
<li><b>Logical/technical policy:</b> a setting that a system enforces. The account has an end date and stops working.</li></ul>
<p>A good technical policy enforces a written one. Without the paper nobody knows <b>why</b>, and without the setting nobody has to obey.</p>
<div data-w="sorter" data-d="policy"></div>` },
    { id: 'review', title: 'Access review', covers: [4], html: `
<p class="lede">An access review asks for every right: is it still needed? It finds what the daily process missed.</p>
${T(['Question', 'Answer', 'Why'], [
  ['<b>Who decides?</b>', 'The manager, or the owner of the data', 'They know the job. IT only knows the groups'],
  ['<b>How often?</b>', 'Privileged rights more often, such as every quarter. Normal ones once a year', 'Powerful rights do more damage in the same time'],
  ['<b>No answer?</b>', 'Remove the right', 'Otherwise silence keeps every old right alive'],
  ['<b>What is left?</b>', 'A record: who checked, when, and what changed', 'Auditors ask for it'],
])}
<h3>What a review finds</h3>
<ul><li><b>Privilege creep:</b> rights from an old job.</li>
<li><b>Dormant accounts:</b> nobody has used them for months.</li>
<li><b>Orphaned accounts:</b> no person or owner belongs to them any more.</li>
<li><b>Shared accounts:</b> five people know the password, so the log can\'t say who did it.</li></ul>
<div class="callout trap"><b>Why old accounts are dangerous</b> A leaked password, an old account, no MFA. The stranger signs in through the VPN, and no real user is there to notice.</div>` },
  ],
  traps: [
    'Disable the account of a leaver first. Delete it later.',
    'Identity proofing happens once, before the account exists. Authentication happens at every sign-in.',
    'Role-based looks at the job. Rule-based looks at a condition that is the same for everybody.',
    'Discretionary: the owner decides. Mandatory: labels decide, and the owner can\'t change it.',
    'Time-based controls when somebody may sign in. Just-in-time controls how long a right exists.',
    'A local administrator password must be different on every machine.',
    'The manager or data owner decides in an access review, not IT.',
    'An emergency account is left out of rules that could lock it out, but it still gets strong authentication and an alert.',
  ],
  cards: [
    ['What is provisioning?', 'Creating an account with its groups, rights, and devices, after an approved request.'],
    ['What is deprovisioning?', 'Taking away access when somebody leaves: disable, end sessions, collect devices, delete later.'],
    ['What is privilege creep?', 'Old rights stay when somebody changes jobs, so the account can do more and more.'],
    ['Why disable an account before you delete it?', 'Access stops at once, but files, history, and evidence are kept.'],
    ['What is identity proofing?', 'Checking that a person is who they claim to be, before they get an account.'],
    ['Name the three steps of identity proofing.', 'Resolution, validation, and verification.'],
    ['What is least privilege?', 'Only the rights that a job needs, and no more.'],
    ['Global or local privileged account: what is the difference?', 'Global: administrator of a whole domain or tenant. Local: administrator of one machine.'],
    ['What is a service account?', 'An account for a program. No sign-in at a keyboard, few rights, a managed password.'],
    ['Which control matters most for a third-party account?', 'An end date that is tied to the contract.'],
    ['What is an emergency access account?', 'A powerful account for the day when normal sign-in fails. Also called break glass.'],
    ['Discretionary access control: who decides?', 'The owner of the file or folder.'],
    ['Mandatory access control: what decides?', 'Labels on the data and the clearance of the person. The system enforces it.'],
    ['Role-based access control: what decides?', 'The job, usually through groups.'],
    ['Rule-based access control: what decides?', 'A fixed condition that is the same for everybody, such as a firewall rule.'],
    ['What is just-in-time access?', 'A right is given on request for a short time and then removed.'],
    ['What is standing privilege?', 'A powerful right that exists all the time, also when nobody needs it.'],
    ['Authentication or authorization: which comes first?', 'Authentication: who are you? Then authorization: what may you do?'],
    ['Logical/technical or administrative/business policy: "accounts lock after 10 wrong passwords"', 'Logical/technical. The system enforces it.'],
    ['What is an orphaned account?', 'An account without an owner, for example after the person has left.'],
    ['Who decides in an access review?', 'The manager or the owner of the data.'],
  ],
  quiz: [
    { q: 'An employee moves from payroll to marketing. A month later, an auditor finds that the employee can still open salary files. Which process failed?', o: ['Removing old rights at the move', 'Proofing the identity again', 'Changing the password at the move', 'Moving the account to a new domain'], a: 0, why: 'This is privilege creep. New rights were added, and old ones stayed. A new password would leave the rights as they are.' },
    { q: 'A system administrator is being dismissed this afternoon. When should the accounts be disabled?', o: ['At the end of the current month', 'Before or during the HR meeting', 'After all devices are returned', 'After the next access review'], a: 1, why: 'Afterwards, an angry administrator still has access. Returning devices can take days.' },
    { q: 'What is the greatest problem with this account?', x: 'user        ext-hvac01\ntype        contractor\nstatus      enabled\nexpires     never\nlast login  2026-03-02\ngroups      VPN-Users, Files-All', o: ['It has too few groups for the work of a contractor', 'It is a service account that sits in the wrong group', 'It is unused, reachable by VPN, and never expires', 'It signed in outside of the normal working hours'], a: 2, why: 'Nobody would notice a stranger in a dormant account, and the VPN lets the stranger in from anywhere. An end date would have closed it.' },
    { q: 'A hospital marks records with levels. The system refuses to show a record to anybody with a lower clearance, whatever the author wants. Which model is this?', o: ['Discretionary', 'Role-based', 'Time-based', 'Mandatory'], a: 3, why: 'Labels and clearance decide, and the author can\'t change it. In a discretionary model, the author could.' },
    { q: 'Engineers need administrator rights on servers about once a week. Which solution leaves a thief the least to steal?', o: ['Just-in-time access with approval', 'A shared administrator account with a long password', 'Permanent rights with a yearly review', 'Time-based sign-in on weekdays'], a: 0, why: 'The right does not exist most of the time. With time-based sign-in, it would exist all day on five days.' },
    { q: 'Before a new remote employee gets an account, HR compares the face on a video call with a passport. What is this?', o: ['Authorization', 'Identity proofing', 'Federation', 'Accounting'], a: 1, why: 'It shows who the person is before an account exists. Authorization decides later what the account may do.' },
    { q: 'Malware on one laptop stole the local administrator hash and then opened 40 other laptops with it. What would have limited this best?', o: ['A longer shared password for all laptops', 'Renaming the local administrator on all laptops', 'A different local password on each laptop', 'A yearly review of the domain administrators'], a: 2, why: 'If each machine has its own password, a stolen hash fits only one. A longer shared one still opens all.' },
    { q: 'A rule on a file server says: connections are accepted only from 10.20.0.0/16, whoever connects. Which model is this?', o: ['Role-based', 'Discretionary', 'Mandatory', 'Rule-based'], a: 3, why: 'A fixed condition applies to everybody. In a role-based model, the job of the person would count.' },
    { q: 'Which two settings fit a service account for a nightly backup?', o: ['Sign-in only from the backup server', 'Membership in Domain Admins', 'An MFA prompt on a phone', 'No interactive sign-in', 'One password shared with the help desk'], a: [0, 3], why: 'The program always runs on the same server and never sits at a keyboard. A program can\'t answer an MFA prompt.' },
    { q: 'The cloud sign-in rules contain a mistake, and no administrator can get in. Which account is made for this moment?', o: ['A local user account', 'An emergency access account', 'A service account', 'A third-party account'], a: 1, why: 'It is left out of the rules that could lock everybody out. It is used only then, and every use raises an alert.' },
    { q: 'Who should decide whether the members of the group "Finance-Read" still need it?', o: ['The help desk that created the accounts', 'The members of the group themselves', 'The finance director who owns the data', 'The vendor of the file server'], a: 2, why: 'The owner of the data knows who needs it. The help desk knows only that the group exists.' },
    { q: 'What may a member of the group finance do with this file?', x: '-rw-r----- 1 dana finance budget.xlsx', o: ['Read it, but not change it', 'Read and change it', 'Nothing at all', 'Change it, but not read it'], a: 0, why: 'The first three letters belong to the owner, the next three (r--) to the group. The last three are for all others.' },
    { q: 'A company writes: "Access requests must be approved by the manager in writing." Which kind of policy is this?', o: ['Logical', 'Technical', 'Mandatory', 'Administrative'], a: 3, why: 'It is a written rule for people. A technical policy would be a setting that a system enforces.' },
    { q: 'A caller wants an MFA reset, and knows the birthday and the employee number of the user. What should the help desk do first?', o: ['Reset it and write a ticket', 'Call the user at the number on file', 'Ask for the name of the first pet', 'Send the new code by email'], a: 1, why: 'Facts about a person can be found by others. A call to a known number reaches the real user.' },
  ],
};
