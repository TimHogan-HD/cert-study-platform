// Lesson 1.1c: endpoint security policies and attack surface reduction (ASR) rules.
import { rollout } from './fig-1-1c.js';
const C = { audit: '#3451d1', warn: '#d4890b', block: '#c8333b', off: '#5b6475', app: '#0e9f8e', net: '#8e4ec6' };
const LS = 'Block credential stealing from the Windows local security authority subsystem', OF = 'Block all Office applications from creating child processes', EM = 'Block executable content from email client and webmail', PS = 'Block process creations originating from PSExec and WMI commands', OB = 'Block execution of potentially obfuscated scripts', US = 'Block untrusted and unsigned processes that run from USB';

const data = {
    audited: { q: 'DeviceEvents\n| where ActionType startswith "Asr" and ActionType endswith "Audited"\n| summarize Hits = count(), Devices = dcount(DeviceId)\n    by ActionType, InitiatingProcessFileName, FolderPath\n| order by Hits desc' },
  start: {
    problem: 'Attackers send Word files that start PowerShell. One Defender rule stops that on all 600 laptops. But a good program may do the same, and tomorrow is payday. How do you stop the attack, but not the payroll?',
    idea: 'An attack surface reduction rule judges an <b>action</b>, not a program. Good programs sometimes do the same action as bad ones. So let the rule <b>watch first</b>, and block later.',
    points: ['Watching stops nothing. It shows who does this for a good reason.', 'Then block, and leave out only those.'],
    know: ['Explain why a rule can stop an attack that no antivirus knows', 'Read audit events and decide what a block would break', 'Choose a mode and the smallest exclusion for each rule', 'Find out why a policy did not reach a device'],
  },
  askAudit: {
    q: 'A company has had all rules in audit mode for a year. The manager says: "We are protected, and nobody complains." A Word macro starts PowerShell. What happens?',
    o: [
      ['It is stopped, and the user sees no message', false, 'Look at the first column of the table. What happens to the risky action in audit mode?'],
      ['It runs, and an event is written', true, 'Audit only takes notes. Nobody complains because nothing is ever stopped, and that includes attacks. Audit is a test with an end date, not a protection.'],
      ['The user gets a message and can unblock it', false, 'In that mode the action is stopped first. Does anyone in this company ever see a message?'],
      ['It is stopped the second time, after the rule has learned', false, 'The rules do not learn. They do what the mode says, each time. What does this mode say?'],
    ],
  },
  askPassive: {
    q: 'A laptop has another company\'s antivirus, and EDR in block mode is on. The policy arrived, with the Office rule set to Block. A macro still starts PowerShell. Why?',
    o: [
      ['The part that enforces the rules is not active', true, 'Defender Antivirus carries out the rules. Here it is passive, because another antivirus took its place. EDR in block mode cleans up after a breach, but does not enforce them.'],
      ['The rule needs a virus in the file to act', false, 'Then it would be an ordinary antivirus scan. What does the rule look at instead: the file, or the action?'],
      ['The other antivirus has its own list of exclusions', false, 'It has, but the rules do not read that list. Which product has to carry them out?'],
    ],
  },
  example: {
    title: 'A rule about PDF files', q: 'The rule <b>Block Adobe Reader from creating child processes</b> stops the PDF reader from starting other programs. Three weeks in audit mode gave 350 events on 9 devices. This case is made up.',
    rows: [
      ['350 events.', 'Tempting: "So many! This rule is not for us." But the number says only how <b>often</b> it happens, not whether anyone needs it.', 'Group the events by the program that was started.'],
      ['349 times it was <code>SignPad.exe</code>. The legal team signs contracts with it.', 'One program, one good reason. The rule need not stay off for that. An exclusion from <b>all</b> rules would give more freedom than needed.', 'Exclude SignPad.exe, for this rule only.'],
      ['Once, the reader started PowerShell, on a laptop in sales.', 'A rare event is easy to miss below 349 others. No PDF needs PowerShell. And audit stopped nothing, so it <b>ran</b>.', 'Investigate that laptop today, before you go on with the rollout.'],
      ['Nothing else is in the list.', 'You now know what a block would break: only something that you have excluded.', 'Set the rule to Block for the first group of devices.'],
    ],
    end: 'group by program, ask if anyone needs it, make the smallest exception, and look closely at the event that fits nothing.',
  },
  askGone: {
    q: 'You exclude a program from a rule. The next day its audit events are gone. A colleague says: "Good, it no longer does anything risky." Is that so?',
    o: [
      ['Yes, the exclusion changed how the program works', false, 'An exclusion is a note for the rule, not for the program. Who behaves differently now?'],
      ['No, the events are only delayed until the program restarts', false, 'A restart is when an exclusion begins to count. Which events do you expect after that?'],
      ['No, the rule has stopped looking at it', true, 'The program acts as before, but leaves no event, audited or blocked. If an attacker replaces that file, the rule stays silent. Keep each exclusion small, and have a reason.'],
    ],
  },
  askConflict: {
    q: 'One Intune policy sets a rule to Audit, and another sets the same rule to Block. Both reach the same laptop. What does the laptop do?',
    o: [
      ['It uses Block, because the stricter one is safer', false, 'That sounds sensible, but Intune does not know if you wanted safety or a test. What does it do when it cannot know?'],
      ['It uses the policy that arrived last', false, 'Then the result would change by chance. Look at the table: what happens to a setting that two Intune policies disagree about?'],
      ['It drops both policies completely', false, 'That was so in the past. Today, the parts that agree are still applied. What about the one that does not?'],
      ['It gets neither value for this rule', true, 'Intune does not guess. It holds back this one setting and applies the rest, so the rule may be missing. Let only one policy set each rule.'],
    ],
  },
  recall: { id: '11c', items: [
    ['Why can a rule stop an attack that no antivirus knows?', 'It does not ask if the file is bad. It asks if any program should do this. Word has no reason to start PowerShell, whatever the file is.'],
    ['Why do you begin with audit mode, and why must it end?', 'It shows which good programs a block would stop. But it stops no attack either, so it protects nobody.'],
    ['An audit shows 4,000 events for a rule. How do you decide?', 'Not by the number. Group by program, and ask for each one what breaks if it is stopped. If nothing breaks, block, even if it is noisy.'],
    ['Why is an exclusion for one rule better than one for all rules?', 'The program needs one exception. With an exclusion for all rules, an attacker who takes over that program is free of all 19.'],
    ['A policy says Block, and the device does not block. What do you check?', ['Three things:', 'Is Defender Antivirus the active antivirus?', 'Does a Group Policy set something else?', 'Do two Intune policies disagree?']],
  ] },
  way: {
    title: 'How a policy reaches a laptop', rows: [
      ['Write', 'You make an endpoint security policy', 'In the Defender portal or in the Intune portal. Both show the <b>same</b> policies.', C.audit],
      ['Assign', 'You choose who gets it', 'With a group from Microsoft Entra ID, not with a Defender device group.', C.net],
      ['Check in', 'The device asks for its policies', 'A device that Defender manages asks every 90 minutes. <b>Policy sync</b> on the device page brings that down to about 10 minutes.', C.off],
      ['Apply', 'Windows follows the settings', 'If a Group Policy sets the same thing in another way, Group Policy wins, unless you change that.', C.block],
      ['Watch', 'You read what the policy did', 'Reports, hunting, and the event log on the device show what was blocked.', C.app],
    ],
    end: 'So a change takes time, and it can fail at several points.',
  },
  modes: {
    title: 'Modes of a rule', layout: 'chips',
    cmp: { cols: ['The risky action', 'The user sees', 'You see', 'Number in scripts'], rows: [
      ['Runs', 'Nothing', 'Nothing', '0'],
      ['Runs', 'Nothing', 'An event', '2'],
      ['Is stopped, but can be unblocked for 24 hours. In new versions, an administrator must approve', 'A message with Unblock', 'An event', '6'],
      ['Is stopped', 'A message, for most rules', 'An event, and for some rules an alert', '1'],
    ] },
    items: [
      { k: 'Off', color: C.off, text: '<b>Not configured</b> (5) looks the same on a device, with one difference: it does not conflict with another policy. Off can.' },
      { k: 'Audit', color: C.audit, text: 'A rehearsal. It answers one question: what would break if this rule blocked?' },
      { k: 'Warn', color: C.warn, text: 'Since platform version 4.18.26060, an <b>administrator must approve</b> the unblock. Older material says that the user decides alone. Two rules have no Warn mode: the one about password theft, and the one about Office putting code into other programs.' },
      { k: 'Block', color: C.block, text: 'The goal for every rule. The three <b>standard protection rules</b> may start here. Test the others in audit mode first.' },
    ],
  },
  check: {
    title: 'What would a rule about scripts touch?', tasks: [
      { id: '11c-who', t: 'Who starts PowerShell', q: 'You are about to test a rule about scripts. First find out <b>which programs start PowerShell</b>. Count the starts and the devices for each starting program (<code>InitiatingProcessFileName</code>).', s: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| summarize Starts = count() by InitiatingProcessFileName', a: 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| summarize Starts = count(), Devices = dcount(DeviceName) by InitiatingProcessFileName', need: ['Starts', 'Devices', 'InitiatingProcessFileName'], hint: 'Add <code>, Devices = dcount(DeviceName)</code> after <code>count()</code>.', note: 'taskeng.exe is the daily inventory, on 8 devices. BackupAgent.exe is the backup, on one. RemoteSupport.exe is the attack. The first two are the ones to protect with an exclusion, if a rule touches them.' },
      { id: '11c-pilot', t: 'A pilot group', q: 'Start with a few devices. The finance laptops carry the manual tag <code>Finance</code>. <b>List their names, each once.</b>', s: 'DeviceInfo\n| where ', a: 'DeviceInfo\n| where DeviceManualTags has "Finance"\n| distinct DeviceName', hint: '<code>| where DeviceManualTags has "Finance"</code>, then <code>| distinct DeviceName</code>.', note: 'Four laptops. They use the payroll add-in, so if something breaks, it breaks here first and for few people.' },
    ],
  },
  roll: {
    title: 'Three weeks of audit are over. What may block now?',
    rules: [
      { t: LS, n: '4,120 events, 14 devices.', found: 'Nearly all come from the browser updater. It touches the memory where Windows keeps passwords, does not need to, and updates fine without it.', ex: 'the browser updater', attack: 'A tool copies passwords from memory', app: 'Browser updates', noWarn: true, breaks: false, opens: false, want: ['block', 'none'], why: { audit: 'This is a standard protection rule, and it is known to be noisy. The number looks bad, but nothing breaks when it blocks.', rule: 'Browser updates work without it. An exclusion you do not need is only a hole.', all: 'Browser updates work without it. This opens all 19 rules for the updater.' } },
      { t: OF, n: '61 events, 4 devices.', found: 'All of them are Excel starting <code>PayExport.exe</code>, the payroll add-in of the finance team.', ex: 'PayExport.exe', attack: 'A Word macro starts PowerShell', app: 'The payroll run', breaks: true, opens: false, want: ['block', 'rule'], why: { audit: 'You know the one good program. Leave it out for this rule and block the rest. In audit mode, the macro still runs.', warn: 'The payroll team would need an administrator every 24 hours. A known program deserves an exclusion.', none: 'Payroll stops working. The audit told you so 61 times.', all: 'It works, but now none of the 19 rules watches PayExport.exe. If someone replaces that file, nothing stops it.' } },
      { t: EM, n: '3 events, 3 devices.', found: 'Three people opened a script in a junk message. No business program appears.', ex: 'the attachment folder', attack: 'Someone opens a script from an email', app: 'Normal attachments, such as Word and PDF files', breaks: false, opens: true, want: ['block', 'none'], why: { audit: 'Three weeks without a single good program: nothing would break. In audit mode, those three scripts ran.', warn: 'Nobody needs to run a script from an email. There is no reason to offer a way around.', rule: 'This is the folder that the attack uses. The rule would protect nothing.', all: 'This is the folder that the attack uses. No rule would look at it any more.' } },
      { t: PS, n: '2,900 events, 14 devices.', found: 'They come from the client of Configuration Manager, which installs updates on all computers. It works through WMI, the part of Windows for managing computers from a distance.', ex: 'its client folder', attack: 'svc-backup starts a program on FILE-01 from a distance', app: 'Software updates', breaks: true, opens: true, want: ['audit', 'none'], why: { warn: 'Updates run at night. Nobody is there to ask for an unblock, so they fail.', block: 'Microsoft says not to use this rule with Configuration Manager. Updates would stop on every computer.', rule: 'In audit mode nothing is stopped, so there is nothing to exclude. You would only lose the events of that folder.', all: 'That opens all 19 rules for a program that can install software everywhere.', 'block-rule': 'Microsoft says not to use this rule with Configuration Manager. Its client needs WMI in many places.' } },
      { t: OB, n: '18 events, 1 device.', found: 'All of them are <code>C:\\Backup\\start.ps1</code> on FILE-01, the script of the backup program. The vendor hides its code on purpose.', ex: 'start.ps1', attack: 'RemoteSupport.exe runs a hidden command', app: 'The nightly backup', breaks: true, opens: false, want: ['block', 'rule'], why: { audit: 'One known script on one server is easy to leave out. Without Block, the hidden command on AP-LT-07 runs too.', warn: 'The backup starts at night. Nobody is there to ask for an unblock.', none: 'The backup stops. You will find out on the day you need it.', all: 'It works, but the script needs an exception from this rule only.' } },
      { t: US, n: '27 events, 6 devices.', found: 'Service technicians run small tools from USB sticks: 11 different ones, new ones every week. They are needed, and there is no pattern to exclude.', ex: 'drive E:\\', attack: 'Someone plugs in a USB stick that they found', app: 'The technicians\' tools', breaks: true, opens: true, want: ['warn', 'none'], why: { audit: 'Audit stops nobody, so the found stick runs as well.', block: 'This stops the technicians, and you cannot name their tools in advance.', rule: 'Every stick can be drive E. This turns the rule off for the case it is made for.', all: 'Every stick can be drive E. This turns all rules off for it.' } },
    ],
    done: 'Five of six attacks are stopped, and nothing important breaks. The sixth rule stays in audit mode, so watch for remote program starts with a detection rule instead.',
    end: 'The audit numbers are invented for this exercise. The rule names, and what the rules can and cannot do, are the real ones.',
  },
  match: {
    title: 'Which rule stops it?', pairs: [
      ['A Word macro starts PowerShell', 'Block all Office applications from creating child processes'],
      ['A tool reads passwords from memory', 'Block credential stealing from the Windows local security authority subsystem'],
      ['An attacker brings a driver with a known hole', 'Block abuse of exploited vulnerable signed drivers'],
      ['A program starts on another server through PsExec', 'Block process creations originating from PSExec and WMI commands'],
      ['A script on the Exchange server lets the attacker in', 'Block Webshell creation for Servers'],
      ['The attacker restarts the computer without its security tools', 'Block rebooting machine in Safe Mode'],
    ],
  },
  tool: {
    title: 'Attack surface reduction rule, or something else?', items: [
      { q: 'Unknown programs must not change files in the folder Documents.', o: ['Attack surface reduction rule', 'Controlled folder access', 'Device control'], a: 1, why: 'It protects folders. The rules look at risky actions, not at places.' },
      { q: 'No program at all may contact an address that is known to be bad.', o: ['Web content filtering', 'App Control for Business', 'Network protection'], a: 2, why: 'It works for every program. Web content filtering is about categories of sites.' },
      { q: 'Only programs on an approved list may run on the payment computers.', o: ['App Control for Business', 'Attack surface reduction rule', 'Controlled folder access'], a: 0, why: 'A list of what is allowed is the strictest way. The rules block certain behavior and let the rest run.' },
      { q: 'USB storage must not work at all.', o: ['The rule about untrusted USB processes', 'Device control policy', 'A firewall rule'], a: 1, why: 'The rule only stops unsigned programs that run from a stick. Device control decides about the stick itself.' },
      { q: 'Office may keep its macros, but a macro must not start other programs.', o: ['Attack surface reduction rule', 'Antivirus policy', 'App Control for Business'], a: 0, why: 'This is a behavior, and there is a rule for exactly this one.' },
    ],
  },
  wiz: {
    title: 'Make the policy', fields: [
      { k: 'plat', t: 'Platform', o: [['win', 'Windows'], ['mac', 'macOS'], ['lin', 'Linux']] },
      { k: 'tpl', t: 'Template', o: [['av', 'Defender Antivirus'], ['asr', 'Attack surface reduction rules'], ['edr', 'Endpoint detection and response'], ['dev', 'Device control']] },
      { k: 'std', t: 'Three standard protection rules', o: [['audit', 'Audit'], ['block', 'Block'], ['off', 'Off']] },
      { k: 'oth', t: 'All other rules', o: [['audit', 'Audit'], ['block', 'Block'], ['off', 'Off']] },
      { k: 'to', t: 'Assign to', o: [['pilot', 'Entra group: Pilot, 12 laptops'], ['all', 'Entra group: All laptops'], ['mde', 'Defender device group: Pilot']] },
      { k: 'old', t: 'Group Policy that sets the same rules', o: [['keep', 'Keep it, as a second safety'], ['gone', 'Remove those settings']] },
    ],
    tasks: [
      { id: '11c-first', t: 'First step', q: 'Contoso Freight buys a small company. Its laptops do not use Configuration Manager and never used these rules, except for an old Group Policy that sets some of them to Off. <b>Make the first policy, as Microsoft recommends.</b>', start: { plat: 'win', tpl: 'av', std: 'audit', oth: 'block', to: 'mde', old: 'keep' }, want: { plat: 'win', tpl: 'asr', std: 'block', oth: 'audit', to: 'pilot', old: 'gone' }, why: { plat: 'The rules exist only for Windows.', tpl: 'The antivirus policy is about scans. The rules have a template of their own.', std: 'These three rarely break anything. Microsoft says they can block from the start.', oth: 'You do not know yet what would break. Collect events first, then block.', to: 'A policy goes to an Entra group, and the first ring should be small.', old: 'By default Group Policy wins, so those rules would stay off.' }, note: 'After a few weeks of audit events come the exclusions, and then Block, one group of devices after the other.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const Y = 'Yes', N = '<b>No</b>', AL = ['', 'Helps against', 'Antivirus exclusions', 'Alert'], KP = ['', 'What it sets'], EV = ['', 'Means'], CF = ['', 'What happens'];

export default {
  id: '1-1c', minutes: 50, widgets: { rollout },
  summary: 'Send protection settings to devices with a policy. Then roll out attack surface reduction rules that stop common attacks, without breaking the payroll.',
  sections: [
    { id: 'policies', title: 'Endpoint security policies', covers: [0], html: `
<p class="lede">A policy is a set of protection settings that you write once for many devices. You do not push it: each device comes and asks.</p>
<div data-w="steps" data-d="way"></div>
<p>There is one kind of policy for each part of the protection:</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Policy</th><th>What it sets</th></tr></thead><tbody>
${row(KP, 'Defender Antivirus, and antivirus exclusions', 'Scans, cloud protection, and what to skip')}
${row(KP, '<b>Attack surface reduction rules</b>', 'Risky actions to stop. The rest of this lesson')}
${row(KP, 'Endpoint detection and response', 'How the Defender sensor works')}
${row(KP, 'Firewall, and firewall rules', 'Which network traffic may pass')}
${row(KP, 'Device control', 'USB sticks and other devices. Only for devices that are enrolled in Intune')}
${row(KP, 'Windows Security experience', 'Tamper protection, and what users see in the Windows Security app')}
${row(KP, 'Defender update controls', 'How fast devices get new versions')}
</tbody></table></div>
<h3>Where it is, and who may</h3>
<ul class="dense">
<li>In the Defender portal, open <b>Endpoint security policies</b>. In Intune, it is <b>Endpoint security</b>.</li>
<li>You need <b>Core security settings (manage)</b>, or the Intune role Endpoint Security Manager, and access to all devices.</li>
<li>Scope tags and filters can be set only in Intune.</li>
<li>A device that is <b>not in Intune</b> can get the policies too, through <b>security settings management</b>. You must turn it on in <b>both</b> portals.</li></ul>
<details class="deep"><summary>Set up security settings management</summary><div><ul class="dense">
<li>In Defender: <b>Settings &gt; Endpoints &gt; Configuration management &gt; Enforcement scope</b>. In Intune: allow Defender for Endpoint to enforce the security settings.</li>
<li>For a first test, choose <b>On tagged devices</b> and give a few devices the tag <code>MDE-Management</code>.</li>
<li>Domain controllers have a switch of their own.</li></ul></div></details>` },
    { id: 'rules', title: 'What a rule does', covers: [0], html: `
<p class="lede">Antivirus asks: is this file bad? An attack surface reduction (ASR) rule asks: should any program do <b>this</b>?</p>
<ul><li><b>Example:</b> Word is a good program, but it has no reason to start PowerShell. A rule can stop that, even if no virus is found.</li>
<li><b>Like a back door in a shop:</b> "Nobody goes out this way" stops a thief, without knowing the thief's face.</li></ul>
<p>But first you want to know who uses that door every day. So a rule has modes:</p>
<ul><li><b>Audit:</b> only watch the door.</li>
<li><b>Warn:</b> let someone through who asks.</li>
<li><b>Block:</b> lock it.</li></ul>
<div data-w="explorer" data-d="modes"></div>
<ul><li><b>Not configured</b> (number 5) works like Off, but it does not conflict with another policy.</li>
<li><b>No Warn mode:</b> the rule about password theft, and the one about Office putting code into other programs.</li>
<li><b>Older Windows:</b> versions before Windows 10 1809 treat Warn as Block.</li></ul>
<div data-w="ask" data-d="askAudit"></div>
<p>The rules exist for Windows only, and Defender Antivirus carries them out. It must be the active antivirus, with real-time protection on.</p>
<div data-w="ask" data-d="askPassive"></div>
<div data-w="matcher" data-d="match"></div>` },
    { id: 'audit', title: 'Read the audit events', covers: [0], html: `
<p class="lede">Audit mode writes down what a rule would have stopped. It answers one question: who needs this door?</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Event number on the device</th><th>Means</th></tr></thead><tbody>
${row(EV, '<code>1121</code>', 'A rule blocked something')}
${row(EV, '<code>1122</code>', 'A rule in audit mode <b>would have</b> blocked something')}
${row(EV, '<code>1129</code>', 'A user went on after a warning')}
${row(EV, '<code>5007</code>', 'A setting changed')}
</tbody></table></div>
<p>You can read the same events in the Defender portal:</p>
<ul><li><b>Advanced hunting:</b> they are in the table <code>DeviceEvents</code>.</li>
<li><b>Action types</b> start with <code>Asr</code> and end with <code>Audited</code>, <code>Blocked</code>, or <code>WarnBypassed</code>, such as <code>AsrOfficeChildProcessAudited</code>.</li>
<li><b>Without a query:</b> <b>Reports &gt; Endpoints &gt; Attack surface reduction rules</b> shows the detections, and the mode of each rule on each device.</li></ul>
<div data-w="kqlcode" data-d="audited"></div>
<p>The query groups by program, because the total says little. This is how an analyst reads such a list:</p>
<div data-w="worked" data-d="example"></div>
<p>The practice data is from before Contoso Freight turned the rules on, so it has no such events. You can still find programs that a rule would touch.</p>
<div data-w="kql" data-d="check"></div>
<details class="deep"><summary>More about the events</summary><div><ul class="dense">
<li>On the device: Event Viewer, log <b>Microsoft-Windows-Windows Defender/Operational</b>.</li>
<li>Two neighbors in the same log: 1123 and 1124 are controlled folder access, 1125 and 1126 are network protection.</li>
<li>The rules themselves need no special license. The report needs Defender for Endpoint Plan 2 or Defender for Business, and hunting needs Plan 2.</li>
<li>The rule about web shells has no action type in hunting.</li>
<li>An excluded program leaves <b>no</b> event at all.</li></ul></div></details>` },
    { id: 'rollout', title: 'Roll out the rules', covers: [0], html: `
<p class="lede">For each rule, ask two questions. What breaks if it blocks? What gets through if it does not?</p>
<ul><li><b>An exclusion is a key to one locked door.</b> Give it to the baker who comes through there each morning.</li>
<li><b>Do not add the keys to all the other doors.</b></li>
<li><b>If anyone could use the key,</b> do not make one. An example is a whole folder for downloads.</li></ul>
<div data-w="ask" data-d="askGone"></div>
<div data-w="rollout" data-d="roll"></div>
<div class="callout note"><b>Which exclusion?</b> Every rule follows an exclusion for that rule, and a global one for all rules. An <b>antivirus</b> exclusion for a folder helps with some rules only. The table below says which.</div>` },
    { id: 'all', title: 'All 19 rules', covers: [0], html: `
<p class="lede">You do not have to learn the list by heart. Read it as the path of an attacker, and ask which step each rule takes away.</p>
<ol><li><b>Get in</b> by email, document, script, or USB stick.</li>
<li><b>Steal</b> a password.</li>
<li><b>Move</b> to other computers.</li>
<li><b>Stay:</b> make sure that they can come back.</li>
<li><b>Turn off</b> the protection.</li></ol>
<p>The three <b>standard</b> rules rarely break anything, so they may block at once.</p>
<div class="scroll"><table class="t stk l11c-all"><thead><tr><th>Rule</th><th>Helps against</th><th>Follows antivirus exclusions</th><th>Alert when it blocks</th></tr></thead><tbody>
${[
  ['<b>Standard:</b> Block abuse of exploited vulnerable signed drivers', 'Drivers with known holes', Y, N], ['<b>Standard:</b> ' + LS, 'Password theft', N, N], ['<b>Standard:</b> Block persistence through WMI event subscription', 'Hidden ways to come back', N, Y],
  [OF, 'Macros', Y, N], ['Block Office applications from creating executable content', 'Macros', N, N], ['Block Office applications from injecting code into other processes', 'Macros', N, N], ['Block Win32 API calls from Office macros', 'Macros', Y, Y],
  ['Block Office communication application from creating child processes', 'Attacks through Outlook', N, N], [EM, 'Attachments', Y, 'Yes *'], ['Block Adobe Reader from creating child processes', 'Bad PDF files', N, 'Yes *'],
  [OB, 'Hidden scripts', Y, Y], ['Block JavaScript or VBScript from launching downloaded executable content', 'Downloads by scripts', Y, 'Yes *'], ['Block executable files from running unless they meet a prevalence, age, or trusted list criterion', 'Files that nobody knows', Y, N],
  [US, 'USB sticks', Y, Y], [PS, 'Moving to other computers', N, N], ['Block use of copied or impersonated system tools', 'Fake Windows tools', Y, N],
  ['Block rebooting machine in Safe Mode', 'Turning protection off', Y, N], ['Block Webshell creation for Servers', 'Back doors on Exchange servers', Y, N], ['Use advanced protection against ransomware', 'Ransomware', Y, Y],
].map(r => row(AL, ...r)).join('')}
</tbody></table></div>
<p>* Only if the cloud protection level is High plus or Zero tolerance. Older lists with 15 or 16 rules are out of date.</p>
<ul class="dense">
<li>Three rules also need <b>cloud protection</b>: prevalence, age, or trusted list; obfuscated scripts; and ransomware.</li>
<li>Do not block with the rule about <b>PSExec and WMI commands</b> where Configuration Manager is used, because its client works through WMI.</li>
<li>Be careful there with the rule about <b>WMI event subscription</b> too.</li></ul>
<div data-w="pick" data-d="tool"></div>` },
    { id: 'deploy', title: 'Send it out, and solve conflicts', covers: [0], html: `
<p class="lede">Start small, so that a mistake disturbs twelve people and not 600. And let only one place set the rules, because two places can disagree.</p>
<div data-w="form" data-d="wiz"></div>
<div class="scroll"><table class="t stk"><thead><tr><th>Two places set a rule</th><th>What happens</th></tr></thead><tbody>
${row(CF, 'Group Policy and Intune', 'Group Policy wins. The setting <code>MDMWinsOverGP</code> = 1 turns that around')}
${row(CF, 'Two Intune policies, different rules', 'They are added together')}
${row(CF, 'Two Intune policies, the same rule in two modes', 'That setting is held back, until you repair it')}
${row(CF, 'PowerShell on the device, and any policy', 'The policy wins')}
</tbody></table></div>
<div data-w="ask" data-d="askConflict"></div>
<p>Microsoft recommends an Intune policy. Configuration Manager, Group Policy, and PowerShell work too, with two limits:</p>
<ul class="dense">
<li><code>Add-MpPreference</code> adds a rule. <code>Set-MpPreference</code> <b>replaces the whole list</b>, so the other local rules are gone.</li>
<li>An exclusion for a single rule cannot be set with PowerShell or Configuration Manager. Use Intune, the Defender portal, or Group Policy.</li></ul>
<details class="deep"><summary>With PowerShell, on one test computer</summary><div>
<pre class="l11-q">Add-MpPreference
  -AttackSurfaceReductionRules_Ids d4f940ab-401b-4efc-aadc-ad5f3c50688a
  -AttackSurfaceReductionRules_Actions AuditMode</pre>
<ul class="dense"><li>In real use, type it on one line. The long number is the ID of the rule, here the one about Office child processes.</li>
<li>An exclusion counts from the next start of the program.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Attack surface reduction rules need Defender Antivirus as the active antivirus. EDR in block mode is not enough.',
    'Audit stops nothing, and the user sees nothing. Warn stops the action.',
    'Policies go to Entra groups, not to Defender device groups.',
    'Group Policy beats Intune by default.',
    'Set-MpPreference replaces the whole list of rules. Add-MpPreference adds to it.',
    'The rule about PsExec and WMI does not go together with Configuration Manager.',
    'An exclusion for one rule is better than one for all rules.',
    'An antivirus exclusion for a folder is ignored by several rules, such as the one about password theft.',
  ],
  cards: [
    ['What does an attack surface reduction rule look at?', 'At what a program does, not at whether the file is known to be bad.'],
    ['Which antivirus must be active for the rules to work?', 'Microsoft Defender Antivirus, with real-time protection on.'],
    ['Name the modes of a rule.', 'Not configured, Off, Audit, Warn, and Block.'],
    ['What does audit mode do?', 'The action runs, and an event says that the rule would have stopped it.'],
    ['How long does an unblock in Warn mode last?', '24 hours. In new versions an administrator must approve it.'],
    ['Which rules may go straight to Block?', 'The three standard protection rules.'],
    ['Name the three standard protection rules.', 'Vulnerable signed drivers, credential stealing from the local security authority, and persistence through WMI.'],
    ['Which event number means that a rule blocked something?', '1121'],
    ['Which event number does audit mode write?', '1122'],
    ['Which hunting table holds the events of these rules?', 'DeviceEvents, with action types that start with Asr.'],
    ['Which rule stops a macro that starts PowerShell?', 'Block all Office applications from creating child processes.'],
    ['Which rule should you avoid with Configuration Manager?', 'Block process creations originating from PSExec and WMI commands.'],
    ['How many rules are there?', '19'],
    ['One program breaks because of one rule. What do you add?', 'An exclusion for that rule only.'],
    ['What event does an excluded program leave?', 'None.'],
    ['Group Policy says Audit and Intune says Block. What does the device do?', 'Audit. Group Policy wins by default.'],
    ['Which setting lets Intune win over Group Policy?', 'MDMWinsOverGP = 1'],
    ['Where else do you see the policies of the Defender portal?', 'In Intune. They are the same policies.'],
    ['How often does a device managed by Defender ask for its policies?', 'Every 90 minutes. Policy sync makes it about 10 minutes.'],
    ['Which tag puts a device into a test of security settings management?', 'MDE-Management'],
  ],
  quiz: [
    { q: 'You set all attack surface reduction rules to Block. On laptops with another company\'s antivirus, macros still start PowerShell. Why?', o: ['The rules need Defender Antivirus to be active', 'The rules need an exclusion for the other antivirus', 'The rules need EDR in block mode as well', 'The rules start to work after 24 hours of audit'], a: 0, why: 'The rules are a part of Defender Antivirus. In passive mode they do nothing, and EDR in block mode does not change that.' },
    { q: 'An Excel add-in starts a helper program. After a rollout, the add-in fails. The team needs it today, with the smallest possible risk. What do you do?', o: ['Set the rule about Office child processes to Off', 'Exclude the helper program from all rules', 'Exclude the helper program from that one rule', 'Exclude the helper program from antivirus scans'], a: 2, why: 'All other rules still watch the program. Turning the rule off would let every macro start programs.' },
    { q: 'You want to know what a rule would stop, without disturbing anyone. Which mode do you use, and which event do you look for?', o: ['Warn, and event 1129', 'Audit, and event 1122', 'Block, and event 1121', 'Audit, and event 1121'], a: 1, why: 'Audit lets everything run and writes 1122. Warn stops the action and shows a message.' },
    { q: 'A company manages its computers with Configuration Manager. Which rule should stay out of Block mode?', o: ['Block executable content from email client and webmail', 'Block credential stealing from the Windows local security authority subsystem', 'Block process creations originating from PSExec and WMI commands', 'Block untrusted and unsigned processes that run from USB'], a: 2, why: 'The client of Configuration Manager works through WMI. Blocking it would stop software updates and more.' },
    { q: 'Intune sets a rule to Block. The laptop shows Audit, and a new sync changes nothing. What is the most likely cause?', o: ['The laptop is not in the right device group', 'A Group Policy sets the rule to Audit', 'The rule must be in Warn mode first', 'The device has not restarted since the change'], a: 1, why: 'Group Policy wins by default. Remove the setting there, or set MDMWinsOverGP to 1.' },
    { q: 'An administrator runs this on a test computer that had five local rules. What is the result?', x: 'Set-MpPreference\n -AttackSurfaceReductionRules_Ids <id>\n -AttackSurfaceReductionRules_Actions\n   Enabled', o: ['Six rules are set', 'Five rules are set, because the command fails', 'Six rules are set, but the new one is in audit mode', 'One rule is set'], a: 3, why: 'Set-MpPreference replaces the list. Add-MpPreference would have added a sixth rule.' },
    { q: 'You plan the first rollout of the rules to 600 laptops. What does Microsoft recommend?', o: ['All rules in Block, for a small pilot group', 'Standard rules in Block, all others in Audit, for a pilot group', 'All rules in Warn, for all 600 laptops at once', 'Standard rules in Audit, all others in Block, for a pilot group'], a: 1, why: 'The three standard rules rarely break anything. The others need a look at the audit events first.' },
    { q: 'You make a policy in the Defender portal. Where can you find it as well?', o: ['In Group Policy, as a new object', 'In Microsoft Sentinel, under Automation', 'In Intune, under Endpoint security', 'In Entra ID, under Conditional Access'], a: 2, why: 'Both portals show the same policies. A change in one is a change in the other.' },
    { q: 'You want to send a policy to the devices of the finance team. What do you assign it to?', o: ['A group in Microsoft Entra ID', 'A device group in Defender for Endpoint', 'A dynamic tag in Asset Rule Management', 'A site in Active Directory'], a: 0, why: 'Policies use Entra groups. Defender device groups are for access, indicators, and automation levels.' },
    { q: 'Technicians run new, unsigned tools from USB sticks every week. You must stop unknown programs from USB, but a technician must be able to go on after a check. Which mode fits the USB rule?', o: ['Audit', 'Block, with an exclusion for the USB drive', 'Warn', 'Not configured'], a: 2, why: 'Warn stops the program and offers an unblock, which an administrator approves in new versions. An exclusion for the drive would allow everything.' },
    { q: 'Which two statements about exclusions are right? (Choose two.)', o: ['An exclusion for one rule can be set in Intune', 'An excluded program still writes an audit event', 'Every rule follows antivirus exclusions for folders', 'An exclusion counts from the next start of the program', 'An exclusion for one rule can be set with PowerShell'], a: [0, 3], why: 'Excluded programs leave no event. Several rules ignore antivirus folder exclusions, and PowerShell can only set exclusions for all rules.' },
    { q: 'The rule about password theft wrote 4,000 audit events in a week, nearly all from a browser updater. What should you do?', o: ['Leave the rule in audit mode until the events stop', 'Set the rule to Block, because the noise is harmless', 'Exclude the browser from all rules, then set it to Block', 'Turn the rule off, and use web content filtering'], a: 1, why: 'Many programs touch that memory without needing it, and they work when it is blocked. This is a standard rule.' },
    { q: 'Only programs from an approved list may run on 20 payment computers. Everything else must be blocked, also harmless programs. What do you use?', o: ['All 19 attack surface reduction rules in Block mode', 'Controlled folder access for the program folders', 'App Control for Business', 'File indicators with the action Block execution'], a: 2, why: 'It allows a list and blocks the rest. The other tools block what is risky or known, and allow everything else.' },
    { q: 'Which query finds what the rules would have blocked during the test?', o: ['DeviceEvents, where ActionType starts with Asr and ends with Audited', 'DeviceProcessEvents, where ActionType is ProcessCreated and it failed', 'AlertInfo, where Title starts with Asr and Severity is Low', 'DeviceEvents, where ActionType starts with Asr and ends with Blocked'], a: 0, why: 'Audit events have action types such as AsrOfficeChildProcessAudited. Those that end with Blocked come from Block mode.' },
  ],
};
