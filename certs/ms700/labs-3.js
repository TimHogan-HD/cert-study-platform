// Portal labs of MS-700: rooms and phones, templates, cleanup, channels and messages, apps. The format is described in js/labs.js.
const G = 'Global (Org-wide default)';
const same = (a, b) => a.length === b.length && b.every(x => a.includes(x));
const norm = x => String(x || '').trim().replace(/\s+/g, ' ').toLowerCase();
const by = (list, n) => list.find(x => norm(x.name) === norm(n));
const taken = (list, row, n) => list.some(x => x !== row && norm(x.name) === norm(n));
const pick = (k, l, o, x) => ({ k, l, type: 'pick', o, ...x }), many = (k, l, o, x) => ({ k, l, type: 'many', o, ...x }), text = (k, l, x) => ({ k, l, type: 'text', ...x }), tog = (k, l, x) => ({ k, l, type: 'toggle', ...x });

// Policies: a direct assignment wins, then the group with the best rank, then Global. `a` is the list of group assignments.
const effective = (pols, a, groups, direct) => by(pols, direct && direct !== G ? direct : a.filter(x => groups.includes(x.group)).sort((x, y) => x.rank - y.rank)[0]?.policy || G);
const how = (a, groups, direct) => { const r = a.filter(x => groups.includes(x.group)).sort((x, y) => x.rank - y.rank)[0]; return direct && direct !== G ? ' (direct)' : r ? ` (from ${r.group})` : ''; };
// Puts a new assignment at its rank, and numbers the list again.
const insert = (s, key) => { const v = s[key].pop(); v.name = v.group; s[key].splice(Math.max(0, Number(v.rank) - 1), 0, v); s[key].forEach((x, i) => { x.rank = i + 1; }); };
const groupPage = (title, key, blade, about) => ({
  title, text: about, acts: [{ l: 'Add group', blade }],
  list: { from: key, name: 'name', cols: [['Group', 'name'], ['Rank', 'rank'], ['Policy', 'policy']], empty: 'No group has a policy yet.' },
  row: { acts: [{ l: 'Remove', do: (r, s) => { s[key].splice(s[key].indexOf(r), 1); s[key].forEach((x, i) => { x.rank = i + 1; }); return `The assignment to ${r.name} is removed.`; } }] },
});
const groupBlade = (key, pols, groups) => ({
  title: 'Assign policy to group', into: key, save: 'Apply', done: 'The policy is assigned to the group. In real life, large groups can take 24 hours.',
  check: (v, s) => (!/^[1-9]\d*$/.test(String(v.rank).trim()) ? 'The rank must be a whole number, 1 or higher.' : s[key].some(x => x.group === v.group) ? 'This group has a policy of this type already. Remove it first.' : ''),
  steps: [{ t: 'Group', f: [pick('group', 'Select a group', groups), text('rank', 'Select rank', { def: '1', help: 'Rank 1 wins if a person is in several groups.' }), pick('policy', 'Select a policy', s => s[pols].map(p => p.name).filter(n => n !== G))] }], after: s => insert(s, key),
});

