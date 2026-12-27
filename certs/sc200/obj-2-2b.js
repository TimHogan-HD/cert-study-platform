// Lesson 2.2b: device actions, live response, and automatic attack disruption.
// The practice console (js/soc.js) uses the same laptop, account, and file as the practice data in data.js.
const C = { stop: '#c8333b', look: '#3451d1', fix: '#0e9f8e', auto: '#8e4ec6', off: '#5b6475', order: '#d4890b' };
const yes = '<span class="kt-y">Works</span>', no = '<span class="cut">Blocked</span>';
const cols = ['', 'Isolate the laptop', 'Contain the old printer', 'Contain user svc-backup', 'Disable user svc-backup'];
const PE = ['', 'You need the permission'], UN = ['', 'Where'];
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;

const data = {
  start: {
    problem: 'It is Monday, 13:20. A fake support tool has been running on Priya\'s laptop for 15 minutes, and it calls the attacker every five minutes. You could switch the laptop off, delete the program, or lock an account. Each of these stops something, and each can cost you something. What do you do first?',
    idea: 'Ask two questions before each action. <b>Who carries it out?</b> An order to a laptop works only if Defender runs on that laptop. That tells you what an action can reach. <b>What does it destroy?</b> Deleting a program also deletes evidence. That tells you the order: stop, save, clean, reopen.',
    know: ['Choose between isolate, contain, and disable, and give the reason', 'Predict what still works after each action', 'Save evidence before you clean, and clean a laptop from a command line', 'Finish the work after Defender has stopped an attack by itself'],
  },
  example: {
    title: 'Files are being locked in the warehouse', q: 'On a shared folder, files get locked one after another. This case is made up. Read how an analyst chooses each action.',
    rows: [
      ['The damage is on the file server. The commands come from a warehouse laptop, WH-LT-04, which has Defender.', 'Start with the server, because the damage is there? The server only receives. The laptop goes on while I clean.', '<b>Isolate</b> the laptop. Defender runs on it, so it can carry out the order.'],
      ['More files get locked, now from the old computer that controls the doors. It does not have Defender.', 'Isolate this one, too? There is <b>nobody on it</b> to carry out the order. But the server has Defender, and it can refuse.', '<b>Contain</b> the old computer. All devices with Defender stop talking to it.'],
      ['Both computers used the account <code>svc-scan</code>.', 'Two computers are cut off, but the account works from a third one, too. Who decides whether an account is valid? The directory.', '<b>Disable</b> the account, and end its open sessions.'],
      ['The harmful program is still on the laptop. A colleague wants to delete it at once.', 'It is cut off, so it can wait. Deleting it now would destroy what shows how it got in.', 'Collect the evidence and a copy of the program. Then delete it.'],
    ],
    end: 'find the source, ask <b>who can carry out</b> the order, and let everything that destroys evidence wait until the evidence is saved.',
  },
  askContain: {
    q: 'Defender has <b>contained</b> the user svc-backup, but the account is not disabled. The attacker now tries the same account on Microsoft 365, from home. What happens?',
    o: [
      ['It fails, because the account is blocked', false, 'Who does the blocking when a user is contained? Look at the column in the table again, down to the last row.'],
      ['It works, because the directory still accepts it', true, 'Containing asks your <b>devices</b> to refuse the account. Microsoft 365 is not one of these devices. It asks Microsoft Entra ID, and there the account is still on. To stop it everywhere, disable the account and end its open sessions.'],
      ['It fails, because that computer does not have Defender', false, 'The attacker\'s computer does not have to agree to anything. Who checks the account when it signs in to Microsoft 365?'],
    ],
  },
  askOff: {
    q: 'The user of an infected laptop asks: "Should I switch it off, to be safe?" Why do you say <b>no</b>, and isolate it?',
    o: [
      ['Switching it off deletes the harmful program', false, 'The program is on the disk, and it can start again with the laptop. What does a computer lose when the power is gone?'],
      ['An isolated laptop repairs itself, so it is safe again', false, 'Isolation removes nothing. The program is still there. So what can you do with a laptop that is on, and not with one that is off?'],
      ['You lose its memory, and you cannot work on it', true, 'Isolation stops the attacker as well, but the laptop keeps running and keeps its link to Defender. You can still collect evidence and clean it from your desk. A dark screen gives you none of that.'],
    ],
  },
  askLink: {
    q: 'The laptop is isolated and reaches no server and no website. How can your command line still reach it?',
    o: [
      ['Isolation leaves the link to Defender open', true, 'Defender on the laptop carries out the isolation and keeps its own link. Live response uses that link. This also explains a known problem: if the laptop sends <b>all</b> its traffic through a VPN, isolation cuts the VPN, and Defender is lost with it.'],
      ['Isolation blocks only incoming connections', false, 'Look at the table above: can the isolated laptop open files on FILE-01? That would be an outgoing connection.'],
      ['Live response uses the local network of the office', false, 'The local network is cut off as well. Which one connection is still marked as working in the table?'],
    ],
  },
  askAuto: {
    q: 'Attack disruption can lock an account without asking anyone. Why is it reasonable to let a machine do that?',
    o: [
      ['It only marks the account, and a person has to lock it', false, 'It does lock the account, and nobody has to approve that. So what protects you from a wrong decision?'],
      ['It acts only on accounts that nobody uses', false, 'It acts on accounts that an attacker is using, and people may need them for work. So it must be careful. In what way?'],
      ['It acts only when almost certain, and you can undo it', true, 'Locked files are hard to get back, while a locked account can be turned on again. So acting fast costs less than waiting for a person. Your job is what comes after: check it, find what it missed, repair, release.'],
    ],
  },
  recall: { id: '22b', items: [
    ['Why can you not isolate an old printer?', 'Nothing on it can carry out the order. So you contain it: all devices with Defender refuse to talk to it.'],
    ['Why is a contained account still a danger?', 'Only devices with Defender refuse it. The directory still accepts it, so it works in Microsoft 365 and on devices without Defender. And the containment ends by itself within five days.'],
    ['Why do you collect evidence before you clean?', 'Cleaning deletes the program and its traces. After that, nobody can find out what it did or how it got in.'],
    ['You deleted the program, and it is back after a restart. What do you do?', 'Look for everything that starts by itself, such as registry values and scheduled tasks. Remove it, then check the list again.'],
    ['Why are devices and accounts released last?', 'Until the programs are gone and the passwords are new, a release gives the attacker the way back in.'],
  ] },
  actions: {
    title: 'What you can do to a device', layout: 'chips',
    cmp: { cols: ['What it does', 'Use it when', 'How it ends'], rows: [
      ['Cuts the device off from everything except Defender', 'A device that has Defender is under attack', 'You release it, or after 7 days'],
      ['Tells all your other devices to refuse it', 'The bad device does not have Defender', 'You release it'],
      ['Lets only files signed by Microsoft run', 'The device must stay online', 'You remove the restriction'],
      ['Looks for harmful files', 'You want a check, not a wall', 'By itself'],
      ['Collects the state of the device in a zip file', 'You want evidence to read later', 'Nothing to undo'],
      ['Opens a command line on the device', 'You need one file, or an exact repair', 'You disconnect'],
      ['Stops a file and removes it on every device that has it', 'One bad file on up to 1,000 devices', 'You restore the file'],
      ['Stops a file from running anywhere', 'It must not run again, on any device', 'You remove the indicator'],
    ] },
    items: [
      { k: 'Isolate device', color: C.stop, text: 'If the device is offline, Defender keeps trying for 3 days. It works on Windows, macOS, and Linux. <b>Selective isolation</b> does the same but lets through what you allow, for example Teams. That is for Windows and macOS.' },
      { k: 'Contain device', color: C.stop, text: 'It can take 5 minutes to reach every device. It follows the device if its address changes.' },
      { k: 'Restrict app execution', color: C.stop, text: 'It slows an attacker down, and the network keeps working. It is for Windows, and needs Microsoft Defender Antivirus.' },
      { k: 'Run antivirus scan', color: C.look, text: 'Quick or full. It works even if another antivirus is the main one.' },
      { k: 'Collect investigation package', color: C.look, text: 'You download it from the Action center. It has no copy of memory and no disk image.' },
      { k: 'Live response', color: C.fix, text: 'It works on an isolated device too, because the link to Defender stays open.' },
      { k: 'Stop and quarantine file', color: C.fix, text: 'It acts where the file was seen in the last 30 days, and also removes its registry keys. It refuses files signed by Microsoft or another trusted publisher.' },
      { k: 'Add indicator', color: C.fix, text: 'It blocks a file by its fingerprint (hash). For more than 1,000 devices, this is the way.' },
    ],
  },
  first: {
    title: 'What do you do first?', items: [
      { q: 'A laptop with Defender connects to an attacker every five minutes.', o: ['Isolate device', 'Contain device', 'Run antivirus scan'], a: 0, why: 'It has Defender, so it can cut itself off. Contain is for devices without it.' },
      { q: 'An old printer without Defender is scanning your servers.', o: ['Isolate device', 'Contain device', 'Live response'], a: 1, why: 'Nothing on the printer can carry out your order, so all the other devices refuse it instead.' },
      { q: 'A payment server runs unknown tools. It must stay online.', o: ['Isolate device', 'Restrict app execution', 'Collect investigation package'], a: 1, why: 'The tools stop, and the server keeps its network. Collecting evidence alone does not stop anything.' },
      { q: 'The same bad file is on 5,000 devices.', o: ['Stop and quarantine file', 'Isolate all of them', 'Add an indicator that blocks it'], a: 2, why: 'Stop and quarantine reaches at most 1,000 devices.' },
      { q: 'You need one log file from a user\'s disk.', o: ['Live response, with getfile', 'Collect investigation package', 'Offboard the device'], a: 0, why: 'The package has a fixed list of contents, and your file may not be on it.' },
    ],
  },
  pack: {
    title: 'Which part of the package answers it?', pairs: [
      ['How does it survive a restart?', 'Autoruns'],
      ['Which addresses was it talking to?', 'Network connections'],
      ['What ran lately, even if it is deleted now?', 'Prefetch files'],
      ['Who signed in?', 'Security event log'],
      ['Were files copied to or from other computers?', 'SMB sessions'],
      ['Who is an administrator on this device?', 'Users and groups'],
    ],
  },
  live: { title: 'Live response: Priya\'s laptop' },
  cmds: {
    title: 'Commands to know', layout: 'chips',
    cmp: { cols: ['What it does', 'Role', 'Works on'], rows: [
      ['Lists running programs', 'Basic', 'Windows, macOS, Linux'],
      ['Shows network connections', 'Basic', 'Windows'],
      ['Shows everything that starts by itself', 'Basic', 'Windows'],
      ['Shows facts about a file, or finds one', 'Basic', 'Windows, macOS, Linux'],
      ['Downloads a file to you', 'Basic', 'Windows, macOS, Linux'],
      ['Asks Defender for a verdict', 'Advanced', 'Windows'],
      ['Runs a script from the library', 'Advanced', 'Windows, macOS, Linux'],
      ['Puts a file from the library on the device', 'Advanced', 'Windows, macOS, Linux'],
      ['Stops or removes something', 'Advanced', 'Windows, macOS, Linux'],
      ['Puts back what was removed', 'Advanced', 'Windows'],
      ['Collects a package, or scans', 'Advanced', 'macOS and Linux only'],
    ] },
    items: [
      { k: 'processes', color: C.look, text: '<code>processes -name powershell.exe</code>' },
      { k: 'connections', color: C.look, text: '<code>connections -output json</code> shows more detail than the table.' },
      { k: 'persistence', color: C.look, text: 'For one kind only, use <code>registry</code>, <code>scheduledtasks</code>, <code>services</code>, or <code>startupfolders</code>.' },
      { k: 'fileinfo, findfile', color: C.look, text: '<code>fileinfo C:\\Windows\\notepad.exe</code>' },
      { k: 'getfile', color: C.look, text: 'Up to 3 GB. Add <code>&amp;</code> at the end to download in the background.' },
      { k: 'analyze', color: C.fix, text: '<code>analyze file C:\\Temp\\tool.exe</code>' },
      { k: 'run', color: C.fix, text: 'The script must be in the library first. Unsigned scripts also need their own setting.' },
      { k: 'putfile', color: C.fix, text: 'The file is deleted at the next restart, unless you add <code>-keep</code>.' },
      { k: 'remediate', color: C.fix, text: 'For a process it stops the program <b>and deletes its file</b>. For a registry value or a scheduled task it deletes that.' },
      { k: 'undo', color: C.fix, text: '<code>undo file C:\\Temp\\tool.exe</code>' },
      { k: 'collect, scan', color: C.off, text: 'On Windows, use the buttons on the device page instead.' },
    ],
  },
  story: {
    title: 'Monday evening, seen from the incident', rows: [
      ['16:21', 'Attacker', 'Signs in to FILE-01 with the stolen account svc-backup.', C.stop],
      ['18:02', 'Attacker', 'Deletes the backup copies that Windows keeps, then starts locking files.', C.stop],
      ['Moments later', 'Defender, by itself', '<b>Contains user svc-backup</b> on every device with Defender, and <b>disables the account</b>.', C.auto],
      ['18:10', 'You', 'Open the incident. It has the tag <b>Attack Disruption</b>. Read what was done, and to what.', C.look],
      ['Next', 'You', 'Look for what was <b>not</b> contained: devices without Defender, and actions that failed.', C.look],
      ['Last', 'You', 'Repair everything, and only then release.', C.fix],
    ],
    end: 'The attack is the one from the query lesson. The two automatic actions are an example of what Defender can do in such a case.',
  },
  order: {
    title: 'Put your work in order', steps: ['Read what attack disruption did', 'Look for devices and accounts it missed', 'Save the evidence', 'Remove the attacker\'s programs and comebacks', 'Reset passwords and end open sessions', 'Release the devices and turn accounts on'],
    notes: ['The Activities tab of the incident lists each action.', 'A device without Defender does not enforce anything.', 'Cleaning up destroys it, so this comes first.', 'Such as registry values and scheduled tasks.', 'Otherwise the attacker walks back in.', 'Releasing early lets the attack go on.'],
  },
};

