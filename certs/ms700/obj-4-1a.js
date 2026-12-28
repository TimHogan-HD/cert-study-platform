// Lesson 4.1a: call quality for one person and for the company, alert rules, and the Network connectivity page.
// People and values are made up, the limits are Microsoft's.
import { callcase } from './fig-4-1a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const TOOL = ['', 'User page, in progress', 'User page, completed', 'Call Quality Dashboard'], VAL = ['Value', 'Good', 'What people notice'], LOSS = ['Packet loss', 'Used for', 'Where'], CQ = ['Audio stream', 'Poor when'], TGT = ['Measure', 'Goal, overall', 'Goal, inside your network', 'If it is high'], CR = ['Role', 'Sees names?', 'Creates reports?', 'Uploads buildings, activates?'], UR = ['', 'Support Specialist', 'Support Engineer'], AL = ['Rule', 'Fires when', 'Good to know'], FD = ['Field', 'What you decide'], LIKE = ['You want to know when', 'Use'], NC = ['', 'Network connectivity page', 'Call Quality Dashboard'], LOC = ['Way', 'Needs', 'Shows', 'Results after'], SC = ['Score', 'Meaning'];

const data = {
  start: {
    problem: 'Mona says that her calls sound terrible. Is it her headset, her office, or the whole company? You could look at hundreds of numbers. <b>Where do you look first, and which numbers count?</b>',
    idea: 'First find out how many people are affected. One person has a page of their own. A pattern shows only when you group many calls and compare the groups.',
    points: ['<b>One person, now or yesterday:</b> the user\'s page', '<b>A building, a month, a trend:</b> the Call Quality Dashboard', '<b>Tell me by yourself:</b> an alert rule'],
    know: ['Choose between the user page and the Call Quality Dashboard', 'Read the values against the limits and name the cause', 'Give help desk staff the right role', 'Set up an alert rule for important meetings', 'Read the network score of an office'],
  },
  example: {
    title: 'Which part of the head office?', q: 'The dashboard shows 7% poor audio streams for the head office this month. The goal is 3%. This case is made up.',
    rows: [
      ['Only the head office is high. All other buildings are under 2%.', ['A problem at Microsoft?', 'Then every building would show it', 'So the cause is in this building'], 'Stay in this building, and group by subnet.'],
      ['One subnet has 19%, the others under 2%.', 'That subnet belongs to the third floor. The internet line is shared by all floors, so it is not the line.', 'Group this subnet by type of connection.'],
      ['Wi-Fi 24%, cable 1%.', ['Is it the PCs?', 'The same PCs are fine on a cable', 'So the Wi-Fi of one floor is left'], 'Send the network team to the access points of the third floor.'],
    ],
    end: 'group by building, then subnet, then connection or client. At each step, follow the group that differs from the others.',
  },
  askTool: {
    q: 'You improved the network in the support center last month. Your manager wants proof that calls are better now. Why is it not enough to open the pages of ten agents?',
    o: [
      ['A user page shows only calls that are running', false, 'It also lists finished calls, for 30 days. What does proof for a whole building need?'],
      ['Ten people and a few calls are not a trend', true, 'You need the share of poor streams for the whole building, before and after. The dashboard filters by building and shows it day by day.'],
      ['Agents must first agree to the lookup', false, 'An administrator with the right role can open the page. The trouble is what ten pages can prove.'],
      ['A user page has no values for the network', false, 'It shows jitter, loss, and delay. But for how many people?'],
    ],
  },
  askPoor: {
    q: 'The dashboard calls a stream poor. You ask the person, and they say the call was fine. Is one of them wrong?',
    o: [
      ['Yes, the person was not listening', false, 'Many people would tell you the same. What does the label really describe?'],
      ['Yes, the dashboard mixed up two calls', false, 'It counts correctly. But what exactly does it count?'],
      ['No, the label follows only after 28 days', false, '28 days is how long names are kept. Think about what Teams does with small gaps.'],
      ['No, poor describes the network, not the ear', true, 'One value over a limit is enough for the label. Teams hides many gaps, so nobody may notice. Look at shares over many streams.'],
    ],
  },
  askInside: {
    q: 'You open the dashboard for the first time. Every call is listed as <b>Outside</b>, although most people work in the office. Why?',
    o: [
      ['Teams does not know which subnets are yours', true, 'A client is Inside only if its subnet is in your building file, with InsideCorp set to 1. Without a file, everybody is outside.'],
      ['All of the calls go through Microsoft', false, 'The word is about where the client is, not where the call runs. How could Teams know that?'],
      ['The office uses Wi-Fi and not cables', false, 'Wi-Fi and cable are another property. What must somebody tell Teams first?'],
      ['The data needs 12 months to be complete', false, '12 months is how long data is kept. The label is there from the first call.'],
    ],
  },
  askAlert: {
    q: 'An alert rule for audio quality watches "all important people". At the board meeting, Mona\'s sound breaks up, and no alert comes. The rule is on. What do you check first?',
    o: [
      ['If the meeting was recorded', false, 'A recording has nothing to do with the values. What must be true for the person who is watched?'],
      ['If the building file is uploaded', false, 'That is for the dashboard. The rule watches people in running meetings.'],
      ['If Mona is in the scope and has Teams Premium', true, 'The rule covers only the people you choose, and each needs Teams Premium or Teams Rooms Pro. Everybody else is not watched.'],
      ['If the dashboard shows the call as poor', false, 'The dashboard comes later and sends no alerts. Who does this rule watch at all?'],
    ],
  },
  recall: { id: '41a', items: [
    ['How do you decide between the user page and the dashboard?', 'One person and one meeting: the user page. A building, a version, or a trend: the dashboard, because it groups all calls.'],
    ['A person says yesterday\'s call was bad. How do you find the cause?', ['Open the user, Meetings &amp; calls, Completed.', 'Compare the values with the targets', 'Compare the person with the others', 'Decide: network, PC, device, or the other side']],
    ['Why does the dashboard need a building file?', 'It sees only subnets. The file tells it which building a subnet belongs to, and that it is inside your network.'],
    ['What must be in place before an audio alert can fire?', 'The person is in the scope and has Teams Premium or Teams Rooms Pro. The rule has limits and an action, and its status is on.'],
    ['An office has a good network score, but bad calls. How can that be?', 'The score describes the path from the office to Microsoft 365. Weak Wi-Fi or a busy PC can still spoil a call.'],
  ] },
  rules: {
    title: 'Notifications & alerts: set up a rule', fields: [
      { k: 'rule', t: 'Rule', o: [['audio', 'Audio quality for in-progress meetings'], ['video', 'Video quality for in-progress meetings'], ['app', 'App submissions'], ['ver', 'Teams client update rollout']] },
      { k: 'lic', t: 'License for the people you watch', when: { rule: ['audio', 'video'] }, o: [['none', 'Nothing extra'], ['prem', 'Teams Premium'], ['room', 'Teams Rooms Pro']] },
      { k: 'who', t: 'Scope', when: { rule: ['audio', 'video'] }, o: [['all', 'Everybody'], ['board', 'The board members'], ['rooms', 'The room accounts']] },
      { k: 'act', t: 'Action', o: [['chan', 'Post to a channel'], ['hook', 'Webhook']] },
      { k: 'on', t: 'Status', o: [['off', 'Off'], ['on', 'On']] },
    ],
    tasks: [
      { id: '41a-board', t: 'Board', q: 'The board meets every month. When a member\'s <b>sound</b> breaks up, the support team wants a message <b>in its Teams channel</b>, during the meeting.', want: { rule: 'audio', lic: 'prem', who: 'board', act: 'chan', on: 'on' }, why: { rule: 'Which rule watches the sound of a running meeting?', lic: 'A person can only be watched with a license of the right kind. The board members are people, not rooms.', who: 'Who should be watched? The rule needs a license for each of them.', act: 'Where does the support team want to read the message?', on: 'A saved rule does nothing until it is active.' }, note: 'You also choose the limits, such as jitter, and how long they must be exceeded.' },
      { id: '41a-room', t: 'Rooms', q: 'The <b>video</b> of the two large meeting rooms freezes at times. Your <b>ticket system, outside Teams,</b> should open a ticket by itself.', want: { rule: 'video', lic: 'room', who: 'rooms', act: 'hook', on: 'on' }, why: { rule: 'Which part of the meeting is bad?', lic: 'A meeting room has a license of its own kind.', who: 'Who joins the meeting from a room?', act: 'The message must reach a system outside Teams.', on: 'A saved rule does nothing until it is active.' }, note: 'A webhook is a web address of the other system. Teams sends the alert there.' },
      { id: '41a-app', t: 'Apps', q: 'People submit custom apps, and nobody notices for days. The app team wants a message <b>in a channel</b>.', start: { on: 'off' }, want: { rule: 'app', act: 'chan', on: 'on' }, why: { rule: 'This is not about quality. What should the message be about?', act: 'Where does the app team want to read it?', on: 'This rule is off by default.' }, note: 'By default it posts to the team Admin Alerts and Notifications, in the channel App submissions.' },
    ],
    end: 'The page is <b>Notifications &amp; alerts &gt; Rules</b> in the Teams admin center. A Teams Administrator sets it up.',
  },
  place: {
    title: 'Which tool answers it?', items: [
      { q: 'The CEO is in a meeting right now, and the sound is robotic.', o: ['User page, in progress', 'Call Quality Dashboard', 'Network connectivity page'], a: 0, why: 'Only this page has values while the meeting runs. The dashboard has data about 30 minutes after the end.' },
      { q: 'Management wants one number for the network of each of 40 offices.', o: ['Call Quality Dashboard', 'Network connectivity page', 'Best practice configurations'], a: 1, why: 'It gives each location a score from 0 to 100.' },
      { q: 'Which cities have many people with a client older than three months?', o: ['User page, completed', 'Network connectivity page', 'Best practice configurations'], a: 2, why: 'It lists seven checks, such as outdated clients, by country, city, and public address.' },
      { q: 'Did the share of poor audio streams in Denver fall after the change?', o: ['Call Quality Dashboard', 'User page, completed', 'An alert rule for audio'], a: 0, why: 'A trend for one building over weeks is what the dashboard is for.' },
      { q: 'A message should arrive as soon as a board member has bad sound.', o: ['A report in the dashboard', 'An alert rule for audio', 'The network score of the office'], a: 1, why: 'It watches chosen people in running meetings and posts to a channel or a webhook.' },
    ],
  },
  insight: {
    title: 'Trouble at an office: what do you do?', items: [
      { q: 'The office in Reno never appears in the list, although staff ran the connectivity test in a browser.', o: ['Wait for 24 hours', 'Run the test signed in', 'Upload the building file again'], a: 1, why: 'An anonymous test never reaches the tenant. A signed-in one appears after 2 to 3 minutes.' },
      { q: 'The page reports TLS interception for the head office.', o: ['Order a larger line', 'Install another certificate', 'Exempt Microsoft 365 from inspection'], a: 2, why: 'A proxy opens the traffic. Exempt the Optimize and Allow addresses.' },
      { q: 'You want exact offices, not only cities, without asking anybody to run a test.', o: ['Add the offices with their subnets', 'Turn on Windows Location Services', 'Use Power BI templates'], a: 0, why: 'Then one PC with OneDrive in each office is enough. Location Services gives you only the city.' },
      { q: 'The score of an office is 88, but calls on the second floor are bad.', o: ['Raise the score to 100', 'Open a case at Microsoft', 'Look at the Wi-Fi on that floor'], a: 2, why: 'The path to Microsoft is good. The score does not cover the last meters inside the office.' },
    ],
  },
};