/* ---------- 1. a room and a lobby phone ---------- */
const PRO = 'Microsoft Teams Rooms Pro', BASIC = 'Microsoft Teams Rooms Basic', SPACE = 'Microsoft Teams Shared Space', TF = ['$true', '$false'];
const CAL = { auto: 'AutoAccept', comments: '$false', subject: '$false', organizer: '$false', external: '$true' };
const harbor = s => s.rooms.find(r => norm(r.email) === 'mtr-harbor@contoso.com'), acct = (s, mail) => s.users.find(u => norm(u.upn) === mail);
const screen = (p, s) => { const l = acct(s, p.account).lic; return l.includes(SPACE) && l.length === 1 ? 'Common area' : l.some(x => /365/.test(x)) ? 'Personal: calendar, people, voicemail' : 'No suitable license'; };
const room = {
  id: 'lab-room', title: 'Open a meeting room and a lobby phone', obj: '1-5b', mins: 14, portal: 'Admin centers',
  brief: 'The Harbor office opens on Monday. Its meeting room has a room system and a panel at the door, and visitors get a phone in the lobby. The offices Airport and Station work well, so you can compare.',
  state: {
    rooms: [{ name: 'Room Airport', email: 'mtr-airport@contoso.com', cap: '10', ...CAL }, { name: 'Room Station', email: 'mtr-station@contoso.com', cap: '6', ...CAL }],
    users: [
      { name: 'Ana Lima', upn: 'ana.lima@contoso.com', lic: ['Microsoft 365 E3'], pw: 'Set by the user' },
      { name: 'Room Airport', upn: 'mtr-airport@contoso.com', lic: [PRO], change: false }, { name: 'Room Station', upn: 'mtr-station@contoso.com', lic: [PRO], change: false },
      { name: 'Lobby Airport', upn: 'lobby-airport@contoso.com', lic: [SPACE], change: false }, { name: 'Lobby Station', upn: 'lobby-station@contoso.com', lic: [SPACE], change: false },
      { name: 'Lobby Harbor', upn: 'lobby-harbor@contoso.com', lic: ['Microsoft 365 E3'], change: false },
    ],
    voice: [{ name: 'Support line', upn: 'ra-support@contoso.com', kind: 'Auto attendant' }],
    phones: [
      { name: 'Phone Airport lobby', account: 'lobby-airport@contoso.com', pin: true, tpl: 'Lobby phones' }, { name: 'Phone Station lobby', account: 'lobby-station@contoso.com', pin: true, tpl: 'Lobby phones' },
      { name: 'Phone Harbor lobby', account: 'lobby-harbor@contoso.com', pin: false, tpl: '' }, { name: 'Phone Ana Lima', account: 'ana.lima@contoso.com', pin: false, tpl: 'Desk phones' },
    ],
    groups: [{ name: 'Lobby', devices: ['Phone Airport lobby', 'Phone Station lobby'] }, { name: 'Desks', devices: ['Phone Ana Lima'] }],
    tpls: [{ name: 'Desk phones', type: 'Phones', set: ['Time zone'], to: 'Desks' }, { name: 'Lobby phones', type: 'Phones', set: ['Admin PIN', 'Time zone'], to: 'Lobby' }],
    ups: [
      { name: 'Teams app, phones', version: '2026.12', status: 'In progress' }, { name: 'Firmware, phones', version: '15.8', status: 'In progress' }, { name: 'Firmware, panels', version: '10.4', status: 'In progress' },
    ],
    all: { paused: false },
  },
  nav: [['Microsoft 365 admin center', [['rooms', 'Rooms & equipment'], ['users', 'Active users']]], ['Exchange Online PowerShell', [['cal', 'Set-CalendarProcessing']]], ['Teams admin center', [['voice', 'Voice: Resource accounts']]],
    ['Teams Rooms Pro Management portal', [['phones', 'Phones'], ['groups', 'Settings: Groups'], ['tpls', 'Device settings: Templates'], ['ups', 'Updates: Android updates']]]],
  start: 'rooms',
  pages: {
    rooms: { title: 'Rooms & equipment', acts: [{ l: 'Add resource', blade: 'room' }], list: { from: 'rooms', name: 'name', cols: [['Name', 'name'], ['Email', 'email'], ['Capacity', 'cap']] } },
    users: { title: 'Active users', text: 'A room that you add gets its account here.', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Username', 'upn'], ['Licenses', 'lic'], ['Password', r => r.pw || (r.change === false ? 'Known, stays as it is' : r.change ? 'Must be changed at first sign-in' : 'Not reset yet')]] },
      row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }, { l: 'Reset password', blade: 'pw' }] } },
    cal: { title: 'Calendar processing of the rooms', text: 'These values have no page in an admin center. Each row stands for the answer of <code>Get-CalendarProcessing</code>.', list: { from: 'rooms', name: 'name', cols: [['Identity', 'name'], ['Automate\u200bProcessing', 'auto'], ['Delete\u200bComments', 'comments'], ['Process\u200bExternal\u200bMeeting\u200bMessages', 'external'], ['Add\u200bOrganizer\u200bToSubject', 'organizer'], ['Delete\u200bSubject', 'subject']] },
      row: { acts: [{ l: 'Run Set-CalendarProcessing', blade: 'cal' }] } },
    voice: { title: 'Resource accounts', text: 'Accounts for auto attendants and call queues.', acts: [{ l: 'Add', blade: 'voice' }], list: { from: 'voice', name: 'name', cols: [['Display name', 'name'], ['Username', 'upn'], ['Resource account type', 'kind']] }, row: { acts: [{ l: 'Delete', do: (r, s) => { s.voice.splice(s.voice.indexOf(r), 1); return `${r.name} is deleted.`; } }] } },
    phones: { title: 'Phones', list: { from: 'phones', name: 'name', cols: [['Device', 'name'], ['Signed in as', 'account'], ['Screen', screen], ['Group', (r, s) => s.groups.filter(g => g.devices.includes(r.name)).map(g => g.name)], ['Admin PIN', r => (r.pin ? 'Set' : 'Not set')]] } },
    groups: { title: 'Groups', list: { from: 'groups', name: 'name', cols: [['Group', 'name'], ['Devices', 'devices']] }, row: { acts: [{ l: 'Edit devices', blade: 'group' }] } },
    tpls: { title: 'Templates', text: 'Apply sends the template to the devices that its group holds at this moment.', list: { from: 'tpls', name: 'name', cols: [['Template', 'name'], ['Device type', 'type'], ['Settings', 'set'], ['Assigned to group', 'to']] },
      row: { acts: [{ l: 'Apply', do: (r, s) => { const d = by(s.groups, r.to).devices; for (const p of s.phones) if (d.includes(p.name)) { p.tpl = r.name; if (r.set.includes('Admin PIN')) p.pin = true; } return `${r.name} is applied to: ${d.join(', ') || 'no device'}.`; } }] } },
    ups: { title: 'Android updates', facts: s => [['Automatic updates', s.all.paused ? 'All paused for 2 weeks' : 'Running, ring by ring']],
      acts: [{ l: 'Pause updates', when: (r, s) => !s.all.paused, do: (r, s) => { s.all.paused = true; return 'All updates of all Android devices are paused. They resume by themselves after 2 weeks.'; } }, { l: 'Resume updates', when: (r, s) => s.all.paused, do: (r, s) => { s.all.paused = false; return 'Updates run again.'; } }],
      list: { from: 'ups', name: 'name', cols: [['Update', 'name'], ['Version', 'version'], ['Status', 'status']] },
      row: { acts: [{ l: 'Pause', when: r => r.status !== 'Paused', do: r => { r.status = 'Paused'; return `${r.name} ${r.version} is paused until you resume it.`; } }, { l: 'Resume', when: r => r.status === 'Paused', do: r => { r.status = 'In progress'; return `${r.name} ${r.version} continues.`; } }] } },
  },
  blades: {
    room: { title: 'Add resource', into: 'rooms', done: 'The room is added. Its account is now under Active users.', check: (v, s) => (!/^[^@\s]+@contoso\.com$/i.test(v.email.trim()) ? 'The email address must end in @contoso.com.' : s.rooms.some(r => norm(r.email) === norm(v.email)) ? 'This address is in use.' : ''),
      steps: [{ t: 'Room', f: [text('name', 'Name'), text('email', 'Email', { ph: 'name@contoso.com' }), text('cap', 'Capacity')] }],
      after: (s, v) => { Object.assign(v, { auto: 'AutoAccept', comments: '$true', subject: '$true', organizer: '$true', external: '$false' }); s.users.push({ name: v.name, upn: v.email, lic: [] }); } },
    lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [many('lic', 'Licenses', ['Microsoft 365 E3', 'Microsoft 365 E5', BASIC, PRO, SPACE, 'Microsoft Teams Phone Resource Account'], { opt: true })] }] },
    pw: { title: 'Reset password', text: 'The admin center creates a password and shows it to you once.', save: 'Reset password', done: 'The password is reset.', steps: [{ t: 'Password', f: [tog('change', 'Require this user to change their password when they first sign in', { def: true })] }], after: (s, v, row) => { delete row.pw; } },
    cal: { title: 'Set-CalendarProcessing', save: 'Run', done: 'The command ran. New invitations follow these values.', steps: [{ t: 'Parameters', f: [pick('auto', '-AutomateProcessing', ['AutoAccept', 'AutoUpdate', 'None']), pick('comments', '-DeleteComments', TF), pick('external', '-ProcessExternalMeetingMessages', TF), pick('organizer', '-AddOrganizerToSubject', TF), pick('subject', '-DeleteSubject', TF)] }] },
    voice: { title: 'Add resource account', into: 'voice', steps: [{ t: 'Account', f: [text('name', 'Display name'), text('upn', 'Username'), pick('kind', 'Resource account type', ['Auto attendant', 'Call queue'])] }], done: 'The account is added. Its sign-in is blocked, and it has no calendar.' },
    group: { title: 'Edit devices', done: 'The group is saved.', steps: [{ t: 'Devices', f: [many('devices', 'Devices', s => s.phones.map(p => p.name), { opt: true })] }] },
  },
  tasks: [
    { t: 'People can invite the meeting room <b>Room Harbor</b>, for <b>8 people</b>. Its address follows the <b>pattern of the other rooms</b>. Its device can sign in, and <b>nobody has to choose a new password</b> there.', obj: '1-5b',
      test: s => { const r = harbor(s); return !!r && String(r.cap).trim() === '8' && acct(s, 'mtr-harbor@contoso.com')?.change === false; },
      why: 'A room is a mailbox with an account that signs in. No person stands at the console to choose a new password.', hint: 'Compare the addresses of the other rooms. The account must have a calendar, so it does not start under Voice. After that, look at its password.',
      how: [['go', 'rooms'], ['act', 'Add resource'], ['set', 'name', 'Room Harbor'], ['set', 'email', 'mtr-harbor@contoso.com'], ['set', 'cap', '8'], ['save'], ['go', 'users'], ['row', 'Room Harbor'], ['act', 'Reset password'], ['set', 'change', false], ['save']] },
    { t: 'Both new accounts have the <b>one license</b> they need. The room uses a <b>door panel</b> and <b>calls phone numbers</b>. The <b>lobby phone</b> shows no calendar, people, or voicemail.', obj: '1-5a',
      test: s => same(acct(s, 'mtr-harbor@contoso.com')?.lic || [], [PRO]) && same(acct(s, 'lobby-harbor@contoso.com').lic, [SPACE]),
      why: 'Rooms Basic allows no panel and no phone calls. The license also picks the screen of a phone, and Shared Space gives the common area screen.', hint: 'License the place, not a person, and leave no second license on the account. What do Room Airport and Lobby Airport have?',
      how: [['go', 'users'], ['row', 'Room Harbor'], ['act', 'Licenses and apps'], ['set', 'lic', [PRO]], ['save'], ['go', 'users'], ['row', 'Lobby Harbor'], ['act', 'Licenses and apps'], ['set', 'lic', [SPACE]], ['save']] },
    { t: 'Room Harbor answers invitations by itself, <b>also those from suppliers</b>. Its screen shows the <b>real title</b> and a <b>Join</b> button for every online meeting.', obj: '1-5b',
      test: s => { const r = harbor(s); return !!r && Object.entries(CAL).every(([k, v]) => r[k] === v); },
      why: 'The link to join is in the text, so the mailbox must keep it. By default, a room mailbox deletes the text and the title, and ignores outside invitations.', hint: 'Compare the calendar processing of this room with one that works, value by value.',
      how: [['go', 'cal'], ['row', 'Room Harbor'], ['act', 'Run Set-CalendarProcessing'], ['set', 'auto', 'AutoAccept'], ['set', 'comments', '$false'], ['set', 'external', '$true'], ['set', 'organizer', '$false'], ['set', 'subject', '$false'], ['save']] },
    { t: 'The phone in the Harbor lobby has the <b>same settings as the other lobby phones</b>, so visitors cannot open its settings. It is found with them in future too.', obj: '1-5a',
      test: s => by(s.groups, 'Lobby').devices.includes('Phone Harbor lobby') && by(s.phones, 'Phone Harbor lobby').tpl === 'Lobby phones',
      why: 'The group holds the device, and the template goes to the group. A new device gets the settings when you apply the template again.', hint: 'Look up who sets the PIN on the other lobby phones, and how it reaches them. Two steps, and their order counts.',
      how: [['go', 'groups'], ['row', 'Lobby'], ['act', 'Edit devices'], ['set', 'devices', ['Phone Airport lobby', 'Phone Station lobby', 'Phone Harbor lobby']], ['save'], ['go', 'tpls'], ['row', 'Lobby phones'], ['act', 'Apply']] },
    { t: 'On test phones, the new <b>phone firmware</b> turns the speaker off. No other phone gets it <b>until you say so</b>. All other updates go on.', obj: '1-5a',
      test: s => by(s.ups, 'Firmware, phones').status === 'Paused' && !s.all.paused && s.ups.filter(u => u.status === 'Paused').length === 1,
      why: 'One paused update stays paused until you resume it. A pause for all would end after 2 weeks, and hold back security fixes too.', hint: 'Which single update is meant? A pause for everything stops too much, and ends by itself.',
      how: [['go', 'ups'], ['row', 'Firmware, phones'], ['act', 'Pause']] },
  ],
  keep: [
    { t: 'the rooms Airport and Station worked.', test: s => ['airport', 'station'].every(k => { const m = `mtr-${k}@contoso.com`, r = s.rooms.find(x => x.email === m); return r && Object.entries(CAL).every(([a, v]) => r[a] === v) && same(acct(s, m).lic, [PRO]) && acct(s, m).change === false; }) },
    { t: 'the other phones were in the right group, with the right license.', test: s => ['Phone Airport lobby', 'Phone Station lobby'].every(d => by(s.groups, 'Lobby').devices.includes(d)) && !by(s.groups, 'Lobby').devices.includes('Phone Ana Lima') && by(s.phones, 'Phone Ana Lima').tpl === 'Desk phones' && !by(s.phones, 'Phone Ana Lima').pin && ['airport', 'station'].every(k => same(acct(s, `lobby-${k}@contoso.com`).lic, [SPACE])) && same(acct(s, 'ana.lima@contoso.com').lic, ['Microsoft 365 E3']) },
  ],
};

