// Objective 1.8: modern network environments.
const C = { ctl: '#8e4ec6', dev: '#3451d1', app: '#0e9f8e', wan: '#d4890b', cloud: '#5b6475', bad: '#c8333b', ok: '#1a7f4b' };
const devs = (y, pre) => [0, 1, 2].map(i => ({ id: pre + i, x: 180 + i * 180, y, label: ['Router', 'Switch', 'Switch'][i], color: C.dev }));
const data = {
  start: {
    problem: 'A company opens 40 small shops in a year. Someone sets up each router by hand, so each is a little different. Tonight one security rule must change in all of them. How?',
    idea: 'Describe <b>what you want</b> once, in one place. Software then applies it everywhere, and checks that it stays that way. You will meet this idea three times:',
    points: ['<b>SDN and SD-WAN:</b> for devices and links', '<b>Infrastructure as code:</b> for configurations', '<b>Zero trust and SASE:</b> for access', '<b>VXLAN and IPv6</b> solve another problem: numbers that ran out'],
    know: ['Say what SDN moves, and why', 'Explain how SD-WAN picks a link', 'Tell SSE, SASE, and ZTNA apart', 'Find configuration drift, and fix it so that it stays fixed', 'Choose a way to move to IPv6, and shorten an address'],
  },
  askSdwan: {
    q: 'A branch has two links. The broadband link is up, but loses 8% of its packets, so calls break up. A simple backup route changes nothing. SD-WAN moves the calls. Why?',
    o: [
      ['SD-WAN repairs the broadband link', false, 'The link stays bad. Think about what each side knows about it. What does "up" tell a simple route?'],
      ['It measures loss and delay on each link', true, 'A simple backup route waits until the link is <b>down</b>. SD-WAN sees that the link is too bad for voice, and picks another one.'],
      ['It always sends calls over the most expensive link', false, 'Policy decides for each application, but with fresh information. What must the edge device know about each link?'],
    ],
  },
  askVxlan: {
    q: 'A virtual machine moves to another data center, and must keep its IP address. Routers join the two sites. Why is a VLAN not enough?',
    o: [
      ['A VLAN ends at the router', true, 'Routers do not pass layer 2 frames on. VXLAN puts the whole frame in a UDP packet, and that can be routed. So both sites share one segment.'],
      ['The two sites have used up all 4,094 VLANs', false, 'That is a real limit in very large networks, but one free VLAN would not help here. What does a router do with a frame?'],
      ['VLANs do not work with virtual machines', false, 'They do, inside one site. What stands between the two sites?'],
    ],
  },
  askZt: {
    q: 'Alex is in the office, on the company network. In the morning Alex passed MFA. At noon the disk encryption of the laptop is turned off. What does zero trust do?',
    o: [
      ['Nothing, because the laptop is on the company network', false, 'That is the old model: inside means trusted. What does the place prove in zero trust?'],
      ['Nothing until Alex signs in again tomorrow', false, 'MFA proved the user. But the device has changed since then. How often does zero trust check?'],
      ['It checks again, and can end the session', true, 'Identity is only one part. The device no longer meets the policy, so the access that depended on it can stop at once.'],
    ],
  },
  srvwork: {
    title: 'Which technology for which complaint?', q: 'The company with 40 shops has four complaints. (A made-up case.)',
    rows: [
      ['Each new shop waits two weeks for a technician.', 'Hire more? The setup is always the same, so no person is needed on site.', '<b>Zero-touch provisioning:</b> plug in, and the router loads its configuration.'],
      ['Microsoft 365 is slow. The traffic goes through headquarters.', 'A faster line costs more, and the detour stays.', '<b>SD-WAN</b> sends it straight to the Internet.'],
      ['Now every shop has its own way to the Internet.', 'A firewall in each shop? That is 40 boxes to look after.', ['Security from the cloud: <b>SSE</b>.', 'Together with SD-WAN: <b>SASE</b>.']],
      ['An outside accountant needs one application.', 'A normal VPN would open the network. That is too much.', '<b>ZTNA:</b> only this application, after a check of user and device.'],
    ],
    end: 'ask what causes the complaint. Then choose what removes the cause.',
  },
  askIac: {
    q: 'At night a technician changes a VLAN directly on SW1, and the problem is solved. The next evening it is back. The team uses a playbook. Why?',
    o: [
      ['The switch lost its configuration in a restart', false, 'Possible in general, but nobody restarted it. What runs regularly, and knows nothing about the change?'],
      ['The technician made the change on the wrong port', false, 'Then the problem would not have gone away in the first place. Which source does the team trust?'],
      ['Two technicians changed the switch at the same time', false, 'Nobody else needs to be involved. What does a playbook do with a difference?'],
      ['The playbook put the old template back', true, 'For the playbook, the change was drift. Change the template in the repository, have it reviewed, and apply that.'],
    ],
  },
  askNat64: {
    q: 'A phone has only IPv6. A website has only IPv4, so DNS has only an A record. NAT64 works, but DNS64 is missing. Why does the page not open?',
    o: [
      ['NAT64 cannot translate web traffic', false, 'It can. But traffic must first reach the gateway. What does the phone need before it can send?'],
      ['The phone gets no IPv6 address to send to', true, 'DNS64 would build an AAAA record from the IPv4 address. It points to the NAT64 gateway. Without it, the phone never sends a packet.'],
      ['The website must first turn on dual stack', false, 'That would also help, but NAT64 exists for sites that do not. Which step comes before the first packet?'],
    ],
  },
  v6work: {
    title: 'Shorten an IPv6 address', q: 'Write <code>2001:0db8:0000:0010:<wbr>0000:0000:0000:00a5</code> as short as possible.',
    rows: [
      ['Many groups start with zeros.', 'Only zeros at the <b>front</b> of a group can go. The last 0 in 0010 counts.', '<code>2001:db8:0:10:<wbr>0:0:0:a5</code>'],
      ['Zeros in two places: one group, then three in a row.', 'Use <code>::</code> twice? Then nobody knows how many groups each one hides.', ['Once, for the longest run:', '<code>2001:db8:0:10::a5</code>']],
      ['Five groups are left.', 'An address has 8 groups. 8 - 5 = 3.', 'Check: <code>::</code> stands for 3 groups of zeros. Correct.'],
    ],
    end: 'zeros at the front go, one <code>::</code> for the longest run. Then count to 8.',
  },
  recall: { id: 'n18', items: [
    ['What does SDN take out of the switches, and what stays?', 'The control plane goes to a central controller. The data plane stays: the switches still forward the traffic.'],
    ['A line is up, but bad. Why does SD-WAN notice, when a simple backup route does not?', 'It measures loss and delay on each link all the time. A simple route only sees up or down.'],
    ['What is the difference between a VPN and ZTNA?', 'A VPN lets the user into the network. ZTNA gives access to one application, after checking user, device, and context.'],
    ['SSE or SASE: how do you tell them apart?', 'SSE is security from the cloud: SWG, CASB, ZTNA, and FWaaS. SASE is SSE plus SD-WAN.'],
    ['Why does a change made by hand cause trouble with infrastructure as code?', 'The device no longer matches its template: drift. The next run undoes the change. So change the template, not the device.'],
  ] },
  sdn: {
    title: 'Traditional vs software-defined',
    views: [
      { name: 'Traditional', vb: [720, 220], nodes: [{ id: 'a', x: 180, y: 110, label: 'Router', sub: 'control + data', color: C.dev, info: 'Each device runs its own control plane (routing protocols, STP) and is configured one box at a time over SSH or a console.' }, { id: 'b', x: 360, y: 110, label: 'Switch', sub: 'control + data', color: C.dev, info: 'Its own brain, its own config.' }, { id: 'c', x: 540, y: 110, label: 'Switch', sub: 'control + data', color: C.dev, info: 'Its own brain, its own config.' }], edges: [['a', 'b'], ['b', 'c']], caption: 'Every device decides for itself and is managed individually.' },
      { name: 'SDN', vb: [720, 330], mobile: {"pos": {"app": [180, 35], "ctl": [180, 125], "d0": [65, 220], "d1": [180, 220], "d2": [295, 220]}}, nodes: [{ id: 'app', x: 360, y: 35, label: 'Apps and automation', sub: 'northbound API (REST)', color: C.app, info: 'Orchestration tools and scripts tell the controller what they want through northbound APIs.' }, { id: 'ctl', x: 360, y: 140, label: 'SDN controller', sub: 'control plane', color: C.ctl, info: 'The centralized brain. It computes paths and policy for the whole network and pushes them down. This is the control plane, separated from the devices.' }, ...devs(270, 'd').map(n => ({ ...n, sub: 'data plane', info: 'Forwards traffic according to what the controller programmed (southbound: OpenFlow, NETCONF, vendor APIs).' }))], edges: [['app', 'ctl'], ['ctl', 'd0', 'southbound'], ['ctl', 'd1'], ['ctl', 'd2'], ['d0', 'd1'], ['d1', 'd2']], flows: [{ ret: ['The device confirms the new rules to the controller.', 'The controller reports success to the app.', 'The app shows the change as applied.'], name: 'Push a new policy', path: ['app', 'ctl', 'd0'], steps: ['A script asks for a new segment through the northbound API.', 'The controller works out the change for every device.', 'It programs each device over the southbound interface. No box-by-box CLI.'] }], caption: 'The control plane moves to a central controller. The management plane becomes APIs.' },
    ],
  },
  planes: { items: [['Management plane', 'how you configure and monitor'], ['Control plane', 'decides where traffic goes'], ['Data plane', 'actually forwards it']] },
  sdwan: {
    title: 'SD-WAN at a branch',
    views: [{
      name: 'SD-WAN', vb: [740, 330], mobile: {"groups": [{"x": 8, "y": 8, "w": 348, "h": 76, "label": "Branch", "color": "#3451d1"}, {"x": 8, "y": 210, "w": 348, "h": 146, "label": "Destinations", "color": "#5b6475", "lb": true}], "pos": {"br": [180, 50], "mpls": [66, 140], "bb": [180, 140], "lte": [294, 140], "dc": [92, 248], "orch": [278, 248], "saas": [200, 318]}}, 
      groups: [{ x: 8, y: 100, w: 150, h: 130, label: 'Branch', color: C.dev }, { x: 560, y: 8, w: 172, h: 314, label: 'Destinations', color: C.cloud }],
      nodes: [
        { id: 'br', x: 83, y: 165, label: 'SD-WAN edge', color: C.dev, info: 'An SD-WAN appliance. Shipped to the branch and configured automatically from the cloud (zero-touch provisioning).' },
        { id: 'mpls', x: 340, y: 60, label: 'MPLS', color: C.wan, info: 'Private carrier circuit. Reliable, expensive.' },
        { id: 'bb', x: 340, y: 165, label: 'Broadband', color: C.wan, info: 'Cheap Internet link.' },
        { id: 'lte', x: 340, y: 270, label: '5G / LTE', color: C.wan, info: 'Wireless backup or primary link.' },
        { id: 'dc', x: 646, y: 60, label: 'HQ data center', color: C.cloud },
        { id: 'saas', x: 646, y: 165, label: 'Microsoft 365', color: C.cloud },
        { id: 'orch', x: 646, y: 270, label: 'Orchestrator', sub: 'central policy', color: C.ctl, info: 'One central policy for every site: which apps use which link, security rules, and QoS. Change it once, every branch follows.' },
      ],
      edges: [['br', 'mpls'], ['br', 'bb'], ['br', 'lte'], ['mpls', 'dc'], ['bb', 'saas'], ['bb', 'dc'], ['lte', 'dc'], ['lte', 'orch']],
      flows: [
        { name: 'Voice call to HQ', path: ['br', 'mpls', 'dc'], color: C.ok, steps: ['The edge identifies the traffic as voice (application aware).', 'Policy says voice needs low jitter: use MPLS.', 'Arrives at HQ.'] },
        { name: 'Teams and Outlook', path: ['br', 'bb', 'saas'], color: C.app, steps: ['The edge recognizes Microsoft 365 traffic.', 'Policy sends SaaS directly out the local broadband (local breakout) instead of hauling it through HQ.', 'Faster for users, less load on MPLS.'] },
        { name: 'MPLS fails', path: ['br', 'lte', 'dc'], color: C.bad, steps: ['The edge measures loss and latency on every link continuously.', 'MPLS is down, so traffic moves to the next link. It does not care what kind of link it is (transport agnostic).', 'Users barely notice.'] },
      ],
      caption: 'Click a link, or trace how policy picks a path.',
    }],
  },
  sdwanterms: {
    title: 'SD-WAN terms on the exam', pairs: [['Application aware', 'Picks the path per application'], ['Zero-touch provisioning', 'Plug in, it configures itself'], ['Transport agnostic', 'Any link type: MPLS, broadband, LTE'], ['Central policy management', 'One policy, every branch']],
  },
  vxlan: {
    title: 'A VXLAN packet', rows: [
      { label: 'Original frame', parts: [['Inner Ethernet', '#0e9f8e'], ['Inner IP', '#1a7f4b'], ['Data', '#8e4ec6', 1]] },
      { label: 'VXLAN encapsulated', parts: [['Outer Ethernet', '#5b6475'], ['Outer IP', '#3451d1'], ['UDP 4789', '#d4890b'], ['VXLAN (VNI)', '#c8333b'], ['Inner Ethernet', '#0e9f8e'], ['Inner IP', '#1a7f4b'], ['Data', '#8e4ec6', 1]] },
    ], caption: 'A whole layer 2 frame rides inside UDP across a layer 3 network. VTEPs on each side add and strip the outer headers.',
  },
  vxfacts: { items: [['VNI', '24 bits: ~16 million segments'], ['VLAN ID', '12 bits: 4,094 usable'], ['Transport', 'UDP 4789'], ['Use', 'stretch L2 across data centers (DCI)']] },
  zt: {
    title: 'Zero trust: every request, every time', step: true, rows: [
      { label: '1. Request', parts: [['Alex wants the payroll app', '#5b6475', 1]], note: 'Being on the corporate network earns no trust. Every request is evaluated.' },
      { label: '2. Identity', parts: [['Who?', '#3451d1'], ['MFA passed', '#1a7f4b', 1]], note: 'Strong authentication, usually MFA, proves the user.' },
      { label: '3. Device', parts: [['What?', '#3451d1'], ['Managed, patched, encrypted', '#1a7f4b', 1]], note: 'The device\'s posture is checked too.' },
      { label: '4. Policy', parts: [['Context', '#3451d1'], ['Role: HR, location: normal, time: normal', '#8e4ec6', 1]], note: 'A policy engine decides using identity, device, and context (policy-based authentication and authorization).' },
      { label: '5. Access', parts: [['Payroll app only, read-write', '#0e9f8e', 1]], note: 'Least privilege: access to exactly this app, not the network segment it lives on.' },
      { label: '6. Keep checking', parts: [['Session monitored; re-verified on change', '#d4890b', 1]], note: 'Trust is continuously re-evaluated. A risky change ends the session.' },
    ],
  },
  sase: { cmp: {"cols": ["Full name", "What it is", "Includes SD-WAN"], "rows": [["Security Service Edge", "Cloud security: SWG, CASB, ZTNA, FWaaS", "No"], ["Secure Access Service Edge", "SSE plus SD-WAN as one cloud service", "Yes"], ["Zero Trust Network Access", "Per-app access by identity and device posture", "No"]]},
    title: 'SASE and SSE', layout: 'chips', items: [
      { k: 'SSE', badge: 'security', color: C.ctl, facts: [['Stands for', 'Security Service Edge'], ['Delivered', 'from the cloud'], ['Parts', 'SWG, CASB, ZTNA, FWaaS']], text: 'Cloud-delivered security for users wherever they are: secure web gateway, cloud access security broker, zero trust network access, firewall as a service.' },
      { k: 'SASE', badge: 'SSE + SD-WAN', color: C.app, facts: [['Stands for', 'Secure Access Service Edge'], ['Adds', 'SD-WAN networking'], ['Goal', 'one cloud service']], text: 'SSE security plus SD-WAN connectivity, converged into one cloud service.', trap: 'SASE = SSE + SD-WAN. SSE is the security half on its own.' },
      { k: 'ZTNA', badge: 'replaces VPN', color: C.dev, facts: [['Grants', 'per application'], ['Based on', 'identity + posture'], ['Versus VPN', 'no network-wide access']], text: 'Zero trust network access: the cloud broker connects a user to one app, never to the network.' },
    ],
  },
  iac: {
    title: 'Configuration drift', tabs: [
      { name: 'Template (desired)', html: `<pre class="code">interface Gi1/0/7
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
 <b>switchport port-security</b>
ntp server 10.10.10.10
logging host 10.10.10.30</pre>`, caption: 'The template in source control says what every access port should look like.' },
      { name: 'Running (actual)', html: `<pre class="code">interface Gi1/0/7
 switchport mode access
 switchport access vlan <span class="bad">30</span>
 spanning-tree portfast
 <span class="bad">! port-security missing</span>
ntp server 10.10.10.10
<span class="bad">! logging host missing</span></pre>`, caption: 'Someone made a quick fix at 2 a.m. The device no longer matches the template: that is <b>drift</b>.' },
      { name: 'IaC fixes it', html: `<pre class="code"><span class="ok">$ ansible-playbook access.yml --check --diff</span>
SW1  Gi1/0/7  vlan 30 -> 20
SW1  Gi1/0/7  + switchport port-security
SW1          + logging host 10.10.10.30
<span class="ok">$ ansible-playbook access.yml</span>
SW1 : ok=4  changed=3  failed=0</pre>`, caption: 'A playbook compares and re-applies the template. The same playbook pushes upgrades to every device on a dynamic inventory (a host list pulled from a source of truth, not typed by hand).' },
    ],
  },
  git: {
    title: 'Source control terms', pairs: [['Version control', 'Every change is tracked and reversible'], ['Central repository', 'The shared source of truth'], ['Branching', 'Work on a change without touching main'], ['Conflict identification', 'Two edits to the same line are flagged'], ['Pull request', 'Review before merging into main']],
  },
  v6: {
    title: 'IPv6 transition', layout: 'chips', items: [
      { k: 'Exhaustion', color: C.bad, facts: [['IPv4 space', '~4.3 billion'], ['IPv6 space', '2^128'], ['IANA pool', 'empty since 2011']], text: 'IPv4 ran out. NAT stretched it; IPv6 fixes it.' },
      { k: 'Dual stack', color: C.ok, facts: [['Runs', 'IPv4 and IPv6 together'], ['Prefers', 'IPv6 when available'], ['Most common', 'yes']], text: 'Every interface has both addresses. The simplest migration path.' },
      { k: 'Tunneling', color: C.wan, facts: [['Carries', 'IPv6 inside IPv4'], ['Examples', '6to4, Teredo, ISATAP'], ['When', 'IPv4-only path']], text: 'Wraps IPv6 packets in IPv4 to cross an IPv4-only network.' },
      { k: 'NAT64', color: C.dev, facts: [['Lets', 'IPv6-only hosts reach IPv4'], ['Paired with', 'DNS64'], ['Prefix', '64:ff9b::/96']], text: 'A gateway translates between IPv6 and IPv4. DNS64 makes up AAAA records for IPv4-only sites so the IPv6 client knows where to send.' },
      { k: 'Address format', color: C.ctl, facts: [['Length', '128 bits, hex'], ['Shorten', 'drop leading 0s, :: once'], ['Example', '2001:db8::1']], text: 'Eight groups of four hex digits. Replace one run of all-zero groups with :: (only once per address).' },
    ],
  },
  which: {
    title: 'Name the technology', items: [
      { q: 'A new branch router is shipped unconfigured, plugged in by a non-technical employee, and pulls its config from the cloud.', o: ['Zero-touch provisioning', 'Dual stack', 'VXLAN'], a: 0, why: 'ZTP.' },
      { q: 'Extend a layer 2 segment between two data centers over a routed network.', o: ['VXLAN', 'NAT64', 'SASE'], a: 0, why: 'VXLAN carries L2 frames in UDP across L3.' },
      { q: 'IPv6-only phones on a carrier network must reach an IPv4-only website.', o: ['NAT64', 'Tunneling', 'Dual stack'], a: 0, why: 'NAT64 with DNS64 translates.' },
      { q: 'Users get access to one app based on identity and device health, never to the whole network.', o: ['ZTNA / zero trust', 'Site-to-site VPN', 'SD-WAN'], a: 0, why: 'Least privilege per application.' },
      { q: 'Running configs no longer match the approved templates.', o: ['Configuration drift', 'Conflict identification', 'Branching'], a: 0, why: 'Drift.' },
      { q: 'One cloud service delivers SD-WAN plus SWG, CASB, and ZTNA.', o: ['SASE', 'SSE', 'NFV'], a: 0, why: 'SASE = networking + security.' },
      { q: 'A controller computes paths and programs switches through southbound APIs.', o: ['SDN', 'VXLAN', 'IaC'], a: 0, why: 'Centralized control plane.' },
    ],
  },
};

