// Objective 4.1: basic network security concepts.
const data = {
  start: {
    problem: 'An old office camera still has its default password. Nobody thinks a camera matters. Three weeks later, ransomware locks the payroll server. How does one lead to the other?',
    idea: 'Every single protection fails some day. So put several in a row, and make sure that one weak spot opens only <b>a small part</b> of the network.',
    points: ['<b>Prove who it is:</b> authentication, certificates', '<b>Limit what they may do:</b> least privilege, segments, locks', '<b>Make stolen data useless:</b> encryption', '<b>Notice it:</b> accounting, cameras, honeypots'],
    know: ['Sort a control under confidentiality, integrity, or availability', 'Judge which of two weaknesses to fix first', 'Explain what a certificate adds to encryption', 'Choose between RADIUS, TACACS+, LDAP, and SAML', 'Explain why IoT, OT, and guests get their own segments'],
  },
  riskwork: {
    title: 'Choose which flaw to fix', q: 'A scan finds a flaw in the VPN gateway, and one in a lab server. Your team can fix one today. Which one? (A made-up case.)',
    rows: [
      ['The VPN gateway has an unpatched flaw. It faces the Internet.', 'The flaw is the <b>vulnerability</b>. The <b>threat</b> is anyone on the Internet who looks for it.', 'Likelihood: high.'],
      ['Working attack code for it is public.', 'That code is the <b>exploit</b>. Nobody has used it on us, but that says nothing about tomorrow.', 'Likelihood: higher still.'],
      ['Behind the gateway is the whole company network.', '<b>Impact</b> is what we lose if it happens.', 'Impact: high.'],
      ['The flaw in the lab server has a worse score. The server has no network cable.', 'The higher score first? No: a score rates the flaw, not our case. Almost nobody can reach it.', '<b>Gateway today.</b> The lab server stays offline until it is patched.'],
    ],
    end: 'risk is likelihood times impact. A bad flaw that nobody can reach can wait.',
  },
  askRest: {
    q: 'A file server has full-disk encryption. An attacker signs in over the network with a stolen password, and copies files. What does the disk encryption do?',
    o: [
      ['Nothing. The files open as usual', true, 'The running server decrypts them for every signed-in user. Encryption at rest protects a disk that somebody carries away. Against a stolen password use MFA and least privilege.'],
      ['It makes the copied files unreadable', false, 'That is true for a stolen disk. Who reads the disk here: the thief, or the server itself?'],
      ['It blocks the copy, because the password is not the key', false, 'The disk was unlocked when the server started. What does a signed-in user see after that?'],
    ],
  },
  askCert: {
    q: 'The admin page of a switch shows a certificate warning. A colleague says: "It is encrypted anyway, so just go on." What is the risk?',
    o: [
      ['The connection is not really encrypted', false, 'It is encrypted, warning or not. But encrypted to whom?'],
      ['The certificate slows the switch down', false, 'The warning is not about speed. Which question could the browser not answer?'],
      ['The page may belong to an attacker', true, 'Encryption hides the data on the way. It does not say who receives it. An attacker can make a certificate too, and it causes the same warning.'],
      ['The switch will soon stop working', false, 'An expired certificate also gives a warning, but the device runs on. What does a certificate prove?'],
    ],
  },
  askMfa: {
    q: 'A sign-in asks for a password, and then for a PIN. One fake sign-in page gets both. Why did the second step not help?',
    o: [
      ['The PIN was too short', false, 'A long PIN would be typed into the same page. What do a password and a PIN have in common?'],
      ['Both are something you know, so one trick gets both', true, 'MFA helps because <b>different</b> categories need different attacks. A fingerprint or a FIDO2 key cannot be typed into a page. Two steps of one kind are not MFA.'],
      ['The two steps must be on different days', false, 'Time between them changes nothing. What matters is the kind of proof. Which kinds were asked for?'],
    ],
  },
  aaawork: {
    title: 'Which protocol does this job?', q: 'A company has its accounts in Active Directory. Four systems need sign-in. (A made-up case.)',
    rows: [
      ['Staff join the Wi-Fi with their own account.', 'An access point lets people on the <b>network</b>. It only has to ask: yes or no?', '<b>RADIUS</b> between the access points and the server.'],
      ['The RADIUS server must check the account.', 'Does it need its own user list? No, the directory has one. It must be able to <b>look things up</b> there.', '<b>LDAP</b> to Active Directory, as LDAPS on port 636.'],
      ['Juniors may use "show" on routers, but not "configure".', 'RADIUS can sign them in too. But it gives rights once, at sign-in. Here, <b>each command</b> must be checked.', '<b>TACACS+</b>'],
      ['The HR app runs at a cloud provider.', 'Give the provider our passwords? No. The app should trust a signed statement from us.', '<b>SAML</b>, with our identity provider.'],
    ],
    end: 'getting on the network: RADIUS. Commands on devices: TACACS+. Looking up users: LDAP. Web apps: SAML.',
  },
  askHoney: {
    q: 'At night, your honeypot reports one connection from a PC in accounting. The firewall logs thousands of blocked packets every hour. Why does the one matter more?',
    o: [
      ['The honeypot holds the most valuable data', false, 'It only looks valuable. Who has a reason to connect to a system that nobody uses?'],
      ['The firewall cannot see traffic at night', false, 'It works all day. But how many of its entries are worth a look?'],
      ['A honeypot blocks attacks, and a firewall only logs them', false, 'It is the other way round: a honeypot lets the attacker in on purpose. What do you learn from that?'],
      ['Nobody has a normal reason to touch it', true, 'So there is almost no noise: one connection is a finding. The PC in accounting is probably taken over, and somebody is looking around from there.'],
    ],
  },
  askOt: {
    q: 'A controller in a factory has a known flaw, and a patch is out. The plant team does not install it today, but isolates the controller first. Why is that sensible?',
    o: [
      ['Industrial systems are not attacked', false, 'They are, and some attacks stopped whole plants. So what is the reason to wait?'],
      ['An untested change could stop a machine', true, 'It could even hurt someone: in OT, safety and availability come first. So they test the patch, and install it at a planned stop. Until then, the segment protects it.'],
      ['Confidentiality matters most in a factory', false, 'Which part of the CIA triad does a running machine depend on?'],
    ],
  },
  recall: { id: 'n41', items: [
    ['What is the difference between a vulnerability, a threat, an exploit, and risk?', ['One story:', 'vulnerability: the window does not close', 'threat: a burglar in the area', 'exploit: climbing in', 'risk: how likely that is, times what you would lose']],
    ['Why is a self-signed certificate not enough, although it encrypts?', 'Nobody you trust confirms who made it. You could have an encrypted connection to an attacker.'],
    ['Why are a password and a security question not MFA?', 'Both are something you know. One trick can get both. A second factor must be of a different kind.'],
    ['Why does a network team often use RADIUS and TACACS+ side by side?', 'RADIUS decides who gets on the network. TACACS+ controls what each admin may do on a device, command by command, and logs it.'],
    ['How does segmentation help with a hacked camera, and with a PCI DSS audit?', 'The attacker stays in the camera segment. And the audit covers the segment with card data, not the whole network.'],
  ] },
  cia: {
    title: 'Which part of the CIA triad?', buckets: ['Confidentiality', 'Integrity', 'Availability'], items: [
      ['Encrypting a laptop drive', 'Confidentiality', 'Only authorized people can read it.'], ['A file hash matches the published hash', 'Integrity', 'Proves it was not altered.'], ['Redundant ISP links', 'Availability', ''], ['TLS on the intranet site', 'Confidentiality', 'TLS also gives integrity, but keeping it secret is the headline.'], ['Digital signature on a firmware image', 'Integrity', ''], ['DDoS mitigation service', 'Availability', ''], ['Role-based access to HR files', 'Confidentiality', ''], ['UPS and generator', 'Availability', ''],
    ],
  },
  terms: { title: 'Match the term', pairs: [['Vulnerability', 'A weakness, such as unpatched firmware'], ['Threat', 'Someone or something that could exploit a weakness'], ['Exploit', 'The code or technique that uses the weakness'], ['Risk', 'Likelihood x impact of it actually happening']] },
  enc: {
    title: 'Data in transit vs at rest', tabs: [
      { name: 'In transit', html: '<div class="qq"><div class="ql">Protects data moving across a network</div><div class="qp"><i class="v">TLS / HTTPS</i><i class="v">IPSec VPN</i><i class="v">SSH</i><i class="v">WPA3</i></div></div>', caption: 'Anyone capturing packets sees ciphertext. Protects against eavesdropping and on-path attacks.' },
      { name: 'At rest', html: '<div class="qq"><div class="ql">Protects stored data</div><div class="qp"><i class="v">BitLocker / FileVault</i><i class="v">Encrypted database</i><i class="v">Encrypted backups</i><i class="v">SED drives</i></div></div>', caption: 'A stolen laptop, disk, or backup tape is unreadable without the key.' },
    ],
    table: [['Protects', 'Data on the wire or air', 'Data on disks, tapes, cloud storage'], ['Examples', 'TLS, IPSec, SSH, WPA2/3', 'Full-disk encryption, database and backup encryption'], ['Stops', 'Sniffing, on-path attacks', 'Theft of devices or media'], ['Typical cipher', 'AES via TLS/IPSec', 'AES-256']],
  },
  pki: {
    title: 'How a certificate is trusted', step: true, rows: [
      { label: 'Root CA', parts: [['Self-signed', '#8e4ec6', 2], ['In your trust store', '#8e4ec6', 3]], note: 'A root certificate authority signs its own certificate. Operating systems and browsers ship with a list of trusted roots. Roots are kept offline.' },
      { label: 'Intermediate CA', parts: [['Signed by root', '#3451d1', 3], ['Issues server certs', '#3451d1', 2]], note: 'Does the day-to-day signing, so the root never has to be online. If it is compromised, the root can revoke it.' },
      { label: 'Server certificate', parts: [['intranet.corp.example.com', '#0e9f8e', 3], ['Signed by intermediate', '#0e9f8e', 2]], note: 'Contains the server name (subject or SAN), its public key, a validity period, and the issuer\'s signature.' },
      { label: 'Browser checks', parts: [['Chain to trusted root', '#1a7f4b', 2], ['Name matches', '#1a7f4b', 1.5], ['Not expired or revoked', '#1a7f4b', 2]], note: 'Any failure is a certificate warning. A <b>self-signed</b> certificate fails the first check: it is encrypted but nobody vouches for it, so users learn to click through warnings. Fine for a lab, not for users.' },
    ],
  },
  aaa: { items: [['Authentication', 'who are you? (password, MFA, certificate)'], ['Authorization', 'what may you do? (least privilege, RBAC)'], ['Accounting', 'what did you do? (logs)'], ['Least privilege', 'only the access the job needs'], ['RBAC', 'permissions given to roles, users get roles']] },
  factors: {
    title: 'Authentication factors and methods', layout: 'chips',
    items: [
      { k: 'Something you know', color: '#3451d1', text: 'Password, PIN, passphrase.' },
      { k: 'Something you have', color: '#0e9f8e', text: 'Phone authenticator app, hardware key (FIDO2), smart card.' },
      { k: 'Something you are', color: '#8e4ec6', text: 'Fingerprint, face, retina.' },
      { k: 'Somewhere you are', color: '#d4890b', text: 'Location or geofence. Usually an extra condition rather than a factor by itself.' },
      { k: 'MFA', name: 'Multifactor authentication', color: '#c8333b', text: 'Two or more different categories. A password plus a security question is still one factor.', trap: 'Two passwords is not MFA.' },
      { k: 'Time-based', color: '#1a7f4b', text: 'TOTP codes that change every 30 seconds, and time-of-day rules (contractors can sign in 7 AM to 7 PM only). Both depend on accurate clocks.' },
      { k: 'SSO', name: 'Single sign-on', color: '#5b6475', text: 'Sign in once, reach many apps. Fewer passwords, but the identity provider becomes critical.' },
    ],
  },
  aaaproto: {
    title: 'Identity protocols', layout: 'chips',
    cmp: { cols: ['Transport', 'Encrypts', 'Best for'], rows: [
      ['UDP 1812 auth, 1813 accounting', 'Password field only', 'Network access: 802.1X, Wi-Fi, VPN'],
      ['TCP 49', 'The whole payload', 'Device administration with per-command authorization'],
      ['TCP/UDP 389; LDAPS 636', 'Only with LDAPS or StartTLS', 'Querying a directory (Active Directory)'],
      ['HTTPS, XML assertions', 'Signed (and optionally encrypted) assertions', 'Web SSO between an identity provider and cloud apps'],
    ] },
    items: [
      { k: 'RADIUS', color: '#3451d1', text: 'Combines authentication and authorization in one reply. The standard behind enterprise Wi-Fi and VPN logins.' },
      { k: 'TACACS+', color: '#c8333b', text: 'Cisco-originated. Separates authentication, authorization and accounting, so you can allow "show" but not "configure" per admin, and log every command.', trap: 'TACACS+ = TCP and full encryption. RADIUS = UDP and password-only encryption.' },
      { k: 'LDAP', color: '#0e9f8e', text: 'Lightweight Directory Access Protocol. Reads users and groups from a directory. Often the back end that RADIUS checks.' },
      { k: 'SAML', color: '#8e4ec6', text: 'Security Assertion Markup Language. The identity provider tells the app "this is Tim, authenticated, in group X" with a signed assertion.' },
    ],
  },
  saml: {
    title: 'SAML single sign-on', lanes: ['Browser', 'App (SP)', 'Identity provider'],
    scen: [{ name: 'SSO login', intro: 'You sign in once with your company\'s identity provider. Cloud apps then trust that sign-in instead of asking for their own password.', steps: [
      { a: 0, b: 1, l: 'Open the app', s: 'https://crm.example.com', t: 'The user browses to a cloud app, the service provider.' },
      { a: 1, b: 0, l: 'Redirect', s: 'go authenticate at the IdP', t: 'The app does not hold passwords. It sends the browser to the organization\'s identity provider.' },
      { a: 0, b: 2, l: 'Sign in + MFA', s: 'once per session', t: 'The user signs in with MFA. If they already did today, this step is skipped: that is the single sign-on.' },
      { a: 2, b: 0, l: 'Signed assertion', s: 'XML, signed by the IdP', t: 'The IdP returns an assertion: who the user is and their attributes.' },
      { a: 0, b: 1, l: 'Present assertion', s: 'app verifies the signature', t: 'The app trusts the IdP\'s signing certificate, checks the assertion, and logs the user in.' },
    ] }],
  },
  phys: {
    title: 'Physical security and deception', layout: 'chips',
    items: [
      { k: 'Cameras', color: '#3451d1', text: 'Deter and record. Cover entrances, MDF and IDF doors, and racks.' },
      { k: 'Locks', color: '#0e9f8e', text: 'Doors, racks, and cabinets: keys, badges, PINs, or biometrics. Badge systems also log who entered.' },
      { k: 'Geofencing', color: '#d4890b', text: 'Rules based on location: block sign-ins from other countries, or alert when a device leaves the site.' },
      { k: 'Honeypot', color: '#c8333b', text: 'A decoy system that looks valuable. No legitimate user ever touches it, so any activity is an alert and shows attacker techniques.' },
      { k: 'Honeynet', color: '#8e4ec6', text: 'A whole network of decoys to study attackers longer.' },
    ],
  },
  comp: {
    title: 'Regulations and compliance', layout: 'chips',
    cmp: { cols: ['Applies to', 'Requires', 'Network impact'], rows: [
      ['Anyone who stores, processes, or transmits payment card data', 'Firewalls, segmentation, encryption, logging, regular testing', 'Segment the cardholder data environment to shrink audit scope'],
      ['Personal data of people in the EU, wherever it is processed', 'Consent, breach notice within 72 hours, right to erasure', 'Know where personal data flows and is stored'],
      ['Data subject to a country\'s or region\'s laws', 'Data stays in an approved jurisdiction', 'Pick cloud regions and backup sites carefully'],
    ] },
    items: [
      { k: 'PCI DSS', name: 'Payment Card Industry Data Security Standard', color: '#c8333b', text: 'Industry standard for card data. Audited.' },
      { k: 'GDPR', name: 'General Data Protection Regulation', color: '#3451d1', text: 'EU privacy law with large fines.' },
      { k: 'Data locality', color: '#1a7f4b', text: 'Also called data residency or sovereignty.' },
    ],
  },
  seg: {
    title: 'Segmentation', views: [{ name: 'Zones', vb: [740, 320], mobile: {"pos": {"pci": [163, 30], "corp": [76, 120], "iot": [252, 120], "fw": [163, 215], "guest": [70, 312], "byod": [268, 312], "inet": [122, 396], "ot": [236, 470]}, "wrap": ["byod", "iot"]}, nodes: [
      { id: 'fw', x: 370, y: 160, label: 'Firewall', sub: 'routes and filters between zones', color: '#c8333b', w: 210, info: 'Every zone is its own VLAN and subnet. The firewall decides what may cross.' },
      { id: 'corp', x: 120, y: 60, label: 'Corporate', sub: 'trusted users', color: '#3451d1' },
      { id: 'guest', x: 120, y: 260, label: 'Guest Wi-Fi', sub: 'Internet only', color: '#5b6475', info: 'Guests reach the Internet and nothing internal.' },
      { id: 'inet', x: 120, y: 160, label: 'Internet', color: '#5b6475' },
      { id: 'byod', x: 370, y: 285, label: 'BYOD', sub: 'personal devices', color: '#d4890b', info: 'Bring your own device: limited access, often only to published apps, because IT does not control the device.' },
      { id: 'iot', x: 620, y: 60, label: 'IoT', sub: 'cameras, sensors, TVs', color: '#0e9f8e', info: 'Internet of Things devices are rarely patched and often insecure. Isolate them; allow only what they need.' },
      { id: 'ot', x: 620, y: 260, label: 'OT / ICS / SCADA', sub: 'industrial control', color: '#8e4ec6', info: 'Operational technology runs physical processes. Availability and safety come first, systems are old, and an outage can hurt people. Strongest isolation, often air gaps or one-way gateways.' },
      { id: 'pci', x: 370, y: 35, label: 'Cardholder data', sub: 'PCI DSS scope', color: '#c8333b' },
    ], edges: [['corp', 'fw'], ['guest', 'fw'], ['fw', 'inet'], ['byod', 'fw'], ['iot', 'fw'], ['ot', 'fw', 'restricted'], ['pci', 'fw']],
      flows: [{ ret: false, retNote: 'One way: the firewall drops the scans, so nothing comes back.', name: 'Compromised camera', color: '#c8333b', path: ['iot', 'fw'], steps: ['A camera is compromised and scans for targets.', 'The firewall only allows the few connections cameras need, so the scans are dropped. The attacker is stuck in the IoT zone.'] }, { ret: ['The website replies.', 'The firewall allows it as return traffic.', 'The guest gets the page.'], name: 'Guest browses', color: '#1a7f4b', path: ['guest', 'fw', 'inet'], steps: ['A guest opens a website.', 'The firewall allows guests out to the Internet. It drops any attempt to reach corporate.', 'The request goes out to the website.'] }],
      caption: 'Segmentation limits the blast radius. A breach in one zone does not reach the others, and compliance scope shrinks to the zones that hold regulated data.' }],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Admins must be allowed "show" commands but not "configure", with every command logged.', o: ['TACACS+', 'RADIUS', 'SAML'], a: 0, why: 'TACACS+ separates authorization and accounting per command.' },
      { q: 'Users sign in once and reach 30 cloud apps.', o: ['SSO with SAML', 'LDAP only', 'Self-signed certificates'], a: 0, why: 'SAML federation.' },
      { q: 'Password plus a code from an authenticator app.', o: ['MFA', 'SSO', 'Single factor'], a: 0, why: 'Know + have.' },
      { q: 'Browsers warn about the internal wiki certificate.', o: ['It is self-signed or not chained to a trusted root', 'TLS is disabled', 'The site uses LDAP'], a: 0, why: 'Trust chain failure.' },
      { q: 'A decoy server that alerts when anyone touches it.', o: ['Honeypot', 'Jump box', 'Screened subnet'], a: 0, why: 'Deception.' },
      { q: 'Cloud backups must stay inside the EU.', o: ['Data locality', 'PCI DSS', 'RBAC'], a: 0, why: 'Jurisdiction of stored data.' },
    ],
  },
};

