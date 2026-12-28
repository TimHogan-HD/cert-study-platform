// Lesson 4.2a: logs, cache, installation and updates, client health, and sign-in.
// The help desk cases are made up. The codes, paths and commands are Microsoft's.
import { helpdesk } from './fig-4-2a.js';
const table = (cols, rows) => `<div class="scroll"><table class="t${cols.length > 2 ? ' stk' : ''}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Liam calls: "Teams is broken." You could clear the cache, reinstall the app, and reset the password. One of them might even help. <b>But how do you know what was wrong, and whether it comes back?</b>',
    idea: 'Every fault sits in one place: the service, the network, the account, or this one app. A good test rules out half of the places. Repair only after you know the place.',
    points: ['<b>Fails on the web too:</b> account, policy, network, or service', '<b>Fails only in the app:</b> version, cache, or something else on the PC'],
    know: ['Find the place of a fault with few tests', 'Collect logs on each platform, or from the admin center', 'Say when clearing the cache helps, and when it does harm', 'Repair a Teams app that does not install, start, or update', 'Read a sign-in error, and find the policy behind it'],
  },
  example: {
    title: 'Teams does not open on one PC', q: 'A PC with Windows 10 was set up yesterday. Teams starts and says "We\'ve run into an issue". This case is made up.',
    rows: [
      ['The user opens Teams on the web, on the same PC. It works.', 'So the account, the license, the policies, and the network are fine. The fault is in the app or on this PC.', 'Stop thinking about passwords. Stay on the PC.'],
      ['Other PCs with the same version work.', ['Reinstall Teams?', 'The version is good elsewhere', 'So something around the app is missing here'], 'Compare the PC with what Teams needs.'],
      ['WebView2 is not installed.', 'Teams draws its whole window with this part of Edge. Without it, there is nothing to show.', 'Install WebView2. Teams opens.'],
    ],
    end: 'web or app, one or many, then compare the bad PC with a good one. Three questions, and most causes are gone.',
  },
  askCache: {
    q: 'A user says that messages from last week are missing. A colleague wants to clear the cache at once. Why do you stop them?',
    o: [
      ['The messages would be deleted for everybody', false, 'Messages are stored in the cloud, so nobody loses one. But something else is in that folder.'],
      ['Clearing the cache needs a Teams Administrator', false, 'The user can do it alone. The question is what you lose, and whether it helps.'],
      ['It does not help, and it deletes the logs', true, 'Microsoft names missing messages as something it does not fix. The logs lie in the same folder, and Support needs them. Look at the web client first.'],
      ['The new Teams has no cache any more', false, 'It has one, in the folder of the app package. What else lies there?'],
    ],
  },
  askRemote: {
    q: 'You request client logs in the admin center for a user on a Citrix desktop. After two days, there is still nothing. Why?',
    o: [
      ['Remote collection does not work for virtual desktops', true, 'It covers the Windows and Mac apps on real devices. On a virtual desktop, the user collects the logs with the keys.'],
      ['The user has not agreed to the request yet', false, 'Nobody is asked, and no window appears. So the reason is not the user.'],
      ['The logs take up to 30 days to arrive', false, '30 days is how long they are kept. They arrive within 8 hours, if the app runs. What is special about this device?'],
      ['Only Microsoft Support can download them', false, 'You can download them yourself. Which kinds of clients can the admin center reach?'],
    ],
  },
  askForced: {
    q: 'A PC shows the page for old versions. You force the update with a command, and Teams is new again. Two months later, it is far behind once more. What do you learn?',
    o: [
      ['The package was damaged', false, 'Then the forced update would have failed. Which part did your command go around?'],
      ['The PC needs a new user profile', false, 'The app itself works after the update. Look at how updates normally arrive.'],
      ['The user switched off the updates', false, 'Teams has no such switch for users. Who or what brings the updates?'],
      ['The automatic way to the update is broken', true, 'The app is fine. Check that Delivery Optimization runs, is not in mode 100, and that the network lets the downloads through.'],
    ],
  },
  askClocks: {
    q: 'Client health calls 40 PCs <b>Outdated</b>. Yet nobody on them sees a page that blocks Teams. Is one of the two wrong?',
    o: [
      ['Yes, the dashboard is always a month late', false, 'The dashboard is fresh. Compare what each of the two measures.'],
      ['No, they use different limits', true, 'Client health says Outdated after 30 days. The blocking page comes after three months. You have two months to repair the updates.'],
      ['Yes, the users have hidden the page', false, 'The page cannot be hidden. When does it appear?'],
      ['No, the page appears only in the web client', false, 'The web client has no old version. The page is a matter of the desktop app and its age.'],
    ],
  },
  recall: { id: '42a', items: [
    ['Teams fails on a PC. Why do you try the web first?', 'It uses the same account, policies, and network, but not the installed app. If it works, the fault is on the PC.'],
    ['Why do you collect logs before you clear the cache?', 'The logs are in the folder that you empty. Without them, neither you nor Microsoft can find the cause.'],
    ['Teams falls behind again and again. Where is the fault?', ['In the way the updates arrive:', 'Delivery Optimization is off or in mode 100', 'A proxy or firewall blocks the download', 'On a Mac: Microsoft AutoUpdate is too old']],
    ['How do you find the policy behind 0xCAA20004?', 'Entra sign-in logs: open the failed sign-in, then the tab Conditional Access. It names the policy and the reason.'],
    ['Many PCs crash since yesterday. What do you do first?', 'Open Teams client health to see what they share. Exclude Teams and WebView2 in antivirus and data loss prevention tools.'],
  ] },
  cache: {
    title: 'Logs, cache, or neither?', items: [
      { q: 'A new team does not appear in the list of a user. It is missing on the web too.', o: ['Clear the cache', 'Check the membership', 'Reinstall Teams'], a: 1, why: 'The web has no local copy, so the cache cannot be the reason. Is the user in the team?' },
      { q: 'A call had sound in one direction. The user is still at the desk, on Windows.', o: ['Ctrl+Alt+Shift+1 now', 'Clear the cache now', 'Restart the PC now'], a: 0, why: 'Collect the logs right after the fault. Everything else can wait.' },
      { q: 'Old pictures stay on one PC. The logs are saved. The user wants to keep the app settings.', o: ['Reset the app in Windows', 'Install Teams again', 'Empty the LocalCache folder'], a: 2, why: 'Reset would also remove the personal settings of the app.' },
      { q: 'A travelling manager with a Mac has a crash every day, and no time for you.', o: ['Request logs in the admin center', 'Explain the keys by phone', 'Ask for a photo of the screen'], a: 0, why: 'It needs nothing from the user. The logs arrive within 8 hours while Teams runs.' },
      { q: 'A guest uses Teams in the browser and has no sound.', o: ['MS Teams Support Log Files', 'Client health', 'A browser trace and WebRTC data'], a: 2, why: 'The web client makes no media log files. The browser has its own tools.' },
    ],
  },
  codes: {
    title: 'What does the code say?', pairs: [
      ['0xCAA20004', 'Conditional Access refused'], ['0xCAA82EE7', 'No way to the internet or the service'], ['AADSTS50053', 'Locked, or a malicious address'], ['AADSTS50055', 'Password expired'], ['AADSTS50057', 'Account disabled'], ['AADSTS50076', 'A second proof is required now'],
    ],
  },
  shell: {
    title: 'Try it: read the sign-in log', tasks: [
      { id: '42a-hugo', t: 'Hugo', q: 'Hugo cannot sign in since this morning. Show <b>his sign-ins</b>.', s: 'Get-MgAuditLogSignIn -Filter ""', a: 'Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'hugo.martin@contoso.com\'"', hint: 'A filter compares a property with a text in single quotes: <code>userPrincipalName eq \'...\'</code>', note: 'On Friday it worked. Today the column for Conditional Access says failure.' },
      { id: '42a-code', t: 'The code', q: 'Now get the <b>error code and the reason</b> of the newest of these sign-ins. They are inside the property Status.', s: '$last = Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'hugo.martin@contoso.com\'" -Top 1\n', a: '$last = Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'hugo.martin@contoso.com\'" -Top 1\n$last.Status', hint: 'A property comes after a dot: <code>$last.Status</code>', note: '53003 means blocked by Conditional Access. The next question is by which policy.' },
      { id: '42a-pol', t: 'The policy', q: 'Show which <b>policies</b> were checked. The property is AppliedConditionalAccessPolicies.', s: '$last = Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'hugo.martin@contoso.com\'" -Top 1\n', a: '$last = Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'hugo.martin@contoso.com\'" -Top 1\n$last.AppliedConditionalAccessPolicies', hint: 'The same as before, with the other property.', note: 'His second proof was accepted. The device was not, because it is not managed by the company.' },
      { id: '42a-carla', t: 'Carla', q: 'Carla cannot sign in either. Is it the same cause? Show the <b>Status</b> of her newest sign-in.', s: '', a: '(Get-MgAuditLogSignIn -Filter "userPrincipalName eq \'carla.reyes@contoso.com\'" -Top 1).Status', hint: 'Use the same command for <code>carla.reyes@contoso.com</code>, in brackets, then <code>.Status</code>', note: 'Same symptom, another cause: her password has expired. This is why you read the code first.' },
    ],
  },
  roomlog: { title: 'Teams Rooms on Windows, on the device, as administrator', q: 'powershell -ExecutionPolicy unrestricted `\n  c:\\rigel\\x64\\scripts\\provisioning\\ScriptLaunch.ps1 CollectSrsV2Logs.ps1' },
  paths: { title: 'Folders with logs', q: '# new Teams on Windows. Performance logs are next to it, in PerfLog\n%localappdata%\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams\\Logs\n\n# virtual desktop: media logs on the server are in Logs\\skylib\n# on the user\'s own Windows PC\n%localappdata%\\Packages\\Microsoft.Teams.SlimCoreVdiHost.win-x64_8wekyb3d8bbwe\\LocalCache\\Local\\Microsoft\\TeamsVDI\n# on the user\'s own Mac\n~/Library/Application Support/Microsoft/TeamsVDI\n\n# Teams Rooms on Windows, after the script\nC:\\rigel\n\n# classic Teams, retired\n%appdata%\\Microsoft\\Teams\\logs.txt' },
  clearwin: { title: 'Windows, new Teams: run as the user', q: '# quit Teams first, or the files stay locked\nGet-Process ms-teams -ErrorAction SilentlyContinue | Stop-Process -Force\n\nRemove-Item "$env:LOCALAPPDATA\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams\\*" -Recurse -Force' },
  clearmac: { title: 'Mac, in the Terminal, after quitting Teams', q: 'rm -rf ~/Library/Group\\ Containers/UBF8T346G9.com.microsoft.teams\nrm -rf ~/Library/Containers/com.microsoft.teams2' },
  install: { title: 'Install, check, and remove, as administrator', q: '# install for all users of this PC, from the internet or from a file\n.\\teamsbootstrapper.exe -p\n.\\teamsbootstrapper.exe -p -o "c:\\path\\to\\teams.msix"\n\n# is it there?\nGet-AppxPackage -Name "MSTeams"\n\n# remove it for everybody\nGet-AppxPackage *MSTeams* -AllUsers | Remove-AppxPackage -AllUsers' },
  force: { title: 'Force the newest version', q: 'Add-AppxPackage https://go.microsoft.com/fwlink/?linkid=2196060 `\n  -ForceUpdateFromAnyVersion -ForceTargetApplicationShutdown' },
};

