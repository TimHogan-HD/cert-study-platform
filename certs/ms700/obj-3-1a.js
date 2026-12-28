// Lesson 3.1a: kinds of meetings, and everything an administrator can decide about a meeting: settings, policies, templates, Copilot, branding.
// Who wins between policy, template, label and organizer was first met in 1.2c. Here the reader repairs it. Events are lesson 3.1b.
import { decide } from './fig-3-1a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || /<code/.test(rows) ? ' stk' : ''}">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;
const Y = '<b>In</b>', W = 'Waits';

const data = {
  start: {
    problem: 'Hugo interviews applicants in Teams. Your policy sends outsiders to the lobby, yet yesterday one applicant walked into the talk about another. <b>You set the policy. So who opened the door?</b>',
    idea: 'Several <b>layers</b> decide about one meeting. Some only give a starting value, others have the last word. Repair the layer that decided, and no other.',
    points: ['<b>Meeting settings:</b> the whole company', '<b>Meeting policy:</b> a person', '<b>Template and label:</b> one meeting', '<b>Meeting options:</b> the organizer, for whatever is still open'],
    know: ['Recommend a meeting, an appointment, or an event', 'Tell a default from a rule, and make a rule when you need one', 'Set up Copilot so that it keeps a transcript, or keeps nothing', 'Build a template with locked options, and brand a meeting'],
  },
  example: {
    title: 'The supplier who has to wait', q: 'People from Litware, a trusted company, wait in the lobby of Ana\'s weekly supplier talk. They should get in directly. This case is made up.',
    rows: [
      ['It happens in this one meeting. In Ana\'s other meetings, Litware gets in.', ['Change the meeting policy?', 'It would affect all her meetings', 'Those are fine'], 'Look only at what belongs to <b>one meeting</b>: options, template, label.'],
      ['Meeting options show <b>My org and guests</b>, and Ana cannot change it.', 'She did not choose this. Something locks it. The meeting has no label.', 'Look at the template she used.'],
      ['The template Supplier talk has a <b>locked</b> lobby option.', ['Tell Ana to use no template?', 'Then the lock is gone for everybody\'s supplier talks'], 'Choose <b>My org, trusted orgs, and guests</b> in the template. It also changes meetings already planned with it.'],
    ],
    end: 'ask who is affected. Every organizer: settings. One organizer: policy. One meeting: template, label, or options.',
  },
  askType: {
    q: 'Forty people discuss a takeover. The meeting must be <b>end-to-end encrypted</b>. Somebody suggests a webinar, because it has registration. What do you say?',
    o: [
      ['Good, registration shows who is coming', false, 'Registration would be nice. But the need was encryption. Can an event have it?'],
      ['Better a town hall, because attendees cannot speak', false, 'That is a rule about microphones. It says nothing about who can decrypt the call.'],
      ['A meeting, planned by somebody with Teams Premium', true, 'Only meetings can be encrypted end to end, with up to 200 people. Events cannot, neither small nor large. The organizer needs the license.'],
      ['A meeting, and all forty need Teams Premium', false, 'The kind is right. Whose license counts when somebody plans a protected meeting?'],
    ],
  },
  askWait: {
    q: 'The lobby is at its default. Mona invites Pat, a <b>guest</b> at Contoso, and Lena\'s colleague from Litware, a <b>trusted company</b>. Who waits?',
    o: [
      ['Nobody, because both are invited', false, 'An invitation only counts with the value People who were invited. What does the default look at?'],
      ['Only the person from Litware', true, 'The default lets in your own people and guests. A guest has an account with you. A person from a trusted company has not.'],
      ['Only Pat, because guests are outsiders', false, 'Pat has an account in your directory. Which of the two is known to you?'],
      ['Both, because neither works at Contoso', false, 'That is the value My org. The default is one step more open.'],
    ],
  },
  askOff: {
    q: 'The works council wants no Copilot in any meeting that Support plans. You set Copilot to <b>Off</b> in their meeting policy. What happens?',
    o: [
      ['Copilot is gone from all their meetings', false, 'For recording, Off is final. Is it the same for Copilot?'],
      ['It is off at first, and organizers can switch it on', true, 'For Copilot, Off is only a starting value. To stop a person for good, take the Copilot license away.'],
      ['It works only while the meeting runs', false, 'That is what On starts with. You chose another value.'],
      ['It stops, because no transcript is saved', false, 'Copilot can also work on temporary data. So what does Off really set?'],
    ],
  },
  askEdit: {
    q: 'On Friday you lock the lobby option in the template Interview. For Monday, 12 interviews are already planned with it. What about them?',
    o: [
      ['They keep the options from the day they were planned', false, 'A template is more than a form that fills in values once. The meeting stays tied to it.'],
      ['They are canceled, and people plan them again', false, 'Editing a template cancels nothing. What do organizers see in the options of these meetings?'],
      ['They change once each organizer saves again', false, 'Nobody has to do anything. The change comes from the template.'],
      ['They get the new lock too', true, 'Editing a template changes meetings already planned with it. This is useful, and a reason to be careful with templates that many people use.'],
    ],
  },
  recall: { id: '31a', items: [
    ['Why can an outsider skip the lobby although the policy says no?', 'For the lobby, the policy only gives the starting value. The organizer can change it, unless a locked template or a label holds it.'],
    ['Which layer beats which?', ['From strong to weak:', 'Label', 'Meeting policy, when it switches a feature off', 'Locked template', 'Organizer']],
    ['When does a label not win?', 'For meeting chat. If the policy has chat off, a label cannot bring it back.'],
    ['Why does Copilot do nothing in some meetings?', 'The default asks for a saved transcript. If nobody may transcribe, Copilot has nothing to work with. Set the policy to On, and choose Only during the meeting.'],
    ['When do you need a template policy as well as a template?', 'To hide the template from people who should not use it, or to make it the default for every new meeting of some people.'],
  ] },
  types: { title: 'What would you recommend?', items: [
    { q: 'Customers should book a fitting with a stylist, at a time that suits them.', o: ['A shared page in Bookings', 'A webinar each morning', 'A channel meeting'], a: 0, why: 'The customer chooses the time. Bookings makes a Teams meeting for each booking.' },
    { q: 'Twelve people plan a campaign and write on a whiteboard together.', o: ['A large audience event', 'A webinar without sign-up', 'An ordinary meeting'], a: 2, why: 'Everybody talks and works. Large audience events have no whiteboard at all.' },
    { q: 'A course for 300 customers. They sign up first, and may ask questions by voice.', o: ['A booking page', 'An event up to 1,000', 'A large audience event'], a: 1, why: 'Sign-up needs an event. In a large audience event, attendees have no microphone.' },
    { q: 'The managing director speaks to 2,500 employees. Nobody else should speak.', o: ['A large audience event', 'An ordinary meeting', 'An event up to 1,000'], a: 0, why: 'One speaks, many listen, and there are more than 1,000 people.' },
    { q: 'A clinic wants patients to get a text message before their video visit.', o: ['Town hall and a capacity pack', 'Bookings and Teams Premium', 'Webinar and Copilot'], a: 1, why: 'An appointment fits. Text reminders in Bookings need Teams Premium.' },
  ] },
  door: { title: 'A stranger opens the meeting link', rows: [
    ['1', 'Meeting settings', '<b>Anonymous users can join a meeting</b> is on for the company. If not, the way ends here.', 'var(--d1)'],
    ['2', 'Meeting policy of the organizer', '<b>Anonymous users can join unverified</b> is on for this organizer.', 'var(--d2)'],
    ['3', 'Lobby', 'The value of the label, the locked template, or the organizer decides: wait, or walk in.', 'var(--d3)'],
    ['4', 'Admitted', 'An organizer or presenter lets the person in. They show up as <b>Unverified</b>.', 'var(--d4)'],
  ], end: 'Step 1 and 2 refuse. Step 3 only delays. A complaint "I cannot join" and "I am waiting" lead to different layers.' },
  build: {
    title: 'Build the template', fields: [
      { k: 'lobby', t: 'Who can bypass the lobby', o: [['org', 'My org and guests'], ['none', 'Only organizers and co-organizers']] },
      { k: 'ctl', t: 'The lobby option is', o: [['open', 'Open'], ['lock', 'Locked'], ['hide', 'Locked and hidden']] },
      { k: 'see', t: 'Template policy: who can choose it', o: [['all', 'Everybody'], ['some', 'Hidden from other teams']] },
      { k: 'def', t: 'Template policy: set as default', o: [['no', 'No'], ['yes', 'Yes']] },
    ],
    tasks: [
      { id: '31a-hr', t: 'Interviews', q: 'Applicants must always wait. Interviewers should <b>see that this is a rule</b>. Other teams should not find the template in their list.', want: { lobby: 'none', ctl: 'lock', see: 'some', def: 'no' }, why: { lobby: 'Applicants should always wait. This keeps the door closest to shut.', ctl: 'Interviewers should see the value, and not be able to change it.', see: 'Other teams would find the template in their list.', def: 'Interviewers also plan ordinary meetings. They choose this template when they need it.' }, note: 'A meeting policy could only have given a starting value.' },
      { id: '31a-fin', t: 'Finance', q: 'Every new meeting of Finance should start strict, <b>although nobody there picks templates</b>. Organizers may loosen a single meeting. Others may use the template too.', want: { lobby: 'none', ctl: 'open', see: 'all', def: 'yes' }, why: { lobby: 'Strict means that everybody else waits.', ctl: 'Organizers may loosen a single meeting, so they need the option.', see: 'Others may use it too.', def: 'Nobody picks a template there. Something must pick it for them.' }, note: 'A default works only with a custom template, not with the ones Microsoft made.' },
      { id: '31a-train', t: 'Training', q: 'Store trainers get lost in too many options. Guests and staff come straight in. The lobby option <b>should not even show</b>. All trainers and other teams use this template now and then.', want: { lobby: 'org', ctl: 'hide', see: 'all', def: 'no' }, why: { lobby: 'Guests and staff should not wait.', ctl: 'A lock still shows the option. It should not appear at all.', see: 'Other teams use it too.', def: 'They need it now and then, not for every meeting.' }, note: 'Hide what only distracts. Lock and show what people should know about.' },
    ],
    end: 'In the Teams admin center: <b>Meetings &gt; Meeting templates</b>, then <b>Meeting template policies</b>.',
  },
  shell: {
    title: 'Try it: meeting settings and policies with PowerShell', tasks: [
      { id: '31a-look', t: 'Look', q: 'Compare all meeting policies. Show for each one its <b>name, who skips the lobby, and whether it allows recording</b>.', s: 'Get-CsTeamsMeetingPolicy | Select-Object Identity', a: 'Get-CsTeamsMeetingPolicy | Select-Object Identity, AutoAdmittedUsers, AllowCloudRecording', need: ['AutoAdmittedUsers', 'AllowCloudRecording'], hint: 'The lobby is called <code>AutoAdmittedUsers</code>. Recording is <code>AllowCloudRecording</code>.', note: 'EveryoneInCompany is the default: my org <b>and</b> guests.' },
      { id: '31a-anon', t: 'Let them in', q: 'Nobody without an account can join any meeting. <b>Open the setting for the whole company.</b>', setup: 'Set-CsTeamsMeetingConfiguration -Identity Global -DisableAnonymousJoin $true', s: 'Set-CsTeamsMeetingConfiguration -Identity Global ', a: 'Set-CsTeamsMeetingConfiguration -Identity Global -DisableAnonymousJoin $false', hint: 'The parameter is <code>-DisableAnonymousJoin</code>. Read its name slowly: what does false mean here?', note: 'Not disabled means allowed. In the admin center, the same switch shows <b>On</b>.' },
      { id: '31a-legal', t: 'Live Copilot', q: 'Make a policy named <b>No Transcripts</b>: Copilot is <b>On</b>, and neither transcripts nor recordings are allowed.', s: 'New-CsTeamsMeetingPolicy -Identity "No Transcripts" ', a: 'New-CsTeamsMeetingPolicy -Identity "No Transcripts" -Copilot Enabled -AllowTranscription $false -AllowCloudRecording $false', hint: '<code>-Copilot Enabled</code> is On without a saved transcript. The other two take <code>$false</code>.', note: 'Without the first part, Copilot would wait for a transcript that never comes.' },
      { id: '31a-give', t: 'Assign', q: 'Give <b>No Transcripts</b> to Mona Haddad.', setup: 'New-CsTeamsMeetingPolicy -Identity "No Transcripts" -Copilot Enabled -AllowTranscription $false -AllowCloudRecording $false', s: '', a: 'Grant-CsTeamsMeetingPolicy -Identity mona.haddad@contoso.com -PolicyName "No Transcripts"', hint: '<b>Grant</b> assigns. It wants <code>-Identity</code> and <code>-PolicyName</code>.', note: 'It counts for the meetings that Mona plans, because Copilot follows the organizer.' },
      { id: '31a-lobby', t: 'Stricter start', q: 'New meetings should start with <b>only invited people</b> skipping the lobby. Change it for everybody without a policy of their own.', s: 'Set-CsTeamsMeetingPolicy -Identity Global ', a: 'Set-CsTeamsMeetingPolicy -Identity Global -AutoAdmittedUsers InvitedUsers', hint: 'The value is called <code>InvitedUsers</code>.', note: 'A starting value, not a rule. Organizers can still change it.' },
    ],
  },
};
const KIND = ['Kind', 'Best for', 'People', 'Sign-up', 'Attendees speak'], EXTRA = ['You need', 'License', 'Who needs it'], LAY = ['Layer', 'Applies to', 'Lobby', 'Watermark, encryption', 'Made in'];
const LOB = ['Value', 'My org', 'Guests', 'Trusted orgs', 'Anonymous'], WHOSE = ['Counts', 'What it means', 'Examples'], DEF = ['Setting', 'Default', 'In PowerShell'], THREE = ['', 'Needs', 'Shown as'];
const SET = ['Setting', 'Default', 'In PowerShell'], COP = ['Copilot in the policy', 'Starts with', 'Organizer can change it', 'In PowerShell'], TRU = ['Transcription', 'Organizer chose', 'Result'], TPL = ['', 'Template', 'Template policy', 'Meeting policy'];
const TIER = ['', 'Baseline', 'Sensitive', 'Highly sensitive', 'Presentation'], BR = ['', 'Theme', 'Background'], SEE = ['', 'Invite', 'Before joining, lobby', 'In the meeting'], WHERE = ['You want to brand', 'Use'];