/* ---------- 2. a template for shops ---------- */
const STORE = ['General', 'Shift Handoff', 'Store Readiness', 'Learning'], SHOP = [...STORE, 'Returns'], OLD = ['Manage a Store', 'Retail for Managers'];
const T = (name, channels) => ({ name, by: 'Microsoft', channels }), hides = (s, n) => by(s.pols, by(s.users, n).tp).hide;
const template = {
  id: 'lab-template', title: 'Give every new shop the same team', obj: '2-1a', mins: 13, portal: 'Teams admin center and Teams app',
  brief: 'Every shop at Contoso built its team in its own way. From now on, all shops start alike. You are Noor Aziz, a Teams administrator, and the shop at the airport opens next.',
  state: {
    tpls: [T('Bank Branch', ['General', 'Huddles', 'Customer Meetings']), T('Frontline Collaboration', ['General', 'Announcements', 'Shift Handoff', 'Operations', 'Learning']), T('Hospital', ['General', 'Announcements', 'Huddles', 'Rounds']), T('Manage a Project', ['General', 'Announcements', 'Resources', 'Planning']), T('Manage a Store', STORE), T('Retail for Managers', ['General', 'Operations', 'Learning'])],
    pols: [{ name: G, hide: [] }, { name: 'No other trades', hide: ['Bank Branch', 'Hospital'] }],
    users: [['Noor Aziz', 'Teams administrator'], ['Ana Lima', 'Store manager'], ['Ben Okafor', 'Sales associate'], ['Carla Reyes', 'Sales associate'], ['Ines Costa', 'Marketing lead', 'No other trades'], ['Liam Chen', 'Support lead'], ['Omar Farah', 'Store manager']].map(([name, title, tp]) => ({ name, title, tp: tp || G })),
    teams: [
      { name: 'Marketing', privacy: 'Public', channels: ['General', 'Campaigns'], owners: ['Ines Costa'], members: [] }, { name: 'Shop Floor', privacy: 'Private', channels: ['General', 'Rota', 'Store managers'], owners: ['Ana Lima', 'Omar Farah'], members: ['Ben Okafor', 'Carla Reyes'] },
      { name: 'Shop Harbor', privacy: 'Private', channels: [...STORE], owners: ['Ana Lima', 'Omar Farah'], members: ['Ben Okafor'] }, { name: 'Shop Station', privacy: 'Private', channels: [...SHOP], owners: ['Omar Farah', 'Ana Lima'], members: ['Carla Reyes'] },
    ],
  },
  nav: [['Teams admin center: Teams', [['teams', 'Manage teams'], ['tpls', 'Team templates'], ['pols', 'Templates policies']]], ['Teams admin center: Users', [['users', 'Manage users']]], ['Teams app', [['app', 'New team']]]],
  start: 'teams',
  pages: {
    teams: { title: 'Manage teams', acts: [{ l: 'Add', blade: 'add' }], list: { from: 'teams', name: 'name', cols: [['Name', 'name'], ['Privacy', 'privacy'], ['Channels', 'channels'], ['Owners', 'owners'], ['Members', 'members']] },
      row: { acts: [{ l: 'Edit members', blade: 'people' }, { l: 'Add channel', blade: 'chan' }, { l: 'Edit privacy', blade: 'priv' }, { l: 'Delete', do: (r, s) => { s.teams.splice(s.teams.indexOf(r), 1); return `${r.name} is deleted, with its group and files. You have 30 days to restore it.`; } }] } },
    tpls: { title: 'Team templates', acts: [{ l: 'Add', blade: 'tpl' }], list: { from: 'tpls', name: 'name', cols: [['Name', 'name'], ['Published by', 'by'], ['Channels', 'channels']] },
      row: { html: r => (r.by === 'Microsoft' ? '<p>You cannot edit a template from Microsoft, but you can duplicate it.</p>' : ''), acts: [
        { l: 'Duplicate', do: (r, s) => { let n = `Copy of ${r.name}`; while (by(s.tpls, n)) n += ' 2'; s.tpls.push({ name: n, by: 'Contoso', channels: [...r.channels] }); return `${n} is in the list of templates. You can edit it.`; } },
        { l: 'Edit', blade: 'tplEdit', when: r => r.by !== 'Microsoft' }, { l: 'Delete', when: r => r.by !== 'Microsoft', do: (r, s) => { s.tpls.splice(s.tpls.indexOf(r), 1); return `${r.name} is deleted. Teams made from it stay.`; } }] } },
    pols: { title: 'Templates policies', acts: [{ l: 'Add', blade: 'pol' }], list: { from: 'pols', name: 'name', cols: [['Name', 'name'], ['Hidden templates', 'hide']] }, row: { acts: [{ l: 'Edit', blade: 'polEdit' }] } },
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Job title', 'title'], ['Templates policy', 'tp']] }, row: { acts: [{ l: 'Edit settings', blade: 'user' }] } },
    app: { title: 'New team', text: 'This is the Teams app, signed in as Noor Aziz. Whoever creates a team here becomes its owner.', acts: [{ l: 'Create a team', blade: 'app' }] },
  },
  blades: (() => {
    const CH = [...new Set([...SHOP, 'Announcements', 'Huddles', 'Operations', 'Planning', 'Resources'])], names = s => s.users.map(u => u.name), one = f => [{ t: 'Details', f }];
    const dupe = (v, s, row) => (taken(s.tpls, row, v.name) ? 'A template with this name exists already.' : ''), team = (v, s, row) => (taken(s.teams, row, v.name) ? 'A team with this name exists already.' : '');
    const tpl = [text('name', 'Template name'), many('channels', 'Channels', CH, { def: ['General'] })];
    return {
      add: { title: 'Add a new team', into: 'teams', save: 'Apply', check: team, steps: one([text('name', 'Name'), many('owners', 'Team owners', names), pick('privacy', 'Privacy', ['Private', 'Public'])]), done: 'The team is added, with the channel General.', after: (s, v) => { v.channels = ['General']; v.members = []; } },
      people: { title: 'Edit members', save: 'Apply', text: 'Tick each person once, as an owner or as a member. Somebody without a tick is not in the team.', check: v => (!v.owners.length ? 'The last owner cannot be removed.' : v.owners.some(x => v.members.includes(x)) ? 'Somebody is ticked twice. An owner is a member already.' : ''), steps: one([many('owners', 'Owners', names), many('members', 'Members', names, { opt: true })]) },
      chan: { title: 'Add channel', check: (v, s, row) => (row.channels.some(c => norm(c) === norm(v.fresh)) ? 'The team has a channel with this name.' : ''), steps: one([text('fresh', 'Channel name')]), done: 'The standard channel is added.', after: (s, v, row) => { row.channels.push(v.fresh); row.fresh = ''; } },
      priv: { title: 'Edit privacy', save: 'Apply', steps: one([pick('privacy', 'Privacy', ['Private', 'Public'])]) },
      tpl: { title: 'Create an empty template', into: 'tpls', save: 'Submit', check: dupe, steps: one(tpl), done: 'The template is saved. In real life, it can take 24 hours to show.', after: (s, v) => { v.by = 'Contoso'; } },
      tplEdit: { title: 'Edit template', save: 'Submit', check: dupe, steps: one(tpl), done: 'The template is saved. Teams that exist already do not change.' },
      pol: { title: 'New templates policy', into: 'pols', check: (v, s) => (by(s.pols, v.name) ? 'A policy with this name exists already.' : ''), steps: one([text('name', 'Name'), many('hide', 'Hidden templates', s => s.tpls.map(t => t.name), { opt: true, help: 'All other templates stay visible, new ones too.' })]) },
      polEdit: { title: 'Edit templates policy', steps: one([many('hide', 'Hidden templates', s => s.tpls.map(t => t.name), { opt: true, help: 'All other templates stay visible, new ones too.' })]) },
      user: { title: 'Edit settings', save: 'Apply', steps: one([pick('tp', 'Templates policy', s => s.pols.map(p => p.name))]) },
      app: { title: 'Create a team', into: 'teams', save: 'Create', check: team, steps: one([pick('from', 'Template', s => ['From scratch', ...s.tpls.map(t => t.name).filter(n => !hides(s, 'Noor Aziz').includes(n))]), text('name', 'Team name'), pick('privacy', 'Privacy', ['Private', 'Public'])]), done: 'The team is created. Find it under Manage teams.',
        after: (s, v) => { v.channels = [...by(s.tpls, v.from)?.channels || ['General']]; v.owners = ['Noor Aziz']; v.members = []; } },
    };
  })(),
  tasks: [
    { t: 'There is a template <b>Contoso Shop</b>. It has the channels of <b>Manage a Store</b> and one more, <b>Returns</b>.', obj: '2-1a',
      test: s => { const t = by(s.tpls, 'Contoso Shop'); return !!t && same(t.channels, SHOP); },
      why: 'A template from Microsoft is fixed. A duplicate is yours, so you can change it.', hint: 'Look at the channels of Manage a Store first. You need all of them, plus the new one, and nothing else.',
      how: [['go', 'tpls'], ['row', 'Manage a Store'], ['act', 'Duplicate'], ['go', 'tpls'], ['row', 'Copy of Manage a Store'], ['act', 'Edit'], ['set', 'name', 'Contoso Shop'], ['set', 'channels', SHOP], ['save']] },
    { t: 'The <b>store managers</b> no longer see the two old templates for shops, <b>Manage a Store</b> and <b>Retail for Managers</b>. They keep all other templates. For everybody else, nothing changes.', obj: '2-1a',
      test: s => s.users.filter(u => u.title === 'Store manager').every(u => same(hides(s, u.name), OLD)) && s.users.filter(u => u.title !== 'Store manager').every(u => !hides(s, u.name).some(h => OLD.includes(h))),
      why: 'A templates policy hides, and you give it to people one by one or in a batch. It cannot go to a group.', hint: 'A policy does nothing until somebody has it. Find every person with this job title. And check what the policy hides: only the two.',
      how: [['go', 'pols'], ['act', 'Add'], ['set', 'name', 'Store managers'], ['set', 'hide', OLD], ['save'], ['go', 'users'], ['row', 'Ana Lima'], ['act', 'Edit settings'], ['set', 'tp', 'Store managers'], ['save'], ['go', 'users'], ['row', 'Omar Farah'], ['act', 'Edit settings'], ['set', 'tp', 'Store managers'], ['save']] },
    { t: 'The team <b>Shop Airport</b> exists, with all channels of the new template. Colleagues get in only when an owner <b>adds or approves</b> them.', obj: '2-1a',
      test: s => { const t = by(s.teams, 'Shop Airport'); return !!t && t.privacy === 'Private' && SHOP.every(c => t.channels.includes(c)); },
      why: 'The admin center makes a team with only General. The Teams app offers templates, and private means that owners decide who joins.', hint: 'Which of the two places for a new team lets you choose a template? Then think about the privacy.',
      how: [['go', 'app'], ['act', 'Create a team'], ['set', 'from', 'Contoso Shop'], ['set', 'name', 'Shop Airport'], ['set', 'privacy', 'Private'], ['save']] },
    { t: '<b>Omar Farah</b> runs Shop Airport, and <b>Ana Lima</b> steps in when Omar is away. Both can manage the team. Ben Okafor works there. <b>Nobody else</b> is in the team, not even you.', obj: '2-1b',
      test: s => { const t = by(s.teams, 'Shop Airport'); return !!t && same(t.owners, ['Omar Farah', 'Ana Lima']) && same(t.members, ['Ben Okafor']); },
      why: 'Whoever creates a team owns it, so you had to hand it over. With two owners, the team is not left alone when one leaves.', hint: 'Open the team under Manage teams. Who became its owner when it was created?',
      how: [['go', 'teams'], ['row', 'Shop Airport'], ['act', 'Edit members'], ['set', 'owners', ['Omar Farah', 'Ana Lima']], ['set', 'members', ['Ben Okafor']], ['save']] },
    { t: 'Every team of a <b>single shop</b> has the channel <b>Returns</b>, also the shops that opened earlier.', obj: '2-1a',
      test: s => ['Shop Harbor', 'Shop Station'].every(n => by(s.teams, n)?.channels.some(c => norm(c) === 'returns')),
      why: 'A template is used once, when the team is made. Older teams have no link to it, so you change them directly.', hint: 'Compare the channels of the shop teams in the list. Will the new template reach them?',
      how: [['go', 'teams'], ['row', 'Shop Harbor'], ['act', 'Add channel'], ['set', 'fresh', 'Returns'], ['save']] },
  ],
  keep: [
    { t: 'the older teams must keep their people and their privacy.', test: s => [['Marketing', 'Public', 1, 0], ['Shop Floor', 'Private', 2, 2], ['Shop Harbor', 'Private', 2, 1], ['Shop Station', 'Private', 2, 1]].every(([n, p, o, m]) => { const t = by(s.teams, n); return t && t.privacy === p && t.owners.length === o && t.members.length === m; }) },
    { t: 'Ines had a policy that hides the templates of other trades.', test: s => same(hides(s, 'Ines Costa'), ['Bank Branch', 'Hospital']) },
  ],
};

