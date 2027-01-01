// Lesson 2.5b: physical, network, and application attacks. The log cases are drawn by fig-2-5a.js.
const C = { net: '#3451d1', ok: '#0e9f8e', id: '#8e4ec6', web: '#d4890b', bad: '#c8333b', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const WEB = ['Injection', 'Directory traversal', 'Forgery', 'Replay', 'Privilege escalation', 'Buffer overflow'];
const NET = ['On-path', 'Cache poisoning', 'Sniffing', 'Rogue device', 'Protocol downgrade', 'DDoS'];

const data = {
  start: {
    problem: 'The web log of the Birchline shop is full of odd requests. Marcus asks: "Were we attacked, or were we hacked?" Which line answers that?',
    idea: 'Every attack abuses something that is <b>trusted without a check</b>. Find what was trusted, and you know the name and the fix.',
    points: ['<b>In the building:</b> a person who looks right', '<b>On the network:</b> an answer that nobody verifies', '<b>In an application:</b> text that a visitor typed'],
    know: ['Name an attack from one line of a web or network log', 'Tell a failed try from one that worked', 'Follow an on-path attack and a poisoned name server step by step', 'Tell sniffing, spoofing, and on-path apart', 'Name the control that takes the abused trust away'],
  },
  askDoor: {
    q: 'The door log shows <b>one</b> badge at 08:14. The camera shows <b>two</b> people walking in. Which control would have stopped the second one?',
    o: [
      ['A longer PIN for each badge', false, 'The first person had a valid badge. What did the second one need?'],
      ['A privacy filter on the screens', false, 'That stops people from reading over a shoulder. This is about the door.'],
      ['An access vestibule that lets in one person at a time', true, 'Two doors with a small room between: the second opens only when the first is closed. The log alone can\'t see a second person.'],
      ['A camera with a better picture', false, 'The camera already showed both. Did it stop anybody?'],
    ],
  },
  path: {
    title: 'On-path: how somebody gets into the middle',
    intro: 'Each PC remembers which hardware address belongs to the gateway, its way out. It believes <b>any</b> answer. That is the abused trust.',
    vb: [700, 300],
    nodes: [
      { id: 'pc', x: 110, y: 70, label: 'WS-SALES-03', sub: '10.20.5.22' }, { id: 'sw', x: 330, y: 70, label: 'Switch' }, { id: 'gw', x: 520, y: 70, label: 'Gateway', sub: '10.20.5.1' },
      { id: 'web', x: 630, y: 230, label: 'Website' }, { id: 'bad', x: 330, y: 230, label: 'Attacker', sub: '10.20.5.66' },
    ],
    edges: [['pc', 'sw'], ['sw', 'gw'], ['sw', 'bad'], ['gw', 'web']],
    mobile: { vb: [330, 440], pos: { pc: [165, 40], sw: [165, 145], bad: [72, 255], gw: [250, 255], web: [250, 385] } },
    steps: [
      { ph: 'Normal', color: '#0e9f8e', path: ['pc', 'sw', 'gw', 'web'], l: 'Request', t: 'Lena opens a website. The traffic goes straight to the gateway and out.' },
      { ph: 'Normal', color: '#0e9f8e', path: ['web', 'gw', 'sw', 'pc'], l: 'Page', t: 'The page comes back the same way.' },
      { ph: 'The lie', color: '#c8333b', path: ['bad', 'sw', 'pc'], l: 'I am 10.20.5.1', t: 'The attacker sends a false ARP answer. Nobody asked, and the PC believes it. This is <b>spoofing</b>. No reply is needed.', subs: { pc: '!gateway = attacker' } },
      { ph: 'The lie', color: '#c8333b', path: ['bad', 'sw', 'gw'], l: 'I am 10.20.5.22', t: 'The same lie to the gateway, so that the way back is caught too.', subs: { gw: '!PC = attacker' } },
      { ph: 'In the middle', color: '#8e4ec6', path: ['pc', 'sw', 'bad'], l: 'Request', t: 'Lena opens a website again. Now the request goes to the attacker first, who can <b>read and change</b> it.' },
      { ph: 'In the middle', color: '#8e4ec6', path: ['bad', 'sw', 'gw', 'web'], l: 'Passed on', t: 'The attacker sends it on, so that everything seems to work.' },
      { ph: 'In the middle', color: '#8e4ec6', path: ['web', 'gw', 'sw', 'bad'], l: 'Page', t: 'The answer also goes to the attacker first.' },
      { ph: 'In the middle', color: '#8e4ec6', path: ['bad', 'sw', 'pc'], l: 'Page', t: 'Lena sees the page. If the attacker breaks open TLS, the browser shows a <b>certificate warning</b>. Take it seriously.' },
    ],
  },
  askPath: {
    q: 'An attacker sits in the middle and records everything between Lena and the bank. The connection uses TLS, and Lena saw <b>no warning</b>. What does the attacker get?',
    o: [
      ['The password, because the traffic passes through', false, 'It passes, but in which form? What would the browser do with a false certificate?'],
      ['Nothing at all, not even the address of the bank', false, 'The attacker still sees who talks to whom, and how much. What stays closed?'],
      ['Which site was visited, but not the content', true, 'TLS encrypts the content and checks the certificate. That is why attackers try a <b>downgrade</b> or hope that people ignore the warning.'],
      ['The content, but not a copy of it', false, 'A recording is a copy. What do you see when you record encrypted text?'],
    ],
  },
  dns: {
    title: 'Cache poisoning: one lie for everybody',
    intro: 'A resolver asks once and remembers the answer. If a false answer is remembered, <b>everyone</b> who asks it gets the lie.',
    vb: [700, 310],
    nodes: [
      { id: 'dana', x: 100, y: 60, label: 'Dana' }, { id: 'lena', x: 100, y: 240, label: 'Lena' }, { id: 'res', x: 340, y: 60, label: 'Resolver', sub: 'cache empty' },
      { id: 'real', x: 590, y: 60, label: 'Real name server', sub: '192.0.2.53' }, { id: 'bad', x: 590, y: 240, label: 'Attacker', sub: 'fake site 203.0.113.9' },
    ],
    edges: [['dana', 'res'], ['lena', 'res'], ['res', 'real'], ['res', 'bad'], ['dana', 'bad']],
    mobile: { vb: [330, 430], pos: { lena: [65, 45], real: [245, 45], res: [165, 155], dana: [65, 270], bad: [240, 380] } },
    steps: [
      { ph: 'Question', color: '#3451d1', path: ['dana', 'res'], l: 'parcels.example?', t: 'Dana needs the address of a supplier.' },
      { ph: 'Question', color: '#3451d1', path: ['res', 'real'], l: 'parcels.example?', t: 'The resolver does not know it and asks the real name server.' },
      { ph: 'The lie', color: '#c8333b', path: ['bad', 'res'], l: '203.0.113.9', t: 'The attacker answers <b>first</b>, in the name of the real server, and guesses the number of the question. The resolver stores it.', subs: { res: '!203.0.113.9' } },
      { ph: 'The lie', color: '#c8333b', path: ['real', 'res'], l: '192.0.2.57', t: 'The right answer comes too late and is thrown away.' },
      { ph: 'Damage', color: '#8e4ec6', path: ['res', 'dana'], l: '203.0.113.9', t: 'Dana gets the false address.' },
      { ph: 'Damage', color: '#8e4ec6', path: ['dana', 'bad'], l: 'Sign in', t: 'Dana typed the right name, and lands on the fake site.' },
      { ph: 'Damage', color: '#8e4ec6', path: ['bad', 'dana'], l: 'Fake page', t: 'It looks real. Only the certificate does not fit.' },
      { ph: 'Next victim', color: '#8e4ec6', path: ['lena', 'res'], l: 'parcels.example?', t: 'Lena asks later. The attacker does nothing more.' },
      { ph: 'Next victim', color: '#8e4ec6', path: ['res', 'lena'], l: '203.0.113.9', t: 'The lie comes from the cache, until its time to live ends or somebody <b>flushes the cache</b>.' },
    ],
  },
  askDns: {
    q: 'Only <b>one</b> PC opens a fake page for the bank. All other PCs in the office get the right one. Which cause fits?',
    o: [
      ['The cache of the office resolver is poisoned', false, 'Then everybody who asks this resolver would get the lie. How many are hit?'],
      ['The hosts file or the DNS setting of this PC was changed', true, 'The lie is on this PC only. So look there first, before you flush the cache of the resolver.'],
      ['The registrar account of the bank was hijacked', false, 'That changes the real record for the whole world. Who else would see it?'],
      ['The bank is under a DDoS attack', false, 'Then nobody would get an answer, not a false one.'],
    ],
  },
  askFlood: {
    q: 'A flood fills the whole internet line of Birchline Books. Marcus wants a rule on <b>fw01</b> that drops it. Why does that not help?',
    o: [
      ['Firewalls can\'t drop traffic from many addresses', false, 'They can, if they get to it. Where is the traffic jam?'],
      ['The firewall would block real customers too', false, 'Possible, but that is not the main problem. Which side of fw01 is full?'],
      ['The line in front of the firewall is already full', true, 'The rule works, but too late. The flood must be stopped <b>before</b> the line: at the provider or at a DDoS protection service.'],
      ['The attackers would notice it and stop', false, 'That would be good. Think about where the packets are when fw01 sees them.'],
    ],
  },
  line: {
    title: 'A web server line, taken apart', rows: [
      ['Who', '198.51.100.23', 'The address of the visitor. It can be a proxy or a hacked PC.', C.off],
      ['When', '10:09:02', 'Many requests in one second mean a tool, not a person.', C.net],
      ['What', 'GET /download?file=..%2f..%2fetc%2fpasswd', 'The part after <code>?</code> comes from the visitor. <b>Attacks are found here.</b>', C.web],
      ['Status', '200', '200 sent, 302 sent on, 403 refused, 404 not found, 500 the program failed.', C.bad],
      ['Size', '1874', 'Compare it with a normal answer. A strange size is often the best clue.', C.id],
    ],
    end: 'A 200 is a reason to look, not a proof. And a 500 can mean that the attack reached the program.',
  },
  example: {
    title: 'The printer page', q: 'An old printer server has a web page that pings an address. The log looks odd. This case is made up.',
    rows: [
      ['<code>GET /ping?host=192.0.2.1</code> 200 412', 'This is what the page is for. An answer has about 412 bytes.', 'Keep it as the <b>normal</b> case.'],
      ['<code>GET /ping?host=192.0.2.1%27</code> 500 120', '<code>%27</code> is a quote. The program failed on it, so it does something with the text. Somebody is testing.', 'Not a hit yet. Watch this address.'],
      ['<code>GET /ping?host=192.0.2.1;whoami</code> 200 431', ['A semicolon starts a <b>second command</b>.', 'Status 200, so it was accepted', '19 bytes more than normal: a user name?'], 'This is the line. Compare it with the normal one.'],
      ['The page passes the text straight to the operating system.', 'The server trusted text from a visitor. That makes it <b>injection</b>, here of a command.', 'Take the page offline. The fix: accept only an address, and nothing else.'],
    ],
    end: 'know the normal line, find the one that differs in text <b>and</b> in size, then ask what the server did with the text.',
  },
  cases: {
    title: 'Find the line that did it', hint: 'Six drills, practice data', ask: 'Which attack is it?', scroll: true, names: WEB,
    end: 'These drills are made up. The lines are shortened, but they look like this in real logs.',
    cases: [
      { id: '25b-sql', t: 'Search', q: 'Web log of the shop. Tap the line where the attack <b>worked</b>, and name it.', name: 'Injection', want: [6],
        lines: ['192.0.2.44 10:01:12 "GET /product?id=7" 200 4102', '192.0.2.44 10:01:40 "GET /cart" 200 2210', '198.51.100.23 10:02:03 "GET /product?id=7" 200 4102', '198.51.100.23 10:02:07 "GET /product?id=7%27" 500 312', '198.51.100.23 10:02:09 "GET /product?id=7%27--" 500 312', '203.0.113.80 10:02:10 "GET /product?id=12" 200 3987', '198.51.100.23 10:02:11 "GET /product?id=7%27%20OR%20%271%27=%271" 200 88412', '192.0.2.44 10:02:30 "GET /checkout" 302 0', '203.0.113.80 10:02:51 "GET /product?id=13" 200 4055'],
        near: { 2: 'The same page as any customer gets: 4,102 bytes. The attacker looks at the normal answer first.', 3: 'A test: a quote made the program fail. The attacker learned something, but got no data yet.', 4: 'Still a test. Status 500 and only 312 bytes. Look for the first try that brought something back.', 7: '302 sends the customer on to the payment page. That is normal.' },
        not: { 'Directory traversal': 'No file name and no ../ here. What does the text after id= do?', Forgery: 'The visitor asks for this directly. Which language uses quotes and OR?' }, tip: 'Read the text after id=. %27 is a quote and %20 a space.', look: 'Compare the sizes. A product page has about 4,000 bytes.', note: '<code>7\' OR \'1\'=\'1</code> is true for every row, so the database sent 88 KB, not 4. The fix is a <b>parameterized query</b>: the input can then never become a command.' },
      { id: '25b-dir', t: 'Download', q: 'Web log of the shop. Tap the line where the attack <b>worked</b>, and name it.', name: 'Directory traversal', want: [6],
        lines: ['192.0.2.61 10:08:31 "GET /download?file=terms.pdf" 200 48200', '198.51.100.23 10:08:55 "GET /download?file=terms.pdf" 200 48200', '198.51.100.23 10:08:57 "GET /download?file=..%2fpasswd" 404 210', '198.51.100.23 10:08:58 "GET /download?file=..%2f..%2fpasswd" 404 210', '198.51.100.23 10:08:59 "GET /admin" 403 180', '192.0.2.61 10:09:00 "GET /download?file=returns.pdf" 200 39114', '198.51.100.23 10:09:02 "GET /download?file=..%2f..%2f..%2fetc%2fpasswd" 200 1874', '198.51.100.23 10:09:05 "GET /download?file=..%2f..%2f..%2fetc%2fshadow" 403 180', '192.0.2.61 10:09:20 "GET /cart" 200 2210'],
        near: { 1: 'A normal download. This shows how the page works.', 2: '404: the path was wrong, so nothing was found. Go on.', 3: '404 again. One step further up, and still wrong.', 4: '403: refused. That is the server doing its job.', 7: 'The same trick, but refused with 403. Which file did they get before?' },
        not: { Injection: 'Close, because the input is bad here too. But it does not become a command. It becomes a <b>path</b>.', 'Privilege escalation': 'The visitor did not get more rights. The server read a file outside its folder.' }, tip: '%2f is a slash. So what does ..%2f..%2f mean?', look: 'Look for the strange request that has status 200.', note: '<code>../</code> climbs out of the web folder. The server sent 1,874 bytes of the user list. The fix: give each file a number, and accept only numbers that exist.' },
      { id: '25b-ssrf', t: 'Preview', q: 'The shop can load a cover picture from a link. Tap the line that <b>abuses the server</b>, and name the attack.', name: 'Forgery', want: [4],
        lines: ['192.0.2.70 11:20:04 "GET /preview?url=https://covers.example/81.jpg" 200 20411', '192.0.2.70 11:20:31 "GET /preview?url=https://covers.example/82.jpg" 200 19877', '198.51.100.40 11:21:02 "GET /preview?url=https://covers.example/1.jpg" 200 21006', '198.51.100.40 11:21:15 "GET /preview?url=http://10.20.1.30/" 504 0', '198.51.100.40 11:21:29 "GET /preview?url=http://169.254.169.254/latest/meta-data/" 200 1480', '192.0.2.70 11:22:10 "GET /preview?url=https://covers.example/83.jpg" 200 20120'],
        near: { 2: 'A normal picture. The attacker checks how the page works.', 3: 'The same idea: an inside address. But 504 and 0 bytes mean that nothing came back.' },
        not: { Injection: 'The text does not become a command. It becomes an <b>address</b> that the server visits. Who is tricked?', 'Directory traversal': 'No ../ here. The server does not read a file. It makes a request.', Replay: 'Nothing is sent a second time. What does the server do with the address?' }, tip: 'Who fetches the page behind url=? The visitor or the server?', look: 'Look for an address that no picture would have.', note: 'This is server-side request forgery. The server asked 169.254.169.254, where cloud servers get their settings and sometimes keys. The fix: a list of allowed targets.' },
      { id: '25b-replay', t: 'Payment', q: 'Log of the payment service. A customer paid once and was charged twice. Tap the line that <b>should have been refused</b>.', name: 'Replay', want: [4],
        lines: ['14:02:10 txn=88212 from=192.0.2.44 amount=18.50 nonce=5e01 signature=ok accepted', '14:02:41 txn=88213 from=192.0.2.61 amount=49.00 nonce=71ac signature=ok accepted', '14:03:05 txn=88214 from=192.0.2.61 amount=49.00 nonce=9b30 signature=ok accepted', '14:05:12 txn=88215 from=192.0.2.80 amount=12.00 nonce=c4d7 signature=bad refused', '14:19:47 txn=88213 from=198.51.100.40 amount=49.00 nonce=71ac signature=ok accepted', '14:20:30 txn=88216 from=192.0.2.90 amount=33.25 nonce=02ef signature=ok accepted'],
        near: { 1: 'This is the real payment. Something later looks exactly like it.', 2: 'The same amount, but a new number and a new nonce. This customer bought two books.', 3: 'This one was refused, so it did no harm. A bad signature means that something was changed.' },
        not: { Forgery: 'Nothing was made up. The message is real, and so is its signature. What is wrong with it?', 'Privilege escalation': 'Nobody got more rights. Compare the lines with the nonce 71ac.' }, tip: 'Is the bad message false, or is it real but old?', look: 'A nonce is a number that may be used only once. Compare them.', note: 'A recorded message was sent again, 17 minutes later from another address. The signature is right, because nothing was changed. The fix: refuse a nonce that was already used.' },
      { id: '25b-arp', t: 'Office', names: NET, q: 'Packets in the sales office, and a call from Lena. Tap the line that puts the attacker <b>in the way</b>, and name the attack.', name: 'On-path', want: [3],
        lines: ['09:13:20 ARP, Request who-has 10.20.5.1 tell 10.20.5.22', '09:13:20 ARP, Reply 10.20.5.1 is-at 00:11:22:aa:bb:01', '09:13:58 ARP, Reply 10.20.5.31 is-at 00:11:22:aa:bb:31', '09:14:02 ARP, Reply 10.20.5.1 is-at 00:11:22:cc:dd:66', '09:14:04 ARP, Reply 10.20.5.1 is-at 00:11:22:cc:dd:66', '09:15:30 Help desk: Lena sees a certificate warning on every website'],
        near: { 0: 'A normal question: who has the address of the gateway?', 1: 'The right answer from the real gateway. Compare it with the later ones.', 2: 'A normal answer for another PC.', 4: 'The lie is repeated so that the PC does not forget it. Which line was the first?', 5: 'This is the result. What changed one minute before?' },
        not: { Sniffing: 'Sniffing only listens. Here somebody sends false answers.', 'Rogue device': 'There may be a strange device. But which word describes where it now stands?', 'Cache poisoning': 'ARP keeps a table too, but the exam uses this name for DNS. Where does Lena\'s traffic go now?' }, tip: 'All of Lena\'s traffic now passes through one computer. Which name says that?', look: 'The gateway has one hardware address. When does it change?', note: 'The address of the gateway moves to another device, so all traffic goes through it. Spoofing is the tool, and on-path is the position. Dynamic ARP inspection on the switch stops it.' },
      { id: '25b-dns', t: 'Names', names: NET, q: 'Log of the office resolver. Tap the line where the <b>lie was stored</b>, and name the attack.', name: 'Cache poisoning', want: [5],
        lines: ['10:02:11 client=10.20.5.22 query=parcels.example answer=192.0.2.57 (cache)', '10:07:30 parcels.example expired, asking 192.0.2.53, question id=51877', '10:07:30 reply from=192.0.2.53 id=4410 answer=203.0.113.9 wrong id, ignored', '10:07:30 reply from=192.0.2.53 id=4411 answer=203.0.113.9 wrong id, ignored', '10:07:30 (6,214 more replies with a wrong id)', '10:07:31 reply from=192.0.2.53 id=51877 answer=203.0.113.9 ttl=86400 stored', '10:07:31 reply from=192.0.2.53 id=51877 answer=192.0.2.57 ttl=300 too late, ignored', '10:08:02 client=10.20.5.17 query=parcels.example answer=203.0.113.9 (cache)', '10:09:14 client=10.20.5.22 query=parcels.example answer=203.0.113.9 (cache)'],
        near: { 2: 'A guess with the wrong number. The resolver ignored it. Which guess was right?', 3: 'Another wrong guess. Go on.', 4: 'Thousands of guesses are the alarm. But they were ignored.', 6: 'This is the <b>right</b> answer, and it came too late.', 7: 'Dana already gets the lie. When was it stored?', 8: 'Lena already gets the lie. When was it stored?' },
        not: { 'On-path': 'The attacker is not between the two. The answers were guessed from outside.', DDoS: 'Many packets, but the service still works. It works with a false answer.', 'Rogue device': 'The replies claim to come from the real server. No new device was found.' }, tip: 'What does the resolver now remember, and who gets it?', look: 'Look for the word stored, and compare the two addresses.', note: 'One guess had the right number and came first. The lie stays for 86,400 seconds, one day. Flush the cache now. DNSSEC lets the resolver check who signed an answer.' },
    ],
  },
  match: {
    title: 'One trace, one name', pairs: [
      ['48,000 half-open connections from 9,400 addresses', 'DDoS'],
      ['Client offers TLS 1.3, both agree on TLS 1.0', 'Protocol downgrade'],
      ['DHCP offer from 10.20.5.200, but the server is 10.20.1.5', 'Rogue device'],
      ['Program crashes after an input of 9,000 letters A', 'Buffer overflow'],
      ['guest4417 gives itself the role admin', 'Privilege escalation'],
      ['A bulky extra reader on the card terminal', 'Skimming'],
    ],
  },
  askForge: {
    q: 'Dana is signed in to the bank and opens a prize website in another tab. Seconds later, the bank gets a real request <b>from Dana\'s browser</b> to change the email address. Why does the bank accept it?',
    o: [
      ['The prize site knows Dana\'s password', false, 'It does not need it. What does the browser add to every request to the bank?'],
      ['The browser sends the bank\'s cookie along by itself', true, 'The bank sees a signed-in user and trusts the cookie. An anti-CSRF token helps: a secret that only the bank\'s own page knows.'],
      ['The connection was not encrypted', false, 'It was. The request is valid, but who wanted it?'],
      ['The bank\'s server was tricked into a request', false, 'That is the other kind of forgery. Which program sent this one?'],
    ],
  },
  recall: { id: '25b', items: [
    ['What is the difference between sniffing, spoofing, and on-path?', ['Each one goes a step further:', '<b>Sniffing:</b> only listens', '<b>Spoofing:</b> pretends to be somebody else', '<b>On-path:</b> stands between two sides, and can read and change']],
    ['Why does one poisoned cache hit many people?', 'The resolver remembers the false answer and gives it to everyone who asks, until its time to live ends.'],
    ['A line contains ../ and status 200. What do you check next?', 'The size, compared with a normal answer. Then what was in the file, and which passwords or keys must be changed.'],
    ['Why does a signature not stop a replay?', 'The message was not changed, so the signature is still right. Only a nonce, a time stamp, or a sequence number shows that it is old.'],
    ['What do injection, directory traversal, and buffer overflow have in common?', 'The program trusts input. It becomes a command, a path, or more data than fits. So the program must check what it accepts.'],
  ] },
};

export default {
  id: '2-5b', minutes: 45,
  summary: 'Recognize physical, network, and web attacks by the line they leave in a log. You find the one line that worked in six drills.',
  data,
  widgets: { evidence: (el, d) => import('./fig-2-5a.js').then(m => m.evidence(el, d)) },
  sections: [
    { id: 'phys', title: 'Attacks in the building', covers: [0], html: `
<p class="lede">The simplest attacks need no computer. They abuse politeness, a good view, or a weak door.</p>
${T(['Attack', 'How', 'Sign', 'Stops it'], [
  ['<b>Tailgating</b>', 'Follows somebody through a door', 'One badge, two people on camera', 'Access vestibule, guard, staff who ask'],
  ['<b>Shoulder surfing</b>', 'Watches a screen or a keyboard', 'None in any log', 'Privacy filter, position of the desk'],
  ['<b>Skimming</b>', 'A hidden reader on top of a real one copies cards', 'Loose or bulky reader, fraud after one terminal', 'Check terminals, use chip or contactless'],
  ['<b>Forced entry</b>', 'Breaks a door, a window, or a lock', '<code>door B2 FORCED OPEN 02:41 no badge</code>', 'Alarm, strong locks, light, cameras'],
])}
<div class="callout note"><b>Tailgating or piggybacking?</b> With tailgating, the person in front does not know or agree. If they hold the door, many books call it piggybacking. <span class="tag">beyond</span></div>
<div data-w="ask" data-d="askDoor"></div>` },
    { id: 'path', title: 'Listen, pretend, stand between', covers: [1], html: `
<p class="lede">Three names that get mixed up. Each one builds on the one before.</p>
${T(['', 'Sniffing', 'Spoofing', 'On-path'], [
  ['<b>What it does</b>', 'Reads packets that pass by', 'Fakes an identity: IP, MAC, ARP, email, or phone number', 'Sits between two sides, reads <b>and changes</b>'],
  ['<b>Trace</b>', 'Usually none, because it is silent', 'One address suddenly has a new owner', 'Certificate warnings, a changed gateway'],
  ['<b>Stops it</b>', 'Encryption', 'Checks on the switch, signed answers', 'TLS with a certificate check, VPN, dynamic ARP inspection'],
])}
<ul><li><b>ARP</b> finds the hardware address (MAC address) that belongs to an IP address. It has no check at all.</li>
<li><b>On-path</b> is the new name for what older books call <b>man-in-the-middle</b>.</li></ul>
<div data-w="pflow" data-d="path"></div>
<div data-w="ask" data-d="askPath"></div>` },
    { id: 'dns', title: 'Attacks on names', covers: [1], html: `
<p class="lede">People type names, and computers use addresses. Whoever controls the translation decides where people land. The exam calls these <b>DNS attacks</b>.</p>
<div data-w="pflow" data-d="dns"></div>
<h3>Four attacks on names</h3>
${T(['Attack', 'What is changed', 'Who is hit', 'Stops it'], [
  ['<b>Cache poisoning</b>', 'The memory of a resolver', 'Everyone who uses this resolver', 'DNSSEC, random ports, flush the cache'],
  ['<b>DNS hijacking</b>', 'The real record at the registrar, or the DNS setting of a device', 'The whole world, or one device', 'MFA at the registrar, managed settings'],
  ['<b>DNS tunneling</b>', 'Nothing. Data hides inside the questions', 'The company whose data leaves', 'Alarm on long, odd, frequent names'],
  ['<b>DNS amplification</b>', 'Nothing. Servers are used for a flood', 'The target of the flood', 'Name servers that answer only their own users'],
])}
<p>Tunneling looks like this, thousands of times from one PC:</p>
<pre class="code">query=4d5a90000300.a8f1c2.exfil.example type=TXT</pre>
<div data-w="ask" data-d="askDns"></div>` },
    { id: 'flood', title: 'Flood, downgrade, and rogue', covers: [1], html: `
<p class="lede">DDoS and two more network attacks. Each one has a trace that you can spot in one line.</p>
${T(['Attack', 'How', 'Trace', 'Stops it'], [
  ['<b>DDoS</b>', 'Many computers flood one target. With only <b>one</b> source it is a DoS', '<code>SYN_RECV 48,211 from 9,400 sources</code>', 'Protection at the provider or CDN, rate limits, SYN cookies'],
  ['<b>Protocol downgrade</b>', 'Forces both sides to use an old, weak version', '<code>offered TLS1.3, agreed TLS1.0</code>', 'Turn old versions off, HSTS'],
  ['<b>Rogue</b>', 'A device or service that acts like a real one', '<code>DHCPOFFER from 10.20.5.200</code>, not from the real server', 'DHCP snooping, 802.1X, WIPS'],
])}
<ul><li><b>Rogue access point:</b> any Wi-Fi device that nobody approved.</li>
<li><b>Evil twin:</b> a rogue access point with the <b>same name</b> as yours. <span class="tag">beyond</span></li></ul>
<p>See a flood, a rogue server, and a false ARP answer packet by packet in the <a href="#packets">packet lab</a>.</p>
<h3>Three ways to flood</h3>
<ul><li><b>Volumetric:</b> fills the line with traffic, such as a UDP flood.</li>
<li><b>Protocol:</b> fills the connection table of a firewall or server, such as a SYN flood.</li>
<li><b>Application layer:</b> few requests, but costly ones, such as a search that takes seconds.</li></ul>
<div class="callout note"><b>Reflected and amplified</b> The attacker asks many servers in the <b>name of the victim</b>. All answers go to the victim. Amplified means that each answer is much larger than the question. <span class="tag">beyond</span></div>
<div data-w="ask" data-d="askFlood"></div>` },
    { id: 'web', title: 'Read a web server line', covers: [2], html: `
<p class="lede">A web application takes text from strangers. Every attack in this part is text that does more than it should.</p>
<pre class="l25b-line">198.51.100.23 10:09:02 "GET /download?file=..%2f..%2fetc%2fpasswd" 200 1874</pre>
<div data-w="steps" data-d="line"></div>
<h3>Codes in the text</h3>
<p>Web addresses write special characters as <code>%</code> and two digits or letters. These are enough:</p>
${T(['Code', 'Means', 'Think of'], [
  ['<code>%27</code>', 'A quote', 'SQL injection'],
  ['<code>%20</code>', 'A space', 'Any command'],
  ['<code>%3B</code>', 'A semicolon', 'A second command'],
  ['<code>%3C</code>, <code>%3E</code>', '&lt; and &gt;', 'Cross-site scripting (XSS)'],
  ['<code>%2f</code>, <code>%2e</code>', 'A slash and a dot, so <code>%2e%2e%2f</code> is <code>../</code>', 'Directory traversal'],
  ['<code>%252e</code>', '<code>%2e</code>, encoded twice', 'Somebody wants to slip past a filter'],
])}
<div data-w="worked" data-d="example"></div>` },
    { id: 'apps', title: 'Six attacks on applications', covers: [2], html: `
<p class="lede">Ask what the input turned into, and you have the name.</p>
${T(['Attack', 'What happens', 'Trace', 'Stops it'], [
  ['<b>Injection</b>', 'Input becomes a <b>command</b>: SQL, operating system, LDAP, or a script', '<code>\' OR \'1\'=\'1</code>, <code>UNION SELECT</code>, <code>;whoami</code>', 'Parameterized queries, input checks. A WAF is an extra layer'],
  ['<b>Directory traversal</b>', 'Input becomes a <b>path</b> out of the web folder', '<code>../../etc/passwd</code>', 'Accept only known file names'],
  ['<b>Buffer overflow</b>', 'Input is <b>longer</b> than its place in memory and runs over into the next one', 'Very long input, then a crash: <code>exception 0xc0000005</code>', 'Length checks, memory-safe languages, patches. Also ASLR and DEP in the system'],
  ['<b>Replay</b>', 'A valid message is recorded and sent <b>again</b>', 'The same nonce twice', 'Nonce, time stamp, short-lived tokens'],
  ['<b>Privilege escalation</b>', 'A user gets rights that were never given', '<code>event=4732 member added to Administrators</code>', 'Least privilege, checks on the server, patches'],
  ['<b>Forgery</b>', 'A trusted browser or server sends a request that <b>somebody else</b> wrote', 'A foreign referer, or an inside address as target', 'Tokens, SameSite cookies, allowed targets'],
])}
<h3>Pairs that the exam likes</h3>
${T(['Pair', 'First', 'Second'], [
  ['<b>Injection</b>', '<b>SQL injection</b> attacks the database', '<b>Cross-site scripting (XSS)</b> runs in the browser of other visitors'],
  ['<b>Privilege escalation</b>', '<b>Vertical:</b> a user becomes an administrator', '<b>Horizontal:</b> a user sees the data of another user, such as <code>/invoice/1002</code>'],
  ['<b>Forgery</b>', '<b>Cross-site request forgery (CSRF):</b> tricks the <b>browser</b> of a signed-in user', '<b>Server-side request forgery (SSRF):</b> tricks the <b>server</b> into a request'],
  ['<b>Forgery:</b> the abused trust', 'CSRF: the site trusts the cookie', 'SSRF: the inside network trusts the server'],
])}
<div data-w="ask" data-d="askForge"></div>` },
    { id: 'drills', title: 'Six drills', covers: [1, 2], html: `
<p class="lede">Read the log like in the printer case: normal line first, then tests, then the hit.</p>
<div data-w="evidence" data-d="cases"></div>
<div data-w="matcher" data-d="match"></div>
<div class="callout trap"><b>Exam trap</b> HTTPS does not stop injection. It protects the way to the server, and the attack travels safely inside it.</div>
<p>Want to do it yourself? The <a href="#breakin">break-in labs</a> let you try injection, directory traversal, and request forgery on a practice shop.</p>` },
  ],
  traps: [
    'Status 200 on an attack is a reason to look. Compare the size before you call it a success.',
    'Sniffing only listens. On-path can also change the traffic.',
    'Cache poisoning hits everyone behind one resolver. A changed hosts file hits one PC.',
    'A firewall at the office can\'t stop a flood that already fills the line.',
    'CSRF tricks the browser of a user. SSRF tricks the server.',
    'Directory traversal reads a file. Injection makes the server run something.',
    'A replay has a valid signature, because nothing was changed.',
    'HTTPS does not protect an application from bad input.',
  ],
  cards: [
    ['One badge, two people on camera. Which attack?', 'Tailgating.'],
    ['What stops tailgating best?', 'An access vestibule that lets in one person at a time.'],
    ['What is skimming?', 'A hidden reader on top of a real card reader copies cards.'],
    ['What stops shoulder surfing?', 'A privacy filter and a screen that faces the wall.'],
    ['DoS or DDoS: what is the difference?', 'One source or many sources.'],
    ['Name three kinds of DDoS.', 'Volumetric, protocol, and application layer.'],
    ['What is a protocol downgrade?', 'The attacker forces both sides to use an old, weak version, such as TLS 1.0.'],
    ['What is a rogue DHCP server?', 'An unapproved server that hands out network settings, such as a false gateway.'],
    ['What is an evil twin?', 'A rogue access point with the same name as the real Wi-Fi.'],
    ['Why does sniffing leave no trace?', 'It is passive. It only reads what passes by.'],
    ['What is ARP spoofing used for?', 'To get into an on-path position between a PC and its gateway.'],
    ['What is the older name for an on-path attack?', 'Man-in-the-middle.'],
    ['What is DNS cache poisoning?', 'A false answer is stored in a resolver, so everyone who asks it is sent to the wrong place.'],
    ['What do you do first after cache poisoning?', 'Flush the cache of the resolver.'],
    ['What is DNS tunneling?', 'Data is hidden inside DNS questions to get it out of a network.'],
    ['What stops SQL injection best?', 'Parameterized queries.'],
    ['What does %27 mean in a web log?', 'A quote. It can be a test for SQL injection.'],
    ['What does ../ in a request point to?', 'Directory traversal.'],
    ['What is a buffer overflow?', 'More data than the memory space holds runs over into the next one.'],
    ['What is a nonce?', 'A number that may be used only once. It stops replays.'],
    ['Vertical or horizontal: a customer opens the invoice of another customer.', 'Horizontal privilege escalation.'],
    ['What is CSRF?', 'A foreign site makes the browser of a signed-in user send a request.'],
    ['What is SSRF?', 'The attacker makes a server send a request, often to an inside address.'],
    ['Where does cross-site scripting run?', 'In the browser of the visitor.'],
  ],
  quiz: [
    { q: 'What does this line show?', x: 'GET /item?id=5%27%20OR%201=1-- 200 91044\n(normal answer: about 3,900 bytes)', o: ['A directory traversal that was refused', 'An SQL injection that probably worked', 'A buffer overflow in the web server', 'A normal search by a customer'], a: 1, why: 'The quote and OR 1=1 make a condition that is always true. The answer is more than 20 times larger than normal.' },
    { q: 'All users of one office reach a fake bank site, although they type the right name. PCs in another office with another resolver are fine. What happened most likely?', o: ['DNS cache poisoning', 'A rogue access point at the bank', 'A buffer overflow in the browser', 'A changed hosts file on one PC'], a: 0, why: 'Everyone behind one resolver gets the same false answer. A hosts file would affect only the PC on which it was changed.' },
    { q: 'Several users see certificate warnings on every site. What does the output suggest?', x: '08:58 10.0.4.1 is-at 00:11:22:aa:bb:01\n09:02 10.0.4.1 is-at 00:11:22:cc:dd:77\n(10.0.4.1 is the gateway)', o: ['A SYN flood against the gateway', 'An expired certificate on one site', 'Data hidden in DNS questions', 'An on-path attack'], a: 3, why: 'The address of the gateway moved to another device, so the traffic now passes through it. ARP spoofing did this. One expired certificate would affect one site only.' },
    { q: 'Which control most directly prevents SQL injection?', o: ['TLS on the web server', 'A longer database password', 'Parameterized queries', 'A privacy filter'], a: 2, why: 'With a parameterized query, input is always data and never part of the command. TLS only protects the way to the server.' },
    { q: 'An online shop is unreachable. The provider reports 40 Gbps from 60,000 addresses, and the line of the shop holds 1 Gbps. What should the shop do?', o: ['Turn on DDoS protection at the provider', 'Add a deny rule for these addresses on its own firewall', 'Restart the web server', 'Give the web server more memory'], a: 0, why: 'The line itself is full, so the traffic must be dropped before it. A rule on the own firewall comes too late.' },
    { q: 'What did the attacker do?', x: 'GET /doc?f=guide.pdf          200 51200\nGET /doc?f=../passwd          404 209\nGET /doc?f=../../etc/passwd   200 1911', o: ['Guessed the password of a user', 'Read a file outside the web folder', 'Changed the role of a user account', 'Sent a recorded message once more'], a: 1, why: 'The ../ parts climb out of the folder, and the last try brought 1,911 bytes. This is directory traversal.' },
    { q: 'A payment message was accepted twice. Both copies have the same content and a valid signature. What was missing?', o: ['Encryption with a longer key', 'A signature from both sides', 'A second firewall in front', 'A nonce in each message'], a: 3, why: 'This is a replay. The message was not changed, so neither encryption nor the signature shows that it is old.' },
    { q: 'A user opens a forum while signed in to a shop. The forum page silently makes the browser send an order to the shop. Which attack is this?', o: ['Server-side request forgery', 'DNS hijacking', 'Cross-site request forgery', 'Privilege escalation'], a: 2, why: 'The browser of the signed-in user is tricked and sends its cookie along. In server-side forgery, the server makes the request.' },
    { q: 'What is the most likely purpose of this request to a cloud server?', x: 'GET /fetch?url=http://169.254.169.254/\n    latest/meta-data/   200 1480', o: ['To make the server ask for its own cloud settings', 'To slow the server down with a flood of requests', 'To load a picture from the server of a partner', 'To test whether the server can be reached from outside'], a: 0, why: 'That address gives a cloud server its settings, and sometimes keys. The attacker can\'t reach it, but the server can. This is SSRF.' },
    { q: 'Clients in one office get the wrong gateway. A packet capture shows DHCP offers from two servers, one of them unknown. What should the technician turn on?', o: ['DNSSEC on the office resolver', 'DHCP snooping on the switches', 'A web application firewall', 'Full disk encryption on the PCs'], a: 1, why: 'The unknown server is a rogue. DHCP snooping lets offers in only from the ports of approved servers.' },
    { q: 'Several customers report card fraud. All of them paid at the same terminal, and its card slot sticks out more than the others. What is this?', o: ['Shoulder surfing', 'Tailgating', 'Skimming', 'Sniffing'], a: 2, why: 'A second reader on top of the real one copies the cards. The loose or bulky slot is the typical sign.' },
    { q: 'A client supports TLS 1.3, and so does the server. A capture shows that they agreed on TLS 1.0. What is the best fix?', o: ['Use longer passwords for all users', 'Issue a new certificate to the server', 'Add a second server for the load', 'Turn off TLS 1.0 on both sides'], a: 3, why: 'This is a protocol downgrade. If the old version is not available, nobody can be forced to use it.' },
    { q: 'A customer changes /invoice/2041 to /invoice/2042 in the address bar and sees the invoice of another customer. Which attack is this?', o: ['Horizontal privilege escalation', 'Vertical privilege escalation', 'Command injection', 'Cache poisoning'], a: 0, why: 'The customer reaches data of another user on the same level. Vertical would mean administrator rights.' },
    { q: 'Which two are signs of a DDoS attack?', o: ['A gateway with a new hardware address', 'Thousands of half-open connections', 'A quote in a web request', 'Very many source addresses at once', 'One badge used by two people'], a: [1, 3], why: 'Many sources and many half-open connections use up the table of the server. The others point to spoofing, injection, and tailgating.' },
    { q: 'A program crashes each time after a very long user name is entered. What is the best long-term fix?', o: ['Restart the program every night', 'Hide the field for the user name', 'Check the length of the input in the code', 'Encrypt the user names'], a: 2, why: 'This points to a buffer overflow. The program must refuse more data than its memory space holds.' },
    { q: 'An attacker with a laptop in the lobby only records Wi-Fi traffic and sends nothing. Which control protects the data best?', o: ['An alarm for new ARP entries', 'Encryption of the traffic', 'Rate limits on the web server', 'A second access point'], a: 1, why: 'This is sniffing. It is passive, so an alarm sees nothing. Encryption makes the recording useless.' },
  ],
};