export default {
  id: '4-2a', minutes: 55, widgets: { helpdesk },
  summary: 'Find out where a Teams fault sits before you repair anything. Collect logs, know when the cache matters, and fix installation, update, and sign-in problems.',
  sections: [
    { id: 'split', title: 'Halve the problem first', covers: [2, 4], html: `
<p class="lede">The first two questions cost a minute and save an hour. Does it fail on the web too? Is it one person or many?</p>
${table(['What you find', 'Look at'], [
  ['The web works, the app fails', 'The PC: version, WebView2, cache, antivirus, drivers'],
  ['The app works, the web asks for the sign-in again and again', 'Cookies in the browser'],
  ['Everything fails for one person', 'Account, password, license, Conditional Access'],
  ['Everything fails at one site', 'The network there: proxy, firewall, names'],
  ['Everybody, suddenly', 'Microsoft 365 admin center, <b>Health &gt; Service health</b>'],
])}
<div data-w="worked" data-d="example"></div>` },
    { id: 'logs', title: 'Collect logs', covers: [0], html: `
<p class="lede">Teams writes a diary all the time. Collect it right after the fault, before new entries push out the old ones.</p>
${table(['Client', 'What to press', 'You get'], [
  ['Windows', 'Menu of the Teams icon near the clock, <b>Collect support files</b>. Or <b>Ctrl+Alt+Shift+1</b>', 'Both sets, in Downloads'],
  ['Mac', '<b>Help &gt; Collect support files</b>. Or <b>Option+Command+Shift+1</b>', 'Both sets, in Downloads'],
  ['Web', 'Only the same keys', 'Weblogs, in Downloads of the browser'],
  ['iOS, Android', '<b>Settings &gt; Help &amp; feedback &gt; Send feedback &gt; Report a problem</b>', 'Sent to Microsoft, no file for you'],
])}
<p>There are two sets, and they are for different readers:</p>
${table(['', 'MS Teams Support Log Files', 'Weblogs'], [
  ['About', 'Calls, meetings, devices', 'The app: sign-in, chat, screens'],
  ['Who can read them', 'Only Microsoft, they are encrypted', 'You, it is plain text'],
  ['Before you send them', '<b>Zip the folder yourself</b>', 'Already compressed'],
  ['From the web client', 'Never', 'Yes'],
])}
<ul class="dense"><li>Wait until the banner <b>Downloading web logs</b> closes. Times in the logs are UTC.</li>
<li>With several accounts signed in, the logs cover all of them.</li>
<li>Media logging is always on. The old policy for it is gone.</li></ul>
<h3>Get the logs without the user</h3>
<ol><li>Teams admin center, <b>Users &gt; Manage users</b>, the user, tab <b>Client health</b>.</li>
<li>Select the client, then <b>Request client logs</b>. The status is Pending.</li>
<li>Later: <b>Teams client health &gt; View client logs</b>, and download.</li></ol>
<ul><li><b>Works for</b> the Windows and Mac apps. Not for virtual desktops, web, or phones.</li>
<li><b>The user</b> is not asked and sees nothing.</li>
<li><b>Time:</b> up to 8 hours, while Teams runs. The logs are kept for 30 days.</li>
<li><b>Who may:</b> Teams Administrator, Global Administrator, and both Teams Communications Support roles, Engineer and Specialist.</li></ul>
<div data-w="ask" data-d="askRemote"></div>
<details class="deep"><summary>Browser, rooms, virtual desktops, and other special cases</summary><div><ul class="dense">
<li><b>Web, deeper:</b> a browser trace (HAR file), and call data from <code>edge://webrtc-internals</code> or <code>chrome://webrtc-internals</code>.</li>
<li><b>Browser trace:</b> sign in to Teams <b>before</b> you start recording. Otherwise your password can be in the trace.</li>
<li><b>Any Teams Rooms device:</b> Teams Rooms Pro Management, <b>Rooms</b>, the device, <b>Actions &gt; Log Collection</b>. The file is on the Activity tab.</li>
<li><b>Surface Hub:</b> attach a keyboard and press the Windows keys.</li>
<li><b>Virtual desktop:</b> turn on <b>Extended Logging</b> in the Privacy settings, then press the keys. Media logs exist only with the new optimization, SlimCore.</li>
<li><b>File names:</b> Prod-Weblogs is the commercial cloud, Life-Weblogs private accounts, GCCH-Weblogs and DOD-Weblogs the US government.</li>
<li><b>Remote logs</b> hold no screenshots, memory dumps, or Windows event logs. They fail if a commercial and a government account are both signed in.</li>
<li><code>Get-CsTeamsRemoteLogCollectionConfiguration</code> shows the setting of your tenant.</li></ul><div data-w="pscode" data-d="roomlog"></div></div></details>
<details class="deep"><summary>Where the logs lie on the disk</summary><div><div data-w="pscode" data-d="paths"></div><p>Older texts, and some of Microsoft's own pages, still show the last one.</p></div></details>` },
    { id: 'cache', title: 'The cache: seldom the answer', covers: [1], html: `
<p class="lede">The cache holds local copies, so that Teams starts faster. Think of a photocopy: throwing it away helps only when the copy is wrong, not the original.</p>
<div data-w="ask" data-d="askCache"></div>
${table(['Clearing it helps', 'It does not help'], [
  ['<span style="font-weight:400">Old pictures or a damaged local copy on one PC</span>', 'Missing messages or chat history'],
  ['<span style="font-weight:400">Only the app is wrong, and the web is right</span>', 'A team or channel that does not appear'],
  ['<span style="font-weight:400">The logs are already saved</span>', 'Wrong notifications or unread counts'],
])}
<p>No message or file is lost, because they are in the cloud. The next start is slower.</p>
<h3>How to do it</h3>
<ul><li><b>Windows, light:</b> quit Teams and empty the folder below. The app settings stay.</li>
<li><b>Windows, heavy:</b> <b>Settings &gt; Apps &gt; Installed apps &gt; Microsoft Teams &gt; Advanced options &gt; Reset</b>. Also removes the personal settings of the app.</li>
<li><b>Mac:</b> quit with Command+Q, and run two commands.</li>
<li><b>Teams Rooms on Windows:</b> Teams Rooms Pro Management, <b>Restart device-Clear cache</b>.</li></ul>
<div class="callout trap"><b>Closing the window is not quitting</b> Teams goes on running next to the clock. Open the menu of its icon and choose Quit, or the files stay locked.</div>
<div data-w="pscode" data-d="clearwin"></div>
<div data-w="pscode" data-d="clearmac"></div>
<div data-w="pick" data-d="cache"></div>
<details class="deep"><summary>What is in the folder, and older paths</summary><div>${table(['Folder', 'Holds', 'Without it'], [
  ['IndexedDB', 'Chats and channels', 'A much slower start: "We\'re setting things up for you"'],
  ['CacheStorage, Code Cache', 'Code of the app', 'A slower start'],
  ['Cache', 'Pictures and other content', 'Downloaded again'],
  ['WebStorage', 'Data of apps inside Teams', 'These apps load slower once'],
  ['GPUCache, Logs, PerfLog', 'Graphics, logs', 'Nothing changes for the user, but the logs are gone'],
])}<ul class="dense">
<li><b>Retired classic Teams</b> used <code>%appdata%\\Microsoft\\Teams</code>. An answer with this path is wrong for the new app.</li>
<li>On a virtual desktop, do not redirect or delete the folder to keep profiles small. It must stay with the profile.</li></ul></div></details>` },
    { id: 'install', title: 'Install and update', covers: [2], html: `
<p class="lede">New Teams on Windows is a package that Windows itself installs and updates. So when it fails, the reason is often a Windows policy or a Windows service.</p>
${table(['You see', 'Reason', 'Repair'], [
  ['"Due to org policy, you can\'t install the new Teams"', 'A policy blocks packages for users without admin rights', 'Install for all users as administrator, or set the policies to Not configured'],
  ['"We\'ve run into an issue", on Windows 10', 'WebView2 is missing', 'Install WebView2'],
  ['Installed, but it does not open', 'Redirected Cookies, Cache, or TEMP folders, wrong rights on AppData, or trusted apps not allowed', 'Restore the real folders and rights, and allow trusted apps'],
  ['Fails on many PCs, reason unknown', 'Several', 'Run Microsoft\'s preinstallation check script, also through Intune'],
  ['<code>0x80070005</code>', 'No admin rights', 'Run the command as administrator'],
])}
<div data-w="pscode" data-d="install"></div>
<ul class="dense"><li><code>-p</code> installs for all users. <code>-o</code> takes a file instead of the internet.</li>
<li>Always download the newest bootstrapper.</li></ul>
<h3>How updates arrive</h3>
${table(['', 'Windows', 'Mac'], [
  ['How often', 'About twice a month, by itself', 'The same'],
  ['Brought by', '<b>Delivery Optimization</b>, a Windows service', '<b>Microsoft AutoUpdate</b>'],
  ['Applied', 'At a restart of Teams. It restarts itself when idle', 'At a restart. It never restarts itself'],
  ['Breaks when', 'The service is off or in <b>mode 100</b> (Bypass), downloads are blocked, or encrypted traffic is opened by a proxy', 'AutoUpdate is too old, or managed settings override the user\'s'],
])}
${table(['Age of the app', 'The user sees'], [
  ['Under 1 month', 'Nothing'],
  ['1 to 3 months', 'A reminder in the app'],
  ['Over 3 months', '<b>A page that blocks Teams:</b> update, contact IT, or continue on the web'],
])}
<ol><li>The user tries <b>Settings and more &gt; Check for updates</b>.</li>
<li>If that fails, force the update as below.</li>
<li><b>It works?</b> The package is fine, and the automatic way is broken.</li>
<li><b>It fails?</b> Look at the package system of Windows, and collect the Windows logs.</li></ol>
<div data-w="pscode" data-d="force"></div>
<div data-w="ask" data-d="askForced"></div>
<details class="deep"><summary>What Teams needs</summary><div>${table(['Platform', 'Needs'], [
  ['Windows', 'Windows 10 build 19041 or later, not LTSC. 4 GB of memory, 3 GB of disk, WebView2, Delivery Optimization on'],
  ['Mac', 'One of the three newest versions of macOS, 1.5 GB of disk'],
  ['Browsers', 'The three newest versions of Edge, Chrome, and Firefox, the two newest of Safari'],
  ['Linux', 'Only the web, or the web app'],
  ['Phones', 'The four newest versions of Android, the two newest of iOS'],
])}<p>Teams on the web is not supported in the browser of a phone or on a virtual desktop.</p></div></details>
<details class="deep"><summary>Policies, exclusions, Mac versions, and old remains</summary><div><ul class="dense">
<li>The three policies: <code>BlockNonAdminUserInstall</code>, <code>AllowAllTrustedApps</code>, <code>AllowDevelopmentWithoutDevLicense</code>.</li>
<li>In Group Policy: <b>Computer Configuration &gt; Administrative Templates &gt; Windows Components &gt; App Package Deployment</b>.</li>
<li>Old Windows builds show the same message by mistake. KB5031445 (Windows 10) and KB5031455 (Windows 11 22H2) fix it.</li>
<li>Tools must exclude <code>ms-teams.exe</code>, <code>ms-teamsupdate.exe</code>, <code>msteams_autostarter.exe</code>, and <code>msedgewebview2.exe</code>. Rules for <code>teams.exe</code> belong to the retired app.</li>
<li>Do not change rights in the WindowsApps folder.</li>
<li>Microsoft AutoUpdate: at least 4.52.22101101, better 4.73.24071426 or later. <code>defaults read com.microsoft.autoupdate2</code> shows its settings.</li>
<li>US government on Windows: the registry value <code>CloudType</code> chooses the cloud. 1 Commercial, 2 GCC, 3 GCC High, 4 DoD, 7 China (21Vianet).</li>
<li>Classic Teams left the <b>Teams Machine-Wide Installer</b> behind. Remove it.</li>
<li>The bootstrapper can also remove the app: <code>-x -m</code>.</li></ul></div></details>` },
    { id: 'health', title: 'Teams client health', covers: [3], html: `
<p class="lede">One call tells you about one PC. The page <b>Teams client health</b> in the Teams admin center tells you about all, often before anybody calls.</p>
<ul><li><b>Shows</b> crashes, failed starts, and failed updates of the Windows and Mac apps, over 7 and 28 days.</li>
<li><b>Leaves out</b> the web, phones, rooms, and virtual desktops. And it says nothing about call quality.</li>
<li><b>Tab Issues:</b> the insight, the affected devices and users, and what to do.</li>
<li><b>Tab Health:</b> each version with its status, devices, and crashes.</li>
<li><b>One person:</b> the tab <b>Client health</b> on the user's page.</li></ul>
${table(['Insight', 'Issue', 'What to do'], [
  ['Teams cannot reach its endpoint, or timed out', 'Start', 'Allow the Teams addresses in the firewall or proxy'],
  ['Script error', 'Start', 'Sign out and in again'],
  ['Unsupported operating system', 'Start', 'Update it'],
  ['Blocked by Group Policy', 'Update', 'Install for all users as administrator'],
  ['0x80072EE2 timed out, 0x80072EFE connection ended', 'Update', 'Check the network and proxy'],
  ['Delivery Optimization is disabled', 'Update', 'Turn it on'],
  ['0x8007000D, damaged data', 'Update', 'Update again'],
  ['External DNS', 'Update', 'Repair name resolution'],
  ['Root cause undetermined', 'Update', 'Force the update, then collect logs'],
  ['Any crash', 'Crash', '<b>First</b> exclude Teams and WebView2 in antivirus and data loss prevention tools'],
  ['Media stack', 'Crash', 'Update audio and video drivers'],
  ['WebView2', 'Crash', 'Look up its exit code'],
])}
<div data-w="ask" data-d="askClocks"></div>
<ul class="dense"><li>The three states of a version: <b>Latest Build</b>, <b>One or more builds behind</b> (under 30 days), and <b>Outdated</b> (over 30 days).</li>
<li>Devices and users can differ, because one shared PC has many users.</li></ul>
${table(['Question', 'Where'], [
  ['Why do apps crash or not update?', 'Teams client health'],
  ['Who runs which version or ring?', 'Teams desktop client usage report'],
  ['When does a new version reach us?', 'Alert rule <b>Teams client update rollout</b>'],
  ['Why did a call sound bad?', 'The user\'s page, Meetings &amp; calls'],
])}` },
    { id: 'signin', title: 'Sign-in problems', covers: [4], html: `
<p class="lede">Teams does not check passwords. Microsoft Entra does, and it writes down each attempt with a code. Read the code before you change anything.</p>
<ol><li>Run the sign-in diagnostic: <code>aka.ms/TeamsSignInDiag</code>.</li>
<li>Check for updates.</li>
<li>Read the code on the screen.</li>
<li>Only the web fails? Repair the cookies.</li>
<li>Reinstall, and at last send logs and code to Support.</li></ol>
${table(['Code', 'Meaning', 'Next step'], [
  ['0xCAA82EE7, 0xCAA82EE2', 'Teams cannot reach the internet or the service', 'Network, proxy, firewall'],
  ['0xCAA20004', 'Conditional Access refused', 'Entra sign-in log'],
  ['0xCAA70004, 0xCAA70007', 'A connection problem', 'Do other Office apps have it too?'],
  ['AADSTS50053', 'Locked after many attempts, or a malicious address', 'Unlock, and ask who tried'],
  ['AADSTS50055', 'Password expired', 'New password'],
  ['AADSTS50057', 'Account disabled', 'Should it be?'],
  ['AADSTS50076', 'A second proof is required now', 'Complete it'],
  ['AADSTS53003', 'Blocked by Conditional Access', 'Tab Conditional Access in the log'],
])}
<h3>Find the policy</h3>
<ol><li>Open <code>entra.microsoft.com</code>, then <b>Entra ID &gt; Monitoring &amp; health &gt; Sign-in logs</b>.</li>
<li>Filter by user and time, and open the failure.</li>
<li>Read the code. Then open the tab <b>Conditional Access</b>, which names each policy and its result.</li></ol>
<div data-w="pwsh" data-d="shell"></div>
<ul><li><b>Reports Reader</b> is enough to read the log.</li>
<li><b>The policy may not name Teams.</b> Teams needs Exchange and SharePoint at sign-in, so a rule for one of them stops it. See lesson 1.2b.</li>
<li><b>Test a change</b> with What If, and start new policies in report-only mode.</li></ul>
<div data-w="matcher" data-d="codes"></div>
<details class="deep"><summary>The sign-in loop in the browser</summary><div><ul class="dense">
<li>Allow third-party cookies for <code>[*.]microsoft.com</code>, <code>[*.]cloud.microsoft</code>, <code>[*.]microsoftonline.com</code>, <code>[*.]teams.microsoft.com</code>, <code>[*.]teams.skype.com</code>.</li>
<li>Also <code>[*.]sfbassets.com</code> and <code>[*.]skypeforbusiness.com</code>.</li>
<li>For all PCs, use the Edge policy <code>CookiesAllowedForUrls</code>.</li>
<li>Trusted sites: <code>https://login.microsoftonline.com</code> and <code>https://*.teams.microsoft.com</code>.</li></ul></div></details>
<details class="deep"><summary>Rooms, phones, guests, and more codes</summary><div><ul class="dense">
<li><b>Room account with 50076 or 50079:</b> it is asked for a second proof, and nobody can give one. Take this account out of the rule, not everybody.</li>
<li><b>Only Android phones or rooms fail:</b> a Conditional Access or Intune setting that these devices do not support. Exclude them with a device filter.</li>
<li><b>Surface Hub:</b> CAA20003 is a wrong clock or Conditional Access. Fix date and time first. CAA90014 is an expired password, the clock, or a second proof.</li>
<li><b>50079:</b> the user must set up a second proof. <b>50105:</b> the user is not assigned to the app.</li>
<li><b>50020:</b> the account of a guest does not exist in this tenant.</li>
<li><b>Only accounts of another company fail:</b> tenant restrictions, or a policy that limits sign-in.</li>
<li>Users see their own sign-ins at <code>mysignins.microsoft.com</code>.</li></ul></div></details>` },
    { id: 'desk', title: 'Your turn: six calls', covers: [0, 1, 2, 3, 4], html: `
<p class="lede">All six say "Teams does not work". Each has another cause. Test, then name the cause, then repair.</p>
<div data-w="helpdesk"></div>` },
  ],
  data,
  traps: [
    'Clearing the cache deletes the logs. Collect them first.',
    'Missing messages, teams, or notifications are not a cache problem.',
    'The path with %appdata% is classic Teams. New Teams uses %localappdata%\\Packages.',
    'Media logs are encrypted for Microsoft, and the web client never makes them.',
    'Delivery Optimization in mode 100 stops Teams updates.',
    'Outdated in client health means over 30 days. The blocking page comes after three months.',
    'Teams client health shows no web, mobile, room, or virtual desktop clients.',
    'A policy that blocks Teams may be aimed at SharePoint or Exchange.',
  ],
  cards: [
    ['Teams works on the web but not in the app. Where is the fault?', 'On the PC: version, WebView2, cache, antivirus, or drivers.'],
    ['Which keys collect logs on Windows?', 'Ctrl+Alt+Shift+1'],
    ['Which keys collect logs on a Mac?', 'Option+Command+Shift+1'],
    ['Which logs can you read yourself?', 'The weblogs. The support log files are encrypted for Microsoft.'],
    ['Which logs does the web client make?', 'Only weblogs. For media, use a browser trace and WebRTC internals.'],
    ['Where do you request logs without the user?', 'Teams admin center, the user, Client health, Request client logs.'],
    ['How long can remote logs take, and how long are they kept?', 'Up to 8 hours, and 30 days.'],
    ['What must you do before you clear the cache?', 'Collect the logs, because they lie in the same folder. Then quit Teams.'],
    ['Where is the cache of new Teams on Windows?', '%localappdata%\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams'],
    ['What does Reset remove that emptying the folder keeps?', 'The personal settings of the app.'],
    ['How do you install Teams for all users of a PC?', 'teamsbootstrapper.exe -p, as administrator.'],
    ['What is missing when Windows 10 says "We\'ve run into an issue"?', 'WebView2'],
    ['What does "Due to org policy, you can\'t install" mean?', 'A Windows policy blocks app packages for users without admin rights.'],
    ['What brings Teams updates on Windows?', 'Delivery Optimization. It must run, and not in mode 100.'],
    ['What brings Teams updates on a Mac?', 'Microsoft AutoUpdate'],
    ['What does the user see when Teams is over three months old?', 'A page that blocks the app. Teams on the web still works.'],
    ['A forced update works, but Teams falls behind again. What is wrong?', 'The automatic update path: Delivery Optimization or the network.'],
    ['What is the first step for any crash in client health?', 'Exclude Teams and WebView2 in antivirus and data loss prevention tools.'],
    ['What does 0x80072EE2 in client health mean?', 'The update timed out. Check the network and proxy.'],
    ['When is a version Outdated in client health?', 'When it is more than 30 days behind.'],
    ['What does 0xCAA20004 mean?', 'Conditional Access refused the sign-in.'],
    ['Which Entra code means blocked by Conditional Access?', 'AADSTS53003'],
    ['Which role is enough to read the sign-in logs?', 'Reports Reader'],
    ['Teams in the browser loops at the sign-in. What do you repair?', 'Third-party cookies for the Microsoft domains.'],
    ['How do you see which Conditional Access policy blocked a user?', 'Entra sign-in logs, open the failure, tab Conditional Access.'],
  ],
  quiz: [
    { q: 'A user on Windows had a call with sound in only one direction. The call has just ended. You must send data to Microsoft Support. What should the user do first?', o: ['Reset the Teams app in the Windows settings', 'Press Ctrl+Alt+Shift+1 and wait for the banner to close', 'Copy the file logs.txt from the %appdata% folder', 'Clear the Teams cache, then repeat the call to see it again'], a: 1, why: 'The keys collect both sets of logs right after the fault. The file logs.txt belongs to the retired classic app, and clearing the cache destroys the logs.' },
    { q: 'A manager with a Mac travels all week. Teams crashes daily. You need the logs without any action by the manager. What do you use?', o: ['Request client logs on the user\'s Client health tab', 'A browser trace on your own PC', 'The Teams desktop client usage report', 'The Log Collection action in Teams Rooms Pro Management'], a: 0, why: 'Remote collection works for Windows and Mac apps, and the user sees nothing. Pro Management is for rooms.' },
    { q: 'A user cannot find chats from last month. They are missing in the app and on the web. A colleague suggests clearing the cache. What do you say?', o: ['Yes, but only with the Reset option in Windows', 'Yes, but the user must quit Teams first', 'No, because a user without admin rights cannot clear the cache', 'No, because the web shows that it is not a local fault'], a: 3, why: 'The web client has no copy on this PC, so the cache cannot be the reason. Microsoft also says that clearing does not bring back messages.' },
    { q: 'You must empty the cache of new Teams on a Windows PC. The user wants to keep the app settings. What should you do?', o: ['Use Reset in the advanced options of the app', 'Delete the folder %appdata%\\Microsoft\\Teams', 'Quit Teams and empty its LocalCache folder', 'Remove the package and install it again'], a: 2, why: 'Emptying the folder keeps the settings, and Reset does not. The %appdata% folder is the one of classic Teams.' },
    { q: 'New PCs go to 500 users without admin rights. Each user sees "Due to org policy, you can\'t install the new Teams". What should you do?', o: ['Give the users local administrator rights', 'Tell the users to download Teams from another page', 'Deploy teamsbootstrapper.exe -p through Intune', 'Install the Teams Machine-Wide Installer'], a: 2, why: 'It installs Teams for all users with admin rights, without giving them to anybody. The Machine-Wide Installer belongs to the retired app.' },
    { q: 'All PCs at one site show the page for outdated Teams. Other sites are up to date. What do you check first?', o: ['The proxy and firewall of the site', 'The Teams licenses of the users there', 'The Teams update policy of the users', 'The password age of the accounts'], a: 0, why: 'One site shares one network, and updates come over it. An update policy only decides about preview features.' },
    { q: 'You force an update with Add-AppxPackage, and it works. Some weeks later, the PC is far behind again. What is the most likely cause?', o: ['A damaged Teams package on the PC', 'Delivery Optimization is set to mode 100', 'The user has no Teams license any more', 'The cache folder has become too large'], a: 1, why: 'Your command went around the automatic way. If only the automatic way fails, look at Delivery Optimization and the network.' },
    { q: 'Read the entry from Teams client health. What should you do first?', x: 'Issue     Crash\nInsight   Undetermined\nDevices   212 (28 days ago: 3)\nSince     December 8\nNote      New antivirus on December 8', o: ['Clear the cache on the 212 devices', 'Install an older version of Teams', 'Ask Microsoft Support for a new build', 'Exclude Teams and WebView2 from scanning'], a: 3, why: 'For every crash, the first step is to exclude Teams and WebView2 in security tools. Here the date points to them as well.' },
    { q: 'A user on a Citrix desktop reports crashes. You do not find the client in Teams client health. Why?', o: ['The page does not cover virtual desktops', 'The user has not sent any feedback about it yet', 'The page shows only the newest version', 'The user needs a Teams Premium license'], a: 0, why: 'Client health covers the Windows and Mac apps, but not virtual desktops, the web, phones, or rooms.' },
    { q: 'A user gets code 0xCAA20004 on a private laptop. On the company PC, the sign-in works. Where do you find the reason?', o: ['In the client logs of the laptop', 'In the firewall rules of the office', 'In the Entra sign-in log, tab Conditional Access', 'In the Call Quality Dashboard, grouped by device type'], a: 2, why: 'The code stands for Conditional Access, and the tab names the policy. A firewall problem would show 0xCAA82EE7 or 0xCAA82EE2.' },
    { q: 'Users cannot sign in to Teams from home. The only Conditional Access policy is for SharePoint. A colleague rules it out, because it does not name Teams. What do you answer?', o: ['That is right, so look at the network at home', 'It counts, because Teams needs SharePoint at sign-in', 'It counts only if the users open a file', 'That is right, because policies count only for one app'], a: 1, why: 'Exchange and SharePoint are checked when a user signs in to Teams. Planner or Whiteboard would be checked only when they are opened.' },
    { q: 'Teams in Edge returns to the sign-in page again and again. The desktop app of the same user works. What should you do?', o: ['Reset the password of the user', 'Reinstall the desktop app', 'Exclude the user from Conditional Access', 'Allow cookies for the Microsoft domains'], a: 3, why: 'The account is fine, because the app signs in. The browser cannot keep the sign-in without its cookies.' },
    { q: 'The help desk must read the Entra sign-in logs, and nothing more. Which role do you assign?', o: ['Teams Administrator', 'Reports Reader', 'Conditional Access Administrator', 'Security Administrator'], a: 1, why: 'It is the smallest role that can read the logs. The administrators could also change policies.' },
    { q: 'Which two clients can send their logs to the Teams admin center when you request them there? (Choose two.)', o: ['Teams on Windows', 'Teams in the browser', 'Teams on a Mac', 'Teams on a virtual desktop', 'Teams on an iPhone'], a: [0, 2], why: 'Remote collection covers the two desktop apps on real devices. For all others, the user collects the logs.' },
    { q: 'A meeting room device stopped signing in after you turned on multifactor authentication for all users. The log shows 50076 for its account. What is the best repair?', o: ['Turn off multifactor authentication for all users', 'Take the resource account out of this requirement', 'Clear the cache of the device with a restart', 'Give the account a Teams Premium license'], a: 1, why: 'Nobody can answer a second proof on a room account. The exception is for this one account, and all people stay protected.' },
    { q: 'Client health lists many PCs as Outdated, but their users can still work in Teams. How long after a release may an app work before it is blocked?', o: ['7 days', '14 days', '30 days', '3 months'], a: 3, why: 'The page that blocks Teams appears when the app is more than three months old. Outdated in client health starts after 30 days.' },
  ],
};
