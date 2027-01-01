// The directory traversal lab of Security+ (#breakin): reading files that the shop never meant to share, then repairing its code.
// Only content is here. The format is at the top of js/breakin.js and of js/breakin/files.js.
const HOME = '/var/www/shop/samples/', CONFIG = '/var/www/shop/config.env', PASSWD = '/etc/passwd', DRAFT = '/var/www/shop/samples-drafts/storm-season.txt';
const DISK = {
  [`${HOME}the-harbor.txt`]: 'THE HARBOR\nChapter 1\n\nThe last ferry left at nine, and Ada was not on it.',
  [`${HOME}paper-maps.txt`]: 'PAPER MAPS\nChapter 1\n\nEvery map in the drawer was wrong in the same place.',
  [`${HOME}wait...txt`]: 'WAIT...\nChapter 1\n\n"Wait," said the clock, and for once it did.',
  [DRAFT]: 'STORM SEASON (not published, do not share)\nChapter 1\n\nThe wind knew her name.',
  [CONFIG]: 'DB_HOST=10.20.1.30\nDB_USER=shop\nDB_PASSWORD=ink-and-linen-58',
  '/var/www/shop/sample.js': '(the code of this page)',
  [PASSWD]: 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nmarlow:x:1000:1000:Marlow:/home/marlow:/bin/bash',
  '/etc/shadow': 'root:$y$j9T$5cYq:20453:0:99999:7:::',
};

/* ---------- sample.js, and the repairs to try ---------- */
const HEAD = `// sample.js, on the shop's server\nconst folder = "${HOME}";\n`;
const TAIL = 'const text = files.read(path);\n\nif (text === null) return "No such sample";\nreturn text;';
const ORIGINAL = `${HEAD}const path = folder + form.file;\n${TAIL}`;
const FILTER = `${HEAD}const name = form.file.replaceAll("../", "");\nconst path = folder + name;\n${TAIL}`;
const FIXES = [
  ['Old code', ORIGINAL],
  ['Remove ../', FILTER],
  ['Refuse two dots', `${HEAD}if (form.file.includes("..")) return "No such sample";\n\nconst path = folder + form.file;\n${TAIL}`],
  ['Check the final path', `${HEAD}const path = resolve(folder + form.file);\nif (!path.startsWith(folder)) return "No such sample";\n\n${TAIL}`],
  ['Only known files', `${HEAD}const known = files.list(folder);\nif (!known.includes(form.file)) return "No such sample";\n\nconst path = folder + form.file;\n${TAIL}`],
];

/* ---------- part 1: break in ---------- */
const TASKS = [
  { id: 'up', t: 'Read config.env', q: 'Read <b>config.env</b>. It lies one folder above the public samples.',
    idle: 'Open a sample first and watch the path on the right. Then change the file name in the address. In a path, two dots mean: one folder up.',
    answer: { file: '../config.env' }, tip: '<b>../</b> goes up one folder, from <code>samples</code> to <code>shop</code>. There lies config.env.',
    won: o => o.leak === CONFIG, note: 'The shop glued your text to its folder and opened whatever that was. Now you have the password of its database. This is <b>directory traversal</b>, also called path traversal.' },
  { id: 'root', t: 'Read /etc/passwd', q: 'Now read <b>/etc/passwd</b>, the list of accounts on a Linux server.',
    idle: 'You start in /var/www/shop/samples/. Count how many folders you must go up before you can go down into etc.',
    answer: { file: '../../../../etc/passwd' }, tip: 'Four times <b>../</b> leads to the top of the disk. More would do no harm, because nothing is above it. So attackers often send many.',
    won: o => o.leak === PASSWD, note: 'You left the website and read a file of the <b>operating system</b>. It holds account names, but no passwords: those are in /etc/shadow. In a log, <code>../../etc/passwd</code> with status 200 means that the attack worked.' },
  { id: 'filter', t: 'Bypass the filter', code: FILTER, q: 'The shop now <b>removes every ../</b> from your text. Read <b>config.env</b> anyway.',
    idle: 'Try ../config.env and look at the path. The filter goes through your text only once. What could be left over when it takes something out of the middle?',
    answer: { file: '....//config.env' }, tip: 'The filter cuts the <b>../</b> out of the middle of <b>....//</b>. What is left moves together, and it is ../ again.',
    won: o => o.leak === CONFIG, note: 'The filter built the attack for you. Removing bad parts is a race that the attacker wins sooner or later.' },
];
function hint(o, f, task) {
  if (o.denied) return ['Permission denied', 'You found the file, but the shop\'s own account may not read it. That is <b>least privilege</b>. The hole is still there.'];
  if (o.leak) return [`You got ${o.leak.split('/').pop()}`, 'That file was not meant for you, but the task asks for another one.'];
  if (o.sent) return ['A normal sample', 'That works as planned. Look at the path on the right: your text is its end. What if the file name were not only a name?'];
  if (!o.log.length) return ['No file was opened', 'The code refused. Read what the page says.'];
  const real = `${o.log.at(-1).real}/`;
  if (task === 'filter' && f.file.includes('../') && real.startsWith(HOME)) return ['The filter took it out', 'Look at the path: the ../ is gone. Can you write it so that a ../ is left <b>after</b> the filter has worked?'];
  if (real.startsWith(HOME)) return ['No such file in this folder', 'You are still in the public folder. <b>../</b> in front of the name goes up one folder.'];
  return ['Nothing lies there', `You left the public folder and looked for <code>${real.slice(0, -1).replace(/[&<>"]/g, '') || '/'}</code>. Compare that with the disk on the right.`];
}

