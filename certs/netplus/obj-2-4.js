// Objective 2.4: physical installations.
const C = { isp: '#5b6475', mdf: '#c8333b', idf: '#d4890b', desk: '#3451d1', cold: '#2b8ac6', hot: '#c8333b', rack: '#5b6475' };

const data = {
  start: {
    problem: 'On a hot Friday afternoon, the whole third floor goes offline. Nobody changed a setting. The wiring closet is at 41 °C (106 °F), and the switch has shut itself down. How do you prevent that?',
    idea: 'Every cable, fan, circuit, and room has a <b>limit</b>. No setting on a switch can change it. So find each limit, and plan to stay well below it:',
    points: ['<b>Distance:</b> copper ends at 100 m', '<b>Air:</b> cool air in, hot air out, never mixed', '<b>Power:</b> at most 80% of a circuit', '<b>Room:</b> locked, not too dry or damp, and safe from fire'],
    know: ['Explain why a building needs an MDF and IDFs', 'Plan a rack: panels, weight, and airflow', 'Calculate a power load, and choose a circuit and a UPS', 'Judge temperature and humidity readings', 'Choose a fire suppression system'],
  },
  askIdf: {
    q: 'A cable in the wall from the IDF to a new desk would be 97 m long. A colleague says: "Under 100, so it is fine." What is wrong with that?',
    o: [
      ['Nothing, because the limit is 100 m', false, 'What is the 100 m measured between: the two ends of the wall cable, or the two devices?'],
      ['The patch cords at both ends count too', true, 'The 100 m go from switch to PC: 90 m in the wall, and 10 m of cords. This desk needs a closer IDF, or fiber.'],
      ['It needs a cable of a higher category', false, 'A better category gives more speed, not more than 100 m. Which parts of the path did the colleague leave out?'],
    ],
  },
  askAir: {
    q: 'A switch has <b>port-side exhaust</b>: its fans push air out on the side with the ports. In the rack, the ports face the <b>hot</b> aisle. Is that right?',
    o: [
      ['No, ports must always face the cold aisle', false, 'That depends on the fans. Where does this switch take its air in?'],
      ['No, the hot air comes back in through the ports', false, 'Follow the air. In which direction does it move at the ports?'],
      ['It does not matter in a cooled room', false, 'It does, because equipment that breathes hot exhaust overheats. Follow the air through the switch.'],
      ['Yes, it takes in cool air and blows it out hot', true, 'Air enters at the power supply side, in the cold aisle, and leaves at the ports. With port-side <b>intake</b>, the ports must face the cold aisle.'],
    ],
  },
  loadcase: {
    title: 'Does one more server fit?', q: 'A closet has one circuit: 120 V, 15 A. A server that needs 400 W is to be added. (A made-up case.)',
    rows: [
      ['Two PoE switches at 600 W each, and a firewall at 100 W.', 'The load today is 600 + 600 + 100 = 1,300 W. That is about 10.8 A at 120 V.', 'Add the server: <b>1,700 W</b>.'],
      ['The circuit gives 120 V x 15 A = 1,800 W.', '1,700 is less than 1,800, so it fits? No: plan for 80% at most, which is 1,440 W.', 'Do not put it on this circuit.'],
      ['An electrician can provide 208 V, 15 A.', '208 x 15 = 3,120 W, and 80% of that is 2,496 W. The same load now draws only about 8.2 A.', 'Use the 208 V circuit. First check that every device accepts 208 V.'],
      ['A UPS is offered: 2,000 VA / 1,600 W.', '2,000 is more than 1,700, so it fits? No: the real load is in <b>watts</b>.', 'Choose one above 1,700 W, with headroom.'],
    ],
    end: 'add up the watts, take 80% of volts x amps, and compare. For a UPS, compare watts with watts.',
  },
  askFeed: {
    q: 'A rack has two power feeds, A and B. Every device has two power supplies, one on each. Each feed carries <b>60%</b> of what its circuit can give. Feed A fails. What happens?',
    o: [
      ['Feed B is overloaded, and the whole rack goes dark', true, 'B now carries 60 + 60 = 120%, and its breaker trips. For real redundancy, one feed must carry everything. So plan each at 40% or less.'],
      ['Nothing, because every device has a second supply', false, 'The second supply works. But how much load does feed B carry now?'],
      ['Half of the devices go off', false, 'Every device is on both feeds. So where does the whole load go?'],
    ],
  },
  askFire: {
    q: 'A ladder breaks a sprinkler head in a server room with a <b>pre-action</b> system. There is no fire. What happens?',
    o: [
      ['Water sprays on the racks at once', false, 'That is a wet pipe. What is in the pipes here before anything is detected?'],
      ['Gas fills the room', false, 'That is a clean agent system. Pre-action uses water. When does it reach the pipes?'],
      ['No water comes out', true, 'Pre-action needs two things: a detector that senses fire, and an open head. Only one happened, so one accident cannot soak the equipment.'],
    ],
  },
  recall: { id: 'n24', items: [
    ['Why does a tall building have a wiring closet on each floor?', 'Copper reaches 100 m, patch cords included. An IDF brings the switch close to the desks, and fiber links it to the MDF.'],
    ['Why do cables from the desks end at a patch panel, and not in the switch?', 'The cable in the wall stays still and protected. To move a user, you change one short patch cord.'],
    ['A generator starts in seconds. Why do you still need a UPS?', 'Without power for even a moment, equipment restarts. The UPS carries the load until the generator runs.'],
    ['A closet needs 1,500 W. Is a 120 V, 15 A circuit enough?', 'No. It gives 1,800 W, but you plan for 80%, which is 1,440 W.'],
    ['Why is both very dry and very damp air a problem?', 'Dry air lets static build up, and a spark damages electronics. Damp air condenses on cool metal and corrodes it.'],
  ] },
  bldg: {
    title: 'MDF and IDFs in a building',
    views: [{ name: 'Three floors', vb: [720, 330], mobile: {"groups": [{"x": 8, "y": 8, "w": 310, "h": 98, "label": "Floor 3"}, {"x": 8, "y": 144, "w": 310, "h": 98, "label": "Floor 2"}, {"x": 8, "y": 280, "w": 310, "h": 184, "label": "Floor 1 / basement"}], "pos": {"idf3": [76, 65], "d3": [246, 65], "idf2": [76, 201], "d2": [246, 201], "mdf": [76, 337], "d1": [246, 337], "isp": [76, 422]}, "wrap": ["idf3", "d3", "idf2", "d2", "mdf", "isp"]}, groups: [
      { x: 20, y: 14, w: 680, h: 92, label: 'Floor 3' }, { x: 20, y: 146, w: 680, h: 92, label: 'Floor 2' }, { x: 20, y: 278, w: 680, h: 92, label: 'Floor 1 / basement' }],
      nodes: [
        { id: 'isp', x: 110, y: 328, label: 'ISP demarc', sub: 'carrier hand-off', color: C.isp, info: 'The demarcation point: where the carrier\'s responsibility ends and yours begins. Usually in or next to the MDF.' },
        { id: 'mdf', x: 330, y: 328, label: 'MDF', sub: 'core, routers, servers', color: C.mdf, info: '<b>Main distribution frame.</b> The central wiring room: carrier circuits, the edge routers and firewall, the core switches, often the server room. One per building or campus.' },
        { id: 'idf2', x: 330, y: 196, label: 'IDF 2', sub: 'access switches', color: C.idf, info: '<b>Intermediate distribution frame.</b> A wiring closet on each floor or wing. Access switches and patch panels for the nearby desks. Uplinks to the MDF over fiber backbone.' },
        { id: 'idf3', x: 330, y: 64, label: 'IDF 3', sub: 'access switches', color: C.idf },
        { id: 'd2', x: 590, y: 196, label: 'Desks floor 2', sub: '≤ 100 m copper', color: C.desk, info: 'Horizontal cabling: up to 90 m of permanent run plus up to 10 m of patch cords. Too far from the IDF? Add another IDF.' },
        { id: 'd3', x: 590, y: 64, label: 'Desks floor 3', sub: '≤ 100 m copper', color: C.desk },
        { id: 'd1', x: 590, y: 328, label: 'Desks floor 1', color: C.desk },
      ],
      edges: [['isp', 'mdf'], ['mdf', 'idf2', 'fiber backbone'], ['idf2', 'idf3', 'fiber backbone'], ['idf2', 'd2', 'Cat 6'], ['idf3', 'd3', 'Cat 6'], ['mdf', 'd1']],
      flows: [{ name: 'Desk on floor 3 to Internet', path: ['d3', 'idf3', 'idf2', 'mdf', 'isp'], steps: ['A PC on floor 3 sends.', 'Its IDF access switch forwards it up the backbone.', 'Through the riser.', 'The MDF core and firewall route it out.', 'To the carrier at the demarc.'] }],
      caption: 'The MDF is the hub. IDFs keep every desk within copper distance. Backbone between them is usually fiber.' }],
  },
  rk: {
    title: 'A network rack, top to bottom', u: 24,
    items: [
      { u: 23, h: 1, label: 'Patch panel (copper)', color: '#3451d1', facts: [['Ports', '48 x RJ45'], ['Feeds', 'horizontal cabling to desks']], info: 'Permanent cable runs from the desks terminate (punch down) on the back. Short patch cords connect the front to switch ports, so moves are a cable swap, not a re-run.' },
      { u: 22, h: 1, label: 'Cable manager', color: '#9aa0aa', info: 'Horizontal cable management keeps patch cords tidy and stops them blocking airflow.' },
      { u: 21, h: 1, label: 'Access switch 1', color: '#0e9f8e', facts: [['Airflow', 'port-side exhaust or intake']], info: 'Check the airflow direction matches the rack: <b>port-side intake</b> pulls cool air in through the port side; <b>port-side exhaust</b> blows hot air out of it. Mount it backwards and it breathes hot air.' },
      { u: 20, h: 1, label: 'Access switch 2', color: '#0e9f8e', info: 'Stacked with switch 1. Leave room for cable management between devices.' },
      { u: 19, h: 1, label: 'Fiber distribution panel', color: '#d4890b', facts: [['Connectors', 'LC duplex'], ['Feeds', 'backbone to MDF']], info: 'Terminates and protects fiber strands (the backbone to the MDF or between buildings). Fiber is fragile: the panel keeps bend radius and splices safe.' },
      { u: 17, h: 1, label: 'Firewall', color: '#c8333b', info: 'Edge security appliance. Typically in the MDF rack.' },
      { u: 12, h: 2, label: 'Server', color: '#8e4ec6', facts: [['Height', '2U = 3.5 in']], info: 'One rack unit (1U) is 1.75 inches (44.45 mm). A standard full-height rack is 42U and 19 inches wide between rails.' },
      { u: 1, h: 3, label: 'UPS', color: '#1a7f4b', facts: [['Why at the bottom', 'heavy: batteries']], info: 'Heavy equipment goes low to keep the rack stable. The UPS rides through outages and conditions power; the PDU (vertical, at the rear) distributes it to each device.' },
    ],
  },
  racksize: { items: [['1U', '1.75 in (44.45 mm)'], ['Full rack', '42U, about 6 ft'], ['Width', '19 in between rails'], ['Heavy gear', 'at the bottom'], ['Lockable', 'rack doors, cabinets, locking cables']] },
  aisle: {
    title: 'Hot aisle / cold aisle',
    views: [{ name: 'Airflow', vb: [720, 260], mobile: {"groups": [{"x": 8, "y": 8, "w": 310, "h": 84, "label": "Rack row A", "color": "#5b6475"}, {"x": 8, "y": 204, "w": 310, "h": 84, "label": "Rack row B", "color": "#5b6475"}], "pos": {"ra": [100, 58], "ca": [100, 154], "crac": [258, 154], "rb": [100, 254], "ha": [236, 352]}, "wrap": ["ca"]}, groups: [{ x: 8, y: 20, w: 168, h: 116, label: 'Rack row A', color: C.rack }, { x: 356, y: 20, w: 168, h: 116, label: 'Rack row B', color: C.rack }], nodes: [
      { id: 'crac', x: 266, y: 240, label: 'Cooling unit', sub: 'CRAC / CRAH', color: C.cold, info: 'Computer room air conditioner or air handler. Pushes cold air under the floor or overhead.' },
      { id: 'ca', x: 266, y: 100, label: 'Cold aisle', sub: 'fronts face here', color: C.cold, info: 'Rack fronts face each other across the cold aisle. Equipment pulls cold air in through the front.' },
      { id: 'ra', x: 92, y: 100, label: 'Servers', sub: 'front: cold aisle', color: C.rack },
      { id: 'rb', x: 440, y: 100, label: 'Servers', sub: 'front: cold aisle', color: C.rack },
      { id: 'ha', x: 690, y: 100, label: 'Hot aisle', sub: 'backs face here', color: C.hot, info: 'Rack backs face each other. Hot exhaust is collected here and returned to the cooling unit. Containment (doors or a roof) stops hot and cold air mixing.' },
    ], edges: [['crac', 'ca', 'cold air'], ['ca', 'ra'], ['ca', 'rb'], ['rb', 'ha', 'exhaust'], ['ha', 'crac']],
      flows: [{ ret: false, retNote: 'No return leg: the air already loops back to the cooling unit.', name: 'Follow the air', color: '#2b8ac6', path: ['crac', 'ca', 'rb', 'ha', 'crac'], steps: ['Cooling unit supplies cold air.', 'It rises into the cold aisle.', 'Equipment draws it in the front, front to back.', 'Hot exhaust leaves the back into the hot aisle.', 'It returns to the cooling unit.'] }],
      caption: 'Keep intakes in the cold aisle and exhaust in the hot aisle. Network switches must be ordered with the right airflow direction for where their ports face.' }],
  },
  ups: {
    title: 'Power', layout: 'chips',
    cmp: { cols: ['What it does', 'Protects against', 'Notes'], rows: [
      ['Battery backup between the wall and gear', 'Outages, sags, surges', 'Runtime of minutes: enough to ride out blips or shut down cleanly'],
      ['Runs on utility power, switches to battery on failure', 'Outages', 'Cheapest; brief transfer time'],
      ['Adjusts voltage without using the battery', 'Sags and swells too', 'Common in network closets'],
      ['Always runs the load from the inverter', 'Everything, zero transfer time', 'Data centers; least efficient'],
      ['Distributes power to devices in the rack', 'Nothing by itself', 'Basic, metered, or switched (remote outlet control)'],
      ['Long-term power during outages', 'Extended outages', 'Starts in seconds; the UPS bridges the gap'],
    ] },
    items: [
      { k: 'UPS', name: 'Uninterruptible power supply', color: '#1a7f4b', text: 'Batteries and an inverter. Size it in watts and VA for your load, plus headroom.' },
      { k: 'Standby UPS', color: '#5b6475', text: 'Offline. Switches to battery when power fails.' },
      { k: 'Line-interactive', color: '#3451d1', text: 'Adds automatic voltage regulation.' },
      { k: 'Online (double conversion)', color: '#8e4ec6', text: 'Converts AC to DC and back all the time, so the load never sees the utility.' },
      { k: 'PDU', name: 'Power distribution unit', color: '#d4890b', text: 'A rack power strip. Metered PDUs show the load; switched PDUs let you power-cycle an outlet remotely.' },
      { k: 'Generator', color: '#c8333b', text: 'For outages measured in hours. Needs fuel, testing, and a transfer switch.' },
    ],
  },
  load: { items: [['Watts', 'volts x amps'], ['Rule of thumb', 'keep circuits under 80% of rating'], ['VA vs W', 'UPS is rated in both; watts is the real load'], ['Voltage', '120 V or 208 V (US), 230 V (EU); 208 V draws fewer amps'], ['Redundancy', 'dual PSUs on A and B feeds']] },
  env: {
    title: 'Is this reading OK?', buckets: ['In range', 'Too high', 'Too low'], items: [
      ['Inlet air 22 °C (72 °F)', 'In range', 'Recommended inlet is about 18 to 27 °C.'], ['Inlet air 35 °C (95 °F)', 'Too high', 'Overheating shortens equipment life and triggers shutdowns.'], ['Humidity 45% RH', 'In range', 'Roughly 40 to 60% is the common target.'], ['Humidity 15% RH', 'Too low', 'Dry air builds static: ESD risk.'], ['Humidity 85% RH', 'Too high', 'Condensation and corrosion.'], ['Inlet air 10 °C (50 °F)', 'Too low', 'Wasted energy and condensation risk.'], ['Inlet air 26 °C (79 °F)', 'In range', 'Inside the recommended band; many data centers run warm to save energy.'],
    ],
  },
  fire: {
    title: 'Fire suppression', layout: 'chips',
    cmp: { cols: ['Agent', 'Pipes hold water?', 'Damage to gear', 'Typical use'], rows: [
      ['Water', 'Yes, always', 'High', 'General offices'],
      ['Water', 'No, air until triggered', 'High', 'Unheated spaces that could freeze'],
      ['Water', 'No; needs detection and a sprinkler head to open', 'High, but accidental discharge unlikely', 'Data centers that must use water'],
      ['Gas (FM-200, Novec 1230, inert gas)', 'No water', 'None', 'Server rooms, MDFs'],
    ] },
    items: [
      { k: 'Wet pipe', color: '#3451d1', text: 'Sprinkler pipes full of water. Simple and fast, but a leak or accident soaks equipment.' },
      { k: 'Dry pipe', color: '#2b8ac6', text: 'Pressurized air in the pipes; water flows when a head opens. Slower.' },
      { k: 'Pre-action', color: '#0e9f8e', text: 'Two triggers: detection fills the pipes, then a head must open. Best water option for IT rooms.' },
      { k: 'Clean agent', color: '#1a7f4b', text: 'Gas that suppresses fire without residue or water damage. The usual choice for server rooms.' },
    ],
  },
  which: {
    title: 'Quick check', items: [
      { q: 'Desks on the far end of floor 4 are 140 m from the nearest closet. What fixes this?', o: ['Add an IDF closer to them', 'Use longer patch cords', 'Move the MDF'], a: 0, why: 'Copper Ethernet is limited to 100 m.' },
      { q: 'Where do carrier circuits usually enter the building?', o: ['MDF, at the demarc', 'Every IDF', 'The hot aisle'], a: 0, why: 'The MDF is the central room.' },
      { q: 'A new switch\'s fans blow hot air into the cold aisle. What was wrong?', o: ['Wrong airflow direction (port-side intake vs exhaust)', 'Wrong PDU type', 'Wrong VLAN'], a: 0, why: 'Airflow must match rack orientation.' },
      { q: 'You need to power-cycle a hung device remotely.', o: ['Switched PDU', 'Standby UPS', 'Patch panel'], a: 0, why: 'Switched PDUs control individual outlets.' },
      { q: 'A server room must not be damaged by fire suppression itself.', o: ['Clean agent gas', 'Wet pipe', 'Dry pipe'], a: 0, why: 'No water.' },
      { q: 'Humidity reads 12%. What is the risk?', o: ['Electrostatic discharge', 'Condensation', 'Corrosion'], a: 0, why: 'Dry air builds static.' },
    ],
  },
};

