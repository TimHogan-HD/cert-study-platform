// Admin labs of MS-700, domain 4, and the capstone. The format is described in js/labs.js.
// The people are those of tenant.js. Shop 41, the company Proseware, and all values are made up.
const tbl = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${cols[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const low = x => String(x || '').trim().replace(/\s+/g, ' ').toLowerCase();
const same = (a, b) => a.length === b.length && b.every(x => a.includes(x));
const GLOBAL = 'Global (Org-wide default)';

/* ---------- lab 1: bad calls ---------- */
const DAYS = { 'Jan 1, 2025': 0, 'Nov 30, 2026': 1, 'Dec 1, 2026': 2, 'Dec 14, 2026': 3, 'Dec 31, 2026': 4, 'No end date': 9 }; // in order of time
const GOOD = 'buildings-december.csv', active = (s, day) => s.files.filter(f => f.kind === 'Building' && DAYS[f.from] <= day && DAYS[f.to] >= day);
const mapped = s => { const f = active(s, 2), g = active(s, 3); return f.length === 1 && g.length === 1 && f[0].name === GOOD && g[0].name === GOOD; };
const oldMap = s => mapped(s) || active(s, 3).some(f => f.name !== 'shop41-only.csv');
const past = s => [0, 1].every(d => { const f = active(s, d); return f.length === 1 && f[0].name !== 'shop41-only.csv'; });
const CALLS = {
  'Omar Farah': ['Shop 41 sales meeting, December 10', ['44 ms', '8.9%', '142 ms', '29%', 'Cable', '10.41.0.0/24', 'Yes'], ['7 ms', '0.3%', '51 ms', '30%']],
  'Carla Reyes': ['Shop 41 sales meeting, December 11', ['39 ms', '7.4%', '138 ms', '35%', 'Wi-Fi, -52 dBm', '10.41.0.0/24', 'Yes'], ['8 ms', '0.2%', '49 ms', '27%']],
  'Ana Lima': ['Store managers, December 9', ['41 ms', '6.1%', '58 ms', '31%', 'Wi-Fi, -76 dBm', '10.3.0.0/24', 'No'], ['6 ms', '0.2%', '47 ms', '29%']],
  'Farid Nasser': ['Budget review, December 11', ['8 ms', '0.2%', '44 ms', '96%', 'Cable', '10.1.3.0/24', 'No'], ['7 ms', '0.3%', '46 ms', '33%']],
  'Mona Haddad': ['Weekly sales meeting, December 7', ['9 ms', '0.1%', '40 ms', '24%', 'Wi-Fi, -48 dBm', '10.1.3.0/24', 'No'], ['8 ms', '0.2%', '45 ms', '28%']],
  'Dan Whitlock': ['Help desk, December 11', ['7 ms', '0.2%', '43 ms', '22%', 'Cable', '10.1.2.0/24', 'No'], ['7 ms', '0.2%', '44 ms', '25%']],
};
const callOf = u => { const [title, v, o] = CALLS[u.name]; return `<h3>Meetings &amp; calls, Completed: ${title}</h3>${tbl(['Value', u.name, 'Target', 'Others in the meeting'], [['Jitter', v[0], 'Under 30 ms', o[0]], ['Packet loss', v[1], 'Under 5%', o[1]], ['Round-trip time', v[2], 'Under 500 ms', o[2]], ['CPU', v[3], 'Under 80%', o[3]], ['Connection', v[4], '-64 dBm or better on Wi-Fi', 'Different'], ['Subnet', v[5], '', 'Different'], ['VPN', v[6], '', 'No']])}`; };
const FILES = [
  ['buildings-headers.csv', 'NetworkIP,NetworkName,NetworkRange,BuildingName, ... ,InsideCorp,ExpressRoute,VPN,PublicIP\n10.1.0.0,HO-Net,16,Head office, ... ,1,0,0,\n10.41.0.0,Shop41-Net,24,Shop 41, ... ,1,0,0,'],
  ['buildings-public.csv', '10.1.0.0,HO-Net,16,Head office, ... ,1,0,0,\n(all other buildings)\n203.0.113.41,Shop41-Net,32,Shop 41, ... ,1,0,0,'],
  ['shop41-only.csv', '10.41.0.0,Shop41-Net,24,Shop 41, ... ,1,0,0,'],
  [GOOD, '10.1.0.0,HO-Net,16,Head office, ... ,1,0,0,\n(all other buildings)\n10.41.0.0,Shop41-Net,24,Shop 41, ... ,1,0,0,'],
];
const qualityRule = (what, label, conds) => ({ title: `${what} quality for in-progress meetings`, steps: [{ t: 'Rule', f: [
  { k: 'cond', l: label, type: 'many', o: conds },
  { k: 'scope', l: 'Scope', type: 'many', o: s => s.users.map(u => u.name), help: 'The users whose meetings are watched' },
  { k: 'sub', l: 'Subnet notifications', type: 'pick', o: ['Internal subnets', 'Internal and external subnets'] },
  { k: 'act', l: 'Actions', type: 'pick', o: ['Send alerts to a channel', 'Send alerts to a webhook URL'] },
  { k: 'chan', l: 'Channel', type: 'pick', o: ['Support Desk > General', 'Support Desk > Escalations', 'Shop Floor > General'], show: v => v.act === 'Send alerts to a channel' },
  { k: 'url', l: 'Webhook URL', type: 'text', show: v => v.act === 'Send alerts to a webhook URL' },
  { k: 'on', l: 'Status', type: 'toggle' }] }] });
const AUDIO = 'Audio quality for in-progress meetings', PREM = 'Microsoft Teams Premium', SPEC = 'Teams Communications Support Specialist';
const audio = s => s.rules.find(r => r.name === AUDIO);

const calls = {
  id: 'lab-badcalls', title: 'A wave of bad calls', obj: '4-1a', mins: 15, portal: 'Admin centers',
  brief: 'Four people at Contoso complain about bad sound. Shop 41 opened on December 1, 2026, and the dashboard does not know it yet. Find out what belongs together, and make sure that you hear about the next case first.',
  state: {
    users: [
      { name: 'Omar Farah', dept: 'Retail', lic: ['Microsoft 365 E3'], roles: [] }, { name: 'Carla Reyes', dept: 'Retail', lic: ['Microsoft 365 F3'], roles: [] }, { name: 'Ana Lima', dept: 'Retail', lic: ['Microsoft 365 E3'], roles: [] },
      { name: 'Farid Nasser', dept: 'Finance', lic: ['Microsoft 365 E3'], roles: [] }, { name: 'Mona Haddad', dept: 'Finance', lic: ['Microsoft 365 E5', PREM], roles: [] }, { name: 'Dan Whitlock', dept: 'IT', lic: ['Microsoft 365 E3'], roles: [] },
    ],
    files: [{ name: 'buildings-2025.csv', kind: 'Building', from: 'Jan 1, 2025', to: 'No end date' }],
    rules: [
      { name: AUDIO, on: false, cond: [], scope: [] }, { name: 'Video quality for in-progress meetings', on: false, cond: [], scope: [] }, { name: 'Screen sharing quality for in-progress meetings', on: false, cond: [], scope: [] },
      { name: 'App submissions', on: true, scope: [] }, { name: 'Teams client update rollout', on: false, scope: [] },
    ],
    ticket: { place: '', cause: '', who: [] },
  },
  nav: [['Contoso help desk', [['ticket', 'Ticket 4711'], ['pc', 'Files from the network team']]],
    ['Teams admin center', [['users', 'Users: Manage users'], ['build', 'Analytics & reports: Building and endpoint data'], ['rules', 'Notifications & alerts: Rules']]],
    ['Call Quality Dashboard', [['loc', 'Location-Enhanced Reports'], ['miss', 'Missing Subnet Report']]],
    ['Microsoft 365 admin center', [['active', 'Users: Active users']]]],
  start: 'ticket',
  pages: {
    ticket: { title: 'Ticket 4711', form: 'ticket' },
    pc: { title: 'Files from the network team', text: 'The network team made four files with building data. Only the first lines are shown. The dots stand for columns that are filled in correctly.', html: () => FILES.map(([n, x]) => `<h3>${n}</h3><pre class="po-pre">${x}</pre>`).join('') },
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Department', 'dept']] }, row: { html: callOf } },
    build: {
      title: 'Building and endpoint data', text: 'Two files can cover different times, but never the same time. Processing takes up to 4 hours. This practice copy does it at once.',
      acts: [{ l: 'Upload', blade: 'upload' }],
      list: { from: 'files', name: 'name', cols: [['File', 'name'], ['Type', 'kind'], ['Start date', 'from'], ['End date', 'to']], empty: 'No files. The dashboard shows no buildings.' },
      row: { html: r => (r.name === 'buildings-2025.csv' ? '<p>Head office, support center, and shops 1 to 40.</p>' : ''), acts: [{ l: 'Edit', blade: 'period' }, { l: 'Delete', do: (r, s) => { s.files.splice(s.files.indexOf(r), 1); return `${r.name} is deleted. Calls in its time have no building now.`; } }] },
    },
    rules: {
      title: 'Rules', list: { from: 'rules', name: 'name', cols: [['Rule', 'name'], ['Status', r => (r.on ? 'Active' : 'Inactive')], ['Scope', r => r.scope.join(', ') || 'Not set']] },
      row: { acts: [{ l: 'Edit rule', blade: 'audio', when: r => r.name === AUDIO }, { l: 'Edit rule', blade: 'video', when: r => r.name.startsWith('Video') }, { l: 'Edit rule', blade: 'share', when: r => r.name.startsWith('Screen') },
        { l: 'Turn off', when: r => r.on && r.name === 'App submissions', do: r => { r.on = false; return 'The rule is inactive.'; } }, { l: 'Turn on', when: r => !r.on && r.name === 'App submissions', do: r => { r.on = true; return 'The rule is active.'; } }] },
    },
    loc: {
      title: 'Location-Enhanced Reports', text: 'December 1 to 14, 2026. The goal for poor audio streams is under 3%.',
      html: s => {
        const o = oldMap(s), n = mapped(s), b = (known, name) => (known ? name : '(blank)');
        return `<h3>Poor audio streams by building</h3>${tbl(['Building', 'Subnet', 'Audio streams', 'Poor'], [[b(o, 'Head office'), '10.1.0.0/16', '18,420', '1.6%'], [b(o, 'Support center'), '10.2.0.0/16', '22,907', '1.5%'], [b(o, 'Shop 3'), '10.3.0.0/24', '1,105', '2.1%'], [b(o, 'All other shops'), 'Many', '31,660', '1.9%'], [b(n, 'Shop 41'), '10.41.0.0/24', '2,310', '<b>14.2%</b>']])}
${n ? `<h3>Shop 41 in detail</h3>${tbl(['Group', 'Audio streams', 'Poor'], [['Cable', '1,190', '14.0%'], ['Wi-Fi', '1,120', '14.4%'], ['UDP', '2,241', '14.2%'], ['TCP', '69', '14.5%'], ['VPN: Yes', '2,140', '<b>15.2%</b>'], ['VPN: No', '170', '1.6%']])}` : '<p>There is no detail view for a building without a name.</p>'}`;
      },
    },
    miss: { title: 'Missing Subnet Report', text: 'Subnets with 10 or more audio streams that are not in the building data. Home networks are left out.', html: s => (mapped(s) ? '<p>No missing subnets in December 2026.</p>' : tbl(['Subnet', 'Audio streams', 'First seen'], [['10.41.0.0/24', '2,310', 'December 1, 2026']])) },
    active: { title: 'Active users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Licenses', 'lic'], ['Roles', 'roles']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }, { l: 'Manage roles', blade: 'roles' }] } },
  },
  blades: {
    ticket: { title: 'Ticket 4711: bad sound', bind: 'ticket', save: 'Save ticket', done: 'The ticket is saved. The network team can read it.',
      text: 'Complaints since December 1: <b>Omar Farah</b>, <b>Carla Reyes</b>, <b>Ana Lima</b>, and <b>Farid Nasser</b>. The network team asks: which building has a problem of its own, what is the cause, and who suffers from it?',
      steps: [{ t: 'Result', f: [
        { k: 'place', l: 'Building with the problem', type: 'pick', o: ['Head office', 'Support center', 'Shop 3', 'Shop 41'] },
        { k: 'cause', l: 'What the bad calls share', type: 'pick', o: ['Weak Wi-Fi', 'Media runs over TCP', 'Media runs through the VPN', 'PCs with a high CPU load', 'The whole internet line is too slow'] },
        { k: 'who', l: 'People with this cause', type: 'many', o: ['Omar Farah', 'Carla Reyes', 'Ana Lima', 'Farid Nasser'] }] }] },
    upload: { title: 'Upload building or endpoint data', into: 'files', save: 'Apply', done: 'The file passed the validation and is processed.',
      check: v => (v.name === 'buildings-headers.csv' ? 'Validation failed in line 1: NetworkRange must be a number.' : v.kind === 'Endpoint' ? 'Validation failed: a file for endpoints has 7 columns, and this one has 16.' : DAYS[v.to] < DAYS[v.from] ? 'The end date is before the start date.' : ''),
      steps: [{ t: 'File', f: [{ k: 'kind', l: 'Type', type: 'pick', o: ['Building', 'Endpoint'] }, { k: 'name', l: 'File', type: 'pick', o: FILES.map(f => f[0]) }, { k: 'from', l: 'Start date', type: 'pick', o: ['Jan 1, 2025', 'Dec 1, 2026', 'Dec 14, 2026'] }, { k: 'to', l: 'End date', type: 'pick', o: ['No end date', 'Nov 30, 2026', 'Dec 31, 2026'], def: 'No end date' }] }] },
    period: { title: 'Edit the time of this file', check: v => (DAYS[v.to] < DAYS[v.from] ? 'The end date is before the start date.' : ''), steps: [{ t: 'Time', f: [{ k: 'from', l: 'Start date', type: 'pick', o: ['Jan 1, 2025', 'Dec 1, 2026', 'Dec 14, 2026'] }, { k: 'to', l: 'End date', type: 'pick', o: ['No end date', 'Nov 30, 2026', 'Dec 31, 2026'] }] }] },
    audio: qualityRule('Audio', 'Audio conditions', ['Packet loss', 'Jitter', 'Local healed ratio', 'Round-trip time']),
    video: qualityRule('Video', 'Video conditions', ['Source freeze count', 'Loss recovery attempt rate', 'Video encoder hardware failure']),
    share: qualityRule('Screen sharing', 'Application sharing (VBSS) conditions', ['Freeze', 'Frame rate', 'Sync', 'Hardware failures', 'Loss recovery attempts']),
    lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [{ k: 'lic', l: 'Licenses', type: 'many', o: ['Microsoft 365 E3', 'Microsoft 365 E5', 'Microsoft 365 F3', PREM, 'Microsoft Teams Phone Standard'] }] }] },
    roles: { title: 'Manage admin roles', save: 'Save changes', steps: [{ t: 'Roles', f: [{ k: 'roles', l: 'Admin center access', type: 'many', opt: true, o: ['Global Reader', 'Reports Reader', 'Teams Administrator', 'Teams Communications Administrator', 'Teams Communications Support Engineer', SPEC] }] }] },
  },
  tasks: [
    { t: 'The dashboard must show <b>Shop 41 by name for all its calls</b>, from its first day on. Older calls of the other buildings must keep their names.', obj: '4-1a', test: s => mapped(s) && past(s),
      why: 'The dashboard sees only subnets. One complete file for each period gives every private subnet its building.', hint: 'Read the first lines of each file: headers, private or public addresses, all buildings or only one. Then look at the dates. On each day, exactly one file may count.',
      how: [['go', 'build'], ['row', 'buildings-2025.csv'], ['act', 'Edit'], ['set', 'to', 'Nov 30, 2026'], ['save'], ['go', 'build'], ['act', 'Upload'], ['set', 'kind', 'Building'], ['set', 'name', GOOD], ['set', 'from', 'Dec 1, 2026'], ['save']] },
    { t: 'Complete the <b>ticket</b>: the building at fault, what its bad calls share, and <b>only the people</b> who suffer from this cause.', obj: '4-1a', test: s => s.ticket.place === 'Shop 41' && s.ticket.cause === 'Media runs through the VPN' && same(s.ticket.who, ['Omar Farah', 'Carla Reyes']),
      why: 'In shop 41, cable and Wi-Fi are equally bad, but calls outside the VPN are fine. Ana has weak Wi-Fi, and Farid has a busy PC. Those are two other repairs.', hint: 'Compare the buildings first. Inside the bad one, look for the grouping that splits into good and bad. Then open each person who complained, and compare their values with the targets.',
      how: [['go', 'loc'], ['go', 'users'], ['row', 'Omar Farah'], ['go', 'users'], ['row', 'Ana Lima'], ['go', 'ticket'], ['set', 'place', 'Shop 41'], ['set', 'cause', 'Media runs through the VPN'], ['set', 'who', ['Omar Farah', 'Carla Reyes']], ['save']] },
    { t: '<b>Omar and Mona</b> lead the weekly sales meeting, and an alert rule will watch them. Make sure that it can. Buy <b>no license that is not needed</b>.', obj: '4-1a', test: s => s.users.every(u => u.lic.includes(PREM) === ['Omar Farah', 'Mona Haddad'].includes(u.name)),
      why: 'Quality alerts work only for people with Teams Premium, or for rooms with Teams Rooms Pro. Mona had it already.', hint: 'Which license does a person need before a quality rule can watch them? Look at who has it now.',
      how: [['go', 'active'], ['row', 'Omar Farah'], ['act', 'Licenses and apps'], ['set', 'lic', ['Microsoft 365 E3', PREM]], ['save']] },
    { t: 'During a meeting, <b>packet loss or jitter</b> of Omar or Mona must appear in the channel <b>Escalations</b> of Support Desk. Both travel, so <b>hotel networks count too</b>. Watch nobody else.', obj: '4-1a',
      test: s => { const r = audio(s); return r.on && ['Packet loss', 'Jitter'].every(c => r.cond.includes(c)) && same(r.scope, ['Omar Farah', 'Mona Haddad']) && r.sub === 'Internal and external subnets' && r.act === 'Send alerts to a channel' && r.chan === 'Support Desk > Escalations'; },
      why: 'Loss and jitter spoil the sound, so this is the audio rule. With internal subnets only, a hotel network would stay silent.', hint: 'Choose the rule by what is bad: sound, picture, or shared screen. Then check conditions, people, networks, the channel, and the status.',
      how: [['go', 'rules'], ['row', AUDIO], ['act', 'Edit rule'], ['set', 'cond', ['Packet loss', 'Jitter']], ['set', 'scope', ['Omar Farah', 'Mona Haddad']], ['set', 'sub', 'Internal and external subnets'], ['set', 'act', 'Send alerts to a channel'], ['set', 'chan', 'Support Desk > Escalations'], ['set', 'on', true], ['save']] },
    { t: '<b>Dan</b> from the help desk should look up calls of any user himself. He must <b>not see the names</b> of the other participants. Give him the smallest role.', obj: '4-1a', test: s => s.users.every(u => same(u.roles, u.name === 'Dan Whitlock' ? [SPEC] : [])),
      why: 'A Support Specialist sees "Internal User" or "External User" in place of names. A Support Engineer sees everybody.', hint: 'Two support roles open the page of a user. Which one hides the other participants? The two reader roles are for reports.',
      how: [['go', 'active'], ['row', 'Dan Whitlock'], ['act', 'Manage roles'], ['set', 'roles', [SPEC]], ['save']] },
  ],
  keep: [{ t: 'the rule for app submissions must stay active.', test: s => s.rules.find(r => r.name === 'App submissions').on }, { t: 'everybody must keep the Microsoft 365 license they had.', test: s => calls.state.users.every(u => u.lic.every(l => s.users.find(x => x.name === u.name).lic.includes(l))) }],
};

