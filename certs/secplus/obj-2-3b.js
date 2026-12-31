// Lesson 2.3b: threat vectors in networks, devices, suppliers, buildings, and signals. The attack surface map is in fig-2-3b.js.
const C = { net: '#3451d1', remote: '#6b52d6', end: '#0e9f8e', supply: '#d4890b', usb: '#a8527a', iot: '#2f8f4e', ot: '#c8333b', phys: '#5b6475', sig: '#8e4ec6' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline Books has trained its staff well. Then a camera at the loading dock starts to scan the company network at night. Nobody had thought of the camera. What else is missing on the list?',
    idea: 'Everything that is <b>connected, carried in, or trusted</b> is a way in. You can protect only what you have on your map. So walk through the company and ask at each stop:',
    points: ['<b>Who can reach this?</b>', '<b>Whom does it trust, and who checks that?</b>', '<b>Who patches it, and who would notice an attack?</b>'],
    know: ['Name the vector of nine places in a company', 'Tell a session key from a session token', 'Explain why living-off-the-land tools get past antivirus', 'Say why a signed update can still be an attack', 'Choose different protection for IoT and OT'],
  },
  askKey: {
    q: 'An attacker steals the <b>session key</b> of one VPN connection. What can the attacker do with it?',
    o: [
      ['Sign in as this user on every website', false, 'That would be a session <b>token</b>. What is a key made for?'],
      ['Read all connections of the last year', false, 'Each connection gets a key of its own. How many did the attacker steal?'],
      ['Read the traffic of this one connection', true, 'A session key encrypts one connection. The next one uses a new key, so the loss stays small.'],
      ['Change the password of the user', false, 'The key belongs to the connection, not to the account. What does it lock?'],
    ],
  },
  askLotl: {
    q: 'An attacker uses only PowerShell and other tools of Windows. The antivirus stays silent. Why?',
    o: [
      ['PowerShell switches the antivirus off', false, 'It does not have to. What does a classic antivirus look for?'],
      ['There is no bad file to find, because the tools belong to the system', true, 'The tool is normal, only its <b>use</b> is not. So you look at behavior: who started it, with which command, and when.'],
      ['Antivirus programs do not check servers', false, 'They do. Look at the tools again. Who made them?'],
      ['The attacker has encrypted the tools', false, 'They are the ordinary files that Microsoft delivers. Would a scanner call those bad?'],
    ],
  },
  chain: {
    title: 'One supplier, many victims',
    intro: 'Lakeline IT manages the PCs of 40 small companies, with one tool that may install software everywhere. Watch how one break-in becomes 40.',
    vb: [700, 300],
    nodes: [
      { id: 'bad', x: 90, y: 150, label: 'Attacker', sub: '203.0.113.95' }, { id: 'msp', x: 330, y: 150, label: 'Lakeline IT', sub: 'the MSP' },
      { id: 'b', x: 590, y: 55, label: 'Birchline PCs', sub: 'customer 7' }, { id: 'c', x: 590, y: 150, label: 'Dentist PCs', sub: 'customer 8' }, { id: 'e', x: 590, y: 245, label: '38 more', sub: 'customers' },
    ],
    edges: [['bad', 'msp'], ['msp', 'b'], ['msp', 'c'], ['msp', 'e']],
    mobile: { vb: [330, 400], pos: { bad: [165, 40], msp: [165, 160], b: [80, 270], c: [250, 270], e: [165, 360] } },
    steps: [
      { ph: 'The supplier falls', color: C.supply, path: ['bad', 'msp'], l: 'Stolen password', t: 'The attacker signs in to the management tool of the supplier. There was no MFA.' },
      { ph: 'The supplier falls', color: C.supply, path: ['msp', 'bad'], l: 'Welcome', t: 'The tool shows all 40 customers. The attacker has not touched any of them yet.', subs: { msp: '!taken over' } },
      { ph: 'The customers follow', color: C.ot, path: ['msp', 'b'], l: 'Update', t: 'The tool sends a "security update" to Birchline. The PCs accept it, because they <b>trust</b> this tool. It may even carry a valid signature.' },
      { ph: 'The customers follow', color: C.ot, path: ['b', 'msp'], l: 'Installed', t: 'The PCs report success. In the log, it looks like any other maintenance.', subs: { b: '!ransomware' } },
      { ph: 'The customers follow', color: C.ot, path: ['msp', 'c'], l: 'Update', t: 'The dentist gets the same file in the same minute.' },
      { ph: 'The customers follow', color: C.ot, path: ['c', 'msp'], l: 'Installed', t: 'The other 38 follow. One password was enough for all, and this is why attackers like suppliers.', subs: { c: '!ransomware' } },
    ],
  },
  askSigned: {
    q: 'An update has a <b>valid digital signature</b> of the vendor. May you install it everywhere at once?',
    o: [
      ['No, first on a few PCs, because the vendor itself may have been hacked', true, 'The signature proves who sent it, not that it is good. In 2020, a signed update of SolarWinds carried a hidden door to thousands of customers.'],
      ['Yes, because the signature proves that it is harmless', false, 'What does a signature say exactly: from whom it is, or what it does?'],
      ['No, because signatures can be forged easily', false, 'Without the private key of the vendor, they can\'t. What if the attacker sits at the vendor?'],
      ['Yes, because the vendor pays for any damage', false, 'Even if that were true, your PCs would be down. What can you test before?'],
    ],
  },
  example: {
    title: 'The printer that signs in', q: 'At a school, the account <code>svc-scan</code> of the hallway printer opens files on the server at 2 am. This case is made up.',
    rows: [
      ['<code>02:04 FS-3 event=4624 user=svc-scan from=10.8.4.60</code>', 'The account stores scans on the server. But who scans at 2 am?', 'Find out what 10.8.4.60 is.'],
      ['It is the printer. Its web page still has the password from the factory.', ['A printer is a computer that nobody treats as one.', 'It <b>stores</b> the password of svc-scan, so whoever opens it has an account'], 'Vector: <b>IoT-based</b>, not a stolen user password.'],
      ['svc-scan may read all folders of the server.', 'The account has far more rights than a scanner needs. That made a small hole a large one.', 'Take it off the network. Then: new passwords, own network, and rights for <b>one</b> folder.'],
    ],
    end: 'find the device behind the address, ask what it stores, and ask what its account may do.',
  },
  askOt: {
    q: 'A controller of a packing machine has a known flaw. An IT colleague wants to scan and patch it <b>tonight</b>, like every PC. Why is that a bad idea?',
    o: [
      ['Controllers have no flaws that matter', false, 'It has one, and it matters. What else could go wrong tonight?'],
      ['A scan or restart can stop the machine, and people work at it', true, 'In OT, safety and running come first. So you separate it from the network now, and patch it in the next planned stop, after a test.'],
      ['Patches for controllers are always false', false, 'The vendor does deliver real ones. What happens to the machine while you install them?'],
      ['Only the vendor may know about the flaw', false, 'You know it already. Think about what a restart means on a factory floor.'],
    ],
  },
  relay: {
    title: 'An NFC relay: paying with a card that never left the bag',
    intro: 'NFC reaches only a few centimeters, and that seems safe. Two attackers make the way longer.',
    lanes: ['Terminal', 'Thief at the terminal', 'Thief beside the bag', 'Card in the bag'], scen: [{ name: 'Relay', steps: [
      { a: 0, b: 1, l: 'Who are you?', t: 'The terminal asks the card for an answer. In front of it there is only a phone.' },
      { a: 1, b: 2, l: 'Same question', t: 'The phone sends the question over the internet to a second phone, in a crowded train.' },
      { a: 2, b: 3, l: 'Same question', t: 'The second phone is held close to the bag. The card can\'t tell it from a real terminal.' },
      { a: 3, b: 2, l: 'Right answer', t: 'The card answers correctly. Nothing was cracked and nothing was copied.' },
      { a: 2, b: 1, l: 'Answer, passed on', t: 'The answer goes back over the internet to the first phone.' },
      { a: 1, b: 0, l: 'Right answer', t: 'The terminal accepts it and takes the money. Payment limits help, and so does a phone wallet that must be unlocked.' },
    ] }],
  },
  map: {
    title: 'The attack surface of Birchline Books', end: 'Everything here is made up. Each solved clue puts its vector on the map. At the end, you see the whole attack surface.',
    places: {
      fw: { t: 'Firewall fw01', s: 'Edge of the network', v: 'Network-based', c: C.net, why: 'The clue would name fw01 or a change to its rules.' },
      ts: { t: 'Server TS-01', s: 'Remote desktop', v: 'Remote access', c: C.remote, why: 'Look for sign-ins of type 10. Those belong to remote desktop.' },
      msp: { t: 'Lakeline IT', s: 'Service provider', v: 'Supply chain-based', c: C.supply, why: 'Does the clue say that the supplier\'s tool did something?' },
      pc: { t: 'WS-SALES-03', s: 'Laptop of Lena', v: 'Endpoint-based', c: C.end, why: 'Lena\'s laptop is not the start of this one. Which device does the clue name?' },
      usb: { t: 'Reception PC', s: 'USB port in reach of guests', v: 'External media-based', c: C.usb, why: 'At reception, the way in is the USB port. Does the clue speak of a new device?' },
      cam: { t: 'Dock camera', s: '10.20.8.31', v: 'IoT-based', c: C.iot, why: 'The address of the camera is 10.20.8.31. Compare it with the clue.' },
      plc: { t: 'Conveyor belt', s: 'Controller PLC-2', v: 'OT-based', c: C.ot, why: 'The belt has a controller, PLC-2. Is it in the clue?' },
      door: { t: 'Back door', s: 'Badge reader', v: 'Physical-based', c: C.phys, why: 'A door writes badge numbers into its log. Do you see one?' },
      scan: { t: 'Barcode scanners', s: 'Bluetooth', v: 'Signal-based', c: C.sig, why: 'The scanners talk by radio. Does the clue speak of pairing?' },
    },
    zones: [['Partners', 'outside', ['msp'], 1], ['Edge', 'where the internet begins', ['fw', 'ts'], 2], ['Office', '', ['pc', 'usb'], 2], ['Doors', '', ['door'], 1], ['Warehouse', '', ['cam', 'plc', 'scan'], 3]],
    clues: [
      { id: '23b-net', t: 'Admin', q: 'A sign-in worries Priya. <b>Where does the attacker get in, and what closes the way?</b>', at: 'fw',
        log: '01:52 fw01 admin login success user=admin src=203.0.113.60 iface=wan1', fact: 'wan1 is the side that faces the internet.',
        near: { ts: 'TS-01 is at the edge, too. But the line was written by another device. Look at its second word.' },
        fix: [['Open the admin page only to the internal admin network', true, ''], ['Change the name of the user from admin to root', false, 'Another name slows a guesser for a moment. The page is still open to the world.'], ['Block 203.0.113.60', false, 'The next attempt comes from another address. The page itself must disappear from the internet.']],
        note: 'Network-based, infrastructure device. Whoever controls the firewall sees and allows all traffic. An admin sign-in from the internet side is always an alarm.' },
      { id: '23b-rdp', t: 'Failures', q: 'The log grows by hundreds of lines per hour. <b>Where, and what closes it?</b>', at: 'ts',
        log: 'TS-01 event=4625 logon_type=10 user=administrator\n      from=198.51.100.77   (x 900 in one hour)', fact: '4625 is a failed sign-in, and type 10 is remote desktop.',
        near: { fw: 'The firewall lets it through, but the guessing is aimed at another device.' },
        fix: [['A longer password for the administrator', false, 'It helps against guessing, but the port stays open for the next flaw in the service.'], ['Take it off the internet: VPN with MFA first', true, ''], ['Use another port instead of 3389', false, 'Scanners find a service on any port within hours.']],
        note: 'Remote access. Remote desktop belongs behind a VPN or a gateway, with MFA. The same is true for VNC on port 5900 and up.' },
      { id: '23b-end', t: 'Window', q: 'Lena saw a black window for a moment. <b>Where, and what helps?</b>', at: 'pc',
        log: 'WS-SALES-03 user=lena.ortiz started=powershell.exe parent=winword.exe\n            args="-w hidden -enc SQBFAFgA..."', fact: '-w hidden hides the window, and -enc hides the command.',
        fix: [['Delete PowerShell from all laptops', false, 'Administrators need it, and Windows has many more such tools. Control how they are used.'], ['Scan the laptop for bad files', false, 'PowerShell is not a bad file. A scan for files may find nothing at all.'], ['Allow only approved programs and scripts, and log each command', true, '']],
        note: 'Endpoint-based, living off the land. The tool is normal. The <b>parent</b> and the hidden window are not: Word has no reason to start PowerShell.' },
      { id: '23b-sup', t: 'Update', q: 'At 2 am, 14 PCs get a program that nobody ordered. <b>Where did it come in?</b>', at: 'msp',
        log: '02:00 remote-tool job="Security update" by=lakeline-it\n      file=update.exe signature=valid targets=14 result=ok', fact: 'Lakeline IT says on the phone: "That was not us."',
        near: { pc: 'The PCs are the victims. Who was allowed to install software on them?' },
        fix: [['Allow only files with a valid signature', false, 'This file had one. The attacker used the real tool of the supplier.'], ['The supplier needs MFA, few rights, and an approval for each job', true, ''], ['Install updates twice a year', false, 'Then known holes stay open for months. The problem is who may install, not how often.']],
        note: 'Supply chain-based, managed service provider. Its tool is trusted, so the attacker needed no trick at your side. Ask what each supplier can do in your network.' },
      { id: '23b-usb', t: 'Gift', q: 'A guest left a USB stick on the counter. The receptionist wanted to find the owner. <b>Where, and what helps?</b>', at: 'usb',
        log: '11:20:03 REC-01 new device: HID keyboard\n11:20:05 REC-01 started=powershell.exe parent=explorer.exe', fact: 'A second keyboard, and two seconds later a program starts.',
        near: { pc: 'PowerShell again, but on another PC. Look at the name REC-01.' },
        fix: [['Turn off autorun for USB sticks', false, 'Autorun concerns files. This stick told the PC that it is a <b>keyboard</b>, and it typed.'], ['Scan each stick with antivirus', false, 'There may be no file on it. A keyboard can\'t be scanned.'], ['Allow only approved USB devices, and hand found sticks to IT', true, '']],
        note: 'External media-based, malicious USB. A stick can pretend to be a keyboard and type faster than any person. Leaving it as a gift is called <b>baiting</b>.' },
      { id: '23b-iot', t: 'Night scan', q: 'Something searches the company network at night. <b>Where, and what helps?</b>', at: 'cam',
        log: '03:11 src=10.20.8.31 dst=203.0.113.140 dport=23 allow\n03:14 src=10.20.8.31 dst=10.20.1.0/24 scan, 254 hosts', fact: 'Port 23 is Telnet. Nobody at Birchline uses it.',
        fix: [['Install antivirus on the device', false, 'Cameras, sensors, and printers seldom allow that. So protect them from the outside.'], ['An own network without access to servers, and a new password', true, ''], ['Turn it off at night', false, 'Attackers work in the daytime as well. And the dock needs the picture at night.']],
        note: 'IoT-based. The camera had its factory password and stood in the same network as the servers. The own network is what limits the damage.' },
      { id: '23b-ot', t: 'Belt', q: 'The belt in the warehouse suddenly runs much too fast. <b>Where, and what helps?</b>', at: 'plc',
        log: '09:40 modbus src=10.20.5.31 dst=PLC-2 write speed=180%', fact: 'Modbus is an old protocol for machines. It asks for no password.',
        near: { pc: 'The command came from the office, that is true. But which device obeyed without asking?' },
        fix: [['Separate the machines from the office, with one guarded way in', true, ''], ['Force a password change in Modbus', false, 'Modbus has no password that you could change. The protection must stand in front of it.'], ['Restart the controller each night', false, 'A restart changes nothing about who may send orders. And it can stop the belt.']],
        note: 'OT-based. The protocol trusts everybody who can reach it. So make sure that hardly anybody can. The guarded way in is often a <b>jump host</b>.' },
      { id: '23b-door', t: 'Two places', q: 'One badge is used twice in a minute. <b>Where, and what helps?</b>', at: 'door',
        log: '07:58 door=Store-3 badge=4471 ok\n07:59 door=Back    badge=4471 ok', fact: 'Store 3 and the back door of the warehouse are 7 miles apart.',
        fix: [['Tell staff to hold the badge more carefully', false, 'The owner still has the badge. Somebody else has a copy of it.'], ['Add a second badge reader at the same door', false, 'The copy would open the second one, too.'], ['Block the badge, and use cards that can\'t be copied', true, '']],
        note: 'Physical-based, access pass. Nobody drives 7 miles in a minute, so one badge is a copy. Modern encrypted cards are hard to copy, and a photo helps the guard.' },
      { id: '23b-sig', t: 'Pairing', q: 'A stranger with a laptop sits in a car next to the dock. <b>Where, and what helps?</b>', at: 'scan',
        log: '16:22 SCAN-04 bluetooth pairing accepted: "Keyboard-7F"\n16:23 SCAN-04 bluetooth file transfer out, 2.1 MB', fact: 'Nobody in the warehouse has paired anything today.',
        near: { cam: 'The camera also stands at the dock, but it has a cable. Which way does this clue describe?' },
        fix: [['A higher fence around the dock', false, 'Radio goes through a fence. The connection itself must be refused.'], ['Turn pairing off, and ask for a code each time', true, ''], ['A stronger Wi-Fi password', false, 'Wi-Fi is another radio. This device was reached by Bluetooth.']],
        note: 'Signal-based, Bluetooth. Stealing data this way is called <b>bluesnarfing</b>. Sending unwanted messages is <b>bluejacking</b>. Turn off what you do not use.' },
    ],
  },
  recall: { id: '23b', items: [
    ['Why do living-off-the-land attacks get past antivirus?', 'They use tools that belong to the system, so there is no bad file. You notice them by behavior: parent, command, and time.'],
    ['Why is a supplier such a good target?', 'One break-in opens many customers. And the customers trust the tools and updates of the supplier.'],
    ['How do you protect a camera that takes no antivirus?', ['From the outside:', 'Its own network, without a way to the servers', 'A new password and current firmware', 'No contact with the internet unless it is needed']],
    ['IoT or OT: what is the difference?', 'IoT devices sense or serve, such as cameras and printers. OT moves machines. So in OT, safety and running come before everything.'],
    ['What is wrong with a remote desktop port that faces the internet?', 'Everybody can try passwords all day, and every new flaw is reachable at once. Put a VPN with MFA in front of it.'],
  ] },
};

