// Objective 3.2: network monitoring technologies.
const C = { mgr: '#8e4ec6', dev: '#0e9f8e', rt: '#3451d1', log: '#d4890b', siem: '#c8333b', pc: '#5b6475' };

const data = {
  start: {
    problem: 'On Monday, the night shift reports that the Internet was very slow from 2 to 4 a.m. Now it is fast again. How can you find out what happened, hours later?',
    idea: 'You can only look back at what something <b>recorded</b>. Each method records another level of detail. So start from the question you need answered:',
    points: ['<b>How much?</b> Counters, read with SNMP', '<b>Who talked to whom?</b> Flow data', '<b>What exactly was said?</b> Packet capture', '<b>What did a device notice?</b> Logs'],
    know: ['Choose the method that answers a question', 'Calculate how busy a link was from two SNMP readings', 'Explain why SNMPv3 replaces community strings', 'Explain why anomaly alerts need a baseline', 'Read syslog levels, and say what a SIEM adds'],
  },
  pollcase: {
    title: 'From two readings to "40% busy"', q: 'The NMS (network management system) reads the bytes received on a <b>100 Mbps</b> Internet link, five minutes apart. (Made-up numbers.)',
    rows: [
      ['09:00: 3,912,447,102 bytes.<br>09:05: 5,412,447,102 bytes.', 'Is that a lot? One reading does not say. The counter only counts up.', 'Subtract: 1,500,000,000 bytes in 300 seconds.'],
      ['5,000,000 bytes each second.', '5 Mbps? No: links are rated in <b>bits</b>, and a byte has 8 bits.', '5,000,000 x 8 = 40,000,000 bits per second: <b>40 Mbps</b>.'],
      ['40 Mbps on a 100 Mbps link.', 'This is an average over five minutes. A short burst to 100% would not show.', 'Utilization: <b>40%</b>. Compare it with the usual value at 9 a.m.'],
      ['An old SNMPv1 tool shows 1,117,479,806 at 09:05, less than before.', 'Did bytes disappear? No: a 32-bit counter starts again at 0 after 4,294,967,295.', 'Read the <b>64-bit</b> counter. That needs SNMPv2c or v3.'],
    ],
    end: 'second reading minus first, times 8, divided by the seconds. Then compare with the speed of the link.',
  },
  askTrap: {
    q: 'A switch at a branch office sends traps, but nobody set up polling. Then the switch loses power at once. What does the NMS get from it?',
    o: [
      ['A trap that says "power lost"', false, 'The switch would have to send it. What does it need for that?'],
      ['An SNMP error when the next poll fails', false, 'That would help. But read the question again: who polls this switch?'],
      ['Most likely nothing', true, 'Without power, most devices cannot send anything. Traps are fast, and polls notice silence. So use both.'],
    ],
  },
  askFlow: {
    q: 'A flow record says: 10.10.20.37 to 203.0.113.77, TCP port 22, 210 MB, start 03:02:40. Which question can it <b>not</b> answer?',
    o: [
      ['Which files were sent', true, 'A flow record has no payload. Port 22 is SSH, which is encrypted, so even a capture would hide the files. Look at the logs on 10.10.20.37 next.'],
      ['Which computer sent it', false, 'The source address is in the record. Which part of the traffic is not kept?'],
      ['When it started', false, 'The start time is in the record. What does a flow record leave out?'],
      ['Where it went', false, 'The destination address is in the record. Think of a phone bill: what does it never show?'],
    ],
  },
  askBase: {
    q: 'A team turns on baseline alerts, and lets the tool learn "normal" in the last week of December, while the office is empty. What happens in January?',
    o: [
      ['Nothing, because the tool now knows the network', false, 'It knows one week. Was that a normal one?'],
      ['The normal workday raises alarm after alarm', true, 'The tool compares with what it learned: an empty office. Learn from typical weeks, and learn again when the network changes.'],
      ['The tool misses attacks, because every limit is too high', false, 'Think about the direction. Was there more or less traffic in that week?'],
    ],
  },
  askSev: {
    q: 'A switch sends messages to the collector at level <b>4</b>. Somebody changes its configuration, and the switch logs <code>%SYS-5-CONFIG_I</code>. The 5 is the severity. Does the collector get it?',
    o: [
      ['Yes, because 5 is higher than 4', false, 'Is a higher number more severe, or less?'],
      ['Yes, because configuration changes are always sent', false, 'The level decides, not the subject. Which levels does "4" include?'],
      ['No, only messages with exactly level 4 are sent', false, 'A setting of 4 covers several levels. In which direction?'],
      ['No, because 5 is less severe than 4', true, 'Level 4 sends 0 to 4. To see configuration changes in one place, set at least level 5. Every step up also sends more messages.'],
    ],
  },
  nightcase: {
    title: 'Why was the Internet slow last night?', q: 'Back to the first question: slow from 2 to 4 a.m., fast again now. (A made-up case.)',
    rows: [
      ['SNMP graph: the Internet link was at 96% from 02:00 to 04:00. The baseline says 5%.', 'So the link was full. But a counter does not know <b>who</b> filled it.', 'Open the flow data for that time.'],
      ['Flow data: file server 10.10.10.40 sent 80 GB to 198.51.100.40, TCP 443.', 'Stolen data? Possible. But a flow shows only that it happened, not why.', 'Read the logs of that server from 02:00.'],
      ['Log, 02:00: "Cloud backup started, <b>full</b>". Other nights: "incremental".', 'A backup, so no attack. But why full? Something changed.', 'Check the configuration monitoring.'],
      ['The backup job was edited on Friday, without a change request.', 'Capture packets now? It would show nothing. The traffic is over.', 'Set the job back. Add a baseline alert for the link.'],
    ],
    end: 'counters say <b>how much</b>, flows say <b>who</b>, logs say <b>why</b>. Each answer gives you the next question.',
  },
  recall: { id: 'n32', items: [
    ['Why does an NMS use both polls and traps?', 'Polls give a steady history and notice a silent device. Traps report an event at once, without waiting for the next poll.'],
    ['Why not simply use a long community string in SNMPv2c?', 'It is sent in plain text. Whoever captures one packet can read it. SNMPv3 with authPriv authenticates the user and encrypts the data.'],
    ['When is flow data enough, and when do you need a packet capture?', 'Flow data: who, how much, and when, for months. Capture: the exact exchange, for example a failing handshake.'],
    ['Why can a fixed limit of 80% miss an attack at night?', 'At night, 41% may be far too much, but it stays below 80%. A baseline knows what is normal for each hour.'],
    ['Logs are already on every device. Why send them to a collector?', ['Three reasons:', 'A dead or attacked device can lose its own logs.', 'You search one place.', 'A SIEM can connect events from several devices.']],
  ] },
  snmp: {
    title: 'SNMP: polls and traps', intro: 'A monitoring server (the manager) watches a switch (the agent). It can ask for a value (poll), the switch can report a problem on its own (trap), or the manager can change a setting (set).', lanes: ['NMS (manager)', 'SW1 (agent)'],
    scen: [
      { name: 'Poll', steps: [
        { a: 0, b: 1, l: 'GetRequest', s: 'UDP 161 · OID ifInOctets.7', t: 'The network management system asks the agent for a value, identified by an OID from the MIB.' },
        { a: 1, b: 0, l: 'GetResponse', s: '3,912,447,102', t: 'The agent answers. The NMS polls again in five minutes and graphs the difference: that is utilization.' },
        { a: 0, b: 1, l: 'GetBulk / Walk', s: 'many OIDs at once (v2c+)', t: 'Walking a branch of the MIB returns every interface counter in one go.' },
      ] },
      { name: 'Trap', steps: [
        { a: 1, b: 1, l: 'Event', s: 'Gi1/0/7 goes down', t: 'Something happens on the device.' },
        { a: 1, b: 0, l: 'Trap', s: 'UDP 162 · linkDown', t: 'The agent pushes an unsolicited message immediately, without waiting to be polled. An <b>inform</b> is a trap that is acknowledged.' },
        { a: 0, b: 0, l: 'Alert', s: 'email / page on-call', t: 'The NMS raises an alert.' },
      ] },
      { name: 'Set', steps: [
        { a: 0, b: 1, l: 'SetRequest', s: 'UDP 161 · ifAdminStatus.7 = down', t: 'A manager with write access changes a value. This is why read-write community strings are dangerous.' },
        { a: 1, b: 0, l: 'Response', s: 'OK', t: 'Done. Modern networks prefer APIs or SSH for changes.' },
      ] },
    ],
  },
  snmpv: {
    title: 'SNMP versions', layout: 'chips',
    cmp: { cols: ['Authentication', 'Encryption', 'Use it?'], rows: [
      ['Community string, plain text', 'None', 'No'],
      ['Community string, plain text', 'None', 'Only on an isolated management network'],
      ['User name with SHA (auth)', 'AES (priv)', 'Yes, authPriv'],
    ] },
    items: [
      { k: 'SNMPv1', color: '#c8333b', text: 'The original. 32-bit counters, community strings.' },
      { k: 'SNMPv2c', color: '#d4890b', facts: [['Adds', 'GetBulk, informs, 64-bit counters']], text: 'Still community strings ("public" read-only, "private" read-write by default), sent in clear text.', trap: 'Change default community strings or anyone can read, and possibly write, your config.' },
      { k: 'SNMPv3', color: '#1a7f4b', facts: [['Levels', 'noAuthNoPriv, authNoPriv, authPriv']], text: 'Users and groups instead of communities. Authentication proves who is asking; privacy encrypts the payload.' },
    ],
  },
  mib: { items: [['MIB', 'database of what an agent can report'], ['OID', 'address of one value: 1.3.6.1.2.1.1.5.0 = sysName'], ['Agent', 'software on the device, UDP 161'], ['Manager / NMS', 'polls agents, receives traps on UDP 162']] },
  cap: {
    title: 'Flow data vs packet capture', tabs: [
      { name: 'Flow data', html: `<pre class="code">Src IP        Dst IP          Proto SrcPort DstPort  Pkts   Bytes   Start
10.10.20.115  198.51.100.10   TCP   50133   443      812    1.1 MB  09:14:02
10.10.20.115  10.10.10.10     UDP   61022   53       2      190 B   09:14:01
10.10.20.37   203.0.113.77    TCP   49870   22       15k    210 MB  03:02:40</pre>`, caption: '<b>NetFlow, IPFIX, sFlow:</b> routers and switches export a summary of each conversation (who, to whom, which port, how much, when). Cheap to store for months. Great for top talkers and "who used the bandwidth". No payload.' },
      { name: 'Packet capture', html: `<pre class="code">09:14:01.218 IP 10.10.20.115.61022 > 10.10.10.10.53: 41522+ A? intranet.corp.example.com. (43)
09:14:01.219 IP 10.10.10.10.53 > 10.10.20.115.61022: 41522* 1/0/0 A 10.10.10.20 (59)
09:14:01.220 IP 10.10.20.115.50133 > 10.10.10.20.443: Flags [S], seq 1000, win 64240</pre>`, caption: '<b>Wireshark, tcpdump:</b> every byte of every packet. Shows exactly what went wrong in a protocol exchange. Large, short retention, may contain sensitive data.' },
    ],
    table: [['Captures', 'Metadata per conversation', 'Full packets, headers and payload'], ['Storage', 'Small, keep months', 'Huge, keep hours or days'], ['Answers', 'Who talked to whom, how much', 'Exactly what was said'], ['Tools', 'NetFlow, IPFIX, sFlow collectors', 'Wireshark, tcpdump, protocol analyzers'], ['Fed by', 'The router or switch itself', 'A SPAN port, a TAP, or the host']],
  },
  mirror: {
    title: 'Port mirroring', views: [{ name: 'SPAN', vb: [700, 240], mobile: {"pos": {"pc": [100, 30], "sw": [100, 120], "r1": [100, 260], "cap": [260, 215]}}, nodes: [
      { id: 'pc', x: 90, y: 70, label: 'PC1', color: C.pc },
      { id: 'sw', x: 350, y: 70, label: 'SW1', sub: 'monitor session 1', color: C.dev, info: '<code>monitor session 1 source interface gi1/0/7</code> / <code>monitor session 1 destination interface gi1/0/20</code>. The switch copies every frame on the source port to the destination port.' },
      { id: 'r1', x: 610, y: 70, label: 'R1', color: C.rt },
      { id: 'cap', x: 350, y: 190, label: 'Analyzer', sub: 'Wireshark / IDS', color: C.mgr, info: 'Receives a copy. It is not in the path, so it cannot slow or block traffic.' },
    ], edges: [['pc', 'sw'], ['sw', 'r1'], ['sw', 'cap', 'mirror copy']],
      flows: [{ ret: ['The reply comes back from R1.', 'SW1 forwards it to PC1 and mirrors this direction to the analyzer too.', 'PC1 gets the page.'], name: 'PC1 browses', path: ['pc', 'sw', 'r1'], steps: ['PC1 sends.', 'SW1 forwards it normally, and sends a copy out the SPAN port.', 'R1 receives the original.'] }],
      caption: 'SPAN (port mirroring) copies traffic to an analyzer. A network TAP does the same in hardware, catching errors and full-rate traffic a busy switch might drop.' }],
  },
  bl: { title: 'Static threshold vs baseline', threshold: 80, spread: 15,
    base: [5, 5, 5, 5, 5, 6, 10, 25, 55, 78, 82, 70, 60, 62, 60, 58, 50, 40, 30, 22, 15, 10, 8, 6],
    vals: [6, 4, 5, 41, 6, 7, 12, 27, 58, 84, 86, 72, 57, 64, 63, 55, 48, 43, 28, 20, 16, 11, 7, 5] },
  logs: {
    title: 'Logs to a collector, collector to SIEM', views: [{ name: 'Log pipeline', vb: [720, 280], mobile: {"pos": {"sw": [60, 30], "fw": [180, 30], "srv": [296, 30], "col": [180, 140], "siem": [180, 240]}}, nodes: [
      { id: 'sw', x: 90, y: 50, label: 'Switches', color: C.dev },
      { id: 'fw', x: 90, y: 140, label: 'Firewall', color: '#c8333b' },
      { id: 'srv', x: 90, y: 230, label: 'Servers', sub: 'Windows events', color: C.pc },
      { id: 'col', x: 350, y: 140, label: 'Syslog collector', sub: 'UDP/TCP 514, TLS 6514', color: C.log, info: 'Receives and stores logs from many devices in one place, with consistent timestamps (thanks to NTP). Searchable and retained by policy.' },
      { id: 'siem', x: 600, y: 140, label: 'SIEM', sub: 'correlate · alert', color: C.siem, info: '<b>Security information and event management.</b> Normalizes logs from everything, correlates events across sources (5 failed VPN logins + a firewall allow from the same IP), alerts, and keeps records for compliance.' },
    ], edges: [['sw', 'col', 'syslog'], ['fw', 'col', 'syslog'], ['srv', 'col', 'agent'], ['col', 'siem']],
      flows: [{ ret: false, retNote: 'One way by design: devices send logs, and the collector and SIEM never reply.', name: 'Brute force caught', color: '#c8333b', path: ['fw', 'col', 'siem'], steps: ['The firewall logs 40 failed VPN logins from one IP.', 'The collector stores them with the server\'s logs.', 'The SIEM correlates them with a successful login seconds later and pages security.'] }],
      caption: 'Aggregate first, then analyze. A SIEM turns thousands of lines into a few actionable alerts.' }],
  },
  sev: {
    title: 'Syslog severity levels',
    items: [['0', 'Emergency', 'System unusable'], ['1', 'Alert', 'Act immediately'], ['2', 'Critical', 'Critical condition'], ['3', 'Error', 'Error condition'], ['4', 'Warning', 'Warning condition'], ['5', 'Notice', 'Normal but significant'], ['6', 'Informational', 'Informational message'], ['7', 'Debug', 'Debugging output']].map(([n, name, d], i) => ({ front: n, sub: name, cat: 'All', color: ['#7a1f24', '#c8333b', '#d4560b', '#d4890b', '#a3890b', '#3451d1', '#0e9f8e', '#5b6475'][i], back: `${d}. Setting a logging level of ${n} records level ${n} and everything more severe (lower).` })),
    cap: 'Lower number = more severe. Mnemonic: Every Awesome Cisco Engineer Will Need Ice cream Daily.',
  },
  tools: {
    title: 'Monitoring solutions', layout: 'chips',
    cmp: { cols: ['Answers', 'Typical data'], rows: [
      ['What is on the network?', 'Ping sweeps, SNMP, LLDP/CDP, ARP tables; run ad hoc or on a schedule'],
      ['What is using the bandwidth?', 'Flow data, protocol and application breakdown, top talkers'],
      ['Is it fast enough?', 'Latency, jitter, packet loss, throughput, CPU, interface errors'],
      ['Is it up?', 'ICMP and SNMP polls, synthetic checks (HTTP, DNS), uptime %'],
      ['Has anything changed?', 'Config backups compared to the baseline; alerts on drift'],
      ['Can other tools use this?', 'REST API calls between monitoring, ticketing, chat, automation'],
    ] },
    items: [
      { k: 'Network discovery', color: '#3451d1', text: 'Finds devices automatically. Ad hoc when you need it now; scheduled to catch new or rogue devices.' },
      { k: 'Traffic analysis', color: '#0e9f8e', text: 'Breaks traffic down by host, protocol and application.' },
      { k: 'Performance', color: '#d4890b', text: 'Measures how well things work, against the baseline.' },
      { k: 'Availability', color: '#1a7f4b', text: 'Measures whether things work. Feeds SLA reports.' },
      { k: 'Configuration', color: '#8e4ec6', text: 'Catches unauthorized or accidental changes.' },
      { k: 'API integration', color: '#c8333b', text: 'Monitoring opens a ticket, posts to chat, or triggers a script without a human.' },
    ],
  },
  which: {
    title: 'Which tool?', items: [
      { q: 'Find out which host used most of the WAN link last Tuesday.', o: ['Flow data', 'Packet capture', 'SNMP trap'], a: 0, why: 'Flow records keep who-talked-to-whom history cheaply.' },
      { q: 'Find out why a specific TLS handshake fails.', o: ['Packet capture', 'Flow data', 'Availability monitoring'], a: 0, why: 'You need the actual packets.' },
      { q: 'Be told the moment a core link goes down, not at the next poll.', o: ['SNMP trap', 'SNMP GetRequest', 'Scheduled discovery'], a: 0, why: 'Traps are pushed immediately.' },
      { q: 'Correlate failed logins across firewalls, VPN and servers.', o: ['SIEM', 'Syslog collector only', 'NetFlow'], a: 0, why: 'Correlation is what a SIEM adds.' },
      { q: 'Feed an IDS a copy of traffic from a switch.', o: ['Port mirroring (SPAN)', 'SNMPv3', 'IPAM'], a: 0, why: 'SPAN copies frames.' },
      { q: 'Secure SNMP so polls are authenticated and encrypted.', o: ['SNMPv3 authPriv', 'SNMPv2c with a long community', 'SNMPv1'], a: 0, why: 'Only v3 encrypts.' },
    ],
  },
};