export default {
  id: '2-2b', minutes: 50,
  summary: 'Stop an attack on a laptop without destroying the evidence, clean it up from a command line, and finish what Defender started by itself.',
  sections: [
    { id: 'choose', title: 'Choose the right action', covers: [0], html: `
<p class="lede">First stop the damage, then look, then repair. Pick the lightest action that does the job, because each one also stops somebody's work.</p>
<div data-w="worked" data-d="example"></div>
<p>The table has the same three kinds: the first three actions stop, the next three look, and the rest act on files. Live response does both: it looks and it repairs.</p>
<div data-w="explorer" data-d="actions"></div>
<div data-w="pick" data-d="first"></div>
<p>The buttons are at the top of the device page. For a file, use the page of the file. You find the result in the <b>Action center</b>, and also in the timeline of the device.</p>
<div class="scroll"><table class="t stk"><thead><tr><th>To do this</th><th>You need the permission</th></tr></thead><tbody>
${row(PE, 'Isolate, contain, restrict apps, or quarantine a file', '<b>Response (manage)</b>')}
${row(PE, 'Scan, or collect an investigation package', '<b>Alerts (manage)</b>')}
${row(PE, 'Look around and download in live response', '<b>Basic live response</b>')}
${row(PE, 'Run scripts and remediate in live response', '<b>Advanced live response</b>')}
</tbody></table></div>
<div class="callout note"><b>License</b> Defender for Endpoint <b>Plan 1</b> has only four of these actions: isolate, scan, stop and quarantine a file, and add an indicator. The others, such as live response, need <b>Plan 2</b>.</div>` },
    { id: 'contain', title: 'Isolate, contain, or disable', covers: [0, 1], html: `
<p class="lede">These sound alike. The difference is who says no.</p>
<ul class="dense"><li><b>Isolate:</b> the device itself stops talking, to everybody except Defender.</li><li><b>Contain:</b> all <b>other</b> devices with Defender refuse the device, or the user.</li><li><b>Disable:</b> the directory, which holds the accounts, refuses the account.</li></ul>
<p>With these three sentences you can work out each cell of the table. Try it before you read a row. The laptop and FILE-01 have Defender. The printer and the old storage box do not.</p>
<div class="fig"><div class="bar"><b>What still works after each action?</b></div><div class="scroll"><table class="t stk cutt"><thead><tr>${cols.map(c => `<th>${c || 'Traffic'}</th>`).join('')}</tr></thead><tbody>
${row(cols, 'Laptop opens files on FILE-01', no, yes, yes, yes)}
${row(cols, 'Laptop talks to Defender', yes, yes, yes, yes)}
${row(cols, 'Old printer connects to FILE-01', yes, no, yes, yes)}
${row(cols, 'svc-backup opens files on FILE-01', yes, yes, no, no)}
${row(cols, 'svc-backup signs in to the old storage box', yes, yes, yes, no)}
${row(cols, 'svc-backup signs in to Microsoft 365', yes, yes, yes, no)}
</tbody></table></div><div class="cap">In the svc-backup rows, the account is used from some other computer and signs in again. The account exists in Active Directory and in Microsoft Entra ID, so disabling it covers both.</div></div>
<div data-w="ask" data-d="askContain"></div>
<details class="deep"><summary>When isolation causes trouble</summary><div><ul class="dense">
<li>A laptop that sends all its traffic through a virtual private network (VPN) loses Defender too once it is isolated. Let Defender traffic go around the VPN.</li>
<li>Isolating a server that runs virtual machines cuts off all of them.</li>
<li>If a Windows device is stuck, download the force-release script. It works for that one device, for 3 days.</li>
<li>A very important server can be set up so that these actions are refused. That cannot be changed from the portal: remove it from Defender, then add it again.</li></ul></div></details>` },
    { id: 'evidence', title: 'Collect evidence first', covers: [0], html: `
<p class="lede">Every repair also removes a trace. So take a snapshot of the device, the <b>investigation package</b>, before you clean up.</p>
<div data-w="ask" data-d="askOff"></div>
<div data-w="matcher" data-d="pack"></div>
<p>The package also lists processes, services, scheduled tasks, and installed programs. Its <b>CollectionSummaryReport</b> says what could not be collected.</p>
<div class="callout note"><b>Three ways to look:</b> the package for the state of the whole device, <code>getfile</code> for one file, and deep analysis to see what a program (.exe or .dll) does in a safe test machine.</div>` },
    { id: 'live', title: 'Live response', covers: [0], html: `
<p class="lede">It is Monday, 13:20. Sam ran a fake support tool on Priya's laptop 15 minutes ago. You have isolated the laptop. Now clean it.</p>
<div data-w="ask" data-d="askLink"></div>
<p>Look first: what runs, what does it talk to, and what starts it again after a restart? Then save a copy. Only then remove it. If you remove the program but not what starts it, it can come back.</p>
<div data-w="liveresp" data-d="live"></div>
<p>There are two roles, and one rule tells you which you need. Commands that look or download need the <b>basic</b> role. Almost everything else, above all what <b>changes</b> the device, needs the <b>advanced</b> one.</p>
<div data-w="explorer" data-d="cmds"></div>
<details class="deep"><summary>Turn it on, and its limits</summary><div><ul class="dense">
<li>In Settings &gt; Endpoints &gt; Advanced features, turn on <b>Live response</b>. Servers have a second switch, and so do unsigned scripts.</li>
<li>Put scripts in the library during a session, or under Settings &gt; Endpoints &gt; <b>Library management</b>. One file can have up to 250 MB.</li>
<li>You can have 5 sessions open, your organization 50, and a device only 1.</li>
<li>A session closes after 30 idle minutes. Most commands stop after 10 minutes. <code>getfile</code>, <code>findfile</code>, and <code>run</code> get 30.</li>
<li>Ctrl + C cancels a command in the portal only. A <code>remediate</code> may still finish on the device.</li></ul></div></details>` },
    { id: 'disrupt', title: 'When Defender acts by itself', covers: [1], html: `
<p class="lede">When Defender is almost certain that an attack is under way, it contains the attacker without asking. This is <b>automatic attack disruption</b>.</p>
<div data-w="steps" data-d="story"></div>
<div data-w="ask" data-d="askAuto"></div>
<p>Defender has only stopped the attack. The programs and the stolen passwords are still there, and a contained user is released automatically <b>within five days</b>. Put the rest in order: what does each step destroy, and what would the attacker use again?</p>
<div data-w="order" data-d="order"></div>
<h3>Check and undo what it did</h3>
<div class="scroll"><table class="t stk"><thead><tr><th>You want to</th><th>Where</th></tr></thead><tbody>
${row(UN, 'See the actions in this incident', 'The <b>Activities</b> tab, with <b>Performed by</b> set to AttackDisruption')}
${row(UN, 'Find actions that failed or were skipped', 'The hunting table <code>DisruptionAndResponseEvents</code> <span class="tag">preview</span>')}
${row(UN, 'See which traffic was blocked afterward', '<code>DeviceEvents</code>, with <code>ContainedUser</code> or <code>ContainedDevice</code> in <code>ActionType</code>')}
${row(UN, 'Undo Contain user or Contain IP', 'The <b>Action center</b>: select the action, then <b>Undo</b>')}
${row(UN, 'Turn a disabled account on', 'The account in the incident: <b>Enable user</b>')}
${row(UN, 'Let a device back in', 'The device page: <b>Release from isolation</b> or <b>Release from containment</b>')}
</tbody></table></div>
<div class="callout trap"><b>Exam trap</b> Somebody wants a disabled account back because work has stopped. Check the evidence and change its password <b>before</b> you turn it on.</div>
<details class="deep"><summary>What it can do, and how to leave something out</summary><div><ul class="dense">
<li>It can contain a user, a device, or an address, disable an account, and end its sessions. Isolating a device by itself is in preview, for workstations and not servers.</li>
<li>You cannot contain a user or an address by hand. Only Defender does that.</li>
<li>It does not wait for approval, even where a device group's automation level is Semi.</li>
<li>To leave out accounts, device groups, or addresses, go to Settings &gt; Microsoft Defender XDR &gt; Automated response.</li>
<li>On domain controllers and similar servers it blocks only some traffic, so that the service keeps running.</li>
<li><b>Predictive shielding</b> (preview) goes one step further: during an attack, it protects the devices and accounts that the attacker is likely to try next.</li></ul></div></details>
<details class="deep"><summary>Changed in 2026: automated investigation</summary><div><p>Until September 1, 2026, you could start an automated investigation on a device by hand. For Defender for Endpoint that has ended: the work is now part of its antivirus protection. For a check on demand, Microsoft says to run a full antivirus scan. Older questions may still offer the old button.</p></div></details>` },
  ],
  data,
  traps: [
    'Isolate is for a device with Defender. Contain is for a device without it.',
    'An isolated device can still talk to Defender, so live response still works.',
    'Isolation does not remove anything. The program is still on the disk.',
    'Contain user leaves the account on. Disable user turns it off.',
    'remediate process also deletes the program\'s file. Download it first.',
    'Basic live response looks and downloads. Advanced changes things.',
    'collect and scan are for macOS and Linux. On Windows, use the device page.',
    'Release devices and accounts last, after the repair.',
  ],
  cards: [
    ['What can an isolated device still reach?', 'The Defender service, and nothing else.'],
    ['Isolate or contain: a device without Defender?', 'Contain. The other devices refuse it.'],
    ['When does isolation end by itself?', 'After 7 days.'],
    ['How long does Defender keep trying to isolate a device that is offline?', '3 days. After that, isolate it again.'],
    ['What does Restrict app execution allow to run?', 'Only files signed by a Microsoft-issued certificate.'],
    ['How many devices can Stop and quarantine file reach?', 'Up to 1,000. For more, add an indicator that blocks the file.'],
    ['Where do you download an investigation package?', 'In the Action center.'],
    ['Which part of the package shows programs that ran, even if they were deleted?', 'Prefetch files.'],
    ['Which live response command shows everything that starts by itself?', 'persistence'],
    ['Which command downloads a file from the device?', 'getfile'],
    ['Which live response role can run remediate?', 'Advanced.'],
    ['What does remediate do to a process?', 'It stops it and deletes its file.'],
    ['What must you do before you can run a script in live response?', 'Put it in the library.'],
    ['How many people can have a live response session on one device?', 'One at a time.'],
    ['What does Contain user do?', 'Devices with Defender refuse that account. The account itself stays on.'],
    ['Can you contain a user by hand?', 'No. Attack disruption does it automatically, and releases the user within five days.'],
    ['How do you recognize an incident that Defender disrupted?', 'By the tag Attack Disruption.'],
    ['Does attack disruption wait for approval?', 'No. It acts at once, and you can undo its actions.'],
    ['What comes last after an attack?', 'Releasing devices and turning accounts on.'],
    ['What is selective isolation?', 'Isolation that lets through the traffic you allow.'],
  ],
  quiz: [
    { q: 'A laptop with Defender for Endpoint sends data to an attacker. You need to cut it off now and still look at it from your desk. What do you do?', o: ['Contain device, then ask the user to bring it in', 'Isolate device, then start live response', 'Offboard the device', 'Tell the user to turn it off'], a: 1, why: 'An isolated device keeps its link to Defender, so live response works. Turning it off loses what is in memory, and offboarding stops the reporting.' },
    { q: 'A network camera that cannot run Defender is attacking your servers, which all have Defender. Which action helps at once?', o: ['Isolate device on the camera', 'Restrict app execution on the camera', 'Live response to the camera', 'Contain device for the camera'], a: 3, why: 'The camera cannot carry out orders. Contain device makes every device that has Defender refuse its traffic.' },
    { q: 'A server that takes customer payments runs unknown programs. The business does not allow it to go offline. What is the best first action?', o: ['Restrict app execution', 'Isolate device', 'Collect investigation package', 'Stop and quarantine every file on it'], a: 0, why: 'Only files signed by Microsoft can run, and the network stays up. A package is useful, but it stops nothing.' },
    { q: 'An analyst runs this and is refused. What do they need?', x: 'C:\\> remediate process 7312', o: ['A second analyst to approve it', 'To release the device from isolation first', 'A signed script in the library', 'The advanced live response permission'], a: 3, why: 'remediate changes the device, so it is an advanced command. Basic live response can look at things and download files.' },
    { q: 'You are about to remediate a process in live response, and the malware team needs a sample. What should you do first?', o: ['Run getfile on the program', 'Run undo afterward to get a copy', 'Take the sample from the investigation package later', 'Run remediate with -auto, which also saves the sample to the library'], a: 0, why: 'Remediating a process also deletes its file. Take the copy before that. The package does not promise to hold the program.' },
    { q: 'You submit isolation for a laptop that is offline. It comes back online five days later. What is true?', o: ['It is isolated as soon as it connects', 'It was isolated by the other devices in the meantime', 'It is not isolated, so submit the action again', 'It can no longer be isolated because the alert is too old'], a: 2, why: 'Defender keeps trying for 3 days. After that the action has expired.' },
    { q: 'A harmful file was found on 4,000 devices. You must stop it from running on all of them. What do you use?', o: ['Stop and quarantine file', 'Live response on each of the devices', 'An indicator that blocks the file', 'Deep analysis'], a: 2, why: 'Stop and quarantine is limited to 1,000 devices. An indicator blocks the file by its hash everywhere.' },
    { q: 'Attack disruption contained the user svc-backup. An old storage server without Defender still accepts the account. Why?', o: ['Containment takes up to 7 days to start', 'A user must be contained by hand on each server', 'Contain user covers web sign-ins only', 'Only devices with Defender enforce it'], a: 3, why: 'Contain user is carried out by the devices themselves. Disable the account to stop it everywhere.' },
    { q: 'Attack disruption disabled a payroll service account at 02:10. At 08:00 the payroll team wants it back. What should you do?', o: ['Turn it on now, and look into it after payroll is done', 'Check the evidence, change its password, then turn it on', 'Turn off attack disruption for the whole organization', 'Release every contained device first'], a: 1, why: 'If the attacker has the old password, turning the account on gives them the way back in. Check and change it first.' },
    { q: 'Which question does the Prefetch part of an investigation package answer?', o: ['Which programs ran lately, even if since deleted?', 'Which users are administrators?', 'Which addresses are open in the firewall?', 'Which updates are missing on the device?'], a: 0, why: 'Windows keeps prefetch files about programs that ran. They can remain after the program itself is gone.' },
    { q: 'You want to run a cleanup script on a Windows server with live response. What must be in place? (Choose two.)', o: ['Live response is turned on for servers', 'The script is in the live response library', 'The server is isolated', 'You are signed in on the server itself'], a: [0, 1], why: 'Servers have their own switch, and run takes scripts only from the library. Isolation is allowed but not needed.' },
    { q: 'You remove a bad registry value on a laptop, and the program is back after a restart. What did you most likely miss?', o: ['A second comeback, such as a scheduled task', 'The seven-day limit on isolation', 'The antivirus scan, which must always come first', 'The Attack Disruption tag'], a: 0, why: 'Attackers often leave more than one way back. Run persistence before and after the cleanup.' },
    { q: 'You need a forensic package from a Windows laptop. You type collect in live response, and it fails. Why?', o: ['collect needs the basic role only', 'collect works on macOS and Linux only', 'The laptop is isolated', 'The package is larger than 3 GB'], a: 1, why: 'On Windows, use Collect investigation package on the device page.' },
    { q: 'What is the right order after an attack was disrupted?', o: ['Release devices, reset passwords, remove programs', 'Remove programs, save evidence, release devices', 'Save evidence, remove programs, reset passwords, release devices', 'Reset passwords, release devices, save evidence'], a: 2, why: 'Evidence first, because cleaning destroys it. Release last, because an early release lets the attack go on.' },
  ],
};
