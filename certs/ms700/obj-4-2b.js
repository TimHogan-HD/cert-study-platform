// Lesson 4.2b: faults in meetings, Copilot and other AI in Teams, and the self-help diagnostics.
// What the settings do is in lesson 3.1a. Here the question is always: whose setting is it, and which one is wrong?
import { meetfix } from './fig-4-2b.js';
const table = (cols, rows) => `<div class="scroll"><table class="t${cols.length > 2 ? ' stk' : ''}"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const data = {
  start: {
    problem: 'Farid cannot see Copilot in a meeting. You check his license, and it is fine. You check his meeting policy, and it is fine too. <b>Where else can the fault be?</b>',
    idea: 'A meeting belongs to its organizer. Most of what happens in it follows the organizer\'s policy and the options of this meeting, not the person who complains.',
    points: ['<b>One person has the problem:</b> look at that person', '<b>Everybody in one meeting:</b> look at the meeting and its organizer', '<b>All meetings of one organizer:</b> look at the organizer\'s policy'],
    know: ['Say whose setting decides, before you open a policy', 'Read the two messages that stop people at the door', 'Find the broken link when Copilot, the recap, or Facilitator is missing', 'Choose the diagnostic that fits a complaint'],
  },
  example: {
    title: 'Copilot is missing in a meeting', q: 'Liam has a Copilot license. In the weekly meeting of a supplier, the Copilot button is missing. This case is made up.',
    rows: [
      ['In Contoso\'s own meetings, Liam has Copilot.', 'So his license, his account, and his app are fine. Assigning the license again would change nothing.', 'Leave Liam alone.'],
      ['It is missing only in the meetings of this supplier.', ['What do these meetings share?', 'The same organizer', 'The organizer\'s policy and options count for all in the meeting'], 'Look at the organizer. That is somebody at the supplier.'],
      ['The supplier\'s organizer has set Copilot to Off in the meeting options.', 'You have no rights in their tenant.', 'Ask the organizer to change the option for the next meeting.'],
    ],
    end: 'find out who else has the problem, and where it does not happen. Then you know whose setting it is.',
  },
  askDoor: {
    q: 'A partner from Fabrikam gets "Sign in with a different account". You have allowed Fabrikam in your external access. Why does it still fail?',
    o: [
      ['The lobby is set to only organizers', false, 'Then the partner would wait inside the lobby. Here the door does not even open.'],
      ['The partner has no Teams license', false, 'The message is about the account. What do the two companies have to agree on?'],
      ['Fabrikam does not allow Contoso', true, 'External access must be open on both sides. If one side blocks, the partner counts as anonymous. And anonymous people cannot join here either.'],
      ['The partner must first become a guest', false, 'That would be another way in, but it is not required. Whose settings have you not seen yet?'],
    ],
  },
  askChat: {
    q: 'The meeting chat is missing for Ben. For all others in the same meeting, it is there. Somebody wants to change the policy of the organizer. Why is that the wrong place?',
    o: [
      ['Chat follows the policy of each participant', true, 'It is one of the few things that do not follow the organizer. So look at Ben\'s own meeting policy, and at whether he was on the invitation.'],
      ['Chat is an option in the calendar entry', false, 'The option would count for everybody in the meeting. But only Ben has the problem.'],
      ['Chat is decided by the messaging policy', false, 'That one is for chats and channels. In a meeting, another policy of the same person counts.'],
      ['The policy of an organizer cannot be changed', false, 'It can. But would it explain why only one person is affected?'],
    ],
  },
  askTemp: {
    q: 'Copilot worked well during a meeting. Afterwards, Ines wants to ask it what was decided, and it knows nothing. Nothing is broken. What happened?',
    o: [
      ['Her license ended with the meeting', false, 'A license does not end like that. What does Copilot need after a meeting?'],
      ['The recording has not been processed yet', false, 'A recording is something else. Copilot reads words. Were they kept?'],
      ['She was not the organizer of the meeting', false, 'Others can ask it too, if there is something to read. Is there?'],
      ['The option was Only during the meeting', true, 'Then Copilot works on temporary data, which is thrown away. For questions afterwards, choose During and after, and start transcription.'],
    ],
  },
  askFac: {
    q: 'Facilitator joins a meeting, but no notes appear for anybody. Copilot works. The app Facilitator is allowed. Why does it not help to change the Copilot policy?',
    o: [
      ['The Copilot policy changes only after 30 days', false, 'A change takes up to 24 hours. But is this the right policy at all?'],
      ['Facilitator writes its notes in Loop, which has its own switches', true, 'The notes are a Loop file. If Loop experiences are off for the tenant, there is no place for them. Copilot does not need Loop.'],
      ['Facilitator needs Teams Premium for all people', false, 'It needs a Copilot license for the person who starts it. Others can read along. Where are its notes stored?'],
      ['Facilitator works only in one-to-one calls', false, 'It is the other way round: it does not work there. Think about the place where the notes are kept.'],
    ],
  },
  recall: { id: '42b', items: [
    ['How do you find out whose setting is wrong?', 'Ask who else has the problem. One person: their license or policy. Everybody: the meeting options or the organizer\'s policy.'],
    ['What is the difference between the two sign-in messages?', ['Both mean: no anonymous join.', '"Sign in to join": the person has no account that counts', '"Sign in with a different account": external access is also blocked, on one of the two sides']],
    ['Copilot is missing for everybody in one meeting. What do you check?', 'The meeting option Allow Copilot, the organizer\'s policy, and end-to-end encryption. If recording is gone too, the option is Off.'],
    ['Why does Teams Premium not repair a missing Copilot button?', 'Teams Premium gives the recap after a meeting. Asking Copilot needs a Microsoft 365 Copilot license, which also gives the recap.'],
    ['When do you use the Remote Connectivity Analyzer?', 'When the user should run the test, without an admin role. Also for the calendar, Exchange, meeting delegation, and virtual events.'],
  ] },
  diag: {
    title: 'Which diagnostic?', items: [
      { q: 'A user has a Teams Phone license, but there is no dial pad.', o: ['Dial pad missing', 'Calls to phone numbers', 'Direct Routing'], a: 0, why: 'The test for calls checks why a call to a number fails. Here nobody can dial yet.' },
      { q: 'The meeting was recorded, but nobody finds the recording.', o: ['Meeting recording', 'Missing recording', 'Meeting transcription'], a: 1, why: 'The other test tells you why a person cannot record. That worked here.' },
      { q: 'The Calendar app is missing. The mailbox is on a server in the company.', o: ['Teams sign-in', 'Outlook add-in missing', 'Exchange Integration in the Analyzer'], a: 2, why: 'The calendar comes from Exchange. With both kinds of mailboxes, run the test twice.' },
      { q: 'A help desk worker without an admin role must test the calendar of a user.', o: ['The user runs the Analyzer', 'You assign Teams Administrator', 'Help & Support in the admin center'], a: 0, why: 'Anyone can run it with their own account. The admin center needs an admin role.' },
      { q: 'A guest can chat in a team, but cannot open its files.', o: ['External domains', 'Guest cannot open files', 'Upload files in chat'], a: 1, why: 'It checks the sharing settings for guests. The test for domains is about chats with other companies.' },
      { q: 'The Teams Meeting button is missing in classic Outlook.', o: ['Teams sign-in', 'Meeting recording', 'Outlook add-in missing'], a: 2, why: 'Classic Outlook gets the button from an add-in. New Outlook has it built in.' },
    ],
  },
  match: { title: 'From symptom to cause', pairs: [
    ['Copilot asks to start transcription', 'The option is During and after'], ['It works live, and nothing is there later', 'The option is Only during the meeting'], ['Copilot and recording are both gone', 'The option is Off'], ['Copilot answers slowly or stops', 'WebSocket is blocked, or the network is slow'], ['Only one person has no button', 'No Copilot license, or the wrong account'], ['Facilitator is not offered at all', 'The app is blocked in Manage apps'],
  ] },
  shell: {
    title: 'Try it: find the layer with PowerShell', tasks: [
      { id: '42b-anon', t: 'Which policy?', q: 'Customers cannot join the meetings of some organizers. Show for <b>every meeting policy</b> its name and whether anonymous users can join.', setup: 'Set-CsTeamsMeetingPolicy -Identity "Shop Floor Meetings" -AllowAnonymousUsersToJoinMeeting $false', s: 'Get-', a: 'Get-CsTeamsMeetingPolicy | Select-Object Identity,AllowAnonymousUsersToJoinMeeting', need: ['Identity', 'AllowAnonymousUsersToJoinMeeting'], hint: 'Pipe it to <code>Select-Object</code> with <code>Identity</code> and <code>AllowAnonymousUsersToJoinMeeting</code>.', note: 'One policy says False. The others are fine, so the complaint comes only from people who have this one.' },
      { id: '42b-who', t: 'Who has it?', q: 'Is <b>Omar Farah</b> one of these organizers? Show where his meeting policy comes from.', setup: 'Set-CsTeamsMeetingPolicy -Identity "Shop Floor Meetings" -AllowAnonymousUsersToJoinMeeting $false', s: 'Get-CsUserPolicyAssignment ', a: 'Get-CsUserPolicyAssignment -Identity omar.farah@contoso.com -PolicyType TeamsMeetingPolicy', hint: 'Use <code>-Identity</code> with his sign-in name and <code>-PolicyType TeamsMeetingPolicy</code>.', note: 'Yes, from the group All Retail. A change to Global would not have reached him.' },
      { id: '42b-fix', t: 'Repair it', q: 'Allow anonymous people in the meetings of <b>Shop Floor Meetings</b>. The lobby stays as it is.', setup: 'Set-CsTeamsMeetingPolicy -Identity "Shop Floor Meetings" -AllowAnonymousUsersToJoinMeeting $false', s: 'Set-CsTeamsMeetingPolicy ', a: 'Set-CsTeamsMeetingPolicy -Identity "Shop Floor Meetings" -AllowAnonymousUsersToJoinMeeting $true', hint: 'Set changes a policy. True is written <code>$true</code>.', note: 'Anonymous people still wait in the lobby, because the policy lets only your organization and guests pass.' },
      { id: '42b-org', t: 'The other half', q: 'Now <b>nobody</b> in the company can invite people without an account. All policies allow it. Repair the setting for the organization.', setup: 'Set-CsTeamsMeetingConfiguration -DisableAnonymousJoin $true', s: 'Get-CsTeamsMeetingConfiguration', a: 'Set-CsTeamsMeetingConfiguration -DisableAnonymousJoin $false', hint: 'The setting is called <code>DisableAnonymousJoin</code>. Read it twice: what must it be, true or false?', note: 'The name says Disable, so False opens the door. Policy and organization must both allow it.' },
      { id: '42b-lobby', t: 'Partners', q: 'People from trusted companies should skip the lobby in the meetings of everyone who has the <b>Global</b> policy. Strangers wait.', s: 'Set-CsTeamsMeetingPolicy -Identity Global ', a: 'Set-CsTeamsMeetingPolicy -Identity Global -AutoAdmittedUsers EveryoneInSameAndFederatedCompany', hint: 'The parameter is <code>-AutoAdmittedUsers</code>. Trusted companies are called <b>federated</b> here.', note: 'Everyone would also let strangers pass. People with a custom policy do not notice this change.' },
    ],
  },
  delegate: { title: 'The meeting of a delegate has no join link', q: 'Set-Mailbox -Identity mona.haddad@contoso.com -HiddenFromAddressListsEnabled $false' },
  loop: { title: 'Notes of Facilitator: allow Loop for the tenant', q: 'Connect-SPOService -Url https://contoso-admin.sharepoint.com\n\nSet-SPOTenant -IsLoopEnabled $true\nSet-SPOTenant -IsCollabMeetingNotesFluidEnabled $true' },
  polget: { title: 'What does the Global policy say about AI?', q: 'Get-CsTeamsMeetingPolicy -Identity Global |\n  Select-Object Copilot,AllowTranscription,AllowCloudRecording,AllowIntelligentRecap' },
};

export default {
  id: '4-2b', minutes: 55, widgets: { meetfix },
  summary: 'Find the layer that causes a fault in a meeting: license, policy, meeting option, partner, or network. Repair joining, chat, recording, Copilot, and Facilitator, and pick the right self-help diagnostic.',
  sections: [
    { id: 'whose', title: 'Whose setting is it?', covers: [2], html: `
