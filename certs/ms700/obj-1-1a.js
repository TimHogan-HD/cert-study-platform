// Lesson 1.1a: how much bandwidth Teams needs, and the Network planner. The sites and head counts are made up,
// the figures for each stream are Microsoft's.
import { netplan } from './fig-1-1a.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const RATE = ['Kbps, up / down', 'Minimum', 'Recommended', 'Best performance'], TIER = ['', 'Minimum', 'Recommended', 'Best performance'], FIX = ['', 'Works on', 'What it does', 'Pick it when'], GOAL = ['', 'PC to Microsoft, Wi-Fi included', 'Your network edge to Microsoft'], TOOL = ['', 'Question it answers', 'Uses real traffic?'], CASE = ['', 'Users', 'Calling only', 'Internet', 'Phone network', 'WAN', 'Internet line'];

const data = {
  start: {
    problem: 'Every Monday at 9:00, the meetings at one Contoso office freeze. At 9:30 they are fine again. The provider says that the line works. <b>Is the line too small, and how would you prove it?</b>',
    idea: 'Teams needs a known number of kilobits per second for each stream. Multiply it by the busiest moment, and compare it with the part of the line that Teams may use.',
    points: ['<b>Count devices in calls at the same time,</b> not employees', '<b>Look at up and down separately</b>', '<b>Follow the traffic</b> over every line it crosses'],
    know: ['Work out what a site needs for calls, meetings and town halls', 'Choose between a larger line, a limit, and a shared stream', 'Describe a company in Network planner and read its report', 'Say what the planner cannot tell you'],
  },
  example: {
    title: 'Is 200 Mbps enough for one office?', q: 'The marketing office has a 200 Mbps line. At peak, 40 people are in meetings with video. This case is made up.',
    rows: [
      ['40 people, video on, Recommended quality.', ['Is it 40 times one number?', 'A meeting is not the same in both directions', 'You send one video and receive several'], 'Calculate up and down: 40 x 2,500 and 40 x 4,000 Kbps.'],
      ['100 Mbps up, 160 Mbps down.', ['160 is less than 200, so is it fine?', 'Sound comes on top: 40 x 58 Kbps, or 2.3 Mbps', 'And mail and files use the same line'], 'Use the larger direction: about 162 Mbps down.'],
      ['The company gives Teams <b>30%</b> of each line.', '30% of 200 is 60 Mbps. Teams needs almost three times as much.', 'Divide to find the right size: 162 / 0.3 is about 540 Mbps.'],
    ],
    end: 'people at the same time x Kbps for each stream, the larger direction, then divided by the share that Teams may use.',
  },
  askVideo: {
    q: 'An office line is far too small at 9:00. Nobody drops out of a meeting, but all faces turn blurry, and voices stay clear. What is Teams doing?',
    o: [
      ['It lowers the video first, to protect the sound', true, 'Teams adapts to the line it gets. Sound needs little and matters most, so video gives way. Blurry video is often the first sign of a full line.'],
      ['It moves everybody to the phone network', false, 'Teams never does this by itself. Which part of a meeting needs the most bandwidth?'],
      ['It stops the video of people who are silent', false, 'The faces are still there, only worse. What can Teams change in a video without removing it?'],
      ['It reserves 30% of the line for the voices', false, '30% is a planning figure for you. Teams reserves nothing on a line. What can it do instead?'],
    ],
  },
  askCap: {
    q: 'Noor limits the Media bit rate to 2,000 Kbps for all staff of a small shop. A week later, the line is full again. The big users all join from a browser. Why?',
    o: [
      ['The limit counts each direction for itself', false, 'True, but the limit would still hold each person to 2 Mbps each way. Who ignores it?'],
      ['The limit is only a wish that apps can refuse', false, 'In the desktop app it is a real ceiling. What is different about these users?'],
      ['The limit does not work in the Teams web client', true, 'The setting has no effect there. Move these people to the desktop app. Lowering the limit further would only hurt the others.'],
      ['The limit starts with the next calendar month', false, 'Nothing like this exists. Look at how these people join.'],
    ],
  },
  askEgress: {
    q: 'A branch reaches the internet through the head office. Its own WAN line is only half full. Yet since the branch started using video, meetings at the head office suffer. Why?',
    o: [
      ['The two sites share one meeting policy', false, 'A policy does not carry traffic. Which line do both sites use on the way to Microsoft?'],
      ['The WAN slows down the head office too', false, 'It is only half full. Follow the video of the branch one step further.'],
      ['Head office meetings run at the branch', false, 'Meetings run at Microsoft, not in your offices. How does the branch get there?'],
      ['The branch also fills the head office internet line', true, 'Its traffic crosses the WAN and then leaves through the head office. Remote egress always loads two lines. A local exit loads one.'],
    ],
  },
  askPlanner: {
    q: 'The planner shows all green for a new office. After the move, calls there still sound robotic. What did the report not know?',
    o: [
      ['How many people work in the office', false, 'You had to enter that number. What could you not enter, because nobody had tested it?'],
      ['How large the internet line is', false, 'Without that number the planner gives no recommendation. Think about quality, not size.'],
      ['How good the network really is', true, 'The planner multiplies the numbers you give it. It sends no test packet, so it cannot see weak Wi-Fi, loss, or a closed port.'],
      ['How much bandwidth one call takes', false, 'That is built into the personas. What does the planner never do?'],
    ],
  },
  recall: { id: '11a', items: [
    ['How do you work out the line that a site needs?', ['Three steps:', 'Devices in calls at the same moment x Kbps for each stream', 'Up and down separately, and take the larger one', 'Divide by the share that Teams may use, often 30%']],
    ['Why does QoS not help when the sums exceed the line?', 'It only decides who goes first. It adds no capacity, so a line that is too small stays too small.'],
    ['When do you limit a site, and when a person?', 'Limit the site with a network roaming policy when one line is thin. A limit in the meeting policy follows the person everywhere.'],
    ['Why does a town hall need its own sum?', 'Each viewer takes about 2 Mbps. 300 viewers in one building are 600 Mbps, unless an eCDN shares the stream inside.'],
    ['What does Network planner do, and what not?', 'It estimates the need of each site from your numbers and shows shortfalls in red. It tests nothing and changes nothing.'],
  ] },
  shared: {
    title: 'Where the traffic of a branch goes', nodes: [
      { id: 'br', x: 90, y: 60, label: 'Warehouse', sub: '14 on video', color: '#0e9f8e', info: 'Remote egress: it has no internet line of its own, or does not use it for Teams.' },
      { id: 'hq', x: 330, y: 60, label: 'Head office', sub: '25 on video', color: '#3451d1', info: 'Its internet line carries both sites.' },
      { id: 'ms', x: 580, y: 60, label: 'Microsoft 365', color: '#5b6475', info: 'Meetings run here, not in your offices.' },
      { id: 'lo', x: 90, y: 190, label: 'Support center', sub: '20 on video', color: '#8e4ec6', info: 'Local egress: its own line, straight to the internet.' },
    ],
    edges: [['br', 'hq', 'WAN'], ['hq', 'ms', 'internet'], ['lo', 'ms', 'own internet']],
    flows: [
      { name: 'Remote egress', color: '#c8333b', path: ['br', 'hq', 'ms'], steps: ['The video of the warehouse crosses the WAN.', 'It leaves through the internet line of the head office, next to the meetings there.'], ret: ['The other videos come in on the head office line.', 'They cross the WAN back to the warehouse. Two lines carry each meeting.'] },
      { name: 'Local egress', color: '#1a7f4b', path: ['lo', 'ms'], steps: ['The support center uses its own line. Nobody else is affected.'], ret: ['The answer comes back on the same line.'] },
    ],
    caption: '<b>Egress</b> is the place where your traffic leaves your network for the internet.',
    mobile: { pos: { br: [80, 40], hq: [80, 160], ms: [165, 290], lo: [255, 160] } },
  },
  fixes: {
    title: 'What would you do?', items: [
      { q: 'A shop has a 20 Mbps line. When 15 people turn on their cameras, it is full. At the head office the same people have good calls.', o: ['Lower the limit in their meeting policy', 'A network roaming policy on the shop', 'Give their voice packets priority'], a: 1, why: 'The limit applies only while they are at the shop. A meeting policy would follow them to the head office.' },
      { q: '600 people in one tower will watch a town hall. The tower has a 1 Gbps line.', o: ['Use an eCDN and run a silent test', 'Turn on QoS for the whole tower', 'Lower the media bit rate for viewers'], a: 0, why: '600 x 2 Mbps is 1.2 Gbps, more than the line. An eCDN shares one stream inside the building.' },
      { q: 'A line is large enough for the day, but large downloads cause short bursts. Then voices break up.', o: ['A second internet line', 'An eCDN for the office', 'QoS on network and clients'], a: 2, why: 'There is enough capacity. Voice only has to go first during a burst.' },
      { q: 'Field staff work from hotels and phone hotspots. They should always use less data in meetings.', o: ['A meeting policy with a lower bit rate', 'A network roaming policy for hotels', 'A smaller share in Network planner'], a: 0, why: 'The limit should follow these people everywhere. A roaming policy needs a network site that you know.' },
      { q: 'The sums show that an office needs three times its line, every day.', o: ['Mark the packets for priority', 'A larger line or local egress', 'Another persona in the planner'], a: 1, why: 'Nothing else adds capacity. A nicer persona changes the report, not the traffic.' },
    ],
  },
  planner: {
    title: 'Add a network site', fields: [
      { k: 'wan', t: 'Connected to WAN', o: [['on', 'On'], ['off', 'Off']] },
      { k: 'net', t: 'Internet egress', o: [['local', 'Local'], ['remote', 'Remote']] },
      { k: 'pstn', t: 'PSTN egress', help: 'Where calls to ordinary phone numbers leave', o: [['none', 'VoIP only'], ['local', 'Local'], ['remote', 'Remote']] },
      { k: 'first', t: 'When do you create it?', o: [['before', 'Before the sites that depend on it'], ['after', 'After the site it depends on']] },
    ],
    tasks: [
      { id: '11a-sea', t: 'Seattle', q: 'Seattle has its <b>own internet line and its own phone connection</b>. A WAN links it to Kirkland, which will use both.', want: { wan: 'on', net: 'local', pstn: 'local', first: 'before' }, why: { wan: 'There is a private line between Seattle and another office.', net: 'Whose internet line does Seattle use?', pstn: 'Seattle has a phone connection of its own.', first: 'Kirkland will point to Seattle. Can it do that before Seattle exists?' }, note: 'Fill in the size of both lines too. Without them, the report has no recommendation.' },
      { id: '11a-kir', t: 'Kirkland', q: 'Kirkland is linked to Seattle by a WAN. <b>Internet and phone calls both leave through Seattle.</b>', want: { wan: 'on', net: 'remote', pstn: 'remote', first: 'after' }, why: { wan: 'How does Kirkland reach Seattle?', net: 'Kirkland has no internet line of its own.', pstn: 'The calls leave through the phone connection of another office.', first: 'Kirkland depends on Seattle. Which one must exist first?' }, note: 'In Microsoft\'s own example, Kirkland is the site that turns red.' },
      { id: '11a-den', t: 'Denver', q: 'Denver has its <b>own internet line</b> and no link to another office. There is no phone connection. Nobody else depends on it.', want: { wan: 'off', net: 'local', pstn: 'none' }, why: { wan: 'Is there a private line between Denver and another office?', net: 'Whose internet line does Denver use?', pstn: 'There is no phone connection. Teams calls inside the company do not need one.' }, note: 'The order does not matter here, because no other site depends on Denver.' },
    ],
    end: 'The fields are those of <b>Planning &gt; Network planner</b>, in the pane for a new network site.',
  },
  shell: {
    title: 'Try it: limit the media bit rate', tasks: [
      { id: '11a-read', t: 'Who is limited?', q: 'Show the name and the media bit rate of <b>every</b> meeting policy.', s: '# all policies, two properties\n', a: 'Get-CsTeamsMeetingPolicy | Select-Object Identity, MediaBitRateKb', need: ['Identity', 'MediaBitRateKb'], hint: 'Pipe the policies to <code>Select-Object</code> and name the two properties.', note: '50000 is the default, which is 50 Mbps in each direction. So nobody is limited in practice.' },
      { id: '11a-new', t: 'Set a limit', q: 'Field staff should use <b>at most 2,000 Kbps</b> each way, wherever they are. Make the meeting policy <b>Field Staff</b>.', s: 'New-CsTeamsMeetingPolicy ', a: 'New-CsTeamsMeetingPolicy -Identity "Field Staff" -MediaBitRateKb 2000', hint: 'The setting is <code>-MediaBitRateKb</code>, in kilobits per second.', note: 'Sound, video and video-based sharing together stay under 2,000 up and 2,000 down.' },
      { id: '11a-give', t: 'Assign it', q: 'Hugo travels a lot. Assign <b>Field Staff</b> to him: hugo.martin@contoso.com.', setup: 'New-CsTeamsMeetingPolicy -Identity "Field Staff" -MediaBitRateKb 2000', s: 'Grant-CsTeamsMeetingPolicy ', a: 'Grant-CsTeamsMeetingPolicy -Identity hugo.martin@contoso.com -PolicyName "Field Staff"', hint: '<code>-Identity</code> is the person, <code>-PolicyName</code> the policy.', note: 'The limit now follows Hugo to every network. For a single thin line, a roaming policy is better.' },
    ],
  },
  roam: { title: 'The same limit for one site (example)', q: '# 1. a policy for the thin line\nNew-CsTeamsNetworkRoamingPolicy -Identity "LowBandwidthSite" -AllowIPVideo $true -MediaBitRateKb 1000\n\n# 2. it belongs to a network site, not to a person\nSet-CsTenantNetworkSite -Identity "Warehouse" -NetworkRoamingPolicy "LowBandwidthSite"\n\n# 3. people without Enterprise Voice only follow it with this setting\nSet-CsTeamsMeetingPolicy -Identity Global -AllowNetworkConfigurationSettingsLookup $true' },
};