/* ---------- 3. clean up teams ---------- */
const PEOPLE = ['Ana Lima', 'Ben Okafor', 'Carla Reyes', 'Dan Whitlock', 'Farid Nasser', 'Hugo Martin', 'Ines Costa', 'Kira Patel', 'Liam Chen', 'Mona Haddad', 'Omar Farah'];
const M = (name, owners, members, last, guests = []) => ({ name, owners, members, guests, last, status: 'Active', ro: false });
const EXPIRE = ['Shop Floor', 'Marketing', 'Finance', 'Support Desk', 'Project Falcon', 'Night Shift', 'Old Town Shop', 'Store Training', 'Works Council'];
const cleanup = {
  id: 'lab-cleanup', title: 'Clean up teams at the end of the year', obj: '1-3a', mins: 13, portal: 'Admin centers',
  brief: 'It is the end of December 2026. Some teams at Contoso are finished, some have no owner, and some have the wrong people. Clean up without losing anything that is still needed.',
  state: {
    teams: [
      M('Shop Floor', ['Ana Lima', 'Omar Farah'], ['Ben Okafor', 'Carla Reyes'], '2026-12-27'), M('Marketing', ['Ines Costa'], ['Hugo Martin'], '2026-12-23'), M('Finance', ['Mona Haddad'], ['Farid Nasser'], '2026-12-22'), M('Support Desk', ['Liam Chen', 'Kira Patel'], ['Dan Whitlock'], '2026-12-27'),
      M('Project Falcon', ['Ines Costa', 'Hugo Martin'], ['Farid Nasser'], '2026-12-21', ['Pat Jensen', 'Lena Vogel']), M('Summer Sale 2025', ['Hugo Martin'], ['Ines Costa', 'Ana Lima'], '2026-11-30'), M('Night Shift', ['Omar Farah'], ['Carla Reyes'], '2026-03-02'),
      M('Old Town Shop', [], ['Ben Okafor', 'Carla Reyes'], '2026-12-26'), M('Pop-up Market', [], ['Hugo Martin'], '2026-02-11'), M('Store Training', [], ['Ben Okafor'], '2026-12-18'),
    ],
    gone: [{ ...M('Web Shop Ideas', ['Ines Costa'], ['Hugo Martin'], '2026-11-12'), on: '2026-12-02' }],
    exp: { life: '180', mail: 'teams-admins@contoso.com', scope: 'All', groups: [] },
  },
  nav: [['Teams admin center', [['teams', 'Manage teams'], ['gone', 'Deleted teams']]], ['Microsoft 365 admin center', [['usage', 'Reports: Team usage']]], ['Microsoft Entra admin center', [['exp', 'Groups: Expiration']]]],
  start: 'teams',
  pages: {
    teams: { title: 'Manage teams', list: { from: 'teams', name: 'name', cols: [['Name', 'name'], ['Team members', r => String(r.owners.length + r.members.length + r.guests.length)], ['Owners', r => String(r.owners.length)], ['Guests', r => String(r.guests.length)], ['Status', 'status']] },
      row: { html: r => `<p><b>Owners:</b> ${r.owners.join(', ') || 'nobody'}<br><b>Members:</b> ${r.members.join(', ') || 'nobody'}<br><b>Guests:</b> ${r.guests.join(', ') || 'nobody'}</p>${r.status === 'Archived' ? `<p>SharePoint site: ${r.ro ? 'read-only for team members' : 'team members can edit files'}</p>` : ''}`, acts: [
        { l: 'Edit members', blade: 'people' }, { l: 'Archive', blade: 'arch', when: r => r.status === 'Active' }, { l: 'Restore', when: r => r.status === 'Archived', do: r => { r.status = 'Active'; r.ro = false; return `${r.name} is active again.`; } },
        { l: 'Delete', do: (r, s) => { s.teams.splice(s.teams.indexOf(r), 1); s.gone.push({ ...r, on: '2026-12-28' }); return `${r.name} is deleted, with its group, mailbox, and files. After 30 days, nothing brings it back.`; } }] } },
    gone: { title: 'Deleted teams', text: 'On Manage teams, you open this list with <b>View deleted teams</b>.', list: { from: 'gone', name: 'name', cols: [['Name', 'name'], ['Deleted on', 'on']] }, row: { acts: [{ l: 'Restore', do: (r, s) => { s.gone.splice(s.gone.indexOf(r), 1); s.teams.push(r); return `${r.name} is back. In real life, that can take 24 hours.`; } }] } },
    usage: { title: 'Microsoft Teams: Team usage', html: s => `<div class="scroll"><table class="t stk"><thead><tr><th>Team name</th><th>Last activity date</th></tr></thead><tbody>${s.teams.map(t => `<tr><td data-l="Team name">${t.name}</td><td data-l="Last activity date">${t.last}</td></tr>`).join('')}</tbody></table></div>` },
    exp: { title: 'Expiration', form: 'exp' },
  },
  blades: {
    people: { title: 'Edit members', save: 'Apply', text: 'Tick each person once, as an owner or as a member. Somebody without a tick is not in the team.', check: (v, s, row) => (!v.owners.length && row.owners.length ? 'The last owner cannot be removed.' : v.owners.some(x => v.members.includes(x)) ? 'Somebody is ticked twice. An owner is a member already.' : ''),
      steps: [{ t: 'People', f: [many('owners', 'Owners', PEOPLE, { opt: true }), many('members', 'Members', PEOPLE, { opt: true }), many('guests', 'Guests', ['Lena Vogel', 'Pat Jensen'], { opt: true })] }] },
    arch: { title: 'Archive team', text: 'Posts and channels become read-only. You can restore the team at any time.', save: 'Archive', steps: [{ t: 'Archive', f: [tog('ro', 'Make the SharePoint site read-only for team members')] }], done: 'The team is archived.', after: (s, v, row) => { row.status = 'Archived'; } },
    exp: { title: 'Expiration', bind: 'exp', text: 'An unused group is deleted when its lifetime ends. The policy also covers archived teams, and Microsoft 365 groups without a team.', steps: [{ t: 'Expiration', f: [pick('life', 'Group lifetime (in days)', ['180', '365']), text('mail', 'Email contact for groups with no owners'), pick('scope', 'Enable expiration for these Microsoft 365 groups', ['All', 'Selected', 'None']), many('groups', 'Selected groups', s => [...s.teams.map(t => t.name), 'Works Council'], { show: v => v.scope === 'Selected' })] }] },
  },
  tasks: [
    { t: 'The sale of 2025 is over, and auditors read the team <b>Summer Sale 2025</b> for two more years. <b>Nobody can post</b> there, and members <b>cannot change its files</b>.', obj: '1-3a',
      test: s => { const t = by(s.teams, 'Summer Sale 2025'); return t?.status === 'Archived' && t.ro; },
      why: 'An archived team can still be read. Files stay open for changes unless you make the site read-only as well.', hint: 'It must stay readable in Teams, so do not delete it. And posts are not the only thing that somebody could change.',
      how: [['go', 'teams'], ['row', 'Summer Sale 2025'], ['act', 'Archive'], ['set', 'ro', true], ['save']] },
    { t: '<b>Ana Lima</b> agreed to run every team that has <b>no owner but is still in use</b>. Make it so, today.', obj: '2-1b',
      test: s => ['Old Town Shop', 'Store Training'].every(n => by(s.teams, n)?.owners.includes('Ana Lima')) && !by(s.teams, 'Pop-up Market')?.owners.length,
      why: 'An administrator can name an owner at once. The ownerless policy would only ask members by email, once a week.', hint: 'The list shows teams with 0 owners. The usage report shows which of them are alive. The name of a team proves nothing.',
      how: [['go', 'teams'], ['row', 'Old Town Shop'], ['act', 'Edit members'], ['set', 'owners', ['Ana Lima']], ['save'], ['go', 'teams'], ['row', 'Store Training'], ['act', 'Edit members'], ['set', 'owners', ['Ana Lima']], ['save']] },
    { t: 'A team with <b>no owner and no activity for six months</b> is deleted. All other teams stay.', obj: '1-3a',
      test: s => !by(s.teams, 'Pop-up Market') && EXPIRE.slice(0, 8).every(n => by(s.teams, n)) && !!by(s.teams, 'Summer Sale 2025'),
      why: 'Only Pop-up Market fits both conditions. Night Shift is quiet too, but it has an owner who can decide.', hint: 'Both conditions must be true. Compare the number of owners with the last activity date. If you deleted too much, look under Deleted teams.',
      how: [['go', 'teams'], ['row', 'Pop-up Market'], ['act', 'Delete']] },
    { t: 'In <b>Support Desk</b>, Dan Whitlock takes over from Kira Patel as an owner, next to Liam Chen. Kira <b>still works in the team</b>. In <b>Project Falcon</b>, the audit is over, so the auditor <b>Lena Vogel</b> is out.', obj: '2-1b',
      test: s => { const d = by(s.teams, 'Support Desk'), p = by(s.teams, 'Project Falcon'); return !!d && !!p && same(d.owners, ['Liam Chen', 'Dan Whitlock']) && same(d.members, ['Kira Patel']) && same(p.guests, ['Pat Jensen']); },
      why: 'Taking the role away is not the same as taking the person away. Kira stays a member, and the other guest keeps access.', hint: 'Check both teams. Is everybody still in who should be, and in the right role?',
      how: [['go', 'teams'], ['row', 'Support Desk'], ['act', 'Edit members'], ['set', 'owners', ['Liam Chen', 'Dan Whitlock']], ['set', 'members', ['Kira Patel']], ['save'], ['go', 'teams'], ['row', 'Project Falcon'], ['act', 'Edit members'], ['set', 'guests', ['Pat Jensen']], ['save']] },
    { t: '<b>Summer Sale 2025</b> is never deleted by the expiration policy. For <b>every other</b> Microsoft 365 group, the policy <b>stays as it is</b>.', obj: '1-3a',
      test: s => s.exp.scope === 'Selected' && !s.exp.groups.includes('Summer Sale 2025') && EXPIRE.filter(n => n === 'Works Council' || by(s.teams, n)).every(n => s.exp.groups.includes(n)) && s.exp.life === '180',
      why: 'Archived teams expire too, and hardly anybody visits them. There is only one policy, so its scope makes the exception.', hint: 'There is one policy for the organization. Which scope allows an exception? Every other group must still be in it, also one without a team.',
      how: [['go', 'exp'], ['set', 'scope', 'Selected'], ['set', 'groups', EXPIRE], ['save']] },
  ],
  keep: [
    { t: 'teams in use must stay active.', test: s => s.teams.every(t => t.name === 'Summer Sale 2025' || t.status === 'Active') },
    { t: 'the people of the other teams were right.', test: s => { const n = (t, o, m, g) => { const x = by(s.teams, t); return !x || (x.owners.length >= o && x.members.length + x.owners.length === m && x.guests.length === g); }; return n('Shop Floor', 2, 4, 0) && n('Marketing', 1, 2, 0) && n('Finance', 1, 2, 0) && n('Night Shift', 1, 2, 0) && n('Summer Sale 2025', 1, 3, 0) && ['Ines Costa', 'Hugo Martin'].every(p => by(s.teams, 'Project Falcon')?.owners.includes(p) ?? true) && (by(s.teams, 'Project Falcon')?.members.includes('Farid Nasser') ?? true); } },
    { t: 'mails about groups without an owner need an address that is read.', test: s => norm(s.exp.mail) === 'teams-admins@contoso.com' },
  ],
};

