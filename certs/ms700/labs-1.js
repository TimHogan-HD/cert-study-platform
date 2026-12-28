// Admin labs of MS-700, domain 1: network, admin roles and sign-in, Defender, Purview. The format is described in js/labs.js.
// The people, teams and policies are those of tenant.js. Offices, addresses and log entries are made up.
const same = (a, b) => a.length === b.length && b.every(x => a.includes(x));
const is = (a, b) => String(a ?? '').trim().toLowerCase() === b.toLowerCase();
const table = (head, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const drop = (key, msg) => (r, s) => { s[key].splice(s[key].indexOf(r), 1); return msg(r); };

/* ---------- lab 1: network ---------- */
const HEAD = 'Remote, through Head office', n1 = x => (Math.round(x * 10) / 10).toLocaleString('en-US');
const subs = t => String(t || '').split(/[\s,;]+/).filter(Boolean), num = x => Number(String(x).replace(/[,.\s]/g, ''));
const site = (s, n) => s.sites.find(x => is(x.name, n)), plan = (s, n) => s.plan.find(x => x.name === n);
// The need of a site if everybody is in a meeting with video: 4,058 Kbps down for each person (Recommended level, with sound).
const report = s => {
  const remote = s.plan.filter(p => p.egress === HEAD);
  return table(['Internet line', 'Needs', 'Teams may use', 'Result'], s.plan.map(p => {
    if (p.egress === HEAD) return [p.name, `${n1(p.users * 4.058)} Mbps`, 'Uses the line of Head office', 'See Head office'];
    const need = (num(p.users) + (p.name === 'Head office' ? remote.reduce((a, r) => a + num(r.users), 0) : 0)) * 4.058, may = num(p.line) * 0.3;
    return [p.name, `${n1(need)} Mbps`, `${n1(may)} of ${n1(num(p.line))} Mbps`, need > may ? '<b>Too small</b>' : 'Enough'];
  }));
};
const PORTS = [['audio', 'Audio'], ['video', 'Video'], ['share', 'Screen sharing']];
const portsOk = m => {
  const r = PORTS.map(([k]) => [num(m[`${k}1`]), num(m[`${k}2`])]), all = [...r, [50070, 50089]];
  return m.qos && m.ports === 'Specify port ranges' && r[0][0] === 50000 && r[0][1] === 50019 && r.every(([a, b]) => a >= 1024 && b <= 65535 && b - a >= 19) && all.every((x, i) => all.every((y, j) => i === j || x[1] < y[0] || y[1] < x[0]));
};
const siteForm = [{ t: 'Site', f: [
  { k: 'name', l: 'Name', type: 'text' }, { k: 'region', l: 'Network region', type: 'pick', o: ['West', 'East'] },
  { k: 'lbr', l: 'Location based routing', type: 'toggle' },
  { k: 'roam', l: 'Network roaming policy', type: 'pick', o: ['Small site', 'Medium site', 'Sound only'], opt: true },
  { k: 'subnets', l: 'Subnets', type: 'text', opt: true, ph: '10.0.0.0/24, 10.0.1.0/24', help: 'IP address and network range. Separate several subnets with a comma.' }] }];
const siteCheck = (v, s, row) => {
  if (s.sites.some(x => x !== row && is(x.name, v.name))) return 'A network site with this name exists already.';
  const odd = subs(v.subnets).find(x => !/^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/.test(x)); if (odd) return `Write the subnet ${odd} as address/range, such as 10.0.0.0/24.`;
  for (const x of subs(v.subnets)) { const o = s.sites.find(y => y !== row && subs(y.subnets).includes(x)); if (o) return `The subnet ${x} belongs to the network site ${o.name}. A subnet can belong to one site only.`; }
  return '';
};

/* ---------- lab 2: roles and Conditional Access ---------- */
const ROLES = [
  ['Conditional Access Administrator', 'Create and manage Conditional Access policies'], ['Global Administrator', 'Everything in Microsoft Entra and Microsoft 365'], ['Security Administrator', 'Security settings in Entra and Defender, Conditional Access too'], ['Security Reader', 'View security settings and reports'],
  ['Teams Administrator', 'Everything in the Teams service'], ['Teams Communications Administrator', 'Meetings and calling'], ['Teams Communications Support Engineer', 'Call details of every participant'], ['Teams Communications Support Specialist', 'Call details of the user searched for'], ['Teams Device Administrator', 'Teams devices'], ['Teams Reader', 'Read-only view of the Teams admin center'], ['Teams Telephony Administrator', 'Calling policies and phone numbers'], ['User Administrator', 'Users, groups, and licenses']];
const DIR = 'Directory', UNIT = 'Administrative unit: Shops West';
const has = (s, who, want) => { const a = [...new Set(s.assign.filter(x => x.who === who).map(x => `${x.role}|${x.scope}`))]; return same(a, want.map(([r, sc]) => `${r}|${sc}`)); };
const ROOMS = 'Meeting Rooms', EMERG = 'Emergency Access', O365 = 'Office 365', MFA = 'Require multifactor authentication', COMP = 'Require device to be marked as compliant';
const CASTEPS = [
  { t: 'Users', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'who', l: 'Include', type: 'pick', o: ['All users', 'Select users and groups'] }, { k: 'inc', l: 'Selected groups', type: 'many', o: s => s.groups.map(g => g.name), show: v => v.who === 'Select users and groups' }, { k: 'exc', l: 'Exclude groups', type: 'many', o: s => s.groups.map(g => g.name), opt: true }] },
  { t: 'Conditions', f: [{ k: 'res', l: 'Target resources', type: 'pick', o: ['All resources', O365, 'Microsoft Teams Services', 'Office 365 SharePoint Online'] }, { k: 'net', l: 'Network', type: 'pick', o: ['Any network or location', 'All except trusted locations'], def: 'Any network or location' }] },
  { t: 'Grant', f: [{ k: 'grant', l: 'Grant', type: 'many', o: ['Block access', MFA, COMP, 'Require app protection policy'] }, { k: 'op', l: 'For multiple controls', type: 'pick', o: ['Require all the selected controls', 'Require one of the selected controls'], def: 'Require all the selected controls', show: v => v.grant.length > 1 }, { k: 'state', l: 'Enable policy', type: 'pick', o: ['Report-only', 'On', 'Off'], def: 'Report-only' }] }];
const caCheck = (v, s, row) => (s.ca.some(p => p !== row && is(p.name, v.name)) ? 'A policy with this name exists already.' : v.grant.includes('Block access') && v.grant.length > 1 ? 'Block access cannot be combined with other controls.' : '');

/* ---------- lab 3: Defender ---------- */
const MEMBERS = { Finance: ['Mona Haddad', 'Farid Nasser'], 'Shop Floor': ['Ana Lima', 'Omar Farah', 'Ben Okafor', 'Carla Reyes'], Marketing: ['Ines Costa', 'Hugo Martin'], 'Support Desk': ['Liam Chen', 'Kira Patel', 'Dan Whitlock'] };
// The first policy in the list that is on and names the person counts. Built-in protection is the last one.
const linkFor = (s, who) => s.links.find(p => p.on && (p.built || p.who.some(w => w === who || MEMBERS[w]?.includes(who))));
const links = (s, group, f) => MEMBERS[group].every(m => f(linkFor(s, m)));
const LINKSTEPS = [
  { t: 'Name your policy', f: [{ k: 'name', l: 'Name', type: 'text' }] },
  { t: 'Users and domains', f: [{ k: 'who', l: 'Users and groups', type: 'many', o: [...Object.keys(MEMBERS), 'Farid Nasser', 'Mona Haddad'] }] },
  { t: 'URL & click protection settings', f: [{ k: 'mail', l: 'Email: Safe Links checks a list of known, malicious links when users click links in email', type: 'toggle', def: true }, { k: 'teams', l: 'Teams: Safe Links checks a list of known, malicious links when users click links in Microsoft Teams', type: 'toggle', def: false }, { k: 'through', l: 'Let users click through to the original URL', type: 'toggle', def: true }] }];