export default {
  id: '1-1a', minutes: 45, widgets: { netplan },
  summary: 'Work out how much bandwidth a site needs for Teams, find the line that is too small, and choose the right remedy. Plan several sites with Network planner.',
  sections: [
    { id: 'need', title: 'What one person needs', covers: [0], html: `
<p class="lede">Bandwidth is how much data a line carries in a second. Every sound, video, and shared screen in Teams is a <b>stream</b> with a known size.</p>
<div class="scroll"><table class="t stk">${head(RATE)}<tbody>
${row(RATE, '<b>Audio,</b> call or meeting', '10 / 10', '<b>58 / 58</b>', '76 / 76')}
${row(RATE, '<b>Video,</b> one to one', '150 / 150', '<b>1,500 / 1,500</b>', '4,000 / 4,000')}
${row(RATE, '<b>Video,</b> meeting', '150 / 200', '<b>2,500 / 4,000</b>', '4,000 / 4,000')}
${row(RATE, '<b>Screen sharing,</b> one to one', '200 / 200', '<b>1,500 / 1,500</b>', '4,000 / 4,000')}
${row(RATE, '<b>Screen sharing,</b> meeting', '250 / 250', '<b>2,500 / 2,500</b>', '4,000 / 4,000')}
</tbody></table></div>
<ul><li><b>Meeting video needs more down than up.</b> You send one face and receive many.</li>
<li><b>Video is the big one.</b> One person on video takes as much as about 70 phone calls.</li>
<li><b>The numbers are for one device.</b> Somebody who joins with a laptop and a phone counts twice.</li></ul>
<div class="callout trap"><b>Bits, not bytes</b> Kbps means kilobits per second. 1,000 Kbps are 1 Mbps, as on your internet contract. Older books show other values, such as 30 Kbps for audio.</div>
<h3>What each level gives you</h3>
<div class="scroll"><table class="t stk">${head(TIER)}<tbody>
${row(TIER, '<b>Video call</b>', 'Up to 240p', 'Up to 1080p, if the network permits', 'More detail, for large meetings, much motion, or lossy networks')}
${row(TIER, '<b>Screen sharing</b>', 'About 2 to 7.5 frames a second', '7.5 to 30 frames', '15 to 30 frames')}
${row(TIER, '<b>Large Gallery</b>', 'Up to 540p', 'Up to 1080p, if the network permits', 'Not stated')}
</tbody></table></div>
<div data-w="ask" data-d="askVideo"></div>
<details class="deep"><summary>Two more facts about video</summary><div><ul class="dense">
<li>With enough bandwidth, Teams goes up to 1080p and 30 frames a second.</li>
<li>HD video is possible with less than 1.5 Mbps.</li></ul></div></details>` },
    { id: 'site', title: 'From one person to a site', covers: [0], html: `
<p class="lede">A line does not care how many people work somewhere. It cares about the busiest minute of the week.</p>
<div data-w="worked" data-d="example"></div>
<h3>Town halls count differently</h3>
<p>In a large event, most people only watch. They receive one stream and send nothing.</p>
<ul><li><b>2 Mbps for each viewer</b> at a site, or <b>3 Mbps</b> for 1080p.</li>
<li><b>Organizers and presenters</b> take part, so they need the figures of the table above.</li>
<li><b>200 viewers in one office</b> are 400 Mbps down, all at the same second.</li></ul>
<div class="callout note"><b>eCDN</b> An enterprise content delivery network brings one copy of the stream into the building and shares it there. It helps streamed events, never ordinary meetings.</div>
<details class="deep"><summary>Events: which ones are streamed, and what an eCDN needs</summary><div><ul class="dense">
<li>The event option <b>Optimize for large audience</b> decides. Off, with up to 1,000 attendees, the event behaves like a meeting. Above 1,000 it is on and stays on.</li>
<li>Microsoft eCDN is on by default for people who organize events for large audiences. Certified partners are Hive, Kollective, and Ramp.</li>
<li><b>Silent testing</b> plays the load on the network before the event, without disturbing anybody.</li>
<li>Teams Enterprise covers 10,000 view-only attendees. With an Attendee Capacity Pack it is up to 100,000.</li>
<li>Older texts say <i>live events</i>. Today these are events and town halls.</li></ul></div></details>` },
    { id: 'plan', title: 'Find the line that is too small', covers: [0, 1], html: `
<p class="lede">Sites are often linked by a private line, the <b>WAN</b>. Then one site can fill the internet line of another.</p>
<div data-w="diagram" data-d="shared"></div>
<div data-w="ask" data-d="askEgress"></div>
<p><b>Your turn.</b> The upright mark on each bar is the part that Teams may use. In every goal, one decision is wrong.</p>
<div data-w="netplan"></div>` },
    { id: 'fix', title: 'Too little bandwidth: what helps', covers: [0], html: `
<p class="lede">First ask whether the line is always too small, or only for some people, some minutes, or one event.</p>
<div class="scroll"><table class="t stk">${head(FIX)}<tbody>
${row(FIX, '<b>Larger line, or local egress</b>', 'A site', 'Adds capacity, or takes traffic off a shared line', 'The sums exceed the line')}
${row(FIX, '<b>Media bit rate</b> in a meeting policy', 'A person, everywhere', 'Limits Kbps in each direction', 'Some people should always use less')}
${row(FIX, '<b>Network roaming policy</b>', 'A network site', 'Limits Kbps and video while the person is there', 'One site has a thin line')}
${row(FIX, '<b>Quality of Service (QoS)</b>', 'Network and clients', 'Lets voice go first. Adds nothing', 'The line is enough, but has bursts')}
${row(FIX, '<b>eCDN</b>', 'A site, streamed events only', 'Shares one stream in the building', 'Many viewers in one office')}
</tbody></table></div>
<h3>The media bit rate</h3>
<ul><li><b>Default 50,000 Kbps,</b> lowest value 30. For top quality, Microsoft suggests 10 Mbps.</li>
<li><b>Each direction for itself:</b> 2,000 means 2,000 up and 2,000 down.</li>
<li><b>One sum</b> for audio, video, and video-based sharing.</li>
<li><b>A ceiling, not a reservation.</b> It guarantees nothing.</li>
<li><b>250 Kbps</b> is the lowest limit where sound, video, and sharing all still work.</li></ul>
<div data-w="ask" data-d="askCap"></div>
<h3>The network roaming policy</h3>
<ul><li><b>It belongs to a network site,</b> a place that Teams knows by its subnets. You can never grant it to a user.</li>
<li><b>It replaces two settings</b> of the meeting policy at that site: IP video and media bit rate.</li>
<li><b>People without Enterprise Voice</b> also need <b>Network configuration lookup</b> in their meeting policy. It is off by default.</li>
<li><b>Clients:</b> Teams on Windows, and the Mac desktop app.</li></ul>
<div data-w="pscode" data-d="roam"></div>
<div data-w="pwsh" data-d="shell"></div>
<p>In the admin center, the limit is under <b>Meetings &gt; Meeting policies &gt; Audio &amp; video &gt; Media bit rate (Kbps)</b>.</p>
<div data-w="pick" data-d="fixes"></div>` },
    { id: 'planner', title: 'Network planner', covers: [1], html: `
<p class="lede">Describe your sites, and Network planner does this arithmetic for you. It is in the Teams admin center, under <b>Planning &gt; Network planner</b>.</p>
<ul><li><b>Persona:</b> a typical kind of user. Three come with the tool: <b>office worker, remote worker,</b> and <b>Teams Rooms system</b>.</li>
<li><b>Custom persona:</b> up to three of your own, such as people who only make calls. You choose what they may use.</li>
<li><b>Who may:</b> Global Administrator, Teams Administrator, or Teams Communications Administrator.</li></ul>
<h3>From start to report</h3>
<ol><li><b>Personas</b> tab: add a custom persona if you need one.</li>
<li><b>Network plan</b> tab: add a plan and open it.</li>
<li>Add the sites. Begin with sites that have their <b>own internet</b>, then those that depend on them.</li>
<li><b>Reports</b> tab: <b>Start a report</b>. The tool suggests 80% office workers and 20% remote workers. Correct that.</li>
<li>Select <b>Generate report</b>. What lacks bandwidth is <b>red</b>.</li>
<li>Teams may use <b>30%</b> of each line. Change the value, and select <b>Run report</b>.</li></ol>
<div data-w="form" data-d="planner"></div>
<h3>What you enter for a site</h3>
<ul class="dense"><li><b>Network users:</b> required.</li>
<li><b>Size of the WAN and of the internet line:</b> without them you get no recommendation.</li>
<li><b>Egress for internet:</b> local or remote. <b>Egress for the phone network (PSTN):</b> none, local, or remote.</li>
<li><b>Also:</b> subnets, ExpressRoute (a private line to Microsoft), and queue sizes for audio and video, if you use QoS queues.</li></ul>
<details class="deep"><summary>Microsoft's own example</summary><div>
<div class="scroll"><table class="t stk">${head(CASE)}<tbody>
${row(CASE, '<b>Seattle HQ</b>', '1,000', '25', 'Local', 'Local', '200 Mbps', '500 Mbps')}
${row(CASE, '<b>Kirkland</b>', '400', '10', 'Remote', 'Remote', '200 Mbps', 'None')}
${row(CASE, '<b>Denver</b>', '250', '50', 'Local', 'None', 'None', '150 Mbps')}
</tbody></table></div>
<ul class="dense"><li>Calling only is a custom persona with just audio on. Take these people out before you split the rest 80 to 20.</li>
<li>At 30%, Teams may use 150 Mbps in Seattle and 45 Mbps in Denver. Kirkland needs more bandwidth.</li>
<li>That article still names the menu Org-wide settings. The current menu is Planning.</li></ul></div></details>` },
    { id: 'limits', title: 'Size is not quality', covers: [0, 1], html: `
<p class="lede">A wide road can still be full of holes. The planner tells you about the width, and only a test finds the holes.</p>
<div data-w="ask" data-d="askPlanner"></div>
<ul><li><b>Latency:</b> how long a packet takes. High values make people talk over each other.</li>
<li><b>Packet loss:</b> packets that never arrive. Syllables are missing.</li>
<li><b>Jitter:</b> packets arrive at uneven intervals. Voices sound like a robot.</li></ul>
<div class="scroll"><table class="t stk">${head(GOAL)}<tbody>
${row(GOAL, '<b>Latency, one way</b>', 'Under 50 ms', 'Under 30 ms')}
${row(GOAL, '<b>Latency, there and back</b>', 'Under 100 ms', 'Under 60 ms')}
${row(GOAL, '<b>Packet loss</b> in any 15 seconds', 'Under 1%', 'Under 0.1%')}
${row(GOAL, '<b>Burst loss</b> in any 200 ms', 'Under 10%', 'Under 1%')}
${row(GOAL, '<b>Jitter</b> in any 15 seconds', 'Under 30 ms', 'Under 15 ms')}
${row(GOAL, '<b>Packets in the wrong order</b>', 'Under 0.05%', 'Under 0.01%')}
</tbody></table></div>
<p>The second column is stricter, because Wi-Fi and the office network still add their part.</p>
<h3>Which tool for which question</h3>
<div class="scroll"><table class="t stk">${head(TOOL)}<tbody>
${row(TOOL, '<b>Network planner</b>', 'How much bandwidth will each site need?', 'No, an estimate')}
${row(TOOL, '<b>Teams Network Assessment Tool</b>', 'Can this PC reach Teams, and how well?', 'Yes, test packets')}
${row(TOOL, '<b>Microsoft 365 network connectivity test</b>', 'Is the path from this place to Microsoft 365 well designed?', 'Yes, one test')}
${row(TOOL, '<b>Network connectivity page</b>', 'Which offices have trouble over time?', 'Yes, from real clients')}
${row(TOOL, '<b>Call Quality Dashboard</b>', 'How good were the real calls?', 'Yes, past calls')}
${row(TOOL, '<b>Advisor for Teams</b>', 'Is the tenant ready for a rollout, and who does what?', 'No')}
</tbody></table></div>
<p>So "estimate" and "before the rollout" point to the planner. "Measure" and "test" never do.</p>` },
  ],
  data,
  traps: [
    'The figures are per device, not per person, and in kilobits, not kilobytes.',
    'Recommended meeting video is 2,500 Kbps up and 4,000 down. The two are not equal.',
    'QoS decides who goes first. It adds no bandwidth.',
    'An eCDN helps town halls and other streamed events, not ordinary meetings.',
    'A network roaming policy belongs to a network site and cannot be granted to a user.',
    'The media bit rate limit does nothing for people who use Teams in a browser.',
    'Remote egress loads the WAN and also the internet line of the other site.',
    'Network planner estimates. It does not measure, test, or change anything.',
  ],
  cards: [
    ['How much does audio need at the Recommended level?', '58 Kbps up and 58 down.'],
    ['How much does meeting video need at the Recommended level?', '2,500 Kbps up and 4,000 Kbps down.'],
    ['How much does video need one to one, at the Recommended level?', '1,500 Kbps in both directions.'],
    ['How much does screen sharing in a meeting need, Recommended?', '2,500 Kbps in both directions.'],
    ['How much does best performance take for video or sharing?', '4,000 Kbps in both directions.'],
    ['One person joins from a laptop and a phone. How do you count?', 'As two devices.'],
    ['How much bandwidth does a town hall viewer need?', 'About 2 Mbps, or 3 Mbps for 1080p.'],
    ['What does an eCDN do?', 'It shares one copy of an event stream inside the building.'],
    ['What is silent testing?', 'A rehearsal of the load of a large event, before the event.'],
    ['What are the default and the lowest media bit rate?', '50,000 Kbps and 30 Kbps.'],
    ['Which clients ignore the media bit rate?', 'The Teams web client.'],
    ['What does a network roaming policy change?', 'IP video and media bit rate, while a client is at that network site.'],
    ['What do people without Enterprise Voice need for a roaming policy?', 'Network configuration lookup turned on in their meeting policy. It is off by default.'],
    ['Where is Network planner?', 'Teams admin center, Planning, Network planner.'],
    ['Which personas come with Network planner?', 'Office worker, remote worker, and Teams Rooms system.'],
    ['How many custom personas can you make?', 'Up to three.'],
    ['Which split does Network planner suggest?', '80% office workers and 20% remote workers.'],
    ['Which share of a line does Network planner allow by default?', '30%'],
    ['Who can use Network planner?', 'Global, Teams, and Teams Communications Administrators.'],
    ['Which sites do you create first in Network planner?', 'Those with their own internet connection.'],
    ['What are the targets from a PC to Microsoft?', 'Under 100 ms there and back, under 1% loss, under 30 ms jitter.'],
  ],
  quiz: [
    { q: 'At a site, 50 people are in Teams meetings with video at the same time. Use the Recommended level and ignore audio. How much bandwidth is needed?', o: ['75 Mbps up and 75 Mbps down', '125 Mbps up and 200 Mbps down', '200 Mbps up and 200 Mbps down', '125 Mbps up and 125 Mbps down'], a: 1, why: '50 x 2,500 Kbps up and 50 x 4,000 Kbps down. 75 Mbps would be the figure for one-to-one video, at 1,500 Kbps.' },
    { q: 'A call center has 200 agents. At most 100 are on audio calls at once. How much bandwidth do the calls need at the Recommended level?', o: ['About 11.6 Mbps in each direction', 'About 58 Mbps in each direction', 'About 1 Mbps in each direction', 'About 5.8 Mbps in each direction'], a: 3, why: 'Only calls at the same time count: 100 x 58 Kbps. 11.6 Mbps would count every employee.' },
    { q: 'A site has a 100 Mbps internet line. Company rules let Teams use 30%. The peak need is 45 Mbps down. What do you conclude?', o: ['It is too small, as 30 Mbps are allowed', 'The line is fine, since 45 is less than 100', 'The line is fine if you turn on QoS for voice', 'The line is too small only for a town hall'], a: 0, why: '30% of 100 is 30 Mbps, and 45 are needed. QoS would change the order of the packets, not the capacity.' },
    { q: 'Six hundred employees in one building will watch a town hall. The building has a 1 Gbps line. You need to avoid network problems, at the lowest cost. What should you do?', o: ['Order a second 1 Gbps internet line', 'Give the event traffic the highest QoS mark', 'Use an eCDN and run a silent test', 'Lower the media bit rate for the viewers'], a: 2, why: '600 x 2 Mbps exceed the line, and an eCDN shares one stream inside. QoS adds no capacity, and a second line costs far more.' },
    { q: 'A branch has a 20 Mbps line that fills up when staff use video. The same employees also work at headquarters, where quality must not change. What should you configure?', o: ['A lower media bit rate in their meeting policy', 'A network roaming policy for the branch site', 'A meeting policy that turns off their video', 'A custom persona for them in Network planner'], a: 1, why: 'A roaming policy applies while the client is at the site. A meeting policy follows the person to headquarters.' },
    { q: 'You assign a network roaming policy to a network site. Users without Enterprise Voice at that site still use the old limits. What is missing?', o: ['A direct assignment of the policy to each user', 'A Teams Premium license for each of the users', 'Quality of Service in the Teams meeting settings', 'Network configuration lookup for them'], a: 3, why: 'It is off by default, and only Enterprise Voice users do without it. A roaming policy can never be granted to a user.' },
    { q: 'You set the media bit rate to 500 Kbps for a group. A few members still use several Mbps in meetings. What is the most likely reason?', o: ['They join from the Teams web client', 'They join meetings of another company', 'They have more than one meeting policy', 'They share their screen and not video'], a: 0, why: 'The web client ignores the limit. Video-based sharing is inside the limit, and a person has only one meeting policy.' },
    { q: 'Before a rollout, you must show management how much Teams will load the network of five planned offices. Nobody uses Teams yet. Which tool do you use?', o: ['Call Quality Dashboard', 'Teams Network Assessment Tool', 'Network planner', 'Network connectivity page'], a: 2, why: 'It estimates from sites and personas. The dashboard needs real calls, and the assessment tool tests a path, not future demand.' },
    { q: 'A warehouse has 80 employees who only make voice calls. The planner report shows far too much bandwidth for the site. What should you do?', o: ['Set the allowed bandwidth from 30% to 50%', 'Create a custom persona with only audio', 'Move the 80 people to remote workers', 'Set the internet egress to remote'], a: 1, why: 'The standard personas include video. A larger share would only hide the wrong assumption.' },
    { q: 'In Network planner, one office has remote internet egress through headquarters. Which lines does its Teams traffic load?', o: ['Only the WAN between the two sites', 'Only the internet line of headquarters', 'Its own internet line and the WAN', 'The WAN and the headquarters internet line'], a: 3, why: 'The traffic crosses the WAN and then leaves through headquarters. So both lines need enough capacity.' },
    { q: 'You generated a report in Network planner. It lists the need of each site, but gives no recommendations. What did you probably leave out?', o: ['The capacity of the WAN and internet lines', 'A custom persona for each of the sites', 'The subnets and the address of each site', 'A license for each of the network users'], a: 0, why: 'Without capacity numbers, there is nothing to compare the need with. Subnets and custom personas are not needed for that.' },
    { q: 'Company policy says that Teams may use at most 20% of any line. What do you change in Network planner?', o: ['The capacity of each network site', 'The split between the personas', 'The allowed bandwidth in the report', 'The queue size for audio and video'], a: 2, why: 'The report starts with 30%. Set 20 and select Run report. Entering smaller lines would make the plan wrong.' },
    { q: 'Which two roles can use Network planner? (Choose two.)', o: ['Teams Communications Administrator', 'Reports Reader', 'Network Administrator', 'Teams Administrator', 'Teams Communications Support Engineer'], a: [0, 3], why: 'Global Administrator is the third one. Network Administrator sounds right, but it does not open this page.' },
    { q: 'Read the plan. Which line is too small, if Teams may use 30% of each line?', x: 'Site       Internet  Needs (down)\n---------  --------  ------------\nHQ         500 Mbps  140 Mbps\nBranch A   200 Mbps   65 Mbps\nBranch B   100 Mbps   28 Mbps', o: ['The line of HQ', 'The line of Branch A', 'The line of Branch B', 'None of the three'], a: 1, why: '30% gives 150, 60, and 30 Mbps. Only Branch A needs more than its part, although all three lines are larger than the need.' },
  ],
};
