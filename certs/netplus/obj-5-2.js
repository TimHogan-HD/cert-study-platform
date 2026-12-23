// Objective 5.2: cabling and physical interface issues.
const C = { cu: '#3451d1', fi: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475', p: '#8e4ec6', t: '#0e9f8e' };

const data = {
  cable: {
    title: 'Is it the right cable?', layout: 'chips',
    cmp: { cols: ['Speed', 'Max distance', 'Wrong-cable symptom'], rows: [
      ['1 Gbps', '100 m', 'On a 10G port: link falls back to 1G or throws errors'],
      ['10 Gbps (Cat 6 only to 55 m)', '100 m', 'Cat 6 on a 90 m 10G run: errors, link flaps'],
      ['10 Gbps, shielded', '100 m', 'Needs grounded shielded connectors'],
      ['25/40 Gbps', '30 m', 'Data center only, short runs'],
      ['10G to 400G', 'About 300-400 m at 10G (OM3/OM4)', 'Multimode optic on single-mode fiber: no link or high loss'],
      ['10G to 400G', 'Kilometers', 'Long runs between buildings'],
      ['Same as UTP category', 'Same', 'UTP near motors or fluorescent ballasts: CRC errors from EMI'],
    ] },
    items: [
      { k: 'Cat 5e', color: C.cu, text: 'Minimum for gigabit. Still in old buildings.' },
      { k: 'Cat 6 / 6A', color: C.cu, text: 'Cat 6 does 10G only to 55 m; Cat 6A does 10G to the full 100 m.' },
      { k: 'Cat 7', color: C.cu, text: 'Shielded pairs, not a TIA standard; uncommon.' },
      { k: 'Cat 8', color: C.cu, text: 'Short top-of-rack links at 25 or 40 Gbps.' },
      { k: 'Multimode', color: C.fi, text: 'Wide core (50 µm), cheaper LED/VCSEL optics, short distance. Aqua (OM3/OM4) or lime (OM5) jacket.' },
      { k: 'Single-mode', color: C.fi, text: 'Narrow core (9 µm), laser optics, long distance. Yellow jacket.', trap: 'Single-mode optics and multimode optics do not interoperate. Match fiber, optic, and wavelength on both ends.' },
      { k: 'STP vs UTP', name: 'Shielded vs unshielded twisted pair', color: C.p, text: 'Shielding helps in high-EMI environments (factories, near power cables) but must be grounded at the right points, or it can make things worse.' },
    ],
  },
  sig: {
    title: 'Signal degradation', layout: 'chips',
    cmp: { cols: ['What it is', 'Causes', 'Fix'], rows: [
      ['Signal from one pair bleeds into another (NEXT at the near end, FEXT at the far end)', 'Untwisting pairs too far at terminations, cheap cable', 'Re-terminate keeping twists to the jack, use certified cable'],
      ['Outside electrical noise (EMI) or radio (RFI) corrupts the signal', 'Motors, fluorescent lights, power cables in parallel', 'Reroute, cross power at 90 degrees, shielded cable, or fiber'],
      ['Signal weakens with distance', 'Runs over 100 m (copper), dirty or bent fiber, too many splices', 'Shorten the run, add a switch, clean connectors, use fiber'],
    ] },
    items: [
      { k: 'Crosstalk', color: C.bad, text: 'A cable certifier reports NEXT failures. Usually a bad termination, not a bad cable.' },
      { k: 'Interference', color: C.p, text: 'Errors that come and go with the machinery or lights nearby.' },
      { k: 'Attenuation', color: C.fi, text: 'Measured in dB. For fiber, check the received light level (dBm) against the optic\'s spec.' },
    ],
  },
  term: {
    title: 'Termination and TX/RX', tabs: [
      { name: 'Straight-through', html: '<div class="qq"><div class="ql">T568B on both ends</div><div class="qp"><i class="v">1→1</i><i class="v">2→2</i><i class="v">3→3</i><i class="v">6→6</i></div></div>', caption: 'The normal patch cable. Modern ports use auto-MDI-X, so a crossover is rarely needed.' },
      { name: 'Crossover', html: '<div class="qq"><div class="ql">T568A on one end, T568B on the other</div><div class="qp"><i>1→3</i><i>2→6</i><i>3→1</i><i>6→2</i></div></div>', caption: 'Swaps transmit and receive pairs. Only needed between like devices without auto-MDI-X.' },
      { name: 'Bad termination', html: '<div class="qq"><div class="ql">Split pair or miswire</div><div class="qp"><i class="late">pins 3 and 6 not on one pair</i><i class="late">untwisted 3 cm</i></div></div>', caption: 'May still show link but fails at speed: CRC errors, 100 Mbps fallback. A cable tester finds miswires; a certifier finds split pairs.' },
      { name: 'Fiber TX/RX swapped', html: '<div class="qq"><div class="ql">Duplex LC patch</div><div class="qp"><i class="late">TX→TX</i><i class="late">RX→RX</i></div></div>', caption: 'No link at all, light present. Flip the duplex clip so TX meets RX (A-to-B polarity).' },
    ],
  },
  ctr: {
    title: 'Interface counters', layout: 'chips',
    cmp: { cols: ['What it counts', 'Usual cause'], rows: [
      ['Frames whose checksum failed', 'Bad cable, connector, EMI, or a duplex mismatch'],
      ['Frames smaller than 64 bytes', 'Collisions (duplex mismatch), bad NIC'],
      ['Frames over 1518 bytes (or the MTU)', 'Jumbo frames on one side only, bad NIC'],
      ['Frames discarded, usually because a queue was full', 'Congestion: more traffic than the link or buffer can take'],
    ] },
    items: [
      { k: 'CRC', name: 'Cyclic redundancy check errors', color: C.bad, text: 'Rising CRCs point to Layer 1. Swap the patch cable first.', trap: 'CRC errors are counted by the receiving side. Look at the port receiving the bad frames.' },
      { k: 'Runts', color: C.fi, text: 'Too small. Late collisions and runts on a full-duplex link scream duplex mismatch.' },
      { k: 'Giants', color: C.p, text: 'Too big. Check MTU and jumbo frame settings match end to end.' },
      { k: 'Drops', color: C.mut, text: 'Input or output drops. A Layer 1 cable is fine here; this is capacity or QoS.' },
    ],
  },
  port: {
    title: 'Port status', layout: 'chips',
    cmp: { cols: ['Shows as', 'Means', 'Fix'], rows: [
      ['err-disabled', 'The switch shut the port: port security violation, BPDU guard, link flapping', 'Remove the cause, then shutdown / no shutdown (or errdisable recovery)'],
      ['administratively down / disabled', 'Someone configured "shutdown"', 'no shutdown, if the port should be in use'],
      ['suspended', 'An EtherChannel (LACP) member that does not match the bundle', 'Match speed, duplex, VLANs, and LACP mode across members'],
      ['notconnect', 'No link: nothing plugged in, bad cable, device off', 'Check the cable and the far end'],
    ] },
    items: [
      { k: 'Error disabled', color: C.bad, text: 'A protective shutdown. The port LED is off or amber.' },
      { k: 'Admin down', color: C.mut, text: 'In show ip interface brief: Status "administratively down", Protocol "down".' },
      { k: 'Suspended', color: C.fi, text: 'The link is physically up but LACP will not add it to the port channel.' },
      { k: 'Not connected', color: C.cu, text: 'Physical problem or nothing attached.' },
    ],
  },
  poe: {
    title: 'PoE budget: power up the closet', budget: 370,
    devices: [
      { k: 'VoIP phone', w: 6.5, std: '802.3af Class 2', n: 12 },
      { k: 'Wi-Fi 6E AP', w: 30, std: '802.3at (PoE+)', n: 4 },
      { k: 'PTZ camera with heater', w: 60, std: '802.3bt Type 3', n: 1 },
      { k: 'Door controller', w: 15.4, std: '802.3af', n: 2 },
      { k: 'Wi-Fi 7 AP', w: 45, std: '802.3bt Type 3', n: 0 },
    ],
  },
  poestd: {
    title: 'PoE standards', layout: 'chips',
    cmp: { cols: ['Standard', 'Power at the switch port', 'Pairs used'], rows: [
      ['802.3af', '15.4 W', '2'],
      ['802.3at', '30 W', '2'],
      ['802.3bt Type 3', '60 W', '4'],
      ['802.3bt Type 4', '90-100 W', '4'],
    ] },
    items: [
      { k: 'PoE', color: C.t, text: 'Fine for phones, sensors, simple cameras.' },
      { k: 'PoE+', color: C.cu, text: 'Most Wi-Fi 6 APs.' },
      { k: 'PoE++ Type 3', color: C.p, text: 'Wi-Fi 7 APs, PTZ cameras.' },
      { k: 'PoE++ Type 4', color: C.bad, text: 'Displays, laptops, lighting.', trap: 'A PoE+ switch port cannot power an 802.3bt device fully. It may boot with features disabled, or not at all: incorrect standard.' },
    ],
  },
  xcvr: {
    title: 'Transceiver problems', tabs: [
      { name: 'Mismatch', html: '<div class="qq"><div class="ql">Both ends must match</div><div class="qp"><i>Speed (1G vs 10G)</i><i>Fiber type (SR multimode vs LR single-mode)</i><i>Wavelength (850 vs 1310 nm)</i><i>Vendor coding</i></div></div>', caption: 'An SFP+ SR on one end and an LR on the other gives no link. Some switches also reject unsupported third-party optics.' },
      { name: 'Signal strength', html: '<pre class="code">SW1# show interfaces Te1/1/1 transceiver\n                         Optical   Optical\n           Temperature   Tx Power  Rx Power\nPort       (Celsius)     (dBm)     (dBm)\n---------  -----------   --------  --------\nTe1/1/1      34.1          -2.3     -14.9</pre>', caption: 'Rx at -14.9 dBm is too weak for a typical 10GBASE-SR optic (needs better than about -11 dBm). Clean the connectors, check bends and patch panels, or the run is too long.' },
    ],
  },
  sym: {
    title: 'What would you check first?', items: [
      { q: 'A user\'s link negotiates at 100 Mbps instead of 1 Gbps after a new jack was installed.', o: ['Termination: a pair is miswired or split', 'DHCP scope', 'PoE budget'], a: 0, why: 'Gigabit needs all four pairs; 100 Mbps uses two.' },
      { q: 'CRC errors climb only when the welding shop next door runs.', o: ['EMI: reroute or use shielded cable or fiber', 'Duplex mismatch', 'Transceiver coding'], a: 0, why: 'Interference.' },
      { q: 'New APs on a 24-port switch: the last three never power on; the first 20 are fine.', o: ['PoE power budget exceeded', 'Wrong VLAN', 'Attenuation'], a: 0, why: 'Budget.' },
      { q: 'New fiber patch between buildings, lights on both optics, no link.', o: ['TX/RX transposed', 'Port security', 'DNS'], a: 0, why: 'Polarity.' },
      { q: 'Interface shows many runts and late collisions; one side is set to 100/full, the other auto.', o: ['Duplex mismatch', 'Giants from jumbo frames', 'Crosstalk'], a: 0, why: 'The auto side falls back to half duplex.' },
      { q: 'A port bundle member shows "suspended".', o: ['LACP member settings do not match', 'Cable too long', 'PoE class wrong'], a: 0, why: 'EtherChannel mismatch.' },
    ],
  },
};

export default {
  id: '5-2',
  minutes: 40,
  summary: 'Find Layer 1 faults: wrong cable, signal loss, bad terminations, error counters, port states, PoE, and optics.',
  data,
  sections: [
    { id: 'cable', title: 'Wrong cable and signal loss', covers: [0, 1], html: `
<p class="lede">The right cable for the speed and distance, then the three ways a signal degrades.</p>
<div data-w="explorer" data-d="cable"></div>
<div data-w="explorer" data-d="sig"></div>` },
    { id: 'term', title: 'Terminations and TX/RX', covers: [2], html: `
<p class="lede">Pins and polarity. A link light does not mean the wiring is right.</p>
<div data-w="compare" data-d="term"></div>` },
    { id: 'ctr', title: 'Interface counters', covers: [3], html: `
<p class="lede">Counters tell you which layer is hurting. Read them on a real switch.</p>
<div data-w="explorer" data-d="ctr"></div>
<div data-w="term" data-dev="SW1" data-cmds='["show interfaces gi1/0/7","show interfaces status"]'></div>` },
    { id: 'port', title: 'Port status', covers: [4], html: `
<p class="lede">Four states that mean four different fixes. Then bring two dead ports back yourself.</p>
<div data-w="explorer" data-d="port"></div>
<div data-w="labscen" data-s="errdis"></div>
<div data-w="labscen" data-s="shut"></div>` },
    { id: 'poe', title: 'PoE and transceivers', covers: [5, 6], html: `
<p class="lede">Add devices until the switch runs out of power. Then check the standard each one needs.</p>
<div data-w="poe" data-d="poe"></div>
<div data-w="explorer" data-d="poestd"></div>
<div data-w="compare" data-d="xcvr"></div>
<div data-w="pick" data-d="sym"></div>` },
  ],
  traps: [
    'Cat 6 runs 10G only to 55 m; Cat 6A to 100 m. Copper Ethernet max is 100 m.',
    'Single-mode (yellow, long distance) and multimode (aqua, short) optics and fiber must match.',
    'Crosstalk = pairs interfering (bad terminations). Interference = outside EMI. Attenuation = signal loss over distance.',
    'Fiber with light but no link: suspect TX/RX swapped.',
    'CRC errors = Layer 1. Runts and late collisions = duplex mismatch. Giants = MTU mismatch. Drops = congestion.',
    'err-disabled = switch protection; administratively down = someone typed shutdown; suspended = LACP mismatch.',
    'PoE 15.4 W (af), 30 W (at), 60 W (bt Type 3), 90-100 W (bt Type 4).',
  ],
  cards: [
    ['Crosstalk', 'Signal from one wire pair interfering with another (NEXT, FEXT).'],
    ['EMI', 'Electromagnetic interference from external electrical sources.'],
    ['Attenuation', 'Loss of signal strength over distance, measured in dB.'],
    ['TX/RX transposed', 'Transmit and receive reversed; common with duplex fiber.'],
    ['CRC error', 'Frame failed its checksum; usually a physical layer problem.'],
    ['Runt', 'Frame smaller than 64 bytes.'],
    ['Giant', 'Frame larger than the maximum size (1518 bytes standard).'],
    ['Drops', 'Frames discarded, often due to full queues and congestion.'],
    ['Error disabled', 'Port shut down by the switch due to a violation or error.'],
    ['Administratively down', 'Port manually disabled with the shutdown command.'],
    ['Suspended', 'Port channel member not bundled due to mismatched settings.'],
    ['PoE power budget', 'Total watts a switch can supply to all PoE ports.'],
    ['802.3af', 'PoE, 15.4 W per port.'],
    ['802.3at', 'PoE+, 30 W per port.'],
    ['802.3bt', 'PoE++, 60 W (Type 3) or 90-100 W (Type 4).'],
    ['Transceiver mismatch', 'Optics on each end differ in type, speed, or wavelength.'],
  ],
  quiz: [
    { q: 'Which cable supports 10 Gbps to 100 m?', o: ['Cat 6A', 'Cat 5e', 'Cat 6', 'Cat 3'], a: 0, why: 'Cat 6 only to 55 m.' },
    { q: 'An interface shows a high and increasing CRC count. What is the most likely cause?', o: ['Faulty cable or EMI', 'Wrong DNS server', 'DHCP exhaustion', 'Incorrect VLAN'], a: 0, why: 'Layer 1.' },
    { q: 'A switch port shows many runts and late collisions. What is likely?', o: ['Duplex mismatch', 'MTU mismatch', 'PoE budget exceeded', 'Wrong VLAN'], a: 0, why: 'Half vs full.' },
    { q: 'Which status indicates a port was disabled by a port security violation?', o: ['err-disabled', 'administratively down', 'suspended', 'notconnect'], a: 0, why: 'Protective shutdown.' },
    { q: 'A newly installed fiber link has no connectivity though both transceivers are lit. What is the first thing to check?', o: ['TX/RX polarity', 'DNS', 'Spanning tree', 'ARP cache'], a: 0, why: 'Swap the pair.' },
    { q: 'An AP requiring 802.3bt is connected to an 802.3at port. What is the issue?', o: ['Incorrect PoE standard', 'Attenuation', 'Crosstalk', 'Duplex mismatch'], a: 0, why: '30 W is not enough.' },
    { q: 'Which describes attenuation?', o: ['Loss of signal strength over distance', 'Interference from nearby pairs', 'Outside electrical noise', 'Reflection from a bad connector'], a: 0, why: 'Distance.' },
    { q: 'A multimode SFP is connected to single-mode fiber. What is the problem?', o: ['Transceiver mismatch', 'Power budget', 'Port security', 'Routing loop'], a: 0, why: 'Optic and fiber must match.' },
    { q: 'show ip interface brief shows Gi0/1 "administratively down". What fixes it?', o: ['no shutdown', 'Replace the cable', 'Clear counters', 'shutdown then reload'], a: 0, why: 'Configured shutdown.' },
    { q: 'Many giants appear on one interface. What is likely?', o: ['MTU / jumbo frame mismatch', 'Crosstalk', 'Bad DHCP', 'PoE overload'], a: 0, why: 'Frames too big.' },
  ],
};
