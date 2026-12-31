// Lesson 3.2b: Zero Trust, remote access, and identities. The access gate is in fig-3-2b.js.
const C = { ask: '#d4890b', think: '#8e4ec6', go: '#0e9f8e', stop: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Lena works from a hotel and signs in with the right password. So does a thief who bought that password. The VPN lets both into the whole office network. How can the company tell them apart?',
    idea: 'Being inside the network proves nothing. So check <b>every request</b>, and open <b>only what was asked for</b>. Three questions decide:',
    points: ['<b>Who</b> is asking, and how sure are we?', '<b>Which device</b> is it, and is it healthy?', '<b>Which app</b>, and does this person need it?'],
    know: ['Decide on an access request from user, device, place, and app', 'Say when a VPN is enough and when Zero Trust access fits better', 'Choose a safe protocol for remote control and file transfer', 'Tell SSE from SASE', 'Replace a service password with a gMSA, and explain why', 'Find and prevent privilege creep'],
  },
  flow: {
    title: 'One request, checked before anything opens',
    intro: 'Lena opens the customer list from a hotel. Watch what the gate does first, and what stays closed all the time.',
    vb: [700, 270],
    nodes: [
      { id: 'pc', x: 90, y: 180, label: 'Lena', sub: 'hotel Wi-Fi' }, { id: 'gate', x: 330, y: 180, label: 'Gate', sub: 'enforcement point' }, { id: 'pol', x: 330, y: 36, label: 'Policy engine', sub: 'decides' },
      { id: 'crm', x: 590, y: 110, label: 'Customer list', sub: 'hidden' }, { id: 'pay', x: 590, y: 232, label: 'Payroll', sub: 'hidden' },
    ],
    edges: [['pc', 'gate'], ['gate', 'pol'], ['gate', 'crm'], ['gate', 'pay']],
    mobile: { vb: [330, 350], pos: { pc: [72, 40], pol: [250, 40], gate: [165, 170], crm: [80, 305], pay: [262, 305] } },
    steps: [
      { ph: 'Check', color: C.ask, path: ['pc', 'gate'], l: 'Open the list', t: 'The request stops at the gate. Lena can\'t see any server yet, only the gate.' },
      { ph: 'Check', color: C.think, path: ['gate', 'pol'], l: 'May Lena?', t: 'The gate asks the policy engine. It sends what it knows: user, device, place, and app.' },
      { ph: 'Check', color: C.think, path: ['pol', 'gate'], l: 'MFA first', t: 'The hotel is a new place, so the answer is: only after a second proof.' },
      { ph: 'Check', color: C.ask, path: ['gate', 'pc'], l: 'Prove it', t: 'Lena confirms the sign-in with a security key. A thief with only the password stops here.' },
      { ph: 'Open one app', color: C.go, path: ['pc', 'gate', 'crm'], l: 'Request', t: 'The gate now opens the way to <b>this one app</b>. Payroll stays hidden.', subs: { crm: 'open for Lena' } },
      { ph: 'Open one app', color: C.go, path: ['crm', 'gate', 'pc'], l: 'Customers', t: 'The answer comes back the same way, encrypted.' },
      { ph: 'Keep checking', color: C.stop, path: ['pol', 'gate'], l: 'Stop', t: 'An hour later, the laptop reports malware. The policy engine ends the session at once.', subs: { crm: 'hidden', pc: '!device at risk' } },
      { ph: 'Keep checking', color: C.stop, path: ['gate', 'pc'], l: 'Session ended', t: 'The gate closes the connection. Nothing more goes to the app, although the password is still right.' },
    ],
  },
  askInside: {
    q: 'Omar sits <b>in the office</b>, on a cable, and opens the ticket system. A colleague says: "No need to check, Omar is inside." What is wrong with that?',
    o: [
      ['The office network is slower than the VPN', false, 'Speed has nothing to do with trust. Who else could be on the office network?'],
      ['A cable is less secure than Wi-Fi', false, 'It is not. But what does either one tell you about the person?'],
      ['The place says nothing about who it is, or if the laptop is healthy', true, 'An infected laptop is inside too, and so is a visitor at a free socket. So Zero Trust checks everywhere in the same way.'],
      ['Nothing, the office is a trusted place', false, 'That was the old idea: hard outside, soft inside. What happens once malware is inside?'],
    ],
  },
  example: {
    title: 'A technician of a supplier needs access', q: 'Kestrel Climate services the heating control of a shop. It asks for a VPN account. This case is made up.',
    rows: [
      ['"Please give us one account for the team."', 'With a shared account, no log can say who did what. And it stays when somebody leaves.', '<b>User management:</b> one account for each person, with an end date.'],
      ['They ask for the VPN.', 'The normal VPN opens the whole office network. They need one single server.', '<b>Least privilege:</b> open only the heating server for them.'],
      ['Until now, remote desktop to that server was open to the internet.', 'Everybody in the world can try passwords there, day and night.', 'Close the port. The way in is the gate, with MFA.'],
      ['Their laptops do not belong to the shop.', 'We do not know if they are patched. So do not let them connect directly.', 'Let them work on a jump server that we control, and record the session.'],
    ],
    end: 'one person, one account, one app, for a limited time, through a way that you control.',
  },
  gate: {
    title: 'You are the policy engine', signals: [['user', 'User'], ['app', 'App and job'], ['inv', 'Inventory'], ['health', 'Device health'], ['place', 'Place'], ['none', 'No objection']],
    policy: ['Risk alarm for the account: <b>block</b>', 'The job does not need this app: <b>block</b>', 'The device is not in the inventory: <b>block</b>', 'The device is not healthy: <b>block</b> until it is fixed', 'The place is new for this user: <b>ask for MFA again</b>', 'Everything fits: <b>allow</b> this app, for this session'],
    cases: [
      { id: '32b-1', t: 'Lena', q: 'Lena Ortiz from sales opens the customer list.', go: 'allow', by: 'none',
        s: { user: 'MFA passed at 8:02, no alarm', app: 'Customer list, used by sales', inv: 'WS-SALES-03, known', health: 'Patched, encrypted', place: 'Chicago office, as usual' },
        why: { any: 'Compare this signal with the policy. Does any line speak against it?', ask: 'Neither the place nor anything else is new. Asking without a reason teaches people to confirm everything.', block: 'Which line of the policy would block this request?' },
        note: 'No line speaks against it. But Lena gets the customer list only, and not the network behind it.' },
      { id: '32b-2', t: 'Dana', q: 'Dana Whitfield from accounts payable opens the invoices.', go: 'block', by: 'inv',
        s: { user: 'MFA passed, no alarm', app: 'Invoices, used by accounting', inv: 'Private tablet, <b>not known</b>', health: 'No information', place: 'Home, as usual' },
        why: { health: 'True, the health is unknown. But a line above it already decides. Why do we know nothing about this device?', any: 'This signal is fine. Go down the policy line by line and compare.', allow: 'The person is right, but the company knows nothing about this tablet.', ask: 'More proof about Dana does not tell you anything about the tablet.' },
        note: 'You can\'t judge a device that you do not know. That is why the <b>inventory</b> comes before the health check. Dana uses the company laptop.' },
      { id: '32b-3', t: 'Omar', q: 'Omar Reyes from the help desk opens the ticket system.', go: 'block', by: 'health',
        s: { user: 'MFA passed, no alarm', app: 'Tickets, used by the help desk', inv: 'WS-HELP-01, known', health: 'Updates 70 days old', place: 'Chicago office, as usual' },
        why: { place: 'The office is the usual place, so this line does not apply. And being inside does not help either.', any: 'This signal is fine. Which one looks different from a normal day?', allow: 'The person is right and the place too. But known holes in this laptop stay open for malware.', ask: 'MFA proves that it is Omar. It does not repair the laptop.' },
        note: 'Right person, right place, sick device. Omar gets a page that says what to fix, and may try again after that.' },
      { id: '32b-4', t: 'Lena away', q: 'Lena Ortiz opens the customer list again, this time from a trip.', go: 'ask', by: 'place',
        s: { user: 'Password right, no alarm', app: 'Customer list, used by sales', inv: 'WS-SALES-03, known', health: 'Patched, encrypted', place: 'Hotel in Denver, <b>first time</b>' },
        why: { user: 'A right password and no alarm. Something else is new today.', any: 'This is the same as in the office. What is different today?', allow: 'It is probably Lena. But the policy wants more than probably when the place is new.', block: 'Then nobody could work on a trip. The policy has a milder answer for a new place.' },
        note: 'More risk, more proof. Lena confirms with a security key and works on. A thief could not.' },
      { id: '32b-5', t: 'Sam', q: 'Sam Keller from the warehouse opens payroll.', go: 'block', by: 'app',
        s: { user: 'MFA passed, no alarm', app: 'Payroll, used by HR and finance', inv: 'WS-WARE-02, known', health: 'Patched, encrypted', place: 'Warehouse, as usual' },
        why: { any: 'This signal is fine. Look at what Sam wants to open.', allow: 'The person and the device are fine. But does the warehouse need payroll?', ask: 'Sam can prove to be Sam as often as you like. The job stays the same.' },
        note: 'This is <b>application access control</b>. Knowing who somebody is does not mean that they may open everything.' },
      { id: '32b-6', t: 'Marcus', q: 'Marcus Bell, IT manager, opens the firewall console.', go: 'block', by: 'user',
        s: { user: 'Chicago 9:02, Lisbon 9:20', app: 'Firewall console, used by IT', inv: 'WS-IT-01, known', health: 'Patched, encrypted', place: 'Lisbon, <b>first time</b>' },
        why: { place: 'The place is new, but a line further up already decides. Look at the two times.', any: 'This signal is fine. Look at the two times in the request.', allow: 'Nobody flies from Chicago to Lisbon in 18 minutes. So who is this?', ask: 'That is the answer for a normal trip. This account shows an alarm, and that line stands at the top.' },
        note: 'Two places in 18 minutes are impossible, so somebody else has the account. Block it, and call Marcus. The higher the rights, the more this matters.' },
    ],
    end: 'The policy is made up, but real products work like this: signals in, one decision out, for each request.',
  },
  askTunnel: {
    q: 'An engineer links two offices with a <b>GRE</b> tunnel over the internet, and says: "It is a tunnel, so nobody can read it." What is true?',
    o: [
      ['It is safe, because the packets are hidden inside others', false, 'Whoever captures the outer packet can open it. What would have to happen to the inside first?'],
      ['Anybody on the way can read it, because GRE does not encrypt', true, 'A tunnel only <b>packs</b> one protocol into another. Secrecy comes from encryption, so GRE and L2TP are combined with IPsec.'],
      ['It is safe, as long as both offices have a firewall', false, 'The firewalls stand at the two ends. The question is about the way between them.'],
      ['It does not work, because tunnels need one user', false, 'A tunnel between two offices is normal. That is called site to site. What is missing here?'],
    ],
  },
  remote: {
    title: 'Which way fits?', items: [
      { q: 'Two offices must be connected all day. Users should not notice anything.', o: ['Site-to-site VPN', 'Remote access VPN', 'Jump server', 'SFTP'], a: 0, why: 'Two gateways hold the tunnel. The computers need no extra software.' },
      { q: 'A switch in another city has lost its network connection. You still have to reach it.', o: ['RDP', 'Out-of-band management', 'Full tunnel', 'SFTP'], a: 1, why: 'A separate path, such as a cellular modem on its console port, works although the normal network is down.' },
      { q: 'A partner sends files every night. Today it is FTP. The new way should use SSH.', o: ['FTPS', 'TFTP', 'SFTP', 'HTTPS'], a: 2, why: 'SFTP runs inside SSH, on port 22. FTPS is safe too, but it is FTP with TLS.' },
      { q: 'A freelancer needs one web app, from a laptop that the company does not own.', o: ['Site-to-site VPN', 'Open RDP port', 'Full VPN account', 'ZTNA for this app'], a: 3, why: 'ZTNA opens one app after a check. A VPN account would open the network.' },
      { q: 'Managers discuss an incident. The attacker may be reading the company mail.', o: ['Another mailbox', 'End-to-end encrypted chat outside the company', 'Mail with TLS', 'The ticket system'], a: 1, why: 'It needs a channel that the attacker does not control. Mail with TLS lies readable on the mail server.' },
    ],
  },
  sse: {
    title: 'Security part (SSE) or network part (only in SASE)?', buckets: ['Security part', 'Network part'], items: [
      ['Check web traffic for malware', 'Security part', 'This is the secure web gateway.'],
      ['Steer traffic over the best of three internet lines', 'Network part', 'This is SD-WAN, the network part.'],
      ['Open one private app after a device check', 'Security part', 'This is ZTNA.'],
      ['Stop uploads to a personal cloud drive', 'Security part', 'This is the cloud access security broker.'],
      ['Connect 40 branches with each other', 'Network part', 'Networking between sites is SD-WAN.'],
    ],
  },
  askGmsa: {
    q: 'An attacker needs the password of a service account. Why does a <b>gMSA</b> make guessing hopeless, while <code>svc-backup</code> gave way after a few tries?',
    o: [
      ['The gMSA is locked after three wrong tries', false, 'It does not depend on a lockout. Who chose each of the two passwords?'],
      ['The gMSA has no password at all', false, 'It has one. Think about how long it is, and who knows it.'],
      ['Only domain administrators can use a gMSA', false, 'Named servers use it, not people. What do they fetch from the domain controller?'],
      ['Windows makes a long random password, and no person ever knows it', true, 'It is 240 bytes long and changes every 30 days. Nobody can choose it badly, write it down, or tell it to a caller.'],
    ],
  },
  askCreep: {
    q: 'An access review finds: Priya once worked at the help desk, then in IT, and now in security. Priya still has the rights of <b>all three</b> jobs. What went wrong, and when?',
    o: [
      ['At each move, new rights were added and old ones were not removed', true, 'That is <b>privilege creep</b>. Nobody attacked, and nobody noticed. The fix belongs into the process: a move takes away and adds.'],
      ['An attacker raised the rights of the account', false, 'That would be privilege escalation: sudden, and on purpose. How did these rights grow?'],
      ['Priya should have had three accounts', false, 'Then three accounts would have too many rights. What should happen on the day of a move?'],
      ['The first job had too many rights', false, 'Perhaps its rights were right for that job. Why does Priya still have them?'],
    ],
  },
  recall: { id: '32b', items: [
    ['Why is a VPN not the same as Zero Trust?', ['Both encrypt, but they open different things:', '<b>VPN:</b> a place in the network, often a large one', '<b>Zero Trust access:</b> one app, after checking user and device, again and again']],
    ['Why does the device inventory come before the health check?', 'Nobody can judge a device they do not know. Health data only comes from devices that the company manages.'],
    ['Is a tunnel encrypted?', 'Not by itself. Tunneling only packs one protocol into another. GRE and L2TP need IPsec for secrecy.'],
    ['How do SSE and SASE relate?', 'SASE is SSE plus SD-WAN. So SSE is the security from the cloud, and SASE also brings the network between the sites.'],
    ['What does a gMSA solve?', 'Service passwords that a person chose, that never change, and that many know. Windows makes and changes them, and only named servers can read them.'],
    ['How do you prevent privilege creep?', ['At the move, and afterwards:', '<b>Remove</b> old rights on the day of the move', '<b>Review</b> access regularly with the data owners', 'Give rights to <b>roles</b>, with a time limit where possible']],
  ] },
};

