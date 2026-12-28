// Admin labs of MS-700, domain 3: meetings, events and Teams Phone. The format is described in js/labs.js.
const GLOBAL = 'Global (Org-wide default)', isGlobal = p => p.name === GLOBAL;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const same = (a, b) => String(a ?? '').trim().replace(/\s+/g, ' ').toLowerCase() === b.toLowerCase();
const only = (list, ...want) => list.length === want.length && want.every(x => list.includes(x));
const SET = { t: 'Settings' };

// A policy keeps the people who have it directly in `users`. Nobody has two policies of one kind.
const direct = (s, key, who) => s[key].find(p => p.users.includes(who));
const holds = (s, key, who) => direct(s, key, who) || s[key].find(isGlobal);
const people = p => (isGlobal(p) ? 'Everybody without another policy' : p.users);
const taken = key => (v, s, row) => (s[key].some(p => p !== row && same(p.name, v.name)) ? 'A policy with this name exists already.' : '');
const manage = (key, names) => ({ title: 'Manage users', save: 'Apply', text: 'A policy that you assign to a person directly replaces the one the person had directly before.',
  steps: [{ ...SET, f: [{ k: 'users', l: 'Assigned users', type: 'many', o: names, opt: true, help: 'Clear a name to unassign the policy from that person.' }] }],
  after: (s, v, row) => { for (const p of s[key]) if (p !== row) p.users = p.users.filter(u => !v.users.includes(u)); }, done: 'The assignment is saved. In a real company it can take up to 24 hours.' });
const policyPage = (key, title, cols, blade, text) => ({
  title, text, acts: [{ l: 'Add', blade: `${blade}New` }], list: { from: key, name: 'name', cols: [['Name', 'name'], ...cols, ['Assigned to', people]] },
  row: { acts: [{ l: 'Edit', blade: `${blade}Edit` }, { l: 'Manage users', blade: `${blade}Users`, when: p => !isGlobal(p) },
    { l: 'Delete', when: p => !isGlobal(p) && !p.users.length, do: (p, s) => { if (s.byGroup?.some(g => g.policy === p.name)) return 'A policy that a group has cannot be deleted.'; s[key].splice(s[key].indexOf(p), 1); return 'The policy is deleted.'; } }] },
});
const policyBlades = (key, blade, what, names, fields) => ({
  [`${blade}New`]: { title: `Add ${what}`, into: key, check: taken(key), steps: [{ ...SET, f: [{ k: 'name', l: 'Name', type: 'text' }, ...fields] }], after: (s, v) => { v.users = []; }, done: 'The policy is saved. Nobody has it yet.' },
  [`${blade}Edit`]: { title: `Edit ${what}`, steps: [{ ...SET, f: fields }] },
  [`${blade}Users`]: manage(key, names),
});
const licensed = (s, names, lic) => names.filter(n => s.people.find(p => p.name === n).lic.includes(lic));

/* ---------- 1: board meetings ---------- */
const STAFF = ['Mona Haddad', 'Elena Brandt', 'Liam Chen', 'Ines Costa', 'Farid Nasser'], PLAN = ['Mona Haddad', 'Elena Brandt'];
const LOBBY = ['Everyone', 'People in my org, trusted orgs, and guests', 'People in my org and guests', 'People in my org', 'People who were invited', 'Only organizers and co-organizers'];
const ENC = ['Not enabled, but users can enable', 'Not enabled'], PREM = 'Microsoft Teams Premium', OPTS = ['Who can bypass the lobby', 'End-to-end encryption', 'Enable watermark for screenshare', 'Enable watermark for video', 'Meeting chat'];
const board = s => s.templates.find(t => same(t.name, 'Board meeting'));
const fixed = (t, i) => t.lock.includes(OPTS[i]) && !t.hide.includes(OPTS[i]);

/* ---------- 2: events ---------- */
const ORG = 'Everyone in my organization excluding guests', ORGG = 'Everyone in my organization including guests', WHO = ['Everyone', ORG, ORGG];
const ASK = ['Required only', 'Standard and required', 'Custom, standard, and required'], EVP = ['Ines Costa', 'Hugo Martin', 'Elena Brandt', 'Mona Haddad', 'Liam Chen', 'Ana Lima'];
const TEAM = { Marketing: ['Ines Costa', 'Hugo Martin'], 'Head Office': ['Elena Brandt', 'Mona Haddad'], 'Support Desk': ['Liam Chen'], 'Retail Managers': ['Ana Lima'] };
const viaGroup = (s, who) => s.byGroup.filter(g => TEAM[g.name].includes(who)).sort((a, b) => a.rank - b.rank)[0];
const event = (s, who) => direct(s, 'events', who) || s.events.find(p => p.name === viaGroup(s, who)?.policy) || s.events.find(isGlobal);
const how = (s, who) => (direct(s, 'events', who) ? 'Direct' : viaGroup(s, who) ? `Group: ${viaGroup(s, who).name}` : 'Org-wide default');
const course = p => p.small && p.who === 'Everyone' && p.ask === ASK[1] && p.whoL !== 'Everyone';
const PACKS = ['5,000', '10,000', '20,000'];

/* ---------- 3: phones for an office ---------- */
const CREW = ['Ana Lima', 'Grace Lindholm', 'Theo Marsh'], VOICE = [...CREW, 'Kira Patel'], STD = 'Microsoft Teams Phone Standard', PLANS = ['Domestic Calling Plan', 'International Calling Plan'];
const user = (s, n) => s.people.find(p => p.name === n), hasPhone = p => p.lic.includes('Microsoft 365 E5') || p.lic.includes(STD), inOregon = (s, name) => !!s.places.find(p => p.name === name)?.addr.includes('OR 97205');
const expand = (p, no) => { for (const [a, b] of [[p.a1, p.b1], [p.a2, p.b2]]) { if (!a) continue; const m = no.match(new RegExp(a)); if (m) return b.replace(/\$(\d)/g, (_, i) => m[i] ?? ''); } return no; };
const RULES = [{ k: 'a1', l: 'Rule 1: number pattern', type: 'text', ph: '^(\\d{5})$', help: 'A regular expression. ^ is the start of the number, $ is its end, and \\d is a digit.' }, { k: 'b1', l: 'Rule 1: translation', type: 'text', ph: '+1425555$1', help: '$1 is what the first pair of brackets has found.' },
  { k: 'a2', l: 'Rule 2: number pattern', type: 'text', opt: true }, { k: 'b2', l: 'Rule 2: translation', type: 'text', opt: true }];
const checkRules = v => { if (!v.a2.trim() !== !v.b2.trim()) return 'Rule 2 needs a pattern and a translation, or neither.'; for (const a of [v.a1, v.a2]) try { new RegExp(a.trim()); } catch { return `This pattern is not a valid regular expression: ${a}`; } return ''; };

