// Lesson 1.1d: device groups, permissions and automation levels, automated investigation, and attack disruption.
import { ranker, LEVEL } from './fig-1-1d.js';
const C = { inv: '#3451d1', dis: '#c8333b', play: '#0e9f8e', mail: '#8e4ec6', off: '#5b6475', wait: '#d4890b' };
const starts = p => v => v.n.startsWith(p), at = (x, k) => x.who === k;

const data = {
  start: {
    problem: 'It is Sunday, 02:00. A program on a laptop begins to encrypt the files on a server. The first analyst arrives at 08:00. Defender could stop it within minutes, without asking anyone. But the same automation could also remove a file that a server needs to run. How much may Defender do alone, and on which devices?',
    idea: 'Waiting for a person has a cost, and so does a mistake. Let Defender act alone where <b>waiting costs more</b>. Let it ask first where <b>a mistake costs more</b>. Device groups are how you tell it which devices are which.',
    know: ['Put device groups in an order that gives each device the right one', 'Choose an automation level by weighing a delay against a mistake', 'Explain why someone with the right role still cannot act on a device', 'Prepare attack disruption, and make the smallest exception', 'Bring an account back in an order that keeps the attacker out'],
  },
  askOne: {
    q: 'A finance server fits two groups. <b>Finance</b> says: remove harmful files at once. <b>Servers</b> says: ask first. Why does Defender not simply use both?',
    o: [
      ['It does: the stricter setting counts', false, 'That would be one way to solve it, but Defender has another. What does the rank decide?'],
      ['It does: access comes from one group, the level from the other', false, 'Both come with the group. How many groups can one device join?'],
      ['A device needs one clear answer, so it joins one group', true, 'Nobody can remove a file at once and also ask first. So Defender gives each device one group: the one with the highest rank that fits. You decide such cases by the order, not by adding tags.'],
    ],
  },
  example: {
    title: 'The parcel scanner nobody can open', q: 'A made-up case. The PC <code>SCAN-PC-2</code> runs the parcel scanner. There is a group <b>Machines</b> for it (name starts with SCAN-). But the technicians of the machines cannot open the device in Defender.',
    rows: [
      ['The device page shows the group <b>All Windows PCs</b>, not Machines.', 'Tempting: "The rule of Machines must be wrong." But the name does start with SCAN-. So the device fits <b>both</b> groups.', 'Compare the ranks, not the rules.'],
      ['All Windows PCs has rank 1. Machines has rank 4.', 'The large group is asked first and takes everything. A tag would add another match, and the large group would still come first.', 'Move Machines above All Windows PCs.'],
      ['Now choose the level for Machines. If any file is removed by mistake, parcels stop.', '"No automated response" sounds like the careful choice. But it also takes the group out of attack disruption. At night, nobody would stop an attack there.', 'Choose <b>Semi, all folders</b>: each file waits for a person, and disruption still protects the PC.'],
    ],
    end: 'which groups fit, which one comes first, and what costs more on this device: a delay or a mistake?',
  },
  askWait: {
    q: 'A server has the level <b>Semi, all folders</b>. On Friday, Defender finds a harmful file there. Everyone is busy, and nobody opens the Action center for ten days. Where is the file now?',
    o: [
      ['Still on the server', true, 'A pending action is only a question. After 7 days without an answer it expires, and that counts as a no. So a level that asks is safe only if someone answers. If nobody reads the Action center, Full is the better choice.'],
      ['Removed after 7 days, to be safe', false, 'Seven days do matter here. But what does Defender do with a question that nobody answers?'],
      ['In quarantine, waiting for a decision', false, 'Moving it to quarantine is the very action that waits. Has anyone allowed it?'],
      ['Removed on Friday, because it was harmful', false, 'Being harmful is not enough at this level. Which files may Defender remove here without asking?'],
    ],
  },
  askSemi: {
    q: 'Your servers have the level <b>Semi, all folders</b>, so that every file waits for approval. At 02:00, attack disruption recognizes ransomware that spreads from one of them. What does it do?',
    o: [
      ['It waits for approval, like everything else there', false, 'The level is about single files. Is disruption busy with a file here, or with something larger?'],
      ['It acts at once', true, 'The level answers one question: may this <b>file</b> be removed? Disruption stops a whole attack, and only when Defender is almost certain. Waiting until morning would cost far more than a mistake, so it does not ask. Only the level No automated response keeps it away.'],
      ['Nothing, because only the level Full allows it', false, 'Full is recommended, but it is not the only level that works. Which single level takes a group out?'],
    ],
  },
  askContain: {
    q: 'Disruption uses <b>Contain user</b> on Priya\'s stolen account, and nothing else. What can the attacker still do with it?',
    o: [
      ['Nothing, because the account is off', false, 'Read the row again. Who refuses the account? Has anything changed in the account itself?'],
      ['Open a file share on a server with Defender', false, 'That is just what is refused: devices with Defender turn the account away. Where is there no such device in between?'],
      ['Sign in to the mailbox in the cloud', true, 'Containing works on your devices: they refuse the account. The account itself stays on, and the cloud does not ask your devices. To close that way too, the cloud account must be suspended and its sessions ended.'],
      ['Move to another server by Remote Desktop', false, 'If that server has Defender, it refuses the account. This action is made to stop such moves. What does it not reach?'],
    ],
  },
  askUndo: {
    q: 'Priya calls: "I cannot sign in, and I have a deadline." Disruption turned the account off an hour ago. A manager says: "Turn it on now, and investigate later." What happens then?',
    o: [
      ['The attacker can sign in again too', true, 'The password that was stolen still works. Turning the account off closed the door, and turning it on opens it for both of them. So first read the evidence, clean the device, and change the password. Undo comes <b>last</b>.'],
      ['Nothing bad, because the attack is over', false, 'It was cut off, not cleaned up. What does the attacker still know?'],
      ['Disruption turns it off again within minutes, so it is safe to try', false, 'You cannot rely on that. It acts only when it is almost certain of an attack. What could the attacker do before that?'],
    ],
  },
  recall: { id: '11d', items: [
    ['How do you choose an automation level?', 'Ask what costs more on these devices: waiting for a person, or a file removed by mistake. If waiting costs more, choose Full. If a mistake costs more, choose a Semi level, and make sure that someone answers.'],
    ['Why do small, special groups stand above large ones?', 'A device joins only the first group that fits. A large group at the top would take the special devices too.'],
    ['An analyst may isolate devices, but not this one. How is that possible?', 'The role says what the person may do. The device group says where. They need both.'],
    ['Why is No automated response not the careful choice?', 'It removes nothing and asks nobody, and it takes the group out of attack disruption. During an attack at night, nobody acts.'],
    ['Why does the password change come before you turn the account on?', 'The attacker still knows the old password. If the account comes back first, the attacker comes back too.'],
  ] },
  rank: {
    title: 'Which group wins?',
    teams: { none: 'Nobody chosen', help: 'Help desk', server: 'Server team', fin: 'Finance analysts', id: 'Identity team', lab: 'Lab team' },
    devices: [
      { n: 'AP-LT-07', tag: 'Finance', os: 'Windows 11' }, { n: 'IT-LT-02', os: 'Windows 11' }, { n: 'OPS-LT-19', os: 'Windows 10' }, { n: 'LAB-PC-3', os: 'Windows 11' },
      { n: 'FILE-01', os: 'Windows Server 2022' }, { n: 'JUMP-02', os: 'Windows Server 2022' }, { n: 'FIN-SRV-01', tag: 'Finance', os: 'Windows Server 2022' }, { n: 'DC-01', os: 'Windows Server 2022' }, { n: 'MKT-MAC-04', os: 'macOS' },
    ],
    groups: [
      { k: 'srv', n: 'All servers', c: '--d1', rule: 'System is Windows Server', match: v => v.os.includes('Server'), level: 'full', who: 'server' },
      { k: 'lap', n: 'All laptops', c: '--d2', rule: 'System is Windows 10 or Windows 11', match: v => /Windows 1[01]/.test(v.os), level: 'full', who: 'help' },
      { k: 'fin', n: 'Finance', c: '--d3', rule: 'Tag is Finance', match: v => v.tag === 'Finance', level: 'full', who: 'fin' },
      { k: 'dc', n: 'Domain controllers', c: '--d5', rule: 'Name starts with DC-', match: starts('DC-'), level: 'full', who: 'id' },
      { k: 'lab', n: 'Test lab', c: '--d4', rule: 'Name starts with LAB-', match: starts('LAB-'), level: 'none', who: 'none' },
      { k: 'rest', n: 'Ungrouped devices', c: '--mut', rule: 'Everything that fits no other group', level: 'all', who: 'help' },
    ],
    goals: [
      { t: 'The finance analysts can open <b>AP-LT-07 and FIN-SRV-01</b>.', ok: f => { const bad = ['AP-LT-07', 'FIN-SRV-01'].find(n => !at(f(n), 'fin')); return bad ? (f(bad).k === 'fin' ? 'Finance has the right devices, but its user access is not the finance analysts.' : `${bad} fits two groups, and <b>${f(bad).n}</b> has the higher rank. A device joins only one group, so Finance must stand above it.`) : ''; } },
      { t: 'Only the identity team can open <b>DC-01</b>.', ok: f => (f('DC-01').k !== 'dc' ? `DC-01 lands in <b>${f('DC-01').n}</b>, which has a higher rank. Move Domain controllers above it.` : at(f('DC-01'), 'id') ? '' : 'The group is right. Its user access is not the identity team.') },
      { t: 'On DC-01, a file in the Windows folder is removed only <b>after approval</b>. Files elsewhere are removed at once.', ok: f => { const l = f('DC-01').level; return l === 'core' ? '' : { full: 'Full removes everything at once, also in the Windows folder.', all: 'Semi, all folders asks for every file, not only for those in the Windows folder.', temp: 'With Semi, non-temp folders, only files in temporary folders go at once. All others wait.', none: 'With this level nothing is removed at all, and attack disruption leaves the server alone.' }[l]; } },
      { t: 'Only the lab team can open <b>LAB-PC-3</b>.', ok: f => { const x = f('LAB-PC-3'); return x.k !== 'lab' ? `LAB-PC-3 is a laptop too, and <b>${x.n}</b> has the higher rank.` : at(x, 'lab') ? '' : x.who === 'none' ? 'Nobody chosen does not mean nobody. A group without user access is open to <b>everyone</b> who can use the portal.' : 'The group is right. Its user access is not the lab team.'; } },
      { t: 'Attack disruption protects <b>every</b> device.', ok: (f, all) => { const x = all.find(([, y]) => y.level === 'none'); return x ? `${x[0].n} is in a group with <b>No automated response</b>. That takes the group out of attack disruption as well.` : ''; } },
      { t: 'On all devices except DC-01, harmful files are removed <b>without asking</b>.', ok: (f, all) => { const x = all.find(([v, y]) => v.n !== 'DC-01' && y.level !== 'full'); return x ? `${x[0].n} has the level <b>${LEVEL[x[1].level]}</b>. It comes from the group ${x[1].n}.` : ''; } },
    ],
    show: g => { const by = Object.fromEntries(g.map(x => [x.k, x])); Object.assign(by.dc, { level: 'core' }); Object.assign(by.lab, { level: 'full', who: 'lab' }); by.rest.level = 'full'; return ['dc', 'lab', 'fin', 'srv', 'lap', 'rest'].map(k => by[k]); },
    done: 'Small, special groups stand at the top. The big ones below catch what is left.',
    end: 'Levels work here as Microsoft and the exam describe them. The access column leaves out administrators who can open every device.',
  },
  wait: {
    id: '11d-core', title: 'What waits for approval?', q: 'The group has the level <b>Semi, core folders</b>. Defender finds harmful files. <b>Tap the ones that wait for a person.</b>', cols: ['Where the file is', 'What it is'],
    rows: [
      { c: ['<code>C:\\Windows\\System32\\drv.dll</code>', 'A library among the system files'], hit: true, why: 'The Windows folder is a core folder. A mistake there can stop the computer.' },
      { c: ['<code>C:\\Users\\sam.ortiz\\Downloads\\RemoteSupport.exe</code>', 'The program from the email'], hit: false, why: 'A normal folder: removed at once.' },
      { c: ['<code>C:\\Windows\\Temp\\u.exe</code>', 'A program in the Temp folder of Windows'], hit: true, why: 'Still inside the Windows folder, so it waits. At the level non-temp folders, this one would go at once.' },
      { c: ['<code>C:\\ProgramData\\u.bat</code>', 'A script in a shared folder'], hit: false, why: 'Not a system folder: removed at once. At the level non-temp folders, it would wait.' },
      { c: ['<code>D:\\Shares\\Payroll\\invoice.exe</code>', 'A program on a file share'], hit: false, why: 'Important to the company, but not a core folder of the system.' },
      { c: ['<code>C:\\Windows\\explorer2.exe</code>', 'A file that copies a well-known name'], hit: true, why: 'It is in the Windows folder, so it waits.' },
    ],
    ok: 'They wait in the Action center, on the tab Pending.',
  },
  air: {
    title: 'Automated investigation, step by step', rows: [
      ['Alert', 'An alert starts an investigation', 'For example, someone reports an email, or a bad link is found after delivery.', C.off],
      ['Evidence', 'Defender collects what belongs to it', 'The same message in other mailboxes, the link, the sender, and the people who opened it.', C.inv],
      ['Verdict', 'Each piece gets an answer', '<b>Malicious</b>, <b>Suspicious</b>, or <b>No threats found</b>.', C.mail],
      ['Action', 'Clean up, or ask first', 'Depending on your settings, the action runs at once or waits in the Action center.', C.wait],
      ['History', 'You can check, and often undo', 'The History tab of the Action center shows who decided: a person or automation.', C.play],
    ],
  },
  mdo: {
    title: 'Clean up email without waiting', fields: [
      { k: 'where', t: 'Page', o: [['mdo', 'Email & collaboration > MDO automation settings'], ['grp', 'Endpoints > Device groups'], ['dis', 'Microsoft Defender XDR > Automated response']] },
      { k: 'what', t: 'Clusters to clean up', multi: true, when: { where: 'mdo' }, o: [['file', 'Similar files'], ['url', 'Similar URLs'], ['attr', 'Multiple similar attributes']] },
      { k: 'lvl', t: 'Automation level', when: { where: 'grp' }, o: [['full', 'Full'], ['all', 'Semi, all folders']] },
      { k: 'role', t: 'Who approves what is left', o: [['read', 'Security Reader'], ['adm', 'Security Administrator'], ['purge', 'Security Administrator, with Search and Purge']] },
    ],
    tasks: [
      { id: '11d-mail', t: 'Weekend', q: 'On Saturday, 300 people got an email with the same bad link. It was found within minutes, but the messages stayed until Monday, waiting for approval. <b>Messages with the same bad link or the same bad file must be removed without a person.</b> Messages that only look alike should still wait, for someone who can approve them.', start: { where: 'grp', lvl: 'all', role: 'adm' }, want: { where: 'mdo', what: ['file', 'url'], role: 'purge' }, why: { where: 'Device groups and their levels are about files on devices. They do nothing for email.', what: 'The same file and the same link are strong signs. Multiple similar attributes means that messages look alike, and those should wait for a person.', role: 'To remove email, a person also needs the role Search and Purge. Without it, approving fails.' }, note: 'The action is always Soft delete, so a message can be brought back. A cluster with more than 10,000 messages still waits for a person.' },
    ],
    end: 'A cluster is a group of messages that have something in common. This setting needs Defender for Office 365 Plan 2.',
  },
  acts: {
    title: 'What attack disruption can do', layout: 'chips',
    cmp: { cols: ['What happens', 'Needs', 'Good to know'], rows: [
      ['All other devices with Defender refuse the device', 'Defender for Endpoint, device discovery in Standard mode', 'Works on devices without Defender. Can also contain one IP address'],
      ['Devices with Defender refuse the account', 'Defender for Endpoint', 'Ends by itself after 5 days'],
      ['The device cuts itself off', 'Defender for Endpoint', 'Preview, user computers only. The device must have Defender'],
      ['The on-premises account is turned off', 'Defender for Identity on the domain controllers', 'Works everywhere in the domain'],
      ['The cloud account is stopped, and its sessions end', 'Microsoft Entra ID', 'Stops a stolen session'],
      ['A harmful app loses its access', 'Defender for Cloud Apps', 'Helps when an app reads mail'],
    ] },
    items: [
      { k: 'Contain device', color: C.dis, text: 'It can also contain a single address (Contain IP).' },
      { k: 'Contain user', color: C.dis, text: 'The account itself stays on.' },
      { k: 'Isolate device', color: C.off, text: 'As an automatic action this is in preview, and it is undone automatically.' },
      { k: 'Disable user', color: C.mail, text: 'It uses the action account of Defender for Identity.' },
      { k: 'Suspend user', color: C.inv, text: 'The person must sign in again after you have repaired the account.' },
      { k: 'Disable OAuth app', color: C.play, text: 'Needs the connection between Defender for Cloud Apps and Microsoft 365.' },
    ],
  },
  dis: {
    title: 'Exclude as little as possible', fields: [
      { k: 'where', t: 'Page', o: [['auto', 'Microsoft Defender XDR > Automated response'], ['grp', 'Endpoints > Device groups'], ['sup', 'A support case with Microsoft']] },
      { k: 'type', t: 'Exclude', when: { where: 'auto' }, o: [['user', 'A user'], ['ip', 'An IP address'], ['group', 'A device group']] },
      { k: 'val', t: 'Which one', when: { where: 'auto' }, o: [['glass', 'The emergency administrator'], ['plc', '192.0.2.25, the warehouse controller'], ['range', '192.0.2.0/24, the whole warehouse'], ['admins', 'All administrators']] },
    ],
    tasks: [
      { id: '11d-plc', t: 'A machine', q: 'The conveyor belts in the warehouse depend on one old controller at 192.0.2.25. If devices stopped talking to it, nothing could be shipped. <b>Attack disruption must never contain it.</b> Everything else stays protected.', start: { where: 'grp' }, want: { where: 'auto', type: 'ip', val: 'plc' }, why: { where: 'The level No automated response would take a whole device group out of all automation. A support case turns off disruption for the whole company.', type: 'The controller has no Defender and nobody signs in to it. Its address is what you know.', val: 'This leaves out more than the one controller. An attacker looks for a place like that.' }, note: 'Addresses are excluded on the tab Policy application.' },
      { id: '11d-glass', t: 'An account', q: 'Contoso Freight has one emergency administrator account, for the day when nobody else can sign in. <b>If disruption turned it off during an attack, the team would be locked out.</b>', start: { where: 'sup' }, want: { where: 'auto', type: 'user', val: 'glass' }, why: { where: 'You need one exception, not the end of the protection.', type: 'It is an account, so exclude the user.', val: 'Attackers want administrator accounts most of all. Exclude only the one for emergencies, and raise an alert each time it is used.' }, note: 'An excluded account needs an alarm of its own. An NRT rule in Sentinel does that: see lesson 1.4b.' },
    ],
    end: 'To turn disruption off for a whole company, you must open a support case. There is no switch.',
  },
  which: {
    title: 'What do you check, or do?', items: [
      { q: 'An analyst has the permission Response (manage). On one server, the button Isolate device is missing.', o: ['A higher role in Microsoft Entra ID', 'Access to the server\'s device group', 'Live response for servers'], a: 1, why: 'A role says what you may do. The device group says where. You need both.' },
      { q: 'Contain device was never used on an old printer that attacked other computers.', o: ['Device discovery in Standard mode', 'A sensor on the printer', 'The level No automated response there'], a: 0, why: 'Containment is for devices without a sensor, but Defender must have discovered them.' },
      { q: 'A Security Administrator sees a pending email action, but cannot approve it.', o: ['The role Global Administrator', 'The role Search and Purge', 'Access to the device group'], a: 1, why: 'Removing email needs this role as well. Global Administrator is far more than needed.' },
      { q: 'You want to check a suspicious laptop by hand, in December 2026.', o: ['Start an automated investigation', 'Run a full antivirus scan', 'Raise the automation level'], a: 1, why: 'Investigations on devices can no longer be started by hand. Microsoft names the full scan as the way to check.' },
      { q: 'A new analyst can sign in to the portal and sees devices from every group, although you gave no access.', o: ['Those groups have no user access set', 'The devices of those groups have too many tags', 'The ranks are in the wrong order'], a: 0, why: 'A group without an Entra group is open to everyone who can use the portal.' },
    ],
  },
  look: {
    title: 'Look at your own groups', tasks: [
      { id: '11d-count', t: 'Group sizes', q: 'The column <code>MachineGroup</code> in <code>DeviceInfo</code> holds the device group that won. <b>Count the devices in each group.</b> A device has many rows, so count each name once.', s: 'DeviceInfo\n| summarize ', a: 'DeviceInfo\n| summarize Devices = dcount(DeviceName) by MachineGroup', hint: '<code>dcount(DeviceName)</code> counts different names. Then <code>by MachineGroup</code>.', note: 'The finance laptops are in Staff laptops. There is no group for them yet.' },
      { id: '11d-gap', t: 'Not protected', q: 'Disruption asks devices with a sensor to refuse an attacker. <b>Find the device that is not onboarded.</b> Show its name and <code>OnboardingStatus</code>, once.', s: 'DeviceInfo\n| where ', a: 'DeviceInfo\n| where OnboardingStatus != "Onboarded"\n| distinct DeviceName, OnboardingStatus', hint: '<code>| where OnboardingStatus != "Onboarded"</code>, then <code>distinct</code> with both columns.', note: 'SQL-01 refuses nobody, and it cannot isolate itself. Onboard it before you need it.' },
    ],
  },
};
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const LV = ['', 'Removed at once', 'Waits for approval'], PM = ['', 'Permission today', 'Older name'], TL = ['', 'Automated investigation', 'Attack disruption', 'Playbook'], KD = ['', 'What it is for', 'How devices get in'];