<p class="lede">Lesson 3.1a shows what each setting does. Here you work backwards: from a complaint to the one setting that is wrong.</p>
${table(['Problem with', 'Whose setting decides'], [
  ['Joining without an account', 'The organization <b>and</b> the organizer'],
  ['The lobby', 'The organizer: policy, then the options of the meeting'],
  ['Copilot in the meeting', 'The organizer, and the license of each person'],
  ['Meeting chat', '<b>The participant\'s</b> own meeting policy'],
  ['Chat in a meeting of another company', 'The participant\'s setting External meeting chat'],
  ['Recording', 'The participant\'s policy, their role, and the meeting options'],
  ['The Teams button in Outlook', 'The user\'s PC and account'],
])}
<div data-w="worked" data-d="example"></div>` },
    { id: 'join', title: 'People who cannot get in', covers: [2], html: `
<p class="lede">Two messages stop people at the door. They look alike, but the difference tells you where to look.</p>
${table(['Message', 'Cause', 'Repair'], [
  ['"Sign in to join this meeting"', 'Anonymous join is off, for the organization or in the organizer\'s policy', 'Turn on <b>both</b>, or invite the person as a guest'],
  ['"Sign in with a different account"', 'External access is blocked on one of the two sides, <b>and</b> anonymous join is off', 'Allow the domain on <b>both</b> sides, or allow anonymous join'],
])}
<div data-w="ask" data-d="askDoor"></div>
<h3>They get in, but wait in the lobby</h3>
${table(['Can bypass the lobby', 'Guests', 'Trusted companies', 'Anonymous'], [
  ['Everyone', 'In', 'In', 'In'],
  ['Organization, trusted, and guests', 'In', 'In', 'Wait'],
  ['Organization and guests', 'In', 'Wait', 'Wait'],
  ['Organization only', 'Wait', 'Wait', 'Wait'],
  ['People who were invited', 'If invited', 'If invited', 'Wait'],
  ['Only organizers and co-organizers', 'Wait', 'Wait', 'Wait'],
])}
<ul><li><b>The policy is only the start.</b> The organizer can change the lobby for each meeting, unless a template or sensitivity label locks it.</li>
<li><b>Global was changed, and nothing happened?</b> Look for a direct or group policy. A change can also need 24 hours.</li>
<li><b>By default,</b> people who dial in wait too, and anonymous people cannot start a meeting. Organizers and presenters let people in.</li>
<li><b>The lobby diagnostic</b> takes a user and a meeting, and says why this person had to wait.</li></ul>
<details class="deep"><summary>The values in PowerShell, and an error in Microsoft's page</summary><div>${table(['Choice', '<code>AutoAdmittedUsers</code>'], [
  ['Everyone', '<code>Everyone</code>'],
  ['Organization, trusted, guests', '<code>EveryoneInSameAnd<wbr>FederatedCompany</code>'],
  ['Organization and guests', '<code>EveryoneInCompany</code>'],
  ['Organization only', '<code>EveryoneInCompany<wbr>ExcludingGuests</code>'],
  ['People who were invited', '<code>InvitedUsers</code>'],
  ['Only organizers', '<code>OrganizerOnly</code>'],
])}<ul class="dense"><li>One page gives <code>EveryoneInCompany</code> also for Organization only, and uses the command for event policies. The table here is right.</li></ul></div></details>
<div data-w="pwsh" data-d="shell"></div>` },
    { id: 'features', title: 'Something is missing in the meeting', covers: [2], html: `
