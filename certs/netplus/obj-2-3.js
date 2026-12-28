// Objective 2.3: wireless devices and technologies.
const C = { ap: '#3451d1', wlc: '#8e4ec6', cl: '#5b6475', sw: '#0e9f8e', mesh: '#d4890b', rad: '#c8333b' };

const data = {
  start: {
    problem: 'A clinic has full Wi-Fi signal at every desk. Still, calls break up each morning when everybody arrives. A colleague wants to add another access point (AP). Would that help?',
    idea: 'The air is one cable that everybody shares. Every device in range <b>uses up time</b> on it, and every device in range can <b>listen</b>. That leaves you two jobs:',
    points: ['<b>Share the air well:</b> channels, bands, antennas, mesh', '<b>Decide who gets in, and hide what is sent:</b> encryption, authentication, guest networks'],
    know: ['Plan channels and widths, so that APs do not disturb each other', 'Tell SSID, BSSID, and ESSID apart', 'Choose between WPA2 and WPA3, and between a shared password and Enterprise', 'Set up Wi-Fi for guests', 'Choose the antenna and the type of access point'],
  },
  chancase: {
    title: 'Fix a channel plan', q: 'Three APs stand in a row along a hallway, all on 2.4 GHz. People near AP-2 say that Wi-Fi is slow. (A made-up case.)',
    rows: [
      ['AP-1 is on channel 1, AP-2 on 4, AP-3 on 11. The signal near AP-2 is strong.', 'More power for AP-2? No: the signal is already strong, and its neighbors would hear it even louder.', 'Compare the channels.'],
      ['Channels 1 and 4 are 3 steps of 5 MHz apart: 15 MHz.', 'Each signal is 20 to 22 MHz wide. So the two overlap.', 'Move AP-2 to <b>6</b>. That is 25 MHz from both 1 and 11.'],
      ['A fourth AP goes at the end of the hallway, after AP-3.', 'Channel 8, because nobody uses it? No: it overlaps both 6 and 11.', 'Use <b>1</b> again. AP-1 is the farthest away.'],
      ['Most laptops also support 5 GHz.', 'It reaches less far, but has far more channels. So neighbors need not share.', 'Turn on 5 GHz at 40 MHz, and band steering.'],
    ],
    end: 'strong signal but slow: suspect the channels, not the coverage. Use only clear channels, and repeat one as far away as you can.',
  },
  askWidth: {
    q: 'An open office has 14 APs on 5 GHz. A colleague sets them all to 160 MHz, "because wider is faster". What happens?',
    o: [
      ['Every AP gets faster, because each one carries more data', false, 'That is true for one AP on its own. How many separate channels are left for the other 13?'],
      ['Older laptops can no longer connect', false, 'They still connect, and use only a part of the width. What do the APs run out of?'],
      ['Most APs have to share a channel and wait for each other', true, 'Only 2 channels of 160 MHz fit, but 12 of 40 MHz. For 14 APs, narrow channels give more speed in total.'],
      ['The APs move to 2.4 GHz', false, 'An AP radio stays in its band. Count how many wide channels fit into 5 GHz.'],
    ],
  },
  askRoam: {
    q: 'Three APs share the SSID "Corp". To tell them apart, somebody renames one to "Corp-2". What do people notice when they walk past it with a laptop?',
    o: [
      ['The laptop does not move over to it by itself', true, 'A laptop roams only inside one SSID. Another name is another network. To tell APs apart, use the BSSID, which is different on every radio.'],
      ['Nothing, because the password is still the same', false, 'The laptop does not compare passwords. How does it know that two APs belong together?'],
      ['The laptop sees two APs with the same address', false, 'Each radio keeps its own MAC address. What did the rename change for the laptop?'],
    ],
  },
  askPsk: {
    q: 'An employee leaves, and you disable their user account. The office Wi-Fi uses <b>WPA3-Personal</b>. Can they still connect from the parking lot?',
    o: [
      ['No, WPA3 blocks people who left', false, 'WPA3 protects the password against guessing. Does this person need to guess?'],
      ['No, their account is disabled', false, 'Does Personal mode ask for an account at all?'],
      ['Only if they recorded a login before they left', false, 'They need no recording. What do they still know?'],
      ['Yes, they still know the password', true, 'Personal mode checks one shared password, and knows nothing about accounts. Change it on every device, or use Enterprise mode, where one disabled account is enough.'],
    ],
  },
  askGuest: {
    q: 'A guest SSID has a captive portal with rules to accept. But it is in the <b>same VLAN</b> as the staff. What is wrong with that?',
    o: [
      ['Nothing. Whoever does not accept stays out', false, 'And whoever accepts? Which devices can that visitor reach then?'],
      ['A visitor who accepts is inside the staff network', true, 'The portal is only a door. The VLAN and the firewall decide where the door leads. Guests need their own VLAN, with Internet only.'],
      ['The portal does not work without its own channel', false, 'Portals and channels have nothing to do with each other. Think about what comes after the portal.'],
    ],
  },
  askAnt: {
    q: 'An omnidirectional AP hangs on the outer wall of an office. The desks on the far side have a weak signal, but the parking lot has a strong one. Why?',
    o: [
      ['The AP is on a crowded channel', false, 'Then it would be slow, not weak. Look at where the signal is strong.'],
      ['Omnidirectional antennas are too weak for an office', false, 'They suit a room well. Where should this one hang for that?'],
      ['It sends the same signal in every direction, and half of them lead outside', true, 'Move it to the middle of the room. Or use a directional patch antenna on the wall that points inward. Then fewer strangers can listen, too.'],
    ],
  },
  setupcase: {
    title: 'Plan the Wi-Fi for an office', q: 'Two floors, twelve APs, 60 employees, and many visitors. (A made-up case.)',
    rows: [
      ['Somebody leaves almost every month.', 'One shared password would have to change every time, on every device.', 'SSID <b>Staff</b>: Enterprise mode, 802.1X with a RADIUS server.'],
      ['Some laptops do not support WPA3.', 'WPA3 only? That locks them out. WPA2 with AES is still acceptable.', 'Allow WPA2 and WPA3. On 6 GHz, only WPA3 is possible.'],
      ['Visitors need the Internet, and nothing else.', 'Accounts for visitors are too much work. But they must not reach the staff network.', 'SSID <b>Guest</b>: its own VLAN, a captive portal, client isolation.'],
      ['Twelve APs need the same settings.', 'By hand, one forgotten AP keeps old settings, and nobody coordinates the channels.', 'Lightweight APs with a <b>controller</b>.'],
    ],
    end: 'ask who connects, what their devices support, and what they may reach. Then ask who maintains it all.',
  },
  recall: { id: 'n23', items: [
    ['Why are 1, 6, and 11 the channels to use on 2.4 GHz?', 'Channels are 5 MHz apart, but a signal is 20 to 22 MHz wide. Five steps, 25 MHz, keep two signals clear of each other.'],
    ['The signal is strong, but Wi-Fi is slow. When does another AP help?', 'Only on a clear channel, where it takes over some of the people. On a channel in use, it shares the same air.'],
    ['What does WPA3-Personal do better than WPA2-Personal?', 'Its handshake, SAE, gives an attacker nothing to test guesses on offline. Each guess needs a new try at the AP.'],
    ['Why does a company use Enterprise mode instead of one password?', ['Each person has their own login, checked by a RADIUS server.', 'Block one person without changing anything for the others.', 'See who connected.']],
    ['Eighty APs need a new SSID. How does the type of AP matter?', 'Autonomous: change 80 devices one by one. Lightweight: change it once on the controller, which sends it to every AP.'],
  ] },
  ch: { title: 'Channel planner' },
  bands: {
    title: 'Frequency bands', layout: 'chips',
    cmp: { cols: ['Range', 'Speed', 'Non-overlapping channels (US)', 'Standards', 'Watch for'], rows: [
      ['Longest, best through walls', 'Lowest', '3 (1, 6, 11) at 20 MHz', '802.11b/g/n/ax/be', 'Crowded: microwaves, Bluetooth, neighbors'],
      ['Medium', 'High', 'Up to 25 at 20 MHz (incl. DFS)', '802.11a/n/ac/ax/be', 'DFS channels may move for radar'],
      ['Shortest', 'Highest', '59 at 20 MHz, 7 at 160 MHz', '802.11ax (Wi-Fi 6E) and 802.11be (Wi-Fi 7)', 'Needs new clients; WPA3 required'],
    ] },
    items: [
      { k: '2.4 GHz', color: '#d4890b', facts: [['Channels', '1 to 11 (US)'], ['Clear set', '1, 6, 11']], text: 'Travels farthest and penetrates walls best, but has only three clean channels and lots of interference.' },
      { k: '5 GHz', color: '#3451d1', facts: [['Channels', '36 to 165'], ['Bonding', '20/40/80/160 MHz']], text: 'Many more channels and less interference, shorter range. Some channels are DFS and shared with radar.' },
      { k: '6 GHz', color: '#8e4ec6', facts: [['Spectrum', '1200 MHz (US)'], ['Needs', 'Wi-Fi 6E or 7']], text: 'Wide open spectrum with no legacy devices. WPA3 and Protected Management Frames are mandatory here.' },
    ],
  },
  regs: { items: [['Channel width', 'wider = faster but fewer channels'], ['Band steering', 'nudges dual-band clients to 5 or 6 GHz'], ['802.11h', 'DFS + TPC: avoid radar, limit power'], ['Regulatory domain', 'country code sets legal channels and power']] },
  ids: {
    title: 'SSID, BSSID, ESSID',
    views: [{ name: 'One ESS', vb: [720, 270], mobile: {"groups": [{"x": 8, "y": 8, "w": 218, "h": 270, "label": "ESS: SSID \"Corp\" on every AP"}], "pos": {"a1": [117, 66], "a2": [117, 156], "a3": [117, 246], "cl": [280, 111]}}, groups: [{ x: 20, y: 20, w: 680, h: 160, label: 'ESS: SSID "Corp" on every AP', color: C.ap }], nodes: [
      { id: 'a1', x: 150, y: 100, label: 'AP-1', sub: 'BSSID 0c:8d:db:11:22:30', color: C.ap, info: '<b>BSSID</b>: the MAC address of one radio on one AP. Every basic service set (one AP\'s cell) has its own.' },
      { id: 'a2', x: 360, y: 100, label: 'AP-2', sub: 'BSSID 0c:8d:db:44:55:60', color: C.ap, info: 'Same SSID, different BSSID. Clients roam between BSSIDs without changing networks.' },
      { id: 'a3', x: 570, y: 100, label: 'AP-3', sub: 'BSSID 0c:8d:db:77:88:90', color: C.ap },
      { id: 'cl', x: 260, y: 230, label: 'Laptop', sub: 'roaming', color: C.cl, info: 'The client sees one network name (SSID) and roams to the strongest BSSID.' },
    ], edges: [['a1', 'a2'], ['a2', 'a3'], ['cl', 'a1'], ['cl', 'a2']],
      flows: [{ ret: false, retNote: 'No return leg: roaming is the laptop moving between APs, not a request.', name: 'Roam AP-1 to AP-2', path: ['a1', 'cl', 'a2'], steps: ['Laptop is associated to AP-1.', 'Signal fades as the user walks; the laptop scans.', 'It reassociates to AP-2: same SSID, new BSSID.'] }],
      caption: '<b>SSID</b> is the network name. <b>BSSID</b> is one AP radio\'s MAC. <b>ESSID</b> is the same SSID spread across many APs to form one extended service set.' }],
  },
  types: {
    title: 'Network types', layout: 'chips',
    cmp: { cols: ['Needs an AP', 'Shape', 'Typical use'], rows: [
      ['Yes', 'Clients to APs to wired LAN', 'Every office (BSS / ESS)'],
      ['No', 'Device to device (IBSS)', 'Quick file share, temporary links'],
      ['Yes, APs relay to each other', 'APs back-haul wirelessly', 'Homes, campuses, outdoor areas without cabling'],
      ['Two bridges', 'Directional link between two sites', 'Building to building'],
    ] },
    items: [
      { k: 'Infrastructure', color: '#3451d1', text: 'Clients connect to an AP that bridges to the wired network. The normal mode.' },
      { k: 'Ad hoc', color: '#d4890b', text: 'Devices talk directly with no AP. Also called an independent BSS.' },
      { k: 'Mesh', color: '#0e9f8e', text: 'Some APs have no cable and relay traffic through neighbor APs. Self-healing, but each wireless hop costs throughput.' },
      { k: 'Point to point', color: '#8e4ec6', text: 'Two directional antennas form a wireless bridge between buildings.' },
    ],
  },
  sec: {
    title: 'Encryption and authentication', layout: 'chips',
    cmp: { cols: ['Encryption', 'PSK mode', 'Enterprise mode', 'Status'], rows: [
      ['RC4 (WEP)', 'Static key', 'n/a', 'Broken, never use'],
      ['TKIP (RC4)', 'PSK', '802.1X', 'Deprecated'],
      ['AES-CCMP', 'PSK (vulnerable to offline guessing)', '802.1X / RADIUS', 'Still common, minimum acceptable'],
      ['AES-CCMP; GCMP-256 in 192-bit mode', 'SAE (resists offline guessing)', '802.1X, optional 192-bit mode', 'Current; required on 6 GHz'],
    ] },
    items: [
      { k: 'WEP', color: '#c8333b', text: 'Wired Equivalent Privacy. Cracked in minutes.' },
      { k: 'WPA', color: '#d4890b', text: 'Stopgap with TKIP. Deprecated.' },
      { k: 'WPA2', color: '#3451d1', text: 'AES-CCMP. The baseline today. Personal mode uses a pre-shared key; anyone who captures the handshake can guess weak passwords offline.' },
      { k: 'WPA3', color: '#1a7f4b', text: 'Personal mode replaces PSK with SAE (Simultaneous Authentication of Equals), so captured handshakes cannot be brute-forced offline. Adds forward secrecy and mandatory management frame protection.', trap: 'WPA3 is required on 6 GHz.' },
    ],
  },
  auth: {
    title: 'PSK vs Enterprise', scen: [
      { name: 'PSK (Personal)', intro: 'Joining Wi-Fi with a shared password, like at home. The laptop and the AP prove they both know the password without ever sending it, then build fresh encryption keys.', lanes: ['Laptop', 'AP'], steps: [
        { a: 0, b: 1, l: 'Associate', s: 'SSID Corp-Guest', t: 'The client joins the SSID.' },
        { a: 1, b: 0, l: '4-way handshake', s: 'both prove they know the passphrase', t: 'Keys are derived from the shared passphrase. Everyone on the SSID has the same one.' },
        { a: 0, b: 1, l: 'Encrypted data', s: 'AES', t: 'Simple, but if one person leaves you must change the key everywhere, and you cannot tell users apart.' },
      ] },
      { name: 'Enterprise (802.1X)', intro: 'Joining corporate Wi-Fi with your own username or certificate. The AP does not decide: it passes your credentials to a RADIUS server, which checks them and tells the AP to let you in.', lanes: ['Laptop (supplicant)', 'AP (authenticator)', 'RADIUS server'], steps: [
        { a: 0, b: 1, l: 'Associate', s: 'SSID Corp', t: 'The client joins; only EAP traffic is allowed until it authenticates.' },
        { a: 0, b: 2, l: 'EAP credentials', s: 'relayed by the AP', t: 'User name and password, or a certificate (EAP-TLS), go through the AP to the RADIUS server inside a TLS tunnel.' },
        { a: 2, b: 1, l: 'Access-Accept', s: '+ per-user key, VLAN', t: 'RADIUS checks the directory, accepts, and can assign a VLAN by group.' },
        { a: 1, b: 0, l: '4-way handshake', s: 'unique key per user', t: 'Each user gets their own encryption key. Disable one account without touching anyone else.' },
      ] },
    ],
  },
  guest: { items: [['Guest network', 'separate SSID and VLAN, Internet only'], ['Captive portal', 'web page to accept terms or log in first'], ['Client isolation', 'guests cannot reach each other'], ['Bandwidth limits', 'keep guests from swamping the link']] },
  ant: {
    title: 'Antennas', tabs: [
      { name: 'Omnidirectional', html: `<svg viewBox="0 0 280 200" width="280" height="200" style="display:block;margin:auto"><circle cx="140" cy="84" r="78" fill="color-mix(in srgb,#3451d1 10%,transparent)" stroke="#3451d1" stroke-dasharray="4 4"/><circle cx="140" cy="84" r="50" fill="color-mix(in srgb,#3451d1 12%,transparent)" stroke="none"/><rect x="134" y="70" width="12" height="28" rx="3" fill="#3451d1"/><text x="140" y="188" text-anchor="middle" font-size="13" fill="var(--ink2)">360° coverage, like a donut from above</text></svg>`, caption: 'Radiates in every horizontal direction. Mount it in the middle of the space you want to cover. Ceiling APs in offices.' },
      { name: 'Directional', html: `<svg viewBox="0 0 280 200" width="280" height="200" style="display:block;margin:auto"><path d="M22 84 L252 24 Q280 84 252 144 Z" fill="color-mix(in srgb,#d4890b 14%,transparent)" stroke="#d4890b" stroke-dasharray="4 4"/><rect x="4" y="68" width="24" height="32" rx="4" fill="#d4890b"/><text x="140" y="188" text-anchor="middle" font-size="13" fill="var(--ink2)">Energy focused in one direction</text></svg>`, caption: 'Yagi, patch, and parabolic dish antennas focus energy into a beam: more range, narrow coverage. Point-to-point links between buildings, long hallways, warehouse aisles.' },
    ],
    table: [['Coverage', '360° horizontal', 'One direction'], ['Range', 'Shorter', 'Longer (higher gain)'], ['Examples', 'Dipole, ceiling AP', 'Yagi, patch, parabolic'], ['Use', 'Rooms, open offices', 'Building-to-building, hallways']],
  },
  aps: {
    title: 'Autonomous vs lightweight APs', views: [
      { name: 'Autonomous', vb: [700, 220], mobile: {"pos": {"sw": [180, 40], "a1": [60, 150], "a2": [180, 150], "a3": [300, 150]}}, nodes: [
        { id: 'sw', x: 350, y: 50, label: 'Switch', color: C.sw },
        { id: 'a1', x: 140, y: 170, label: 'AP-1', sub: 'own config', color: C.ap, info: 'A fat AP: holds its own SSIDs, security, and channels. Fine for a few APs; painful at fifty.' },
        { id: 'a2', x: 350, y: 170, label: 'AP-2', sub: 'own config', color: C.ap },
        { id: 'a3', x: 560, y: 170, label: 'AP-3', sub: 'own config', color: C.ap },
      ], edges: [['sw', 'a1'], ['sw', 'a2'], ['sw', 'a3']], caption: 'Each AP is configured one at a time. No coordination of channels, power, or roaming.' },
      { name: 'Lightweight + WLC', vb: [700, 260], mobile: {"pos": {"wlc": [180, 35], "sw": [180, 130], "a1": [60, 230], "a2": [180, 230], "a3": [300, 230]}}, nodes: [
        { id: 'wlc', x: 350, y: 40, label: 'Wireless LAN controller', sub: 'one config for all', color: C.wlc, w: 200, info: 'The WLC (on-prem or cloud) pushes SSIDs and security, tunes channels and power automatically, and handles roaming. Lightweight APs talk to it over CAPWAP (UDP 5246/5247).' },
        { id: 'sw', x: 350, y: 120, label: 'Switch', color: C.sw },
        { id: 'a1', x: 140, y: 210, label: 'AP-1', sub: 'lightweight', color: C.ap, info: 'A thin AP that downloads its configuration from the controller. Cannot work alone.' },
        { id: 'a2', x: 350, y: 210, label: 'AP-2', sub: 'lightweight', color: C.ap },
        { id: 'a3', x: 560, y: 210, label: 'AP-3', sub: 'lightweight', color: C.ap },
      ], edges: [['wlc', 'sw', 'CAPWAP'], ['sw', 'a1'], ['sw', 'a2'], ['sw', 'a3']],
        flows: [{ ret: ['AP-2 confirms the SSID is live.', 'The switch forwards the reply over the CAPWAP tunnel.', 'The WLC marks AP-2 as updated.'], name: 'Push a new SSID', path: ['wlc', 'sw', 'a2'], steps: ['You add an SSID once, on the controller.', 'It travels over CAPWAP tunnels.', 'Every AP broadcasts it within seconds.'] }],
        caption: 'Lightweight APs are managed centrally. Required for any sizable deployment.' },
    ],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Three 2.4 GHz APs cover one open floor. Which channels?', o: ['1, 6, 11', '1, 2, 3', '6, 6, 6'], a: 0, why: 'The only non-overlapping set in North America.' },
      { q: 'A dense office needs as many separate 5 GHz channels as possible.', o: ['Use 20 or 40 MHz widths', 'Use 160 MHz everywhere', 'Use 2.4 GHz'], a: 0, why: 'Wider channels leave fewer to reuse.' },
      { q: 'An AP on channel 100 suddenly moves to channel 36. Why?', o: ['DFS detected radar (802.11h)', 'Band steering', 'WPA3 negotiation'], a: 0, why: 'DFS channels must be vacated when radar is detected.' },
      { q: 'You must revoke one employee\'s Wi-Fi access without affecting anyone else.', o: ['WPA2/WPA3-Enterprise with RADIUS', 'Change the PSK', 'Hide the SSID'], a: 0, why: 'Per-user credentials.' },
      { q: 'Link two buildings 400 m apart without cable.', o: ['Point to point with directional antennas', 'Ad hoc network', 'Omnidirectional ceiling APs'], a: 0, why: 'Focused beams for distance.' },
      { q: 'Visitors must accept an acceptable use policy before browsing.', o: ['Captive portal', 'Band steering', 'MAC filtering'], a: 0, why: 'A captive portal intercepts the first web request.' },
    ],
  },
};