export default {
  id: '1-8',
  minutes: 43,
  summary: 'SDN and SD-WAN, VXLAN, zero trust, SASE, infrastructure as code, source control, and the move to IPv6.',
  data,
  sections: [
    { id: 'sdn', title: 'SDN and SD-WAN', covers: [0], html: `
<p class="lede">Every network device does three jobs. SDN moves one of them to a central place.</p>
<div data-w="keyfacts" data-d="planes"></div>
<ul class="dense">
<li><b>Management:</b> you change a setting over SSH.</li>
<li><b>Control:</b> a routing protocol finds a new path.</li>
<li><b>Data:</b> a packet comes in on one port and leaves on another.</li></ul>
<div data-w="diagram" data-d="sdn"></div>
<p><b>SD-WAN uses the same idea for branch offices:</b></p>
<div class="fig"><div class="bar"><b>A branch, without and with SD-WAN</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Traditional WAN</th><th>SD-WAN</th></tr></thead><tbody>
<tr><td>A new branch</td><td>A technician sets up the router</td><td>The device loads its own setup</td></tr>
<tr><td>A new rule</td><td>Change each router</td><td>Change one central policy</td></tr>
<tr><td>Choice of link</td><td>The same for all traffic</td><td>For each application</td></tr>
<tr><td>Kind of link</td><td>Often one MPLS line</td><td>Any: MPLS, broadband, cellular</td></tr>
</tbody></table></div></div>
<div data-w="diagram" data-d="sdwan"></div>
<div data-w="ask" data-d="askSdwan"></div>
<div data-w="matcher" data-d="sdwanterms"></div>` },
    { id: 'vxlan', title: 'VXLAN', covers: [1], html: `
<p class="lede">VLANs stop at layer 3 and run out at 4,094. VXLAN tunnels layer 2 over layer 3 with 16 million segments.</p>
<ul class="dense">
<li><b>The problem:</b> a layer 2 network cannot cross a router.</li>
<li><b>The trick:</b> put the whole frame in a normal UDP packet. Routers see only the outside.</li>
<li><b>VTEP</b> (VXLAN tunnel endpoint): the device at each end that packs and unpacks.</li></ul>
<div data-w="layers" data-d="vxlan"></div>
<div data-w="keyfacts" data-d="vxfacts"></div>
<div data-w="ask" data-d="askVxlan"></div>` },
    { id: 'zt', title: 'Zero trust and SASE', covers: [2, 3], html: `
<p class="lede">Never trust, always verify. Step through one request.</p>
<div class="fig"><div class="bar"><b>Old model and zero trust</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>Old model</th><th>Zero trust</th></tr></thead><tbody>
<tr><td>Inside the network</td><td>You are trusted</td><td>You must still prove it</td></tr>
<tr><td>Checked</td><td>Once, at the edge</td><td>For every request, and again later</td></tr>
<tr><td>You reach</td><td>The whole network</td><td>Only what your job needs</td></tr>
<tr><td>One stolen password</td><td>Can open a lot</td><td>Is not enough</td></tr>
</tbody></table></div></div>
<div data-w="layers" data-d="zt"></div>
<div data-w="ask" data-d="askZt"></div>
<p><b>Users and applications left the office,</b> so the security moved to the cloud:</p>
<ul class="dense">
<li><b>SWG</b> (secure web gateway): filters web traffic.</li>
<li><b>CASB</b> (cloud access security broker): controls how people use cloud applications.</li>
<li><b>ZTNA</b> (zero trust network access): opens one application at a time.</li>
<li><b>FWaaS</b> (firewall as a service): a firewall that runs in the cloud.</li></ul>
<div data-w="explorer" data-d="sase"></div>
<div data-w="worked" data-d="srvwork"></div>` },
    { id: 'iac', title: 'Infrastructure as code and source control', covers: [4, 5], html: `
<p class="lede">Network config becomes files in a repository, applied by automation instead of typed by hand.</p>
<div class="fig"><div class="bar"><b>Fifty switches</b></div><div class="scroll"><table class="t"><thead><tr><th></th><th>By hand</th><th>As code</th></tr></thead><tbody>
<tr><td>The correct setup is</td><td>In people's heads</td><td>In a template</td></tr>
<tr><td>A change</td><td>50 logins</td><td>One edit, one run</td></tr>
<tr><td>Who changed it, and why?</td><td>Nobody knows</td><td>In the history</td></tr>
<tr><td>Undo</td><td>Remember the old setting</td><td>Go back to the earlier version</td></tr>
</tbody></table></div></div>
<p>A <b>template</b> says how a device should look. A <b>playbook</b> holds the steps that apply it to every device.</p>
<div data-w="compare" data-d="iac"></div>
<div data-w="ask" data-d="askIac"></div>
<p><b>A change, from idea to device:</b></p>
<ol class="dense">
<li>Make a <b>branch</b>: your own copy to work on.</li>
<li>Edit the template there.</li>
<li>Open a <b>pull request</b>. A colleague reads it, and <b>conflicts</b> show up.</li>
<li>Merge into main, the source of truth.</li>
<li>Run the playbook.</li></ol>
<div data-w="matcher" data-d="git"></div>` },
    { id: 'ipv6', title: 'IPv6', covers: [6], html: `
<p class="lede">IPv4 and IPv6 cannot talk to each other directly. So every way to move to IPv6 answers one question: who speaks what?</p>
<div class="fig"><div class="bar"><b>Choose by who speaks what</b></div><div class="scroll"><table class="t"><thead><tr><th>Situation</th><th>Use</th><th>Because</th></tr></thead><tbody>
<tr><td>Devices can do both</td><td>Dual stack</td><td>Each connection uses what both ends know</td></tr>
<tr><td>IPv6 on both sides, only IPv4 between them</td><td>Tunneling</td><td>IPv4 carries the IPv6 packets</td></tr>
<tr><td>IPv6-only client, IPv4-only server</td><td>NAT64 with DNS64</td><td>Someone has to translate</td></tr>
</tbody></table></div></div>
<div data-w="explorer" data-d="v6"></div>
<div data-w="ask" data-d="askNat64"></div>
<div data-w="worked" data-d="v6work"></div>
<div data-w="pick" data-d="which"></div>` },
  ],
  traps: [
    'SDN separates the control plane (controller) from the data plane (devices).',
    'SASE = SSE + SD-WAN.',
    'VXLAN uses UDP 4789 and a 24-bit VNI (about 16 million segments).',
    'NAT64 needs DNS64 so IPv6-only clients get an address for IPv4-only names.',
    ':: can appear only once in an IPv6 address.',
    'Zero trust: location on the network grants nothing. Verify identity, device, and context for every request.',
  ],
  cards: [
    ['SDN', 'Software-defined networking. Central controller (control plane) programs devices (data plane) through APIs.'],
    ['Northbound vs southbound API', 'Northbound: apps to controller. Southbound: controller to devices.'],
    ['SD-WAN', 'Software-defined WAN: policy picks the best link per application across any transport.'],
    ['Application aware', 'SD-WAN identifies apps and routes each per policy.'],
    ['Zero-touch provisioning', 'Devices configure themselves from a central server when first connected.'],
    ['Transport agnostic', 'Works over any link: MPLS, broadband, cellular.'],
    ['VXLAN', 'Encapsulates L2 frames in UDP 4789 to stretch L2 over L3. 24-bit VNI.'],
    ['VTEP', 'VXLAN tunnel endpoint. Adds and removes VXLAN headers.'],
    ['Zero trust', 'Never trust, always verify. Policy-based authN/authZ, least privilege, continuous verification.'],
    ['SSE', 'Security Service Edge: cloud SWG, CASB, ZTNA, FWaaS.'],
    ['SASE', 'Secure Access Service Edge: SSE plus SD-WAN.'],
    ['Infrastructure as code', 'Defining infrastructure in files (templates, playbooks) and applying them automatically.'],
    ['Configuration drift', 'When a device\'s running config no longer matches its intended template.'],
    ['Dynamic inventory', 'Device list generated from a source of truth (cloud API, CMDB) at run time.'],
    ['Branching', 'Working on a copy of the code without affecting main.'],
    ['Dual stack', 'Running IPv4 and IPv6 on the same interfaces.'],
    ['IPv6 tunneling', 'Carrying IPv6 inside IPv4: 6to4, Teredo, ISATAP.'],
    ['NAT64', 'Translates between IPv6-only clients and IPv4 servers; works with DNS64.'],
  ],
  quiz: [
    { q: 'Which describes SDN?', o: ['Each switch runs its own control plane', 'A central controller manages the control plane for many devices', 'Layer 2 frames are encapsulated in UDP', 'Branches connect through MPLS only'], a: 1, why: 'SDN centralizes the control plane.' },
    { q: 'Which SD-WAN feature allows a new branch device to configure itself when first connected?', o: ['Transport agnostic', 'Zero-touch provisioning', 'Application aware', 'Dual stack'], a: 1, why: 'Zero-touch provisioning.' },
    { q: 'What does VXLAN use to identify segments, and how large is it?', o: ['VLAN ID, 12 bits', 'VNI, 24 bits', 'SPI, 32 bits', 'DSCP, 6 bits'], a: 1, why: 'A 24-bit VNI allows about 16 million segments.' },
    { q: 'An organization wants cloud-delivered SWG, CASB, and ZTNA, without SD-WAN. What is this?', o: ['SASE', 'SSE', 'SDN', 'NFV'], a: 1, why: 'SSE is the security portion of SASE.' },
    { q: 'Which principle grants users only the access needed for their job?', o: ['Least privilege', 'Implicit trust', 'Dual stack', 'Multitenancy'], a: 0, why: 'Least privilege is core to zero trust.' },
    { q: 'An administrator finds that several switches no longer match the approved configuration templates. What is this called?', o: ['Branching', 'Configuration drift', 'Conflict identification', 'Split horizon'], a: 1, why: 'Configuration drift.' },
    { q: 'IPv6-only clients need to reach an IPv4-only web server. Which two technologies work together? (Choose two.)', o: ['NAT64', 'DNS64', 'VXLAN', 'Teredo'], a: [0, 1], why: 'NAT64 translates the packets; DNS64 synthesizes AAAA records.' },
    { q: 'Which IPv6 transition method runs both protocols on every interface?', o: ['Tunneling', 'NAT64', 'Dual stack', '6to4'], a: 2, why: 'Dual stack.' },
    { q: 'Which is a valid compression of 2001:0db8:0000:0000:0000:0000:0000:0001?', o: ['2001:db8::1', '2001:db8:::1', '2001:db8::0::1', '21:db8::1'], a: 0, why: 'Drop leading zeros and replace the zero run with :: once.' },
    { q: 'Two engineers edit the same line of a switch template in different branches. What does source control provide?', o: ['Configuration drift', 'Conflict identification', 'Zero-touch provisioning', 'Dynamic inventory'], a: 1, why: 'The merge flags the conflict for review.' },
    { q: 'Which SD-WAN capability sends Microsoft 365 traffic straight to the Internet while sending voice over MPLS?', o: ['Application aware routing', 'VXLAN', 'NAT64', 'Spine and leaf'], a: 0, why: 'Policy per application.' },
  ],
};