export default {
  id: '2-3b', minutes: 45,
  summary: 'The ways in through routers, remote access, devices, suppliers, machines, doors, and radio. You draw the attack surface map of a company.',
  data,
  widgets: { surface: (el, d) => import('./fig-2-3b.js').then(m => m.surface(el, d)) },
  sections: [
    { id: 'network', title: 'Network and remote access', covers: [0, 1], html: `
<p class="lede">The devices that connect everything are a target themselves. Whoever controls the router sees all that passes.</p>
${T(['Network-based', 'Why attackers like it', 'What stops it'], [
  ['<b>Infrastructure devices</b>: router, switch, firewall', 'At the edge, patched late, often without EDR. Sometimes the factory password still works', 'Management only from an internal admin network, MFA, quick patches'],
  ['<b>Virtualized devices</b>: virtual switch, firewall, or server host', 'One host carries many servers. Whoever has the host has all of them', 'Patch the host first, and give it a management network of its own'],
  ['<b>Session keys</b>', 'They encrypt one connection. Whoever has the key reads that connection', 'New keys for each connection, so one loss stays small'],
])}
<div class="callout trap"><b>Exam trap</b> A session <b>key</b> encrypts a connection. A session <b>token</b> proves that a user is signed in. Lesson 2.3a shows the token.</div>
<div data-w="ask" data-d="askKey"></div>
<h3>Remote access</h3>
<p>What lets staff in from home can let others in as well:</p>
${T(['Way', 'Port', 'What goes wrong', 'What stops it'], [
  ['Remote desktop, <b>RDP</b>', '3389', 'Open to the internet, so passwords are guessed day and night', 'Never open it to the internet. VPN or gateway, MFA, lockout'],
  ['<b>VNC</b>', '5900 and up', 'Weak password or none, and old versions do not encrypt', 'Only through SSH or a VPN'],
  ['<b>VPN</b>', '500 and 4500 for IPsec, 443 for TLS', 'A stolen account without MFA, or a flaw in the gateway. Then the whole network is open', 'MFA, patch it first, and let each user reach only what they need'],
])}
<div class="callout note"><b>Old devices at the edge</b> In February 2026, CISA ordered US federal agencies to replace edge devices that get no more updates, because attackers used them so often.</div>` },
    { id: 'endpoint', title: 'Endpoint-based', covers: [2], html: `
<p class="lede">An <b>endpoint</b> is a device at the end of the network, where people or programs work. Each kind has its own weak spot.</p>
${T(['Endpoint', 'Weak spot', 'What stops it'], [
  ['<b>Mobile devices, tablets</b>', 'Get lost, are updated late, mix private and work data', 'MDM, encryption, remote wipe'],
  ['<b>Workstations</b>', 'People open files here. Local administrator rights make it worse', 'No administrator rights for daily work, EDR'],
  ['<b>Servers</b>', 'Many can reach them, and they hold the data', 'Few services, few accounts, separated networks'],
  ['<b>Trusted devices</b>', 'Let in with fewer checks, such as "remember this device". A stolen one keeps the trust', 'Check the state of the device at each access'],
])}
<h3>Built-in tools and living off the land</h3>
<p>Attackers do not need to bring tools when good ones are already there:</p>
${T(['', 'Built-in tools', 'Living-off-the-land tools'], [
  ['<b>What it is</b>', 'Programs that come with the system', 'The same tools, plus others that the company uses, in the hands of an attacker'],
  ['<b>Examples</b>', 'PowerShell, <code>certutil</code>, <code>rundll32</code>, <code>ssh</code>', 'PowerShell that fetches malware, or a remote help tool of the IT department'],
  ['<b>Good or bad?</b>', 'Needed every day', 'You see it only in the <b>way</b> it is used'],
])}
<div data-w="ask" data-d="askLotl"></div>
<ul><li><b>What helps:</b> know what is normal, log every command, and allow only approved programs.</li>
<li><b>Not the same:</b> living off the land says <b>which tool</b> is used. Fileless malware says <b>where</b> it runs: in memory.</li></ul>` },
    { id: 'supply', title: 'Supply chain-based', covers: [3], html: `
<p class="lede">You check strangers. You seldom check partners, and that is what attackers count on.</p>
${T(['Supplier', 'The way in', 'Example'], [
  ['<b>Third-party provider</b>', 'An account in your network, or a bad software update', 'SolarWinds, 2020: a signed update with a hidden door'],
  ['<b>MSP</b>', 'A tool that may install software at every customer', 'Kaseya, 2021: ransomware reached customers through their providers'],
  ['<b>Logistic provider</b>', 'A device is opened or swapped on the way', 'A router arrives with changed firmware'],
  ['<b>SaaS provider</b>', 'Your data is in their cloud, and connected apps have access', 'The access of a chat add-on is stolen and used'],
])}
<div data-w="pflow" data-d="chain"></div>
<div data-w="ask" data-d="askSigned"></div>
<ul><li><b>Before the contract:</b> ask how the supplier protects itself.</li>
<li><b>After it:</b> few rights, MFA, an end date, and logs of what they do.</li>
<li><b>For deliveries:</b> seals that show when a box was opened.</li>
<li><b>For SaaS:</b> remove connections that nobody uses.</li></ul>` },
    { id: 'things', title: 'Sticks, devices, and machines', covers: [4, 5, 6], html: `
<p class="lede">A USB stick, an IoT camera, and an OT controller do not look like computers. That is why few people patch them.</p>
<h3>External media-based: malicious USB</h3>
${T(['Kind', 'What it does', 'What stops it'], [
  ['<b>Stick with bad files</b>', 'Waits for somebody to open them', 'No autorun, scan, block storage devices'],
  ['<b>Stick that acts as a keyboard</b>', 'Types commands as soon as it is plugged in. No file to scan', 'Allow only approved devices'],
  ['<b>Cable with a chip inside</b>', 'Looks like a charging cable and does the same', 'Use only your own cables'],
])}
<h3>IoT and OT side by side</h3>
${T(['', 'IoT-based', 'OT-based'], [
  ['<b>What it is</b>', 'Connected things that sense or serve', 'Systems that move machines, valves, and pumps'],
  ['<b>Examples</b>', '<b>Cameras</b>, <b>sensors</b>, <b>printers</b>', 'A PLC that runs a machine, an HMI that shows it, SCADA systems that watch many'],
  ['<b>Weak because</b>', 'Factory passwords, few updates, no room for EDR', 'Very old, may not be restarted, protocols without sign-in'],
  ['<b>What can happen</b>', 'A camera becomes a door into the network, or part of a DDoS', 'Machines stop, or people get hurt'],
  ['<b>First goal</b>', 'Keep it away from the servers', 'Safety, then running without a stop'],
  ['<b>What stops it</b>', 'Own network, new password, firmware updates', 'Separated network, one guarded way in, tests before each change'],
])}
<ul><li><b>Cameras:</b> in 2016, the Mirai malware collected many thousands of them through factory passwords.</li>
<li><b>Sensors:</b> false values lead to wrong decisions, such as in a cold store.</li>
<li><b>Printers:</b> they keep documents, and often the password of an account.</li></ul>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askOt"></div>` },
    { id: 'near', title: 'Doors and signals', covers: [7, 8], html: `
<p class="lede">Some attackers come close: to the door, or into the range of a radio.</p>
${T(['Physical-based', 'What goes wrong', 'What stops it'], [
  ['<b>Lock and key</b>', 'Keys are copied, lost, or never returned. Locks are picked', 'A list of who has which key, new locks after a loss'],
  ['<b>Access vestibule</b>', 'Two doors, one open at a time. It fails when a door is propped open or a group pushes in', 'An alarm for open doors, a guard or camera'],
  ['<b>Access passes</b>', 'Badges are lost, lent, or copied', 'Block at once, encrypted cards, a photo on the badge'],
])}
<p>An access vestibule is a protection. It stands in this list because a badly used one is a way in. Its older name is <b>mantrap</b>.</p>
${T(['Signal-based', 'Range', 'Attacks', 'What stops it'], [
  ['<b>Bluetooth</b>', 'About 10 m, more with a good antenna', 'Bluejacking sends messages. Bluesnarfing steals data. Forced pairing', 'Off when not used, no open pairing, updates'],
  ['<b>RF</b>', 'Meters to kilometers', 'Jamming, or recording the signal of a remote key and playing it again', 'Codes that change each time, shielding'],
  ['<b>NFC</b>', 'A few centimeters', 'Skimming, and the relay below', 'Locked phone, limits for payments'],
])}
<div data-w="ladder" data-d="relay"></div>` },
    { id: 'map', title: 'Draw the map', covers: [0, 1, 2, 3, 4, 5, 6, 7, 8], html: `
<p class="lede">Nine clues, nine places. Find the way in for each one, and close it.</p>
<div data-w="surface" data-d="map"></div>` },
  ],
  traps: [
    'A session key encrypts one connection. A session token proves a sign-in.',
    'Living off the land uses normal tools. There is no bad file to find.',
    'A valid signature shows who made an update, not that it is harmless.',
    'A VPN protects the way. It does not make the PC at home safe.',
    'Moving remote desktop to another port hides nothing.',
    'In OT, safety and running come before confidentiality.',
    'A USB stick can act as a keyboard. Turning off autorun does not stop that.',
    'Bluejacking sends messages. Bluesnarfing steals data.',
  ],
  cards: [
    ['Name three network-based vectors.', 'Infrastructure devices, virtualized devices, and session keys.'],
    ['Why are routers and firewalls attractive targets?', 'They stand at the edge, see all traffic, are patched late, and often have no EDR.'],
    ['What is a session key?', 'A temporary key that encrypts one connection.'],
    ['Which port does remote desktop use?', '3389'],
    ['Which ports does VNC use?', '5900 and up.'],
    ['What is the safest way to offer remote desktop to staff at home?', 'Behind a VPN or a gateway, with MFA. Never directly on the internet.'],
    ['What is a trusted device?', 'A device that a system lets in with fewer checks, for example a remembered one.'],
    ['What are built-in tools?', 'Programs that come with the system, such as PowerShell or certutil.'],
    ['What does living off the land mean?', 'An attacker uses tools that are already there and does not bring malware.'],
    ['How do you detect living-off-the-land attacks?', 'By behavior: which program started the tool, with which command, and when.'],
    ['Name four kinds of suppliers that can be a vector.', 'Third-party providers, managed service providers, logistic providers, and SaaS providers.'],
    ['Why is an MSP a valuable target?', 'Its tool reaches all of its customers.'],
    ['What is the risk of a logistic provider?', 'A device can be opened or swapped on the way.'],
    ['What is baiting?', 'Leaving something tempting, such as a USB stick, so that somebody uses it.'],
    ['Why can\'t you scan a USB stick that acts as a keyboard?', 'It sends key presses, not files.'],
    ['Name three IoT devices that CompTIA lists as vectors.', 'Cameras, sensors, and printers.'],
    ['What is OT?', 'Operational technology: systems that control machines, valves, and pumps.'],
    ['What comes first in OT security?', 'Safety, and that the system keeps running.'],
    ['What is an access vestibule?', 'A small room with two doors. Only one opens at a time.'],
    ['Bluejacking or bluesnarfing: which one steals data?', 'Bluesnarfing. Bluejacking only sends unwanted messages.'],
    ['How far does NFC reach?', 'A few centimeters.'],
    ['What is a relay attack?', 'Two devices pass a signal on, so that a distant card or key seems to be near.'],
    ['What is jamming?', 'Blocking a radio signal with a stronger one.'],
  ],
  quiz: [
    { q: 'What does this log line show?', x: 'fw01 admin login success\n  user=admin src=198.51.100.9 iface=wan1', o: ['A normal backup of the firewall', 'A user who opens a VPN connection from home', 'An administrator sign-in from the internet', 'A failed attack on a web server'], a: 2, why: 'The interface wan1 faces the internet, and the login worked. Management should be possible only from an internal network.' },
    { q: 'A company finds remote desktop open to the internet on one server. What is the best fix?', o: ['Put it behind a VPN with MFA', 'Move it from port 3389 to 33890', 'Rename the administrator account', 'Allow only 10 users at a time'], a: 0, why: 'After that, strangers can\'t reach the service at all. Another port is found by the next scan.' },
    { q: 'Malware reaches 60 companies within one hour. All of them use the same IT service company. Which vector is most likely?', o: ['Signal-based', 'Supply chain-based', 'External media-based', 'Physical-based'], a: 1, why: 'The common point is the managed service provider. Its management tool reaches every customer.' },
    { q: 'An EDR alert shows these lines. The antivirus found no bad file. What is this technique called?', x: 'parent=EXCEL.EXE\nprocess=powershell.exe\nargs="-w hidden -enc JABjAD0A..."', o: ['Bluesnarfing', 'Session hijacking', 'Watering hole', 'Living off the land'], a: 3, why: 'The attacker uses PowerShell, which belongs to Windows. The parent and the hidden window show the abuse.' },
    { q: 'A camera in the lobby starts to scan the internal network. Which measure would have limited the damage most?', o: ['A network of its own for such devices', 'A better picture resolution', 'Antivirus that is installed on the camera', 'A longer cable to the switch'], a: 0, why: 'In a separated network, the camera can\'t reach the servers. Antivirus usually can\'t be installed on it.' },
    { q: 'An engineer wants to run an aggressive vulnerability scan against the controllers of a bottling plant at noon. What is the main concern?', o: ['The scan will find too many flaws', 'The controllers have no IP address', 'The scan could stop the machines', 'The scan could show the recipe'], a: 2, why: 'Old controllers can fail under a scan. In OT, safety and running come first, so test and plan it.' },
    { q: 'An employee plugs in a USB stick found in the parking lot. What do these lines show?', x: '14:02:10 new device: HID keyboard\n14:02:12 started=powershell.exe', o: ['A stick with an infected document', 'A stick that acts as a keyboard', 'A driver update by Windows', 'A user who types quickly'], a: 1, why: 'The stick signed on as a keyboard, and a command ran two seconds later. No document was opened.' },
    { q: 'Badge 2207 opens a door in Denver at 08:14 and a door in Boston at 08:15. What is the most likely explanation?', o: ['The clocks use the same time zone', 'The employee works in both offices', 'The door system has lost its network', 'Somebody uses a copy of the badge'], a: 3, why: 'Nobody can be in both cities within one minute. One badge must be a copy, so block it at once.' },
    { q: 'Which measure protects best against a bad update from a trusted software vendor?', o: ['Checking only the digital signature', 'Installing it at night', 'Testing it on a few PCs first', 'Downloading it twice'], a: 2, why: 'If the vendor was hacked, the signature is valid as well. A small test group shows odd behavior before all PCs have it.' },
    { q: 'A thief in a crowded train holds a phone near a bag, and a partner pays in a store with the card in that bag. What is this?', o: ['An NFC relay attack', 'Bluejacking', 'RF jamming', 'A cloned access pass'], a: 0, why: 'The two phones pass the signal on, so that the card seems to be at the terminal. Bluejacking only sends messages.' },
    { q: 'An attacker takes over one physical server that runs 25 virtual servers. Why is this so serious?', o: ['Virtual servers have no passwords', 'Control of the host gives control of all 25', 'Virtual servers can\'t be backed up', 'The host is always open to the internet'], a: 1, why: 'The host stands under all virtual machines. So patch it first and keep its management separate.' },
    { q: 'Which two are typical weaknesses of IoT devices?', o: ['They encrypt too much data', 'They keep the password from the factory', 'They need a user to sign in each day', 'They get few updates', 'They run only on batteries'], a: [1, 3], why: 'Factory passwords and missing updates are the classic pair. That is how Mirai collected its cameras.' },
    { q: 'A company buys network switches. The seals on the boxes are broken when they arrive. Which vector should the team think of?', o: ['SaaS provider', 'Managed service provider', 'Built-in tools', 'Logistic provider'], a: 3, why: 'Somebody could have opened or swapped the devices on the way. Do not install them before they are checked.' },
    { q: 'A former partner\'s cloud app can still read the company\'s files. Nobody has used it for a year. What should be done?', o: ['Remove the connection of the app', 'Change the Wi-Fi password', 'Encrypt the laptop disks', 'Ask the partner to protect the app better'], a: 0, why: 'The app has its own access to the SaaS data. As long as it exists, a break-in at the partner reaches you, too.' },
    { q: 'A laptop is marked as trusted and skips MFA. It is stolen while it is unlocked. Which principle would have reduced the risk?', o: ['Giving the laptop a longer name', 'Trusting devices only on weekdays', 'Checking the device at every access', 'Using VNC and not RDP'], a: 2, why: 'Trust that is given once stays with a stolen device. A check at every access can refuse it as soon as it is reported.' },
    { q: 'Attackers record the signal of a remote key and play it again to open a gate. What prevents this?', o: ['A stronger transmitter', 'Codes that change each time', 'A second remote of the same kind', 'A shorter antenna'], a: 1, why: 'A recorded code is useless when the gate expects a new one. This is called a rolling code.' },
  ],
};