export default {
  id: '2-3',
  minutes: 47,
  summary: 'Pick bands and channels, name and secure wireless networks, and choose the right antennas and AP architecture.',
  data,
  sections: [
    { id: 'ch', title: 'Channels and bands', covers: [0, 1], html: `
<p class="lede">Overlapping channels interfere. Tap channels on 2.4 GHz, then switch to 5 GHz and change the width.</p>
<div class="fig"><div class="bar"><b>Two APs that can hear each other</b></div><div class="scroll"><table class="t"><thead><tr><th>Their channels</th><th>What happens</th></tr></thead><tbody>
<tr><td>The same</td><td>They take turns. Slower, but in order.</td></tr>
<tr><td>Overlapping</td><td>Each hears the other as noise. Frames are damaged and sent again.</td></tr>
<tr><td>Clear of each other</td><td>Both send at the same time.</td></tr>
</tbody></table></div></div>
<div data-w="worked" data-d="chancase"></div>
<div data-w="channels" data-d="ch"></div>
<div data-w="ask" data-d="askWidth"></div>
<p><b>Choose a band by this rule:</b> a higher frequency reaches less far, but has room for more and wider channels.</p>
<div data-w="explorer" data-d="bands"></div>
<ul class="dense">
<li><b>Why are there rules?</b> Radar uses parts of the 5 GHz band too. So an AP must listen for it, and leave the channel.</li>
<li><b>Why set the country?</b> The legal channels and power are different in each one.</li></ul>
<div data-w="keyfacts" data-d="regs"></div>` },
    { id: 'ids', title: 'SSIDs and network types', covers: [2, 3], html: `
<p class="lede">One name, many radios. Select an AP, then trace a roam.</p>
<div data-w="diagram" data-d="ids"></div>
<div data-w="ask" data-d="askRoam"></div>
<p><b>Which type fits?</b> Ask what has a cable: the APs, only some of them, or nothing at all.</p>
<div data-w="explorer" data-d="types"></div>` },
    { id: 'sec', title: 'Encryption and authentication', covers: [4, 6], html: `
<p class="lede">WPA2 is the minimum, WPA3 the target. Enterprise mode gives every user their own key.</p>
<ul class="dense">
<li><b>Encryption</b> answers: can a stranger in range read what is sent?</li>
<li><b>Authentication</b> answers: who may join?</li></ul>
<div data-w="explorer" data-d="sec"></div>
<div class="fig"><div class="bar"><b>Why WPA3-Personal is safer</b></div><div class="scroll"><table class="t"><thead><tr><th>An attacker</th><th>WPA2-Personal</th><th>WPA3-Personal</th></tr></thead><tbody>
<tr><td>Records a login</td><td>Tests millions of passwords at home</td><td>Must ask the AP for every guess</td></tr>
<tr><td>Learns the password later</td><td>Can read what was recorded with that login</td><td>Old recordings stay secret (forward secrecy)</td></tr>
</tbody></table></div></div>
<p>Both still have one password for everybody. Compare that with Enterprise mode:</p>
<div data-w="ladder" data-d="auth"></div>
<div data-w="ask" data-d="askPsk"></div>` },
    { id: 'guest', title: 'Guest networks', covers: [5], html: `
<p class="lede">Keep visitors on their own SSID and VLAN, and show them a portal first.</p>
<div data-w="keyfacts" data-d="guest"></div>
<div data-w="ask" data-d="askGuest"></div>` },
    { id: 'hw', title: 'Antennas and access points', covers: [7, 8], html: `
<p class="lede">Shape the signal with the antenna. Scale management with a controller.</p>
<ul class="dense">
<li><b>An antenna adds no power.</b> It only decides where the power goes, like a bare bulb compared with a flashlight.</li>
<li><b>Gain</b> says how strongly it focuses. More gain reaches farther, but covers a narrower area.</li></ul>
<div data-w="compare" data-d="ant"></div>
<div data-w="ask" data-d="askAnt"></div>
<p><b>Who holds the settings?</b> Each AP on its own, or one controller for all of them.</p>
<div data-w="diagram" data-d="aps"></div>
<div data-w="worked" data-d="setupcase"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    '2.4 GHz non-overlapping channels in North America: 1, 6, 11.',
    'Wider channels (80, 160 MHz) are faster but leave fewer channels to plan with.',
    '802.11h = DFS (avoid radar) + TPC (transmit power control) in 5 GHz.',
    'BSSID is a radio MAC. ESSID is one SSID across many APs.',
    'WPA3-Personal uses SAE, which resists offline password guessing. WPA3 is mandatory on 6 GHz.',
    'Enterprise mode = 802.1X with a RADIUS server and per-user credentials.',
    'Directional antennas for distance and point to point; omnidirectional for coverage in all directions.',
    'Lightweight APs need a wireless LAN controller; autonomous APs stand alone.',
  ],
  cards: [
    ['Non-overlapping 2.4 GHz channels', '1, 6, 11 (North America).'],
    ['Channel bonding', 'Combining 20 MHz channels into 40, 80, or 160 MHz for more throughput.'],
    ['802.11h', 'DFS and TPC for 5 GHz: avoid radar and limit power.'],
    ['DFS', 'Dynamic frequency selection: leave a channel if radar is detected.'],
    ['Band steering', 'Encourages dual-band clients onto 5 or 6 GHz.'],
    ['6 GHz', 'Wi-Fi 6E / 7 band. Lots of clean spectrum; WPA3 required.'],
    ['SSID', 'Service set identifier: the network name.'],
    ['BSSID', 'Basic service set identifier: the MAC of one AP radio.'],
    ['ESSID', 'Extended service set: one SSID across many APs for roaming.'],
    ['Ad hoc', 'Device-to-device wireless with no AP (IBSS).'],
    ['Mesh network', 'APs relay traffic wirelessly to each other.'],
    ['Infrastructure mode', 'Clients connect through an AP.'],
    ['WPA2', 'AES-CCMP encryption. PSK or Enterprise.'],
    ['WPA3', 'SAE for Personal, forward secrecy, protected management frames.'],
    ['SAE', 'Simultaneous Authentication of Equals. WPA3-Personal handshake.'],
    ['PSK', 'Pre-shared key: one passphrase for everyone.'],
    ['WPA Enterprise', '802.1X authentication against RADIUS with per-user credentials.'],
    ['Captive portal', 'Web page that intercepts guests before granting access.'],
    ['Omnidirectional antenna', 'Radiates 360 degrees horizontally.'],
    ['Directional antenna', 'Focuses signal one way. Yagi, patch, parabolic.'],
    ['Lightweight AP', 'Managed by a WLC, usually over CAPWAP.'],
    ['Autonomous AP', 'Stand-alone AP with its own configuration.'],
  ],
  quiz: [
    { q: 'Which set of 2.4 GHz channels does not overlap in North America?', o: ['1, 6, 11', '1, 5, 9', '2, 7, 12', '1, 4, 8'], a: 0, why: 'Channels are 5 MHz apart and about 20 to 22 MHz wide.' },
    { q: 'An engineer wants maximum throughput for a few clients in a quiet home office. Which channel width?', o: ['160 MHz on 5 or 6 GHz', '20 MHz on 2.4 GHz', '40 MHz on 2.4 GHz', '22 MHz on 2.4 GHz'], a: 0, why: 'Wide channels in clean spectrum.' },
    { q: 'Which standard requires APs to change channel when radar is detected?', o: ['802.11h', '802.11ac', '802.1X', '802.11e'], a: 0, why: 'DFS is part of 802.11h.' },
    { q: 'Clients keep connecting on 2.4 GHz even though 5 GHz is available. Which feature helps?', o: ['Band steering', 'Captive portal', 'MAC filtering', 'Ad hoc mode'], a: 0, why: 'Steers dual-band clients.' },
    { q: 'What identifies an individual AP radio within a network?', o: ['BSSID', 'SSID', 'ESSID', 'VLAN ID'], a: 0, why: 'The radio\'s MAC.' },
    { q: 'Which Wi-Fi security protocol uses SAE?', o: ['WPA3-Personal', 'WPA2-Personal', 'WEP', 'WPA2-Enterprise'], a: 0, why: 'SAE replaces PSK in WPA3.' },
    { q: 'Which component validates user credentials in WPA2-Enterprise?', o: ['RADIUS server', 'The AP alone', 'DHCP server', 'DNS server'], a: 0, why: '802.1X with RADIUS.' },
    { q: 'A warehouse needs coverage down long, narrow aisles. Which antenna?', o: ['Directional (patch or Yagi)', 'Omnidirectional', 'Dipole on the ceiling center', 'None; use mesh'], a: 0, why: 'Focus energy along the aisle.' },
    { q: 'A company with 80 APs wants one place to manage SSIDs and channels. What should it deploy?', o: ['Lightweight APs with a WLC', 'Autonomous APs', 'Ad hoc network', 'Point-to-point bridges'], a: 0, why: 'Central controller.' },
    { q: 'Which network type uses no access point?', o: ['Ad hoc', 'Infrastructure', 'Mesh', 'ESS'], a: 0, why: 'Device to device.' },
    { q: 'Which band requires WPA3?', o: ['6 GHz', '2.4 GHz', '5 GHz', 'All bands'], a: 0, why: 'Wi-Fi 6E rules.' },
    { q: 'Guests must authenticate through a web page before reaching the Internet. What is this?', o: ['Captive portal', 'Band steering', 'BSSID filtering', '802.11h'], a: 0, why: 'Captive portal.' },
  ],
};
