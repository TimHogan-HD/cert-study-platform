// Lesson 1.5b: accounts and systems for Teams Rooms, and Teams on virtual desktops.
import { roomlab, vdimap, vdilab } from './fig-1-5b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, ...rows) => `<div class="scroll"><table class="t stk"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'The new meeting room worked yesterday. Today its screen asks for a password. In another office, calls from virtual desktops have no sound. <b>Neither device is broken. Where do you look?</b>',
    idea: 'Ask <b>who signs in, and which computer does the work</b>. A room is a user without hands. A virtual desktop should leave calls to the laptop.',
    points: ['<b>Room:</b> check mailbox, account, license, and Conditional Access', '<b>Virtual desktop:</b> follow the sound and video, not the picture'],
    know: ['Set up a Teams Room from the account to the first test meeting', 'Read the symptom on a room screen and find the setting behind it', 'Explain what media optimization moves, and which network needs the ports', 'Choose the client and settings for a virtual desktop, and protect the servers'],
  },
  setup: {
    title: 'From nothing to a working room', rows: [
      ['1', 'Create the room', 'Microsoft 365 admin center: <b>Resources &gt; Rooms &amp; equipment &gt; Add a resource</b>. Name, email address, capacity.'],
      ['2', 'Set the booking options', 'How the calendar answers invitations. The next section shows them.'],
      ['3', 'Reset the password', '<b>Users &gt; Active users</b>, the room. <b>Clear</b> the box that asks for a new password at first sign-in.'],
      ['4', 'Assign the license', 'Teams Rooms Basic or Teams Rooms Pro.'],
      ['5', 'Stop the password from expiring', 'With Microsoft Graph PowerShell.'],
      ['6', 'Sign in on the device, and test', 'Send an invitation, and join from the console.'],
    ], end: 'One account for each room system. A panel at the door uses the <b>same</b> account as the room.',
  },
  create: { title: 'The same with PowerShell', q: '# Exchange Online: a room mailbox that can sign in\nNew-Mailbox -Room -Name "mtr-harbor" -Alias mtr-harbor -MicrosoftOnlineServicesID mtr-harbor@contoso.com `\n  -EnableRoomMailboxAccount $true `\n  -RoomMailboxPassword (ConvertTo-SecureString -String \'<password>\' -AsPlainText -Force)\n\n# Microsoft Graph: the password never expires\nUpdate-MgUser -UserId mtr-harbor@contoso.com -PasswordPolicies DisablePasswordExpiration' },
  cal: { title: 'Settings that suit a Teams Room', q: 'Set-CalendarProcessing -Identity "mtr-harbor" `\n  -AutomateProcessing AutoAccept `\n  -DeleteComments $false `\n  -ProcessExternalMeetingMessages $true `\n  -AddOrganizerToSubject $false -DeleteSubject $false `\n  -RemovePrivateProperty $false `\n  -AllowRecurringMeetings $true -DeleteAttachments $true `\n  -AddAdditionalResponse $true -AdditionalResponse "This is a Microsoft Teams Meeting room!"' },
  title: {
    title: 'The room shows a name instead of a title', q: 'The screen of a room shows "Ana Lima" where it should say "Weekly planning". Everybody can join. This case is made up.',
    rows: [
      ['Joining works.', ['Is the account or the license wrong?', 'No. The room is signed in and has the link'], 'Leave account, license, and Conditional Access alone.'],
      ['The title is the name of the organizer.', 'The mailbox changed the invitation when it accepted it. One setting puts the organizer in the subject.', 'Look at the calendar processing of the mailbox.'],
      ['<code>AddOrganizerToSubject</code> is on.', 'A second setting could delete the subject too. Check both, or you come back tomorrow.', 'Set both to <code>$false</code>, and send a <b>new</b> test invitation.'],
    ],
    script: 'Set-CalendarProcessing -Identity "mtr-harbor" -AddOrganizerToSubject $false -DeleteSubject $false',
    end: 'what still works tells you which parts to leave alone. Then change one place, and test with a new invitation.',
  },
  askAccount: {
    q: 'A colleague makes the account for a meeting room under Voice > Resource accounts in the Teams admin center. Why can this never become a Teams Room?',
    o: [
      ['It needs a phone number first', false, 'A number is optional for both kinds. What must a room be able to do that a phone menu never does?'],
      ['It has no calendar, and its sign-in stays blocked', true, 'That kind is for auto attendants and call queues. A room must receive invitations and sign in on a device, so it starts as a room mailbox.'],
      ['It only appears after 24 hours', false, 'Waiting does not turn it into something else. What would people invite to a meeting?'],
      ['It needs a Teams Rooms Pro license', false, 'A license adds services. Does it give the account a mailbox that people can book?'],
    ],
  },
  askMfa: {
    q: 'A policy asks every user to approve each sign-in on a phone. Why is an exception for rooms not simply a hole in security?',
    o: [
      ['Rooms hold no secret information', false, 'They hold calendars and join meetings. Think of another way to be sure that the right device signs in.'],
      ['A long password is as good as two proofs', false, 'A password alone can be stolen, however long it is. What else can a room show?'],
      ['The device and its location can be the second proof', true, 'A compliant device in a trusted place is something a thief does not have. And it needs nobody to press a button.'],
      ['An administrator can approve the prompt instead', false, 'At seven in the morning, for forty rooms? Look for a proof that needs no person.'],
    ],
  },
  askBlack: {
    q: 'A user on an optimized virtual desktop takes a screenshot of a video call. The video is a black square. What does that tell you?',
    o: [
      ['The video is drawn on the laptop', true, 'The virtual desktop never has the video. It only leaves a gap in the window, and the laptop fills it. That is optimization at work.'],
      ['The network drops the video', false, 'The user saw the video. So it arrived somewhere. Where?'],
      ['The virtual desktop has too little power', false, 'Then the video would be jerky for the user too. Which computer took the screenshot?'],
      ['The other person switched the camera off', false, 'The user saw them a second ago. Which computer had the picture?'],
    ],
  },
  askPool: {
    q: 'Pooled desktops are reset every night, so you switched off automatic updates for Teams. After three months, nobody can open Teams. Why?',
    o: [
      ['The user profiles are damaged', false, 'Then a few people would have trouble, not all on the same day. What gets older every day here?'],
      ['The licenses have expired', false, 'Teams on other computers would stop too. What is special about these desktops?'],
      ['The plug-in on the laptops is missing', false, 'Without it, Teams opens, and only calls get worse. What did you take over when you switched updates off?'],
      ['The copy of Teams in the image is too old', true, 'Teams warns after 60 days and is blocked after 90. If it may not update itself, updating the image is your job.'],
    ],
  },
  where: { title: 'Where do you go?', pairs: [['License', 'Microsoft 365 admin center'], ['Booking rules of the mailbox', 'Exchange admin center'], ['Password policy, Conditional Access', 'Microsoft Entra admin center'], ['Enrollment and compliance', 'Intune admin center'], ['Health, updates, room settings', 'Teams Rooms Pro Management portal'], ['Phone number', 'Teams admin center']] },
  image: { title: 'Install Teams in the image, for all users', q: 'teamsbootstrapper.exe -p\n\n# from a file, without the internet\nteamsbootstrapper.exe -p -o "C:\\Install\\MSTeams-x64.msix"' },
  policy: { title: 'No calls for people who are not optimized', q: 'New-CsTeamsVdiPolicy -Identity OnlyOptimizedPolicy -DisableAudioVideoInCallsAndMeetings $True -DisableCallsAndMeetings $True\n\nGrant-CsTeamsVdiPolicy -Identity "farid.nasser@contoso.com" -PolicyName OnlyOptimizedPolicy' },
  fits: {
    title: 'What fits this desktop?', items: [
      { q: 'Azure Virtual Desktop, opened from Windows laptops. People have many video calls.', o: ['Windows App with SlimCore', 'Teams in a browser', 'Windows App with WebRTC'], a: 0, why: 'The plug-in is part of Windows App, and SlimCore is the default. Teams on the web is not supported on a virtual desktop.' },
      { q: 'Citrix, opened from Linux thin clients. Calls work with WebRTC today.', o: ['Switch to SlimCore now', 'Keep WebRTC', 'Turn optimization off'], a: 1, why: 'Linux thin clients are left out of the WebRTC retirement. The dates are for Windows and Mac.' },
      { q: 'Citrix, opened from Windows laptops that still use WebRTC.', o: ['Stay until it breaks', 'Move calls to the servers', 'Add the plug-in for SlimCore'], a: 2, why: 'WebRTC stops working there on April 1, 2027. Calls on the servers are not supported.' },
      { q: 'A user opens a Windows 365 desktop, and in it a second virtual desktop with Teams.', o: ['Open Teams on the first desktop', 'Update the plug-in on both', 'Open more ports at home'], a: 0, why: 'A desktop inside a desktop is called double hop, and it is not supported for calls.' },
      { q: 'Teams for calls should run on session hosts with Windows Server 2019.', o: ['Install a newer Teams', 'Move to Windows Server 2022', 'Set the VDI policy to Enabled'], a: 1, why: 'Windows Server 2016 and 2019 are not supported. Windows Server 2022 and 2025 are.' },
    ],
  },
  recall: { id: '15b', items: [
    ['Which four places do you check when a room fails?', ['Read the screen first, then check:', 'Mailbox: how it answers invitations', 'Account: password and first sign-in', 'License: Rooms Basic or Pro', 'Conditional Access: anything that needs a person']],
    ['Why does a room lose its Join button?', 'The link is in the text of the invitation. With DeleteComments on, the mailbox throws the text away. Invitations from outside also need ProcessExternalMeetingMessages.'],
    ['How can a room give a second proof without a prompt?', 'With a compliant device and a trusted location. Rooms are left out of the policy that sends prompts.'],
    ['What does media optimization change?', 'The laptop runs the call and talks to Microsoft 365 directly. The virtual desktop only runs the Teams window.'],
    ['Why open the ports in the branch and not at the servers?', 'In an optimized call, sound and video start at the laptop. The network of the virtual desktop does not see them.'],
  ] },
};
const KIND = ['', 'Room or panel', 'Phone menu'], CP = ['Setting', 'Room', 'What you see if it is wrong'], CA = ['Control', 'Room on Windows', 'Room on Android, panel, phone'], WA = ['', 'Teams Rooms on Windows', 'Teams Rooms on Android'], ST = ['', 'SlimCore (new, default)', 'WebRTC (old)', 'Not optimized'], PF = ['Virtual desktop', 'Client on the laptop', 'The plug-in'], END = ['Laptop and virtual desktop', 'WebRTC support ends', 'WebRTC stops working'], NET = ['Traffic', 'Open from the user\'s network'];

