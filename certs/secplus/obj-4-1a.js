// Lesson 4.1a: segmentation, firewalls, IDS and IPS, and network access control. The rule builder is in fig-4-1a.js.
const C = { net: '#3451d1', ok: '#0e9f8e', bad: '#c8333b', cost: '#d4890b', id: '#8e4ec6', off: '#5b6475' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'One laptop at Birchline Books is infected. Can it reach the shop database, the payroll files, and the card terminals? In a flat network, yes. What stands in its way?',
    idea: 'Split the network into parts, and put a <b>control point</b> between them. Each control answers one question, so you need more than one.',
    points: ['<b>Firewall:</b> may this traffic pass?', '<b>IDS and IPS:</b> does this traffic look like an attack?', '<b>Network access control:</b> may this device be here at all?'],
    know: ['Write firewall rules that open only what is needed', 'Find the mistake in a rule list: wrong order, or too wide', 'Choose between Layer 4, Layer 7, a WAF, a UTM, and a rate limit', 'Say why an IDS lets an attack through and an IPS does not', 'Name the three roles of 802.1X and what each one does'],
  },
  askVlan: {
    q: 'Birchline puts the card terminals into their own VLAN. The router between the VLANs forwards <b>everything</b>. How much safer are the terminals?',
    o: [
      ['Completely safe, because a VLAN is a separate network', false, 'It is separate, but the router connects it again. What does the router check here?'],
      ['Hardly safer, because nothing filters between the VLANs', true, 'An infected laptop still reaches them, just through the router. A VLAN becomes a <b>security</b> border only when a firewall or an access control list decides what may cross it.'],
      ['Less safe than before', false, 'It does no harm, and broadcasts now stay inside. But what is missing at the border?'],
      ['Safe from guests, but not from staff', false, 'The router treats all VLANs alike. What would it need to tell them apart?'],
    ],
  },
  example: {
    title: 'A firewall rule for a printer', q: 'A law office gets a network printer, 10.8.40.9. Staff in 10.8.10.0/24 print over TCP 9100. The firewall already has two rules. This case is made up.',
    rows: [
      ['Rule 10: <code>deny any to 10.8.40.0/24</code>. The printer is in this network.', 'Nobody can print, and that is why they called. The tempting fix is to delete rule 10.', 'Keep it. It protects all other devices there.'],
      ['Staff need one service on one device.', 'So: from the staff network, to this address, only TCP 9100. Not "any".', 'Write <code>allow 10.8.10.0/24 to 10.8.40.9 tcp 9100</code>.'],
      ['The new rule stands last, as rule 30. Printing still fails.', 'The firewall reads from the top. Rule 10 matches first, and the reading stops there.', 'Move the new rule <b>above</b> rule 10.'],
    ],
    end: 'who, to where, which service, and nothing more. Then put the special case above the general one.',
  },
  askState: {
    q: 'A <b>stateful</b> firewall has one rule: office PCs may open HTTPS to the internet. No rule allows traffic back in. Do websites load?',
    o: [
      ['No, because the replies are blocked', false, 'That would be true for a firewall that looks at each packet alone. What does the word stateful say?'],
      ['Yes, because the last rule allows replies', false, 'The last rule denies everything else. Where does the firewall look before it reads the rules?'],
      ['Yes, because it remembers who started the conversation', true, 'The reply belongs to a known connection, so it needs no rule. A <b>stateless</b> filter would need a second rule.'],
      ['Only if the website is on an allow list', false, 'The rule names no websites. What does the firewall know about this connection?'],
    ],
  },
  lab: { title: 'Build the rules', end: 'The attacker\'s address comes from the story in lesson 4.8a. Real firewalls differ in their look, but they all read rules this way.' },
  askWaf: {
    q: 'The shop has a hole: a certain text in the search box shows other customers\' orders. The repair takes two weeks. What protects the shop <b>today</b>, without closing it?',
    o: [
      ['A Layer 4 rule that blocks port 443', false, 'Then no customer can buy. What does Layer 4 see of the text in the search box?'],
      ['A WAF rule that blocks this text in requests', true, 'A WAF reads the HTTP request itself, so it can stop exactly this pattern. That is called a <b>virtual patch</b>. The code still needs its repair.'],
      ['An IDS in front of the server', false, 'It may see the attack. What does it do then?'],
      ['A captive portal for customers', false, 'It asks people to sign in to a network. Does it look at a search text?'],
    ],
  },
  fits: {
    title: 'Which control fits?', items: [
      { q: 'One address sends 900 sign-in attempts a minute to the shop.', o: ['Captive portal', 'Rate-limiting', 'Segmentation', 'HIDS'], a: 1, why: 'Normal customers never come near the limit, so it hurts only the attacker.' },
      { q: 'A dentist with six PCs and no IT staff wants one box for firewall, web filter, antivirus, and VPN.', o: ['UTM', 'WAF', 'NIDS', 'Layer 4 firewall'], a: 0, why: 'Many functions, one device, one screen to manage. The price: one single point of failure.' },
      { q: 'Allow Microsoft Teams, but block other file sharing. All of it uses port 443.', o: ['Layer 4 firewall', 'VLAN', 'Layer 7 firewall', '802.1X'], a: 2, why: 'The port is the same for all, so the firewall must recognize the application.' },
      { q: 'Somebody has put up a second access point with the name of the company Wi-Fi.', o: ['WAF', 'NIPS', 'UTM', 'WIPS'], a: 3, why: 'It listens to the radio. The others only see traffic that passes through a cable.' },
      { q: 'A laptop with an old virus scanner should get only updates, until it is healthy.', o: ['Endpoint posture check', 'WAF', 'Rate-limiting', 'Captive portal'], a: 0, why: 'It checks the health of the device, and sends it to a quarantine network.' },
    ],
  },
  watch: {
    title: 'IPS in the path, IDS beside it',
    intro: 'The IPS stands in the way of all traffic. The IDS only gets a copy from the switch. Watch what happens to a known attack, and to a new one.',
    vb: [760, 270],
    nodes: [
      { id: 'att', x: 75, y: 70, label: 'Attacker', sub: '192.0.2.77' }, { id: 'fw', x: 225, y: 70, label: 'Firewall' }, { id: 'ips', x: 370, y: 70, label: 'NIPS', sub: 'inline' }, { id: 'sw', x: 515, y: 70, label: 'Switch' }, { id: 'web', x: 675, y: 70, label: 'WEB-01', sub: '172.16.50.10' },
      { id: 'ids', x: 515, y: 210, label: 'NIDS', sub: 'gets a copy' }, { id: 'pr', x: 675, y: 210, label: 'Priya', sub: 'analyst' },
    ],
    edges: [['att', 'fw'], ['fw', 'ips'], ['ips', 'sw'], ['sw', 'web'], ['sw', 'ids'], ['ids', 'pr']],
    mobile: { vb: [330, 500], pos: { att: [90, 40], fw: [90, 145], ips: [90, 250], sw: [90, 355], web: [90, 460], ids: [250, 355], pr: [250, 460] } },
    steps: [
      { ph: 'A known attack', color: C.ok, path: ['att', 'fw', 'ips'], l: 'Attack', t: 'Port 443 is open, so the firewall lets it pass. The IPS knows the pattern and <b>drops</b> it. Nothing comes back, so the attacker gets no answer.' },
      { ph: 'A new attack', color: C.bad, path: ['att', 'fw', 'ips', 'sw', 'web'], l: 'New attack', t: 'This time there is no pattern for it yet. It passes the firewall and the IPS.' },
      { ph: 'A new attack', color: C.cost, path: ['sw', 'ids'], l: 'Copy', t: 'The switch sends a copy of all traffic to the IDS. No reply is needed, because it only listens.' },
      { ph: 'A new attack', color: C.cost, path: ['ids', 'pr'], l: 'Alert', t: 'The IDS sees that this is not like other days, and tells Priya.' },
      { ph: 'A new attack', color: C.bad, path: ['web', 'sw', 'ips', 'fw', 'att'], l: 'Reply', t: 'Meanwhile the server has answered the attacker. An IDS <b>tells</b>, but it does not stop anything.' },
    ],
  },
  askFail: {
    q: 'A hospital wants an IPS in front of its patient monitors. The manager worries about false alarms. Why is that more serious with an IPS than with an IDS?',
    o: [
      ['An IPS makes more false alarms than an IDS', false, 'Both can use the same patterns and find the same things. What do they do after that?'],
      ['An IPS can\'t be tuned', false, 'It can, and it should be. Think about where it stands.'],
      ['An IDS alarm always gets ignored', false, 'It costs an analyst some minutes. What does a false alarm cost on a device in the path?'],
      ['An IPS blocks the traffic, so a mistake stops real work', true, 'With an IDS, a false alarm wastes time. With an IPS, a monitor loses its connection. So start in <b>detect only</b> mode, tune it, and then let it block.'],
    ],
  },
  dot1x: {
    title: '802.1X sign-in, step by step',
    intro: 'Until the end, the switch port passes only this sign-in, and nothing else.',
    lanes: ['Laptop (supplicant)', 'Switch (authenticator)', 'Authentication server'], scen: [{ name: '802.1X', steps: [
      { a: 1, b: 0, l: 'Who are you?', s: 'EAP-Request/Identity', t: 'The switch notices a device. The port stays closed for normal traffic.' },
      { a: 0, b: 1, l: 'I am dana', s: 'EAP-Response/Identity', t: 'The laptop gives a user name or a device name.' },
      { a: 1, b: 2, l: 'It is "dana"', s: 'RADIUS Access-Request, UDP 1812', t: 'The switch does <b>not</b> decide. It packs the answer into a RADIUS message, for the server that knows all accounts.' },
      { a: 2, b: 1, l: 'Ask for proof', s: 'RADIUS Access-Challenge', t: 'The server chooses a method, for example a certificate (EAP-TLS) or a password in an encrypted tunnel (PEAP).' },
      { a: 1, b: 0, l: 'Prove it', s: 'EAP-Request', t: 'The switch hands on the question.' },
      { a: 0, b: 1, l: 'My proof', s: 'EAP-Response', t: 'The laptop answers. These steps repeat until the method is finished.' },
      { a: 1, b: 2, l: 'The proof', s: 'RADIUS Access-Request', t: 'Again the switch only carries the message.' },
      { a: 2, b: 1, l: 'Accept', s: 'RADIUS Access-Accept', t: 'The <b>server</b> decides. It can also name the VLAN for this user, such as VLAN 10. The other answer would be Access-Reject.' },
      { a: 1, b: 0, l: 'Welcome', s: 'EAP-Success', t: 'Now the switch opens the port. When the cable is pulled, the port closes again.' },
    ] }],
  },
  askSup: {
    q: 'A visitor plugs a laptop into a wall socket with 802.1X. Nobody has set anything up on it. What does the visitor get?',
    o: [
      ['The full network, because the cable works', false, 'The cable works, but the port is closed. What does the switch wait for?'],
      ['A question for the Wi-Fi password', false, 'This is a cable, and no Wi-Fi is involved. What does the switch ask, and who should answer?'],
      ['No access, or only a guest network', true, 'The laptop has no <b>supplicant</b> that answers for it. The port stays closed, or the switch puts it into a guest VLAN, often with a captive portal.'],
      ['Access after the switch has checked the password', false, 'A switch knows no passwords. Which of the three roles decides?'],
    ],
  },
  recall: { id: '41a', items: [
    ['A deny rule has no effect. What do you check first?', 'The order. A wider allow rule above it matches first, and then the firewall stops reading.'],
    ['Why is a VLAN alone not enough?', 'It only divides. Something has to <b>filter</b> between the parts: a firewall or an access control list.'],
    ['IDS or IPS: where does each one stand, and what follows?', ['The place decides:', '<b>IDS</b> gets a copy beside the path, so it can only alert', '<b>IPS</b> stands in the path, so it can block, also by mistake']],
    ['When do you need Layer 7 and not Layer 4?', 'When address and port are not enough, because good and bad traffic use the same port, such as 443.'],
    ['Who does what in 802.1X?', ['Three roles:', '<b>Supplicant:</b> the device that asks', '<b>Authenticator:</b> the switch or access point that carries messages and opens the port', '<b>Authentication server:</b> decides']],
  ] },
};

