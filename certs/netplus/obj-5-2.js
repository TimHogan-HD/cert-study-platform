// Objective 5.2: cabling and physical interface issues.
const C = { cu: '#3451d1', fi: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', mut: '#5b6475', p: '#8e4ec6', t: '#0e9f8e' };

const data = {
  start: {
    problem: 'After an office move, one PC has a green link light, but file copies crawl. Your colleague restarts the PC for the third time. What could you look at instead?',
    idea: 'A bad link does not say what is wrong, but <b>each fault leaves its own mark</b>. Read the mark, and you know which part to test.',
    points: ['<b>Link, but errors:</b> the signal gets damaged on the way', '<b>Link, but only drops:</b> the signal is fine, the link is full', '<b>No link:</b> wiring, optics, or a port that is off', '<b>No power:</b> PoE standard or budget'],
    know: ['Choose a cable for a speed, a distance, and a noisy place', 'Find a damaged cable run from the interface counters', 'Say who stopped a port, and bring it back the right way', 'Work out whether a switch can power one more device', 'Read the light level of an optic'],
  },
  askTen: {
    q: 'A 90 m Cat 6 run worked at 1 Gbps for years. After a switch upgrade to 10 Gbps, it shows errors. Nobody touched the cable. Why?',
    o: [
      ['The cable wore out from the higher speed', false, 'Data does not wear out copper. What does 10 Gbps ask of the cable that 1 Gbps did not?'],
      ['A 90 m run is over the limit for every copper cable', false, 'The general copper limit is 100 m. Which limit depends on the speed?'],
      ['Cat 6 needs a crossover cable at 10 Gbps', false, 'Ports sort out the pairs by themselves. Look at the length and the category together.'],
      ['It was never good enough for that speed', true, 'Faster signals use higher frequencies, which fade and leak more. Cat 6 carries 10 Gbps only to 55 m. Cat 6A reaches 100 m.'],
    ],
  },
  askSplit: {
    q: 'A basic tester shows that all eight wires arrive at the right pins. Still, the link has errors, and a certifier finds a <b>split pair</b>. How can both be true?',
    o: [
      ['The basic tester is broken', false, 'It answered its question correctly. Which question was that?'],
      ['The two wires of one signal are not twisted together', true, 'Each wire ends at the right pin, so the simple test passes. But without the shared twist, noise no longer cancels out.'],
      ['The cable is too long for the certifier', false, 'Length is another measurement. What must be true about the two wires of a pair, apart from their pins?'],
    ],
  },
  crccase: {
    title: 'Which part damages the frames?', q: 'One PC copies files slowly. Its switch port is Gi1/0/9. (A made-up case.)',
    rows: [
      ['<code>show interfaces gi1/0/9</code>: <b>1843 CRC</b>. The switch and the PC both say 1000 Mbps, full duplex.', 'A duplex mismatch? Both ends agree, so no. The frames <b>from the PC</b> arrive damaged.', 'Clear the counters and copy again. Old errors prove nothing.'],
      ['Five minutes later: 212 CRC.', 'It still happens. Many parts are possible, so take the cheapest first.', 'Swap the patch cable. Clear and copy again.'],
      ['Still rising. Another PC on the same jack gets errors too.', 'Then the first PC is fine. The cable in the wall or the switch port is left.', 'Move the run to another switch port. The errors move with it.'],
      ['So it is the run in the wall. A certifier reports a NEXT failure at the jack.', 'NEXT is crosstalk near the end you test from. Were the pairs untwisted too far?', 'Terminate the jack again. New copy: <b>0 CRC</b>.'],
    ],
    end: 'clear, change one part, test again. When the errors move, follow them.',
  },
  askSide: {
    q: 'SW1 and SW2 are connected. The SW1 port shows many CRC errors. The SW2 port shows none. What does that tell you?',
    o: [
      ['Frames from SW2 to SW1 get damaged on the way', true, 'Each port checks only what it <b>receives</b>. One direction is bad, so test the cable, the connectors, and the sender on SW2.'],
      ['SW1 sends damaged frames', false, 'If it did, which switch would count them?'],
      ['The cable is fine, because one side is clean', false, 'The two directions are not the same signal. Can one of them fail alone?'],
      ['The counter on SW2 does not work', false, 'Take the zero seriously. Which frames did SW2 check?'],
    ],
  },
  askGuard: {
    q: 'A port is <b>err-disabled</b>. You enter shutdown and no shutdown. It comes up, and seconds later it is err-disabled again. Why?',
    o: [
      ['The port hardware is broken', false, 'It came up, so it works. Who turned it off again?'],
      ['The command needs a restart of the switch', false, 'The port did come up, so the command worked at once. What did it not change?'],
      ['The cause is still there', true, 'The switch protects itself again, for example because a second switch still sends BPDUs. Remove the cause, then bring the port up.'],
      ['Someone enters shutdown each time', false, 'That would show as administratively down. What does err-disabled say about who did it?'],
    ],
  },
  poework: {
    title: 'Will the last devices get power?', q: 'A switch has 24 PoE+ ports (802.3at) and a power budget of 195 W. (Made-up numbers.)',
    rows: [
      ['24 ports, each up to 30 W.', '24 x 30 = 720 W. The budget is far lower, so not every port can give 30 W.', 'Add up what the devices may draw.'],
      ['4 cameras at 15.4 W, and 4 access points at 30 W.', '61.6 + 120 = <b>181.6 W</b>.', 'It fits. 13.4 W are left.'],
      ['One more access point, 30 W.', 'Ports are free, so it should work? The total would be <b>211.6 W</b>.', 'Over budget: the switch refuses power. Use a larger power supply, another PoE switch, or an injector.'],
      ['A camera that needs 60 W (802.3bt Type 3).', 'This time, a bigger budget does not help. The <b>port</b> stops at 30 W.', 'Wrong standard: it needs an 802.3bt port or injector.'],
    ],
    end: 'check the port first (standard), then the whole switch (budget). Both must be enough.',
  },
  askLight: {
    q: 'A fiber link starts to flap. At your end, Rx power fell from -3 dBm to -14 dBm. The other end still sends at -2.3 dBm, as always. Where do you look?',
    o: [
      ['At the optic on the other end, because it sends less light', false, 'Compare its Tx value today with the value from before. Did it change?'],
      ['Nowhere: -14 is a higher number than -3, so there is more light', false, 'These numbers are negative. Which of them is closer to zero?'],
      ['Between the two optics: connectors, bends, patch panels', true, 'The same light goes in, and far less comes out. So the path loses it. Clean and check the connectors first.'],
      ['At the speed setting of the port', false, 'A setting does not change how much light arrives. What lies between sender and receiver?'],
    ],
  },
  recall: { id: 'n52', items: [
    ['Why must the pairs in a copper cable stay twisted right up to the jack?', 'The twist makes noise hit both wires of a pair about equally, so it cancels out. Untwisted wires pick up crosstalk.'],
    ['A port shows CRC errors. Another shows only output drops. Why do they need different fixes?', ['One loses damaged frames, the other healthy ones.', '<b>CRC:</b> look at cable, connectors, noise, duplex.', '<b>Drops:</b> the queue is full. Add capacity or QoS.']],
    ['How do you tell from the status who stopped a port?', ['The status names it.', '<b>Administratively down:</b> a person', '<b>err-disabled:</b> the switch, to protect itself', '<b>suspended:</b> LACP, because settings differ', '<b>notconnect:</b> nobody. There is no signal.']],
    ['A new access point stays off, although the port is free. Which two checks do you make?', 'Does the port support the PoE standard it needs? And is enough of the switch power budget left?'],
    ['Both optics of a new fiber link send light, but there is no link. What do you try first?', 'Swap the two strands at one end, so that TX meets RX. Then check that both optics are the same type.'],
  ] },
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
  minutes: 47,
  summary: 'Find Layer 1 faults: wrong cable, signal loss, bad terminations, error counters, port states, PoE, and optics.',
  data,
  sections: [
    { id: 'cable', title: 'Wrong cable and signal loss', covers: [0, 1], html: `
<p class="lede">The right cable for the speed and distance, then the three ways a signal degrades.</p>
<div class="fig"><div class="bar"><b>Three questions rule out most cables</b></div><div class="scroll"><table class="t"><thead><tr><th>Ask</th><th>Answer</th><th>So</th></tr></thead><tbody>
<tr><td>How far?</td><td>Over 100 m</td><td>Fiber</td></tr>
<tr><td>How fast?</td><td>10 Gbps on copper</td><td>Cat 6 to 55 m, Cat 6A to 100 m</td></tr>
<tr><td>How noisy?</td><td>Motors, power cables</td><td>Shielded copper, or fiber</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="cable"></div>
<div data-w="ask" data-d="askTen"></div>
<ul class="dense">
<li><b>Copper carries electricity,</b> so other electricity disturbs it. Fiber carries light, so motors and power cables do not.</li>
<li><b>Why pairs are twisted:</b> noise then hits both wires about equally. The receiver looks only at the difference, so the noise cancels out.</li>
<li><b>Untwist the pair,</b> and that protection is gone.</li></ul>
<div data-w="explorer" data-d="sig"></div>` },
    { id: 'term', title: 'Terminations and TX/RX', covers: [2], html: `
<p class="lede">Pins and polarity. A link light does not mean the wiring is right.</p>
<ul class="dense">
<li><b>The rule:</b> what one side transmits (TX) must reach the receiver (RX) of the other.</li>
<li><b>Copper:</b> modern ports find this out themselves (auto-MDI-X).</li>
<li><b>Fiber:</b> one strand for each direction, and no port can swap them. You do it by hand.</li></ul>
<div data-w="compare" data-d="term"></div>
<div data-w="ask" data-d="askSplit"></div>` },
    { id: 'ctr', title: 'Interface counters', covers: [3], html: `
<p class="lede">Counters tell you which layer is hurting. Read them on a real switch.</p>
<ul class="dense">
<li><b>The sender adds a check value</b> to every frame. The receiver calculates it again.</li>
<li><b>Different result?</b> The frame was damaged on the way. The receiver drops it and counts a <b>CRC</b> error.</li>
<li><b>Drops are different.</b> Those frames were healthy, but the queue was full. A new cable changes nothing.</li></ul>
<div data-w="explorer" data-d="ctr"></div>
<div data-w="worked" data-d="crccase"></div>
<div data-w="ask" data-d="askSide"></div>
<p><b>Your turn.</b> Find the CRC, runts, giants, and drops counters in the output for Gi1/0/7. On a healthy port they stay at zero.</p>
<div data-w="term" data-dev="SW1" data-cmds='["show interfaces gi1/0/7","show interfaces status"]'></div>` },
    { id: 'port', title: 'Port status', covers: [4], html: `
<p class="lede">Four states that mean four different fixes. The word tells you who stopped the port: a person, the switch, LACP, or nobody.</p>
<div data-w="explorer" data-d="port"></div>
<div data-w="ask" data-d="askGuard"></div>
<p>Then bring two dead ports back yourself.</p>
<div data-w="labscen" data-s="errdis"></div>
<div data-w="labscen" data-s="shut"></div>` },
    { id: 'poe', title: 'PoE and transceivers', covers: [5, 6], html: `
<p class="lede">Power over Ethernet has two limits: what one port can give, and what the whole switch can give.</p>
<div data-w="explorer" data-d="poestd"></div>
<div data-w="worked" data-d="poework"></div>
<p><b>Your turn.</b> Add devices until the switch runs out of power. Then check the standard each one needs.</p>
<div data-w="poe" data-d="poe"></div>
<p>Optics have a limit too: enough light has to arrive.</p>
<ul class="dense">
<li><b>Light is measured in dBm.</b> The values are often negative, and closer to zero means more light.</li>
<li><b>Every 3 dB less</b> is half the light. So -14.9 dBm is far less than -2.3 dBm.</li>
<li><b>Compare</b> the Tx value at one end with the Rx value at the other. The difference got lost on the way.</li></ul>
<div data-w="compare" data-d="xcvr"></div>
<div data-w="ask" data-d="askLight"></div>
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
