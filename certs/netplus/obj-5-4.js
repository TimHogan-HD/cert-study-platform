// Objective 5.4: performance issues.
const C = { bw: '#3451d1', lat: '#d4890b', bad: '#c8333b', ok: '#1a7f4b', p: '#8e4ec6', t: '#0e9f8e', mut: '#5b6475' };

const data = {
  start: {
    problem: 'A branch pays for a faster Internet line: 1 Gbps instead of 500 Mbps. The next day, downloads are as slow as before, and calls still sound choppy. What did the money not fix?',
    idea: '"Slow" is a feeling with several causes. <b>Measure first:</b> how much gets through, how late it arrives, and how much gets lost. Each number points to another fix.',
    points: ['<b>Too little gets through:</b> the slowest point of the path', '<b>Too late, or unevenly:</b> distance or full queues', '<b>Lost on the way:</b> full queues, damaged signals, weak Wi-Fi'],
    know: ['Find the bottleneck of a path, and say what happens when you fix it', 'Tell latency, jitter, and packet loss apart from ping results', 'Explain when more bandwidth helps, and when it does not', 'Find the cause of slow Wi-Fi by asking where and when'],
  },
  copywork: {
    title: 'Will the backup finish in time?', q: 'Every night, 450 GB must go to a second site within 2 hours. It takes far longer. (Made-up numbers.)',
    rows: [
      ['450 gigabytes, 2 hours.', 'Links are rated in <b>bits</b>, so multiply by 8: 3,600 gigabits. 2 hours are 7,200 seconds.', '3,600 / 7,200 = 0.5. You need <b>500 Mbps</b>.'],
      ['Server: 10 Gbps. Switch uplink: 1 Gbps, 30% in use.', 'Only the free part counts: 700 Mbps.', 'Both are fast enough. Go on along the path.'],
      ['VPN gateway: 400 Mbps. Internet line: 1 Gbps.', 'Order a faster line? Everything has to pass the gateway first, and it does not get faster.', 'The gateway sets the limit: 3,600 / 0.4 = 9,000 s, or <b>2.5 hours</b>.'],
      ['A new gateway can do 1 Gbps.', 'Now the next slowest point decides: the uplink, with 700 Mbps free.', '3,600 / 0.7 is about 5,140 s, or <b>86 minutes</b>. It fits.'],
    ],
    end: 'convert to bits, write down the <b>free</b> capacity of every hop, take the lowest. After a fix, look for the next lowest.',
  },
  askAir: {
    q: 'A classroom has 60 laptops on one access point, and it is slow. The admin adds a second access point <b>on the same channel</b>. It hardly helps. Why?',
    o: [
      ['The laptops cannot see the second access point', false, 'They can. Many even connect to it. What do both access points still share?'],
      ['Two access points need two Internet lines', false, 'The line is not full. Where do the laptops wait for their turn?'],
      ['All of them still take turns on one channel', true, 'On one channel, only one radio sends at a time. The second access point helps when it gets a channel of its own.'],
      ['The first access point has to be removed', false, 'Then you are back at the start. What would let two laptops send at the same moment?'],
    ],
  },
  losswork: {
    title: 'Latency, jitter, or loss?', q: 'Copies to one PC crawl at 5 Mbps. The PC next to it gets 400 Mbps from the same server. (A made-up case.)',
    rows: [
      ['The neighbor is fast.', 'Both use the same uplink, firewall, and line. So none of those is the bottleneck.', 'Look at what only this PC uses. Start with <code>ping -n 100</code> to the server.'],
      ['Average 18 ms, minimum 17, maximum 20. <b>Lost = 4 (4% loss)</b>.', 'Delay is low and even: no latency or jitter problem. 4% sounds harmless, but TCP slows down after each loss.', 'It is <b>loss</b>. Find out where it starts.'],
      ['Ping to the default gateway: also 4% loss.', 'Blame the provider? The packets get lost before they leave the building.', 'Look at the switch port of this PC.'],
      ['The CRC counter rises. Output drops stay at 0.', 'A full queue would show drops. CRC means damaged frames.', 'Swap the patch cable, and ping again: <b>0% loss</b>.'],
    ],
    end: 'compare with a neighbor, read all three numbers, then find the first hop with the problem.',
  },
  askSat: {
    q: 'A remote site uses a satellite link with 600 ms round trip. People talk over each other in calls. Would twice the bandwidth help?',
    o: [
      ['Yes, because the packets then travel faster', false, 'Bandwidth is how much fits on the link at once. Does the way to the satellite get shorter?'],
      ['No, the delay comes from the distance', true, 'A voice packet is tiny and needs hardly any bandwidth. Only a shorter path helps, for example a fiber or a low orbit satellite.'],
      ['Yes, because calls need a lot of bandwidth', false, 'A call needs about 100 kbps. So what else makes the other person answer late?'],
      ['No, because satellites do not allow QoS', false, 'QoS decides who goes first in a queue. Is the queue the reason for these 600 ms?'],
    ],
  },
  askBuffer: {
    q: 'A jitter buffer collects packets for a moment and plays them evenly. Why not make it very large, so that no packet is ever too late?',
    o: [
      ['Every millisecond in the buffer is added to the delay', true, 'The voice gets smooth but late, and people interrupt each other. So keep the buffer small, and fix the jitter with QoS.'],
      ['A large buffer loses more packets', false, 'It loses fewer, because late ones still arrive in time. What does the listener notice instead?'],
      ['Phones do not have enough memory', false, 'A second of voice needs only a few kilobytes. What happens to a live talk when everything is played later?'],
    ],
  },
  askOverlap: {
    q: 'You can put a second access point on channel 1, like its neighbor, or on channel 3. Why is channel 3 the worse choice?',
    o: [
      ['Channel 3 has a shorter range', false, 'The range is nearly the same. What do the radios hear from each other in each case?'],
      ['Channel 3 is not allowed in North America', false, 'Channels 1 to 11 are allowed there. How wide is one channel compared with the distance between 1 and 3?'],
      ['Clients can only find 1, 6, and 11', false, 'Clients scan all channels. What is special about 1, 6, and 11?'],
      ['The two channels disturb each other, but cannot take turns', true, 'On the same channel, the radios understand each other and wait. Across channels, they hear only noise, so frames break and are sent again.'],
    ],
  },
  askPower: {
    q: 'Phones at the edge of a floor drop calls. The admin sets the access point to full power. The phones now show a strong signal, but calls still fail. Why?',
    o: [
      ['Full power causes more latency', false, 'Power changes how far a signal reaches, not how fast it is. In which direction does it reach further now?'],
      ['The phones need a restart to use the new power', false, 'They already show the stronger signal. Whose signal did not change?'],
      ['The phones are still too weak to reach the access point', true, 'Wi-Fi needs both directions. The access point got louder, the phone did not. Add an access point closer to the edge.'],
      ['The access point now uses a different channel', false, 'Power and channel are separate settings. What does a call need, besides hearing the access point?'],
    ],
  },
  recall: { id: 'n54', items: [
    ['A company doubles its Internet line, and nothing gets faster. How do you explain that?', 'Throughput is set by the slowest point of the path. If that is a firewall or the Wi-Fi, a faster line changes nothing.'],
    ['Latency, jitter, loss: what does each one do to a call?', ['The call fails in three ways.', '<b>Latency:</b> pauses, and people talk over each other', '<b>Jitter:</b> choppy or robotic voice', '<b>Loss:</b> missing syllables']],
    ['Which targets do you use for voice?', 'At most 150 ms one way, 30 ms jitter, and 1% loss. For Wi-Fi, about -67 dBm or better.'],
    ['What is the difference between congestion and contention?', 'Congestion: more traffic than a link can carry, so queues fill. Contention: many devices share one medium and wait for their turn.'],
    ['Wi-Fi is slow. How do the answers to "where" and "when" help you?', ['They separate the causes.', '<b>Always in one place:</b> coverage', '<b>Only at some times:</b> interference or too many clients', '<b>While walking:</b> roaming']],
  ] },
  terms: { items: [['Bandwidth', 'the link\'s rated capacity (1 Gbps)'], ['Throughput', 'what you actually get end to end'], ['Latency', 'delay, one way or round trip (ms)'], ['Jitter', 'variation in latency between packets'], ['Packet loss', 'packets that never arrive (%)']] },
  bn: {
    title: 'Find the bottleneck: branch user to cloud app',
    hops: [
      { k: 'Laptop Wi-Fi', opts: [150, 600, 1200], v: 1, util: 0 },
      { k: 'Access switch uplink', opts: [1000, 10000], v: 0, util: 20 },
      { k: 'Branch firewall', opts: [250, 1000, 5000], v: 0, util: 0 },
      { k: 'ISP circuit', opts: [100, 500, 1000], v: 1, util: 60 },
    ],
  },
  cong: {
    title: 'Capacity problems', layout: 'chips',
    cmp: { cols: ['What it is', 'How it shows', 'Fixes'], rows: [
      ['More traffic wants a link than it can carry', 'Output drops, rising latency at busy hours', 'More bandwidth, QoS, move traffic to off-hours'],
      ['Many devices sharing one medium wait their turn (Wi-Fi, half duplex)', 'Slow Wi-Fi with many clients, retries', 'More APs on separate channels, smaller cells, wired where possible'],
      ['One slow component limits the whole path', 'Throughput far below link speeds', 'Find the slowest hop with speed tests and monitoring; upgrade that one'],
    ] },
    items: [
      { k: 'Congestion', color: C.bad, text: 'Queues fill, packets wait (latency) then drop (loss). TCP backs off, so throughput falls.' },
      { k: 'Contention', color: C.lat, text: 'A shared-medium problem: only one radio talks at a time on a channel.' },
      { k: 'Bottleneck', color: C.p, text: 'A 1 Gbps LAN behind a 250 Mbps firewall gets 250 Mbps. Try changing links above.' },
    ],
  },
  q: {
    title: 'How bad network quality feels',
    apps: [
      { k: 'Voice call', lat: 150, jit: 30, loss: 1, note: 'Typical targets: under 150 ms one way, 30 ms jitter, 1% loss.' },
      { k: 'Video meeting', lat: 200, jit: 40, loss: 2, note: 'A little more forgiving than voice, but freezes with loss.' },
      { k: 'Online game', lat: 80, jit: 20, loss: 1, note: 'Latency-sensitive: every millisecond is lag.' },
      { k: 'Streaming video', lat: 400, jit: 100, loss: 3, note: 'Buffers ahead, so delay and jitter barely matter.' },
      { k: 'File download', lat: 300, jit: 100, loss: 1.5, note: 'TCP retransmits lost packets; loss cuts throughput sharply.' },
    ],
  },
  lj: {
    title: 'Latency vs. jitter vs. loss', tabs: [
      { name: 'Latency', html: '<div class="qq"><div class="ql">Every packet arrives late by the same amount</div><div class="qp"><i>120 ms</i><i>121 ms</i><i>120 ms</i><i>122 ms</i></div></div>', caption: 'Caused by distance (satellite: 600 ms round trip), many hops, or full queues. Voice has awkward pauses; people talk over each other.' },
      { name: 'Jitter', html: '<div class="qq"><div class="ql">Arrival times vary</div><div class="qp"><i class="v">20 ms</i><i class="late">95 ms</i><i class="v">18 ms</i><i class="late">140 ms</i></div></div>', caption: 'Caused by congestion and queueing without QoS. Voice sounds choppy or robotic. Jitter buffers help but add delay.' },
      { name: 'Packet loss', html: '<div class="qq"><div class="ql">Some packets never arrive</div><div class="qp"><i class="v">#1</i><i class="v">#2</i><i class="late">#3 lost</i><i class="v">#4</i></div></div>', caption: 'Caused by full queues, bad cables (CRC), or weak Wi-Fi. Voice drops syllables; TCP slows down to retransmit.' },
    ],
    table: [['Measures', 'Delay', 'Variation in delay', 'Missing packets'], ['Tool', 'ping (RTT), traceroute per hop', 'Jitter column in a VoIP or speed test, MOS reports', 'ping -n 100, pathping, interface drop counters'], ['Hurts most', 'Voice, gaming, chatty apps', 'Voice and video', 'Everything; TCP throughput']],
  },
  ch: { title: 'Channel overlap: plan 2.4 GHz and 5 GHz' },
  hm: { title: 'Coverage: where does the signal drop?', w: 26, h: 14, walls: [[13, 0, 13, 9], [0, 9, 8, 9]], aps: [{ x: 5, y: 4, label: 'AP-1' }, { x: 20, y: 4, label: 'AP-2' }, { x: 11, y: 11, label: 'AP-3', opt: true }] },
  wl: {
    title: 'Wireless performance problems', layout: 'chips',
    cmp: { cols: ['Symptom', 'Check', 'Fix'], rows: [
      ['Slow or dropping near microwaves, Bluetooth, or a neighbor\'s AP', 'Spectrum analyzer: non-Wi-Fi energy on the channel', 'Change channel, move to 5 or 6 GHz, remove the source'],
      ['Neighboring APs on adjacent 2.4 GHz channels; high retries', 'Wi-Fi analyzer: APs on 1, 3, 6 or 40 MHz wide in 2.4 GHz', 'Use only 1, 6, 11 at 20 MHz; narrower widths in 5 GHz'],
      ['Low RSSI (worse than about -67 dBm for voice) far from the AP or behind walls', 'Signal strength in dBm, site survey', 'Add or move APs, adjust antennas, raise power carefully'],
      ['Dead zones in parts of the building', 'Heat map from a survey', 'More APs, better placement'],
      ['Clients drop and rejoin repeatedly', 'Controller logs: deauthentication reasons', 'Fix roaming thresholds, power, driver bugs; check for deauth attacks'],
      ['Calls drop when walking between APs; clients stick to a far AP', 'Roaming logs; SSIDs, security and VLANs per AP', 'Same SSID and security on all APs, enable 802.11k/v/r, tune minimum data rates'],
    ] },
    items: [
      { k: 'Interference', color: C.bad, text: 'Non-Wi-Fi devices and other networks on the same frequencies.' },
      { k: 'Channel overlap', color: C.lat, text: 'In 2.4 GHz only 1, 6 and 11 do not overlap. Overlap is worse than sharing a channel, because radios cannot coordinate.' },
      { k: 'Signal loss', name: 'Signal degradation or loss', color: C.p, text: 'Distance, walls, metal, water (people!), and reflections reduce the signal-to-noise ratio. Lower SNR = lower data rates.' },
      { k: 'Insufficient coverage', color: C.bw, text: 'The survey did not match the real floor, or furniture and walls changed.' },
      { k: 'Disassociation', name: 'Client disassociation issues', color: C.mut, text: 'The client or AP ends the association: weak signal, load balancing, power saving bugs, or an attacker sending forged deauth frames.' },
      { k: 'Roaming', name: 'Roaming misconfiguration', color: C.t, text: 'Clients decide when to roam. Mismatched SSIDs, security, or VLANs between APs break roaming; APs at too high power cause "sticky" clients that hang on to a distant AP.' },
    ],
  },
  sym: {
    title: 'Pick the cause', items: [
      { q: 'VoIP calls sound choppy at 2 PM daily; ping times swing from 20 to 180 ms.', o: ['Jitter from congestion: apply QoS', 'Attenuation', 'Wrong VLAN'], a: 0, why: 'Variation in latency at busy hours.' },
      { q: 'A branch has 1 Gbps switches and a 1 Gbps ISP circuit but downloads cap at 250 Mbps.', o: ['Bottleneck: the firewall throughput', 'Jitter', 'Channel overlap'], a: 0, why: 'Slowest hop sets the limit.' },
      { q: 'Wi-Fi is slow only in the break room when the microwave runs.', o: ['Interference on 2.4 GHz', 'DHCP exhaustion', 'Roaming misconfiguration'], a: 0, why: 'Microwaves use 2.4 GHz.' },
      { q: 'Three 2.4 GHz APs in a hallway use channels 1, 4 and 8.', o: ['Channel overlap', 'Insufficient bandwidth', 'Jitter'], a: 0, why: 'Use 1, 6, 11.' },
      { q: 'A Wi-Fi phone drops its call every time the user walks from building A to B. The APs in B use a different SSID.', o: ['Roaming misconfiguration', 'Packet loss from bad cables', 'Latency'], a: 0, why: 'Same SSID and security needed for roaming.' },
    ],
  },
};