export default {
  id: '1-5b', minutes: 60, widgets: { roomlab, vdimap, vdilab },
  summary: 'Set up a Teams Room from the mailbox to the first meeting, and repair the usual faults. Then plan Teams on virtual desktops, so that calls run on the device in front of the user.',
  sections: [
    { id: 'account', title: 'A room is an account', covers: [0], html: `
<p class="lede">A Teams Room is a computer that signs in as the room itself. People invite it, so it needs a mailbox, a license, and a password.</p>
<div class="callout trap"><b>Two things share one name</b> Both are called <b>resource account</b>. Choose the wrong one, and nothing you do later will help.</div>
${table(KIND, ['<b>Made in</b>', 'Microsoft 365 admin center, <b>Rooms &amp; equipment</b>', 'Teams admin center, <b>Voice &gt; Resource accounts</b>'], ['<b>With PowerShell</b>', '<code>New-Mailbox -Room</code>', '<code>New-CsOnlineApplicationInstance</code>'], ['<b>Mailbox and calendar</b>', '<b>Yes</b>', 'No'], ['<b>Sign-in</b>', '<b>Must work,</b> the device signs in', 'Blocked, and must stay so'], ['<b>License</b>', 'Teams Rooms Basic or Pro. A panel alone: Teams Shared Space', 'Teams Phone Resource Account, free'])}
<div data-w="ask" data-d="askAccount"></div>
<div data-w="steps" data-d="setup"></div>
<div data-w="pscode" data-d="create"></div>
<ul><li><b>The sign-in name</b> must be the same as the primary email address.</li>
<li><b>Cloud-only accounts</b> are recommended. A mailbox on your own Exchange server needs a hybrid setup.</li>
<li><b>A common start of the name,</b> such as <code>mtr-</code>, lets a dynamic group collect all rooms.</li>
<li><b>Never one account for two rooms.</b> The license does not allow it.</li></ul>
<details class="deep"><summary>Existing rooms, defaults, and roles</summary><div><ul class="dense">
<li>A room mailbox that exists already: <code>Set-Mailbox -Identity ConferenceRoom02 -EnableRoomMailboxAccount $true -RoomMailboxPassword ...</code></li>
<li>Booking defaults: repeating meetings allowed, accepted by itself, up to 180 days ahead, 24 hours at most.</li>
<li>The default time zone is Pacific Time. Change it.</li>
<li>Roles: User Administrator for the account, Exchange Administrator for the mailbox, Billing Administrator to buy licenses, Teams Administrator for the device.</li></ul></div></details>` },
    { id: 'calendar', title: 'How a room handles invitations', covers: [0], html: `
<p class="lede">Nobody in the room reads its mail. So the mailbox follows rules, and one wrong rule can take the Join button away.</p>
${table(CP, ['<code>AutomateProcessing</code>', '<code>AutoAccept</code>', 'Invitations wait, and the room is not booked'], ['<code>DeleteComments</code>', '<code>$false</code>', '<b>No Join button.</b> The link was in the text'], ['<code>ProcessExternalMeetingMessages</code>', '<code>$true</code>', 'Invitations from other companies do nothing'], ['<code>AddOrganizerToSubject</code>, <code>DeleteSubject</code>', '<code>$false</code>', 'A wrong title, or none'], ['<code>RemovePrivateProperty</code>', '<code>$false</code>', 'Private meetings lose their private mark'])}
<p>These rules belong to Exchange, not to Teams. One command sets them all:</p>
<div data-w="pscode" data-d="cal"></div>
<div data-w="worked" data-d="title"></div>
<div class="callout note"><b>Zoom and Webex</b> Rooms can join meetings of both, also with Rooms Basic. It takes <code>DeleteComments $false</code>, invitations from outside, and third-party join switched on for the device.</div>` },
    { id: 'signin', title: 'Sign-in for room accounts', covers: [0], html: `
<p class="lede">Every sign-in rule for people assumes that somebody can react. A room cannot.</p>
<ul><li><b>Password:</b> it never expires, and no change is asked at first sign-in.</li>
<li><b>No prompts:</b> leave rooms out of policies that ask for multifactor authentication.</li>
<li><b>No sign-in frequency:</b> it signs the room out again and again.</li></ul>
<div data-w="ask" data-d="askMfa"></div>
<h3>What Conditional Access can ask</h3>
${table(CA, ['<b>Compliant device</b>', '<b>Yes</b>', '<b>Yes</b>'], ['<b>Location</b>', '<b>Yes</b>', '<b>Yes</b>'], ['<b>Multifactor authentication</b>', 'Not supported', 'Listed as supported, but do not use prompts'], ['<b>Sign-in frequency, terms of use, authentication strength, app protection, hybrid join</b>', 'Not supported', 'Not supported'], ['<b>Block device code flow</b>', 'No harm', '<b>Breaks remote sign-in</b>'])}
<p><b>Your turn.</b> A room has faults in the four places you now know. Start with the screen.</p>
<div data-w="roomlab"></div>
<details class="deep"><summary>Rules for a compliant device</summary><div><ul class="dense">
<li><b>Windows:</b> set no Windows version and no password rules. The room updates itself, and its local account <code>Skype</code> must sign in alone.</li>
<li><b>Android:</b> version, security patch level, rooted devices, and encryption work. Password rules do not.</li>
<li>Conditional Access for rooms needs Rooms Pro. Rooms Basic does not have it.</li></ul></div></details>
<details class="deep"><summary>Rooms without a password (optional)</summary><div>
<p>Newer versions can replace the password with a key that stays in the device. The first sign-in still uses a password.</p>
<ul class="dense"><li>In the Pro Management portal: <b>Planning &gt; Resource Accounts &gt; Migration &gt; Schedule migration</b>.</li>
<li>Windows needs Windows 11 24H2, joined to Microsoft Entra (not hybrid). Android needs version 10 or later. Crestron rooms on Windows do not work yet.</li>
<li>After that, a new password no longer signs the device out, and blocking device code flow does no harm.</li>
<li>Set the device up again, and the key is gone. To go back, Windows needs a full reset. Android only signs out.</li>
<li>A Teams Administrator migrates. <b>Cleanup password</b> also needs Password or User Administrator.</li></ul></div></details>` },
    { id: 'systems', title: 'Windows, Android, and the right admin center', covers: [0], html: `
<p class="lede">Rooms come in two kinds. The account is the same, but updates and bulk setup differ.</p>
${table(WA, ['<b>Local account</b>', 'Windows user <code>Skype</code>. Administrators use admin mode', 'Settings of the device'], ['<b>App updates</b>', 'From Microsoft by themselves', 'Update rings in the portal'], ['<b>Set up many</b>', 'XML file, or the portal', 'Template in the portal'], ['<b>No hands on site</b>', 'Autopilot with Autologin', 'Remote provisioning with a code'], ['<b>Your own Windows update rules</b>', '<b>Turn them off</b> (WSUS, Windows Update for Business)', 'Does not apply'])}
<div data-w="matcher" data-d="where"></div>
<details class="deep"><summary>Autopilot with Autologin</summary><div><ul class="dense">
<li>The device installs itself and signs in when somebody plugs it in.</li>
<li>Needs Rooms Pro, Windows 11, Microsoft Entra join (not hybrid), a self-deploying profile, and a group tag that starts with <code>MTR-</code>.</li>
<li>Give it its account under <b>Planning &gt; Autopilot devices</b>. The state Ready lasts up to 90 days.</li>
<li>Roles: Intune Administrator and Teams Rooms Pro Manager.</li></ul></div></details>
<details class="deep"><summary>The settings file for Windows rooms</summary><div><ul class="dense">
<li>The file is <code>SkypeSettings.xml</code>. The room reads it at a restart, and then deletes it.</li>
<li>Folder: <code>C:\\Users\\Skype\\AppData\\Local\\Packages\\Microsoft.SkypeRoomSystem_8wekyb3d8bbwe\\LocalState</code></li>
<li>Upper and lower case count. One bad line stops everything after it.</li>
<li>Skype for Business itself has not been supported on Teams Rooms since October 1, 2023.</li></ul></div></details>` },
    { id: 'vdi', title: 'Where a virtual desktop runs the call', covers: [1], html: `
<p class="lede">A virtual desktop runs on a server, and the user sees a picture of it. That is a bad way to send a video call.</p>
<ul><li><b>Virtual desktop infrastructure (VDI)</b> is the name for such desktops and the servers behind them.</li>
<li><b>Media optimization</b> hands the call to the device in front of the user.</li></ul>
<div data-w="vdimap"></div>
<div data-w="ask" data-d="askBlack"></div>
<h3>Three states of a call</h3>
<p>Two engines can do the optimizing. <b>SlimCore</b> is the current one, and <b>WebRTC</b> is on its way out.</p>
${table(ST, ['<b>The call runs on</b>', 'User\'s device', 'User\'s device', '<b>Virtual desktop</b>'], ['<b>Supported</b>', 'Yes', 'Ending', 'Not for calls. Chat is fine'], ['<b>Teams shows</b>', 'AVD SlimCore Media Optimized', 'AVD Media Optimized', 'A warning icon'], ['<b>1080p, large gallery, network priority</b>', 'Yes', 'No', 'No'], ['<b>Media bypass, Location-Based Routing, Operator Connect</b>', 'Yes', 'No', 'No optimization'], ['<b>Own background picture</b>', 'Yes', 'No', 'No optimization'], ['<b>Blur, give control, emergency calls</b>', 'Yes', 'Yes', 'No optimization'])}
<div class="callout trap"><b>Read the banner carefully</b> "AVD Media Optimized" is the <b>old</b> engine. Only the text with <b>SlimCore</b> is the new one. AVD is Azure Virtual Desktop.</div>
<div data-w="vdilab"></div>
<details class="deep"><summary>More about the engines</summary><div><ul class="dense">
<li>SlimCore has four parts: Teams on the virtual desktop, a virtual channel, a small plug-in in the client, and the SlimCore package of about 50 MB.</li>
<li>The plug-in loads the package onto the laptop. That needs no administrator rights and no restart.</li>
<li>Look under the banner at the top left, or <b>Settings &gt; About</b>. A user who is not optimized can choose <b>Optimize virtual desktop and restart</b>.</li>
<li>Presenters in a town hall are optimized with SlimCore only. For people who watch one, it is a public preview.</li>
<li>In the Call Quality Dashboard, SlimCore is <b>VDI 2.0 Optimized</b> and WebRTC is <b>Optimized</b>.</li>
<li>An account that is signed in to several clouds cannot use WebRTC at all.</li></ul></div></details>` },
    { id: 'plan', title: 'Plan and set up virtual desktops', covers: [1], html: `
<p class="lede">Three places need work: the client on the laptop, the network around the laptop, and the image of the virtual desktop.</p>
<h3>1. The client</h3>
${table(PF, ['<b>Azure Virtual Desktop, Windows 365</b>', 'Windows App', 'Built in'], ['<b>Citrix</b>', 'Citrix Workspace app 2402 or later', 'An add-on: <code>/installMSTeamsPlugin</code>'], ['<b>Omnissa Horizon</b>', 'Horizon Client 8.17 or later', 'Built in'], ['<b>Amazon WorkSpaces</b>', 'WorkSpaces client', 'Built in'])}
<div class="callout note"><b>WebRTC is retiring</b> Older material treats it as the way to optimize. On Windows with Citrix, Azure Virtual Desktop, or Windows 365, support has already ended.</div>
${table(END, ['<b>Windows</b> with Citrix, Azure Virtual Desktop, Windows 365', 'October 1, 2026', '<b>April 1, 2027</b>'], ['<b>Mac</b>', 'April 1, 2027', 'September 1, 2027'], ['<b>Windows</b> with Omnissa', 'July 1, 2027', 'October 1, 2027'], ['<b>Linux</b> thin clients', 'Not affected', 'Not affected'])}
<h3>2. The network of the user</h3>
${table(NET, ['<b>Audio and video</b>', '<b>UDP 3478 to 3481</b> to 52.112.0.0/14 and 52.122.0.0/15'], ['<b>Signals</b>', 'TCP 443 and 80, UDP 443'], ['<b>SlimCore package, backgrounds</b>', 'TCP 443 and 80 to <code>*.office.net</code> and <code>graph.microsoft.com</code>'], ['<b>Direct Routing without media bypass</b>', 'Also UDP 49152 to 53247'])}
<p>Send this traffic around a VPN, not through it. The program on the laptop is <code>MsTeamsVdi.exe</code>.</p>
<h3>3. The image</h3>
<div data-w="pscode" data-d="image"></div>
<ul><li><b>Say that it is a virtual desktop.</b> Azure Virtual Desktop and Windows 365 need the registry value <code>IsWVDEnvironment</code> = 1.</li>
<li><b>Desktops that are reset:</b> set <code>disableAutoUpdate</code> = 1, and update the image yourself.</li>
<li><b>Keep the user profile</b> with FSLogix. Folder redirection or roaming profiles alone are not supported.</li></ul>
<div data-w="ask" data-d="askPool"></div>
<h3>Protect the servers</h3>
<p>If optimization fails, the call falls back to the server. A Teams VDI policy can forbid that:</p>
<div data-w="pscode" data-d="policy"></div>
<ul><li><code>DisableCallsAndMeetings</code>: no calls, no meetings, no sharing from a chat, for users who are not optimized.</li>
<li><code>DisableAudioVideoInCallsAndMeetings</code>: no calls between two people. They can still join a meeting, share a screen, and use a phone for the sound.</li>
<li><code>VDI2Optimization</code> set to <code>"Disabled"</code> keeps a user off SlimCore. By default it is enabled.</li></ul>
<div data-w="pick" data-d="fits"></div>
<details class="deep"><summary>Versions and system requirements</summary><div><ul class="dense">
<li>Teams on Azure Virtual Desktop and Windows 365: 24193.1805.3040.8975 or later. On Citrix: 24295.605.3225.8804.</li>
<li>Teams on Amazon: 25198.1109.3837.4725. On Omnissa, and with Mac laptops: 26072.521.4595.7966.</li>
<li>Laptop: Windows 10 version 1809 or later, 4 cores with 1.1 GHz, 4 GB of memory.</li>
<li>Virtual desktop: Windows 10 version 2004 (build 19041) or later, Windows Server 2022 or 2025. <b>Not</b> Windows Server 2016 or 2019.</li>
<li>Not supported: Teams on the web in a virtual desktop, and a virtual desktop inside another one (double hop).</li></ul></div></details>
<details class="deep"><summary>Registry, profiles, and blocked installs</summary><div><ul class="dense">
<li>All Teams values are DWORDs under <code>HKLM\\SOFTWARE\\Microsoft\\Teams</code>. <code style="white-space:nowrap">teamsbootstrapper.exe -x</code> removes Teams.</li>
<li><code>DisableFallback</code> works like the policy, for one virtual desktop: 1 is no calls when not optimized, 2 is audio only. 0 or no value allows them.</li>
<li>FSLogix must be 2210 HotFix 4 or later. Keep the folder <code>AppData\\Local\\Packages\\MSTeams_8wekyb3d8bbwe</code>.</li>
<li>If laptops block app packages (<code>BlockNonAdminUserInstall</code>, <code>AllowAllTrustedApps</code>), SlimCore cannot install. Allow <code>Microsoft.Teams.SlimCoreVdi*.*_8wekyb3d8bbwe</code>.</li>
<li>WebRTC switched off in Citrix Studio does not stop SlimCore. Only the Teams policy does.</li></ul></div></details>
<details class="deep"><summary>Network priority and location rules</summary><div><ul class="dense">
<li>Mark the traffic on the laptop, for <code>MsTeamsVdi.exe</code>. Audio: ports 50000 to 50019, DSCP 46.</li>
<li>Video: ports 50020 to 50039, DSCP 34. Sharing: ports 50040 to 50059, DSCP 18.</li>
<li>Continuous Access Evaluation with strict location looks at the address of the laptop. That can ask people to sign in again and again.</li>
<li>The owner of the virtual desktops changes images and registry. The Teams Administrator sets the VDI policy.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'A room account is not made under Voice, Resource accounts. That kind is for phone menus.',
    'DeleteComments set to $true removes the Join button.',
    'Rooms Basic can join Zoom and Webex meetings. Buying Pro does not repair a missing Join button.',
    'A room password that expires signs out every room on the same day.',
    'Never ask a room to approve a prompt. Use a compliant device and a trusted location.',
    'The media ports for virtual desktops are opened for the laptop, not for the servers.',
    'AVD Media Optimized is the old engine, WebRTC. The new one says SlimCore.',
    'With automatic updates off, Teams in the image is blocked after 90 days.',
  ],
  cards: [
    ['Where do you create the account for a Teams Room?', 'Microsoft 365 admin center, Resources, Rooms & equipment. Or New-Mailbox -Room.'],
    ['Which two mailbox settings bring back Join for outside meetings?', 'DeleteComments $false and ProcessExternalMeetingMessages $true.'],
    ['Which value makes a room accept invitations by itself?', 'AutomateProcessing AutoAccept.'],
    ['How do you stop a room password from expiring?', 'Update-MgUser with -PasswordPolicies DisablePasswordExpiration.'],
    ['Which account does a panel use when the room has a room system?', 'The same account as the room system.'],
    ['What must match the sign-in name of a room?', 'Its primary email address.'],
    ['What replaces a prompt as second proof for rooms?', 'A compliant device plus a trusted location.'],
    ['Which session control signs rooms out again and again?', 'Sign-in frequency. It is not supported.'],
    ['Which compliance rules must you not set for Windows rooms?', 'Windows version and password rules.'],
    ['Local Windows account of a Teams Room?', 'Skype'],
    ['File for bulk settings on Windows rooms?', 'SkypeSettings.xml. It is read at restart and then deleted.'],
    ['Zero-touch setup for Windows rooms?', 'Windows Autopilot with Autologin. It needs Rooms Pro.'],
    ['Where do you change booking rules of a room?', 'In Exchange, with Set-CalendarProcessing.'],
    ['What does media optimization do?', 'The user\'s device runs the call instead of the virtual desktop.'],
    ['Current engine for optimization?', 'SlimCore. It is on by default.'],
    ['When does WebRTC stop on Windows with Citrix, AVD, and Windows 365?', 'April 1, 2027. Support ended October 1, 2026.'],
    ['Which clients keep WebRTC?', 'Linux thin clients.'],
    ['Which ports does an optimized call need, and from where?', 'UDP 3478 to 3481, from the user\'s network.'],
    ['Which policy forbids calls without optimization?', 'CsTeamsVdiPolicy, with DisableCallsAndMeetings set to true.'],
    ['Which registry value marks an Azure Virtual Desktop for Teams?', 'IsWVDEnvironment = 1'],
    ['How do you install Teams for all users of an image?', 'teamsbootstrapper.exe -p'],
    ['What keeps the Teams profile on pooled desktops?', 'FSLogix.'],
    ['Teams in an image is not updated. When does it warn, and when is it blocked?', 'Warning after 60 days, blocked after 90 days.'],
    ['What is a double hop?', 'A virtual desktop inside another one. It is not supported for Teams calls.'],
  ],
  quiz: [
    { q: 'You prepare the first Teams Rooms system for a new office. People must be able to invite the room, and the device must sign in by itself. What should you create first?', o: ['A resource account under Voice in the Teams admin center', 'A user account with a Microsoft 365 E3 license', 'A room under Rooms & equipment in the Microsoft 365 admin center', 'A shared mailbox with a calendar in the Exchange admin center, for the room'], a: 2, why: 'A room needs a room mailbox with a calendar. The resource account under Voice is for phone menus. It has no mailbox, and its sign-in stays blocked.' },
    { q: 'Meetings appear on the console of a room, but the Join button is missing for all of them. The license is Teams Rooms Pro. What should you change?', o: ['Set DeleteComments to $false', 'Set AllowRecurringMeetings to $true', 'Assign a second license to the room', 'Set AddOrganizerToSubject to $true'], a: 0, why: 'The link to join is in the text of the invitation, and DeleteComments throws that text away. The license is not the problem.' },
    { q: 'A room with Teams Rooms Basic joins Teams meetings without trouble. Invitations from a partner that uses Webex are never booked. Direct guest join is on for the device. What should you do?', o: ['Replace the license with Teams Rooms Pro', 'Set ProcessExternalMeetingMessages to $true', 'Add the partner as a guest in Microsoft Entra ID', 'Set the password of the room to never expire'], a: 1, why: 'The mailbox ignores invitations from outside. Joining Webex meetings is part of Rooms Basic, so a new license would change nothing.' },
    { q: 'All 25 rooms of a company were set up in the same week. 90 days later, all of them are signed out on the same morning. How do you prevent this?', o: ['Install all the rooms again from a newer Windows image', 'Move the rooms to the update ring Executive', 'Assign Teams Rooms Pro to all the rooms', 'Set the passwords of the rooms to never expire'], a: 3, why: 'The same day for all, after 90 days, points to the password policy. A new image would only start the next 90 days.' },
    { q: 'A new Conditional Access policy asks all users for multifactor authentication. Your Teams Rooms on Windows can no longer sign in. Security still wants two proofs for rooms. What should you do?', o: ['Leave rooms out, and require a compliant device and a trusted location', 'Leave rooms in, and approve their prompts from one administrator phone', 'Leave rooms out, and require a sign-in every eight hours', 'Require phishing-resistant authentication strength for all rooms'], a: 0, why: 'The device and the location are proofs that need no person. Sign-in frequency and authentication strength are not supported on Teams Rooms.' },
    { q: 'A room has a Teams Rooms system. You add a Teams panel outside the door. Which account should the panel use?', o: ['The account of the administrator', 'A new account with Teams Shared Space', 'The same account as the room system', 'A resource account from the Voice page'], a: 2, why: 'Room system and panel share one account, with one Teams Rooms Pro license. Two accounts would be two rooms with two calendars.' },
    { q: 'You deploy 60 Teams Rooms on Windows. On site, somebody may only plug them in. Which two things do you need? (Choose two.)', o: ['Windows Autopilot with Autologin', 'Teams Rooms Basic licenses', 'Microsoft Entra hybrid join', 'Teams Rooms Pro licenses', 'A verification code for each room'], a: [0, 3], why: 'Autologin needs Rooms Pro, Windows 11, and Microsoft Entra join. Hybrid join does not work. Verification codes are for Android devices.' },
    { q: 'You want to check that your Teams Rooms on Windows are compliant. Which rule should you leave out of the compliance policy?', o: ['Firewall must be on', 'Secure Boot must be on', 'Antivirus must be turned on', 'Password must be long'], a: 3, why: 'Password rules can stop the local account Skype from signing in by itself. The other three are part of a Teams Room anyway.' },
    { q: 'Read the settings of a room. Which symptom do people report?', x: 'AutomateProcessing         : AutoAccept\nDeleteComments             : False\nDeleteSubject              : False\nAddOrganizerToSubject      : True\nProcessExternalMeetingM... : True', o: ['The screen shows the organizer instead of the title', 'The room does not answer any invitation', 'The Join button is missing in all meetings', 'Invitations from other companies are ignored'], a: 0, why: 'Only AddOrganizerToSubject is off target. The room accepts by itself, keeps the text with the link, and processes invitations from outside.' },
    { q: 'Users open Azure Virtual Desktop from a branch office. Teams shows AVD SlimCore Media Optimized. Calls connect, but there is no sound. What should you do?', o: ['Open UDP 3478 to 3481 from the network of the session hosts', 'Open UDP 3478 to 3481 from the network of the branch office', 'Open TCP 443 from the network of the session hosts', 'Send the traffic of the branch office through a VPN'], a: 1, why: 'The call is optimized, so sound starts at the device in the branch. The session hosts do not carry it, and a VPN is not recommended for media.' },
    { q: 'Calls from users who are not optimized overload your session hosts. Users who are optimized must still be able to call. What should you do?', o: ['Assign a calling policy that forbids private calls', 'Turn off the WebRTC optimization of Teams in Citrix Studio', 'Set VDI2Optimization to Disabled for all users', 'Assign a Teams VDI policy with DisableCallsAndMeetings'], a: 3, why: 'The VDI policy only acts when a user is not optimized. A calling policy would stop calls on every device. Turning SlimCore off makes it worse.' },
    { q: 'A company uses non-persistent virtual desktops. Automatic updates of Teams are off in the image. What must the administrators plan?', o: ['A new image with a current Teams, well within 90 days', 'A new Teams license for each of the desktops, every 90 days', 'A restart of all the session hosts, every 60 days', 'A new plug-in on the laptops, within 60 days'], a: 0, why: 'Teams warns after 60 days and is blocked after 90. With updates off, only a new image brings a new version.' },
    { q: 'Your documents say that calls on Azure Virtual Desktop are optimized with WebRTC. The laptops run Windows. It is January 2027. What should you recommend?', o: ['Keep WebRTC, because SlimCore is only a preview', 'Keep WebRTC, because Windows laptops are exempt', 'Move to SlimCore, because WebRTC stops in April 2027', 'Turn optimization off, because both engines retire'], a: 2, why: 'WebRTC support for this combination ended on October 1, 2026, and it stops working on April 1, 2027. Only Linux thin clients are exempt.' },
    { q: 'You build an image for pooled Azure Virtual Desktop hosts with Windows Server 2022. User settings of Teams must stay between sessions. What should you use?', o: ['Folder redirection of the AppData folder to a file server', 'FSLogix profiles with the Teams folder kept', 'Roaming profiles on a file server', 'Teams on the web instead of the app'], a: 1, why: 'FSLogix is the supported way to keep the profile. Folder redirection or roaming profiles alone are not supported, nor is Teams on the web in a virtual desktop.' },
    { q: 'Finance staff use Citrix from Windows laptops with Citrix Workspace app 2402. Teams shows a warning icon, and calls run on the servers. What should you check first?', o: ['Whether the servers have a graphics card', 'Whether the users have Teams Phone', 'Whether the Teams plug-in was installed', 'Whether the users have a VDI policy'], a: 2, why: 'In Citrix Workspace app, the plug-in is an add-on. Without it, nothing hands the call to the laptop. SlimCore is allowed by default, without any policy.' },
  ],
};
