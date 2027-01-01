// Objective 1.5: transmission media and transceivers.
const W = { b: '#d4890b', a: '#3451d1', n: '#0e9f8e', ac: '#8e4ec6', ax: '#c8333b', be: '#1a7f4b' };
const fiberSvg = (multi) => {
  const core = multi ? 46 : 12, y0 = 70 - core / 2;
  let rays = '';
  if (multi) {
    const paths = [[12, '#d4890b'], [28, '#c8333b'], [44, '#8e4ec6']];
    for (const [step, c] of paths) { let d = `M20 70`; let up = true; for (let x = 20 + step * 1.6; x <= 600; x += step * 1.6) { d += ` L${x} ${up ? y0 + 2 : y0 + core - 2}`; up = !up; } rays += `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`; }
  } else rays = `<line x1="20" y1="70" x2="600" y2="70" stroke="#d4890b" stroke-width="2.5"/>`;
  return `<div class="fbr"><p>${multi ? 'Core 50 or 62.5 µm: many light paths (modes)' : 'Core about 9 µm: one light path'}</p><svg viewBox="9 ${70 - core / 2 - 23} 602 ${core + 46}" width="602" aria-hidden="true"><rect x="10" y="${70 - core / 2 - 22}" width="600" height="${core + 44}" rx="8" fill="var(--panel)" stroke="var(--line2)"/><rect x="10" y="${y0}" width="600" height="${core}" fill="color-mix(in srgb,#2b8ac6 22%,transparent)"/>${rays}</svg><p>The tinted strip is the core. Around it is the cladding, which keeps the light in.</p></div>`;
};
const data = {
  start: {
    problem: 'A switch goes into a second closet, 300 m away. Your manager asks: "Can we just run a network cable?" The supplier lists six cables and five modules. Which ones work, and why?',
    idea: 'A signal gets weaker and less clear on its way. So every medium trades <b>distance</b> against <b>speed</b> and <b>price</b>. Four questions rule out most choices:',
    points: ['<b>How far?</b> Up to 100 m: twisted pair copper. Farther: fiber.', '<b>How fast?</b> The speed decides the cable category and the module.', '<b>Through what space?</b> Air ducts, a rack, or open air.', '<b>What is at each end?</b> Both ends must match.'],
    know: ['Pick a Wi-Fi standard by its band and its main feature', 'Read a name such as 10GBASE-LR', 'Choose between copper, multimode, and single-mode', 'Match modules, connectors, and jackets to a job', 'Explain why a link stays down when both modules fit'],
  },
  askWifi: {
    q: 'An access point has only an 802.11ac radio. Laptops connect. Old scanners with 802.11g do not even see the network. Why?',
    o: [
      ['The access point is too fast for the scanners', false, 'Two devices can agree on a lower speed, but only after they hear each other. What must they share first?'],
      ['The scanners do not know the Wi-Fi password', false, 'Then they would see the network, and fail to join it. Why do they not see it at all?'],
      ['The two sides use different bands', true, '802.11ac uses only 5 GHz. 802.11g uses only 2.4 GHz. For such devices, keep a 2.4 GHz radio on.'],
    ],
  },
  askSat: {
    q: 'A remote site has a GEO satellite link. It pays for four times the speed. Downloads are faster, but calls still have the same delay. Why?',
    o: [
      ['The signal still travels just as far', true, 'Up and down, there and back, is about 143,000 km. Light needs almost half a second for that. Only a lower orbit (LEO) shortens the way.'],
      ['Voice calls need more bandwidth than downloads', false, 'A call needs very little. Think of a longer road, not a wider one. What did the upgrade not change?'],
      ['Rain weakens the signal', false, 'Rain fade comes and goes with the weather. This delay is always there. What is always the same?'],
    ],
  },
  askCat: {
    q: 'An 80 m Cat 6 cable works well at 1 Gbps. After an upgrade to 10 Gbps cards at both ends, the link is not reliable. Why?',
    o: [
      ['Cat 6 can never carry 10 Gbps', false, 'It can, on a short run. So what does the length change?'],
      ['The cable is longer than copper allows', false, 'Copper allows 100 m in general, and this is 80 m. Is that limit the same at every speed?'],
      ['10 Gbps needs full-duplex cable', false, 'Gigabit copper already runs full duplex. Compare the frequencies each speed uses.'],
      ['Faster signals fade and mix sooner', true, 'More speed needs higher frequencies. Cat 6 keeps a 10 Gbps signal clear to about 55 m. Cat 6a has less crosstalk, so it reaches 100 m.'],
    ],
  },
  askFiber: {
    q: 'Multimode fiber has the wider core, so more light gets in. Why does it reach less far than single-mode?',
    o: [
      ['The light leaks out of the wide core on its way', false, 'The cladding keeps the light in, in both kinds. How many ways through the core are there?'],
      ['Each pulse arrives spread out', true, 'Light takes many paths, some longer. So one pulse runs into the next. This is modal dispersion. Single-mode has one path, so nothing arrives late.'],
      ['Multimode is made for slower links', false, 'It carries 10 Gbps and more. The limit is the distance. What happens to a pulse on the way?'],
    ],
  },
  askXcvr: {
    q: 'One end of a link has a 10GBASE-SR module, the other a 10GBASE-LR module. Both fit, and both are 10 Gbps Ethernet. The link stays down. Why?',
    o: [
      ['One end needs four lanes for 10 Gbps', false, 'An SFP+ module has one 10 Gbps lane. Four lanes are QSFP+. Speed and lanes match here. What does not?'],
      ['LR is too strong for a short cable', false, 'That can matter on some links, but these two do not fit together at any length. What do S and L stand for?'],
      ['They use different wavelengths', true, 'SR sends at 850 nm over multimode. LR sends at 1310 nm over single-mode. Use the same type at both ends.'],
    ],
  },
  mediawork: {
    title: 'Choose a cable for a long link', q: 'Two closets in one long factory hall, 250 m apart. The link must run at 10 Gbps. (A made-up case.)',
    rows: [
      ['250 m at 10 Gbps.', 'Cat 6a does 10 Gbps. But copper ends at <b>100 m</b>.', 'Fiber.'],
      ['Multimode or single-mode?', 'Single-mode also works, but its modules cost more. 10GBASE-SR reaches 300 m on OM3 multimode.', 'OM3 fiber with 10GBASE-SR.'],
      ['Both switches have empty SFP+ slots.', 'SFP is 1 Gbps, QSFP+ is 40. <b>SFP+</b> is 10.', 'Two SFP+ modules, both SR.'],
      ['The modules take LC. The wall panel has square sockets.', 'Wrong modules? No. Square is <b>SC</b>: same fiber, other plug.', 'Multimode patch cords, LC to SC.'],
      ['The cable crosses a ceiling space used for air.', 'Fiber carries no current, so is any jacket fine? No: the jacket can still burn.', 'A <b>plenum</b> jacket.'],
    ],
    end: 'distance, speed, module, connector, jacket. Each answer makes the list shorter.',
  },
  recall: { id: 'n15', items: [
    ['Why do people keep 2.4 GHz, when 5 GHz is faster?', 'It reaches farther, and old devices know nothing else. The price: it is crowded, with only three channels that do not overlap (1, 6, 11).'],
    ['What does the name 10GBASE-SR tell you?', '10 Gbps, baseband, short reach. So: multimode fiber, up to 300 or 400 m.'],
    ['Two buildings are 3 km apart. Which fiber, and why?', 'Single-mode. Its thin core gives light one path, so pulses stay sharp for kilometers.'],
    ['Why is a DAC the usual choice inside a rack?', 'It is cheap, uses little power, and adds little delay. It has no separate modules. A passive one reaches about 7 m.'],
    ['Why does a cable above the ceiling sometimes need a special jacket?', 'If the space moves air, smoke from burning PVC would spread through the building. Plenum jackets resist fire and make little smoke.'],
  ] },
  wifi: {
    title: '802.11 standards', layout: 'chips', hint: 'Newest last', items: [
      { k: '802.11a', badge: '5 GHz', color: W.a, facts: [['Band', '5 GHz'], ['Max', '54 Mbps'], ['Year', '1999']], text: 'Early 5 GHz standard. Shorter range than 2.4 GHz, less interference.' },
      { k: '802.11b', badge: '2.4 GHz', color: W.b, facts: [['Band', '2.4 GHz'], ['Max', '11 Mbps'], ['Year', '1999']], text: 'First widely used Wi-Fi. Channels 1, 6, and 11 do not overlap.' },
      { k: '802.11g', badge: '2.4 GHz', color: W.b, facts: [['Band', '2.4 GHz'], ['Max', '54 Mbps'], ['Year', '2003']], text: 'Brought 54 Mbps to 2.4 GHz, backward compatible with b.' },
      { k: 'Wi-Fi 4', badge: '802.11n', color: W.n, facts: [['Band', '2.4 and 5 GHz'], ['Max', '600 Mbps'], ['Key tech', 'MIMO, 40 MHz']], text: 'Introduced MIMO (multiple antennas) and channel bonding.' },
      { k: 'Wi-Fi 5', badge: '802.11ac', color: W.ac, facts: [['Band', '5 GHz only'], ['Max', '~6.9 Gbps'], ['Key tech', 'MU-MIMO down, 160 MHz']], text: 'Wider channels and downlink multi-user MIMO.', trap: '802.11ac is 5 GHz only.' },
      { k: 'Wi-Fi 6 / 6E', badge: '802.11ax', color: W.ax, facts: [['Band', '2.4, 5 (6E adds 6 GHz)'], ['Max', '~9.6 Gbps'], ['Key tech', 'OFDMA, BSS coloring']], text: 'Built for dense environments: OFDMA splits a channel among many clients at once. 6E adds the uncrowded 6 GHz band.' },
      { k: 'Wi-Fi 7', badge: '802.11be', color: W.be, facts: [['Band', '2.4, 5, 6 GHz'], ['Max', '~46 Gbps'], ['Key tech', 'MLO, 320 MHz']], text: 'Beyond the objective list, but shipping now. Multi-link operation uses several bands at once.' },
    ],
  },
  wan: { cmp: {"cols": ["Latency", "Coverage", "Watch out for", "Typical use"], "rows": [["Low on 5G", "Where towers reach", "Signal strength, data caps", "Backup WAN, IoT, mobile"], ["~600 ms round trip", "Almost anywhere", "Rain fade, high latency", "Remote sites with no other option"], ["~25 to 60 ms", "Almost anywhere", "Needs a clear view of the sky", "Rural broadband"]]},
    title: 'Other wireless media', layout: 'chips', items: [
      { k: 'Cellular', color: '#3451d1', facts: [['Generations', '4G LTE, 5G'], ['5G latency', 'low ms'], ['Use', 'backup WAN, mobile']], text: 'Common as failover for branch routers, and for IoT and remote sites.' },
      { k: 'Satellite (GEO)', color: '#d4890b', facts: [['Orbit', '~35,786 km'], ['Latency', '~600 ms RTT'], ['Weather', 'rain fade']], text: 'Covers anywhere with a view of the sky, but the distance adds large latency. Bad for voice and gaming.' },
      { k: 'Satellite (LEO)', color: '#1a7f4b', facts: [['Orbit', '~550 km'], ['Latency', '~25 to 60 ms'], ['Example', 'Starlink']], text: 'Low earth orbit constellations bring latency close to terrestrial broadband.' },
    ],
  },
  copper: {
    title: 'Twisted pair categories', layout: 'chips', items: [
      { k: 'Cat 5', color: '#5b6475', facts: [['Speed', '100 Mbps'], ['Bandwidth', '100 MHz'], ['Distance', '100 m']], text: 'Legacy. Fast Ethernet.' },
      { k: 'Cat 5e', color: '#0e9f8e', facts: [['Speed', '1 Gbps'], ['Bandwidth', '100 MHz'], ['Distance', '100 m']], text: 'Enhanced: less crosstalk. Minimum for gigabit.' },
      { k: 'Cat 6', color: '#3451d1', facts: [['Speed', '1 Gbps (10G to 55 m)'], ['Bandwidth', '250 MHz'], ['Distance', '100 m']], text: 'Common for new installs. 10GBASE-T only over short runs.' },
      { k: 'Cat 6a', color: '#8e4ec6', facts: [['Speed', '10 Gbps'], ['Bandwidth', '500 MHz'], ['Distance', '100 m']], text: 'Augmented: full 10 Gbps at 100 m. Thicker cable.' },
      { k: 'Cat 7', color: '#b0568a', facts: [['Speed', '10 Gbps'], ['Bandwidth', '600 MHz'], ['Distance', '100 m'], ['Shielding', 'S/FTP']], text: 'Fully shielded. Not a TIA standard, and uses GG45 or TERA connectors in its pure form.' },
      { k: 'Cat 8', color: '#c8333b', facts: [['Speed', '25 or 40 Gbps'], ['Bandwidth', '2000 MHz'], ['Distance', '30 m']], text: 'Short data center runs, switch to server.', trap: 'Cat 8 reaches only 30 m. Every other category is rated for 100 m.' },
    ],
  },
  e8023: {
    title: '802.3 Ethernet standards', layout: 'chips', items: [
      { k: '100BASE-TX', color: '#5b6475', facts: [['Speed', '100 Mbps'], ['Media', 'Cat 5 copper'], ['Reach', '100 m']], text: 'Fast Ethernet. The number is the speed, BASE is baseband, T is twisted pair.' },
      { k: '1000BASE-T', color: '#0e9f8e', facts: [['Speed', '1 Gbps'], ['Media', 'Cat 5e+ copper'], ['Reach', '100 m']], text: 'Gigabit over all four pairs.' },
      { k: '10GBASE-T', color: '#3451d1', facts: [['Speed', '10 Gbps'], ['Media', 'Cat 6a copper'], ['Reach', '100 m']], text: 'Ten gigabit on copper (55 m on Cat 6).' },
      { k: '1000BASE-SX', color: '#d4890b', facts: [['Speed', '1 Gbps'], ['Media', 'multimode fiber'], ['Reach', '~550 m']], text: 'S = short wavelength (850 nm), multimode.' },
      { k: '1000BASE-LX', color: '#1a7f4b', facts: [['Speed', '1 Gbps'], ['Media', 'single-mode fiber'], ['Reach', '5 km+']], text: 'L = long wavelength (1310 nm). Single-mode for distance.' },
      { k: '10GBASE-SR', color: '#d4890b', facts: [['Speed', '10 Gbps'], ['Media', 'multimode fiber'], ['Reach', '300 to 400 m']], text: 'Short reach. Distance depends on OM3 or OM4 grade.' },
      { k: '10GBASE-LR', color: '#1a7f4b', facts: [['Speed', '10 Gbps'], ['Media', 'single-mode fiber'], ['Reach', '10 km']], text: 'Long reach.' },
      { k: '10GBASE-ER', color: '#1a7f4b', facts: [['Speed', '10 Gbps'], ['Media', 'single-mode fiber'], ['Reach', '40 km']], text: 'Extended reach.' },
    ],
  },
  fiber: { table: [["Core", "~9 µm", "50 or 62.5 µm"], ["Light paths", "One", "Many (modes)"], ["Light source", "Laser", "LED or VCSEL"], ["Reach", "Kilometers", "Hundreds of meters"], ["Jacket", "Yellow (OS1/OS2)", "Aqua (OM3/OM4), orange (OM1/OM2)"], ["Optics cost", "Higher", "Lower"], ["Typical use", "Between buildings, WAN", "Inside buildings, data centers"]],
    title: 'Single-mode vs multimode fiber', tabs: [
      { name: 'Single-mode (SMF)', html: fiberSvg(false), caption: '<b>Single-mode:</b> tiny 9 µm core, one path, laser light. Kilometers of reach. Usually a yellow jacket, OS1/OS2 grades. More expensive optics.' },
      { name: 'Multimode (MMF)', html: fiberSvg(true), caption: '<b>Multimode:</b> 50 or 62.5 µm core. Light takes many paths that arrive at slightly different times (modal dispersion), which limits reach to hundreds of meters. Aqua (OM3/OM4) or orange (OM1/OM2) jackets. Cheaper optics.' },
    ],
  },
  other: { cmp: {"cols": ["Kind", "Connector or rating", "Where used"], "rows": [["Copper twinax", "SFP ends built in", "In-rack links, up to ~7 m passive"], ["Coax", "F-type", "Cable internet and TV (DOCSIS)"], ["Coax, thinner", "BNC or F-type", "Older CCTV, short video runs"], ["Jacket rating", "CMP", "Air-handling spaces"], ["Jacket rating", "CMR (riser), CM", "Walls, conduit, risers"]]},
    title: 'Other wired media', layout: 'chips', items: [
      { k: 'DAC / twinax', color: '#3451d1', facts: [['Type', 'copper, SFP ends built in'], ['Reach', 'up to ~7 m passive'], ['Use', 'top-of-rack to server']], text: 'Direct attach copper: two transceivers joined by twinaxial cable. Cheap, low power, low latency for in-rack links. Active optical cables (AOC) do the same over fiber for longer runs.' },
      { k: 'Coax RG-6', color: '#d4890b', facts: [['Connector', 'F-type'], ['Use', 'cable internet, TV'], ['Standard', 'DOCSIS']], text: 'Thicker than RG-59 with better shielding. What your cable modem uses.' },
      { k: 'Coax RG-59', color: '#b0568a', facts: [['Connector', 'BNC or F-type'], ['Use', 'older CCTV, short video'], ['Note', 'legacy']], text: 'Thinner, higher loss over distance.' },
      { k: 'Plenum', color: '#1a7f4b', facts: [['Rating', 'CMP'], ['Jacket', 'fire-retardant, low smoke'], ['Where', 'air-handling spaces']], text: 'Required in plenum spaces (above drop ceilings, under raised floors used for air) because burning PVC releases toxic smoke.' },
      { k: 'Non-plenum', color: '#5b6475', facts: [['Rating', 'CMR riser, CM'], ['Jacket', 'PVC'], ['Where', 'walls, conduit']], text: 'Cheaper. Not allowed where air circulates.', trap: 'If the question mentions a drop ceiling used for air return, the answer is plenum.' },
    ],
  },
  xcvr: { cmp: {"cols": ["Speed", "Lanes", "Notes"], "rows": [["1 Gbps", "1", "Also called mini-GBIC"], ["10 Gbps", "1", "Same size as SFP"], ["25 Gbps", "1", "Server links"], ["40 Gbps", "4 x 10G", "Can break out to 4 x 10G"], ["100 Gbps", "4 x 25G", "Spine links"], null]},
    title: 'Transceiver form factors', layout: 'chips', items: [
      { k: 'SFP', badge: '1 Gbps', color: '#0e9f8e', facts: [['Speed', '1 Gbps'], ['Lanes', '1'], ['Also', 'mini-GBIC']], text: 'Small form-factor pluggable. Hot-swappable; choose copper, SX, LX, and so on.' },
      { k: 'SFP+', badge: '10 Gbps', color: '#3451d1', facts: [['Speed', '10 Gbps'], ['Lanes', '1'], ['Size', 'same as SFP']], text: 'Same cage as SFP, so many SFP+ ports also accept 1G SFPs.' },
      { k: 'SFP28', badge: '25 Gbps', color: '#8e4ec6', facts: [['Speed', '25 Gbps'], ['Lanes', '1'], ['Use', 'server links']], text: 'Beyond the objective wording but common in data centers.' },
      { k: 'QSFP+', badge: '40 Gbps', color: '#d4890b', facts: [['Speed', '40 Gbps'], ['Lanes', '4 x 10G'], ['Connector', 'often MPO']], text: 'Quad SFP: four lanes. Can break out into four 10G links.' },
      { k: 'QSFP28', badge: '100 Gbps', color: '#c8333b', facts: [['Speed', '100 Gbps'], ['Lanes', '4 x 25G'], ['Use', 'spine links']], text: 'Standard 100G data center optic.' },
      { k: 'Protocols', badge: 'Ethernet / FC', color: '#5b6475', facts: [['Ethernet', 'LAN traffic'], ['Fibre Channel', 'SAN storage'], ['Rule', 'must match both ends']], text: 'A transceiver speaks one protocol and wavelength. An Ethernet optic will not talk to a Fibre Channel port, and SR will not talk to LR.' },
    ],
  },
  conn: {
    title: 'Connectors',
    items: [
      { front: 'LC', sub: 'Lucent', cat: 'Fiber', color: '#2b8ac6', back: 'Lucent connector. Small, latching, usually duplex pairs. The default on SFP optics. "Little connector."', badges: [['small'], ['latch']] },
      { front: 'SC', sub: 'Subscriber', cat: 'Fiber', color: '#2b8ac6', back: 'Subscriber connector. Square, push-pull. Common on patch panels and older gear. "Square connector" or "stick and click."', badges: [['square'], ['push-pull']] },
      { front: 'ST', sub: 'Straight tip', cat: 'Fiber', color: '#2b8ac6', back: 'Straight tip. Round, bayonet twist-lock. Legacy multimode. "Stick and twist."', badges: [['round'], ['bayonet']] },
      { front: 'MPO', sub: 'Multi-fiber push-on', cat: 'Fiber', color: '#2b8ac6', back: 'Multi-fiber push-on: 12 or 24 fibers in one connector. Used for 40G and 100G parallel optics and trunk cables.', badges: [['12/24 fibers']] },
      { front: 'RJ45', sub: '8P8C', cat: 'Copper', color: '#0e9f8e', back: '8P8C modular plug for Ethernet. Wired to T568A or T568B.', badges: [['8 pins']] },
      { front: 'RJ11', sub: '6P2C / 6P4C', cat: 'Copper', color: '#0e9f8e', back: '6P2C or 6P4C. Analog phone lines and DSL. Smaller than RJ45.', badges: [['phone'], ['DSL']] },
      { front: 'F-type', sub: 'threaded', cat: 'Coax', color: '#d4890b', back: 'Threaded coax connector on RG-6. Cable modems and TV.', badges: [['threaded']] },
      { front: 'BNC', sub: 'bayonet', cat: 'Coax', color: '#d4890b', back: 'Bayonet coax connector. Older Ethernet (10BASE2), video, test gear, CCTV.', badges: [['bayonet']] },
    ],
  },
  connsort: {
    title: 'Sort connectors by media', buckets: ['Fiber', 'Twisted pair', 'Coax'], items: [
      ['LC', 'Fiber', ''], ['SC', 'Fiber', ''], ['ST', 'Fiber', ''], ['MPO', 'Fiber', ''], ['RJ45', 'Twisted pair', ''], ['RJ11', 'Twisted pair', ''], ['F-type', 'Coax', ''], ['BNC', 'Coax', ''],
    ],
  },
  which: {
    title: 'Choose the media', items: [
      { q: 'Connect two buildings 8 km apart at 10 Gbps.', o: ['10GBASE-LR on single-mode', '10GBASE-SR on multimode', 'Cat 6a'], a: 0, why: 'LR on single-mode reaches 10 km.' },
      { q: 'Connect a server to the top-of-rack switch 2 m away at 25 Gbps, as cheaply as possible.', o: ['DAC (twinax)', 'Single-mode LR optics', 'Cat 6'], a: 0, why: 'Passive DAC is cheapest for short in-rack runs.' },
      { q: 'Run Ethernet above a drop ceiling that is used for air return.', o: ['Plenum-rated cable', 'PVC cable', 'Riser cable'], a: 0, why: 'Air-handling spaces need plenum (CMP) jackets.' },
      { q: '10 Gbps to a desk 90 m from the closet on copper.', o: ['Cat 6a', 'Cat 6', 'Cat 5e'], a: 0, why: 'Cat 6 only does 10G to about 55 m.' },
      { q: 'A remote cabin needs Internet with good latency for video calls.', o: ['LEO satellite', 'GEO satellite', 'RG-59'], a: 0, why: 'GEO adds about 600 ms round trip; LEO is far lower.' },
      { q: 'Office with hundreds of phones and laptops in one open area; pick the Wi-Fi standard built for density.', o: ['802.11ax', '802.11g', '802.11b'], a: 0, why: 'OFDMA in Wi-Fi 6 serves many clients at once.' },
      { q: 'Plug 40 Gbps parallel optics into a switch.', o: ['QSFP+ with MPO', 'SFP with LC', 'SFP+ with RJ45'], a: 0, why: '40G uses QSFP+ and often MPO cabling.' },
    ],
  },
};