/* ---------- lab 2: reports for a manager ---------- */
const code = n => { let h = 7; for (const c of n) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h.toString(16).toUpperCase().padStart(8, '0'); };
const shown = (s, n) => (s.org.hide ? code(n) : n);
const ACTIVITY = { // posts, chats, calls, meetings: last 30 days, then last 90 days
  'Dan Whitlock': [[12, 205, 34, 18], [40, 611, 96, 55]], 'Farid Nasser': [[0, 412, 25, 16], [2, 1180, 71, 48]], 'Hugo Martin': [[38, 97, 4, 22], [120, 301, 15, 70]],
  'Ines Costa': [[52, 130, 9, 35], [160, 402, 30, 101]], 'Nils Berg': [[0, 0, 0, 0], [0, 0, 0, 0]], 'Omar Farah': [[0, 0, 0, 0], [21, 64, 9, 17]], 'Rosa Meyer': [[0, 0, 0, 7], [0, 0, 0, 25]],
};
const TEAMS = { 'Finance': [[2, 3], [3, 11]], 'Marketing': [[2, 41], [2, 133]], 'Project Falcon': [[4, 68], [5, 190]], 'Support Desk': [[3, 152], [3, 460]] };
const APPS = [['Planner', 9, 11], ['Whiteboard', 5, 8], ['Floor Survey', 3, 3]];
const report = (r, s) => {
  const k = r.range === 'Last 90 days' ? 1 : 0;
  if (r.kind === 'Teams user activity') return tbl(['User', 'Channel posts', 'Chats', 'Calls', 'Meetings'], Object.entries(ACTIVITY).map(([n, v]) => [shown(s, n), ...v[k]]));
  if (r.kind === 'Teams usage') return tbl(['Team', 'Active users', 'Channel messages'], Object.entries(TEAMS).map(([n, v]) => [shown(s, n), ...v[k]]));
  return tbl(['App', 'Active users'], APPS.map(a => [a[0], a[1 + k]]));
};
const EVENTS = [ // date as a number, for the filter: month and day
  [1210, 'Mona Haddad', 'Removed members', 'Finance', 'Dan Whitlock'], [1209, 'Mona Haddad', 'Added members', 'Finance', 'Dan Whitlock'], [1207, 'Hugo Martin', 'Added members', 'Project Falcon', 'pat@fabrikam.com'],
  [1202, 'Ines Costa', 'Deleted team', 'Web Shop Ideas', ''], [1124, 'Farid Nasser', 'Deleted team', 'Budget 2027', ''], [1118, 'Noor Aziz', 'Deleted team', 'Policy Test', ''], [1116, 'Noor Aziz', 'Created team', 'Policy Test', ''],
  [1022, 'Omar Farah', 'Deleted team', 'Shift Test', ''], [1006, 'Ines Costa', 'Created team', 'Web Shop Ideas', ''], [1005, 'Mona Haddad', 'Created team', 'Budget 2027', ''], [820, 'Liam Chen', 'Deleted team', 'Ticket Test', ''],
];
const WHEN = { 'Jun 18, 2026': 618, 'Oct 1, 2026': 1001, 'Nov 14, 2026': 1114, 'Dec 7, 2026': 1207, 'Dec 1, 2026': 1201, 'Dec 14, 2026': 1214 };
const day = n => `${{ 8: 'Aug', 10: 'Oct', 11: 'Nov', 12: 'Dec' }[Math.floor(n / 100)]} ${n % 100}, 2026`;
const hits = q => EVENTS.filter(e => e[0] >= WHEN[q.from] && e[0] <= WHEN[q.to] && q.acts.includes(e[2]) && (!q.users.length || q.users.includes(e[1])));
const FB = ['Not configured', 'Enabled', 'Disabled'], off = (s, group, k) => s.cloud.some(p => (p.scope === 'All users' || p.groups.includes(group)) && p[k] === 'Disabled');
const DEPTS = ['All Retail', 'Finance', 'Marketing', 'Support Desk'];
const USAGE = {
  'Microsoft 365 groups activity': s => tbl(['Group', 'Members', 'Site storage'], [['Finance', 3, '9,600 MB'], ['Marketing', 2, '212,400 MB'], ['Project Falcon', 5, '47,900 MB'], ['Support Desk', 3, '31,500 MB']].map(([n, ...r]) => [shown(s, n), ...r])),
  'SharePoint site usage': s => tbl(['Site', 'Kind of site', 'Storage used'], [['Finance', 'Team site', '9,600 MB'], ['Finance-Audit', 'Channel site', '6,100 MB'], ['Marketing', 'Team site', '212,400 MB'], ['Project Falcon', 'Team site', '47,900 MB'], ['Project Falcon-Suppliers', 'Channel site', '189,300 MB'], ['Support Desk', 'Team site', '31,500 MB']].map(([n, ...r]) => [shown(s, n), ...r])),
  'Microsoft 365 active users': () => tbl(['Service', 'Active users, last 30 days'], [['Exchange', 12], ['OneDrive', 9], ['SharePoint', 11], ['Teams', 10]]),
};