export default {
  id: '4-1a', minutes: 55, widgets: { callcase },
  summary: 'Find out why a call was bad, for one person, one site, or the whole company. Set alert rules for important meetings, and watch the network of your offices.',
  sections: [
    { id: 'where', title: 'One person or many?', covers: [0], html: `
<p class="lede">Teams clients send their quality values to Microsoft. You can read them in two ways: person by person, or all together.</p>
<div class="scroll"><table class="t stk">${head(TOOL)}<tbody>
${row(TOOL, '<b>Question</b>', 'What is wrong right now?', 'What went wrong in this meeting?', 'What is the pattern in the company?')}
${row(TOOL, '<b>Shows</b>', 'One user at a time', 'One user at a time', 'All users, buildings, networks, clients')}
${row(TOOL, '<b>Covers</b>', 'Meetings and events', 'Meetings, events, one-to-one and phone calls', 'Meetings, calls, phone calls')}
${row(TOOL, '<b>Fresh</b>', 'Every minute', '30 minutes to 2 hours after the end', 'About 30 minutes after the end')}
${row(TOOL, '<b>Kept</b>', 'During the meeting. With Teams Premium or Teams Rooms Pro, 7 days after it', '30 days', '12 months, but names only 28 days')}
</tbody></table></div>
<ul class="dense"><li><b>User page:</b> <b>Users &gt; Manage users</b>, the user, <b>Meetings &amp; calls</b>.</li>
<li><b>Call Quality Dashboard (CQD):</b> <code>https://cqd.teams.cloud.microsoft</code>, or <b>Analytics &amp; reports &gt; Call Quality Dashboard</b>.</li></ul>
<div class="callout note"><b>Older names</b> The user page was called Call analytics, and its live part real-time telemetry. The rating Good or Poor and the tabs Advanced and Debug are gone. Use Export.</div>
<div data-w="ask" data-d="askTool"></div>` },
    { id: 'person', title: 'Read the page of one person', covers: [0], html: `
<p class="lede">Compare twice: each value with its target, and the person with the others in the meeting. If the others in the office are fine, look at this person.</p>
<ol><li>Open the user, then <b>Meetings &amp; calls</b>. It lists <b>In-progress</b> and <b>Completed</b> meetings the user <b>joined</b>.</li>
<li>Open the meeting. You see all participants and the issues.</li>
<li>Open one participant for the values.</li></ol>
<div class="scroll"><table class="t stk">${head(VAL)}<tbody>
${row(VAL, '<b>Jitter</b>', 'Under 30 ms', 'Robotic voices')}
${row(VAL, '<b>Packet loss</b>', 'Under 5%', 'Missing words')}
${row(VAL, '<b>Round-trip time</b>', 'Under 500 ms', 'People talk over each other')}
${row(VAL, '<b>CPU</b>', 'Under 80%', 'Everything stutters')}
${row(VAL, '<b>Wi-Fi signal</b>', '-50 dBm or better is excellent, -51 to -64 good, <b>-65 or worse poor</b>', 'All of the above, and it changes when they move')}
</tbody></table></div>
<ul><li><b>Signal strength is negative.</b> Closer to zero is stronger, so -45 beats -70.</li>
<li><b>Each issue names an area:</b> Network, Compute (the PC), Device, or Media. It also recommends actions.</li>
<li><b>Red does not prove a bad call.</b> It tells you where to look.</li></ul>
<details class="deep"><summary>More target values</summary><div><ul class="dense">
<li>Audio bitrate: above 24 Kbps. Battery: above 10%.</li>
<li>Local healed ratio: under 0.07. That is the share of sound that Teams had to invent to fill gaps.</li>
<li>Video: 25 to 30 frames a second at 360p or higher, 7 to 15 at 270p or lower.</li>
<li>Freezes at the sender: under 2 for video, under 75 for sharing. Loss recovery attempts: under 21.</li>
<li>Sound and picture: at most 900 ms apart.</li></ul></div></details>
<details class="deep"><summary>What the page can and cannot show</summary><div><ul class="dense">
<li>You can search by meeting ID, filter by type and date, and export 30 days to a CSV file.</li>
<li>In events, it covers only organizers and presenters.</li>
<li>Microsoft lists it for the commercial cloud and GCC.</li>
<li>Details of people from other companies are hidden, except in one-to-one calls. Only the organizer's company sees everybody in such a meeting.</li>
<li><b>Troubleshoot</b> opens Copilot with a ready question. It needs at least one Copilot license in the company.</li>
<li>New in 2026: a list of all running and finished meetings of the company, and AI insights.</li></ul></div></details>` },
    { id: 'cqd', title: 'Find a pattern with the dashboard', covers: [0], html: `
<p class="lede">The Call Quality Dashboard counts <b>streams</b>. A stream is one kind of media in one direction, so one call has several.</p>
<div class="scroll"><table class="t">${head(CQ)}<tbody>
${row(CQ, '<b>Round-trip time</b>', 'Over 500 ms')}
${row(CQ, '<b>Packet loss</b>', 'Over 10%')}
${row(CQ, '<b>Jitter</b>', 'Over 30 ms')}
</tbody></table></div>
<ul><li><b>One is enough</b> to make a stream poor. It must have more than 500 packets.</li>
<li><b>Poor % = poor / (poor + good).</b> Unclassified streams are left out, such as very short calls.</li></ul>
<div data-w="ask" data-d="askPoor"></div>
<h3>Three measures and their goals</h3>
<div class="scroll"><table class="t stk">${head(TGT)}<tbody>
${row(TGT, '<b>Poor audio streams</b>', '3%', '2%', 'Network quality')}
${row(TGT, '<b>Setup failures:</b> the call never connected', '1%', '0.5%', 'Often a firewall rule')}
${row(TGT, '<b>Drops:</b> connected, then cut off', '3%', '2%', 'An unstable line')}
</tbody></table></div>
<div data-w="worked" data-d="example"></div>
<h3>Reports</h3>
<ul><li><b>Dimension:</b> what you group by, such as building. <b>Measure:</b> what you count. <b>Filter:</b> what you keep. Your own report needs at least one of each.</li>
<li><b>Summary tabs:</b> Overall Call Quality, Server-Client, Client-Client, and Voice Quality SLA.</li>
<li><b>Trends</b> over 5, 7, 30, 60, or 90 days.</li></ul>
<div class="callout trap"><b>Three limits for packet loss</b><ul>
<li><b>1%</b> is the goal when you plan and test a network.</li><li><b>5%</b> is the target on the user page.</li><li><b>10%</b> makes a stream poor in the dashboard.</li></ul></div>
<details class="deep"><summary>Detailed reports, video, classifiers, and other ways in</summary><div><ul class="dense">
<li><b>Detailed reports:</b> Location-Enhanced (needs building data), Reliability, Quality of Experience, Quality and Failure Drill Down, Rate My Call, Help Desk, Client Version, Endpoint.</li>
<li><b>Video</b> is poor with over 50% frame loss, under 7 frames a second, or over 15% loss after repair, checked in this order.</li>
<li><b>Video-based sharing</b> is poor with over 50% frame loss, or under 1 frame a second.</li>
<li><b>Older app sharing:</b> spoiled tiles over 36%, latency over 400 ms, or one-way delay over 1.75 s.</li>
<li><b>Video freezes</b> are poor over 0.246 between client and server, and over 0.524 between two clients.</li>
<li><b>Classifiers</b> are the newer method: machine learning on 60 seconds of media or more. They flag about the worst 2%, and name the side that caused it.</li>
<li>The standard reports still use the limits, so the two methods can differ.</li>
<li>With a cable or 5 GHz Wi-Fi inside your network, the goals for meetings are 1%, 0.5%, and 1%.</li>
<li>Also: Power BI templates, <code>.cqdx</code> files to share a report, and the Graph address <code>/communications/callRecords/{id}</code>.</li>
<li>To check Quality of Service, group by DSCP mark or by subnet.</li></ul></div></details>` },
    { id: 'setup', title: 'Set it up, and give access', covers: [0], html: `
<p class="lede">The dashboard starts empty. A Teams Administrator signs in once to activate it, and then tells it which subnet is which building.</p>
<div data-w="ask" data-d="askInside"></div>
<ul><li><b>Upload:</b> <b>Analytics &amp; reports &gt; Building and endpoint data</b>, as a <code>.csv</code> or <code>.tsv</code> file.</li>
<li><b>No header row, 16 columns</b> in a fixed order. An empty column keeps its comma.</li>
<li><b>Required:</b> NetworkIP, NetworkName, NetworkRange, BuildingName, InsideCorp, ExpressRoute.</li>
<li><b>NetworkIP</b> is the <b>private</b> subnet of the clients. <b>NetworkRange</b> is the mask, such as 26.</li></ul>
<details class="deep"><summary>A sample line, and the other rules for the file</summary><div>
<pre class="ps-o" tabindex="0">192.168.1.0,Seattle-Net,26,Seattle-1,Contoso,Office,
Engineering,Seattle,98001,US,WA,West,1,0,0,203.0.113.1</pre>
<ul class="dense"><li>In the file, this is one line. The columns: NetworkIP, NetworkName, NetworkRange, BuildingName, OwnershipType, BuildingType, BuildingOfficeType, City, ZipCode, Country, State, Region, InsideCorp, ExpressRoute, VPN, PublicIP.</li>
<li>InsideCorp, ExpressRoute, and VPN are 1 or 0. <b>PublicIP</b> is column 16 since July 2026.</li>
<li>Subnets must not overlap. The limit is 1,000,000 rows after expansion. Processing takes up to 4 hours.</li>
<li>Start and end dates record a move. The <b>Missing Subnet</b> report lists unknown subnets with 10 or more audio streams.</li>
<li>If one end of a stream uses Wi-Fi, the stream counts as Wi-Fi.</li>
<li>A second file can describe devices: 7 columns, EndpointName required, up to 64 characters, and case matters.</li></ul></div></details>
<h3>Who may see what</h3>
<p>Names of people and devices are called <b>EUII</b>. Two roles open the dashboard without them:</p>
<div class="scroll"><table class="t stk">${head(CR)}<tbody>
${row(CR, '<b>Global, Teams, Teams Communications, or Skype for Business Administrator</b>', 'Yes', 'Yes', 'Yes')}
${row(CR, '<b>Teams Communications Support Engineer</b>', 'Yes', 'Yes', 'No')}
${row(CR, '<b>Teams Communications Support Specialist</b>', '<b>No</b>', 'Yes', 'No')}
${row(CR, '<b>Global Reader</b>', 'Yes', 'Yes', 'No')}
${row(CR, '<b>Reports Reader</b>', '<b>No</b>', 'Yes', 'No')}
</tbody></table></div>
<p>The two support roles also differ on the user page:</p>
<div class="scroll"><table class="t stk">${head(UR)}<tbody>
${row(UR, '<b>For</b>', 'The first line of the help desk', 'Escalations and network staff')}
${row(UR, '<b>Searches a user</b>', 'Yes', 'Yes')}
${row(UR, '<b>Other participants</b>', 'Only "Internal User" or "External User"', 'Full names and details')}
</tbody></table></div>
<details class="deep"><summary>Special cases for access</summary><div><ul class="dense">
<li>Phone numbers are partly hidden for everybody.</li>
<li>Administrators of an administrative unit see only their own users, and never names in the dashboard.</li>
<li>Partners with a support role can use the user page, but not the dashboard.</li></ul></div></details>` },
    { id: 'solve', title: 'Your turn: five complaints', covers: [0], html: `
<p class="lede">Read the complaint first. How many people, and when? That already decides where you look.</p>
<div data-w="callcase"></div>
<h3>Check the set-up of the company</h3>
<p>The page <b>Meetings &gt; Best practice configurations</b> shows who is set up against Microsoft's advice, over the last 7 days.</p>
<ul><li><b>Seven checks:</b> TCP where UDP was expected, clients older than 3 months, VPN without split tunnel, cloud proxy, local proxy, DNS failures, and VDI without optimization.</li>
<li><b>It groups</b> by country, city, and public address. It covers meetings, not events.</li></ul>
<div data-w="pick" data-d="place"></div>` },
    { id: 'alerts', title: 'Alert rules', covers: [1], html: `
<p class="lede">Nobody watches a page all day. An alert rule watches for you, and sends a message when a limit is passed.</p>
<div class="scroll"><table class="t stk">${head(AL)}<tbody>
${row(AL, '<b>Audio quality for in-progress meetings</b>', 'Loss, jitter, healed ratio, or round-trip time is too high', 'Needs Teams Premium or Teams Rooms Pro')}
${row(AL, '<b>Video quality for in-progress meetings</b>', 'Freezes, loss recovery, or an encoder failure', 'The same license')}
${row(AL, '<b>Screen sharing quality for in-progress meetings</b>', 'Freezes, frame rate, sync, hardware failure, loss recovery', 'The same license')}
${row(AL, '<b>App submissions</b>', 'Somebody submits a custom app for approval', '<b>Off</b> by default')}
${row(AL, '<b>Teams client update rollout</b>', 'A new version reaches the ring and platform you chose', 'Checked once a day')}
${row(AL, '<b>Device state</b>', 'A Teams device goes offline', 'Moving to Teams Rooms Pro Management')}
</tbody></table></div>
<h3>What you set in a quality rule</h3>
<div class="scroll"><table class="t">${head(FD)}<tbody>
${row(FD, '<b>Conditions</b>', 'The values to watch, and their limits')}
${row(FD, '<b>Monitoring window</b> and <b>Notification threshold</b>', 'Together: how long it must be bad before an alert is sent')}
${row(FD, '<b>Notification waiting period</b>', 'How often an alert may be sent')}
${row(FD, '<b>Scope</b>', 'The users to watch')}
${row(FD, '<b>Subnet notifications</b>', 'Internal networks only, or external ones too')}
${row(FD, '<b>Actions</b>', 'Post to a channel, or call a webhook')}
${row(FD, '<b>Status</b>', 'On or off')}
</tbody></table></div>
<div data-w="ask" data-d="askAlert"></div>
<div data-w="form" data-d="rules"></div>
<h3>Alerts that come from somewhere else</h3>
<div class="scroll"><table class="t">${head(LIKE)}<tbody>
${row(LIKE, '<b>Microsoft has an outage</b>', 'Microsoft 365 admin center, Health, Service health, with email')}
${row(LIKE, '<b>A room device is offline</b>', 'Teams Rooms Pro Management. Older texts: Device state')}
${row(LIKE, '<b>Somebody deletes several teams</b>', 'An activity policy in Defender for Cloud Apps')}
${row(LIKE, '<b>Sensitive data is shared</b>', 'An alert from Microsoft Purview Data Loss Prevention')}
${row(LIKE, '<b>An office has a poor path to Microsoft 365</b>', 'Microsoft 365 admin center, Health, Network connectivity')}
</tbody></table></div>
<ul class="dense"><li>Alert rules exist in the commercial cloud and in GCC only.</li>
<li>In Teams Rooms Pro Management, a problem that ends closes its own incident after 7 good days.</li></ul>` },
    { id: 'offices', title: 'The network of your offices', covers: [2], html: `
<p class="lede">The Microsoft 365 connectivity test looks at one place, once. The page <b>Health &gt; Network connectivity</b> in the Microsoft 365 admin center collects results from all your offices.</p>
<div class="scroll"><table class="t stk">${head(NC)}<tbody>
${row(NC, '<b>Measures</b>', 'The path from an office to Microsoft 365', 'Real calls and meetings')}
${row(NC, '<b>Data from</b>', 'OneDrive on the PCs, and signed-in tests', 'Teams clients')}
${row(NC, '<b>Covers</b>', 'Exchange, SharePoint, Teams', 'Teams')}
${row(NC, '<b>Gives advice</b>', 'Yes', 'No, you interpret')}
</tbody></table></div>
<h3>The network score</h3>
<div class="scroll"><table class="t">${head(SC)}<tbody>
${row(SC, '<b>100</b>', 'The best')}
${row(SC, '<b>80</b>', 'Meets the recommendations')}
${row(SC, '<b>60</b>', 'Acceptable')}
${row(SC, '<b>40</b>', 'Users may have issues')}
${row(SC, '<b>20</b>', 'Users may complain')}
</tbody></table></div>
<p>Three things go into it: delay for Exchange, download speed for SharePoint, and UDP quality for Teams.</p>
<h3>Three ways to add your offices</h3>
<div class="scroll"><table class="t stk">${head(LOC)}<tbody>
${row(LOC, '<b>Windows Location Services</b>, off by default', '2 or more PCs for each office, current OneDrive, Wi-Fi', 'The city', 'About 24 hours')}
${row(LOC, '<b>Add offices</b> by hand or CSV, with their subnets', '1 or more PC with OneDrive, IPv4', 'The office', 'About 24 hours')}
${row(LOC, '<b>Run the connectivity test, signed in</b>', 'One person, a browser, and a Windows PC', 'The office, if its subnets are listed. Otherwise the city', '2 to 3 minutes')}
</tbody></table></div>
<ul><li><b>Findings now:</b> HTTPS or WebSocket failures to the new Microsoft 365 names, and TLS interception. Each can send an email.</li>
<li><b>After a fix,</b> run the test again at the office, signed in, at <code>https://connectivity.m365.cloud.microsoft</code>.</li></ul>
<div data-w="pick" data-d="insight"></div>
<details class="deep"><summary>Set-up, roles, and limits</summary><div><ul class="dense">
<li><b>Settings</b> turns on the location. The tab <b>Locations</b> lists the offices, and an office opens to assessment, findings, and history.</li>
<li>Subnets: /8 to /29 inside, /24 for the public address. The building file of the dashboard can be imported.</li>
<li>For Teams, a value above 87.5 is good and below 50 is bad. It uses the median of 3 days.</li>
<li>Best for companies with several offices and more than 500 users. Remote workers appear by city, where there are 5 or more.</li>
<li>Only in the worldwide commercial cloud and in China, not in GCC, GCC High, or DoD.</li>
<li>Microsoft's pages differ on roles. One names Report Reader to view and Service Support Administrator to edit locations, another Network Administrator. Global Administrator always works.</li>
<li>Older texts show more findings, such as a distant exit. The list was shortened.</li></ul></div></details>` },
  ],
  data,
  traps: [
    'One user and one meeting means the user page. A trend, a building, or before and after means the dashboard.',
    'The dashboard has nothing during a meeting. Its data arrives about 30 minutes after the end.',
    'Support Specialists see no names of others, Support Engineers do.',
    'Reports Reader opens the dashboard without names. Global Reader sees them.',
    'The building file uses private subnets to place a client. The public address is an extra column.',
    'The dashboard keeps numbers for 12 months, but names for only 28 days.',
    'Quality alerts cover only people in the scope who have Teams Premium or Teams Rooms Pro.',
    'A connectivity test without signing in never appears on the Network connectivity page.',
  ],
  cards: [
    ['Where do you see the calls of one person?', 'Teams admin center, Users, Manage users, the user, Meetings & calls.'],
    ['How long are completed meetings on the user page?', '30 days.'],
    ['How long do live values stay for people with Teams Premium?', '7 days after the meeting.'],
    ['When does the Call Quality Dashboard have a call?', 'About 30 minutes after it ends.'],
    ['How long does the Call Quality Dashboard keep data?', '12 months. Names and other personal details only 28 days.'],
    ['What are the live targets for jitter, loss, and round-trip time?', 'Under 30 ms, under 5%, and under 500 ms.'],
    ['When is an audio stream poor in the dashboard?', 'Round-trip time over 500 ms, loss over 10%, or jitter over 30 ms.'],
    ['Which Wi-Fi signal is poor?', '-65 dBm or worse. Closer to zero is stronger.'],
    ['What are the overall goals for poor audio, setup failures, and drops?', '3%, 1%, and 3%.'],
    ['What does a high rate of setup failures point to?', 'Firewall rules.'],
    ['What makes a client count as Inside?', 'Its subnet is in the building file with InsideCorp set to 1.'],
    ['How many columns does the building file have?', '16, without a header row.'],
    ['Which two roles see no names in the dashboard?', 'Teams Communications Support Specialist and Reports Reader.'],
    ['Which support role sees the names of all participants?', 'Teams Communications Support Engineer.'],
    ['Who can upload building data?', 'Global, Teams, Teams Communications, or Skype for Business Administrators.'],
    ['Where are alert rules?', 'Teams admin center, Notifications & alerts, Rules.'],
    ['Which license do people need for a quality alert?', 'Teams Premium, or Teams Rooms Pro for a room.'],
    ['Where can an alert rule send its message?', 'To a Teams channel or a webhook.'],
    ['Which alert rule is off by default?', 'App submissions.'],
    ['Where is the network score of your offices?', 'Microsoft 365 admin center, Health, Network connectivity.'],
    ['What does a network score of 80 mean?', 'The office meets the recommendations.'],
    ['What goes into the network score?', 'Exchange delay, SharePoint download speed, and UDP quality for Teams.'],
    ['How do you get a result for an office within minutes?', 'Run the connectivity test there, signed in. It shows as the office only if its subnets are listed.'],
    ['How many checks are on Best practice configurations?', 'Seven, over the last 7 days.'],
  ],
  quiz: [
    { q: 'The chief executive is in a Teams meeting and hears robotic voices. You must find the cause while the meeting is running. Where do you look?', o: ['The Client Version report in the Call Quality Dashboard', 'The user\'s in-progress meetings in the Teams admin center', 'The Service health page in the Microsoft 365 admin center', 'The Network planner report for the user\'s office'], a: 1, why: 'Live values are only on the user page. The dashboard has data about 30 minutes after a call has ended.' },
    { q: 'You changed the network at one office a month ago. Management wants to see if the share of poor audio streams went down there. What do you use?', o: ['Completed meetings of ten users at the office', 'The Microsoft 365 network connectivity test', 'An alert rule for audio, for all users of the office', 'Call Quality Dashboard, filtered to the building'], a: 3, why: 'It shows a trend for all streams of a building. Ten users are a sample, and the test describes only today\'s path.' },
    { q: 'First-line support must look up the call quality of users. They must not see the names of other participants. Which role do you assign?', o: ['Teams Communications Support Specialist', 'Teams Communications Support Engineer', 'Teams Communications Administrator', 'Global Reader'], a: 0, why: 'A Specialist sees only Internal User or External User. An Engineer sees full names.' },
    { q: 'In the Call Quality Dashboard, all clients are shown as Outside. What should you do?', o: ['Assign Teams Premium to all of the users', 'Turn on Quality of Service in the Teams admin center', 'Upload building data with the internal subnets', 'Turn on Windows Location Services on the PCs'], a: 2, why: 'Only subnets in the building file, with InsideCorp set to 1, count as Inside. Location Services belong to the Network connectivity page.' },
    { q: 'A manager reports a bad call from seven weeks ago and wants to know which participant caused it. What do you answer?', o: ['Neither the user page nor the dashboard has the names now', 'The user page still lists the call with all of the details', 'The dashboard still shows the call with the names of all', 'An alert rule can be run again for the date of the call'], a: 0, why: 'The user page goes back 30 days. The dashboard keeps numbers for 12 months, but names for only 28 days.' },
    { q: 'Read the values of a finished meeting. All other participants had good values. What is the most likely cause?', x: 'Jitter            8 ms\nPacket loss       0.1%\nRound-trip time   44 ms\nCPU               96%\nConnection        Cable', o: ['A firewall that blocks UDP', 'An internet line that is too small', 'A PC that is overloaded', 'A weak wireless signal'], a: 2, why: 'The network values are good, and the PC is on a cable. Only the CPU is above its target of 80%.' },
    { q: 'In one building, 6% of the streams fail during setup. The calls that connect have good quality. What do you check first?', o: ['The Wi-Fi signal in the building', 'The firewall of the building', 'The headsets of the employees', 'The CPU load of their PCs'], a: 1, why: 'A call that never connects points to blocked ports or addresses. Weak Wi-Fi or a busy PC would make connected calls bad.' },
    { q: 'The dashboard labels an audio stream as poor. Which value alone is enough for that?', o: ['Packet loss of 6%', 'Jitter of 24 ms', 'Round-trip time of 420 ms', 'Jitter of 38 ms'], a: 3, why: 'The limits are 30 ms for jitter, 10% for loss, and 500 ms for round-trip time. A loss of 6% would only be too high on the user page.' },
    { q: 'You prepare a building file for the Call Quality Dashboard. Which network do you enter as NetworkIP?', o: ['The public address of the internet line', 'The private subnet of the clients', 'The address of the Teams relay', 'The address of the DNS server'], a: 1, why: 'The dashboard finds the building by the client\'s private subnet. The public address goes in its own column, PublicIP.' },
    { q: 'Two roles must open the Call Quality Dashboard without seeing the names of users. Which two fit? (Choose two.)', o: ['Global Reader', 'Reports Reader', 'Teams Administrator', 'Teams Communications Support Specialist', 'Teams Communications Support Engineer'], a: [1, 3], why: 'These two get no personal details. Global Reader sounds harmless, but it does see names.' },
    { q: 'Support wants a message in a Teams channel as soon as a board member has bad sound in a meeting. What do you need?', o: ['A custom report in the Call Quality Dashboard', 'Teams Rooms Pro for the support team', 'Teams Premium for the members, and an audio rule', 'An email alert from the Service health page'], a: 2, why: 'The rule for in-progress meetings watches licensed people in its scope. The dashboard only looks back.' },
    { q: 'An alert about bad video must open a ticket in a system outside Microsoft 365. Which action do you choose in the rule?', o: ['A webhook', 'A post to a channel', 'A subnet notification', 'An email to the owner'], a: 0, why: 'A webhook calls a web address of the other system. Rules can post to a channel or call a webhook, nothing else.' },
    { q: 'An alert rule sends a message for every short burst of packet loss. You only want to know about problems that last. What do you change?', o: ['The scope and the setting for subnets', 'The notification waiting period', 'The action and the status of this alert rule', 'The monitoring window and the threshold'], a: 3, why: 'Together they say how long the problem must exist. The waiting period only limits how often the alert is sent.' },
    { q: 'Requests for custom apps wait for days, because nobody sees them. What should you do in the Teams admin center?', o: ['Change the app permission policy', 'Turn on the App submissions rule', 'Turn on the client update rule', 'Assign an app setup policy'], a: 1, why: 'The rule exists, but it is off by default. The policies decide who may use apps, and tell nobody about a request.' },
    { q: 'Management wants one number for the Microsoft 365 network of each office. What do you use?', o: ['The poor stream rate in the dashboard', 'The quality check of the Assessment Tool', 'The report of the Network planner', 'The score on the Network connectivity page'], a: 3, why: 'Each location gets a score from 0 to 100, for Exchange, SharePoint, and Teams. The dashboard only covers Teams.' },
    { q: 'An office does not appear on the Network connectivity page, although an employee ran the connectivity test there. What should the employee do?', o: ['Run the test again while signed in', 'Run the test from the command line', 'Wait until 5 more people run the test', 'Install the Teams Network Assessment Tool'], a: 0, why: 'Only a signed-in test is uploaded, and it appears within minutes. The command-line version never uploads.' },
    { q: 'You want to add offices to the Network connectivity page by their subnets. How many PCs with OneDrive does each office need at least?', o: ['None', 'One', 'Two', 'Five'], a: 1, why: 'One is enough when you enter the subnets. Two are needed with Windows Location Services.' },
  ],
};
