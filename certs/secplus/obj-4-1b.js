// Lesson 4.1b: hardening of endpoints, phones, and operating systems. The settings screen is in fig-4-1b.js.
const C = { net: '#3451d1', ok: '#0e9f8e', bad: '#c8333b', cost: '#d4890b', id: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A new laptop comes out of its box. Everything works at once: file sharing, every program, administrator rights. That is comfortable for Lena, and also for an attacker. What do you change before Lena gets it?',
    idea: 'Makers choose settings that cause few support calls, not few attacks. So <b>take away what nobody needs</b>, and secure what is left. Then check that people can still work.',
    points: ['<b>Less to attack:</b> fewer programs, services, and rights', '<b>Same for all:</b> settings from one central place', '<b>Watched:</b> an alert when something changes back'],
    know: ['Harden a laptop, a store terminal, a phone, and a Linux server', 'Choose between an allow list and a block list', 'Tell antivirus, EDR, and XDR apart', 'Predict which Group Policy wins', 'Repair a web page that SELinux blocks, without turning SELinux off'],
  },
  askTest: {
    q: 'A new baseline turns off an old network protocol. It is good advice. Why do you try it on <b>ten computers</b> first, and not on all?',
    o: [
      ['Because a baseline is only allowed for ten devices', false, 'It is meant for all of them. What could go wrong on the first morning?'],
      ['Because an old program may still need it', true, 'Hardening breaks things that nobody has written down, such as an old label printer. On ten computers, that is one call. On all, the warehouse stands still.'],
      ['Because the update is too slow for all', false, 'Settings are small and quick. Who might depend on the old protocol?'],
      ['Because attackers attack only ten computers', false, 'They take any that is open. The question is about your own users: what might stop working?'],
    ],
  },
  askHash: {
    q: 'An allow list names a program by its <b>hash</b>. The next morning, nobody can start this program. Nobody has changed the list. What happened?',
    o: [
      ['The program was infected', false, 'Possible, but there is a common and harmless reason. What do programs do by themselves at night?'],
      ['The hash was too short', false, 'The length plays no part. When does the hash of a file change?'],
      ['The program was updated', true, 'One changed byte gives a new hash, so the new version is unknown. A rule by <b>publisher</b> accepts all versions that the maker has signed.'],
      ['The list was a block list', false, 'Then an unknown program would start. Which kind of list blocks what it does not know?'],
    ],
  },
  edr: {
    title: 'EDR sees an attack and cuts off the laptop',
    intro: 'A small program on the laptop, the agent, reports what happens. Watch how the answer comes back the same way.',
    vb: [740, 260],
    nodes: [
      { id: 'pc', x: 90, y: 70, label: 'WS-SALES-03', sub: 'EDR agent' }, { id: 'sw', x: 260, y: 70, label: 'Switch' }, { id: 'fw', x: 420, y: 70, label: 'Firewall' }, { id: 'edr', x: 620, y: 70, label: 'EDR service', sub: 'in the cloud' },
      { id: 'fs', x: 260, y: 200, label: 'FS-01', sub: '10.20.1.21' }, { id: 'pr', x: 620, y: 200, label: 'Priya', sub: 'analyst' },
    ],
    edges: [['pc', 'sw'], ['sw', 'fw'], ['fw', 'edr'], ['sw', 'fs'], ['edr', 'pr']],
    mobile: { vb: [330, 420], pos: { pc: [82, 45], sw: [82, 155], fs: [82, 265], fw: [250, 155], edr: [250, 265], pr: [250, 375] } },
    steps: [
      { ph: 'Detect', color: C.net, path: ['pc', 'sw', 'fw', 'edr'], l: 'Events', t: 'The agent reports: Word has started PowerShell, with a hidden window.' },
      { ph: 'Detect', color: C.net, path: ['edr', 'fw', 'sw', 'pc'], l: 'Received', t: 'The service confirms, and compares the chain with known behavior of attackers.' },
      { ph: 'Detect', color: C.cost, path: ['edr', 'pr'], l: 'Alert', t: 'Priya sees the whole chain of programs, and not only a file name.' },
      { ph: 'Respond', color: C.ok, path: ['pr', 'edr'], l: 'Isolate', t: 'Priya selects <b>isolate the device</b>. In clear cases, a rule can do this without a person.' },
      { ph: 'Respond', color: C.ok, path: ['edr', 'fw', 'sw', 'pc'], l: 'Isolate', t: 'The order reaches the agent. Now it refuses every connection, except the one to the EDR service.', subs: { pc: '!isolated' } },
      { ph: 'Respond', color: C.ok, path: ['pc', 'sw', 'fw', 'edr'], l: 'Done', t: 'The laptop confirms. It can no longer reach FS-01, but Priya can still examine it from a distance.' },
    ],
  },
  tools: {
    title: 'Antivirus, EDR, or XDR?', items: [
      { q: 'A tool connects a strange email, a sign-in from abroad, and a PowerShell window into one incident.', o: ['XDR', 'EDR', 'Antivirus', 'MDM'], a: 0, why: 'Email, identity, and endpoint together: that is the X, for extended.' },
      { q: 'A known virus in a download is recognized by its pattern and put into quarantine.', o: ['XDR', 'Antivirus', 'SELinux', 'Group Policy'], a: 1, why: 'One known file on one device is the classic job of antivirus.' },
      { q: 'An analyst wants to see which program started which one on a laptop, and cut it off from the network.', o: ['Antivirus', 'Block list', 'EDR', 'Sandbox'], a: 2, why: 'EDR records behavior on the endpoint and can respond.' },
      { q: 'An unknown attachment is opened in an isolated machine first, to see what it does.', o: ['MDM', 'EDR', 'Allow list', 'Sandbox'], a: 3, why: 'In a sandbox, the file can do no harm, and you can watch it.' },
    ],
  },
  askWipe: {
    q: 'Grace leaves the company. Work email is on Grace\'s <b>own</b> phone, in a separate work area. Which command do you send?',
    o: [
      ['Remote lock', false, 'It locks a phone that may be found again. Is this phone lost?'],
      ['Full wipe', false, 'That deletes everything. Whose phone is it, and what else is on it?'],
      ['Nothing, because the account is disabled', false, 'The account can\'t fetch new email. What about the messages that are already on the phone?'],
      ['Selective wipe', true, 'It removes only the work area. Photos and private messages stay. For a lost <b>company</b> phone, a full wipe is right.'],
    ],
  },
  gpo: {
    title: 'Which screen lock does the store terminal get?', rows: [
      ['1', 'Local policy: 30 minutes', 'Set on the computer itself. It is applied first, so everything else can overwrite it.', C.off],
      ['2', 'Site: nothing set', 'A site is a place in the network, such as the head office. No setting here, so 30 minutes stay.', C.id],
      ['3', 'Domain: 15 minutes', 'The rule for the whole company. It overwrites the 30 minutes.', C.net],
      ['4', 'OU Kiosks: no lock', 'The OU is closest to the terminal and comes last. <b>It wins.</b>', C.ok],
    ],
    end: 'Local, site, domain, OU: the <b>last one applied</b> wins. With OUs inside OUs, the inner one comes last.',
  },
  askGpo: {
    q: 'Marcus wants a 15-minute lock on <b>every</b> computer, whatever an OU says. The domain policy already says 15. What is missing?',
    o: [
      ['The link of the domain policy must be Enforced', true, 'An enforced link beats all policies closer to the computer. It also beats <b>Block Inheritance</b>, with which an OU keeps out policies from above.'],
      ['The policy must be written twice', false, 'Two equal rules at the same level change nothing. Which setting turns the normal order around?'],
      ['The OU has to be deleted', false, 'The OU also does useful things. Can the domain be made stronger instead?'],
      ['The computers need a restart', false, 'That loads the policies again, in the same order. Who wins then?'],
    ],
  },
  example: {
    title: 'The page is there, but nobody can open it', q: 'A school moves a new page from a home folder to its web server. The browser shows <b>403 Forbidden</b>. This case is made up.',
    rows: [
      ['<code>ls -l</code> shows that everybody may read the file.', 'So the normal permissions are fine. The tempting fix, <code>chmod 777</code>, would open the file to all and change nothing.', 'Ask the second guard: is SELinux on?'],
      ['<code>getenforce</code> answers <code>Enforcing</code>.', 'Then a wrong <b>label</b> can block the web service, whatever the permissions say.', 'Search the log for what was denied: <code>ausearch -m avc -ts recent</code>'],
      ['The log names <code>httpd_t</code>, <code>read</code>, and <code>user_home_t</code>.', 'The web service wanted to read a file with the label of a home folder. <code>mv</code> keeps the old label.', 'Give the file the label of its new folder: <code>restorecon</code>'],
      ['The page opens.', 'With <code>setenforce 0</code> it would have opened too. But then the whole server has lost its second guard.', 'Leave SELinux in <b>Enforcing</b>.'],
    ],
    end: 'permissions fine, still denied? Read the label, repair the label, and leave the guard on.',
  },
  askPerm: {
    q: 'A server runs SELinux in <b>Permissive</b> mode "for safety". An attacker takes over the web service. What does SELinux do?',
    o: [
      ['It blocks the attacker, but writes no log', false, 'It is the other way round. What does this mode leave out?'],
      ['Nothing at all, like Disabled', false, 'There is one difference between the two. What could you read the next day?'],
      ['It asks an administrator before it blocks', false, 'It never asks. It has rules. What does it do with them in this mode?'],
      ['It logs what it would have blocked, and lets it happen', true, 'Permissive is for finding mistakes in the rules, before you turn on <b>Enforcing</b>. As protection it is worth nothing.'],
    ],
  },
  lab: { title: 'Harden the device, then test it', end: 'The devices and the tests are made up. The method is real: change the setting, try the attack, and try the work.' },
  recall: { id: '41b', items: [
    ['What does hardening mean, and why do you test it first?', 'Take away what is not needed, and secure the rest. You test first, because an old program may need what you remove.'],
    ['Why does an allow list stop unknown malware, and a block list not?', ['They treat the unknown differently:', '<b>Allow list:</b> unknown means no', '<b>Block list:</b> unknown means yes']],
    ['Antivirus, EDR, XDR: what does each one look at?', ['The view gets wider:', '<b>Antivirus:</b> files on one device', '<b>EDR:</b> behavior on endpoints', '<b>XDR:</b> also email, identity, cloud, and network']],
    ['Two policies set a different screen lock. Which one wins?', 'The one that is applied last: local, site, domain, OU. An <b>enforced</b> link higher up beats this order.'],
    ['Why is setenforce 0 the wrong repair?', 'It lifts the protection for the whole server, to repair one file. The label of that file is wrong, so repair the label.'],
  ] },
};