const reports = {
  id: 'lab-questions', title: 'Four questions from the finance chief', obj: '4-1b', mins: 15, portal: 'Admin centers',
  brief: 'Mona Haddad wants facts before the board meeting. Each answer lies in another report. Today is December 14, 2026, and you are signed in as Global Administrator, because one of the settings asks for it.',
  state: {
    org: { hide: true, bi: false }, reply: { gone: '', store: '', idle: [], who: '' }, runs: [], jobs: [], usage: Object.keys(USAGE).map(name => ({ name })),
    cloud: [{ name: 'No surveys in the shops', scope: 'Specific groups', groups: ['All Retail'], send: 'Not configured', ask: 'Disabled', pic: 'Not configured', log: 'Not configured' }],
  },
  nav: [['Outlook', [['mail', 'Reply to Mona']]],
    ['Teams admin center', [['tac', 'Analytics & reports: Usage reports']]],
    ['Microsoft 365 admin center', [['usage', 'Reports: Usage'], ['org', 'Settings: Org settings, Services, Reports']]],
    ['Microsoft Purview portal', [['audit', 'Solutions: Audit']]],
    ['Microsoft Entra admin center', [['entra', 'Monitoring & health: Audit logs']]],
    ['Microsoft 365 Apps admin center', [['cloud', 'Customization: Policy Management']]]],
  start: 'mail',
  pages: {
    mail: { title: 'Reply to Mona', form: 'mail' },
    tac: { title: 'Usage reports', text: 'Choose a report and a date range. Every report you run is kept in the list below.', acts: [{ l: 'Run report', blade: 'run' }], list: { from: 'runs', name: 'name', cols: [['Report', 'name']], empty: 'You have not run a report yet.' }, row: { html: report } },
    usage: { title: 'Usage', text: 'Reports about all Microsoft 365 services, for the last 30 days. Storage is the state of today.', list: { from: 'usage', name: 'name', cols: [['Report', 'name']] }, row: { html: (r, s) => USAGE[r.name](s) } },
    org: { title: 'Reports', form: 'org' },
    audit: { title: 'Audit', acts: [{ l: 'New search', blade: 'search' }], list: { from: 'jobs', name: 'name', cols: [['Search name', 'name'], ['Job status', () => 'Completed'], ['Total results', q => hits(q).length], ['Exported', q => (q.exported ? 'Yes' : 'No')]], empty: 'No search jobs yet.' },
      row: { html: q => { const h = hits(q); return h.length ? tbl(['Date (UTC)', 'User', 'Activity', 'Team', 'Member'], h.map(e => [day(e[0]), e[1], e[2], e[3], e[4]])) : '<p>No results.</p>'; }, acts: [{ l: 'Export', do: q => { q.exported = true; return 'The results are exported to a CSV file.'; } }, { l: 'Delete', do: (q, s) => { s.jobs.splice(s.jobs.indexOf(q), 1); return 'The search job is deleted. The audit log itself is unchanged.'; } }] } },
    entra: { title: 'Audit logs', text: 'Changes to users and groups in the directory, wherever they were made.', html: () => tbl(['Date', 'Activity', 'Initiated by', 'Group', 'Target'], [['Dec 10, 2026', 'Remove member from group', 'Mona Haddad', 'Finance', 'Dan Whitlock'], ['Dec 9, 2026', 'Add member to group', 'Liam Chen', 'Support Desk', 'Rosa Meyer'], ['Dec 9, 2026', 'Add member to group', 'Tessa Brandt', 'Finance', 'Dan Whitlock'], ['Dec 7, 2026', 'Add member to group', 'Hugo Martin', 'Project Falcon', 'Pat Jensen'], ['Dec 7, 2026', 'Update user', 'Tessa Brandt', '', 'Nils Berg']]) },
    cloud: { title: 'Policy configurations', acts: [{ l: 'Create', blade: 'cloud' }], list: { from: 'cloud', name: 'name', cols: [['Name', 'name'], ['Scope', p => (p.scope === 'All users' ? p.scope : p.groups.join(', '))]] }, row: { acts: [{ l: 'Edit', blade: 'cloudedit' }, { l: 'Delete', do: (p, s) => { s.cloud.splice(s.cloud.indexOf(p), 1); return `${p.name} is deleted.`; } }] } },
  },
  blades: (() => {
    const setting = (k, l) => ({ k, l, type: 'pick', o: FB, def: 'Not configured' });
    const cloud = [{ t: 'Basics', f: [{ k: 'name', l: 'Name', type: 'text' }] },
      { t: 'Scope', f: [{ k: 'scope', l: 'Applies to', type: 'pick', o: ['All users', 'Specific groups'] }, { k: 'groups', l: 'Groups', type: 'many', o: DEPTS, show: v => v.scope === 'Specific groups' }] },
      { t: 'Policies', text: 'Not configured behaves as Enabled.', f: [setting('send', 'Allow users to submit feedback to Microsoft'), setting('ask', 'Allow users to receive and respond to in-product surveys from Microsoft'), setting('pic', 'Allow users to include screenshots and attachments when they submit feedback to Microsoft'), setting('log', 'Allow users to include log files and relevant content samples when feedback is submitted to Microsoft')] }];
    const people = [...new Set([...Object.keys(ACTIVITY), 'Mona Haddad', 'Noor Aziz', 'Liam Chen', 'Tessa Brandt'])].sort();
    return {
      mail: { title: 'Reply to Mona', bind: 'reply', save: 'Save draft', done: 'The draft is saved.', text: 'Mona writes: "Our team Budget 2027 is gone. We are also paying for storage and licenses. And the log says that <b>I</b> added Dan to Finance on December 9. I did not."',
        steps: [{ t: 'Answers', f: [
          { k: 'gone', l: 'Who deleted the team Budget 2027?', type: 'pick', o: people, opt: true },
          { k: 'store', l: 'Which team stores the most, with all its channels?', type: 'pick', o: Object.keys(TEAMS), opt: true },
          { k: 'idle', l: 'Who has not used Teams at all in the last 90 days?', type: 'many', o: Object.keys(ACTIVITY), opt: true },
          { k: 'who', l: 'Who really added Dan to Finance?', type: 'pick', o: people, opt: true }] }] },
      run: { title: 'Run a usage report', into: 'runs', save: 'Run report', done: 'The report is ready in the list.', steps: [{ t: 'Report', f: [{ k: 'kind', l: 'Report', type: 'pick', o: ['Teams usage', 'Teams user activity', 'App usage'] }, { k: 'range', l: 'Date range', type: 'pick', o: ['Last 30 days', 'Last 90 days'] }] }], after: (s, v) => { v.name = `${v.kind}, ${low(v.range)}`; } },
      org: { title: 'Reports', bind: 'org', steps: [{ t: 'Reports', f: [{ k: 'hide', l: 'Display concealed user, group, and site names in all reports', type: 'toggle' }, { k: 'bi', l: 'Make report data available to Microsoft 365 usage analytics for Power BI', type: 'toggle' }] }] },
      search: { title: 'New search', into: 'jobs', save: 'Search', done: 'The search job is completed. Open it to read the results.', check: (v, s) => (WHEN[v.from] > WHEN[v.to] ? 'The start date is after the end date.' : s.jobs.some(j => low(j.name) === low(v.name)) ? 'There is a search job with this name already.' : ''),
        steps: [{ t: 'Search', f: [{ k: 'from', l: 'Start date (UTC)', type: 'pick', o: ['Jun 18, 2026', 'Oct 1, 2026', 'Nov 14, 2026', 'Dec 7, 2026'], def: 'Dec 7, 2026' }, { k: 'to', l: 'End date (UTC)', type: 'pick', o: ['Dec 1, 2026', 'Dec 14, 2026'], def: 'Dec 14, 2026' }, { k: 'acts', l: 'Activities - friendly names', type: 'many', o: ['Created team', 'Deleted team', 'Deleted channel', 'Added members', 'Removed members'] }, { k: 'users', l: 'Users', type: 'many', opt: true, o: [...new Set(EVENTS.map(e => e[1]))].sort(), help: 'Leave it empty for all users.' }, { k: 'name', l: 'Search name', type: 'text' }] }] },
      cloud: { title: 'Create policy configuration', into: 'cloud', save: 'Create', steps: cloud, done: 'Created. It takes a few hours until the apps know it.' },
      cloudedit: { title: 'Edit policy configuration', save: 'Update', steps: cloud },
    };
  })(),
  tasks: [
    { t: 'Mona needs <b>names</b>, but the usage reports show codes. The company allows real names in <b>all usage reports</b>.', obj: '4-1b', test: s => s.org.hide === false,
      why: 'This is a privacy setting for the whole company. A higher role would not help, because it only decides who may open a report.', hint: 'The codes do not come from the report or from a role. One setting in the Microsoft 365 admin center hides the names everywhere.', how: [['go', 'org'], ['set', 'hide', false], ['save']] },
    { t: 'The auditor wants a file with <b>every team deleted since October 1, 2026</b>, and no other activity. Search for it, and <b>export</b> it.', obj: '4-1b', test: s => s.jobs.some(q => q.exported && q.acts.includes('Deleted team') && JSON.stringify(hits(q)) === JSON.stringify(EVENTS.filter(e => e[0] >= 1001 && e[2] === 'Deleted team'))),
      why: 'Only the audit log has the person and the time. Its default is the last 7 days, and all of these deletions are older than that.', hint: 'Open your search and read the rows. Are there dates before October, or other activities? Does it start early enough? And did you export it?',
      how: [['go', 'audit'], ['act', 'New search'], ['set', 'from', 'Oct 1, 2026'], ['set', 'acts', ['Deleted team']], ['set', 'name', 'Deleted teams'], ['save'], ['row', 'Deleted teams'], ['act', 'Export']] },
    { t: 'Answer Mona\'s <b>first three questions</b> in the reply: the deleted team, the storage, and the people who do not use Teams.', obj: '4-1b', test: s => s.reply.gone === 'Farid Nasser' && s.reply.store === 'Project Falcon' && same(s.reply.idle, ['Nils Berg']),
      why: 'Private and shared channels have sites of their own, so the group report shows only a part. And Omar was quiet for 30 days, but not for 90.', hint: 'Who: the audit log. Storage: add the sites of channels to the site of their team. Use: count chats, calls, and meetings too, and check the date range.',
      how: [['go', 'audit'], ['row', 'Deleted teams'], ['go', 'usage'], ['row', 'SharePoint site usage'], ['go', 'tac'], ['act', 'Run report'], ['set', 'kind', 'Teams user activity'], ['set', 'range', 'Last 90 days'], ['save'], ['row', 'Teams user activity, last 90 days'], ['go', 'mail'], ['set', 'gone', 'Farid Nasser'], ['set', 'store', 'Project Falcon'], ['set', 'idle', ['Nils Berg']], ['save']] },
    { t: 'Add the answer to her last question: <b>who really added Dan</b> to the team Finance on December 9?', obj: '4-1b', test: s => s.reply.who === 'Tessa Brandt',
      why: 'The change was made outside Teams. For that, the Teams record names an owner of the team, and Mona is the owner. Entra has the person who did it.', hint: 'Purview names Mona. When a change is made outside Teams, its record names an owner. Which system knows every change of a group?', how: [['go', 'entra'], ['go', 'mail'], ['set', 'who', 'Tessa Brandt'], ['save']] },
    { t: 'People in <b>Finance</b> may send feedback to Microsoft in words, but <b>no pictures, files, or logs</b>, from <b>any Microsoft 365 app</b>. Surveys stay as they are, and so does everybody else.', obj: '4-1b',
      test: s => off(s, 'Finance', 'pic') && off(s, 'Finance', 'log') && !off(s, 'Finance', 'send') && !off(s, 'Finance', 'ask') && ['All Retail', 'Marketing', 'Support Desk'].every(g => !off(s, g, 'pic') && !off(s, g, 'log') && !off(s, g, 'send')),
      why: 'Cloud Policy covers Teams, Office, and Copilot together, and goes to a group. The Teams feedback policy would leave Excel open.', hint: 'Four settings, and two of them are about what goes with the text. Not configured counts as Enabled. Then check the scope.',
      how: [['go', 'cloud'], ['act', 'Create'], ['set', 'name', 'Finance feedback'], ['set', 'scope', 'Specific groups'], ['set', 'groups', ['Finance']], ['set', 'pic', 'Disabled'], ['set', 'log', 'Disabled'], ['save']] },
  ],
  keep: [{ t: 'only the shops have surveys turned off.', test: s => off(s, 'All Retail', 'ask') && !off(s, 'Marketing', 'ask') && !off(s, 'Support Desk', 'ask') }],
};