export default {
  id: '4-1a', minutes: 45,
  summary: 'Decide what may pass, what looks like an attack, and who may connect at all. You build firewall rules and test them with real traffic.',
  data,
  widgets: { rulelab: (el, d) => import('./fig-4-1a.js').then(m => m.rulelab(el, d)) },
  sections: [
    { id: 'split', title: 'Split the network', covers: [0], html: `
<p class="lede"><b>Segmentation</b> divides a network into parts, with a control between them. What happens in one part then stays there.</p>
${T(['Way', 'How it divides', 'At Birchline Books'], [
  ['<b>VLAN</b> with a filter', 'Separate networks on the same switches. A firewall decides what may cross', 'Office PCs, guests, card terminals'],
  ['<b>Screened subnet</b>', 'A zone between the internet and the inside, for public servers. The old name is DMZ', 'WEB-01, 172.16.50.10'],
  ['<b>Microsegmentation</b>', 'Rules for each single server or application', 'Only WEB-01 may talk to DB-01'],
  ['<b>Air gap</b>', 'No connection at all', 'An offline backup disk'],
])}
<div data-w="ask" data-d="askVlan"></div>
<h3>Access controls</h3>
<ul><li><b>On the network:</b> an access control list on a router or firewall says which address may reach which service.</li>
<li><b>On files and systems:</b> permissions and sign-in rules. See lesson 4.5a.</li>
<li><b>On doors:</b> badges and locks. The idea is the same: only those who need it get in.</li></ul>` },
    { id: 'rules', title: 'How a firewall reads its rules', covers: [2, 0], html: `
<p class="lede">A <b>rule-based</b> firewall compares each connection with a list, from top to bottom. The <b>first match</b> decides, and the rest is not read.</p>
<pre class="code">10  allow tcp 10.20.5.0/24 to any 443
20  allow tcp any to 172.16.50.10 443
999 deny  ip  any to any log</pre>
<ul><li><b>Each rule</b> has an action, a protocol, a source, a target, and a port.</li>
<li><b>The last rule denies all.</b> Often it is not even shown, and then it is called the <b>implicit deny</b>. So write down only what is needed.</li>
<li><b>Special before general.</b> A wide rule on top hides all narrow rules below it.</li></ul>
${T(['', 'Stateless', 'Stateful'], [
  ['<b>Looks at</b>', 'Each packet alone', 'The whole connection, and remembers it'],
  ['<b>Replies</b>', 'Need a rule of their own', 'Pass, because they belong to a known connection'],
  ['<b>You meet it in</b>', 'Simple lists on routers', 'Almost every firewall today'],
])}
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askState"></div>` },
    { id: 'build', title: 'Build the rules yourself', covers: [0, 2], html: `
<p class="lede">You are at the firewall of Birchline Books. Say which rule will decide before you check.</p>
<div data-w="rulelab" data-d="lab"></div>` },
    { id: 'kinds', title: 'Which firewall sees what', covers: [2], html: `
<p class="lede">The higher a firewall looks in the network layers, the more it understands, and the more work it has.</p>
${T(['Kind', 'Decides by', 'Strong at', 'Limits'], [
  ['<b>Layer 4</b>', 'IP address, port, and protocol', 'Speed', 'On port 443, a web page and malware look the same'],
  ['<b>Layer 7</b>', 'The application and its content', '"Allow Teams, block other file sharing"', 'Slower. It must decrypt TLS to look inside'],
  ['<b>WAF</b>', 'The web request: address line, form fields, cookies', 'Stopping SQL injection and scripts in front of <b>one web application</b>', 'Protects a web server only, and not people who browse'],
  ['<b>UTM</b>', 'Many functions in one box: firewall, IPS, web filter, antivirus, VPN', 'Small offices with little staff', 'One single point of failure. Slower with everything on'],
])}
<p>This is a WAF at work. It read the request and found an attack in it:</p>
<pre class="code">2026-12-14T09:52:33Z client=203.0.113.45
  "GET /order?id=1%27%20OR%201%3D1--"
  msg="SQL Injection Attack Detected"
  rule=942100 action=block status=403</pre>
<div data-w="ask" data-d="askWaf"></div>
<h3>Rate-limiting requests</h3>
<p>A limit says how many requests one client may send in a certain time. Everything above it is refused or delayed.</p>
<ul><li><b>Helps against:</b> guessing passwords, copying a whole website, abuse of an API, and floods of web requests.</li>
<li><b>Looks like:</b> the web server answers with status <code>429 Too Many Requests</code>.</li>
<li><b>Does not help against:</b> a large attack from thousands of addresses, each of them below the limit.</li></ul>
<div class="callout note"><b>Next-generation firewall</b> This name stands for a firewall that knows applications and has an IPS inside. It is close to a UTM, but made for larger networks. <span class="tag">beyond</span></div>
<div data-w="pick" data-d="fits"></div>` },
    { id: 'ids', title: 'Detect or prevent', covers: [1], html: `
<p class="lede">A firewall asks who talks to whom. An IDS or IPS looks at <b>what</b> they say, and searches for signs of an attack.</p>
${T(['', 'IDS', 'IPS'], [
  ['<b>Place</b>', 'Beside the path. It gets a copy of the traffic', 'In the path. All traffic goes through it (inline)'],
  ['<b>Does</b>', 'Detects and alerts', 'Detects and <b>blocks</b>'],
  ['<b>A false alarm</b>', 'Wastes the time of an analyst', 'Stops real work'],
  ['<b>If the device fails</b>', 'Traffic flows on, unwatched', 'Traffic stops (fail closed) or flows on unchecked (fail open)'],
])}
<div data-w="pflow" data-d="watch"></div>
<div data-w="ask" data-d="askFail"></div>
<h3>On the network, on a host, or on the air</h3>
${T(['Name', 'Watches', 'Sees well', 'Is blind to'], [
  ['<b>NIDS, NIPS</b>', 'A part of the network', 'Scans and attacks on many devices', 'Encrypted content, and traffic that does not pass by'],
  ['<b>HIDS, HIPS</b>', 'One computer, from inside', 'Files, programs, and data after decryption', 'Other computers. An attacker with administrator rights can switch it off'],
  ['<b>WIPS</b>', 'The radio around you', 'Rogue access points, evil twins, floods that throw devices off the Wi-Fi', 'What travels in cables'],
])}
<h3>How they recognize an attack</h3>
<ul><li><b>By signature:</b> a known pattern. Few false alarms, but new attacks pass.</li>
<li><b>By behavior (anomaly):</b> a difference from the normal state. It can find new attacks, but gives more false alarms.</li></ul>
<div class="callout trap"><b>Before a WIPS fights back</b> It can push devices off a strange access point. If that belongs to a neighbor, this can break the law. So find out first whose it is.</div>` },
    { id: 'nac', title: 'Who may connect at all', covers: [3], html: `
<p class="lede">A wall socket asks no questions. NAC does, before the device reaches anything else.</p>
${T(['Method', 'Asks', 'Good for', 'Limits'], [
  ['<b>802.1X</b>', 'Who are you? Proof is a certificate or a password', 'Company devices, by cable and Wi-Fi', 'Printers and cameras often can\'t answer'],
  ['<b>Endpoint posture/compliance</b>', 'Is your device healthy? Updates, encryption, antivirus, firewall', 'Laptops that travel', 'Healthy does not mean allowed. It comes after the sign-in'],
  ['<b>Captive portal</b>', 'Do you accept the terms? Sometimes: what is your code?', 'Guests with a web browser', 'It does not encrypt the Wi-Fi, and does not check the device'],
])}
<div data-w="ladder" data-d="dot1x"></div>
<div data-w="ask" data-d="askSup"></div>
<h3>What happens to a sick laptop</h3>
<ol><li><b>Sign-in:</b> 802.1X says that it is Dana's laptop. That is right.</li>
<li><b>Posture check:</b> the disk is not encrypted. That is not compliant.</li>
<li><b>Quarantine VLAN:</b> it reaches only the update server and the help page.</li>
<li><b>Repair and new check:</b> then it moves to the office VLAN.</li></ol>
<p>The check is done by an installed agent, by a <b>dissolvable</b> agent that runs once and disappears, or without an agent.</p>
<div class="callout trap"><b>Exam trap</b> The <b>authenticator</b> is the switch or access point, but it does not check the password. The authentication server does, usually over RADIUS.</div>` },
  ],
  traps: [
    'The first matching rule decides. A deny below a wide allow is never reached.',
    'What no rule allows is denied at the end. This is the implicit deny.',
    'A VLAN divides. It protects only when something filters between the VLANs.',
    'An IDS alerts. Only an IPS, which stands in the path, can block.',
    'A WAF protects a web application, not the people who browse the web.',
    'Layer 4 sees addresses and ports. To tell applications on port 443 apart, you need Layer 7.',
    'In 802.1X, the switch is the authenticator. The decision comes from the authentication server.',
    'A captive portal does not encrypt the Wi-Fi.',
  ],
  cards: [
    ['What is segmentation?', 'Dividing a network into parts, with a control between them, so that an attack can\'t spread freely.'],
    ['What is a screened subnet?', 'A zone between the internet and the inside for public servers. The old name is DMZ.'],
    ['In which order does a firewall read rules?', 'From top to bottom. The first match decides.'],
    ['What is the implicit deny?', 'The last rule, often invisible: what nothing has allowed is blocked.'],
    ['Stateful or stateless: which one needs a rule for replies?', 'Stateless. A stateful firewall remembers the connection.'],
    ['What does a Layer 4 firewall look at?', 'IP addresses, ports, and the protocol.'],
    ['What does a Layer 7 firewall look at?', 'The application and its content.'],
    ['What does a WAF protect?', 'A web application, against attacks such as SQL injection and cross-site scripting.'],
    ['What is a virtual patch?', 'A WAF rule that blocks an attack on a known hole until the code is repaired.'],
    ['What is a UTM?', 'One box with many functions: firewall, IPS, web filter, antivirus, VPN.'],
    ['What does rate-limiting do?', 'It limits how many requests one client may send in a certain time.'],
    ['Which web status shows a rate limit?', '429 Too Many Requests.'],
    ['Where does an IDS stand?', 'Beside the path. It gets a copy, for example from a mirror port of the switch.'],
    ['Where does an IPS stand?', 'In the path (inline), so it can block.'],
    ['NIDS or HIDS: which one sees data after decryption?', 'HIDS, because it runs on the computer itself.'],
    ['What does a WIPS find?', 'Rogue access points, evil twins, and attacks that push devices off the Wi-Fi.'],
    ['Signature or anomaly: which one can find a new attack?', 'Anomaly detection. It compares with normal behavior, and gives more false alarms.'],
    ['What is the supplicant in 802.1X?', 'The software on the device that wants to connect.'],
    ['What is the authenticator in 802.1X?', 'The switch or access point. It carries messages and opens the port.'],
    ['What does a posture check look at?', 'The health of the device: updates, encryption, antivirus, firewall.'],
    ['Fail open or fail closed: which one keeps traffic running?', 'Fail open. The traffic flows, but nobody checks it.'],
    ['What is a captive portal?', 'A web page that opens before a guest gets access, to accept terms or sign in.'],
  ],
  quiz: [
    { q: 'A technician adds rule 30, but the PC at 10.4.7.8 still reaches the server. What is the reason?', x: '10 allow tcp 10.4.0.0/16 to 10.9.1.5 443\n20 allow udp 10.4.0.0/16 to any 53\n30 deny  ip  10.4.7.8    to 10.9.1.5 any', o: ['Rule 30 uses the wrong protocol', 'Rule 20 allows all traffic', 'Rule 10 matches first', 'The implicit deny is missing'], a: 2, why: 'The PC belongs to 10.4.0.0/16, so rule 10 allows it, and the reading stops. The deny has to stand above it.' },
    { q: 'A company wants to stop SQL injection against its online shop. Which of the following is the best choice?', o: ['A WAF', 'A captive portal', 'A Layer 4 firewall', 'A VLAN for the web server'], a: 0, why: 'A WAF reads web requests and finds the injected text. A Layer 4 firewall sees only a normal connection to port 443.' },
    { q: 'A sensor is connected to a mirror port of a switch. It reports an attack, but the attack still reaches the server. Which of the following is this sensor?', o: ['A NIPS', 'A HIPS', 'A WAF', 'A NIDS'], a: 3, why: 'It gets only a copy, so it can\'t block anything. A NIPS would stand in the path.' },
    { q: 'What most likely sent these answers?', x: '10:14:01 POST /login 198.51.100.7 401\n10:14:01 POST /login 198.51.100.7 401\n10:14:02 POST /login 198.51.100.7 429\n10:14:02 POST /login 198.51.100.7 429', o: ['A captive portal', 'Rate-limiting', 'A posture check', 'An implicit deny'], a: 1, why: 'Status 429 means too many requests. The limit started after some failed sign-ins from one address.' },
    { q: 'In 802.1X, a switch gets the name of a user from a laptop. What does the switch do next?', o: ['It compares the password with its own list', 'It opens the port and checks later', 'It passes the message to the RADIUS server', 'It sends a certificate to the laptop'], a: 2, why: 'The switch is the authenticator. It carries messages and opens the port only after the server has accepted.' },
    { q: 'A clinic without IT staff wants a firewall, web filter, VPN, and antivirus in one device that is easy to manage. Which of the following fits best?', o: ['UTM', 'NIDS', 'WAF', 'WIPS'], a: 0, why: 'A UTM joins these functions in one box. A WAF protects only web applications.' },
    { q: 'An attacker has taken over a public web server. Which control most likely keeps the attacker away from the payroll server?', o: ['A captive portal', 'Rate-limiting', 'A load balancer', 'Segmentation'], a: 3, why: 'With the web server in its own zone, the firewall between the zones blocks the way to payroll.' },
    { q: 'Employees use a forbidden file sharing app. It runs over TCP 443, like all websites. Which of the following can block only this app?', o: ['A stateless filter', 'A Layer 7 firewall', 'A Layer 4 firewall', 'An IDS'], a: 1, why: 'Only a firewall that understands applications can tell the app from other traffic on the same port. An IDS would only report it.' },
    { q: 'A laptop signs in with a valid certificate, but lands in a network where it reaches only the update server. What is the most likely reason?', o: ['Its certificate is expired', 'The switch has no RADIUS server', 'It failed the posture check', 'The captive portal is down'], a: 2, why: 'The sign-in worked, but the device is not healthy, so it was put in quarantine. With an expired certificate it would have been rejected.' },
    { q: 'A new IPS blocks the traffic of an important application by mistake. What should the administrator do first?', o: ['Tune the rule that causes the false alarm', 'Remove the IPS from the network', 'Move the IPS to a mirror port for good', 'Turn off all signatures until the next update'], a: 0, why: 'One wrong rule is no reason to give up the protection. On a mirror port, it could no longer block anything.' },
    { q: 'Which two statements about a WIPS are true?', o: ['It checks web requests for SQL injection', 'It can find a rogue access point', 'It decides if a password is right', 'It replaces the encryption of the Wi-Fi', 'It can find an evil twin'], a: [1, 4], why: 'A WIPS listens to the radio for strange access points and attacks. Passwords belong to the authentication server, and web requests to the WAF.' },
    { q: 'An encrypted connection carries malware to a server. The NIDS sees nothing unusual. Which of the following has the best chance to find it?', o: ['A second NIDS', 'A Layer 4 firewall', 'A HIDS on the server', 'A WIPS'], a: 2, why: 'On the server, the data is decrypted, so the HIDS sees files and programs. A second NIDS sees the same encrypted traffic.' },
    { q: 'Customers can\'t open the shop at 172.16.50.10 over HTTPS. What is wrong?', x: '10 allow tcp any to 172.16.50.10 80\n20 allow tcp 10.1.0.0/16 to any 443\n-- deny  ip  any to any', o: ['Rule 10 comes before rule 20', 'No rule allows port 443 from outside', 'The last rule should be an allow for all', 'Rule 20 blocks the customers'], a: 1, why: 'Rule 10 opens port 80 only, and rule 20 is for the inside network. So the last rule blocks HTTPS from customers. It must stay a deny.' },
    { q: 'A hotel wants guests to accept its terms before they use the Wi-Fi. No software should be installed. Which of the following should it use?', o: ['802.1X with certificates', 'A posture check', 'A NIPS', 'A captive portal'], a: 3, why: 'A captive portal is a web page that every phone can open. 802.1X would need an account or a certificate on each device.' },
    { q: 'An inline IPS loses power, and the whole office is offline. How was the device set up?', o: ['To fail closed', 'To fail open', 'As an IDS', 'Out of band'], a: 0, why: 'Fail closed means that nothing passes when the device is down. Fail open would let the traffic through unchecked.' },
  ],
};