<p class="lede">They are in, but a button is not there. First ask who else misses it.</p>
<div data-w="ask" data-d="askChat"></div>
${table(['You see', 'Cause', 'Repair'], [
  ['"The Administrator has disabled the Chat"', 'Meeting chat is off for everyone', 'Set it to On, or to On for everyone but anonymous users'],
  ['No chat in a very large meeting', 'More than 1,000 people', 'Stay below, or use an event'],
  ['The chat is gone after the meeting', 'The person joined with a forwarded link and was never invited', 'The organizer adds the person to the invitation'],
  ['A person can only watch', 'View-only mode, when the meeting is full', 'Join earlier, or use an event'],
  ['Nobody else can join', 'The limit: 1,000 people, or <b>300</b> with a business plan', 'Allow view-only people, up to 10,000 more with an enterprise plan'],
  ['An old link does not work', 'It expired', 'Plan a new meeting'],
  ['The Record button is grey', 'Policy, role, option, or the person is anonymous or a guest', 'Rest the pointer on the lock to read the reason'],
  ['Recording works in meetings, not in 1:1 calls', 'Calls have their own setting', '<code>AllowCloudRecordingForCalls</code> in the <b>calling</b> policy'],
  ['A Mac cannot share its screen', 'macOS does not allow it', '<b>System Settings &gt; Privacy &amp; Security</b>, Screen Recording, then restart Teams'],
])}
<ul class="dense"><li><b>Links expire:</b> a single meeting 60 days after its date, a series without an end 1 year after the last use.</li>
<li><b>Recordings are in</b> OneDrive, <b>My files &gt; Recordings</b>. For a channel meeting: the SharePoint folder of the channel.</li>
<li>View-only starts at about 1,000 people. Another page of Microsoft says about 900. The policy setting is <code>StreamingAttendeeMode</code>.</li></ul>
<h3>Outlook and the calendar</h3>
${table(['You see', 'Reason and repair'], [
  ['No Teams Meeting button, <b>new</b> Outlook', 'It is built in, so there is no add-in to repair. Check account and policy'],
  ['No Teams Meeting button, <b>classic</b> Outlook', 'The add-in is disabled or not registered. It also needs the Teams app on the PC'],
  ['The meeting of a delegate has no join link', 'The mailbox of the manager is hidden from the address list'],
  ['The Calendar app is missing in Teams', 'A problem with the Exchange mailbox. Run the Exchange Integration test'],
])}
<div data-w="pscode" data-d="delegate"></div>
<details class="deep"><summary>Repair the add-in in classic Outlook</summary><div><ol>
<li>Open <b>File &gt; Options &gt; Add-ins</b>, and look under Disabled items.</li>
<li>Open <b>Manage COM Add-ins</b>, and tick <b>Microsoft Teams Meeting Add-in</b>.</li>
<li>Still missing? In the registry, <code>LoadBehavior</code> must be <b>3</b>, under <code>TeamsAddin.FastConnect</code> in the add-ins of Outlook.</li>
<li>At last, register <code>Microsoft.Teams.AddinLoader.dll</code> again.</li></ol></div></details>
<details class="deep"><summary>More values for the meeting chat</summary><div><ul class="dense">
<li><code>Enabled</code>, <code>Disabled</code>, and <code>EnabledExceptAnonymous</code>.</li>
<li>Only while the meeting runs: <code>EnabledInMeetingOnlyForAll</code>, and the same with <code>ExceptAnonymous</code> at the end.</li>
<li>The parameter is <code>MeetingChatEnabledType</code>.</li></ul></div></details>` },
    { id: 'copilot', title: 'What Copilot needs', covers: [1], html: `
