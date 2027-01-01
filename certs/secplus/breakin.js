// The break-in lab of Security+ (#breakin): SQL injection against the login of a made-up shop, then repairing its code.
// Only content is here. js/breakin.js draws and runs it, and the format is at the top of that file.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PEOPLE = [
  { name: 'Shop Admin', email: 'admin@birchline.example', pw: 'f7-Quill-Harbor-22', role: 'administrator' },
  { name: 'Lucy Tran', email: 'lucy.tran@example.com', pw: 'paperback-91', role: 'customer' },
  { name: 'Ben Achterberg', email: 'ben.a@example.com', pw: 'north-window-4', role: 'customer' },
  { name: "Liam O'Brien", email: "liam.o'brien@example.com", pw: 'tide-and-salt-8', role: 'customer' },
  { name: 'Grace Mbeki', email: 'grace.m@example.com', pw: 'green-lamp-63', role: 'customer' },
];
const LUCY = PEOPLE[1], LIAM = PEOPLE[3];

/* ---------- login.js, and the repairs to try ---------- */
const HEAD = "// login.js, on the shop's server\nconst email = form.email;\nconst pw = hash(form.password);\n";
const GLUED = `const sql =
  "SELECT name, role FROM customers" +
  " WHERE email = '" + email + "'" +
  " AND pw_hash = '" + pw + "'";`;
const TAIL = 'if (user) return signIn(user);\nreturn "Wrong email or password";';
const ORIGINAL = `${HEAD}\n${GLUED}\nconst user = db.get(sql);\n\n${TAIL}`;
const FIXES = [
  ['Old code', ORIGINAL],
  ['Remove quotes', ORIGINAL.replace('form.email;', 'form.email.replaceAll("\'", "");')],
  ['Hide the error', `${HEAD}\n${GLUED}\nlet user;\ntry { user = db.get(sql); }\ncatch { return "Something went wrong"; }\n\n${TAIL}`],
  ['Use parameters', `${HEAD}\nconst sql =\n  "SELECT name, role FROM customers" +\n  " WHERE email = ? AND pw_hash = ?";\nconst user = db.get(sql, [email, pw]);\n\n${TAIL}`],
];

/* ---------- part 1: break in ---------- */
const TASKS = [
  { id: 'probe', t: 'Find the hole', q: 'Find <b>one character</b> that makes the database complain when you type it as the email.',
    idle: 'Type in the email field and press Sign in. The password can be anything.',
    answer: ["'"], tip: 'A single quote. In SQL, quotes mark where a text starts and ends.',
    won: o => !!o.dbError, note: 'Your quote ended the text too early, and one quote is left over. The shop puts your input <b>into the command</b>. The error on the page tells an attacker so.' },
  { id: 'in', t: 'Get in', q: 'Sign in <b>without an account</b>. Make the condition true for everybody.',
    idle: 'You need three parts: end the text, add something that is always true, and make the rest of the line disappear.',
    answer: ["' OR 1=1 --"], tip: '<b>\'</b> ends the text. <b>OR 1=1</b> is always true. <b>--</b> starts a comment, so the password check after it is ignored.',
    won: (o, f) => o.user && !PEOPLE.some(p => p.email === f.email && p.pw === f.password),
    note: o => `${o.log.at(-1).rows.length > 1 ? `The condition was true for ${o.log.at(-1).rows.length} rows, and the shop took the first one. ` : ''}You are in as <b>${esc(o.user.name)}</b>, and nobody asked for a password. This is an <b>authentication bypass</b> by SQL injection.` },
  { id: 'one', t: 'Become Lucy', q: 'Now sign in as <b>Lucy Tran</b>. You know her email, <code>lucy.tran@example.com</code>, but not her password.',
    idle: 'Her email finds her row. What still stands in your way comes after it in the query.',
    answer: [`${LUCY.email}' --`], tip: 'Her email stays a normal text. The <b>\'</b> closes it, and <b>--</b> turns the password check into a comment.',
    won: (o, f) => o.user?.name === LUCY.name && f.password !== LUCY.pw,
    note: 'One row fits, and it is Lucy\'s. The password check is still in the code, but the database <b>never saw it</b>.' },
];
// What to think about after a try that did not solve the task.
function hint(o, f) {
  const q = o.log.at(-1);
  if (o.user) return [`Signed in as ${o.user.name}`, 'That works, but it is not what the task asks for. Read it again.'];
  if (q?.error) return ['The database complains', 'So your text did become part of the command, but the command makes no sense yet. Everything after your quote must be valid, up to the end of the line.'];
  if (!f.email.includes("'")) return ['Wrong email or password', 'Your text stayed between the quotes. Which character would end it early?'];
  if (/;/.test(f.email)) return ['Only the first command ran', 'This shop sends one command at a time. Change the condition of this one.'];
  if (/--/.test(q?.sql || '')) return ['The command is valid, but nobody fits', 'The password check is gone. Now the condition must be true for somebody.'];
  return ['Nobody fits', 'The password check at the end of the query still counts. How do you make the database ignore it?'];
}