export default {
  id: '3-1a', minutes: 60, widgets: { decide },
  summary: 'Recommend the right kind of meeting, and find out which layer decides about its lobby, recording, watermark, and Copilot. You can also build templates and brand meetings.',
  sections: [
    { id: 'types', title: 'Which kind of meeting?', covers: [0], html: `
<p class="lede">People ask for "a Teams meeting" and mean four different things. Ask what the attendees should be able to do.</p>
<ol><li><b>Does an outsider choose the time?</b> An appointment, with Microsoft Bookings.</li>
<li><b>Should everybody talk and work together?</b> A meeting.</li>
<li><b>Do people sign up first, and are there 1,000 or fewer?</b> An event up to 1,000, the former webinar.</li>
<li><b>More than 1,000, or only a few should speak?</b> An event for a large audience, the former town hall.</li></ol>
${table(KIND, [
    ['<b>Meeting</b>', 'Talking and working together', '1,000, or 300 on business plans', 'No', 'Yes'],
    ['<b>Appointment</b>', 'One customer at a time', 'It is a Teams meeting', 'Booking page', 'Yes'],
    ['<b>Event up to 1,000</b>', 'Courses, presentations', '1,000', 'Yes', 'If the organizer allows it'],
    ['<b>Large audience event</b>', 'One to many', '3,000 taking part, 10,000 watching, 100,000 with a pack', 'See lesson 3.1b', 'No'],
  ])}
<ul><li><b>Encryption</b> from end to end exists only in meetings.</li>
<li><b>Whiteboard, PowerPoint Live, and breakout rooms</b> work in meetings and in events up to 1,000.</li>
<li><b>Channel meetings</b> are always meetings. An event cannot be planned in a channel.</li></ul>
<div data-w="ask" data-d="askType"></div>
<div data-w="pick" data-d="types"></div>
<h3>What costs extra</h3>
<p>Nearly always, the license of the <b>organizer</b> counts. The help of artificial intelligence is the exception: each person needs their own.</p>
${table(EXTRA, [
    ['Watermark, encryption, no copying, no screen capture', 'Teams Premium', 'Organizer'],
    ['Custom templates, themes', 'Teams Premium', 'Organizer'],
    ['Email code for people without an account', 'Teams Premium', 'Organizer'],
    ['Captions translated live', 'Teams Premium', 'Organizer'],
    ['Sensitivity label on a meeting', 'Teams Premium and an E5 class compliance license', 'Organizer'],
    ['<b>Intelligent recap:</b> notes, tasks, chapters', 'Teams Premium <b>or</b> Microsoft 365 Copilot', 'Each person'],
    ['<b>Copilot</b> in the meeting', 'Microsoft 365 Copilot', 'Each person'],
  ])}
<div class="callout note"><b>Names that changed</b><ul><li>Webinars and town halls are now both called <b>events</b>.</li><li>Live events retired on June 30, 2026.</li><li>The Virtual Appointments app is gone. Use Bookings.</li><li>Registration for ordinary meetings is gone too.</li></ul></div>
<details class="deep"><summary>Appointments with Bookings</summary><div><ul class="dense">
<li><b>Two kinds of page:</b> personal for one person, shared for a team. Customers join in a browser.</li>
<li><b>Needs</b> Exchange Online. It is part of most Microsoft 365 plans, but not of the government clouds.</li>
<li><b>Teams Premium</b> adds text reminders and a view of the waiting queue.</li>
<li><b>Admin switches:</b> Microsoft 365 admin center, <b>Settings &gt; Org settings &gt; Bookings</b>.</li>
<li><b>Staff policy:</b> let only <b>My org</b> skip the lobby, so that customers wait.</li>
<li><b>Other ways:</b> the template Virtual appointment, a connector for the patient records of Oracle Health and Epic, and a Graph interface that makes join links.</li></ul></div></details>
<details class="deep"><summary>Limits of a meeting, and view-only people</summary><div><ul class="dense">
<li><b>Length:</b> 30 hours. A recording stops at 4 hours or 1.5 GB and starts again by itself.</li>
<li><b>Links</b> expire 60 days after the meeting or the end of a series. Without an end date: after 1 year. Joining or updating adds 60 days.</li>
<li><b>View-only:</b> up to 10,000 more people can watch a full meeting, on enterprise plans. It is off, and only PowerShell turns it on: <code>StreamingAttendeeMode</code>.</li>
<li><b>They cannot</b> chat, react, speak, or be promoted, and they are about 30 seconds behind. If the lobby would hold them, they are refused.</li></ul></div></details>
<details class="deep"><summary>More that Copilot adds</summary><div><ul class="dense">
<li><b>Recap without a saved transcript:</b> only scheduled meetings. The organizer has Copilot, the policy is On, and the option is Only during the meeting.</li>
<li><b>Facilitator:</b> an agent whose notes everybody sees. Copilot answers only the person who asks. Facilitator is managed as an app, and needs Loop experiences.</li>
<li><b>Interpreter:</b> speaks other languages, 20 hours a month for each person. It is on, only PowerShell changes it, and events do not have it.</li>
<li><b>Audio recap</b> is a preview.</li></ul></div></details>` },
    { id: 'layers', title: 'A default, or a rule?', covers: [3], html: `
<p class="lede">Lesson 1.2c showed that a label beats a template. Now add the rest, and one question for every setting: does it <b>suggest</b>, or does it <b>force</b>?</p>
${table(LAY, [
    ['<b>Meeting settings</b>', 'The company', 'Can refuse strangers', 'No say', 'Teams admin center'],
    ['<b>Meeting policy</b>', 'A person', 'Suggests', 'Makes it available', 'Teams admin center'],
    ['<b>Template</b>', 'One meeting', 'Suggests, or forces if locked', 'If the policy allows it', 'Teams admin center'],
    ['<b>Label</b>', 'One meeting', 'Forces', 'Forces, even if the policy is off', 'Purview portal'],
    ['<b>Organizer</b>', 'One meeting', 'Whatever is still open', 'Whatever is still open', 'Meeting options'],
  ])}
<p>The reason is simple. A policy answers "may this person use it?", and most of its other values are only starting points for the organizer.</p>
<div class="scroll"><table class="t"><thead><tr><th>A policy only suggests</th><th>A policy forces</th></tr></thead><tbody>
<tr><td>Who skips the lobby, also by phone</td><td>Recording off</td></tr>
<tr><td>Who can admit from the lobby</td><td>Transcription off</td></tr>
<tr><td>Who can present</td><td>Meeting chat off</td></tr>
<tr><td>Copilot <b>Off</b></td><td>Anonymous join off</td></tr>
<tr><td></td><td>Copilot <b>On with saved transcript required</b></td></tr></tbody></table></div>
<div data-w="worked" data-d="example"></div>
<div class="callout trap"><b>Label and chat</b> If the policy has meeting chat off, a label cannot bring chat back. This is the one exception to "the label wins".</div>
<details class="deep"><summary>What each layer cannot set</summary><div><ul class="dense">
<li><b>Who can admit from the lobby:</b> only the policy default and the organizer.</li>
<li><b>Who can present:</b> policy default, label, organizer. No template option.</li>
<li><b>Microphones and cameras of attendees:</b> a template can lock them, a label cannot.</li>
<li><b>Manage what attendees see:</b> template or organizer only.</li>
<li><b>Automatic recording:</b> a label starts it even if the policy has recording off. A template needs the policy.</li>
<li><b>Sensitive content in a shared screen, encryption:</b> a label forces them even with the policy off.</li>
<li>A label can also leave an option alone. Then the next layer decides.</li></ul></div></details>` },
    { id: 'policy', title: 'Meeting policies and the lobby', covers: [3], html: `
<p class="lede">Each person has one meeting policy. Lesson 1.3b showed which one. New here: for some settings, <b>somebody else's</b> policy counts.</p>
${table(WHOSE, [
    ['<b>Organizer</b>', 'Everybody in the meeting gets the organizer\'s value', 'Lobby, Copilot, anonymous join, bots from outside'],
    ['<b>Each person</b>', 'Your own policy counts for you', 'Live captions, Meet now in a channel'],
    ['<b>Both</b>', 'Organizer and the person who does it', '<b>Recording</b>'],
  ])}
<h3>Who waits in the lobby</h3>
<p>Read the values from open to strict. Each step sends one more group to the lobby.</p>
${table(LOB, [
    ['<b>Everyone</b><br><code>Everyone</code>', Y, Y, Y, Y],
    ['<b>My org, trusted orgs, and guests</b><br><code>EveryoneInSameAndFederatedCompany</code>', Y, Y, Y, W],
    ['<b>My org and guests</b>, the default<br><code>EveryoneInCompany</code>', Y, Y, W, W],
    ['<b>My org</b><br><code>EveryoneInCompanyExcludingGuests</code>', Y, W, W, W],
    ['<b>People who were invited</b><br><code>InvitedUsers</code>', 'In if invited', 'In if invited', 'In if invited', 'Waits, unless signed in and invited'],
    ['<b>Only organizers and co-organizers</b><br><code>OrganizerOnly</code>', W, W, W, W],
  ])}
<div data-w="ask" data-d="askWait"></div>
<h3>From the link to the meeting</h3>
<div data-w="steps" data-d="door"></div>
${table(THREE, [['<b>Guest</b>', 'An account in your directory, and guest access', 'Verified'], ['<b>Trusted company</b>', 'Trust in both directions', 'Verified'], ['<b>Anonymous</b>', 'Anonymous join on, in settings and policy', 'Unverified, or Email Verified after a code']])}
<h3>Defaults worth knowing</h3>
${table(DEF, [
    ['Meeting recording', 'On', '<code>AllowCloudRecording</code>'],
    ['Recordings expire', 'After 120 days', '<code>NewMeetingRecordingExpirationDays</code>'],
    ['Transcription', 'On', '<code>AllowTranscription</code>'],
    ['People dialing in skip the lobby', 'Off', '<code>AllowPSTNUsersToBypassLobby</code>'],
    ['Anonymous people can start a meeting', 'Off', '<code>AllowAnonymousUsersToStartMeeting</code>'],
    ['Watermark', 'On: organizers <b>may</b> use it', '<code>AllowWatermarkForCameraVideo</code>'],
    ['Plan private meetings', 'On', '<code>AllowPrivateMeetingScheduling</code>'],
    ['Meeting chat', 'On for everyone', '<code>MeetingChatEnabledType</code>'],
  ])}
<div class="callout trap"><b>Read the small print</b><ul><li>Watermark On puts no watermark on any meeting.</li><li>Without private scheduling, people cannot plan meetings. They can still join.</li><li>To end chat completely in PowerShell, also set <code>LobbyChat</code> to Disabled.</li></ul></div>
<details class="deep"><summary>More settings and their defaults</summary><div><ul class="dense">
<li><b>Meet now, channel scheduling, Outlook add-in:</b> on.</li>
<li><b>Attendance report:</b> on, and organizers can turn it off.</li>
<li><b>Who can admit:</b> organizers and presenters. <b>Who can present:</b> everyone.</li>
<li><b>Bots from outside:</b> approval needed when one is detected. You can block them without shutting out real customers.</li>
<li><b>Meetings of other companies:</b> your people may join any. Sharing content there can be limited with Teams Premium.</li>
<li><b>Outsiders take control of a shared screen:</b> off. <b>Screen sharing:</b> the entire screen.</li>
<li><b>Agreement before recording:</b> off. <b>Live captions:</b> off, but people can turn them on.</li>
<li><b>Recordings:</b> keep them 1 to 99,999 days, or -1 for ever.</li>
<li><b>Media bit rate:</b> 50,000 Kbps. <b>Video effects:</b> all. <b>Live streaming to other services:</b> off.</li></ul></div></details>
<details class="deep"><summary>Watermarks in detail</summary><div><ul class="dense">
<li>Everybody sees <b>their own</b> email address over the video or the shared screen.</li>
<li>Anonymous people, overflow viewers, and virtual desktops get only sound.</li>
<li>Large gallery and content from a camera are switched off.</li></ul></div></details>
<details class="deep"><summary>Making a policy</summary><div><ul class="dense">
<li><b>Where:</b> <b>Meetings &gt; Meeting policies &gt; Add</b>. Then assign it to people, or to a group with a rank.</li>
<li><b>Name:</b> up to 64 characters, no special characters. It cannot be renamed later.</li>
<li><b>Delete:</b> only when nobody has it. <b>Changes:</b> up to 24 hours.</li>
<li><b>Who may record:</b> <code>WhoCanRecordAndTranscribeDefaultOption</code> sets it. A second parameter that ends in <code>AllowOverride</code> decides if organizers can change it.</li></ul></div></details>` },
    { id: 'settings', title: 'Meeting settings and Copilot', covers: [1], html: `
<p class="lede"><b>Meeting settings</b> exist once for the company, so they hold what cannot differ between people. Copilot is <b>not</b> there. It sits in the meeting policy.</p>
${table(SET, [
    ['Anonymous users can join a meeting', 'On', '<code>DisableAnonymousJoin</code>'],
    ['Anonymous users can use apps in meetings', 'On', '<code>DisableAppInteractionForAnonymousUsers</code>'],
    ['Logo, legal link, help link, and footer of the invitation', 'Empty', '<code>LogoURL</code>, <code>LegalURL</code>, <code>HelpURL</code>, <code>CustomFooterText</code>'],
    ['QoS marks for urgent packets', 'Off', '<code>EnableQoS</code>'],
    ['Ports for audio, video, screen sharing', '50000 to 50019, 50020 to 50039, 50040 to 50059', '<code>ClientAudioPort</code> and others'],
  ])}
<ul><li><b>Where:</b> <b>Meetings &gt; Meeting settings</b>, with the parts Participants, Email invitation, and Network.</li>
<li><b>Backwards names:</b> <code>DisableAnonymousJoin</code> with the value false means that strangers may join.</li>
<li><b>Leave the anonymous switch on</b> and use the policy instead. Microsoft plans to remove the switch.</li></ul>
<h3>Four values for Copilot</h3>
<p>Copilot needs the words that people say. The question is only whether those words are <b>kept</b> as a transcript.</p>
${table(COP, [
    ['<b>On</b>', 'Only during the meeting', 'Yes', '<code>Enabled</code>'],
    ['<b>On with saved transcript required</b>, the default', 'During and after', '<b>No</b>', '<code>EnabledWithTranscript</code>'],
    ['<b>On with transcript saved by default</b>', 'During and after', 'Yes', '<code>EnabledWithTranscriptDefaultOn</code>'],
    ['<b>Off</b>', 'Off', 'Yes', '<code>Disabled</code>'],
  ])}
<div data-w="ask" data-d="askOff"></div>
<h3>Copilot meets transcription</h3>
${table(TRU, [
    ['On or off', 'Only during', 'Works live, on temporary data'],
    ['On', 'During and after', 'Works once somebody starts the transcription'],
    ['Off', 'During and after', '<b>Nothing</b>, unless another person who may transcribe starts it'],
    ['On or off', 'Off', 'No Copilot, and also <b>no recording and no transcription</b>'],
  ])}
<div class="callout note"><b>Nothing saved at all?</b> Set Copilot to On, and transcription and recording to Off. Purview retention may still keep the questions and answers of Copilot.</div>
<details class="deep"><summary>More about Copilot and recap</summary><div><ul class="dense">
<li><b>Path:</b> Meeting policies, the policy, <b>Recording &amp; transcription &gt; Copilot</b>. The Microsoft 365 admin center links there too, under <b>Copilot &gt; Settings</b>.</li>
<li><b>Not</b> in meetings with end-to-end encryption.</li>
<li><b>Intelligent recap</b> is on by default (<code>AllowIntelligentRecap</code>). Turning it off does not turn Copilot off. Its summary files expire after 120 days.</li>
<li><b>A default template</b> can cause errors with the value On with saved transcript required. Until that is fixed, Microsoft suggests another value.</li></ul></div></details>
<details class="deep"><summary>The other meeting settings</summary><div><ul class="dense">
<li><b>Meetings with other Microsoft clouds:</b> off.</li>
<li><b>Apps read transcripts through Microsoft Graph:</b> off. <b>With the names of speakers:</b> off.</li>
<li><b>Report a meeting as a security concern:</b> on.</li>
<li>The settings have only one <code>Identity</code>: Global.</li></ul></div></details>` },
    { id: 'templates', title: 'Templates, and the whole stack', covers: [1, 2, 3], html: `
<p class="lede">A <b>meeting template</b> is a saved set of meeting options. The organizer picks it when planning. Its power is a small lock next to each option.</p>
${table(TPL, [
    ['<b>Holds</b>', 'Values of options', 'Which templates are hidden, and a default', 'Which features exist'],
    ['<b>Assigned to people</b>', 'No', 'Yes', 'Yes'],
    ['<b>Organizer picks it</b>', 'Yes', 'No', 'No'],
  ])}
<ul><li><b>Lock:</b> the organizer sees the value and cannot change it. For rules that people should know.</li>
<li><b>Hide:</b> the organizer does not see the option. For things that only distract.</li>
<li><b>Set as default:</b> the template applies to all new meetings of the people with this template policy.</li>
<li><b>License:</b> custom templates need Teams Premium for the organizer. A company can have 50.</li></ul>
<div data-w="form" data-d="build"></div>
<div data-w="ask" data-d="askEdit"></div>
<h3>Now find the layer that decides</h3>
<p>Five complaints, one meeting each. First say who is affected. Then change <b>only</b> the layer behind it.</p>
<div data-w="decide"></div>
<details class="deep"><summary>Microsoft's example of three levels of protection</summary><div>
${table(TIER, [
    ['<b>Skips the lobby</b>', 'My org, trusted orgs, guests', 'Invited people', 'Only organizers', 'Only organizers'],
    ['<b>Can present</b>', 'My org and guests', 'My org and guests', 'Only organizers', 'Only organizers'],
    ['<b>Chat</b>', 'On', 'On', 'During the meeting', 'Off'],
    ['<b>Watermark, encryption</b>', 'Off', 'Off', 'On', 'On'],
    ['<b>Microphone, camera</b>', 'On', 'On', 'On', 'Off for attendees'],
  ])}</div></details>
<details class="deep"><summary>A new template: what is in it, and what to know</summary><div><ul class="dense">
<li><b>Starts with:</b> no label, lobby for My org and guests, protection off, chat on, reactions off, Q&amp;A off.</li>
<li><b>Recording:</b> automatic is off, organizers and co-organizers may record, Copilot during and after.</li>
<li><b>A label</b> in a template cannot be changed after saving. It must be published to your own admin account, or you do not see it.</li>
<li><b>Built in:</b> Controlled-content meeting and Virtual appointment. Nobody can edit them or make them the default.</li>
<li><b>Name and description</b> are cut after 40 characters. New templates can take 24 hours.</li>
<li><b>Not the same</b> as a team template, which makes teams.</li></ul></div></details>
<details class="deep"><summary>Template policies in PowerShell</summary><div>
<div data-w="pscode" data-d="tplps"></div>
<ul class="dense"><li>The Global template policy shows every template. A custom one lists what to <b>hide</b>.</li>
<li>The word <code>Permission</code> in the name has nothing to do with app permission policies.</li></ul></div></details>` },
    { id: 'brand', title: 'Your brand on meetings', covers: [4], html: `
<p class="lede">A <b>customization policy</b> puts the look of your company on meetings. It holds two things that people often mix up.</p>
${table(BR, [
    ['<b>What it is</b>', 'Logo, image, color, and reactions around the meeting', 'A picture behind a person\'s own video'],
    ['<b>Teams Premium for</b>', 'The <b>organizer</b>', '<b>Each person</b> who uses it'],
    ['<b>How many</b>', '5 in a policy', '50 images'],
    ['<b>Default</b>', 'Not active, even after upload', 'Off'],
    ['<b>Format</b>', 'PNG or JPEG, one light and one dark version', 'PNG or JPEG. Clear parts of a PNG look like frosted glass'],
  ])}
<h3>Where people see the theme</h3>
${table(SEE, [['<b>Logo</b>', 'Yes', 'Yes', 'No'], ['<b>Image</b>', 'No', 'Yes', 'No'], ['<b>Color</b>', 'No', 'Yes', 'Yes']])}
<ol><li>Open <b>Meetings &gt; Customization policies</b>, then a policy, then <b>Add a theme</b>.</li>
<li>Upload logo, image, and color. Look at the preview, and select <b>Apply</b>.</li>
<li>Turn <b>Currently active</b> on. Without it, nobody sees anything.</li>
<li>Save, and assign the policy.</li></ol>
<div data-w="ask" data-d="askBrand"></div>
<h3>One background for everybody</h3>
<ul><li><b>Set as required</b> fixes one picture for the people with the policy.</li>
<li><b>Only company pictures:</b> turn the company images on here. Then set <b>Participants can use video effects</b> in the meeting policy to Off or only blur.</li>
<li><b>Blur when no effect is selected</b> is a separate switch. It cannot be combined with a required picture.</li></ul>
${table(WHERE, [['Lobby, page before joining, color', 'Customization policy'], ['Logo and links in the invitation, without Premium', 'Meeting settings'], ['Registration page of an event', 'The organizer, in the event'], ['App store in Teams', '<b>Teams apps &gt; Customize store</b>'], ['Sign-in page', 'Company branding in Microsoft Entra']])}
<details class="deep"><summary>Sizes, exceptions, and PowerShell</summary><div><ul class="dense">
<li><b>Logo:</b> at least 576 x 576, better 800 x 800, up to 5 MB.</li>
<li><b>Theme image:</b> 1,024 x 574 to 3,840 x 2,160, better 1,440 x 810, up to 5 MB.</li>
<li><b>Background:</b> 360 x 360 to 3,840 x 2,160.</li>
<li><b>Branded reaction:</b> a still picture of 100 x 100 and a strip with 51 frames, 100 x 5,100.</li>
<li><b>No theme</b> in high contrast mode. Phones do not show the images.</li>
<li><b>Organizer control</b> of the theme is off. If you turn it on, organizers can remove the theme from one meeting.</li>
<li><b>A theme logo</b> replaces the logo from the meeting settings. Themes also work in events.</li>
<li><b>PowerShell</b> calls it <code>TeamsMeetingBrandingPolicy</code>. It can assign and change a policy, but images go in only through the admin center.</li></ul></div></details>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [1, 3], html: `
<p class="lede">Two names look alike. <b>Configuration</b> is the company, <b>Policy</b> is a person. Read the noun before you change anything.</p>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Who may do this</b> Teams Administrator for settings, policies, templates, and customization. Labels belong to the compliance administrators.</div>` },
  ],
  data: {
    ...data,
    tplps: { title: 'Hide one template, and set another as default', q: '# the numbers of your own templates\nGet-CsTeamsMeetingTemplateConfiguration\n\n# hide one, and set another as default\n$hide = New-CsTeamsHiddenMeetingTemplate -Id customtemplate_<number>\nNew-CsTeamsMeetingTemplatePermissionPolicy -Identity "Sales" -HiddenMeetingTemplates @($hide) -DefaultMeetingTemplateId "customtemplate_<number>"\n\nGrant-CsTeamsMeetingTemplatePermissionPolicy -Identity ines.costa@contoso.com -PolicyName "Sales"' },
    askBrand: {
      q: 'Contoso also owns a second brand, with its own logo. Marketing of each brand should show only its own look. You have one theme for each. What do you do?',
      o: [
        ['Put both themes into the Global policy', false, 'Then everybody has both. What stops somebody from showing the wrong brand?'],
        ['Upload the second logo in the meeting settings', false, 'Those exist once for the whole company. Can they tell two groups of people apart?'],
        ['Make two customization policies, one for each group', true, 'What differs between people belongs in a policy. Each group gets only its own theme.'],
        ['Let the organizers control the theme', false, 'That lets them switch a theme off for one meeting. Does it choose the right brand?'],
      ],
    },
  },
  traps: [
    'The lobby value in a meeting policy is a default. Organizers can change it.',
    'A template cannot switch on what the meeting policy has off. A label can, for watermark, encryption, and automatic recording.',
    'Copilot Off in the policy is not a block. Organizers can turn it on.',
    'By default, Copilot needs a saved transcript. Without transcription it does nothing.',
    'Recording needs two yeses: the policy of the organizer and of the person who starts it.',
    'The lobby default lets guests in, but not people from trusted companies.',
    'Changing a template also changes meetings that were already planned with it.',
    'An uploaded theme shows nowhere until Currently active is on.',
  ],
  cards: [
    ['Which kind of meeting lets a customer choose the time?', 'An appointment, with Microsoft Bookings.'],
    ['How many people can take part in a meeting?', '1,000 on enterprise plans, 300 on business plans.'],
    ['Which kinds can have end-to-end encryption?', 'Only meetings. No event can have it.'],
    ['What is the longest meeting?', '30 hours'],
    ['What do view-only people miss?', 'Chat, reactions, microphone, and camera. They are about 30 seconds behind.'],
    ['Default value for who can bypass the lobby?', 'People in my org and guests (EveryoneInCompany).'],
    ['Which lobby value also lets trusted companies in?', 'EveryoneInSameAndFederatedCompany'],
    ['Which policy setting asks for two yeses?', 'Meeting recording: the organizer and the person who starts it.'],
    ['Whose policy decides about the lobby and Copilot?', 'The policy of the organizer.'],
    ['How can you force a lobby value?', 'With a locked template option or a sensitivity label. A meeting policy only suggests.'],
    ['What can a label force although the policy is off?', 'Watermark, end-to-end encryption, automatic recording, and detection of sensitive content.'],
    ['What can a label not bring back?', 'Meeting chat that is off in the policy.'],
    ['After how many days do recordings expire by default?', '120'],
    ['What does DisableAnonymousJoin $false mean?', 'People without an account may join.'],
    ['Default value for Copilot in the meeting policy?', 'On with saved transcript required (EnabledWithTranscript).'],
    ['Copilot live, but nothing saved: which policy values?', 'Copilot On, transcription Off, recording Off.'],
    ['An organizer sets Copilot to Off. What else stops?', 'Recording and transcription.'],
    ['Lock or hide in a template?', 'Lock: visible, cannot be changed. Hide: not visible.'],
    ['How many custom templates can a company have?', '50. The organizer needs Teams Premium.'],
    ['What does a template policy hold?', 'The templates that are hidden, and a default template.'],
    ['Which templates can be the default?', 'Only custom ones.'],
    ['Who needs Teams Premium for a theme, and for a company background?', 'Theme: the organizer. Background: each person who uses it.'],
    ['How many themes and backgrounds fit in a customization policy?', '5 themes and 50 backgrounds.'],
    ['PowerShell name of a customization policy?', 'CsTeamsMeetingBrandingPolicy'],
  ],
  quiz: [
    { q: 'A company with 40 stores wants customers to choose a free time for a video consultation. A stylist from the store team should take the call. What should you recommend?', o: ['A webinar with registration for each store', 'A shared booking page in Microsoft Bookings', 'A channel meeting in the team of each store', 'A town hall with Q&A for all customers'], a: 1, why: 'The customer picks the time, and any member of the team can take it. A webinar has one fixed time for everybody.' },
    { q: 'The board of a company meets online with 35 people. The call must be encrypted end to end. What should you recommend?', o: ['An event up to 1,000 with registration', 'An event optimized for a large audience', 'A meeting whose organizer has Teams Premium', 'A meeting whose attendees all have E5'], a: 2, why: 'Only meetings can be encrypted end to end, and the organizer needs Teams Premium. The licenses of the attendees do not decide.' },
    { q: 'Legal wants outsiders to wait in the lobby of all its meetings. Organizers must not be able to change this. The company has Teams Premium. What should you do?', o: ['Set the lobby value in a meeting policy for Legal', 'Turn off anonymous join in the meeting settings', 'Set the lobby value in the Global meeting policy', 'Lock the lobby option in a default meeting template'], a: 3, why: 'A policy only gives a starting value, whichever policy it is. A locked option in a template is a rule, and as a default it reaches every new meeting.' },
    { q: 'Partners cannot join meetings without an account, whoever organizes them. All meeting policies allow anonymous people to join. What should you check?', o: ['The meeting settings of the company', 'The rank of the meeting policies', 'The lobby value of each meeting', 'The external access of the partners'], a: 0, why: 'Every organizer is affected, so the cause is shared by all. If the company switch is off, no policy helps. The lobby would let people wait, not refuse them.' },
    { q: 'A template turns the watermark on, but it never shows. The organizer has Teams Premium. What is the most likely cause?', o: ['The template is not the default template', 'The meeting policy has watermarks off', 'The watermark option is not hidden', 'The attendees need Teams Premium'], a: 1, why: 'A template cannot switch on what the policy has off. Attendees need no license to see a watermark.' },
    { q: 'Watermarks must stay off in the meeting policy. For meetings about a merger, they must always show. The company has all licenses. What should you use?', o: ['A template with the option locked', 'A customization policy with a logo', 'A sensitivity label for these meetings', 'A template policy with a default'], a: 2, why: 'A label can force a watermark even if the policy is off. A template, locked or not, needs the policy.' },
    { q: 'Transcripts are forbidden in a company. Managers with a Copilot license say that Copilot does nothing in their meetings. The policy has its default Copilot value. What should you change?', o: ['Set Copilot to On in the meeting policy', 'Set Copilot to Off in the meeting policy', 'Turn on intelligent recap for managers', 'Turn on automatic recording for managers'], a: 0, why: 'The default asks for a saved transcript, which is forbidden. With On, Copilot works during the meeting on temporary data.' },
    { q: 'A policy has the Copilot value On with saved transcript required. Which statement is correct?', o: ['Organizers can switch to Only during the meeting', 'Copilot also works if nobody may transcribe', 'Attendees need no Copilot license of their own', 'Organizers cannot change this value themselves'], a: 3, why: 'This is the value that is enforced. The others are starting values. Copilot waits for a transcript, and each person needs a license.' },
    { q: 'Ines plans a meeting. Her policy allows recording. Hugo is a presenter, and his policy does not allow it. Who can start a recording?', o: ['Both, because the policy of the organizer counts', 'Ines can, Hugo cannot', 'Nobody, because one policy forbids it', 'Hugo can, if Ines agrees'], a: 1, why: 'Recording needs the policy of the organizer and of the person who starts it. For Ines both are the same policy. For Hugo, his own says no.' },
    { q: 'A template is used only by the HR team. Other employees should not see it when they plan meetings. What should you configure?', o: ['A lock on every option of the template', 'A meeting policy without private scheduling', 'A meeting template policy that hides it', 'A sensitivity label published only to HR'], a: 2, why: 'A template policy lists hidden templates for the people who have it. A lock is about options inside the template, not about who sees it.' },
    { q: 'Staff in Sales never pick a template. All their new meetings should still use the custom template Client Call. What should you do?', o: ['Set it as default in their template policy', 'Lock all options in the template Client Call', 'Hide all other templates in the Global policy', 'Add the template to their app setup policy'], a: 0, why: 'A default template applies by itself. If you only hide the others, people still start without a template.' },
    { q: 'You upload a logo and colors into a customization policy and assign it to an organizer with Teams Premium. The lobby still looks plain two days later. What did you forget?', o: ['To add the logo to the meeting settings too', 'To give each attendee Teams Premium', 'To lock the theme in a meeting template', 'To turn on Currently active for the theme'], a: 3, why: 'A new theme is not active. Only the organizer needs the license, and the logo in the meeting settings is for the invitation.' },
    { q: 'All support agents must show the same company picture behind their video. What should you configure?', o: ['Background blur when no effect is selected', 'A company background that is set as required', 'A theme with the picture as its image', 'A video effects setting that is set to Off'], a: 1, why: 'Set as required fixes one picture for the person. A theme image shows before the meeting, not behind people.' },
    { q: 'A company without Teams Premium wants its logo in the invitation emails of all meetings. Where do you set it?', o: ['In the customization policy', 'In the meeting template', 'In the meeting settings', 'In the meeting policy'], a: 2, why: 'The meeting settings hold the logo, links, and footer of the invitation, without extra cost. A customization policy needs Premium.' },
    { q: 'Read the output for an organizer. Nobody else changed anything in the meeting. Who can enter without waiting?', x: 'Identity          : Tag:Projects\nAutoAdmittedUsers : EveryoneInCompany\nAllowCloudRec...  : True\nCopilot           : EnabledWithTranscript', o: ['Employees only', 'Employees and guests', 'Employees, guests, and trusted companies', 'All people who have the link'], a: 1, why: 'EveryoneInCompany means my org and guests. Trusted companies need EveryoneInSameAndFederatedCompany, and without guests it would be EveryoneInCompanyExcludingGuests.' },
    { q: 'Which two can force a value for who skips the lobby, so that the organizer cannot change it? (Choose two.)', o: ['A meeting policy with a rank', 'A sensitivity label', 'The meeting settings', 'A locked template option', 'A customization policy'], a: [1, 3], why: 'A label and a locked template option hold the value. A meeting policy only gives the start, whatever its rank.' },
  ],
};
