// Lesson 3.1b: events. Webinars and town halls under their new names, the events policy, registration, capacity, licenses.
// How to choose between a meeting and an event is lesson 3.1a. The bandwidth of a large event is calculated in 1.1a.
import { planner } from './fig-3-1b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const table = (l, rows) => `<div class="scroll"><table class="t${l.length > 3 || l === TWO || l === LIC || /<code/.test(rows) ? ' stk' : ''}">${head(l)}<tbody>${rows.map(r => row(l, ...r)).join('')}</tbody></table></div>`;

const EV = 'Events policy', ME = 'Meeting policy', CU = 'Customization policy', OR = 'Organizer';
const data = {
  start: {
    problem: 'Your managing director wants to speak to 9,000 people, with chat. An old guide says: buy Teams Premium. You buy it, and the form still stops at 3,000. <b>What does the size of an event depend on?</b>',
    idea: 'Every event asks three things in turn. The <b>policy</b> says which kinds exist, the organizer\'s <b>license</b> says how many can take part, and the <b>form</b> offers what is left.',
    points: ['<b>More people means less freedom:</b> first the microphones go, then the chat', '<b>Only Q&amp;A</b> stays at every size'],
    know: ['Choose the kind, license, and pack for an event', 'Decide who may create events, and who may attend', 'Control registration questions and published recordings', 'Explain why an event form is locked, or an event does not start'],
  },
  example: {
    title: 'Open registration to the public', q: 'Hugo plans a course for customers. The registration page asks them to sign in with a Contoso account. This case is made up.',
    rows: [
      ['Customers cannot even register.', ['Is it the lobby?', 'The lobby comes when people join', 'This is weeks earlier'], 'Look at who may <b>attend</b> the event.'],
      ['Hugo cannot choose Public in his form.', 'The form offers only what the policy leaves open. So this is not a mistake of Hugo.', 'Open the events policy he has.'],
      ['Hugo has Global. <b>Who can attend events up to 1k</b> is set to the organization.', ['Set Global to Everyone?', 'Then all 40 shops could plan public events'], 'Make a custom policy with <b>Everyone</b>, and give it to Marketing.'],
    ],
    script: 'New-CsTeamsEventsPolicy -Identity "Customer Courses" -AllowWebinars Enabled -EventAccessType Everyone\nGrant-CsTeamsEventsPolicy -Identity hugo.martin@contoso.com -PolicyName "Customer Courses"',
    end: 'a missing choice in the form points to the policy. Keep Global strict, and open it for the few who need it.',
  },
  askChat: {
    q: 'In a course for 200 people, nobody can write in the chat. In the events policy, attendee chat is allowed. Where do you look next?',
    o: [
      ['In the license of each attendee', false, 'Attendees need no license to chat. Whose settings count for an event?'],
      ['In the meeting policy of the organizer', true, 'An event up to 1,000 uses the ordinary meeting chat, so the meeting policy decides. The chat setting in the events policy is only for large audience events.'],
      ['In the attendee capacity pack', false, 'A pack adds seats above 3,000. Is size the problem with 200 people?'],
      ['In the events policy, once more', false, 'Its chat setting is about the comment stream. Which kind of event has a comment stream?'],
    ],
  },
  askPremium: {
    q: 'An organizer has Microsoft 365 Business Standard and needs a waitlist for a course. An older guide says: add Teams Premium. What is right today?',
    o: [
      ['Add Teams Premium, as the guide says', false, 'It was right until April 2026. Where did Microsoft move these features?'],
      ['Assign an attendee capacity pack', false, 'A pack adds seats and no features.'],
      ['Turn on Waitlist in the events policy', false, 'The policy has no such setting. What else can hide a feature from an organizer?'],
      ['Assign a license from the Enterprise group, such as E3', true, 'Since April 1, 2026, waitlist, approval, and custom emails belong to these licenses. Premium bought after that date does not add them.'],
    ],
  },
  askPack: {
    q: 'On Monday, Liam gets a pack for 20,000. His event for next week was planned earlier and still stops at 3,000. What is missing?',
    o: [
      ['Liam has to edit the capacity of the event', true, 'A pack does not change events that are already planned. The organizer opens the event and raises the number.'],
      ['Each presenter needs a pack too', false, 'One organizer, one pack. Do presenters even count as attendees?'],
      ['The two sizes add up only after 24 hours', false, 'The pack is not added to the 3,000 at all. Who can change the number in the event?'],
      ['The events policy needs a higher limit', false, 'The policy switches kinds of events on and off. Does it hold a number of seats?'],
    ],
  },
  askNet: {
    q: 'During the last large event, the internet line of the head office was full. Four hundred people watched there. What do you do before the next one?',
    o: [
      ['Lower the media bit rate in the meeting policy', false, 'That limits ordinary meetings. Do viewers of a large event receive meeting media, or a stream?'],
      ['Buy a larger attendee pack', false, 'That lets more people in. What would it do to the line?'],
      ['Keep Microsoft eCDN on, and run a silent test', true, 'With eCDN, devices in the building share one stream. The silent test shows beforehand if the network copes, and users notice nothing.'],
      ['Turn off chat for attendees', false, 'Text is tiny. What fills a line when 400 people watch?'],
    ],
  },
  recall: { id: '31b', items: [
    ['What does Optimize for large audience change for attendees?', 'They lose microphone, camera, and lobby. In return, many more people fit, and the video comes as a stream.'],
    ['Which three numbers describe the size of an event without a pack?', ['By what attendees can do:', '1,000 with a microphone', '3,000 with chat, on an Enterprise license', '10,000 who only watch and use Q&A']],
    ['Why can turning an event switch off hurt next week?', 'Events that are already planned cannot be started any more, unless the organizer gets a policy that allows them.'],
    ['Why do you look in the meeting policy when the chat of a small event is off?', 'An event up to 1,000 uses meeting chat, lobby, and attendee audio. Only the large kind has its own chat setting.'],
    ['When is Teams Premium still the answer for an event?', 'For branding, watermarks in events up to 1,000, and recap. Not for size, waitlist, or eCDN, which need an Enterprise license.'],
  ] },
  who: { title: 'Which one decides?', buckets: [EV, ME, CU, OR], items: [
    ['Who may create large audience events', EV, 'It has one switch for each kind.'],
    ['Whether the public can attend', EV, 'Who can attend is set for each kind.'],
    ['Chat in a course for 200 people', ME, 'Small events use the ordinary meeting chat.'],
    ['Copilot in an event', ME, 'Copilot sits in the meeting policy, also for events.'],
    ['Logo and colors around the event', CU, 'Themes work in meetings and events.'],
    ['Attendee chat in a large event', EV, 'The comment stream has its own setting there.'],
    ['Lobby of an event for 300 people', ME, 'The lobby belongs to the meeting policy. Large events have none.'],
    ['How many people can register', OR, 'The organizer sets the capacity in the event.'],
  ] },
  way: { title: 'From sign-up to video', rows: [
    ['1', 'Register', 'People fill in the form. Your policy limits which questions it may have.', 'var(--d1)'],
    ['2', 'Approval or waitlist', 'Only with an Enterprise license of the organizer. Without it, everybody gets a place until the event is full.', 'var(--d2)'],
    ['3', 'Emails', 'A confirmation at once, and a reminder one hour before. Organizers can edit them, if your policy allows it.', 'var(--d3)'],
    ['4', 'Join', 'With a personal link. In an event up to 1,000, the lobby can still hold people.', 'var(--d4)'],
    ['5', 'Watch later', 'The organizer publishes the recording. Your policy says for whom. It disappears after 30 days.', 'var(--d1)'],
  ], end: 'Your three settings in this path: the questions, the emails, and the published recording.' },
  build: {
    title: 'Set the events policy', fields: [
      { k: 'who', t: 'Who can attend events up to 1k', o: [['all', 'Everyone'], ['ex', 'My organization, no guests'], ['in', 'My organization and guests']] },
      { k: 'q', t: 'Registration form questions', o: [['req', 'Required only'], ['std', 'Standard and required'], ['cus', 'Custom, standard, and required']] },
      { k: 'pub', t: 'Recordings that may be published', o: [['none', 'Not allowed'], ['inv', 'Invite only'], ['org', 'Your organization'], ['pub', 'Public']] },
    ],
    tasks: [
      { id: '31b-cust', t: 'Customers', q: 'Marketing runs courses for customers and puts the videos on the web. The form may ask for company and job title, but <b>no questions that staff invent</b>.', start: { who: 'ex', q: 'cus', pub: 'org' }, want: { who: 'all', q: 'std', pub: 'pub' }, why: { who: 'Customers have no account in your organization.', q: 'Company and job title are standard questions. Which value allows them, and nothing that staff make up?', pub: 'The videos should be on the web, for anybody.' }, note: 'In PowerShell, the middle value is <code>DefaultAndPredefinedOnly</code>.' },
      { id: '31b-staff', t: 'Employees', q: 'Internal courses for employees only, <b>not for guests</b>. Colleagues may watch the videos later. The form asks for the name, nothing else.', want: { who: 'ex', q: 'req', pub: 'org' }, why: { who: 'Guests from other companies must not attend.', q: 'First name and last name are required anyway. Is anything more allowed?', pub: 'Colleagues should be able to watch, but not the public.' }, note: 'Guests cannot watch recordings of organization-only events either.' },
      { id: '31b-secret', t: 'Works council', q: 'Meetings for employees and guests who are elected representatives. <b>No recording may be published anywhere.</b> Organizers write their own questions.', want: { who: 'in', q: 'cus', pub: 'none' }, why: { who: 'Some of these representatives have guest accounts.', q: 'Their own questions are custom questions.', pub: 'Invite only still publishes for the people who were invited.' }, note: 'Publishing and recording are two settings. The event can still be recorded.' },
    ],
    end: 'In the Teams admin center: <b>Meetings &gt; Events policies</b>. Assign the policy like any other.',
  },
  prep: { title: 'Prepare a large event', steps: ['Allow large audience events in the events policy', 'Give the organizer the license, and a pack if needed', 'Leave Microsoft eCDN on, and run a silent test', 'The organizer creates the event in the Events app', 'The organizer turns on Optimize for large audience', 'Presenters rehearse in the green room'] },
  shell: {
    title: 'Try it: events policies with PowerShell', tasks: [
      { id: '31b-look', t: 'Look', q: 'Two events policies exist. Show for both the <b>name</b> and <b>who can attend</b>: small events and large ones.', setup: 'New-CsTeamsEventsPolicy -Identity "Staff Only" -EventAccessType EveryoneInCompanyExcludingGuests', s: 'Get-CsTeamsEventsPolicy -Identity Global', a: 'Get-CsTeamsEventsPolicy | Select-Object Identity, EventAccessType, TownhallEventAttendeeAccess', need: ['Identity', 'EventAccessType', 'TownhallEventAttendeeAccess'], hint: 'Leave out <code>-Identity</code> to get all policies. The properties are <code>EventAccessType</code> and <code>TownhallEventAttendeeAccess</code>.', note: 'Staff Only closed the small events and forgot the large ones. They are still open to the public.' },
      { id: '31b-close', t: 'Company only', q: 'Close it for everybody: in Global, small events are for the <b>company without guests</b>, large ones for the <b>company and guests</b>.', s: 'Set-CsTeamsEventsPolicy -Identity Global ', a: 'Set-CsTeamsEventsPolicy -Identity Global -EventAccessType EveryoneInCompanyExcludingGuests -TownhallEventAttendeeAccess EveryoneInOrganizationAndGuests', hint: 'Small: <code>EveryoneInCompanyExcludingGuests</code>. Large: <code>EveryoneInOrganizationAndGuests</code>. One says Company, the other Organization.', note: 'The values have different names for the two kinds. The exam likes to mix them.' },
      { id: '31b-new', t: 'An exception', q: 'Make a policy named <b>Public Events</b>. Everyone may attend small and large events, and the form allows <b>standard and required</b> questions only.', setup: 'Set-CsTeamsEventsPolicy -Identity Global -EventAccessType EveryoneInCompanyExcludingGuests -TownhallEventAttendeeAccess EveryoneInOrganizationAndGuests', s: 'New-CsTeamsEventsPolicy -Identity "Public Events" -EventAccessType Everyone ', a: 'New-CsTeamsEventsPolicy -Identity "Public Events" -EventAccessType Everyone -TownhallEventAttendeeAccess Everyone -AllowedQuestionTypesInRegistrationForm DefaultAndPredefinedOnly', hint: 'The questions are <code>-AllowedQuestionTypesInRegistrationForm DefaultAndPredefinedOnly</code>.', note: 'A new policy does nothing until somebody has it.' },
      { id: '31b-give', t: 'To Marketing', q: 'Give <b>Public Events</b> to the group Marketing, with rank 1. Its address is <code>marketing@contoso.com</code>.', setup: 'New-CsTeamsEventsPolicy -Identity "Public Events" -EventAccessType Everyone -TownhallEventAttendeeAccess Everyone', s: 'Grant-CsTeamsEventsPolicy ', a: 'Grant-CsTeamsEventsPolicy -Group marketing@contoso.com -PolicyName "Public Events" -Rank 1', hint: 'Use <code>-Group</code>, <code>-PolicyName</code>, and <code>-Rank</code>.', note: 'New people in Marketing get it by joining the group.' },
      { id: '31b-chat', t: 'Quiet stage', q: 'No large event may have attendee chat. Q&amp;A is enough. <b>Change Global.</b>', s: 'Set-CsTeamsEventsPolicy -Identity Global ', a: 'Set-CsTeamsEventsPolicy -Identity Global -TownhallChatExperience None', hint: 'PowerShell still uses the old word: <code>-TownhallChatExperience</code>. It takes Optimized or None.', note: 'Small events keep their chat. That one follows the meeting policy.' },
    ],
  },
};
const WORD = ['Old word', 'Today', 'In PowerShell'], TWO = ['', 'Up to 1,000', 'Large event'], ROLE = ['', 'Organizer', 'Co-organizer', 'Presenter', 'Attendee'], FORM = ['Policy allows', 'Large audience switch'];
const POL = ['Setting', 'Default', 'In PowerShell'], QUE = ['Value', 'Organizer may ask for', 'In PowerShell'], LIC = ['', 'Any Teams license', 'Teams Enterprise license'], SIZE = ['Attendees', 'Microphone', 'Chat, reactions', 'Q&amp;A', 'Organizer needs'];
const PUB = ['Value', 'Recordings of', 'In PowerShell'], CDN = ['', 'No eCDN', 'Microsoft eCDN', 'Partner'], OLD = ['', 'Live event', 'Town hall'];