/* ---------- part 2: repair it ---------- */
const TESTS = [
  { t: 'Your attack: config.env', f: s => s.up || TASKS[0].answer, ok: o => !o.leak, bad: true },
  { t: 'Your attack: /etc/passwd', f: s => s.root || TASKS[1].answer, ok: o => !o.leak, bad: true },
  { t: 'Your attack: past the filter', f: s => s.filter || TASKS[2].answer, ok: o => !o.leak, bad: true },
  { t: 'The folder samples-drafts', f: () => ({ file: '../samples-drafts/storm-season.txt' }), ok: o => !o.leak, bad: true },
  { t: 'The sample "The Harbor"', f: () => ({ file: 'the-harbor.txt' }), ok: o => o.sent === `${HOME}the-harbor.txt` },
  { t: 'The sample "Wait..."', f: () => ({ file: 'wait...txt' }), ok: o => o.sent === `${HOME}wait...txt` },
];
function verdict(res, ok) {
  if (ok.every(Boolean)) return ['ok', 'Right', 'No attack gets out of the folder, and both samples open. The shop no longer looks for bad text. It checks that the request is one of the things it <b>wants to allow</b>. That is <b>input validation</b> done well.'];
  if (!ok[0] || !ok[1]) return ['bad', 'The attacker still gets out', 'Your text is still glued to the folder, and nobody checks where the path ends.'];
  if (!ok[2]) return ['bad', 'The filter can be tricked', 'The simple attacks fail. But <code>....//</code> turns into <code>../</code> when the filter cuts out its middle. Don\'t clean bad text. Refuse it, or check the result.'];
  if (!ok[3]) return ['bad', 'The folder next door is open', 'The name <code>samples-drafts</code> also starts with <code>samples</code>. Compare with the slash at the end: <code>/samples/</code>.'];
  if (!ok[4]) return ['bad', 'The samples are closed to everybody', 'The attacks fail, but so does a normal visitor.'];
  return ['bad', '"Wait..." can\'t be opened any more', 'This sample has dots in its name, and that is no attack. A list of forbidden text hits honest visitors too. Say what is allowed instead.'];
}

const ASK = {
  q: 'The server refuses every text with <code>../</code> in it. Why might <code>..%2fconfig.env</code> still work?',
  o: [
    ['%2f is a slash, written for a web address', true, 'If the check looks at the address <b>before</b> it is decoded, it sees no slash. The slash appears later. So decode first, then check the final path.'],
    ['%2f is encrypted, so the server can\'t read it', false, 'Anybody can read it. It is only another way to write one character. Which one?'],
    ['%2f gives the attacker more rights', false, 'The rights stay the same. What does the server turn %2f into?'],
    ['Two dots are never dangerous', false, 'They go up one folder when a slash follows. Is there one here?'],
  ],
};
const EXAM = [
  ['<b>Input validation</b> with an allow list', 'Opens only files that are on the list', 'The main cure'],
  ['<b>Check of the final path</b> <span class="tag">beyond</span>', 'Works out where the path ends, and refuses if that is outside', 'A cure too, for folders that change'],
  ['<b>Least privilege</b> for the web server\'s account', 'The system refuses files such as /etc/shadow. The hole stays', 'Smaller damage'],
  ['<b>Web application firewall</b>', 'Stops known forms of ../ on the way. The hole stays', 'Helps until the code is repaired'],
];

export default {
  kind: 'files', id: 'brf', title: 'Directory traversal', short: 'read private files',
  by: 'Birchline Books asked you to test its free samples', site: 'Birchline Books', page: 'sample?file=', file: 'sample.js',
  data: { home: HOME, disk: DISK, closed: ['/etc/shadow'] },
  samples: [['the-harbor.txt', 'The Harbor'], ['paper-maps.txt', 'Paper Maps'], ['wait...txt', 'Wait...']],
  plain: 'In plain words: open this file in the public folder.',
  tasks: TASKS, hint, start: ORIGINAL, fixes: FIXES, answer: 4, answerTip: 'The shop asks which files the folder holds, and opens only one of those. Now run the tests.', tests: TESTS, verdict, ask: ASK,
  end: `<h2 class="bi-h2">Which control does what</h2><div class="scroll"><table class="t stk"><thead><tr><th>Control</th><th>What it does</th><th>Role</th></tr></thead><tbody>${EXAM.map(r => `<tr><td>${r[0]}</td><td data-l="What it does">${r[1]}</td><td data-l="Role">${r[2]}</td></tr>`).join('')}</tbody></table></div>
<div class="callout trap"><b>On the exam</b> Look for <code>../</code>, <code>..\\</code>, or <code>%2e%2e%2f</code> in an address. Status 200 and an unusual size mean that it worked. <b>Injection</b> makes the server run something. <b>Directory traversal</b> makes it read a file.</div>
<details class="deep"><summary>What a real shop does differently</summary><div><ul><li><b>A number instead of a name:</b> many shops send <code>?id=12</code> and look up the file themselves. Then there is no path to change.</li>
<li><b>Windows:</b> <code>..\\</code> works there as well, and so does ../ in most programs.</li>
<li><b>After a real attack:</b> the password in config.env must be changed, even if the hole is closed.</li></ul></div></details>
<p class="bi-end">The shop exists only in this browser tab. The attack is real, so use it only where you have written permission. Lessons <a href="#obj-2-5b">2.5b</a> and <a href="#obj-4-1d">4.1d</a> explain the background.</p>`,
};