/* ---------- 4: the help line ---------- */
const RAL = 'Microsoft Teams Phone Resource Account', LINE = ['+1 206 555 0100', '+1 206 555 0130', '+1 206 555 0142', '+1 206 555 0160', '+1 206 555 0170'];
const SHARED = 'Redirect call: Voicemail (shared)', EXITS = ['Disconnect', 'Redirect call: Person in the organization', 'Redirect call: External phone number', 'Redirect call: Voicemail (personal)', SHARED], GROUPS = ['Customer Care', 'Finance', 'Support Desk'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], ROUTE = ['Disconnect', 'Redirect call: Person in the organization', 'Redirect call: Voice app', 'Redirect call: Voicemail'];
const goodAccount = (s, name) => { const r = s.accounts.find(a => a.name === name); return !!r && r.type === 'Auto attendant' && only(r.lic, RAL) && r.number === '+1 206 555 0160'; };
const careQueue = s => s.queues.find(q => same(q.name, 'Care Team')), careMenu = s => s.menus.find(m => same(m.name, 'Care Line'));
const DATES = ['December 24, 2026', 'December 25, 2026', 'December 26, 2026', 'December 31, 2026', 'January 1, 2027', 'January 2, 2027'], TIMES = ['12:00 AM', '8:00 AM', '9:00 AM', '12:00 PM', '5:00 PM', '6:00 PM', '11:30 PM'];
const when = (d, t) => new Date(`${d} ${t}`).getTime();
const QUEUE = [
  { t: 'General info', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'ra', l: 'Add an existing resource account', type: 'pick', opt: true, o: s => s.accounts.filter(a => a.type === 'Call queue').map(a => a.name), help: 'Not needed for a queue that gets its calls from an auto attendant.' }] },
  { t: 'Call answering', f: [{ k: 'groups', l: 'Groups', type: 'many', o: GROUPS }, { k: 'conf', l: 'Conference mode', type: 'toggle', def: true }] },
  { t: 'Agent selection', f: [{ k: 'method', l: 'Routing method', type: 'pick', o: ['Attendant routing', 'Serial routing', 'Round robin', 'Longest idle'], def: 'Attendant routing' }, { k: 'opt', l: 'Call agents can opt out of taking calls', type: 'toggle', def: true }] },
  { t: 'Exception handling', f: [
    { k: 'max', l: 'Maximum calls in the queue', type: 'text', def: '50' }, { k: 'wait', l: 'Maximum wait time', type: 'pick', o: ['2 minutes', '5 minutes', '20 minutes', '45 minutes'], def: '20 minutes' },
    { k: 'late', l: 'When call times out', type: 'pick', o: EXITS, def: 'Disconnect' }, { k: 'lateTo', l: 'Group for calls that time out', type: 'pick', o: GROUPS, show: v => v.late === SHARED }, { k: 'lateSay', l: 'Greeting message for calls that time out', type: 'text', show: v => v.late === SHARED },
    { k: 'none', l: 'When no agents are available', type: 'pick', o: ['Queue call', ...EXITS], def: 'Queue call', help: 'Applies when nobody is signed in or opted in.' }, { k: 'noneTo', l: 'Group when no agents are available', type: 'pick', o: GROUPS, show: v => v.none === SHARED }, { k: 'noneSay', l: 'Greeting message when no agents are available', type: 'text', show: v => v.none === SHARED }] },
];
const route = (k, l) => { const at = `${k}Way`, is = x => v => v[at] === x; return [{ k: `${k}Say`, l: `${l}: greeting message`, type: 'text', opt: true }, { k: at, l: `${l}: call routing`, type: 'pick', o: ROUTE, def: 'Disconnect' },
  { k: `${k}App`, l: `${l}: voice app`, type: 'pick', o: s => [...s.queues.map(q => q.name), ...s.menus.map(m => m.name)], show: is(ROUTE[2]) }, { k: `${k}Box`, l: `${l}: voicemail of the group`, type: 'pick', o: GROUPS, show: is(ROUTE[3]) }]; };
const MENU = [
  { t: 'General info', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'ra', l: 'Resource account', type: 'pick', opt: true, o: s => s.accounts.filter(a => a.type === 'Auto attendant').map(a => a.name), help: 'Needed if callers reach this auto attendant directly.' }] },
  { t: 'Call handling hours', f: [{ k: 'zone', l: 'Time zone', type: 'pick', o: ['(UTC-08:00) Pacific Time (US & Canada)', '(UTC-07:00) Mountain Time (US & Canada)', '(UTC) Coordinated Universal Time'], def: '(UTC) Coordinated Universal Time' }, { k: 'days', l: 'Days with business hours', type: 'many', o: DAYS, def: DAYS }, { k: 'open', l: 'Start at', type: 'pick', o: TIMES, def: '9:00 AM' }, { k: 'close', l: 'End at', type: 'pick', o: TIMES, def: '5:00 PM' }] },
  { t: 'Business-hours call flow', f: route('day', 'Business hours') }, { t: 'After-hours call flow', f: route('night', 'After hours') },
  { t: 'Holidays call flow', f: [{ k: 'hol', l: 'Holiday', type: 'pick', opt: true, o: s => s.holidays.map(h => h.name) }, ...route('hol', 'Holiday').map(f => ({ ...f, show: v => !!v.hol && (!f.show || f.show(v)) }))] },
];
const checkMenu = (v, s, row) => (s.menus.some(m => m !== row && same(m.name, v.name)) ? 'An auto attendant with this name exists already.' : v.ra && s.menus.some(m => m !== row && m.ra === v.ra) ? 'This resource account belongs to another auto attendant.' : when(DATES[0], v.open) >= when(DATES[0], v.close) ? 'The end must be after the start.' : '');