/* ---------- part 2: repair it ---------- */
const TESTS = [
  { t: 'Your attack: no account', f: s => ({ email: s.in || TASKS[1].answer[0], password: 'x' }), ok: o => !o.user, bad: true },
  { t: 'Your attack: as Lucy', f: s => ({ email: s.one || TASKS[2].answer[0], password: 'x' }), ok: o => !o.user, bad: true },
  { t: 'A single quote', f: () => ({ email: "'", password: 'x' }), ok: o => !o.user && !o.dbError, bad: true },
  { t: 'Lucy, wrong password', f: () => ({ email: LUCY.email, password: 'x' }), ok: o => !o.user, bad: true },
  { t: 'Lucy, right password', f: () => ({ email: LUCY.email, password: LUCY.pw }), ok: o => o.user?.name === LUCY.name },
  { t: "O'Brien, right password", f: () => ({ email: LIAM.email, password: LIAM.pw }), ok: o => o.user?.name === LIAM.name },
];
// res: what happened in each test
function verdict(res, ok) {
  const all = ok.every(Boolean);
  if (all && !res[5].log.length) return ['tip', 'The tests pass, but nobody asked the database', 'A list of customers in the code is out of date tomorrow. Keep the query, and repair it.'];
  const glued = res.some(o => o.log.some(q => q.glued));
  if (all && !glued) return ['ok', 'Right', 'The attacks are turned away, and both customers get in. The command and the input now travel <b>separately</b>, so a value can\'t change the command. This is a <b>parameterized query</b>, the main cure for SQL injection.'];
  if (all) return ['tip', 'All tests pass, but one slip opens it again', 'The input is still glued into the command. You would have to clean every field on every page, and never forget one. Can the input stay <b>out of</b> the command?'];
  if (!ok[0] || !ok[1]) return ['bad', 'The attacker still gets in', ok[2] ? 'The error message is gone, so the attacker learns less. But the hole is as open as before.' : 'The input is still part of the command. Look at the line that builds the query.'];
  if (!ok[3]) return ['bad', 'Any password opens the door', 'The attacks fail, but Lucy gets in with a wrong password. The password must still be compared.'];
  if (!ok[4]) return ['bad', 'The shop is closed to everybody', 'The attacks fail, but Lucy can\'t sign in with the right password.'];
  if (!ok[5]) return ['bad', "Liam O'Brien can't sign in any more", 'His name has a quote in it, and that is not an attack. So forbidding characters hurts real customers. And a field for numbers needs no quote to be attacked.'];
  return ['bad', 'The page still shows a database error', 'Somebody who sees this knows that the input reaches the command.'];
}

const ASK = {
  q: 'With a parameter, the attacker still sends <code>\' OR 1=1 --</code>. Why does nothing happen?',
  o: [
    ['The database deletes the quote', false, 'Nothing is deleted. Liam O\'Brien keeps his quote too. What does the database already know when the text arrives?'],
    ['The command is already fixed, so the text is only compared', true, 'The database has read the command with a <b>?</b> in it. It then looks for a customer whose email is exactly this text, and there is none.'],
    ['The text is encrypted on the way', false, 'The database reads it in the clear. What matters is when it arrives, and as what.'],
    ['The firewall knows this attack', false, 'There is no firewall in this shop. What changed in the code?'],
  ],
};
const EXAM = [
  ['<b>Parameterized query</b>, also called prepared statement <span class="tag">beyond</span>', 'Closes the hole', 'The main cure'],
  ['<b>Input validation</b> on the server', 'Refuses input of the wrong form', 'A second layer'],
  ['<b>Web application firewall</b>', 'Stops known attacks on the way. The hole stays', 'Helps until the code is repaired'],
  ['<b>General error messages</b>', 'Tell the attacker less. The hole stays', 'A good habit, no cure'],
  ['<b>Least privilege</b> for the shop\'s database account', 'Limits what an attack can reach', 'Smaller damage'],
];


export default {
  id: 'brk', title: 'Break-in lab', lead: 'Break into a made-up shop, then repair its code and watch the same attack fail. The shop and its database exist only in this browser tab.',
  by: 'Birchline Books asked you to test its login', site: 'Birchline Books', url: 'https://shop.birchline.example/login', file: 'login.js',
  db: {
    create: 'CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, email TEXT, pw_hash TEXT, role TEXT)',
    insert: 'INSERT INTO customers (name, email, pw_hash, role) VALUES (?, ?, ?, ?)',
    rows: PEOPLE.map(p => [p.name, p.email, { hash: p.pw }, p.role]),
  },
  plain: 'In plain words: find the customer with this email and this password. The password is stored scrambled, as pw_hash.',
  inside: u => (u.role === 'administrator' ? 'You can see all customers, change prices, and pay out refunds.' : 'You can see past orders, the home address, and the saved card.'),
  tasks: TASKS, hint, start: ORIGINAL, fixes: FIXES, answer: 3, answerTip: 'Each <b>?</b> keeps a place free. The values follow separately, in the square brackets. Now run the tests.', tests: TESTS, verdict, ask: ASK,
  end: `<h2 class="bi-h2">Which control does what</h2><div class="scroll"><table class="t stk"><thead><tr><th>Control</th><th>What it does</th><th>Role</th></tr></thead><tbody>${EXAM.map(r => `<tr><td>${r[0]}</td><td data-l="What it does">${r[1]}</td><td data-l="Role">${r[2]}</td></tr>`).join('')}</tbody></table></div>
<div class="callout trap"><b>On the exam</b> The official objectives name <b>input validation</b>, web application firewalls, and least privilege, but not parameterized queries. So if no answer offers a parameterized query, look for input validation.</div>
<details class="deep"><summary>What a real shop does differently</summary><div><ul><li><b>Passwords:</b> this lab shows a short, plain hash so that it fits on the screen. A real shop uses a slow hash with a salt, such as Argon2id.</li>
<li><b>Comments:</b> in MySQL, <code>--</code> needs a space after it. Other databases, like the one here, don't ask for it.</li>
<li><b>Names of tables and columns</b> can't be parameters. If a visitor may choose one, the program picks it from a fixed list.</li></ul></div></details>
<p class="bi-end">The attack is real, so use it only where you have written permission. Lessons <a href="#obj-2-5b">2.5b</a> and <a href="#obj-4-1d">4.1d</a> explain the background.</p>`,
};
