// Lesson 1.5a: licenses for phone accounts and devices, provisioning, settings templates, tags and groups, firmware.
import { licdesk, provlab, ringlab } from './fig-1-5a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const table = (l, ...rows) => `<div class="scroll"><table class="t stk"><thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'A new shop opens on Monday. It needs phones for the staff, one in the lobby, a panel at the meeting room, and a support queue. <b>Which licenses do you order, and who sets up the phones?</b>',
    idea: 'Ask <b>who signs in</b>: a person, a place, or a phone menu. That decides the license, and the license decides what the device shows.',
    points: ['<b>A person</b> gets a license for people', '<b>A place</b> gets one license for the device or the room', '<b>A phone menu</b> gets a free license of its own'],
    know: ['License people, shared phones, panels, rooms and phone menus, without paying twice', 'Bring a phone into service without sending anybody a password', 'Give many devices the same settings, and find them by group or tag', 'Let an update reach test phones first, and stop a bad one'],
  },
  denver: {
    title: 'Licenses for a new office', q: 'Contoso opens an office with 30 meeting rooms, a conference phone, and 8 bookable desks. The order is due today. This case is made up.',
    rows: [
      ['30 rooms with a room system. Simple needs, no panels, no phone numbers.', ['Rooms Basic is free, so 30 of those?', 'No: 25 is the limit for the whole company, not for a building'], 'Order at most 25 Rooms Basic, and Rooms Pro for the other 5.'],
      ['A conference phone that should show the calendar of its room.', 'Teams Shared Space is for shared phones. But its screen has no calendar. The meeting screen comes with Rooms Pro.', 'Order one more Rooms Pro.'],
      ['8 desks that people book by the day.', 'One Shared Space license used for a desk covers four spaces. So eight licenses would be too many.', 'Order 2 Teams Shared Space.'],
    ],
    end: 'name the place, look for a panel, a number or a calendar, and only then count.',
  },
  askE5: {
    q: 'Liam has Microsoft 365 E5 and sees a dial pad. His calls to customers do not go out. Microsoft should be the operator. What is missing?',
    o: [
      ['Teams Phone Standard, for the dial pad', false, 'He sees a dial pad already. What does that tell you about his license?'],
      ['Audio Conferencing, for calls to outside numbers', false, 'That lets people dial in to a meeting. Liam wants to call somebody directly.'],
      ['A Calling Plan and a phone number', true, 'E5 has Teams Phone, but no minutes and no number. With Microsoft as operator, both come with the Calling Plan side.'],
      ['Nothing, the change needs a day to arrive', false, 'Waiting helps after a change. Which of the three parts of a phone call does he not have yet?'],
    ],
  },
  askWhy: {
    q: 'Remote provisioning takes more steps than mailing the account and password to the shop. What do the extra steps buy you?',
    o: [
      ['The person on site never learns a secret worth stealing', true, 'Six digits, valid for a day, only prove which phone it is. The password stays with you, and you see which account goes on which phone.'],
      ['The phone needs no account of its own', false, 'Every phone signs in with an account. Who types it, and where?'],
      ['All phones of a shop sign in at once', false, 'Android phones are signed in one by one. A list can add many devices, but what does that not do?'],
      ['The phone skips Conditional Access', false, 'Policies still count, and one of them can even break this method. Think about who knows the password.'],
    ],
  },
  askProfile: {
    q: 'A lobby phone shows the calendar and voicemail of a person. A colleague wants to hide them with a settings template. Why will that fail?',
    o: [
      ['Templates only work on room systems', false, 'Phones have templates too. Think about what a template changes, and what it cannot.'],
      ['The template needs an admin PIN first', false, 'A PIN only protects the settings menu. Where does the choice of screen come from?'],
      ['The screen follows the account that is signed in', true, 'The device shows what the license or the sign-in mode of the account asks for. Sign in with a Shared Space account, and the common area screen appears.'],
      ['Visitors would switch them on again', false, 'They could not if they were never there. What decides which screen a phone starts with?'],
    ],
  },
  askSwap: {
    q: 'A lobby phone breaks. You connect a new one and sign in with the same account. In the Pro Management portal, it misses the settings of the group Lobby. Why?',
    o: [
      ['Groups follow the account, with a delay', false, 'That was close to true for tags in the Teams admin center. What does a group hold on to?'],
      ['The group holds the old device', true, 'A group is made of devices. The new phone is a new device, so add it. A tag in the old admin center stayed with the account.'],
      ['Groups can only hold rooms', false, 'Groups hold phones, panels and rooms. What is different about this phone?'],
      ['The new phone is in another update ring', false, 'Rings decide about updates, not settings. Where would you look up the members of Lobby?'],
    ],
  },
  steps: {
    title: 'Two codes, two places', rows: [
      ['You', 'Add the device', 'By its MAC address, one by one or from a file. State: <b>Awaiting activation</b>.'],
      ['You', 'Generate the verification code', 'Six digits, valid for 24 hours. Send them to the person on site.'],
      ['On site', 'Type the six digits on the phone', '<b>Settings &gt; Provision device</b>. State: <b>Ready for provisioning</b>.'],
      ['You', 'Select Sign in a user', 'The portal shows a second code, the sign-in code.'],
      ['You', 'Type it at microsoft.com/devicelogin', 'Sign in there with the account <b>of the device</b>, never with your own.'],
      ['You', 'Add a group and a template', 'The phone gets its settings and its place in the update rings.'],
    ], end: '<b>The first code says which phone it is. The second says whose phone it is.</b>',
  },
  template: {
    title: 'New settings template', fields: [
      { k: 'type', t: 'Device type', o: [['phone', 'Phones'], ['room', 'Teams Rooms'], ['panel', 'Panels']] },
      { k: 'set', t: 'Settings to include', multi: true, help: 'Choose only what you want to manage.', o: [['pin', 'Admin PIN'], ['zone', 'Time zone'], ['lang', 'Language'], ['hot', 'Hotline'], ['advoff', 'Advanced calling: off'], ['advon', 'Advanced calling: on']] },
      { k: 'to', t: 'Assign to', o: [['lobby', 'Group: Lobby'], ['gate', 'Group: Gate'], ['all', 'Group: All phones']] },
      { k: 'when', t: 'Then', o: [['save', 'Save only'], ['now', 'Apply now'], ['night', 'Apply during maintenance window']] },
    ],
    tasks: [
      { id: '15a-pin', t: 'Lobby', q: 'Visitors change the settings on the lobby phones. <b>Lock the settings menu, today.</b>', want: { type: 'phone', set: ['pin'], to: 'lobby', when: 'now' }, why: { type: 'A template fits one type of device. What stands in the lobby?', set: 'One setting locks the menu. Everything else you add will overwrite what is on the phones.', to: 'On personal phones, people set their own lock.', when: 'It should happen today.' }, note: 'The PIN keeps visitors out of the settings, while calls still work.' },
      { id: '15a-zone', t: 'Wrong clock', q: 'All 200 phones show the wrong time. They have different languages and locks, and that must stay so. <b>Do not disturb the shops.</b>', want: { type: 'phone', set: ['zone'], to: 'all', when: 'night' }, why: { type: 'Which devices show the wrong time?', set: 'Include only what should change. The other settings differ from phone to phone.', to: 'All 200 phones are wrong.', when: 'The shops should not notice it.' }, note: 'A template may hold a single setting. The rest of each phone stays as it is.' },
      { id: '15a-gate', t: 'Gate phone', q: 'The phones at the delivery gates should be <b>hotlines</b> to the warehouse desk. They are needed today.', want: { type: 'phone', set: ['hot', 'advoff'], to: 'gate', when: 'now' }, why: { type: 'Which devices stand at the gates?', set: 'Hotline has a condition: another calling setting must have the right value too.', to: 'Only the gates need it.', when: 'They are needed today.' }, note: 'Hotline works only while Advanced calling is off.' },
    ],
    end: 'In the portal: <b>Settings &gt; Device settings &gt; Templates</b>. The <b>Jobs</b> tab shows how far each phone is.',
  },
  names: { title: 'The old name and the new one', pairs: [['Configuration profile', 'Settings template'], ['Device tag', 'Group'], ['Update phase', 'Update ring'], ['Provision devices', 'Planning > Android devices']] },
  mode: 'New-CsTeamsIPPhonePolicy -Identity \'Meeting Sign in\' -SignInMode \'MeetingSignIn\'\n\nGrant-CsTeamsIPPhonePolicy -Identity \'conf-adams@contoso.com\' -PolicyName \'Meeting Sign In\'',
  recall: { id: '15a', items: [
    ['What three things does an outside phone call need?', ['Find the one that is missing:', 'Teams', 'Teams Phone, which E5 already has', 'An operator: a Calling Plan from Microsoft, or another phone company']],
    ['Why does a panel next to a room system change the license of the room?', 'Rooms Basic does not allow a panel, and Shared Space does not work on an account with a room system. One Rooms Pro covers both.'],
    ['Why are there two codes when you provision a phone?', 'The six digits prove on the phone which device it is. The second code, in a browser, puts an account on it. So no password travels.'],
    ['Why put only one setting in a template?', 'Everything in a template overwrites what is on the device. What you leave out stays as it is.'],
    ['Why not pause all updates when one is bad?', 'That also holds back security fixes, and it ends by itself after two weeks. Pausing the one update lasts until you resume it.'],
  ] },
};
const OP = ['Who carries the calls', 'What to buy from Microsoft', 'How calls are paid'], AC = ['Account', 'License', 'Teams Phone in it?', 'To call outside'], PL = ['Calling Plan', 'Calls out', 'How calls are paid'], SP = ['Place or device', 'License', 'Watch out'], BP = ['', 'Teams Rooms Basic', 'Teams Rooms Pro'], UI = ['License of the account', 'Screen', 'Calendar', 'People and voicemail'], WY = ['Way to sign in', 'What the person on site needs', 'Best for'], TL = ['', 'Settings template', 'Teams IP phone policy', 'Intune policy'], TG = ['', 'Device tag (old)', 'Group (new)', 'Tag in a team'], UP = ['Device', 'Teams app', 'Firmware'];