/* ---------- lab 3: five tickets ---------- */
const CAUSES = ['A fault at Microsoft', 'A Conditional Access policy', 'A damaged cache on the PC', 'An expired password', 'Anonymous join is turned off', 'Delivery Optimization is bypassed', 'The external access list of the organization', 'The external access policy of the organizer', 'The meeting policy of this person', 'The Teams update policy'];
const STEPS = ['I changed a setting', 'Clear the cache on the PCs', 'Reinstall Teams', 'Reset the password', 'Wait for Microsoft, and tell the users'];
const MODES = ['HTTP only, no peering (0)', 'HTTP blended with peering behind the same NAT (1)', 'HTTP blended with Internet peering (3)', 'Bypass mode (100)'];
const ticket = (s, n) => s.tickets.find(t => t.name.startsWith(n)), solved = (s, n, cause, step = STEPS[0]) => ticket(s, n).cause === cause && ticket(s, n).step === step;
const MFA = 'Require multifactor authentication', ROOMS = ['Room Garden', 'Room Lake'], UPD = 'On for users in Current Channel (Preview)';
const extOf = (s, u) => { const p = s.ext.find(x => x.name === u.ext); return p.mode === 'Use organization settings' ? s.orgDomains : p.mode === 'Allow all external domains' ? ['*'] : p.mode === 'Allow only specific external domains' ? p.domains : []; };
const solve = (name, cause, step = STEPS[0]) => [['go', 'tickets'], ['row', name], ['act', 'Solve ticket'], ['set', 'cause', cause], ['set', 'step', step], ['save']];

