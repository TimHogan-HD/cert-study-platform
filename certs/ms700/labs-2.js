// Portal labs of MS-700, objectives 1.2d, 1.3 and 1.4. The format is described in js/labs.js.
// The people, teams and policies are those of tenant.js, with a few added where a job needs more.
const norm = x => String(x ?? '').trim().toLowerCase().replace(/\s+/g, ' '), eq = (a, b) => norm(a) === norm(b);
const words = x => String(x ?? '').split(/[,;\n]+/).map(norm).filter(Boolean), same = (a, b) => [...new Set(a.map(norm))].sort().join('|') === [...new Set(b.map(norm))].sort().join('|');
const esc = x => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;'), names = a => a.map(esc).join(', ') || 'None';
const table = (heads, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const drop = (list, row) => list.splice(list.indexOf(row), 1), yes = b => (b ? 'On' : 'Off'), ALL = 'Global (Org-wide default)';

/* ---------- 1. Information barriers ---------- */
const inSegment = (g, s) => s.users.filter(u => { const has = g.attr === 'Department' ? eq(u.dept, g.val) : g.attr === 'Company' ? eq(u.company, g.val) : false; return g.op === 'Equal' ? has : !has; }).map(u => u.name);
const wallsNow = s => s.policies.filter(p => p.on).map(p => ({ seg: p.seg, kind: p.kind, to: [...p.to].sort(), who: inSegment(s.segments.find(g => g.name === p.seg), s) })).sort((a, b) => a.seg.localeCompare(b.seg));
const SHOP = ['Ana Lima', 'Omar Farah', 'Ben Okafor', 'Carla Reyes'], retail = s => s.segments.find(g => eq(g.name, 'Retail')), policiesOf = (s, seg) => s.policies.filter(p => eq(p.seg, seg));
const blocks = (list, a, b) => list.some(p => eq(p.seg, a) && p.kind === 'Blocked' && p.to.some(x => eq(x, b)));
const policyCheck = (v, s, row) => { const seg = v.seg || row?.seg; return !row && s.policies.some(p => eq(p.name, v.name)) ? 'A policy with this name exists already.' : v.to.includes(seg) && (v.kind || row?.kind) === 'Blocked' ? 'A segment cannot be blocked from itself.' : ''; };
const barriers = {
  id: 'lab-barriers', title: 'Keep Finance and the shops apart', obj: '1-2d', mins: 12, portal: 'Admin centers',
  brief: 'Finance is planning which shops to sell. Until that is public, nobody in the shops may chat, call, or meet with Finance. A barrier between Finance and Marketing exists already and must stay.',
  state: {
    users: [['Noor Aziz', 'IT', 'Teams administrator'], ['Dan Whitlock', 'IT', 'Help desk technician'], ['Ana Lima', 'Retail', 'Store manager'], ['Omar Farah', 'Stores', 'Store manager'], ['Ben Okafor', 'Retail', 'Sales associate'], ['Carla Reyes', '', 'Sales associate'], ['Mona Haddad', 'Finance', 'Chief financial officer'], ['Farid Nasser', 'Finance', 'Accountant'], ['Ines Costa', 'Marketing', 'Marketing lead'], ['Hugo Martin', 'Marketing', 'Designer'], ['Liam Chen', 'Support', 'Support lead'], ['Kira Patel', 'Support', 'Support agent']].map(([name, dept, title]) => ({ name, dept, title, company: 'Contoso' })),
    segments: [{ name: 'Finance', attr: 'Department', op: 'Equal', val: 'Finance' }, { name: 'Marketing', attr: 'Department', op: 'Equal', val: 'Marketing' }],
    policies: [{ name: 'Finance wall', seg: 'Finance', kind: 'Blocked', to: ['Marketing'], on: true }, { name: 'Marketing wall', seg: 'Marketing', kind: 'Blocked', to: ['Finance'], on: true }],
    runs: [{ name: 'Run 1', status: 'Completed', note: '2 active policies' }],
    applied: [{ seg: 'Finance', kind: 'Blocked', to: ['Marketing'], who: ['Mona Haddad', 'Farid Nasser'] }, { seg: 'Marketing', kind: 'Blocked', to: ['Finance'], who: ['Ines Costa', 'Hugo Martin'] }],
  },
  nav: [['Microsoft Purview portal', [['segments', 'Segments'], ['policies', 'Policies'], ['apply', 'Policy application']]], ['Microsoft Entra admin center', [['users', 'Users']]], ['Teams admin center', [['search', 'Teams settings']]]],
  start: 'policies',
  pages: {
    segments: {
      title: 'Information barriers: Segments', text: 'A segment is a filter on the properties of people in the directory.', acts: [{ l: 'New segment', blade: 'segment' }],
      list: { from: 'segments', name: 'name', cols: [['Name', 'name'], ['User group filter', g => `${g.attr} ${g.op} ${g.val}`]] },
      row: { acts: [{ l: 'Edit', blade: 'segmentEdit' }, { l: 'Delete', do: (r, s) => { if (s.policies.some(p => p.seg === r.name || p.to.includes(r.name))) return 'Not deleted. A policy still uses this segment.'; drop(s.segments, r); return 'The segment is deleted.'; } }] },
    },
    policies: {
      title: 'Information barriers: Policies', acts: [{ l: 'Create policy', blade: 'policy' }],
      list: { from: 'policies', name: 'name', cols: [['Name', 'name'], ['Assigned segment', 'seg'], ['Communication and collaboration', 'kind'], ['Segments', 'to'], ['Policy status', 'on']] },
      row: { acts: [{ l: 'Edit', blade: 'policyEdit' }, { l: 'Delete', do: (r, s) => { if (r.on || s.applied.some(p => p.seg === r.seg)) return 'Not deleted. Set the policy to Off and apply all policies first.'; drop(s.policies, r); return 'The policy is deleted.'; } }] },
    },
    apply: {
      title: 'Information barriers: Policy application', text: 'In a real company, a run starts within 30 minutes and then handles about 5,000 people an hour. Here it finishes at once.',
      acts: [{ l: 'Apply all policies', do: (r, s) => {
        const on = s.policies.filter(p => p.on), twice = on.find((p, i) => on.some((q, k) => k < i && q.seg === p.seg)), name = `Run ${s.runs.length + 1}`;
        if (twice) { s.runs.unshift({ name, status: 'Failed', note: `The segment ${twice.seg} has more than one active policy` }); return `${name} failed. The list shows the reason.`; }
        const now = wallsNow(s), both = now.flatMap(p => p.who).find((w, i, a) => a.indexOf(w) < i);
        if (both) { s.runs.unshift({ name, status: 'Failed', note: `${both} is in more than one segment` }); return `${name} failed. The list shows the reason.`; }
        s.applied = now; s.runs.unshift({ name, status: 'Completed', note: `${on.length} active policies` }); return `${name} is completed.`;
      } }],
      list: { from: 'runs', name: 'name', cols: [['Run', 'name'], ['Status', 'status'], ['Details', 'note']] },
    },
    users: {
      title: 'Users', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Department', u => u.dept || '(empty)'], ['Job title', 'title'], ['Company', 'company']] },
      row: { acts: [{ l: 'Edit properties', blade: 'user' }] },
    },
    search: { title: 'Teams settings', facts: () => [['Search by name: Scope directory search using an Exchange address book policy', 'On, since last year']] },
  },
  blades: (() => {
    const filter = [{ k: 'attr', l: 'Attribute', type: 'pick', o: ['Department', 'Company', 'PhysicalDeliveryOfficeName', 'PostalCode'] }, { k: 'op', l: 'Condition', type: 'pick', o: ['Equal', 'Not equal'] }, { k: 'val', l: 'Value', type: 'text' }];
    const to = { k: 'to', l: 'Segments', type: 'many', o: s => s.segments.map(g => g.name) }, on = { k: 'on', l: 'Policy status', type: 'toggle', help: 'An active policy still does nothing until it is applied.' };
    return {
      segment: { title: 'New segment', into: 'segments', save: 'Submit', steps: [{ t: 'Name', f: [{ k: 'name', l: 'Segment name', type: 'text', help: 'You cannot rename a segment later.' }] }, { t: 'User group filter', f: filter }], check: (v, s) => (s.segments.some(g => eq(g.name, v.name)) ? 'A segment with this name exists already.' : ''), done: 'The segment is created.' },
      segmentEdit: { title: 'Edit segment', steps: [{ t: 'User group filter', f: filter }] },
      policy: { title: 'Create policy', into: 'policies', save: 'Submit', check: policyCheck, done: 'The policy is created. It is not applied yet.', steps: [
        { t: 'Name', f: [{ k: 'name', l: 'Policy name', type: 'text' }] }, { t: 'Assigned segment', f: [{ k: 'seg', l: 'Assigned segment', type: 'pick', o: s => s.segments.map(g => g.name) }] },
        { t: 'Communication and collaboration', f: [{ k: 'kind', l: 'Communication and collaboration', type: 'pick', o: ['Allowed', 'Blocked'], help: 'You cannot change this later.' }, to] }, { t: 'Policy status', f: [on] }] },
      policyEdit: { title: 'Edit policy', check: policyCheck, steps: [{ t: 'Policy', f: [to, on] }], done: 'The policy is saved. The change is not applied yet.' },
      user: { title: 'Edit properties', steps: [{ t: 'Job information', f: [{ k: 'title', l: 'Job title', type: 'text' }, { k: 'dept', l: 'Department', type: 'text', opt: true }] }] },
    };
  })(),
  tasks: [
    { t: 'The barrier will find shop staff by their <b>department</b>. Make sure that <b>every store manager and sales associate</b> is in the department <b>Retail</b>.', obj: '1-2d', test: s => SHOP.every(n => eq(s.users.find(u => u.name === n).dept, 'Retail')),
      why: 'A filter only finds what the directory says. A person with an empty or different department would simply stand outside the wall, and no error would tell you.', hint: 'Compare job title and department in the user list. More than one person is wrong.',
      how: [['go', 'users'], ['row', 'Omar Farah'], ['act', 'Edit properties'], ['set', 'dept', 'Retail'], ['save'], ['go', 'users'], ['row', 'Carla Reyes'], ['act', 'Edit properties'], ['set', 'dept', 'Retail'], ['save']] },
    { t: 'Create the segment <b>Retail</b>. It must hold the shop staff and nobody else, and use the same attribute as the other segments.', obj: '1-2d', test: s => { const g = retail(s); return !!g && g.attr === 'Department' && same(inSegment(g, s), SHOP); },
      why: 'One attribute for all segments keeps people from landing in two of them. That would make the application fail.', hint: 'Open the segment Finance to see the pattern. Then check attribute, condition, and spelling of yours.',
      how: [['go', 'segments'], ['act', 'New segment'], ['set', 'name', 'Retail'], ['set', 'attr', 'Department'], ['set', 'op', 'Equal'], ['set', 'val', 'Retail'], ['save']] },
    { t: 'Finance and Retail may not reach each other, <b>in both directions</b>. Finance stays apart from Marketing. The shops may still talk to everybody else. Have the policies <b>active</b>.', obj: '1-2d',
      test: s => { const on = s.policies.filter(p => p.on); return blocks(on, 'Finance', 'Retail') && blocks(on, 'Retail', 'Finance') && blocks(on, 'Finance', 'Marketing') && policiesOf(s, 'Finance').length === 1 && policiesOf(s, 'Retail').length === 1 && same(policiesOf(s, 'Retail')[0].to, ['Finance']); },
      why: 'A segment can have only one policy. So Finance gets a second blocked segment in the policy it has, and only Retail needs a new one.', hint: 'Each side needs exactly one active policy of the type Blocked. Does one of the two sides have a policy already?',
      how: [['go', 'policies'], ['row', 'Finance wall'], ['act', 'Edit'], ['set', 'to', ['Marketing', 'Retail']], ['save'], ['go', 'policies'], ['act', 'Create policy'], ['set', 'name', 'Retail wall'], ['set', 'seg', 'Retail'], ['set', 'kind', 'Blocked'], ['set', 'to', ['Finance']], ['set', 'on', true], ['save']] },
    { t: 'Make the barrier <b>real</b> for people, with everything you set up.', obj: '1-2d', test: s => blocks(s.applied, 'Finance', 'Retail') && blocks(s.applied, 'Retail', 'Finance') && same(s.applied.find(p => eq(p.seg, 'Retail')).who, SHOP) && JSON.stringify(s.applied) === JSON.stringify(wallsNow(s)),
      why: 'Policies and segments are only a plan. The run puts them on each person, so it comes last, and again after every change.', hint: 'Look at the last run. Did it complete, and was it after your last change to people, segments, and policies?',
      how: [['go', 'apply'], ['act', 'Apply all policies']] },
  ],
  keep: [{ t: 'Finance and Marketing must stay apart, on both sides.', test: s => blocks(s.policies.filter(p => p.on), 'Finance', 'Marketing') && blocks(s.policies.filter(p => p.on), 'Marketing', 'Finance') },
    { t: 'the departments of people outside the shops.', test: s => s.users.filter(u => !SHOP.includes(u.name)).every(u => u.dept === barriers.state.users.find(x => x.name === u.name).dept) }],
};

/* ---------- 2. The life of a group ---------- */
const M365 = 'Microsoft 365', SEC = 'Security', PEOPLE = ['Noor Aziz', 'Dan Whitlock', 'Ana Lima', 'Omar Farah', 'Ben Okafor', 'Mona Haddad', 'Farid Nasser', 'Ines Costa', 'Hugo Martin', 'Liam Chen', 'Kira Patel'];
const grp = (name, type, owners, members, about) => ({ name, type, owners, members, about });
const creators = (s, g = 'Group Creators', seen = []) => (s.groups.find(x => x.name === g)?.members || []).flatMap(m => (s.groups.some(x => x.name === m) ? (seen.includes(m) ? [] : creators(s, m, [...seen, m])) : [m]));
const m365 = s => s.groups.filter(g => g.type === M365).map(g => g.name), OLD = ['Summer Sale 2025', 'Denver Opening'];
const pattern = n => [n.preS, n.preA && `[${n.preA}]`, '[GroupName]', n.sufS, n.sufA && `[${n.sufA}]`].filter(Boolean).join(''), ATTR = ['Department', 'Company', 'Office', 'StateOrProvince', 'CountryOrRegion', 'Title'];
const life = {
  id: 'lab-group-life', title: 'Bring order to the teams of Contoso', obj: '1-3a', mins: 14, portal: 'Microsoft Entra admin center',
  brief: 'Today is December 20, 2026. Teams have unclear names, finished projects never go away, and one team was deleted by mistake. A script limited the creation of Microsoft 365 groups to the group Group Creators last year. That limit should stay.',
  state: {
    groups: [
      grp('Shop Floor', M365, ['Ana Lima', 'Omar Farah'], ['Ben Okafor'], 'Daily work in the shops'),
      grp('Marketing', M365, ['Ines Costa'], ['Hugo Martin'], 'Campaigns and brand'),
      grp('Finance', M365, ['Mona Haddad'], ['Farid Nasser'], 'Budgets and reports'),
      grp('Summer Sale 2025', M365, ['Hugo Martin'], ['Ines Costa', 'Ana Lima'], 'Finished in September 2025'),
      grp('Catalog Print 2024', M365, ['Ines Costa'], ['Hugo Martin', 'Farid Nasser'], 'The auditors open these files every March'),
      grp('Denver Opening', M365, [], ['Omar Farah', 'Hugo Martin'], 'The shop opened in May 2026. The project is finished'),
      grp('Works Council', M365, ['Kira Patel'], ['Farid Nasser', 'Ben Okafor'], 'Elected staff representatives. Used only before elections'),
      grp('Group Creators', SEC, ['Ana Lima', 'Noor Aziz'], ['Noor Aziz', 'Ines Costa', 'Help Desk'], 'Members can create Microsoft 365 groups'),
      grp('Help Desk', SEC, ['Noor Aziz'], ['Dan Whitlock', 'Kira Patel'], 'First help for users'),
    ],
    deleted: [
      { ...grp('Web Shop Ideas', M365, ['Ines Costa'], ['Hugo Martin'], 'Early ideas'), del: 'December 2, 2026', gone: 'January 1, 2027' },
      { ...grp('Web Shop Ideas 2', M365, ['Hugo Martin'], [], 'Made again, because the first one was gone'), del: 'December 9, 2026', gone: 'January 8, 2027' },
      { ...grp('Parking Lot', M365, ['Dan Whitlock'], ['Liam Chen'], 'Who parks where'), del: 'November 24, 2026', gone: 'December 24, 2026' },
    ],
    general: { sec: 'Yes', m365: 'No' },
    exp: { life: '365', days: '', mail: '', scope: 'None', groups: [] },
    naming: { words: 'CEO, HR, Legal', preS: '', preA: '', sufS: '', sufA: '', file: false },
  },
  nav: [['Groups', [['all', 'All groups'], ['deleted', 'Deleted groups']]], ['Group settings', [['general', 'General'], ['exp', 'Expiration'], ['naming', 'Naming policy']]]],
  start: 'all',
  pages: {
    all: { title: 'All groups', list: { from: 'groups', name: 'name', cols: [['Name', 'name'], ['Group type', 'type'], ['Membership type', () => 'Assigned']] },
      row: { html: g => `<p><b>Description:</b> ${esc(g.about)}</p><p><b>Owners:</b> ${names(g.owners)}</p><p><b>Members:</b> ${names(g.members)}</p>`, acts: [{ l: 'Members', blade: 'members' }, { l: 'Owners', blade: 'owners' }, { l: 'Delete', do: (r, s) => { drop(s.groups, r); if (r.type === M365) s.deleted.unshift({ ...r, del: 'December 20, 2026', gone: 'January 19, 2027' }); return `${r.name} is deleted.`; } }] } },
    deleted: { title: 'Deleted groups', text: 'A deleted Microsoft 365 group stays here for 30 days.', list: { from: 'deleted', name: 'name', empty: 'No deleted groups.', cols: [['Name', 'name'], ['Group type', 'type'], ['Deletion date', 'del'], ['Permanent deletion date', 'gone']] },
      row: { html: g => `<p><b>Description:</b> ${esc(g.about)}</p><p><b>Owners:</b> ${names(g.owners)}</p><p><b>Members:</b> ${names(g.members)}</p>`, acts: [
        { l: 'Restore group', do: (r, s) => { drop(s.deleted, r); const { del, gone, ...g } = r; s.groups.push(g); return `${r.name} is restored. In real life, its parts come back within 24 hours.`; } },
        { l: 'Delete permanently', do: (r, s) => { drop(s.deleted, r); return `${r.name} is gone for good. Nobody can undo this.`; } }] } },
    general: { title: 'General', form: 'general' }, exp: { title: 'Expiration', form: 'exp' },
    naming: { title: 'Naming policy', facts: s => [['Current policy', pattern(s.naming)], ['Blocked words', `${words(s.naming.words).length} in the list. Download it to see them`]],
      html: s => (s.naming.file ? `<p><b>Downloaded file:</b> ${esc(s.naming.words)}</p>` : ''),
      acts: [{ l: 'Download', do: (r, s) => { s.naming.file = true; return 'The file with the present blocked words is downloaded. You see its content below.'; } }, { l: 'Upload', blade: 'upload' }, { l: 'Edit group naming policy', blade: 'naming' }] },
  },
  blades: {
    members: { title: 'Members', steps: [{ t: 'Members', f: [{ k: 'members', l: 'Members of this group', type: 'many', opt: true, o: s => [...PEOPLE, ...s.groups.filter(g => g.type === SEC).map(g => g.name)] }] }], check: (v, s, r) => (v.members.includes(r.name) ? 'A group cannot be a member of itself.' : r.type === M365 && v.members.some(m => !PEOPLE.includes(m)) ? 'A Microsoft 365 group cannot hold other groups.' : '') },
    owners: { title: 'Owners', steps: [{ t: 'Owners', f: [{ k: 'owners', l: 'Owners of this group', type: 'many', opt: true, o: PEOPLE }] }] },
    general: { title: 'General', bind: 'general', steps: [{ t: 'General', f: [{ k: 'sec', l: 'Users can create security groups in Azure portals, API or PowerShell', type: 'pick', o: ['Yes', 'No'] }, { k: 'm365', l: 'Users can create Microsoft 365 groups in Azure portals, API or PowerShell', type: 'pick', o: ['Yes', 'No'] }] }] },
    exp: { title: 'Expiration', bind: 'exp', check: v => (v.life === 'Custom' && !(Number(v.days) >= 30) ? 'The lifetime must be a number of 30 or more.' : ''), steps: [{ t: 'Expiration', f: [
      { k: 'life', l: 'Group lifetime (in days)', type: 'pick', o: ['180', '365', 'Custom'] }, { k: 'days', l: 'Custom lifetime', type: 'text', show: v => v.life === 'Custom' },
      { k: 'mail', l: 'Email contact for groups with no owners', type: 'text', help: 'One or more addresses.' }, { k: 'scope', l: 'Enable expiration for these Microsoft 365 groups', type: 'pick', o: ['All', 'Selected', 'None'] },
      { k: 'groups', l: 'Selected groups', type: 'many', o: m365, show: v => v.scope === 'Selected' }] }] },
    upload: { title: 'Upload blocked words', text: 'The file that you upload takes the place of the present list.', bind: 'naming', save: 'Upload', done: 'The new list is uploaded.', steps: [{ t: 'File', f: [{ k: 'up', l: 'Words in your file, with commas between them', type: 'text' }] }], after: (s, v) => { s.naming.words = v.up; s.naming.up = ''; s.naming.file = false; } },
    naming: { title: 'Group naming policy', text: 'The name that a user types stands in the middle, as <code>[GroupName]</code>.', bind: 'naming', steps: [
      { t: 'Add prefix', f: [{ k: 'preS', l: 'Prefix: string', type: 'text', opt: true }, { k: 'preA', l: 'Prefix: attribute', type: 'pick', opt: true, o: ATTR }] },
      { t: 'Add suffix', f: [{ k: 'sufS', l: 'Suffix: string', type: 'text', opt: true, help: 'Stands before the attribute.' }, { k: 'sufA', l: 'Suffix: attribute', type: 'pick', opt: true, o: ATTR }] }] },
  },
  tasks: [
    { t: '<b>Ana</b> must be able to create teams. <b>Dan</b> has left the help desk and must not create them any more. Nothing changes for all others.', obj: '1-3a', test: s => { const c = creators(s); return s.general.m365 === 'No' && same(c, ['Noor Aziz', 'Ines Costa', 'Kira Patel', 'Ana Lima']); },
      why: 'The right belongs to members, and also to members of a group inside. An owner only manages the list. The page General has no list of people, so it is not the place for this.', hint: 'Read the members of Group Creators. Is Ana one of them? And how does Dan get the right, when his name is not there?',
      how: [['go', 'all'], ['row', 'Group Creators'], ['act', 'Members'], ['set', 'members', ['Noor Aziz', 'Ines Costa', 'Ana Lima', 'Help Desk']], ['save'], ['go', 'all'], ['row', 'Help Desk'], ['act', 'Members'], ['set', 'members', ['Kira Patel']], ['save']] },
    { t: 'New groups must show who made them: <b>Launch</b>, created in Marketing, becomes <b>Launch-Marketing</b>. Also block the words <b>Payroll</b> and <b>Bonus</b>. The words that are blocked today stay blocked.', obj: '1-3a', test: s => pattern(s.naming) === '[GroupName]-[Department]' && same(words(s.naming.words), ['CEO', 'HR', 'Legal', 'Payroll', 'Bonus']),
      why: 'The department comes from the profile of the person who creates the group. And an upload replaces the whole list, so the old words must be in your file too.', hint: 'Compare the current policy with the example, sign by sign. For the words, look at the present list first.',
      how: [['go', 'naming'], ['act', 'Edit group naming policy'], ['set', 'sufS', '-'], ['set', 'sufA', 'Department'], ['save'], ['act', 'Download'], ['act', 'Upload'], ['set', 'up', 'CEO, HR, Legal, Payroll, Bonus'], ['save']] },
    { t: 'Groups of <b>finished projects</b>, and no others, should be deleted when nobody has used them for <b>90 days</b>. Mails about a group with no owner go to <b>teams-admins@contoso.com</b>.', obj: '1-3a', test: s => s.exp.scope === 'Selected' && same(s.exp.groups, OLD) && s.exp.life === 'Custom' && Number(s.exp.days) === 90 && same(words(s.exp.mail), ['teams-admins@contoso.com']),
      why: 'There is only one expiration policy, with one lifetime. With the scope All, a quiet but important group such as Works Council could go too.', hint: 'Read the descriptions, not just the names: which projects are really finished? Then check the scope, the lifetime, and the address.',
      how: [['go', 'exp'], ['set', 'life', 'Custom'], ['set', 'days', '90'], ['set', 'mail', 'teams-admins@contoso.com'], ['set', 'scope', 'Selected'], ['set', 'groups', OLD], ['save']] },
    { t: 'Ines collected the first ideas for the web shop in a team, together with Hugo. It was deleted by mistake. Bring back <b>its posts and files</b>.', obj: '1-3a', test: s => s.groups.some(g => g.name === 'Web Shop Ideas' && g.about === 'Early ideas') && !s.groups.some(g => g.name === 'Web Shop Ideas 2'),
      why: 'The group holds team, channels, mailbox, and site together, and restoring it brings all of that back. The second group was a new one, with none of the old content.', hint: 'Two deleted groups have almost the same name. Look at owners, members, and description.',
      how: [['go', 'deleted'], ['row', 'Web Shop Ideas'], ['act', 'Restore group']] },
  ],
  keep: [{ t: 'the groups that people use must stay.', test: s => life.state.groups.every(g => s.groups.some(x => x.name === g.name)) }],
};

/* ---------- 3. Which policy does a person get? ---------- */
const TYPES = [['Meeting', 'dm', 'mg'], ['Messaging', 'dg', 'gg'], ['Calling', 'dc', 'cg'], ['App setup', 'da', 'sg']];
const effective = (s, u, [, d, g]) => { if (u[d]) return { p: u[d], by: 'Direct', from: '' }; const a = s[g].find(x => s.groups.find(y => y.name === x.group).members.includes(u.name)); return a ? { p: a.policy, by: 'Group', from: a.group } : { p: ALL, by: 'Org-wide default', from: '' }; };
const got = (s, name, i = 0) => effective(s, s.users.find(u => u.name === name), TYPES[i]);
// A new assignment takes its rank, and the others move down. Without a rank it comes last.
const place = (list, row, rank) => { if (list.includes(row)) drop(list, row); const n = Number(rank); list.splice(n >= 1 ? Math.min(n - 1, list.length) : list.length, 0, row); list.forEach((x, i) => { x.rank = String(i + 1); }); };
const unplace = (list, row) => { drop(list, row); list.forEach((x, i) => { x.rank = String(i + 1); }); };
const box = p => p.replace(/ (\w)/g, (_, c) => `_${c.toUpperCase()}`), rankOk = x => !x || /^[1-9]\d*$/.test(x), showName = s => s.mp.find(p => eq(p.name, 'Product Show'));
const LOBBY = ['Everyone', 'People in my org, trusted orgs, and guests', 'People in my org and guests', 'People in my org', 'People who were invited', 'Only organizers and co-organizers'];
const byGroup = (key, what) => ({ title: `${what} policies: Group policy assignment`, text: 'Rank 1 is the strongest. To change a rank, remove the assignment and add it again.', acts: [{ l: 'Add group', blade: key }],
  list: { from: key, name: 'group', empty: 'No group has a policy of this type.', cols: [['Group', 'group'], ['Rank', 'rank'], ['Policy', 'policy']] }, row: { acts: [{ l: 'Remove', do: (r, s) => { unplace(s[key], r); return 'The assignment is removed. The ranks below it moved up.'; } }] } });
const groupBlade = (key, list) => ({ title: 'Assign policy to group', into: key, save: 'Apply', check: (v, s) => (s[key].some(x => x.group === v.group) ? 'This group has a policy of this type already. Remove that assignment first.' : rankOk(v.rank) ? '' : 'The rank must be a number of 1 or more.'), after: (s, v) => place(s[key], v, v.rank), done: 'The policy is assigned to the group.',
  steps: [{ t: 'Assignment', f: [{ k: 'group', l: 'Select a group', type: 'pick', o: s => s.groups.map(g => g.name) }, { k: 'rank', l: 'Select rank', type: 'text', opt: true, help: 'Without a rank, the assignment comes last.' }, { k: 'policy', l: 'Select a policy', type: 'pick', o: s => s[list].filter(p => p.name !== ALL).map(p => p.name) }] }] });
const policies = {
  id: 'lab-who-gets-what', title: 'Give the right policy to the right people', obj: '1-3b', mins: 15, portal: 'Admin centers',
  brief: 'The new store managers complain, one person has rights that nobody planned, and two people started for the season. Find out which policy each person really has, then repair the assignments.',
  state: {
    users: [['Ana Lima', 'Store manager'], ['Omar Farah', 'Store manager'], ['Ben Okafor', 'Sales associate'], ['Carla Reyes', 'Sales associate'], ['Rosa Diaz', 'Seasonal associate'], ['Jonas Weber', 'Seasonal associate'], ['Mona Haddad', 'Chief financial officer'], ['Ines Costa', 'Marketing lead'], ['Hugo Martin', 'Designer'], ['Liam Chen', 'Support lead']]
      .map(([name, title]) => ({ name, title, dm: { 'Carla Reyes': 'Pilot Recording', 'Liam Chen': 'Pilot Recording', 'Mona Haddad': 'Executive Meetings' }[name] || '', dg: '', dc: '', da: '' })),
    groups: [
      { name: 'All Retail', members: ['Ana Lima', 'Omar Farah', 'Ben Okafor', 'Carla Reyes', 'Rosa Diaz', 'Jonas Weber'], about: 'Everybody who works in a shop' }, { name: 'Retail Managers', members: ['Ana Lima', 'Omar Farah'], about: 'Filled by HR when somebody becomes store manager' },
      { name: 'Store Leadership', members: ['Retail Managers'], about: 'Used for access to the regional reports' }, { name: 'Seasonal Staff', members: ['Rosa Diaz', 'Jonas Weber'], about: 'Filled by HR for each season' }, { name: 'Marketing', members: ['Ines Costa', 'Hugo Martin'], about: 'Campaigns and brand' },
    ],
    mp: [
      { name: ALL, about: 'For everybody without another meeting policy', rec: false, lobby: 'People in my org and guests' }, { name: 'Shop Floor Meetings', about: 'Shop staff', rec: false, lobby: 'People in my org' }, { name: 'Manager Meetings', about: 'Store managers', rec: true, lobby: 'People in my org, trusted orgs, and guests' },
      { name: 'Executive Meetings', about: 'Finance chief', rec: false, lobby: 'People who were invited' }, { name: 'Pilot Recording', about: 'Test of recordings, only for the support lead', rec: true, lobby: 'People in my org and guests' },
    ],
    gp: [{ name: ALL, about: 'For everybody without another messaging policy' }, { name: 'Keep Messages', about: 'People cannot delete or edit sent messages' }],
    mg: [{ group: 'All Retail', policy: 'Shop Floor Meetings', rank: '1' }, { group: 'Store Leadership', policy: 'Manager Meetings', rank: '2' }],
    gg: [{ group: 'All Retail', policy: 'Keep Messages', rank: '1' }], cg: [], sg: [],
    packs: [['Frontline worker', 'Staff in shops, wards, and factories'], ['Frontline manager', 'Their managers'], ['Public safety officer', 'Police and other emergency staff']].map(([name, about]) => ({ name, about, in: 'Messaging, meeting, app setup, calling' })), pk: [], log: [],
  },
  nav: [['Teams admin center: Users', [['users', 'Manage users']]], ['Teams admin center: Meetings', [['mp', 'Meeting policies'], ['mg', 'Meetings: Group policy assignment']]], ['Teams admin center: Messaging', [['gp', 'Messaging policies'], ['gg', 'Messaging: Group policy assignment']]], ['Teams admin center: Policy packages', [['packs', 'Policy packages'], ['pk', 'Group package assignment']]], ['Microsoft Entra admin center', [['groups', 'Groups']]]],
  start: 'users',
  pages: {
    users: { title: 'Manage users', text: 'Open a person to see the policies that count.', acts: [{ l: 'Unassign policies in bulk', blade: 'bulk' }], list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Job title', 'title']] },
      row: { html: (u, s) => `<h3>Policies</h3>${table(['Policy type', 'Policy', 'Assigned'], TYPES.map(t => { const e = effective(s, u, t); return [t[0], e.p, e.from ? `Group: ${e.from}` : e.by]; }))}`, acts: [{ l: 'Edit policies', blade: 'user' },
        ...TYPES.map(([l, d]) => ({ l: `Remove ${l.toLowerCase()} policy`, when: u => !!u[d], do: u => { u[d] = ''; return 'The direct assignment is removed.'; } }))] } },
    mp: { title: 'Meeting policies', acts: [{ l: 'Add', blade: 'mp' }], list: { from: 'mp', name: 'name', cols: [['Name', 'name'], ['Description', 'about'], ['Meeting recording', 'rec'], ['Who can bypass the lobby', 'lobby']] },
      row: { acts: [{ l: 'Edit', blade: 'mpEdit' }, { l: 'Assign users', blade: 'mpUsers', when: r => r.name !== ALL }, { l: 'Delete', when: r => r.name !== ALL, do: (r, s) => { if (s.users.some(u => u.dm === r.name) || s.mg.some(g => g.policy === r.name)) return 'Not deleted. Somebody still has this policy.'; drop(s.mp, r); return 'The policy is deleted.'; } }] } },
    mg: byGroup('mg', 'Meeting'), gp: { title: 'Messaging policies', list: { from: 'gp', name: 'name', cols: [['Name', 'name'], ['Description', 'about']] } }, gg: byGroup('gg', 'Messaging'),
    packs: { title: 'Policy packages', list: { from: 'packs', name: 'name', cols: [['Name', 'name'], ['Description', 'about'], ['Policies in it', 'in']] }, row: { acts: [{ l: 'Manage users', blade: 'packUsers' }] } },
    pk: { title: 'Policy packages: Group package assignment', acts: [{ l: 'Add', blade: 'pk' }], list: { from: 'pk', name: 'group', empty: 'No group has a package.', cols: [['Group', 'group'], ['Policy package', 'pack']] }, row: { acts: [{ l: 'Remove', do: (r, s) => { drop(s.pk, r); for (const [, , g] of TYPES) { const x = s[g].find(a => a.group === r.group && a.policy === box(r.pack)); if (x) unplace(s[g], x); } return 'The package and its assignments are removed from the group.'; } }] } },
    groups: { title: 'Groups', list: { from: 'groups', name: 'name', cols: [['Name', 'name'], ['Description', 'about']] }, row: { html: g => `<p><b>Direct members:</b> ${names(g.members)}</p>` } },
  },
  blades: (() => {
    const set = [{ k: 'rec', l: 'Meeting recording', type: 'toggle' }, { k: 'lobby', l: 'Who can bypass the lobby', type: 'pick', o: LOBBY, def: 'People in my org and guests' }];
    const pick = (k, l, from) => ({ k, l, type: 'pick', opt: true, o: s => s[from].map(p => p.name), help: 'Empty: nothing is assigned directly.' }), people = { k: 'who', l: 'Users', type: 'many', o: s => s.users.map(u => u.name) }, rank = (k, l) => ({ k, l, type: 'text', opt: true, help: 'Without a rank, it comes last.' });
    return {
      user: { title: 'Edit user policies', save: 'Apply', text: 'What you choose here is assigned directly to this person.', steps: [{ t: 'Policies', f: [pick('dm', 'Meeting policy', 'mp'), pick('dg', 'Messaging policy', 'gp')] }], after: (s, v, u) => { for (const k of ['dm', 'dg']) if (u[k] === ALL) u[k] = ''; } },
      mp: { title: 'Add meeting policy', into: 'mp', steps: [{ t: 'Policy', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'about', l: 'Description', type: 'text', opt: true }, ...set] }], check: (v, s) => (s.mp.some(p => eq(p.name, v.name)) ? 'A policy with this name exists already.' : ''), done: 'The policy is saved. Nobody has it yet.' },
      mpEdit: { title: 'Edit meeting policy', steps: [{ t: 'Policy', f: set }] },
      mpUsers: { title: 'Assign users', into: 'log', save: 'Apply', steps: [{ t: 'Users', f: [people] }], after: (s, v, p) => { s.users.filter(u => v.who.includes(u.name)).forEach(u => { u.dm = p.name; }); }, done: 'The policy is assigned directly.' },
      bulk: { title: 'Unassign policies in bulk', text: 'This removes the policy from <b>all</b> users who have it directly.', into: 'log', save: 'Unassign', steps: [{ t: 'Policy', f: [{ k: 'p', l: 'Meeting policy', type: 'pick', o: s => s.mp.filter(p => p.name !== ALL).map(p => p.name) }] }], after: (s, v) => s.users.forEach(u => { if (u.dm === v.p) u.dm = ''; }), done: 'All direct assignments of this policy are removed.' },
      mg: groupBlade('mg', 'mp'), gg: groupBlade('gg', 'gp'),
      packUsers: { title: 'Manage users', into: 'log', save: 'Apply', steps: [{ t: 'Users', f: [people] }], after: (s, v, p) => s.users.filter(u => v.who.includes(u.name)).forEach(u => TYPES.forEach(([, d]) => { u[d] = box(p.name); })), done: 'The package is assigned to these users. Each policy in it counts as direct.' },
      pk: { title: 'Assign policy package to a group', into: 'pk', save: 'Apply', check: (v, s) => (s.pk.some(x => x.group === v.group) ? 'This group has a package already. Remove it first.' : [v.r0, v.r1, v.r2, v.r3].every(rankOk) ? '' : 'Each rank must be a number of 1 or more.'),
        steps: [{ t: 'Group and package', f: [{ k: 'group', l: 'Group', type: 'pick', o: s => s.groups.map(g => g.name) }, { k: 'pack', l: 'Policy package', type: 'pick', o: s => s.packs.map(p => p.name) }] }, { t: 'Ranks', f: [rank('r0', 'Rank for the meeting policy'), rank('r1', 'Rank for the messaging policy'), rank('r2', 'Rank for the calling policy'), rank('r3', 'Rank for the app setup policy')] }],
        after: (s, v) => TYPES.forEach(([, , g], i) => { const old = s[g].find(x => x.group === v.group), r = v[`r${i}`]; if (old) { old.policy = box(v.pack); if (r) place(s[g], old, r); } else place(s[g], { group: v.group, policy: box(v.pack), rank: '' }, r); }), done: 'The package is assigned to the group.' },
    };
  })(),
  tasks: [
    { t: 'Every store manager must get <b>Manager Meetings</b>, also those who start next month. All other shop staff keep <b>Shop Floor Meetings</b>.', obj: '1-3b', test: s => ['Ana Lima', 'Omar Farah'].every(n => { const e = got(s, n); return e.p === 'Manager Meetings' && e.from === 'Retail Managers'; }) && got(s, 'Ben Okafor').p === 'Shop Floor Meetings',
      why: 'Store Leadership holds only a group, and people in a group inside get nothing. The new assignment also needs the better rank, because the managers are in All Retail too.', hint: 'Open a manager and read where the meeting policy comes from. Then look at the members of the groups that have a policy, and at the ranks.',
      how: [['go', 'mg'], ['act', 'Add group'], ['set', 'group', 'Retail Managers'], ['set', 'rank', '1'], ['set', 'policy', 'Manager Meetings'], ['save']] },
    { t: 'One <b>sales associate</b> can record meetings, although shop staff must not. Find this person, and let <b>the group</b> decide again.', obj: '1-3b', test: s => !s.users.find(u => u.name === 'Carla Reyes').dm && got(s, 'Carla Reyes').p === 'Shop Floor Meetings',
      why: 'A direct assignment beats every rank. Removing it is better than assigning the right policy directly, which would cut the person off from the group again.', hint: 'Open the sales associates one by one. Which of them has a policy that does not come from a group?',
      how: [['go', 'users'], ['row', 'Carla Reyes'], ['act', 'Remove meeting policy']] },
    { t: 'In January, <b>Ines</b> hosts one product show and must record it. Only <b>people who were invited</b> skip the lobby. Make the meeting policy <b>Product Show</b> for that, for Ines alone.', obj: '1-3b', test: s => { const p = showName(s); return !!p && p.rec === true && p.lobby === 'People who were invited' && s.users.every(u => (got(s, u.name).p === p.name) === (u.name === 'Ines Costa')) && !s.mg.some(g => g.policy === p.name); },
      why: 'One person for a short time is the case for a direct assignment. Note when to remove it. A group or the Global policy would also reach people who do not need it.', hint: 'A policy does nothing until somebody has it. Check its two settings, and who gets it.',
      how: [['go', 'mp'], ['act', 'Add'], ['set', 'name', 'Product Show'], ['set', 'rec', true], ['set', 'lobby', 'People who were invited'], ['save'], ['go', 'users'], ['row', 'Ines Costa'], ['act', 'Edit policies'], ['set', 'dm', 'Product Show'], ['save']] },
    { t: 'Seasonal staff, this season and the next, get the package <b>Frontline worker</b>. Its <b>messaging</b> policy must count for them. For <b>meetings</b>, Shop Floor Meetings must still win.', obj: '1-3b', test: s => ['Rosa Diaz', 'Jonas Weber'].every(n => { const m = got(s, n, 1); return got(s, n).p === 'Shop Floor Meetings' && m.p === 'Frontline_Worker' && m.from === 'Seasonal Staff' && [2, 3].every(i => got(s, n, i).p === 'Frontline_Worker'); }) && got(s, 'Ben Okafor', 1).p === 'Keep Messages',
      why: 'A package is only a set of ordinary assignments, with one rank for each type. So the same group can win for messaging and lose for meetings.', hint: 'New people must get it by themselves. And the seasonal staff are in All Retail too, so compare the ranks for each policy type.',
      how: [['go', 'pk'], ['act', 'Add'], ['set', 'group', 'Seasonal Staff'], ['set', 'pack', 'Frontline worker'], ['set', 'r0', '3'], ['set', 'r1', '1'], ['set', 'r2', '1'], ['set', 'r3', '1'], ['save']] },
  ],
  keep: [{ t: 'Mona keeps Executive Meetings, and Liam keeps Pilot Recording.', test: s => got(s, 'Mona Haddad').p === 'Executive Meetings' && got(s, 'Liam Chen').p === 'Pilot Recording' },
    { t: 'the settings of the meeting policies that existed before.', test: s => policies.state.mp.every(p => { const x = s.mp.find(y => y.name === p.name); return !!x && x.rec === p.rec && x.lobby === p.lobby; }) }],
};