<p class="lede">Copilot in a meeting works only when every link holds: license, policy, meeting option, words to read, and network. Find the first broken link.</p>
${table(['Link', 'Whose', 'How it breaks'], [
  ['License', 'Each person', 'Teams Premium is not Copilot. A new license can need some time to appear'],
  ['Policy', 'Organizer', 'The <b>default</b> demands a saved transcript, and the organizer cannot change it'],
  ['Allow Copilot', 'Meeting option', '<b>Off</b> also removes recording and transcription'],
  ['Words', 'Transcription', 'During and after works only once somebody starts transcription'],
  ['Encryption', 'Meeting option', 'With end-to-end encryption, there is no Copilot'],
  ['Network', 'Your network', 'WebSocket to <code>*.cloud.microsoft</code> is blocked, or the delay is over 250 ms'],
])}
<p>If everybody loses Copilot suddenly, look at <b>Health &gt; Service health</b> in the Microsoft 365 admin center first.</p>
<h3>Does it keep the words?</h3>
${table(['Transcription policy', 'Only during the meeting', 'During and after'], [
  ['On', 'Works, on temporary data', 'Works, once transcription is started'],
  ['Off', 'Works, on temporary data', 'Does not work, unless another participant may transcribe'],
])}
<div data-w="ask" data-d="askTemp"></div>
<div data-w="matcher" data-d="match"></div>
<div data-w="pscode" data-d="polget"></div>
<ul class="dense"><li>Values of <code>Copilot</code>: <code>Enabled</code> is On, <code>EnabledWithTranscriptDefaultOn</code> saves by default, <code>EnabledWithTranscript</code> is the default, <code>Disabled</code> is Off.</li>
<li><b>Off is no lock.</b> Organizers can still turn Copilot on for a meeting.</li>
<li><b>Roles:</b> Teams Administrator for the policies. Licenses need another role, such as Global Administrator.</li></ul>
<details class="deep"><summary>Events, other Office apps, and Copilot Chat</summary><div><ul class="dense">
<li><b>Events:</b> up to 1,000 attendees. In larger ones, only organizers, co-organizers, and presenters have Copilot.</li>
<li><b>Fine in Teams, missing in Word or Excel:</b> a license for devices, privacy settings, or the Semi-Annual Enterprise Channel. It needs Current Channel or Monthly Enterprise Channel.</li>
<li><b>Copilot Chat without the license</b> answers from the web only, not from work data.</li></ul></div></details>` },
    { id: 'recap', title: 'Recap and Facilitator', covers: [1], html: `