const morning = {
  id: 'lab-morning', title: 'Support morning: five tickets', obj: '4-2a', mins: 20, portal: 'Admin centers',
  brief: 'It is Monday, December 14, 2026, and five tickets are open. For each one, find the page that proves the cause. Then make the smallest change that repairs it, and record cause and next step in the ticket.',
  state: {
    tickets: [
      { name: '4801 Room Harbor', cause: '', step: '', q: '"The screen in <b>Room Harbor</b> has shown a sign-in error since Friday evening. The rooms Lake and Garden work. Nobody has changed the password." The room was set up last week.' },
      { name: '4802 Old version', cause: '', step: '', q: '"All PCs in <b>shop 12</b> show a page that Teams is too old. Dan forced the update on one PC, and Teams was new again. He did the same in July." Other shops are fine.' },
      { name: '4803 No recording', cause: '', step: '', q: '<b>Hugo Martin</b>: "The Record button is grey in <b>all my meetings</b>. Ines and the others in Marketing can record." Hugo was Mona\'s assistant until November. Now he is a designer again.' },
      { name: '4804 Partner cannot join', cause: '', step: '', q: '<b>Omar Farah</b>: "A partner from <b>Fabrikam</b> cannot join my meeting. She reads: Sign in with a different account." On Friday she joined a meeting of Ines without trouble. The security team turned off anonymous join, and it <b>stays off</b>.' },
      { name: '4805 Everybody is away', cause: '', step: '', q: '"Since 8:10, all colleagues show the status <b>Away</b>, also in Teams on the web." The same call came from the head office, the support center, and four shops. Dan wants to clear the cache on all PCs.' },
    ],
    users: [
      { name: 'Hugo Martin', dept: 'Marketing', meet: 'Executive Meetings', ext: GLOBAL, ver: 'December 2026' }, { name: 'Ines Costa', dept: 'Marketing', meet: GLOBAL, ext: GLOBAL, ver: 'December 2026' }, { name: 'Mona Haddad', dept: 'Finance', meet: 'Executive Meetings', ext: GLOBAL, ver: 'December 2026' },
      { name: 'Omar Farah', dept: 'Retail', meet: 'Manager Meetings', ext: 'Retail suppliers', ver: 'December 2026' }, { name: 'Ana Lima', dept: 'Retail', meet: 'Manager Meetings', ext: 'Retail suppliers', ver: 'December 2026' }, { name: 'Ben Okafor', dept: 'Retail', meet: 'Shop Floor Meetings', ext: GLOBAL, ver: 'August 2026, shop 12' },
    ],
    meet: [{ name: GLOBAL, rec: true, anon: true }, { name: 'Executive Meetings', rec: false, anon: true }, { name: 'Manager Meetings', rec: true, anon: true }, { name: 'Shop Floor Meetings', rec: false, anon: true }],
    set: { anon: false }, orgDomains: ['fabrikam.com', 'litware.com'],
    ext: [{ name: GLOBAL, mode: 'Use organization settings', domains: [] }, { name: 'Retail suppliers', mode: 'Allow only specific external domains', domains: ['litware.com'] }],
    upd: [{ name: GLOBAL, show: UPD }, { name: 'Feature testers', show: 'Users can opt in' }],
    ca: [{ name: MFA, inc: 'All users', exc: ['Emergency access account', ...ROOMS], grant: 'Require multifactor authentication', state: 'On', mod: 'December 11, 2026' }, { name: 'Require managed device for Finance', inc: 'Finance', exc: ['Emergency access account'], grant: 'Require device to be marked as compliant', state: 'On', mod: 'March 3, 2026' }, { name: 'Room accounts only from our offices', inc: 'Room accounts', exc: ['Emergency access account'], grant: 'Block access outside trusted locations', state: 'On', mod: 'May 9, 2026' }],
    logs: [
      { name: 'Dec 14, 08:02, Room Harbor', app: 'Microsoft Teams Rooms', res: 'Failure', code: '50076', why: 'A second proof is required, and nobody gave one.', ca: [[MFA, 'Failure'], ['Room accounts only from our offices', 'Success']] },
      { name: 'Dec 14, 08:00, Room Lake', app: 'Microsoft Teams Rooms', res: 'Success', code: '0', why: '', ca: [[MFA, 'Not applied'], ['Room accounts only from our offices', 'Success']] },
      { name: 'Dec 14, 07:58, Ben Okafor', app: 'Microsoft Teams', res: 'Success', code: '0', why: '', ca: [[MFA, 'Success']] },
      { name: 'Dec 14, 07:51, Hugo Martin', app: 'Microsoft Teams', res: 'Success', code: '0', why: '', ca: [[MFA, 'Success']] },
      { name: 'Dec 11, 17:40, Room Harbor', app: 'Microsoft Teams Rooms', res: 'Success', code: '0', why: '', ca: [['Room accounts only from our offices', 'Success']] },
    ],
    health: [
      { name: 'Delivery Optimization is disabled', kind: 'Update', dev: '14 devices', where: 'All in shop 12, all with the version of August', todo: 'Turn on Delivery Optimization. It is the Windows service that brings the updates of Teams.' },
      { name: 'Media stack', kind: 'Crash', dev: '2 devices', where: 'Head office', todo: 'Update the audio and video drivers.' },
      { name: 'Script error', kind: 'Start', dev: '1 device', where: 'Shop 7', todo: 'Sign out and in again.' },
    ],
    conf: [{ name: 'Windows updates: all shops except 12', mode: MODES[1], who: 'Shop PCs, without shop 12' }, { name: 'Windows updates: shop 12', mode: MODES[3], who: 'PCs of shop 12' }, { name: 'Windows updates: offices', mode: MODES[1], who: 'Office PCs' }],
    svc: [
      { name: 'Microsoft Teams', st: 'Advisory', note: 'Some users see a wrong presence status. Started on December 14 at 08:05. All clients are affected. Microsoft has found the cause and is rolling back a change. Next update at 11:00.' },
      { name: 'Exchange Online', st: 'Healthy', note: '' }, { name: 'SharePoint Online', st: 'Healthy', note: '' }, { name: 'Microsoft Entra', st: 'Healthy', note: '' },
    ],
  },
  nav: [['Contoso help desk', [['tickets', 'Open tickets']]],
    ['Teams admin center', [['users', 'Users: Manage users'], ['ext', 'Users: External access'], ['meet', 'Meetings: Meeting policies'], ['set', 'Meetings: Meeting settings'], ['upd', 'Teams: Teams update policies'], ['health', 'Teams client health']]],
    ['Microsoft Entra admin center', [['logs', 'Monitoring & health: Sign-in logs'], ['ca', 'Conditional Access: Policies']]],
    ['Microsoft Intune admin center', [['conf', 'Devices: Configuration']]],
    ['Microsoft 365 admin center', [['svc', 'Health: Service health']]]],
  start: 'tickets',
  pages: {
    tickets: { title: 'Open tickets', list: { from: 'tickets', name: 'name', cols: [['Ticket', 'name'], ['Cause', t => t.cause || 'Not known'], ['Next step', t => t.step || 'Open']] }, row: { html: t => `<p>${t.q}</p>`, acts: [{ l: 'Solve ticket', blade: 'ticket' }] } },
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Department', 'dept'], ['Meeting policy', 'meet'], ['External access policy', 'ext']] }, row: { html: u => `<p><b>Teams version:</b> ${u.ver}</p>`, acts: [{ l: 'Edit policies', blade: 'user' }] } },
    ext: { title: 'External access', text: 'The tab Policies. The organization settings apply to a policy only if it says so.', html: s => `<p><b>Organization settings:</b> Allow only specific external domains: ${s.orgDomains.join(', ')}</p>`, list: { from: 'ext', name: 'name', cols: [['Policy', 'name'], ['Allow or block external domains', 'mode'], ['Domains', 'domains']] }, row: { acts: [{ l: 'Edit', blade: 'ext', when: r => r.name !== GLOBAL }] } },
    meet: { title: 'Meeting policies', list: { from: 'meet', name: 'name', cols: [['Name', 'name'], ['Meeting recording', 'rec'], ['Anonymous users can join a meeting', 'anon']] }, row: { acts: [{ l: 'Edit', blade: 'meet' }] } },
    set: { title: 'Meeting settings', form: 'set' },
    upd: { title: 'Teams update policies', list: { from: 'upd', name: 'name', cols: [['Name', 'name'], ['Show Teams preview features', 'show']] }, row: { acts: [{ l: 'Edit', blade: 'upd' }] } },
    health: { title: 'Teams client health', text: 'Issues of the last 7 days, in the Windows and Mac apps.', list: { from: 'health', name: 'name', cols: [['Insight', 'name'], ['Issue', 'kind'], ['Affected', 'dev']] }, row: { html: h => `<p><b>Where:</b> ${h.where}.</p><p><b>What to do:</b> ${h.todo}</p>` } },
    logs: { title: 'Sign-in logs', list: { from: 'logs', name: 'name', cols: [['Date and user', 'name'], ['Application', 'app'], ['Status', 'res'], ['Error code', 'code']] }, row: { html: l => `${l.why ? `<p><b>Failure reason:</b> ${l.why}</p>` : ''}<h3>Conditional Access</h3>${tbl(['Policy', 'Result'], l.ca)}` } },
    ca: { title: 'Policies', list: { from: 'ca', name: 'name', cols: [['Policy name', 'name'], ['Include', 'inc'], ['Exclude', 'exc'], ['State', 'state']] }, row: { html: p => `<p><b>Grant:</b> ${p.grant}. <b>Modified:</b> ${p.mod}.</p>`, acts: [{ l: 'Edit', blade: 'ca' }] } },
    conf: { title: 'Configuration', text: 'Profiles of the type Delivery Optimization.', list: { from: 'conf', name: 'name', cols: [['Policy name', 'name'], ['Assigned to', 'who'], ['Download mode', 'mode']] }, row: { acts: [{ l: 'Edit', blade: 'conf' }] } },
    svc: { title: 'Service health', list: { from: 'svc', name: 'name', cols: [['Service', 'name'], ['Status', 'st']] }, row: { html: x => (x.note ? `<p>${x.note}</p>` : '<p>No open issues.</p>') } },
  },
  blades: {
    ticket: { title: 'Solve ticket', done: 'The ticket is saved.', steps: [{ t: 'Solution', f: [{ k: 'cause', l: 'Cause', type: 'pick', o: CAUSES }, { k: 'step', l: 'Next step', type: 'pick', o: STEPS }] }] },
    user: { title: 'Edit user policies', save: 'Apply', done: 'Saved. In the real admin center, a policy can need up to 24 hours.', steps: [{ t: 'Policies', f: [{ k: 'meet', l: 'Meeting policy', type: 'pick', o: s => s.meet.map(p => p.name) }, { k: 'ext', l: 'External access policy', type: 'pick', o: s => s.ext.map(p => p.name) }] }] },
    ext: { title: 'Edit external access policy', steps: [{ t: 'Policy', f: [{ k: 'mode', l: 'Allow or block external domains', type: 'pick', o: ['Use organization settings', 'Allow all external domains', 'Allow only specific external domains', 'Block all external domains'] }, { k: 'domains', l: 'Allowed domains', type: 'many', o: ['fabrikam.com', 'litware.com', 'tailspintoys.com'], show: v => v.mode === 'Allow only specific external domains' }] }] },
    meet: { title: 'Edit meeting policy', steps: [{ t: 'Policy', f: [{ k: 'rec', l: 'Meeting recording', type: 'toggle' }, { k: 'anon', l: 'Anonymous users can join a meeting', type: 'toggle' }] }] },
    set: { title: 'Meeting settings', bind: 'set', steps: [{ t: 'Participants', f: [{ k: 'anon', l: 'Anonymous users can join a meeting', type: 'toggle', help: 'For the whole organization' }] }] },
    upd: { title: 'Edit update policy', steps: [{ t: 'Policy', f: [{ k: 'show', l: 'Show Teams preview features', type: 'pick', o: [UPD, 'Users can opt in', 'On for everyone', 'Off'] }] }] },
    ca: { title: 'Edit Conditional Access policy', steps: [{ t: 'Policy', f: [{ k: 'inc', l: 'Users: include', type: 'pick', o: ['All users', 'Finance', 'Room accounts'] }, { k: 'exc', l: 'Users: exclude', type: 'many', opt: true, o: ['Emergency access account', 'Room Garden', 'Room Harbor', 'Room Lake', 'All Retail', 'All employees'] }, { k: 'state', l: 'Enable policy', type: 'pick', o: ['Report-only', 'On', 'Off'] }] }] },
    conf: { title: 'Edit Delivery Optimization profile', steps: [{ t: 'Settings', f: [{ k: 'mode', l: 'Download mode', type: 'pick', o: MODES }] }] },
  },
  tasks: [
    { t: '<b>4801:</b> Room Harbor signs in again. All people still need a second proof.', obj: '4-2a', test: s => { const p = s.ca.find(x => x.name === MFA); return p.state === 'On' && p.inc === 'All users' && same(p.exc, ['Emergency access account', 'Room Garden', 'Room Harbor', 'Room Lake']) && solved(s, '4801', CAUSES[1]); },
      why: 'Code 50076 asks for a second proof, and a room cannot give one. Another policy still limits the room accounts to your offices.', hint: 'Open the failed sign-in of the room, and read which policy refused it. Then compare Room Harbor with Room Lake in that policy. Record cause and step in the ticket.',
      how: [['go', 'logs'], ['row', 'Dec 14, 08:02, Room Harbor'], ['go', 'ca'], ['row', MFA], ['act', 'Edit'], ['set', 'exc', ['Emergency access account', 'Room Garden', 'Room Harbor', 'Room Lake']], ['save'], ...solve('4801 Room Harbor', CAUSES[1])] },
    { t: '<b>4802:</b> The PCs of shop 12 get new versions of Teams <b>by themselves</b> again, now and in the future.', obj: '4-2a', test: s => s.conf.find(c => c.name.endsWith(': shop 12')).mode !== MODES[3] && solved(s, '4802', CAUSES[5]),
      why: 'The forced update worked, so the package is fine and the automatic way is broken. In mode 100, the service that brings updates is not used.', hint: 'A new installation would be old again after three months. What do the 14 PCs share? Client health names the reason, and Windows settings are not in the Teams admin center.',
      how: [['go', 'health'], ['row', 'Delivery Optimization is disabled'], ['go', 'conf'], ['row', 'Windows updates: shop 12'], ['act', 'Edit'], ['set', 'mode', MODES[1]], ['save'], ...solve('4802 Old version', CAUSES[5])] },
    { t: '<b>4803:</b> Hugo can record, like the others in his department. Nothing changes for the executives.', obj: '4-2b', test: s => s.users.find(u => u.name === 'Hugo Martin').meet === GLOBAL && solved(s, '4803', CAUSES[8]),
      why: 'The policy of his old job stayed with him. Without it, Hugo gets the same policy as his team.', hint: 'It happens in all his meetings, and only to him. Compare his row with the row of Ines.',
      how: [['go', 'users'], ['row', 'Hugo Martin'], ['act', 'Edit policies'], ['set', 'meet', GLOBAL], ['save'], ...solve('4803 No recording', CAUSES[8])] },
    { t: '<b>4804:</b> People from Fabrikam can join the meetings of <b>Omar and Ana</b>. Litware can still join, and no other company gets in.', obj: '4-2b', test: s => ['Omar Farah', 'Ana Lima'].every(n => same(extOf(s, s.users.find(u => u.name === n)), ['fabrikam.com', 'litware.com'])) && solved(s, '4804', CAUSES[7]),
      why: 'A custom policy replaces the list of the organization. The two lists are never added.', hint: 'It works in a meeting of Ines, so Fabrikam and your organization trust each other. What is different about the organizer Omar?',
      how: [['go', 'users'], ['go', 'ext'], ['row', 'Retail suppliers'], ['act', 'Edit'], ['set', 'domains', ['fabrikam.com', 'litware.com']], ['save'], ...solve('4804 Partner cannot join', CAUSES[7])] },
    { t: '<b>4805:</b> Record the cause, and choose the step that really helps the users now.', obj: '4-2a', test: s => solved(s, '4805', CAUSES[0], STEPS[4]),
      why: 'Many places at the same minute, and the web too: that points to the service. Clearing caches would only delete the logs.', hint: 'It started everywhere at once, and it happens on the web too. Which page tells you about the service itself?', how: [['go', 'svc'], ['row', 'Microsoft Teams'], ...solve('4805 Everybody is away', CAUSES[0], STEPS[4])] },
  ],
  keep: [
    { t: 'anonymous join must stay off for the organization.', test: s => !s.set.anon },
    { t: 'the meeting policies themselves were right.', test: s => morning.state.meet.every((p, i) => p.rec === s.meet[i].rec && p.anon === s.meet[i].anon) },
    { t: 'only Hugo had the wrong meeting policy.', test: s => morning.state.users.every((u, i) => u.name === 'Hugo Martin' || u.meet === s.users[i].meet) },
    { t: 'the update policies only control preview features, and were right.', test: s => morning.state.upd.every((p, i) => p.show === s.upd[i].show) },
    { t: 'the other Conditional Access policies must stay as they were.', test: s => s.ca.slice(1).every((p, i) => p.state === 'On' && p.inc === morning.state.ca[i + 1].inc && same(p.exc, morning.state.ca[i + 1].exc)) },
    { t: 'the other PCs must keep their download mode.', test: s => s.conf.every(c => c.name.endsWith(': shop 12') || c.mode === MODES[1]) },
  ],
};