export default {
  id: '1-1d', minutes: 55, widgets: { ranker },
  summary: 'Sort devices into groups, so that the right people can open them and the right things happen by themselves. Then prepare Defender to stop an attack on its own.',
  sections: [
    { id: 'groups', title: 'Device groups', covers: [2], html: `
<p class="lede">A device group answers two questions for each device: who may open it, and what may Defender do there without asking?</p>
<p>The answers differ, because the devices do. A mistake on one laptop disturbs one person. A mistake on the server that checks all sign-ins disturbs everybody.</p>
<p>You write a rule for each group, based on name, domain, tag, or operating system. Groups have a <b>rank</b>. Rank 1 is the highest. Defender goes down the list from there, and a device joins <b>the first group that fits</b>, and no other. A device that fits none goes to <b>Ungrouped devices (default)</b>.</p>
<div data-w="ask" data-d="askOne"></div>
<p>With <b>User access</b> you choose the team that may open the devices of a group. If you choose nobody, the group is open to <b>everyone</b> who can use the portal.</p>
<p>You set all of this under <b>Settings &gt; Endpoints &gt; Permissions &gt; Device groups</b>.</p>
<details class="deep"><summary>Rules for device groups</summary><div><ul class="dense">
<li>Select <b>Apply changes</b> at the end. It can take from minutes to several hours.</li>
<li>Between two properties the rule means AND. Between several values of one property it means OR, with up to 10 values.</li>
<li>The preview shows up to 10 devices that fit.</li>
<li>Ungrouped devices cannot be deleted or moved, but you can set its level and access.</li>
<li>One tenant can have 2,000 groups. Defender for Business has none: there, the level is always Full.</li></ul></div></details>` },
    { id: 'levels', title: 'Automation levels', covers: [2], html: `
<p class="lede">The level says which harmful files may be removed at once, and which wait for a person. The names say what needs approval: "Semi, core folders" means "ask me about core folders".</p>
<p>The Semi levels follow the damage that a mistake could do. A wrong file removed from Downloads hurts nobody. A wrong file removed from the Windows folder can stop the computer. A file that waits stays where it is, and the question expires after 7 days.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Level</th><th>Removed at once</th><th>Waits for approval</th></tr></thead><tbody>
${row(LV, '<b>Full</b> (Microsoft recommends it)', 'Everything harmful', 'Nothing')}
${row(LV, 'Semi, core folders', 'Files outside the system folders', 'Files in system folders, such as <code>\\Windows\\*</code>')}
${row(LV, 'Semi, non-temp folders', 'Files in temporary folders, such as Downloads', 'Files everywhere else')}
${row(LV, 'Semi, all folders', 'Nothing', 'Everything')}
${row(LV, 'No automated response', 'Nothing', 'Nothing. Nobody is asked either')}
</tbody></table></div>
<p>The default is <b>Full</b> for tenants made on or after August 16, 2020. In older ones it was Semi, all folders.</p>
<div data-w="ask" data-d="askWait"></div>
<div data-w="triage" data-d="wait"></div>
<h3>Order and level together</h3>
<div data-w="worked" data-d="example"></div>
<p>Now your turn, with six groups. Change the order, the levels, and the user access until all wishes are met.</p>
<div data-w="ranker" data-d="rank"></div>
<div class="callout note"><b>Changed in September 2026</b> On devices, the automated investigation no longer runs as something separate. It is part of the antivirus, and you cannot start it by hand. The levels are still in the exam outline, and they still decide whether attack disruption covers a group.</div>` },
    { id: 'access', title: 'Who may do what', covers: [2], html: `
<p class="lede">To act on a device, a person needs two things: a role that allows the action, and access to the device's group. The role says <b>what</b>, the group says <b>where</b>.</p>
<p>The permissions become stronger from row to row: look, handle alerts, act on devices, change settings. Give each person the lowest one that is enough for the job.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>To do this</th><th>Permission today</th><th>Older name</th></tr></thead><tbody>
${row(PM, 'See alerts and devices', 'Security data basics (read)', 'View data')}
${row(PM, 'Handle alerts, run scans, set tags', 'Alerts (manage)', 'Alerts investigation')}
${row(PM, 'Isolate devices, approve actions', 'Response (manage)', 'Active remediation actions')}
${row(PM, 'Look around on a device with live response', 'Basic live response', 'Live response, basic')}
${row(PM, 'Change things with live response', 'Advanced live response', 'Live response, advanced')}
${row(PM, 'Tune alerts, add indicators', 'Detection tuning (manage)', 'Manage security settings')}
${row(PM, 'Change advanced features, roles, and device groups', 'System settings', 'Manage portal system settings')}
</tbody></table></div>
<p>The names under "Permission today" belong to <b>unified role-based access control</b>, one place for the roles of all Defender products. To change device groups, you need Security Administrator or the permission System settings.</p>
<details class="deep"><summary>New and old roles</summary><div><ul class="dense">
<li>Companies that started with Defender for Endpoint after February 16, 2025 have only the unified roles.</li>
<li>They are under <b>System &gt; Permissions &gt; Microsoft Defender XDR &gt; Roles</b>. For an older company, they do nothing until someone <b>activates</b> them for each product.</li>
<li>The order of work: make a group of people in Entra ID, give it a role, then choose it as <b>User access</b> in the device group.</li></ul></div></details>
<h3>Three things called group or tag</h3>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>What it is for</th><th>How devices get in</th></tr></thead><tbody>
${row(KD, 'Defender device group', 'Access and automation in Defender', 'By a rule, one group for each device')}
${row(KD, 'Entra device group', 'Sending policies from Intune', 'By hand or by a rule, many groups for each device')}
${row(KD, 'Device tag', 'A label, for filters and for rules', 'By hand or by a rule')}
</tbody></table></div>
<div data-w="kql" data-d="look"></div>` },
    { id: 'air', title: 'Automated investigation and response', covers: [0], html: `
<p class="lede">Automated investigation and response (AIR) works like a junior analyst who never sleeps. It checks an alert, and cleans up or asks.</p>
<div data-w="steps" data-d="air"></div>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>On devices</th><th>In email</th></tr></thead><tbody>
${row(['', 'On devices', 'In email'], 'Today', 'Built into the antivirus since September 1, 2026', 'Works as before, with Defender for Office 365 Plan 2')}
${row(['', 'On devices', 'In email'], 'Start by hand', 'No longer. Run a full antivirus scan', 'Yes, from an email in Explorer')}
${row(['', 'On devices', 'In email'], 'What decides if it asks', 'The automation level of the device group, says the documentation', 'MDO automation settings. By default it always asks')}
${row(['', 'On devices', 'In email'], 'Older questions', 'May still say "Initiate automated investigation"', 'No change')}
</tbody></table></div>
<p>In email, the answer depends on the sign that the messages share. The same bad link is a strong sign. Two messages that only look alike may be harmless, so a person should look.</p>
<div data-w="form" data-d="mdo"></div>
<p>The automatic action for email is always <b>Soft delete</b>. A cluster with more than <b>10,000 messages</b> waits for a person in any case.</p>
<h3>The Action center</h3>
<ul class="dense">
<li><b>Actions &amp; submissions &gt; Action center</b>. The tab <b>Pending</b> holds what waits for you, and <b>History</b> what was done.</li>
<li>A pending action expires after 7 days. That counts as a no.</li>
<li>To find what automation did with email: <b>Decided by</b> is Automation in the history. In hunting, look in <code>EmailPostDeliveryEvents</code> for the action type <code>Automated Remediation</code>.</li>
<li>Actions on devices can be approved with Security Administrator or Response (manage). Actions on email need Security Administrator and the role <b>Search and Purge</b>.</li></ul>` },
    { id: 'disrupt', title: 'Automatic attack disruption', covers: [1], html: `
<p class="lede">Attack disruption looks at a whole attack, not at one alert. When Defender is almost certain (99% or more), it cuts the attacker off within minutes and asks nobody.</p>
<p>It covers attacks such as ransomware run by a person, business email compromise (fraud with a stolen mailbox), and phishing that steals the session between the user and the real site (adversary-in-the-middle).</p>
<p>Think of a fire door. It closes by itself when there is smoke, because a fire spreads faster than anyone can decide. If it was a false alarm, you open the door again. Disruption works the same way: it does not repair anything, it <b>stops the spread</b>, and each action can be undone.</p>
<div class="scroll"><table class="t stk"><thead><tr><th></th><th>Automated investigation</th><th>Attack disruption</th><th>Playbook</th></tr></thead><tbody>
${row(TL, 'Works on', 'One alert and its evidence', 'A whole attack in progress', 'What you design')}
${row(TL, 'Goal', 'Clean up', 'Stop it from spreading', 'Your own steps')}
${row(TL, 'Example', 'Delete a bad email', 'Contain a device', 'Open a ticket')}
${row(TL, 'Asks first', 'It depends on the settings', 'No', 'Only if you build that in')}
</tbody></table></div>
<div data-w="ask" data-d="askSemi"></div>
<p>To read the next table, ask <b>who refuses</b>: the other devices, the device itself, the directory in the office, or the cloud. An action reaches no further than that.</p>
<div data-w="explorer" data-d="acts"></div>
<div data-w="ask" data-d="askContain"></div>
<h3>Is it ready to work?</h3>
<p>It is on by default. But each action needs the product that carries it out:</p>
<ul class="dense">
<li><b>Device groups</b>: Full, or a Semi level. Disruption does not ask in either case. <b>No automated response takes the group out.</b></li>
<li><b>Device discovery</b> in Standard mode, for devices without Defender.</li>
<li><b>Defender for Identity</b>: a sensor on the domain controllers, auditing turned on, and an action account (LocalSystem by default).</li>
<li><b>Defender Antivirus</b> may be active, passive, or passive with EDR in block mode. Disruption works with all three.</li>
<li><b>Defender for Cloud Apps</b>: the Microsoft 365 connector, with every box selected.</li>
<li><b>Mailbox auditing</b> in Exchange Online.</li></ul>
<p>Some things must never be cut off. Each exception is also a place where an attacker is left alone, so make it as small as you can.</p>
<div data-w="form" data-d="dis"></div>
<p>All exceptions are under <b>Settings &gt; Microsoft Defender XDR &gt; Automated response</b>: users on the page <b>Identities</b>, and addresses or ranges under <b>Devices</b>, on the tab <b>Policy application</b>. A Security Administrator can set them.</p>` },
    { id: 'after', title: 'After it has acted', covers: [1], html: `
<p class="lede">Someone calls: "I cannot sign in." First find out if Defender did that, and why.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>Where you see it</th><th>What you see</th></tr></thead><tbody>
${row(['', 'What you see'], 'Incident', 'The tag <b>Attack Disruption</b>, and a yellow banner that says what was done')}
${row(['', 'What you see'], 'Action center', 'Each action, and the button to undo it')}
${row(['', 'What you see'], 'Hunting', 'The table <code>DisruptionAndResponseEvents</code>: which device refused what, and whether it worked')}
</tbody></table></div>
<p>The fire door is closed. Before you open it, make sure that the fire is out.</p>
<div data-w="ask" data-d="askUndo"></div>
<p>Lesson 2.2b practices this order.</p>
<div data-w="pick" data-d="which"></div>
<details class="deep"><summary>In preview</summary><div><ul class="dense">
<li><b>Predictive shielding</b> protects the devices that the attacker would probably attack next. For example, it locks down restarting in Safe Mode.</li>
<li>Disruption can also stop accounts in Amazon Web Services and Okta, through Sentinel.</li>
<li>A rule on the tab <b>Policy application</b> can turn off single actions, such as Isolate device, for all devices with a dynamic tag.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'A device joins only one device group: the one with the highest rank that fits. Rank 1 is the highest.',
    'A device group without user access is open to everyone in the portal.',
    'No automated response also takes the group out of attack disruption.',
    'A Semi level does not make attack disruption ask first.',
    'The automation level of a device group does nothing for email.',
    'Approving the removal of email needs the role Search and Purge.',
    'Automated investigation on a device can no longer be started by hand. Run a full antivirus scan.',
    'Policies use Entra groups. Access, indicators, and automation levels use Defender device groups.',
  ],
  cards: [
    ['A device fits three device groups. Which one does it join?', 'The one with the highest rank. Rank 1 is the highest.'],
    ['Which four properties can a device group rule use?', 'Name, domain, tag, and operating system.'],
    ['Where do devices go that fit no group?', 'To Ungrouped devices (default).'],
    ['Who can see a device group without user access?', 'Everyone who can use the portal.'],
    ['Which automation level does Microsoft recommend?', 'Full.'],
    ['What does Semi, core folders mean?', 'Files in system folders wait for approval. All others are removed at once.'],
    ['What does Semi, non-temp folders mean?', 'Only files in temporary folders are removed at once.'],
    ['What are the two things a person needs to isolate a device?', 'The permission Response (manage), and access to the device\'s group.'],
    ['Which permission changes device groups and advanced features?', 'System settings. Its older name is Manage portal system settings.'],
    ['What are the three verdicts of an automated investigation?', 'Malicious, Suspicious, and No threats found.'],
    ['When does a pending action expire?', 'After 7 days.'],
    ['What changed for automated investigation on devices on September 1, 2026?', 'It became part of the antivirus. It is no longer separate and cannot be started by hand.'],
    ['Where do you let Defender remove bad email without approval?', 'Settings, Email & collaboration, MDO automation settings.'],
    ['Which action does automatic email cleanup use?', 'Soft delete.'],
    ['From how many messages does an email cluster always wait for approval?', 'More than 10,000.'],
    ['Does attack disruption ask for approval?', 'No. You can undo its actions later.'],
    ['Which setting does Contain device need?', 'Device discovery in Standard mode.'],
    ['How long does an automatic Contain user last?', '5 days. Then it is lifted by itself.'],
    ['Where do you exclude a user or an address from attack disruption?', 'Settings, Microsoft Defender XDR, Automated response.'],
    ['How do you turn attack disruption off for the whole company?', 'With a support case. There is no switch.'],
  ],
  quiz: [
    { q: 'FIN-SRV-01 has the tag Finance and runs Windows Server. These are your device groups. The finance analysts cannot open the server. What do you change?', x: 'Rank 1  All servers   OS: Server\nRank 2  Finance       Tag: Finance\nLast    Ungrouped', o: ['Add a second tag to FIN-SRV-01', 'Move Finance above All servers', 'Give the analysts a higher role', 'Set All servers to the level Full'], a: 1, why: 'The server fits both groups and joins the one with rank 1. More tags change nothing while All servers comes first.' },
    { q: 'On servers, harmful files in the Windows folder must wait for a person. Files in all other folders must be removed at once. Which level do you choose?', o: ['Semi, all folders', 'Semi, non-temp folders', 'Semi, core folders', 'Full'], a: 2, why: 'The name says where approval is needed: in core folders. With non-temp folders, nearly every file would wait.' },
    { q: 'A manager wants "no surprises" on ten important servers and asks for the level No automated response. What should you say?', o: ['It also takes the servers out of attack disruption', 'It isolates the servers when an alert appears', 'It works only together with a Semi level', 'It makes disruption wait for approval on those servers'], a: 0, why: 'The servers would be left alone during an attack, too. Full is recommended, and single exceptions are possible on the page Automated response.' },
    { q: 'An analyst has the permission Response (manage), and can isolate laptops. On one laptop the action is not available. What do you check first?', o: ['Whether the laptop has too many tags', 'Whether the analyst is a Security Administrator', 'Whether the laptop\'s device group is open to the analyst', 'Whether the laptop has the right automation level for it'], a: 2, why: 'The role works on other laptops, so the role is fine. Access depends on the device group.' },
    { q: 'You make the device group "Executives" and leave User access empty, so that nobody can open these laptops. What happens?', o: ['Nobody can open them until you add a group', 'Only Security Readers can open them', 'The devices move to Ungrouped devices', 'Everyone with access to the portal can open them'], a: 3, why: 'Empty means open to all. Choose a small Entra group to limit access.' },
    { q: 'Bad emails with the same link are found on Saturday. They stay in the mailboxes until someone approves on Monday. How do you remove such emails at once?', o: ['Set all device groups to the level Full', 'Turn on Similar URLs in MDO automation settings', 'Turn on Automatically resolve alerts', 'Create a block indicator for the sender\'s web address'], a: 1, why: 'Email has its own automation settings, and approval is the default. Device groups are only about files on devices.' },
    { q: 'A Security Administrator opens a pending email deletion in the Action center. Approving it fails. What is missing?', o: ['The role Search and Purge', 'Access to the user\'s device group', 'The permission Alerts (manage)', 'A license for each deleted email'], a: 0, why: 'Deleting email needs this role in addition. Device groups play no part in email.' },
    { q: 'In December 2026 you want an on-demand check of a suspicious laptop. Your older study guide says "Initiate automated investigation". What do you do in the portal?', o: ['Change the device group to Semi, all folders', 'Run a full antivirus scan', 'Wait for attack disruption to start', 'Restart the sensor with live response'], a: 1, why: 'Since September 1, 2026, investigations on devices cannot be started by hand. Microsoft names the full scan as the replacement.' },
    { q: 'Ransomware spreads from a lab computer without Defender. Your servers have Defender, but attack disruption does nothing against the lab computer. Which setting is the likely cause?', o: ['Tamper protection is off on the lab computer', 'Device discovery is not in Standard mode', 'The servers are in a group with the level Full', 'Web content filtering has no policy'], a: 1, why: 'To contain an unmanaged device, Defender must have found it on the network. That needs Standard discovery.' },
    { q: 'An old scanner in the hospital, at one fixed address, must never be cut off. All other devices should stay protected. What is the smallest exception?', o: ['Set its device group to No automated response', 'Open a support case to opt out', 'Exclude its address under Automated response', 'Exclude all users who work with the scanner'], a: 2, why: 'It covers one address. The other answers take away protection from a group, from many users, or from everyone.' },
    { q: 'Which two statements about attack disruption are right? (Choose two.)', o: ['It is on by default', 'It waits for approval in groups with a Semi level', 'Its actions can be undone in the Action center', 'It reacts to each single alert of high severity', 'It needs Defender Antivirus to be the active antivirus'], a: [0, 2], why: 'It works on whole attacks and never asks. It also works if Defender Antivirus is passive.' },
    { q: 'A user calls because their account is turned off. The incident has the tag Attack Disruption. What is the right order?', o: ['Turn the account on, then look at the evidence', 'Read the evidence, reset the password, then turn the account on', 'Turn the account on, reset the password, then exclude the user account', 'Exclude the user, then close the incident'], a: 1, why: 'The attacker may still know the password. Turning the account on first gives the attacker the way back in.' },
    { q: 'Which tool fits this task: "For each high incident, open a ticket in the help desk system and post a message to Teams"?', o: ['Attack disruption', 'Automated investigation', 'A device group', 'A playbook'], a: 3, why: 'These are your own steps, partly outside Microsoft\'s products. The logic of the first two is made by Microsoft.' },
    { q: 'You want to send an antivirus policy to the devices in the Defender device group "Warehouse". What is true?', o: ['Policies are assigned to Entra groups, so you need one', 'The policy follows the rank of the device group', 'The policy reaches only devices with the level Full', 'Policies are assigned to device tags, so you need one of them'], a: 0, why: 'Defender device groups are for access and automation. Policies come through Intune and use Entra groups.' },
  ],
};