<p class="lede">These two are often mixed up with Copilot. Each has its own license and its own switch.</p>
${table(['', 'Copilot in the meeting', 'Intelligent recap', 'Facilitator'], [
  ['License', 'Copilot', '<b>Teams Premium or Copilot</b>', 'Copilot, for the person who starts it'],
  ['Who sees it', 'Only the person who asks', 'Each person with a license', '<b>Everybody in the meeting</b>'],
  ['Needs', 'Policy and meeting option', 'A saved transcript for the full version', 'Allowed app, <b>Loop</b> switched on'],
  ['Switch', 'Meeting policy, Copilot', 'Meeting policy, Intelligent recap', '<b>Teams apps &gt; Manage apps</b>'],
])}
<div data-w="ask" data-d="askFac"></div>
<h3>No recap?</h3>
<ul><li><b>The person</b> has neither license, or was an attendee of an event.</li>
<li><b>The meeting</b> has no transcript. Without a recording, speakers, topics, and chapters are missing.</li>
<li><b>The policy</b> turns recap off. A change counts for new meetings only, and does not touch Copilot.</li></ul>
<h3>No notes from Facilitator?</h3>
<ul><li><b>Not offered:</b> the app is blocked, or the person has no Copilot license.</li>
<li><b>Started, but empty:</b> the spoken language in the meeting settings is wrong, or Loop is off.</li>
<li><b>Not made for this:</b> one-to-one and group chats, and chats or meetings with other companies.</li></ul>
<div data-w="pscode" data-d="loop"></div>
<details class="deep"><summary>More about Loop, storage, and new kinds of recap</summary><div><ul class="dense">
<li>The Loop switches need a <b>SharePoint Administrator</b>.</li>
<li>Meetings from the new Teams calendar ask <b>Cloud Policy</b> instead: "Create and view Loop files in Microsoft apps that support Loop". Set both.</li>
<li>The notes are a <code>.loop</code> file in the OneDrive folder <b>Meetings</b> of the person who started Facilitator.</li>
<li>Other Loop documents from Facilitator ended on July 31, 2026. Live notes stayed.</li>
<li><b>Recap without a saved transcript:</b> Copilot license only, a scheduled meeting, Only during the meeting, and no recording. Its data is deleted within 24 hours.</li>
<li><b>Video recap:</b> recorded and transcribed, at least 10 minutes. <b>Audio recap</b> (preview): Copilot license only.</li>
<li><b>Phone calls:</b> also Teams Phone, a calling plan, and call transcription.</li>
<li>Facilitator that makes Planner tasks or PowerPoint slides is a preview.</li></ul></div></details>` },
    { id: 'desk', title: 'Your turn: six broken meetings', covers: [1, 2], html: `