/* ---------- 4. channels and messages for the shops ---------- */
const NEW = ['All Retail'], NEWBOSS = ['All Retail', 'Retail Managers'], GROUPS = ['All Retail', 'Feature Testers', 'Retail Managers', 'Store Network'], CREW = ['Ana Lima', 'Omar Farah', 'Ben Okafor', 'Carla Reyes'];
const tp = (s, u) => (typeof u === 'string' ? tp(s, by(s.users, u)) : Array.isArray(u) ? effective(s.tpol, s.tgrp, u) : effective(s.tpol, s.tgrp, u.groups, u.t));
const mp = (s, u) => (typeof u === 'string' ? mp(s, by(s.users, u)) : Array.isArray(u) ? effective(s.mpol, s.mgrp, u) : effective(s.mpol, s.mgrp, u.groups, u.m));
const ALLON = { priv: true, shared: true, invite: true, join: true, find: false }, OFFICE = ['Hugo Martin', 'Ines Costa', 'Dan Whitlock'];
const channels = {
  id: 'lab-channels', title: 'New rules for the shop floor', obj: '2-2a', mins: 14, portal: 'Teams admin center',
  brief: 'Shop staff made hundreds of private channels, and messages about shifts change after they were read. The shop managers ask for clear rules, also for colleagues who <b>start next year</b>. Office staff must not notice anything.',
  state: {
    tpol: [{ name: G, ...ALLON }, { name: 'Project Builders', ...ALLON, find: true }],
    tgrp: [],
    mpol: [{ name: G, own: false, del: true, edit: true, urgent: true }, { name: 'Keep Messages', own: false, del: false, edit: false, urgent: true }],
    mgrp: [],
    users: [['Ana Lima', NEWBOSS], ['Ben Okafor', NEW, 'Project Builders'], ['Carla Reyes', NEW], ['Dan Whitlock', ['Feature Testers']], ['Hugo Martin', ['Feature Testers'], 'Project Builders'], ['Ines Costa', []], ['Omar Farah', NEWBOSS]].map(([name, groups, t]) => ({ name, groups, t: t || G, m: G })),
    chans: [{ name: 'General', type: 'Standard' }, { name: 'Rota', type: 'Standard' }, { name: 'Accidents', type: 'Standard', open: true }, { name: 'Store managers', type: 'Private', owner: 'Ana Lima', members: ['Omar Farah'] }],
    dead: [],
  },
  nav: [['Teams', [['chans', 'Manage teams: Shop Floor'], ['tpol', 'Teams policies'], ['tgrp', 'Teams policies: Groups']]], ['Messaging', [['mpol', 'Messaging policies'], ['mgrp', 'Messaging policies: Groups']]], ['Users', [['users', 'Manage users']]]],
  start: 'chans',
  pages: {
    chans: { title: 'Shop Floor: Channels', text: 'Owners: Ana Lima, Omar Farah. Members: Ben Okafor, Carla Reyes.', acts: [{ l: 'Add', blade: 'chan' }], list: { from: 'chans', name: 'name', cols: [['Channel', 'name'], ['Type', 'type'], ['Owner', r => r.owner || 'Team owners'], ['Members', r => (r.type === 'Standard' ? 'Everybody in the team' : r.members)]] },
      row: { acts: [{ l: 'Edit members', blade: 'crew', when: r => r.type !== 'Standard' }, { l: 'Edit', blade: 'rename' }, { l: 'Delete', when: r => r.name !== 'General', do: (r, s) => { s.chans.splice(s.chans.indexOf(r), 1); s.dead.push(r); return `${r.name} is deleted. For 30 days, it can be restored, and its name stays taken.`; } }] } },
    tpol: { title: 'Teams policies', acts: [{ l: 'Add', blade: 'tadd' }], list: { from: 'tpol', name: 'name', cols: [['Name', 'name'], ['Create private channels', 'priv'], ['Create shared channels', 'shared'], ['Discover private teams', 'find']] }, row: { acts: [{ l: 'Edit', blade: 'tedit' }] } },
    tgrp: groupPage('Teams policies: Group policy assignment', 'tgrp', 'tgadd', 'The group Store Network holds only the group All Retail.'),
    mpol: { title: 'Messaging policies', acts: [{ l: 'Add', blade: 'madd' }], list: { from: 'mpol', name: 'name', cols: [['Name', 'name'], ['Owners can delete sent messages', 'own'], ['Delete sent messages', 'del'], ['Edit sent messages', 'edit']] }, row: { acts: [{ l: 'Edit', blade: 'medit' }] } },
    mgrp: groupPage('Messaging policies: Group policy assignment', 'mgrp', 'mgadd', 'The group Store Network holds only the group All Retail.'),
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Groups', 'groups'], ['Teams policy', (r, s) => `${tp(s, r).name}${how(s.tgrp, r.groups, r.t)}`], ['Messaging policy', (r, s) => `${mp(s, r).name}${how(s.mgrp, r.groups, r.m)}`]] }, row: { acts: [{ l: 'Edit settings', blade: 'user' }] } },
  },
  blades: (() => {
    const name = text('name', 'Name'), dupe = k => (v, s) => (by(s[k], v.name) ? 'A policy with this name exists already.' : '');
    const t = [tog('find', 'Discover private teams'), tog('priv', 'Create private channels', { def: true }), tog('shared', 'Create shared channels', { def: true }), tog('invite', 'Invite external users to shared channels', { def: true }), tog('join', 'Join external shared channels', { def: true })];
    const m = [tog('own', 'Owners can delete sent messages'), tog('del', 'Delete sent messages', { def: true }), tog('edit', 'Edit sent messages', { def: true }), tog('urgent', 'Send urgent messages using priority notifications', { def: true })];
    const free = (v, s, row) => (taken(s.chans, row, v.name) ? 'The team has a channel with this name.' : by(s.dead, v.name) ? 'This name belongs to a deleted channel, for 30 days. Choose another one.' : '');
    return {
      chan: { title: 'Add channel', into: 'chans', save: 'Apply', check: free, steps: [{ t: 'Channel', f: [name, pick('type', 'Type', ['Standard', 'Private', 'Shared'], { help: 'You cannot change the type later.' }), pick('owner', 'Channel owner', CREW, { show: v => v.type === 'Private' || v.type === 'Shared' })] }], done: 'The channel is added.', after: (s, v) => { v.members = []; } },
      crew: { title: 'Edit members', save: 'Apply', check: v => (v.members.includes(v.owner) ? 'The owner is a member already.' : ''), steps: [{ t: 'Members', f: [pick('owner', 'Channel owner', CREW), many('members', 'Members', CREW, { opt: true })] }] },
      rename: { title: 'Edit channel', save: 'Apply', text: 'You can change the name, but not the type.', check: free, steps: [{ t: 'Channel', f: [name] }] },
      tadd: { title: 'New Teams policy', into: 'tpol', save: 'Save', check: dupe('tpol'), steps: [{ t: 'Policy', f: [name, ...t] }] }, tedit: { title: 'Edit Teams policy', steps: [{ t: 'Policy', f: t }] },
      madd: { title: 'New messaging policy', into: 'mpol', check: dupe('mpol'), steps: [{ t: 'Policy', f: [name, ...m] }] }, medit: { title: 'Edit messaging policy', steps: [{ t: 'Policy', f: m }] },
      tgadd: groupBlade('tgrp', 'tpol', GROUPS), mgadd: groupBlade('mgrp', 'mpol', GROUPS),
      user: { title: 'Edit settings', save: 'Apply', text: 'Global (Org-wide default) means that the person has no policy of their own.', steps: [{ t: 'Policies', f: [pick('t', 'Teams policy', s => s.tpol.map(p => p.name)), pick('m', 'Messaging policy', s => s.mpol.map(p => p.name))] }] },
    };
  })(),
  tasks: [
    { t: '<b>Nobody who works in the shops</b>, now or next year, can create <b>private channels</b> in any team. Their other rights stay, and office staff keep all of theirs.', obj: '2-2a',
      test: s => [NEW, NEWBOSS, 'Ben Okafor', 'Carla Reyes', 'Ana Lima', 'Omar Farah'].every(u => { const p = tp(s, u); return !p.priv && p.shared && p.invite && p.join; }) && OFFICE.every(u => tp(s, u).priv && tp(s, u).shared),
      why: 'The group brings the policy to new colleagues too. But a direct policy always wins, so the one of Ben had to go.', hint: 'Look at Manage users after you assigned the policy. Which policy does each person in the shops really have, and where does it come from?',
      how: [['go', 'tpol'], ['act', 'Add'], ['set', 'name', 'Shop Staff'], ['set', 'priv', false], ['save'], ['go', 'tgrp'], ['act', 'Add group'], ['set', 'group', 'All Retail'], ['set', 'rank', '1'], ['set', 'policy', 'Shop Staff'], ['save'], ['go', 'users'], ['row', 'Ben Okafor'], ['act', 'Edit settings'], ['set', 't', G], ['save']] },
    { t: 'Sales staff in the shops, now and next year, <b>cannot change or remove</b> a message after sending it. Office staff still can.', obj: '2-2b',
      test: s => [NEW, 'Ben Okafor', 'Carla Reyes'].every(u => !mp(s, u).edit && !mp(s, u).del) && OFFICE.every(u => mp(s, u).edit && mp(s, u).del),
      why: 'Editing and deleting are two settings, and both must be off. The policy for it was there already and only had to be assigned.', hint: 'Look at the policies you have before you make one. Then choose a group that has the people themselves in it.',
      how: [['go', 'mgrp'], ['act', 'Add group'], ['set', 'group', 'All Retail'], ['set', 'rank', '1'], ['set', 'policy', 'Keep Messages'], ['save']] },
    { t: 'The <b>store managers</b> own the team Shop Floor. They can remove <b>rude messages of others</b>, but they cannot change or remove <b>their own</b>. Sales staff do not get this right.', obj: '2-2b',
      test: s => [NEWBOSS, 'Ana Lima', 'Omar Farah'].every(u => { const p = mp(s, u); return p.own && !p.edit && !p.del; }) && [NEW, 'Ben Okafor', 'Carla Reyes', ...OFFICE].every(u => !mp(s, u).own),
      why: 'The policy of the person who acts decides. Managers are in both groups, so their group needs the better rank.', hint: 'Managers need a policy of their own. They are in two groups, and only one policy counts. Which one wins now?',
      how: [['go', 'mpol'], ['act', 'Add'], ['set', 'name', 'Shop Managers'], ['set', 'own', true], ['set', 'del', false], ['set', 'edit', false], ['save'], ['go', 'mgrp'], ['act', 'Add group'], ['set', 'group', 'Retail Managers'], ['set', 'rank', '1'], ['set', 'policy', 'Shop Managers'], ['save']] },
    { t: 'Reports about injured staff can be read only by <b>Ana Lima</b>, <b>Omar Farah</b>, and <b>Carla Reyes</b>, who does first aid. They get a new channel in Shop Floor that <b>only people of this team</b> can ever join. The open channel <b>Accidents</b> is gone. Its old posts are saved.', obj: '2-2a',
      test: s => !s.chans.some(c => c.open) && s.chans.some(c => c.name !== 'Store managers' && c.type === 'Private' && same([...new Set([c.owner, ...c.members])], ['Ana Lima', 'Omar Farah', 'Carla Reyes'])),
      why: 'The type of a channel never changes, so it takes a new one. A shared channel would also take people from outside the team.', hint: 'A channel keeps its type for life. Which type is for a part of the team, and only for the team? Then add its people. The old name is taken.',
      how: [['go', 'chans'], ['act', 'Add'], ['set', 'name', 'First aid reports'], ['set', 'type', 'Private'], ['set', 'owner', 'Ana Lima'], ['save'], ['row', 'First aid reports'], ['act', 'Edit members'], ['set', 'members', ['Omar Farah', 'Carla Reyes']], ['save'], ['go', 'chans'], ['row', 'Accidents'], ['act', 'Delete']] },
  ],
  keep: [
    { t: 'Hugo needs the policy Project Builders.', test: s => tp(s, 'Hugo Martin').name === 'Project Builders' && tp(s, 'Hugo Martin').find },
    { t: 'the channel Store managers is only for Ana and Omar.', test: s => { const c = by(s.chans, 'Store managers'); return !!c && same([c.owner, ...c.members], ['Ana Lima', 'Omar Farah']); } },
    { t: 'the channel Rota is still in use.', test: s => !!by(s.chans, 'Rota') },
  ],
};