export default {
  id: '1-5a', minutes: 60, widgets: { licdesk, provlab, ringlab },
  summary: 'Choose the right license for people, phones, panels, rooms and phone menus. Then bring a phone into service from your desk, and keep its settings and updates under control.',
  sections: [
    { id: 'phone', title: 'Licenses for people and phone menus', covers: [0], html: `
<p class="lede">A call to an ordinary phone number needs three things. Find the missing one, and you know the license.</p>
<ol><li><b>Teams</b>, the app.</li><li><b>Teams Phone</b>, which adds the dial pad. In license lists it is also called Phone System.</li><li><b>An operator</b> that connects you to the public phone network.</li></ol>
${table(OP, ['<b>Microsoft</b>', 'A Calling Plan', 'The Calling Plan'], ['<b>Another phone company:</b> Operator Connect, Teams Phone Mobile, or Direct Routing', 'Nothing more', 'The contract with that company'])}
<p>Phone numbers are never part of Teams Phone. They come from the operator.</p>
<div data-w="ask" data-d="askE5"></div>
<h3>Which account gets which license</h3>
${table(AC, ['<b>Person with E3</b>', 'Teams Phone Standard', 'You add it', 'Operator'], ['<b>Person with E5</b>', 'Nothing for Teams Phone', '<b>Yes</b>', 'Operator'], ['<b>Frontline worker</b>, F1 or F3', 'Teams Phone Standard for Frontline Workers', 'You add it', 'Operator'], ['<b>Phone menu:</b> auto attendant or call queue', '<b>Teams Phone Resource Account</b>, free', 'Yes, for menus only', 'Only if it calls out from a Microsoft number: Pay-As-You-Go'], ['<b>Person with Shared Calling</b>', 'Teams Phone', 'You add it, or E5', 'The shared account pays'])}
<p>A phone menu is not a person, but it has an account too: a <b>resource account</b>. It signs in nowhere, and answering costs nothing.</p>
<ul><li><b>Free is not automatic.</b> Order the license in the Microsoft 365 admin center, then assign it, with or without a number.</li>
<li><b>Keep them apart.</b> Never put it on a person, and never put Teams Phone Standard on a resource account.</li>
<li><b>Swapping?</b> Remove the old and add the new license in one save. Otherwise the account can break, and you need a new one.</li>
<li><b>First license:</b> auto attendants and call queues need at least one Teams Phone license in the company.</li></ul>
<h3>Three kinds of Calling Plan</h3>
${table(PL, ['<b>Domestic</b>', 'In the country', 'Minutes included, such as 3,000 for each US user'], ['<b>International</b>', 'In the country and to 196 countries', 'Minutes included for both'], ['<b>Pay-As-You-Go</b>', 'In the country and to 196 countries', 'Every minute is charged'])}
<ul><li><b>Calls in</b> are unlimited with all three.</li>
<li><b>Minutes are shared</b> by people with the same plan in the same country. 100 US users on Domestic share 300,000 minutes.</li>
<li><b>The country</b> is the license location of the user, not the billing address.</li>
<li><b>Pay-As-You-Go without money</b> can receive calls, but cannot make any.</li></ul>
<details class="deep"><summary>Combinations that work, agreements, and roles</summary><div><ul class="dense">
<li>Teams Enterprise with Microsoft 365 E5 (no Teams), or with Teams Phone Standard. An older E5 has everything. Office 365 F3 takes the frontline version.</li>
<li>Teams Phone Standard can also be added to Business Basic, Standard and Premium, E1, E3, A1, A3, F1, F3, and Teams Essentials with a Microsoft Entra identity.</li>
<li>New enterprise customers since April 2024 buy E1, E3 and E5 without Teams, plus <b>Teams Enterprise</b>. In the European Economic Area since October 2023.</li>
<li>Pay-As-You-Go has three areas: Zone 1, Zone 2, and Mexico. Mexico also has its own Domestic plan.</li>
<li>With a Microsoft Customer Agreement, you pay for Pay-As-You-Go afterwards. With the older online agreement, buy Communications Credits first.</li>
<li>Audio Conferencing, for dialing in to a meeting, needs no Teams Phone. E5 has it, and E1 and E3 need an add-on.</li>
<li>Assign licenses: User or License Administrator, under <b>Users &gt; Active users &gt; Licenses and apps</b>. Set <b>Location</b> to the country of the number.</li>
<li>Buy licenses: Billing Administrator. Numbers and phone policies: Teams Administrator, Teams Communications Administrator, or Teams Telephony Administrator.</li>
<li>In PowerShell, <code>Get-MgSubscribedSku</code> lists your licenses. The free one is <code>PHONESYSTEM_VIRTUALUSER</code>.</li></ul></div></details>` },
    { id: 'devices', title: 'Licenses for devices and rooms', covers: [1], html: `
<p class="lede">A shared device belongs to a place. So you license the place, and the license also picks the screen.</p>
${table(SP, ['<b>Phone on a desk</b> of one person', 'The person\'s own license', 'Nothing for the phone'], ['<b>Shared phone</b> in a lobby or corridor', '<b>Teams Shared Space</b>', 'Teams Phone is in it. An operator is not'], ['<b>Panel alone</b>, no room system', '<b>Teams Shared Space</b>', 'One license for each device'], ['<b>Room system alone</b>, simple needs', '<b>Teams Rooms Basic</b>, free', 'At most 25 in the company'], ['<b>Room system with</b> a panel, a phone number, or a second system', '<b>Teams Rooms Pro</b>', 'One account, one license for all of it'], ['<b>Bookable desk</b>, or a room where people bring a laptop', '<b>Teams Shared Space</b>', 'One license covers 4 spaces'])}
<div class="callout note"><b>New name</b> Teams Shared Space was called <b>Teams Shared Devices</b> until April 2026. The exam or older pages may still say that.</div>
<div data-w="worked" data-d="denver"></div>
<p><b>Your turn.</b> Four desks to license. Add what each account needs, and nothing it already has.</p>
<div data-w="licdesk"></div>
<h3>Basic or Pro</h3>
${table(BP, ['<b>How many</b>', '25 in the whole company, one system for each room', 'No limit, several systems on one account'], ['<b>In both</b>', 'Join with one touch, share, whiteboard, Teams calls, join Zoom and Webex meetings, updates', 'The same'], ['<b>View</b>', 'Gallery', 'Front row, large gallery, two screens, meeting chat'], ['<b>Phone calls</b>', '<b>No.</b> Dial-in numbers for meetings do work', '<b>Yes,</b> Teams Phone is in it'], ['<b>Sound and picture</b>', 'Standard', 'Noise suppression, speaker names, several cameras, people count'], ['<b>Security</b>', 'No Conditional Access', 'Conditional Access, Intune, Defender for Endpoint'], ['<b>Management</b>', 'Listed in the portal', 'Remote settings, health, alerts, reports'])}
<h3>The license picks the screen</h3>
${table(UI, ['<b>Person with Teams Phone</b>', 'Personal', 'Yes', 'Yes'], ['<b>Teams Shared Space</b>', 'Common area', '<b>No</b>', 'Only with Advanced calling on'], ['<b>Teams Rooms Pro</b>', 'Meeting', 'Yes', 'People yes, voicemail no'])}
<div class="callout trap"><b>People licenses on shared devices</b> E3 and E5 are not allowed on shared meeting devices. An executive may use their own account on a room device only if it also has Rooms Pro.</div>
<details class="deep"><summary>Choose the screen by policy</summary><div>
<p>For accounts with an E3 or E5 license, a Teams IP phone policy can set another screen. Sign the phone out and in afterwards.</p>
<div data-w="pscode" data-d="mode"></div>
<ul class="dense"><li><code>SignInMode</code> can be <code>UserSignIn</code>, <code>CommonAreaPhoneSignIn</code> or <code>MeetingSignIn</code>.</li>
<li>The same policy holds hot desking (<code>AllowHotDesking</code>, <code>HotDeskingIdleTimeoutInMinutes</code>), the home screen, pairing with a computer, and the search on common area phones.</li></ul></div></details>
<details class="deep"><summary>More rules for device licenses</summary><div><ul class="dense">
<li>Shared Space also covers shared Android mobiles and docks for desks.</li>
<li>On a common area phone, Shared Space brings Intune Plan 1, and Exchange Online Plan 2 for voicemail only.</li>
<li>The 4 spaces come as 3 extra licenses for $0. That needs a Microsoft Customer Agreement and does not work for phones.</li>
<li>Since April 2026, desk booking is licensed by space, not by person. Since September 2026, desk hub devices need one Shared Space each.</li>
<li>Rooms Pro also holds Intune Plan 1 and 2, Microsoft Entra ID P1, and Defender for Endpoint Plan 2.</li>
<li>Only Pro has end-to-end encrypted calls, coordinated meetings, a content camera, check-in on a panel, and joining across clouds.</li>
<li>Give a room account no OneDrive license. Recordings would land in the room's OneDrive.</li>
<li>The older Rooms Standard and Premium run until they expire and do not convert. Keep old and new for 24 hours together. Activation can take 48 hours.</li>
<li>Rooms Basic is only sold on Microsoft's own site, under <b>Billing &gt; Purchase services</b>.</li>
<li>In the portal, <b>License Type</b> shows Syncing for up to 24 hours after a new device restarts.</li></ul></div></details>` },
    { id: 'provision', title: 'Put a phone into service from your desk', covers: [5], html: `
<p class="lede">The phone is in Denver, the password is with you, and the two must never meet.</p>
<div class="callout note"><b>Where devices live now</b> In late 2026, they moved from <b>Teams devices</b> in the Teams admin center to the <b>Teams Rooms Pro Management portal</b>. The government cloud GCC follows by January 30, 2027.</div>
<div data-w="matcher" data-d="names"></div>
<p>Older questions use the names on the left, and the ideas are the same. This is how a phone starts its life:</p>
<div data-w="steps" data-d="steps"></div>
<div data-w="provlab"></div>
<div data-w="ask" data-d="askWhy"></div>
<h3>Many devices, and other ways</h3>
${table(WY, ['<b>On the device</b>', 'The account and its password', 'One device next to you'], ['<b>Code on the screen</b> of the phone', 'To read the code to you', 'A phone that is unpacked already'], ['<b>Remote provisioning</b>', 'Six digits', 'New sites'], ['<b>Autopilot with Autologin</b>', 'To plug it in', 'Teams Rooms on Windows'], ['<b>SIP Gateway</b>, bulk sign-in', 'Nothing after enrollment', 'Older SIP phones'])}
<ul><li><b>A list</b> can add up to <b>500</b> devices from a CSV file with the columns ID, ID Type and Location.</li>
<li><b>It only adds them.</b> Android phones are still signed in one at a time.</li>
<li><b>Who may:</b> Teams Administrator, Teams Device Administrator, or Global Administrator.</li></ul>
<details class="deep"><summary>Details of provisioning</summary><div><ul class="dense">
<li>ID Type is <code>macAddress</code>, written <code>XX-XX-XX-XX-XX-XX</code>, or <code>hardwareId</code> for an adapter for analog phones: the MAC address and the port.</li>
<li>Change the MAC address, and the code is canceled. Adding the same device twice is refused.</li>
<li>A device that is enrolled already: open it, then <b>Account &gt; Generate code</b>, or <b>Sign out</b>.</li>
<li>In the old admin center, a phone that had been signed in before needed a factory reset first.</li>
<li>Phones from Microsoft's Teams device store (US and Canada) are listed for you, in about 5 days.</li>
<li>Bulk sign-in through SIP Gateway must happen within 72 hours. You can also choose 168.</li></ul></div></details>` },
    { id: 'profile', title: 'The same settings on many devices', covers: [2], html: `
<p class="lede">A settings template is a saved set of device settings. You apply it to many devices, instead of walking to each one.</p>
<ul><li><b>One type:</b> a template for phones does not fit a room.</li>
<li><b>The older tool</b> is the <b>configuration profile</b> of the Teams admin center. A device has one profile, and an edited profile reaches its devices by itself.</li>
<li><b>An edited template</b> does not. Select <b>Apply</b> again to send it to its devices.</li>
<li><b>Only what you include</b> is changed.</li></ul>
<div data-w="form" data-d="template"></div>
<div class="callout trap"><b>Three days</b> The portal reaches only devices that are signed in, one command at a time. A command that waits longer than <b>3 days</b> is dropped. Bring the phone online, then run it again.</div>
<div data-w="ask" data-d="askProfile"></div>
<h3>Three tools that sound alike</h3>
${table(TL, ['<b>Follows</b>', 'The device', '<b>The account</b> that signs in', 'A device or user in Microsoft Entra'], ['<b>Decides</b>', 'Language, clock, lock, network, calling keys', 'Which screen, hot desking, home screen', 'Whether the device is compliant'], ['<b>Where</b>', 'Pro Management portal', 'PowerShell only', 'Intune admin center'], ['<b>After a phone swap</b>', 'Add the new device', 'Stays', 'Depends on the target'])}
<details class="deep"><summary>Moving profiles, roles, and line keys</summary><div><ul class="dense">
<li>Bring old profiles over with <b>Settings &gt; Device settings &gt; Templates &gt; Import Configuration Profiles</b>. Maintenance windows are not moved. The page still carries the label Preview.</li>
<li>The old way: <b>Teams devices &gt; Phones &gt; Configuration profiles &gt; Add</b>, then select phones and <b>Assign configuration</b>.</li>
<li>Job states: Submitted, Running, Completed, Completed with errors, Canceled, Failed. A check can take 15 minutes.</li>
<li>Who may: Teams Administrator, Teams Device Administrator, or the portal's own roles Teams Rooms Pro Manager and Site Lead. Global Reader can look.</li>
<li>Administrators who are limited to an administrative unit cannot use the portal.</li>
<li>You can set line keys from the portal only if <b>Allow admin override</b> is on.</li></ul></div></details>` },
    { id: 'tags', title: 'Tags and groups', covers: [4], html: `
<p class="lede">With 200 phones, you want to say "all lobby phones" and not 12 addresses. That is what the labels are for.</p>
${table(TG, ['<b>Sticks to</b>', '<b>The account</b> on the device', '<b>The device</b>', 'People in a team'], ['<b>Used for</b>', 'Filter, and act on many', 'Templates, rings, who manages what', '@mentions'], ['<b>New phone, same account</b>', 'Nothing to do', '<b>Add the new device</b>', 'Not about phones'], ['<b>Made in</b>', 'Teams admin center', 'Pro Management portal', 'Teams app'])}
<div data-w="ask" data-d="askSwap"></div>
<ul><li><b>A tag</b> has up to <b>25 characters</b>. It can be on phones, rooms and panels, but each device page lists only its own type.</li>
<li><b>Filter</b> with <b>Match all</b> or <b>Match any</b>.</li>
<li><b>Bring tags over</b> with <b>Settings &gt; Groups &gt; Import from Teams admin center</b>.</li></ul>
<div class="callout trap"><b>Not every device role</b> A Teams Device Administrator could manage tags, but <b>cannot create groups</b>. That takes a Teams Administrator, a Global Administrator, or the portal role Teams Rooms Pro Manager.</div>
<details class="deep"><summary>Where tags were</summary><div><ul class="dense">
<li>Make: <b>Teams devices</b>, any device page, <b>Actions &gt; All device tags &gt; Add</b>.</li>
<li>Use: select devices, then <b>Manage tags &gt; Apply</b>. Take away with <b>Untag devices</b>.</li></ul></div></details>` },
    { id: 'firmware', title: 'Updates in rings', covers: [3], html: `
<p class="lede">Every update can have a fault. So divide devices into <b>update rings</b>, and start with phones that nobody needs.</p>
<div data-w="ringlab"></div>
<ul><li><b>Pause one update,</b> and it stays paused until you resume it.</li>
<li><b>Pause everything,</b> and it resumes by itself after <b>2 weeks</b>.</li>
<li><b>Force an update</b> at once, or when the device is free.</li>
<li><b>Go back to older firmware?</b> Only with a factory reset.</li></ul>
<h3>Who updates what</h3>
${table(UP, ['<b>Phone, panel, or room on Android</b>', 'Rings', 'Rings'], ['<b>Teams Room on Windows</b>', 'Microsoft, or rings', 'Windows Update or the maker'], ['<b>SIP phone</b> through SIP Gateway', 'None', 'The maker. <b>Not the portal</b>'])}
<details class="deep"><summary>Phases in the old admin center</summary><div><ul class="dense">
<li>Validation: 0 to 15 days after release. General, the default: 16 to 45. Final: 46 to 60. The rings are much faster.</li>
<li>All moved phones land in General. Moving to rings is confirmed once and cannot be undone.</li>
<li>Labels on software: <b>Verified by Microsoft</b>, <b>Microsoft Preview</b>, and <b>Unknown version</b>. An unknown version never updates by itself, so update it by hand.</li>
<li>The Teams app and firmware updated by themselves. Company Portal and the admin agent did not.</li>
<li>A pause lasted 15 days. The maintenance window was Sunday, 1 AM to 4 AM, at least 3 hours.</li></ul></div></details>
<details class="deep"><summary>Rings and settings in the portal</summary><div><ul class="dense">
<li>Staging, General and Executive cannot be deleted. Your own rings get a place from 1 to 9, and all rings together take at most 60 days.</li>
<li>For each ring you set a delay, the length of the rollout, and a test period.</li>
<li>Updates install at night, 12 AM to 5 AM in the time of the device. You cannot change that. For rooms, rings need Rooms Pro.</li>
<li>Paths: <b>Updates &gt; Ring configuration &gt; Rings</b>, <b>Updates &gt; Update management &gt; Android updates</b>, or one device and its <b>Updates</b> tab.</li>
<li>One device can also be set by hand: its <b>Settings</b> tab, then <b>Apply now</b> or <b>Schedule later</b>.</li>
<li>Rooms: on by default are front row, meeting chat, people count, capacity notice, Bluetooth beacon, and joining by QR code.</li>
<li>Rooms: off by default are noise suppression, leaving by itself, sharing by itself, HDMI sound, and two screens.</li>
<li>The portal role Teams Rooms Pro Manager can manage rings and updates. Site Lead and Site Technician cannot.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'E5 has Teams Phone already, but no Calling Plan and no phone number.',
    'The Teams Phone Resource Account license is free, but you must order and assign it.',
    'An outside call from a queue is paid by the resource account, not by the agent.',
    'Rooms Basic: 25 for the whole company, no panels, no calls to phone numbers.',
    'Teams Shared Space does not work on a Teams Rooms device.',
    'The 6 digits go into the phone. The sign-in code goes into microsoft.com/devicelogin.',
    'A tag follows the account. A group in the new portal follows the device.',
    'Blocking device code flow for everybody breaks remote sign-in of phones.',
  ],
  cards: [
    ['What does a call to an ordinary number need?', 'Teams, Teams Phone, and an operator.'],
    ['Does Microsoft 365 E5 include Teams Phone?', 'Yes. It does not include a Calling Plan.'],
    ['When do you need a Calling Plan?', 'Only when Microsoft is the operator.'],
    ['License of an auto attendant or call queue?', 'Teams Phone Resource Account. It costs nothing.'],
    ['A queue calls out from a Microsoft number. What does it need?', 'A funded Pay-As-You-Go plan on its resource account.'],
    ['What does a person need for Shared Calling?', 'Teams Phone. The number and the plan are on the resource account.'],
    ['Who shares Calling Plan minutes?', 'People with the same plan in the same country.'],
    ['License of a phone in a lobby?', 'Teams Shared Space, before April 2026 called Teams Shared Devices.'],
    ['License of a panel without a room system?', 'Teams Shared Space.'],
    ['How many Teams Rooms Basic can a company have?', '25'],
    ['License of a room system with a panel?', 'Teams Rooms Pro, one for the shared account.'],
    ['How many bookable desks does one Shared Space license cover?', '4'],
    ['Which screen comes with Teams Shared Space on a phone?', 'The common area screen, without a calendar.'],
    ['Which policy sets the SignInMode of a phone?', 'The Teams IP phone policy, CsTeamsIPPhonePolicy. PowerShell only.'],
    ['How long is a verification code valid?', '24 hours. It has 6 digits.'],
    ['Where do you type the sign-in code?', 'At microsoft.com/devicelogin, then sign in with the device account.'],
    ['How many devices fit in one CSV file for provisioning?', '500. The file only adds them, it does not sign them in.'],
    ['New name of a configuration profile?', 'Settings template, in the Teams Rooms Pro Management portal.'],
    ['When does the portal drop a waiting command?', 'After 3 days.'],
    ['Hotline needs which other setting?', 'Advanced calling off.'],
    ['How long can a device tag be?', '25 characters.'],
    ['Who can create device groups in the portal?', 'Teams Administrator, Global Administrator, or the portal role Teams Rooms Pro Manager. Not Teams Device Administrator.'],
    ['Names of the three default update rings?', 'Staging, General, Executive.'],
    ['How long does a pause of all updates last?', '2 weeks, then updates resume by themselves.'],
  ],
  quiz: [
    { q: 'A sales manager has Microsoft 365 E5 and must call customers on ordinary phone numbers. Microsoft will be the operator. The solution must not cost more than needed. What should you assign?', o: ['Teams Phone Standard and a phone number', 'A Domestic Calling Plan and a phone number', 'Teams Phone Standard and a Domestic Calling Plan', 'Audio Conferencing and a phone number'], a: 1, why: 'E5 has Teams Phone, so only the operator side is missing. Teams Phone Standard would be paid twice.' },
    { q: 'A company uses Direct Routing with its own phone company. 80 users have Microsoft 365 E3 and Teams Enterprise. They need to make outside calls. Which license should you add for each user?', o: ['Domestic Calling Plan', 'Teams Rooms Pro', 'Teams Phone Standard', 'Teams Phone Resource Account'], a: 2, why: 'E3 has no Teams Phone. The phone company carries the calls, so a Calling Plan is not needed.' },
    { q: 'A call queue uses a Microsoft number. When it is full, it should send callers to an external mobile number. Callers reach the queue, but the transfer fails. What should you do?', o: ['Assign a Pay-As-You-Go Calling Plan to the resource account', 'Assign a Domestic Calling Plan to every agent of the queue', 'Assign Teams Phone Standard to the resource account', 'Assign Audio Conferencing to the owner of the queue'], a: 0, why: 'The queue places the outside call, so its account needs a plan with money in it. The agents have no part in that call.' },
    { q: 'You create a resource account for an auto attendant that only answers calls inside the company. It has no phone number. Which license does it need?', o: ['No license, because it has no phone number', 'Teams Shared Space, because it is shared', 'Teams Phone Standard, because it takes calls', 'Teams Phone Resource Account, at no cost'], a: 3, why: 'The free license is needed with or without a number. Teams Phone Standard is for people and must not be used here.' },
    { q: 'A company has 32 small meeting rooms with a Teams Rooms system and simple needs. No room has a panel or a phone number. What is the cheapest correct choice?', o: ['32 Teams Rooms Basic', '32 Teams Shared Space', '25 Teams Rooms Basic and 7 Teams Shared Space', '25 Teams Rooms Basic and 7 Teams Rooms Pro'], a: 3, why: 'Basic stops at 25 for the whole company. Shared Space does not work on Teams Rooms devices, so the rest need Pro.' },
    { q: 'A meeting room uses Teams Rooms Basic. You mount a Teams panel outside the door. Room system and panel must use the same account. What should you do?', o: ['Replace the license with Teams Rooms Pro', 'Add Teams Shared Space to the account', 'Add Microsoft 365 E3 to the account', 'Keep the license and enroll the panel'], a: 0, why: 'Basic does not cover panels. Adding Shared Space is tempting, but it is not supported on an account of a room system.' },
    { q: 'A phone in a hotel lobby shows a calendar and the missed calls of the person who installed it. It should show only what a common area phone needs. What should you do?', o: ['Assign a settings template that hides the calendar', 'Block the calendar app in an app permission policy', 'Sign in with an account that has Teams Shared Space', 'Lock the calendar with an admin PIN in a settings template'], a: 2, why: 'The signed-in account and its license pick the screen. A template or a PIN changes settings, not the kind of screen.' },
    { q: 'An installer types the 6-digit verification code on a new Teams phone. The phone refuses it. You made the code two days ago, and the device is listed in the portal. What should you do?', o: ['Add the MAC address of the phone again', 'Generate a new verification code', 'Reset the phone to factory settings', 'Give the installer the sign-in code'], a: 1, why: 'A verification code is valid for 24 hours. Adding the device again is refused as a duplicate, and the sign-in code belongs in a browser.' },
    { q: 'Since last night, administrators cannot sign in Teams phones remotely at any site. The code from the portal is accepted at microsoft.com/devicelogin, but sign-in is blocked. What is the most likely cause?', o: ['The phones have reached the end of their support', 'The phones are in the wrong update ring', 'The verification codes are older than 24 hours', 'A Conditional Access policy blocks device code flow'], a: 3, why: 'Remote sign-in uses the device code flow. Exclude the device accounts from the policy. An old verification code would fail earlier, on the phone.' },
    { q: 'You must prepare 300 Teams phones for 40 shops. Staff in the shops must not learn any password. Which two actions should you take? (Choose two.)', o: ['Upload a CSV file with the MAC addresses', 'Send each shop the password of its account', 'Assign Global Administrator to one person in each shop', 'Export the verification codes and send them out', 'Upload the passwords in the CSV file'], a: [0, 3], why: 'The file adds up to 500 devices, and the 6 digits are all a shop needs. You then sign in each phone yourself.' },
    { q: 'You apply a settings template to 50 phones. Three days later, 44 are done and 6 have failed. The 6 phones were in a closed shop without power. What should you do?', o: ['Create the template again with fewer settings', 'Move the 6 phones to the ring Staging', 'Bring the 6 phones online and apply it again', 'Reset the 6 phones to factory settings'], a: 2, why: 'The portal only reaches signed-in devices and drops a command after 3 days. The template itself is fine, as 44 phones show.' },
    { q: 'All common area phones need the same admin PIN. Their languages differ and must not change. What should you create?', o: ['A Teams IP phone policy with the PIN for all accounts', 'A settings template that holds only the admin PIN', 'A settings template copied from one of the phones', 'A calling policy for the common area phone accounts'], a: 1, why: 'A template changes only what it includes. A full copy would overwrite the languages. The IP phone policy decides the screen, not the PIN.' },
    { q: 'In the Pro Management portal, a broken phone in the group Warehouse is replaced. The new phone signs in with the same account. It does not get the settings of the group. What should you do?', o: ['Add the new phone to the group Warehouse', 'Assign the group again to the account', 'Import the tags from the Teams admin center', 'Wait until the group follows the account'], a: 0, why: 'A group holds devices. Only the old tags in the Teams admin center stayed with the account.' },
    { q: 'A technician with the role Teams Device Administrator can open the Pro Management portal but cannot create a device group. The solution must use the least privilege. What should happen?', o: ['A Global Administrator role for the technician', 'A Teams Administrator creates the group', 'An Exchange Administrator creates the group', 'A Site Lead role for the technician'], a: 1, why: 'Teams Administrators can create groups, and a Site Lead cannot. Handing out Global Administrator for one group is far too much.' },
    { q: 'On its third day, new firmware breaks the headsets on the test phones in the ring Staging. General starts in four days. Security fixes must still reach all phones. What should you do?', o: ['Pause all updates for the company', 'Move the test phones to Executive', 'Pause this one update', 'Force the update on all phones'], a: 2, why: 'It stays paused until you resume it, and other updates continue. A pause of everything also holds back security fixes and ends after 2 weeks.' },
    { q: 'Read the ring list. The boardroom phone got a new release 9 days after it came out. The directors want to be among the last. What should you do?', x: 'Ring       Days      Devices\n---------  --------  ------------------\nStaging    0 to 6    IT-01, IT-02\nGeneral    7 to 13   Shops, Boardroom\nExecutive  14 to 20  (none)', o: ['Set a maintenance window for the boardroom', 'Move the boardroom phone to Executive', 'Move the boardroom phone to Staging', 'Pause all updates for two weeks'], a: 1, why: 'Day 9 is the ring General. Executive starts on day 14. The night hours for Android updates are fixed, so there is no window to set.' },
  ],
};
