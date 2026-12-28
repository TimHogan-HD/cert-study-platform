// Lesson 1.1b: ports and protocols, the path of a call, and the two network tests. The shops and test results are
// made up, the ports, ranges and limits are Microsoft's.
import { mediapath, nettest } from './fig-1-1b.js';
const row = (l, ...c) => `<tr>${c.map((x, i) => `<td${i ? ` data-l="${l[i]}"` : ''}>${x}</td>`).join('')}</tr>`;
const head = l => `<thead><tr>${l.map(x => `<th>${x}</th>`).join('')}</tr></thead>`;
const TWO = ['', 'Signaling', 'Media'], EP = ['Destination', 'Ports', 'Carries', 'Category'], CAT = ['Category', 'Example', 'How to treat it'], QS = ['', 'Ports on the client', 'DSCP mark', 'Class'], TOOL = ['', 'Assessment Tool', 'Connectivity test'], LIM = ['Check', 'Good', 'Finding when'], SB = ['Traffic', 'From', 'To', 'Port at the destination'], OPT = ['', 'The client marks', 'The router marks (access list)'];

const data = {
  start: {
    problem: 'At a new Contoso shop, chat works and calls connect. But every voice sounds like a robot. The firewall team says: "Port 443 is open, so Teams works." <b>What did they miss?</b>',
    idea: 'Live sound wants UDP and a short, direct path. If that is blocked, Teams takes a slower way over TCP 443, and nobody gets an error.',
    points: ['<b>Signaling</b> sets things up and can wait', '<b>Media</b> is the sound and picture, and cannot wait'],
    know: ['Name the ports and addresses that a firewall must allow for Teams', 'Predict which path the sound takes when something is blocked', 'Tell a client port from a port at Microsoft, and choose QoS marks', 'Choose the right network test and read its result'],
  },
  example: {
    title: 'One call sounds bad, another does not', q: 'Ben and Carla sit in the same shop. Their call to each other is clear. Meetings with the head office sound choppy. This case is made up.',
    rows: [
      ['Chat works, and calls connect.', ['Signaling is fine', 'So TCP 443 is open', 'It says nothing about media'], 'Ask which path the sound takes in each case.'],
      ['The call inside the shop is clear.', 'On the same network, the two PCs talk directly. The firewall never sees that sound.', 'Blame neither the PCs nor the Wi-Fi yet. Look at the way out.'],
      ['In the bad meeting, the client reports <b>TCP</b>.', ['Is the line too small?', 'Then Teams would still use UDP', 'It tries UDP first, so UDP must be blocked'], 'Allow UDP 3478 to 3481 to Microsoft\'s media addresses.'],
    ],
    end: 'signaling first, then media. If media runs over TCP, do not buy bandwidth. Open UDP.',
  },
  askUdp: {
    q: 'TCP repairs every lost packet, and UDP does not. Why does live sound still prefer UDP?',
    o: [
      ['UDP packets are encrypted, TCP packets are not', false, 'Teams encrypts its media on both. Think about time, not secrecy.'],
      ['UDP needs no open port in the firewall', false, 'It does need one, and that is often the problem. What does a repair cost in a live talk?'],
      ['A repaired packet arrives too late to be heard', true, 'The moment has passed. TCP also holds back the packets behind it, so one loss delays many. A tiny gap is easier to hide.'],
      ['TCP cannot carry sound or video at all', false, 'It can, as the fallback shows. Why does that sound worse?'],
    ],
  },
  askVpn: {
    q: 'A home worker\'s laptop sends all traffic through the company VPN. The calls are poor. The security team agrees to one exception. Which one helps most, with the least change?',
    o: [
      ['Send all Microsoft 365 traffic outside the VPN', false, 'It would help, but it changes far more than needed. Which part of Teams cannot stand a detour?'],
      ['Send only Teams media outside the VPN', true, 'That is a split tunnel for the media addresses. Chat and files can stay in the tunnel, because half a second does not matter to them.'],
      ['Mark the voice packets in the office network', false, 'Marks help inside your own network. Where is this laptop?'],
      ['Send only the chat outside the VPN', false, 'Chat is happy in the tunnel. What suffers from a longer way?'],
    ],
  },
  askSource: {
    q: 'An administrator allows UDP to the destination ports 50,000 to 50,059 at Microsoft. The sound still runs over TCP. Why?',
    o: [
      ['These are the ports where the client starts', true, 'They are source ports on your PCs. Microsoft listens on 3478 to 3481. A firewall rule needs the destination, and a QoS rule often uses the source.'],
      ['The range must begin at port 49,152', false, 'Some virtual desktops use such ports. But which ports does an ordinary client talk to at Microsoft?'],
      ['The rule needs TCP as well as UDP', false, 'Then it would allow more of the wrong ports. At which end of the connection are these numbers used?'],
      ['Teams must be restarted after each new rule', false, 'A restart changes nothing here. At which end of the connection are these numbers used?'],
    ],
  },
  askTool: {
    q: 'You run <code>NetworkAssessmentTool.exe</code> without a switch at a new site. Everything is reported as successful. Two days later, calls are choppy at noon. How can both be true?',
    o: [
      ['The tool tests only chat and sign-in', false, 'It tests the media relay too, on UDP 3478 to 3481. What did it not measure?'],
      ['The result was sent to Microsoft and not to you', false, 'The result is a text file on that PC. Think about what the test asks.'],
      ['The tool must be run from a server', false, 'A PC at the site is the right place. What is the difference between reachable and good?'],
      ['It tested if the doors are open, not the quality', true, 'Without a switch, it is a yes or no for each port, at one moment. For loss and jitter, use <b>/qualitycheck</b>, at different times of the day.'],
    ],
  },
  recall: { id: '11b', items: [
    ['Why can Teams sound bad although port 443 is open?', 'Port 443 carries signaling. If UDP is blocked, media falls back to TCP 443. It waits for lost packets, so voices break up.'],
    ['Which ports does Teams media need, and what is each one for?', ['UDP, at Microsoft:', '3478 to find the path (STUN)', '3479 audio', '3480 video', '3481 screen sharing']],
    ['How do two clients find the path for a call?', 'Each lists its local, public and relay address. They swap the lists and test the pairs. The best pair that works carries the media.'],
    ['Why should Teams media not go through VPN, proxy or inspection?', 'Each adds distance or work to every packet. The media is encrypted already, so inspection finds nothing to read.'],
    ['Which test do you choose?', ['It depends on the question:', 'Are the Teams ports open? Assessment Tool, no switch', 'How good is the path? The same tool with /qualitycheck', 'Is the way to all of Microsoft 365 well designed? Connectivity test']],
  ] },
  ice: {
    title: 'The search, step by step', rows: [
      ['1', 'Set up', 'The caller signals over <b>TCP 443</b>. The other person\'s Teams rings.', '#3451d1'],
      ['2', 'Collect addresses', 'Each client lists its local address, its public address as seen from outside, and an address at a Microsoft relay.', '#0e9f8e'],
      ['3', 'Swap and test', 'The two exchange the lists and try the pairs.', '#0e9f8e'],
      ['4', 'Best: direct', '<b>UDP</b> from PC to PC. This is normal when both are in the same network.', '#1a7f4b'],
      ['5', 'Next: through the relay', '<b>UDP 3478 to 3481</b> to Microsoft, and from there to the other person. This is usual when one of them is outside.', '#1a7f4b'],
      ['6', 'Last: TCP 443', 'If UDP is blocked. The call connects, and the quality suffers.', '#c8333b'],
    ],
    end: 'The sound comes back on the same path. This search is called ICE, Interactive Connectivity Establishment.',
  },
  ports: {
    title: 'At which end is this port?', buckets: ['On the client', 'At Microsoft'], items: [
      ['UDP 3479, audio', 'At Microsoft', 'The media servers listen on 3478 to 3481.'],
      ['UDP 50,000 to 50,019, audio', 'On the client', 'Client audio starts from this range.'],
      ['UDP 3481, screen sharing', 'At Microsoft', 'The media servers listen on 3478 to 3481.'],
      ['TCP 443, chat', 'At Microsoft', 'The names of Teams answer on 443.'],
      ['UDP 50,020 to 50,039, video', 'On the client', 'Client video starts from this range.'],
      ['UDP 3478, finding the path', 'At Microsoft', 'STUN is answered on 3478.'],
      ['UDP 50,040 to 50,059, sharing', 'On the client', 'Client sharing starts from this range.'],
    ],
  },
  netqos: { title: 'On each Windows PC (example for audio)', q: 'New-NetQosPolicy -Name "Teams Audio" -AppPathNameMatchCondition "ms-teams.exe" -IPProtocolMatchCondition Both -IPSrcPortStartMatchCondition 50000 -IPSrcPortEndMatchCondition 50019 -DSCPAction 46 -NetworkProfile All' },
  shell: {
    title: 'Try it: turn on marks and fixed ports', tasks: [
      { id: '11b-look', t: 'How is it now?', q: 'Show whether QoS marking is on, and whether the port ranges are fixed.', s: '# read the meeting configuration\n', a: 'Get-CsTeamsMeetingConfiguration | Select-Object EnableQoS, ClientMediaPortRangeEnabled', need: ['EnableQoS', 'ClientMediaPortRangeEnabled'], hint: 'The command is <code>Get-CsTeamsMeetingConfiguration</code>. The properties are <code>EnableQoS</code> and <code>ClientMediaPortRangeEnabled</code>.', note: 'Both are False. Teams then takes any port from 1024 to 65535, and no rule for ports can match.' },
      { id: '11b-on', t: 'Turn it on', q: 'Turn on <b>marking</b> and the <b>fixed port ranges</b>. The ranges themselves can stay as they are.', s: 'Set-CsTeamsMeetingConfiguration -Identity Global ', a: 'Set-CsTeamsMeetingConfiguration -Identity Global -EnableQoS $true -ClientMediaPortRangeEnabled $true', hint: 'Two settings, both <code>$true</code>.', note: 'This is only the Teams side. The PCs and the network need their own rules.' },
      { id: '11b-range', t: 'More room', q: 'Sound drops for some users of a shared desktop server. <b>Give audio 40 ports</b>, starting at 51000, so that it does not touch the video range.', s: 'Set-CsTeamsMeetingConfiguration -Identity Global ', a: 'Set-CsTeamsMeetingConfiguration -Identity Global -ClientAudioPort 51000 -ClientAudioPortRange 40', hint: '<code>-ClientAudioPort</code> is the first port. <code>-ClientAudioPortRange</code> is a <b>number of ports</b>, not the last one.', note: 'Audio now uses 51000 to 51039. Every QoS rule for audio must change with it.' },
    ],
  },
  tests: {
    title: 'Five test reports', items: [
      { t: 'Shop 3', q: 'You ran the Assessment Tool <b>without a switch</b>, before the shop opens. The output is shortened.', out: 'UDP        port 3478   reachable\nUDP        port 3479   reachable\nUDP        port 3480   reachable\nUDP        port 3481   reachable\nFullTLS    port 443    reachable\nHTTPS      port 443    reachable\nService verifications completed\nsuccessfully.',
        find: [['The path is open for media', true], ['The quality of calls is good', false, 'Look for loss, latency or jitter. Is any of them in this output?'], ['Only the TCP fallback works', false, 'Read the first four lines again.']],
        act: [['Open the shop, the test is complete', false, 'The doors are open. Do you know how good the way is?'], ['Run it again with /qualitycheck', true], ['Allow UDP 3478 to 3481', false, 'These ports are reachable already.']], ok: 'Reachable is the first half. The quality check measures the second half.' },
      { t: 'Shop 17', q: 'A <b>quality check</b> at a shop with choppy meetings. One typical line of the result:', out: '2026-12-15 16:05:10\nLoss Rate: 3.8\nLatency:   184\nJitter:    46\nProtocol:  HTTPS\nRemote IP: 52.114.149.101:443',
        find: [['The Wi-Fi of the shop is too weak', false, 'It could add to this. But one line tells you more: which protocol did the tool end up with?'], ['Microsoft\'s relay is out of order', false, 'The tool reached it. Look at how.'], ['UDP is blocked on the way out', true]],
        act: [['Allow UDP 3478 to 3481 to Microsoft', true], ['Order a larger internet line', false, 'A full line would still show UDP here. What does the protocol tell you?'], ['Allow TCP 443 to Microsoft', false, 'The tool used 443 for this very test, so it is open.']], ok: 'The tool tries UDP first. Any other protocol in the result means that UDP did not get through.' },
      { t: 'Shop 22', q: 'Two quality checks at the same time: one PC on <b>Wi-Fi</b>, one connected by cable at the <b>edge</b> of the network.', out: '             Wi-Fi PC    Edge PC\nLoss Rate    2.6         0\nLatency      74          31\nJitter       52          6\nProtocol     UDP         UDP',
        find: [['The internet line is too small', false, 'The edge PC uses the same internet line. How are its values?'], ['The trouble is inside the shop', true], ['UDP is blocked for the Wi-Fi', false, 'Read the last line of the table.']],
        act: [['Improve the Wi-Fi, then test again', true], ['Ask the provider for a new line', false, 'The way from the edge to Microsoft is within the strict limits.'], ['Turn off QoS in the admin center', false, 'QoS does not cause loss. Where does the bad part of the way begin?']], ok: 'Compare the two places. What is good at the edge and bad at the desk is made in between.' },
      { t: 'Support', q: 'The <b>Microsoft 365 connectivity test</b> for the support center in Portland. All apps feel slow there. Shortened:', out: 'Your location        Portland, OR\nNetwork egress       Dallas, TX\nDistance to egress   1,630 miles   (!)\nVPN                  none          ok\nTLS certificate      Microsoft     ok\nTeams packet loss    0.2%          ok\nTeams latency        128 ms        (!)',
        find: [['A VPN slows down the office', false, 'The report says that there is none.'], ['The traffic takes a long detour', true], ['A proxy opens the encrypted traffic', false, 'The certificate comes from Microsoft, so nobody opened it.']],
        act: [['Open UDP 3478 to 3481', false, 'The loss and latency of Teams were measured, so its media gets through. What makes the way long?'], ['Move the office to a new persona', false, 'That changes a plan, not the path. What makes the way long?'], ['Give the office a local internet exit', true]], ok: 'A distance above 500 miles is a finding. The Assessment Tool would show the latency, but not the reason.' },
      { t: 'Head office', q: 'The same connectivity test at the head office. Shortened:', out: 'Distance to egress   4 miles       ok\nVPN                  none          ok\nTeams packet loss    0.1%          ok\nTeams latency        38 ms         ok\nTLS certificate      Contoso Proxy (!)\n  teams.microsoft.com',
        find: [['The certificate of Teams has expired', false, 'Look at who issued it. Is that Microsoft?'], ['The office is too far from Microsoft', false, 'The distance and the latency are fine.'], ['A proxy opens the encrypted traffic', true]],
        act: [['Install the proxy certificate again', false, 'Then everybody trusts the proxy, and it still opens the traffic. Is that what you want for Teams?'], ['Exempt Microsoft 365 from inspection', true], ['Block teams.microsoft.com', false, 'Then nobody can use Teams.']], ok: 'The certificate must be Microsoft\'s. Any other name means that a device in between opens the traffic.' },
    ],
    end: 'The numbers are made up. The limits are Microsoft\'s: loss under 1%, latency under 100 ms, jitter under 30 ms.',
  },
};

