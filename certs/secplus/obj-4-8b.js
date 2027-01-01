// Lesson 4.8b: evidence and forensic images. The evidence bench (fig-4-8b.js) works out real hashes in the browser.
const C = { a: '#c8333b', b: '#d4890b', c: '#8e4ec6', d: '#3451d1', e: '#0e9f8e', f: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'An employee is said to have copied the customer list to a USB stick. Omar plugs the stick into a PC and looks. In court, the lawyer asks: "How do we know that <b>you</b> did not change it?"',
    idea: 'Evidence has to answer two questions for years: did the data change, and who could have changed it? You prepare both answers in the <b>first ten minutes</b>, or never.',
    points: ['<b>A hash</b> shows that nothing changed', '<b>A record</b> shows who had it', 'Work on a <b>copy</b>, and leave the original alone'],
    know: ['Collect evidence in an order that loses nothing', 'Choose between a memory dump, a bit-level copy, and a snapshot', 'Make a copy and prove that it is exact', 'Spot a log that somebody changed', 'Know when HR and legal come before the technician'],
  },
  askHash: {
    q: 'You hash a disk image <b>on Friday</b>. On Monday, the hash is the same. What does that prove?',
    o: [
      ['That the image is a true picture of what the suspect did', false, 'The hash knows nothing about people or intent. What are the two moments that you compared?'],
      ['That nobody changed the disk before Friday', false, 'Before Friday there was no hash. So what can you say about that time?'],
      ['That the image has not changed since Friday', true, 'That is all, and it is a lot. It says nothing about the time <b>before</b> the hash. So make the hash as early as possible.'],
      ['That nobody opened the image', false, 'Reading changes nothing in an image file, so the hash stays the same. Who opened it stands somewhere else.'],
    ],
  },
  exLog: {
    title: 'Gaps in a log', q: 'A shop loses money at one register. The log of the register looks normal. This case is made up.',
    rows: [
      ['The entry numbers run 8812, 8813, 8817.', 'Numbers do not skip by themselves. Three entries are <b>missing</b>.', 'Do not touch the register. Note the gap.'],
      ['The log server has a copy of the same day.', 'The register sends each line at once. So the copy was made <b>before</b> anybody could delete.', 'Hash both files. They should be equal.'],
      ['The hashes are different. The copy has 8814 to 8816: three refunds at 21:40.', 'Somebody with access to the register removed them afterwards.', 'Save both files with their hashes, and call HR and legal.'],
    ],
    end: 'look for gaps, compare with the copy that is out of reach, and secure both versions before you talk to anybody.',
  },
  volatile: {
    title: 'Order of volatility', rows: [
      ['1', 'CPU registers and cache', 'Gone in less than a second. In practice, you can hardly ever save them.', C.a],
      ['2', 'Memory (RAM)', 'Running programs, open connections, the ARP and routing tables, encryption keys. Gone when the power is off.', C.a],
      ['3', 'Temporary files and swap', 'The system cleans them up, often at a restart.', C.b],
      ['4', 'Disk', 'Stays without power. But every minute of use overwrites old, deleted data.', C.c],
      ['5', 'Remote logs', 'They are safe on another system, until they are deleted after some weeks.', C.d],
      ['6', 'Physical setup, network plan', 'Photos of cables and ports. Changes slowly.', C.e],
      ['7', 'Archives and backups', 'Stay for years.', C.f],
    ],
    end: 'This is the <b>order of volatility</b>. Volatile means: lost easily. It comes from RFC 3227, and it is still the usual guide.',
  },
  askRam: {
    q: 'A laptop with <b>full disk encryption</b> is on and unlocked. Somebody wants to switch it off and take it to the lab. What is lost?',
    o: [
      ['Nothing, because the disk keeps everything', false, 'It does, but in what form? What do you need to read it later?'],
      ['The memory, with the key that opens the disk', true, 'Then you own a perfect copy of a disk that nobody can read. So take the memory first, and ask IT for the recovery key.'],
      ['The files on the disk', false, 'They stay. But can you still read them without the user?'],
      ['The hash of the disk', false, 'You can work that out at any time. What exists only while the laptop is on?'],
    ],
  },
  order: {
    title: 'A running server was attacked. In which order do you collect?', steps: ['Memory of the running server', 'Temporary files', 'Bit-level copy of the disk', 'Logs from the central log server', 'Last month\'s backup tape'],
    notes: ['Gone when the power is off.', 'Gone at the next restart.', 'Stays, but changes with every minute of use.', 'Safe for some weeks.', 'Safe for years.'],
  },
  pickImg: {
    title: 'Which image do you need?', items: [
      { q: 'Malware runs without any file on the disk.', o: ['Bit-level copy', 'Memory dump', 'Snapshot', 'File copy'], a: 1, why: 'Fileless malware is only in memory.' },
      { q: 'The suspect deleted the files last week. The PC has been off since then.', o: ['Bit-level copy', 'Memory dump', 'Snapshot', 'File copy'], a: 0, why: 'Deleted files are still in the free space, and only a bit-level copy takes that along.' },
      { q: 'A virtual server in the cloud must be saved within minutes.', o: ['Bit-level copy', 'File copy', 'Snapshot', 'Backup tape'], a: 2, why: 'Nobody can take a disk out of a cloud. The platform saves the state of the volume.' },
      { q: 'Which program had an open connection to the attacker a minute ago?', o: ['Snapshot', 'File copy', 'Bit-level copy', 'Memory dump'], a: 3, why: 'Open connections and running programs live in memory.' },
    ],
  },
  path: {
    title: 'Steps to copy a USB stick as evidence', rows: [
      ['1', 'Take a photo, label it, seal it', 'Before you move anything. The record starts here: who, when, where.', C.d],
      ['2', 'Connect it through a write blocker', 'This small device lets data out, but no change in. Without it, a PC writes to the stick at once.', C.a],
      ['3', 'Hash the original', 'This is the fingerprint for all later comparisons.', C.c],
      ['4', 'Make a bit-level copy', 'Every sector, also the empty ones.', C.e],
      ['5', 'Hash the copy and compare', 'If they are equal, the copy is exact.', C.c],
      ['6', 'Lock the original away', 'From now on, everybody works on a <b>copy of the copy</b>. The original is not touched again.', C.f],
    ],
    end: 'If somebody has doubts later, a second expert repeats steps 3 to 5 and gets the same hash.',
  },
  askFiles: {
    q: 'Omar copies all files from a suspect\'s disk to another drive by drag and drop. No error appears. Why is this <b>not</b> a forensic copy?',
    o: [
      ['Because the drive has another brand', false, 'The brand does not matter. Which parts of the disk does Windows not show you?'],
      ['Because drag and drop can\'t copy large files', false, 'It can. Think of what is on a disk <b>besides</b> visible files.'],
      ['Because the files were not encrypted', false, 'Encryption would not make it complete. What did Omar not see, and so not copy?'],
      ['Because deleted data is missing, and dates have changed', true, 'A file copy takes only visible files, and gives them new dates. The deleted ones, often the interesting ones, stay behind.'],
    ],
  },
  bench: {
    title: 'Practice: copy and check evidence', end: 'The stick is a small one, made up in your browser\'s memory. The hashes are real. Change one bit, and the whole hash is different.',
    cases: [
      { id: '48b-copy', t: 'Copy', kind: 'copy', q: 'The stick was last used on Friday. Make a copy that <b>shows everything and changes nothing</b>.',
        set: [
          { k: 'con', t: 'Connect the stick', o: [['direct', 'Directly to the PC'], ['block', 'Through a write blocker']], a: 'block', why: { direct: 'Compare the first two hashes. The PC wrote the time of its visit to the stick, so it is no longer the stick of Friday.' } },
          { k: 'how', t: 'Copy', o: [['files', 'All visible files'], ['part', 'The first partition'], ['disk', 'The whole stick, bit by bit']], a: 'disk', why: { files: 'Look at the list below the hashes. The deleted customer list is what the case is about, and it is missing.', part: 'The deleted list is there. But the start of the disk is missing, so your copy never gets the hash of the stick.' } },
        ],
        note: 'All three hashes are the same. The stick is untouched, the copy is exact, and even the deleted customer list is in it. Now lock the stick away.' },
      { id: '48b-cmd', t: 'Command', kind: 'cmd', q: 'The stick is connected through a write blocker. Fill in the <b>source</b> and the <b>target</b> for <code>dd</code>.',
        pre: '$ lsblk\nNAME   SIZE  TYPE  MOUNTPOINT\nsda    512G  disk\n`-sda1 512G  part  /\nsdb     16G  disk\n`-sdb1  16G  part\nsdc      4T  disk\n`-sdc1   4T  part  /evidence',
        set: [
          { k: 'from', t: 'Input (if)', o: [['/evidence/item01.dd', '/evidence/item01.dd'], ['/dev/sda', '/dev/sda'], ['/dev/sdb', '/dev/sdb'], ['/dev/sdb1', '/dev/sdb1']], a: '/dev/sdb', why: { '/evidence/item01.dd': 'This file does not exist yet. It is what you want to <b>make</b>. "if" is where the data comes from.', '/dev/sda': 'With 512 GB and the mount point /, this is the disk of your own computer. Which one is the 16 GB stick?', '/dev/sdb1': 'The 1 at the end means the first partition only. You want the whole stick, also its start.' } },
          { k: 'to', t: 'Output (of)', o: [['/dev/sdb', '/dev/sdb'], ['/dev/sdc', '/dev/sdc'], ['/evidence/item01.dd', '/evidence/item01.dd']], a: '/evidence/item01.dd', why: { '/dev/sdb': '"of" is where dd <b>writes</b>. This would overwrite the evidence. Only the write blocker saves you here.', '/dev/sdc': 'That writes over the whole evidence drive, with all other cases on it. You want one new <b>file</b> on it.' } },
        ],
        note: '<code>dd</code> asks no questions and shows no warning. Swap the two, and the evidence is gone. So read <code>lsblk</code> first, and compare the size.' },
      { id: '48b-ver', t: 'Compare', kind: 'verify', q: 'Three copies of the stick are in the safe. The hash from the day of the copy is in the record. <b>Which copy may nobody use any more?</b>',
        rows: [['a', '01-copy-a.dd'], ['b', '01-copy-b.dd'], ['c', 'renamed-final.dd']], a: 'b',
        why: { a: 'Its hash is the one from the record, so it is unchanged. Compare the others.', c: 'Only the name is different. A name is not part of the content, and the hash is the one from the record.', any: 'Compare each hash with the one in the record.' },
        note: 'One single bit of this copy is different, and the whole hash changes. You can\'t see from the hash <b>what</b> changed. Take it out, and note it in the record.' },
      { id: '48b-log', t: 'Log', kind: 'log', q: 'The web server and the central log system should have the same log. The hashes differ. <b>Tap the line that somebody removed from the server.</b>',
        lines: [
          ['l1', '02:10:11 198.51.100.8 GET /books 200'], ['l2', '02:10:40 203.0.113.80 GET /admin 401'], ['l3', '02:11:02 203.0.113.80 POST /admin/login 200', true], ['l4', '02:12:19 198.51.100.8 GET /cart 200'], ['l5', '02:13:55 192.0.2.14 GET /books 200'],
        ], a: 'l3', why: { l2: 'This one is on the server too. It is only the attempt, with status 401. What came next?', any: 'Go through both lists line by line. One line is only in the central system.' },
        note: 'The failed attempt was left, but the <b>success</b> was deleted. The central copy was out of reach. So the attacker\'s cover-up is now a piece of evidence itself.' },
    ],
  },
  form: {
    title: 'Chain of custody', rows: [
      ['Two questions', 'Hash and record belong together', 'The hash says: <b>it did not change</b>. The record says: <b>these people could have changed it</b>. One does not replace the other.', C.d],
      ['Each move', 'Two names and a time', 'Who gave it, who took it, when, and why. The safe counts as a station too.', C.e],
      ['Each gap', 'A gift for the other side', 'Nobody can say who had the stick from 12:20 to 15:00. A court may then refuse it.', C.a],
    ],
    end: 'The record is called <b>chain of custody</b>.',
  },
  askHr: {
    q: 'A manager asks the help desk: "Please look quietly at Grace\'s laptop. I think Grace is selling data." What do you do?',
    o: [
      ['Look at it quickly, to rule it out', false, 'Each file you open gets new traces, yours. And who has allowed this search?'],
      ['Refuse, and never mention it to anybody', false, 'If it is true, data keeps leaving the company. Who should hear about it?'],
      ['Touch nothing, and send the request to HR and legal', true, 'They decide whether the search is allowed, and how. Then a trained person makes an image. If you look first, you can ruin the case.'],
      ['Ask Grace whether it is true', false, 'If it is, Grace now has time to delete everything. Who should lead such a talk?'],
    ],
  },
  recall: { id: '48b', items: [
    ['Why do you hash the evidence before you do anything else?', 'A hash shows only changes <b>after</b> it was made. Whatever happens before it can always be doubted.'],
    ['Why does memory come before the disk?', 'Memory is gone when the power is off, with running programs, connections, and keys. The disk stays.'],
    ['What does a bit-level copy contain that a file copy does not?', 'Deleted files, free space, and the start of the disk. And the original dates of the files.'],
    ['How can you tell that somebody changed a log?', ['Look for signs:', 'The hash differs from the copy in the central system', 'Gaps in time or in the entry numbers', 'Event 1102: the audit log was cleared']],
    ['You have a matching hash. Why do you still need a chain of custody?', 'The hash shows that the data is unchanged <b>since the hash</b>. The record shows who had it, and that nobody could swap it.'],
  ] },
};