export default {
  id: '4-1b', minutes: 45,
  summary: 'Turn a comfortable device into a safe one that people can still use. You harden four devices, then attack them and try to work.',
  data,
  widgets: { harden: (el, d) => import('./fig-4-1b.js').then(m => m.harden(el, d)) },
  sections: [
    { id: 'hard', title: 'Take away what nobody needs', covers: [0], html: `
<p class="lede">Everything that is on can be attacked. <b>Hardening</b> makes that surface smaller.</p>
${T(['Step', 'Why', 'On WS-SALES-03'], [
  ['<b>Install updates</b>', 'Attackers use holes that are long known', 'Automatic, at night'],
  ['<b>Remove programs and services</b>', 'What is not there has no holes', 'Old file sharing off'],
  ['<b>Change default passwords</b>', 'They are in every manual', 'New one for the local administrator'],
  ['<b>Fewer rights</b>', 'Malware gets the rights of the person who runs it', 'Lena is a standard user'],
  ['<b>Host firewall on</b>', 'Other networks are not friendly', 'Blocks what nobody asked for'],
  ['<b>Encrypt the disk</b>', 'Laptops get lost', 'BitLocker on'],
  ['<b>Turn on logs</b>', 'Without them, you can\'t see an attack', 'Sent to the central system'],
])}
<h3>In this order</h3>
<ol><li><b>Baseline:</b> write down the wanted settings. Start from a tested list, such as the CIS Benchmarks (lesson 5.1).</li>
<li><b>Test</b> on a few devices.</li>
<li><b>Deploy</b> to all, from one central place.</li>
<li><b>Monitor:</b> devices move away from the baseline over time. This is called <b>drift</b>.</li></ol>
<div data-w="ask" data-d="askTest"></div>` },
    { id: 'apps', title: 'Which programs may run', covers: [2, 0], html: `
<p class="lede"><b>Application control</b> uses one of two lists. The difference is what happens to a program that is on neither.</p>
${T(['', 'Allow list', 'Block list'], [
  ['<b>An unknown program</b>', 'Is stopped', 'Runs'],
  ['<b>New malware</b>', 'Is stopped', 'Runs, until somebody adds it'],
  ['<b>Work to run it</b>', 'High: each new program must be approved', 'Low'],
  ['<b>Fits</b>', 'Terminals, servers, checkouts: few programs', 'Office PCs with many programs'],
  ['<b>Old name</b>', 'Whitelist', 'Blacklist'],
])}
<p>A rule can name a program in three ways:</p>
<ul><li><b>By publisher:</b> the digital signature of the maker. It survives updates.</li>
<li><b>By hash:</b> exactly this file. Strict, but every update breaks it.</li>
<li><b>By path:</b> everything in a folder. Weak, if users can write to that folder.</li></ul>
<div data-w="ask" data-d="askHash"></div>
<div class="callout note"><b>Start in audit mode</b> Windows then only logs what it would have blocked. You repair the list first, and turn on blocking later. <span class="tag">beyond</span></div>
<h3>Sandboxing: run it, but in a closed room</h3>
<p>A sandbox is an isolated space. What runs in it can't touch the rest of the system.</p>
${T(['', 'Sandbox', 'Quarantine', 'Honeypot'], [
  ['<b>Idea</b>', 'Isolate and watch', 'Lock away', 'Lure and watch'],
  ['<b>Example</b>', 'An attachment is opened in a test machine. Each browser tab has its own space', 'Antivirus moves a file to a safe place', 'A false server for attackers (lesson 4.1d)'],
])}
<div class="callout trap"><b>A clean result is no proof</b> Some malware notices the sandbox. It then stays quiet, waits for hours, or waits for a person to move the mouse.</div>` },
    { id: 'endpoint', title: 'Watch the endpoint', covers: [3, 5], html: `
<p class="lede">Hardening closes doors. For those that stay open, <b>endpoint security</b> looks at who comes in.</p>
${T(['', 'Antivirus', 'EDR', 'XDR'], [
  ['<b>Sees</b>', 'Files on one device', 'Programs, connections, and sign-ins on endpoints', 'Endpoints <b>and</b> email, identity, cloud, network'],
  ['<b>Finds by</b>', 'Known patterns (signatures) and rules of thumb', 'Behavior: what starts what', 'Connecting signs from all sources'],
  ['<b>Can do</b>', 'Block a file, or put it into quarantine', 'Isolate the device, stop a program, collect evidence', 'The same, in several systems, as one incident'],
  ['<b>Weak at</b>', 'New malware, and attacks without a file', 'What happens outside the endpoint', 'Products of other makers often fit badly'],
])}
<p>An EDR alert shows a chain, and not only a file name:</p>
<pre class="code">2026-11-19T14:49:14Z host=WS-SALES-03
  parent=WINWORD.EXE
  child=powershell.exe
  cmd="-w hidden -enc SQBFAFgA..."
  severity=high action=blocked</pre>
<div data-w="pflow" data-d="edr"></div>
<div data-w="pick" data-d="tools"></div>
<h3>Monitoring and alerting</h3>
<p>A hardened device does not stay hardened. So watch it, and tell a person when it matters.</p>
${T(['Watch', 'Because', 'Alert when'], [
  ['<b>The baseline</b>', 'Somebody turns off the firewall "just for a moment"', 'A setting differs from it'],
  ['<b>Important files</b>', 'Attackers change system files', 'Their hash changes'],
  ['<b>The protection itself</b>', 'Attackers switch it off first', 'An agent stops reporting'],
  ['<b>Blocked actions</b>', 'One is chance, and fifty are an attack', 'There are many in a short time'],
])}` },
    { id: 'mobile', title: 'Phones and tablets', covers: [1], html: `
<p class="lede">A phone holds company email and lies in a taxi an hour later. <b>MDM</b> lets the company set rules from a distance.</p>
<ul><li><b>Enroll first.</b> Only a phone that is registered obeys the commands.</li>
<li><b>Set rules:</b> length of the PIN, encryption, lowest system version, allowed apps, Wi-Fi and VPN settings.</li>
<li><b>Check them:</b> an outdated, <b>jailbroken</b>, or <b>rooted</b> phone gets no company data. The user has removed its protection.</li>
<li><b>Separate:</b> a container keeps work data apart from private data.</li></ul>
<h3>When a phone is gone</h3>
${T(['Command', 'Does', 'Right for'], [
  ['<b>Remote lock</b>', 'Locks the screen', 'A phone that is probably in the office'],
  ['<b>Selective wipe</b>', 'Deletes only company data', 'A <b>private</b> phone, lost or when the person leaves'],
  ['<b>Full wipe</b>', 'Resets the whole phone', 'A lost <b>company</b> phone'],
])}
<div data-w="ask" data-d="askWipe"></div>
<div class="callout trap"><b>The command needs a connection</b> A phone that is switched off or in airplane mode gets no wipe. That is why PIN and encryption must be on before.</div>` },
    { id: 'windows', title: 'Windows: Group Policy', covers: [4], html: `
<p class="lede">Nobody sets 60 computers by hand. In a Windows domain, <b>Group Policy</b> hands out the settings.</p>
<ul><li><b>A GPO</b> is a set of settings, such as screen lock, password rules, and blocked programs.</li>
<li><b>You link it</b> to a site, a domain, or an OU. It then holds for all computers and users in there.</li></ul>
<div data-w="steps" data-d="gpo" data-noacr></div>
<div data-w="ask" data-d="askGpo"></div>
<p>New settings arrive at start, at sign-in, and about every 90 minutes. You can also ask for them, and see which ones came:</p>
<pre class="code">C:\\> gpupdate /force
C:\\> gpresult /r</pre>
<div class="callout note"><b>Computers without a domain</b> Laptops that are joined only to the cloud get their rules from an MDM service, such as Microsoft Intune. <span class="tag">beyond</span></div>` },
    { id: 'linux', title: 'Linux: SELinux', covers: [4], html: `
<p class="lede">Normal Linux permissions have a weakness: a hacked web service may do everything that its account may do.</p>
<ul><li><b>SELinux</b> adds a second guard in the kernel, the core of the system.</li>
<li><b>Labels:</b> each program and each file has one. A policy says which label may touch which.</li></ul>
${T(['', 'Normal permissions', 'SELinux'], [
  ['<b>Who decides?</b>', 'The owner of the file (discretionary)', 'The policy of the system (mandatory). An owner can\'t change it'],
  ['<b>Question</b>', 'May this <b>user</b> read the file?', 'May this <b>kind of program</b> read this <b>kind of file</b>?'],
  ['<b>Order</b>', 'Checked first', 'Checked second. Both must say yes'],
])}
${T(['Mode', 'Blocks?', 'Logs?', 'Use'], [
  ['<b>Enforcing</b>', 'Yes', 'Yes', 'Normal operation'],
  ['<b>Permissive</b>', 'No', 'Yes', 'Looking for a mistake, for a short time'],
  ['<b>Disabled</b>', 'No', 'No', 'Not recommended'],
])}
<pre class="code"># getenforce
Enforcing
# setenforce 0
# getenforce
Permissive
# setenforce 1</pre>
<ul><li><b>setenforce</b> changes the mode only until the next restart. The lasting value is in <code>/etc/selinux/config</code>.</li>
<li><b>A label</b> has four parts, for example <code>system_u:object_r:httpd_sys_content_t:s0</code>. The third one, the <b>type</b>, matters most.</li></ul>
<div data-w="worked" data-d="example"></div>
<p>These are the line from the log and the repair, as you see them on the server:</p>
<pre class="code">type=AVC msg=audit(1797242531.412:318):
  avc:  denied  { read } for  pid=1462
  comm="httpd" name="index.html"
  scontext=system_u:system_r:httpd_t:s0
  tcontext=unconfined_u:object_r:user_home_t:s0
  tclass=file permissive=0

# restorecon -v /var/www/html/index.html
Relabeled /var/www/html/index.html
  from unconfined_u:object_r:user_home_t:s0
  to unconfined_u:object_r:httpd_sys_content_t:s0</pre>
<ul><li><b>scontext</b> is who wanted something, <b>tcontext</b> is the file. <b>permissive=0</b> means that it was really blocked.</li>
<li><b>chcon</b> also changes a label, but the next <code>restorecon</code> undoes it. For a new folder, write a rule with <code>semanage fcontext</code>. <span class="tag">beyond</span></li></ul>
<div data-w="ask" data-d="askPerm"></div>` },
    { id: 'lab', title: 'Harden four devices', covers: [0, 1, 2, 4, 5], html: `
<p class="lede">Too few settings, and the attack succeeds. Too many, and nobody can work. Find the middle.</p>
<div data-w="harden" data-d="lab"></div>` },
  ],
  traps: [
    'An allow list blocks everything that is not on it. A block list allows it.',
    'A rule by hash breaks with every update. A rule by publisher does not.',
    'EDR covers endpoints. XDR also covers email, identity, cloud, and network.',
    'A selective wipe is for private phones, and a full wipe is for company phones.',
    'Group Policy: local, site, domain, OU. The last one wins, unless a higher link is enforced.',
    'SELinux in Permissive mode only logs. It blocks nothing.',
    'chmod 777 does not repair a wrong SELinux label.',
    'A clean result from a sandbox does not prove that a file is harmless.',
  ],
  cards: [
    ['What is hardening?', 'Making the attack surface smaller: remove what is not needed, and secure the rest.'],
    ['What is a baseline?', 'The written set of wanted settings that every device is compared with.'],
    ['What is drift?', 'Devices move away from the baseline over time.'],
    ['What does an allow list do with an unknown program?', 'It blocks it.'],
    ['Where does an allow list fit best?', 'On devices with few programs: terminals, servers, checkouts.'],
    ['Publisher, hash, or path: which rule survives updates?', 'Publisher, because it checks the signature of the maker.'],
    ['What is sandboxing?', 'Running a program in an isolated space, so that it can\'t harm the rest.'],
    ['What does MDM do?', 'It sets rules on phones and tablets from a central place, checks them, and can lock or wipe a device.'],
    ['What does a selective wipe delete?', 'Only company data.'],
    ['When is a full wipe right?', 'When a company phone is lost for good.'],
    ['What is a jailbroken or rooted phone?', 'One whose user has removed the protection of the maker. It should get no company data.'],
    ['How does antivirus mostly find malware?', 'By known patterns in files, called signatures.'],
    ['What can EDR do that antivirus can\'t?', 'Show the chain of programs, find attacks without a file, and isolate the device.'],
    ['What does the X in XDR add?', 'Email, identity, cloud, and network, joined with the endpoint into one incident.'],
    ['In which order is Group Policy applied?', 'Local, site, domain, OU. The last one wins.'],
    ['What does Enforced do on a GPO link?', 'It makes this policy win over those that are closer to the computer.'],
    ['Which command loads Group Policy at once?', 'gpupdate /force'],
    ['Which command shows the policies that were applied?', 'gpresult /r'],
    ['What are the three modes of SELinux?', 'Enforcing, Permissive, and Disabled.'],
    ['What does getenforce show?', 'The current mode of SELinux.'],
    ['What does restorecon do?', 'It gives a file the SELinux label that belongs to its folder.'],
    ['Why does SELinux help when a web service is hacked?', 'The service can reach only files with a label that the policy allows, whatever its account may do.'],
  ],
  quiz: [
    { q: 'A payment terminal runs one program, and nothing else should ever start on it. Which of the following is the best control?', o: ['A block list', 'An application allow list', 'Antivirus with daily updates', 'A sandbox'], a: 1, why: 'An allow list stops everything that is not named, also unknown malware. A block list and antivirus know only what is already known.' },
    { q: 'A web page on a Linux server shows 403. What is the best repair?', x: '# ls -l page.html\n-rw-r--r-- 1 root root 812 page.html\n# getenforce\nEnforcing\navc: denied { read } comm="httpd"\n tcontext=...:user_home_t:s0', o: ['chmod 777 page.html', 'setenforce 0', 'Restart the web server', 'restorecon page.html'], a: 3, why: 'Everybody may read the file, but its label belongs to a home folder. restorecon repairs the label. setenforce 0 would lift the protection for the whole server.' },
    { q: 'An employee leaves. Company email is on the private phone of this person, which is enrolled in MDM. What should the administrator do?', o: ['Send a selective wipe', 'Send a full wipe', 'Send a remote lock', 'Take the phone and keep it'], a: 0, why: 'A selective wipe removes only the company data. A full wipe would delete private photos too.' },
    { q: 'A tool reports one incident that joins a phishing email, a sign-in from an unknown country, and a strange process on a laptop. Which of the following is this tool?', o: ['Antivirus', 'EDR', 'XDR', 'MDM'], a: 2, why: 'It connects email, identity, and endpoint. EDR alone would have seen only the process.' },
    { q: 'What is the screen lock on a computer in the OU Warehouse?', x: 'Domain policy     lock after 15 min\nOU Warehouse      lock after 5 min\nNo link is enforced', o: ['5 minutes', '15 minutes', '20 minutes', 'No lock'], a: 0, why: 'The OU is applied after the domain, so it wins. With an enforced domain link, it would be 15 minutes.' },
    { q: 'An OU blocks the inheritance of policies. A security setting of the domain must reach its computers anyway. What should the administrator do?', o: ['Set the policy locally on one computer', 'Link the policy to the site', 'Run gpresult on each computer', 'Set the domain link to Enforced'], a: 3, why: 'An enforced link also beats Block Inheritance. gpresult only shows the result.' },
    { q: 'An unknown attachment should be opened to see what it does, without risk for the network. Which of the following fits best?', o: ['Quarantine', 'A sandbox', 'A block list', 'A host firewall'], a: 1, why: 'A sandbox lets it run in isolation while you watch. In quarantine, it is locked away and does not run.' },
    { q: 'After a baseline was rolled out to all computers, an old scanner program stopped working everywhere. Which step was left out?', o: ['Disk encryption', 'Enrolling all the devices', 'A test on a few devices', 'A penetration test'], a: 2, why: 'A test on a small group would have found the problem early. A penetration test looks for holes, not for broken programs.' },
    { q: 'What does this log line tell the administrator?', x: 'avc: denied { write } comm="httpd"\n scontext=...:httpd_t:s0\n tcontext=...:etc_t:s0 permissive=1', o: ['The write was logged, but not blocked', 'The write was blocked', 'SELinux is disabled', 'The web server has stopped'], a: 0, why: 'permissive=1 means that SELinux only took note. In Enforcing mode, the same line ends with permissive=0. If it were disabled, there would be no line.' },
    { q: 'Malware runs only in memory and writes no file. Which of the following is most likely to find it?', o: ['Signature-based antivirus', 'EDR', 'Full disk encryption', 'A rule by file hash'], a: 1, why: 'EDR watches behavior, such as which program starts which one. The others need a file or do not look for malware at all.' },
    { q: 'A company phone was stolen. It is enrolled and online. It holds only company data. What should be done?', o: ['A selective wipe', 'A new PIN rule', 'A full wipe', 'A new allow list'], a: 2, why: 'The phone belongs to the company, and nobody will miss private data. A full wipe leaves nothing for the thief.' },
    { q: 'Which two are examples of hardening?', o: ['Buying a second server', 'Disabling an unused service', 'Making a nightly backup', 'Training the help desk', 'Changing a default password'], a: [1, 4], why: 'Both make the attack surface smaller. A backup and a second server help after a failure.' },
    { q: 'An allow list uses file hashes. Every second Tuesday, users can\'t start their programs. What should be changed?', o: ['Use a block list for all servers', 'Turn off all automatic updates', 'Make each user an administrator', 'Use publisher rules in place of hashes'], a: 3, why: 'Updates change the hash. A publisher rule accepts every version that the maker signed. Without updates, known holes would stay open.' },
    { q: 'EDR shows that a laptop is contacting an attacker\'s server. The analyst wants to stop this but keep the evidence. What is the best first step?', o: ['Wipe the laptop', 'Turn the laptop off', 'Isolate the laptop', 'Run a new baseline'], a: 2, why: 'Isolation cuts the connection, and the EDR service still reaches the laptop. Turning it off would lose the memory.' },
    { q: 'A phone fails the compliance check because it is rooted. What should MDM do with it?', o: ['Block its access to company data', 'Send it the latest apps', 'Lengthen its PIN', 'Add it to the block list of the firewall'], a: 0, why: 'On a rooted phone, the walls between apps are gone, so no company data belongs there. A longer PIN does not bring them back.' },
  ],
};