const linkCheck = (v, s, row) => (s.links.some(p => p !== row && is(p.name, v.name)) ? 'A policy with this name exists already.' : '');
const move = d => (r, s) => { const i = s.links.indexOf(r); s.links.splice(i, 1); s.links.splice(i + d, 0, r); return `${r.name} now has priority ${i + d}.`; };

/* ---------- lab 4: Purview ---------- */
const CHAT = 'Teams chats', CHAN = 'Teams channel messages', GRP = 'Microsoft 365 Group mailboxes & sites', KEEP = 'Retain items for a specific period';
const TEAMS = ['Finance', 'Marketing', 'Project Falcon', 'Shop Floor', 'Support Desk'], STAFF = ['Farid Nasser', 'Ines Costa', 'Kira Patel', 'Liam Chen', 'Mona Haddad', 'Omar Farah'];
// Who is covered by policies that keep things at this location, and whether each of them has the right period.
const kept = (s, loc, key, want) => { const p = s.ret.filter(r => r.locs.includes(loc) && r.mode !== 'Only delete items when they reach a certain age'), who = [...new Set(p.flatMap(r => r[key]))]; return p.length > 0 && p.every(r => r.mode === KEEP && r.period === '7 years' && r.end === 'Delete items automatically') && same(who, want); };
const teamLabel = s => s.labels.find(l => l.scope.includes('Groups & sites') && l.privacy === 'Private' && !l.guests);
const CARDS = 'Card numbers in Teams', cards = s => s.dlp.find(p => p.name === CARDS), OUT = 'with people outside my organization';

