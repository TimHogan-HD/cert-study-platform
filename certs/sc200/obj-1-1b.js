// Lesson 1.1b: Defender for Endpoint settings: advanced features, rules, and custom data collection.
import { collector } from './fig-1-1b.js';
const C = { on: '#3451d1', block: '#c8333b', auto: '#8e4ec6', data: '#0e9f8e', off: '#5b6475', warn: '#d4890b' };

const data = {
    collects: { q: 'search in (DeviceCustomFileEvents, DeviceCustomScriptEvents,\n    DeviceCustomNetworkEvents, DeviceCustomProcessEvents,\n    DeviceCustomImageLoadEvents) "your_device_id"\n| where DeviceId == "your_device_id"\n| summarize EventCount = count() by RuleName, $table' },
  start: {
    problem: 'A bad website is on your block list. The portal accepted the rule without a warning. The next day, a laptop opens the site as if nothing had happened. Nothing shows an error. Where do you look?',
    idea: 'Every setting is an order to one part of Defender. If that part is off, the order waits, and nobody tells you. So always ask: <b>which part does the work, and is it awake?</b> The same question tells you what an exclusion really hides, and why a rule collects nothing.',
    know: ['Find the missing switch when a block does nothing', 'Explain what still works next to another antivirus, and why', 'Choose the indicator or exclusion that does the job and hides no more than needed', 'Collect extra data from the right devices without reaching the limit'],
  },
  askSuccess: {
    q: 'A user says that a blocked site does not open. But the log shows <code>ConnectionSuccess</code> for it. What happened?',
    o: [
      ['The block failed, and the user is mistaken', false, 'The user saw that the page did not open. Could the log and the user both be right? Look at when network protection judges a connection.'],
      ['The computer made contact, and then the block came', true, 'Network protection decides just after the first contact, and the log has noted that contact as a success by then. So this word alone does not prove that anyone saw the page. Look for the alert about the block.'],
      ['The rule is in audit mode', false, 'In audit mode the device lets people through. What did this user see?'],
    ],
  },
  askEdr: {
    q: 'A laptop has another antivirus. EDR in block mode is on. Someone downloads a harmful program that the other antivirus does not know. Why can it <b>still start</b>?',
    o: [
      ['The sensor is off while another antivirus is installed', false, 'Look at the third row of the table. Is there a state in which the sensor sees nothing?'],
      ['EDR in block mode only writes down what it would block', false, 'That is audit mode, which belongs to other features. This one does remove things. When does it get its chance?'],
      ['Somebody must approve each block first', false, 'No approval is needed. Think of the camera: what must happen before a camera can show anything?'],
      ['It acts only after the sensor has noticed something', true, 'Checking a file before it opens is the work of the active antivirus, and that is the other product. EDR in block mode cleans up what the sensor finds afterwards. It is a second chance, not a guard at the door.'],
    ],
  },
  example: {
    title: 'Blocked on 40 laptops, but not on 3', q: 'You block a program by its file hash. On 40 laptops it no longer starts. On three it still does. This case is made up. Read how an analyst finds the cause.',
    rows: [
      ['The block works on 40 laptops.', 'Tempting: "The hash must be wrong, I will add it again." But a wrong hash, or a switch that is off, would fail <b>everywhere</b>.', 'Leave the rule alone. Look at what is different on the three.'],
      ['Two of them have another antivirus, so Defender Antivirus is passive.', 'Blocking a file is the work of the antivirus, and here it only watches. EDR in block mode would not help: it does not carry out indicators.', 'Block the file in the other product, or make Defender the active antivirus there.'],
      ['On the third, Defender Antivirus is active. The program is in a folder that has an <b>antivirus exclusion</b>.', 'An exclusion tells the antivirus to look away from this folder. If it does not look, it cannot recognize the file. An indicator does not overrule that.', 'Ask who needs the exclusion, and remove it or make it smaller.'],
    ],
    end: 'if it fails everywhere, check the switch and the rule. If it fails on some devices, check the part that does the work <b>on those devices</b>.',
  },
  askAllow: {
    q: 'The help desk uses a tool that can start programs on other computers. Its alerts annoy everyone, so a colleague adds an <b>Allow indicator</b> for the file. What is the price?',
    o: [
      ['None, because the file is clean', false, 'The file is clean. But is everyone who uses it honest? Think of what the tool can do.'],
      ['If an attacker uses the same tool, you hear nothing', true, 'An Allow indicator says that the item is trusted, whoever uses it. No part of Defender for Endpoint blocks it or warns about it. It fits a program that is harmless in anyone\'s hands, and this one is not.'],
      ['Antivirus skips it, but the sensor still warns', false, 'That describes an antivirus exclusion. Look at the table: who still looks after an Allow indicator?'],
      ['The block goes away, but the alerts stay', false, 'It was never blocked. And what does the table say about alerts?'],
    ],
  },
  askCap: {
    q: 'A collection rule for network events reaches the limit on one server at 11:00. At 16:00 an attacker connects from that server. What do you have?',
    o: [
      ['Nothing at all from that server', false, 'The collection rule adds events. What does Defender for Endpoint record anyway, without your rule?'],
      ['Everything, because the oldest events make room', false, 'The limit does not delete anything. It says when something stops. What stops?'],
      ['The normal Defender data, but no extra events', true, 'The limit counts for this rule on this device. The rule is silent there until the window moves on. So the danger is a rule that is too wide: it uses up the limit on noise, before the event you wanted.'],
      ['Extra events from no server, because the rule stopped', false, 'Read for whom the limit counts. Is one server a problem for the others?'],
    ],
  },
  recall: { id: '11b', items: [
    ['A block works on no device. A different block fails on three devices only. Where do you look?', 'On no device: the switch in advanced features, or the rule itself. On a few devices: the part that does the work there, such as an antivirus that is passive or a network protection in audit mode.'],
    ['Why does EDR in block mode not make indicators work?', 'Indicators are carried out by the active Defender Antivirus. EDR in block mode cleans up what the sensor finds after a breach. It is another part with another job.'],
    ['You exclude a program from antivirus scans, and the alerts go on. Why?', 'The exclusion speaks only to the antivirus. The sensor is another part and still sees what the program does. To quiet the alert, tune it.'],
    ['Why can a certificate do what a file hash cannot?', 'A hash is the fingerprint of one file, so the next version has another one. The certificate belongs to the vendor and covers all files signed with it.'],
    ['Why is a collection rule that collects everything a poor one?', 'It reaches the limit on noise and is then silent for the rest of the window. It also costs money for each row.'],
  ] },
  chain: {
    title: 'Block one bad website: three things must be right', rows: [
      ['Switch', 'Custom network indicators is on', 'An advanced feature, for the whole company. Without it, the next steps are accepted but do nothing.', C.on],
      ['Device', 'Network protection is in block mode', 'A setting of Defender Antivirus on each device. It judges a connection once the computer has made contact. In audit mode it only writes down what it would have blocked.', C.warn],
      ['Rule', 'An indicator says: this domain, block', 'You add it on the Rules page, with an end date and the device groups it is for.', C.block],
      ['Result', 'The user cannot open the site', 'You get an informational alert, the lowest severity.', C.data],
    ],
    end: 'When a block does not work, check from the top down.',
  },
  adv: {
    title: 'Advanced features worth knowing', layout: 'chips',
    cmp: { cols: ['What it does when it is on', 'You need it when', 'Remember'], rows: [
      ['Removes harmful items after a breach, even if another antivirus is the main one', 'Another antivirus missed something', 'Needs Plan 2 and cloud protection'],
      ['Lets you allow or block a file by its fingerprint, everywhere', 'One bad file must not run', 'Defender Antivirus must be active, with cloud protection on'],
      ['Makes address, website, and domain indicators work', 'One bad site must be blocked', 'Network protection must also be in block mode on the device'],
      ['Blocks whole categories of websites', 'No gambling sites at work', 'The policies are on the Rules page'],
      ['Stops people and malware from turning the antivirus off', 'Always', 'For a planned test, use troubleshooting mode. It ends after four hours'],
      ['Opens a command line on a device from your desk', 'You must look at a device or repair it', 'Servers and unsigned scripts each have a switch of their own'],
      ['Closes an alert when the investigation finds no threat, or repairs it', 'Fewer alerts to close by hand', 'Does not change a status that a person has set'],
      ['Finds devices on your network that do not have Defender', 'You must know, or contain, unmanaged devices', 'Contain device needs Standard mode'],
      ['Tells Intune how risky each device is', 'A risky device must lose access to email', 'Must be on in both portals, Defender and Intune'],
      ['Shows which cloud apps people use, and can block the ones you forbid', 'You must stop one cloud app', 'Mark the app as unsanctioned in Defender for Cloud Apps'],
    ] },
    items: [
      { k: 'EDR in block mode', color: C.block, text: 'For devices where Defender Antivirus is <b>passive</b>, because another antivirus is installed. It needs cloud protection. It does <b>not</b> make attack surface reduction rules or indicators work there.' },
      { k: 'Allow or block file', color: C.block, text: 'Needs Defender Antivirus as the active antivirus, with cloud protection on.' },
      { k: 'Custom network indicators', color: C.block, text: 'Also needs network protection in block mode on the device. That is a second place to look when a block does not work.' },
      { k: 'Web content filtering', color: C.block, text: 'The switch only makes it possible. The policies are on the Rules page.' },
      { k: 'Tamper protection', color: C.on, text: 'On by default for new customers. Even a Group Policy change looks as if it worked, but it did not. For a planned test, use <b>troubleshooting mode</b>: it ends after four hours.' },
      { k: 'Live response', color: C.on, text: 'Three switches: live response, live response for <b>servers</b>, and running <b>unsigned</b> scripts.' },
      { k: 'Automatically resolve alerts', color: C.auto, text: 'It does not change a status that a person has set.' },
      { k: 'Device discovery', color: C.data, text: 'In <b>Standard</b> mode, your devices actively ask around on the network. Contain device needs this mode.' },
      { k: 'Microsoft Intune connection', color: C.data, text: 'It must be on in <b>both</b> portals, Defender and Intune. Then Conditional Access can use the risk of a device.' },
      { k: 'Defender for Cloud Apps', color: C.data, text: 'An app that you mark as unsanctioned comes back to Defender for Endpoint as a list of blocked addresses.' },
    ],
  },
  fault: {
    title: 'Something does not work. What do you check?', items: [
      { q: 'An analyst can open live response on laptops, but not on FILE-01, a server.', o: ['The analyst\'s role', 'Live response for servers', 'Unsigned script execution'], a: 1, why: 'Servers have a switch of their own. The role is fine, because laptops work.' },
      { q: 'Conditional Access ignores the device risk that Defender reports.', o: ['The Intune connection, in both portals', 'The device discovery mode in Defender', 'Tamper protection on each of the risky laptops'], a: 0, why: 'The connection has two switches. If one is off, the risk never reaches Conditional Access.' },
      { q: 'You blocked a domain. Your laptops still open it. The feature Custom network indicators is on.', o: ['Web content filtering is off', 'EDR in block mode is turned off there', 'Network protection is in audit mode'], a: 2, why: 'In audit mode the device notes the visit and lets it through.' },
      { q: 'Your devices use another antivirus. You want Defender to remove what it misses.', o: ['Attack surface reduction rules', 'EDR in block mode', 'Allow or block file'], a: 1, why: 'The two others need Defender Antivirus to be active. EDR in block mode is made for this case.' },
      { q: 'An administrator turns off antivirus by Group Policy for a test. It says it worked, but the antivirus still runs.', o: ['Troubleshooting mode', 'A second Group Policy', 'An antivirus exclusion'], a: 0, why: 'Tamper protection ignores the change. Troubleshooting mode pauses that protection for a short time, on one device.' },
      { q: 'Your own script fails in live response with a message about its signature.', o: ['Ask for the advanced live response role', 'Run the script from another device', 'Sign the script'], a: 2, why: 'By default only signed scripts run. You could allow unsigned ones, but then anyone with live response can run any script.' },
    ],
  },
  ind: {
    title: 'Build an indicator', fields: [
      { k: 'type', t: 'Type', o: [['hash', 'File hash'], ['ip', 'IP address'], ['url', 'URL or domain'], ['cert', 'Certificate']] },
      { k: 'act', t: 'Action', o: [['allow', 'Allow'], ['audit', 'Audit'], ['warn', 'Warn'], ['block', 'Block execution'], ['rem', 'Block and remediate']] },
      { k: 'end', t: 'Expires', o: [['30', 'In 30 days'], ['never', 'Never']] },
      { k: 'grp', t: 'Device groups', o: [['all', 'All'], ['fin', 'Finance laptops']] },
    ],
    tasks: [
      { id: '11b-domain', t: 'A bad domain', q: 'Priya\'s attacker used <code>contoso-billing.example</code>. <b>Nobody in the company may open it</b>, on any page. Attackers leave such a domain soon, so <b>the block should clean itself up after a month</b>.', start: { type: 'ip', act: 'audit', end: 'never', grp: 'fin' }, want: { type: 'url', act: 'block', end: '30', grp: 'all' }, why: { type: 'The address behind a domain can change any day. Block the name itself. That also covers its subdomains.', act: 'Nobody may open it. For a website that is Block execution: there is no file to remediate, and Audit and Warn let people through.', end: 'There is room for 15,000 indicators in total. An end date keeps the list clean.', grp: 'The next victim may work in any department.' }, note: 'Block and remediate exists only for files and certificates.' },
      { id: '11b-vendor', t: 'One vendor\'s tools', q: 'A company called FreeTools makes programs that your policy forbids. There is a new version every week, and <b>all are signed by the same vendor</b>. Stop them everywhere <b>and remove them, for good</b>.', start: { type: 'hash', act: 'block', end: '30', grp: 'all' }, want: { type: 'cert', act: 'rem', end: 'never', grp: 'all' }, why: { type: 'A hash is the fingerprint of one file. Next week\'s version has another one. All versions share the certificate.', act: 'A certificate has only two actions: Allow, or Block and remediate.', end: 'The policy has no end date.', grp: 'The rule is for everybody.' }, note: 'One indicator now covers every version, past and future, as long as the vendor uses that certificate.' },
      { id: '11b-partner', t: 'A partner\'s site', q: 'Web content filtering blocks <code>partner-games.example</code>, a partner of the finance team. <b>Only finance</b> needs it, and the project <b>ends in a month</b>. The filter must stay on for all other sites.', start: { type: 'url', act: 'audit', end: 'never', grp: 'all' }, want: { type: 'url', act: 'allow', end: '30', grp: 'fin' }, why: { type: 'You want an exception for a website.', act: 'Audit only watches. The filter would still block the site. Allow is stronger than web content filtering.', end: 'An exception that nobody needs any more is a hole.', grp: 'Only finance works with this partner.' }, note: 'An exception for one site is better than opening the whole category.' },
    ],
    end: 'An indicator is something you can recognize: a file, an address, a website, or a signature. It says what to do when a device meets it.',
  },
  sort: {
    title: 'Which exclusion or rule?', buckets: ['Antivirus exclusion', 'Automation folder exclusion', 'Alert tuning', 'Allow indicator'], items: [
      ['Antivirus scans slow down a database folder', 'Antivirus exclusion', 'The scan is the problem, so the scanner must skip the folder.'],
      ['Automatic investigation must leave a folder of malware samples alone', 'Automation folder exclusion', 'It stops only automatic investigation. Antivirus still scans the folder.'],
      ['A harmless script raises the same alert each day', 'Alert tuning', 'Nothing is blocked. Only the alert is a nuisance.'],
      ['Defender blocks your own program, and you trust it fully', 'Allow indicator', 'The item itself is fine, for every part of Defender for Endpoint.'],
      ['Alerts go on after you excluded a program from scans', 'Alert tuning', 'An antivirus exclusion does not silence the sensor.'],
      ['Web content filtering blocks one site that you need', 'Allow indicator', 'Allow is stronger than the category.'],
    ],
  },
  coll: {
    title: 'Collect more, but not too much',
    tables: [['script', 'Script events'], ['file', 'File events'], ['net', 'Network events']],
    goals: [
      { id: '11b-net', t: 'Moves between servers', devices: 4, tag: 'Jump servers', q: 'Hunters want to see <b>who connects from the 4 jump servers to other servers</b> with Remote Desktop (port 3389) or file sharing (port 445). A jump server is a computer that administrators use to reach other servers.', vol: { script: 5200, file: 88000, net: 148000 }, conds: [['all', 'Everything'], ['focus', 'RemotePort is 3389 or 445', 3900], ['narrow', 'RemoteIP is 203.0.113.80', 12]], look: [{ t: '16:10, JUMP-02 opens a share on FILE-01', at: 16.17 }, { t: '17:25, JUMP-02 connects to DC-01', at: 17.42 }], want: { table: 'net', cond: 'focus', scope: 'dyn' }, why: { table: 'You want connections. Those are network events.', cond: { all: 'You see the morning, but the attack comes in the afternoon.', narrow: 'That address is on the internet. The attacker\'s moves inside the company go to other addresses.' }, scope: { all: 'It works, but 600 devices send rows that nobody asked for, and you pay for every row in Sentinel.', manual: 'A manual tag is not accepted. The rule reaches no device at all.' } }, note: 'The rule keeps running all day, and both moves are in the table DeviceCustomNetworkEvents.' },
      { id: '11b-file', t: 'A payroll folder', devices: 3, tag: 'Payroll servers', q: 'The auditors want <b>every change to files in the payroll folder</b>, on the 3 servers that hold it.', vol: { script: 4100, file: 132000, net: 96000 }, conds: [['all', 'Everything'], ['focus', 'FolderPath starts with D:\\Payroll', 6400], ['narrow', 'FileName is payroll.xlsx', 90]], look: [{ t: '10:20, a clerk changes payroll.xlsx', at: 10.33, narrow: true }, { t: '18:02, someone renames all the other files', at: 18.03 }], want: { table: 'file', cond: 'focus', scope: 'dyn' }, why: { table: 'Changes to files are file events.', cond: { all: 'A server writes files all day, mostly for itself.', narrow: 'One file is not the folder. A change to any other file is not collected.' }, scope: { all: 'The folder exists on 3 servers only. For the other devices, the rule is a cost without a use.', manual: 'Only dynamic tags work here. Make one that takes your manual tag as its condition.' } }, note: 'The auditors get the whole folder and nothing else.' },
      { id: '11b-script', t: 'Admin scripts', devices: 5, tag: 'Admin computers', q: 'You want <b>all PowerShell that runs on the 5 computers of the administrators</b>, whatever its name.', vol: { script: 9800, file: 71000, net: 64000 }, conds: [['all', 'Everything'], ['focus', 'Program is powershell.exe', 2600], ['narrow', 'Script name is inventory.ps1', 40]], look: [{ t: '09:15, inventory.ps1, the daily list of devices', at: 9.25, narrow: true }, { t: '15:40, a script without a name, typed by hand', at: 15.67 }], want: { table: 'script', cond: 'focus', scope: 'dyn' }, why: { table: 'What a script does is in the script events. Network and file events show only its traces.', cond: { all: 'It fits under the limit, but three rows out of four are other scripts that you did not ask for.', narrow: 'This finds the one script that you know. The one to worry about has another name.' }, scope: { all: 'You asked for 5 computers. This rule collects from 600.', manual: 'A manual tag does not work as a scope. Use a dynamic tag.' } }, note: 'Fileless attacks run in PowerShell and leave no file behind. This table is where you see them.' },
    ],
    end: 'The limit and the kinds of tags are the documented ones. The volumes are invented for this exercise, and yours will differ. Test a new rule on 5 to 10 devices for one or two days.',
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const Y = '<span class="kt-y">Yes</span>', N = '<span class="kt-x">No</span>';
const PG = ['', 'What you find there', 'Example'], AV = ['', 'Active', 'Passive', 'Passive, with EDR in block mode'], IN = ['', 'Allow', 'Audit or Warn', 'Block execution', 'Block and remediate'], TL = ['', 'Normal data', 'Custom data collection', 'Windows connector'];

export default {
  id: '1-1b', minutes: 55, widgets: { collector },
  summary: 'Find the one switch or rule that solves a problem in Defender for Endpoint. Then collect extra data from chosen devices, without reaching the limit.',
  sections: [
    { id: 'map', title: 'Switches, rules, and data', covers: [0, 1], html: `
<p class="lede">Microsoft Defender for Endpoint protects laptops and servers. Its settings are in two main places: switches and rules. The switch makes something possible, and the rule says what exactly.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Page, under Settings &gt; Endpoints</th><th>What you find there</th><th>Example</th></tr></thead><tbody>
${row(PG, 'General &gt; <b>Advanced features</b>', 'On and off switches for the whole company. Select <b>Save preferences</b> after a change', 'Turn on live response')}
${row(PG, '<b>Rules</b>', 'Indicators, web content filtering, automation uploads, automation folder exclusions, and custom data collection', 'Block one website')}
</tbody></table></div>
<p>On top of that, a part of Defender <b>on the device</b> must carry the order out. So one block depends on three places, and none of them checks the others.</p>
<div data-w="steps" data-d="chain"></div>
<div data-w="ask" data-d="askSuccess"></div>` },
    { id: 'advanced', title: 'Advanced features', covers: [0], html: `
<p class="lede">"It does not work" often means that one switch is off. Do not learn the list by heart. For each switch, ask what would be impossible without it.</p>
<div data-w="explorer" data-d="adv"></div>
<h3>What still works next to another antivirus?</h3>
<p>Think of an office building. <b>Defender Antivirus is the guard at the door</b>, who can stop people. <b>The sensor is the camera</b>. It is a separate part, called endpoint detection and response (EDR), and it records what happens inside. If another company already guards the door, the Defender guard steps back and only watches. That is called <b>passive</b>. The camera keeps running.</p>
<p>So everything that must <b>stop</b> something at the door needs the guard. Everything that only needs to <b>see</b> works with the camera. With EDR in block mode, someone also acts on what the camera shows, but by then the intruder is inside.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Defender Antivirus is</th><th>Active</th><th>Passive</th><th>Passive, with EDR in block mode</th></tr></thead><tbody>
${row(AV, 'Scans files as they are opened', Y, N, N)}
${row(AV, 'Attack surface reduction rules, network protection, and indicators', Y, N, N)}
${row(AV, 'Notices an attack and raises alerts', Y, Y, Y)}
${row(AV, 'Cleans up after a breach', Y, N, Y)}
</tbody></table></div>
<div data-w="ask" data-d="askEdr"></div>
<div data-w="worked" data-d="example"></div>
<p>Now your turn. Each time, ask which part does the work.</p>
<div data-w="pick" data-d="fault"></div>
<details class="deep"><summary>Where it is, and who may</summary><div><ul class="dense">
<li><b>Settings &gt; Endpoints &gt; General &gt; Advanced features</b>. Select <b>Save preferences</b>, or nothing changes.</li>
<li>You need Security Administrator, or a role with <b>Core security settings (manage)</b> or <b>System settings</b>. The older name of the permission is Manage portal system settings.</li>
<li>Tamper protection is not set here if an Intune policy sets it. The policy wins.</li>
<li><b>Download quarantined files</b> is on by default: a copy of each quarantined file is kept, so that you can study it.</li></ul></div></details>
<details class="deep"><summary>Other switches on the same page</summary><div><ul class="dense">
<li><b>Restrict correlation to within scoped device groups</b>: splits an incident by device group. Microsoft does not recommend it in general.</li>
<li><b>Share endpoint alerts with Microsoft Compliance Center</b>: gives the alerts to Microsoft Purview, for insider risk cases.</li>
<li><b>Endpoint Attack Notifications</b>: Microsoft's own hunters tell you about an attack that they find.</li>
<li><b>Authenticated telemetry</b>: stops faked data from reaching your portal.</li>
<li><b>Isolation Exclusion Rules</b>: makes selective isolation possible.</li>
<li><b>Preview features</b>: shows you new features early.</li></ul></div></details>` },
    { id: 'rules', title: 'Rules: block and allow', covers: [1], html: `
<p class="lede">Indicators are for single things that you can name. Web content filtering is for whole kinds of websites.</p>
<p>What can you do to each? You can only <b>remediate</b>, which means remove, something that lies on the device: a file, named by its hash or by the certificate that signed it. You cannot remove a website or an address, only refuse it.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Indicator</th><th>Allow</th><th>Audit or Warn</th><th>Block execution</th><th>Block and remediate</th></tr></thead><tbody>
${row(IN, 'File hash, the fingerprint of a file', Y, Y, Y, Y)}
${row(IN, 'IP address, one at a time', Y, Y, Y, N)}
${row(IN, 'URL or domain', Y, Y, Y, N)}
${row(IN, 'Certificate', Y, N, N, Y)}
</tbody></table></div>
<p><b>Audit</b> allows it and raises an alert, with the severity that you choose. <b>Warn</b> stops the user, who may go on. Warn and Block raise an informational alert, and <b>Allow</b> raises none. Older questions say "Alert only" for Audit, and "Alert and block" for Block and remediate.</p>
<p>When you choose the type, think of tomorrow: what will the attacker or the vendor change, and what stays the same?</p>
<div data-w="form" data-d="ind"></div>
<div class="callout trap"><b>Exam trap</b> An indicator takes single addresses only. An answer with a range such as <code>10.0.0.0/24</code> is wrong.</div>
<h3>Rules for indicators</h3>
<ul class="dense">
<li>There is room for <b>15,000</b> in one tenant. Microsoft does not raise this limit. You can import them from a CSV file, up to 500 at a time.</li>
<li>A domain includes its subdomains.</li>
<li>An Allow indicator for a website is stronger than web content filtering.</li>
<li>The log can show <code>ConnectionSuccess</code> for a blocked site, because the block comes just after the first contact.</li>
<li>Files signed by Microsoft cannot be blocked.</li>
<li>File and certificate indicators do not overrule an antivirus exclusion, and do not work while Defender Antivirus is passive.</li>
<li>For a secure site (HTTPS), blocking one page of it works only in Microsoft Edge. Block the whole domain instead.</li>
<li>To control which programs people may use at all, use App Control for Business. A list of hashes never ends.</li>
<li>Permission: <b>Detection tuning (manage)</b>.</li></ul>
<h3>Rules for web content filtering</h3>
<ul class="dense">
<li>The main categories: Adult content, High bandwidth, Legal liability, Leisure, and Uncategorized. Uncategorized means new domains and parked domains, not "all the rest".</li>
<li>A policy without a category only reports. A new policy can take up to 2 hours.</li>
<li>Edge blocks by itself. For Chrome and other browsers, network protection must be in block mode.</li>
<li>If several policies cover a device, the strictest one counts.</li>
<li>Permission: <b>Response (manage)</b> for a policy.</li></ul>` },
    { id: 'exclude', title: 'Exclusions that sound alike', covers: [1], html: `
<p class="lede">Each exclusion makes a different part of Defender look away. Tell the guard to let someone pass, and the camera still films them. So first find the part that causes the trouble, then choose its exclusion.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>You add</th><th>Who looks away</th><th>Who still looks</th></tr></thead><tbody>
${row(['', 'Who looks away', 'Who still looks'], 'Antivirus exclusion', 'Antivirus scans', 'The sensor still raises alerts')}
${row(['', 'Who looks away', 'Who still looks'], 'Attack surface reduction exclusion', 'One of these rules, or all of them', 'Antivirus and the sensor')}
${row(['', 'Who looks away', 'Who still looks'], 'Automation folder exclusion', 'Automatic investigation', 'Antivirus')}
${row(['', 'Who looks away', 'Who still looks'], 'Allow indicator', 'All of Defender for Endpoint, for that one item', 'Nobody: no block and no alert')}
${row(['', 'Who looks away', 'Who still looks'], 'Isolation exclusion', 'Selective isolation of a device', 'Full isolation takes no notice of it')}
${row(['', 'Who looks away', 'Who still looks'], 'Allowed app in controlled folder access', 'Controlled folder access, which keeps unknown programs from changing files in protected folders', 'Everything else')}
</tbody></table></div>
<div data-w="ask" data-d="askAllow"></div>
<div data-w="sorter" data-d="sort"></div>
<details class="deep"><summary>Isolation exclusions</summary><div><ul class="dense">
<li>First turn on <b>Isolation Exclusion Rules</b> in advanced features. An exclusion names a program, a service, or an address that may still communicate.</li>
<li>From then on, the built-in exceptions for Teams, Outlook, and Skype no longer apply. If you need them, add them yourself.</li>
<li>A change counts only for devices that you isolate afterwards.</li></ul></div></details>
<details class="deep"><summary>The two automation pages under Rules</summary><div><ul class="dense">
<li><b>Automation folder exclusions</b>: the folder and a description are required. File names and extensions are optional. They count for the whole tenant.</li>
<li><b>Automation uploads</b>: whether an automatic investigation may send files and email attachments to Microsoft for a closer look. You choose by extension.</li>
<li>Both belong to automated investigation, which changed in September 2026. Lesson 1.1d tells what is left of it on devices.</li></ul></div></details>` },
    { id: 'collect', title: 'Custom data collection', covers: [2], html: `
<p class="lede">Defender for Endpoint records a fixed set of events. A collection rule says: from these devices, send me these events too. Use one when a question cannot be answered from the normal data.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Normal data</th><th>Custom data collection</th><th>Windows connector</th></tr></thead><tbody>
${row(TL, 'What', 'What Microsoft chose', 'Extra events that you choose', 'The Windows event log, with the connector Windows Security Events via AMA')}
${row(TL, 'Table', '<code>DeviceProcessEvents</code> and others', '<code>DeviceCustomProcessEvents</code> and others', '<code>SecurityEvent</code>')}
${row(TL, 'Kept in', 'Defender', 'Your Sentinel workspace', 'Your Sentinel workspace')}
${row(TL, 'Collected by', 'The Defender sensor', 'The Defender sensor', 'Azure Monitor Agent')}
${row(TL, 'Extra cost', 'No', 'Yes, for each row in Sentinel', 'Yes, for each row in Sentinel')}
</tbody></table></div>
<p>One rule may collect <b>75,000 events from one device in 24 hours</b>. Then this rule stops on this device until the window moves on.</p>
<div data-w="ask" data-d="askCap"></div>
<p>So a good rule is narrow in two ways: only the events you need, and only the devices you need. You choose devices by a <b>tag</b>, a label on a device. A manual tag is typed by a person. A dynamic tag is set by a rule, and only this kind works here.</p>
<div data-w="collector" data-d="coll"></div>
<div class="callout note"><b>Older study material</b> may call this a preview with a limit of 25,000 events. It has been a normal feature since May 2026, with 75,000.</div>` },
    { id: 'setup', title: 'Set up a collection rule', covers: [2], html: `
<p class="lede">Prepare the tag first. Then make the rule, try it on a few devices, and count.</p>
<p>A rule fills one of five tables:</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Question</th><th>Table</th></tr></thead><tbody>
${[['Which programs started or stopped?', 'Process'], ['Which library (DLL) did a program load?', 'ImageLoad'], ['Who opened or changed a file?', 'File'], ['Which addresses and ports did a program use?', 'Network'], ['What did PowerShell run?', 'Script']].map(([q, t]) => row(['', 'Table'], q, `<code>DeviceCustom${t}Events</code>`)).join('')}
</tbody></table></div>
<h3>What you need, and the steps</h3>
<ul class="dense">
<li>Defender for Endpoint <b>Plan 2</b>, and <b>one</b> connected Microsoft Sentinel workspace.</li>
<li>Windows 10 or 11 with client version 10.8805 or later, or Windows Server 2019 or later.</li></ul>
<ol class="dense">
<li>Make the dynamic tag: <b>Settings &gt; Microsoft Defender XDR &gt; Asset Rule Management</b>. It can take an hour before devices have it.</li>
<li>Open <b>Settings &gt; Endpoints &gt; Rules &gt; Custom Data Collection</b>, and select the workspace at the top right. You must do this even if the workspace is connected already.</li>
<li>Select <b>Create rule</b>. Give it a name, a table, an action, and conditions.</li>
<li>Choose the devices: all client devices, or those with the dynamic tag. Then submit. The rule reaches them in 20 minutes to 1 hour.</li></ol>
<div class="callout trap"><b>Exam trap</b> A <b>data collection rule</b> is something else. It tells the Azure Monitor Agent what to send. Lesson 1.3b is about those.</div>
<details class="deep"><summary>Count what each rule collects</summary><div>
<p>Run this in advanced hunting, with the ID of one test device:</p>
<div data-w="kqlcode" data-d="collects"></div></div></details>
<details class="deep"><summary>When no events arrive</summary><div><ul class="dense">
<li>Wait up to an hour, then check that the device has the dynamic tag and that the tag rule has run.</li>
<li>Check the version of Windows and of the client.</li>
<li>Look for exclusions on the sensor. They can prevent collection. Some devices need a restart.</li>
<li>Events that stop during the day mean that the limit is reached. Make the condition narrower.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'EDR in block mode does not make attack surface reduction rules or indicators work next to another antivirus.',
    'A block of a website needs Custom network indicators and network protection in block mode.',
    'The Intune connection has two switches, one in each portal.',
    'Live response has a separate switch for servers.',
    'Indicators do not take ranges of addresses.',
    'An antivirus exclusion does not stop alerts. That takes alert tuning or an Allow indicator.',
    'Custom data collection accepts dynamic tags, not manual ones.',
    'Custom data collection is not a data collection rule. That belongs to the Azure Monitor Agent.',
  ],
  cards: [
    ['Which feature cleans up after a breach when another antivirus is active?', 'EDR in block mode.'],
    ['What does Custom network indicators make possible?', 'Indicators for IP addresses, URLs, and domains.'],
    ['Which mode must network protection have for a domain block to work?', 'Block mode.'],
    ['How do you pause tamper protection for a test on one device?', 'With troubleshooting mode. It ends after four hours.'],
    ['Where must you turn on the connection between Defender and Intune?', 'In both portals.'],
    ['Which device discovery mode does Contain device need?', 'Standard.'],
    ['How many indicators can one tenant have?', '15,000'],
    ['Which two actions does a certificate indicator have?', 'Allow, and Block and remediate.'],
    ['Which indicator blocks all versions of one vendor\'s program?', 'A certificate indicator.'],
    ['Why is a file hash a weak way to forbid a program?', 'Each new version has a new hash.'],
    ['Indicator or web content filtering: all gambling sites?', 'Web content filtering.'],
    ['What does a web content filtering policy without categories do?', 'It only reports. It blocks nothing.'],
    ['Allow indicator against a blocked category: which wins?', 'The Allow indicator.'],
    ['What skips a folder in the automation folder exclusions?', 'Automatic investigation only. Antivirus still scans it.'],
    ['What is custom data collection?', 'Rules that send extra events from chosen devices to Microsoft Sentinel.'],
    ['How many events can one collection rule take from one device?', '75,000 in 24 hours.'],
    ['What happens when a collection rule reaches its limit?', 'It stops on that device until the window moves on. Other rules go on.'],
    ['Which kind of tag can a collection rule use?', 'A dynamic tag.'],
    ['Where do you make a dynamic tag?', 'Settings, Microsoft Defender XDR, Asset Rule Management.'],
    ['Which table shows what PowerShell ran, in custom data collection?', 'DeviceCustomScriptEvents'],
  ],
  quiz: [
    { q: 'All laptops use another company\'s antivirus, and Defender Antivirus is passive. You want Defender for Endpoint to remove harmful files that the other product misses. What do you turn on?', o: ['Attack surface reduction rules', 'EDR in block mode', 'Allow or block file', 'Tamper protection'], a: 1, why: 'It acts on what is found after a breach, also in passive mode. The rules and file blocking need Defender Antivirus to be active.' },
    { q: 'You add a block indicator for a domain. Computers with Chrome still open the site. Custom network indicators is on. What do you check next?', o: ['Whether web content filtering has a policy', 'Whether network protection is in block mode', 'Whether device discovery is in Standard mode', 'Whether the device has live response'], a: 1, why: 'Outside Edge, network protection does the blocking. In audit mode it lets the user through.' },
    { q: 'Sign-in rules should refuse devices that Defender calls risky. The rule exists, but risky devices still get in. What is the first thing to check?', o: ['The Intune connection in Defender and in Intune', 'The severity of the alerts on those devices', 'The web content filtering policy of the devices', 'The device group that the laptops belong to'], a: 0, why: 'The risk travels from Defender through Intune. The connection must be on at both ends.' },
    { q: 'An analyst runs a signed script in live response on a laptop, and it works. On a server the session does not even open. What is missing?', o: ['The permission for advanced live response', 'The setting for unsigned scripts', 'The setting for live response on servers', 'An indicator that allows the script'], a: 2, why: 'Servers have their own switch. The role is enough, because the same person can do it on a laptop.' },
    { q: 'A forbidden tool gets a new version each week. All versions are signed by the same vendor. Which indicator needs the least work?', o: ['The file hash of each new version', 'The vendor\'s certificate, with Block and remediate', 'The vendor\'s web address, with Block and remediate', 'The IP address of the vendor\'s download server'], a: 1, why: 'The signature stays the same when the file changes. Block and remediate does not exist for web addresses.' },
    { q: 'You must block 256 addresses, 198.51.100.0 to 198.51.100.255, with indicators in Defender for Endpoint. What is true?', o: ['One indicator with 198.51.100.0/24 is enough', 'One indicator with 198.51.100.* is enough', 'Each address needs an indicator of its own', 'Addresses can only be blocked with web content filtering'], a: 2, why: 'Indicators do not take ranges or wildcards. For a whole range, a firewall is the better tool.' },
    { q: 'Web content filtering blocks the category Leisure. The marketing team needs one site in it. How do you solve this with the least risk?', o: ['Take Leisure out of the policy', 'Add an Allow indicator for the site', 'Add an antivirus exclusion for the browser', 'Set network protection to audit mode'], a: 1, why: 'An Allow indicator is stronger than the filter and covers one site only. The other answers open much more.' },
    { q: 'You excluded a program from antivirus scans. It still raises alerts in the portal. Why?', o: ['The exclusion works only after 24 hours', 'The program is signed by an unknown vendor', 'Antivirus exclusions must be set for each user', 'Antivirus exclusions do not stop the sensor'], a: 3, why: 'The sensor (EDR) watches behavior and is not part of the scan. Use alert tuning if the activity is harmless.' },
    { q: 'You add a folder to the automation folder exclusions. A user puts a virus there. What happens?', o: ['Nothing looks at the folder any more', 'Antivirus still finds the file', 'The file is uploaded for analysis', 'The device is isolated'], a: 1, why: 'This list only makes automatic investigation skip the folder. It is not an antivirus exclusion.' },
    { q: 'A collection rule gathers file events from a busy server. Every day the events stop at about 14:00 and start again later. What is the best fix?', o: ['Install the Defender sensor again', 'Give the server a manual tag', 'Narrow the condition to the folder you need', 'Connect a second Sentinel workspace'], a: 2, why: 'The rule reaches 75,000 events and pauses. Fewer events per day keep it running. Only one workspace is possible.' },
    { q: 'You make a rule for custom data collection. The tag "Finance", which the help desk typed on 20 devices, cannot be used. What do you do?', o: ['Make a dynamic tag that uses the manual tag as its condition', 'Type the tag again, on the page of each device', 'Move the 20 devices into a device group with the same name', 'Choose all client devices and filter in the query'], a: 0, why: 'Only dynamic tags can be the scope, and a dynamic tag may be based on a manual one. Collecting from everything costs more.' },
    { q: 'Where do you look for the events that a custom data collection rule gathered?', o: ['In the device timeline only', 'In DeviceEvents, in Defender', 'In DeviceCustom tables, in the Sentinel workspace', 'In SecurityEvent, in the Sentinel workspace'], a: 2, why: 'There are five DeviceCustom tables. SecurityEvent holds the Windows event log, which another connector sends.' },
    { q: 'What do you need before you can use custom data collection? (Choose two.)', o: ['A connected Sentinel workspace', 'The Azure Monitor Agent on each device', 'Defender for Endpoint Plan 2', 'A data collection rule in Azure', 'EDR in block mode'], a: [0, 2], why: 'The Defender sensor collects the events itself. The agent and its data collection rules belong to a different way of collecting.' },
    { q: 'An administrator must turn off real-time protection on one laptop for an hour, to test an app. Tamper protection stops the change. What should they use?', o: ['A Group Policy for that one laptop', 'Troubleshooting mode for that laptop', 'An Allow indicator for the app', 'Tamper protection off for the tenant'], a: 1, why: 'It pauses the protection on one device and ends by itself. A Group Policy change is ignored, and turning it off for everyone is far too much.' },
  ],
};