/* ---------- lab 4: the capstone ---------- */
const RULEKEY = { companyName: 'company', department: 'dept' }, KEEP = 'Keep Messages', RA = 'Microsoft Teams Phone Resource Account', MAIN = '+1 303 555 0110';
const inGroup = (g, u) => { if (g.how !== 'Dynamic User') return (g.members || []).includes(u.name); const a = low(u[RULEKEY[g.prop]]), b = low(g.val); return g.op === 'Equals' ? a === b : g.op === 'Not Equals' ? a !== b : a.startsWith(b); };
const members = (g, s) => s.users.filter(u => inGroup(g, u)).map(u => u.name);
const msgOf = (u, s) => { if (u.direct && u.direct !== GLOBAL) return u.direct; const a = s.gpa.filter(x => { const g = s.groups.find(y => y.name === x.group); return g && inGroup(g, u); }).sort((x, y) => (+x.rank || 99) - (+y.rank || 99))[0]; return a ? a.policy : GLOBAL; };
const PW = ['Jon Reed', 'Rosa Meyer', 'Sam Ortiz', 'Tia Novak'], words = s => String(s.naming.words).split(/[,;\n]/).map(low).filter(Boolean);
const blocked = (s, name) => words(s).find(w => low(name).split(/[^a-z0-9]+/).includes(w));
const staff = s => s.groups.find(g => low(g.name) === 'proseware staff');
const CHANNELS = ['Announcements', 'Repairs', 'Spare parts'], isType = n => n.replace(/^.*\((.*)\)$/, '$1');