/* ---------- 4. Three partners ---------- */
const ANYDOM = 'Allow all external domains', ONLYDOM = 'Allow only specific external domains', NOTDOM = 'Block only specific external domains', NODOM = 'Block all external domains';
const INVANY = 'Allow invitations to be sent to any domain', INVNOT = 'Deny invitations to the specified domains', INVONLY = 'Allow invitations only to the specified domains';
const DEF = 'Default settings', OK = 'Allow access', NO = 'Block access', O365 = 'Allow access: Office 365', APPS = 'Allow access: all applications', BAD = 'tailwind.example';
const org = (s, d) => s.orgs.find(o => eq(o.dom, d)), collabIn = (s, d) => { const o = org(s, d); return !o || (o.ci !== NO && o.cia !== NO); };
const person = (name, mail, type = 'Guest') => ({ name, mail, type, tp: type === 'Guest' ? '' : name === 'Ines Costa' ? 'Project Leads' : ALL });
const invited = (s, d) => (s.collab.mode === INVANY || (s.collab.mode === INVNOT ? !words(s.collab.doms).includes(d) : words(s.collab.doms).includes(d))) && collabIn(s, d);
const tab = k => o => (o[k] === DEF && o[`${k}a`] === DEF ? 'Default' : o[k] === NO && o[`${k}a`] === NO ? 'Blocked' : `Users: ${o[k]}. Applications: ${o[`${k}a`]}`.replace(/Allow access: /g, '')), INB = ['ci', 'cia', 'di', 'dia'], OUT = ['co', 'coa', 'do', 'doa'], isErik = u => eq(u.mail, 'erik.holm@litware.com');
const partners = {
  id: 'lab-partners', title: 'One guest, one shared channel, one goodbye', obj: '1-4c', mins: 15, portal: 'Admin centers',
  brief: 'Contoso builds its web shop with Litware and Fabrikam. The agency Tailwind lost the contract. Last week an administrator closed several doors in a hurry, and since then no guest gets in.',
  state: {
    users: [person('Ines Costa', 'ines.costa@contoso.com', 'Member'), person('Hugo Martin', 'hugo.martin@contoso.com', 'Member'), person('Farid Nasser', 'farid.nasser@contoso.com', 'Member'), person('Pat Jensen', 'pat@fabrikam.com'), person('Lena Vogel', 'lena@litware.com'), person('Max Stone', `max@${BAD}`)],
    teams: [{ name: 'Project Falcon', about: 'Launch of the web shop', ch: 'General (standard), Design (standard), Suppliers (shared)', owners: ['Ines Costa'], members: ['Hugo Martin', 'Farid Nasser', 'Pat Jensen', 'Lena Vogel'] }, { name: 'Marketing', about: 'Campaigns and brand', ch: 'General (standard), Campaigns (standard)', owners: ['Ines Costa'], members: ['Hugo Martin', 'Max Stone'] }, { name: 'Summer Sale 2025', about: 'Finished in September 2025', ch: 'General (standard)', owners: ['Hugo Martin'], members: ['Ines Costa', 'Max Stone'] }],
    tp: [{ name: ALL, create: true, invite: false, join: true }, { name: 'Project Leads', create: true, invite: false, join: true }],
    guest: { on: false, call: true, meet: true }, ext: { mode: ONLYDOM, doms: `fabrikam.com, litware.com, ${BAD}` },
    collab: { who: 'Member users and specific admin roles', mode: INVANY, doms: '' },
    orgs: [{ name: 'Litware', dom: 'litware.com', ci: NO, cia: NO, di: DEF, dia: DEF, co: DEF, coa: DEF, do: DEF, doa: DEF, mfa: false, dev: false, hyb: false }],
  },
  nav: [['Teams admin center', [['teams', 'Manage teams'], ['tp', 'Teams policies'], ['people', 'Manage users'], ['guest', 'Guest access'], ['ext', 'External access']]], ['Microsoft Entra admin center', [['users', 'Users'], ['collab', 'External collaboration settings'], ['xt', 'Cross-tenant access settings']]]],
  start: 'teams',
  pages: {
    teams: { title: 'Manage teams', list: { from: 'teams', name: 'name', cols: [['Name', 'name'], ['Description', 'about'], ['Channels', 'ch']] }, row: { html: (t, s) => `<p><b>Owners:</b> ${names(t.owners)}</p><p><b>Members:</b> ${names(t.members.map(m => (s.users.find(u => u.name === m)?.type === 'Guest' ? `${m} (guest)` : m)))}</p>`, acts: [{ l: 'Members', blade: 'members' }] } },
    tp: { title: 'Teams policies', list: { from: 'tp', name: 'name', cols: [['Name', 'name'], ['Create shared channels', 'create'], ['Invite external users to shared channels', 'invite'], ['Join external shared channels', 'join']] }, row: { acts: [{ l: 'Edit', blade: 'tp' }] } },
    people: { title: 'Manage users', text: 'The Teams policy of a guest is not listed, because these policies are for your own people.', list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['User type', 'type'], ['Teams policy', u => u.tp || 'None']] }, row: { acts: [{ l: 'Edit policies', blade: 'person', when: u => u.type === 'Member' }] } },
    guest: { title: 'Guest access', form: 'guest' }, ext: { title: 'External access', form: 'ext' }, collab: { title: 'External collaboration settings', form: 'collab' },
    users: { title: 'Users', acts: [{ l: 'Invite external user', blade: 'invite' }], list: { from: 'users', name: 'name', cols: [['Display name', 'name'], ['Email', 'mail'], ['User type', 'type']] },
      row: { html: (u, s) => `<p><b>Teams:</b> ${names(s.teams.filter(t => [...t.owners, ...t.members].includes(u.name)).map(t => t.name))}</p>`, acts: [{ l: 'Delete user', do: (u, s) => { drop(s.users, u); s.teams.forEach(t => { t.members = t.members.filter(m => m !== u.name); t.owners = t.owners.filter(m => m !== u.name); }); return `${u.name} is deleted, and loses every team and shared file. You can restore the account for 30 days.`; } }] } },
    xt: { title: 'Cross-tenant access settings', text: 'Default settings, for every organization that has no settings of its own: <b>B2B collaboration</b> is allowed, and <b>B2B direct connect</b> is blocked, both inbound and outbound.', acts: [{ l: 'Add organization', blade: 'org' }],
      list: { from: 'orgs', name: 'name', empty: 'All organizations follow the default settings.', cols: [['Name', 'name'], ['Domain', 'dom'], ['Inbound: B2B collaboration', tab('ci')], ['Inbound: B2B direct connect', tab('di')], ['Outbound: B2B direct connect', tab('do')], ['Trust settings', o => [o.mfa && 'MFA', o.dev && 'Compliant devices', o.hyb && 'Hybrid joined devices'].filter(Boolean).join(', ') || 'None']] },
      row: { acts: [{ l: 'Inbound access', blade: 'inb' }, { l: 'Outbound access', blade: 'outb' }, { l: 'Remove', do: (r, s) => { drop(s.orgs, r); return `${r.name} follows the default settings again.`; } }] } },
  },
  blades: (() => {
    const pair = ([a, b, c, d], who) => [{ t: 'B2B collaboration', f: [{ k: a, l: `${who}, as guests`, type: 'pick', o: [DEF, OK, NO] }, { k: b, l: 'Applications for guests', type: 'pick', o: [DEF, O365, APPS, NO] }] }, { t: 'B2B direct connect', f: [{ k: c, l: `${who}, in shared channels`, type: 'pick', o: [DEF, OK, NO] }, { k: d, l: 'Applications in shared channels', type: 'pick', o: [DEF, O365, APPS, NO] }] }];
    const clash = ([a, b, c, d]) => v => ([[a, b], [c, d]].some(([x, y]) => (v[x] === OK && v[y] === NO) || (v[x] === NO && v[y].startsWith(OK))) ? 'Users and applications must agree. You cannot allow one and block the other.' : '');
    const doms = show => ({ k: 'doms', l: 'Domains', type: 'text', help: 'Commas between the domains.', show });
    return {
      members: { title: 'Members', steps: [{ t: 'Members', f: [{ k: 'members', l: 'Members of this team', type: 'many', opt: true, o: s => s.users.map(u => u.name) }] }], check: (v, s, t) => { const fresh = v.members.filter(m => !t.members.includes(m) && s.users.find(u => u.name === m)?.type === 'Guest'); return fresh.length && !s.guest.on ? 'You cannot add a guest while guest access is off in Teams.' : v.members.some(m => t.owners.includes(m)) ? 'An owner is in the team already.' : ''; } },
      tp: { title: 'Edit Teams policy', steps: [{ t: 'Policy', f: [{ k: 'create', l: 'Create shared channels', type: 'toggle' }, { k: 'invite', l: 'Invite external users to shared channels', type: 'toggle' }, { k: 'join', l: 'Join external shared channels', type: 'toggle' }] }] },
      person: { title: 'Edit user policies', save: 'Apply', steps: [{ t: 'Policies', f: [{ k: 'tp', l: 'Teams policy', type: 'pick', o: s => s.tp.map(p => p.name) }] }] },
      guest: { title: 'Guest access', bind: 'guest', steps: [{ t: 'Guest access', f: [{ k: 'on', l: 'Guest access', type: 'toggle' }, { k: 'call', l: 'Make private calls', type: 'toggle', show: v => v.on }, { k: 'meet', l: 'Meet now in channels', type: 'toggle', show: v => v.on }] }] },
      ext: { title: 'External access: Organization settings', text: 'For chats, calls, and meetings with people who keep their own account.', bind: 'ext', steps: [{ t: 'Teams users in external organizations', f: [{ k: 'mode', l: 'Choose which external domains your users have access to', type: 'pick', o: [ANYDOM, ONLYDOM, NOTDOM, NODOM] }, doms(v => v.mode === ONLYDOM || v.mode === NOTDOM)] }] },
      collab: { title: 'External collaboration settings', bind: 'collab', steps: [{ t: 'Settings', f: [{ k: 'who', l: 'Guest invite settings', type: 'pick', o: ['Anyone, including guests and non-admins', 'Member users and specific admin roles', 'Only specific admin roles', 'No one'] }, { k: 'mode', l: 'Collaboration restrictions', type: 'pick', o: [INVANY, INVNOT, INVONLY] }, doms(v => v.mode === INVNOT || v.mode === INVONLY)] }] },
      invite: { title: 'Invite external user', into: 'users', save: 'Invite', steps: [{ t: 'Basics', f: [{ k: 'mail', l: 'Email', type: 'text' }, { k: 'name', l: 'Display name', type: 'text' }] }], done: 'The invitation is sent, and the guest account is in the directory.', after: (s, v) => { v.type = 'Guest'; v.tp = ''; },
        check: (v, s) => { const d = norm(v.mail).split('@')[1]; return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm(v.mail)) ? 'Enter a full email address.' : s.users.some(u => eq(u.mail, v.mail) || eq(u.name, v.name)) ? 'This person is in the directory already.' : s.collab.who === 'No one' ? 'The invitation failed. Nobody may invite guests.' : !invited(s, d) ? `The invitation failed. A setting in Entra does not allow guests from ${d}.` : ''; } },
      org: { title: 'Add organization', into: 'orgs', save: 'Add', steps: [{ t: 'Organization', f: [{ k: 'dom', l: 'Tenant ID or domain name', type: 'text' }] }], done: 'The organization is added. It follows the default settings until you change them.',
        check: (v, s) => (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(norm(v.dom)) ? 'Enter a domain name, such as contoso.com.' : org(s, v.dom) ? 'This organization is in the list already.' : ''), after: (s, v) => { const n = norm(v.dom).split('.')[0]; Object.assign(v, { dom: norm(v.dom), name: n[0].toUpperCase() + n.slice(1), mfa: false, dev: false, hyb: false }); [...INB, ...OUT].forEach(k => { v[k] = DEF; }); } },
      inb: { title: 'Inbound access settings', text: 'For people of this organization who come to Contoso.', check: clash(INB), steps: [...pair(INB, 'External users and groups'), { t: 'Trust settings', f: [{ k: 'mfa', l: 'Trust multifactor authentication from Microsoft Entra tenants', type: 'toggle' }, { k: 'dev', l: 'Trust compliant devices', type: 'toggle' }, { k: 'hyb', l: 'Trust Microsoft Entra hybrid joined devices', type: 'toggle' }] }] },
      outb: { title: 'Outbound access settings', text: 'For Contoso people who go to this organization.', check: clash(OUT), steps: pair(OUT, 'Users and groups') },
    };
  })(),
  tasks: [
    { t: '<b>Litware</b> works in the whole team <b>Project Falcon</b>, with all its files. Let Lena in again, and add a new guest: <b>Erik Holm</b>, erik.holm@litware.com.', obj: '1-4b', test: s => { const e = s.users.find(isErik), t = s.teams.find(x => x.name === 'Project Falcon'); return s.guest.on && collabIn(s, 'litware.com') && e?.type === 'Guest' && t.members.includes(e.name) && t.members.includes('Lena Vogel'); },
      why: 'A guest passes several gates, and the strictest one wins. Here, Teams had closed the door for all guests, and Entra had closed it for Litware.', hint: 'Two settings from last week are in the way, one in each admin center. Then Erik needs an account and a place in the team.',
      how: [['go', 'guest'], ['set', 'on', true], ['save'], ['go', 'xt'], ['row', 'Litware'], ['act', 'Inbound access'], ['set', 'ci', OK], ['set', 'cia', APPS], ['save'], ['go', 'users'], ['act', 'Invite external user'], ['set', 'mail', 'erik.holm@litware.com'], ['set', 'name', 'Erik Holm'], ['save'], ['go', 'teams'], ['row', 'Project Falcon'], ['act', 'Members'], ['set', 'members', ['Hugo Martin', 'Farid Nasser', 'Pat Jensen', 'Lena Vogel', 'Erik Holm']], ['save']] },
    { t: 'Everybody at <b>Fabrikam</b> may join Contoso\'s <b>shared channels</b>, with their own account and the MFA (multifactor authentication) they did at home. No other company, no trust for their devices, and Contoso people do not go to Fabrikam.', obj: '1-4c', test: s => { const o = org(s, 'fabrikam.com'); return !!o && o.di === OK && o.dia === O365 && o.mfa === true && !o.dev && !o.hyb && o.do !== OK && s.orgs.every(x => x === o || x.di !== OK); },
      why: 'B2B direct connect is blocked by default. Only inbound opens here, because Fabrikam people come to us. They have no account at Contoso, so they cannot register for MFA here. Fabrikam must still open its outbound side.', hint: 'Fabrikam needs settings of its own. Ask who travels, and where to. Which application stands for Teams and SharePoint? And who accepts their MFA?',
      how: [['go', 'xt'], ['act', 'Add organization'], ['set', 'dom', 'fabrikam.com'], ['save'], ['row', 'Fabrikam'], ['act', 'Inbound access'], ['set', 'di', OK], ['set', 'dia', O365], ['set', 'mfa', true], ['save']] },
    { t: '<b>Ines</b> wants to add Fabrikam people to the channel Suppliers, but Teams refuses. Change that for Ines. <b>People with the org-wide default policy</b> must still not invite outsiders.', obj: '1-4c', test: s => { const p = s.tp.find(x => x.name === s.users.find(u => u.name === 'Ines Costa')?.tp); return !!p && p.name !== ALL && p.create && p.invite && !s.tp.find(x => x.name === ALL).invite && s.users.filter(u => u.type === 'Member' && u.name !== 'Ines Costa').every(u => u.tp === ALL); },
      why: 'Entra opens the door between the companies. The Teams policy decides who may use it for a shared channel. Ines has a custom policy, so only that one counts.', hint: 'Look up which Teams policy Ines has. Then read the three switches for shared channels in it.',
      how: [['go', 'tp'], ['row', 'Project Leads'], ['act', 'Edit'], ['set', 'invite', true], ['save']] },
    { t: '<b>Tailwind</b> (tailwind.example) is out: no more <b>chats</b>, and no new <b>guest invitations</b>. Change nothing for all other companies.', obj: '1-4a', test: s => s.ext.mode === ONLYDOM && same(words(s.ext.doms), ['fabrikam.com', 'litware.com']) && !invited(s, BAD) && s.collab.mode !== INVONLY && (s.collab.mode === INVANY || same(words(s.collab.doms), [BAD])),
      why: 'Chats and guest invitations have separate lists, and one does not know the other. In an allow list, you block a company by taking it out.', hint: 'You need one change in each admin center. In Teams, see what kind of list is there now. If you change the kind, what happens to all other companies?',
      how: [['go', 'ext'], ['set', 'doms', 'fabrikam.com, litware.com'], ['save'], ['go', 'collab'], ['set', 'mode', INVNOT], ['set', 'doms', BAD], ['save']] },
    { t: 'Somebody from <b>Tailwind</b> still has access to teams and shared files. End <b>all</b> of it.', obj: '1-4b', test: s => !s.users.some(u => u.mail.endsWith(BAD)),
      why: 'A block list only stops new invitations. Removing a guest from teams leaves the account and its shared files. Deleting the account ends everything, and you can restore it for 30 days.', hint: 'Look for the address in the user list. Does taking the person out of one team end everything?',
      how: [['go', 'users'], ['row', 'Max Stone'], ['act', 'Delete user']] },
  ],
  keep: [{ t: 'Pat and Lena must stay guests in Project Falcon.', test: s => ['Pat Jensen', 'Lena Vogel'].every(n => s.users.some(u => u.name === n) && s.teams[0].members.includes(n)) },
    { t: 'your own people must stay, with their place in their teams.', test: s => partners.state.teams.every((t, i) => [...t.owners, ...t.members].filter(m => partners.state.users.find(u => u.name === m).type === 'Member').every(m => [...s.teams[i].owners, ...s.teams[i].members].includes(m))) },
    { t: 'your members must still be able to invite guests, but guests must not.', test: s => s.collab.who === 'Member users and specific admin roles' }],
};

export default [barriers, life, policies, partners];