<p class="lede">Read who has the problem. That names the layer. Then change only what is wrong, because each other change can open a door.</p>
<div data-w="meetfix"></div>` },
    { id: 'diag', title: 'Self-help diagnostics', covers: [0], html: `
<p class="lede">Many of these checks run by themselves. You enter a user, and Microsoft compares licenses, policies, and settings with what the feature needs.</p>
${table(['', 'Diagnostics in the admin center', 'Remote Connectivity Analyzer'], [
  ['Where', 'Microsoft 365 admin center, <b>Help &amp; Support</b>', '<code>testconnectivity.microsoft.com</code>'],
  ['Who', 'An administrator', '<b>Anyone</b>, also the user with the problem'],
  ['Signs in as', 'The administrator, who enters the address of the user', 'The account that is tested'],
  ['Good at', 'Voice, files, policies', 'Calendar, Exchange, virtual events'],
  ['Changes something?', '<b>No</b>', '<b>No</b>'],
])}
<ol><li>Open <b>Help &amp; Support</b> and type the problem, such as "Teams sign-in".</li>
<li>Enter the address of the user, and <b>Run tests</b>.</li>
<li>Read which check failed, and follow the link to the repair.</li></ol>
<div data-w="pick" data-d="diag"></div>
<div class="callout trap"><b>It finds, it does not repair</b> A diagnostic changes nothing. And when Teams crashes, it cannot replace the logs.</div>
<ul class="dense"><li><b>In the Analyzer:</b> pick the test, sign in, type the code, accept the terms, <b>Perform Test</b>, and open the failed step.</li>
<li>The tests hold no message content, and their data is removed afterwards. It is processed outside your compliance boundary for a short time.</li>
<li>Neither tool is there for GCC High. The admin center tests are also missing for DoD and China (21Vianet), the Analyzer for GCC.</li></ul>
<details class="deep"><summary>Short links to the tests, all starting with aka.ms/</summary><div>${table(['Area', 'Problem', 'Link'], [
  ['Sign-in', 'A user cannot sign in', '<code>TeamsSignInDiag</code>'],
  ['Chat', 'Chat with other domains', '<code>TeamsFederationDiag</code>'],
  ['Presence', 'Wrong status', '<code>TeamsPresenceDiag</code>'],
  ['Files', 'A guest cannot open files', '<code>TeamsFilesGuestAccessDiag</code>'],
  ['Files', 'Cannot upload in a chat', '<code>TeamsUploadFilesInChat</code>'],
  ['Meetings', 'Cannot record', '<code>MeetingRecordingDiag</code>'],
  ['Meetings', 'The recording is missing', '<code>MissingRecordingDiag</code>'],
  ['Meetings', 'Cannot transcribe', '<code>MeetingTranscribeDiag</code>'],
  ['Meetings', 'No add-in in Outlook', '<code>TeamsAdd-inDiag</code>'],
  ['Calls', 'Cannot record 1:1 calls', '<code>Teams11CallRecDiag</code>'],
  ['Phone', 'No dial pad', '<code>TeamsDialPadMissingDiag</code>'],
  ['Phone', 'Calls to and from numbers', '<code>TeamsPSTNDiag</code>'],
  ['Phone', 'Direct Routing', '<code>TeamsDirectRoutingDiag</code>'],
  ['Phone', 'Call queue, auto attendant', '<code>TeamsCallQueueDiag</code>, <code>TeamsAADiag</code>'],
  ['Phone', 'Voicemail, forwarding', '<code>TeamsVoicemailDiag</code>, <code>TeamsCallForwardingDiag</code>'],
  ['Devices', 'Android phones, panels', '<code>TeamsAndroidDeskPhoneDiag</code>, <code>TeamsPanelDiag</code>'],
  ['Devices', 'Teams Rooms', '<code>TeamsRoomsWindowsDiag</code>, <code>TeamsRoomsAndroidDiag</code>'],
])}<ul class="dense"><li>There are more, for shared files in chats and teams, and for Audio Conferencing.</li>
<li>You can also type the name in the search field, such as <code>Diag: Teams 1:1 Call Recording</code>.</li>
<li>Only in the Analyzer: Teams Calendar app, Exchange Integration, Channel Meeting, Meeting Delegation, Virtual Events, and joining meetings of other companies.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'Lobby and Copilot follow the organizer. Meeting chat follows each participant.',
    'Anonymous join must be on in two places: the organization and the policy of the organizer.',
    'External access must be allowed on both sides, or the partner counts as anonymous.',
    'Teams Premium gives the recap, not Copilot. A Copilot license gives both.',
    'The meeting option Off for Copilot also removes recording and transcription.',
    'By default, Copilot demands a saved transcript, and the organizer cannot change it.',
    'New Outlook has no Teams add-in to repair. That is only for classic Outlook.',
    'A diagnostic finds the fault, but it changes nothing.',
  ],
  cards: [
    ['Whose policy decides about the lobby?', 'The policy of the organizer, then the options of the meeting.'],
    ['Whose policy decides about chat in a meeting?', 'The meeting policy of each participant.'],
    ['What does "Sign in to join this meeting" mean?', 'Anonymous join is off, for the organization or in the organizer\'s policy.'],
    ['What does "Sign in with a different account" mean?', 'External access is blocked on one side, and anonymous join is off.'],
    ['What must DisableAnonymousJoin be, so that people without an account can join?', 'False. The organizer\'s policy must allow it too.'],
    ['Which lobby value lets trusted companies in, but not strangers?', 'EveryoneInSameAndFederatedCompany'],
    ['Why does a change to Global not help one organizer?', 'The organizer has a direct or group policy, or changed the option in the meeting.'],
    ['The chat is gone after a meeting. What is the cause?', 'The person joined by a forwarded link and was not on the invitation.'],
    ['How many people fit in a meeting?', '1,000 with enterprise plans, 300 with business plans.'],
    ['When does the link of a single meeting expire?', '60 days after its date.'],
    ['Recording works in meetings, but not in 1:1 calls. Where do you look?', 'Calling policy, AllowCloudRecordingForCalls.'],
    ['A Mac user cannot share the screen. What is missing?', 'The Screen Recording permission in macOS.'],
    ['A delegate creates a meeting without a join link. Why?', 'The manager\'s mailbox is hidden from the address list.'],
    ['What is the default for Copilot in the meeting policy?', 'On with saved transcript required.'],
    ['Copilot and the Record button are both gone. What is the cause?', 'Allow Copilot is Off in the options of the meeting.'],
    ['Copilot works live, but not after the meeting. Why?', 'The option is Only during the meeting, so nothing was kept.'],
    ['Which license gives the recap but not Copilot?', 'Teams Premium'],
    ['Who sees the notes of Facilitator?', 'Everybody in the meeting. Copilot answers only the person who asks.'],
    ['Facilitator writes no notes. What do you check?', 'Loop experiences for the tenant, and the spoken language.'],
    ['How do you block Facilitator?', 'Teams admin center, Teams apps, Manage apps.'],
    ['Copilot answers slowly or stops. What do you check?', 'WebSocket to *.cloud.microsoft, and a delay over 250 ms.'],
    ['Which test can a user run without an admin role?', 'The Remote Connectivity Analyzer.'],
    ['Where do administrators start the self-help diagnostics?', 'Microsoft 365 admin center, Help & Support.'],
    ['Which test fits a missing Calendar app?', 'Exchange Integration in the Remote Connectivity Analyzer.'],
    ['Does a diagnostic repair what it finds?', 'No. It only reads, and links to the repair.'],
  ],
  quiz: [
    { q: 'Customers without an account cannot join the meetings of one sales manager. They see "Sign in to join this meeting". They can join the meetings of all other organizers. What should you do?', o: ['Turn on anonymous join for the organization', 'Allow anonymous join in the manager\'s meeting policy', 'Set the lobby of the manager to Everyone', 'Add the domains of the customers to your external access'], a: 1, why: 'Other organizers have no problem, so the organization allows it. The lobby decides who waits, not who may join.' },
    { q: 'A partner gets "Sign in with a different account". Your external access allows the partner\'s domain. Anonymous join must stay off. What should you do?', o: ['Ask the partner to allow your domain in their tenant', 'Set the lobby to Everyone for this organizer', 'Remove the domain from your list, and then allow it again', 'Give the partner a Teams Premium license'], a: 0, why: 'External access must be open on both sides. The lobby comes only after the door.' },
    { q: 'You set the lobby in the Global meeting policy, so that trusted companies skip it. After two days, the partners of one organizer still wait. What do you check first?', o: ['If the partner company allows your domain', 'The license of the partners', 'If anonymous join is on in the organization', 'If the organizer has another meeting policy'], a: 3, why: 'A direct or group policy beats Global. The partners do get in, so external access works.' },
    { q: 'Read the settings. Who has to wait in the lobby?', x: 'Get-CsTeamsMeetingPolicy (organizer)\n\nAutoAdmittedUsers\n  EveryoneInSameAndFederatedCompany\nAllowAnonymousUsersToJoinMeeting\n  True', o: ['Guests from Fabrikam', 'People from trusted companies', 'People without an account', 'Colleagues with an F3 license'], a: 2, why: 'The value lets your organization, trusted companies, and guests pass. Anonymous people can join, but they wait.' },
    { q: 'A user joined a meeting through a link that a colleague forwarded. After the meeting, the chat is gone for this user only. What is the best repair?', o: ['The organizer adds the user to the invitation', 'You turn on chat in the messaging policy of the user', 'You turn on chat in the organizer\'s policy', 'The user clears the cache of Teams'], a: 0, why: 'People who were never invited lose the chat when the meeting ends. No policy is wrong here.' },
    { q: 'Users can record meetings, but the option is missing in one-to-one calls. Which policy do you change?', o: ['The meeting policy', 'The messaging policy', 'The calling policy', 'The app setup policy'], a: 2, why: 'Calls have their own setting, AllowCloudRecordingForCalls, in the calling policy. The meeting policy is only for meetings.' },
    { q: 'After a move to new Outlook, a user says that the Teams Meeting add-in is not in the list of add-ins. The Teams Meeting button is there. What should you do?', o: ['Register the add-in again', 'Nothing, because the function is built in', 'Set LoadBehavior to 3 in the registry of the PC', 'Reinstall Teams with the bootstrapper'], a: 1, why: 'Only classic Outlook uses an add-in. The other steps repair that one.' },
    { q: 'An executive wants to use Copilot during a meeting. No transcript may be saved for it. The policy has the default value. What do you configure?', o: ['Leave the policy, and turn off transcription', 'Set the policy to Off, and choose During and after the meeting', 'Assign Teams Premium, and turn off recording', 'Set the policy to On, and choose Only during the meeting'], a: 3, why: 'The default demands a transcript and locks the option. Without transcription, but with the default value, Copilot would have nothing to work with.' },
    { q: 'In one meeting, nobody has Copilot, and nobody can record or transcribe. In other meetings of the same organizer, all of it works. What is the cause?', o: ['The organizer has no Copilot license', 'Loop experiences are switched off for the tenant', 'Allow Copilot is Off in the meeting options', 'WebSocket connections are blocked'], a: 2, why: 'This one option takes away all three. A policy or the network would show in the other meetings too.' },
    { q: 'A user with Teams Premium gets AI notes after meetings, but cannot ask Copilot during them. Colleagues in the same meeting can. What does the user need?', o: ['A Microsoft 365 Copilot license', 'Another meeting policy from an administrator', 'The role of a presenter', 'The Facilitator app'], a: 0, why: 'Teams Premium covers the recap, and Copilot needs its own license. The colleagues show that the meeting itself is set up well.' },
    { q: 'Facilitator is allowed and can be started, but no notes appear. The spoken language is right. Which setting should you check?', o: ['Copilot in the meeting policy', 'The app setup policy of the attendees', 'Live captions in the meeting policy', 'Loop experiences for the tenant'], a: 3, why: 'The notes need Loop. The Copilot policy controls Copilot, which works without Loop.' },
    { q: 'In one office, Copilot in Teams stops in the middle of answers. At home, the same users have no trouble. What is the most likely cause?', o: ['The licenses were assigned too late', 'The proxy blocks WebSocket connections', 'The meeting policy is set to Off', 'The transcripts are saved in the wrong place'], a: 1, why: 'Copilot sends its answers over WebSocket to cloud.microsoft addresses. Licenses and policies follow the user, also at home.' },
    { q: 'A help desk worker without an admin role supports a user whose Calendar app is missing in Teams. What should the worker do?', o: ['Run the diagnostics in the Microsoft 365 admin center', 'Request the client logs in the Teams admin center', 'Ask the user to run the Remote Connectivity Analyzer', 'Search the audit log for the mailbox'], a: 2, why: 'Anyone can run it with their own account, and it has tests for the calendar and Exchange. The other three need admin rights.' },
    { q: 'A recorded meeting has ended, and the organizer cannot find the recording. Which diagnostic fits?', o: ['Missing recording', 'Meeting recording', 'Meeting transcription', 'Files shared in chat'], a: 0, why: 'The test for meeting recording explains why somebody cannot record. Here the recording was made.' },
    { q: 'A diagnostic reports that a user has no license for Teams Phone. What has it changed?', o: ['It has assigned a free license to the user', 'It has opened a support request', 'Nothing, you must assign the license', 'It has turned on the dial pad'], a: 2, why: 'Self-help diagnostics only read and report. They link to the steps, and you carry them out.' },
    { q: 'Which two of these can make Copilot unavailable to everybody in a meeting? (Choose two.)', o: ['End-to-end encryption is on', 'One attendee has no Copilot license', 'One attendee uses Teams on the web', 'Allow Copilot is set to Off', 'The lobby is set to Everyone'], a: [0, 3], why: 'Both belong to the meeting, so they count for all. The license of one attendee matters only for this person.' },
  ],
};