export default {
  id: '5-4',
  minutes: 42,
  summary: 'Why the network is slow: capacity, latency, jitter, loss, and the wireless problems behind most complaints.',
  data,
  sections: [
    { id: 'cap', title: 'Capacity and bottlenecks', covers: [0, 1], html: `
<p class="lede">Bandwidth is the rating; throughput is what you get. Find what limits it.</p>
<div data-w="keyfacts" data-d="terms"></div>
<p>A path is only as fast as its slowest point, like a road that narrows to one lane.</p>
<div data-w="worked" data-d="copywork"></div>
<p><b>Your turn.</b> Which link limits this path? Change the links, and watch the limit move.</p>
<div data-w="bottleneck" data-d="bn"></div>
<div data-w="explorer" data-d="cong"></div>
<div data-w="ask" data-d="askAir"></div>` },
    { id: 'qual', title: 'Latency, jitter, and packet loss', covers: [2], html: `
<p class="lede">Three numbers decide whether calls sound good. Push them and watch apps fail.</p>
<ul class="dense">
<li><b>A call is a steady stream:</b> usually one small packet every 20 ms. The other end plays them at the same pace.</li>
<li><b>A packet that comes too late</b> is as bad as a lost one. Its moment has passed.</li>
<li><b>A download can wait.</b> It asks again for what is missing, so it only gets slower.</li></ul>
<div data-w="compare" data-d="lj"></div>
<div data-w="worked" data-d="losswork"></div>
<p><b>Your turn.</b> Raise one number at a time. Which app fails first, and why that one?</p>
<div data-w="qsim" data-d="q"></div>
<div data-w="ask" data-d="askSat"></div>
<div data-w="ask" data-d="askBuffer"></div>` },
    { id: 'wl', title: 'Wireless performance', covers: [3], html: `
<p class="lede">Most "the network is slow" tickets are Wi-Fi. Compare the causes, then plan channels and coverage.</p>
<div class="fig"><div class="bar"><b>Ask where and when</b></div><div class="scroll"><table class="t"><thead><tr><th>Slow or offline</th><th>Suspect</th><th>Because</th></tr></thead><tbody>
<tr><td>Always in the same place</td><td>Coverage</td><td>Walls and distance do not change</td></tr>
<tr><td>Only at certain times</td><td>Interference, or many clients</td><td>Something is switched on, or a room fills</td></tr>
<tr><td>Only while walking</td><td>Roaming</td><td>The device changes access points</td></tr>
<tr><td>Everywhere, retries are high</td><td>Channel overlap</td><td>The access points disturb each other</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="wl"></div>
<div data-w="channels" data-d="ch"></div>
<div data-w="ask" data-d="askOverlap"></div>
<div data-w="heatmap" data-d="hm"></div>
<div data-w="ask" data-d="askPower"></div>
<div data-w="pick" data-d="sym"></div>` },
  ],
  traps: [
    'Bandwidth = capacity. Throughput = actual. Throughput is limited by the slowest hop (bottleneck).',
    'Latency = delay. Jitter = variation in delay. Loss = packets missing.',
    'Voice targets: under 150 ms one way, 30 ms jitter, 1% loss. QoS fixes jitter from congestion.',
    '2.4 GHz non-overlapping channels: 1, 6, 11.',
    'Roaming needs the same SSID, security, and VLAN on every AP. Sticky clients come from APs at too high power.',
    'Forged deauthentication frames cause disassociation; WPA3 and 802.11w (protected management frames) defend.',
  ],
  cards: [
    ['Bandwidth', 'Maximum theoretical capacity of a link.'],
    ['Throughput', 'Actual data transferred per second.'],
    ['Bottleneck', 'The slowest point in a path, which limits throughput.'],
    ['Congestion', 'More traffic than a link or device can handle, causing queuing and drops.'],
    ['Contention', 'Devices competing for a shared medium.'],
    ['Latency', 'Time for a packet to travel from source to destination.'],
    ['Jitter', 'Variation in packet arrival delay.'],
    ['Packet loss', 'Packets that fail to reach their destination.'],
    ['Channel overlap', 'Adjacent Wi-Fi channels interfering with each other.'],
    ['RSSI', 'Received signal strength, in dBm; -67 dBm is a common voice target.'],
    ['Client disassociation', 'A client is dropped from its AP.'],
    ['Roaming', 'A client moving its association from one AP to another.'],
  ],
  quiz: [
    { q: 'Voice calls are choppy and latency varies widely. Which metric is the problem?', o: ['Jitter', 'Bandwidth', 'Attenuation', 'Throughput'], a: 0, why: 'Variation.' },
    { q: 'Which describes throughput?', o: ['The actual rate of successful data transfer', 'The maximum rating of a link', 'Delay per packet', 'Variation in delay'], a: 0, why: 'Actual.' },
    { q: 'Which 2.4 GHz channels do not overlap in North America?', o: ['1, 6, 11', '1, 5, 9', '2, 7, 12', '1, 4, 8, 11'], a: 0, why: '1, 6, 11.' },
    { q: 'Users at the far end of a warehouse get poor Wi-Fi. A survey shows -82 dBm there. What is the issue?', o: ['Insufficient coverage', 'Channel overlap', 'DHCP exhaustion', 'Jitter'], a: 0, why: 'Weak signal.' },
    { q: 'Which tool best identifies a non-Wi-Fi interference source?', o: ['Spectrum analyzer', 'Cable tester', 'Toner probe', 'nslookup'], a: 0, why: 'Sees raw RF energy.' },
    { q: 'A link shows rising output drops during business hours. What is likely?', o: ['Congestion', 'Duplex mismatch', 'Bad cable', 'Wrong VLAN'], a: 0, why: 'Queues full.' },
    { q: 'Clients cling to a distant AP instead of roaming to a closer one. What is a likely fix?', o: ['Lower AP transmit power and enable 802.11k/v', 'Use channel 14', 'Increase DHCP lease time', 'Disable WPA3'], a: 0, why: 'Sticky clients.' },
    { q: 'Many clients are repeatedly disconnected; logs show deauthentication frames from an unknown source. What is happening?', o: ['A deauthentication attack', 'Channel overlap', 'Roaming misconfiguration', 'Attenuation'], a: 0, why: 'Forged deauth.' },
  ],
};
