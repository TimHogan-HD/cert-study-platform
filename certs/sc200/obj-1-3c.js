// Lesson 1.3c: Syslog and Common Event Format messages through a Linux log forwarder.
const C = { src: '#5b6475', net: '#d4890b', fwd: '#3451d1', rule: '#8e4ec6', tab: '#0e9f8e' };

const data = {
  start: {
    problem: 'The firewall logs of Contoso are missing in Sentinel. The network team says that the firewall sends them. The cloud team says that the connector is fine. Between the two stand a Linux machine, two programs, and a rule that nobody has looked at for a year. Where do you begin?',
    idea: 'Think of a lost parcel. You do not search the whole country. You ask <b>where it was last scanned</b>, because the fault lies just after that point. A log message also travels from station to station, and at each one you can look. So learn the stations in order.',
    know: ['Explain why a firewall needs a log forwarder and a Linux server does not', 'Choose between Syslog and Common Event Format, and say what you gain', 'Set the machine, the facility, and the level so that the right messages are kept', 'Find the broken step with a few checks, and leave the healthy parts alone', 'Prevent messages from being stored twice'],
  },
  askSame: {
    q: 'You have a query that finds connections to <code>203.0.113.80</code> in <code>CommonSecurityLog</code>. Contoso buys a second firewall from <b>another maker</b>, which also speaks Common Event Format. Must you write a new query for it?',
    o: [
      ['Yes, because each maker has its own table', false, 'The table follows the format, not the maker. Both speak the same format. Where does each of them put the destination address?'],
      ['No, the address is in the same column', true, 'Both write <code>dst=</code>, and that always fills <code>DestinationIP</code>. The format fixes these names in advance, so you do not have to cut up text for every product.'],
      ['Yes, because the text of the messages differs', false, 'In plain syslog that would be true, and you would cut the address out in another way for each maker. What does this format do about it?'],
      ['No, because Sentinel translates every message', false, 'Sentinel does not guess what a free text means. The work was done earlier. By whom?'],
    ],
  },
  askLevel: {
    q: 'The firewall logs cost too much. The firewall sends allowed traffic as <b>notice</b> and blocked traffic as <b>warning</b>. A colleague sets the minimum level to <code>LOG_ERR</code>. What is left in the table?',
    o: [
      ['The blocked traffic, because it matters more', false, 'The rule does not know what matters to you. It only compares levels. Where does warning stand in the list, above or below error?'],
      ['All of it, with the important rows first', false, 'A minimum level does not sort. It lets messages through or drops them. Compare notice and warning with the new minimum.'],
      ['Only the allowed traffic', false, 'That would mean that the rule drops the more severe ones. Read the list from the top: which side of the minimum is kept?'],
      ['Neither of the two', true, 'Both are less severe than error, so both are dropped, and you see no error message about it. The firewall seems silent. Before you raise a level, look up which level your device gives to the messages you need.'],
    ],
  },
  example: {
    title: 'The wireless controller goes silent', q: 'This case is made up. LOG-01 receives from office switches (plain syslog) and from a <b>wireless controller</b> (Common Event Format). Since an update yesterday, the controller is missing in the table. The switches are fine.',
    rows: [
      ['The switches still report, through the same LOG-01.', 'My reflex is to restart the agent. However, the switches use the same daemon and the same agent. If those were broken, the switches would be silent too.', 'Leave the shared parts alone. The fault is in something that only the controller uses.'],
      ['On port 514, messages of the controller arrive.', 'That is one look in the middle, and it clears everything before it: the controller sends, the address is right, and the network works.', 'Look only at what comes after, and there at the rule.'],
      ['The messages now begin with <code>&lt;149&gt;</code>. The rule for Common Event Format collects <b>local4</b>.', 'This number stands for facility and level together. 149 means local2, notice. The update changed the facility, and nobody told the rule.', 'Add local2 to the rule for <b>Common Event Format</b>. In the Syslog rule, the messages would land in the wrong table.'],
      ['New rows arrive in <code>CommonSecurityLog</code>.', 'Repaired is not yet the same as right. A second rule may collect local2 as well.', 'Search <code>Syslog</code> for the same messages. There are none, so nothing is paid for twice.'],
    ],
    end: 'ask what still works, look once in the middle, and search only the half that is left.',
  },
  askHalf: {
    q: 'The table is empty, and you know nothing else. Why is <b>port 514 on the forwarder</b> a better first look than the settings of the firewall?',
    o: [
      ['It is where faults happen most often', false, 'The lesson gives no numbers about that, and you do not need any. Think about what you know after the look, whatever it shows.'],
      ['The firewall settings can only be read by its maker', false, 'You can read them, and sometimes you must. But suppose they look right. How much of the path have you cleared?'],
      ['One look tells you in which half the fault is', true, 'If messages arrive there, everything before it is fine. If not, the first fault is before it. The settings of the firewall show only what it <b>wants</b> to do, not whether a message arrives.'],
      ['Messages wait there until the agent takes them', false, 'The port is a door, not a store. Watching it shows what passes at this moment. What does that tell you about the stations before and after?'],
    ],
  },
  askTime: {
    q: 'It is 09:00 in Coordinated Universal Time. The newest message of a switch in New York shows the <code>EventTime</code> 04:00. It arrived a minute ago. What is wrong?',
    o: [
      ['The switch sends its messages five hours late', false, 'It arrived a minute ago, so it was fast. Who wrote 04:00 into the message, and what did their clock show?'],
      ['Nothing, the switch wrote down its local time', true, 'In New York it is 04:00 at that moment. The message does not say in which time zone, so the value looks old. For rules and for comparing sources, use <code>TimeGenerated</code>, which is always in Coordinated Universal Time.'],
      ['The forwarder keeps messages for five hours', false, 'A forwarder passes messages on at once. Five full hours is a strange delay, but a common difference between two places. Which places?'],
    ],
  },
  recall: { id: '13c', items: [
    ['What do you gain when a device speaks Common Event Format?', 'The values already have names, and they land in ready columns. One query works for all makers. In plain syslog you cut each value out of a text.'],
    ['All sources stopped at the same minute. What does that tell you before you look anywhere?', 'The fault is in a part that all of them share: the daemon, the agent, or the disk of the forwarder. Checking each device would be wasted time.'],
    ['Messages are on port 514, but not on port 28330. What do you check, and what do you leave alone?', 'Leave the device and the network alone, because the message arrived. The syslog daemon should hand it on, so check whether it listens, and run the installer script.'],
    ['Why is a message stored twice, and how do you stop it without losing logs?', 'Two rules collect the same facility, and each rule has its own table. Take the facility out of the one rule that should not have it, and keep the rest of that rule.'],
  ] },
  chain: {
    title: 'From a firewall to a table', rows: [
      ['Device', 'The firewall writes a message', 'It sends each message to the address of LOG-01, on <b>port 514</b> (TCP or UDP). It cannot run Microsoft\'s agent itself.', C.src],
      ['Daemon', 'A program on LOG-01 receives it', 'Linux has a built-in log program, called the syslog daemon. It is <code>rsyslog</code> or <code>syslog-ng</code>. It hands the message on inside the same machine, on <b>port 28330</b>. An <b>installer script</b> from the connector page prepares it to listen for other machines.', C.fwd],
      ['Agent', 'The Azure Monitor Agent takes over', 'It sends logs to your workspace. It needs to be told which ones. If LOG-01 is not a virtual machine in Azure, it needs <b>Azure Arc</b> first.', C.fwd],
      ['Rule', 'A data collection rule decides what to keep', 'It names the machine, the kinds of message, and how serious they must be. The rest is left behind.', C.rule],
      ['Table', 'The message becomes a row', 'In <code>CommonSecurityLog</code> or in <code>Syslog</code>. Allow up to 20 minutes the first time.', C.tab],
    ],
    end: 'LOG-01 is a <b>log forwarder</b>: a Linux machine that receives logs from devices that cannot run an agent. A Linux server that reports only its own logs needs no forwarder and no script.',
  },
  two: {
    title: 'Two connectors, one path', layout: 'chips',
    cmp: { cols: ['What a message looks like', 'Where it lands', 'How you search it', 'Typical source'], rows: [
      ['Free text, different for every program', 'Syslog', 'You cut the values out of SyslogMessage', 'Linux servers, switches'],
      ['Fixed layout with named values', 'CommonSecurityLog', 'Ready columns: SourceIP, DeviceAction', 'Firewalls, proxies, intrusion detection'],
    ] },
    items: [
      { k: 'Syslog via AMA', color: C.fwd, text: 'For plain messages. In the data collection rule the stream is called <code>Microsoft-Syslog</code>.' },
      { k: 'CEF via AMA', color: C.tab, text: 'For messages that start with <code>CEF:0</code>. The stream is called <code>Microsoft-CommonSecurityLog</code>. The full name of the connector is Common Event Format (CEF) via AMA.' },
    ],
  },
  which: {
    title: 'Which connector, and where does the agent go?', items: [
      { q: 'A firewall writes messages in the Common Event Format. It cannot run other software.', o: ['CEF via AMA, agent on a Linux forwarder', 'CEF via AMA, agent on the firewall itself', 'Syslog via AMA, agent on the firewall'], a: 0, why: 'The layout decides the connector. The agent goes on a machine that can run it.' },
      { q: 'Office switches send plain syslog messages. They have no room for an agent.', o: ['CEF via AMA, agent on a Linux forwarder', 'Syslog via AMA, agent on each of the switches', 'Syslog via AMA, agent on a Linux forwarder'], a: 2, why: 'Plain messages belong in the Syslog table. The forwarder does the work that the switch cannot do.' },
      { q: 'The forwarder stands in your own server room, not in Azure. What does it need first?', o: ['A second workspace for on-premises logs', 'The Azure Arc agent', 'A public address for port 28330'], a: 1, why: 'Azure Arc makes the machine visible to Azure, so that a data collection rule can name it. Port 28330 is used only inside the machine.' },
    ],
  },
  rule: {
    title: 'Create data collection rule', fields: [
      { k: 'conn', t: 'Connector', o: [['sys', 'Syslog via AMA'], ['cef', 'CEF via AMA']] },
      { k: 'res', t: 'Resources', help: 'Machines that run the agent', multi: true, o: [['fw', 'FW-EDGE-01 (firewall)'], ['log', 'LOG-01 (forwarder)'], ['web', 'WEB-01 (Linux server)']] },
      { k: 'fac', t: 'Collect: facilities', multi: true, o: [['auth', 'auth (sign-ins)'], ['cron', 'cron (timed jobs)'], ['l4', 'local4 (firewall)']] },
      { k: 'min', t: 'Minimum level', o: [['info', 'LOG_INFO'], ['notice', 'LOG_NOTICE'], ['warn', 'LOG_WARNING'], ['err', 'LOG_ERR']] },
      { k: 'script', t: 'Run the installer script?', help: 'On the machine in Resources', o: [['yes', 'Yes'], ['no', 'No']] },
    ],
    tasks: [
      { id: '13c-cef', t: 'The firewall', q: 'FW-EDGE-01 sends Common Event Format messages to LOG-01, with facility <b>local4</b>. Allowed traffic has the level <b>notice</b>, blocked traffic has <b>warning</b>. Collect both, and nothing less important.', want: { conn: 'cef', res: ['log'], fac: ['l4'], min: 'notice', script: 'yes' }, why: { conn: 'The messages are in Common Event Format. The other connector would put them in Syslog as one long text.', res: 'Choose the machine that runs the agent and receives the messages. That is the forwarder. The firewall cannot run the agent, and WEB-01 has no part in this.', fac: 'The firewall marks its messages with local4. Other facilities would bring in messages of the forwarder itself.', min: 'The rule keeps the chosen level and everything more severe. Notice is less severe than warning, and info is less severe than notice.', script: 'LOG-01 must accept messages from another machine. The script sets the daemon up for that.' }, note: 'Next, point the firewall at the address of LOG-01.' },
      { id: '13c-web', t: 'A Linux server', q: 'WEB-01 runs in Azure. Collect its own <b>sign-in</b> messages. A sign-in that worked has the level <b>info</b>, and you need those too.', want: { conn: 'sys', res: ['web'], fac: ['auth'], min: 'info', script: 'no' }, why: { conn: 'Linux sign-in messages are plain text, not Common Event Format.', res: 'WEB-01 can run the agent and collects its own messages. No forwarder is needed.', fac: 'Sign-ins use the facility auth. Collect only what you will use, because you pay for each gigabyte.', min: 'A higher minimum would drop the sign-ins that worked.', script: 'The script is for a forwarder, which listens for other machines. WEB-01 reads only its own messages.' }, note: 'Creating the rule also installs the agent on the machine you chose.' },
    ],
  },
  path: { title: 'Find the break' },
  ask: {
    title: 'Try it: read both tables', tasks: [
      { id: '13c-last', t: 'Still alive?', q: 'A silent source looks the same as a quiet one. <b>Show the time of the newest firewall message for each device</b>, in a column called <code>Last</code>.', s: 'CommonSecurityLog\n| summarize ', a: 'CommonSecurityLog\n| summarize Last = max(TimeGenerated) by DeviceName', hint: 'Inside summarize: <code>Last = max(TimeGenerated) by DeviceName</code>.', note: 'December 15, 08:51. The clock says 09:00, so FW-EDGE-01 is fine. An alert on a time that is too old tells you when a source goes silent.' },
      { id: '13c-cef2', t: 'Named columns', q: 'On Monday a laptop ran a harmful file that connected to <code>203.0.113.80</code>. <b>Count the firewall messages to that address for each source address and action.</b>', s: 'CommonSecurityLog\n| where ', a: 'CommonSecurityLog\n| where DestinationIP == "203.0.113.80"\n| summarize count() by SourceIP, DeviceAction', hint: 'The columns are <code>DestinationIP</code>, <code>SourceIP</code>, and <code>DeviceAction</code>.', note: '20 connections, all allowed, all from 10.20.2.154. Nothing had to be cut out of a text.' },
      { id: '13c-sys', t: 'Free text', q: 'Someone guessed passwords on web-01. The address is hidden in the text: <code>Failed password for root from 198.51.100.77 port 48433 ssh2</code>. <b>Finish the query, so that it counts the tries for each address.</b>', s: 'Syslog\n| where ProcessName == "sshd" and SyslogMessage has "Failed password"\n| parse SyslogMessage with * "from " Address " port" *\n| ', a: 'Syslog\n| where ProcessName == "sshd" and SyslogMessage has "Failed password"\n| parse SyslogMessage with * "from " Address " port" *\n| summarize Tries = count() by Address', hint: '<code>parse</code> has made a column called Address. Count the rows for each one with summarize.', note: 'Two addresses: 75 tries and 15 tries. In plain syslog, you do the cutting. In Common Event Format, the device already did it.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const P = ['', 'Value', 'Column in the table'], K = ['', 'Command', 'If it fails'], R = ['', 'Read it as', 'Kept with minimum LOG_ERR'];

export default {
  id: '1-3c', minutes: 50,
  summary: 'Bring in logs from firewalls, switches, and Linux servers through a log forwarder. When messages go missing, follow the path and find the one step that is broken.',
  sections: [
    { id: 'path', title: 'The path of a message', covers: [0], html: `
<p class="lede">Firewalls cannot run Microsoft's agent. They send their messages to a Linux machine that can, and that machine sends them on.</p>
<p>The agent and its rule therefore belong to that machine, LOG-01, never to the firewall.</p>
<div data-w="steps" data-d="chain"></div>` },
    { id: 'two', title: 'Two connectors', covers: [0], html: `
<p class="lede">Both travel the same path. The difference is who takes the message apart: you, or the device.</p>
<p><b>Syslog</b> is plain text, and each program writes what it likes. <b>Common Event Format (CEF)</b> is a stricter layout on top of it, in which every value has a name.</p>
<div data-w="explorer" data-d="two"></div>
<h3>One firewall message, piece by piece</h3>
<div class="fig"><div class="bar"><b>What the firewall sends</b></div><pre class="l13c-m">&lt;165&gt;Dec 14 13:06:00 FW-EDGE-01 CEF:0|Fortinet|Fortigate|7.6|0000000013|traffic:forward accept|3|act=accept src=10.20.2.154 dst=203.0.113.80 dpt=443</pre></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Piece</th><th>Value</th><th>Column in the table</th></tr></thead><tbody>
${row(P, 'Facility and level, as one number', '<code>&lt;165&gt;</code> is local4, notice', 'None. The rule uses it to decide what to keep')}
${row(P, 'Marker of the format', '<code>CEF:0</code>', 'None')}
${row(P, 'Maker and product', '<code>Fortinet</code>, <code>Fortigate</code>', '<code>DeviceVendor</code>, <code>DeviceProduct</code>')}
${row(P, 'What happened', '<code>traffic:forward accept</code>', '<code>Activity</code>')}
${row(P, 'What the firewall did', '<code>act=accept</code>', '<code>DeviceAction</code>')}
${row(P, 'From and to', '<code>src=</code>, <code>dst=</code>, <code>dpt=</code>', '<code>SourceIP</code>, <code>DestinationIP</code>, <code>DestinationPort</code>')}
</tbody></table></div>
<div data-w="ask" data-d="askSame"></div>
<p>Two questions settle most cases. Which format does the source speak? That decides the connector. Can the source run the agent? That decides where the agent goes.</p>
<div data-w="pick" data-d="which"></div>` },
    { id: 'rule', title: 'Say what to keep', covers: [0], html: `
<p class="lede">A busy firewall writes far more than you need, and you pay for each gigabyte. The rule decides what is worth keeping: from which machine, from which part of it, and how serious.</p>
<p>A <b>facility</b> is a label that says which part of a system wrote the message, such as <code>auth</code> for sign-ins. The names <code>local0</code> to <code>local7</code> are free for your own use. The <b>level</b> says how serious the message is. You choose a <b>minimum</b> level. The rule keeps that level and everything more severe.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Level, most severe first</th><th>Read it as</th><th>Kept with minimum LOG_ERR</th></tr></thead><tbody>
${row(R, '<code>LOG_EMERG</code>', 'The system cannot be used', '<b>Yes</b>')}
${row(R, '<code>LOG_ALERT</code>', 'Act at once', '<b>Yes</b>')}
${row(R, '<code>LOG_CRIT</code>', 'Critical', '<b>Yes</b>')}
${row(R, '<code>LOG_ERR</code>', 'Error', '<b>Yes</b>')}
${row(R, '<code>LOG_WARNING</code>', 'Warning', 'No')}
${row(R, '<code>LOG_NOTICE</code>', 'Normal, but worth noting', 'No')}
${row(R, '<code>LOG_INFO</code>', 'Normal', 'No')}
${row(R, '<code>LOG_DEBUG</code>', 'Details for developers', 'No')}
</tbody></table></div>
<div data-w="ask" data-d="askLevel"></div>
<div data-w="form" data-d="rule"></div>
<details class="deep"><summary>The whole set-up, step by step</summary><div><ol class="dense">
<li>In the Content hub, install the solution for your device, or the general one: <b>Syslog</b> or <b>Common Event Format</b>.</li>
<li>In the Defender portal, open <b>Microsoft Sentinel &gt; Configuration &gt; Data connectors</b>, then the connector page.</li>
<li>Select <b>+Create data collection rule</b>. Fill in the tabs Basic, Resources, and Collect.</li>
<li>Copy the installer command from the connector page and run it on the forwarder.</li>
<li>Point the devices at the address of the forwarder.</li></ol></div></details>
<p><b>Who may:</b> creating the rule needs <b>Monitoring Contributor</b>. Installing the agent needs <b>Virtual Machine Contributor</b>, or <b>Azure Connected Machine Resource Administrator</b> for a machine in Azure Arc.</p>
<details class="deep"><summary>What the forwarder needs</summary><div><ul class="dense">
<li>On the forwarder: administrator rights (<code>sudo</code>), Linux, and Python 2.7 or 3.</li>
<li>It understands both layouts of syslog, RFC 3164 and RFC 5424.</li></ul></div></details>` },
    { id: 'find', title: 'Find the broken step', covers: [0], html: `
<p class="lede">When a table stays empty, find the last place where you can still see the message. The fault is just after it.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="ask" data-d="askHalf"></div>
<p>Now find six faults yourself.</p>
<div data-w="logpath" data-d="path"></div>
<h3>The checks, in order</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>Look at</th><th>Command</th><th>If it fails</th></tr></thead><tbody>
${row(K, 'Messages reach the forwarder', '<code>tcpdump -i any port 514</code>', 'Wrong address on the device, or a firewall in between')}
${row(K, 'The daemon listens', '<code>netstat -lnptv</code>', 'Run the installer script')}
${row(K, 'The daemon hands over', '<code>tcpdump -i any port 28330</code>', 'Nothing there: the daemon. Refused: the agent')}
${row(K, 'The agent runs', '<code>systemctl status azuremonitoragent.service</code>', 'Look at the disk. A full one stops the agent')}
${row(K, 'The rule fits', 'Open the data collection rule', 'Wrong machine or facility, or a minimum level that is too high')}
</tbody></table></div>
<details class="deep"><summary>Send a test message yourself</summary><div><p>The <code>logger</code> command on the forwarder sends one message, so you do not have to wait for the firewall:</p><p><code>logger -p local4.warn -P 514 -n 127.0.0.1 --rfc3164 -t CEF "0|Mock-test|MOCK|common=event-format-test|end|TRAFFIC|rt=$common=event-formatted-receive_time"</code></p><p>Then search <code>CommonSecurityLog</code> for the product <code>MOCK</code>. It can take up to 20 minutes.</p></div></details>` },
    { id: 'read', title: 'Read what arrived', covers: [0], html: `
<p class="lede">The proof that a connector works is a fresh row in the table.</p>
<div data-w="kql" data-d="ask"></div>
<div data-w="ask" data-d="askTime"></div>
<div class="callout trap"><b>Exam trap</b> <code>EventTime</code> comes from the device and has no time zone. Use <code>TimeGenerated</code>, which is always in Coordinated Universal Time.</div>` },
    { id: 'plan', title: 'Plan it well', covers: [0], html: `
<p class="lede">The forwarder is one machine for many devices. That saves work, and it means that one mistake there touches all of them. Each row below follows from this.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>You want to avoid</th><th>Do this</th><th>Why</th></tr></thead><tbody>
${row(['', 'Do this', 'Why'], 'Every message stored and paid for twice', 'Give CEF and plain syslog <b>different facilities</b>', 'If both rules collect the same facility, a message goes to both tables')}
${row(['', 'Do this', 'Why'], 'The same, but the device cannot change its facility', 'Add a filter to the Syslog rule that drops messages containing CEF', 'The filter works before storage, so you do not pay for the copy')}
${row(['', 'Do this', 'Why'], 'A forwarder that cannot keep up, or fails', 'Several forwarders behind a <b>load balancer</b>', 'The devices still need only one address')}
${row(['', 'Do this', 'Why'], 'Messages that others can read on the way', 'Turn on encryption in the <b>syslog daemon</b>', 'There is no switch for it in Sentinel')}
${row(['', 'Do this', 'Why'], 'An agent that stops because the disk is full', 'Set the daemon to keep fewer local log files', 'The forwarder only passes messages on')}
</tbody></table></div>
<details class="deep"><summary>The filter for double messages</summary><div><p>It goes into the Syslog rule as a transformation. That is a small query that runs on each message before it is stored:</p><p><code>source | where ProcessName !contains "CEF" and SyslogMessage !contains "CEF:0"</code></p></div></details>
<div class="callout note"><b>Older study material</b> You may read about the Log Analytics agent, also called the OMS agent. It is the old way. Choose the connectors with <b>via AMA</b> in their name.</div>` },
  ],
  data, widgets: { logpath: (el, d) => import('./fig-1-3c.js').then(m => m.logpath(el, d)) },
  traps: [
    'The data collection rule names the forwarder, not the firewall.',
    'The installer script is for a forwarder. A server that sends only its own logs does not need it.',
    'A minimum level keeps that level and everything more severe, not less.',
    'Messages on port 514 and nothing on port 28330: look at the daemon, not at the firewall.',
    'The same facility in a Syslog rule and a CEF rule means two copies and double cost.',
    'CEF messages land in CommonSecurityLog. There is no table called CEF.',
    'EventTime has no time zone. Use TimeGenerated.',
    'Encryption is set in the syslog daemon, not in Sentinel.',
  ],
  cards: [
    ['What is a log forwarder?', 'A Linux machine that receives logs from devices that cannot run an agent, and sends them to the workspace.'],
    ['On which port do devices send syslog messages?', '514'],
    ['On which port does the daemon hand messages to the Azure Monitor Agent?', '28330, inside the forwarder.'],
    ['What are the two common syslog daemons?', 'rsyslog and syslog-ng.'],
    ['Which table holds Common Event Format messages?', 'CommonSecurityLog'],
    ['Which table holds plain syslog messages?', 'Syslog'],
    ['How do you recognize a Common Event Format message?', 'It contains CEF:0 and then values separated by the | sign.'],
    ['What is a facility?', 'A label that says which part of a system wrote the message, such as auth, cron, or local4.'],
    ['Which levels does a minimum of LOG_ERR keep?', 'Error, critical, alert, and emergency.'],
    ['Which machine do you choose under Resources in the rule?', 'The one that runs the agent. For a firewall, that is the forwarder.'],
    ['What does the installer script do?', 'It makes the syslog daemon listen for messages from other machines and pass them to the agent.'],
    ['Which command shows that messages reach the forwarder?', 'tcpdump on port 514.'],
    ['Which command shows which programs listen on which port?', 'netstat -lnptv'],
    ['How long can the first messages take to appear?', 'Up to 20 minutes.'],
    ['Why can a full disk stop your logs?', 'The Azure Monitor Agent cannot work without free disk space.'],
    ['How do you avoid storing messages twice?', 'Use different facilities for CEF and plain syslog.'],
    ['What does a forwarder outside Azure need?', 'The Azure Arc agent, so that Azure can see the machine.'],
    ['Which role may create a data collection rule?', 'Monitoring Contributor.'],
    ['What is the difference between EventTime and TimeGenerated in Syslog?', 'EventTime comes from the message and has no time zone. TimeGenerated is in Coordinated Universal Time.'],
    ['How do you scale out log forwarders?', 'Put several behind a load balancer.'],
  ],
  quiz: [
    { q: 'Contoso Freight buys a firewall that sends Common Event Format messages. Where do you install the Azure Monitor Agent?', o: ['On the firewall', 'On a Linux server that receives the messages', 'On every computer behind the firewall', 'On the domain controller that serves the site'], a: 1, why: 'The firewall cannot run the agent. It sends its messages to a Linux log forwarder, and the agent runs there.' },
    { q: 'Firewall messages do not appear in Sentinel. This is what you see on the forwarder. What do you check next?', x: 'tcpdump, port 514:   messages arrive\ntcpdump, port 28330: nothing', o: ['The log settings of the firewall', 'The retention time of the table', 'The syslog daemon on the forwarder', 'The network between firewall and forwarder'], a: 2, why: 'The message reaches port 514, so the firewall and the network are fine. The daemon should pass it to the agent on port 28330, and does not.' },
    { q: 'You choose LOG_WARNING as the minimum level for a facility. Which messages are collected?', o: ['Only messages marked as a warning', 'Warning and all less severe levels, down to debug', 'Warning and all more severe levels', 'All levels, with the warnings marked'], a: 2, why: 'The rule keeps the chosen level and everything more severe. Notice, info, and debug are less severe.' },
    { q: 'After you add a Syslog data collection rule, the cost of firewall logs doubles. The firewall uses facility local4 and CEF. The Linux servers use auth. What is the best fix?', o: ['Delete the Syslog rule', 'Remove local4 from the Syslog rule', 'Raise the minimum level in the CEF rule', 'Move the firewall to a second forwarder'], a: 1, why: 'Both rules collected local4, so each message was stored in both tables. Deleting the Syslog rule would also lose the sign-in logs of the Linux servers.' },
    { q: 'Which query shows the newest firewall messages that arrived through the CEF via AMA connector?', o: ['Syslog | top 10 by TimeGenerated', 'CEF | top 10 by TimeGenerated', 'SecurityEvent | top 10 by TimeGenerated', 'CommonSecurityLog | top 10 by TimeGenerated'], a: 3, why: 'CEF messages are stored in CommonSecurityLog. Syslog holds plain messages, and there is no table called CEF.' },
    { q: 'A Linux virtual machine in Azure must send its own sign-in messages to Sentinel. What do you need?', o: ['A data collection rule for that machine', 'A log forwarder and the installer script', 'A load balancer in front of the machine', 'The CEF via AMA connector'], a: 0, why: 'The machine can run the agent and read its own messages. Forwarder and script are only for collecting from other devices.' },
    { q: 'An analyst complains that Syslog events are always five hours old, although they arrive within minutes. What is the most likely reason?', o: ['The agent sends its messages only every five hours', 'The minimum level is set too high', 'The query uses EventTime, which is local time without a zone', 'The table is kept in the data lake, which shows older times'], a: 2, why: 'EventTime is copied from the message and says nothing about its time zone. TimeGenerated is in Coordinated Universal Time.' },
    { q: 'Your forwarder runs on a physical server in your own data center. It does not show up when you choose resources for the data collection rule. What is missing?', o: ['The Azure Arc agent on the server', 'A public address for the server', 'The Log Analytics agent on the server', 'A second syslog daemon'], a: 0, why: 'Azure Arc connects machines outside Azure, so that rules can name them. The Log Analytics agent is the old way.' },
    { q: 'All firewall and Linux logs stopped at the same minute last night. Messages still reach port 514 on the forwarder. What do you look at first?', o: ['The log settings on each of the devices that went silent', 'The state of the agent and the free disk space', 'The minimum level in each rule', 'The facility of the firewall'], a: 1, why: 'Every source stopped at once, so the fault is in a part they share. A full disk is a known reason for the agent to stop.' },
    { q: 'What does the installer script on the CEF connector page do?', o: ['Creates the CommonSecurityLog table', 'Changes the messages of the firewall to the Common Event Format', 'Prepares the syslog daemon to receive from other machines', 'Creates the data collection rule'], a: 2, why: 'It opens port 514 in the daemon on the forwarder. The firewall and the rule are set up separately.' },
    { q: 'Company policy says that log messages must be encrypted between the firewall and the forwarder. Where do you turn this on?', o: ['In the syslog daemon and on the firewall', 'In the data collection rule', 'On the connector page in Microsoft Sentinel', 'In the settings of the workspace'], a: 0, why: 'The firewall talks to the daemon, so those two must agree on encryption. Sentinel takes no part in that connection.' },
    { q: 'Which two settings in a data collection rule decide which syslog messages are kept? (Choose two.)', o: ['Facility', 'Port', 'Minimum level', 'Retention', 'Vendor'], a: [0, 2], why: 'You choose a minimum level for each facility. The port is set in the daemon, and retention belongs to the table.' },
    { q: 'You expect far more firewall messages next year. One forwarder will not be enough. The firewalls can send to only one address. What do you plan?', o: ['Install the agent on the firewalls', 'Raise the minimum level to LOG_ERR', 'Send half of the messages to a second workspace', 'Place several forwarders behind a load balancer'], a: 3, why: 'The load balancer gives the firewalls one address and spreads the messages. Raising the level would lose events that you need.' },
    { q: 'A switch cannot change its facility. Its messages contain CEF and also land in the Syslog table. What stops the second copy?', o: ['A shorter retention time for the Syslog table', 'A transformation in the Syslog rule that drops CEF messages', 'An analytics rule that finds doubles and deletes the second one', 'A daily limit on the workspace'], a: 1, why: 'A transformation filters messages before they are stored, so the copy is never paid for. Shorter retention still pays for taking the data in.' },
  ],
};
