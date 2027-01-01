// Lesson 4.4: alerting and monitoring. The rule that the reader tunes is in fig-4-4.js.
const C = { flow: '#3451d1', snmp: '#0e9f8e', log: '#d4890b', cap: '#8e4ec6', bad: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Birchline collects every log. Each day, 600 alerts arrive, and Priya reads the first 50. On December 8, the alert about the stolen account was number 417. What was the use of all these logs?',
    idea: 'Collecting is not watching. Monitoring works only if the <b>right</b> signal reaches a person who can still act. So half of the work is to remove noise.',
    points: ['<b>Collect</b> from everywhere, in one place', '<b>Compare</b> with what is normal', '<b>Alert</b> only when somebody has to act'],
    know: ['Say what you watch on systems, applications, and infrastructure', 'Tune an alert without going blind', 'Choose between SIEM, packet analyzer, orchestration, and other tools', 'Tell NetFlow, SNMP, syslog, and SCAP apart', 'Explain port mirroring and its limits'],
  },
  askBase: {
    q: 'A server uses <b>80%</b> of its processor at 3 in the morning. Is this an alarm?',
    o: [
      ['Yes, because 80% is always too much', false, 'For a server that works hard at night, 80% is fine. What do you have to know about this one?'],
      ['No, because processors can reach 100%', false, 'They can, and it may still be a sign. A program that mines digital money also uses the processor. What do you compare with?'],
      ['Only if it differs from what this server normally does then', true, 'During the nightly backup, it is normal. On a quiet web server, it is odd. Without a <b>baseline</b>, no number means anything.'],
      ['Only if a user complains', false, 'At 3 in the morning, nobody will. How could the system itself notice that something is different?'],
    ],
  },
  four: {
    title: 'What kind of result is it?', buckets: ['True positive', 'False positive', 'False negative', 'True negative'], items: [
      ['An alert, and there was an attack', 'True positive', 'This is what the rule is for.'],
      ['An alert, but it was your own scanner', 'False positive', 'It costs time and attention.'],
      ['An attack, and no alert', 'False negative', 'The dangerous one, because nobody knows.'],
      ['Normal work, and no alert', 'True negative', 'Quiet, and rightly so.'],
      ['An alert, because Dana typed the password wrong', 'False positive', 'The limit is too low.'],
      ['Data left for a month, and the rule was turned off', 'False negative', 'Too much silence makes you blind.'],
    ],
  },
  disk: {
    title: 'The disk that rings every night', q: 'A rule warns when a disk is more than 80% full. It rings every night at 1:00, for one database server. This case is made up.', rows: [
      ['Every night at 1:00: 84%. At 3:00: 61% again.', 'It happens at the same time each night and goes away. So something regular fills the disk for a while.', 'Look at what runs at 1:00: the database writes its <b>backup</b> there.'],
      ['The alert has rung 90 times. Nobody opens it any more.', 'This is dangerous. When the disk really fills up, that alert will look the same.', 'Change the rule, and do not get used to it.'],
      ['Three ideas: turn the rule off, limit 95% for all servers, or limit 90% for this one.', 'Off is blind. 95% everywhere is too late for the small disks. The problem is <b>one</b> server.', 'Set 90% for this server only, and write down why.']
    ],
    end: 'find out why it rings, and then make the smallest change that removes the noise and keeps the warning.',
  },
  tune: { title: 'Tune the alert for failed sign-ins', end: 'The bar shows the number of failures, and the line shows your limit. On a real day, you learn the truth only after an investigation.' },
  askMute: {
    q: 'The rule for failed sign-ins raises 40 false alarms a day. A colleague wants to <b>turn it off</b>. What is wrong with this?',
    o: [
      ['Nothing, 40 false alarms are too many', false, 'They are too many. But what happens on the day with a real attack?'],
      ['The rule would then miss real attacks too, and nobody would notice', true, 'False positives are visible. False negatives are not. So change the limit, the counting, or one exception, and keep the rule.'],
      ['Rules may only be changed once a year', false, 'Tuning is regular work. The question is how far it goes. What does "off" do to real attacks?'],
      ['The SIEM would delete the logs', false, 'The logs stay. But who looks at them if nothing rings?'],
    ],
  },
  tools: {
    title: 'Which tool fits?', items: [
      { q: 'You want one alert when sign-in failures, a VPN login, and a large upload belong together.', o: ['Packet analyzer', 'SIEM', 'Antivirus', 'Benchmark'], a: 1, why: 'A SIEM has the logs of all three in one place, and it can connect them.' },
      { q: 'After an alert, a ticket must open and the laptop must be isolated, without a person.', o: ['Vulnerability scanner', 'Dashboard', 'Orchestration', 'Archive'], a: 2, why: 'Orchestration runs a fixed list of steps over several tools.' },
      { q: 'You must see the exact bytes that a printer sends.', o: ['Packet analyzer', 'NetFlow', 'SNMP', 'DLP'], a: 0, why: 'Only a packet analyzer records the content. Flow records count it.' },
      { q: 'You want to know whether 40 servers follow the recommended secure settings.', o: ['Antivirus', 'SIEM', 'Packet analyzer', 'Scan against a benchmark'], a: 3, why: 'A benchmark is the published list of secure settings. A scanner compares each server with it.' },
      { q: 'You may not install anything on a switch, but want its values.', o: ['Agent', 'Agentless monitoring', 'Antivirus', 'EDR'], a: 1, why: 'The monitoring system asks the switch over the network, for example with SNMP.' },
    ],
  },
  flow: {
    title: 'Five ways in which a switch talks',
    intro: 'One switch, four listeners. Watch who starts. Some messages get a reply, and others are sent without one.',
    vb: [700, 330],
    nodes: [
      { id: 'sw', x: 130, y: 165, label: 'Core switch', sub: '10.20.1.2' },
      { id: 'nms', x: 560, y: 40, label: 'NMS', sub: 'health' }, { id: 'siem', x: 560, y: 125, label: 'SIEM', sub: 'logs' }, { id: 'col', x: 560, y: 210, label: 'Flow collector', sub: 'NetFlow' }, { id: 'ids', x: 560, y: 295, label: 'IDS', sub: 'copy of traffic' },
    ],
    edges: [['sw', 'nms'], ['sw', 'siem'], ['sw', 'col'], ['sw', 'ids']],
    mobile: { vb: [330, 400], pos: { sw: [165, 200], nms: [75, 45], siem: [255, 45], col: [75, 355], ids: [255, 355] } },
    steps: [
      { ph: 'SNMP', color: C.snmp, path: ['nms', 'sw'], l: 'Load of port 1?', t: 'The management system asks every few minutes, on <b>UDP 161</b>. This is called polling.' },
      { ph: 'SNMP', color: C.snmp, path: ['sw', 'nms'], l: '95%', t: 'The switch answers with the value.' },
      { ph: 'SNMP', color: C.snmp, path: ['sw', 'nms'], l: 'Trap: port down', t: 'A <b>trap</b> comes without a question, on <b>UDP 162</b>. Nobody confirms it, so it can get lost. An <b>inform</b> is confirmed.' },
      { ph: 'syslog', color: C.log, path: ['sw', 'siem'], l: 'Log line', t: 'The switch sends each event as text. Over UDP 514, nothing comes back. With TCP or TLS, the receipt is confirmed.' },
      { ph: 'NetFlow', color: C.flow, path: ['sw', 'col'], l: 'Who with whom', t: 'A summary of each conversation: addresses, ports, bytes. The collector only listens.' },
      { ph: 'Port mirroring', color: C.cap, path: ['sw', 'ids'], l: 'Copy of all', t: 'The switch copies the packets of a port to the IDS. The copy ends here, so the IDS can warn, but <b>not block</b>.' },
    ],
  },
  askFlow: {
    q: 'NetFlow shows <b>2.9 GB</b> from a sales laptop to an unknown address at 2 in the morning. What do you know now, and what not?',
    o: [
      ['Which files were stolen', false, 'A flow record is like a phone bill. Does the bill tell you what was said?'],
      ['Nothing, because NetFlow only counts packets', false, 'It also knows both addresses, the time, and the port. Is this pattern normal for a sales laptop?'],
      ['That the connection was encrypted', false, 'The record does not say so. Which fields does it have?'],
      ['That much data left, when, and where to, but not what it was', true, 'It is enough to act: isolate the laptop. For the content, you need a packet capture or the logs of the laptop.'],
    ],
  },
  sortP: {
    title: 'NetFlow, SNMP, syslog, or SCAP?', buckets: ['NetFlow', 'SNMP', 'syslog', 'SCAP'], items: [
      ['Which two computers exchanged the most data?', 'NetFlow', 'It counts the bytes of each conversation.'],
      ['How warm is the switch?', 'SNMP', 'It reads values from devices.'],
      ['The router reports a failed sign-in as text', 'syslog', 'Events travel as log messages.'],
      ['Do 40 servers follow the same checklist?', 'SCAP', 'It makes checks comparable between tools.'],
      ['A trap: the power supply has failed', 'SNMP', 'Traps belong to SNMP.'],
      ['A message with severity 2', 'syslog', 'The scale from 0 to 7 belongs to syslog.'],
    ],
  },
  example: {
    title: 'The slow internet connection', q: 'On Tuesday, everybody complains that the internet is slow. Each tool knows one part. This case is made up.', rows: [
      ['The dashboard shows an <b>SNMP</b> value: the internet port is 96% full.', 'So it is real, and it is the line, not the PCs. But a full line does not say who fills it.', 'Look at the flows of this port.'],
      ['<b>NetFlow</b>: one PC in marketing has sent 48 GB to one address since 7:00.', 'Could it be a backup? The baseline says that this PC sends 1 GB a day.', 'Ask what runs on this PC.'],
      ['The <b>SIEM</b> has a line from this PC: a new program was installed at 6:58.', 'The time fits. Two sources tell the same story.', 'Isolate the PC, and tell the security team.'],
      ['A <b>packet capture</b> shows encrypted data to a file sharing service.', 'The content stays hidden, but the destination and the rhythm are clear.', 'Save the capture as evidence.'],
    ],
    end: 'SNMP says that something is wrong, NetFlow says who, logs say what happened, and a capture shows the details.',
  },
  sev: {
    title: 'What is worth a call at night?', items: [
      { q: 'A device sends syslog severity 0.', o: ['Ignore it, 0 is the lowest', 'Read it next week', 'Act at once, 0 is the worst', 'Raise it to 7'], a: 2, why: '0 is Emergency: the system is unusable. Lower numbers are worse.' },
      { q: 'A switch has logging level 4. Which messages does it send?', o: ['0 to 4', 'Only 4', '4 to 7', 'All of them'], a: 0, why: 'A level includes everything that is at least as serious, so Emergency to Warning.' },
      { q: 'A test server floods the SIEM with severity 7.', o: ['An emergency', 'Debug messages: turn them down', 'Critical errors', 'An attack for sure'], a: 1, why: '7 is Debug: details for developers. They fill the storage and hide the rest.' },
    ],
  },
  askSpan: {
    q: 'Marcus connects an <b>IPS</b> to a mirror port, so that it blocks attacks. Attacks still get through. Why?',
    o: [
      ['The IPS is too slow for the port', false, 'Speed can be a problem, but not the main one. Where does the original packet go?'],
      ['Mirror ports carry only encrypted traffic', false, 'They carry whatever crosses the port. What does the IPS get: the packet, or a copy?'],
      ['It gets only a copy, and the original has long passed', true, 'A mirror port is right for an <b>IDS</b>, which only watches. An IPS has to stand <b>in</b> the path of the traffic.'],
      ['The switch blocks the IPS', false, 'The IPS sees the traffic, but can\'t stop it. What would have to change about its position?'],
    ],
  },
  recall: { id: '44', items: [
    ['Why is a false negative more dangerous than a false positive?', 'A false positive costs time, but you see it. A false negative is an attack that nobody notices.'],
    ['How do you reduce false alarms without going blind?', ['Small steps, never "off":', 'Move the limit', 'Count something else', 'One exception for one known source, written down']],
    ['Why do logs go to a central place at once?', ['Two reasons:', 'Events from several systems can be <b>connected</b>', 'An attacker can\'t delete the copy']],
    ['When do you use NetFlow, and when a packet capture?', 'NetFlow for the overview: who, when, how much. A capture for the content of a single case, because it is large and private.'],
    ['Why is SNMPv3 not always safe?', 'Only the level authPriv has a sign-in <b>and</b> encryption. The other two levels leave the data readable.'],
  ] },
};