export default {
  id: '1-1b', minutes: 50, widgets: { mediapath, nettest },
  summary: 'Know which ports and addresses Teams needs, predict the path of a call when something is blocked, and test a site with the right tool.',
  sections: [
    { id: 'ports', title: 'Two kinds of traffic, two rules', covers: [0], html: `
<p class="lede">Teams sends two very different things over the network. Keep them apart, and the port list makes sense.</p>
<div class="scroll"><table class="t stk">${head(TWO)}<tbody>
${row(TWO, '<b>Carries</b>', 'Sign-in, chat, presence, the set-up of calls', 'Sound, video, screen sharing')}
${row(TWO, '<b>Wants</b>', 'To be complete', 'To be on time')}
${row(TWO, '<b>Uses</b>', '<b>TCP 443</b>', '<b>UDP 3478 to 3481</b>')}
${row(TWO, '<b>If blocked</b>', 'Nothing works', 'Teams falls back to TCP 443, and sounds bad')}
</tbody></table></div>
<div data-w="ask" data-d="askUdp"></div>
<h3>What the firewall must allow</h3>
<div class="scroll"><table class="t stk">${head(EP)}<tbody>
${row(EP, '<b><code>52.112.0.0/14</code>, <code>52.122.0.0/15</code>, <code>2603:1063::/38</code></b>', 'UDP 3478, 3479, 3480, 3481', 'Media', 'Optimize')}
${row(EP, '<b><code>*.teams.microsoft.com</code>, <code>*.teams.cloud.microsoft</code>, <code>*.lync.com</code></b>', 'TCP 443 and 80, UDP 443', 'Signaling, chat, fallback for media', 'Allow')}
${row(EP, '<b><code>*.cloud.microsoft</code>, <code>*.static.microsoft</code>, <code>*.usercontent.microsoft</code></b>', 'TCP 443, UDP 443', 'The newer shared Microsoft 365 names', 'Default')}
${row(EP, '<b><code>*.skype.com</code></b>', 'TCP 443 and 80', 'Older services', 'Default')}
</tbody></table></div>
<ul class="dense"><li><b>3478</b> finds the path. This is called STUN.</li><li><b>3479</b> is audio.</li><li><b>3480</b> is video.</li><li><b>3481</b> is screen sharing.</li></ul>
<details class="deep"><summary>The rest of the list, and special cases</summary><div><ul class="dense">
<li>Also required: <code>aka.ms</code>, <code>*.keydelivery.mediaservices.windows.net</code>, and <code>*.streaming.mediaservices.windows.net</code>, on TCP 443. Optional, for device updates: <code>adl.windows.com</code>, TCP 443 and 80.</li>
<li>The list changes every month. New entries appear 30 days ahead. Read them from Microsoft's web service, not from an old document.</li>
<li><b>WebSocket</b> connections carry chat, presence, and call notifications. If they are blocked, Teams asks again and again over HTTP, which costs bandwidth and time.</li>
<li>With VDI, some desktops send media to <b>UDP 49152 to 53247</b> at Microsoft. Allow that too, or calls may not start.</li>
<li><b>NAT</b> lets many PCs share a public address. Keep its UDP mappings stable during a call, and give it enough ports.</li>
<li><b>Federation with Skype for Business Server</b> uses the DNS record <code>_sipfederationtls._tcp</code>. It points to <code>sipfed.online.lync.com</code>, port <b>5061</b>, priority 100, weight 1.</li></ul></div></details>` },
    { id: 'path', title: 'How a call finds its path', covers: [0], html: `
<p class="lede">Teams does not simply connect. It tries several ways and takes the best one that works. That is why a blocked port shows no error.</p>
<div data-w="steps" data-d="ice"></div>
<ul><li><b>Meetings</b> skip the search for a direct way. Everybody connects to a Microsoft server, in the region where the <b>first participant</b> joined.</li>
<li><b>Town hall viewers</b> receive a stream over <b>TCP 443</b>. For them, blocked UDP makes no difference.</li></ul>
<div data-w="worked" data-d="example"></div>` },
    { id: 'direct', title: 'Straight out, and untouched', covers: [0], html: `
<p class="lede">An open port is not enough. Each device that media passes on the way costs time, and there is little to win from it.</p>
<div class="scroll"><table class="t stk">${head(CAT)}<tbody>
${row(CAT, '<b>Optimize</b>', 'Media, UDP 3478 to 3481', 'Straight to the internet at each site. No VPN, no proxy, no inspection')}
${row(CAT, '<b>Allow</b>', '<code>*.teams.microsoft.com</code>, TCP 443', 'Direct where possible. No TLS inspection, no sign-in at a proxy')}
${row(CAT, '<b>Default</b>', '<code>aka.ms</code>, <code>*.skype.com</code>', 'Like any other web traffic')}
</tbody></table></div>
<ul><li><b>VPN:</b> use a <b>split tunnel</b>, so that Teams media leaves from home directly.</li>
<li><b>TLS inspection:</b> a proxy opens encrypted traffic, reads it, and encrypts it again. Exempt Teams.</li>
<li><b>Proxy:</b> not recommended for Teams.</li></ul>
<div data-w="ask" data-d="askVpn"></div>
<h3>Your own phone line: Direct Routing</h3>
<p>With Direct Routing, a <b>session border controller (SBC)</b> joins your phone line to Teams. It needs rules of its own:</p>
<ul><li><b>Signaling</b> from the SBC to Microsoft: TLS on port <b>5061</b>.</li>
<li><b>Media</b> from the SBC to Microsoft: UDP <b>3478 to 3481</b> and <b>49152 to 53247</b>.</li>
<li><b>Addresses:</b> <code>52.112.0.0/14</code> and <code>52.120.0.0/14</code>. That is wider than the list for clients.</li></ul>
<h3>Now decide yourself</h3>
<p>Six rules decide six paths. Find what is wrong in each case, and change nothing else.</p>
<div data-w="mediapath"></div>
<details class="deep"><summary>All ports for Direct Routing, and proxy exceptions for town halls</summary><div>
<div class="scroll"><table class="t stk">${head(SB)}<tbody>
${row(SB, '<b>Signaling</b>', 'Microsoft', 'SBC', 'The one you set on the SBC')}
${row(SB, '<b>Signaling</b>', 'SBC', 'Microsoft', '<b>5061</b>')}
${row(SB, '<b>Media</b>', 'Microsoft', 'SBC', 'The range you set on the SBC')}
${row(SB, '<b>Media</b>', 'SBC', 'Microsoft', '3478 to 3481, 49152 to 53247')}
${row(SB, '<b>Media bypass, direct</b>', 'Client, ports 50,000 to 50,019', 'Public address of the SBC', 'The range you set on the SBC')}
${row(SB, '<b>Media bypass, by relay</b>', 'SBC', 'Microsoft relay', '50,000 to 59,999, 3478 to 3481')}
</tbody></table></div>
<ul class="dense"><li><b>Media bypass</b> sends sound straight between client and SBC, not through Microsoft.</li>
<li>The SBC contacts <code>sip.pstnhub.microsoft.com</code> first, then <code>sip2</code>, then <code>sip3</code>.</li>
<li>Allow at least two media ports for each call at the same time.</li>
<li>For town hall streams, let these bypass proxy and inspection: <code>*.ml.cdn.office.net</code>, <code>*.ml.teams.microsoft.com</code>, <code>*.ml.communications.svc.cloud.microsoft</code>, <code>*.ml.communications.svc.static.microsoft</code>.</li></ul></div></details>` },
    { id: 'qos', title: 'Quality of Service: who goes first', covers: [0], html: `
<p class="lede">When a line is full for a moment, packets wait in a queue. Quality of Service (QoS) lets voice go to the front, like an ambulance.</p>
<div class="scroll"><table class="t stk">${head(QS)}<tbody>
${row(QS, '<b>Audio</b>', '50,000 to 50,019', '<b>46</b>', 'EF, Expedited Forwarding')}
${row(QS, '<b>Video</b>', '50,020 to 50,039', '<b>34</b>', 'AF41')}
${row(QS, '<b>App and screen sharing</b>', '50,040 to 50,059', '<b>18</b>', 'AF21')}
${row(QS, '<b>Calling and meeting signaling</b>', '50,070 to 50,089, fixed', '<b>40</b>', 'CS5')}
</tbody></table></div>
<p><b>DSCP</b> is a number in each packet that says how urgent it is. Your switches and routers must be set to respect it.</p>
<div data-w="ask" data-d="askSource"></div>
<div data-w="sorter" data-d="ports"></div>
<h3>It takes three steps, not one</h3>
<ol><li><b>Teams:</b> turn on marks and fix the port ranges, for the whole company.</li>
<li><b>PCs:</b> on Windows, a policy from Intune or Group Policy adds the marks.</li>
<li><b>Network:</b> the routers put marked packets first.</li></ol>
<div data-w="pwsh" data-d="shell"></div>
<p>In the admin center, both switches are under <b>Meetings &gt; Meeting settings &gt; Network</b>: the QoS markers, and <b>Specify port ranges</b>.</p>
<div data-w="pscode" data-d="netqos"></div>
<div class="callout trap"><b>The program is ms-teams.exe</b> Old guides say Teams.exe. A rule with the old name matches nothing now, and the marks quietly disappear on Windows.</div>
<details class="deep"><summary>Mac and phones, where to mark, and how to check</summary><div>
<div class="scroll"><table class="t stk">${head(OPT)}<tbody>
${row(OPT, '<b>Works for</b>', 'Managed devices', 'Every device')}
${row(OPT, '<b>Covers</b>', 'The way from the PC on', 'Only from the router on')}
${row(OPT, '<b>Effort</b>', 'A policy for each platform', 'Easiest and most reliable, says Microsoft')}
</tbody></table></div>
<ul class="dense"><li>Use both where you can.</li>
<li>Mac, iPhone, and Android have fixed marks: audio EF, but video <b>and</b> sharing AF41. Browsers use changing ports.</li>
<li><b>Automatically use any available ports</b> means 1024 to 65535. Rules for ports then stop working.</li>
<li>Ranges must not overlap, and should lie next to each other. Too few ports, and calls drop. The admin center cannot set other DSCP values.</li>
<li>Intune: a custom profile with <code>./Device/Vendor/MSFT/NetworkQoSPolicy/TeamsAudio/...</code>, assigned to a <b>device</b> group. Group Policy: Computer Configuration, Windows Settings, Policy-based QoS.</li>
<li>Check with <code>gpresult</code> and the key <code>HKLM\\Software\\Policies\\Microsoft\\Windows\\QoS</code>. Then capture packets at the edge of the network, to see if the marks survive.</li></ul></div></details>` },
    { id: 'tools', title: 'Two tests, two questions', covers: [1], html: `
<p class="lede">Test from a PC at the site, before the rollout or after a complaint. Use the <b>Teams Network Assessment Tool</b> or the <b>Microsoft 365 network connectivity test</b>.</p>
<div class="scroll"><table class="t stk">${head(TOOL)}<tbody>
${row(TOOL, '<b>Question</b>', 'Can this PC reach Teams media, and how well?', 'Is the way from here to all of Microsoft 365 well designed?')}
${row(TOOL, '<b>What it is</b>', 'A command-line program for Windows', 'A web page, plus a Windows app for the advanced tests')}
${row(TOOL, '<b>Covers</b>', 'Teams calls only', 'Exchange, SharePoint, Teams, Copilot, DNS, VPN, proxy, certificates')}
${row(TOOL, '<b>Measures Teams</b>', 'Each port and protocol. Loss, latency, jitter for 300 seconds or longer', 'Loss, latency, jitter in a call of 10 seconds')}
${row(TOOL, '<b>Gives advice</b>', 'No', 'Yes, such as a distant internet exit')}
${row(TOOL, '<b>Result</b>', 'Files on that PC', 'On screen. In the admin center, <b>if you are signed in</b>')}
</tbody></table></div>
<h3>The Assessment Tool has two modes</h3>
<ul><li><b><code>NetworkAssessmentTool.exe</code></b> checks connectivity: is each port open? It tries the relay over UDP, TLS, and HTTPS, and then the Teams services.</li>
<li><b><code>NetworkAssessmentTool.exe /qualitycheck</code></b> measures quality: loss, latency, and jitter, about every 5 seconds for 300 seconds.</li>
<li><b>Protocol</b> is the most useful word in the result. The tool tries UDP first, so anything else means that UDP is blocked.</li></ul>
<div data-w="ask" data-d="askTool"></div>
<h3>What the connectivity test looks for</h3>
<div class="scroll"><table class="t stk">${head(LIM)}<tbody>
${row(LIM, '<b>Teams packet loss</b>', 'Under 1%', '1% or more')}
${row(LIM, '<b>Teams latency</b>, over UDP', 'Under 100 ms', '100 ms or more')}
${row(LIM, '<b>Teams jitter</b>, over UDP', 'Under 30 ms', '30 ms or more')}
${row(LIM, '<b>Distance</b> to internet exit, proxy, or DNS server', 'Close by', 'More than <b>500 miles</b> (800 km)')}
${row(LIM, '<b>VPN</b>', 'None, or split tunnel', 'Microsoft 365 goes through the tunnel')}
${row(LIM, '<b>TLS certificate</b>', 'From Microsoft', 'From anybody else: inspection')}
${row(LIM, '<b>Extra delay when the line is busy</b>', 'Under 100 ms', '100 ms or more')}
${row(LIM, '<b>Neighbors in the same city</b>', 'You are as fast', '10% or more of them are faster')}
</tbody></table></div>
<details class="deep"><summary>Using the Assessment Tool</summary><div><ul class="dense">
<li>It installs to <code>%ProgramFiles(x86)%\\Microsoft Teams Network Assessment Tool</code>, for Windows 8 or later. <code>Usage.docx</code> explains it.</li>
<li>Results are in <code>%LocalAppData%\\Microsoft Teams Network Assessment Tool</code>: <code>service_connectivity_check_results.txt</code> and <code>quality_check_results.csv</code>. Times are in UTC.</li>
<li>For a longer run, change <code>MediaDuration</code> in <code>NetworkAssessmentTool.exe.config</code>. Test for at least a week, at different times.</li>
<li>One copy for each PC. It is <b>not a load test</b>. It uses the client ports 50,000 to 50,019.</li>
<li>Windows Server needs Desktop Experience. The N and KN editions need the Media Feature Pack.</li></ul></div></details>
<details class="deep"><summary>Using the connectivity test</summary><div><ul class="dense">
<li>Open <code>https://connectivity.m365.cloud.microsoft</code> at the site, set the location, and select <b>Run test</b>. Then open the downloaded app. Older texts name connectivity.office.com.</li>
<li>The app needs the .NET 6.0 Runtime. Installing that takes local administrator rights. It also needs TCP 443 to <code>connectivity.service.signalr.net</code>.</li>
<li>Results are on the tabs <b>Summary</b> and <b>Details</b>. Reports expire after <b>90 days</b>.</li>
<li>Sharing inside the company is on by default. A public link is off by default, and not offered in GCC.</li>
<li>From the command line: <code>MicrosoftConnectivityTest.exe -testlist all -filepath C:\\Temp</code>. It writes JSON files and <b>never uploads to the tenant</b>.</li>
<li>For a schedule, an empty file <code>Microsoft-365-Network-Connectivity-Test-EULA-accepted.txt</code> in the working folder accepts the license terms.</li>
<li>For Copilot, a latency above 250 ms may feel slow.</li></ul></div></details>` },
    { id: 'read', title: 'Read the result', covers: [1], html: `
<p class="lede">First find the line that is out of place. Then ask what could cause exactly that, and nothing else.</p>
<ul><li><b>Protocol is not UDP:</b> a port is closed.</li>
<li><b>Bad at the desk, good at the edge:</b> your own network.</li>
<li><b>Bad at the edge too:</b> the internet line, or the way to Microsoft.</li></ul>
<div data-w="nettest" data-d="tests"></div>
<div class="callout note"><b>Good at the edge is stricter</b> There, Microsoft asks for under 60 ms there and back, under 0.1% loss, and under 15 ms jitter. Wi-Fi still has to be added.</div>
<ul><li><b>Neither test fills the line.</b> A small line can pass at 7:00 and fail at 9:00. Lesson 1.1a sizes it.</li>
<li><b>Nobody sees an anonymous test.</b> Sign in when the result should reach the Microsoft 365 admin center, under <b>Health &gt; Network connectivity</b>.</li></ul>` },
  ],
  data,
  traps: [
    'With UDP blocked, Teams still works over TCP 443. It only sounds bad, so nobody suspects the firewall.',
    '3478 to 3481 are ports at Microsoft. 50,000 to 50,059 are ports on the client.',
    'Turning on QoS in the admin center does not mark packets on Windows and does not set up the network.',
    'QoS rules for Windows need ms-teams.exe. Teams.exe matches nothing now.',
    'Split tunneling sends only Teams media outside the VPN. Chat may stay inside.',
    'NetworkAssessmentTool.exe without a switch tests ports. Only /qualitycheck measures quality.',
    'An anonymous connectivity test, or one from the command line, never reaches the admin center.',
    'A passed test does not prove capacity. Neither tool puts load on the line.',
  ],
  cards: [
    ['Which ports does Teams media use at Microsoft?', 'UDP 3478, 3479, 3480, and 3481.'],
    ['What are 3478, 3479, 3480, and 3481 for?', 'STUN, audio, video, and screen sharing, in this order.'],
    ['Which address ranges does client media need?', '52.112.0.0/14 and 52.122.0.0/15, and 2603:1063::/38 for IPv6.'],
    ['What carries sign-in, chat, and the set-up of calls?', 'TCP 443. That is signaling.'],
    ['What happens when UDP is blocked?', 'Media falls back to TCP 443. Calls connect, but the quality suffers.'],
    ['Which three endpoint categories does Microsoft use?', 'Optimize, Allow, and Default. Teams media is Optimize.'],
    ['How should a VPN treat Teams media?', 'Split tunnel: media goes straight to the internet.'],
    ['Which path does a call between two PCs in one network take?', 'Directly from PC to PC, over UDP.'],
    ['Where does a meeting run?', 'On a Microsoft server in the region where the first participant joined.'],
    ['Which client ports and mark does audio have?', '50,000 to 50,019, DSCP 46, Expedited Forwarding.'],
    ['Which client ports and mark does video have?', '50,020 to 50,039, DSCP 34, AF41.'],
    ['Which client ports and mark does screen sharing have on Windows?', '50,040 to 50,059, DSCP 18, AF21.'],
    ['Which mark does Teams signaling get?', 'DSCP 40, CS5, from ports 50,070 to 50,089.'],
    ['Where do you turn on QoS markers in Teams?', 'Meetings, Meeting settings, Network. Or EnableQoS in Set-CsTeamsMeetingConfiguration.'],
    ['Which signaling port does an SBC use toward Microsoft?', '5061, with TLS.'],
    ['What does NetworkAssessmentTool.exe do without a switch?', 'It checks if ports and services are reachable.'],
    ['What does /qualitycheck do?', 'It measures loss, latency, and jitter for 300 seconds, about every 5 seconds.'],
    ['The tool shows a protocol other than UDP. What does it mean?', 'UDP is blocked. The tool always tries it first.'],
    ['When does a connectivity test reach the admin center?', 'When you run it on the web page, signed in.'],
    ['At which distance is a far internet exit reported?', 'More than 500 miles, or 800 km.'],
    ['A certificate in the test is not from Microsoft. What does it mean?', 'A device on the way opens the traffic: TLS inspection.'],
    ['How long does the connectivity test keep a report?', '90 days.'],
  ],
  quiz: [
    { q: 'At a new branch, users can sign in and chat. Meetings connect, but the sound is robotic. The client shows that media uses TCP. What should you do?', o: ['Double the capacity of the internet line', 'Allow TCP port 443 to all Teams addresses', 'Allow UDP 3478 to 3481 to the Teams ranges', 'Turn on QoS markers in the meeting settings'], a: 2, why: 'Teams uses TCP for media only when UDP does not get through. More bandwidth or QoS would not change that, and 443 is clearly open.' },
    { q: 'Which UDP port at Microsoft receives the audio of Teams clients?', o: ['3478', '3479', '3480', '3481'], a: 1, why: '3478 is STUN, 3479 audio, 3480 video, and 3481 sharing. 3478 is tempting because the search for the path starts there.' },
    { q: 'Home workers use a VPN that carries all of their traffic. Their Teams calls are poor. Company data must stay in the VPN. What do you recommend?', o: ['A split tunnel for the Teams media ranges', 'QoS markers on the switches in the office', 'A second VPN server in the same office', 'Teams on the web instead of the desktop app'], a: 0, why: 'Only media leaves the tunnel, and it is encrypted anyway. Marks in the office do not reach the home line.' },
    { q: 'You write a QoS rule on a router that recognizes Teams audio by the port of the sending client. Which range do you use?', o: ['UDP 3478 to 3481', 'UDP 50,020 to 50,039', 'UDP 49,152 to 53,247', 'UDP 50,000 to 50,019'], a: 3, why: 'Client audio starts from this range. 3478 to 3481 are the ports at Microsoft, and 50,020 to 50,039 are video.' },
    { q: 'After the move to the current Teams client, voice packets from Windows laptops carry no DSCP mark. Macs are fine. What should you change?', o: ['Turn on QoS markers again in the admin center', 'Set the application in the policy to ms-teams.exe', 'Set the DSCP value for audio from 46 to 34', 'Assign a calling policy to the Windows users'], a: 1, why: 'The old name Teams.exe matches nothing. Macs mark on their own, so the Teams side is fine. 34 is the value for video.' },
    { q: 'QoS rules are based on fixed client ports. Teams still uses ports all over the range from 1024 to 65535. Which setting do you need?', o: ['Specify port ranges in the meeting settings', 'Network configuration lookup in the policy', 'Media bit rate in the meeting policy', 'Split tunneling in the VPN profile'], a: 0, why: 'In PowerShell it is ClientMediaPortRangeEnabled. Without it, clients take any available port, and rules for ports cannot match.' },
    { q: 'Security wants to inspect all encrypted traffic with a proxy. Which advice follows Microsoft\'s guidance for Teams?', o: ['Inspect Teams, but only outside working hours', 'Inspect the media and exempt the signaling', 'Exempt the Optimize and Allow endpoints', 'Exempt only the endpoints called Default'], a: 2, why: 'Media is Optimize and signaling is Allow. Neither should be opened. Default endpoints can be treated like any web traffic.' },
    { q: 'You deploy Direct Routing with your own SBC. Which port must the SBC reach at Microsoft for signaling?', o: ['UDP 3478', 'TCP 443', 'TCP 5060', 'TLS on 5061'], a: 3, why: 'The SBC speaks SIP over TLS to port 5061. 3478 belongs to media, and 443 to the Teams clients.' },
    { q: 'Before phones arrive at a new site, you must prove that UDP 3478 to 3481 is open from there. What do you run?', o: ['NetworkAssessmentTool.exe', 'NetworkAssessmentTool.exe /qualitycheck', 'A report in Network planner', 'A report in Call Quality Dashboard'], a: 0, why: 'Without a switch, the tool reports for each port if it is reachable. The quality check measures loss and jitter instead.' },
    { q: 'A branch in Oregon is slow in Outlook, SharePoint, and Teams. You suspect that its traffic reaches the internet in Texas. Which tool shows this directly?', o: ['Teams Network Assessment Tool', 'Microsoft 365 network connectivity test', 'Network planner in the admin center', 'The Set-CsTeamsMeetingConfiguration cmdlet'], a: 1, why: 'It shows the internet exit on a map, with the distance. The Assessment Tool covers only Teams and gives no location.' },
    { q: 'Site staff ran the Microsoft 365 connectivity test in a browser. The result is not in the Microsoft 365 admin center. What is the most likely reason?', o: ['The test was run without signing in', 'The report expired after 24 hours', 'The site has fewer than 500 users', 'The test covers only the Teams service'], a: 0, why: 'Only a signed-in test is uploaded to the tenant. Reports last 90 days, and there is no minimum number of users.' },
    { q: 'You want results of the connectivity test from 50 PCs every night, collected in a shared folder. What should you do?', o: ['Schedule the Assessment Tool with /qualitycheck', 'Let each user sign in and run the web test', 'Read the results in the Microsoft 365 admin center', 'Schedule the command-line version of the test'], a: 3, why: 'It runs without a person and writes JSON files. It does not upload to the tenant, so the admin center stays empty.' },
    { q: 'Read the quality check. What is the first thing to fix?', x: 'Loss Rate: 4.1    Latency: 171\nJitter: 39        Protocol: FullTLS\nLoss Rate: 3.7    Latency: 166\nJitter: 42        Protocol: FullTLS', o: ['The weak Wi-Fi signal at the desk', 'The firewall rule for UDP to Microsoft', 'The size of the internet line', 'The certificate of the Teams service'], a: 1, why: 'The tool tries UDP first, so FullTLS means that UDP is blocked. Loss and jitter follow from it. Test again before you look at Wi-Fi.' },
    { q: 'Which two results of the connectivity test are reported as a finding? (Choose two.)', o: ['A VPN with a split tunnel for Teams', 'An internet exit 900 miles away', 'Jitter of 12 ms in the test call', 'A certificate issued by your own proxy', 'A packet loss of 0.4% in the test call'], a: [1, 3], why: 'The limit for the distance is 500 miles, and the certificate must be Microsoft\'s. A split tunnel is what Microsoft recommends.' },
    { q: 'A user in a hotel calls a colleague in the office. A direct connection is not possible. How does the sound usually travel?', o: ['Through the company VPN server', 'Through the SBC of the company', 'Through a relay at Microsoft', 'Through the PC of the organizer'], a: 2, why: 'When one side is outside, the media usually goes through Microsoft\'s Transport Relay. An SBC is only for calls to the phone network.' },
  ],
};
