// Lesson 2.5c: social engineering and credential attacks. The sign-in logs are drawn by fig-2-5a.js.
const C = { way: '#3451d1', who: '#8e4ec6', mask: '#d4890b', ok: '#0e9f8e', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const K = (name, label, c) => `<b>${name}</b><br><span class="l25-k" style="--c:${C[c]}">${label}</span>`;
const BAD = 'reason=0xC000006A', NONE = 'reason=0xC0000064';
const fail = (t, u, ip, why = BAD) => `${t} event=4625 user=${u} from=${ip} ${why}`, good = (t, u, ip) => `${t} event=4624 user=${u} from=${ip}`;
const WIN = [['user', /user=(\S+)/], ['address', /from=(\S+)/], ['event', /event=(\d+)/]];

const data = {
  start: {
    problem: '180 failed sign-ins last night, and not one account was locked. Omar says: "Then the lockout worked." Marcus is not so sure. Who is right?',
    idea: 'Attackers do not break in, they <b>sign in</b>. First they try to get a proof of identity. Then they use it. So read who tried, how often, and what worked:',
    points: ['<b>Trick a person:</b> phishing and its relatives', '<b>Guess:</b> brute force, spraying', '<b>Reuse something stolen:</b> replay', '<b>Get around the second factor:</b> MFA bypass'],
    know: ['Name eight kinds of social engineering by channel, target, and disguise', 'Recognize an attack from the pattern in a sign-in log', 'Explain why a lockout does not stop password spraying', 'Say which kind of MFA stops which trick', 'List what to do after an account was taken over'],
  },
  askTwo: {
    q: 'Theo Novak, the finance director, gets a <b>text message</b>: "Sign the attached merger papers today." It names the real lawyer of the company. The question asks for the <b>channel</b>. What fits?',
    o: [
      ['Whaling', false, 'True for the <b>target</b>: a member of the management. But what did the question ask for?'],
      ['Spear phishing', false, 'It was researched, yes. That is about the target. By which way did it arrive?'],
      ['Smishing', true, 'SMS plus phishing. Two or three names can fit one message. So read what the question stresses: the way, the target, or the disguise.'],
      ['Vishing', false, 'The V stands for voice. Did somebody call?'],
    ],
  },
  name: {
    title: 'What would CompTIA call it?', items: [
      { q: 'A sticker on the parking meter: "Scan here to pay." The page asks for card data.', o: ['Smishing', 'Quishing', 'Vishing', 'Whaling'], a: 1, why: 'The bad link is in a QR code. A phone shows the address only for a moment, and email filters never see it.' },
      { q: '10,000 people get the same email: "Dear customer, your mailbox is full."', o: ['Spear phishing', 'Whaling', 'Phishing', 'Impersonation'], a: 2, why: 'One text for everybody, without a name. Nobody was researched.' },
      { q: 'Grace gets an email about "the two open positions in the Oak Street store", with a link to a resume.', o: ['Spear phishing', 'Phishing', 'Quishing', 'Whaling'], a: 0, why: 'Somebody looked up what Grace is working on. That is the difference from ordinary phishing.' },
      { q: 'A caller says: "This is Omar from the help desk. Read me the code on your phone."', o: ['Smishing', 'Deepfake', 'Quishing', 'Vishing'], a: 3, why: 'It is a voice call. The caller also impersonates Omar, but nothing says that the voice was made by AI.' },
      { q: 'In a video call, Ada Brooks asks for an urgent transfer. Later, Ada knows nothing about a call.', o: ['Vishing', 'Whaling', 'Deepfake', 'Smishing'], a: 2, why: 'Picture and voice of a real person were made by AI. Whaling would be aimed <b>at</b> Ada, not made to look like Ada.' },
      { q: 'A person in a work vest says: "I am here for the elevator." Nobody ordered a repair.', o: ['Impersonation', 'Spear phishing', 'Vishing', 'Deepfake'], a: 0, why: 'Somebody plays a role in person. A vest and a clipboard are often enough.' },
    ],
  },
  askFake: {
    q: 'Dana sees and hears Ada Brooks in a video call. Ada asks for $48,000 today and says: "Do not tell Theo." What should Dana do?',
    o: [
      ['Look closely for mistakes in the picture', false, 'Fakes get better every month. What can Dana do that does not depend on the picture?'],
      ['Ask Ada a question about the company', false, 'Much of that can be found online. Is there a way that the attacker does not control?'],
      ['Hang up and call Ada at the number in the company directory', true, 'The attacker controls this call, but not the directory. A <b>second, known channel</b> works against every disguise. Two approvals for payments help too.'],
      ['Pay half of it, to be safe', false, 'That is still $24,000 for a stranger. Two warning signs are in the text: hurry and secrecy.'],
    ],
  },
  askSpray: {
    q: 'An account is locked after 5 wrong passwords in 30 minutes. An attacker tries <b>one</b> password on each of 60 accounts, once an hour. What happens?',
    o: [
      ['All 60 accounts are locked after five hours', false, 'The counter starts again after 30 minutes. How many failures does one account have at any moment?'],
      ['The address of the attacker is locked', false, 'A lockout counts for each <b>account</b>. Which count stays low here?'],
      ['Nothing is locked, and one weak password is enough', true, 'Each account has only one failure at a time. So count by <b>address</b>, not by account. MFA and a list of banned passwords stop it.'],
      ['The attack fails, because 60 tries are too few', false, 'It needs only one person with Winter2026! as password. Where do you see such an attack?'],
    ],
  },
  askEnum: {
    q: 'A sign-in page says "Unknown user" for some names, and "Wrong password" for others. Why is that a weakness?',
    o: [
      ['It tells an attacker which names are real', true, 'That is <b>user enumeration</b>. The attacker now guesses only for accounts that exist. Use one text for both cases, and answer equally fast.'],
      ['It shows the password in the error text', false, 'Neither text holds a password. What do the two texts tell apart?'],
      ['It locks accounts too early', false, 'Nothing is locked here. What does the attacker know after 100 tries?'],
      ['It is confusing for honest users', false, 'It even helps them. But who else reads it?'],
    ],
  },
  aitm: {
    title: 'Adversary-in-the-middle: MFA works, and the attacker is still in',
    intro: 'The fake site passes everything on to the real one. The code is right, and the attacker takes what comes <b>after</b> it: the session cookie.',
    vb: [700, 250],
    nodes: [
      { id: 'u', x: 100, y: 70, label: 'Lena', sub: 'browser' }, { id: 'p', x: 350, y: 70, label: 'Fake site', sub: 'mail-birchline.example' }, { id: 'r', x: 600, y: 70, label: 'Real site', sub: 'mail.birchline.example' }, { id: 'a', x: 350, y: 200, label: 'Attacker', sub: 'own browser' },
    ],
    edges: [['u', 'p'], ['p', 'r'], ['p', 'a'], ['a', 'r']],
    mobile: { vb: [330, 420], pos: { u: [108, 40], p: [108, 160], r: [222, 270], a: [108, 380] } },
    steps: [
      { ph: 'Password', color: '#3451d1', path: ['u', 'p', 'r'], l: 'Password', t: 'Lena follows a link in an email. The page looks right, because it <b>is</b> the real page, passed through.' },
      { ph: 'Password', color: '#3451d1', path: ['r', 'p', 'u'], l: 'Enter the code', t: 'The real site asks for the second factor. The fake site passes the question on.' },
      { ph: 'Second factor', color: '#d4890b', path: ['u', 'p', 'r'], l: 'Code 481 092', t: 'Lena types the code. It is right, and it is used within seconds.' },
      { ph: 'Second factor', color: '#c8333b', path: ['r', 'p'], l: 'Session cookie', t: 'The real site is satisfied and sends a cookie: "This browser has signed in." The fake site <b>keeps a copy</b>.', subs: { p: '!has the cookie' } },
      { ph: 'Second factor', color: '#d4890b', path: ['p', 'u'], l: 'Your mail', t: 'Lena sees the inbox and notices nothing.' },
      { ph: 'Takeover', color: '#c8333b', path: ['p', 'a'], l: 'Copy of the cookie', t: 'The attacker puts it into another browser.' },
      { ph: 'Takeover', color: '#c8333b', path: ['a', 'r'], l: 'Cookie', t: 'The real site sees a valid session. It asks for no password and no code. This is also a <b>replay</b>.' },
      { ph: 'Takeover', color: '#c8333b', path: ['r', 'a'], l: 'Lena\'s mail', t: 'The attacker reads Lena\'s mail. A new password alone does not end this session.', subs: { a: '!signed in as Lena' } },
    ],
  },
  askFido: {
    q: 'Lena gets the same link again. This time, the account uses a FIDO <b>passkey</b>. Lena is fooled again. Why does the attack fail?',
    o: [
      ['The passkey is longer than a code', false, 'Length does not matter when somebody passes it on. What does the key look at that Lena did not?'],
      ['Lena has to type a second code', false, 'There is nothing to type. That is part of the answer. What could the fake site pass on?'],
      ['The fake site can\'t copy the picture of the passkey page', false, 'It can show any picture. What does the key check?'],
      ['The key answers only the real domain, not a similar one', true, 'The browser tells the key the true address. A person can miss one wrong letter, and the key can\'t. So this MFA is called <b>phishing-resistant</b>.'],
    ],
  },
  rank: {
    title: 'Second factors, strongest first', rows: [
      ['Strongest', 'Passkey, FIDO security key, smart card', 'Phishing-resistant. The key checks the address, so there is nothing to give away.', C.ok],
      ['Good', 'Code from an app, or a prompt with number matching', 'Stops endless prompts. A fake site can still pass the code or number on.', C.way],
      ['Weak', 'Prompt with only Approve and Deny', 'A tired user approves in the end.', C.mask],
      ['Last resort', 'Code by SMS or voice call', 'Can be redirected by a SIM swap or read in the phone network.', C.bad],
    ],
    end: 'This is the order of CISA, the US cyber agency. Any MFA is better than none.',
  },
  example: {
    title: 'The customer sign-in of the shop', q: 'Last night, the shop\'s customer sign-in had 4,100 failures. No account was locked. This case is made up.',
    rows: [
      ['Count by user: 3,900 different names, almost all of them tried <b>once</b>.', 'So nobody guesses the password of one person. It is not brute force. Spraying?', 'Next: count by <b>address</b>.'],
      ['Count by address: 300 addresses, about 14 tries each.', 'Many addresses hide the attack from a simple limit. The count by address alone would look harmless.', 'Next: look at the <b>successes</b>.'],
      ['61 sign-ins worked, each at the first try.', ['One common password seldom fits so often.', 'These names came <b>with</b> their passwords', 'From a leak at another website'], 'Name it: <b>credential stuffing</b>, a relative of spraying. <span class="tag">beyond</span>'],
      ['The 61 customers use the same password in both places.', 'Failures cost nothing. The 61 successes are the damage.', 'Reset those 61, end their sessions, and offer MFA.'],
    ],
    end: 'count by user, count by address, then read the successes. The shape of the numbers gives you the name.',
  },
  cases: {
    title: 'Read the sign-in log', hint: 'Six drills, practice data', ask: 'What is going on?', scroll: true,
    names: ['Password spraying', 'Brute force', 'User enumeration', 'Replay', 'MFA bypass', 'No attack'],
    end: 'Reason 0xC000006A: the name exists, the password is wrong. Reason 0xC0000064: there is no such user.',
    cases: [
      { id: '25c-spray', t: 'Night', by: WIN, q: 'One password was enough. Name the attack, and tap the line of the account that was <b>taken over</b>.', name: 'Password spraying', want: [9],
        lines: [fail('02:10:01', 'ada.brooks', '203.0.113.50'), fail('02:10:03', 'dana.whitfield', '203.0.113.50'), fail('02:10:05', 'grace.lin', '203.0.113.50'), fail('02:10:07', 'lena.ortiz', '203.0.113.50'), fail('02:10:09', 'marcus.bell', '203.0.113.50'), fail('02:10:11', 'nora.patel', '203.0.113.50'), fail('02:10:13', 'omar.reyes', '203.0.113.50'), fail('02:10:15', 'priya.raman', '203.0.113.50'), good('02:10:16', 'svc-print', '10.20.1.21'), good('02:10:17', 'sam.keller', '203.0.113.50'), fail('02:10:19', 'theo.novak', '203.0.113.50')],
        near: { 8: 'This sign-in worked too, but it comes from FS-01, inside. A service account does this every night.' },
        not: { 'Brute force': 'Count by user. How many tries does each account get?', 'User enumeration': 'Every reason ends in 6A, so all of these names exist. The attacker knew them already.', 'No attack': 'Ten people do not mistype their password in alphabetical order at 2 in the morning.' }, tip: 'Count by user, then by address.', look: '4625 is a failure, 4624 a success. And mind the address.', note: 'One address, ten accounts, one try each. No account reached the lockout limit. Reset Sam\'s password, end the sessions, and turn on MFA and a banned password list.' },
      { id: '25c-brute', t: 'One target', by: WIN, q: 'Somebody wants one account. Name the attack, and tap the line where the system <b>stopped it</b>.', name: 'Brute force', want: [8],
        lines: [good('08:55:10', 'lena.ortiz', '10.20.5.22'), fail('09:00:01', 'theo.novak', '198.51.100.77'), fail('09:00:02', 'theo.novak', '198.51.100.77'), fail('09:00:03', 'theo.novak', '198.51.100.77'), fail('09:00:04', 'theo.novak', '198.51.100.77'), fail('09:00:05', 'theo.novak', '198.51.100.77'), fail('09:00:06', 'theo.novak', '198.51.100.77'), fail('09:00:07', 'theo.novak', '198.51.100.77'), '09:00:07 event=4740 user=theo.novak account locked out', good('09:01:30', 'dana.whitfield', '10.20.5.17'), '09:12:00 Help desk: Theo Novak can\'t sign in'],
        near: { 10: 'This is the side effect: the real Theo is locked out too. Which event did that?' },
        not: { 'Password spraying': 'Count by user. Is it one try for many, or many tries for one?', 'No attack': 'One try each second, from an outside address, is a program.' }, tip: 'Count by user. Who gets all the tries?', look: 'A lockout has its own event number: 4740.', note: 'Many passwords, one account, one per second. Here the lockout helps, but it also locks out Theo. Block the address, and see that the password is long.' },
      { id: '25c-enum', t: 'Names', by: [...WIN.slice(0, 2), ['reason', /reason=(\S+)/]], q: 'Many of these people do not work here. Name the attack, and tap a line that gave the attacker a <b>real name</b>.', name: 'User enumeration', want: [3, 8],
        lines: [fail('03:20:00', 'a.adams', '203.0.113.12', NONE), fail('03:20:00', 'ann.baker', '203.0.113.12', NONE), fail('03:20:01', 'ada.brown', '203.0.113.12', NONE), fail('03:20:01', 'ada.brooks', '203.0.113.12'), fail('03:20:02', 'ben.cole', '203.0.113.12', NONE), fail('03:20:02', 'carla.diaz', '203.0.113.12', NONE), fail('03:20:03', 'gina.lin', '203.0.113.12', NONE), fail('03:20:03', 'gary.lin', '203.0.113.12', NONE), fail('03:20:04', 'grace.lin', '203.0.113.12'), fail('03:20:04', 'hank.moore', '203.0.113.12', NONE), fail('03:20:05', 'ivy.nolan', '203.0.113.12', NONE)],
        not: { 'Password spraying': 'It looks similar, but count by reason. Most of these names do not exist. What is the attacker looking for?', 'Brute force': 'Each name is tried once. What does the attacker learn from the reason?', 'No attack': 'Eleven strange names in five seconds are a program.' }, tip: 'Count by reason. What does 0xC0000064 mean?', look: 'Look for a different reason. What does 6A say about the name?', note: 'Nine names do not exist, and two do. The next step is guessing passwords for those two. Show the same error text for both cases, and limit the number of tries.' },
      { id: '25c-token', t: 'Webmail', by: [['session', /session=(\S+)/], ['address', /ip=(\S+)/], ['browser', /browser=(\S+)/]], q: 'Log of the webmail. Lena signed in once, with MFA. Name the attack, and tap the <b>first line of the attacker</b>.', name: 'Replay', want: [4],
        lines: ['14:01:10 user=lena.ortiz ip=10.20.5.22 browser=Edge/Windows sign-in password=ok mfa=ok', '14:01:11 user=lena.ortiz ip=10.20.5.22 browser=Edge/Windows session=9f2c open inbox', '14:06:40 user=lena.ortiz ip=10.20.5.22 browser=Edge/Windows session=9f2c read message', '14:09:02 user=omar.reyes ip=10.20.5.31 browser=Edge/Windows session=b7d1 open inbox', '14:19:33 user=lena.ortiz ip=198.51.100.40 browser=Firefox/Linux session=9f2c open inbox', '14:19:58 user=lena.ortiz ip=198.51.100.40 browser=Firefox/Linux session=9f2c search "invoice"', '14:21:05 user=lena.ortiz ip=10.20.5.22 browser=Edge/Windows session=9f2c send message', '14:22:16 user=lena.ortiz ip=198.51.100.40 browser=Firefox/Linux session=9f2c new forwarding rule'],
        near: { 0: 'This is Lena: the office PC, the password, and the second factor.', 3: 'This is Omar, with another session.', 5: 'The attacker, yes. But was this the first line?', 7: 'The attacker, yes. This rule sends copies of the mail outside. But was this the first line?' },
        not: { 'MFA bypass': 'Close: the attacker did get around MFA. But the log shows <b>how</b>: something valid was used a second time.', 'Brute force': 'There is no failed sign-in. In fact, the attacker never signed in at all.', 'No attack': 'One session, two computers, two browsers. Can a session move by itself?' }, tip: 'Count by session. One of them is in two places.', look: 'A session belongs to one browser. When does it change?', note: 'The session 9f2c shows up on a second computer, without a new sign-in. The cookie was stolen. End all sessions, change the password, and delete the forwarding rule.' },
      { id: '25c-mfa', t: 'Prompts', by: [['result', /result=(\S+)/], ['address', /ip=(\S+)/]], q: 'The attacker already knows Grace\'s password. Name the attack, and tap the line that <b>let the attacker in</b>.', name: 'MFA bypass', want: [9],
        lines: ['17:40:02 user=grace.lin ip=10.20.5.44 password=ok push result=approved', '21:14:10 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:14:52 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:15:30 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:16:11 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:17:45 user=grace.lin ip=203.0.113.88 password=ok push result=no-answer', '21:19:03 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:20:27 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:21:50 user=grace.lin ip=203.0.113.88 password=ok push result=denied', '21:23:08 user=grace.lin ip=203.0.113.88 password=ok push result=approved', '21:24:19 user=grace.lin ip=203.0.113.88 added a new phone for MFA'],
        near: { 0: 'This is Grace at the office, before going home. Compare the address.', 10: 'This makes it worse: the attacker can now approve alone. But they were already in.' },
        not: { 'Brute force': 'The password was right from the first line. What was tried again and again?', Replay: 'Nothing recorded was sent again. Each prompt was new, and one was approved.', 'No attack': 'Seven refused prompts from an unknown address, and then a yes. Who gave up?' }, tip: 'The password is no longer the obstacle. What is?', look: 'Count by result. Which one is rare here?', note: 'This is <b>MFA fatigue</b>, also called push bombing. The approval is the alarm, not the refusals. End the sessions, change the password, remove the new phone, and turn on number matching.' },
      { id: '25c-none', t: 'Lockout', by: [['device', /device=(\S+)/], ['event', /event=(\d+)/], ['address', /from=(\S+)/]], q: 'Omar\'s account is locked every morning. Decide what it is, and tap the line that <b>explains it</b>.', name: 'No attack', want: [1],
        lines: ['Mon 16:20:11 event=4624 user=omar.reyes from=10.20.5.31 device=WS-HELP-01', 'Mon 16:24:00 event=4723 user=omar.reyes changed the password', 'Tue 07:55:01 event=4625 user=omar.reyes from=10.20.6.18 device=Omar-iPhone app=mail', 'Tue 07:56:01 event=4625 user=omar.reyes from=10.20.6.18 device=Omar-iPhone app=mail', 'Tue 07:57:01 event=4625 user=omar.reyes from=10.20.6.18 device=Omar-iPhone app=mail', 'Tue 07:58:01 event=4625 user=omar.reyes from=10.20.6.18 device=Omar-iPhone app=mail', 'Tue 07:59:01 event=4625 user=omar.reyes from=10.20.6.18 device=Omar-iPhone app=mail', 'Tue 07:59:01 event=4740 user=omar.reyes account locked out', 'Wed 07:54 to 07:58: the same five failures, then locked out again'],
        near: { 0: 'A normal sign-in on Monday. What happened four minutes later?', 2: 'Whose device is this, and since when does it fail?', 7: 'This is the result. Look for what changed the day before.' },
        not: { 'Brute force': 'Many failures for one account, true. But look at the device and at the inside address.', 'MFA bypass': 'No second factor shows up here. Which device is trying?', Replay: 'The phone does use something old again. But whose phone is it?' }, tip: 'Count by device. Is it a stranger?', look: 'Something changed on Monday afternoon.', note: 'The phone in Omar\'s pocket still has the old password and tries it once a minute, as soon as Omar comes in. Enter the new password on the phone. Not every lockout is an attack.' },
    ],
  },
  after: {
    id: '25c-after', title: 'Grace approved the prompt. What helps now?', q: 'It is 21:30, and the attacker is in Grace\'s account. <b>Pick the steps that throw the attacker out or keep them out.</b>', cols: ['Step'],
    rows: [
      { c: ['<em>End all sessions of the account</em>'], hit: true, why: 'The attacker holds a valid session. It keeps working until somebody ends it.' },
      { c: ['<em>Change the password, on a clean device</em>'], hit: true, why: 'The attacker knows the old one. On an infected PC, they would get the new one too.' },
      { c: ['<em>Change only the password, and leave the sessions</em>'], hit: false, why: 'Open sessions do not ask for a password again. This is the most common mistake.' },
      { c: ['<em>Look for new MFA devices and new mail rules</em>'], hit: true, why: 'Attackers add a phone and a forwarding rule, so that they can come back.' },
      { c: ['<em>Delete the strange emails at once</em>'], hit: false, why: 'They are evidence, and they show who else got them. Report them first.' },
      { c: ['<em>Turn on number matching for prompts</em>'], hit: true, why: 'The user must type a number from the sign-in screen. Somebody who did not start the sign-in does not see it.' },
      { c: ['<em>Allow fewer wrong passwords before a lockout</em>'], hit: false, why: 'The password was right each time. A lockout never saw anything wrong.' },
    ],
    ok: 'Sessions, password, back doors, and then the weakness that let it happen.',
  },
  recall: { id: '25c', items: [
    ['How do you tell password spraying from brute force in a log?', ['Count by user:', '<b>Brute force:</b> many tries for one account', '<b>Spraying:</b> one or two tries for many accounts, often from one address']],
    ['Why does a second, known channel work even against a perfect deepfake?', 'The attacker controls the call that comes in, but not the number in your directory. So the check does not depend on eyes and ears.'],
    ['Lena used MFA, and the attacker still got in through a fake site. How?', 'The site passed everything on and kept the session cookie. The cookie says that the sign-in is done, so nobody asks for MFA again.'],
    ['Why does a passkey stop this attack?', 'The key checks the real address of the site. For a similar name it gives no answer, even if the person is fooled.'],
    ['Why is a new password not enough after a takeover?', 'Open sessions stay valid, and the attacker may have added a phone or a mail rule. End the sessions and look for both.'],
  ] },
};

export default {
  id: '2-5c', minutes: 45,
  summary: 'Recognize how attackers trick people and sign in with stolen or guessed proof. You read six sign-in logs and name what happened.',
  data,
  widgets: { evidence: (el, d) => import('./fig-2-5a.js').then(m => m.evidence(el, d)) },
  sections: [
    { id: 'social', title: 'Eight ways to trick a person', covers: [0], html: `
<p class="lede">The names answer three questions: which way did it come, whom does it target, and which disguise does it use?</p>
${T(['Name', 'What it is', 'Typical clue'], [
  [K('Phishing', 'Way', 'way'), 'Email to many people', '"Dear customer"'],
  [K('Smishing', 'Way', 'way'), 'SMS or another text message', '"Your parcel is held. Pay $1.99"'],
  [K('Vishing', 'Way', 'way'), 'Voice call or voicemail', '"This is IT. Read me the code"'],
  [K('Quishing', 'Way', 'way'), 'QR code', '"Scan to renew your MFA"'],
  [K('Spear phishing', 'Target', 'who'), 'A chosen person or team, after research', 'Your name, your project'],
  [K('Whaling', 'Target', 'who'), 'A member of the management, the "big fish"', 'Legal papers, tax, a large payment'],
  [K('Impersonation', 'Disguise', 'mask'), 'Somebody plays a certain person or role, on any channel', 'A uniform, a badge, a known name'],
  [K('Deepfake', 'Disguise', 'mask'), 'AI makes the voice, picture, or video of a real person', 'A video call with "the boss", and an urgent transfer'],
])}
<div data-w="ask" data-d="askTwo"></div>
<div data-w="pick" data-d="name"></div>
<div class="callout trap"><b>Exam trap</b> Whaling <b>targets</b> a manager. In business email compromise, the attacker often <b>pretends to be</b> one, to reach accounting.</div>` },
    { id: 'signs', title: 'Why it works, and what gives it away', covers: [0], html: `
<p class="lede">These attacks do not beat the technology. They make a person skip a rule.</p>
${T(['Lever', 'Sounds like'], [
  ['<b>Authority</b>', '"This comes from the owner"'],
  ['<b>Urgency</b> and <b>scarcity</b>', '"Only today", "the last place"'],
  ['<b>Fear</b>', '"Your account will be closed"'],
  ['<b>Familiarity</b> and <b>trust</b>', '"We met at the book fair"'],
  ['<b>Consensus</b>', '"Everybody in your team has done it"'],
])}
<h3>Look at the sender</h3>
<p>The real domain is <code>birchline.example</code>. Two emails name Ada Brooks as the sender:</p>
<pre class="code">1  ada.brooks@birchline.example
   spf=<b class="bad">fail</b>  dkim=none  dmarc=<b class="bad">fail</b>

2  ada.brooks@birchline-books.example
   spf=<b class="ok">pass</b>  dkim=pass  dmarc=pass</pre>
<ul><li><b>Email 1</b> uses the right name, but came from a server that may not send for it.</li>
<li><b>Email 2</b> passes every check, because the attacker <b>owns</b> that similar domain. A pass proves the domain, not honesty.</li>
<li><b>Other signs:</b> the link goes somewhere else than its text says, or somebody wants secrecy or a skipped step.</li></ul>
<div data-w="ask" data-d="askFake"></div>
<div class="callout note"><b>The help desk is a target too</b> "I am the new manager. I lost my phone. Reset my MFA." Check the identity in the same way for everybody, whatever their rank.</div>` },
    { id: 'cred', title: 'Guess it, or reuse it', covers: [1], html: `
<p class="lede">All of these end in a sign-in log. The difference is in the numbers.</p>
${T(['', 'Brute force', 'Password spraying', 'User enumeration'], [
  ['<b>Goal</b>', 'The password of one account', 'Any account with a common password', 'Which names exist'],
  ['<b>Pattern</b>', '<b>Many</b> passwords, <b>one</b> account', '<b>One</b> password, <b>many</b> accounts, slowly', 'Many names, most of them unknown'],
  ['<b>Does a lockout help?</b>', 'Yes', 'No, it stays below the limit', 'No'],
  ['<b>Stops it</b>', 'Long passwords, MFA, slow hashes', 'MFA, banned password list, smart lockout', 'The same error text for all'],
])}
<div data-w="ask" data-d="askSpray"></div>
<h3>Replay: no guessing at all</h3>
<p>The attacker captured something valid, such as a hash, a ticket, or a session token, and uses it <b>again</b>. There is no failed sign-in.</p>
<ul><li><b>Trace:</b> the same token from two addresses.</li>
<li><b>Stops it:</b> tokens that live briefly or belong to one device.</li></ul>
<div data-w="ask" data-d="askEnum"></div>
<details class="deep"><summary>Other words for guessing <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>Online:</b> against the sign-in page. Slow, and you see it.</li>
<li><b>Offline:</b> against stolen hashes, on the attacker's own computer. Fast, and you see nothing. Salted, slow hashes help.</li>
<li><b>Dictionary attack:</b> tries a list of words. <b>Rainbow table:</b> a list worked out in advance, useless against salted hashes.</li>
<li><b>Credential stuffing:</b> tries names and passwords that leaked from another website.</li></ul></div></details>` },
    { id: 'mfa', title: 'Around the second factor', covers: [1], html: `
<p class="lede">MFA stops most stolen passwords. So attackers go for the person, the phone, or the session after the sign-in.</p>
<div data-w="pflow" data-d="aitm"></div>
<div data-w="ask" data-d="askFido"></div>
<h3>All the ways around</h3>
${T(['MFA bypass', 'How', 'Stops it'], [
  ['<b>MFA fatigue</b>, push bombing', 'Endless prompts until somebody approves', 'Number matching, a limit on prompts'],
  ['<b>Phishing for the code</b>', 'A fake page or a caller asks for it', 'Passkey or security key'],
  ['<b>Adversary-in-the-middle</b>', 'A fake site passes the sign-in on and keeps the cookie', 'Passkey, or access only from company devices'],
  ['<b>Token theft</b>', 'Malware takes the cookie from the browser', 'EDR, tokens bound to a device'],
  ['<b>SIM swap</b>', 'The phone company moves the number to the attacker', 'No codes by SMS, a PIN at the carrier'],
  ['<b>SS7 abuse</b>', 'A weakness between phone companies lets others read SMS', 'No codes by SMS'],
  ['<b>Device code phishing</b>', 'The victim types the attacker\'s code on the <b>real</b> sign-in page', 'Turn this kind of sign-in off'],
  ['<b>Help desk reset</b>', 'Support is talked into adding a new phone', 'A strict identity check'],
  ['<b>Legacy protocol</b>', 'An old way to sign in that never asks for MFA', 'Block old protocols'],
])}
<div data-w="steps" data-d="rank"></div>
<div class="callout trap"><b>Exam trap</b> Number matching stops MFA fatigue, but not a fake site in the middle. That site simply shows the right number.</div>` },
    { id: 'drills', title: 'Six sign-in logs', covers: [1], html: `
<p class="lede">First see how counting leads to a name. Then read six logs yourself.</p>
<div data-w="worked" data-d="example"></div>
${T(['In the log', 'Meaning'], [
  ['<code>4624</code>, <code>4625</code>', 'Sign-in worked, sign-in failed'],
  ['<code>4740</code>', 'Account locked out'],
  ['<code>0xC000006A</code>', 'The name is right, the password is wrong'],
  ['<code>0xC0000064</code>', 'This user name does not exist'],
])}
<div data-w="evidence" data-d="cases"></div>` },
    { id: 'after', title: 'After a takeover', covers: [0, 1], html: `
<p class="lede">An attacker who is in wants to stay in. So close every door, not only the first one.</p>
<div data-w="triage" data-d="after"></div>
<div class="callout note"><b>If you typed a password on a fake page</b> Report it at once. Do not delete the message, because others got it too.</div>` },
  ],
  traps: [
    'Many passwords for one account is brute force. One password for many accounts is spraying.',
    'A lockout does not stop spraying. Each account stays below the limit.',
    'Whaling is aimed at a manager. Pretending to be a manager is impersonation.',
    'A message can pass SPF, DKIM, and DMARC and still be phishing, from a similar domain.',
    'Number matching stops MFA fatigue. Only a passkey or security key stops a fake site.',
    'The alarm in MFA fatigue is the approval after many refusals.',
    'A new password does not end an open session.',
    'A replay shows no failed sign-in, because what is used is valid.',
  ],
  cards: [
    ['What is smishing?', 'Phishing by SMS or another text message.'],
    ['What is vishing?', 'Phishing by voice call or voicemail.'],
    ['What is quishing?', 'Phishing with a QR code.'],
    ['Phishing or spear phishing: what is the difference?', 'Phishing goes to many. Spear phishing targets a chosen person after research.'],
    ['What is whaling?', 'Phishing aimed at a member of the management.'],
    ['What is impersonation?', 'Somebody plays a certain person or role, on any channel or in person.'],
    ['What is a deepfake?', 'Voice, picture, or video of a real person, made by AI.'],
    ['What is the best defense against a deepfake call?', 'Hang up and call back at a number you already know.'],
    ['Name five levers of social engineering.', 'Authority, urgency, scarcity, fear, and familiarity. Trust and consensus also count.'],
    ['What is password spraying?', 'One common password, tried on many accounts.'],
    ['What is brute force?', 'Many passwords, tried on one account.'],
    ['Why does a lockout not stop spraying?', 'Each account has only one or two failures.'],
    ['What is user enumeration?', 'Finding out which user names exist, for example from different error texts.'],
    ['How do you prevent user enumeration?', 'Show the same error text for a wrong name and a wrong password.'],
    ['What is a replay in a credential attack?', 'A captured hash, ticket, or token is used again.'],
    ['What is MFA fatigue?', 'Endless prompts until the user approves one. Also called push bombing.'],
    ['What stops MFA fatigue?', 'Number matching and a limit on prompts.'],
    ['What does an adversary-in-the-middle site steal?', 'The session cookie, after the real sign-in with MFA.'],
    ['Which MFA is phishing-resistant?', 'Passkeys, FIDO security keys, and smart cards.'],
    ['What is a SIM swap?', 'The phone company is tricked into moving a number to the SIM card of the attacker.'],
    ['Which second factor is the last resort?', 'A code by SMS or voice call.'],
    ['What does reason 0xC0000064 mean in event 4625?', 'The user name does not exist.'],
    ['What does reason 0xC000006A mean in event 4625?', 'The user name is right, and the password is wrong.'],
    ['What do you do besides a new password after a takeover?', 'End all sessions, and look for new MFA devices and mail rules.'],
  ],
  quiz: [
    { q: 'What does this log show?', x: '03:10:01 FAIL amy    203.0.113.9\n03:10:03 FAIL bruno  203.0.113.9\n03:10:05 FAIL chen   203.0.113.9\n03:10:07 OK   daria  203.0.113.9', o: ['A brute force attack that locked one account', 'Password spraying that found an account', 'A user who changed the password', 'A replay of a stolen token'], a: 1, why: 'One address tries many accounts, one time each. Brute force would show many failures for one name.' },
    { q: 'The finance director gets a researched email about a fake lawsuit, with a link to "court papers". What describes it best?', o: ['Quishing', 'Smishing', 'Vishing', 'Whaling'], a: 3, why: 'The target is a member of the management. The other three describe a way: QR code, text message, and voice.' },
    { q: 'An account is locked after five failures. A log shows 300 accounts with two failures each within one hour. Why did nothing lock?', o: ['Each account stayed below the limit', 'The lockout works only for administrators', 'The attacker used the right passwords', 'The attack came from inside the office'], a: 0, why: 'This is password spraying. The lockout counts for each account, and two is less than five.' },
    { q: 'A user is asked to approve a sign-in 15 times in ten minutes and finally approves. Which setting would have helped most?', o: ['A longer password', 'A shorter lockout time', 'Number matching for prompts', 'A second email address'], a: 2, why: 'With number matching, the user needs a number from the sign-in screen. The attacker\'s screen is out of sight. The password was already known.' },
    { q: 'A user signs in with a code from an app on a fake site. Minutes later, the attacker reads the user\'s mail without a new sign-in. What was stolen?', o: ['The private key of the server', 'The session cookie', 'The seed of the app', 'The SIM card'], a: 1, why: 'The fake site passed the sign-in on and kept the cookie that proves it. A code works only once, but a cookie works until it ends.' },
    { q: 'Which second factor would have stopped that attack?', o: ['A FIDO security key', 'A code by SMS', 'A code by voice call', 'A prompt with number matching'], a: 0, why: 'The security key answers only the real domain. Codes and numbers can be passed on by the fake site.' },
    { q: 'What is the attacker learning here?', x: 'user=jsmith   -> "Unknown user"\nuser=jsmyth   -> "Unknown user"\nuser=j.smith  -> "Wrong password"', o: ['The password of j.smith', 'The version of the server', 'The length of the passwords', 'Which user names exist'], a: 3, why: 'Different error texts reveal real accounts. This is user enumeration. The same text for all cases prevents it.' },
    { q: 'An employee gets a call that sounds exactly like the owner and asks for an urgent transfer. What is the best response?', o: ['Listen for mistakes in the voice of the caller', 'Ask for the same request by text message', 'Call the number in the company directory', 'Make the transfer and report it afterwards'], a: 2, why: 'A known second channel is out of the attacker\'s control. A text message could come from the same attacker.' },
    { q: 'What happened to this account?', x: '10:02 session=7be1 ip=10.0.8.4   Edge\n10:40 session=7be1 ip=10.0.8.4   Edge\n10:44 session=7be1 ip=192.0.2.99 Firefox\n(no sign-in after 10:02)', o: ['Brute force from an outside address', 'A stolen token was replayed', 'The user forgot the password', 'User enumeration by a program'], a: 1, why: 'The same session shows up at another address in another browser, without a new sign-in. So the token was copied.' },
    { q: 'An attacker convinces a phone company to move an employee\'s number to a new card. Which second factor does this defeat?', o: ['A passkey on the laptop', 'A smart card', 'A FIDO security key', 'A code by SMS'], a: 3, why: 'After a SIM swap, text messages arrive at the attacker. The other three do not depend on the phone number.' },
    { q: 'A poster in the break room says "Scan to register for the new MFA". The page behind it steals passwords. Which attack is this?', o: ['Quishing', 'Whaling', 'Vishing', 'Password spraying'], a: 0, why: 'The bad link is hidden in a QR code. No call is made, and nobody in particular is targeted.' },
    { q: 'A help desk gets a call: "I am the new operations manager. I lost my phone. Please add my new one for MFA." What is the best action?', o: ['Add the phone, because a manager is waiting', 'Ask for the current password', 'Follow the normal identity check', 'Turn MFA off for one day'], a: 2, why: 'A reset by the help desk is a known way around MFA. The check applies to everybody, whatever the rank.' },
    { q: 'After an account was taken over, the password was changed. The attacker still reads the mail. Which two steps were missed?', o: ['A longer lockout time', 'Ending all open sessions', 'A new user name', 'A search for forwarding rules', 'A new keyboard'], a: [1, 3], why: 'Open sessions stay valid after a password change, and a forwarding rule sends mail out without any sign-in.' },
    { q: 'An email from billing@parcels-us.example passes SPF, DKIM, and DMARC. The real supplier uses parcels.example. What is true?', o: ['The checks prove that the supplier sent it', 'The mail server is configured wrongly', 'The message was changed on the way', 'The sender controls the similar domain'], a: 3, why: 'The checks confirm that the message really comes from that domain. The domain belongs to somebody else, so it can still be phishing.' },
    { q: 'Which finding fits a brute force attack best?', o: ['400 failures for one account in an hour', 'One failure for each of 400 accounts in an hour', 'One success from a known office PC', '400 unknown user names'], a: 0, why: 'Brute force tries many passwords on one account. One failure each is spraying, and unknown names point to enumeration.' },
    { q: 'Every Monday, a user is locked out a few minutes after arriving. The failures come from the user\'s own phone. What should the technician do?', o: ['Block all outside addresses', 'Update the saved password on the phone', 'Report a password spraying attack', 'Rebuild the user\'s PC'], a: 1, why: 'The phone tries an old password as soon as it is on the office network. The source is known and inside.' },
  ],
};