export default {
  id: '3-2b', minutes: 45,
  summary: 'Decide who gets in, from which device, and to which app. Then choose the right way for remote access, and clean up the accounts behind it.',
  data,
  widgets: { gate: (el, d) => import('./fig-3-2b.js').then(m => m.gate(el, d)) },
  sections: [
    { id: 'zt', title: 'Zero Trust in practice', covers: [0], html: `
<p class="lede">Zero Trust means that no request is trusted because of where it comes from. Each one is checked, and opens one thing.</p>
<div data-w="pflow" data-d="flow"></div>
<h3>What is checked</h3>
${T(['Check', 'Question', 'Signals'], [
  ['<b>User authentication</b>', 'Is it really this person?', 'MFA, risk alarms, a new country. A right password alone is not enough'],
  ['<b>Device inventory</b>', 'Do we know this device?', 'It is on the list of managed devices'],
  ['<b>Device health</b>', 'Is it in good shape?', 'Patched, encrypted, protection on, not jailbroken'],
  ['<b>Application access control</b>', 'Does the job need this app?', 'Role, app, and how sensitive the data is'],
])}
<ul><li><b>Device management</b> brings inventory and health together: a tool keeps the list and reports the state of each device.</li>
<li><b>Per session:</b> a yes counts for this app and this session. When the risk changes, the session ends.</li></ul>
<div data-w="ask" data-d="askInside"></div>
<div data-w="worked" data-d="example"></div>` },
    { id: 'gate', title: 'Decide yourself', covers: [0], html: `
<p class="lede">Six people ask for access. For each one, find the signal that decides, and then the answer.</p>
<div data-w="gate" data-d="gate"></div>` },
    { id: 'vpn', title: 'VPN and tunneling', covers: [1], html: `
<p class="lede">A VPN is an encrypted tunnel through a network that you do not trust. It protects the way, not what happens at the end of it.</p>
${T(['', 'Classic VPN', 'Zero Trust access (ZTNA)'], [
  ['<b>You get</b>', 'A place in the network', 'One app'],
  ['<b>You see</b>', 'Every server that no rule hides', 'Only what is allowed'],
  ['<b>Checks</b>', 'Mostly at the start', 'At each request, and during the session'],
  ['<b>Stolen password</b>', 'Opens a lot', 'Fails at the device check'],
])}
<h3>Kinds of VPN</h3>
${T(['Kind', 'How it works', 'Remember'], [
  ['<b>Remote access</b>', 'One user connects to the company', 'Needs software or a browser on the device'],
  ['<b>Site to site</b>', 'Two gateways connect two offices', 'Users notice nothing'],
  ['<b>Full tunnel</b>', '<b>All</b> traffic goes through the company', 'Inspected, but slower'],
  ['<b>Split tunnel</b>', 'Only company traffic goes through', 'Faster, but web traffic is not inspected, and the device is in two networks'],
])}
<p><b>Tunneling</b> means packing one protocol into another. A VPN does it, but attackers do it too: DNS tunneling smuggles data out in name lookups.</p>
<div data-w="ask" data-d="askTunnel"></div>
<h3>Protocols and ports</h3>
${T(['Protocol', 'Port', 'Use it?'], [
  ['<b>IPsec</b> with IKEv2', 'UDP 500 and 4500', 'Yes. ESP (Encapsulating Security Payload) encrypts. AH (Authentication Header) only proves that nothing changed'],
  ['<b>OpenVPN</b>', 'UDP 1194, or TCP 443', 'Yes, it is based on TLS'],
  ['<b>WireGuard</b>', 'UDP 51820', 'Yes, small and fast'],
  ['<b>SSTP</b>', 'TCP 443', 'Works through most firewalls. Mostly Windows'],
  ['<b>L2TP</b>', 'UDP 1701', 'Only with IPsec, since it does not encrypt'],
  ['<b>PPTP</b>', 'TCP 1723', 'No, it is broken'],
])}
<div class="callout note"><b>Newest state</b> New installations of Windows Server 2025 no longer accept PPTP and L2TP connections by default. An administrator would have to switch them on.</div>` },
    { id: 'ways', title: 'Remote work without open doors', covers: [1], html: `
<p class="lede">For each job there is an old way that anybody can read or attack, and a safe one.</p>
${T(['Job', 'Protocol', 'Rule'], [
  ['<b>Remote access</b> to Windows', 'RDP, port 3389', 'Never open to the internet. Put it behind a VPN, a gateway, or ZTNA, with MFA'],
  ['<b>Remote access</b> to Linux and switches', 'SSH, TCP 22', 'Sign in with keys. Never use Telnet, TCP 23'],
  ['<b>Screen sharing</b>', 'VNC, TCP 5900', 'Same as RDP: never directly from the internet'],
])}
<h3>File transfer</h3>
${T(['Name', 'Port', 'Protected?', 'Remember'], [
  ['<b>FTP</b>', 'TCP 21, data 20', 'No', 'Password in plain text'],
  ['<b>TFTP</b>', 'UDP 69', 'No', 'Not even a sign-in'],
  ['<b>SFTP</b>', 'TCP 22', 'Yes', 'Runs inside <b>SSH</b>'],
  ['<b>FTPS</b>', 'TCP 21 or 990', 'Yes', 'FTP with <b>TLS</b>'],
  ['<b>SCP</b>', 'TCP 22', 'Yes', 'Older, also over SSH'],
  ['<b>HTTPS</b>', 'TCP 443', 'Yes', 'Upload in the browser'],
])}
<h3>The people and the paths</h3>
<ul><li><b>User management:</b> one person, one account. It is created, changed, and removed together with the job.</li>
<li><b>User access with least privilege:</b> remote users reach only the apps they need, never the whole network.</li>
<li><b>Out-of-band management:</b> a separate path to the devices, such as a separate admin network or a cellular modem. It works when the main network is down or attacked.</li>
<li><b>In-band</b> is the opposite: you manage a device over the network that it serves.</li></ul>
<h3>End-to-end encrypted messaging</h3>
<p>Only sender and receiver hold the keys. Compare it with a normal encrypted connection:</p>
${T(['', 'TLS to a server', 'End to end'], [
  ['<b>Provider can read it</b>', 'Yes, on the server', 'No'],
  ['<b>Who wrote whom, when</b>', 'Visible to the provider', 'Usually still visible'],
  ['<b>Company DLP and archive</b>', 'Can work on the server', 'Can\'t see the content'],
])}
<div data-w="pick" data-d="remote"></div>` },
    { id: 'sse', title: 'Security Service Edge', covers: [1], html: `
<p class="lede">Staff work everywhere, and the apps are in the cloud. So the checks move to the cloud too, near the user. That is SSE.</p>
${T(['Part', 'Watches', 'Example'], [
  ['<b>SWG</b>', 'Web traffic on its way out', 'Blocks a page with malware'],
  ['<b>CASB</b>', 'Use of cloud apps', 'Stops an upload of customer data to a personal drive'],
  ['<b>ZTNA</b>', 'Access to private apps', 'Opens the ticket system after a device check'],
  ['<b>FWaaS</b>', 'All other traffic', 'Firewall rules without a box in the office'],
])}
${T(['', 'SSE', 'SASE'], [
  ['<b>Security from the cloud</b>', 'Yes', 'Yes'],
  ['<b>Network between sites</b>', 'No', 'Yes, with SD-WAN'],
  ['<b>Fits when</b>', 'The lines between your sites are fine', 'You want network and security from one platform'],
])}
<div class="callout note"><b>Formula</b> SASE = SSE + SD-WAN. The current exam list names only SSE, but the two are easily mixed up.</div>
<div data-w="sorter" data-d="sse"></div>` },
    { id: 'ident', title: 'Accounts that do not become a risk', covers: [2], html: `
<p class="lede">The best gate does not help when an account behind it has a weak password, or far too many rights.</p>
<h3>Services: the gMSA</h3>
<p>A service, such as a backup, needs an account too. In the attack at Birchline, somebody guessed the password of <code>svc-backup</code>.</p>
${T(['', 'Normal account', 'gMSA'], [
  ['<b>Password</b>', 'A person chose it', '240 random bytes, made by Windows'],
  ['<b>Changed</b>', 'Often never', 'Every 30 days, by itself'],
  ['<b>Who can read it</b>', 'Everybody who was told', 'Only the servers on a list'],
  ['<b>Servers</b>', 'Any', 'One or many'],
  ['<b>People can sign in with it</b>', 'Yes', 'No'],
])}
<p>This is how an administrator makes one for the backup servers:</p>
<pre class="code">PS C:\\&gt; Add-KdsRootKey -EffectiveImmediately
PS C:\\&gt; New-ADServiceAccount -Name svc-bkp -DNSHostName svc-bkp.birchline.example \`
    -PrincipalsAllowedToRetrieveManagedPassword BackupServers
PS C:\\&gt; Test-ADServiceAccount -Identity svc-bkp
True</pre>
<ul><li><b>Command 1</b> is needed once for the domain. Then the domain controllers wait up to 10 hours before they use the new key.</li>
<li><b>Command 2</b> makes the account. Only computers in the group BackupServers can get the password.</li>
<li><b>Command 3</b> runs on a backup server: it can use the account.</li>
<li><b>Limits:</b> the service must support it. And whoever controls an allowed server can use the account, so give it few rights.</li></ul>
<div data-w="ask" data-d="askGmsa"></div>
<h3>People: enough rights, and no more</h3>
${T(['Term', 'Meaning', 'What to do'], [
  ['<b>Least privilege access accounts</b>', 'Accounts with only the rights for one task', 'Give administrators two: one for mail and web, one only for admin work'],
  ['<b>Privilege creep</b>', 'Rights pile up slowly, because nobody takes the old ones away', 'Remove rights at each move, and review them regularly'],
  ['<b>Privilege escalation</b>', 'An <b>attack</b> that raises rights suddenly', 'Patch, watch, and limit'],
])}
<div data-w="ask" data-d="askCreep"></div>` },
  ],
  traps: [
    'A VPN is not Zero Trust. It protects the way, but often opens the whole network.',
    'Tunneling is not encryption. L2TP and GRE need IPsec for that.',
    'SFTP runs over SSH on port 22. FTPS is FTP with TLS. They are two different protocols.',
    'SSE has no SD-WAN. With SD-WAN it is SASE.',
    'A gMSA is one account for a group of servers. It is not a group of users.',
    'Privilege creep is slow and has no attacker. Privilege escalation is an attack.',
    'A correct password from an unknown device is still a reason to say no.',
    'Out-of-band management needs strong protection too. It is a second way in.',
  ],
  cards: [
    ['What three things does Zero Trust check for each request?', 'The user, the device, and whether this app is needed.'],
    ['What is device health?', 'The state of a device at the moment of the request: patched, encrypted, protected.'],
    ['Why does Zero Trust need a device inventory?', 'You can\'t judge a device that you do not know.'],
    ['What is application access control?', 'Access to one app because the job needs it, not access to a network.'],
    ['Site-to-site or remote access VPN: which one connects two offices?', 'Site to site. Two gateways hold the tunnel.'],
    ['Full or split tunnel: which one sends all traffic through the company?', 'The full tunnel.'],
    ['What is the risk of a split tunnel?', 'Web traffic is not inspected, and the device is in two networks at once.'],
    ['What does tunneling mean?', 'Packing one protocol into another. It does not encrypt by itself.'],
    ['Which ports does IPsec with IKEv2 use?', 'UDP 500 and 4500.'],
    ['ESP or AH: which one encrypts?', 'ESP. AH only protects integrity.'],
    ['Which port does RDP use?', '3389'],
    ['Which port do SSH, SFTP, and SCP use?', 'TCP 22'],
    ['FTPS or SFTP: which one uses TLS?', 'FTPS. SFTP runs inside SSH.'],
    ['What is out-of-band management?', 'A separate path to manage devices, which works when the main network is down.'],
    ['What does end-to-end encryption hide, and from whom?', 'The content, also from the provider. Who wrote to whom usually stays visible.'],
    ['What is SSE?', 'Security Service Edge: web, cloud app, and private app security, delivered from the cloud.'],
    ['What does SASE have that SSE does not?', 'SD-WAN, the network between sites.'],
    ['SWG, CASB, ZTNA: which one controls the use of cloud apps?', 'The CASB.'],
    ['How often does Windows change the password of a gMSA?', 'Every 30 days by default.'],
    ['Who can read the password of a gMSA?', 'Only the servers that the administrator put on the list.'],
    ['What is privilege creep?', 'Rights that pile up over time because old ones are not removed.'],
    ['Why should an administrator have two accounts?', 'Mail and web with admin rights are dangerous. The admin account is only for admin work.'],
  ],
  quiz: [
    { q: 'A user signs in with the right password and MFA from a private laptop that the company does not know. The company follows Zero Trust. What should happen?', o: ['Allow it, since MFA was passed', 'Allow it, if the laptop is in the office', 'Deny it, since the device is not known', 'Deny it, until the password is changed'], a: 2, why: 'User and device are checked separately. MFA proves the person, but nothing about the laptop. The place does not matter.' },
    { q: 'Staff at home should reach one internal web app. All other servers must stay invisible to them. Which of the following fits best?', o: ['Zero Trust network access', 'A site-to-site VPN', 'A VPN with a full tunnel for all', 'Out-of-band management'], a: 0, why: 'ZTNA opens one app after a check. A VPN, full or split, puts the device into the network.' },
    { q: 'What does this result tell the administrator?', x: 'user:    m.bell    mfa: passed\ndevice:  WS-IT-01  managed: yes\npatches: 94 days old\nresult:  DENY  rule=device-health', o: ['The user is not in the directory', 'The laptop is missing in the inventory', 'MFA was not strong enough', 'The laptop must be updated first'], a: 3, why: 'User and inventory are fine. The rule names device health, and the patches are 94 days old.' },
    { q: 'Remote users say that video calls are slow since all their traffic goes through the company VPN. What change helps, and what does it cost?', o: ['PPTP, which gives up authentication', 'A split tunnel, which gives up web inspection', 'A site-to-site VPN, which gives up all user accounts', 'A jump server, which gives up encryption'], a: 1, why: 'With a split tunnel, only company traffic uses the VPN. The rest goes directly to the internet, so the company no longer inspects it.' },
    { q: 'A partner needs encrypted file transfer. The firewall already allows SSH, and no other port should be opened. Which protocol fits?', o: ['SFTP', 'FTPS', 'TFTP', 'FTP'], a: 0, why: 'SFTP uses port 22, the same as SSH. FTPS is encrypted too, but it needs port 21 or 990 and more ports for data.' },
    { q: 'An audit finds the entry below. What should be fixed first?', x: 'rule 12  allow  any -> 10.20.1.21\n         tcp 3389  log=no\nrule 13  allow  any -> 172.16.50.10\n         tcp 443   log=yes', o: ['HTTPS to the web server is open for all', 'The web server should use port 80', 'The web server writes too many logs', 'Remote desktop is open to the internet'], a: 3, why: 'Port 3389 is RDP, open for any address, and nothing is logged. HTTPS to a public web server is normal.' },
    { q: 'An attack has cut the main network of a branch. The administrator can still reach the router over a cellular modem on its console port. What is this called?', o: ['Split tunneling', 'Failover', 'Out-of-band management', 'Site-to-site VPN'], a: 2, why: 'The path does not depend on the network that the router serves. Failover would move user traffic to another line.' },
    { q: 'A company is happy with the lines between its branches. It wants a web gateway, control of cloud apps, and access to private apps, all from the cloud. What should it buy?', o: ['SD-WAN', 'SSE', 'SASE', 'A larger VPN gateway'], a: 1, why: 'These are the security services of SSE. SASE adds SD-WAN, which the company does not need.' },
    { q: 'A web service runs on six servers with one shared account. Its password is five years old, and many people know it. What is the best replacement?', o: ['A group managed service account', 'A new password in a shared file', 'The account of the lead administrator', 'A local account on each server'], a: 0, why: 'Windows changes the password of a gMSA by itself, and all six servers can use it. People never see the password.' },
    { q: 'An employee moved from finance to marketing a year ago and can still open the payroll folder. What is this, and what would have found it?', o: ['Privilege escalation, a malware scan', 'A replay attack, a log review', 'Privilege creep, an access review', 'Federation, a directory sync'], a: 2, why: 'Old rights were never removed. A regular access review with the data owner finds that. Escalation would be an attack.' },
    { q: 'Two offices use L2TP over the internet without anything else. What is the main problem?', o: ['L2TP works only inside one building', 'L2TP does not encrypt the traffic', 'L2TP needs a certificate for each user', 'L2TP blocks file transfer'], a: 1, why: 'L2TP only builds the tunnel. IPsec has to add the encryption.' },
    { q: 'A lawyer wants a chat in which not even the provider can read messages. What should the lawyer look for?', o: ['TLS on all connections', 'A split tunnel', 'An archive with a retention rule', 'End-to-end encryption'], a: 3, why: 'With end-to-end encryption, only the two ends hold the keys. TLS protects the way to the server, where the provider can read along.' },
    { q: 'Which two are typical for a gMSA?', o: ['A person must type its password at each start', 'Windows changes its password automatically', 'It is a group of users with equal rights', 'It works on one server only', 'Only named servers can read its password'], a: [1, 4], why: 'It is one account for services on one or many servers. People neither know its password nor sign in with it.' },
    { q: 'An administrator reads mail and browses the web with a domain admin account. What should change first?', o: ['Use a separate account for daily work', 'Change the password of the account weekly', 'Add the account to more groups', 'Block all mail attachments'], a: 0, why: 'One bad link would run with domain admin rights. Least privilege means a normal account for daily work, and the admin account only for admin tasks.' },
    { q: 'In the DNS log, one laptop asks for thousands of long random names below the same domain. Which technique is most likely in use?', o: ['A full tunnel VPN', 'A DNS server outage', 'Tunneling to get data out', 'A split tunnel VPN'], a: 2, why: 'Data can be packed into name lookups, because DNS is allowed almost everywhere. Long random names under one domain are the typical sign.' },
    { q: 'A supplier asks for one shared VPN account for its five technicians. What is the best answer?', o: ['One account, with a very long password', 'One limited account for each technician', 'No account, but an open RDP port', 'One account, with a new password each year'], a: 1, why: 'Only personal accounts show who did what, and can be removed one by one. The limit keeps the damage small if one is stolen.' },
  ],
};