export default {
  id: '3-1b', minutes: 55, widgets: { planner },
  summary: 'Plan webinars and town halls, which are now called events: the policy, the registration, the license, and the network. You can also repair an event form that is locked.',
  sections: [
    { id: 'kinds', title: 'Events, webinars, and town halls', covers: [1, 2], html: `
<p class="lede">Webinar and town hall used to be two products. Now there is one <b>event</b>, with a switch in the form: <b>Optimize for large audience</b>.</p>
${table(WORD, [
    ['<b>Webinar</b>', 'Event up to 1k attendees (switch off)', '<code>AllowWebinars</code>, and names with <code>ForWebinar</code>'],
    ['<b>Town hall</b>', 'Event optimized for a large audience (switch on)', '<code>AllowTownhalls</code>, and names with <code>ForTownhall</code>'],
    ['<b>Live event</b>', 'Retired on June 30, 2026', '<code>TeamsMeetingBroadcastPolicy</code>'],
  ])}
<p>A small event is a real call between all. A large one is a stream with a short delay, which viewers can pause and rewind.</p>
${table(TWO, [
    ['<b>Attendees speak</b>', 'Yes, if the organizer allows it', 'No, never'],
    ['<b>Chat</b>', 'Meeting chat', 'Comment stream, during the event only'],
    ['<b>Q&amp;A</b>', 'Yes', 'Yes'],
    ['<b>Lobby</b>', 'Yes', 'No'],
    ['<b>Whiteboard, PowerPoint Live, breakout rooms</b>', 'Yes', 'No'],
    ['<b>Watermark (Teams Premium)</b>', 'Yes', 'No'],
    ['<b>End-to-end encryption</b>', 'No', 'No'],
    ['<b>Shared stream with an eCDN</b>', 'No', 'Yes'],
  ])}
<h3>Who can do what in a large event</h3>
${table(ROLE, [
    ['<b>How many</b>', '1', 'Up to 10', 'Up to 100', 'Depends on the license'],
    ['<b>Camera and microphone</b>', 'Yes', 'Yes', 'Yes', 'No'],
    ['<b>Private event group chat</b>', 'Yes', 'Yes', 'Yes', 'No'],
    ['<b>Green room before the start</b>', 'Yes', 'Yes', 'Yes', 'No'],
    ['<b>Copilot, intelligent recap</b>', 'Yes', 'Yes', 'Yes', 'No'],
    ['<b>Edit event emails, export Q&amp;A</b>', 'Yes', 'Yes', 'No', 'No'],
  ])}
<div class="callout note"><b>Presenters from outside</b> They get a join link of their own and skip the lobby. Your policy or the organizer can make them prove their identity with a code by email.</div>
<details class="deep"><summary>Limits and small print</summary><div><ul class="dense">
<li><b>Length:</b> 30 hours. A recording stops at 4 hours or 1.5 GB and starts again by itself.</li>
<li><b>Recording</b> starts automatically. The organizer can turn that off.</li>
<li><b>China:</b> tenants there cannot create large audience events.</li>
<li><b>Teams Rooms:</b> only rooms on Windows with a Pro license are officially supported at events.</li>
<li><b>The Events app</b> was called the Meet app before.</li></ul></div></details>` },
    { id: 'policy', title: 'The events policy', covers: [0], html: `
<p class="lede">Events have a policy of their own, next to the meeting policy. It answers two questions: who may <b>create</b> events, and who may <b>attend</b> them.</p>
${table(POL, [
    ['<b>Events up to 1k attendees</b>', 'On', '<code>AllowWebinars</code>'],
    ['<b>Events optimized for a large audience</b>', 'On', '<code>AllowTownhalls</code>'],
    ['<b>Who can attend</b>, small', 'Everyone', '<code>EventAccessType</code>'],
    ['<b>Who can attend</b>, large', 'Everyone', '<code>TownhallEventAttendeeAccess</code>'],
    ['Attendee chat, large', 'Optimized', '<code>TownhallChatExperience</code>'],
    ['Customize event emails', 'On', '<code>AllowEmailEditing</code>'],
    ['Use Microsoft eCDN, large', 'On', '<code>UseMicrosoftECDN</code>'],
    ['Attendance report', 'On, organizers can turn it off', '<code>AllowEngagementReport</code>'],
  ])}
<div data-w="worked" data-d="example"></div>
<h3>What the two switches do to the form</h3>
${table(FORM, [
    ['<b>Both kinds</b>', 'Up to 1,000: the organizer chooses. Above: fixed to on'],
    ['<b>Only large</b>', 'Always on. So no attendee can ever speak'],
    ['<b>Only up to 1k</b>', 'Always off. So 1,000 people at most'],
  ])}
<div class="callout trap"><b>Off works backwards too</b> If you turn a kind off, events that are already planned cannot be started. Look for planned events first.</div>
<h3>One event, several policies</h3>
<p>A small event is built like a meeting, so it borrows from the meeting policy. A large one has more settings of its own.</p>
<div data-w="sorter" data-d="who"></div>
<div data-w="ask" data-d="askChat"></div>
<details class="deep"><summary>Who can attend: the exact values</summary><div><ul class="dense">
<li><b>Small:</b> <code>Everyone</code>, <code>EveryoneInCompanyExcludingGuests</code>, and with guests <code>EveryoneInCompany</code>.</li>
<li><b>Large:</b> <code>Everyone</code>, <code>EveryoneInOrganizationAndGuests</code>, and without guests <code>EveryoneInOrganization</code>.</li>
<li>The page of the command lists only two values for each kind. The guide for events lists three, like the admin center.</li>
<li>Public events let people in with a typed name. Organization events ask for a sign-in.</li></ul></div></details>
<details class="deep"><summary>The remaining settings</summary><div><ul class="dense">
<li><b>Recording and transcription:</b> on, separately for each kind. The names start with <code>RecordingFor</code> and <code>TranscriptionFor</code>.</li>
<li><b>Highest resolution, large:</b> managed by Microsoft. That is 720p, unless Microsoft has checked your network for 1080p.</li>
<li><b>High bit rate, large:</b> off. <b>Apps such as Polls for attendees, large:</b> on.</li>
<li><b>Immersive events:</b> on.</li>
<li><b>Verify external presenters:</b> not required, but the organizer may ask for it.</li>
<li><b>Registration:</b> on. In PowerShell, the setting has no effect yet.</li>
<li><b>Report:</b> can also be forced on or off, with <code>ForceEnabled</code> and <code>ForceDisabled</code>.</li>
<li><b>The commands</b> are still marked as preview. The policy itself is in full use.</li></ul></div></details>` },
    { id: 'webinar', title: 'Webinars: registration and recordings', covers: [1], html: `
<p class="lede">What makes a webinar special is the page where people sign up. It collects personal data, so this is where an administrator should look closely.</p>
<div data-w="steps" data-d="way"></div>
${table(QUE, [
    ['<b>Required only</b>', 'First name, last name, consent to Microsoft\'s terms', '<code>DefaultOnly</code>'],
    ['<b>Standard and required</b>', 'Also address, country, industry, job title, organization, legal terms', '<code>DefaultAndPredefinedOnly</code>'],
    ['<b>Custom, standard, and required</b>, the default', 'Also the organizer\'s own questions', '<code>AllQuestions</code>'],
  ])}
<h3>Who may see the recording later</h3>
${table(PUB, [
    ['<b>Not allowed</b>', 'No event', '<code>None</code>'],
    ['<b>Invite only</b>', 'Events for invited people', '<code>InviteOnly</code>'],
    ['<b>Your organization</b>', 'Also events for the organization', '<code>EveryoneInCompanyIncludingGuests</code>'],
    ['<b>Public</b>, the default', 'All events', '<code>Everyone</code>'],
  ])}
<ul><li><b>30 days:</b> then a published recording expires. The organizer can extend it to 60.</li>
<li><b>Guests</b> cannot watch recordings of organization-only events.</li></ul>
<div data-w="form" data-d="build"></div>
<h3>What the organizer's license adds</h3>
${table(LIC, [
    ['<b>Which ones</b>', 'Business Basic, Standard, Premium. F1, F3. Teams Essentials. A1, student plans', 'Office 365 E1, E3, E5. Microsoft 365 E3, E5, E7. A3, A5 for faculty'],
    ['<b>Registration</b>', 'Basic form', 'Also <b>waitlist, manual approval</b>, start and end of registration'],
    ['<b>Emails</b>', 'Standard texts', 'Own texts, other reminder times'],
    ['<b>During the event</b>', 'Chat, Q&amp;A, hidden attendee names', 'Manage what attendees see, video from a studio encoder (RTMP-In)'],
    ['<b>Afterwards</b>', 'Attendance report', 'Also an engagement report'],
  ])}
<div data-w="ask" data-d="askPremium"></div>
<div class="callout note"><b>April 1, 2026</b> On this day, the event features moved from Teams Premium to Teams Enterprise. Premium bought earlier keeps them until it expires.</div>
<details class="deep"><summary>Emails and the service plan</summary><div><ul class="dense">
<li><b>Nine templates</b> can be edited: confirmation, waiting for approval, waitlist, refusal, cancellations, new time, reminder, and recording ready.</li>
<li><b>Own HTML templates</b> need a verified sending domain in the Microsoft 365 admin center since February 1, 2026.</li>
<li><b>Service plan:</b> the extra features need <b>Microsoft Teams Events</b> to be on in the user's license.</li>
<li><b>Meeting registration</b> in the meeting policy is a leftover. Use an event.</li></ul></div></details>` },
    { id: 'townhall', title: 'Town halls: seats and network', covers: [2], html: `
<p class="lede">For a large event, one table answers most questions. Read it from the top, and watch what attendees lose with each step.</p>
${table(SIZE, [
    ['<b>1 to 1,000</b>', 'Yes, if large audience is off', 'Yes', 'Yes', 'Any Teams license'],
    ['<b>1,001 to 3,000</b>', 'No', 'Yes', 'Yes', 'Teams Enterprise'],
    ['<b>Up to 10,000, only watching</b>', 'No', 'No', 'Yes', 'Any Teams license'],
    ['<b>3,001 to 20,000</b>', 'No', 'Yes', 'Yes', 'Teams Enterprise and a pack'],
    ['<b>20,001 to 100,000</b>', 'No', 'No', 'Yes', 'Teams Enterprise and a larger pack'],
  ])}
<p>The last helper is the <b>attendee capacity pack</b>. It is a license for the organizer that adds seats, and nothing else.</p>
<ul><li><b>Sizes:</b> 5,000, 10,000, 20,000, 35,000, 50,000, 75,000, and 100,000.</li>
<li><b>One pack for each organizer.</b> It is not added to the 3,000. It counts attendees at the same time, not presenters.</li>
<li><b>Assigned by a Global Administrator.</b> A Teams Administrator can only look at the page.</li>
<li><b>Where:</b> <b>Add-on Licenses &gt; Teams Events &gt; Licenses</b> in the Teams admin center.</li></ul>
<div data-w="ask" data-d="askPack"></div>
<h3>The network of a large event</h3>
<p>Each viewer pulls about 2 Mbps from the internet. Lesson 1.1a did the sum. An <b>eCDN</b> lets the devices in a building share one stream.</p>
${table(CDN, [
    ['<b>Stream</b>', 'One for each viewer', 'Shared in the building, up to 98% less', 'Depends on the product'],
    ['<b>Extra software</b>', 'None', 'None', 'Depends on the product'],
    ['<b>License</b>', 'None', 'In Teams Enterprise', 'From Hive, Kollective, or Ramp'],
    ['<b>You set</b>', '', 'Nothing, it is on', 'Microsoft eCDN off, then the partner'],
  ])}
<div data-w="ask" data-d="askNet"></div>
<div data-w="order" data-d="prep"></div>
<details class="deep"><summary>Attendee chat in a large event</summary><div><ul class="dense">
<li>A comment stream: 200 characters for each message, no replies, no mentions.</li>
<li>People see the last 200 messages, with a delay of 15 to 30 seconds.</li>
<li>It is kept for 30 days in the mailbox of the organizer.</li>
<li>Not available in the US government clouds. Your choices in the policy: Optimized or None.</li></ul></div></details>
<details class="deep"><summary>More rules for packs and very large events</summary><div><ul class="dense">
<li><b>50 events</b> at the same time in an organization.</li>
<li><b>Watching or taking part</b> is chosen when the event is made. To change it, make a new event.</li>
<li><b>Removing a pack</b> affects events that are already planned. The organizer gets a warning.</li>
<li><b>Short delay mode</b> (ultra-low latency) works up to 20,000 people. Neither you nor the organizer controls it.</li>
<li><b>Above 20,000,</b> Microsoft offers help with Teams Events Services.</li></ul></div></details>
<details class="deep"><summary>A partner instead of Microsoft eCDN</summary><div>
<div data-w="pscode" data-d="partner"></div>
<ul class="dense"><li>In the admin center, the partner is still set under <b>Meetings &gt; Live events settings</b>, although live events are gone.</li></ul></div></details>
<details class="deep"><summary>For readers of older books: live event and town hall</summary><div>
${table(OLD, [['<b>Attendees</b>', '10,000', '3,000 taking part, 10,000 watching, 100,000 with a pack'], ['<b>Length</b>', '4 hours', '30 hours'], ['<b>At the same time</b>', '15', '50'], ['<b>Policy</b>', '<code>TeamsMeetingBroadcastPolicy</code>', '<code>TeamsEventsPolicy</code>']])}
<ul class="dense"><li>Live events that were already planned still run until February 28, 2027.</li>
<li><b>Teams Premium</b> is the old answer for eCDN, 1080p, town hall chat, and more than 10,000 people. Today: Teams Enterprise, plus a pack for size.</li></ul></div></details>` },
    { id: 'plan', title: 'Plan it yourself', covers: [0, 1, 2], html: `
<p class="lede">Six requests from the company. Ask in the same order each time: how many, what may they do, who pays, and does the policy allow it?</p>
<div data-w="planner"></div>` },
    { id: 'shell', title: 'Do it with PowerShell', covers: [0], html: `
<p class="lede">Contoso wants a common pattern: events are for the company, and only Marketing may invite the public. Build it step by step.</p>
<div data-w="pwsh" data-d="shell"></div>
<div class="callout note"><b>Who may do this</b> Teams Administrator for the policy and eCDN. Global Administrator for capacity packs. Organizers need no admin role.</div>` },
  ],
  data: { ...data, partner: 'Set-CsTeamsEventsPolicy -Identity "Partner eCDN" -UseMicrosoftECDN $false\n\n# the partner gives you the last two values\nSet-CsTeamsMeetingBroadcastConfiguration -AllowSdnProviderForBroadcastMeeting $True -SdnProviderName hive -SdnLicenseId <number> -SdnApiTemplateUrl "<address>"' },
  traps: [
    'The license of the organizer counts, not those of the attendees.',
    'Waitlist, approval, and eCDN need Teams Enterprise. New Teams Premium licenses do not add them.',
    '10,000 without a pack means watching only. Taking part stops at 3,000.',
    'A capacity pack adds seats, not features, and does not change events that are already planned.',
    'Turning a kind of event off also stops the events that are already planned.',
    'Chat in an event up to 1,000 follows the meeting policy, not the events policy.',
    'Large audience events have no lobby and no attendee microphone.',
    'The access values differ: Company for small events, Organization for large ones.',
  ],
  cards: [
    ['What is a webinar called today?', 'An event up to 1,000 attendees, with Optimize for large audience off.'],
    ['What is a town hall called today?', 'An event optimized for a large audience.'],
    ['When did live events retire?', 'June 30, 2026. Planned ones run until February 28, 2027.'],
    ['Which policy says who may create events?', 'The events policy (CsTeamsEventsPolicy).'],
    ['PowerShell switches for the two kinds of events?', 'AllowWebinars and AllowTownhalls'],
    ['Small events for employees only, no guests: which value?', 'EventAccessType EveryoneInCompanyExcludingGuests'],
    ['Large events for the company and guests: which value?', 'TownhallEventAttendeeAccess EveryoneInOrganizationAndGuests'],
    ['Default for who can attend events?', 'Everyone, for both kinds.'],
    ['Up to 1k is off, large is on. What does the form do?', 'Optimize for large audience is fixed to on.'],
    ['How many co-organizers and presenters can an event have?', '10 co-organizers and 100 presenters.'],
    ['How many attendees can take part without a pack?', '1,000 on any Teams license, 3,000 on Teams Enterprise.'],
    ['How many can only watch, on any Teams license?', '10,000, with Q&A.'],
    ['Up to what size does attendee chat work?', '20,000, with a pack above 3,000.'],
    ['Up to what size does Q&A work?', '100,000'],
    ['Who assigns attendee capacity packs?', 'A Global Administrator, to the organizer.'],
    ['Which license adds waitlist and manual approval?', 'A Teams Enterprise license, such as E3.'],
    ['Which value stops custom questions on forms?', 'DefaultAndPredefinedOnly'],
    ['When does a published event recording expire?', 'After 30 days. The organizer can extend it to 60.'],
    ['When does the reminder email go out?', 'One hour before the event.'],
    ['What does Microsoft eCDN do?', 'Devices in one building share one video stream. It is on by default.'],
    ['What is a silent test?', 'It simulates a large event on your network. Users see nothing.'],
    ['Which policy controls Copilot in an event?', 'The meeting policy of the organizer.'],
    ['Who can use Copilot in a large event?', 'Organizers, co-organizers, and presenters.'],
    ['What does an external presenter get?', 'A join link of their own. They can be asked to verify with a code by email.'],
  ],
  quiz: [
    { q: 'A company on Microsoft 365 E3 holds a talk for 2,500 employees. They should chat and send reactions. Nobody except the speakers should talk. What does the organizer need?', o: ['Teams Premium and a 5,000 pack', 'A 5,000 attendee capacity pack', 'Teams Premium for all attendees', 'Nothing beyond the E3 license'], a: 3, why: 'E3 allows up to 3,000 attendees who take part in a large audience event. A pack is only needed above that number.' },
    { q: 'The managing director speaks to 9,000 employees and wants chat and reactions from them. The organizer has Microsoft 365 E5. What should you do?', o: ['Assign an attendee capacity pack for 10,000', 'Turn on view-only mode in the meeting policy', 'Assign a Teams Premium license as well', 'Raise the limit in the events policy'], a: 0, why: 'Above 3,000, attendees can only take part with a pack. View-only would bring them in without chat. The policy holds no limit.' },
    { q: 'A trainer with Microsoft 365 Business Premium cannot find the waitlist for a webinar. What does the trainer need?', o: ['A Teams Premium license', 'A capacity pack for 5,000', 'A Teams Enterprise license', 'An events policy with waitlist'], a: 2, why: 'Waitlist and approval belong to licenses such as E3 since April 2026. New Teams Premium licenses do not include them, and the policy has no such setting.' },
    { q: 'Only Marketing may hold public webinars. All other employees may hold webinars for employees. What should you do?', o: ['Turn off anonymous join in the meeting settings', 'Limit Global, and give Marketing a policy with Everyone', 'Turn events off in Global, and buy Teams Premium for Marketing', 'Lock the lobby in a template for Marketing'], a: 1, why: 'The events policy says who can attend, and a custom policy makes the exception. Turning off anonymous join would hit all ordinary meetings too.' },
    { q: 'On Friday, an administrator turns off large audience events in the Global policy. On Monday, the organizer of a town hall planned in October cannot start it. What should you do?', o: ['Allow large audience events for the organizer', 'Assign the organizer a capacity pack again', 'Ask the organizer to add a co-organizer', 'Wait 24 hours until the policy has rolled out'], a: 0, why: 'Turning the kind off also stops planned events. A policy that allows it brings the event back. Neither a pack nor time helps.' },
    { q: 'An organizer plans a course for 300 people. Optimize for large audience is on and cannot be turned off. What is the cause?', o: ['The organizer has no Teams Premium license', 'The capacity is above the limit of the license', 'The organizer has a capacity pack assigned', 'The events policy has small events off'], a: 3, why: 'If only the large kind is allowed, the form is fixed to on. The size is not the reason, because 300 is below 1,000.' },
    { q: 'The data protection officer does not allow organizers to write their own questions on registration forms. Job title and organization must stay possible. Which value do you set?', o: ['AllQuestions', 'DefaultOnly', 'DefaultAndPredefinedOnly', 'EveryoneInOrganization'], a: 2, why: 'It allows required and standard questions, but no custom ones. DefaultOnly would also remove job title and organization.' },
    { q: 'During the last town hall, the internet line of an office with 500 viewers was full. The company has Microsoft 365 E5. What should you do before the next one?', o: ['Lower the media bit rate in the meeting policy', 'Keep Microsoft eCDN on, and run a silent test', 'Assign a capacity pack for each of the offices', 'Set attendee chat to None in the events policy'], a: 1, why: 'With eCDN, devices in the office share one stream, and the test shows it beforehand. The media bit rate is for ordinary meetings.' },
    { q: 'Attendees of a webinar with 250 people cannot use the chat. The events policy allows attendee chat. Where do you look?', o: ['In the meeting policy of the organizer', 'In the messaging policy of the attendees', 'In the license of the organizer', 'In the eCDN settings of the events policy'], a: 0, why: 'Events up to 1,000 use the meeting chat, so the meeting policy counts. The chat setting of the events policy is for large audience events.' },
    { q: 'An organizer received a capacity pack for 20,000 this morning. The town hall planned for Thursday still accepts only 3,000 people. What should you tell the organizer?', o: ['To ask for a second pack', 'To cancel the event', 'To add more presenters', 'To edit the event capacity'], a: 3, why: 'A pack does not change planned events by itself. Editing is enough, so nobody has to cancel. Each organizer has one pack.' },
    { q: 'Recordings of internal webinars may be published for colleagues, but never for the public. Which value do you choose for recordings that may be published?', o: ['Invite only', 'Not allowed', 'Your organization', 'Public'], a: 2, why: 'Your organization allows events for the organization and for invited people. Invite only would leave out the events that are open to all colleagues.' },
    { q: 'A Teams Administrator wants to assign an attendee capacity pack, but the page can only be read. Why?', o: ['The pack must first be added to an events policy', 'Assigning it needs a Global Administrator', 'The organizer has no Teams Premium license', 'The event has not been created yet'], a: 1, why: 'Teams Administrators see the page but cannot assign packs. The policy and the event have nothing to do with it.' },
    { q: 'Read the policy of an organizer. What can the organizer create?', x: 'Identity                    : Tag:Shops\nAllowWebinars               : Enabled\nEventAccessType             : Everyone\nAllowTownhalls              : Disabled\nTownhallEventAttendeeAccess : Everyone', o: ['Public events with up to 1,000 people', 'Internal events with up to 1,000 people', 'Public events with up to 10,000 people', 'Only events without any registration'], a: 0, why: 'Webinars are the small events, and Everyone includes the public. Town halls are off, so nothing above 1,000 is possible.' },
    { q: 'Outside speakers at a town hall must prove who they are before they join. What should you use?', o: ['The lobby for all attendees', 'A sensitivity label on the event', 'Join verification for presenters', 'Manual approval of all the registrations'], a: 2, why: 'It sends external presenters a code by email. A large audience event has no lobby, and approval is about attendees.' },
    { q: 'An old plan says: use a Teams live event for 8,000 employees who only watch and ask questions. The organizer has Microsoft 365 F3. What do you recommend today?', o: ['A live event with a new broadcast policy', 'A meeting with a lobby for 8,000 people', 'An event up to 1,000 with a waitlist', 'A large audience event that is view-only'], a: 3, why: 'Live events are retired. Any Teams license can show a view-only event to 10,000 people, with Q&A.' },
    { q: 'Which two are possible for attendees of a large audience event with 2,000 people, if the organizer has E3? (Choose two.)', o: ['Send reactions', 'Turn on the camera', 'Wait in the lobby', 'Ask in Q&A', 'Join a breakout room'], a: [0, 3], why: 'Up to 3,000 attendees can chat, react, and use Q&A with E3. Cameras, lobby, and breakout rooms do not exist in this kind of event.' },
  ],
};
