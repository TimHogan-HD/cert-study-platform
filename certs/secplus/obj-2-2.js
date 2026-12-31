// Lesson 2.2: threat actors and motives. The case files and the map of actors are in fig-2-2.js.
const C = { crime: '#d4890b', state: '#8e4ec6', cause: '#3451d1', staff: '#0e9f8e', low: '#5b6475', fear: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ACTORS = ['Organized crime', 'Terrorist', 'Unskilled attacker', 'Hacktivist', 'Insider', 'Accidental', 'Competitor', 'State-sponsored'];

const data = {
  start: {
    problem: 'Marcus has money for one new defense at Birchline Books. Offline backups stop a gang, but not an angry employee. Fewer permissions stop the employee, but not a flood of web traffic. What should Marcus ask first?',
    idea: 'Ask <b>who would want something from us</b>. Every attacker leaves the same three clues behind:',
    points: ['<b>What they want:</b> the motive', '<b>What they can pay for and do:</b> money and skill', '<b>Where they start:</b> inside or outside'],
    know: ['Name eight kinds of actors and tell the close ones apart', 'Work out the motive from what the attacker did and did not do', 'Describe an actor by position, money, and skill', 'Say why a clue points to an actor but does not prove one', 'Choose the defense that fits the actor'],
  },
  map: {
    title: 'Where the eight actors stand', cols: ['Little money and skill', 'Some', 'A lot'],
    rows: [
      ['Inside', 'Has a badge and an account', [[['Insider', C.staff], ['Accidental', C.staff]], [], []]],
      ['Outside', 'Has to get in first', [[['Unskilled attacker', C.low]], [['Hacktivist', C.cause], ['Competitor', C.crime]], [['Organized crime', C.crime], ['State-sponsored', C.state]]]],
    ],
    end: 'Terrorists are missing here on purpose: from one person to a large group, everything exists. An insider needs little, because the hard part, getting in, is already done.',
  },
  askInside: {
    q: 'An outsider buys Lena\'s stolen password and signs in from home. All logs show <b>Lena\'s account</b>. Is this an insider?',
    o: [
      ['Yes, because the account belongs to an employee', false, 'The log names the account. Who is sitting at the keyboard?'],
      ['No, because insider means the person, not the account', true, 'The person never had permission, so the actor is <b>external</b>. This is why stolen accounts are so useful: they make an outsider look like staff.'],
      ['Yes, because the attack now comes from inside the network', false, 'It started outside, with a stolen password. What counts is whether the person was ever trusted.'],
      ['No, because an insider must be angry', false, 'An insider can have many motives, or none. The reason here is another one.'],
    ],
  },
  gang: {
    title: 'Organized crime works like a chain of companies',
    intro: 'No single person here can do everything. Each one sells one part, so an attack needs less skill than it seems.',
    lanes: ['Access seller', 'Partner', 'Ransomware maker', 'Victim'], scen: [{ name: 'Ransomware', steps: [
      { a: 0, b: 3, l: 'Steals a password', t: 'The first group only breaks in. It often does nothing else, so the victim notices nothing.' },
      { a: 0, b: 1, l: 'Sells the way in', t: 'The access is sold on a hidden market. The buyer does not need to know how to break in.' },
      { a: 2, b: 1, l: 'Rents out the software', t: 'The maker offers the program, a website for payments, and even support. This is called <b>ransomware as a service</b>.' },
      { a: 1, b: 3, l: 'Copies, deletes, encrypts', t: 'The partner copies the data, deletes the backups, and then locks everything. The note demands money.' },
      { a: 3, b: 2, l: 'Pays, or restores', t: 'If the victim pays, maker and partner share the money. A company with an <b>offline backup</b> can say no to the first demand.' },
    ] }],
  },
  askSimple: {
    q: 'A group with a budget of millions gets into a ministry with an <b>ordinary phishing email</b>. Why does it not use its best tools?',
    o: [
      ['The group is less skilled than people believe', false, 'You see what they used, not what they have. When would you show an expensive tool?'],
      ['It has run out of money for better tools', false, 'Nothing here says so. Think about what happens to a secret method once somebody has seen it.'],
      ['A cheap way that works is better, and keeps the secret tools secret', true, 'A flaw that only they know is worth less once defenders have seen it. So a simple attack does not prove a simple attacker.'],
      ['Email is the only way into a ministry', false, 'There are many ways. Why choose the one that costs nothing?'],
    ],
  },
  example: {
    title: 'A flood of traffic on ticket day', q: 'A ticket shop is offline for two hours, flooded from thousands of addresses. An email follows. This case is made up.',
    rows: [
      ['The flood starts at the minute when the sale opens.', 'Somebody wants the damage to be large. That fits a rival, an activist, and a gang.', 'Leave all three open. Read the email.'],
      ['"Pay $20,000, or it happens again on Friday."', ['A demand under a threat is <b>extortion</b>.', 'An activist would ask for a change, not for money'], 'Drop the hacktivist.'],
      ['The same text went to 40 other ticket shops.', 'A rival has <b>one</b> target. This is a business that asks many.', '<b>Organized crime</b>, external, motive extortion.'],
    ],
    end: 'first ask what they want, then who would want that. The demand says more than the technique.',
  },
  files: {
    title: 'Name the actor', actors: ACTORS, end: 'All cases are made up. In real life, the answer is "most likely", and it can change with the next piece of evidence.',
    cases: [
      { id: '22-shop', t: 'Shop log', q: 'Odd requests hit the web shop of Birchline Books. <b>Who is it, what do they want, and where do they start?</b>',
        log: '198.51.100.23 GET /wp-login.php 404\n198.51.100.23 GET /phpmyadmin/ 404\n198.51.100.23 GET /admin.php 404\nUser-Agent: sqlmap/1.8',
        facts: ['300 requests like these in two minutes. All of them failed.', 'Birchline does not use WordPress, so these pages can\'t exist.', 'The same evening on a forum: "Testing the bookshop, who dares me? lol"'],
        actor: 'Unskilled attacker', side: 'Outside', motive: 'Notoriety', motives: ['Notoriety', 'Espionage', 'Revenge', 'Political'],
        near: { 'State-sponsored': 'Such a group would first check which software the shop uses, and it would stay quiet. This one guesses loudly.', 'Organized crime': 'A gang wants money and does not brag before it has it. Look at how much the attacker knows about the shop.' },
        hint: { actor: 'Look at the tool and at the choice of pages. Does this person understand what the tool does?', motive: 'Read the message in the forum. For whom is it written?', side: 'Look at the address. Birchline uses 10.20.x.x.' },
        note: 'A ready-made tool, no preparation, and a lot of noise. The forum post is written for an <b>audience</b>, and that is notoriety. Patches and a web application firewall stop this.' },
      { id: '22-night', t: 'Night copy', q: 'Something happens in the file system on a Tuesday night. <b>Who, why, and from where?</b>',
        log: '22:47 user=r.haines action=download files=4112 folder=/Purchasing\n23:05 user=r.haines action=delete   files=380  folder=/Purchasing',
        facts: ['R. Haines works in purchasing and was refused a promotion on Monday.', 'The badge log shows Haines in the building until 23:20.', 'A note on the desk: "Good luck without my lists."'],
        actor: 'Insider', side: 'Inside', motive: 'Revenge', motives: ['General curiosity', 'Revenge', 'Ideological', 'Extortion'],
        near: { Accidental: 'One wrong file is an accident. Here are 4,112 downloads, 380 deletions, and a note.', Extortion: 'Extortion comes with a demand: do this, or else. Is there one?', Competitor: 'Nothing leads to another company. Whose account and badge are these?' },
        hint: { actor: 'Compare the sign-in with the badge log. Is it really the owner of the account?', motive: 'What happened on Monday, and to whom is the note written?', side: 'Did this person have to break in?' },
        note: 'Account and badge fit together, so it is the person. The rights were real, and that makes insiders hard to spot. Least privilege, and closing accounts on the last day, limit the damage. Your part: report it, touch nothing.' },
      { id: '22-screen', t: 'Monday screen', q: 'On Monday, every PC of a trucking company shows the same text. <b>Who, why, and from where?</b>',
        log: '03:12 BK-02 all backup jobs deleted by user=backupadm\n03:40 FS-02 61,204 files renamed to *.locked\nREADME.txt: "We have your data. Pay within 72 hours."',
        facts: ['The first sign-in came by VPN from another country.', 'The note has a customer number and a link to a support chat.', 'Eleven other companies got the same note this month.'],
        actor: 'Organized crime', side: 'Outside', motive: 'Extortion', motives: ['Influence', 'Intellectual property', 'Extortion', 'Notoriety'],
        near: { Insider: 'The deleting account belongs to an administrator, but the sign-in came from abroad, and eleven other companies were hit too.', Terrorist: 'Terrorists want fear and seldom offer a support chat. What does this note ask for?' },
        hint: { actor: 'A support chat, customer numbers, eleven other victims: what kind of group works like a company?', motive: 'What do you call a demand under a threat?', side: 'Where did the first sign-in come from?' },
        note: 'Backups first, then encryption, then a note with a deadline: this is a routine. The goal is money, and the <b>method</b> is extortion. Offline backups, MFA, and EDR stop most of it.' },
      { id: '22-page', t: 'New front page', q: 'On Saturday, the front page of the Birchline shop looks different. <b>Who, why, and from where?</b>',
        log: 'BOOKS PRINTED ON STOLEN FORESTS\nBirchline buys paper from the last old woods.\nStop now. We are the Paper Trail Collective.',
        facts: ['Orders and customer data were not touched.', 'The group posts a picture of the page, with a call to protest.', 'There is no demand for money.'],
        actor: 'Hacktivist', side: 'Outside', motive: 'Ideological', motives: ['Financial', 'Ideological', 'Revenge', 'Espionage'],
        near: { Terrorist: 'Both act for a cause. But a changed web page is meant to convince people, not to frighten them.', 'Unskilled attacker': 'It may have been easy, too. But this text has a message. What is it about?' },
        hint: { actor: 'What do they want to change: their bank account, or the world?', motive: 'They did not take anything. What do they believe in?', side: 'Nothing here points to a member of staff.' },
        note: 'The message is the point, so the page had to be seen by everybody. A group that acts for a <b>belief</b> and uses hacking to do it is called hacktivist. Next time it may be DDoS or leaked emails.' },
      { id: '22-radar', t: 'Satellite parts', q: 'A maker of satellite parts finds something odd in its logs. <b>Who, why, and from where?</b>',
        log: 'Mar 04 02:13 svc_backup logon DC-01 from ENG-114 (first time)\nMar 11 02:09 ENG-114 to 203.0.113.77 sent=18 MB\nMar 18 02:11 ENG-114 to 203.0.113.77 sent=17 MB',
        facts: ['The first traces are eight months old. Nothing was destroyed, and nobody asked for money.', 'The way in was a flaw that not even the vendor knew.', 'Only drawings for a government contract were copied.'],
        actor: 'State-sponsored', side: 'Outside', motive: 'Espionage', motives: ['Notoriety', 'Fear/chaos', 'Extortion', 'Espionage'],
        near: { 'Organized crime': 'A gang would have sent a bill long ago. Who can wait eight months without earning anything?', Competitor: 'Possible, but an unknown flaw and months of patience cost a lot. And who wants government drawings?', Insider: 'The way in was a software flaw. Somebody with an account does not need one.' },
        hint: { actor: 'Look at the patience, the price of the flaw, and the kind of drawings.', motive: 'They take secrets and stay hidden. What is that called?', side: 'How did they get in?' },
        note: 'Quiet, patient, expensive, and interested in one thing: this combination points to a state. Small amounts at night are meant to go unnoticed. Baselines, separated networks, and a search for odd sign-ins help here.' },
      { id: '22-list', t: 'Salary list', q: 'A salary list of Birchline Books turns up at a customer. <b>Who, why, and from where?</b>',
        log: 'from=grace.lin@birchline.example\nto=dana@bookfair.example\nsubject="Salaries 2027, for your check"\nattachment=salaries-2027.xlsx',
        facts: ['Grace wanted to write to Dana Whitfield in accounts payable.', 'The mail program filled in another Dana after three letters.', 'Grace called the help desk a minute later.'],
        actor: 'Accidental', side: 'Inside', motive: 'None, it was a mistake', motives: ['Financial', 'None, it was a mistake', 'Revenge', 'General curiosity'],
        near: { Insider: 'Grace is inside, that is true. But CompTIA lists two actors here. Which one fits when nobody meant any harm?' },
        hint: { actor: 'Did anybody want this to happen?', motive: 'Look at what Grace did right after it.', side: 'Who sent the mail?' },
        note: 'No intent, but real damage. CISA counts this among insider threats, and CompTIA lists it as an actor of its own: <b>accidental or unintentional</b>. A delay for outside mail and DLP help more than blame.' },
      { id: '22-price', t: 'Twin app', q: 'A rival shop launches the same book finder as Birchline, two weeks later. <b>Who, why, and from where?</b>',
        log: 'user=n.patel login=ok ip=192.0.2.140 repo=book-finder clone\nwhois 192.0.2.140: Pagemark Stores Inc, Office Network',
        facts: ['Nora Patel was on vacation without a laptop that day.', 'Pagemark Stores is Birchline\'s largest rival.', 'The new app even has the same spelling mistakes in its code.'],
        actor: 'Competitor', side: 'Outside', motive: 'Intellectual property', motives: ['Intellectual property', 'Fear/chaos', 'Political', 'Ethical'],
        near: { Insider: 'It is Nora\'s account, but not Nora. To whom does the address belong?', 'State-sponsored': 'A state does not open a bookshop. Who earns something from this code?' },
        hint: { actor: 'Who owns the address, and who profits from the copy?', motive: 'What was copied: money, opinions, or something the company had built?', side: 'The account was stolen. Where does the person sit?' },
        note: 'Source code, designs, and formulas are <b>intellectual property</b>. The address belongs to the rival, and the rival profits. In real life, let a lawyer and the police follow such a trace.' },
      { id: '22-water', t: 'Water works', q: 'A city water works loses control of its pumps for one hour. <b>Who, why, and from where?</b>',
        log: '06:02 HMI-1 remote session from 198.51.100.88\n06:04 HMI-1 pumps 1-4 set to OFF\n06:05 video posted: "No city is safe. This is the start."',
        facts: ['HMI-1 is the screen that controls the pumps. Nobody demanded money.', 'The video names a violent group and calls for more attacks.', 'The time was chosen so that as many people as possible notice.'],
        actor: 'Terrorist', side: 'Outside', motive: 'Fear/chaos', motives: ['Extortion', 'Intellectual property', 'Fear/chaos', 'General curiosity'],
        near: { Hacktivist: 'A hacktivist wants to convince. Here, people are put in danger, and the video wants to frighten them.', 'State-sponsored': 'A state could do this too, but it would seldom sign it with a video. What does the video want?' },
        hint: { actor: 'Who gains when a whole city is afraid?', motive: 'What does the video want people to feel?', side: 'Look at the first line.' },
        note: 'Danger to people, a public claim, and no demand: the <b>fear itself</b> is the goal. Targets are often water, power, and hospitals. Control systems must not be reachable from the internet.' },
    ],
  },
  askFlag: {
    q: 'Malware contains words in a foreign language and the known tool of a certain country\'s group. Can the report <b>name that country</b>?',
    o: [
      ['Yes, the language proves where it comes from', false, 'Anybody can type foreign words into a program. Who would want you to find them?'],
      ['Yes, because only one group has this tool', false, 'Tools are sold, stolen, and copied. What would you need besides a tool?'],
      ['No, because malware never contains real clues', false, 'It often does, and they are worth collecting. How sure do they make you?'],
      ['No, such clues can be planted, so they only suggest an actor', true, 'A false trail is called a <b>false flag</b>. Write "points to", name your evidence, and say how sure you are.'],
    ],
  },
  askEthic: {
    q: 'A student finds a hole in the Birchline shop, reads <b>ten customer records</b> to prove it, and reports it politely. Is that ethical hacking?',
    o: [
      ['No, because nobody gave permission', true, 'Good intent does not replace permission. An ethical hacker has a written agreement on what may be tested, or a public bug bounty program with rules.'],
      ['Yes, because the report helps the company', false, 'It does help. But what did the student do before writing the report?'],
      ['Yes, because no data was sold', false, 'The data was still read by a stranger. What does a penetration tester have that the student lacks?'],
      ['No, because ethical hackers work only for the police', false, 'Most work for companies. What do they sign before they begin?'],
    ],
  },
  why: {
    title: 'What is the motive?', items: [
      { q: 'False news stories before an election, to change what people think of a candidate.', o: ['Influence', 'Notoriety', 'Financial', 'Espionage'], a: 0, why: 'The goal is to change opinions. Power or policy would be the political goal behind it.' },
      { q: 'Stolen card numbers are sold on a market. The victims never hear from the thief.', o: ['Extortion', 'Financial', 'Revenge', 'Political'], a: 1, why: 'It is about money, but there is no demand to the victim. So it is not extortion.' },
      { q: 'A teenager opens the camera of a neighbor, looks around, and tells nobody.', o: ['Notoriety', 'Fear/chaos', 'General curiosity', 'Extortion'], a: 2, why: 'No audience and no gain. It is still illegal.' },
      { q: 'A tester with a signed contract looks for holes and writes a report.', o: ['Espionage', 'Ideological', 'General curiosity', 'Ethical'], a: 3, why: 'With permission, and to make things safer: that is the ethical motive.' },
      { q: 'A group blocks the website of a ministry until a new law is withdrawn.', o: ['Political', 'Financial', 'Intellectual property', 'Notoriety'], a: 0, why: 'The target is a government and its law. Ideological would be a belief, such as animal rights.' },
      { q: 'Somebody reads the emails of a trade delegation for a year, without a sound.', o: ['Fear/chaos', 'Espionage', 'Extortion', 'Revenge'], a: 1, why: 'Secrets, quietly, and for a long time. Whoever wants fear wants to be seen.' },
    ],
  },
  recall: { id: '22', items: [
    ['Which three attributes describe an actor?', ['CompTIA uses these three:', 'Internal or external', 'Resources and funding', 'Level of sophistication or capability']],
    ['Why does an insider need so little skill?', 'The hard part of an attack is getting in. An insider already has an account, a badge, and knowledge of what is valuable.'],
    ['How do you tell a hacktivist from organized crime?', 'By what they ask for. A gang asks for money. A hacktivist asks for a change and wants to be seen.'],
    ['What separates extortion from other crimes for money?', 'A demand to the victim under a threat: pay, or we leak, lock, or flood. Selling stolen data needs no contact.'],
    ['Why is a simple attack no proof of a simple attacker?', 'Strong groups use the cheapest way that works and save their best tools. They also plant false trails.'],
  ] },
};

export default {
  id: '2-2', minutes: 40,
  summary: 'Learn who attacks and why, and how to read it from the evidence. You solve eight short cases, one for each kind of actor.',
  data,
  widgets: { casefile: (el, d) => import('./fig-2-2.js').then(m => m.casefile(el, d)), actormap: (el, d) => import('./fig-2-2.js').then(m => m.actormap(el, d)) },
  sections: [
    { id: 'actors', title: 'Eight kinds of actors', covers: [0], html: `
<p class="lede">A <b>threat actor</b> is the person or group behind an attack, or behind a mistake. The motive is the best way to tell them apart.</p>
${T(['Actor', 'Who it is', 'Usual motive', 'Typical clue'], [
  ['<b>Crime syndicate</b>, organized crime', 'Groups that attack as a business', 'Financial, extortion', 'Ransom note, many victims'],
  ['<b>Terrorist</b>', 'People who want fear or harm for a cause', 'Fear/chaos, ideological, political', 'Attacks on water, power, or hospitals, and a public claim'],
  ['<b>Unskilled attacker</b>', 'Runs tools made by others without understanding them. Older name: script kiddie', 'Notoriety, curiosity', 'Loud, known tools, no preparation'],
  ['<b>Hacktivist</b>', 'Attacks to push a cause', 'Ideological, political', 'Changed web page, DDoS, leaked papers with a message'],
  ['<b>Insider</b>', 'Has real access: employee, contractor, or a former employee whose account still works', 'Revenge, financial, espionage', 'Large download before the last day'],
  ['<b>Accidental</b>, unintentional', 'Means no harm and makes a mistake', 'None', 'File sent to the wrong person'],
  ['<b>Competitor</b>', 'A rival company', 'Intellectual property, espionage', 'Designs, price lists, or offers are copied'],
  ['<b>State-sponsored</b>', 'Works for a government, or is paid by one', 'Espionage, political, influence', 'Quiet for months, own tools, unknown flaws'],
])}
<ul><li><b>State-sponsored</b> was called nation-state in the last exam. It means the same.</li>
<li><b>Advanced persistent threat</b> is not in this list. CompTIA puts it with the threat vectors, in lesson 2.3a.</li></ul>
<div data-w="ladder" data-d="gang"></div>` },
    { id: 'attributes', title: 'Three attributes', covers: [2], html: `
<p class="lede">You can place every actor with three questions. The answers also tell you what will slow them down.</p>
${T(['Attribute', 'Question', 'Why it matters'], [
  ['<b>Internal or external</b>', 'Did the person have permission to be there?', 'The firewall does nothing against somebody who is already inside'],
  ['<b>Resources, funding</b>', 'How much time, money, and staff do they have?', 'Money buys unknown flaws and patience'],
  ['<b>Sophistication, capability</b>', 'Do they run ready tools, or write their own?', 'Known tools are stopped by patches. New ones only by watching behavior'],
])}
<div data-w="actormap" data-d="map"></div>
<div data-w="ask" data-d="askInside"></div>
<div data-w="ask" data-d="askSimple"></div>
<h3>Insider or accidental?</h3>
<p>CompTIA lists two actors where the US agency CISA sees one group with different causes:</p>
${T(['What happened', 'CISA calls it', 'In the exam'], [
  ['Somebody wants to do harm', 'Intentional insider threat', '<b>Insider</b>'],
  ['Somebody knows the rule and ignores it', 'Negligence', '<b>Accidental, unintentional</b>'],
  ['Somebody makes an honest mistake', 'Accidental', '<b>Accidental, unintentional</b>'],
])}
<div class="callout trap"><b>Exam trap</b> When both answers are offered, look for the intent. No intent means accidental, even though the person is an employee.</div>` },
    { id: 'motives', title: 'Twelve motivations', covers: [1], html: `
<p class="lede">Several motives look alike. Learn each one together with its neighbor, and with the difference.</p>
${T(['Motive', 'Wants', 'Differs from'], [
  ['<b>Financial</b>', 'Money, in any way', 'Extortion is one way to get it'],
  ['<b>Extortion</b>', 'Payment under a threat: leak, lock, or flood', 'Selling stolen data, where the victim hears nothing'],
  ['<b>Espionage</b>', 'Secrets, quietly and for long', 'Fear/chaos, which wants to be seen'],
  ['<b>Intellectual property</b>', 'Designs, source code, formulas', 'Espionage is wider: any secret, also of a state'],
  ['<b>Influence</b>', 'To change what people think or decide', 'Political, which is about power itself'],
  ['<b>Political</b>', 'To change a government, a party, or a law', 'Ideological, which can be about any belief'],
  ['<b>Ideological</b>', 'To serve a belief, such as religion or nature', 'Political. The two often overlap'],
  ['<b>Notoriety</b>', 'Fame, something to brag about', 'Curiosity, which needs no audience'],
  ['<b>General curiosity</b>', 'To see whether it works', 'Ethical. Without permission it is still illegal'],
  ['<b>Revenge</b>', 'To hurt one person or employer', 'Fear/chaos, which hits anybody'],
  ['<b>Fear/chaos</b>', 'Panic and disruption', 'Extortion. Here nobody asks for money'],
  ['<b>Ethical</b>', 'To make things safer, <b>with permission</b>', 'Good intent without permission'],
])}
<div data-w="ask" data-d="askEthic"></div>
<div data-w="pick" data-d="why"></div>` },
    { id: 'cases', title: 'Read the evidence', covers: [0, 1, 2], html: `
<p class="lede">An exam question never says "this is a hacktivist". It shows what happened, and you work it out.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="casefile" data-d="files"></div>
<div data-w="ask" data-d="askFlag"></div>` },
    { id: 'defend', title: 'The actor decides the defense', covers: [0, 2], html: `
<p class="lede">Now Marcus can answer the question from the start. The likely actor decides what to buy first.</p>
${T(['Actor', 'Helps most', 'Why'], [
  ['<b>Organized crime</b>', 'Offline backups, MFA, EDR', 'They want a quick payment. Make it slow and useless'],
  ['<b>Unskilled attacker</b>', 'Patches, a web application firewall, rate limits', 'Their tools know only old holes'],
  ['<b>Insider</b>', 'Least privilege, DLP, closing accounts on the last day', 'They may enter, so limit what they can reach'],
  ['<b>Accidental</b>', 'Training, warnings before sending, DLP', 'Nobody wants the damage, so a reminder helps'],
  ['<b>Hacktivist</b>', 'DDoS protection, a well patched website', 'They look for what the public can see'],
  ['<b>Competitor</b>', 'Access control and logs on designs and prices', 'They come for one special thing'],
  ['<b>State-sponsored, terrorist</b>', 'Separated networks, baselines, active search for traces', 'You can\'t keep everybody out, so notice them early'],
])}
<div class="callout note"><b>For Birchline Books</b> A small shop with card payments is a normal target for gangs, and everybody makes mistakes. So: offline backups first, then MFA and fewer permissions.</div>
<details class="deep"><summary>White, gray, and black hat <span class="tag">beyond</span></summary><div><ul class="dense">
<li><b>White hat:</b> tests with permission.</li>
<li><b>Gray hat:</b> no permission, but no wish to do harm.</li>
<li><b>Black hat:</b> no permission, and wants a gain or damage.</li></ul></div></details>` },
  ],
  traps: [
    'Insider means the person has real access. A stolen account does not turn an outsider into an insider.',
    'An employee who makes a mistake is an accidental actor, not a malicious insider.',
    'Hacktivists want a change, not money.',
    'Extortion always has a demand and a threat. Silent theft for sale is only financial.',
    'Ethical means with permission. Good intent alone is not enough.',
    'A simple attack does not prove an unskilled attacker.',
    'Notoriety needs an audience, and curiosity does not.',
    'Language or tools in malware point to an actor, but they can be planted.',
  ],
  cards: [
    ['What is a threat actor?', 'The person or group behind an attack, or behind a mistake that causes harm.'],
    ['Which actor works like a business and wants money?', 'Organized crime, also called a crime syndicate.'],
    ['What is an unskilled attacker?', 'Somebody who runs tools made by others without understanding them. Older name: script kiddie.'],
    ['What is a hacktivist?', 'Somebody who attacks to push a political or social cause.'],
    ['Who counts as an insider?', 'Anybody with real access: employees, contractors, and former employees whose accounts still work.'],
    ['What makes an actor accidental or unintentional?', 'No intent. The harm comes from a mistake.'],
    ['Which actor has the most money and patience?', 'State-sponsored.'],
    ['What is the older name for state-sponsored?', 'Nation-state.'],
    ['What does a terrorist want from a cyberattack?', 'Fear or harm for a cause, for example by stopping water or power.'],
    ['What does a competitor usually look for?', 'Intellectual property, prices, and offers.'],
    ['Name the three attributes of actors.', 'Internal or external, resources and funding, sophistication and capability.'],
    ['Extortion or financial: what is the difference?', 'Extortion is one way to get money: a demand under a threat.'],
    ['What is espionage?', 'Taking secrets quietly, often over a long time.'],
    ['What is intellectual property?', 'What a company has created: designs, source code, formulas.'],
    ['Influence or political?', 'Influence changes what people think. Political aims at a government, a party, or a law.'],
    ['What is an ideological motive?', 'Acting for a belief, such as religion, nature, or animal rights.'],
    ['Notoriety or curiosity?', 'Notoriety wants an audience. Curiosity only wants to know whether it works.'],
    ['What makes hacking ethical?', 'Written permission, clear limits, and a report to the owner.'],
    ['What is ransomware as a service?', 'The makers rent out their ransomware, and partners carry out the attacks. They share the money.'],
    ['What is a false flag?', 'Planted clues that point to somebody else.'],
    ['Which defense limits an insider best?', 'Least privilege, together with DLP and closing accounts on the last day.'],
    ['Which defense helps most against ransomware gangs?', 'Offline backups, together with MFA and EDR.'],
  ],
  quiz: [
    { q: 'A hospital finds all files encrypted and a note that demands payment in three days. A support chat is offered. Which actor is most likely?', o: ['A hacktivist', 'Organized crime', 'An unskilled attacker', 'A competitor'], a: 1, why: 'A demand for money and a support service point to a business. A hacktivist would ask for a change, not for money.' },
    { q: 'An employee sends a customer list to the wrong address and reports it at once. How is this actor classified?', o: ['Malicious insider', 'Hacktivist', 'Competitor', 'Unintentional'], a: 3, why: 'The employee is inside, but there was no intent. The quick report fits a mistake.' },
    { q: 'What do these lines most likely show?', x: 'GET /wp-login.php    404\nGET /phpmyadmin/     404\nGET /old/admin.asp   404\nUser-Agent: sqlmap/1.8', o: ['An unskilled attacker with a ready-made tool', 'A state-sponsored group with a zero-day', 'An insider who copies files', 'A customer who mistyped an address'], a: 0, why: 'A known tool guesses pages that the site does not have. A skilled group would first find out what runs there.' },
    { q: 'For eleven months, somebody copied small amounts of research data from a defense supplier. Nothing was destroyed or demanded. Which actor and motive fit best?', o: ['Organized crime, extortion', 'Hacktivist, ideological', 'State-sponsored, espionage', 'Unskilled attacker, notoriety'], a: 2, why: 'Patience, silence, and military research point to a state that wants secrets. A gang would have asked for money.' },
    { q: 'The website of an oil company shows a text about climate change. No data was taken. What is the most likely motive?', o: ['Ideological', 'Financial', 'Espionage', 'Revenge'], a: 0, why: 'The message serves a belief. For revenge, there would be a personal conflict with this one company.' },
    { q: 'An attacker uses the stolen password of an accountant and copies invoices. How should the actor be described?', o: ['Internal, because the account is internal', 'Internal, because invoices are internal data', 'External, because invoices have no value', 'External, because the person had no permission'], a: 3, why: 'The person counts, not the account. Somebody who had to steal a password was never trusted.' },
    { q: 'Which attribute explains best why some groups can use a flaw that nobody else knows?', o: ['Their position inside the company', 'Their resources and funding', 'Their wish for fame', 'Their political views'], a: 1, why: 'Finding or buying an unknown flaw is expensive. Money and staff make it possible.' },
    { q: 'A group threatens to publish stolen patient files unless a clinic pays. What is the motive called?', o: ['Influence', 'Notoriety', 'Extortion', 'Intellectual property'], a: 2, why: 'A demand under a threat is extortion. Notoriety would seek attention, not a payment.' },
    { q: 'A hacker breaks into a game company, posts pictures of it in three forums, and takes nothing. Which motive fits best?', o: ['Notoriety', 'Espionage', 'Extortion', 'Political'], a: 0, why: 'The posts seek an audience. Espionage would avoid any attention.' },
    { q: 'A company wants to limit the damage that an angry employee could do. Which measure helps most?', o: ['A stronger firewall to the internet', 'DDoS protection for the website', 'A spam filter for incoming mail', 'Access only to what each job needs'], a: 3, why: 'An insider is already behind the firewall. Least privilege limits what one account can reach.' },
    { q: 'Which two show that a penetration tester acts ethically?', o: ['The tester earns no money', 'There is a written permission', 'The tester keeps to the agreed limits', 'The tester uses only free tools', 'The tester finds no weakness'], a: [1, 2], why: 'Permission and agreed limits make the difference. Payment and tools have nothing to do with it.' },
    { q: 'What does this log most likely show?', x: '21:58 user=kmoss badge=in  door=Main\n22:10 user=kmoss download files=3900\n22:41 user=kmoss copy to=USB-DISK\nHR note: last day of kmoss is Friday', o: ['An outsider with a stolen password', 'An insider who takes data along', 'A backup that runs each night', 'A mistake in the wrong folder'], a: 1, why: 'The badge shows that the person was there. 3,900 files on a USB disk shortly before the last day are no accident.' },
    { q: 'A power company is attacked. A group claims it in a video and announces more, without any demand. What is the most likely goal?', o: ['Financial gain', 'General curiosity', 'Fear and chaos', 'Intellectual property'], a: 2, why: 'A public claim, danger to many people, and no demand fit fear and chaos. This is typical for terrorists.' },
    { q: 'Malware contains comments in a certain language. What should the analyst conclude?', o: ['It is a hint, but it could be planted', 'The attacker comes from that country for sure', 'The attack was sponsored by a state', 'The malware is not dangerous abroad'], a: 0, why: 'Clues in code can be false flags. They support a theory but prove nothing alone.' },
    { q: 'A furniture maker loses the drawings of a new chair. Two months later, another brand sells the same chair. What did the attacker want?', o: ['Influence', 'Notoriety', 'Revenge', 'Intellectual property'], a: 3, why: 'Designs are intellectual property. The rival profits from them, and that points to a competitor.' },
    { q: 'An online campaign spreads invented stories to change what voters think about a law. Which motive describes this best?', o: ['Extortion', 'Influence', 'General curiosity', 'Financial'], a: 1, why: 'The attackers want to change opinions. Nobody is threatened or asked for money.' },
  ],
};