export default {
  id: '2-4',
  minutes: 36,
  summary: 'Where network gear lives, how it is racked, cooled, powered, and protected.',
  data,
  sections: [
    { id: 'loc', title: 'MDF and IDF', covers: [0], html: `
<p class="lede">One main room, a closet per floor, and copper never longer than 100 m. Select a room, then trace a packet out.</p>
<div class="fig"><div class="bar"><b>Wiring for the upper floors</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Only an MDF</th><th>An IDF on each floor</th></tr></thead><tbody>
<tr><td>Cables between floors</td><td>One for every desk</td><td>A few fiber strands</td></tr>
<tr><td>Far desks</td><td>May pass 100 m of copper</td><td>Close to a switch</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="bldg"></div>
<div data-w="ask" data-d="askIdf"></div>` },
    { id: 'rack', title: 'Racks and cabling', covers: [1, 2], html: `
<p class="lede">Patch panels make moves easy, fiber panels protect the backbone, heavy gear goes low.</p>
<ul class="dense">
<li><b>Why a patch panel?</b> Cable in a wall breaks if it is moved often. So it ends at the panel, and only the short cord moves.</li>
<li><b>Why a fiber panel?</b> Glass loses light when it bends too tightly, and breaks easily. The panel holds it still.</li>
<li><b>Why lock the rack?</b> Whoever can touch a switch can unplug it, reset it, or connect to it.</li></ul>
<div data-w="rack" data-d="rk"></div>
<div data-w="keyfacts" data-d="racksize"></div>
<p><b>The rule for air:</b> no device may breathe what another one blows out. So rows of racks stand front to front, and back to back.</p>
<div data-w="diagram" data-d="aisle"></div>
<div data-w="ask" data-d="askAir"></div>` },
    { id: 'power', title: 'Power', covers: [3], html: `
<p class="lede">A UPS bridges outages and cleans power, a PDU spreads it across the rack, and the math is watts = volts x amps.</p>
<div class="fig"><div class="bar"><b>The power fails: who carries the load?</b></div><div class="scroll"><table class="t"><thead><tr><th>Time</th><th>Source</th></tr></thead><tbody>
<tr><td>The first seconds</td><td>UPS batteries</td></tr>
<tr><td>Minutes</td><td>UPS batteries, long enough to shut down cleanly</td></tr>
<tr><td>Hours</td><td>Generator, if there is one</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="ups"></div>
<div data-w="keyfacts" data-d="load"></div>
<ul class="dense">
<li><b>Why only 80%?</b> A breaker that runs near its limit for hours can trip. Devices also draw more when they start.</li>
<li><b>Why 208 V?</b> The same watts at a higher voltage need fewer amps, so more devices fit on a circuit.</li></ul>
<div data-w="worked" data-d="loadcase"></div>
<div data-w="ask" data-d="askFeed"></div>` },
    { id: 'env', title: 'Environment', covers: [4], html: `
<p class="lede">Too hot, too dry, too wet, or on fire. Sort the readings, then compare suppression systems.</p>
<ul class="dense">
<li><b>Too hot:</b> parts age faster, and devices shut down to protect themselves.</li>
<li><b>Too dry:</b> static builds up. A spark you cannot feel can damage a chip (ESD, electrostatic discharge).</li>
<li><b>Too damp:</b> water condenses on cool metal, and the metal corrodes.</li></ul>
<div data-w="sorter" data-d="env"></div>
<p><b>Compare fire systems by one question:</b> what has to happen before water reaches the equipment?</p>
<div data-w="explorer" data-d="fire"></div>
<div data-w="ask" data-d="askFire"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'MDF = main wiring room with carrier circuits and core. IDF = per-floor closet with access switches.',
    'Copper Ethernet: 100 m total (90 m permanent link + 10 m patch).',
    '1U = 1.75 inches. A full rack is 42U.',
    'Port-side intake vs port-side exhaust must match which aisle the ports face.',
    'Online (double-conversion) UPS has zero transfer time. Standby is cheapest.',
    'Switched PDU = remote outlet control. Metered PDU = load readings.',
    'Low humidity = static (ESD). High humidity = condensation.',
    'Clean agent suppression for server rooms; pre-action if water is required.',
  ],
  cards: [
    ['MDF', 'Main distribution frame: central wiring room, carrier hand-off, core equipment.'],
    ['IDF', 'Intermediate distribution frame: wiring closet serving a floor or area.'],
    ['Demarc', 'Demarcation point where the carrier\'s responsibility ends.'],
    ['Rack unit (U)', '1.75 inches of vertical rack space.'],
    ['Patch panel', 'Terminates permanent cable runs; patch cords connect to switches.'],
    ['Fiber distribution panel', 'Terminates and protects fiber strands and splices.'],
    ['Port-side exhaust', 'Air enters at the power-supply side and exits through the port side.'],
    ['Port-side intake', 'Air enters through the port side and exits at the power-supply side.'],
    ['Hot aisle / cold aisle', 'Racks face front to front and back to back to separate intake and exhaust air.'],
    ['UPS', 'Uninterruptible power supply: batteries that bridge outages and condition power.'],
    ['Online UPS', 'Double conversion: load always on the inverter, zero transfer time.'],
    ['Line-interactive UPS', 'Regulates voltage without the battery; battery on outage.'],
    ['PDU', 'Power distribution unit: rack power strip. Basic, metered, or switched.'],
    ['Power load', 'Watts = volts x amps. Keep circuits below about 80% of rated capacity.'],
    ['Humidity target', 'Roughly 40 to 60% relative humidity.'],
    ['Pre-action sprinkler', 'Pipes fill only after detection; a head must also open.'],
    ['Clean agent', 'Gas suppression (FM-200, Novec 1230, inert gas) with no water damage.'],
  ],
  quiz: [
    { q: 'Which room usually contains the demarcation point and core switches?', o: ['MDF', 'IDF', 'Hot aisle', 'DMZ'], a: 0, why: 'Main distribution frame.' },
    { q: 'What is the maximum length of a horizontal copper Ethernet channel?', o: ['100 m', '55 m', '185 m', '500 m'], a: 0, why: '90 m permanent + 10 m patch.' },
    { q: 'How tall is a 2U device?', o: ['3.5 inches', '1.75 inches', '2 inches', '4 inches'], a: 0, why: '2 x 1.75.' },
    { q: 'Which device lets an administrator see the current draw of a rack?', o: ['Metered PDU', 'Basic PDU', 'Patch panel', 'Standby UPS'], a: 0, why: 'Metered PDUs report load.' },
    { q: 'Which UPS type has no transfer time because the load always runs from the inverter?', o: ['Online / double conversion', 'Standby', 'Line-interactive', 'Ferroresonant'], a: 0, why: 'Double conversion.' },
    { q: 'A rack has 20 A at 120 V circuits. What is the maximum continuous load you should plan for?', o: ['About 1,920 W', '2,400 W', '1,200 W', '3,000 W'], a: 0, why: '120 x 20 = 2,400 W; 80% is 1,920 W.' },
    { q: 'Equipment fronts face each other across which aisle?', o: ['Cold aisle', 'Hot aisle', 'Return aisle', 'Plenum'], a: 0, why: 'Intakes in the cold aisle.' },
    { q: 'Which fire suppression method avoids water damage to equipment?', o: ['Clean agent', 'Wet pipe', 'Dry pipe', 'Deluge'], a: 0, why: 'Gas.' },
    { q: 'Very low humidity in a data center increases the risk of what?', o: ['Electrostatic discharge', 'Condensation', 'Corrosion', 'Mold'], a: 0, why: 'Static.' },
    { q: 'Where should the heaviest equipment, such as a UPS, be mounted?', o: ['At the bottom of the rack', 'At the top', 'In the middle', 'Outside the rack only'], a: 0, why: 'Stability.' },
    { q: 'Which panel terminates backbone fiber in an IDF?', o: ['Fiber distribution panel', '110 block', 'Copper patch panel', 'PDU'], a: 0, why: 'FDP.' },
  ],
};