export default {
  id: '4-8b', minutes: 40,
  summary: 'Secure evidence so that it still counts a year later. You copy a USB stick, prove with real hashes that the copy is exact, and find a line that was deleted from a log.',
  data,
  widgets: { evidence: (el, d) => import('./fig-4-8b.js').then(m => m.evidence(el, d)) },
  sections: [
    { id: 'integrity', title: 'File and log integrity', covers: [0], html: `
<p class="lede"><b>File/log integrity</b> means: this is exactly what was there. You show it with a hash, a fingerprint of the content.</p>
<h3>Save the hash, compare it later</h3>
<pre class="code">$ sha256sum usb.dd copy.dd | tee case.sha256
3a0a67e026a52d37f885a3d58474e0af69d2d597b61f9ee06bfa374e7ba9ae4d  usb.dd
3a0a67e026a52d37f885a3d58474e0af69d2d597b61f9ee06bfa374e7ba9ae4d  copy.dd
$ sha256sum -c case.sha256
usb.dd: <span class="ok">OK</span>
copy.dd: <span class="ok">OK</span></pre>
<p>Then one single byte in <code>copy.dd</code> is changed:</p>
<pre class="code">$ sha256sum -c case.sha256
usb.dd: <span class="ok">OK</span>
copy.dd: <span class="bad">FAILED</span>
sha256sum: WARNING: 1 computed checksum did NOT match</pre>
<ul><li><b>On Windows:</b> <code>Get-FileHash .\\copy.dd</code> does the same.</li>
<li><b>Use SHA-256.</b> For MD5 and SHA-1, attackers can make two different files with the same hash.</li></ul>
<div data-w="ask" data-d="askHash"></div>
<h3>Logs need more protection than files</h3>
<p>A log grows all the time, and an attacker wants to change it. So protect it in advance:</p>
${T(['Protection', 'What it does', 'Why it helps'], [
  ['<b>Copy at once</b>', 'Each line goes to a central system in the same second', 'Whoever takes over the server can\'t reach the copy'],
  ['<b>Write once</b>', 'Storage on which nothing can be changed or deleted', 'Not even an administrator can clean up'],
  ['<b>Few rights</b>', 'Those who run a server may not delete its logs', 'Nobody can erase their own traces'],
  ['<b>Hash the archive</b>', 'A hash or signature for each finished file', 'A later change is noticed'],
  ['<b>One clock</b>', 'All systems take the time from NTP', 'The order of events can be trusted'],
])}
<div data-w="worked" data-d="exLog"></div>` },
    { id: 'order', title: 'What to collect first', covers: [1], html: `
<p class="lede">Some traces live for a second, others for years. So the order is simple: the shortest life first.</p>
<div data-w="steps" data-d="volatile"></div>
<div data-w="ask" data-d="askRam"></div>
<div data-w="order" data-d="order"></div>
<div class="callout trap"><b>Before you are finished</b> Do not switch off or restart, and do not trust the programs on the attacked computer. Bring your own tools on a clean stick.</div>` },
    { id: 'image', title: 'Three kinds of system image', covers: [1], html: `
<p class="lede">A <b>system image</b> is a copy of a whole state, not of single files. Each kind catches something that the others miss.</p>
${T(['', 'Memory dump', 'Bit-level copy', 'Snapshot'], [
  ['<b>Contains</b>', 'Everything in RAM: programs, connections, keys', 'Every sector of a disk, also deleted files and free space', 'The state of a virtual machine or volume at one moment'],
  ['<b>When</b>', 'First, while the computer runs', 'After the memory, through a write blocker', 'At once, in the cloud or on a virtual server'],
  ['<b>Misses</b>', 'The disk', 'The memory', 'Often the memory, and other disks'],
  ['<b>Same hash twice?</b>', 'No. Memory changes all the time', 'Yes, if the disk was not used in between', 'Of the exported file, yes'],
])}
<ul><li><b>Bit-level copy</b> is also called a forensic image. It is not a backup: a backup takes files, and leaves deleted data behind.</li>
<li><b>An SSD</b> may erase deleted data by itself (TRIM), so a copy does not always bring it back. <span class="tag">beyond</span></li>
<li><b>A snapshot</b> can be deleted together with the server. Copy it to a locked account and hash it.</li>
<li><b>Tools for memory:</b> WinPmem on Windows, LiME on Linux. Volatility reads the result. <span class="tag">beyond</span></li></ul>
<div data-w="pick" data-d="pickImg"></div>` },
    { id: 'make', title: 'Make a copy that counts', covers: [0, 1], html: `
<p class="lede">Two mistakes ruin a copy: the original changes, or something is missing. Six steps prevent both.</p>
<div data-w="steps" data-d="path"></div>
<div data-w="ask" data-d="askFiles"></div>
<h3>The commands</h3>
<p>The classic tool on Linux is <code>dd</code>. First hash, then copy, then hash the copy:</p>
<pre class="code">$ sudo sha256sum /dev/sdb
$ sudo dd if=/dev/sdb of=/evidence/item01.dd bs=4M status=progress
$ sha256sum /evidence/item01.dd</pre>
<ul><li><b>if</b> is the input, <b>of</b> the output. If you swap them, you destroy the evidence.</li>
<li><b>/dev/sdb</b> is the whole disk. <code>/dev/sdb1</code> is only its first partition.</li>
<li><b>dc3dd</b> is a version of dd for investigators. It hashes while it copies, and writes a log.</li></ul>
<details class="deep"><summary>When the disk has read errors <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b><code>conv=noerror,sync</code></b> goes on after a read error, and fills the gap with zeros.</li>
<li><b>The catch:</b> it also fills up the last block. With <code>bs=4M</code>, the copy can become longer than the disk, and then the hash does not match.</li>
<li><b>So</b> use the sector size of the disk as block size, such as <code>bs=512</code>.</li></ul></div></details>` },
    { id: 'bench', title: 'Practice: collect evidence', covers: [0, 1], html: `
<p class="lede">Four tasks at the evidence bench. Watch the hashes, because they tell you what you did.</p>
<div data-w="evidence" data-d="bench"></div>` },
    { id: 'chain', title: 'Keep a chain of custody', covers: [0], html: `
<p class="lede">A perfect copy is worth little if nobody knows who had the stick in between.</p>
<pre class="code">Case BB-2026-014, item 01
USB stick, 16 GB, black, serial S5X-0091
Found  Dec 14, 09:10, desk 2.14
Tool   dd, write blocker: yes
Seal   004417

Dec 14   from       to         why
09:40    P. Raman   M. Bell    copy, lab
11:20    M. Bell    safe 2     storage
<span class="bad">12:20    safe 2     ?          ?</span>
15:00    M. Bell    safe 2     storage</pre>
<div data-w="steps" data-d="form"></div>
<p>Incident response (4.7) shows where this fits in the whole process.</p>` },
    { id: 'people', title: 'Stakeholders: who must be involved', covers: [2], html: `
<p class="lede">A technician finds facts. What they mean for a person or the company, others decide.</p>
${T(['Stakeholder', 'When', 'What they do'], [
  ['<b>Human Resources (HR)</b>', 'An employee is involved', 'Protects the rules of employment, leads the talks, decides on consequences'],
  ['<b>Legal</b>', 'Always early', 'Says whether you may search, what must be kept, and whom to notify. Talks to police and courts'],
  ['<b>Accounts</b>', 'Money or customers are affected', 'Stops payments, finds false invoices, or speaks with the customers concerned'],
])}
<div class="callout note"><b>What is "accounts"?</b> CompTIA does not explain it. It can mean the accounting department, or the people who look after customer accounts. The case in the question tells you.</div>
<div data-w="ask" data-d="askHr"></div>
<h3>How you report to them</h3>
<ul><li><b>Facts first:</b> what you saw, when, and in which source.</li>
<li><b>Say what you do not know.</b> "The account was used" is a fact. "Grace did it" is a conclusion.</li>
<li><b>Only to those who need it.</b> A suspicion that turns out wrong can still ruin a reputation.</li></ul>` },
  ],
  traps: [
    'Memory first, then the disk. Memory is gone without power.',
    'A hash shows changes after it was made. It says nothing about the time before.',
    'A backup or a file copy is not a forensic image. Deleted data is missing.',
    'Work on a copy. The original goes into the safe.',
    'A write blocker protects the original while you read it.',
    'Hash: did it change? Chain of custody: who had it? You need both.',
    'In dd, if is the source and of is the target. Swapping them overwrites the evidence.',
    'When an employee is suspected, HR and legal come before the technician.',
  ],
  cards: [
    ['How do you show that a file has not changed?', 'Hash it now, hash it again later, and compare.'],
    ['Which hash should you use for evidence?', 'SHA-256. MD5 and SHA-1 have known collisions.'],
    ['What does a matching hash not prove?', 'What happened before the first hash, and who made the file.'],
    ['Name three ways to protect logs from changes.', 'Copy them at once to a central system, store them on write-once storage, and give few people the right to delete.'],
    ['What does the order of volatility say?', 'Collect first what disappears first.'],
    ['Put in order: disk, memory, archive, CPU cache.', 'CPU cache, memory, disk, archive.'],
    ['What is a memory dump?', 'A copy of everything in RAM: running programs, connections, keys.'],
    ['What is a bit-level copy?', 'A copy of every sector of a disk, with deleted files and free space.'],
    ['What is a snapshot?', 'The saved state of a virtual machine or volume at one moment.'],
    ['Which image finds fileless malware?', 'A memory dump.'],
    ['Which image finds deleted files?', 'A bit-level copy.'],
    ['What does a write blocker do?', 'It lets you read a disk and blocks every change to it.'],
    ['What do if and of mean in dd?', 'if is the input, the source. of is the output, the target.'],
    ['What is the difference between /dev/sdb and /dev/sdb1?', '/dev/sdb is the whole disk. /dev/sdb1 is its first partition.'],
    ['What does dc3dd add to dd?', 'It hashes while it copies, and writes a log.'],
    ['What is a chain of custody?', 'The record of who had the evidence, when, and why, without gaps.'],
    ['Why not switch off an unlocked laptop with an encrypted disk?', 'The key in memory is lost, and the disk can\'t be read any more.'],
    ['When does HR belong in an investigation?', 'When an employee is involved.'],
    ['What does legal decide in an investigation?', 'Whether a search is allowed, what must be kept, and who must be told.'],
    ['What do gaps in the entry numbers of a log suggest?', 'Somebody deleted entries.'],
  ],
  quiz: [
    { q: 'A server is under attack and still running. Which evidence should the analyst collect first?', o: ['The backup tape of last week', 'The disk of the server', 'The memory of the server', 'The logs in the central system'], a: 2, why: 'Memory disappears first, as soon as the power is off. The disk, the logs, and the tape are still there tomorrow.' },
    { q: 'What does this output mean?', x: '$ sha256sum -c evidence.sha256\nlaptop.dd: FAILED\nphone.dd: OK', o: ['The laptop image is no longer the same', 'The laptop image contains malware', 'The laptop image is encrypted', 'The laptop image is still being copied'], a: 0, why: 'The hash of the file does not match the saved one, so the content changed. The hash can\'t say what changed, or why.' },
    { q: 'An employee deleted files before leaving. The PC has a magnetic hard disk and has been off since then. What does the investigator need to find these files?', o: ['A copy of the visible files', 'A memory dump', 'The nightly backup log', 'A bit-level copy of the disk'], a: 3, why: 'Deleted files stay in the free space until something overwrites them. Only a bit-level copy contains that space.' },
    { q: 'Before imaging a disk, a technician puts a small device between the disk and the computer. What is it for?', o: ['It makes the copy much faster', 'It keeps the original unchanged', 'It encrypts the finished copy', 'It finds malware on the disk'], a: 1, why: 'A write blocker lets data be read, but not written. Otherwise the operating system could change the disk at once.' },
    { q: 'What will this command do, if /dev/sdb is the evidence disk?', x: '# dd if=/evidence/item01.dd of=/dev/sdb', o: ['Copy the evidence disk into a file', 'Compare the disk with the image', 'Overwrite the evidence disk', 'Show the size of the disk'], a: 2, why: 'of is the target, so dd writes to the evidence disk. For a copy, if and of have to be swapped.' },
    { q: 'An attacker deleted entries from the log of a web server. How can the analyst find out which ones?', o: ['Compare it with the copy in the central log system', 'Restart the server and read the log again', 'Work out the hash of the log on the server', 'Ask the web server for its version'], a: 0, why: 'The central copy got every line at once and was out of reach. A hash alone shows that something differs, but not which entry.' },
    { q: 'Malware exists only in memory. The user calls the help desk. What should the user be told?', o: ['Restart the computer', 'Close all programs', 'Install all updates', 'Leave the computer switched on'], a: 3, why: 'A restart would delete the only trace. The next step is to cut it off from the network and take a memory dump.' },
    { q: 'What is wrong with this record?', x: '08:55  A. Osei -> B. Lind   imaging\n11:20  B. Lind -> safe      storage\n13:05  ?       -> C. Moreau analysis', o: ['Too many people touched the disk', 'Nobody knows who took it from the safe', 'The imaging took too long', 'The analysis started before the imaging was over'], a: 1, why: 'There is a gap in the chain of custody. Somebody could have changed or swapped the evidence at that point.' },
    { q: 'A manager suspects an employee and asks IT to search the employee\'s mailbox today. Who should be involved first?', o: ['The vendor of the mail system', 'The team of the employee', 'HR and legal', 'The company\'s bank'], a: 2, why: 'An employee is involved, so HR is needed. Legal says whether the search is allowed.' },
    { q: 'An attacked virtual server runs in a public cloud. Nobody can reach the physical disk. What is the fastest way to save its state?', o: ['A snapshot of its volume', 'A write blocker on the host', 'A file copy over the VPN', 'A new installation'], a: 0, why: 'The platform saves the state of the volume in minutes. It should then be copied to a locked account and hashed.' },
    { q: 'Two images of the same disk were taken on different days, with a write blocker each time. What should be true?', o: ['The hashes differ because of the date', 'Only the first image is valid', 'The images can\'t be compared', 'The hashes are the same'], a: 3, why: 'Nothing was written to the disk, so its content is the same. The date of the copy is not part of the content.' },
    { q: 'Which two answers describe what a chain of custody records?', o: ['The hash algorithm of the backup', 'Who received the evidence', 'The motive of the attacker', 'When and why it changed hands', 'The price of the device'], a: [1, 3], why: 'It shows without gaps who had the evidence, when, and for what reason. Whether the data changed is shown by the hash.' },
    { q: 'A laptop with full disk encryption is found unlocked. Why should memory be captured before it is switched off?', o: ['The disk would delete itself', 'The key for the disk is in memory', 'Memory holds all deleted files', 'The hash of the disk would change'], a: 1, why: 'Without the key, the copy of the disk can\'t be read. Deleted files are on the disk, not in memory.' },
    { q: 'What is the best reason to work on a copy of the image, and not on the original disk?', o: ['Copies are smaller', 'Copies are always encrypted', 'A mistake then does no harm', 'The original is too slow'], a: 2, why: 'If the work changes something, a new copy can be made. A changed original can never be brought back.' },
  ],
};