export default {
  id: '3-2',
  minutes: 47,
  summary: 'Collect the right data (SNMP, flows, packets, logs), know what normal looks like, and get alerted when it changes.',
  data,
  sections: [
    { id: 'snmp', title: 'SNMP', covers: [0], html: `
<p class="lede">Managers poll agents on UDP 161; agents send traps to UDP 162. Step through each.</p>
<ul class="dense">
<li><b>Manager (NMS):</b> the server that asks and collects.</li>
<li><b>Agent:</b> the software on the switch that answers.</li>
<li><b>OID:</b> the number of one value, such as "bytes received on port 7". The <b>MIB</b> lists all of them.</li></ul>
<div data-w="ladder" data-d="snmp"></div>
<div data-w="explorer" data-d="snmpv"></div>
<div data-w="keyfacts" data-d="mib"></div>
<div data-w="ask" data-d="askTrap"></div>
<div data-w="worked" data-d="pollcase"></div>` },
    { id: 'data', title: 'Flows, packets, and mirroring', covers: [1, 3], html: `
<p class="lede">Flow data tells you who talked; a packet capture tells you what they said.</p>
<ul class="dense">
<li><b>Flow data is like a phone bill:</b> who called whom, when, and for how long.</li>
<li><b>A capture is like a recording</b> of the call. But if the traffic is encrypted, the recording is too.</li></ul>
<div data-w="compare" data-d="cap"></div>
<div data-w="ask" data-d="askFlow"></div>
<p><b>Why mirror a port?</b> A switch sends a frame only to the port that needs it. An analyzer on another port sees almost nothing.</p>
<div data-w="diagram" data-d="mirror"></div>` },
    { id: 'base', title: 'Baselines and anomaly alerts', covers: [1], html: `
<p class="lede">A fixed threshold cannot tell busy from wrong. Switch between the two methods.</p>
<div data-w="baseline" data-d="bl"></div>
<div data-w="ask" data-d="askBase"></div>` },
    { id: 'logs', title: 'Log aggregation', covers: [2], html: `
<p class="lede">Ship logs to one place with accurate time, then let a SIEM find the story.</p>
<div class="fig"><div class="bar"><b>Where the logs are</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>On each device</th><th>On a collector</th></tr></thead><tbody>
<tr><td>The device dies</td><td>Its logs can be lost</td><td>A copy is safe</td></tr>
<tr><td>An attacker gets in</td><td>Can delete the traces</td><td>Has to break into a second system</td></tr>
<tr><td>You compare five devices</td><td>Five logins</td><td>One search, if all clocks agree (NTP)</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="logs"></div>
<div data-w="flipgrid" data-d="sev"></div>
<div data-w="ask" data-d="askSev"></div>` },
    { id: 'tools', title: 'Monitoring solutions', covers: [3, 4], html: `
<p class="lede">Different questions, different tools.</p>
<div data-w="explorer" data-d="tools"></div>
<div data-w="worked" data-d="nightcase"></div>` },
    { id: 'live', title: 'Watch it live', covers: [1, 2], html: `
<p class="lede">Capture a few packets on LNX1, then read SW1's log buffer.</p>
<div data-w="term" data-dev="LNX1" data-cmds='["sudo tcpdump -c 8","sudo tcpdump -c 4 port 53","ss -tunp"]'></div>
<div data-w="term" data-dev="SW1" data-cmds='["enable","show logging","show interfaces status"]'></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'SNMP polls use UDP 161; traps go to the manager on UDP 162.',
    'SNMPv2c uses clear-text community strings. Only SNMPv3 authenticates users and encrypts (authPriv).',
    'A MIB defines what can be queried; an OID addresses one value.',
    'Flow data = metadata, long retention. Packet capture = full content, short retention.',
    'Syslog levels: 0 Emergency is most severe, 7 Debug least. Logging at level n includes 0 to n.',
    'A SIEM correlates and alerts; a syslog collector only stores.',
    'Anomaly alerting depends on a baseline of normal behavior.',
  ],
  cards: [
    ['SNMP', 'Simple Network Management Protocol. Agent UDP 161, traps UDP 162.'],
    ['SNMP trap', 'Unsolicited alert pushed from agent to manager.'],
    ['MIB', 'Management information base: the set of objects an agent exposes.'],
    ['OID', 'Object identifier: dotted address of a single MIB value.'],
    ['Community string', 'SNMPv1/v2c shared password, sent in clear text.'],
    ['SNMPv3', 'Adds users, authentication, and encryption (authPriv).'],
    ['NetFlow / IPFIX', 'Exports per-flow metadata from routers and switches.'],
    ['Packet capture', 'Recording full packets for analysis (Wireshark, tcpdump).'],
    ['Port mirroring (SPAN)', 'Copies traffic from one port or VLAN to a monitoring port.'],
    ['TAP', 'Hardware device that copies traffic inline on a link.'],
    ['Baseline', 'Measured normal behavior used to judge performance and spot anomalies.'],
    ['Syslog', 'Standard logging protocol. UDP 514 (TCP 6514 with TLS).'],
    ['Syslog collector', 'Central server that receives and stores logs.'],
    ['SIEM', 'Security information and event management: aggregates, correlates, alerts.'],
    ['Syslog level 0', 'Emergency.'],
    ['Syslog level 4', 'Warning.'],
    ['Syslog level 7', 'Debug.'],
    ['Network discovery', 'Automatically finding devices, ad hoc or on a schedule.'],
    ['Availability monitoring', 'Tracks whether services are up; feeds uptime and SLA reports.'],
    ['API integration', 'Tools exchange data and trigger actions through APIs.'],
  ],
  quiz: [
    { q: 'Which port does an SNMP manager listen on for traps?', o: ['UDP 162', 'UDP 161', 'TCP 514', 'UDP 123'], a: 0, why: 'Traps to 162; polls to 161.' },
    { q: 'Which SNMP version supports encryption?', o: ['v3', 'v2c', 'v1', 'v2'], a: 0, why: 'v3 authPriv.' },
    { q: 'What identifies a specific value such as interface input octets in SNMP?', o: ['OID', 'MIB', 'Community string', 'Trap'], a: 0, why: 'Object identifier.' },
    { q: 'An administrator wants to know which applications consumed WAN bandwidth over the last month without storing packet contents. What should be used?', o: ['NetFlow / IPFIX', 'Full packet capture', 'SNMP traps', 'Port security'], a: 0, why: 'Flow data.' },
    { q: 'How does a network analyzer receive traffic from a switch without being inline?', o: ['Port mirroring', 'Trunking', 'Link aggregation', 'PoE'], a: 0, why: 'SPAN.' },
    { q: 'Which syslog severity is most severe?', o: ['0 Emergency', '7 Debug', '3 Error', '1 Alert'], a: 0, why: '0.' },
    { q: 'A device is set to log at level 4. Which messages are sent?', o: ['Levels 0 through 4', 'Only level 4', 'Levels 4 through 7', 'All levels'], a: 0, why: 'The chosen level and everything more severe.' },
    { q: 'What does a SIEM add beyond a syslog server?', o: ['Correlation and alerting across sources', 'Packet capture', 'DHCP leases', 'SNMP polling'], a: 0, why: 'Correlation.' },
    { q: 'Traffic at 3 AM is 40% when it is normally 5%. What detects this?', o: ['Baseline-based anomaly alerting', 'A static 80% threshold', 'A cable map', 'An SLA'], a: 0, why: 'Deviation from baseline.' },
    { q: 'Which monitoring catches an unapproved change to a switch config?', o: ['Configuration monitoring', 'Availability monitoring', 'Flow analysis', 'Discovery'], a: 0, why: 'Compares against baseline config.' },
    { q: 'What is the default read-only community string that should always be changed?', o: ['public', 'private', 'admin', 'cisco'], a: 0, why: 'public = RO, private = RW.' },
    { q: 'Which is an example of API integration in monitoring?', o: ['The NMS opens a ticket automatically when a link fails', 'An engineer reads syslog by hand', 'A switch mirrors a port', 'A TAP copies traffic'], a: 0, why: 'Systems talking through APIs.' },
  ],
};
