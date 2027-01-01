// Lesson 2.5a: malware and indicators of compromise. The evidence cases are drawn by fig-2-5a.js.
const C = { spread: '#3451d1', hide: '#8e4ec6', goal: '#c8333b', time: '#d4890b', ok: '#0e9f8e', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const K = (name, label, c) => `<b>${name}</b><br><span class="l25-k" style="--c:${C[c]}">${label}</span>`;

const data = {
  start: {
    problem: 'Lena calls: "My laptop is slow." It could be an old battery, or a program that somebody else controls. You have ten minutes and a few log lines. How do you tell?',
    idea: 'Malware is named after its <b>behavior</b>, and behavior leaves traces. So do not guess a name. Collect traces, and ask:',
    points: ['<b>How does it spread?</b> Worm, virus, or trojan', '<b>How does it hide?</b> Rootkit or fileless', '<b>What does it do?</b> Encrypt, spy, record keys, show ads', '<b>When does it act?</b> A logic bomb waits'],
    know: ['Name ten kinds of malware from what they do', 'Read twelve indicators of compromise in real lines', 'Say why one indicator is a question and three are an answer', 'Tell an attack from a harmless cause, such as a backup or a forgotten phone', 'Take the right first step on an infected computer'],
  },
  askSpread: {
    q: 'At night, all users are at home and every PC is locked. In four minutes, the same malware runs on 30 PCs. Why is it <b>not a virus</b>?',
    o: [
      ['A virus is always noticed by antivirus', false, 'New ones often are not. Think about who has to do something before a virus runs.'],
      ['A virus needs a person who opens the infected file', true, 'Nobody was there. So it copied itself from PC to PC through a weakness in a network service. That is a <b>worm</b>, and patching stops it.'],
      ['A virus infects only one PC', false, 'It can reach many, on files that people share. What did nobody do that night?'],
      ['A virus works only during the day', false, 'Time does not matter to it. What does it need that was missing here?'],
    ],
  },
  worm: {
    title: 'How a worm moves through an office',
    intro: 'Nobody opens anything. The first PC looks for others with the same weakness. Watch where it stops.',
    vb: [700, 270],
    nodes: [
      { id: 'a', x: 110, y: 60, label: 'WS-SALES-03', sub: 'infected' }, { id: 'sw', x: 350, y: 60, label: 'Switch' }, { id: 'b', x: 590, y: 60, label: 'WS-HELP-01', sub: 'not patched' },
      { id: 'c', x: 110, y: 200, label: 'WS-ACCT-07', sub: 'patched' }, { id: 'fw', x: 350, y: 200, label: 'Firewall', sub: 'blocks port 445' }, { id: 'fs', x: 590, y: 200, label: 'FS-01', sub: 'other segment' },
    ],
    edges: [['a', 'sw'], ['sw', 'b'], ['sw', 'c'], ['sw', 'fw'], ['fw', 'fs']],
    mobile: { vb: [330, 420], pos: { a: [82, 45], b: [248, 45], sw: [165, 150], c: [82, 255], fw: [248, 255], fs: [248, 370] } },
    steps: [
      { ph: 'Open door', color: '#3451d1', path: ['a', 'sw', 'b'], l: 'Port 445 open?', t: 'The infected PC asks every address nearby. <b>Sign:</b> one PC, many targets, the same port.' },
      { ph: 'Open door', color: '#3451d1', path: ['b', 'sw', 'a'], l: 'Yes', t: 'File sharing answers on port 445. Its patch is missing.' },
      { ph: 'Infected', color: '#c8333b', path: ['a', 'sw', 'b'], l: 'Copy of itself', t: 'The worm uses the weakness and starts its copy. No user was needed.', subs: { b: '!infected' } },
      { ph: 'Infected', color: '#c8333b', path: ['b', 'sw', 'a'], l: 'Running', t: 'The new copy reports back. From now on, <b>two</b> PCs search for victims, then four, then eight.' },
      { ph: 'Stopped by a patch', color: '#0e9f8e', path: ['b', 'sw', 'c'], l: 'Same trick', t: 'The next target has the patch. The door is there, but the trick does not work.' },
      { ph: 'Stopped by a patch', color: '#0e9f8e', path: ['c', 'sw', 'b'], l: 'Refused', t: 'The patched PC answers with an error and stays clean.' },
      { ph: 'Stopped by a wall', color: '#0e9f8e', path: ['b', 'sw', 'fw'], l: 'Port 445?', t: 'The file server is in another segment. The firewall drops the request without a reply, so nothing comes back.' },
    ],
  },
  ransom: {
    title: 'The stages of a ransomware attack', rows: [
      ['Entry', 'Phishing, remote desktop, or VPN', 'One account or one PC is enough.', C.spread],
      ['Passwords', 'Stealing more accounts', 'The attacker looks for one with administrator rights.', C.hide],
      ['Servers', 'Moving to where the data is', 'Sign-ins from a PC that never did this before.', C.hide],
      ['Copy', 'Sending the files out', 'Now they can also threaten to publish. Paying for both is called <b>double extortion</b>. <span class="tag">beyond</span>', C.time],
      ['Backups', 'Deleting backups and shadow copies', 'So that you can\'t restore. This is the last alarm before the damage.', C.goal],
      ['Encryption', 'Thousands of files renamed, then the note', 'Only now do users call. Everything above happened hours or days before.', C.goal],
    ],
    end: 'Why this order? Encryption is loud, so it comes when the attacker needs nothing more. A backup that nobody can delete breaks the plan.',
  },
  askFileless: {
    q: 'Antivirus finds no bad file on a PC. A colleague closes the ticket: "No file, no malware." What is wrong with that?',
    o: [
      ['Antivirus must run twice to be sure', false, 'A second scan of the same disk sees the same. Where else can a program live?'],
      ['Malware can run in memory, inside a program that belongs to Windows', true, 'A scan of the disk finds nothing, because nothing is there. Look at <b>behavior</b>: PowerShell with a hidden window, started by Word.'],
      ['Every infection leaves at least one file', false, 'Often, but not always. What does PowerShell need to run a command?'],
      ['The colleague should have asked the user first', false, 'Good idea, but users seldom know. The mistake is in "no file, no malware".'],
    ],
  },
  example: {
    title: 'A slow laptop', q: 'Lena\'s laptop is slow, and the fan is loud. You open the list of running programs. This case is made up.',
    rows: [
      ['The processor is at 95%, day and night. One program uses it all.', 'High load alone proves nothing. A backup or an update does the same.', 'Ask <b>which</b> program it is, and where it lies.'],
      ['<code>C:\\ProgramData\\svhost.exe</code>', ['Windows has <code>svchost.exe</code>, with a <b>c</b>.', 'The real one is in System32', 'So name and place are both wrong'], 'Note it: a <b>malicious process</b>. Look for what started it.'],
      ['A scheduled task starts it. The task was made at 01:32, on the day Lena installed a free PDF tool.', 'If you only end the program, the task brings it back. And the PDF tool looks like the way in.', 'Note a <b>file system artifact</b> and a <b>timestamp</b>.'],
      ['It connects to 198.51.100.9 every 30 seconds.', 'People are not that regular. Four signs now point the same way.', 'Name it: a <b>trojan</b> that brought a cryptominer. Isolate the laptop.'],
    ],
    end: 'one sign asks a question. Go from the process to its place, its parent, and its contacts, until several signs agree.',
  },
  cases: {
    title: 'Name the malware from its traces', hint: 'Six drills at Birchline Books', ask: 'Which kind of malware is it?',
    names: ['Ransomware', 'Trojan', 'Worm', 'Virus', 'Spyware', 'Adware', 'Rootkit', 'Keylogger', 'Logic bomb', 'Fileless malware'],
    end: 'These drills are made up. Several lines are signs, but one of them decides the name.',
    cases: [
      { id: '25a-worm', t: 'Office', q: 'Three PCs run the same unknown program within a minute. Name it, and tap the line that shows <b>how it travels</b>.', name: 'Worm', want: [1],
        lines: [['Endpoint', '09:02:15 WS-SALES-03 started=updsvc.exe parent=services.exe'], ['IDS', '09:02:31 src=10.20.5.22 tried port 445 on 254 addresses in 40 s'], ['Endpoint', '09:03:10 WS-HELP-01 started=updsvc.exe parent=services.exe'], ['Endpoint', '09:03:12 WS-ACCT-07 started=updsvc.exe parent=services.exe'], ['Sign-ins', '09:00 to 09:05: all three PCs locked, no user active']],
        near: { 0: 'This is where it runs first. It does not show how the others got it.', 2: 'This is a result: it has arrived. Which line shows the way there?', 3: 'This is a result: it has arrived. Which line shows the way there?', 4: 'A strong sign: nobody opened anything. But it shows who did <b>not</b> help. How did it travel?' },
        not: { Virus: 'A virus needs a person who opens an infected file. Were there any people at these PCs?', Trojan: 'A trojan waits for a user who installs it. Look at the last line.', 'Fileless malware': 'There is a program file, updsvc.exe. How did it get to three PCs?' }, tip: 'That name describes what it does or how it hides. This case is about how it moves.', look: 'Look for one PC that talks to many.', note: 'One PC tries the same port on every address, and copies appear without any user. Isolate all three, patch the service, and block port 445 between segments.' },
      { id: '25a-key', t: 'Finance', q: 'Someone signed in as Theo with the right password. Give the <b>most exact</b> name for what stole it, and tap the line that <b>proves it</b>.', name: 'Keylogger', want: [3],
        lines: [['Help desk', 'Theo Novak: "Somebody read my mail last night. I told nobody my password."'], ['Sign-ins', '22:47 event=4624 user=theo.novak from=198.51.100.77'], ['Antivirus', 'Full scan of Theo\'s PC: 0 threats'], ['Desk check', 'Small adapter between keyboard cable and USB port. Not in the inventory'], ['Email', 'No suspicious message to Theo in the last 90 days']],
        near: { 0: 'This tells you that something happened, not how.', 1: 'This is the use of the stolen password. How was it stolen?', 2: 'Nothing on the disk. So look <b>outside</b> the disk.', 4: 'This rules out phishing. What is left?' },
        not: { Spyware: 'Close: a keylogger is one kind of spyware. Choose the name that says exactly what was recorded.', 'Fileless malware': 'Nothing on the disk fits both. But one line shows a thing that you can touch.' }, tip: 'What did the attacker get, and what would record exactly that?', look: 'One line describes something that does not belong on this desk.', note: 'A hardware keylogger sits between keyboard and PC, so no scan finds it. Keep it as evidence, change the password on another PC, and turn on MFA.' },
      { id: '25a-bomb', t: 'Database', q: 'On December 1, the order table was deleted, and nobody was signed in. Name it, and tap the line that shows <b>what it was waiting for</b>.', name: 'Logic bomb', want: [1],
        lines: [['Audit', '12 Aug: scheduled task "nightly-check" created on DB-01 by r.cole'], ['File', 'nightly-check.sql: IF r.cole NOT IN payroll THEN DELETE orders'], ['HR', '30 Nov: r.cole left the company and was removed from payroll'], ['Database', '1 Dec 02:00: nightly-check deleted 48,112 orders'], ['Sign-ins', 'r.cole: account disabled on 30 Nov, no sign-in since']],
        near: { 0: 'This shows who planted it. Which line holds the condition?', 2: 'This made the condition come true. Where is the condition <b>written</b>?', 3: 'This is the damage. What decided that it happened on this night?', 4: 'This shows that nobody had to be there. Something had been left behind.' },
        not: { Ransomware: 'Nobody asks for money here. Why did it happen on this night, and not in August?', Trojan: 'It did sit in a harmless-looking task. But the case turns on <b>when</b> it acted.', Virus: 'Nothing was copied into other files. What made it start?' }, tip: 'It lay there since August. Which kind of malware waits?', look: 'Look for a line with a condition: if this, then that.', note: 'The task checked every night whether r.cole was still paid. Code review and separation of duties find such a task. Disabling the account did not remove it.' },
      { id: '25a-root', t: 'Laptop', q: 'WS-SALES-03 says that it is clean. Other tools disagree. Name it, and tap a line that shows <b>what Windows does not tell you</b>.', name: 'Rootkit', want: [2, 4],
        lines: [['On the laptop', 'Process list: nothing unknown'], ['On the laptop', 'netstat -ano: port 4444 is not in the list'], ['From FS-01', 'nmap 10.20.5.22: 4444/tcp open'], ['On the laptop', 'Antivirus, full scan: 0 threats'], ['Started from USB', 'Offline scan: 1 hidden driver in System32\\drivers']],
        near: { 0: 'This is what the laptop <b>says</b>. Who else looked at it?', 1: 'This is half of the proof. Another line contradicts it.', 3: 'The scanner asks Windows, and Windows leaves something out. Which tool did not have to ask?' },
        not: { 'Fileless malware': 'There is a file: a driver. Something keeps Windows from showing it.', Trojan: 'It may have come as one. But the case is about why the laptop sees nothing.' }, tip: 'Two tools give two answers about the same laptop. Which kind of malware makes a system lie?', look: 'Which tools did not run inside the Windows of this laptop?', note: 'A rootkit sits so deep that Windows itself hides it. Every tool that asks Windows gets a false answer. Do not clean it. <b>Rebuild</b> the laptop from a trusted image.' },
      { id: '25a-mem', t: 'Help desk', q: 'Omar opened a document, and now the PC reports to an unknown address. Name it, and tap the line that shows <b>where the malware lives</b>.', name: 'Fileless malware', want: [1],
        lines: [['Endpoint', '13:20:04 started=powershell.exe parent=winword.exe args="-WindowStyle Hidden -EncodedCommand ..."'], ['Memory', '13:20:06 unknown code inside the memory of powershell.exe'], ['Files', 'New program files in the last 24 hours: 0'], ['Antivirus', 'Full scan: 0 threats'], ['DNS', 'The same unknown name every 60 s until the restart at 14:10, then never again']],
        near: { 0: 'This is how it started: Word opened PowerShell. Where did the code go after that?', 2: 'This shows where it does <b>not</b> live. Which line shows the other place?', 3: 'The scan looks at the disk. Where should you look?', 4: 'A good sign: the restart removed it. What does a restart empty?' },
        not: { Rootkit: 'A rootkit hides files and drivers, and survives a restart. This one did not.', Virus: 'A virus attaches itself to a file. Look at the third line.', Trojan: 'The document was a trick, true. But the question is where the malware lives.' }, tip: 'Compare the lines about files and about memory.', look: 'One line names a place that is not the disk.', note: 'PowerShell belongs to Windows, so nothing new is on the disk. EDR that watches behavior finds it, and so does script logging. Do not restart first: memory is evidence.' },
      { id: '25a-ransom', t: 'File server', q: 'At 7:58, nobody can open a spreadsheet. Name it, and tap the line that shows <b>the damage itself</b>.', name: 'Ransomware', want: [1],
        lines: [['Endpoint', '02:11:07 FS-01 started=vssadmin.exe args="delete shadows /all /quiet"'], ['File audit', '02:13:40 FS-01 Q3-budget.xlsx renamed to Q3-budget.xlsx.lockd (2,300 files in 60 s)'], ['Performance', '02:14 FS-01 processor 97%, disk 100%'], ['File system', '02:15:02 FS-01 created=READ_ME_TO_RESTORE.txt in 412 folders'], ['Help desk', '07:58 "None of my files open"']],
        near: { 0: 'This prepares the damage: the shadow copies are gone, so you can\'t go back. What came two minutes later?', 2: 'A backup would look the same. Which line shows what the disk was busy with?', 3: 'This is the demand for money. It proves the name, but which line shows the files being hit?', 4: 'This is what a user notices, almost six hours later.' },
        not: { 'Logic bomb': 'It acted at night, but nothing here shows a condition. What does the text file ask for?', Virus: 'The files were not used to spread it. They were locked. Why?' }, tip: 'Look at the name of the text file. What does the attacker want?', look: 'Look for thousands of files that change in one minute.', note: 'Thousands of renamed files, a note, and no shadow copies. Take FS-01 off the network, leave it on, and restore from a backup that the attacker could not reach.' },
    ],
  },
  tri: {
    id: '25a-ioc', title: 'Which lines are worth an alarm?', q: 'Tuesday at Birchline Books. <b>Pick the lines that point to a compromise.</b> The others have a harmless reason.', cols: ['Line', 'What else you know'],
    rows: [
      { c: ['<em><code>event=4740 account=lena.ortiz</code> locked out, twice a day</em>', '<em>Lena changed the password on Monday. The phone still has the old one</em>'], hit: false, why: 'The phone keeps trying the old password. Lockouts are often innocent. Update the phone.' },
      { c: ['<em><code>event=1102</code> The audit log was cleared, 03:12</em>', '<em>No maintenance was planned</em>'], hit: true, why: 'Log manipulation. There is no everyday reason to clear a security log at night.' },
      { c: ['<em><code>08:01 Chicago, 08:19 Singapore</code>, both as grace.lin</em>', '<em>Grace is at the desk and uses no VPN</em>'], hit: true, why: 'Impossible travel. Nobody flies that far in 18 minutes, and no VPN explains it.' },
      { c: ['<em>BK-01: processor 90%, disk 100%, 01:30 to 03:00</em>', '<em>The nightly backup runs then</em>'], hit: false, why: 'High use at the usual time, on the usual server, is the backup doing its job.' },
      { c: ['<em><code>C:\\Users\\Public\\svchost.exe</code> running on WS-HELP-01</em>', '<em>The real svchost.exe is in System32</em>'], hit: true, why: 'A malicious process: a known name in the wrong place.' },
      { c: ['<em>ada.brooks: two active sessions</em>', '<em>One on the PC, one on the phone, both in Chicago</em>'], hit: false, why: 'Concurrent sessions are normal for PC plus phone. Two countries or two unknown browsers would not be.' },
    ],
    ok: 'You did not ask "is this line bad?", but "is there a harmless reason?". That question saves the most time.',
  },
  askHash: {
    q: 'You block the SHA-256 hash of a bad file on all PCs. The next day, the same malware runs again. How is that possible?',
    o: [
      ['Hashes expire after a day', false, 'A hash is only a number worked out from a file. What if the file is not quite the same?'],
      ['The attacker changed one byte, so the hash is different', true, 'One byte is enough for a completely new hash. Addresses are also easy to change. Habits are hard to change, so rules about <b>behavior</b> last longer.'],
      ['Hashes work only for documents', false, 'They work for any file. Look at the two hashes above.'],
      ['The hash was too short', false, 'SHA-256 is long enough. Compare the two files above, not the length.'],
    ],
  },
  askFirst: {
    q: 'FS-01 is encrypting files right now. Omar wants to <b>switch it off</b> at once. What is better, and why?',
    o: [
      ['Pull the network cable and leave it on', true, 'Without a network, it can\'t reach other computers. And memory, with keys and running programs, is lost when the power goes.'],
      ['Restart it to stop the program', false, 'A restart empties the memory, and the malware may start again by itself. What do you lose?'],
      ['Delete the ransom note and scan the server', false, 'The note is evidence, and the encryption goes on during the scan. What should stop first?'],
      ['Let it finish, then restore the backup', false, 'Meanwhile it can reach the next server. How do you cut it off?'],
    ],
  },
  recall: { id: '25a', items: [
    ['How do you tell a worm, a virus, and a trojan apart?', ['Ask how each one gets to the next computer:', '<b>Worm:</b> by itself, over the network', '<b>Virus:</b> inside a file that a person opens', '<b>Trojan:</b> does not copy itself. A person installs it']],
    ['Why must a computer with a rootkit be rebuilt?', 'The system itself gives false answers, so no tool that runs on it can prove that it is clean.'],
    ['Why does ransomware delete backups before it encrypts?', 'With a good backup, you would not need to pay. So the best defense is a copy that is offline or can\'t be changed.'],
    ['One PC shows high processor use. What do you ask next?', ['One sign is only a question:', 'Which program is it, and where is it stored?', 'What started it?', 'Whom does it talk to?']],
    ['Why do you isolate an infected PC, but leave it switched on?', 'Isolation stops the spread. The memory still holds evidence, such as running programs and keys, and it is lost without power.'],
  ] },
};

export default {
  id: '2-5a', minutes: 45,
  summary: 'Name malware by what it does, and read the traces that it leaves. You solve six drills from a few lines of evidence each.',
  data,
  widgets: { evidence: (el, d) => import('./fig-2-5a.js').then(m => m.evidence(el, d)) },
  sections: [
    { id: 'types', title: 'Ten types of malware', covers: [0], html: `
<p class="lede">Each name answers one question. So one program can have several names: a trojan can bring a rootkit that hides ransomware.</p>
${T(['Name', 'What makes it that', 'Typical trace', 'Stops it'], [
  [K('Worm', 'Spreads', 'spread'), 'Copies itself over the network. <b>No user needed</b>', 'Many PCs scan the same port', 'Patches, segmentation'],
  [K('Virus', 'Spreads', 'spread'), 'Attaches itself to a file. Runs when a <b>person</b> opens it', 'Program files change size or hash', 'Antivirus'],
  [K('Trojan', 'Spreads', 'spread'), 'Pretends to be useful, and a person installs it. Does not copy itself', 'A free PDF tool that contacts unknown servers', 'Approved sources, allow list'],
  [K('Rootkit', 'Hides', 'hide'), 'Hides itself and others deep in the system', 'Tools disagree about the same PC', 'Secure Boot, offline scan, <b>rebuild</b>'],
  [K('Fileless malware', 'Hides', 'hide'), 'Runs in memory and uses tools that are already there', 'Hidden PowerShell, nothing on the disk', 'EDR that watches behavior, script logs'],
  [K('Ransomware', 'Goal', 'goal'), 'Locks or steals data and asks for money', 'Mass renames, a note, deleted backups', 'Offline backups, EDR, MFA'],
  [K('Spyware', 'Goal', 'goal'), 'Watches and reports', 'An unknown program that sends data', 'EDR, app review'],
  [K('Keylogger', 'Goal', 'goal'), 'Records keys. Software, or a small plug at the keyboard', 'An unknown program or plug', 'MFA, a look at the ports'],
  [K('Adware', 'Goal', 'goal'), 'Shows ads and changes the browser', 'New home page, pop-ups', 'Remove it, block extensions'],
  [K('Logic bomb', 'Waits', 'time'), 'Does nothing until a <b>condition</b> is true: a date, or a name that leaves the payroll', 'Damage at an exact moment', 'Code review, separation of duties'],
])}
<div class="callout trap"><b>Exam trap</b> Choose the name for what the question <b>stresses</b>. "Spread without any user" is a worm, even if it encrypts files at the end.</div>` },
    { id: 'spread', title: 'Worm, virus, and trojan', covers: [0], html: `
<p class="lede">The most tested difference: does it need a person?</p>
${T(['', 'Worm', 'Virus', 'Trojan'], [
  ['<b>Copies itself?</b>', 'Yes', 'Yes, into other files', 'No'],
  ['<b>Needs a person?</b>', 'No', 'Yes, to open the file', 'Yes, to install it'],
  ['<b>Moves through</b>', 'A weakness in a network service', 'Shared files, USB drives, mail', 'Downloads and fake updates'],
])}
<div data-w="pflow" data-d="worm"></div>
<div data-w="ask" data-d="askSpread"></div>` },
    { id: 'order', title: 'How ransomware works', covers: [0], html: `
<p class="lede">The ransom note is the end of an attack, not the beginning. That gives you time, if you know the steps before.</p>
<div data-w="steps" data-d="ransom"></div>
<div data-w="ask" data-d="askFileless"></div>` },
    { id: 'ioc', title: 'Twelve indicators of compromise', covers: [1], html: `
<p class="lede">An indicator of compromise is evidence that something <b>may already have happened</b>. Each one also has harmless causes.</p>
<h3>On the computer</h3>
${T(['Indicator', 'What it looks like', 'Be careful'], [
  ['<b>Hash</b>', '<code>SHA256=1af179af... on the list of known malware</code>', 'Exact, but one changed byte gives a new hash. It does not say what the file does'],
  ['<b>Malicious process</b>', '<code>C:\\Users\\Public\\svchost.exe</code>', 'The name is easy to fake. Check place and parent'],
  ['<b>File system artifacts</b>', 'A ransom note, a new scheduled task, or an unknown program: <code>C:\\Users\\Public\\up.exe</code>', 'Compare with a clean PC. Check the registry too: a <b>run key</b> there starts a program at each sign-in'],
  ['<b>Timestamp</b>', 'File created 2026, last changed 2009', 'Can be faked, but copying a file also does this. Check the time zone'],
  ['<b>Log manipulation</b>', '<code>event=1102 The audit log was cleared</code>, or a gap of three hours', 'Send logs to another server, so that a copy is left'],
  ['<b>Excessive resource consumption</b>', '<code>processor 98% process=xmr.exe 03:00</code>', 'A <b>cryptominer</b>, which makes digital money for the attacker. Encryption. Or only a backup'],
  ['<b>Plaintext strings</b>', 'Readable text in a program: <code>hxxp://update-check.example/c2</code>', 'Packed (compressed) malware hides it'],
])}
<h3>On the network and in accounts</h3>
${T(['Indicator', 'What it looks like', 'Be careful'], [
  ['<b data-noacr>IP address</b>', '<code>10.20.5.17 to 203.0.113.44:443 every 60 s</code>', 'Changes fast, and many sites can share one IP address'],
  ['<b>Domain</b>', '<code>query=k3j9xq2.example</code>', 'Also changes, but more slowly than an address'],
  ['<b>Account lockout</b>', '<code>event=4740 account=omar.reyes</code>', 'Guessing, or a phone with an old password'],
  ['<b>Impossible travel</b>', '<code>08:01 Denver, 08:19 Singapore</code>', 'A VPN or a mobile carrier can cause it'],
  ['<b>Concurrent sessions</b>', 'One account, two countries, two browsers, same time', 'PC plus phone is normal'],
])}
<div class="callout note"><b>Plaintext strings, second meaning</b> The words can also mean passwords or data found <b>unencrypted</b> in files, logs, or traffic. Report both.</div>
<ul><li><b>Impossible travel</b> looks at distance and time between two sign-ins.</li>
<li><b>Concurrent sessions</b> are open at the same moment. The distance can be small.</li></ul>` },
    { id: 'hash', title: 'Look inside a file', covers: [1], html: `
<p class="lede">Two quick checks tell you a lot about an unknown file, without running it.</p>
<h3>Hash: is it a known one?</h3>
<p>These two text files differ in <b>one</b> character, 1.0 and 1.1:</p>
<pre class="code">$ sha256sum tool-1.txt tool-2.txt
eb830d45f51b88557cec436ce9b45c095cb8d952e7bffe7bad8c3f56dc5280d2  tool-1.txt
1af179afa69d98986d9cf65d82897843dc8be00f0f54753c21d12d228f95644c  tool-2.txt</pre>
<div data-w="ask" data-d="askHash"></div>
<h3>Strings: what is written in it?</h3>
<p>The output is made up. The second line looks like the attacker's server, and the third like a stolen password:</p>
<pre class="code">$ strings invoice.exe
This program cannot be run in DOS mode.
hxxp://update-check.example/c2
svc-backup:Autumn2025!</pre>
<div class="callout note"><b>Why hxxp?</b> Analysts write bad addresses this way, so that nobody opens them by accident.</div>` },
    { id: 'cases', title: 'Practice: six cases', covers: [0, 1], html: `
<p class="lede">First see how the signs of one case are put together. Then it is your turn.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="evidence" data-d="cases"></div>` },
    { id: 'act', title: 'Alarm or not?', covers: [1], html: `
<p class="lede">Most odd lines have a boring reason. Look for it first, and take what is left seriously.</p>
<div data-w="triage" data-d="tri"></div>
<div data-w="ask" data-d="askFirst"></div>
<ol><li><b>Isolate</b> the computer from the network.</li><li><b>Leave it on</b>, because memory is evidence.</li><li><b>Report</b> it with the time and the lines you saw.</li></ol>` },
  ],
  traps: [
    'A worm needs no person. A virus needs somebody who opens the file.',
    'A trojan does not copy itself. It waits for a user who installs it.',
    'A clean scan does not prove a clean PC. Fileless malware is in memory, and a rootkit hides from the scanner.',
    'A keylogger can be a small plug. No antivirus finds that.',
    'A logic bomb waits for its condition to start. Ransomware with a countdown has already done the damage.',
    'An account lockout is often an old password on a phone, and not an attack.',
    'A hash identifies one exact file. It does not say what the file does.',
    'Isolate an infected PC, but do not switch it off or restart it first.',
  ],
  cards: [
    ['Which malware spreads by itself over the network?', 'A worm.'],
    ['Which malware attaches itself to files and needs a person to run it?', 'A virus.'],
    ['What is a trojan?', 'Malware that pretends to be something useful, so that a person installs it.'],
    ['What is a rootkit?', 'Malware that hides itself and others deep in the system.'],
    ['What do you do with a PC that has a rootkit?', 'Rebuild it from a trusted image.'],
    ['What is fileless malware?', 'Malware that runs in memory and uses tools that are already there, such as PowerShell.'],
    ['What is a logic bomb?', 'Code that does nothing until a condition is true, such as a date.'],
    ['What is a keylogger?', 'Software or a small device that records every key.'],
    ['Spyware or adware: which one changes the home page?', 'Adware. Spyware watches in silence.'],
    ['What does ransomware often do just before it encrypts?', 'It deletes backups and shadow copies.'],
    ['Which control helps most against ransomware damage?', 'A backup that is offline or can\'t be changed.'],
    ['What is an indicator of compromise?', 'Evidence that a system may already have been attacked.'],
    ['What is the limit of a hash as an indicator?', 'One changed byte gives a new hash.'],
    ['Why is an IP address a weak indicator?', 'Attackers change it fast, and harmless sites can share it.'],
    ['Name three file system artifacts.', 'A ransom note, a new scheduled task, and an unknown program in a user folder.'],
    ['How do you check a process named svchost.exe?', 'Look at its path and its parent. The real one is in System32.'],
    ['Which Windows event shows log manipulation?', '1102, the audit log was cleared.'],
    ['Which Windows event shows an account lockout?', '4740.'],
    ['What is impossible travel?', 'Two sign-ins of one account that are too far apart for the time between them.'],
    ['What can cause impossible travel without an attack?', 'A VPN or a mobile carrier.'],
    ['What are concurrent sessions?', 'One account that is active in two places at the same moment.'],
    ['Name two harmless causes of high resource use.', 'A backup and a software update.'],
    ['What does the strings command show?', 'The readable text inside a file, such as addresses.'],
    ['What is the first step with an infected PC?', 'Take it off the network, and leave it switched on.'],
  ],
  quiz: [
    { q: 'Over a weekend, the same program appears on 60 unattended servers. All of them lacked one patch for file sharing. Which type of malware is this most likely?', o: ['A virus', 'A trojan', 'A worm', 'Adware'], a: 2, why: 'It moved through a weakness in a network service, and nobody was there. A virus or a trojan needs a person.' },
    { q: 'An accountant installs a free currency converter from an unknown site. It works, but it also lets an attacker into the PC. What is it?', o: ['A trojan', 'A worm', 'A logic bomb', 'A rootkit'], a: 0, why: 'It pretends to be useful, and a user installed it. Nothing shows that it copies itself or hides deep in the system.' },
    { q: 'What do these results suggest?', x: 'On the PC:    port 5555 not listed\nFrom network: 5555/tcp open\nOn the PC:    antivirus 0 threats', o: ['A blocked port on the firewall', 'A rootkit on the PC', 'A denial of service attack', 'A keylogger at the keyboard'], a: 1, why: 'The PC hides a port that others can see, so its own system gives false answers. A blocked port would not look open from the network.' },
    { q: 'Two weeks after an engineer was dismissed, a script wipes a server. The engineer had written it months before. Which type of malware is this?', o: ['Ransomware', 'Spyware', 'Fileless malware', 'A logic bomb'], a: 3, why: 'The code waited for a condition and then acted. Nobody asked for money, so it is not ransomware.' },
    { q: 'What does this line most likely show?', x: 'winword.exe started powershell.exe\n  args="-WindowStyle Hidden\n        -EncodedCommand JABz..."\nnew files on disk: none', o: ['A normal update of Word', 'Adware in the browser', 'Fileless malware', 'A worm that scans the network'], a: 2, why: 'A document starts a hidden PowerShell with an encoded command, and nothing is written to the disk. The code runs in memory.' },
    { q: 'Passwords are stolen from a shared PC again and again. Scans find nothing. What should a technician check next?', o: ['The keyboard cable and the USB ports', 'The certificates in the browser', 'The rules on the office firewall', 'The free space on the hard disk'], a: 0, why: 'A hardware keylogger sits between keyboard and PC, and no scan sees it. A firewall rule or a certificate does not record keys.' },
    { q: 'An analyst sees the lines below. What should the analyst conclude?', x: '02:10 vssadmin delete shadows /all\n02:12 report.docx -> report.docx.x7k\n02:12 plan.xlsx   -> plan.xlsx.x7k\n(4,100 more in 90 s)', o: ['A user is renaming a group of old files', 'The nightly backup is copying the server', 'A disk is failing and damages the files', 'Ransomware is encrypting the server'], a: 3, why: 'First the shadow copies go, then thousands of files get a new ending. A backup reads files and does not rename them.' },
    { q: 'What is the best first action on a workstation that is spreading malware right now?', o: ['Restart it in safe mode', 'Disconnect it from the network and leave it on', 'Shut it down at once', 'Run a full antivirus scan'], a: 1, why: 'Isolation stops the spread and keeps the memory as evidence. A shutdown also stops it, but destroys that evidence.' },
    { q: 'A user signs in from Boston at 09:00 and from Tokyo at 09:25. What should the analyst check first?', o: ['Whether the user works through a VPN', 'Whether the disk is full', 'Whether the hash of the browser changed', 'Whether the log was cleared'], a: 0, why: 'This is impossible travel. A VPN is the most common harmless cause. Without one, treat the account as stolen.' },
    { q: 'A security team blocks malware by its hash. The same malware returns with a new hash every day. Which rule would last longer?', o: ['A rule for each new hash', 'A rule for the size of the file', 'A rule for its behavior', 'A rule for its file name'], a: 2, why: 'Hash, size, and name change with little effort. What the malware has to do, such as deleting backups, is hard to change.' },
    { q: 'An account is locked out every morning at the same time. The user changed the password last week. What is the most likely cause?', o: ['Password spraying from outside', 'A phone that still uses the old password', 'A rootkit on the domain controller', 'A logic bomb in the directory'], a: 1, why: 'A device keeps trying the old password. The even pattern after a password change fits this better than an attack.' },
    { q: 'Which entry is an example of log manipulation?', x: 'A) 08:02 event=4624 user=kim\nB) 09:15 event=4740 user=lee\nC) 23:58 event=1102 user=tmp_adm\nD) 23:59 event=4688 cmd=notepad.exe', o: ['Entry A', 'Entry B', 'Entry D', 'Entry C'], a: 3, why: 'Event 1102 means that the audit log was cleared. The others are a sign-in, a lockout, and a program start.' },
    { q: 'Which two traces are file system artifacts?', o: ['A ransom note in every folder', 'A sign-in from another country', 'A lookup of an unknown domain', 'A new scheduled task that starts a program', 'Two sessions of one account'], a: [0, 3], why: 'Notes and tasks are left on the disk of the computer. The others are found in sign-in and DNS logs.' },
    { q: 'The process list shows C:\\Users\\Public\\lsass.exe. The real program of that name is in System32. What is this?', o: ['A plaintext string', 'A concurrent session', 'A malicious process', 'An account lockout'], a: 2, why: 'A known name in the wrong folder is a disguise. Check its parent and its network contacts next.' },
    { q: 'A server uses 95% of its processor from 01:00 to 02:30 each night. What is the best first step?', o: ['Rebuild the server at once', 'Block all traffic from the server', 'Pay for a faster processor', 'Find out which program causes it'], a: 3, why: 'High use can be a miner or a backup. The program and its schedule decide it. Rebuilding comes after proof.' },
    { q: 'Why would an analyst run the strings command on a suspicious file?', o: ['To read addresses and other text in it', 'To remove the malware from the file', 'To decrypt the files that were locked', 'To see which user downloaded the file'], a: 0, why: 'Strings prints the readable text in a file. It does not run or change the file, and does not know who downloaded the file.' },
  ],
};