export default [
  {
    id: 'lab-office', title: 'Get a new office ready for Teams', obj: '1-1a', mins: 15, portal: 'Teams admin center',
    brief: 'The Tacoma office opens on Monday. Up to 20 people will be in video meetings there at the same time, over a small internet line. Correct the plan, make Teams recognize the office, and limit what each person uses there.',
    state: {
      plan: [
        { name: 'Head office', users: '30', wan: false, wanSize: '', egress: 'Local', line: '500', pstn: 'Local' },
        { name: 'Support center', users: '20', wan: false, wanSize: '', egress: 'Local', line: '300', pstn: 'None' },
        { name: 'Tacoma', users: '20', wan: true, wanSize: '100', egress: HEAD, line: '', pstn: 'None' }],
      sites: [
        { name: 'Head office', region: 'West', lbr: false, roam: '', subnets: '10.10.0.0/24, 10.10.1.0/24' },
        { name: 'Support center', region: 'West', lbr: false, roam: '', subnets: '10.30.0.0/24' },
        { name: 'Harbor shop', region: 'West', lbr: false, roam: '', subnets: '10.20.8.0/24' }],
      ips: [{ ip: '198.51.100.0/28', d: 'Head office' }, { ip: '203.0.113.40/32', d: 'Tacoma, internet line' }],
      users: [['Ana Lima', 'Tacoma', 'All Retail, Retail Managers'], ['Ben Okafor', 'Tacoma', 'All Retail'], ['Carla Reyes', 'Tacoma', 'All Retail'], ['Hugo Martin', 'Head office', 'Feature Testers'], ['Mona Haddad', 'Head office', 'None'], ['Omar Farah', 'Head office', 'All Retail, Retail Managers']].map(([name, office, groups]) => ({ name, office, groups, voice: 'No', direct: name === 'Mona Haddad' ? 'Executive Meetings' : 'None' })),
      policies: [['Global (Org-wide default)', true], ['Shop Floor Meetings', false], ['Manager Meetings', true], ['Executive Meetings', false]].map(([name, rec]) => ({ name, rec, rate: '50000', lookup: false })),
      meet: { qos: true, ports: 'Specify port ranges', audio1: '50000', audio2: '50019', video1: '50010', video2: '50029', share1: '50040', share2: '50059' },
    },
    nav: [['Users', [['users', 'Manage users']]], ['Meetings', [['policies', 'Meeting policies'], ['settings', 'Meeting settings']]], ['Locations > Network topology', [['sites', 'Network sites'], ['ips', 'Trusted IPs']]], ['Planning', [['planner', 'Network planner']]]],
    start: 'planner',
    pages: {
      planner: { title: 'Network planner', text: 'Plan "New offices", with its report. Teams may use 30% of each line. This practice report expects everybody to be in a meeting with video, which takes about 4.06 Mbps down for each person.', html: report,
        list: { from: 'plan', name: 'name', cols: [['Network site', 'name'], ['Network users', 'users'], ['Internet egress', 'egress'], ['Internet line', r => (r.line ? `${r.line} Mbps` : 'Not used')], ['WAN', r => (r.wan ? `${r.wanSize} Mbps` : 'Not connected')], ['PSTN egress', 'pstn']] }, row: { acts: [{ l: 'Edit', blade: 'plan' }] } },
      sites: { title: 'Network sites', text: 'Teams knows a place by its subnets. These network roaming policies are ready. They were made with PowerShell:', html: () => table(['Network roaming policy', 'IP video', 'Media bit rate'], [['Small site', 'On', '500 Kbps'], ['Medium site', 'On', '1,500 Kbps'], ['Sound only', 'Off', '100 Kbps']]), acts: [{ l: 'Add', blade: 'addSite' }],
        list: { from: 'sites', name: 'name', cols: [['Name', 'name'], ['Region', 'region'], ['Subnets', r => r.subnets || 'None'], ['Network roaming policy', r => r.roam || 'None']] }, row: { acts: [{ l: 'Edit', blade: 'editSite' }] } },
      ips: { title: 'Trusted IPs', text: 'The public addresses of your offices, as seen from the internet.', list: { from: 'ips', name: 'ip', cols: [['IP address', 'ip'], ['Description', 'd']] } },
      users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Name', 'name'], ['Office', 'office'], ['Enterprise Voice', 'voice'], ['Groups', 'groups'], ['Meeting policy, assigned directly', 'direct']] } },
      policies: { title: 'Meeting policies', text: 'Group policy assignment:', html: () => table(['Group', 'Rank', 'Policy'], [['All Retail', '1', 'Shop Floor Meetings'], ['Retail Managers', '2', 'Manager Meetings']]),
        list: { from: 'policies', name: 'name', cols: [['Name', 'name'], ['Meeting recording', 'rec'], ['Network configuration lookup', 'lookup'], ['Media bit rate (Kbps)', 'rate']] }, row: { acts: [{ l: 'Edit', blade: 'policy' }] } },
      settings: { title: 'Meeting settings', form: 'settings' },
    },
    blades: {
      plan: { title: 'Edit network site', steps: [{ t: 'Site', f: [
        { k: 'users', l: 'Network users', type: 'text' }, { k: 'wan', l: 'Connected to WAN', type: 'toggle' }, { k: 'wanSize', l: 'WAN link capacity (Mbps)', type: 'text', show: v => v.wan },
        { k: 'egress', l: 'Internet egress', type: 'pick', o: ['Local', HEAD] }, { k: 'line', l: 'Internet link capacity (Mbps)', type: 'text', show: v => v.egress === 'Local' }, { k: 'pstn', l: 'PSTN egress', type: 'pick', o: ['None', 'Local', 'Remote'] }] }],
        check: (v, s, row) => (!(num(v.users) > 0) ? 'Network users must be a number.' : v.egress === HEAD && (!v.wan || row.name === 'Head office') ? 'Remote egress needs a WAN to another site.' : v.egress === 'Local' && !(num(v.line) > 0) ? 'The capacity of the internet link must be a number.' : ''), done: 'Saved. The report has changed.' },
      addSite: { title: 'Add network site', into: 'sites', steps: siteForm, check: siteCheck, done: 'The network site is added. Changes can take up to four hours.' },
      editSite: { title: 'Edit network site', steps: siteForm, check: siteCheck, done: 'Saved. Changes can take up to four hours.' },
      policy: { title: 'Edit meeting policy', steps: [{ t: 'Settings', f: [{ k: 'rec', l: 'Meeting recording', type: 'toggle' }, { k: 'lookup', l: 'Network configuration lookup', type: 'toggle' }, { k: 'rate', l: 'Media bit rate (Kbps)', type: 'text' }] }], check: v => (num(v.rate) >= 30 ? '' : 'The lowest media bit rate is 30 Kbps.') },
      settings: { title: 'Meeting settings', text: 'Section: Network. These settings count for the whole company.', bind: 'meet', steps: [{ t: 'Network', f: [
        { k: 'qos', l: 'Quality of Service (QoS) markers for real-time media traffic', type: 'toggle' }, { k: 'ports', l: 'Select a port range for each type of real-time media traffic', type: 'pick', o: ['Specify port ranges', 'Automatically use any available ports'] },
        ...PORTS.flatMap(([k, l]) => [[1, 'starting port'], [2, 'ending port']].map(([n, w]) => ({ k: `${k}${n}`, l: `${l}: ${w}`, type: 'text', show: v => v.ports === 'Specify port ranges' })))] }],
        check: v => { const bad = v.ports === 'Specify port ranges' && PORTS.find(([k]) => !(num(v[`${k}2`]) >= num(v[`${k}1`]))); return bad ? `${bad[1]}: the ending port must not be lower than the starting port.` : ''; } },
    },
    tasks: [
      { t: 'The plan describes Tacoma wrongly, so the report calls the line of the head office too small. In fact, Tacoma has its <b>own 50 Mbps internet line</b> and <b>no private link</b> to another office. Correct the plan, and read the report again.', obj: '1-1a',
        test: s => { const p = plan(s, 'Tacoma'); return p.egress === 'Local' && num(p.line) === 50 && !p.wan && num(p.users) === 20 && p.pstn === 'None'; },
        why: 'The head office is fine again. The report now shows the real problem: Tacoma needs 81.2 Mbps, and Teams may use only 15.', hint: 'Compare each field of Tacoma with the task. Which line does its traffic leave through, and is there a WAN? The number of people was right.',
        how: [['go', 'planner'], ['row', 'Tacoma'], ['act', 'Edit'], ['set', 'wan', false], ['set', 'egress', 'Local'], ['set', 'line', '50'], ['save']] },
      { t: 'Teams must recognize the office. Create the network site <b>Tacoma</b> in the region <b>West</b>. Its PCs use <b>10.20.8.0/24</b> (cable) and <b>10.20.9.0/24</b> (Wi-Fi). The Harbor shop closed in the fall.', obj: '1-1a',
        test: s => { const t = site(s, 'Tacoma'); return !!t && t.region === 'West' && same(subs(t.subnets), ['10.20.8.0/24', '10.20.9.0/24']); },
        why: 'The old shop still held one of the subnets, and a subnet belongs to one site only. People on cable in Tacoma would have counted as people in the Harbor shop.', hint: 'Both subnets must be at Tacoma, and the region must be right. If one is refused, read which site still has it. A public address does not belong here.',
        how: [['go', 'sites'], ['row', 'Harbor shop'], ['act', 'Edit'], ['set', 'subnets', ''], ['save'], ['go', 'sites'], ['act', 'Add'], ['set', 'name', 'Tacoma'], ['set', 'region', 'West'], ['set', 'subnets', '10.20.8.0/24, 10.20.9.0/24'], ['save']] },
      { t: 'Limit the traffic <b>at this office only</b>. Even with all 20 people in meetings, Teams must stay within <b>30% of the line</b>. Video must still work.', obj: '1-1a',
        test: s => site(s, 'Tacoma')?.roam === 'Small site' && s.sites.every(x => is(x.name, 'Tacoma') || !x.roam),
        why: '30% of 50 Mbps is 15 Mbps. Divided by 20 people, that is 750 Kbps each, and 500 fits. The limit ends when somebody leaves the office.', hint: 'Work out the share for one person: the part of the line that Teams may use, divided by the people. Then choose a policy that belongs to a place.',
        how: [['go', 'sites'], ['row', 'Tacoma'], ['act', 'Edit'], ['set', 'roam', 'Small site'], ['save']] },
      { t: 'Nobody in Tacoma has Enterprise Voice, so their clients do not ask for the limit of the site yet. Change that for the people who work in Tacoma. <b>Change one meeting policy only</b>, and not the one for everybody.', obj: '1-1a',
        test: s => same(s.policies.filter(p => p.lookup).map(p => p.name), ['Shop Floor Meetings']),
        why: 'All three get Shop Floor Meetings through the group All Retail. Ana is in two groups, and the assignment with rank 1 wins.', hint: 'Find out who works in Tacoma, and which meeting policy each of them really gets. If two groups give a policy, look at the rank.',
        how: [['go', 'policies'], ['row', 'Shop Floor Meetings'], ['act', 'Edit'], ['set', 'lookup', true], ['save']] },
      { t: 'The routers of all offices let packets from the client ports <b>50,000 to 50,019</b> go first. That is meant for sound. Yet voices break up as soon as many cameras are on. Find the mistake in the port ranges and correct it. Each kind of traffic needs at least <b>20 ports</b>.', obj: '1-1b',
        test: s => portsOk(s.meet), why: 'Video used 50,010 to 50,029, so half of its ports were in the lane for sound. Now each kind of traffic has its own range. QoS rules for video on the PCs must match the new range.',
        hint: 'Write the three ranges below each other. No port may be in two of them, and sound must keep the ports that the routers know. The ports 50,070 to 50,089 are taken by signaling.', how: [['go', 'settings'], ['set', 'video1', '50020'], ['set', 'video2', '50039'], ['save']] },
    ],
    keep: [
      { t: 'the meeting policies must keep their bit rate and recording setting. A lower bit rate there would follow people to every office.', test: s => s.policies.every(p => num(p.rate) === 50000 && p.rec === !['Shop Floor Meetings', 'Executive Meetings'].includes(p.name)) },
      { t: 'the head office and the support center were planned correctly.', test: s => plan(s, 'Head office').users === '30' && plan(s, 'Head office').line === '500' && plan(s, 'Support center').users === '20' && plan(s, 'Support center').line === '300' && plan(s, 'Support center').egress === 'Local' },
      { t: 'the subnets of the head office and the support center must stay where they are.', test: s => subs(site(s, 'Head office')?.subnets).length === 2 && subs(site(s, 'Support center')?.subnets).length === 1 }],
  },
  {
    id: 'lab-helpers', title: 'Three helpers, and a sign-in rule that locks out nobody', obj: '1-2a', mins: 15, portal: 'Microsoft Entra admin center',
    brief: 'Contoso grew fast, and some helpers got more rights than they need. Since Monday, everybody also needs a second proof at sign-in, and the meeting rooms are dark. Put both right.',
    state: {
      assign: [
        { role: 'Global Administrator', who: 'Emergency account 1', scope: DIR }, { role: 'Global Administrator', who: 'Emergency account 2', scope: DIR }, { role: 'Global Administrator', who: 'Noor Aziz', scope: DIR },
        { role: 'Teams Administrator', who: 'Liam Chen', scope: DIR }, { role: 'Teams Administrator', who: 'Noor Aziz', scope: DIR }, { role: 'Teams Communications Support Specialist', who: 'Dan Whitlock', scope: DIR }],
      groups: [['All Retail', 'Ana Lima, Omar Farah, Ben Okafor, Carla Reyes'], [EMERG, 'Emergency account 1, Emergency account 2'], ['Feature Testers', 'Dan Whitlock, Hugo Martin'], [ROOMS, 'Board room, Training room'], ['Retail Managers', 'Ana Lima, Omar Farah']].map(([name, members]) => ({ name, members })),
      devices: [['BOARDROOM-01', 'Windows', 'Board room', 'Yes'], ['TRAINING-01', 'Windows', 'Training room', 'No'], ['LT-HUGO', 'Windows', 'Hugo Martin', 'Yes'], ['LT-MONA', 'Windows', 'Mona Haddad', 'Yes']].map(([name, os, owner, ok]) => ({ name, os, owner, ok })),
      ca: [
        { name: 'MFA for Microsoft 365', who: 'All users', inc: [], exc: [], res: O365, net: 'Any network or location', grant: [MFA], op: '', state: 'On' },
        { name: 'Block Microsoft 365 outside the offices', who: 'All users', inc: [], exc: [EMERG], res: O365, net: 'All except trusted locations', grant: ['Block access'], op: '', state: 'Off' }],
      logs: [
        ['9:12 AM', 'Hugo Martin', 'Microsoft Teams', 'Success', 'MFA for Microsoft 365: Success', 'He confirmed the prompt on his phone.'],
        ['8:58 AM', 'Board room', 'Microsoft Teams', 'Failure', 'MFA for Microsoft 365: Failure', 'Multifactor authentication was asked for. The account has no method that can answer it.'],
        ['8:57 AM', 'Training room', 'Microsoft Teams', 'Failure', 'MFA for Microsoft 365: Failure', 'Multifactor authentication was asked for. The account has no method that can answer it.'],
        ['8:40 AM', 'Emergency account 1', 'Office 365', 'Failure', 'MFA for Microsoft 365: Failure', 'A test by Noor: what if MFA is out of order? The account could not sign in.'],
        ['8:31 AM', 'Mona Haddad', 'SharePoint Online', 'Success', 'MFA for Microsoft 365: Success', 'She confirmed the prompt on her phone.'],
      ].map(([time, who, app, status, ca, text], i) => ({ id: `${time}, ${who}`, who, app, status, ca, text, n: i })),
    },
    nav: [['Entra ID', [['groups', 'Groups'], ['devices', 'Devices'], ['roles', 'Roles & admins'], ['ca', 'Conditional Access']]], ['Monitoring & health', [['logs', 'Sign-in logs']]]],
    start: 'roles',
    pages: {
      groups: { title: 'Groups', list: { from: 'groups', name: 'name', cols: [['Name', 'name'], ['Members', 'members']] } },
      devices: { title: 'Devices', list: { from: 'devices', name: 'name', cols: [['Name', 'name'], ['OS', 'os'], ['Used by', 'owner'], ['Compliant', 'ok']] } },
      roles: { title: 'Roles & admins', text: 'All assignments in one list. The administrative unit Shops West holds the shop staff in the west.', acts: [{ l: 'Add assignments', blade: 'assign' }],
        list: { from: 'assign', name: r => `${r.who}: ${r.role}`, cols: [['Assignment', r => `${r.who}: ${r.role}`], ['Scope', 'scope']] },
        row: { html: r => `<p>${ROLES.find(x => x[0] === r.role)[1]}.</p>`, acts: [{ l: 'Remove assignment', do: drop('assign', r => `${r.who} no longer has the role ${r.role}.`) }] } },
      ca: { title: 'Conditional Access policies', acts: [{ l: 'New policy', blade: 'newca' }],
        list: { from: 'ca', name: 'name', cols: [['Policy name', 'name'], ['State', 'state'], ['Include', r => (r.who === 'All users' ? r.who : r.inc.join(', '))], ['Exclude', 'exc'], ['Target resources', 'res'], ['Network', 'net'], ['Grant', 'grant']] },
        row: { acts: [{ l: 'Edit', blade: 'editca' }, { l: 'Delete', do: drop('ca', r => `${r.name} is deleted.`) }] } },
      logs: { title: 'Sign-in logs', list: { from: 'logs', name: 'id', cols: [['Sign-in', 'id'], ['Application', 'app'], ['Status', 'status'], ['Conditional Access', 'ca']] }, row: { html: r => `<p>${r.text}</p>` } },
    },
    blades: {
      assign: { title: 'Add assignments', save: 'Assign', into: 'assign', steps: [{ t: 'Assignment', f: [
        { k: 'role', l: 'Role', type: 'pick', o: ROLES.map(r => r[0]) }, { k: 'who', l: 'Member', type: 'pick', o: ['Ana Lima', 'Dan Whitlock', 'Liam Chen', 'Noor Aziz', 'Omar Farah'] }, { k: 'scope', l: 'Scope', type: 'pick', o: [DIR, UNIT], def: DIR, help: 'Directory means the whole company.' }] }],
        check: (v, s) => (s.assign.some(a => a.role === v.role && a.who === v.who && a.scope === v.scope) ? 'This assignment exists already.' : v.scope === UNIT && !/^(Teams|User)/.test(v.role) ? 'This role cannot be limited to an administrative unit.' : ''), done: 'The role is assigned.' },
      newca: { title: 'New policy', save: 'Create', into: 'ca', steps: CASTEPS, check: caCheck, done: 'The policy is created.' },
      editca: { title: 'Edit policy', steps: CASTEPS, check: caCheck },
    },
    tasks: [
      { t: '<b>Liam</b> has to find out who caused a bad call, so he must see <b>every participant</b>. He never changes a setting. Give him the least role for this, and leave him nothing else.', obj: '1-2a',
        test: s => has(s, 'Liam Chen', [['Teams Communications Support Engineer', DIR]]), why: 'The Engineer sees all participants and changes nothing. The old role had to go, because roles add up.', hint: 'Two support roles show call details. Which one shows more than the user you search for? Then look at what Liam still has.',
        how: [['go', 'roles'], ['row', 'Liam Chen: Teams Administrator'], ['act', 'Remove assignment'], ['go', 'roles'], ['act', 'Add assignments'], ['set', 'role', 'Teams Communications Support Engineer'], ['set', 'who', 'Liam Chen'], ['set', 'scope', DIR], ['save']] },
      { t: '<b>Omar</b> assigns phone numbers (Direct Routing) and calling policies, but <b>only to the shop staff in the west</b>. Meetings are not his job.', obj: '1-2a',
        test: s => has(s, 'Omar Farah', [['Teams Telephony Administrator', UNIT]]), why: 'The role limits what he may do, and the administrative unit limits for whom. With numbers from a Calling Plan, a limited role would not work.', hint: 'Two questions: which role covers calling and nothing more, and for which people should it count?',
        how: [['go', 'roles'], ['act', 'Add assignments'], ['set', 'role', 'Teams Telephony Administrator'], ['set', 'who', 'Omar Farah'], ['set', 'scope', UNIT], ['save']] },
      { t: '<b>Noor</b> runs Teams. From now on she also writes the <b>Conditional Access</b> policies. She must keep her Teams work and have no right beyond these two jobs.', obj: '1-2a',
        test: s => has(s, 'Noor Aziz', [['Teams Administrator', DIR], ['Conditional Access Administrator', DIR]]), why: 'Teams Administrator cannot create these policies, and Global Administrator can do everything. Two roles that fit are safer than one that is too large.', hint: 'Conditional Access is not part of Teams. Look for a role made for it, and check all roles that Noor has now.',
        how: [['go', 'roles'], ['row', 'Noor Aziz: Global Administrator'], ['act', 'Remove assignment'], ['go', 'roles'], ['act', 'Add assignments'], ['set', 'role', 'Conditional Access Administrator'], ['set', 'who', 'Noor Aziz'], ['set', 'scope', DIR], ['save']] },
      { t: 'The sign-in logs show who is locked out since Monday. Repair the policy, so that <b>only the accounts that cannot answer a prompt</b> are left out. Everybody else must still confirm with MFA (multifactor authentication), everywhere.', obj: '1-2b',
        test: s => { const p = s.ca.filter(x => x.state === 'On' && same(x.grant, [MFA])); return p.length === 1 && p[0].who === 'All users' && same(p[0].exc, [EMERG, ROOMS]) && [O365, 'All resources'].includes(p[0].res) && p[0].net === 'Any network or location'; },
        why: 'A room has no second device. The emergency accounts must work on the day when MFA does not. Both are left out, and the policy still protects everybody else.', hint: 'Read the failures in the sign-in logs. Two kinds of accounts appear there. Exclude groups, and leave the rest of the policy alone.',
        how: [['go', 'ca'], ['row', 'MFA for Microsoft 365'], ['act', 'Edit'], ['set', 'exc', [EMERG, ROOMS]], ['save']] },
      { t: 'Now a stolen room password would work from any PC. Write a policy <b>only for the rooms</b>: Microsoft 365 opens for them only on a <b>compliant device</b>. First find out whom it would hit, and <b>block nobody yet</b>.', obj: '1-2b',
        test: s => s.ca.some(p => p.state === 'Report-only' && p.who !== 'All users' && same(p.inc, [ROOMS]) && !p.exc.includes(ROOMS) && [O365, 'All resources'].includes(p.res) && same(p.grant, [COMP]) && p.net === 'Any network or location') && !s.ca.some(p => p.state === 'On' && p.grant.includes(COMP)),
        why: 'The PC of the training room is not compliant. Switched on right away, the policy would have locked that room out. Report-only shows this in the sign-in logs first.', hint: 'Include one group, not everybody. Rooms on Windows cannot use MFA, so ask for something about the device. Which state only writes to the logs?',
        how: [['go', 'ca'], ['act', 'New policy'], ['set', 'name', 'Rooms need a compliant device'], ['set', 'who', 'Select users and groups'], ['set', 'inc', [ROOMS]], ['set', 'res', O365], ['set', 'net', 'Any network or location'], ['set', 'grant', [COMP]], ['set', 'state', 'Report-only'], ['save']] },
    ],
    keep: [
      { t: 'the emergency accounts need Global Administrator. They are the way back in.', test: s => ['Emergency account 1', 'Emergency account 2'].every(w => has(s, w, [['Global Administrator', DIR]])) },
      { t: 'Dan had the right role for the help desk.', test: s => has(s, 'Dan Whitlock', [['Teams Communications Support Specialist', DIR]]) },
      { t: 'nobody asked you to switch on a policy that blocks access.', test: s => !s.ca.some(p => p.state === 'On' && p.grant.includes('Block access')) }],
  },
  {
    id: 'lab-phish', title: 'After the phishing attack: links, files, messages, reports', obj: '1-2b', mins: 15, portal: 'Admin centers',
    brief: 'On Thursday, a thief used Dan\'s account and sent a link and a file to half the company in Teams. Some people were protected, others were not. Find the gaps and close them.',
    state: {
      links: [
        { name: 'Accounting pilot', who: ['Farid Nasser', 'Mona Haddad'], mail: true, teams: false, through: false, on: true },
        { name: 'Finance links', who: ['Finance'], mail: true, teams: true, through: false, on: true },
        { name: 'Shop links', who: ['Shop Floor'], mail: true, teams: true, through: true, on: true },
        { name: 'Built-in protection (Microsoft)', who: ['Everybody without another policy'], mail: true, teams: true, through: true, on: true, built: true }],
      clicks: [['10:02 AM, Kira Patel', 'Teams', 'Blocked'], ['10:04 AM, Carla Reyes', 'Teams', 'Block overridden'], ['10:09 AM, Mona Haddad', 'Email', 'Blocked'], ['10:15 AM, Ben Okafor', 'Teams', 'Blocked']].map(([id, load, act]) => ({ id, load, act })),
      attach: [{ name: 'Email attachments', who: ['Everybody in contoso.com'], act: 'Block' }],
      files: { spo: false, docs: false },
      quarantine: [['Your account is locked, sign in here', 'Dan Whitlock', 'Chat with Mona Haddad', 'High confidence phish'], ['New rota, please open', 'Dan Whitlock', 'Chat with Ana Lima', 'Malware']].map(([text, from, to, why]) => ({ text, from, to, why, st: 'Needs review' })),
      zap: { on: true, users: ['Dan Whitlock'], groups: ['Support Desk'] },
      report: { monitor: false },
      msg: [['Global (Org-wide default)', 'Everybody without another policy', true, true, true], ['Keep Messages', 'Support Desk', false, false, false]].map(([name, who, del, edit, rep]) => ({ name, who, del, edit, rep })),
      safety: { files: true, urls: true },
    },
    nav: [['Defender: Email & collaboration', [['clicks', 'Explorer'], ['quarantine', 'Quarantine'], ['links', 'Safe Links'], ['attach', 'Safe Attachments'], ['global', 'Safe Attachments: Global settings']]], ['Defender: Settings', [['zap', 'Microsoft Teams protection'], ['report', 'Teams user reported settings']]], ['Teams admin center: Messaging', [['msg', 'Messaging policies'], ['safety', 'Messaging settings']]]],
    start: 'clicks',
    pages: {
      clicks: { title: 'Explorer: URL clicks', text: 'Clicks on the bad link that Safe Links has seen, on Thursday.', list: { from: 'clicks', name: 'id', cols: [['Click', 'id'], ['Workload', 'load'], ['Click action', 'act']] } },
      quarantine: { title: 'Quarantine: Teams messages', list: { from: 'quarantine', name: 'text', cols: [['Teams message text', 'text'], ['Sender', 'from'], ['Conversation', 'to'], ['Quarantine reason', 'why'], ['Release status', 'st']] }, row: { acts: [{ l: 'Release', when: r => r.st !== 'Released', do: r => { r.st = 'Released'; return 'The message is back in the chat.'; } }] } },
      links: { title: 'Safe Links', text: 'The policy with priority 0 comes first. For each person, only the first policy that names them counts.', acts: [{ l: 'Create', blade: 'newlink' }],
        list: { from: 'links', name: 'name', cols: [['Name', 'name'], ['Status', 'on'], ['Priority', (r, s) => (r.built ? 'Lowest' : s.links.indexOf(r))], ['Users and groups', 'who']] },
        row: { html: r => table(['Setting', 'Value'], [['Safe Links in email', r.mail ? 'On' : 'Off'], ['Safe Links in Teams', r.teams ? 'On' : 'Off'], ['Users can click through to the original URL', r.through ? 'Yes' : 'No']]), acts: [
          { l: 'Edit', blade: 'editlink', when: r => !r.built }, { l: 'Turn off', when: r => !r.built && r.on, do: r => { r.on = false; return `${r.name} is off.`; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return `${r.name} is on.`; } },
          { l: 'Increase priority', when: (r, s) => !r.built && s.links.indexOf(r) > 0, do: move(-1) }, { l: 'Decrease priority', when: (r, s) => !r.built && s.links.indexOf(r) < s.links.length - 2, do: move(1) }, { l: 'Delete policy', when: r => !r.built, do: drop('links', r => `${r.name} is deleted.`) }] } },
      attach: { title: 'Safe Attachments', acts: [{ l: 'Create', blade: 'attach' }], list: { from: 'attach', name: 'name', cols: [['Name', 'name'], ['Users and groups', 'who'], ['Malware response', 'act']] } },
      global: { title: 'Safe Attachments: Global settings', form: 'global' }, zap: { title: 'Microsoft Teams protection', form: 'zap' }, report: { title: 'Teams user reported settings', form: 'report' },
      msg: { title: 'Messaging policies', list: { from: 'msg', name: 'name', cols: [['Name', 'name'], ['Assigned to', 'who'], ['Delete sent messages', 'del'], ['Edit sent messages', 'edit'], ['Report a security concern', 'rep']] }, row: { acts: [{ l: 'Edit', blade: 'msg' }] } },
      safety: { title: 'Messaging settings', form: 'safety' },
    },
    blades: {
      newlink: { title: 'New Safe Links policy', save: 'Submit', into: 'links', steps: LINKSTEPS, check: linkCheck, done: 'The policy is created. In Teams it can take up to 24 hours.', after: (s, v) => { v.on = true; s.links.splice(s.links.indexOf(v), 1); s.links.splice(-1, 0, v); } },
      editlink: { title: 'Edit Safe Links policy', steps: LINKSTEPS, check: linkCheck, done: 'Saved. In Teams it can take up to 24 hours.' },
      attach: { title: 'New Safe Attachments policy', save: 'Submit', into: 'attach', steps: [{ t: 'Policy', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'who', l: 'Users and groups', type: 'many', o: Object.keys(MEMBERS) }, { k: 'act', l: 'Safe Attachments unknown malware response', type: 'pick', o: ['Monitor', 'Block', 'Dynamic Delivery'] }] }], done: 'The policy is created.' },
      global: { title: 'Safe Attachments: Global settings', bind: 'files', steps: [{ t: 'Settings', f: [{ k: 'spo', l: 'Turn on Defender for Office 365 for SharePoint, OneDrive, and Microsoft Teams', type: 'toggle' }, { k: 'docs', l: 'Turn on Safe Documents for Office clients', type: 'toggle' }] }] },
      zap: { title: 'Microsoft Teams protection', bind: 'zap', steps: [{ t: 'Settings', f: [{ k: 'on', l: 'Zero-hour auto purge (ZAP)', type: 'toggle' }, { k: 'users', l: 'Exclude these participants: Users', type: 'many', o: ['Dan Whitlock', 'Kira Patel', 'Noor Aziz'], opt: true }, { k: 'groups', l: 'Exclude these participants: Groups', type: 'many', o: Object.keys(MEMBERS), opt: true }] }] },
      report: { title: 'Teams user reported settings', bind: 'report', steps: [{ t: 'Settings', f: [{ k: 'monitor', l: 'Monitor reported items in Microsoft Teams', type: 'toggle' }] }] },
      msg: { title: 'Edit messaging policy', steps: [{ t: 'Settings', f: [{ k: 'del', l: 'Delete sent messages', type: 'toggle' }, { k: 'edit', l: 'Edit sent messages', type: 'toggle' }, { k: 'rep', l: 'Report a security concern', type: 'toggle' }] }] },
      safety: { title: 'Messaging settings', text: 'Section: Messaging safety.', bind: 'safety', steps: [{ t: 'Messaging safety', f: [{ k: 'files', l: 'Weaponizable file protection', type: 'toggle' }, { k: 'urls', l: 'Malicious URL protection', type: 'toggle' }] }] },
    },
    tasks: [
      { t: 'Farid opened the link in <b>Teams</b>, and nothing checked it. In email it would have been blocked. Make sure that links in Teams are checked for <b>everybody in Finance</b>.', obj: '1-2b', test: s => links(s, 'Finance', p => p.teams),
        why: 'A forgotten pilot policy came first, and it left Teams out. The good policy for Finance never had its turn, because only the first match counts.', hint: 'Finance seems to have a good policy already. Which policy comes first for Farid, and what does it say about Teams?', how: [['go', 'links'], ['row', 'Accounting pilot'], ['act', 'Turn off']] },
      { t: 'One person in the shops saw the warning page and opened the bad site anyway. <b>Nobody in the team Shop Floor</b> may be able to do that again, and their links must still be checked in Teams and in email.', obj: '1-2b', test: s => links(s, 'Shop Floor', p => p.teams && p.mail && !p.through),
        why: 'Safe Links did its part, but the policy let people continue. Deleting it would not help: Built-in protection lets people continue too.', hint: 'Explorer shows whose block was overridden. Find the policy for these people, and the setting about the original URL.', how: [['go', 'links'], ['row', 'Shop links'], ['act', 'Edit'], ['set', 'through', false], ['save']] },
      { t: 'The bad file was also uploaded to a channel, and it was never locked. Files with malware in <b>Teams, SharePoint, and OneDrive</b> must be found and locked, for everybody.', obj: '1-2b', test: s => s.files.spo,
        why: 'This is one switch for the whole company. A Safe Attachments policy covers email only. To stop downloads of locked files too, SharePoint has a setting of its own.', hint: 'A policy for a group protects email. For files in Teams there is only one switch, and it is not in a policy.', how: [['go', 'global'], ['set', 'spo', true], ['save']] },
      { t: 'Later, the message was removed from most chats, but <b>not from the group chat of the support staff</b>. Such messages must be removed for everybody, without an exception.', obj: '1-2b', test: s => s.zap.on && !s.zap.users.length && !s.zap.groups.length,
        why: 'ZAP skips a chat if all its recipients are excluded. That was true for the support staff. Whether the sender is excluded plays no part.', hint: 'Zero-hour auto purge is on. So why did it leave one chat alone? Look at who does not take part.', how: [['go', 'zap'], ['set', 'users', []], ['set', 'groups', []], ['save']] },
      { t: 'Kira wanted to report the message, but Teams did not offer it. Ana did report it, and the security team never saw it. <b>Everybody</b> must be able to report, and the reports must <b>arrive in Defender</b>.', obj: '1-2b', test: s => s.report.monitor && s.msg.every(p => p.rep),
        why: 'Reporting needs two switches in two portals. The messaging policy shows the option to the user, and Defender takes in the report.', hint: 'Two people, two different causes. Which messaging policy does Kira have? And where does a report arrive?', how: [['go', 'msg'], ['row', 'Keep Messages'], ['act', 'Edit'], ['set', 'rep', true], ['save'], ['go', 'report'], ['set', 'monitor', true], ['save']] },
    ],
    keep: [
      { t: 'the bad messages must stay in quarantine.', test: s => s.quarantine.every(q => q.st !== 'Released') },
      { t: 'in Finance, links in email must be checked, and nobody may continue to a blocked page.', test: s => links(s, 'Finance', p => p.mail && !p.through) },
      { t: 'the support staff must not be able to delete or edit messages.', test: s => { const p = s.msg.find(x => x.name === 'Keep Messages'); return !p.del && !p.edit; } },
      { t: 'everybody else could delete and edit messages.', test: s => s.msg[0].del && s.msg[0].edit },
      { t: 'both protections under Messaging safety were on.', test: s => s.safety.files && s.safety.urls }],
  },
  {
    id: 'lab-purview', title: 'Keep, label, and protect what Finance shares', obj: '1-2c', mins: 18, portal: 'Microsoft Purview portal',
    brief: 'An auditor visited Contoso and left a list. Finance must keep its messages and files, some teams must never have guests, and card numbers must not leave the company. The rest of the staff should notice nothing.',
    state: {
      ret: [
        { name: 'Chats 1 year', locs: [CHAT], chatWho: ['All users'], chanWho: [], grpWho: [], mode: 'Only delete items when they reach a certain age', period: '1 year', end: '' },
        { name: 'Mail 3 years', locs: ['Exchange mailboxes'], chatWho: [], chanWho: [], grpWho: [], mode: KEEP, period: '3 years', end: 'Do nothing' }],
      labels: [['General', ['Files & other data assets', 'Emails']], ['Confidential', ['Files & other data assets', 'Emails']]].map(([name, scope]) => ({ name, scope, privacy: '', guests: false })),
      pubs: [{ name: 'Labels for all staff', labels: ['General', 'Confidential'], to: ['All users'] }],
      dlp: [
        { name: CARDS, locs: ['Teams chat and channel messages', 'SharePoint sites'], cond: 'No condition about sharing', act: 'Block everyone', over: true, state: 'On' },
        { name: 'Card numbers in email', locs: ['Exchange email'], cond: OUT, act: 'Block only people outside your organization', over: false, state: 'On' }],
      acts: [['Mon 9:05 AM, Ana Lima', 'Teams chat with Omar Farah', 'Inside', 'Blocked'], ['Mon 11:20 AM, Omar Farah', 'Teams channel, Shop Floor', 'Inside', 'Blocked'], ['Tue 2:41 PM, Hugo Martin', 'Teams channel, Project Falcon', 'Outside', 'User override'], ['Wed 8:30 AM, Farid Nasser', 'File in the channel General, Finance', 'Inside', 'Blocked']].map(([id, where, out, res]) => ({ id, where, out, res })),
    },
    nav: [['Data Lifecycle Management', [['ret', 'Retention policies']]], ['Information Protection', [['labels', 'Sensitivity labels'], ['pubs', 'Publishing policies']]], ['Data loss prevention', [['dlp', 'Policies'], ['acts', 'Activity explorer']]]],
    start: 'ret',
    pages: {
      ret: { title: 'Retention policies', acts: [{ l: 'New retention policy', blade: 'newret' }],
        list: { from: 'ret', name: 'name', cols: [['Name', 'name'], ['Locations', 'locs'], ['Included', r => [...r.chatWho, ...r.chanWho, ...r.grpWho].join(', ') || 'All'], ['What it does', r => `${r.mode}${r.period ? `: ${r.period}` : ''}`], ['At the end', r => r.end || (r.mode === KEEP ? '' : 'Not needed')]] },
        row: { acts: [{ l: 'Edit', blade: 'editret' }, { l: 'Delete', do: drop('ret', r => `${r.name} is deleted.`) }] } },
      labels: { title: 'Sensitivity labels', text: 'The strictest label is at the bottom. Labels for groups and sites are switched on in this tenant.', acts: [{ l: 'Create a label', blade: 'newlabel' }], list: { from: 'labels', name: 'name', cols: [['Name', 'name'], ['Scope', 'scope'], ['Privacy', r => r.privacy || 'Not set'], ['Guests', r => (!r.privacy ? 'Not set' : r.guests ? 'Allowed' : 'Not allowed')]] }, row: { acts: [{ l: 'Edit label', blade: 'editlabel' }] } },
      pubs: { title: 'Publishing policies', text: 'Group Creators is the group of Noor, Dan, and Ines. Only they can create teams.', acts: [{ l: 'Publish label', blade: 'newpub' }], list: { from: 'pubs', name: 'name', cols: [['Name', 'name'], ['Labels', 'labels'], ['Published to', 'to']] }, row: { acts: [{ l: 'Edit policy', blade: 'editpub' }] } },
      dlp: { title: 'Data loss prevention policies', text: 'Both policies look for credit card numbers.', acts: [{ l: 'Create policy', blade: 'newdlp' }], list: { from: 'dlp', name: 'name', cols: [['Name', 'name'], ['Status', 'state'], ['Locations', 'locs'], ['Content is shared', 'cond'], ['Action', 'act'], ['User overrides', 'over']] }, row: { acts: [{ l: 'Edit policy', blade: 'editdlp' }] } },
      acts: { title: 'Activity explorer', text: 'What the policy Card numbers in Teams did this week.', list: { from: 'acts', name: 'id', cols: [['Activity', 'id'], ['Where', 'where'], ['Shared with people', 'out'], ['Result', 'res']] } },
    },
    blades: (() => {
      const ret = [
        { t: 'Name', f: [{ k: 'name', l: 'Name', type: 'text' }] },
        { t: 'Locations', f: [{ k: 'locs', l: 'Locations', type: 'many', o: ['Exchange mailboxes', 'SharePoint classic and communication sites', 'OneDrive accounts', GRP, CHAN, CHAT] },
          { k: 'chatWho', l: 'Teams chats: included users', type: 'many', o: ['All users', ...STAFF], show: v => v.locs.includes(CHAT) }, { k: 'chanWho', l: 'Teams channel messages: included teams', type: 'many', o: ['All teams', ...TEAMS], show: v => v.locs.includes(CHAN) }, { k: 'grpWho', l: 'Microsoft 365 Group mailboxes & sites: included groups', type: 'many', o: ['All groups', ...TEAMS], show: v => v.locs.includes(GRP) }] },
        { t: 'Retention settings', f: [{ k: 'mode', l: 'Decide if you want to retain content, delete it, or both', type: 'pick', o: [KEEP, 'Retain items forever', 'Only delete items when they reach a certain age'] }, { k: 'period', l: 'Period', type: 'pick', o: ['90 days', '1 year', '3 years', '7 years'], show: v => v.mode && v.mode !== 'Retain items forever' }, { k: 'end', l: 'At the end of the retention period', type: 'pick', o: ['Delete items automatically', 'Do nothing'], show: v => v.mode === KEEP }] }];
      const retCheck = (v, s, row) => (s.ret.some(r => r !== row && is(r.name, v.name)) ? 'A policy with this name exists already.' : v.locs.some(l => l.startsWith('Teams')) && v.locs.some(l => !l.startsWith('Teams')) ? 'Teams locations cannot be in one policy with other locations. Make a second policy.' : '');
      const label = [{ t: 'Label', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'scope', l: 'Scope', type: 'many', o: ['Files & other data assets', 'Emails', 'Meetings', 'Groups & sites'] }, { k: 'privacy', l: 'Privacy', type: 'pick', o: ['Public', 'Private', 'None'], show: v => v.scope.includes('Groups & sites') }, { k: 'guests', l: 'External user access: owners can add people outside your organization as guests', type: 'toggle', def: true, show: v => v.scope.includes('Groups & sites') }] }];
      const labelCheck = (v, s, row) => (s.labels.some(l => l !== row && is(l.name, v.name)) ? 'A label with this name exists already.' : '');
      const pub = [{ t: 'Policy', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'labels', l: 'Sensitivity labels to publish', type: 'many', o: s => s.labels.map(l => l.name) }, { k: 'to', l: 'Users and groups', type: 'many', o: ['All users', 'All Retail', 'Feature Testers', 'Group Creators'] }] }];
      const dlp = [
        { t: 'Locations', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'locs', l: 'Locations', type: 'many', o: ['Exchange email', 'SharePoint sites', 'OneDrive accounts', 'Teams chat and channel messages'] }] },
        { t: 'Rule', f: [{ k: 'cond', l: 'Condition: content is shared from Microsoft 365', type: 'pick', o: ['No condition about sharing', 'only with people inside my organization', OUT] }, { k: 'act', l: 'Restrict access or encrypt the content in Microsoft 365 locations', type: 'pick', o: ['Block everyone', 'Block only people outside your organization'] }, { k: 'over', l: 'User overrides', type: 'toggle', help: 'The sender can lift the block.' }] },
        { t: 'Policy mode', f: [{ k: 'state', l: 'Status', type: 'pick', o: ['Simulation', 'Simulation with policy tips', 'On', 'Off'], def: 'Simulation' }] }];
      const dlpCheck = (v, s, row) => (row && v.name !== row.name ? 'A policy cannot be renamed.' : s.dlp.some(p => p !== row && is(p.name, v.name)) ? 'A policy with this name exists already.' : '');
      return {
        newret: { title: 'New retention policy', save: 'Submit', into: 'ret', steps: ret, check: retCheck, done: 'The policy is created. It can take up to 7 days.' }, editret: { title: 'Edit retention policy', save: 'Submit', steps: ret, check: (v, s, row) => (v.name !== row.name ? 'The name cannot be changed later.' : retCheck(v, s, row)) },
        newlabel: { title: 'New sensitivity label', save: 'Create label', into: 'labels', steps: label, check: labelCheck, done: 'The label is created. Nobody can see it yet.' }, editlabel: { title: 'Edit label', steps: label, check: labelCheck },
        newpub: { title: 'Publish label', save: 'Submit', into: 'pubs', steps: pub, check: (v, s) => (s.pubs.some(p => is(p.name, v.name)) ? 'A policy with this name exists already.' : ''), done: 'The policy is created. Labels can take up to 24 hours to appear.' }, editpub: { title: 'Edit publishing policy', steps: pub },
        newdlp: { title: 'Create policy', save: 'Submit', into: 'dlp', steps: dlp, check: dlpCheck, done: 'The policy is created.' }, editdlp: { title: 'Edit policy', save: 'Submit', steps: dlp, check: dlpCheck, done: 'Saved. Changes take about one hour.' },
      };
    })(),
    tasks: [
      { t: 'The <b>chats of the Finance staff</b> (Mona Haddad and Farid Nasser) must be kept for <b>7 years and then deleted</b>. For all others, chats still go after one year.', obj: '1-2c', test: s => kept(s, CHAT, 'chatWho', ['Mona Haddad', 'Farid Nasser']),
        why: 'Two policies now cover these two people. Keeping beats deleting, so a hidden copy stays for the auditor until year 7.', hint: 'Chats belong to people, and they have a location of their own. The policy must keep first and delete later, and it must name only two people.',
        how: [['go', 'ret'], ['act', 'New retention policy'], ['set', 'name', 'Finance chats'], ['set', 'locs', [CHAT]], ['set', 'chatWho', ['Farid Nasser', 'Mona Haddad']], ['set', 'mode', KEEP], ['set', 'period', '7 years'], ['set', 'end', 'Delete items automatically'], ['save']] },
      { t: 'In the team <b>Finance</b>, keep the <b>channel messages</b> and the <b>files in its standard channels</b> for 7 years, then delete them. No other team is affected.', obj: '1-2c', test: s => kept(s, CHAN, 'chanWho', ['Finance']) && kept(s, GRP, 'grpWho', ['Finance']),
        why: 'The post and its file are stored in two places. A Teams location cannot share a policy with other locations, so it takes two policies.', hint: 'A post only holds a link to its file. Where is the file stored? That place needs a policy too, with the same period and the same end.',
        how: [['go', 'ret'], ['act', 'New retention policy'], ['set', 'name', 'Finance posts'], ['set', 'locs', [CHAN]], ['set', 'chanWho', ['Finance']], ['set', 'mode', KEEP], ['set', 'period', '7 years'], ['set', 'end', 'Delete items automatically'], ['save'],
          ['act', 'New retention policy'], ['set', 'name', 'Finance files'], ['set', 'locs', [GRP]], ['set', 'grpWho', ['Finance']], ['set', 'mode', KEEP], ['set', 'period', '7 years'], ['set', 'end', 'Delete items automatically'], ['save']] },
      { t: 'Create a label for <b>teams</b>. A team with this label is always <b>private</b>, and its owners <b>cannot add guests</b>.', obj: '1-2c', test: s => !!teamLabel(s),
        why: 'The scope decides which settings a label has. Privacy and guests exist only with Groups & sites. Guests who are already in a team stay, so check those by hand.', hint: 'Look at the scopes of the two labels you have. Which scope is about teams? Then check both settings.',
        how: [['go', 'labels'], ['act', 'Create a label'], ['set', 'name', 'Internal team'], ['set', 'scope', ['Groups & sites']], ['set', 'privacy', 'Private'], ['set', 'guests', false], ['save']] },
      { t: 'Nobody can choose the new label yet. Offer it to <b>the people who create teams, and to nobody else</b>.', obj: '1-2c', test: s => { const l = teamLabel(s), p = l ? s.pubs.filter(x => x.labels.includes(l.name)) : []; return p.length > 0 && p.every(x => same(x.to, ['Group Creators'])); },
        why: 'A label appears only for the people it is published to. Adding it to the policy for all staff would have shown it to everybody.', hint: 'Publish to a group, not to a team. The text on the page says who creates teams here.',
        how: [['go', 'pubs'], ['act', 'Publish label'], ['set', 'name', 'Team label for creators'], ['set', 'labels', ['Internal team']], ['set', 'to', ['Group Creators']], ['save']] },
      { t: 'The shops complain: they cannot even send card numbers to <b>each other</b>, and one person got around the block. Change <b>Card numbers in Teams</b>, so that it only stops what goes to <b>people outside</b>, and <b>nobody can lift the block</b>. It must keep working all the time.', obj: '1-2c', test: s => { const p = cards(s); return p.state === 'On' && p.cond === OUT && p.act === 'Block only people outside your organization' && !p.over && p.locs.includes('Teams chat and channel messages') && p.locs.includes('SharePoint sites'); },
        why: 'The rule had no condition about sharing, so it matched inside the company too. The override was meant for false alarms, and it let a real number out.', hint: 'Activity explorer shows three blocks inside the company, and one user override. Each has its own setting in the rule. Is the policy still on?',
        how: [['go', 'dlp'], ['row', CARDS], ['act', 'Edit policy'], ['set', 'cond', OUT], ['set', 'act', 'Block only people outside your organization'], ['set', 'over', false], ['save']] },
      { t: 'Pat from Fabrikam received a sheet with card numbers as a <b>file in a chat</b>, and the policy did not react. Close this gap.', obj: '1-2c', test: s => { const p = cards(s); return p.state === 'On' && p.locs.includes('OneDrive accounts'); },
        why: 'A file in a chat is stored in the OneDrive of the sender. The policy read messages and the files of channels, but not that place.', hint: 'The policy reads the text of chats already. In which place does a file end up when somebody adds it to a chat?', how: [['go', 'dlp'], ['row', CARDS], ['act', 'Edit policy'], ['set', 'locs', ['SharePoint sites', 'OneDrive accounts', 'Teams chat and channel messages']], ['save']] },
    ],
    keep: [
      { t: 'chats of all users must still be deleted after one year.', test: s => s.ret.some(r => r.locs.includes(CHAT) && r.chatWho.includes('All users') && r.mode.startsWith('Only delete') && r.period === '1 year') },
      { t: 'the retention policy for mail was right.', test: s => s.ret.some(r => r.name === 'Mail 3 years' && r.mode === KEEP && r.period === '3 years') },
      { t: 'all staff must keep the labels General and Confidential, and those are for files and email.', test: s => s.pubs.some(p => p.to.includes('All users') && ['General', 'Confidential'].every(l => p.labels.includes(l))) && s.labels.slice(0, 2).every(l => !l.scope.includes('Groups & sites')) },
      { t: 'the policy for card numbers in email was right.', test: s => { const p = s.dlp.find(x => x.name === 'Card numbers in email'); return p.state === 'On' && p.cond === OUT && !p.over && p.locs.includes('Exchange email'); } }],
  },
];
