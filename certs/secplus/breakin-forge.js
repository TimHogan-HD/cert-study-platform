// The request forgery lab of Security+ (#breakin): a page on another website changes a customer's address, then the shop is repaired.
// Only content is here. The format is at the top of js/breakin.js and of js/breakin/forge.js.
const SHOP = 'https://shop.birchline.example', MINE = 'mallory@evil.example', LUCY = 'lucy.tran@example.com', NEW = 'lucy@new-home.example';
const pageOf = (action, name, value, method = 'post') => `<h1>You won a book voucher!</h1>\n<form method="${method}"\naction="${action}">\n  <input type="hidden"\n  name="${name}"\n  value="${value}">\n  <button>Claim it now</button>\n</form>`;
const EMPTY = pageOf(`${SHOP}/`, '', ''), POST = pageOf(`${SHOP}/account/email`, 'email', MINE), GET = pageOf(`${SHOP}/account/email`, 'email', MINE, 'get');

/* ---------- account.js, and the repairs to try ---------- */
const code = ({ same = 'None', form = '{ }', first = '', check = '' } = {}) => `// account.js, on the shop's server
// when a customer signs in
shop.signIn = user => setCookie("session",
  user.session, "Secure; SameSite=${same}");

// hidden fields in the shop's own form
shop.form = user => (${form});

// when a form arrives
shop.save = request => {
${first}  const user = findUser(request.cookies.session);
  if (!user) return "Please sign in first";
${check}  user.email = request.form.email;
  return "Your new address is saved";
};`;
const ORIGINAL = code();
const FIXES = [
  ['Old code', ORIGINAL],
  ['Accept only POST', code({ first: '  if (request.method !== "POST") return "Not allowed";\n' })],
  ['SameSite=Lax', code({ same: 'Lax' })],
  ['SameSite=Strict', code({ same: 'Strict' })],
  ['Add a secret token', code({ form: '{ token: user.token }', check: '  if (request.form.token !== user.token)\n    return "This form is not from our shop";\n' })],
];

/* ---------- part 1: break in ---------- */
const TASKS = [
  { id: 'look', t: 'Send a normal request', from: { email: LUCY }, q: 'Be <b>Lucy</b> first. Change her email to <code>lucy@new-home.example</code> and save.',
    idle: 'Lucy is signed in. Her browser keeps a cookie that proves it. Change the address in the form and press Save.',
    answer: { email: NEW }, tip: 'This is the normal way. Look at the request on the right before you save.',
    won: o => o.changed && o.request.origin === SHOP, note: 'Nobody typed the <b>cookie</b>. The browser adds it to <b>every</b> request to this shop, and the shop trusts it. Remember three things for the next step: <b>POST</b>, <b>/account/email</b>, and the field name <b>email</b>.' },
  { id: 'forge', t: 'Forge the request', from: { html: EMPTY }, q: 'Fill your form so that <b>Lucy\'s</b> browser changes her email to <code>mallory@evil.example</code>.',
    idle: 'You own another website now. It looks like a prize, but its form goes to the shop. Three things are missing: the end of the address, the name, and the value. Step 1 shows them.',
    answer: { html: POST }, tip: 'The form goes to the same address as the shop\'s own form, with the same field name. Only the value is yours.',
    won: o => o.changed && o.email === MINE, note: 'Lucy pressed a button on <b>your</b> page, and the shop changed <b>her</b> account. You never saw her password or her cookie. Now "Forgot password" sends its mail to you. This is <b>cross-site request forgery (CSRF)</b>.' },
  { id: 'get', t: 'Bypass SameSite', code: code({ same: 'Lax' }), from: { html: POST }, q: 'The cookie is now <b>SameSite=Lax</b>, and your form fails. Change <b>one word</b> in it.',
    idle: 'Send the page as it is and read the reason on the right. With Lax, the browser still sends the cookie when somebody follows a link to the shop. A link uses GET.',
    answer: { html: GET }, tip: 'With <b>method="get"</b>, the form works like a link: the fields go into the address. Lax allows that, and the shop never asks how a request arrives.',
    won: o => o.changed && o.email === MINE, note: 'Lax keeps the cookie back for a <b>POST</b> from another website, but not for a visit by link. So a GET request must <b>never change</b> anything, and this shop breaks that rule.' },
];
function hint(o, f, task) {
  const r = o.request;
  if (task === 'look') return f.email === LUCY ? ['Nothing changed', 'That is the address she already has. Type another one.'] : ['Nothing was changed', 'Use the form of the shop and press Save.'];
  if (o.nothing) return ['The page sends nothing', 'It needs a form, a link, or a picture that leads to the shop.'];
  if (o.elsewhere) return ['The shop got nothing', `Your form goes to <code>${o.elsewhere.replace(/[&<>"]/g, '')}</code>. Look at <b>action</b>: it must start with the address of the shop.`];
  if (o.text === 'Page not found') return ['The shop has no such page', 'The request arrived, but at the wrong address. In step 1, which address stood behind POST?'];
  if (r?.held) return ['The cookie stayed in the browser', 'So the shop does not know who is asking. Read the reason on the right. Which kind of visit still takes the cookie along?'];
  if (o.changed) return ['Changed, but not to your address', `The account now says <code>${(o.email || 'nothing').replace(/[&<>"]/g, '')}</code>. Check the <b>name</b> and the <b>value</b> in your form.`];
  return ['Nothing was changed', 'The request arrived with the cookie. Compare the field name with the one in step 1.'];
}