const merge = {
  id: 'lab-merger', last: true, title: 'Capstone: bring a new company into Teams', obj: '4-1a', mins: 25, portal: 'Admin centers',
  brief: 'Contoso has bought Proseware, a repair company in Denver. The first four people have Contoso accounts, and more follow every week. The others work in the old company\'s Teams until January 31, 2027. Read the project notes first.',
  state: {
    users: [
      { name: 'Rosa Meyer', company: 'Proseware', dept: 'Repair', direct: GLOBAL }, { name: 'Sam Ortiz', company: 'Proseware', dept: 'Repair', direct: 'Relaxed Messages' }, { name: 'Tia Novak', company: 'Proseware', dept: 'Repair', direct: GLOBAL }, { name: 'Jon Reed', company: 'Proseware', dept: 'Office', direct: GLOBAL },
      { name: 'Luis Romero', company: 'Contoso', dept: 'Repair', direct: GLOBAL }, { name: 'Omar Farah', company: 'Contoso', dept: 'Retail', direct: GLOBAL }, { name: 'Ben Okafor', company: 'Contoso', dept: 'Retail', direct: GLOBAL }, { name: 'Mona Haddad', company: 'Contoso', dept: 'Finance', direct: GLOBAL },
    ],
    groups: [{ name: 'All Retail', type: 'Security', how: 'Assigned', members: ['Omar Farah', 'Ben Okafor'] }, { name: 'Finance', type: 'Microsoft 365', how: 'Assigned', members: ['Mona Haddad'] }],
    naming: { words: 'Payroll, CEO' },
    gpa: [{ group: 'All Retail', policy: 'Retail Messages', rank: '1' }],
    ext: [{ name: 'Organization settings', mode: 'Allow only specific external domains', domains: ['fabrikam.com', 'litware.com'], who: 'Everybody without a custom policy' }, { name: 'Finance partners', mode: 'Allow only specific external domains', domains: ['woodgrovebank.com'], who: 'Finance' }],
    templates: [{ name: 'Manage a Store', by: 'Microsoft', channels: ['General', 'Shift Handoff', 'Store Readiness', 'Learning'] }, { name: 'Organize Help Desk', by: 'Microsoft', channels: ['General', 'Announcements', 'FAQ'] }],
    teams: [{ name: 'Shop Floor', template: 'Manage a Store', privacy: 'Private', owners: ['Ana Lima', 'Omar Farah'] }],
    numbers: [{ name: MAIN, type: 'Voice app' }, { name: '+1 303 555 0142', type: 'User' }, { name: '+1 303 555 0150', type: 'Conference' }, { name: '+1 206 555 0100', type: 'Voice app' }],
    ra: [{ name: 'Contoso Main', type: 'Auto attendant', lic: [RA], number: '+1 206 555 0100' }, { name: 'Repair Line', type: 'Call queue', lic: [], number: '' }],
    queues: [], sites: [{ name: 'Head office', address: 'Seattle', lan: '10.1.0.0/16', egress: '', score: '84' }],
  },
  nav: [['Project', [['notes', 'Project notes']]],
    ['Microsoft Entra admin center', [['groups', 'Groups: All groups'], ['naming', 'Groups: Naming policy']]],
    ['Teams admin center', [['users', 'Users: Manage users'], ['ext', 'Users: External access'], ['templates', 'Teams: Team templates'], ['msg', 'Messaging policies'], ['numbers', 'Voice: Phone numbers'], ['ra', 'Voice: Resource accounts'], ['queues', 'Voice: Call queues']]],
    ['Microsoft Teams app', [['teams', 'Teams']]],
    ['Microsoft 365 admin center', [['active', 'Users: Active users'], ['net', 'Health: Network connectivity']]]],
  start: 'notes',
  pages: {
    notes: { title: 'Project notes', html: () => `<ul><li><b>People:</b> Rosa Meyer leads the workshop. Contoso has a repair department of its own, too.</li><li><b>Teams Phone:</b> all people from Proseware have the license.</li><li><b>The name:</b> the brand Proseware ends on January 31.</li><li><b>The old tenant:</b> proseware.com. Its administrator already allows contoso.com.</li><li><b>Next year:</b> Contoso opens three more workshops.</li></ul>
<h3>The Denver workshop</h3>${tbl(['Item', 'Value'], [['Address', '200 Example Street, Denver'], ['Network of the PCs', '10.60.4.0/24'], ['Public address of the line', '203.0.113.60'], ['Equipment', 'Four PCs with OneDrive, all on a cable'], ['Main number, moved to Microsoft', MAIN]])}` },
    groups: {
      title: 'All groups', acts: [{ l: 'New group', blade: 'group' }], list: { from: 'groups', name: 'name', cols: [['Name', 'name'], ['Group type', 'type'], ['Membership type', 'how']] },
      row: { html: (g, s) => `<h3>Members</h3><p>${members(g, s).join(', ') || 'None'}</p>${tbl(['Person', 'companyName', 'department'], s.users.map(u => [u.name, u.company, u.dept]))}`, acts: [{ l: 'Delete', do: (g, s) => { s.groups.splice(s.groups.indexOf(g), 1); return `${g.name} is deleted.`; } }] },
    },
    naming: { title: 'Naming policy', form: 'naming' },
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Company', 'company'], ['Messaging policy in effect', (u, s) => msgOf(u, s)], ['Assigned', (u, s) => (u.direct && u.direct !== GLOBAL ? 'Direct' : msgOf(u, s) === GLOBAL ? 'Default' : 'Group')]] }, row: { acts: [{ l: 'Edit policies', blade: 'user' }] } },
    ext: { title: 'External access', list: { from: 'ext', name: 'name', cols: [['Settings or policy', 'name'], ['Applies to', 'who'], ['External domains', e => `${e.mode}${e.domains.length ? `: ${e.domains.join(', ')}` : ''}`]] }, row: { acts: [{ l: 'Edit', blade: 'ext' }] } },
    templates: { title: 'Team templates', acts: [{ l: 'Add', blade: 'template' }], list: { from: 'templates', name: 'name', cols: [['Name', 'name'], ['Publisher', 'by'], ['Channels', 'channels']] }, row: { acts: [{ l: 'Delete', when: t => t.by !== 'Microsoft', do: (t, s) => { s.templates.splice(s.templates.indexOf(t), 1); return 'The template is deleted. Teams made from it stay.'; } }] } },
    msg: {
      title: 'Messaging policies: Group policy assignment', html: () => tbl(['Policy', 'Owners can delete sent messages', 'Delete sent messages', 'Edit sent messages'], [[GLOBAL, 'Off', 'On', 'On'], [KEEP, 'Off', 'Off', 'Off'], ['Relaxed Messages', 'On', 'On', 'On'], ['Retail Messages', 'Off', 'On', 'On']]),
      acts: [{ l: 'Add', blade: 'gpa' }], list: { from: 'gpa', name: 'group', cols: [['Group', 'group'], ['Policy', 'policy'], ['Rank', 'rank']] }, row: { acts: [{ l: 'Remove', do: (r, s) => { s.gpa.splice(s.gpa.indexOf(r), 1); return 'The assignment is removed.'; } }] },
    },
    numbers: { title: 'Phone numbers', list: { from: 'numbers', name: 'name', cols: [['Number', 'name'], ['Usage', 'type'], ['Assigned to', (n, s) => s.ra.find(r => r.number === n.name)?.name || 'Not assigned']] } },
    ra: { title: 'Resource accounts', list: { from: 'ra', name: 'name', cols: [['Display name', 'name'], ['Type', 'type'], ['Phone number', r => r.number || 'None'], ['License', r => (r.lic.includes(RA) ? 'Licensed' : 'Unlicensed')]] }, row: { acts: [{ l: 'Assign/unassign', blade: 'number' }] } },
    queues: { title: 'Call queues', acts: [{ l: 'Add', blade: 'queue' }], list: { from: 'queues', name: 'name', cols: [['Name', 'name'], ['Resource account', 'acct'], ['Call agents', 'agents'], ['Routing method', 'route'], ['Maximum wait time', 'wait']], empty: 'No call queues yet.' }, row: { acts: [{ l: 'Edit', blade: 'queueedit' }, { l: 'Delete', do: (q, s) => { s.queues.splice(s.queues.indexOf(q), 1); return `${q.name} is deleted.`; } }] } },
    teams: { title: 'Teams', acts: [{ l: 'New team', blade: 'team' }], list: { from: 'teams', name: 'name', cols: [['Team', 'name'], ['Privacy', 'privacy'], ['Owners', 'owners'], ['Channels', (t, s) => s.templates.find(x => x.name === t.template)?.channels.join(', ') || 'General']] }, row: { acts: [{ l: 'Delete team', when: t => t.name !== 'Shop Floor', do: (t, s) => { s.teams.splice(s.teams.indexOf(t), 1); return 'The team is deleted. You could restore its group for 30 days.'; } }] } },
    active: { title: 'Active users', text: 'Filtered: accounts of voice apps.', list: { from: 'ra', name: 'name', cols: [['Display name', 'name'], ['Licenses', 'lic']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }] } },
    net: { title: 'Network connectivity: Locations', acts: [{ l: 'Add location', blade: 'site' }], list: { from: 'sites', name: 'name', cols: [['Location', 'name'], ['LAN subnets', 'lan'], ['Egress IP address ranges', x => x.egress || 'None'], ['Network score', x => x.score || 'Appears after about 24 hours']] }, row: { acts: [{ l: 'Remove', do: (x, s) => { s.sites.splice(s.sites.indexOf(x), 1); return `${x.name} is removed.`; } }] } },
  },
  blades: (() => {
    const queue = [
      { t: 'General info', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'acct', l: 'Resource account', type: 'pick', o: s => ['None', ...s.ra.map(r => r.name)], def: 'None' }] },
      { t: 'Call answering', f: [{ k: 'agents', l: 'Groups', type: 'many', o: s => s.groups.map(g => g.name) }] },
      { t: 'Agent selection', f: [{ k: 'route', l: 'Routing method', type: 'pick', o: ['Attendant routing', 'Serial routing', 'Round robin', 'Longest idle'] }, { k: 'pres', l: 'Presence-based routing', type: 'toggle', def: true }] },
      { t: 'Exception handling', f: [{ k: 'wait', l: 'Call timeout: maximum wait time', type: 'pick', o: ['3 minutes', '20 minutes', '45 minutes'], def: '20 minutes' }, { k: 'out', l: 'When calls time out', type: 'pick', o: ['Disconnect', 'Redirect: Person in the organization', 'Redirect: Voicemail (shared)'], def: 'Disconnect' }, { k: 'person', l: 'Person', type: 'pick', o: ['Rosa Meyer', 'Omar Farah'], show: v => v.out.endsWith('organization') }, { k: 'box', l: 'Shared voicemail of', type: 'pick', o: ['Shop Floor', 'Support Desk'], show: v => v.out.endsWith('(shared)') }] },
    ];
    const queueCheck = v => { const r = v.acct; return r === 'Contoso Main' ? 'This account belongs to an auto attendant already.' : ''; };
    return {
      group: { title: 'New group', into: 'groups', save: 'Create', done: 'The group is created. In Entra, a rule can need some time before it has filled the group.',
        check: (v, s) => (s.groups.some(g => low(g.name) === low(v.name)) ? 'A group with this name exists already.' : v.type === 'Microsoft 365' && blocked(s, v.name) ? `The name contains the blocked word "${blocked(s, v.name)}".` : ''),
        steps: [{ t: 'Group', f: [{ k: 'type', l: 'Group type', type: 'pick', o: ['Security', 'Microsoft 365'] }, { k: 'name', l: 'Group name', type: 'text' }, { k: 'how', l: 'Membership type', type: 'pick', o: ['Assigned', 'Dynamic User'], def: 'Assigned' }, { k: 'members', l: 'Members', type: 'many', opt: true, o: s => s.users.map(u => u.name), show: v => v.how === 'Assigned' },
          ...[{ k: 'prop', l: 'Rule: property', type: 'pick', o: Object.keys(RULEKEY) }, { k: 'op', l: 'Rule: operator', type: 'pick', o: ['Equals', 'Not Equals', 'Starts With'] }, { k: 'val', l: 'Rule: value', type: 'text' }].map(f => ({ ...f, show: v => v.how === 'Dynamic User' }))] }] },
      naming: { title: 'Naming policy: Blocked words', bind: 'naming', save: 'Upload', done: 'The list is uploaded. It counts for new Microsoft 365 groups and teams, and when somebody changes a name.', steps: [{ t: 'Blocked words', f: [{ k: 'words', l: 'Words in the file (.csv), with commas between them', type: 'text', opt: true, help: 'You see the file that you downloaded. The upload replaces the old list.' }] }] },
      user: { title: 'Edit user policies', save: 'Apply', steps: [{ t: 'Policies', f: [{ k: 'direct', l: 'Messaging policy, assigned directly', type: 'pick', o: [GLOBAL, KEEP, 'Relaxed Messages', 'Retail Messages'], def: GLOBAL, help: `Choose ${GLOBAL} to remove the direct assignment. Then a group assignment counts.` }] }] },
      ext: { title: 'Edit external domains', steps: [{ t: 'Domains', f: [{ k: 'mode', l: 'Allow or block external domains', type: 'pick', o: ['Allow all external domains', 'Allow only specific external domains', 'Block all external domains'] }, { k: 'domains', l: 'Allowed domains', type: 'many', o: ['fabrikam.com', 'litware.com', 'proseware.com', 'woodgrovebank.com'], show: v => v.mode === 'Allow only specific external domains' }] }] },
      gpa: { title: 'Assign policy to group', into: 'gpa', save: 'Apply', check: (v, s) => (s.gpa.some(a => a.group === v.group) ? 'This group has a messaging policy already. Remove it first.' : /^[1-9]\d*$/.test(v.rank) ? '' : 'The rank is a number from 1 on.'), steps: [{ t: 'Assignment', f: [{ k: 'group', l: 'Group', type: 'pick', o: s => s.groups.map(g => g.name) }, { k: 'rank', l: 'Rank', type: 'text' }, { k: 'policy', l: 'Policy', type: 'pick', o: [KEEP, 'Relaxed Messages', 'Retail Messages'] }] }], done: 'Assigned. In the real admin center, it can take up to 24 hours.' },
      template: { title: 'Add a team template', into: 'templates', save: 'Submit', check: (v, s) => (s.templates.some(t => low(t.name) === low(v.name)) ? 'A template with this name exists already.' : ''), done: 'Submitted. Users see a new template after up to 24 hours, and this practice copy shows it at once.', steps: [{ t: 'Template', f: [{ k: 'name', l: 'Template name', type: 'text' }, { k: 'channels', l: 'Channels, in addition to General', type: 'many', o: ['Announcements', 'Repairs', 'Shift Handoff', 'Spare parts', 'Training'] }] }], after: (s, v) => { v.by = 'Contoso'; v.channels = ['General', ...v.channels]; } },
      team: { title: 'New team', into: 'teams', save: 'Create', check: (v, s) => (blocked(s, v.name) ? `The name contains the blocked word "${blocked(s, v.name)}".` : s.teams.some(t => low(t.name) === low(v.name)) ? 'You have a team with this name already.' : ''), steps: [{ t: 'Team', f: [{ k: 'template', l: 'Start from', type: 'pick', o: s => ['From scratch', ...s.templates.map(t => t.name)] }, { k: 'name', l: 'Team name', type: 'text' }, { k: 'privacy', l: 'Privacy', type: 'pick', o: ['Private', 'Public'] }, { k: 'owners', l: 'Add members, as owners', type: 'many', o: ['Rosa Meyer', 'Omar Farah', 'Sam Ortiz', 'Tia Novak'], opt: true }] }] },
      number: { title: 'Assign/unassign', save: 'Save', check: (v, s, r) => { if (v.number === 'None') return ''; const n = s.numbers.find(x => v.number.startsWith(x.name)), other = s.ra.find(x => x !== r && x.number === n.name); return !r.lic.includes(RA) ? `${r.name} has no license. Assign the license for resource accounts first.` : isType(v.number) !== 'Voice app' ? 'A resource account needs a number for voice apps.' : other ? `This number belongs to ${other.name}.` : ''; },
        steps: [{ t: 'Number', f: [{ k: 'number', l: 'Phone number', type: 'pick', o: s => ['None', ...s.numbers.map(n => `${n.name} (${n.type})`)] }] }], after: (s, v, r) => { r.number = v.number === 'None' ? '' : v.number.replace(/ \(.*/, ''); } },
      lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [{ k: 'lic', l: 'Licenses', type: 'many', opt: true, o: [RA, 'Microsoft Teams Phone Standard', 'Microsoft Teams Premium', 'Microsoft 365 E3'] }] }] },
      queue: { title: 'Add a call queue', into: 'queues', save: 'Submit', steps: queue, check: (v, s) => (s.queues.some(q => low(q.name) === low(v.name)) ? 'A queue with this name exists already.' : queueCheck(v)) },
      queueedit: { title: 'Edit call queue', save: 'Submit', steps: queue, check: queueCheck },
      site: { title: 'Add an office location', into: 'sites', save: 'Save', check: v => (!v.lan.split(/[,;]/).every(x => /^\s*(\d{1,3}\.){3}\d{1,3}\/([89]|1\d|2\d)\s*$/.test(x)) ? 'Write LAN subnets such as 10.1.0.0/16. The size is from /8 to /29.' : v.egress.trim() && !/^(\d{1,3}\.){3}\d{1,3}(\/24)?$/.test(v.egress.trim()) ? 'Egress ranges are always /24, such as 198.51.100.0.' : ''),
        steps: [{ t: 'Location', f: [{ k: 'name', l: 'Location name', type: 'text' }, { k: 'address', l: 'Address', type: 'text' }, { k: 'lan', l: 'LAN subnets', type: 'text', ph: '10.1.0.0/16' }, { k: 'egress', l: 'Egress IP address ranges', type: 'text', opt: true }] }] },
    };
  })(),
  tasks: [
    { t: 'Entra has a group <b>Proseware Staff</b> with <b>everybody from Proseware and nobody else</b>. New people must appear in it <b>without any work</b>.', obj: '1-3a', test: s => { const g = staff(s); return !!g && g.how === 'Dynamic User' && same(members(g, s), PW); },
      why: 'A rule adds each new person as soon as the account has the company name. The department would miss Jon and add Luis from Contoso.', hint: 'Open the group and read its members. Which property do all four share, and nobody at Contoso has? A fixed list does not grow.',
      how: [['go', 'groups'], ['act', 'New group'], ['set', 'type', 'Security'], ['set', 'name', 'Proseware Staff'], ['set', 'how', 'Dynamic User'], ['set', 'prop', 'companyName'], ['set', 'op', 'Equals'], ['set', 'val', 'Proseware'], ['save']] },
    { t: 'The auditors still read the messages of the deal. <b>All people from Proseware</b>, also those who follow, must not edit or delete what they sent. Contoso\'s own people keep their rules.', obj: '1-3b', test: s => { const g = staff(s); return !!g && g.how === 'Dynamic User' && s.gpa.some(a => a.group === g.name && a.policy === KEEP) && s.users.every(u => msgOf(u, s) === (PW.includes(u.name) ? KEEP : ['Omar Farah', 'Ben Okafor'].includes(u.name) ? 'Retail Messages' : GLOBAL)); },
      why: 'The group carries the policy to everybody who joins. Sam had a direct assignment, and that beats every group.', hint: 'A policy with these rules exists. Assign it so that it reaches future people too. Then read the policy in effect for each of the four.',
      how: [['go', 'msg'], ['act', 'Add'], ['set', 'group', 'Proseware Staff'], ['set', 'rank', '1'], ['set', 'policy', KEEP], ['save'], ['go', 'users'], ['row', 'Sam Ortiz'], ['act', 'Edit policies'], ['set', 'direct', GLOBAL], ['save']] },
    { t: 'The old brand must not live on. Nobody can create a <b>new team</b> with the word <b>Proseware</b> in its name. All existing name rules stay.', obj: '1-3a', test: s => same([...new Set(words(s))], ['payroll', 'ceo', 'proseware']),
      why: 'The upload replaces the list, so the old words must be in the new file. Existing groups keep their names.', hint: 'Look at the file after your upload. Are the two old words still in it, and is the new word spelled as people write it?', how: [['go', 'naming'], ['set', 'words', 'Payroll, CEO, Proseware'], ['save']] },
    { t: 'During the move, <b>everybody at Contoso</b> can chat with people at <b>proseware.com</b>. No other company is added, and nobody loses a partner.', obj: '1-4a', test: s => s.ext.every(e => e.mode === 'Allow only specific external domains') && same(s.ext[0].domains, ['fabrikam.com', 'litware.com', 'proseware.com']) && same(s.ext[1].domains, ['woodgrovebank.com', 'proseware.com']),
      why: 'Finance has a policy with its own list, and it replaces the list of the organization. So the domain belongs in both.', hint: 'Who does not follow the settings of the organization? Read the column Applies to.',
      how: [['go', 'ext'], ['row', 'Organization settings'], ['act', 'Edit'], ['set', 'domains', ['fabrikam.com', 'litware.com', 'proseware.com']], ['save'], ['go', 'ext'], ['row', 'Finance partners'], ['act', 'Edit'], ['set', 'domains', ['woodgrovebank.com', 'proseware.com']], ['save']] },
    { t: 'All workshops get the same channels: <b>Announcements, Repairs, Spare parts</b>. Prepare this for the next workshops too. Then create the private team <b>Repair Denver</b> from it, owned by <b>Rosa and Omar</b>.', obj: '2-1a', test: s => { const t = s.teams.find(x => low(x.name) === 'repair denver'), p = t && s.templates.find(x => x.name === t.template); return !!p && p.by !== 'Microsoft' && same(p.channels, ['General', ...CHANNELS]) && t.privacy === 'Private' && same(t.owners, ['Rosa Meyer', 'Omar Farah']); },
      why: 'A template of your own repeats the structure for each new workshop. With two owners, the team is not lost when one leaves.', hint: 'None of Microsoft\'s templates has these channels, and you cannot edit them. Where do you make your own? Then check privacy and both owners of the team.',
      how: [['go', 'templates'], ['act', 'Add'], ['set', 'name', 'Repair workshop'], ['set', 'channels', CHANNELS], ['save'], ['go', 'teams'], ['act', 'New team'], ['set', 'template', 'Repair workshop'], ['set', 'name', 'Repair Denver'], ['set', 'privacy', 'Private'], ['set', 'owners', ['Rosa Meyer', 'Omar Farah']], ['save']] },
    { t: `Customers dial the workshop's old <b>main number</b>. The call rings at the people from Proseware, and <b>all get the same number of calls</b>. After <b>3 minutes</b>, the caller can leave a message for <b>Support Desk</b>.`, obj: '3-2b',
      test: s => { const r = s.ra.find(x => x.name === 'Repair Line'), g = staff(s); return same(r.lic, [RA]) && r.number === MAIN && !!g && s.queues.some(q => q.acct === r.name && same(q.agents, [g.name]) && q.route === 'Round robin' && q.wait === '3 minutes' && q.out === 'Redirect: Voicemail (shared)' && q.box === 'Support Desk'); },
      why: 'A queue cannot hold a number, so a resource account stands in for it: license first, then the number, then the queue.', hint: 'Follow the call. Which account has the number, and what does that account need first? Then check the queue: account, agents, routing method, and what happens after the wait.',
      how: [['go', 'active'], ['row', 'Repair Line'], ['act', 'Licenses and apps'], ['set', 'lic', [RA]], ['save'], ['go', 'ra'], ['row', 'Repair Line'], ['act', 'Assign/unassign'], ['set', 'number', `${MAIN} (Voice app)`], ['save'], ['go', 'queues'], ['act', 'Add'], ['set', 'name', 'Repair desk'], ['set', 'acct', 'Repair Line'], ['set', 'agents', ['Proseware Staff']], ['set', 'route', 'Round robin'], ['set', 'wait', '3 minutes'], ['set', 'out', 'Redirect: Voicemail (shared)'], ['set', 'box', 'Support Desk'], ['save']] },
    { t: 'From tomorrow on, the Microsoft 365 admin center shows a <b>network score</b> for the office <b>Denver workshop</b>. Nobody there should have to run a test.', obj: '4-1a', test: s => s.sites.some(x => /denver/i.test(x.name) && x.lan.split(/[,;]/).map(low).includes('10.60.4.0/24') && x.lan.split(/[,;]/).length === 1 && (!x.egress || /^203\.0\.113\.0(\/24)?$/.test(x.egress))),
      why: 'OneDrive on the PCs sends measurements with their private subnet. The list of offices tells Microsoft which subnet is Denver.', hint: 'The measurements arrive with the private subnet of the PCs, not with the public address of the line. Both are in the project notes.',
      how: [['go', 'net'], ['act', 'Add location'], ['set', 'name', 'Denver workshop'], ['set', 'address', '200 Example Street, Denver'], ['set', 'lan', '10.60.4.0/24'], ['save']] },
  ],
  keep: [
    { t: 'the shops must keep their messaging policy.', test: s => s.gpa.some(a => a.group === 'All Retail' && a.policy === 'Retail Messages') },
    { t: 'Contoso\'s main number must stay with its auto attendant.', test: s => { const r = s.ra.find(x => x.name === 'Contoso Main'); return r.number === '+1 206 555 0100' && r.lic.includes(RA); } },
    { t: 'the head office must stay in the list of locations.', test: s => s.sites.some(x => x.name === 'Head office') },
  ],
};

export default [calls, reports, morning, merge];
