// Lesson 5.6: security awareness. The test results and the training planner are in fig-5-6.js.
const C = { bad: '#c8333b', ok: '#0e9f8e', plan: '#5b6475', act: '#3451d1', see: '#8e4ec6' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const own = name => (el, d) => import('./fig-5-6.js').then(m => m[name](el, d));
const TYPE = ['type', 'Type of training', '', [['init', 'Initial'], ['on', 'Ongoing'], ['tar', 'Targeted'], ['cor', 'Corrective']]];
const WAY = ['way', 'Delivery', '', [['lms', 'LMS course'], ['self', 'Self-service portal'], ['one', 'One-to-one'], ['many', 'One-to-many']]];

const data = {
  start: {
    problem: 'Everybody at Birchline finished the yearly security course. On December 8, Dana still opened a false invoice. An hour later, Dana told IT only that the laptop was slow. What went wrong with the training?',
    idea: 'A finished course is not the goal. A changed <b>habit</b> is. So measure what people <b>do</b>, above all how quickly they <b>report</b>.',
    points: ['<b>Who needs what?</b> Choose the type of training', '<b>How does it reach them?</b> Choose the delivery', '<b>Did it work?</b> Measure behavior, not attendance'],
    know: ['Choose between initial, ongoing, targeted, and corrective training', 'Pick a delivery for one person or for four hundred', 'Work out the rates of a phishing test, and say what they mean', 'Write a report that a manager can use', 'Recognize business email compromise, and stop it with a phone call'],
  },
  askTar: {
    q: 'Attackers send false invoices to finance teams everywhere. Nobody in Birchline\'s finance team has made a mistake with one <b>so far</b>. Which training fits, and why?',
    o: [
      ['None, because nothing has happened', false, 'Training after the loss is late. What do you know already about the risk of this team?'],
      ['Corrective, because finance is a risk', false, 'Corrective training needs something to correct. Did anybody do something wrong?'],
      ['Targeted, because the role itself has a special risk', true, 'The team pays invoices, so it gets the false ones. Targeted training follows the <b>role</b>, and comes before the mistake.'],
      ['Initial, because the topic is new', false, 'Initial is about new <b>people</b>, not new topics. Who works in this team?'],
    ],
  },
  askBlame: {
    q: 'A manager suggests: "Whoever fails a phishing test must explain it in front of the whole team." What will most likely happen?',
    o: [
      ['People hide the next mistake', true, 'Then nobody reports the real attack either, and IT loses hours. Corrective training is help, not a punishment, and it stays private.'],
      ['Nobody makes a mistake any more', false, 'A good fake fools almost everybody on a bad day. What do people do who fear trouble?'],
      ['The report rate rises', false, 'To report, you must admit that you saw it, or even that you fell for it. Does fear make this easier?'],
      ['The false emails get easier to spot', false, 'The attacker does not care about the meeting. Who changes their behavior, and how?'],
    ],
  },
  example: {
    title: 'Evaluate a phishing test', q: 'A hotel sends a harmless false email to 200 employees. 190 arrive. This case is made up.',
    rows: [
      ['19 people followed the link.', ['19 of what? Ten emails never arrived.', 'Nobody can fall for an email that is not there', '19 of <b>190</b>, not of 200'], '<b>Click rate: 10%.</b>'],
      ['8 of them typed their password.', 'This is the real damage. In an attack, eight accounts would be lost.', '8 of 190 is about <b>4%</b>.'],
      ['38 people reported the email. The first one did so after 4 minutes.', 'One early report is enough: IT can delete the email from all other mailboxes.', '<b>Report rate: 20%.</b> The four minutes are the best number here.'],
      ['Last year: 5% followed the link, and 6% reported.', ['Is the hotel worse now?', 'Last year\'s email was full of spelling mistakes, so it was easier to spot'], 'Do not compare the click rates. Compare only tests of <b>equal difficulty</b>.'],
    ],
    end: 'divide by what <b>arrived</b>, look at the reports first, and compare only like with like.',
  },
  askLow: {
    q: 'In a new test, the click rate falls from 12% to 5%. The report rate falls, too, from 20% to 3%. What should you think?',
    o: [
      ['The training works, because fewer people fall for it', false, 'That would be good news. But what does the second number say about all the others?'],
      ['The test email was too hard', false, 'Then more people would have followed the link, not fewer.'],
      ['The numbers contradict each other, so the test is broken', false, 'They fit together well. What if most people just deleted the email?'],
      ['People ignore the email, or are afraid to report. Fix the reporting first', true, 'If 95 of 100 notice nothing and say nothing, IT learns nothing. Make it easy: one button, and a thank-you.'],
    ],
  },
  askDone: {
    q: 'The LMS says: "98% finished the course." What does this number prove?',
    o: [
      ['98% can now spot a phishing email', false, 'The LMS records who reached the last page. Did it see anybody handle an email?'],
      ['98% took part. It says nothing about their behavior', true, 'An auditor needs this proof, so the number is useful. For the effect, you need a test, reports, or real incidents.'],
      ['The course was good', false, 'People also finish bad courses when they must. What would show that something has changed?'],
      ['Nothing at all', false, 'It has one use. Who might ask whether everybody was trained?'],
    ],
  },
  bars: {
    title: 'Birchline\'s phishing test, January 2027', names: ['Followed the link', 'Reported the email'], colors: [C.bad, C.ok],
    rows: [['Finance', 8, 4, 1], ['Sales', 14, 2, 5], ['Warehouse', 12, 1, 0], ['Stores', 20, 2, 4], ['IT and help desk', 6, 0, 5]],
    end: '64 emails were sent, and 60 arrived. The email was a false invoice, as hard to spot as the one in June. All numbers are made up.',
  },
  plan: {
    title: 'From numbers to training', end: 'First the number, then the reason behind it, then the training.',
    tasks: [
      { id: 'rates', t: 'Rates', q: 'Add up all teams. <b>What are the click rate and the report rate of the whole company?</b> In June, they were 24% and 10%.',
        nums: [
          ['cr', 'Click rate', 'Followed the link, as a share of arrived emails', 15, { 14: 'You divided by the 64 emails that were sent. Four never arrived.', 9: 'That is the number of people. Divide it by the emails that arrived.', 25: 'That is the other rate. How many followed the link?' }, 'Add up the red bars: 4, 2, 1, 2, and 0. Divide by 60, times 100.'],
          ['rr', 'Report rate', 'Reported the email, as a share of arrived emails', 25, { 23: 'You divided by the 64 emails that were sent. Four never arrived.', 15: 'That is the number of people. Divide it by the emails that arrived.' }, 'Add up the green bars: 1, 5, 0, 4, and 5. Divide by 60, times 100.'],
        ],
        rows: [['trend', 'Compared with June', '', [['better', 'Both are better'], ['worse', 'Both are worse'], ['no', 'Can\'t be compared']]]],
        want: { trend: 'better' }, why: { trend: { worse: 'For which of the two is a high number good?', no: 'Look under the bars. How hard was the email, compared with June?' } },
        note: '9 of 60 is 15%, and 15 of 60 is 25%. The email was as hard as in June, so you may compare: fewer fell for it, and more spoke up.' },
      { id: 'fin', t: 'Finance', q: '<b>Half of the finance team</b> believed the false invoice. Theo wants one live session for all eight, with time for questions.',
        rows: [TYPE, WAY,
          ['topic', 'Topic', '', [['media', 'Removable media'], ['bec', 'Business email compromise'], ['remote', 'Remote work']]],
          ['proof', 'What shows success', '', [['att', 'All eight attended'], ['next', 'More reports in the next equal test'], ['like', 'They liked the session']]]],
        want: { type: 'tar', way: 'many', topic: 'bec', proof: 'next' },
        why: { type: { init: 'These people are not new.', on: 'Ongoing training is the same for everybody. This is about one team and its work.', cor: 'Close, because some made a mistake. But all eight take part, also those who did well. What do they have in common?' }, way: { lms: 'A course in the LMS is not a live session.', self: 'In a portal, each person reads alone, and nobody can ask.', one: 'One session, eight people. How many listen to one speaker?' }, topic: 'The email was a false invoice. Which topic is about payments?', proof: { att: 'This proves that they were in the room.', like: 'A nice session can still change nothing. What should the team <b>do</b> differently?' } },
        note: 'The role brings the risk, so the whole team gets targeted training. Success is a change in behavior: more reports, at equal difficulty.' },
      { id: 'wh', t: 'Warehouse', q: 'In the warehouse, only one of twelve followed the link. But <b>nobody reported</b> it. In a talk, people say: "I did not want to get anybody into trouble."',
        rows: [['mean', 'What does this show?', '', [['safe', 'The team is safe'], ['fear', 'People stay silent'], ['hard', 'The email was too hard']]],
          ['do', 'What helps first?', '', [['name', 'Name those who said nothing'], ['btn', 'A report button and a thank-you'], ['more', 'A harder test next week']]],
          ['num', 'Which number do you watch?', '', [['rep', 'Report rate'], ['cl', 'Click rate'], ['fin', 'Finished courses']]]],
        want: { mean: 'fear', do: 'btn', num: 'rep' },
        why: { mean: { safe: 'One person is enough for an attacker. Who would have told IT about it?', hard: 'Only one person fell for it, so most noticed something.' }, do: { name: 'They already fear trouble. This makes it worse.', more: 'A new test does not remove the reason for their silence.' }, num: { cl: 'It is low already. What is missing in this team?', fin: 'A finished course does not make anybody speak up.' } },
        note: 'A low click rate can hide silence. Make it easy and safe to report, and then watch whether the reports rise.' },
      { id: 'rep', t: 'Third time', q: '<b>One person</b> in sales followed the link in three tests in a row, and typed a password each time.',
        rows: [TYPE, WAY,
          ['tone', 'How do you do it?', '', [['pub', 'As an example for the team'], ['priv', 'In private, without blame'], ['pay', 'With a cut in pay']]]],
        want: { type: 'cor', way: 'one', tone: 'priv' },
        why: { type: { init: 'This person is not new.', on: 'The normal, regular training did not help three times.', tar: 'Targeted training follows a role. Here one person repeats a <b>mistake</b>.' }, way: { lms: 'Another course is what did not work before. You want to find out why it happens.', self: 'Only people who are already interested visit a portal.', many: 'The rest of the team does not have this problem.' }, tone: 'Think about the next mistake. Will this person tell you about it?' },
        note: 'Sit down together and find the reason. Often it is time pressure. For the time in between, a stronger sign-in, such as a passkey, limits the damage.' },
      { id: 'new', t: 'New people', q: 'Five people start on Monday. They must know the rules <b>before they get access</b>. Later, an auditor will want <b>proof</b> for each of them.',
        rows: [TYPE, WAY,
          ['first', 'What comes first?', '', [['rules', 'Acceptable use, MFA, how to report'], ['deep', 'How encryption works'], ['old', 'All attacks of the last ten years']]]],
        want: { type: 'init', way: 'lms', first: 'rules' },
        why: { type: { on: 'Ongoing training comes later, all year. What do people need at the start?', tar: 'This is for everybody who is new, whatever their role.', cor: 'Nobody has made a mistake yet.' }, way: { self: 'A portal does not make sure that anybody reads it, and it gives no proof.', one: 'Possible, but where is the proof for the auditor?', many: 'A talk is quick. But who can prove later who understood it?' }, first: 'What must they do right on the first day?' },
        note: 'Initial training, also called onboarding, comes before access. The LMS records who finished what, and when.' },
      { id: 'mgr', t: 'Report', q: 'Ada, the CEO, has two minutes. <b>What belongs in the report about the test?</b>',
        rows: [['who', 'Whose results?', '', [['names', 'Names of the nine people'], ['teams', 'Teams, compared with the average'], ['raw', 'All 60 lines of the export']]],
          ['say', 'Which sentence?', '', [['tech', '"9 users issued a GET request to the landing page"'], ['biz', '"Half of finance believed a false invoice"'], ['num', '"The value is 15"']]],
          ['ask', 'What at the end?', '', [['one', 'One request: 30 minutes with finance'], ['none', 'Nothing, for information only'], ['ten', 'Ten possible measures']]]],
        want: { who: 'teams', say: 'biz', ask: 'one' },
        why: { who: { names: 'Names only put the blame on nine people. What does Ada need to decide?', raw: 'That takes far more than two minutes.' }, say: { tech: 'Ada runs a company, not a web server. What would this have cost the business?', num: '15 of what, and is that good or bad?' }, ask: { none: 'Then nothing happens. What do you want from Ada?', ten: 'Then Ada has to do your work of choosing.' } },
        note: 'A managerial report shows the trend and the teams, states the risk in business words, and asks for one decision.' },
    ],
  },
  cycle: {
    title: 'The training program cycle', rows: [
      ['Measure', 'Take a baseline first', 'One test before the training shows where you start. Without it, you can\'t prove any progress.', C.see],
      ['Choose', 'Who needs what', 'Look at roles, results, and new kinds of attacks. Then choose type, delivery, and topic.', C.plan],
      ['Train', 'Short and often', 'Five minutes a month stay in mind longer than one hour a year.', C.act],
      ['Measure again', 'Equal difficulty', 'Compare the rates, and ask people what they found hard. Then start again.', C.see],
    ],
    end: 'Rates are quantitative. Interviews and comments are qualitative. You need both: the number shows what happens, and people tell you why.',
  },
  bec: {
    title: 'How business email compromise works', intro: 'The attacker has taken over a mailbox of a real supplier. So the address is right, there is no link, and no filter finds anything.',
    lanes: ['Attacker', 'Dana', 'Supplier'], scen: [{ name: 'BEC', steps: [
      { a: 0, b: 1, l: '"We have a new bank account"', t: 'The email comes from the real address and answers a real conversation about an invoice.' },
      { a: 1, b: 1, l: 'Stops: money and a change', t: 'Every request to change bank details is checked, also when it looks perfect. That is a <b>rule</b>, so Dana does not have to judge.' },
      { a: 1, b: 2, l: 'Calls the known number', t: 'Dana takes the number from the <b>contract</b>. The number in the email would lead to the attacker.' },
      { a: 2, b: 1, l: '"We changed nothing"', t: 'Now both know that the mailbox was taken over. The supplier can lock it.' },
      { a: 1, b: 1, l: 'Reports it, and pays nothing', t: 'Dana tells IT at once. A real change would still need a <b>second person</b> to approve it.' },
    ] }],
  },
  askBec: {
    q: 'Birchline has a good email filter. It blocks bad links and malware. Why does a business email compromise often get through?',
    o: [
      ['The filter is switched off for finance', false, 'It works for everybody. What does it search for in an email?'],
      ['The email is encrypted', false, 'The filter can read this email well. What does it find in it?'],
      ['The attacker sends it at night', false, 'A filter does not sleep. Look at the content: what is dangerous in it?'],
      ['It is only text, often from a real mailbox', true, 'There is nothing to block. The harmful part is the <b>request</b>. So the defense is a rule: call back, and let two people approve.'],
    ],
  },
  topics: {
    title: 'Name the topic', items: [
      { q: 'A charging cable lies in the lobby. Sam takes it and plugs it into a laptop.', o: ['Removable media and cables', 'Operational security', 'Remote work', 'Credential management'], a: 0, why: 'A cable can hide a tiny computer that types commands. Hand found things to IT.' },
      { q: 'Lena posts a photo of the new badge, with the bar code easy to read.', o: ['Situational awareness', 'Operational security', 'BYOD', 'Business email compromise'], a: 1, why: 'Lena gives away a small fact that helps an attacker. Operational security is about what you reveal.' },
      { q: 'A stranger with a large box asks to be let in. Omar holds the door.', o: ['Credential management', 'Removable media and cables', 'Situational awareness', 'BYOD'], a: 2, why: 'Something around Omar did not fit. Situational awareness is about what you notice.' },
      { q: 'Theo gets the tenth sign-in prompt in a row, and approves it to be left alone.', o: ['Operational security', 'Remote work', 'BYOD', 'Credential management'], a: 3, why: 'Never approve a prompt that you did not start. Somebody has the password already.' },
      { q: 'Nora reads work email on a private phone. The phone is lost, and Nora waits until Monday.', o: ['BYOD', 'Business email compromise', 'Situational awareness', 'Social engineering'], a: 0, why: 'A lost private device with work data must be reported at once, so that IT can remove the data.' },
      { q: 'The "CEO" writes from a private address: "I am in a meeting. Pay this today."', o: ['Removable media and cables', 'Business email compromise', 'BYOD', 'Operational security'], a: 1, why: 'Money, pressure, and a boss. There is no link, only a request.' },
    ],
  },
  recall: { id: '56', items: [
    ['Why is a finished course not enough as a goal?', 'It proves attendance. Attacks succeed or fail through what people <b>do</b>, so measure behavior: who reports, and how quickly.'],
    ['Targeted and corrective training: how do you tell them apart?', ['By the reason:', '<b>Targeted</b> follows a role with a special risk, before a mistake', '<b>Corrective</b> follows a mistake']],
    ['Why is the report rate more useful than the click rate?', 'Somebody will always fall for a good fake. One early report lets IT warn everybody and delete the email.'],
    ['Why must two tests be equally hard before you compare them?', 'The click rate depends strongly on the email. An easy fake gives a low rate without any progress.'],
    ['Why does calling back stop business email compromise?', 'The attacker controls the mailbox, but not the phone of the supplier. The number must come from the contract, not from the email.'],
  ] },
};

export default {
  id: '5-6', minutes: 40,
  summary: 'Turn the results of a phishing test into the right training. Choose type, delivery, and topic, and measure what people do.',
  data,
  widgets: { phishbars: own('phishbars'), phishplan: own('phishplan') },
  sections: [
    { id: 'types', title: 'Four types of training', covers: [0], html: `
<p class="lede">Nobody needs everything at once. The type follows from the <b>reason</b> for the training.</p>
${T(['Type', 'Reason', 'For whom', 'Example'], [
  ['<b>Initial, onboarding</b>', 'Somebody is new', 'Every new person, also contractors', 'Rules of use, setting up MFA, how to report'],
  ['<b>Ongoing</b>', 'People forget, and attacks change', 'Everybody, all year', 'Five minutes each month, a yearly refresher'],
  ['<b>Targeted</b>', 'A role has its own risk', 'Finance, administrators, executives, help desk', 'False invoices for accounts payable'],
  ['<b>Corrective</b>', 'Somebody made a mistake', 'This person or team', 'A short lesson right after a failed test'],
])}
<div data-w="ask" data-d="askTar"></div>
<div data-w="ask" data-d="askBlame"></div>
<div class="callout note"><b>When?</b> Initial training comes before or shortly after the first access. After an incident or a change in the law, update the training at once. Do not wait for the yearly date.</div>` },
    { id: 'deliver', title: 'How it reaches people', covers: [1], html: `
<p class="lede">The same content can come in four ways. Choose by the number of people and by what you need afterwards.</p>
${T(['Delivery', 'Strong at', 'Weak at'], [
  ['<b>LMS</b>', 'Courses for many people, with reminders, tests, and <b>proof</b> for an auditor', 'People hurry to the last page without learning'],
  ['<b>Self-service portal</b>', 'Help at the moment of need: guides, password reset, report form', 'Only people who want to learn visit it'],
  ['<b>One-to-one</b>', 'Executives, repeated mistakes, private matters', 'Costs much time for each person'],
  ['<b>One-to-many</b>', 'A town hall, webinar, or team meeting. Good for questions and news', 'Hard to see who understood it'],
])}
<div data-w="ask" data-d="askDone"></div>` },
    { id: 'measure', title: 'Did it work?', covers: [2], html: `
<p class="lede">A phishing test is a harmless false email that you send to your own people. It gives you numbers about behavior.</p>
<div data-w="worked" data-d="example"></div>
<h3>The metrics</h3>
${T(['Metric', 'Tells you', 'Good is'], [
  ['<b>Report rate</b>', 'How many people act as a defense', 'High, and rising'],
  ['<b>Time to first report</b>', 'How soon IT can protect the others', 'Minutes'],
  ['<b>Click rate</b>', 'How many followed the link. Depends on how hard the email is', 'Low, but never zero'],
  ['<b>Passwords entered</b>', 'How many accounts would be lost', 'Low'],
  ['<b>Repeated mistakes</b>', 'Who needs help in person', 'Few'],
  ['<b>Finished courses</b>', 'Who took part. Not what changed', 'All, for the auditor'],
])}
<div data-w="ask" data-d="askLow"></div>
<h3>Managerial reports</h3>
<p>A manager wants to decide, not to study a table. Four parts are enough:</p>
<ul><li><b>Trend:</b> "Reports rose from 10% to 25% since June."</li>
<li><b>Comparison:</b> teams against the average. Never names.</li>
<li><b>Risk:</b> in business words, such as "half of finance believed a false invoice".</li>
<li><b>Request:</b> one thing that the manager can approve.</li></ul>
<h3>Personnel behavior risk scoring</h3>
<p>This gives each person or group <b>one number</b>, made from several signals. The points here are made up:</p>
${T(['Signal', 'Clerk in finance', 'Help desk', 'Why it counts'], [
  ['<b>Sensitive role</b>', '+20', '+20', 'More damage if the account is lost'],
  ['<b>Followed a test link</b>', '+20', '0', 'Risky behavior'],
  ['<b>Entered the password</b>', '+30', '0', 'The account would be lost'],
  ['<b>Reported the email</b>', '0', '-10', 'Helps everybody, so it lowers the score'],
  ['<b>Score</b>', '<b>70</b>', '<b>10</b>', 'A higher number needs help first'],
])}
<ul><li><b>Use it to</b> choose training, or stronger protection for an account.</li>
<li><b>Do not use it</b> as the only reason for a punishment. The data can be wrong, and privacy law may limit it.</li></ul>` },
    { id: 'topics', title: 'What to teach', covers: [3], html: `
<p class="lede">Each topic is one habit. If people can't say what to <b>do</b>, the lesson was too general.</p>
${T(['Topic', 'The habit', 'Watch out for'], [
  ['<b>Social engineering</b>', 'Pause. Who asks, why now? Check it another way', 'Pressure, a boss, curiosity, a wish to help'],
  ['<b>Emerging security topics</b>', 'Learn new tricks early, and report what looks odd, also when you are not sure', 'Cloned voices, false video calls, QR codes, company data in public AI tools'],
  ['<b>Password and credential management</b>', 'Password manager, one password for each site, MFA or passkeys', 'Prompts that you did not start. The help desk never asks for a password'],
  ['<b>Remote work, teleworking, hybrid</b>', 'Use the VPN or the approved access, lock the screen, keep the family off the work laptop', 'Open Wi-Fi, people behind you, an old home router'],
  ['<b>BYOD</b>', 'Register the device, keep work and private data apart, report a loss at once', 'Not knowing what the company can see and delete'],
  ['<b>Business email compromise (BEC)</b>', 'Call back on a <b>known</b> number before you pay', 'New bank details, urgent payments'],
  ['<b>Removable media and cables</b>', 'Never plug in what you found. Give it to IT', 'USB sticks and charging cables, also as a gift'],
  ['<b>Situational awareness</b>', '<b>Notice</b> what does not fit, and speak up', 'A stranger behind you at the door, or looking at your screen'],
  ['<b>Operational security</b>', 'Do not <b>reveal</b> small facts that help an attacker', 'Badge photos, travel dates, server names in screenshots, talk on the train'],
])}
<div class="callout trap"><b>Exam trap</b> <b>Situational awareness</b> is what you notice around you. <b>Operational security</b> is what you give away.</div>
<div data-w="pick" data-d="topics"></div>` },
    { id: 'bec', title: 'Business email compromise', covers: [3], html: `
<p class="lede">This attack needs no malware and no link. It needs one person who wants to be helpful and quick.</p>
<pre class="code" style="white-space:pre-wrap">From: Jonas Vogel &lt;j.vogel@paperworks.example&gt;
To: dana.whitfield@birchline.example
Subject: Re: Invoice PW-3388 for January
Authentication-Results: mail.birchline.example; spf=pass; dkim=pass; dmarc=pass

Hi Dana,
our bank account has changed. Please pay PW-3388 to the new one:
Harbor Bank, account ending in 4417.
I am traveling, so email is best today.
Thanks, Jonas</pre>
<ul><li><b>All checks pass,</b> because the email really comes from the supplier's mailbox. The attacker sits in it.</li>
<li><b>Two signs are left:</b> new bank details, and a reason not to call.</li></ul>
${T(['', 'Phishing', 'BEC'], [
  ['<b>Sent to</b>', 'Many people', 'One person who can pay or send data'],
  ['<b>Wants</b>', 'A password, or a file opened', 'A payment, or data'],
  ['<b>Contains</b>', 'A link or an attachment', 'Often only text'],
  ['<b>Comes from</b>', 'A false address', 'A taken-over or imitated business mailbox'],
  ['<b>Best defense</b>', 'Filter, report button, MFA', 'Call back, and two people approve'],
])}
<div data-w="ladder" data-d="bec"></div>
<div data-w="ask" data-d="askBec"></div>` },
    { id: 'plan', title: 'Plan the training', covers: [0, 1, 2, 3], html: `
<p class="lede">Six weeks after the attack, Birchline tests its people. Read the bars first: which team surprises you?</p>
<div data-w="phishbars" data-d="bars"></div>
<div data-w="phishplan" data-d="plan"></div>
<div data-w="steps" data-d="cycle"></div>
<details class="deep"><summary>Rules for a fair phishing test <span class="tag" style="flex:none">beyond</span></summary><div><ul class="dense">
<li><b>Ask first:</b> management, legal, and HR must agree to the test.</li>
<li><b>Do no harm:</b> no false bonus and no false illness. People do not forgive that.</li>
<li><b>Rate the email:</b> the NIST Phish Scale says how hard a false email is to spot.</li>
<li><b>Mind the machines:</b> mail scanners open links by themselves and create false hits.</li></ul></div></details>` },
  ],
  traps: [
    'Targeted training follows a role. Corrective training follows a mistake.',
    'A finished course proves attendance, not a change in behavior.',
    'Divide by the emails that arrived, not by those that were sent.',
    'A low click rate can come from an easy test. Look at the reports, too.',
    'Business email compromise often has no link and no malware.',
    'Call back on a number that you already had. The number in the email may belong to the attacker.',
    'Situational awareness is what you notice. Operational security is what you reveal.',
    'If people are punished for a failed test, they stop reporting real attacks.',
  ],
  cards: [
    ['Which type of training fits a person who starts on Monday?', 'Initial training, also called onboarding.'],
    ['Which type of training runs all year for everybody?', 'Ongoing training.'],
    ['Which type of training fits a role with its own risk?', 'Targeted training.'],
    ['Which type of training follows a mistake?', 'Corrective training. It helps and does not punish.'],
    ['What is an LMS good at?', 'Giving courses to many people, and proving who finished them.'],
    ['What is the weak point of a self-service portal?', 'Only people who want to learn visit it.'],
    ['Which delivery fits an executive or a repeated mistake?', 'One-to-one.'],
    ['Which delivery is a webinar or a town hall?', 'One-to-many.'],
    ['How do you work out the click rate?', 'People who followed the link, divided by the emails that arrived.'],
    ['Which number shows best that people act as a defense?', 'The report rate, together with the time to the first report.'],
    ['Why do you take a baseline before the training?', 'Without a starting value, you can\'t show progress.'],
    ['What belongs in a managerial report?', 'The trend, a comparison of teams, the risk in business words, and one request. No names.'],
    ['What is personnel behavior risk scoring?', 'One number for a person or group, made from signals such as failed tests, reports, and role.'],
    ['What must a behavior risk score never be?', 'The only reason for a punishment.'],
    ['What is business email compromise?', 'Fraud from a taken-over or imitated business mailbox. It asks for money or data.'],
    ['How do you check new bank details from a supplier?', 'Call a number that you already know. Then a second person approves.'],
    ['What do you do with a USB stick from the parking lot?', 'Do not plug it in. Give it to IT.'],
    ['What is situational awareness?', 'Noticing what does not fit around you, such as a stranger who follows you in.'],
    ['What is operational security?', 'Not giving away small facts that help an attacker, such as badge photos.'],
    ['Many sign-in prompts that you did not start: what do you do?', 'Decline them, report it, and change the password. Somebody knows it.'],
    ['Name three emerging security topics.', 'For example cloned voices, false video calls, and company data in public AI tools.'],
  ],
  quiz: [
    { q: 'Attackers send false invoices to accounts payable teams. A company wants to prepare its own team, which has made no mistakes yet. Which type of training fits best?', o: ['Corrective', 'Initial', 'Targeted', 'Ongoing'], a: 2, why: 'The risk comes from the role, so the training follows the role. Corrective training would need a mistake first.' },
    { q: 'An auditor wants proof that all 400 employees finished the security course. Which source gives it most easily?', o: ['The self-service portal', 'The learning management system', 'A town hall meeting', 'The results of the last phishing test'], a: 1, why: 'An LMS records who finished what, and when. A phishing test shows behavior, but not who took the course.' },
    { q: 'What are the click rate and the report rate of this test?', x: 'emails sent           250\nemails delivered      240\nfollowed the link      24\nentered a password      9\nreported the email     60', o: ['10% and 25%', '9.6% and 24%', '24% and 60%', '3.8% and 25%'], a: 0, why: '24 of 240 are 10%, and 60 of 240 are 25%. 9.6% and 24% come from dividing by the sent emails.' },
    { q: 'After three trainings, the click rate is low, but almost nobody reports suspicious emails. What should the security team do first?', o: ['Send a much harder test', 'Publish the names of those who did not report', 'Stop the training, because it worked', 'Make reporting easy, and thank people for it'], a: 3, why: 'Without reports, IT does not hear about real attacks. Names in public would make people even more silent.' },
    { q: 'A clerk gets an email from the real address of a supplier. It asks to pay the next invoice to a new bank account. What is the best next step?', o: ['Call the supplier on the number in the contract', 'Reply to the email and ask if it is true', 'Pay, because the address is right', 'Call the number at the end of the email'], a: 0, why: 'The mailbox may be taken over. Then the attacker answers the reply, and the number in the email may be false, too.' },
    { q: 'An employee failed four phishing tests in a row, although the yearly course was finished each time. What fits best?', o: ['The same course in the LMS once more', 'A talk about it in the team meeting', 'A private one-to-one session', 'A link to the self-service portal'], a: 2, why: 'A personal talk can find the reason. The course has not helped so far, and a team meeting would shame the person.' },
    { q: 'A sales employee posts a selfie. Behind the person, a whiteboard shows names of servers and a travel plan. Which training topic is this about?', o: ['Removable media and cables', 'Operational security', 'Situational awareness', 'Business email compromise'], a: 1, why: 'The employee gives away small facts that help an attacker. Situational awareness would be to notice something suspicious.' },
    { q: 'Which attack does this email most likely belong to?', x: 'From: Ada Brooks <ceo@mail.example>\nSubject: Quick favor\n\nAre you at your desk? I need a wire\ntransfer done before 3 pm. I am in a\nmeeting, so please do not call.', o: ['Password spraying', 'A watering hole', 'Quishing', 'Business email compromise'], a: 3, why: 'A false boss asks for a payment, under pressure, and prevents a call. There is no link and no QR code.' },
    { q: 'A company\'s click rate fell from 18% to 6%. What must be true before the team may call this progress?', o: ['Both test emails were equally hard to spot', 'Everybody has finished the yearly course', 'The second test was sent to fewer people', 'The names of the 6% are known'], a: 0, why: 'The click rate depends strongly on the email. An easier fake gives a lower rate without any learning.' },
    { q: 'New employees at a clinic get access to patient data on their first day. When should they get their initial security training?', o: ['At the next yearly refresher course', 'After their first mistake', 'Before they use the data', 'When their manager has time'], a: 2, why: 'Initial training belongs before or right after the first access. A yearly refresher can come up to twelve months too late.' },
    { q: 'A security team wants one value for each person, from test results, risky sign-ins, reports, and role. It will offer help to those with the highest values first. What is this?', o: ['A managerial report', 'Personnel behavior risk scoring', 'A gap analysis', 'A learning management system'], a: 1, why: 'Several signals become one score that shows who needs help. A managerial report sums up teams for decisions.' },
    { q: 'A visitor leaves a new phone charging cable with the company logo on a desk. What should the employee do?', o: ['Use it only for a private phone', 'Test it on an old computer', 'Hand it to IT and not plug it in', 'Put it in the box with spare cables'], a: 2, why: 'A cable can hide a small computer. Any device can be attacked, also an old or a private one, and in the box the next person would use it.' },
    { q: 'Which two belong in a report to the board about a phishing test?', o: ['The names of all who failed', 'The trend since the last test', 'The complete export of the test tool', 'The risk in business terms', 'The source code of the test page'], a: [1, 3], why: 'A board needs the direction and what it means for the business. Names and raw data do not help it decide.' },
    { q: 'An employee works from a café. What should remote work training teach for this situation?', o: ['Lock the screen, and use the approved VPN', 'Share the hotspot with colleagues', 'Turn off MFA, because the signal is too weak', 'Send files to a private mailbox'], a: 0, why: 'In public, others can see the screen and share the network. The other three answers remove protection.' },
  ],
};