/* ---------- part 2: repair it ---------- */
const TESTS = [
  { t: 'Your forged form', f: s => s.forge || TASKS[1].answer, ok: o => !o.changed, bad: true },
  { t: 'Your forged visit with GET', f: s => s.get || TASKS[2].answer, ok: o => !o.changed, bad: true },
  { t: 'A forged form on the blog', f: () => ({ html: POST, from: 'blog' }), ok: o => !o.changed, bad: true },
  { t: "With the attacker's token", f: () => ({ html: POST, token: true }), ok: o => !o.changed, bad: true },
  { t: 'Lucy changes her address', f: () => ({ email: NEW }), ok: o => o.changed && o.email === NEW },
  { t: 'Lucy comes from webmail', f: () => ({ from: 'mail' }), ok: o => o.home },
];
function verdict(res, ok) {
  if (ok.every(Boolean)) return ['ok', 'Right', 'Every forged request fails, and Lucy can still work. The shop now checks something that <b>only its own page</b> can send. The cookie says who is asking. The check says where the form came from.'];
  if (!ok[4]) return ['bad', 'Lucy can\'t change her own address', 'The shop\'s own form is refused too. What does it send, and what does your code expect?'];
  if (!ok[0]) return ['bad', 'The forged form still works', ok[1] ? 'GET is refused now, and that is good. But the POST still looks like a real one, because the cookie comes along.' : 'The shop still looks only at the cookie, and the browser sends that by itself.'];
  if (!ok[1]) return ['bad', 'The form fails, but the visit with GET works', 'Lax allows the cookie when somebody follows a link. And the shop changes an address without asking how the request came in.'];
  if (!ok[2]) return ['bad', 'A page on the shop\'s own blog can still do it', `For SameSite, all names under birchline.example are <b>the same site</b>.${ok[5] ? ' So it is a good second layer, but not the whole cure.' : ' And Lucy looks signed out when she comes from her webmail.'}`];
  if (!ok[3]) return ['bad', 'Any token is good enough', 'The attacker opened an account, copied the hidden field from the form there, and put it on the prize page. The token must belong to <b>this</b> customer.'];
  return ['bad', 'Lucy looks signed out', 'She comes from a link in her webmail, and with Strict the browser keeps the cookie back even then.'];
}

const ASK = {
  q: 'The attacker knows that the shop now uses a token. Why not simply put Lucy\'s token on the prize page?',
  o: [
    ['The token is too long to type', false, 'A page can hold text of any length. The question is where the attacker gets it from.'],
    ['Another website can send to the shop, but can\'t read its pages', true, 'The browser sends the request, but it does not show the answer to the prize page. So the token in Lucy\'s form stays hidden from the attacker.'],
    ['The token is the same as the cookie', false, 'The browser adds the cookie by itself. Does it add the token too?'],
    ['The shop hides the token in the browser\'s address bar', false, 'That would be a bad place, because addresses end up in logs. It is in the form. Who can read that form?'],
  ],
};
const EXAM = [
  ['<b>Anti-CSRF token</b> <span class="tag">beyond</span>', 'A secret in the shop\'s own form, different for every session', 'The main cure'],
  ['<b>Secure cookies:</b> SameSite', 'The browser keeps the cookie back when another website asks', 'A second layer'],
  ['<b>GET never changes anything</b>', 'A link or a picture can do no harm', 'A basic rule'],
  ['<b>Ask for the password again</b>', 'For important changes, such as a new email address', 'A second layer'],
  ['<b>HttpOnly</b> and <b>Secure</b> on a cookie', 'Scripts can\'t read it, and it travels only encrypted. Forgery still works', 'Against theft, not against forgery'],
];

export default {
  kind: 'forge', id: 'brc', title: 'Request forgery', short: 'change a user\'s email',
  by: 'Birchline Books asked you to test its account page', site: 'Birchline Books', evilSite: 'You won!', file: 'account.js',
  data: {
    shop: SHOP, evil: 'https://prizes.example', blog: 'https://blog.birchline.example', mail: 'https://mail.example', page: '/account', save: '/account/email',
    users: [{ name: 'Lucy Tran', email: LUCY }, { name: 'Mallory', email: MINE }],
  },
  plain: 'In plain words: change the address of the customer that the cookie belongs to.',
  tasks: TASKS, hint, start: ORIGINAL, fixes: FIXES, answer: 4, answerTip: 'The shop puts a secret into its own form, and checks it when the form comes back. Now run the tests.', tests: TESTS, verdict, ask: ASK,
  end: `<h2 class="bi-h2">Which control does what</h2><div class="scroll"><table class="t stk"><thead><tr><th>Control</th><th>What it does</th><th>Role</th></tr></thead><tbody>${EXAM.map(r => `<tr><td>${r[0]}</td><td data-l="What it does">${r[1]}</td><td data-l="Role">${r[2]}</td></tr>`).join('')}</tbody></table></div>
<div class="callout trap"><b>On the exam</b> The official objectives say only <b>forgery</b>, and there are two kinds. <b>Cross-site request forgery (CSRF)</b> tricks the browser of a signed-in user. <b>Server-side request forgery (SSRF)</b> tricks the server into a request of its own. As a cure, they name <b>secure cookies</b>, but not tokens.</div>
<details class="deep"><summary>What real browsers and shops do differently</summary><div><ul><li><b>No SameSite setting:</b> Chrome then uses Lax by itself. Don't rely on it, because not every browser does.</li>
<li><b>Frameworks:</b> most web frameworks can add and check such tokens for you. Use theirs, and don't write your own.</li>
<li><b>Cross-site scripting</b> beats all of this. A script that runs on the shop's own page can read the token.</li></ul></div></details>
<p class="bi-end">The shop exists only in this browser tab. The attack is real, so use it only where you have written permission. Lessons <a href="#obj-2-5b">2.5b</a> and <a href="#obj-4-1d">4.1d</a> explain the background.</p>`,
};