/* ---------- 5. apps ---------- */
const CORE = ['Activity', 'Chat', 'Teams', 'Calendar', 'Calling', 'Files'], SPEC = 'Specific users or groups', APPGROUPS = ['All Retail', 'Feature Testers', 'Marketing', 'Retail Managers'];
const app = (name, kind, x) => ({ name, kind, pub: kind === 'Custom' ? 'Published' : '-', status: 'Allowed', avail: '', groups: [], ...x });
const KEY = { Microsoft: 'ms', 'Third-party': 'third', Custom: 'custom' };
const who = (a, s) => (a.avail === SPEC ? a.groups.join(', ') : a.avail || `${s.org[KEY[a.kind]] ? 'Everyone' : 'No one'} (org-wide default)`);
const sp = (s, u) => (typeof u === 'string' ? sp(s, by(s.users, u)) : Array.isArray(u) ? effective(s.pols, s.grp, u) : effective(s.pols, s.grp, u.groups, u.p)), BAR = ['Chat', 'Shifts', 'Rota Board'];
const apps = {
  id: 'lab-apps', title: 'Let the right apps in', obj: '2-3a', mins: 15, portal: 'Admin centers',
  brief: 'Until now, everybody at Contoso could use every app. Security wants a review first. The shops want <b>Rota Board</b>, an app for swapping shifts that Ben Okafor wrote. You have the roles Teams Administrator and Cloud Application Administrator.',
  state: {
    apps: [
      app('Adatum Notes', 'Third-party'), app('Fabrikam Boards', 'Third-party'), app('Litware Polls', 'Third-party', { avail: SPEC, groups: ['Marketing'] }), app('Planner', 'Microsoft'), app('Rota Board', 'Custom', { pub: 'Submitted', status: 'Blocked' }),
      app('Shelf Check', 'Custom', { avail: SPEC, groups: ['Feature Testers'] }), app('Shifts', 'Microsoft'), app('Woodgrove Pay', 'Third-party', { status: 'Blocked' }),
    ],
    org: { ms: true, third: true, custom: true, preview: false },
    pols: [{ name: G, upload: true, pin: true, bar: CORE }, { name: 'App Testers', upload: true, pin: true, bar: CORE }, { name: 'FirstlineWorker', upload: false, pin: true, bar: ['Activity', 'Shifts', 'Chat', 'Calling'] }],
    grp: [],
    users: [['Ana Lima', NEWBOSS], ['Ben Okafor', NEW], ['Carla Reyes', NEW], ['Hugo Martin', ['Feature Testers', 'Marketing']], ['Ines Costa', ['Marketing']], ['Liam Chen', []]].map(([name, groups]) => ({ name, groups, p: G })),
    perms: [['Litware Polls', 'User.Read', 'Delegated'], ['Woodgrove Pay', 'Files.Read.All', 'Application'], ['Woodgrove Pay', 'Mail.Read', 'Application'], ['Fabrikam Boards', 'User.Read', 'Delegated']].map(([a, p, type]) => ({ name: `${a}: ${p}`, app: a, type })),
  },
  nav: [['Teams admin center: Teams apps', [['apps', 'Manage apps'], ['org', 'Org-wide app settings'], ['pols', 'Setup policies'], ['grp', 'Setup policies: Groups']]], ['Teams admin center: Users', [['users', 'Manage users']]], ['Microsoft Entra admin center', [['perms', 'Enterprise apps: Permissions']]]],
  start: 'apps',
  pages: {
    apps: { title: 'Manage apps', list: { from: 'apps', name: 'name', cols: [['Name', 'name'], ['Type', 'kind'], ['Publishing status', 'pub'], ['Status', 'status'], ['Available to', who]] },
      row: { acts: [
        { l: 'Edit availability', blade: 'avail' }, { l: 'Publish', when: r => r.pub === 'Submitted', do: r => { r.pub = 'Published'; r.status = 'Allowed'; return `${r.name} is published and allowed. Look at who can use it now.`; } },
        { l: 'Block', when: r => r.status === 'Allowed', do: r => { r.status = 'Blocked'; return `${r.name} is blocked for everybody.`; } }, { l: 'Allow', when: r => r.status === 'Blocked' && r.pub !== 'Submitted', do: r => { r.status = 'Allowed'; return `${r.name} is allowed.`; } }] } },
    org: { title: 'Org-wide app settings', form: 'org' },
    pols: { title: 'Setup policies', acts: [{ l: 'Add', blade: 'pol' }], list: { from: 'pols', name: 'name', cols: [['Name', 'name'], ['Upload custom apps', 'upload'], ['User pinning', 'pin'], ['Pinned apps', 'bar']] }, row: { acts: [{ l: 'Edit', blade: 'polEdit', when: r => r.name !== 'FirstlineWorker' }] } },
    grp: groupPage('Setup policies: Group policy assignment', 'grp', 'grp', 'Rank 1 wins if a person is in several groups.'),
    users: { title: 'Manage users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Groups', 'groups'], ['App setup policy', (r, s) => `${sp(s, r).name}${how(s.grp, r.groups, r.p)}`]] }, row: { acts: [{ l: 'Edit settings', blade: 'user' }] } },
    perms: { title: 'Permissions: Admin consent', text: 'What an admin has approved for the whole organization, for each app.', list: { from: 'perms', name: 'name', cols: [['App and permission', 'name'], ['Type', 'type'], ['Granted by', () => 'An administrator']] }, row: { acts: [{ l: 'Revoke permission', do: (r, s) => { s.perms.splice(s.perms.indexOf(r), 1); return `${r.name} is revoked.`; } }] } },
  },
  blades: (() => {
    const def = k => tog(k, 'Let users install and use available apps by default'), f = [tog('upload', 'Upload custom apps'), tog('pin', 'User pinning', { def: true }), many('bar', 'Pinned apps (app bar)', s => [...CORE, 'Shifts', 'Planner', 'Shelf Check', ...by(s.apps, 'Rota Board').pub === 'Published' ? ['Rota Board'] : []], { def: CORE })];
    return {
      avail: { title: 'Edit availability', save: 'Apply', done: 'The availability is saved. In real life, it can take 24 hours.', steps: [{ t: 'Availability', f: [pick('avail', 'Available to', ['Everyone', SPEC, 'No one']), many('groups', 'Groups', APPGROUPS, { show: v => v.avail === SPEC })] }] },
      org: { title: 'Org-wide app settings', bind: 'org', steps: [{ t: 'Microsoft apps', f: [def('ms')] }, { t: 'Third-party apps', f: [def('third')] }, { t: 'Custom apps', f: [def('custom'), tog('preview', 'Let users interact with custom apps in preview')] }] },
      pol: { title: 'New app setup policy', into: 'pols', check: (v, s) => (by(s.pols, v.name) ? 'A policy with this name exists already.' : ''), steps: [{ t: 'Policy', f: [text('name', 'Name'), ...f] }] }, polEdit: { title: 'Edit app setup policy', steps: [{ t: 'Policy', f }] },
      grp: groupBlade('grp', 'pols', APPGROUPS),
      user: { title: 'Edit settings', save: 'Apply', text: 'Global (Org-wide default) means that the person has no policy of their own.', steps: [{ t: 'Policy', f: [pick('p', 'App setup policy', s => s.pols.map(p => p.name))] }] },
    };
  })(),
  tasks: [
    { t: 'Nobody can use an app of another company that <b>no administrator has decided on</b>, now or later. <b>Marketing</b> has passed the review for <b>Fabrikam Boards</b> and keeps it. Nobody else does.', obj: '2-3a',
      test: s => { const b = by(s.apps, 'Fabrikam Boards'); return !s.org.third && b.avail === SPEC && same(b.groups, ['Marketing']) && b.status === 'Allowed' && !/Everyone/.test(who(by(s.apps, 'Adatum Notes'), s)); },
      why: 'The default covers all apps that nobody edited, new ones too. An app that you saved by hand no longer follows it.', hint: 'Blocking single apps does not stop the one that appears next week. And Fabrikam Boards follows the default until somebody saves a choice for it.',
      how: [['go', 'apps'], ['row', 'Fabrikam Boards'], ['act', 'Edit availability'], ['set', 'avail', SPEC], ['set', 'groups', ['Marketing']], ['save'], ['go', 'org'], ['set', 'third', false], ['save']] },
    { t: 'You checked <b>Rota Board</b>, and it is fine. Everybody in <b>All Retail</b> can use it. <b>Nobody else</b> can.', obj: '2-3b',
      test: s => { const r = by(s.apps, 'Rota Board'); return r.pub === 'Published' && r.status === 'Allowed' && r.avail === SPEC && same(r.groups, ['All Retail']); },
      why: 'A submitted app stays blocked until you publish it. After that, the default for custom apps gives it to everyone, so you save a group.', hint: 'Read the publishing status, then the column Available to. Both must be right, also after the app is published.',
      how: [['go', 'apps'], ['row', 'Rota Board'], ['act', 'Edit availability'], ['set', 'avail', SPEC], ['set', 'groups', ['All Retail']], ['save'], ['act', 'Publish']] },
    { t: 'Everybody in the shops, also new colleagues, finds <b>Chat, Shifts, and Rota Board</b> in the app bar without searching. For office staff, the bar stays as it is.', obj: '2-3a',
      test: s => [NEW, NEWBOSS, 'Carla Reyes', 'Ana Lima'].every(u => BAR.every(a => sp(s, u).bar.includes(a))) && ['Hugo Martin', 'Ines Costa', 'Liam Chen'].every(u => same(sp(s, u).bar, CORE)),
      why: 'Only a setup policy pins apps. The group brings it to new colleagues too, and two or more pins make it work on phones.', hint: 'Which kind of policy arranges the app bar? The ready-made one for the frontline cannot be edited. Then give yours to the right people.',
      how: [['go', 'pols'], ['act', 'Add'], ['set', 'name', 'Shop Staff'], ['set', 'upload', false], ['set', 'bar', BAR], ['save'], ['go', 'grp'], ['act', 'Add group'], ['set', 'group', 'All Retail'], ['set', 'rank', '1'], ['set', 'policy', 'Shop Staff'], ['save']] },
    { t: '<b>Ben Okafor</b> can upload the next version of Rota Board to test it. <b>Nobody else</b> can upload apps. Ben still has the same three apps in the app bar.', obj: '2-3b',
      test: s => s.org.preview && sp(s, 'Ben Okafor').upload && BAR.every(a => sp(s, 'Ben Okafor').bar.includes(a)) && [NEW, NEWBOSS, [], ...APPGROUPS.map(g => [g]), ...s.users.map(u => u.name).filter(n => n !== 'Ben Okafor')].every(u => !sp(s, u).upload),
      why: 'The org-wide switch and the setup policy must both say yes. Ben has only one policy at a time, so it needs the upload right and the pins.', hint: 'Uploading has a switch for the organization and one in each setup policy. Check what Global allows once the first one is on. Then look at the pins in the policy that Ben gets.',
      how: [['go', 'org'], ['set', 'preview', true], ['save'], ['go', 'pols'], ['row', G], ['act', 'Edit'], ['set', 'upload', false], ['save'], ['go', 'pols'], ['row', 'App Testers'], ['act', 'Edit'], ['set', 'bar', BAR], ['save'], ['go', 'users'], ['row', 'Ben Okafor'], ['act', 'Edit settings'], ['set', 'p', 'App Testers'], ['save']] },
    { t: '<b>Woodgrove Pay</b> was blocked last year and will not come back. It <b>can no longer read</b> any data of Contoso.', obj: '2-3a',
      test: s => !s.perms.some(p => p.app === 'Woodgrove Pay') && by(s.apps, 'Woodgrove Pay').status === 'Blocked',
      why: 'Blocking stops people from using the app. The consent to read mail and files stays until you revoke it.', hint: 'Blocked in Teams is only half of it. Where do you see what an admin once approved for the app? Look for every entry of this app.',
      how: [['go', 'perms'], ['row', 'Woodgrove Pay: Files.Read.All'], ['act', 'Revoke permission'], ['row', 'Woodgrove Pay: Mail.Read'], ['act', 'Revoke permission']] },
  ],
  keep: [
    { t: 'the apps from Microsoft must stay available.', test: s => s.org.ms && ['Planner', 'Shifts'].every(n => by(s.apps, n).status === 'Allowed' && who(by(s.apps, n), s).startsWith('Everyone')) },
    { t: 'Marketing uses Litware Polls, and the testers use Shelf Check.', test: s => [['Litware Polls', 'Marketing'], ['Shelf Check', 'Feature Testers']].every(([n, g]) => { const a = by(s.apps, n); return a.status === 'Allowed' && a.avail === SPEC && same(a.groups, [g]); }) },
    { t: 'apps in use need their approved data access.', test: s => ['Litware Polls', 'Fabrikam Boards'].every(n => s.perms.some(p => p.app === n)) },
  ],
};

export default [room, template, cleanup, channels, apps];