export default {
  id: '4-4', minutes: 45,
  summary: 'Choose what to watch and with which tool, and tune an alert rule until it finds attacks and leaves people in peace.',
  data,
  widgets: { tuner: (el, d) => import('./fig-4-4.js').then(m => m.tuner(el, d)) },
  sections: [
    { id: 'what', title: 'What you watch', covers: [0], html: `
<p class="lede">Computing resources are watched on three levels. Trouble on one level often shows first on another.</p>
${T(['Level', 'You watch', 'A signal', 'It may mean'], [
  ['<b>Systems</b>', 'One computer: processor, memory, disk, services, sign-ins', 'Processor at 100% every night', 'A hidden program that mines digital money'],
  ['<b>Application</b>', 'Errors, response time, sign-ins, orders', 'Many answers with code 500', 'A bad update, or somebody who tries attacks'],
  ['<b>Infrastructure</b>', 'Network, storage, virtual servers, cloud, power', 'The internet line is full at night', 'A backup, or data that is being stolen'],
])}
<div data-w="ask" data-d="askBase"></div>
<div class="callout note"><b>Baseline</b> A record of what is normal: for this system, at this time, on this day of the week. Update it when the business changes.</div>` },
    { id: 'do', title: 'What you do with it: the activities', covers: [1], html: `
<p class="lede">Six activities turn raw lines into a decision.</p>
${T(['Activity', 'What happens', 'Why'], [
  ['<b>Log aggregation</b>', 'Logs from all systems come to one place, in one format and on one clock', 'Events can be connected, and an attacker can\'t erase the copy'],
  ['<b>Alerting</b>', 'A rule matches, and somebody is told', 'Someone has to act <b>now</b>'],
  ['<b>Scanning</b>', 'Regular checks for weaknesses and wrong settings', 'Finds holes before others do'],
  ['<b>Reporting</b>', 'A summary at fixed times', 'Shows direction. Nobody has to act at once'],
  ['<b>Archiving</b>', 'Old logs go to cheap storage, protected against changes', 'Laws, and attacks that are found months later'],
  ['<b>Alert tuning</b>', 'Rules are changed so that fewer false alarms come', 'People stop reading when too much rings'],
])}
<ul><li><b>Example for archiving:</b> the rules for card payments (PCI DSS) ask for 12 months of logs, with the last 3 months ready to search.</li>
<li><b>An archive is no backup.</b> A backup restores a system. An archive keeps the past as it was.</li>
<li><b>A good alert</b> says what, where, how bad, and what to do first.</li></ul>
<div data-w="sorter" data-d="four"></div>` },
    { id: 'tune', title: 'Tune an alert', covers: [1], html: `
<p class="lede">Too many alarms lead to <b>alert fatigue</b>: people stop looking. Too few make you blind. Find the place between.</p>
<div data-w="worked" data-d="disk"></div>
<h3>Three ways to tune</h3>
<ul><li><b>Move the limit:</b> ring at 8 failures, not at 3.</li>
<li><b>Count something else:</b> for each address, not for each account.</li>
<li><b>Make an exception:</b> as small as possible, written down, and checked again later.</li></ul>
<div data-w="tuner" data-d="tune"></div>
<div data-w="ask" data-d="askMute"></div>` },
    { id: 'tools', title: 'The tools', covers: [2], html: `
<p class="lede">Each tool sees something different. Learn what it is good at, and what it can't see.</p>
${T(['Tool', 'What it does', 'Remember'], [
  ['<b>SIEM</b>', 'Collects logs, connects them, raises alerts, keeps them', 'It <b>finds</b>. Example: 10 failures, then a success, in 5 minutes'],
  ['<b>Orchestration</b> (SOAR)', 'Runs a playbook over several tools', 'It <b>acts</b>: look up the address, open a ticket, isolate the PC'],
  ['<b>Packet analyzer</b>', 'Records whole packets, such as Wireshark or tcpdump', 'Most detail, much storage. Encrypted content stays hidden'],
  ['<b>Vulnerability scanner</b>', 'Compares systems with known weaknesses', 'Shows what is open, not what was attacked'],
  ['<b>Benchmark</b>', 'A published list of secure settings, such as CIS or STIG', 'Not a test of speed'],
  ['<b>Antivirus</b>', 'Recognizes bad files on a computer', 'Sends its alerts to the SIEM'],
  ['<b>DLP</b>', 'Notices private data that leaves', 'Sends its alerts to the SIEM too'],
])}
<h3>Agent or agentless?</h3>
${T(['', 'Agent', 'Agentless'], [
  ['<b>How</b>', 'A small program on each computer', 'The monitoring system asks over the network'],
  ['<b>Sees</b>', 'Much, also away from the office', 'Less, and only while the device is reachable'],
  ['<b>Work</b>', 'Install and update it everywhere', 'Quick to start, but it needs an account on each device'],
  ['<b>Fits</b>', 'Laptops, servers', 'Switches, printers, devices where nothing may be installed'],
])}
<div data-w="pick" data-d="tools"></div>
<h3>Record packets on the command line</h3>
<pre class="code">$ tcpdump -i eth0 -nn -w case.pcap host 203.0.113.44</pre>
<p>This saves all traffic of one address, and Wireshark can open it. Ask first, because a capture can contain private content. Practice in the <a href="#packets">packet lab</a>.</p>` },
    { id: 'proto', title: 'The protocols', covers: [3], html: `
<p class="lede">Four names that sound alike in a question. Each one carries a different kind of information.</p>
${T(['Name', 'Carries', 'Think of', 'Port'], [
  ['<b>NetFlow</b>, IPFIX', 'Who talked to whom, when, how much', 'A phone bill', 'Often UDP 2055. IPFIX: 4739'],
  ['<b>SNMP</b>', 'Values and states of devices', 'The dashboard of a car', 'UDP 161 and 162'],
  ['<b>syslog</b>', 'Events as lines of text', 'A diary', 'UDP 514, with TLS TCP 6514'],
  ['<b>SCAP</b>', 'Security checks and their results', 'One checklist for all inspectors', 'None. It is a set of formats'],
])}
<div data-w="pflow" data-d="flow"></div>
<h3>NetFlow and IPFIX</h3>
<pre class="code">2026-12-14 02:14:09  duration=1834s  TCP
  10.20.5.22:50122 -> 203.0.113.80:443  packets=2.1M  bytes=2.9GB</pre>
<p>NetFlow comes from Cisco. IPFIX is the open standard that was made from it.</p>
<div data-w="ask" data-d="askFlow"></div>
<h3>SNMP: only version 3 is safe</h3>
${T(['Version', 'Sign-in', 'Encryption'], [
  ['<b>v1, v2c</b>', 'A "community string", readable on the network. Often still <code>public</code>', 'No'],
  ['<b>v3 noAuthNoPriv</b>', 'Only a user name', 'No'],
  ['<b>v3 authNoPriv</b>', 'Password, checked with a hash', 'No'],
  ['<b>v3 authPriv</b>', 'Password, checked with a hash', '<b>Yes</b>. Choose SHA and AES'],
])}
<h3>syslog: lower is worse</h3>
${T(['Number', 'Name', 'Example'], [
  ['<b>0</b>', 'Emergency', 'The system is unusable'], ['<b>1</b>', 'Alert', 'Act immediately'], ['<b>2</b>', 'Critical', 'A main part has failed'], ['<b>3</b>', 'Error', 'A service does not start'],
  ['<b>4</b>', 'Warning', 'The disk is 90% full'], ['<b>5</b>', 'Notice', 'Normal, but worth knowing'], ['<b>6</b>', 'Informational', 'A user signed in'], ['<b>7</b>', 'Debug', 'Details for developers'],
])}
<p>A real line begins with a number in brackets. This example is from the standard, RFC 5424:</p>
<pre class="code">&lt;34&gt;1 2003-10-11T22:14:15.003Z mymachine.example.com su - ID47 -
  'su root' failed for lonvick on /dev/pts/8</pre>
<ul><li><b>34 = 4 x 8 + 2.</b> The 4 is the <b>facility</b>, the kind of source: here sign-in security. The 2 is the severity: Critical.</li>
<li><b>Plain syslog over UDP</b> can lose lines, and everybody on the way can read them. Use TLS.</li></ul>
<div data-w="pick" data-d="sev"></div>
<h3>SCAP: one language for checks</h3>
<p>With SCAP, different tools can run the same check and compare the results. It joins several standards:</p>
${T(['Part', 'Job', 'Example'], [
  ['<b>XCCDF</b>', 'The checklist', '"Passwords have 15 or more characters"'],
  ['<b>OVAL</b>', 'The technical test', 'Reads this setting on the computer'],
  ['<b>CVE</b>, <b>CCE</b>, <b>CPE</b>', 'Fixed names', 'For weaknesses, settings, and products'],
  ['<b>CVSS</b>', 'The score', 'How bad a weakness is'],
])}
<div data-w="sorter" data-d="sortP" data-noacr></div>` },
    { id: 'see', title: 'Alerts, mirrors, dashboards, and management systems', covers: [4], html: `
<p class="lede">The last step brings the information to the right eyes, or to the right sensor.</p>
${T(['', 'What it is', 'What it is not'], [
  ['<b>Automated alert</b>', 'A message without a person watching: email, chat, phone, ticket', 'A guarantee that somebody acts. In a full mailbox, nobody sees it'],
  ['<b>Port mirroring</b> (SPAN)', 'The switch copies the traffic of a port or VLAN to another port, for an IDS or analyzer', 'A way to block. It is only a copy, and may lose packets under load'],
  ['<b>Dashboard</b>', 'The state at a glance, made for one role', 'A reaction. It shows, and does nothing'],
  ['<b>Network management system (NMS)</b>', 'Asks devices for their health, draws maps, saves settings', 'A SIEM. The NMS looks at health first, the SIEM at security'],
])}
<p>On a Cisco switch, two lines are enough to mirror a port:</p>
<pre class="code">monitor session 1 source interface Gi1/0/1 both
monitor session 1 destination interface Gi1/0/24</pre>
<div data-w="ask" data-d="askSpan"></div>
<h3>All of them together</h3>
<div data-w="worked" data-d="example"></div>
<div class="callout tip"><b>Match the channel to the danger</b> A call at night for severity 0 and 1. A ticket for warnings. A weekly report for the rest.</div>` },
  ],
  traps: [
    'Syslog 0 is the worst, 7 is only debug information.',
    'NetFlow shows who, when, and how much. It never shows the content.',
    'SNMP version 3 is encrypted only at the level authPriv.',
    'SNMP polls on UDP 161 and receives traps on UDP 162.',
    'A SIEM finds and connects. Orchestration (SOAR) acts.',
    'A mirror port feeds an IDS. An IPS must stand in the path.',
    'A benchmark in security is a list of secure settings, not a speed test.',
    'Tuning means a better rule, not a rule that is off.',
  ],
  cards: [
    ['Which three levels of computing resources do you monitor?', 'Systems, applications, and infrastructure.'],
    ['What is a baseline?', 'A record of what is normal, so that you can see what is not.'],
    ['What is log aggregation?', 'Bringing logs from all systems to one place, in one format and on one clock.'],
    ['What is the difference between an alert and a report?', 'An alert needs action now. A report informs at fixed times.'],
    ['What is alert fatigue?', 'People stop reading alerts because too many of them are false.'],
    ['What is a false negative?', 'A real attack without an alert.'],
    ['Name three ways to tune an alert.', 'Change the limit, count something else, or add one small exception.'],
    ['What does a SIEM do?', 'It collects logs, connects events, raises alerts, and keeps the logs.'],
    ['What does orchestration (SOAR) do?', 'It runs a playbook over several tools, such as opening a ticket and isolating a host.'],
    ['What is a packet analyzer?', 'A tool that records whole packets, such as Wireshark or tcpdump.'],
    ['When is agentless monitoring the better choice?', 'When nothing may be installed on the device, such as a switch or printer.'],
    ['What does NetFlow record?', 'Addresses, ports, protocol, time, and bytes of each conversation. No content.'],
    ['What is IPFIX?', 'The open standard that was made from NetFlow version 9.'],
    ['Which ports does SNMP use?', 'UDP 161 for questions, UDP 162 for traps.'],
    ['What is an SNMP trap?', 'A message that a device sends by itself, without being asked.'],
    ['Which SNMPv3 level encrypts?', 'authPriv. authNoPriv only checks who sends.'],
    ['Name the syslog severities from 0 to 7.', 'Emergency, Alert, Critical, Error, Warning, Notice, Informational, Debug.'],
    ['Which port does syslog use?', 'UDP 514. With TLS, TCP 6514.'],
    ['What is SCAP?', 'A set of standards, so that different tools run the same security checks and compare results.'],
    ['What is the checklist part of SCAP called, and what is the test part called?', 'XCCDF is the checklist, OVAL is the technical test.'],
    ['What is port mirroring?', 'A switch copies the traffic of a port to another port, for an IDS or a packet analyzer.'],
    ['What is the difference between an NMS and a SIEM?', 'An NMS watches the health of network devices. A SIEM looks for security events in logs.'],
  ],
  quiz: [
    { q: 'An administrator must know which internal computer sent the most data to the internet last night. The content does not matter. Which source is best?', o: ['SNMP traps', 'NetFlow records', 'SCAP results', 'A dashboard for disk space'], a: 1, why: 'Flow records count the bytes of each conversation. SNMP knows how full a port is, but not who fills it.' },
    { q: 'A SIEM receives these four messages. Which one needs attention first?', x: '<A> severity=6 user signed in\n<B> severity=4 disk 90% full\n<C> severity=1 database corrupted\n<D> severity=7 cache size 512', o: ['Message A', 'Message B', 'Message C', 'Message D'], a: 2, why: 'In syslog, lower is worse. 1 means Alert: act immediately. 7 is only debug information.' },
    { q: 'A company still uses SNMPv2c. An auditor demands a sign-in and encryption for all monitoring traffic. Which setting meets this?', o: ['SNMPv3 with authPriv', 'SNMPv3 with authNoPriv', 'SNMPv2c with a long community string', 'SNMPv3 with noAuthNoPriv'], a: 0, why: 'Only authPriv has both. authNoPriv checks the sender, but leaves the data readable. A community string always travels in clear text.' },
    { q: 'A rule raises 200 alerts a day. Nearly all come from the company\'s own vulnerability scanner. What is the best change?', o: ['Turn the rule off', 'Send the alerts to a different mailbox', 'Raise the limit until nothing rings', 'Exclude the scanner\'s address from this rule'], a: 3, why: 'A small exception removes the noise and keeps the rule for everything else. A higher limit would hide real attacks as well.' },
    { q: 'Security wants an IDS to see all traffic of the server network, without changing the path of the traffic. What should be set up on the switch?', o: ['Port mirroring', 'An SNMP trap', 'A syslog server', 'A second default gateway'], a: 0, why: 'A mirror port sends a copy to the IDS. SNMP and syslog send only values and events, not the traffic itself.' },
    { q: 'After certain alerts, the same five steps are done by hand each time: look up the address, open a ticket, isolate the host. Which of the following saves the most time?', o: ['A packet analyzer', 'Orchestration with a playbook', 'A longer and safer log archive', 'A new dashboard'], a: 1, why: 'Orchestration runs fixed steps over several tools. A dashboard only shows, and somebody must still act.' },
    { q: 'The rule below did not notice an attack in which one password was tried on 80 accounts. What change would find it?', x: 'IF failed_signins >= 5\n   PER account\n   WITHIN 10 minutes\nTHEN alert', o: ['Raise the number to 10', 'Shorten the time to 1 minute', 'Count per source address', 'Count only successful sign-ins'], a: 2, why: 'Each account had one failure, so a limit per account never rings. From one address, there were 80.' },
    { q: 'Two teams check servers with different tools and cannot compare their results. Which of the following solves this best?', o: ['NetFlow', 'SNMP', 'syslog', 'SCAP'], a: 3, why: 'SCAP gives checklists, tests, and results a common format. The other three carry traffic data, device values, and events.' },
    { q: 'A server had a processor load of 85% at 2:00. The team does not know whether this is a problem. What is missing?', o: ['A baseline of normal load', 'A packet capture', 'A higher severity', 'An SNMP community string for it'], a: 0, why: 'Without a picture of what is normal at 2:00, the number means nothing. A capture shows network traffic, not processor load.' },
    { q: 'An attacker deletes the logs on a server after the break-in. What would have protected the evidence best?', o: ['A larger disk in the server', 'Log aggregation on another system', 'A weekly report', 'Debug logging'], a: 1, why: 'The central copy is out of the reach of the attacker. More detail on the same server would be deleted too.' },
    { q: 'A technician wants to read the exact content of an unencrypted conversation between two devices. Which tool is needed?', o: ['A flow collector', 'A vulnerability scanner', 'A packet analyzer', 'A network management system'], a: 2, why: 'Only a packet analyzer records the content. A flow collector knows the addresses and the amount.' },
    { q: 'Which two activities make sure that logs are still useful a year after an attack?', o: ['Archiving with protection against changes', 'Lower limits for alerts', 'One clock for all systems', 'More dashboards', 'Deleting logs after 30 days'], a: [0, 2], why: 'The logs must still exist unchanged, and their times must fit together. Limits and dashboards help only on the day itself.' },
    { q: 'A company wants to monitor printers and switches. No software can be installed on them. Which method fits?', o: ['EDR agents', 'Antivirus software', 'Host-based DLP rules', 'Agentless monitoring'], a: 3, why: 'Agentless monitoring asks the devices over the network, for example with SNMP. The other three need software on the device.' },
    { q: 'A new analyst wants every failed sign-in to call the team at night. What is the most likely result?', o: ['The team overlooks the real alerts', 'Attackers give up after a few tries', 'The SIEM blocks all users', 'The logs become shorter'], a: 0, why: 'This is alert fatigue. Failed sign-ins happen all day, so a call should come only for a pattern that needs action.' },
  ],
};