export default [
  {
    id: 'lab-board', title: 'Keep the meetings of the board confidential', obj: '3-1a', mins: 15, portal: 'Admin centers',
    brief: 'The board of Contoso will talk about a takeover. Mona Haddad and the board secretary, Elena Brandt, plan these meetings. Close every way out, and leave the meetings of everybody else as they are.',
    state: {
      people: [{ name: 'Mona Haddad', job: 'Chief financial officer', lic: ['Microsoft 365 E5', PREM] }, { name: 'Elena Brandt', job: 'Board secretary', lic: ['Microsoft 365 E3'] }, { name: 'Liam Chen', job: 'Support lead', lic: ['Microsoft 365 E5', PREM] }, { name: 'Ines Costa', job: 'Marketing lead', lic: ['Microsoft 365 E3'] }, { name: 'Farid Nasser', job: 'Accountant', lic: ['Microsoft 365 E3'] }],
      policies: [
        { name: GLOBAL, lobby: LOBBY[2], rec: true, text: true, wmv: true, wms: true, users: [] },
        { name: 'Executive Meetings', lobby: LOBBY[4], rec: false, text: true, wmv: false, wms: false, users: ['Mona Haddad', 'Liam Chen'] },
        { name: 'Manager Meetings', lobby: LOBBY[1], rec: true, text: true, wmv: true, wms: true, users: [] },
      ],
      enc: [{ name: GLOBAL, e2e: ENC[1], users: [] }],
      templates: [{ name: 'Controlled-content meeting', by: 'Microsoft' }, { name: 'Virtual appointment', by: 'Microsoft' }, { name: 'Interview', by: 'Contoso', lobby: LOBBY[5], e2e: false, wms: false, wmv: false, chat: 'On', lock: [OPTS[0]], hide: [] }],
      seen: [{ name: GLOBAL, hidden: [], users: [] }],
      set: { anon: true, apps: true },
    },
    nav: [['Teams admin center', [['users', 'Manage users'], ['enc', 'Enhanced encryption policies']]], ['Teams admin center: Meetings', [['policies', 'Meeting policies'], ['set', 'Meeting settings'], ['templates', 'Meeting templates'], ['seen', 'Meeting template policies']]], ['Microsoft 365 admin center', [['lic', 'Active users']]]],
    start: 'users',
    pages: {
      users: { title: 'Manage users', text: 'Which policy each person has now. Change it on the page of the policy.', list: { from: 'people', name: 'name', cols: [['Name', 'name'], ['Job title', 'job'], ['Meeting policy', (r, s) => holds(s, 'policies', r.name).name], ['Enhanced encryption policy', (r, s) => holds(s, 'enc', r.name).name], ['Meeting template policy', (r, s) => holds(s, 'seen', r.name).name]] } },
      enc: policyPage('enc', 'Enhanced encryption policies', [['End-to-end meeting encryption', 'e2e']], 'enc', 'Can an organizer use end-to-end encryption at all?'),
      policies: policyPage('policies', 'Meeting policies', [['Who can bypass the lobby', 'lobby'], ['Meeting recording', 'rec'], ['Transcription', 'text'], ['Watermark shared content', 'wms']], 'pol', 'Which features do the meetings of an organizer have?'),
      set: { title: 'Meeting settings', form: 'set' },
      templates: { title: 'Meeting templates', acts: [{ l: 'Add', blade: 'tplNew' }], list: { from: 'templates', name: 'name', cols: [['Name', 'name'], ['Made by', 'by']] },
        row: { html: t => (t.lock ? `<p>Lobby: <b>${esc(t.lobby)}</b>. End-to-end encryption: <b>${t.e2e ? 'On' : 'Off'}</b>. Watermark for screenshare: <b>${t.wms ? 'On' : 'Off'}</b>. Locked: <b>${esc(t.lock.join(', ') || 'nothing')}</b>.</p>` : '<p>Microsoft made this template. You cannot edit it.</p>'), acts: [{ l: 'Edit', blade: 'tplEdit', when: t => !!t.lock }, { l: 'Delete', when: t => !!t.lock, do: (t, s) => { s.templates.splice(s.templates.indexOf(t), 1); for (const p of s.seen) p.hidden = p.hidden.filter(x => x !== t.name); return 'The template is deleted.'; } }] } },
      seen: policyPage('seen', 'Meeting template policies', [['Hidden templates', 'hidden']], 'seen', 'Which templates does a person find when planning a meeting?'),
      lic: { title: 'Active users', text: 'Contoso owns 3 licenses of Microsoft Teams Premium.', list: { from: 'people', name: 'name', cols: [['Display name', 'name'], ['Job title', 'job'], ['Licenses', 'lic']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }] } },
    },
    blades: {
      ...policyBlades('enc', 'enc', 'enhanced encryption policy', STAFF, [{ k: 'e2e', l: 'End-to-end meeting encryption', type: 'pick', o: ENC, def: ENC[1] }]),
      ...policyBlades('policies', 'pol', 'meeting policy', STAFF, [{ k: 'lobby', l: 'Who can bypass the lobby', type: 'pick', o: LOBBY, def: LOBBY[2] }, { k: 'rec', l: 'Meeting recording', type: 'toggle', def: true }, { k: 'text', l: 'Transcription', type: 'toggle', def: true }, { k: 'wmv', l: 'Watermark videos', type: 'toggle', def: true }, { k: 'wms', l: 'Watermark shared content', type: 'toggle', def: true }]),
      ...policyBlades('seen', 'seen', 'meeting template policy', STAFF, [{ k: 'hidden', l: 'Hidden templates', type: 'many', opt: true, o: s => s.templates.map(t => t.name), help: 'All other templates are viewable.' }]),
      ...(() => {
        const f = [{ k: 'lobby', l: OPTS[0], type: 'pick', o: LOBBY, def: LOBBY[2] }, { k: 'e2e', l: OPTS[1], type: 'toggle' }, { k: 'wms', l: OPTS[2], type: 'toggle' }, { k: 'wmv', l: OPTS[3], type: 'toggle' }, { k: 'chat', l: OPTS[4], type: 'pick', o: ['On', 'In-meeting only', 'Off'], def: 'On' },
          { k: 'lock', l: 'Lock', type: 'many', opt: true, o: OPTS, help: 'The organizer sees these options, and cannot change them.' }, { k: 'hide', l: 'Hide', type: 'many', opt: true, o: OPTS, help: 'The organizer does not see these options.' }];
        return { tplNew: { title: 'Add a meeting template', into: 'templates', check: (v, s) => (s.templates.some(t => same(t.name, v.name)) ? 'A template with this name exists already.' : ''), steps: [{ ...SET, f: [{ k: 'name', l: 'Name', type: 'text' }, ...f] }], after: (s, v) => { v.by = 'Contoso'; }, done: 'The template is saved. In a real company it can take up to 24 hours to show.' }, tplEdit: { title: 'Edit the meeting template', steps: [{ ...SET, f }] } };
      })(),
      set: { title: 'Meeting settings', text: 'These settings count for the whole company.', bind: 'set', steps: [{ t: 'Participants', f: [{ k: 'anon', l: 'Anonymous users can join a meeting', type: 'toggle' }, { k: 'apps', l: 'Anonymous users can interact with apps in meetings', type: 'toggle' }] }] },
      lic: { title: 'Licenses and apps', save: 'Save changes', check: (v, s, row) => (v.lic.includes(PREM) && licensed(s, STAFF.filter(n => n !== row.name), PREM).length >= 3 ? 'All 3 licenses of Microsoft Teams Premium are in use.' : ''), steps: [{ t: 'Licenses', f: [{ k: 'lic', l: 'Licenses', type: 'many', o: ['Microsoft 365 E3', 'Microsoft 365 E5', PREM] }] }] },
    },
    tasks: [
      { t: 'Make sure that no meeting planned by <b>Mona</b> or <b>Elena</b> can be <b>recorded</b> or <b>transcribed</b>. Nothing changes for anybody else.', obj: '3-1a', test: s => PLAN.every(n => { const p = holds(s, 'policies', n); return !p.rec && !p.text; }),
        why: 'Off in the policy of the organizer is final, and nobody in the meeting can turn it on.', hint: 'On Manage users, see which meeting policy each of the two has now, and who else has the same one. Two settings must be off, and the policy must be assigned to both.',
        how: [['go', 'policies'], ['act', 'Add'], ['set', 'name', 'Board Organizers'], ['set', 'lobby', LOBBY[5]], ['set', 'rec', false], ['set', 'text', false], ['set', 'wmv', true], ['set', 'wms', true], ['save'], ['row', 'Board Organizers'], ['act', 'Manage users'], ['set', 'users', PLAN], ['save']] },
      { t: 'Create the template <b>Board meeting</b>: everybody except the organizers <b>waits in the lobby</b>, the meeting is <b>encrypted end to end</b>, and <b>shared screens carry a watermark</b>. The planners see these three options, and cannot change them.', obj: '3-1a',
        test: s => { const t = board(s); return !!t && t.lobby === LOBBY[5] && t.e2e && t.wms && [0, 1, 2].every(i => fixed(t, i)); },
        why: 'For the lobby, a meeting policy only suggests a value. A locked template holds it for the one kind of meeting that needs it.', hint: 'Check the values first. Then compare Lock with Hide: which one lets the planners see the rule? All three options need it.',
        how: [['go', 'templates'], ['act', 'Add'], ['set', 'name', 'Board meeting'], ['set', 'lobby', LOBBY[5]], ['set', 'e2e', true], ['set', 'wms', true], ['set', 'lock', OPTS.slice(0, 3)], ['save']] },
      { t: 'A template cannot turn on what a policy has off. Make sure that <b>encryption</b> and the <b>watermark on shared content</b> really work for both planners. Encryption stays unavailable for all others.', obj: '3-1a',
        test: s => PLAN.every(n => holds(s, 'policies', n).wms && holds(s, 'enc', n).e2e === ENC[0]) && STAFF.filter(n => !PLAN.includes(n)).every(n => holds(s, 'enc', n).e2e === ENC[1]) && s.enc.find(isGlobal).e2e === ENC[1],
        why: 'A policy beats a template. The policies make the two features available, and the template then uses them.', hint: 'The two features belong to two different policies. Encryption has a page of its own. Look at the policies that the planners have, not at Global alone.',
        how: [['go', 'policies'], ['row', 'Board Organizers'], ['act', 'Edit'], ['set', 'wms', true], ['save'], ['go', 'enc'], ['act', 'Add'], ['set', 'name', 'Board Encryption'], ['set', 'e2e', ENC[0]], ['save'], ['row', 'Board Encryption'], ['act', 'Manage users'], ['set', 'users', PLAN], ['save']] },
      { t: 'Give the licenses that the protected meetings need, and <b>not one more</b>.', obj: '3-1a', test: s => only(licensed(s, STAFF, PREM), 'Mona Haddad', 'Elena Brandt', 'Liam Chen') && s.people.every(p => p.lic.some(l => l.startsWith('Microsoft 365'))),
        why: 'Templates, watermarks and encryption need Teams Premium for the organizer only. The other people in the meeting need no extra license.', hint: 'Whose license counts for a protected meeting: the organizer, or everybody who joins? Leave the licenses that people have now.', how: [['go', 'lic'], ['row', 'Elena Brandt'], ['act', 'Licenses and apps'], ['set', 'lic', ['Microsoft 365 E3', PREM]], ['save']] },
      { t: 'Only Mona and Elena <b>find the template Board meeting</b> when they plan a meeting. The other templates stay visible for everybody.', obj: '3-1a',
        test: s => { const t = board(s); return !!t && s.people.every(p => holds(s, 'seen', p.name).hidden.includes(t.name) !== PLAN.includes(p.name)) && s.seen.find(isGlobal).hidden.includes(t.name) && s.people.every(p => only(holds(s, 'seen', p.name).hidden.filter(x => x !== t.name))); },
        why: 'A new template shows for everybody. So Global has to hide it, and a policy of their own shows it to the two planners.', hint: 'Everybody starts with the Global template policy, and it hides nothing. Think of two policies: one for the company, and one for the two planners.',
        how: [['go', 'seen'], ['row', GLOBAL], ['act', 'Edit'], ['set', 'hidden', ['Board meeting']], ['save'], ['go', 'seen'], ['act', 'Add'], ['set', 'name', 'Board Planners'], ['set', 'hidden', []], ['save'], ['row', 'Board Planners'], ['act', 'Manage users'], ['set', 'users', PLAN], ['save']] },
    ],
    keep: [
      { t: 'the meetings of Liam, Ines and Farid must work as before.', test: s => { const p = holds(s, 'policies', 'Liam Chen'); return !p.rec && p.text && !p.wms && ['Ines Costa', 'Farid Nasser'].every(n => { const q = holds(s, 'policies', n); return q.rec && q.text && q.wms; }) && s.policies.find(isGlobal).rec && s.policies.find(isGlobal).text; } },
      { t: 'suppliers without an account must still be able to join other meetings.', test: s => s.set.anon }, { t: 'the template Interview must keep its locked lobby.', test: s => { const t = s.templates.find(x => x.name === 'Interview'); return !!t && t.lobby === LOBBY[5] && t.lock.includes(OPTS[0]); } },
    ],
  },
  {
    id: 'lab-events', title: 'Public courses, and a talk for 6,000 people', obj: '3-1b', mins: 14, portal: 'Admin centers',
    brief: 'Anybody at Contoso can invite the whole internet to an event today. The managing director wants this for Marketing only. And her assistant Elena Brandt plans a talk for 6,000 employees. Liam in Support has a large event next week, which must still take place.',
    state: {
      people: [['Ines Costa', 'Marketing', 'E3'], ['Hugo Martin', 'Marketing', 'E3'], ['Elena Brandt', 'Head Office', 'F3'], ['Mona Haddad', 'Head Office', 'E5'], ['Liam Chen', 'Support', 'E5'], ['Ana Lima', 'Retail', 'E3']].map(([name, dept, l]) => ({ name, dept, lic: [`Microsoft 365 ${l}`] })),
      events: [
        { name: GLOBAL, small: true, who: 'Everyone', large: true, whoL: 'Everyone', ask: ASK[2], chat: 'Optimized', ecdn: true, users: [] },
        { name: 'Large Events Only', small: false, who: ORG, large: true, whoL: ORGG, ask: ASK[0], chat: 'Optimized', ecdn: true, users: ['Hugo Martin'] },
        { name: 'Head Office Events', small: true, who: ORG, large: true, whoL: ORGG, ask: ASK[0], chat: 'None', ecdn: false, users: [] },
      ],
      byGroup: [{ name: 'Head Office', policy: 'Head Office Events', rank: 1 }],
      packs: [{ name: 'Liam Chen', pack: '20,000' }],
      meet: [{ name: GLOBAL, chat: 'On for everyone', rate: '50000', users: [] }],
    },
    nav: [['Teams admin center: Users', [['users', 'Manage users']]], ['Teams admin center: Meetings', [['meet', 'Meeting policies'], ['events', 'Events policies'], ['byGroup', 'Events policies: group policy assignment']]], ['Teams admin center: Add-on Licenses', [['packs', 'Teams Events']]], ['Microsoft 365 admin center', [['lic', 'Active users']]]],
    start: 'users',
    pages: {
      users: { title: 'Manage users', text: 'The events policy that counts for each person, and where it comes from.', list: { from: 'people', name: 'name', cols: [['Name', 'name'], ['Department', 'dept'], ['Events policy', (r, s) => event(s, r.name).name], ['Assigned by', (r, s) => how(s, r.name)]] } },
      meet: { title: 'Meeting policies', list: { from: 'meet', name: 'name', cols: [['Name', 'name'], ['Meeting chat', 'chat'], ['Media bit rate (Kbps)', 'rate']] }, row: { acts: [{ l: 'Edit', blade: 'meet' }] } },
      events: { ...policyPage('events', 'Events policies', [['Events up to 1k attendees', 'small'], ['Who can attend them', 'who'], ['Large audience', 'large'], ['Who can attend large events', 'whoL']], 'ev'),
        row: { ...policyPage('events', '', [], 'ev').row, html: p => `<p>Registration form questions: <b>${esc(p.ask)}</b>. Chat in large events: <b>${esc(p.chat)}</b>. Microsoft eCDN: <b>${p.ecdn ? 'On' : 'Off'}</b>.</p>` } },
      byGroup: { title: 'Group policy assignment', text: 'The second tab of the page Events policies. If a person is in two of these groups, the lower rank number wins.', acts: [{ l: 'Add', blade: 'group' }], list: { from: 'byGroup', name: 'name', cols: [['Group', 'name'], ['Rank', 'rank'], ['Policy', 'policy']], empty: 'No group has an events policy.' }, row: { acts: [{ l: 'Remove', do: (g, s) => { s.byGroup.splice(s.byGroup.indexOf(g), 1); return 'The group no longer has an events policy.'; } }] } },
      packs: { title: 'Teams Events', text: 'You are signed in as a Global Administrator. Assigned attendee packs:', acts: [{ l: 'Assign to new users', blade: 'pack' }], html: s => `<div class="scroll"><table class="t"><thead><tr><th>Pack size</th><th>Total licenses</th><th>Available</th></tr></thead><tbody>${PACKS.map(p => `<tr><td>${p}</td><td>1</td><td>${s.packs.some(x => x.pack === p) ? 0 : 1}</td></tr>`).join('')}</tbody></table></div>`,
        list: { from: 'packs', name: 'name', cols: [['Display name', 'name'], ['Assigned pack', 'pack']], empty: 'Nobody has a pack.' }, row: { acts: [{ l: 'Remove', do: (p, s) => { s.packs.splice(s.packs.indexOf(p), 1); return 'The pack is available again. Events that this person has planned may no longer fit.'; } }] } },
      lic: { title: 'Active users', list: { from: 'people', name: 'name', cols: [['Display name', 'name'], ['Department', 'dept'], ['Licenses', 'lic']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }] } },
    },
    blades: {
      ...policyBlades('events', 'ev', 'events policy', EVP, [
        { k: 'small', l: 'Events up to 1k attendees', type: 'toggle', def: true }, { k: 'who', l: 'Who can attend events up to 1k attendees', type: 'pick', o: WHO, def: 'Everyone' }, { k: 'large', l: 'Events optimized for a large audience', type: 'toggle', def: true }, { k: 'whoL', l: 'Who can attend events optimized for a large audience', type: 'pick', o: WHO, def: 'Everyone' },
        { k: 'ask', l: 'Events registration form questions', type: 'pick', o: ASK, def: ASK[2] }, { k: 'chat', l: 'Events optimized for a large audience chat experience', type: 'pick', o: ['Optimized', 'None'], def: 'Optimized' }, { k: 'ecdn', l: 'Use Microsoft eCDN', type: 'toggle', def: true }]),
      meet: { title: 'Edit meeting policy', steps: [{ ...SET, f: [{ k: 'chat', l: 'Meeting chat', type: 'pick', o: ['On for everyone', 'On for everyone but anonymous users', 'Off for everyone'] }, { k: 'rate', l: 'Media bit rate (Kbps)', type: 'text' }] }] },
      group: { title: 'Assign a policy to a group', save: 'Apply', into: 'byGroup', check: (v, s) => (s.byGroup.some(g => g.name === v.name) ? 'This group has an events policy already. Remove it first.' : ''), steps: [{ t: 'Group', f: [{ k: 'name', l: 'Group', type: 'pick', o: Object.keys(TEAM) }, { k: 'rank', l: 'Rank', type: 'pick', o: ['1', '2', '3'] }, { k: 'policy', l: 'Policy', type: 'pick', o: s => s.events.filter(p => !isGlobal(p)).map(p => p.name) }] }],
        after: (s, v) => { v.rank = Math.min(+v.rank, s.byGroup.length); for (const g of s.byGroup) if (g !== v && g.rank >= v.rank) g.rank++; }, done: 'The group has the policy. Check on Manage users which policy counts for its members.' },
      pack: { title: 'Assign add-on licenses', save: 'Apply', into: 'packs', steps: [{ t: 'Pack', f: [{ k: 'name', l: 'User', type: 'pick', o: EVP }, { k: 'pack', l: 'Attendee pack', type: 'pick', o: PACKS }] }],
        check: (v, s) => (!user(s, v.name).lic.some(l => /E3|E5/.test(l)) ? `${v.name} has no license with the advanced event features. Assign it first.` : s.packs.some(p => p.name === v.name) ? 'One organizer can have one pack. Remove the old one first.' : s.packs.some(p => p.pack === v.pack) ? 'No pack of this size is available.' : ''), done: 'The pack is assigned. The organizer has to raise the capacity of events that are planned already.' },
      lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [{ k: 'lic', l: 'Licenses', type: 'many', o: ['Microsoft 365 F3', 'Microsoft 365 E3', 'Microsoft 365 E5', PREM] }] }] },
    },
    tasks: [
      { t: 'By default, nobody can invite the <b>public</b> any more. Small events are for <b>employees only</b>, and events for a large audience are for <b>employees and guests</b>.', obj: '3-1b', test: s => { const g = s.events.find(isGlobal); return g.who === ORG && g.whoL === ORGG; },
        why: 'Global counts for everybody without another policy. Who may attend is set separately for the two kinds of events.', hint: 'Which policy counts for people whom nobody gave a policy? It has two settings about who can attend. Do not switch any kind of event off.', how: [['go', 'events'], ['row', GLOBAL], ['act', 'Edit'], ['set', 'who', ORG], ['set', 'whoL', ORGG], ['save']] },
      { t: 'Everybody in <b>Marketing</b>, now and in the future, can plan <b>small events for the public</b>. The form may ask for company and job title, but for nothing that Marketing makes up. Their large events stay closed to the public.', obj: '3-1b',
        test: s => { const g = s.byGroup.find(x => x.name === 'Marketing'), p = g && s.events.find(x => x.name === g.policy); return !!p && course(p) && TEAM.Marketing.every(n => course(event(s, n))); },
        why: 'A group covers people who join later. But a direct assignment beats a group, so Hugo kept his old policy until you took it away.', hint: 'You need an exception to Global, given to the group. Then open Manage users: does the new policy count for both Ines and Hugo? If not, look at the column Assigned by. Read the three kinds of questions closely too.',
        how: [['go', 'events'], ['act', 'Add'], ['set', 'name', 'Public Courses'], ['set', 'small', true], ['set', 'who', 'Everyone'], ['set', 'whoL', ORGG], ['set', 'ask', ASK[1]], ['save'], ['go', 'byGroup'], ['act', 'Add'], ['set', 'name', 'Marketing'], ['set', 'rank', '2'], ['set', 'policy', 'Public Courses'], ['save'], ['go', 'events'], ['row', 'Large Events Only'], ['act', 'Manage users'], ['set', 'users', []], ['save']] },
      { t: 'Elena\'s last large event had <b>no chat</b> for attendees, and the <b>internet line</b> of the head office was full. Repair both for her events.', obj: '3-1b', test: s => { const p = event(s, 'Elena Brandt'); return p.large && p.chat === 'Optimized' && p.ecdn && p.whoL !== 'Everyone'; },
        why: 'Chat in a large event follows the events policy. With Microsoft eCDN, the devices in a building share one stream, so the line carries far less.', hint: 'Find out which events policy Elena has. A large event is a stream with settings of its own, so the meeting policy does not help.', how: [['go', 'events'], ['row', 'Head Office Events'], ['act', 'Edit'], ['set', 'chat', 'Optimized'], ['set', 'ecdn', true], ['save']] },
      { t: 'All <b>6,000</b> employees should chat and react during Elena\'s talk. Give her what she needs, with the <b>smallest pack</b> that fits.', obj: '3-1b', test: s => user(s, 'Elena Brandt').lic.some(l => /E3|E5/.test(l)) && s.packs.find(p => p.name === 'Elena Brandt')?.pack === '10,000' && !s.people.some(p => p.lic.includes(PREM)),
        why: 'A pack only adds seats. The features come from an Enterprise license such as E3, and only the organizer needs both.', hint: 'Two things are missing: the right base license, and seats above 3,000. Teams Premium adds neither. Start with the license.',
        how: [['go', 'lic'], ['row', 'Elena Brandt'], ['act', 'Licenses and apps'], ['set', 'lic', ['Microsoft 365 E3']], ['save'], ['go', 'packs'], ['act', 'Assign to new users'], ['set', 'name', 'Elena Brandt'], ['set', 'pack', '10,000'], ['save']] },
    ],
    keep: [
      { t: 'both kinds of events must stay possible for Liam and Ana. Events that are planned cannot start when their kind is off.', test: s => ['Liam Chen', 'Ana Lima'].every(n => event(s, n).small && event(s, n).large) }, { t: 'Liam needs his pack for next week.', test: s => s.packs.some(p => p.name === 'Liam Chen' && p.pack === '20,000') },
      { t: 'the meeting policy was right. It is for ordinary meetings and small events.', test: s => s.meet[0].chat === 'On for everyone' && same(s.meet[0].rate, '50000') }, { t: 'Mona must keep an events policy that is closed to the public.', test: s => event(s, 'Mona Haddad').who !== 'Everyone' && event(s, 'Mona Haddad').whoL !== 'Everyone' },
    ],
  },
  {
    id: 'lab-office-phones', title: 'Phones for the new office in Portland', obj: '3-2a', mins: 15, portal: 'Admin centers',
    brief: 'Contoso opens an office in Portland, Oregon. Ana, Grace and Theo should make and receive phone calls there with numbers from Microsoft. Seattle already works, and it must stay as it is.',
    state: {
      people: [{ name: 'Ana Lima', city: 'Portland', loc: 'United States', lic: ['Microsoft 365 E3'] }, { name: 'Grace Lindholm', city: 'Portland, before in Vancouver', loc: 'Canada', lic: ['Microsoft 365 E3'] }, { name: 'Theo Marsh', city: 'Portland', loc: 'United States', lic: ['Microsoft 365 E5'] }, { name: 'Kira Patel', city: 'Seattle', loc: 'United States', lic: ['Microsoft 365 E5', PLANS[0]] }],
      places: [{ name: 'Seattle office', addr: '88 Pine Street, Seattle, WA 98101, United States' }, { name: 'Denver store', addr: '15 Wazee Street, Denver, CO 80202, United States' }],
      numbers: [['+1 206 555 0151', 'User', 'Kira Patel', 'Seattle office'], ['+1 206 555 0142', 'User'], ['+1 503 555 0100', 'Voice app'], ['+1 503 555 0110', 'User'], ['+1 503 555 0111', 'User'], ['+1 503 555 0112', 'User']].map(([name, use, to = '', place = '']) => ({ name, use, to, place })),
      dial: [{ name: GLOBAL, a1: '^9(\\d{10})$', b1: '+1$1', a2: '^(\\d{4})$', b2: '+1206555$1', users: [] }],
      calling: [{ name: GLOBAL, priv: true, rec: true, text: true, inn: true, out: true, users: [] }, { name: 'Front Desk', priv: true, rec: true, text: true, inn: true, out: false, users: ['Kira Patel', 'Theo Marsh'] }],
      meet: [{ name: GLOBAL, rec: true, text: true, users: [] }],
    },
    nav: [['Teams admin center: Users', [['users', 'Manage users']]], ['Teams admin center: Locations', [['places', 'Emergency addresses']]], ['Teams admin center: Meetings', [['meet', 'Meeting policies']]], ['Teams admin center: Voice', [['numbers', 'Phone numbers'], ['dial', 'Dial plans'], ['calling', 'Calling policies']]], ['Microsoft 365 admin center', [['lic', 'Active users']]]],
    start: 'users',
    pages: {
      users: { title: 'Manage users', list: { from: 'people', name: 'name', cols: [['Name', 'name'], ['Office', 'city'], ['Phone number', (r, s) => s.numbers.find(n => n.to === r.name)?.name || 'None'], ['Dial plan', (r, s) => holds(s, 'dial', r.name).name], ['Calling policy', (r, s) => holds(s, 'calling', r.name).name]] } },
      places: { title: 'Emergency addresses', acts: [{ l: 'Add', blade: 'place' }], list: { from: 'places', name: 'name', cols: [['Name', 'name'], ['Address', 'addr']] }, row: { acts: [{ l: 'Delete', do: (p, s) => { if (s.numbers.some(n => n.place === p.name)) return 'A phone number uses this address, so it stays.'; s.places.splice(s.places.indexOf(p), 1); return 'The address is deleted.'; } }] } },
      meet: { title: 'Meeting policies', list: { from: 'meet', name: 'name', cols: [['Name', 'name'], ['Meeting recording', 'rec'], ['Transcription', 'text']] }, row: { acts: [{ l: 'Edit', blade: 'meet' }] } },
      numbers: { title: 'Phone numbers', text: 'All numbers come from Microsoft.', list: { from: 'numbers', name: 'name', cols: [['Phone number', 'name'], ['Number usage', 'use'], ['Assigned to', n => n.to || 'Nobody'], ['Emergency location', n => n.place || 'None']] }, row: { acts: [{ l: 'Edit', blade: 'number' }] } },
      dial: { ...policyPage('dial', 'Dial plans', [['Rule 1', p => `${p.a1} to ${p.b1}`], ['Rule 2', p => (p.a2 ? `${p.a2} to ${p.b2}` : 'None')]], 'dial', 'A dial plan turns what people dial into a full number. The first rule that fits wins.'),
        row: { ...policyPage('dial', '', [], 'dial').row, html: p => `<p><b>Test dial plan.</b> ${['0111', '92065550142'].map(n => `${n} becomes <b>${esc(expand(p, n))}</b>`).join('. ')}.</p>` } },
      calling: policyPage('calling', 'Calling policies', [['Recording', 'rec'], ['Transcription', 'text'], ['Forward inside', 'inn'], ['Forward outside', 'out']], 'call'),
      lic: { title: 'Active users', list: { from: 'people', name: 'name', cols: [['Display name', 'name'], ['Location', 'loc'], ['Licenses', 'lic']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }] } },
    },
    blades: {
      place: { title: 'Add an emergency address', into: 'places', check: (v, s) => (s.places.some(p => same(p.name, v.name)) ? 'An address with this name exists already.' : ''), steps: [{ t: 'Address', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'addr', l: 'Address', type: 'pick', o: ['410 Harbor Street, Portland, ME 04101, United States', '410 Harbor Street, Portland, OR 97205, United States', '88 Pine Street, Seattle, WA 98101, United States'], help: 'Results of the address search. An address from the search counts as validated.' }] }], done: 'The address is saved and validated.' },
      number: { title: 'Edit the phone number', save: 'Apply', steps: [{ t: 'Number', f: [{ k: 'to', l: 'Assigned to', type: 'pick', opt: true, o: VOICE }, { k: 'place', l: 'Emergency location', type: 'pick', opt: true, o: s => s.places.map(p => p.name) }] }],
        check: (v, s, row) => { if (!v.to) return ''; const p = user(s, v.to); return row.use !== 'User' ? 'This number is for voice apps. It cannot be assigned to a person.' : !hasPhone(p) ? `${p.name} has no Teams Phone license.` : !p.lic.some(l => PLANS.includes(l)) ? `${p.name} has no Calling Plan license.` : p.loc !== 'United States' ? `The usage location of ${p.name} does not match the country of the number.` : s.numbers.some(n => n !== row && n.to === v.to) ? `${p.name} has a phone number already.` : !v.place ? 'A number from Microsoft needs an emergency location.' : ''; },
        done: 'The number is saved.' },
      ...policyBlades('dial', 'dial', 'dial plan', VOICE, RULES),
      ...policyBlades('calling', 'call', 'calling policy', VOICE, [{ k: 'priv', l: 'Make private calls', type: 'toggle', def: true }, { k: 'rec', l: 'Cloud recording for calling', type: 'toggle', def: true }, { k: 'text', l: 'Transcription', type: 'toggle', def: true }, { k: 'inn', l: 'Forwarding and simultaneous ring to people in your organization', type: 'toggle', def: true }, { k: 'out', l: 'Forwarding and simultaneous ring to external phone numbers', type: 'toggle', def: true }]),
      meet: { title: 'Edit meeting policy', steps: [{ ...SET, f: [{ k: 'rec', l: 'Meeting recording', type: 'toggle' }, { k: 'text', l: 'Transcription', type: 'toggle' }] }] },
      lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [{ k: 'loc', l: 'Select location', type: 'pick', o: ['Canada', 'United States'] }, { k: 'lic', l: 'Licenses', type: 'many', o: ['Microsoft 365 E3', 'Microsoft 365 E5', STD, ...PLANS, RAL] }] }] },
    },
    tasks: [
      { t: 'Add the office as an <b>emergency address</b>. It is at 410 Harbor Street, and its numbers start with +1 503.', obj: '3-2a', test: s => s.places.some(p => inOregon(s, p.name)),
        why: 'The rescue service drives to this address. The same street and city name exist twice, so the state matters.', hint: 'There is more than one Portland. The brief says which one you need.', how: [['go', 'places'], ['act', 'Add'], ['set', 'name', 'Portland office'], ['set', 'addr', '410 Harbor Street, Portland, OR 97205, United States'], ['save']] },
      { t: 'Give Ana, Grace and Theo the <b>licenses and the location</b> that a US number from Microsoft needs. They call inside the country only. Pay for nothing they do not need.', obj: '3-2a',
        test: s => CREW.every(n => { const p = user(s, n), e5 = p.lic.includes('Microsoft 365 E5'); return p.loc === 'United States' && only(p.lic, ...(n === 'Theo Marsh' ? ['Microsoft 365 E5'] : ['Microsoft 365 E3', STD]), PLANS[0]) && e5 === (n === 'Theo Marsh'); }),
        why: 'E5 contains Teams Phone, and E3 does not. Neither contains phone minutes, so all three need a Calling Plan. The country of the person must match the number.', hint: 'Compare what is in E3 and in E5. Then ask who sells the minutes. One of the three has a location that does not fit.',
        how: [['go', 'lic'], ['row', 'Ana Lima'], ['act', 'Licenses and apps'], ['set', 'lic', ['Microsoft 365 E3', STD, PLANS[0]]], ['save'], ['go', 'lic'], ['row', 'Grace Lindholm'], ['act', 'Licenses and apps'], ['set', 'loc', 'United States'], ['set', 'lic', ['Microsoft 365 E3', STD, PLANS[0]]], ['save'], ['go', 'lic'], ['row', 'Theo Marsh'], ['act', 'Licenses and apps'], ['set', 'lic', ['Microsoft 365 E5', PLANS[0]]], ['save']] },
      { t: 'Each of the three gets a <b>Portland number</b> and the <b>right emergency location</b>.', obj: '3-2a', test: s => CREW.every(n => s.numbers.some(x => x.to === n && x.name.startsWith('+1 503') && inOregon(s, x.place))),
        why: 'Assigning the number also switches on the phone features. Without the location, a number from Microsoft cannot be saved.', hint: 'Look at the usage of each number before you choose. If saving fails, the message names the first thing that is missing.',
        how: [...CREW.flatMap((n, i) => [['go', 'numbers'], ['row', `+1 503 555 011${i}`], ['act', 'Edit'], ['set', 'to', n], ['set', 'place', 'Portland office'], ['save']])] },
      { t: 'In Portland, <b>four digits</b> such as 0111 mean a Portland number. Dialing <b>9 and ten digits</b> must work for the three as it does in Seattle.', obj: '3-2a',
        test: s => CREW.every(n => { const p = holds(s, 'dial', n); return !isGlobal(p) && expand(p, '0111') === '+15035550111' && expand(p, '0142') === '+15035550142' && expand(p, '92065550142') === '+12065550142' && ['15035550111', '+15035550111'].every(x => [x, '+15035550111'].includes(expand(p, x))); }),
        why: 'A person with a dial plan of their own gets nothing from your Global plan. So the rule for 9 had to be repeated.', hint: 'Seattle uses the Global plan, so make another one. Which rules of Global do the three lose with it? Open your plan and read the test. Patterns need a start and an end.',
        how: [['go', 'dial'], ['act', 'Add'], ['set', 'name', 'Portland'], ['set', 'a1', '^9(\\d{10})$'], ['set', 'b1', '+1$1'], ['set', 'a2', '^(\\d{4})$'], ['set', 'b2', '+1503555$1'], ['save'], ['row', 'Portland'], ['act', 'Manage users'], ['set', 'users', CREW], ['save']] },
      { t: 'Customers of the Portland office say card numbers on the phone. These calls can never be <b>recorded or transcribed</b>, or <b>forwarded to numbers outside</b>. Forwarding to colleagues stays possible.', obj: '3-2a',
        test: s => CREW.every(n => { const p = holds(s, 'calling', n); return p.priv && !p.rec && !p.text && p.inn && !p.out; }),
        why: 'For calls with one other person, the calling policy decides about recording. The meeting policy counts only for meetings and group calls.', hint: 'Which policy is about calls, not meetings? Check on Manage users which one each of the three has, and who shares it.',
        how: [['go', 'calling'], ['act', 'Add'], ['set', 'name', 'Portland Calls'], ['set', 'rec', false], ['set', 'text', false], ['set', 'out', false], ['save'], ['row', 'Portland Calls'], ['act', 'Manage users'], ['set', 'users', CREW], ['save']] },
    ],
    keep: [
      { t: 'short numbers in Seattle must work as before.', test: s => { const p = holds(s, 'dial', 'Kira Patel'), g = s.dial.find(isGlobal); return [p, g].every(x => expand(x, '0151') === '+12065550151' && expand(x, '92065550142') === '+12065550142'); } }, { t: 'Kira must keep her number.', test: s => s.numbers[0].to === 'Kira Patel' && s.numbers[0].place === 'Seattle office' },
      { t: 'the calls of Kira and the rest of the company can still be recorded.', test: s => [holds(s, 'calling', 'Kira Patel'), s.calling.find(isGlobal)].every(p => p.rec && p.text && p.priv) }, { t: 'meetings can still be recorded.', test: s => s.meet[0].rec && s.meet[0].text },
    ],
  },
  {
    id: 'lab-help-line', title: 'Open a help line for customers', obj: '3-2b', mins: 15, portal: 'Admin centers',
    brief: 'Customers of the web shop get a phone line of their own. Your job is to take a caller from the number to a person, and to lose nobody at night, on New Year\'s Day, or when all agents are gone.',
    state: {
      accounts: [{ name: 'Contoso Main', user: 'main-ra@contoso.com', type: 'Auto attendant', loc: 'United States', lic: [RAL], kind: 'Calling Plan', number: LINE[0] }],
      numbers: [[LINE[0], 'Voice app'], [LINE[1], 'User'], [LINE[2], 'User', 'Ben Okafor'], [LINE[3], 'Voice app'], [LINE[4], 'Conference']].map(([name, use, to = '']) => ({ name, use, to })),
      queues: [{ name: 'Support', ra: '', groups: ['Support Desk'], conf: true, method: 'Attendant routing', opt: true, max: '50', wait: '20 minutes', late: 'Disconnect', none: 'Queue call' }],
      menus: [{ name: 'Contoso Main', ra: 'Contoso Main', zone: '(UTC-08:00) Pacific Time (US & Canada)', days: DAYS, open: '9:00 AM', close: '5:00 PM', daySay: 'Thank you for calling Contoso.', dayWay: ROUTE[2], dayApp: 'Support', nightSay: 'We are closed.', nightWay: 'Disconnect', hol: 'Christmas Day', holSay: 'Happy holidays.', holWay: 'Disconnect' }],
      holidays: [{ name: 'Christmas Day', d1: 'December 25, 2026', t1: '12:00 AM', d2: 'December 26, 2026', t2: '12:00 AM' }],
      groups: [{ name: 'Customer Care', who: ['Kira Patel', 'Ben Okafor', 'Carla Reyes'], ext: false }, { name: 'Finance', who: ['Mona Haddad', 'Farid Nasser'], ext: false }, { name: 'Support Desk', who: ['Liam Chen', 'Kira Patel', 'Dan Whitlock'], ext: true }],
    },
    nav: [['Teams admin center: Voice', [['numbers', 'Phone numbers'], ['accounts', 'Resource accounts'], ['queues', 'Call queues'], ['menus', 'Auto attendants'], ['holidays', 'Holidays']]], ['Microsoft 365 admin center', [['lic', 'Active users'], ['groups', 'Active teams & groups']]]],
    start: 'numbers',
    pages: {
      numbers: { title: 'Phone numbers', text: 'All numbers come from Microsoft.', list: { from: 'numbers', name: 'name', cols: [['Phone number', 'name'], ['Number usage', 'use'], ['Assigned to', (n, s) => n.to || s.accounts.find(a => a.number === n.name)?.name || 'Nobody']] } },
      accounts: { title: 'Resource accounts', acts: [{ l: 'Add', blade: 'account' }], list: { from: 'accounts', name: 'name', cols: [['Display name', 'name'], ['Username', 'user'], ['Type', 'type'], ['Phone number', a => a.number || 'None'], ['Assigned to', (a, s) => [...s.menus, ...s.queues].find(x => x.ra === a.name)?.name || 'Nothing']] },
        row: { acts: [{ l: 'Assign/unassign', blade: 'assign' }, { l: 'Delete', do: (a, s) => { if ([...s.menus, ...s.queues].some(x => x.ra === a.name)) return 'An auto attendant or a queue uses this account, so it stays.'; s.accounts.splice(s.accounts.indexOf(a), 1); return 'The resource account is deleted.'; } }] } },
      queues: { title: 'Call queues', acts: [{ l: 'Add', blade: 'queueNew' }], list: { from: 'queues', name: 'name', cols: [['Name', 'name'], ['Groups', 'groups'], ['Routing method', 'method'], ['Maximum wait time', 'wait'], ['When call times out', 'late'], ['When no agents are available', 'none']] }, row: { acts: [{ l: 'Edit', blade: 'queueEdit' }] } },
      menus: { title: 'Auto attendants', acts: [{ l: 'Add', blade: 'menuNew' }], list: { from: 'menus', name: 'name', cols: [['Name', 'name'], ['Resource account', m => m.ra || 'None'], ['Business hours', m => `${m.open} to ${m.close}, ${m.days.length} days`], ['Holiday', m => m.hol || 'None']] },
        row: { html: m => `<p>Business hours: <b>${esc(m.dayWay)}</b> ${esc(m.dayApp || m.dayBox || '')}<br>After hours: <b>${esc(m.nightWay)}</b> ${esc(m.nightApp || m.nightBox || '')}</p>`, acts: [{ l: 'Edit', blade: 'menuEdit' }] } },
      holidays: { title: 'Holidays', acts: [{ l: 'Add', blade: 'holiday' }], list: { from: 'holidays', name: 'name', cols: [['Name', 'name'], ['Start time', h => `${h.d1}, ${h.t1}`], ['End time', h => `${h.d2}, ${h.t2}`]] }, row: { acts: [{ l: 'Edit', blade: 'holidayEdit' }] } },
      lic: { title: 'Active users', text: 'The list shows only the accounts of phone menus and queues.', list: { from: 'accounts', name: 'name', cols: [['Display name', 'name'], ['Username', 'user'], ['Licenses', 'lic'], ['Sign-in', () => 'Blocked']] }, row: { acts: [{ l: 'Licenses and apps', blade: 'lic' }] } },
      groups: { title: 'Active teams & groups', list: { from: 'groups', name: 'name', cols: [['Name', 'name'], ['Members', 'who'], ['Mail from outside', g => (g.ext ? 'Allowed' : 'Not allowed')]] }, row: { acts: [{ l: 'Settings', blade: 'group' }] } },
    },
    blades: {
      account: { title: 'Add resource account', into: 'accounts', check: (v, s) => (s.accounts.some(a => same(a.name, v.name) || same(a.user, v.user)) ? 'An account with this name exists already.' : /^[\w.-]+@contoso\.com$/i.test(v.user.trim()) ? '' : 'The username must be an address that ends in @contoso.com.'), steps: [{ t: 'Account', f: [{ k: 'name', l: 'Display name', type: 'text' }, { k: 'user', l: 'Username', type: 'text', ph: 'name@contoso.com' }, { k: 'type', l: 'Resource account type', type: 'pick', o: ['Auto attendant', 'Call queue'] }] }], after: (s, v) => { Object.assign(v, { loc: 'United States', lic: [], number: '', kind: '' }); }, done: 'The account is saved. It has no license and no number yet.' },
      assign: { title: 'Assign/unassign', steps: [{ t: 'Number', f: [{ k: 'kind', l: 'Phone number type', type: 'pick', opt: true, o: ['Calling Plan', 'Operator Connect', 'Direct Routing'] }, { k: 'number', l: 'Assigned phone number', type: 'pick', opt: true, o: LINE }] }],
        check: (v, s, a) => { if (!v.number) return ''; const n = s.numbers.find(x => x.name === v.number); return !a.lic.includes(RAL) ? 'This account has no license for a resource account.' : v.kind !== 'Calling Plan' ? 'Contoso has no number of this type.' : n.use !== 'Voice app' ? `The usage of this number is ${n.use}. A resource account cannot have it.` : s.accounts.some(x => x !== a && x.number === v.number) ? 'Another account has this number.' : ''; }, done: 'The phone number is saved.' },
      lic: { title: 'Licenses and apps', save: 'Save changes', steps: [{ t: 'Licenses', f: [{ k: 'loc', l: 'Select location', type: 'pick', o: ['Canada', 'United States'] }, { k: 'lic', l: 'Licenses', type: 'many', opt: true, o: [RAL, STD, PLANS[0]] }] }] },
      queueNew: { title: 'Add a call queue', save: 'Submit', into: 'queues', check: (v, s) => (s.queues.some(q => same(q.name, v.name)) ? 'A queue with this name exists already.' : ''), steps: QUEUE }, queueEdit: { title: 'Edit the call queue', save: 'Submit', steps: QUEUE.map((x, i) => (i ? x : { ...x, f: x.f.slice(1) })) },
      menuNew: { title: 'Add an auto attendant', save: 'Submit', into: 'menus', check: checkMenu, steps: MENU }, menuEdit: { title: 'Edit the auto attendant', save: 'Submit', check: (v, s, row) => checkMenu({ ...v, name: row.name }, s, row), steps: MENU.map((x, i) => (i ? x : { ...x, f: x.f.slice(1) })) },
      ...(() => { const f = [{ k: 'd1', l: 'Start time: date', type: 'pick', o: DATES }, { k: 't1', l: 'Start time: time', type: 'pick', o: TIMES }, { k: 'd2', l: 'End time: date', type: 'pick', o: DATES }, { k: 't2', l: 'End time: time', type: 'pick', o: TIMES }], late = v => (when(v.d2, v.t2) <= when(v.d1, v.t1) ? 'The end time must be after the start time.' : '');
        return { holiday: { title: 'New holiday', into: 'holidays', check: (v, s) => (s.holidays.some(h => same(h.name, v.name)) ? 'A holiday with this name exists already.' : late(v)), steps: [{ t: 'Holiday', f: [{ k: 'name', l: 'Name', type: 'text' }, ...f] }], done: 'The holiday is saved. An auto attendant still has to use it.' }, holidayEdit: { title: 'Edit the holiday', check: late, steps: [{ t: 'Holiday', f }] } }; })(),
      group: { title: 'Settings', steps: [{ t: 'Settings', f: [{ k: 'ext', l: 'Let people outside the organization email this team', type: 'toggle' }] }] },
    },
    tasks: [
      { t: 'Create the resource account <b>Care Line</b> for an auto attendant, and give it the right <b>license</b> and a free <b>phone number</b>.', obj: '3-2b', test: s => { const a = s.accounts.find(x => same(x.name, 'Care Line')); return !!a && goodAccount(s, a.name) && a.loc === 'United States'; },
        why: 'A menu cannot have a number, so an account stands in for it. The license is free, and it has to be there before the number.', hint: 'Keep the order: account, license, number. The license for a person is the wrong one here. Then look at the usage of the free numbers.',
        how: [['go', 'accounts'], ['act', 'Add'], ['set', 'name', 'Care Line'], ['set', 'user', 'care-ra@contoso.com'], ['set', 'type', 'Auto attendant'], ['save'], ['go', 'lic'], ['row', 'Care Line'], ['act', 'Licenses and apps'], ['set', 'lic', [RAL]], ['save'], ['go', 'accounts'], ['row', 'Care Line'], ['act', 'Assign/unassign'], ['set', 'kind', 'Calling Plan'], ['set', 'number', LINE[3]], ['save']] },
      { t: 'Create the queue <b>Care Team</b> for the group Customer Care. The agent who has been <b>free the longest</b> gets the next call. After <b>5 minutes</b>, or if <b>nobody is signed in</b>, the caller leaves a message for the group.', obj: '3-2b',
        test: s => { const q = careQueue(s); return !!q && only(q.groups, 'Customer Care') && q.method === 'Longest idle' && q.wait === '5 minutes' && q.late === SHARED && q.lateTo === 'Customer Care' && q.none === SHARED && q.noneTo === 'Customer Care' && +q.max > 0; },
        why: 'Timeout and no agents are two different exits, and each has a setting of its own. The mailbox of the group lets every agent hear the message.', hint: 'Two exits need a destination: one for a long wait, one for an empty team. A personal voicemail belongs to one person. Compare round robin with longest idle as well.',
        how: [['go', 'queues'], ['act', 'Add'], ['set', 'name', 'Care Team'], ['set', 'groups', ['Customer Care']], ['set', 'method', 'Longest idle'], ['set', 'wait', '5 minutes'], ['set', 'late', SHARED], ['set', 'lateTo', 'Customer Care'], ['set', 'lateSay', 'Please leave a message'], ['set', 'none', SHARED], ['set', 'noneTo', 'Customer Care'], ['set', 'noneSay', 'Please leave a message'], ['save']] },
      { t: 'Make sure that a message from a <b>customer</b> really arrives in the mailbox of <b>Customer Care</b>.', obj: '3-2a', test: s => s.groups[0].ext,
        why: 'The message of an outside caller reaches the group as mail from outside. The group refuses it until this switch is on.', hint: 'This is not a Teams policy. The message comes to a group, from somebody outside the company. Compare Customer Care with Support Desk.', how: [['go', 'groups'], ['row', 'Customer Care'], ['act', 'Settings'], ['set', 'ext', true], ['save']] },
      { t: 'Create the auto attendant <b>Care Line</b> on its account. <b>Monday to Friday, 8:00 AM to 6:00 PM in Seattle</b>, calls go to the queue. At all other times, callers leave a message for Customer Care.', obj: '3-2b',
        test: s => { const m = careMenu(s); return !!m && goodAccount(s, m.ra) && m.zone.includes('Pacific') && only(m.days, ...DAYS.slice(0, 5)) && m.open === '8:00 AM' && m.close === '6:00 PM' && m.dayWay === ROUTE[2] && same(m.dayApp, 'Care Team') && m.nightWay === ROUTE[3] && m.nightBox === 'Customer Care'; },
        why: 'Only the auto attendant knows the time. The queue behind it needs no number and no account of its own.', hint: 'Check four things: the account, the time zone, the days with their hours, and one destination for each of the two call flows.',
        how: [['go', 'menus'], ['act', 'Add'], ['set', 'name', 'Care Line'], ['set', 'ra', 'Care Line'], ['set', 'zone', '(UTC-08:00) Pacific Time (US & Canada)'], ['set', 'days', DAYS.slice(0, 5)], ['set', 'open', '8:00 AM'], ['set', 'close', '6:00 PM'], ['set', 'daySay', 'Thank you for calling Contoso.'], ['set', 'dayWay', ROUTE[2]], ['set', 'dayApp', 'Care Team'], ['set', 'nightSay', 'We are closed. Please leave a message.'], ['set', 'nightWay', ROUTE[3]], ['set', 'nightBox', 'Customer Care'], ['save']] },
      { t: 'On the <b>whole of January 1, 2027</b>, callers of the Care Line hear a <b>greeting for the holiday</b>, and the call ends.', obj: '3-2b',
        test: s => { const m = careMenu(s), h = m && s.holidays.find(x => x.name === m.hol); return !!h && when(h.d1, h.t1) === when('January 1, 2027', '12:00 AM') && when(h.d2, h.t2) === when('January 2, 2027', '12:00 AM') && !!m.holSay && m.holWay === 'Disconnect'; },
        why: 'January 1 is a Friday, so the normal hours would send callers to an empty queue. A holiday beats the opening hours. A whole day ends at 12:00 AM on the next day.', hint: 'Two places: first the date, then the auto attendant that uses it. See how Christmas Day ends. The holiday also needs words of its own.',
        how: [['go', 'holidays'], ['act', 'Add'], ['set', 'name', 'New Year'], ['set', 'd1', 'January 1, 2027'], ['set', 't1', '12:00 AM'], ['set', 'd2', 'January 2, 2027'], ['set', 't2', '12:00 AM'], ['save'], ['go', 'menus'], ['row', 'Care Line'], ['act', 'Edit'], ['set', 'hol', 'New Year'], ['set', 'holSay', 'Happy New Year. We are back on Monday.'], ['set', 'holWay', 'Disconnect'], ['save']] },
    ],
    keep: [
      { t: 'the main menu must keep its number, its queue and its holiday.', test: s => { const m = s.menus[0], h = s.holidays[0]; return m.ra === 'Contoso Main' && m.dayApp === 'Support' && m.hol === 'Christmas Day' && h.d1 === DATES[1] && h.t1 === '12:00 AM' && h.d2 === DATES[2] && h.t2 === '12:00 AM' && s.accounts.some(a => a.name === 'Contoso Main' && a.number === LINE[0] && a.lic.includes(RAL)); } },
      { t: 'the queue Support must stay as it was.', test: s => { const q = s.queues[0]; return only(q.groups, 'Support Desk') && q.method === 'Attendant routing' && q.wait === '20 minutes'; } }, { t: 'only Customer Care needed mail from outside.', test: s => !s.groups[1].ext && s.groups[2].ext },
    ],
  },
];