export default {
  id: '4-1',
  minutes: 48,
  summary: 'The vocabulary of security: CIA, encryption, certificates, identity and access, physical and deception controls, compliance, and segmentation.',
  data,
  sections: [
    { id: 'cia', title: 'CIA and risk terms', covers: [6], html: `
<p class="lede">Every control protects confidentiality, integrity, or availability. Sort them, then pin down the risk vocabulary.</p>
<ul class="dense">
<li><b>Confidentiality:</b> what if the wrong person <b>reads</b> it?</li>
<li><b>Integrity:</b> what if somebody <b>changes</b> it?</li>
<li><b>Availability:</b> what if nobody can <b>reach</b> it?</li></ul>
<div data-w="sorter" data-d="cia"></div>
<div data-w="worked" data-d="riskwork"></div>
<div data-w="matcher" data-d="terms"></div>` },
    { id: 'enc', title: 'Encryption and certificates', covers: [0, 1], html: `
<p class="lede">Encrypt data moving and data sitting still. Certificates prove who is on the other end.</p>
<div data-w="compare" data-d="enc"></div>
<div data-w="ask" data-d="askRest"></div>
<p><b>Encryption does not say who is at the other end.</b> A certificate does. But anybody can make one, so somebody you trust has to sign it.</p>
<div data-w="layers" data-d="pki"></div>
<div data-w="ask" data-d="askCert"></div>` },
    { id: 'iam', title: 'Identity and access management', covers: [2], html: `
<p class="lede">Authenticate, authorize, account. Then know which protocol does which job.</p>
<div data-w="keyfacts" data-d="aaa"></div>
<div data-w="explorer" data-d="factors"></div>
<div data-w="ask" data-d="askMfa"></div>
<div data-w="explorer" data-d="aaaproto"></div>
<div data-w="ladder" data-d="saml"></div>
<div data-w="worked" data-d="aaawork"></div>` },
    { id: 'phys', title: 'Physical, location, and deception', covers: [3, 4, 5], html: `
<p class="lede">Locks and cameras protect the gear; geofences add location; honeypots catch the curious.</p>
<ul class="dense">
<li><b>Why physical security?</b> Whoever can touch a switch can unplug it, or use its console port.</li>
<li><b>Why deception?</b> Locks and firewalls try to keep attackers out. A decoy shows you that one got in.</li></ul>
<div data-w="explorer" data-d="phys"></div>
<div data-w="ask" data-d="askHoney"></div>` },
    { id: 'comp', title: 'Compliance and segmentation', covers: [7, 8], html: `
<p class="lede">Regulations decide what must be protected; segmentation keeps it contained. Trace a compromised camera.</p>
<div data-w="explorer" data-d="comp"></div>
<div class="fig"><div class="bar"><b>What separate segments change</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>One flat network</th><th>Segments</th></tr></thead><tbody>
<tr><td>A hacked camera reaches</td><td>Every PC and server</td><td>Only what the firewall allows</td></tr>
<tr><td>PCI DSS audit covers</td><td>The whole network</td><td>The segment with card data</td></tr>
<tr><td>Guests and private devices</td><td>Next to payroll</td><td>Internet, or a few apps</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="seg"></div>
<div data-w="ask" data-d="askOt"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'CIA: confidentiality (secret), integrity (unchanged), availability (up).',
    'Vulnerability = weakness. Threat = who or what could use it. Exploit = the method. Risk = likelihood x impact.',
    'Self-signed certificates encrypt but are not trusted: users see warnings.',
    'MFA needs different factor categories. Two passwords is one factor.',
    'RADIUS: UDP 1812/1813, encrypts the password only, network access. TACACS+: TCP 49, encrypts everything, device admin.',
    'SAML = web SSO with signed XML assertions from an identity provider.',
    'PCI DSS = card data. GDPR = EU personal data. Data locality = where data is stored.',
    'IoT and OT belong in their own segments; OT prioritizes availability and safety.',
  ],
  cards: [
    ['CIA triad', 'Confidentiality, integrity, availability.'],
    ['Data in transit', 'Data moving over a network; protect with TLS, IPSec, SSH.'],
    ['Data at rest', 'Stored data; protect with disk, database, and backup encryption.'],
    ['PKI', 'Public key infrastructure: CAs, certificates, trust chains, revocation.'],
    ['Self-signed certificate', 'Signed by its own key, not a trusted CA. Causes trust warnings.'],
    ['MFA', 'Two or more different authentication factor types.'],
    ['SSO', 'Single sign-on: one authentication for many applications.'],
    ['RADIUS', 'AAA protocol, UDP 1812/1813, used for network access and 802.1X.'],
    ['TACACS+', 'AAA protocol, TCP 49, full encryption, separate authorization; device admin.'],
    ['LDAP', 'Directory query protocol, 389 (LDAPS 636).'],
    ['SAML', 'XML-based federation for web single sign-on.'],
    ['Time-based authentication', 'TOTP codes or time-of-day access restrictions.'],
    ['Least privilege', 'Only the minimum access required.'],
    ['RBAC', 'Role-based access control: permissions assigned to roles.'],
    ['Geofencing', 'Access or alerts based on geographic location.'],
    ['Honeypot', 'Decoy system to detect and study attackers.'],
    ['Honeynet', 'Network of decoy systems.'],
    ['Vulnerability', 'A weakness that can be exploited.'],
    ['Threat', 'Potential cause of harm that could exploit a vulnerability.'],
    ['Exploit', 'Technique or code that takes advantage of a vulnerability.'],
    ['Risk', 'Likelihood that a threat exploits a vulnerability, times the impact.'],
    ['PCI DSS', 'Security standard for payment card data.'],
    ['GDPR', 'EU regulation protecting personal data.'],
    ['Data locality', 'Requirement for data to stay in a particular jurisdiction.'],
    ['SCADA / ICS / OT', 'Industrial control systems; segment them heavily.'],
  ],
  quiz: [
    { q: 'Which part of the CIA triad does a DDoS attack target?', o: ['Availability', 'Confidentiality', 'Integrity', 'Accounting'], a: 0, why: 'It takes services down.' },
    { q: 'An unpatched web server is an example of what?', o: ['Vulnerability', 'Threat', 'Exploit', 'Risk'], a: 0, why: 'A weakness.' },
    { q: 'Which protects data on a stolen laptop?', o: ['Full-disk encryption', 'TLS', 'IPSec', 'SSH'], a: 0, why: 'At rest.' },
    { q: 'Why do browsers warn about self-signed certificates?', o: ['No trusted CA vouches for them', 'They use weak encryption', 'They are always expired', 'They cannot use TLS'], a: 0, why: 'Trust, not crypto strength.' },
    { q: 'Which authentication combination is true MFA?', o: ['Password and fingerprint', 'Password and PIN', 'Two passwords', 'Username and password'], a: 0, why: 'Know + are.' },
    { q: 'Which protocol uses TCP 49 and encrypts the entire payload?', o: ['TACACS+', 'RADIUS', 'LDAP', 'Kerberos'], a: 0, why: 'TACACS+.' },
    { q: 'Which protocol is commonly used between a wireless controller and an authentication server for 802.1X?', o: ['RADIUS', 'TACACS+', 'SAML', 'SNMP'], a: 0, why: 'RADIUS.' },
    { q: 'Which technology provides web SSO using XML assertions from an identity provider?', o: ['SAML', 'LDAP', 'RADIUS', 'TACACS+'], a: 0, why: 'SAML.' },
    { q: 'Giving a help desk role only password-reset rights follows which principle?', o: ['Least privilege', 'Geofencing', 'Data locality', 'Non-repudiation'], a: 0, why: 'Minimum needed.' },
    { q: 'Sign-ins from outside the country are blocked. What is this?', o: ['Geofencing', 'RBAC', 'MFA', 'SSO'], a: 0, why: 'Location-based.' },
    { q: 'Which standard applies to a retailer that processes credit cards?', o: ['PCI DSS', 'GDPR', 'HIPAA', 'ISO 9001'], a: 0, why: 'Card data.' },
    { q: 'Smart TVs and badge readers should be placed where?', o: ['An isolated IoT segment', 'The server VLAN', 'The management VLAN', 'The corporate user VLAN'], a: 0, why: 'Limit blast radius.' },
  ],
};