export default {
  id: '1-5',
  minutes: 41,
  summary: 'Wireless and wired media, Ethernet standards, fiber types, transceivers, and connectors, and how to pick the right one.',
  data,
  sections: [
    { id: 'wireless', title: 'Wireless', covers: [0], html: `
<p class="lede">Each Wi-Fi generation adds speed and better sharing. Know the band and the headline feature.</p>
<div class="fig"><div class="bar"><b>The band decides the reach and the crowd</b></div><div class="scroll"><table class="t"><thead><tr><th>Band</th><th>Good</th><th>Less good</th></tr></thead><tbody>
<tr><td>2.4 GHz</td><td>Reaches farthest, also through walls</td><td>Crowded: only channels 1, 6, and 11 do not overlap</td></tr>
<tr><td>5 GHz</td><td>Many channels, less interference</td><td>Shorter range</td></tr>
<tr><td>6 GHz</td><td>Newest, so few devices share it</td><td>Short range; needs Wi-Fi 6E or later</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="wifi"></div>
<div data-w="ask" data-d="askWifi"></div>
<p><b>No Wi-Fi in reach?</b> Then the distance to the tower or satellite decides the delay.</p>
<div data-w="explorer" data-d="wan"></div>
<div data-w="ask" data-d="askSat"></div>` },
    { id: 'copper', title: 'Copper and 802.3', covers: [1], html: `
<p class="lede">Read an Ethernet name left to right: speed, BASE (baseband), media. T means twisted pair, S short, L long, E extended.</p>
<div data-w="explorer" data-d="e8023"></div>
<p>Why does the cable category matter?</p>
<ul class="dense">
<li><b>Copper carries electricity.</b> The signal fades with distance, so runs end at 100 m.</li>
<li><b>Wires disturb each other.</b> This is crosstalk. Twisting each pair cancels much of it.</li>
<li><b>More speed needs higher frequencies,</b> and these suffer more. A higher category is built for more MHz.</li></ul>
<div data-w="explorer" data-d="copper"></div>
<div data-w="ask" data-d="askCat"></div>` },
    { id: 'fiber', title: 'Fiber and other cabling', covers: [1], html: `
<p class="lede">Fiber carries light, not electricity. That is why it goes farther.</p>
<ul class="dense">
<li><b>Distance:</b> light fades much less than an electric signal.</li>
<li><b>No electrical noise:</b> motors and power cables do not disturb it.</li>
<li><b>The limit</b> is how sharp each light pulse still is when it arrives.</li></ul>
<div data-w="compare" data-d="fiber"></div>
<div data-w="ask" data-d="askFiber"></div>
<p><b>Not every cable is twisted pair or fiber.</b> These have one special job each:</p>
<div data-w="explorer" data-d="other"></div>` },
    { id: 'xcvr', title: 'Transceivers', covers: [2], html: `
<p class="lede">Pluggable optics turn a switch port into whatever media you need. Speed, wavelength, and protocol must match at both ends.</p>
<div class="fig"><div class="bar"><b>Why use a module?</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Fixed port</th><th>Port with a module</th></tr></thead><tbody>
<tr><td>Fiber instead of copper</td><td>Replace the switch</td><td>Change the module</td></tr>
<tr><td>The optics fail</td><td>Repair or replace the switch</td><td>Swap the module while the switch runs</td></tr>
<tr><td>Kilometers, not meters</td><td>Replace the switch</td><td>LR modules and single-mode fiber</td></tr>
</tbody></table></div></div>
<p><b>Read the names:</b> Q means quad, four lanes. A plus sign or a 28 means faster lanes.</p>
<div data-w="explorer" data-d="xcvr"></div>
<div data-w="ask" data-d="askXcvr"></div>` },
    { id: 'conn', title: 'Connectors', covers: [3], html: `
<p class="lede">The plug tells you which cable you hold: fiber, twisted pair, or coax.</p>
<div data-w="flipgrid" data-d="conn"></div>
<div data-w="sorter" data-d="connsort"></div>` },
    { id: 'check', title: 'Choose the right media', covers: [], html: `
<p class="lede">Ask the four questions in order. First, follow one case.</p>
<div data-w="worked" data-d="mediawork"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    '802.11ac is 5 GHz only. 802.11ax (Wi-Fi 6) uses 2.4 and 5 GHz; 6E adds 6 GHz.',
    'Cat 6 does 10 Gbps only to about 55 m. Cat 6a does 10 Gbps to 100 m.',
    'Single-mode = long distance, small core, laser. Multimode = short distance, larger core.',
    'Plenum cable is required in air-handling spaces.',
    'LC is the small connector on SFPs. SC is square push-pull. ST is round bayonet.',
    'F-type is threaded coax for cable modems. BNC is bayonet coax.',
    'GEO satellite latency is about 600 ms round trip.',
  ],
  cards: [
    ['802.11a', '5 GHz, 54 Mbps.'],
    ['802.11b', '2.4 GHz, 11 Mbps.'],
    ['802.11g', '2.4 GHz, 54 Mbps.'],
    ['802.11n (Wi-Fi 4)', '2.4 and 5 GHz, up to 600 Mbps, MIMO.'],
    ['802.11ac (Wi-Fi 5)', '5 GHz only, multi-gigabit, downlink MU-MIMO.'],
    ['802.11ax (Wi-Fi 6/6E)', '2.4, 5, and (6E) 6 GHz. OFDMA for dense environments.'],
    ['Non-overlapping 2.4 GHz channels', '1, 6, and 11.'],
    ['Cat 5e', '1 Gbps, 100 MHz, 100 m.'],
    ['Cat 6', '1 Gbps at 100 m, 10 Gbps to 55 m, 250 MHz.'],
    ['Cat 6a', '10 Gbps at 100 m, 500 MHz.'],
    ['Cat 8', '25/40 Gbps, 2000 MHz, 30 m.'],
    ['1000BASE-SX vs LX', 'SX: multimode, short wavelength. LX: long wavelength, single-mode for km distances.'],
    ['10GBASE-SR / LR / ER', 'SR multimode ~300-400 m. LR single-mode 10 km. ER single-mode 40 km.'],
    ['Single-mode fiber', '~9 µm core, laser, kilometers, yellow jacket.'],
    ['Multimode fiber', '50 or 62.5 µm core, hundreds of meters, aqua or orange jacket.'],
    ['DAC', 'Direct attach copper: twinax with built-in transceivers. Short in-rack links.'],
    ['Plenum', 'Fire-retardant, low-smoke jacket (CMP) for air-handling spaces.'],
    ['SFP / SFP+', '1 Gbps / 10 Gbps hot-swappable transceivers.'],
    ['QSFP+ / QSFP28', '40 Gbps (4x10) / 100 Gbps (4x25).'],
    ['LC connector', 'Small latching fiber connector, used on SFPs.'],
    ['SC connector', 'Square push-pull fiber connector.'],
    ['ST connector', 'Round bayonet fiber connector.'],
    ['MPO connector', 'Multi-fiber (12 or 24) connector for parallel optics.'],
    ['RJ11 vs RJ45', 'RJ11: 6-position phone/DSL. RJ45: 8P8C Ethernet.'],
    ['F-type vs BNC', 'F-type: threaded coax (cable modem). BNC: bayonet coax (legacy, video).'],
  ],
  quiz: [
    { q: 'Which cable supports 10 Gbps Ethernet at 100 meters?', o: ['Cat 5e', 'Cat 6', 'Cat 6a', 'RG-6'], a: 2, why: 'Cat 6a is rated for 10GBASE-T at 100 m.' },
    { q: 'A technician must connect two campus buildings 6 km apart. Which media is best?', o: ['Multimode fiber', 'Single-mode fiber', 'Cat 8', 'Twinax'], a: 1, why: 'Only single-mode fiber reaches kilometers.' },
    { q: 'Which wireless standard operates only in the 5 GHz band?', o: ['802.11n', '802.11g', '802.11ac', '802.11ax'], a: 2, why: '802.11ac is 5 GHz only.' },
    { q: 'Which connector is commonly used with SFP fiber transceivers?', o: ['ST', 'LC', 'BNC', 'RJ11'], a: 1, why: 'LC is the small duplex connector used on SFP optics.' },
    { q: 'Cable is being run through the space above a drop ceiling used for HVAC air return. What type must be used?', o: ['PVC', 'Plenum', 'Riser', 'Direct burial'], a: 1, why: 'Plenum-rated cable is required in air-handling spaces.' },
    { q: 'Which transceiver supports 40 Gbps using four 10 Gbps lanes?', o: ['SFP', 'SFP+', 'QSFP+', 'GBIC'], a: 2, why: 'QSFP+ is quad 10G.' },
    { q: 'A cable modem connects to the wall outlet with which connector?', o: ['F-type', 'BNC', 'RJ45', 'SC'], a: 0, why: 'Cable modems use threaded F-type on RG-6.' },
    { q: 'What does the "SR" in 10GBASE-SR indicate?', o: ['Single-mode reach', 'Short reach over multimode', 'Shielded RJ45', 'Serial'], a: 1, why: 'SR = short reach, 850 nm multimode.' },
    { q: 'Which is the cheapest way to connect a server to a switch in the same rack at 10 Gbps?', o: ['DAC', 'LR optics', 'Cat 8 at 30 m', 'MPO trunk'], a: 0, why: 'A passive DAC is inexpensive and low power for short distances.' },
    { q: 'Which Wi-Fi feature lets an AP serve many clients simultaneously by splitting a channel into resource units?', o: ['MIMO', 'OFDMA', 'Channel bonding', 'Beamforming'], a: 1, why: 'OFDMA was introduced with 802.11ax.' },
    { q: 'A remote site uses satellite Internet and users complain of delay on VoIP calls. What is the most likely reason?', o: ['Crosstalk', 'GEO satellite latency', 'Wrong connector', 'Modal dispersion'], a: 1, why: 'Geostationary satellites add about 600 ms round trip.' },
    { q: 'Which two connectors are used with fiber? (Choose two.)', o: ['ST', 'BNC', 'MPO', 'F-type'], a: [0, 2], why: 'ST and MPO are fiber. BNC and F-type are coax.' },
  ],
};
