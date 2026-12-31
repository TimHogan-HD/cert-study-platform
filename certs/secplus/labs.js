// Admin labs of Security+. The screens are made up and belong to no vendor. The format is described in js/labs.js.
// The company is Birchline Books, and in every lab today is Monday, December 21, 2026.
const pick = (k, l, o, x) => ({ k, l, type: 'pick', o, ...x }), many = (k, l, o, x) => ({ k, l, type: 'many', o, ...x });
const text = (k, l, x) => ({ k, l, type: 'text', ...x }), tog = (k, l, x) => ({ k, l, type: 'toggle', ...x });
const form = (title, f, x) => ({ title, steps: [{ t: title, f }], ...x });
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const T = (head, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const UL = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const by = (list, name) => list.find(x => x.name === name);

/* ---------- 1: access review ---------- */
const G = ['All staff', 'Store checkout', 'Weekend shift', 'Warehouse stock', 'Shipping labels', 'Fire wardens', 'Sales orders', 'Finance folder', 'Refund approvers', 'Help desk'];
const access = {
  id: 'lab-access-review', title: 'Clean up access after a job change', obj: '4-5a', mins: 15, portal: 'Birchline directory',
  brief: 'Today is December 21, 2026. One person changed jobs, one has left, one will leave soon, and nobody has checked the service accounts for a year. Bring the access back to what is needed.',
  state: {
    users: [
      { name: 'Sam Keller', job: 'Warehouse', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Store checkout', 'Weekend shift', 'Fire wardens', 'Warehouse stock'] },
      { name: 'Jonas Weber', job: 'Sales', on: true, last: 'Yesterday, from a phone', sessions: 2, ends: 'No end date', groups: ['All staff', 'Sales orders'] },
      { name: 'Iris Cole', job: 'Store checkout', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Store checkout', 'Weekend shift'] },
      { name: 'Lena Ortiz', job: 'Sales', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Sales orders', 'Finance folder'] },
      { name: 'Dana Whitfield', job: 'Accounts payable', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Finance folder'] },
      { name: 'Grace Lin', job: 'HR', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Finance folder'] },
      { name: 'Theo Novak', job: 'Finance director', on: true, last: 'Today', sessions: 1, ends: 'No end date', groups: ['All staff', 'Finance folder'] },
    ],
    svc: [
      { name: 'svc-backup', on: true, last: 'Today, 02:00', owner: 'Marcus Bell', note: 'Backup server BK-01 signs in every night.' },
      { name: 'svc-yearend', on: true, last: 'January 4, 2026', owner: 'Theo Novak', note: 'Closes the books once a year. The next run is January 4, 2027.' },
      { name: 'svc-labels', on: true, last: 'March 12, 2026', owner: 'None', note: 'Was made for the label server. That server was scrapped on March 13, 2026.' },
      { name: 'svc-scan', on: true, last: 'December 19, 2026', owner: 'Priya Raman', note: 'The vulnerability scanner signs in every Saturday.' },
    ],
    groups: [
      ['All staff', 'Intranet, own mailbox', ''], ['Store checkout', 'Tills in the stores', ''], ['Weekend shift', 'Saturday calendar', 'Refund approvers'], ['Refund approvers', 'Approve refunds up to $500', ''],
      ['Warehouse stock', 'Change stock numbers', ''], ['Shipping labels', 'Print shipping labels', ''], ['Fire wardens', 'Emergency phone list. HR names these people, whatever their job is', ''], ['Sales orders', 'Orders and customer list', ''], ['Finance folder', 'Invoices and salaries', ''], ['Help desk', 'Reset passwords', ''],
    ].map(([name, gives, inside]) => ({ name, gives, inside })),
    review: [
      { name: 'Dana Whitfield', answer: 'Still needed: pays the invoices.', decision: '' }, { name: 'Theo Novak', answer: 'Still needed: the owner of the folder.', decision: '' },
      { name: 'Lena Ortiz', answer: 'Not needed. It was for one project in May.', decision: '' }, { name: 'Grace Lin', answer: 'No answer.', decision: '' },
    ],
    applied: false,
  },
  nav: [['People', [['hr', 'News from HR'], ['users', 'User accounts'], ['groups', 'Groups'], ['jobs', 'Access by job']]], ['Checks', [['svc', 'Service accounts'], ['review', 'Access review']]]],
  start: 'hr',
  pages: {
    hr: { title: 'News from HR', html: () => T(['Person', 'What changed', 'From'], [['Sam Keller', 'Moved from the store checkout to the warehouse', 'December 1, 2026'], ['Jonas Weber', 'Left the company', 'Last day was December 18, 2026'], ['Iris Cole', 'Will leave the company', 'Last day is January 15, 2027']]) },
    users: {
      title: 'User accounts', list: { from: 'users', name: 'name', cols: [['Name', 'name'], ['Job', 'job'], ['Status', r => (r.on ? 'Active' : 'Disabled')], ['Last sign-in', 'last']] },
      row: {
        html: r => `<dl class="po-dl"><div><dt>Groups</dt><dd>${r.groups.join(', ') || 'None'}</dd></div><div><dt>Open sessions</dt><dd>${r.sessions}</dd></div><div><dt>Account ends</dt><dd>${r.ends}</dd></div></dl>`,
        acts: [
          { l: 'Edit groups', blade: 'groups' }, { l: 'Set end date', blade: 'ends' },
          { l: 'Disable account', when: r => r.on, do: r => { r.on = false; return `${r.name} can't sign in any more. Sessions that are open now stay open.`; } },
          { l: 'Enable account', when: r => !r.on, do: r => { r.on = true; return `${r.name} can sign in again.`; } },
          { l: 'End all sessions', do: r => { if (r.on) return 'The sessions were ended. The devices have signed in again with the saved password.'; r.sessions = 0; return 'All sessions are ended.'; } },
          { l: 'Delete account', do: (r, s) => { s.users.splice(s.users.indexOf(r), 1); return `${r.name} is deleted, with mailbox and files. This can't be undone.`; } }],
      },
    },
    groups: { title: 'Groups', text: 'A group can be a member of another group. Its people then get the rights of both.', html: s => T(['Group', 'What it gives', 'Is a member of'], s.groups.map(g => [g.name, g.gives, g.inside || 'No other group'])) },
    jobs: { title: 'Access by job', text: 'The managers approved this list. Everything else needs a reason of its own.', html: () => T(['Job', 'Groups'], [['Store checkout', 'All staff, Store checkout, and for Saturdays Weekend shift'], ['Warehouse', 'All staff, Warehouse stock, Shipping labels'], ['Sales', 'All staff, Sales orders'], ['Accounts payable', 'All staff, Finance folder'], ['HR', 'All staff']]) },
    svc: {
      title: 'Service accounts', list: { from: 'svc', name: 'name', cols: [['Account', 'name'], ['Status', r => (r.on ? 'Active' : 'Disabled')], ['Last sign-in', 'last'], ['Owner', 'owner']] },
      row: { html: r => `<p>${r.note}</p>`, acts: [
        { l: 'Disable account', when: r => r.on, do: r => { r.on = false; return `${r.name} is disabled. You can enable it again.`; } }, { l: 'Enable account', when: r => !r.on, do: r => { r.on = true; return `${r.name} is active again.`; } },
        { l: 'Delete account', do: (r, s) => { s.svc.splice(s.svc.indexOf(r), 1); return `${r.name} is deleted. This can't be undone.`; } }] },
    },
    review: {
      title: 'Access review: Finance folder', text: 'Theo Novak owns this folder and was asked about each member. The review ended on December 18. <b>Company policy:</b> a right that nobody confirms in time is removed.',
      acts: [{ l: 'Apply the decisions', do: (r, s) => { if (s.review.some(x => !x.decision)) return 'Not applied. At least one person has no decision yet.'; for (const x of s.review) { const u = by(s.users, x.name); if (u) u.groups = x.decision === 'Remove' ? u.groups.filter(g => g !== 'Finance folder') : [...new Set([...u.groups, 'Finance folder'])]; } s.applied = true; return 'The decisions are applied and recorded.'; } }],
      list: { from: 'review', name: 'name', cols: [['Member', 'name'], ['Answer of the owner', 'answer'], ['Decision', r => r.decision || 'Open']] },
      row: { acts: [{ l: 'Keep the right', do: r => { r.decision = 'Keep'; return 'Noted. It counts when you apply the decisions.'; } }, { l: 'Remove the right', do: r => { r.decision = 'Remove'; return 'Noted. It counts when you apply the decisions.'; } }] },
    },
  },
  blades: {
    groups: form('Edit groups', [many('groups', 'Member of', G)]),
    ends: form('Set end date', [pick('ends', 'The account works until the end of', ['No end date', 'December 31, 2026', 'January 8, 2027', 'January 15, 2027', 'January 31, 2027'])]),
  },
  tasks: [
    { t: '<b>Sam Keller</b> has a new job. Sam gets what the <b>new job</b> needs, and keeps nothing of the old one.', obj: '4-5a', test: s => same(by(s.users, 'Sam Keller')?.groups || [], ['All staff', 'Warehouse stock', 'Shipping labels', 'Fire wardens']),
      why: 'Weekend shift looked harmless, but it was a member of Refund approvers. Rights through a second group are easy to miss.', hint: 'Compare the groups of Sam with the list Access by job. For each group that is left over, read on the page Groups what it gives, and to whom.',
      how: [['go', 'users'], ['row', 'Sam Keller'], ['act', 'Edit groups'], ['set', 'groups', ['All staff', 'Warehouse stock', 'Shipping labels', 'Fire wardens']], ['save']] },
    { t: 'The person who <b>has left</b> must have no access from now on, on <b>any device</b>. The manager still needs the files.', obj: '4-5a', test: s => { const u = by(s.users, 'Jonas Weber'); return !!u && !u.on && !u.sessions; },
      why: 'Disabling stops new sign-ins, and ending the sessions stops the phone that was still signed in. Files and history stay.', hint: 'Look at the status, and also at the open sessions. The order of the two steps matters. If the account is gone, so are the files: start over.',
      how: [['go', 'users'], ['row', 'Jonas Weber'], ['act', 'Disable account'], ['act', 'End all sessions']] },
    { t: 'Somebody leaves <b>next month</b>. Let the account stop <b>by itself</b> after the last day, and not earlier.', obj: '4-5a', test: s => { const u = by(s.users, 'Iris Cole'); return !!u && u.on && u.ends === 'January 15, 2027'; },
      why: 'An end date is a technical policy that enforces the written one. Nobody has to remember it.', hint: 'HR names the last day. The person still has to work until then.', how: [['go', 'users'], ['row', 'Iris Cole'], ['act', 'Set end date'], ['set', 'ends', 'January 15, 2027'], ['save']] },
    { t: 'One <b>service account</b> has no job any more. Take it out of use, in a way that you can <b>undo</b>.', obj: '4-5a', test: s => { const a = by(s.svc, 'svc-labels'); return !!a && !a.on; },
      why: 'It had no owner and no system, so nobody would notice if a stranger used it. Disable first, and delete later when nothing breaks.', hint: 'The oldest sign-in alone proves nothing. Open each account and read what it is for. If you deleted it, start over.', how: [['go', 'svc'], ['row', 'svc-labels'], ['act', 'Disable account']] },
    { t: 'Finish the review of the <b>Finance folder</b>: a recorded decision for <b>every member</b>, and rights that match it.', obj: '4-5a',
      test: s => s.applied && s.review.every(x => x.decision === (['Dana Whitfield', 'Theo Novak'].includes(x.name) ? 'Keep' : 'Remove')) && s.users.every(u => u.groups.includes('Finance folder') === ['Dana Whitfield', 'Theo Novak'].includes(u.name)),
      why: 'The owner decides, because the owner knows the work. No answer means remove. Otherwise silence keeps every old right alive.', hint: 'Follow the answer of the owner. What does the policy say when there is none? A decision changes nothing until it is applied.',
      how: [['go', 'review'], ['row', 'Dana Whitfield'], ['act', 'Keep the right'], ['go', 'review'], ['row', 'Theo Novak'], ['act', 'Keep the right'], ['go', 'review'], ['row', 'Lena Ortiz'], ['act', 'Remove the right'], ['go', 'review'], ['row', 'Grace Lin'], ['act', 'Remove the right'], ['go', 'review'], ['act', 'Apply the decisions']] },
  ],
  keep: [
    { t: 'the service accounts that are still used must stay active.', test: s => ['svc-backup', 'svc-yearend', 'svc-scan'].every(n => by(s.svc, n)?.on) },
    { t: 'people who still work here must be able to sign in.', test: s => ['Sam Keller', 'Iris Cole', 'Lena Ortiz', 'Dana Whitfield', 'Grace Lin', 'Theo Novak'].every(n => { const u = by(s.users, n); return u?.on && (n === 'Iris Cole' || u.ends === 'No end date'); }) },
    { t: 'Lena and Iris must keep the groups of their jobs.', test: s => by(s.users, 'Lena Ortiz')?.groups.includes('Sales orders') && by(s.users, 'Iris Cole')?.groups.includes('Store checkout') },
  ],
};

/* ---------- 2: mobile devices ---------- */
const healthy = (d, p) => parseFloat(d.ver) >= +p.minVer && d.pin >= +p.pin && (!p.enc || d.enc) && (!p.root || !d.root);
const dataOf = (d, s) => (d.wiped ? 'Removed' : healthy(d, s.policy) ? 'Allowed' : s.policy.fail === 'Block company data' ? 'Blocked' : 'Allowed, with a warning');
const APPS = ['Checkout', 'Stock count', 'Management agent', 'Free Flashlight', 'Video stream', 'Card game'];
const mobile = {
  id: 'lab-mobile', title: 'Enroll and harden phones and tablets', obj: '4-1b', mins: 15, portal: 'Device management',
  brief: 'Birchline Books now lets phones read company email. The rules are loose, the store tablets run games, and three people have just called about a missing phone.',
  state: {
    devices: [
      { name: 'PH-SALES-01', user: 'Lena Ortiz', own: 'Company', ver: '16.2', pin: 6, enc: true, root: false },
      { name: 'PH-HR-PRIV', user: 'Grace Lin', own: 'Private', ver: '15.4', pin: 6, enc: true, root: false },
      { name: 'PH-WH-01', user: 'Sam Keller', own: 'Company', ver: '13.1', pin: 6, enc: true, root: false },
      { name: 'PH-DEV-PRIV', user: 'Nora Patel', own: 'Private', ver: '16.2', pin: 8, enc: true, root: true },
      { name: 'PH-ACCT-01', user: 'Dana Whitfield', own: 'Company', ver: '16.0', pin: 6, enc: true, root: false },
    ].map(d => ({ ...d, locked: false, wiped: '' })),
    wait: [
      { name: 'Request 118', user: 'Omar Reyes', serial: 'BB-44710', note: 'Company phone' }, { name: 'Request 119', user: 'Omar Reyes', serial: 'BB-47410', note: 'Company phone' }, { name: 'Request 120', user: 'Ada Brooks', serial: 'KX-90233', note: 'Company phone, urgent' },
    ],
    policy: { pin: '4', lock: '30 minutes', minVer: '12', enc: false, root: false, fail: 'Send a warning only' },
    tablet: { mode: 'Block list: everything runs, except these', by: 'File hash: exactly this file', apps: ['Card game'] },
  },
  nav: [['Devices', [['devices', 'All devices'], ['wait', 'Waiting for approval'], ['stock', 'Purchased devices']]], ['Rules', [['standard', 'Mobile standard'], ['policy', 'Compliance policy'], ['usage', 'Apps on store tablets'], ['tablet', 'Tablet app control']]], ['Help desk', [['calls', 'Calls today']]]],
  start: 'devices',
  pages: {
    devices: {
      title: 'All devices', list: { from: 'devices', name: 'name', cols: [['Device', 'name'], ['User', 'user'], ['Owner', 'own'], ['Company data', dataOf]] },
      row: {
        html: r => `<dl class="po-dl">${[['System version', r.ver], ['PIN length', r.pin], ['Storage encrypted', r.enc ? 'Yes' : 'No'], ['Jailbroken or rooted', r.root ? 'Yes' : 'No'], ['Last command', r.wiped || (r.locked ? 'Remote lock' : 'None')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`,
        acts: [
          { l: 'Remote lock', when: r => !r.wiped, do: r => { r.locked = true; return 'The screen is locked. Only the PIN of the user opens it.'; } },
          { l: 'Selective wipe', when: r => !r.wiped, do: r => { r.wiped = 'Selective wipe'; return 'Company mail, files, and apps are removed. Everything private is still there. This can\'t be undone.'; } },
          { l: 'Full wipe', when: r => !r.wiped, do: r => { r.wiped = 'Full wipe'; return 'The whole device is reset, with all photos and apps. This can\'t be undone.'; } }],
      },
    },
    wait: {
      title: 'Waiting for approval', text: 'After approval, the device obeys your rules and gets company data.', list: { from: 'wait', name: 'name', empty: 'No open requests.', cols: [['Request', 'name'], ['Name given', 'user'], ['Serial number', 'serial'], ['Comment', 'note']] },
      row: { acts: [
        { l: 'Approve as company device', do: (r, s) => { s.wait.splice(s.wait.indexOf(r), 1); s.devices.push({ name: `PH-${r.serial}`, user: r.user, own: 'Company', ver: '16.2', pin: 6, enc: true, root: false, locked: false, wiped: '', serial: r.serial }); return `${r.serial} is enrolled.`; } },
        { l: 'Reject', do: (r, s) => { s.wait.splice(s.wait.indexOf(r), 1); s.rejected = [...s.rejected || [], r.serial]; return `${r.serial} is rejected.`; } }] },
    },
    stock: { title: 'Purchased devices', text: 'From the last order, delivered on December 17, 2026.', html: () => T(['Serial number', 'For', 'State'], [['BB-44710', 'Omar Reyes', 'Handed out today'], ['BB-44711', 'Marcus Bell', 'Still in the box'], ['BB-44712', 'Spare', 'Still in the box']]) },
    standard: { title: 'Mobile standard', text: 'Approved by Marcus Bell, IT manager.', html: () => UL(['PIN: <b>6 digits</b>, so that private phones can follow it too.', 'The screen locks after <b>5 minutes</b>.', 'System version: <b>15 or newer</b>. The maker no longer repairs older ones.', 'Storage is <b>encrypted</b>.', '<b>No</b> jailbroken or rooted devices.', 'A device that fails gets <b>no company data</b> until it is repaired.']) },
    policy: { title: 'Compliance policy', form: 'policy' },
    usage: { title: 'Apps on store tablets', text: 'What the tablets at the three checkouts ran last week.', html: () => T(['App', 'What it does', 'Updates'], [['Checkout', 'Sells books. The store needs it', 'Every two weeks'], ['Stock count', 'Counts the shelves. The store needs it', 'Each month'], ['Management agent', 'Brings your rules to the tablet, and reports back', 'Each month'], ['Free Flashlight', 'Nobody knows who installed it. It reads the contacts', 'Unknown'], ['Video stream', 'Films, on Sundays', 'Each week']]) },
    tablet: { title: 'Tablet app control', form: 'tablet' },
    calls: { title: 'Calls today', html: () => T(['Who', 'What they said'], [['Lena Ortiz', '"I left <b>PH-SALES-01</b> in a taxi. The driver doesn\'t have it. It is still online, and the mail with customer data is on it."'], ['Grace Lin', '"My own phone, <b>PH-HR-PRIV</b>, was stolen on the train. If the police find it, I want my family photos back."'], ['Sam Keller', '"I can\'t find <b>PH-WH-01</b>. It is somewhere in the warehouse, I used it an hour ago. I\'m looking for it now."']]) },
  },
  blades: {
    policy: form('Compliance policy', [
      pick('pin', 'Shortest PIN', ['4', '6', '8', '12']), pick('lock', 'Lock the screen after', ['1 minute', '5 minutes', '15 minutes', '30 minutes']), pick('minVer', 'Lowest system version', ['12', '14', '15', '16', '17']),
      tog('enc', 'Require encrypted storage'), tog('root', 'Refuse jailbroken and rooted devices'), pick('fail', 'When a device fails', ['Send a warning only', 'Block company data', 'Full wipe at once'])], { bind: 'policy', done: 'The policy is saved. All devices were checked again.' }),
    tablet: form('Tablet app control', [
      pick('mode', 'Kind of list', ['Block list: everything runs, except these', 'Allow list: nothing runs, except these']), many('apps', 'Apps on the list', APPS),
      pick('by', 'Recognize an app by', ['Publisher: the signature of the maker', 'File hash: exactly this file', 'Folder: anything stored in it'])], { bind: 'tablet', text: 'This rule is for the store tablets only.' }),
  },
  tasks: [
    { t: 'Omar got a <b>new company phone</b> today. Enroll it. Reject every other device that is waiting.', obj: '4-1b', test: s => s.devices.some(d => d.serial === 'BB-44710') && !s.devices.some(d => d.serial && d.serial !== 'BB-44710') && !s.wait.length,
      why: 'Anybody can type a name into a request. The serial number from your own order proves which phone it is.', hint: 'Compare the serial numbers digit by digit with what the company bought. Requests that don\'t fit should not stay open.',
      how: [['go', 'wait'], ['row', 'Request 118'], ['act', 'Approve as company device'], ['go', 'wait'], ['row', 'Request 119'], ['act', 'Reject'], ['go', 'wait'], ['row', 'Request 120'], ['act', 'Reject']] },
    { t: 'Make the compliance policy match the <b>mobile standard</b>.', obj: '4-1b', test: s => { const p = s.policy; return p.pin === '6' && p.lock === '5 minutes' && p.minVer === '15' && p.enc && p.root && p.fail === 'Block company data'; },
      why: 'Two phones lose access now: one is outdated, one is rooted. A rule that only warns would have left the data on both.', hint: 'Go through the standard line by line. It has six points, and none should be looser or stricter.',
      how: [['go', 'policy'], ['set', 'pin', '6'], ['set', 'lock', '5 minutes'], ['set', 'minVer', '15'], ['set', 'enc', true], ['set', 'root', true], ['set', 'fail', 'Block company data'], ['save']] },
    { t: 'The store tablets run only what the <b>store and IT need</b>. An app that nobody has heard of must not start, and next month\'s <b>updates</b> must not stop the checkout.', obj: '4-1b',
      test: s => s.tablet.mode.startsWith('Allow') && s.tablet.by.startsWith('Publisher') && same(s.tablet.apps, APPS.slice(0, 3)),
      why: 'An allow list stops what is unknown. The signature of the maker survives updates, and without the agent the tablet would no longer obey you.', hint: 'Which kind of list stops an app that is on no list? Then read what each app does, and how often it changes. A hash changes with every update.',
      how: [['go', 'tablet'], ['set', 'mode', 'Allow list: nothing runs, except these'], ['set', 'apps', APPS.slice(0, 3)], ['set', 'by', 'Publisher: the signature of the maker'], ['save']] },
    { t: 'Two phones are <b>really gone</b>. No company data may stay on them. What is private and not ours stays untouched.', obj: '4-1b', test: s => by(s.devices, 'PH-SALES-01').wiped === 'Full wipe' && by(s.devices, 'PH-HR-PRIV').wiped === 'Selective wipe',
      why: 'The company may reset its own phone. On a private phone, it removes only its own data.', hint: 'Read the calls of today. Who owns each phone? A wipe can\'t be undone, so if you chose the wrong one, start over.',
      how: [['go', 'devices'], ['row', 'PH-SALES-01'], ['act', 'Full wipe'], ['go', 'devices'], ['row', 'PH-HR-PRIV'], ['act', 'Selective wipe']] },
    { t: 'The third phone is probably <b>still in the building</b>. Protect it, so that its user can go on working when it turns up.', obj: '4-1b', test: s => { const d = by(s.devices, 'PH-WH-01'); return d.locked && !d.wiped; },
      why: 'A lock is quick and costs nothing if the phone turns up. If it stays missing, you can still wipe it.', hint: 'Which command protects the data without deleting anything?', how: [['go', 'devices'], ['row', 'PH-WH-01'], ['act', 'Remote lock']] },
  ],
  keep: [{ t: 'the phones of Dana and Nora are not lost, so they must not be wiped.', test: s => ['PH-ACCT-01', 'PH-DEV-PRIV'].every(n => !by(s.devices, n).wiped) }, { t: 'phones that meet the standard must keep their company data.', test: s => healthy(by(s.devices, 'PH-ACCT-01'), s.policy) && healthy(by(s.devices, 'PH-HR-PRIV'), s.policy) }],
};

/* ---------- 3: DLP ---------- */
const WAYS = ['Email to outside', 'Email inside the company', 'USB drives', 'Printing', 'Cloud uploads'];
const WHAT = ['The word "customer"', 'The word "password"', 'Any 16 digits', 'Card numbers: 16 digits with a valid checksum', 'Fingerprint of the customer export'];
// who, way, to, what, which patterns match, may it leave?
const SENT = [
  ['Lena Ortiz', 0, 'a private mailbox', 'customers-dec.xlsx, the customer export', [0, 4], 0], ['Sam Keller', 2, 'a USB drive', 'customers-dec.xlsx, the customer export', [0, 4], 0],
  ['Store Lakeview', 0, 'a supplier', 'A complaint with a full card number', [2, 3], 0], ['Dana Whitfield', 0, 'cardpay.example', 'Payment file with card numbers', [2, 3], 1],
  ['Omar Reyes', 0, 'parcels.example', 'A tracking number with 16 digits', [2], 1], ['Grace Lin', 0, 'a print shop', 'Text for a customer survey', [0], 1],
  ['Lena Ortiz', 1, 'Theo Novak', 'customers-dec.xlsx, the customer export', [0, 4], 1], ['Theo Novak', 3, 'the office printer', 'Budget for 2027', [], 1], ['Nora Patel', 4, 'the shop website', 'Photos of new books', [], 1],
];
const custRule = s => s.rules.find(r => r.name.trim().toLowerCase() === 'customer data');
const hits = r => SENT.filter(e => r.where.includes(WAYS[e[1]]) && e[4].some(i => r.what.includes(WHAT[i])) && !(r.except === 'The recipient cardpay.example' && e[2] === 'cardpay.example') && !(r.except === 'Everybody in accounts payable' && e[0] === 'Dana Whitfield') && !(r.except === 'All encrypted email' && e[2] === 'cardpay.example'));
const aimed = r => !!r && same(r.where, [WAYS[0], WAYS[2]]) && same(r.what, [WHAT[3], WHAT[4]]);
const shape = r => JSON.stringify([[...r.where].sort(), [...r.what].sort(), r.except]);
const dlp = {
  id: 'lab-dlp', title: 'Stop customer data from leaving', obj: '4-1c', mins: 15, portal: 'Data protection',
  brief: 'Last week, customer data left Birchline Books, and only luck brought it to light. Build a data loss prevention (DLP) rule that stops this. Test it first, so that it doesn\'t stop the business too.',
  state: {
    rules: [{ name: 'Passwords in email', where: [WAYS[0]], what: [WHAT[1]], except: 'None', action: 'Block', alert: 'Priya Raman', mode: 'On' }],
    report: [], tested: [], harm: false,
    files: [
      { name: 'customers-dec.xlsx', at: 'FS-01, folder Sales export', who: 'The sales team, 4 people', what: 'Customer export. The original, used every day', state: 'In place' },
      { name: 'Copy of customers-dec.xlsx', at: 'FS-01, folder Public', who: 'All staff, 60 people', what: 'Customer export. Same content as the original', state: 'In place' },
      { name: 'customer-survey.docx', at: 'FS-01, folder Public', who: 'All staff, 60 people', what: 'Empty form, no personal data', state: 'In place' },
      { name: 'cardpay-dec.csv', at: 'FS-01, folder Finance', who: 'Dana Whitfield and Theo Novak', what: 'Card payments of December', state: 'In place' },
    ],
  },
  nav: [['Find out', [['week', 'What left last week'], ['contracts', 'Allowed recipients'], ['files', 'Stored files']]], ['DLP', [['rules', 'Rules'], ['report', 'Rule report']]]],
  start: 'week',
  pages: {
    week: { title: 'What left last week', text: 'Priya went through the logs by hand and wrote down what was in each file.', html: () => T(['Who', 'Way', 'To', 'Content'], SENT.map(e => [e[0], WAYS[e[1]], e[2], e[3]])) + '<p><b>The policy says:</b> card numbers and the customer export stay inside the company, except when a contract asks for it.</p>' },
    contracts: { title: 'Allowed recipients', html: () => T(['Recipient', 'What', 'Why'], [['cardpay.example', 'Card numbers, by encrypted email', 'It processes our card payments. Dana sends one file a week, and this must arrive'], ['parcels.example', 'Names and addresses for delivery', 'It delivers our parcels. No card numbers']]) },
    files: {
      title: 'Stored files', text: 'The scan of the file server looked for customer data at rest.', list: { from: 'files', name: 'name', cols: [['File', 'name'], ['Place', 'at'], ['Who can open it', 'who'], ['State', 'state']] },
      row: { html: r => `<p>${r.what}.</p>`, acts: [{ l: 'Move to quarantine', when: r => r.state === 'In place', do: r => { r.state = 'In quarantine'; return `${r.name} is locked away. Only the security team can open it.`; } }, { l: 'Put back', when: r => r.state !== 'In place', do: r => { r.state = 'In place'; return `${r.name} is back.`; } }] },
    },
    rules: {
      title: 'DLP rules', acts: [{ l: 'Create rule', blade: 'rule' }], list: { from: 'rules', name: 'name', cols: [['Rule', 'name'], ['Watches', 'where'], ['Mode', 'mode'], ['Action', 'action']] },
      row: { html: r => `<dl class="po-dl"><div><dt>Looks for</dt><dd>${r.what.join('; ')}</dd></div><div><dt>Exception</dt><dd>${r.except}</dd></div><div><dt>Alerts go to</dt><dd>${r.alert}</dd></div></dl>`, acts: [{ l: 'Edit rule', blade: 'edit' }, { l: 'Delete', do: (r, s) => { s.rules.splice(s.rules.indexOf(r), 1); return `${r.name} is deleted.`; } }] },
    },
    report: {
      title: 'Rule report: Customer data', text: 'Let a week pass, and see what your rule found. The same things happen every week.',
      acts: [{ l: 'Let one week pass', do: (r, s) => {
        const c = custRule(s); if (!c) return 'There is no rule with the name Customer data yet.';
        const h = hits(c), stop = c.mode === 'On' && c.action === 'Block'; s.report = h.map(e => ({ name: e[0], way: WAYS[e[1]], to: e[2], what: e[3], done: stop ? 'Blocked' : c.mode === 'On' ? c.action : 'Would match, nothing stopped' }));
        if (c.mode !== 'On') s.tested.push(shape(c)); else if (stop && h.some(e => e[5])) { s.harm = true; return 'One week later: the rule also stopped mail that had to arrive. People are complaining.'; }
        return `One week later: ${h.length} matches.`;
      } }],
      list: { from: 'report', name: 'name', empty: 'No matches. Either no week has passed, or the rule found nothing.', cols: [['Who', 'name'], ['To', 'to'], ['Content', 'what'], ['Result', 'done']] },
    },
  },
  blades: (() => {
    const f = [text('name', 'Name'), many('where', 'Watch these ways out', WAYS), many('what', 'Look for', WHAT), pick('except', 'Exception', ['None', 'The recipient cardpay.example', 'Everybody in accounts payable', 'All encrypted email'], { def: 'None' }),
      pick('action', 'Action on a match', ['Write to the log', 'Warn, and ask for a reason', 'Block']), pick('alert', 'Send alerts to', ['Nobody', 'Priya Raman', 'All staff'], { help: 'An alert can show a part of the private data.' }), pick('mode', 'Mode', ['Report only', 'On'], { help: 'Report only writes down matches and stops nothing, whatever the action says.' })];
    const check = (v, s, row) => (s.rules.some(r => r !== row && r.name.toLowerCase() === v.name.trim().toLowerCase()) ? 'A rule with this name exists already.' : '');
    return { rule: form('Create rule', f, { into: 'rules', check }), edit: form('Edit rule', f, { check }) };
  })(),
  tasks: [
    { t: 'Create <b>one rule</b> with the name <b>Customer data</b>. It watches the ways by which protected data <b>wrongly left</b> last week, and only those. It recognizes both kinds of data that the policy names, with <b>as few false matches</b> as possible.', obj: '4-1c', test: s => aimed(custRule(s)),
      why: 'A checksum tells a card number from a tracking number, and the fingerprint knows the real export. A single word would also match a survey.', hint: 'In the list of last week, find the lines that break the policy, and note their way out. Then ask what else each pattern would match: tracking numbers, a survey, mail between colleagues.',
      how: [['go', 'rules'], ['act', 'Create rule'], ['set', 'name', 'Customer data'], ['set', 'where', [WAYS[0], WAYS[2]]], ['set', 'what', [WHAT[3], WHAT[4]]], ['set', 'action', 'Block'], ['set', 'alert', 'Priya Raman'], ['set', 'mode', 'Report only'], ['save']] },
    { t: 'Let the rule run for <b>one week without stopping anybody</b>.', obj: '4-1c', test: s => s.tested.some(x => { const [where, what] = JSON.parse(x); return aimed({ where, what }); }),
      why: 'You see every false alarm before a user feels it. Four matches are few enough to check one by one.', hint: 'The rule needs the right mode first. Then let the time pass on the page Rule report.', how: [['go', 'report'], ['act', 'Let one week pass']] },
    { t: 'The report also shows something that <b>must go out</b>. Let it pass, with the <b>smallest</b> exception.', obj: '4-1c', test: s => aimed(custRule(s)) && custRule(s).except === 'The recipient cardpay.example',
      why: 'One recipient, with a contract. An exception for a whole team or for all encrypted mail would open the door again.', hint: 'Compare the matches with the page Allowed recipients. Then ask of each exception: what else could leave through it?',
      how: [['go', 'rules'], ['row', 'Customer data'], ['act', 'Edit rule'], ['set', 'except', 'The recipient cardpay.example'], ['save']] },
    { t: 'Now make it real: the rule <b>stops</b> the data, and the security analyst gets the alert. Turn it on only after it ran for a week <b>exactly as it is now</b>.', obj: '4-1c', test: s => { const r = custRule(s); return aimed(r) && r.except === 'The recipient cardpay.example' && r.mode === 'On' && r.action === 'Block' && r.alert === 'Priya Raman' && s.tested.includes(shape(r)); },
      why: 'You changed the rule after the first test, so you tested again. Then only the three real leaks match, and you can block.', hint: 'Did a week in report-only mode pass after your last change to the rule? Then check mode, action, and who gets the alert.',
      how: [['go', 'report'], ['act', 'Let one week pass'], ['go', 'rules'], ['row', 'Customer data'], ['act', 'Edit rule'], ['set', 'action', 'Block'], ['set', 'alert', 'Priya Raman'], ['set', 'mode', 'On'], ['save']] },
    { t: 'Customer data also <b>lies in the wrong place</b>. Lock that file away. Daily work goes on.', obj: '4-1c', test: s => by(s.files, 'Copy of customers-dec.xlsx').state === 'In quarantine',
      why: 'All 60 people could open this copy. In quarantine it does no harm, and you can still ask who made it.', hint: 'Look for a file with customer data that too many people can open. The name alone doesn\'t tell you what is inside.', how: [['go', 'files'], ['row', 'Copy of customers-dec.xlsx'], ['act', 'Move to quarantine']] },
  ],
  keep: [
    { t: 'a rule blocked mail that had to arrive. In real life, you test first. Start over to undo it.', test: s => !s.harm },
    { t: 'the rule for passwords must stay on, as it was.', test: s => s.rules.some(r => r.name === 'Passwords in email' && r.mode === 'On' && r.action === 'Block' && r.what.includes(WHAT[1]) && r.where.includes(WAYS[0]) && r.except === 'None') },
    { t: 'files that people need every day must stay in place.', test: s => ['customers-dec.xlsx', 'cardpay-dec.csv', 'customer-survey.docx'].every(n => by(s.files, n).state === 'In place') },
  ],
};

/* ---------- 4: SPF, DKIM, DMARC ---------- */
const DOM = 'birchline.example', NEWKEY = 'MIIBCgKCAQEAu5news', OWNKEY = 'MIIBIjANBgkqhkiG9w0BAQ', PASS = `Pass, for ${DOM}`;
const host = r => { const h = r.host.trim().toLowerCase().replace(/\.$/, ''); return h === '@' ? DOM : h.endsWith(DOM) ? h : `${h}.${DOM}`; };
const recs = (s, h, re) => s.dns.filter(r => host(r) === h && re.test(r.name.trim()));
const spfOf = s => { const r = recs(s, DOM, /^v=spf1(\s|$)/i); return r.length === 1 ? r[0].name.trim().toLowerCase().split(/\s+/).slice(1).map(x => x.replace(/^\+/, '').replace('/32', '')) : null; };
const keyAt = (s, sel, key) => { const r = recs(s, `${sel.trim().toLowerCase()}._domainkey.${DOM}`, /^v=DKIM1\s*;/i); return r.length === 1 && (r[0].name.match(/p=([^;\s]+)/) || [])[1]?.replace(/\.+$/, '') === key; };
const dmarc = s => { const r = recs(s, `_dmarc.${DOM}`, /^v=DMARC1\s*;/i); return r.length === 1 ? { p: (r[0].name.match(/;\s*p=(\w+)/i) || [])[1]?.toLowerCase(), rua: /rua=mailto:dmarc@birchline\.example\b/i.test(r[0].name) } : {}; };
const judge = (x, s) => {
  const ips = spfOf(s), spf = x.env !== DOM ? `Pass, for ${x.env}` : !ips ? 'Error: not exactly one SPF record' : ips.includes(`ip4:${x.ip}`) || ips.includes('+all') || ips.includes('all') ? PASS : 'Fail, this server is not listed';
  const news = by(s.sign, 'Newsletter service'), d = x.id === 'news' ? (news.d === DOM && !keyAt(s, news.sel, NEWKEY) ? 'Fail, no public key found' : `Pass, for ${news.d}`) : x.signed ? (keyAt(s, 's1', OWNKEY) ? PASS : 'Fail, no public key found') : 'No signature';
  return { ...x, spf, dkim: d, dmarc: spf === PASS || d === PASS ? 'Pass' : 'Fail' };
};
const KINDS = ['Our own service', 'Forwarding by a receiver', 'Somebody else in our name'];
const mailState = {
  dns: [
    { host: DOM, name: 'v=spf1 ip4:192.0.2.8 ~all' }, { host: DOM, name: 'v=spf1 ip4:192.0.2.55 ~all' }, { host: `s1._domainkey.${DOM}`, name: `v=DKIM1; k=rsa; p=${OWNKEY}...` },
    { host: `_dmarc.${DOM}`, name: 'v=DMARC1; p=none; rua=mailto:dmarc@birchline.example' }, { host: DOM, name: 'site-check=77120' }],
  sign: [{ name: 'Our mail server', d: DOM, sel: 's1' }, { name: 'Newsletter service', d: 'bulk-mailer.example', sel: 'k2' }], proof: false,
};
mailState.sources = [
  { id: 'own', name: 'mail.birchline.example', ip: '192.0.2.8', n: '4,120', env: DOM, signed: true, kind: KINDS[0] },
  { id: 'news', name: 'out.bulk-mailer.example', ip: '198.51.100.40', n: '2,600', env: 'bulk-mailer.example', subj: 'New books in December', kind: '' },
  { id: 'pos', name: 'send.till-receipts.example', ip: '198.51.100.61', n: '310', env: DOM, subj: 'Your receipt from Birchline Books', kind: '' },
  { id: 'bad', name: 'No name', ip: '203.0.113.80', n: '780', env: DOM, subj: 'Your card is locked, sign in now', kind: '' },
  { id: 'fwd', name: 'relay.college.example', ip: '198.51.100.77', n: '12', env: DOM, signed: true, subj: 'Your order 55131', kind: '' },
].map(x => judge(x, mailState));
const mine3 = s => ['own', 'news', 'pos'].every(id => judge(s.sources.find(x => x.id === id), s).dmarc === 'Pass');
const mail = {
  id: 'lab-mail', title: 'Protect the company\'s name in email', obj: '4-1c', mins: 20, portal: 'Mail security',
  brief: 'Customers got a fake "card locked" mail in the name of Birchline Books. DMARC only watches today (<b>p=none</b>). Before it may act, the company\'s own mail has to pass.',
  state: mailState,
  nav: [['Reports', [['reports', 'DMARC reports'], ['services', 'Services we ordered']]], ['Setup', [['dns', 'DNS records'], ['sign', 'DKIM signing']]]],
  start: 'reports',
  pages: {
    reports: {
      title: 'DMARC reports', text: 'All servers that sent mail with <b>From: birchline.example</b> in seven days. Open a line for SPF and DKIM.',
      acts: [{ l: 'Get the report of the next week', do: (r, s) => { s.sources = s.sources.map(x => judge(x, s)); if (dmarc(s).p === 'none' && mine3(s)) s.proof = true; const n = s.sources.filter(x => x.dmarc === 'Fail').length; return `One week later: ${n} of ${s.sources.length} servers fail DMARC.`; } }],
      list: { from: 'sources', name: 'name', cols: [['Server', 'name'], ['Address', 'ip'], ['Mails', 'n'], ['DMARC', 'dmarc'], ['Who is it?', r => r.kind || 'Not decided']] },
      row: { html: r => `<dl class="po-dl">${[['Return-Path domain', r.env], ['SPF', r.spf], ['DKIM', r.dkim], ['Example subject', r.subj || 'Your order 55120']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`, acts: [{ l: 'Decide who it is', blade: 'kind' }] },
    },
    services: { title: 'Services we ordered', html: () => T(['Service', 'What it does', 'How it sends'], [
      ['Our mail server', 'All mail of our staff, and order confirmations', '192.0.2.8, signs with our key s1'],
      ['bulk-mailer.example', 'Newsletter, ordered by Lena Ortiz', 'Always uses its own Return-Path, so SPF never counts for us. It can <b>sign in our name</b>'],
      ['till-receipts.example', 'Receipts from the three stores', '198.51.100.61, with our domain in the Return-Path. It <b>can\'t sign</b>'],
      ['Old mail server', 'Turned off in 2024', '192.0.2.55. The address belongs to somebody else now']]) },
    dns: {
      title: 'DNS records of birchline.example', text: 'Text (TXT) records only. Long keys are shortened here.', acts: [{ l: 'Add record', blade: 'add' }],
      list: { from: 'dns', name: 'name', cols: [['Value', 'name'], ['Host name', 'host']] },
      row: { acts: [{ l: 'Edit record', blade: 'rec' }, { l: 'Delete record', do: (r, s) => { s.dns.splice(s.dns.indexOf(r), 1); return 'The record is deleted.'; } }] },
    },
    sign: {
      title: 'DKIM signing', list: { from: 'sign', name: 'name', cols: [['Sender', 'name'], ['Signs for (d=)', 'd'], ['Selector (s=)', 'sel']] },
      row: { html: r => (r.name === 'Newsletter service' ? `<p>To sign as birchline.example, the service made a key for you, with the selector <b>bb1</b>. Publish this record <b>first</b>:</p><pre class="po-pre">Host:  bb1._domainkey.${DOM}\nValue: v=DKIM1; k=rsa; p=${NEWKEY}</pre>` : '<p>The private key is on the mail server, the public key is in DNS.</p>'), acts: [{ l: 'Edit signing', blade: 'sign', when: r => r.name === 'Newsletter service' }] },
    },
  },
  blades: {
    kind: form('Who is it?', [pick('kind', 'This server is', KINDS)]),
    add: form('Add record', [text('host', 'Host name', { ph: `name.${DOM}` }), text('name', 'Value')], { into: 'dns' }),
    rec: form('Edit record', [text('host', 'Host name'), text('name', 'Value')]),
    sign: form('Edit signing', [pick('d', 'Sign for this domain', ['bulk-mailer.example', DOM]), text('sel', 'Selector')], { check: (v, s) => (v.d === DOM && !keyAt(s, v.sel, NEWKEY) ? `The service looked in DNS and did not find its key at ${v.sel.trim()}._domainkey.${DOM}.` : '') }),
  },
  tasks: [
    { t: 'Read the report. Decide for <b>every server</b> who it is.', obj: '4-1c', test: s => s.sources.every(x => x.kind === KINDS[{ fwd: 1, bad: 2 }[x.id] || 0]),
      why: 'Two services are ours and only set up badly. One server belongs to a forger. The forwarded mail already passes, because the signature survived.', hint: 'Compare each address with the services that the company ordered. For the others: does a valid signature of ours prove that the mail once came from us?',
      how: [['out.bulk-mailer.example', 0], ['send.till-receipts.example', 0], ['No name', 2], ['relay.college.example', 1]].flatMap(([n, k]) => [['go', 'reports'], ['row', n], ['act', 'Decide who it is'], ['set', 'kind', KINDS[k]], ['save']]) },
    { t: 'Repair <b>SPF</b>: it allows our mail server and the store receipts. Every <b>other</b> server fails, and not only softly.', obj: '4-1c', test: s => { const m = spfOf(s); return !!m && same(m, ['ip4:192.0.2.8', 'ip4:198.51.100.61', '-all']) && m.at(-1) === '-all'; },
      why: 'Two SPF records are an error, so nothing passed. Now there is one record. The newsletter is not in it, because SPF can\'t help there.', hint: 'How many records start with v=spf1? A domain may have only one. Then list the servers that use our domain in the Return-Path and are still ours. The end of the record decides about all others.',
      how: [['go', 'dns'], ['row', 'v=spf1 ip4:192.0.2.55'], ['act', 'Delete record'], ['go', 'dns'], ['row', 'v=spf1 ip4:192.0.2.8'], ['act', 'Edit record'], ['set', 'name', 'v=spf1 ip4:192.0.2.8 ip4:198.51.100.61 -all'], ['save']] },
    { t: 'Repair the <b>newsletter</b>: it must be signed for <b>our</b> domain.', obj: '4-1c', test: s => { const n = by(s.sign, 'Newsletter service'); return n.d === DOM && keyAt(s, n.sel, NEWKEY); },
      why: 'The signature was valid before, but for bulk-mailer.example. DMARC counts a pass only when it fits the From line.', hint: 'Open the newsletter service on the page DKIM signing. It tells you which record it needs. A receiver looks for the key under the selector, so the record comes first.',
      how: [['go', 'dns'], ['act', 'Add record'], ['set', 'host', `bb1._domainkey.${DOM}`], ['set', 'name', `v=DKIM1; k=rsa; p=${NEWKEY}`], ['save'], ['go', 'sign'], ['row', 'Newsletter service'], ['act', 'Edit signing'], ['set', 'd', DOM], ['set', 'sel', 'bb1'], ['save']] },
    { t: '<b>Prove</b> with a new report that all three of our own senders pass, while DMARC still only watches.', obj: '4-1c', test: s => s.proof,
      why: 'With p=none a mistake costs nothing. The report is the proof, and not the belief that the records are right.', hint: 'Get the next report. If one of our own servers fails, open its line and read SPF and DKIM. The policy must still be none at that time.', how: [['go', 'reports'], ['act', 'Get the report of the next week']] },
    { t: 'Now let receivers put <b>failing mail into the junk folder</b>. The daily reports must keep coming.', obj: '4-1c', test: s => { const d = dmarc(s); return s.proof && mine3(s) && d.p === 'quarantine' && d.rua; },
      why: 'Quarantine is the step in the middle. When the reports stay clean, p=reject is next.', hint: 'Change only the policy in the DMARC record. Junk is not the same as refused. And did a report prove first that our own mail passes?',
      how: [['go', 'dns'], ['row', 'v=DMARC1'], ['act', 'Edit record'], ['set', 'name', 'v=DMARC1; p=quarantine; rua=mailto:dmarc@birchline.example'], ['save']] },
  ],
  keep: [{ t: 'the key s1 of our mail server must stay in DNS.', test: s => keyAt(s, 's1', OWNKEY) }, { t: 'the record site-check belongs to another service and must stay.', test: s => s.dns.some(r => r.name === 'site-check=77120') }],
};

/* ---------- 5: vulnerability tickets ---------- */
const PROOF = 'The installed version is newer than the repaired one', CONTROL = 'Own network segment: only the label printer reaches it', SEEN = 'Not found, with sign-in';
const PLANS = ['Tonight', 'Saturday', 'January 16'];
const tick = (s, h) => s.tickets.find(t => t.host === h);
const vulns = {
  id: 'lab-vulns', title: 'Work the vulnerability tickets', obj: '4-3', mins: 18, portal: 'Vulnerability desk',
  brief: 'The scan of Saturday, December 19, left six tickets. There are only three patch windows until mid-January, each for <b>one</b> server. Decide what is real, what comes first, and prove that it is fixed.',
  state: {
    tickets: [
      ['TEST-01', 'remote code execution', '9.8', '0.03', 'No', 'A patch is available.'],
      ['WS-HELP-01', 'OpenBook Reader older than 7.3', '9.1', '0.12', 'No', 'Version 7.3 repairs it. The scanner found the folder "OpenBook 7.1".'],
      ['FS-01', 'file sharing service', '8.8', '0.31', 'No', 'A patch is available.'],
      ['LBL-01', 'operating system without support', '8.4', '0.22', 'No', 'No patch exists, and none will come.'],
      ['BK-01', 'backup agent', '7.8', '0.18', 'No', 'Omar installed the patch on December 18, before the scan.'],
      ['WEB-01', 'shop framework', '7.5', '0.94', 'Yes', 'A patch is available.'],
    ].map(([host, w, cvss, epss, kev, note]) => ({ host, name: `${host}: ${w}`, cvss, epss, kev, note, status: 'Open', plan: 'Not planned', scan: 'Found, with sign-in', proof: '', control: '', owner: '', ends: '' })),
    systems: [
      { name: 'WEB-01', job: 'The online shop', reach: 'The whole internet', owner: 'Marcus Bell', soft: 'Shop framework 5.1', patch: true, active: false },
      { name: 'FS-01', job: 'File server', reach: 'Office computers', owner: 'Marcus Bell', soft: 'File sharing service 3.8', patch: true, active: false },
      { name: 'BK-01', job: 'Backup server', reach: 'Two administrators', owner: 'Marcus Bell', soft: 'Backup agent 9.4, installed December 18. <b>Restart pending.</b> Version 9.3 is still running', restart: true, active: false },
      { name: 'TEST-01', job: 'Test server with invented data', reach: 'Nora Patel only, separate network', owner: 'Nora Patel', soft: 'Shop framework 4.0', patch: true, active: false },
      { name: 'LBL-01', job: 'PC of the label printer. It is replaced on March 15, 2027, and the warehouse needs it until then', reach: 'Office computers', owner: 'Theo Novak', soft: 'Old operating system, label software', active: false },
      { name: 'WS-HELP-01', job: 'Laptop of Omar Reyes', reach: 'Office computers', owner: 'Marcus Bell', soft: 'OpenBook Reader <b>7.4</b>. An empty folder "OpenBook 7.1" is left from an old version', active: false },
    ],
    nets: [['Servers', '10.20.1.0/24', 9, 'Every week'], ['Office', '10.20.5.0/24', 58, 'Every week'], ['Store tablets', '10.20.70.0/24', 12, 'None'], ['Reserved for a fourth store', '10.20.80.0/24', 0, 'None'], ['Screened subnet', '172.16.50.0/24', 1, 'Every week']].map(([name, net, used, scan]) => ({ name, net, used, scan })),
  },
  nav: [['Work', [['tickets', 'Tickets'], ['systems', 'Systems']]], ['Scanner', [['nets', 'Networks and scan plan'], ['scan', 'Last results']]]],
  start: 'tickets',
  pages: {
    tickets: {
      title: 'Tickets', list: { from: 'tickets', name: 'name', cols: [['Finding', 'name'], ['CVSS', 'cvss'], ['Status', 'status'], ['Patch window', 'plan']] },
      row: { html: r => `<dl class="po-dl">${[['EPSS: chance of an attack in 30 days', r.epss], ['Already used in attacks (KEV)', r.kev], ['Last scan', r.scan], ['Note', r.note], ...(r.status === 'Exception' ? [['Exception', `${r.control}. Signed by ${r.owner}, until ${r.ends}`]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`, acts: [{ l: 'Plan patch window', blade: 'plan' }, { l: 'Set status', blade: 'status' }] },
    },
    systems: {
      title: 'Systems', list: { from: 'systems', name: 'name', cols: [['System', 'name'], ['Job', 'job'], ['Who can reach it', 'reach'], ['Risk owner', 'owner']] },
      row: { html: r => `<dl class="po-dl"><div><dt>Installed</dt><dd>${r.soft}</dd></div></dl>`, acts: [
        { l: 'Install patch', when: r => r.patch, do: (r, s) => { const p = tick(s, r.name).plan; if (p !== 'Tonight') return `Not installed. ${r.name} has ${p === 'Not planned' ? 'no patch window yet' : `its patch window on ${p}`}.`; r.patch = false; r.active = true; r.soft = `${r.soft}, patched tonight and restarted`; return `The patch is installed on ${r.name}, and the service has restarted.`; } },
        { l: 'Restart', when: r => r.restart, do: r => { r.restart = false; r.active = true; r.soft = 'Backup agent 9.4, running'; return `${r.name} has restarted, with the new version.`; } }] },
    },
    nets: { title: 'Networks and scan plan', text: 'The address plan (IPAM) says what is in use. The scanner visits only networks with a plan.', list: { from: 'nets', name: 'name', cols: [['Network', 'name'], ['Range', 'net'], ['Addresses in use', 'used'], ['Scan', 'scan']] }, row: { acts: [{ l: 'Change scan plan', blade: 'net' }] } },
    scan: { title: 'Last results', text: 'The scan of December 19 ran <b>with a sign-in</b> on each system.', acts: [{ l: 'Start a new scan', blade: 'scan' }], html: s => T(['System', 'Result'], s.tickets.map(t => [t.host, t.scan])) },
  },
  blades: {
    plan: form('Plan patch window', [pick('plan', 'Patch window', ['Not planned', ...PLANS])], { check: (v, s, row) => { const o = s.tickets.find(t => t !== row && t.plan === v.plan && v.plan !== 'Not planned'); return o ? `This window is taken by ${o.host}. Each window is for one server.` : ''; } }),
    status: form('Set status', [
      pick('status', 'Status', ['Open', 'Fixed', 'False positive', 'Exception']),
      pick('proof', 'Reason', ['The score is too high', 'Nobody has complained', PROOF, 'The system is not on the internet'], { show: v => v.status === 'False positive' }),
      pick('control', 'Compensating control', ['None', 'A reminder to all staff', CONTROL, 'A scan every day'], { show: v => v.status === 'Exception' }),
      pick('owner', 'Signed by', ['Omar Reyes', 'Theo Novak', 'Nora Patel', 'Sam Keller', 'Marcus Bell'], { show: v => v.status === 'Exception' }),
      pick('ends', 'Valid until', ['No end date', 'January 31, 2027', 'March 31, 2027', 'December 31, 2028'], { show: v => v.status === 'Exception' })]),
    net: form('Change scan plan', [pick('scan', 'Scan', ['None', 'Every week'])]),
    scan: form('Start a new scan', [many('hosts', 'Systems', s => s.systems.map(x => x.name)), pick('login', 'Sign-in', ['With a sign-in', 'Without a sign-in'])], { bind: 'last', save: 'Start scan', done: 'The scan is finished. See the results below.',
      after: (s, v) => { for (const h of v.hosts) tick(s, h).scan = v.login === 'With a sign-in' ? (by(s.systems, h).active ? SEEN : 'Found, with sign-in') : 'Nothing seen from outside, without sign-in'; } }),
  },
  tasks: [
    { t: 'One finding is <b>not true</b>. Give it the right status, with a reason that proves it.', obj: '4-3', test: s => { const f = s.tickets.filter(t => t.status === 'False positive'); return f.length === 1 && f[0].host === 'WS-HELP-01' && f[0].proof === PROOF; },
      why: 'Version 7.4 runs there, and the repair came with 7.3. The scanner only saw an old, empty folder.', hint: 'Compare what the scanner claims with what is really installed on each system. A low risk is not the same as a wrong finding.',
      how: [['go', 'tickets'], ['row', 'WS-HELP-01'], ['act', 'Set status'], ['set', 'status', 'False positive'], ['set', 'proof', PROOF], ['save']] },
    { t: 'One system can\'t be patched, but is <b>still needed for a while</b>. Get an exception: with real protection, the right signature, and an end.', obj: '4-3', test: s => { const t = tick(s, 'LBL-01'); return t.status === 'Exception' && t.control === CONTROL && t.owner === 'Theo Novak' && t.ends === 'March 31, 2027' && s.tickets.every(x => x === t || x.status !== 'Exception'); },
      why: 'The segment lowers the risk while the hole is still there. The owner of the risk signs, and the date makes sure that somebody asks again.', hint: 'Which control makes the system harder to reach? Read on the page Systems who owns the risk, and when the replacement comes.',
      how: [['go', 'tickets'], ['row', 'LBL-01'], ['act', 'Set status'], ['set', 'status', 'Exception'], ['set', 'control', CONTROL], ['set', 'owner', 'Theo Novak'], ['set', 'ends', 'March 31, 2027'], ['save']] },
    { t: 'Three systems wait for a patch. Give each one a <b>window</b>, the <b>most urgent</b> first.', obj: '4-3', test: s => ['WEB-01', 'FS-01', 'TEST-01'].every((h, i) => tick(s, h).plan === PLANS[i]) && s.tickets.filter(t => t.plan !== 'Not planned').length === 3,
      why: 'The shop has the lowest score, but the whole internet reaches it, and attackers already use the hole. The test server has the highest score, and hardly anybody reaches it.', hint: 'CVSS says how bad it can be. Now read EPSS and KEV in each ticket, and who can reach the system.',
      how: [['WEB-01', 0], ['FS-01', 1], ['TEST-01', 2]].flatMap(([h, i]) => [['go', 'tickets'], ['row', h], ['act', 'Plan patch window'], ['set', 'plan', PLANS[i]], ['save']]) },
    { t: 'It is evening. <b>WEB-01</b> and <b>BK-01</b> must be fixed today. Set both tickets to <b>Fixed</b> when a scan like the first one <b>proves</b> it.', obj: '4-3', test: s => ['WEB-01', 'BK-01'].every(h => by(s.systems, h).active && tick(s, h).scan === SEEN && tick(s, h).status === 'Fixed'),
      why: 'On BK-01 the patch was installed, but the old version was still running. A scan without a sign-in would have seen nothing, and that proves nothing.', hint: 'Why does the scanner still find the hole on BK-01, although the patch is there? Then scan again with the same settings as on December 19.',
      how: [['go', 'systems'], ['row', 'WEB-01'], ['act', 'Install patch'], ['go', 'systems'], ['row', 'BK-01'], ['act', 'Restart'], ['go', 'scan'], ['act', 'Start a new scan'], ['set', 'hosts', ['WEB-01', 'BK-01']], ['set', 'login', 'With a sign-in'], ['save'], ['go', 'tickets'], ['row', 'WEB-01'], ['act', 'Set status'], ['set', 'status', 'Fixed'], ['save'], ['go', 'tickets'], ['row', 'BK-01'], ['act', 'Set status'], ['set', 'status', 'Fixed'], ['save']] },
    { t: 'The scanner has a <b>blind spot</b>: devices that are in use, but were never scanned. Close it.', obj: '4-3', test: s => by(s.nets, 'Store tablets').scan === 'Every week',
      why: 'No ticket came from the store tablets, because nobody ever looked. No findings is not the same as no weaknesses.', hint: 'Compare the addresses in use with the scan plan.', how: [['go', 'nets'], ['row', 'Store tablets'], ['act', 'Change scan plan'], ['set', 'scan', 'Every week'], ['save']] },
  ],
  keep: [{ t: 'the networks that were scanned before must still be scanned.', test: s => ['Servers', 'Office', 'Screened subnet'].every(n => by(s.nets, n).scan === 'Every week') }, { t: 'a ticket is only fixed when the hole is gone.', test: s => s.tickets.every(t => t.status !== 'Fixed' || by(s.systems, t.host).active) }],
};
vulns.state.last = {};

/* ---------- 6: alert tuning ---------- */
// what happened, most failures for one account, failures from one address, attack?, tag
const TRIES = [['MFP-02, the copier, signs in as svc-print with an old password', 144, 144, 0, 'print'], ['WS-SALES-03 guesses the password of svc-backup', 9, 9, 1, 'svc'], ['198.51.100.23 tries one password on 24 accounts', 1, 24, 1, ''], ['Dana, Caps Lock was on', 5, 5, 0, ''], ['Shared PC in the store, three people', 3, 7, 0, '']];
// what happened, biggest single connection in MB, sum per day in MB, attack?, tag
const LOADS = [['BK-01 sends the backup to the storage service, 198.51.100.90', 82000, 82000, 0, 'bk'], ['WS-SALES-03 to 203.0.113.80, in 40 pieces', 60, 2400, 1, ''], ['Nora uploads a film for the shop', 640, 640, 0, ''], ['Theo in a video call', 380, 700, 0, '']];
const EX1 = ['None', 'svc-print from MFP-02', 'All service accounts', 'All addresses inside the company'], EX2 = ['None', 'BK-01 to 198.51.100.90', 'BK-01 to any address', 'All servers'];
const rings = (r, e) => {
  if (r.kind === 'sign' ? (r.ex === EX1[1] && e[4] === 'print') || (r.ex === EX1[2] && ['print', 'svc'].includes(e[4])) || (r.ex === EX1[3] && !e[0].startsWith('198')) : r.ex !== 'None' && e[4] === 'bk') return false;
  return (/address/.test(r.count) ? e[2] : e[1]) >= +String(r.limit).replace(/\D/g, '');
};
const evs = r => (r.kind === 'sign' ? TRIES : LOADS), perfect = r => r.on && evs(r).every(e => rings(r, e) === !!e[3]);
const SEVS = ['Critical', 'High', 'Medium', 'Low'];
const alerts = {
  id: 'lab-alerts', title: 'Tune the alerts so that people listen', obj: '4-4', mins: 16, portal: 'Alert center',
  brief: 'The alert center sent 1,100 alerts last week. Nobody read them, and two attacks went by unseen. Remove the noise, find what was missed, and send each alert to somebody who can act.',
  state: {
    rules: [
      { name: 'Many failed sign-ins', kind: 'sign', sev: 'High', on: true, count: 'For each account', limit: '3', ex: 'None' },
      { name: 'Large upload', kind: 'load', sev: 'High', on: true, count: 'Each connection', limit: '1,000 MB', ex: 'None' },
      { name: 'Emergency account was used', sev: 'Low', on: true, about: 'The sealed account for emergencies signed in. This happens almost never. When it does, minutes count, also at night.' },
      { name: 'Disk is 80% full', sev: 'Critical', on: true, about: 'Rings on most nights. There is still room for about two weeks. Somebody has to clean up on a working day.' },
      { name: 'Log source is silent', sev: 'High', on: false, about: 'Rings when a source on the list sent nothing for one hour. Turned off in July, because it rang all the time for one source.' },
      { name: 'Malware on a server', sev: 'Critical', on: true, about: 'The antivirus found something on a server.' },
    ],
    sources: [
      { name: 'DC-01', job: 'Sign-ins', last: '1 minute ago', live: true }, { name: 'fw01', job: 'Firewall', last: '1 minute ago', live: true }, { name: 'WEB-01', job: 'The online shop', last: 'December 17, 03:12', live: false, note: 'The server runs, and customers buy books. The log agent has stopped.' },
      { name: 'CAM-OLD', job: 'Store cameras', last: 'June 30', live: false, note: 'These cameras were scrapped on June 30.' }, { name: 'BK-01', job: 'Backup', last: '4 minutes ago', live: true }],
    duty: { who: 'Jonas Weber', next: 'Nobody' }, called: '',
  },
  nav: [['Alerts', [['rules', 'Alert rules'], ['routes', 'Where alerts go']]], ['Setup', [['duty', 'On-call phone'], ['roster', 'Duty roster'], ['sources', 'Log sources']]]],
  start: 'rules',
  pages: {
    rules: {
      title: 'Alert rules', text: 'Open a rule to see what it does.', list: { from: 'rules', name: 'name', cols: [['Rule', 'name'], ['Severity', 'sev'], ['Status', r => (r.on ? 'On' : 'Off')]] },
      row: {
        html: r => (r.kind ? `<dl class="po-dl"><div><dt>Counts</dt><dd>${r.count}</dd></div><div><dt>Rings from</dt><dd>${r.limit}</dd></div><div><dt>Exception</dt><dd>${r.ex}</dd></div></dl><p><b>What this rule makes of last week:</b></p>${T(['What it really was', r.kind === 'sign' ? 'One account' : 'One piece', r.kind === 'sign' ? 'One address' : 'Per day', 'Result'], evs(r).map(e => { const on = r.on && rings(r, e), u = r.kind === 'sign' ? '' : ' MB'; return [e[0], e[1].toLocaleString('en-US') + u, e[2].toLocaleString('en-US') + u, e[3] ? (on ? 'Attack found' : '<b class="bad">Attack missed</b>') : on ? '<b class="bad">False alarm</b>' : 'Quiet']; }))}` : `<p>${r.about}</p>`),
        acts: [{ l: 'Edit sign-in rule', blade: 'sign', when: r => r.kind === 'sign' }, { l: 'Edit upload rule', blade: 'load', when: r => r.kind === 'load' }, { l: 'Change severity', blade: 'sev' },
          { l: 'Turn off', when: r => r.on, do: r => { r.on = false; return `${r.name} is off.`; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return `${r.name} is on.`; } }],
      },
    },
    routes: { title: 'Where alerts go', text: 'The severity of a rule decides the way.', acts: [{ l: 'Send a critical test alert', do: (r, s) => { s.called = s.duty.who; return s.duty.who === 'Jonas Weber' ? 'Test alert: the number of Jonas Weber is not in use any more. Nobody was reached.' : `Test alert: the phone of ${s.duty.who} rang, and the call was answered.`; } }],
      html: s => T(['Severity', 'Way', 'When'], [['Critical', `Call to the on-call phone (${s.duty.who})`, 'At once, day and night'], ['High', 'Chat message to the security team', 'At once, read in working hours'], ['Medium', 'Ticket for the help desk', 'The next working day'], ['Low', 'Line in the monthly report', 'Once a month']]) },
    duty: { title: 'On-call phone', form: 'duty' },
    roster: { title: 'Duty roster', html: () => T(['Week', 'On call'], [['December 14 to 20', 'Jonas Weber (left the company on December 18)'], ['December 21 to 27', 'Priya Raman'], ['December 28 to January 3', 'Omar Reyes'], ['January 4 to 10', 'Marcus Bell']]) + '<p>The person on call this week is called first. If nobody answers in 15 minutes, the person of the next week is called.</p>' },
    sources: {
      title: 'Log sources', list: { from: 'sources', name: 'name', cols: [['Source', 'name'], ['What', 'job'], ['Last event', 'last']] },
      row: { html: r => (r.note ? `<p>${r.note}</p>` : '<p>Works as it should.</p>'), acts: [
        { l: 'Start log agent', when: r => !r.live, do: r => { if (r.name === 'CAM-OLD') return 'No answer. There is nothing at this address.'; r.live = true; r.last = 'Just now'; r.note = 'The log agent runs again.'; return `${r.name} sends events again.`; } },
        { l: 'Remove from the list', do: (r, s) => { s.sources.splice(s.sources.indexOf(r), 1); return `${r.name} is no longer watched. Its old logs stay in the archive.`; } }] },
    },
  },
  blades: {
    sign: form('Edit sign-in rule', [pick('count', 'Count failures within 10 minutes', ['For each account', 'From each address']), pick('limit', 'Ring from', ['3', '5', '8', '15', '30']), pick('ex', 'Exception', EX1)]),
    load: form('Edit upload rule', [pick('count', 'Measure', ['Each connection', 'Sum per day, from one device to one address']), pick('limit', 'Ring from', ['50 MB', '500 MB', '1,000 MB', '5,000 MB']), pick('ex', 'Exception', EX2)]),
    sev: form('Change severity', [pick('sev', 'Severity', SEVS, { help: 'The page "Where alerts go" shows what each one does.' })]),
    duty: form('On-call phone', [pick('who', 'Call first', ['Jonas Weber', 'Priya Raman', 'Omar Reyes', 'Marcus Bell']), pick('next', 'After 15 minutes without an answer, call', ['Nobody', 'Jonas Weber', 'Priya Raman', 'Omar Reyes', 'Marcus Bell'])], { bind: 'duty' }),
  },
  tasks: [
    { t: 'Tune <b>Many failed sign-ins</b>: it finds <b>both attacks</b> of last week, and nothing else rings. An exception stays as <b>small</b> as possible.', obj: '4-4', test: s => { const r = by(s.rules, 'Many failed sign-ins'); return perfect(r) && r.ex === EX1[1]; },
      why: 'One password on 24 accounts is one failure for each account. Only the address shows it. The copier is excepted alone, and it still needs its new password.', hint: 'Open the rule and read its result for last week. What do the 24 tries have in common? Which exception would also hide the attack on svc-backup?',
      how: [['go', 'rules'], ['row', 'Many failed sign-ins'], ['act', 'Edit sign-in rule'], ['set', 'count', 'From each address'], ['set', 'limit', '8'], ['set', 'ex', EX1[1]], ['save']] },
    { t: 'Data was stolen in <b>small pieces</b>, and <b>Large upload</b> stayed quiet. Make it find this theft. The nightly backup should be quiet, but a stolen backup server must <b>still be noticed</b>.', obj: '4-4', test: s => { const r = by(s.rules, 'Large upload'); return perfect(r) && r.ex === EX2[1]; },
      why: 'Each piece was only 60 MB, but the sum was 2,400 MB. The exception holds for one device and one target, so BK-01 still rings when it sends to a stranger.', hint: 'Which column shows that the theft was large? Then think about an attacker who sits on BK-01: which exception would hide them?',
      how: [['go', 'rules'], ['row', 'Large upload'], ['act', 'Edit upload rule'], ['set', 'count', 'Sum per day, from one device to one address'], ['set', 'limit', '1,000 MB'], ['set', 'ex', EX2[1]], ['save']] },
    { t: 'Two rules have the <b>wrong severity</b>. One should wake somebody and doesn\'t. The other wakes somebody, although the <b>next working day</b> is early enough.', obj: '4-4', test: s => by(s.rules, 'Emergency account was used').sev === 'Critical' && by(s.rules, 'Disk is 80% full').sev === 'Medium',
      why: 'The severity follows from the question: who has to act, and how soon? A phone that rings every night for a disk is soon ignored.', hint: 'Read what the rules are about, then the page Where alerts go. Which severity makes the phone ring, and which one makes a ticket?',
      how: [['go', 'rules'], ['row', 'Emergency account was used'], ['act', 'Change severity'], ['set', 'sev', 'Critical'], ['save'], ['go', 'rules'], ['row', 'Disk is 80% full'], ['act', 'Change severity'], ['set', 'sev', 'Medium'], ['save']] },
    { t: 'Critical alerts must reach the people who are <b>on duty from today</b>, as the roster says. <b>Prove</b> it with a test alert.', obj: '4-4', test: s => s.duty.who === 'Priya Raman' && s.duty.next === 'Omar Reyes' && s.called === 'Priya Raman',
      why: 'The calls went to somebody who had left. Nobody noticed, because an alert that reaches nobody looks like silence.', hint: 'Today is December 21. The roster names two people for you: one for this week, one if nobody answers. Send the test after the change.',
      how: [['go', 'duty'], ['set', 'who', 'Priya Raman'], ['set', 'next', 'Omar Reyes'], ['save'], ['go', 'routes'], ['act', 'Send a critical test alert']] },
    { t: 'One running system sends <b>no logs</b>, and nobody noticed. Bring its logs back. Next time, an alert must tell you, <b>without ringing for a system that is gone</b>.', obj: '4-4', test: s => by(s.sources, 'WEB-01')?.live === true && !by(s.sources, 'CAM-OLD') && by(s.rules, 'Log source is silent').on,
      why: 'Attackers like to stop the logs first. The rule had been turned off because of the old cameras. The better repair was to take them off the list.', hint: 'Look at the last event of each source. Why is each one quiet? Then find the rule that should have told you, and read why it is off.',
      how: [['go', 'sources'], ['row', 'WEB-01'], ['act', 'Start log agent'], ['go', 'sources'], ['row', 'CAM-OLD'], ['act', 'Remove from the list'], ['go', 'rules'], ['row', 'Log source is silent'], ['act', 'Turn on']] },
  ],
  keep: [{ t: 'the alert for malware on a server must stay on and critical.', test: s => { const r = by(s.rules, 'Malware on a server'); return r.on && r.sev === 'Critical'; } }, { t: 'sources of running systems must stay on the list.', test: s => ['DC-01', 'fw01', 'WEB-01', 'BK-01'].every(n => by(s.sources, n)) }, { t: 'no rule should be turned off to get silence.', test: s => s.rules.every(r => r.on || r.name === 'Log source is silent') }],
};

/* ---------- 7: incident ---------- */
const STORE = 'Evidence store: write-protected, two people have access', PC = 'WS-SALES-03';
const evid = s => { const i = w => s.evidence.findIndex(e => e.host === PC && e.what === w && e.where === STORE && e.hash && e.chain); return [i('Memory'), i('Disk image')]; };
const AFTER = 'Changed after the laptop was clean';
const incident = {
  id: 'lab-incident', title: 'Contain a break-in and keep the evidence', obj: '4-7', mins: 18, portal: 'Incident desk',
  brief: 'It is Monday, December 21, 2026, 07:30. An alert from the weekend is waiting for you. Stop the attacker, keep the evidence, and only then repair. The <b>order</b> matters, and some steps can\'t be undone.',
  state: {
    devices: [['WS-SALES-03', 'Lena Ortiz'], ['WS-ACCT-07', 'Dana Whitfield'], ['WS-HELP-01', 'Omar Reyes'], ['FS-01', 'File server']].map(([name, user]) => ({ name, user, on: true, iso: false, mem: true, built: false, image: '', backup: '' })),
    users: [
      { name: 'lena.ortiz', who: 'Lena Ortiz', sessions: ['Laptop WS-SALES-03'] }, { name: 'omar.reyes', who: 'Omar Reyes', sessions: ['FS-01, from WS-SALES-03', 'Webmail, from 203.0.113.80'] },
      { name: 'dana.whitfield', who: 'Dana Whitfield', sessions: ['Laptop WS-ACCT-07'] }, { name: 'svc-backup', who: 'Backup server', sessions: ['FS-01, from BK-01'] }].map(u => ({ ...u, on: true, pw: 'Old one' })),
    evidence: [], isoFirst: false,
    logs: [{ name: 'Sign-in log', days: 30, hold: false }, { name: 'Firewall log', days: 7, hold: false }, { name: 'Email log', days: 90, hold: false }],
  },
  nav: [['Investigate', [['alerts', 'Alerts'], ['signins', 'Sign-in log'], ['people', 'Notes']]], ['Act', [['devices', 'Devices'], ['users', 'Accounts']]], ['Evidence', [['evidence', 'Evidence list'], ['logs', 'Log storage']]]],
  start: 'alerts',
  pages: {
    alerts: { title: 'Alerts', html: () => T(['Time', 'Device', 'What happened'], [['December 15, 09:40', 'WS-SALES-03', 'A document started PowerShell with a hidden window. <b>Not blocked.</b> First sign of this attack'], ['December 18, 14:05', 'WS-ACCT-07', 'A bad attachment was <b>blocked</b> and deleted. It never ran'], ['December 20, 23:10', 'WS-SALES-03', 'Program in memory only, no file on the disk. It calls 203.0.113.80 every minute, <b>until now</b>']]) },
    signins: { title: 'Sign-in log', html: () => T(['Time', 'Account', 'From', 'To'], [['December 18, 10:15', 'omar.reyes', 'WS-SALES-03', 'WS-SALES-03 (repairs a printer for Lena)'], ['December 18, 17:02', 'lena.ortiz', 'WS-SALES-03', 'WS-SALES-03'], ['December 20, 02:00', 'svc-backup', 'BK-01', 'FS-01'], ['December 20, 23:14', 'omar.reyes', 'WS-SALES-03', 'FS-01'], ['December 20, 23:31', 'omar.reyes', '203.0.113.80', 'Webmail']]) },
    people: { title: 'Notes', html: () => UL(['<b>Omar Reyes:</b> "I was at home all weekend. I did not sign in anywhere."', '<b>Lena Ortiz:</b> "I left my laptop in the office, turned on. Please don\'t lose my files."', '<b>Legal:</b> "We may need proof. Nobody deletes anything until it is copied."', '<b>Marcus Bell:</b> "The other computers have to work today."']) },
    devices: {
      title: 'Devices', list: { from: 'devices', name: 'name', cols: [['Device', 'name'], ['User', 'user'], ['Status', r => (!r.on ? 'Turned off' : r.iso ? 'On, isolated' : 'On, connected')], ['System', r => (r.built ? 'New installation' : 'As before')]] },
      row: { html: r => (r.built ? `<p>Installed from: ${r.image}. Files from: ${r.backup}.</p>` : ''), acts: [
        { l: 'Isolate from the network', when: r => !r.iso, do: (r, s) => { r.iso = true; if (r.name === PC && r.on && r.mem && !r.built) s.isoFirst = true; return `${r.name} reaches only the incident desk now. It is still running.`; } },
        { l: 'Connect again', when: r => r.iso, do: r => { r.iso = false; return `${r.name} is back on the network.`; } },
        { l: 'Collect evidence', blade: 'collect' }, { l: 'Reinstall and restore files', blade: 'rebuild' },
        { l: 'Turn off', when: r => r.on, do: r => { r.on = false; r.mem = false; return `${r.name} is off. Everything in its memory is gone. This can't be undone.`; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return `${r.name} has started.`; } }] },
    },
    users: {
      title: 'Accounts', list: { from: 'users', name: 'name', cols: [['Account', 'name'], ['Belongs to', 'who'], ['Status', r => (r.on ? 'Active' : 'Disabled')], ['Open sessions', r => r.sessions.length]] },
      row: { html: r => `<dl class="po-dl"><div><dt>Sessions</dt><dd>${r.sessions.join('<br>') || 'None'}</dd></div><div><dt>Password</dt><dd>${r.pw}</dd></div></dl>`, acts: [
        { l: 'Disable account', when: r => r.on, do: r => { r.on = false; return `${r.name} can't sign in any more. Sessions that are open now stay open.`; } },
        { l: 'Enable account', when: r => !r.on, do: r => { r.on = true; if (r.name === 'omar.reyes' && r.pw === 'Old one') { r.sessions = ['Webmail, from 203.0.113.80']; return 'The account is active. Somebody signed in at once from 203.0.113.80.'; } return `${r.name} can sign in again.`; } },
        { l: 'End all sessions', do: r => { if (r.on && r.pw === 'Old one') return 'The sessions were ended. Seconds later, they are back: whoever has the password signed in again.'; r.sessions = []; return 'All sessions are ended.'; } },
        { l: 'Set a new password', do: (r, s) => { const d = by(s.devices, PC); r.pw = d.built && d.image === 'Standard image' && d.backup === 'December 14' ? AFTER : 'Changed while the attacker was still on a laptop'; return 'The new password is set. The user gets it in person.'; } }] },
    },
    evidence: { title: 'Evidence list', text: 'You add evidence on the page of the device.', list: { from: 'evidence', name: 'name', empty: 'No evidence yet.', cols: [['Item', 'name'], ['Stored', 'where'], ['Hash', r => (r.hash ? 'Yes' : 'No')], ['Chain of custody', r => (r.chain ? 'Yes' : 'No')]] } },
    logs: { title: 'Log storage', text: 'Each log deletes its old lines every night at midnight, unless you stop it.', list: { from: 'logs', name: 'name', cols: [['Log', 'name'], ['Keeps', r => `${r.days} days`], ['Deletes by itself', r => (r.hold ? 'No, on hold' : 'Yes')]] },
      row: { acts: [{ l: 'Stop deleting', when: r => !r.hold, do: r => { r.hold = true; return `The ${r.name.toLowerCase()} keeps everything until you release it.`; } }, { l: 'Release', when: r => r.hold, do: r => { r.hold = false; return 'Old lines are deleted again each night.'; } }] } },
  },
  blades: {
    collect: form('Collect evidence', [
      pick('what', 'What', ['Memory', 'Disk image']), pick('where', 'Store it in', ['The same device, folder Documents', 'FS-01, folder Public', STORE]), tog('hash', 'Compute a SHA-256 hash'), tog('chain', 'Start the chain of custody: who, when, why')],
    { into: 'evidence', save: 'Collect', done: 'The copy is finished. The original was not changed.', after: (s, v, r) => { v.host = r.name; v.name = `${v.what} of ${r.name}`; }, check: (v, s, r) => (r.built ? 'Too late. The device was reinstalled, and the traces are gone.' : v.what === 'Memory' && !r.mem ? 'The device was turned off. Its memory no longer holds what ran before.' : '') }),
    rebuild: form('Reinstall and restore files', [pick('image', 'Install from', ['Standard image', 'Copy of the present disk']), pick('backup', 'Files from the backup of', ['December 14', 'December 16', 'December 20'])],
      { text: 'This deletes everything on the device. It can\'t be undone.', save: 'Delete and reinstall', done: 'The device was reinstalled, and the files are back.', after: (s, v, r) => { r.built = true; r.mem = true; r.on = true; } }),
  },
  tasks: [
    { t: 'Find the <b>infected device</b>. Cut its connection, but keep what is <b>in its memory</b>.', obj: '4-7', test: s => { const d = by(s.devices, PC); return s.isoFirst && (d.built || (d.iso && d.on && d.mem)); },
      why: 'Isolation stops the calls to the attacker at once. The program lives only in memory, so turning the laptop off would have deleted the best evidence.', hint: 'Two devices have an alert. On which one did something really run? If you turned it off or reinstalled it too early, start over.', how: [['go', 'devices'], ['row', PC], ['act', 'Isolate from the network']] },
    { t: 'The attacker also uses a <b>stolen account</b>. Shut them out, including the connections that are <b>already open</b>.', obj: '4-7', test: s => { const u = by(s.users, 'omar.reyes'); return !u.sessions.length && (!u.on || u.pw === AFTER); },
      why: 'The webmail session came from outside, so the isolated laptop did not stop it. Omar had signed in on the infected laptop two days before.', hint: 'Read the sign-in log together with the notes. Who was at home? Then think about what happens to sessions when you only disable an account.', how: [['go', 'users'], ['row', 'omar.reyes'], ['act', 'Disable account'], ['act', 'End all sessions']] },
    { t: 'Copy the evidence from the device, the part that <b>disappears first</b> before the other one. It must hold up <b>in court</b>.', obj: '4-7', test: s => { const [m, d] = evid(s); return m >= 0 && d > m; },
      why: 'Memory is the most volatile, so it comes first. The hash proves that the copy is unchanged, and the chain of custody shows who had it.', hint: 'You need two copies: memory and disk. Which one is lost when the power fails? Check for each one where it is stored, and how you prove that nobody changed it. If the order was wrong, start over.',
      how: ['Memory', 'Disk image'].flatMap(w => [['go', 'devices'], ['row', PC], ['act', 'Collect evidence'], ['set', 'what', w], ['set', 'where', STORE], ['set', 'hash', true], ['set', 'chain', true], ['save']]) },
    { t: 'One log will lose lines from the <b>first day of the attack</b> tonight. Prevent it.', obj: '4-7', test: s => by(s.logs, 'Firewall log').hold,
      why: 'It keeps 7 days, and the attack began on December 15. Preserving evidence also means stopping automatic deletion.', hint: 'When was the first sign of the attack? Count the days until midnight, for each log.', how: [['go', 'logs'], ['row', 'Firewall log'], ['act', 'Stop deleting']] },
    { t: 'The evidence is safe. Make the laptop <b>clean</b>, and give Lena the newest files that are <b>surely not touched</b> by the attacker.', obj: '4-7', test: s => { const d = by(s.devices, PC), [m, i] = evid(s); return m >= 0 && i >= 0 && d.built && d.image === 'Standard image' && d.backup === 'December 14'; },
      why: 'A fresh system is safer than a cleaned one. Every backup after the first sign, on December 15, may already hold the attacker\'s files.', hint: 'Compare the dates of the backups with the first alert. And where could the attacker\'s program still be: in a copy of the present disk?', how: [['go', 'devices'], ['row', PC], ['act', 'Reinstall and restore files'], ['set', 'image', 'Standard image'], ['set', 'backup', 'December 14'], ['save']] },
    { t: 'Back to work: the laptop is <b>on the network</b> again, and Omar can sign in, but with a password that the attacker has <b>never seen</b>.', obj: '4-7', test: s => { const u = by(s.users, 'omar.reyes'), d = by(s.devices, PC); return u.on && u.pw === AFTER && d.built && d.on && !d.iso; },
      why: 'Passwords change after the attacker is out. Otherwise the attacker may read the new one too.', hint: 'Look at the password line of the account: when was it changed? The password comes before the account is active again.', how: [['go', 'users'], ['row', 'omar.reyes'], ['act', 'Set a new password'], ['act', 'Enable account'], ['go', 'devices'], ['row', PC], ['act', 'Connect again']] },
  ],
  keep: [{ t: 'the other computers and the file server must keep working as they are.', test: s => s.devices.every(d => d.name === PC || (d.on && !d.iso && !d.built)) }, { t: 'Dana and the backup were not part of the attack, so their accounts must stay active.', test: s => ['dana.whitfield', 'svc-backup'].every(n => by(s.users, n).on) }],
};

/* ---------- 8: firewall and Wi-Fi ---------- */
const FROM = ['Any', 'Internet', 'Office network', 'Guest network', 'Store tills', 'WEB-01', 'DB-01', 'FS-01'], TO = ['Any', 'Internet', 'Card payments (198.51.100.60)', 'All servers', 'WEB-01', 'DB-01', 'FS-01'];
const PORT = ['Any', '443 HTTPS', '445 file sharing', '5432 database', '22 SSH'];
const covers = (o, x) => o === 'Any' || o === x || (o === 'Internet' && x === 'Card payments (198.51.100.60)') || (o === 'All servers' && ['DB-01', 'FS-01'].includes(x));
const passes = (rules, [f, t, p]) => rules.find(r => r.on && covers(r.from, f) && covers(r.to, t) && (r.port === 'Any' || r.port === p))?.act === 'Allow';
const wide = r => r.act === 'Allow' && r.from === 'Any' && r.to === 'Any';
const NEED = [['WEB-01', 'DB-01', PORT[3]], ['Office network', 'FS-01', PORT[2]], ['Store tills', TO[2], PORT[1]]], BASE = [['Internet', 'WEB-01', PORT[1]], ['Office network', 'Internet', PORT[1]]];
const NEVER = [['WEB-01', 'FS-01', PORT[2]], ['WEB-01', 'DB-01', PORT[4]], ['WEB-01', 'Internet', PORT[1]], ['WEB-01', 'FS-01', PORT[3]], ['Office network', 'DB-01', PORT[3]], ['Office network', 'FS-01', PORT[4]], ['Office network', 'DB-01', PORT[2]], ['Store tills', 'Internet', PORT[1]], ['Store tills', 'FS-01', PORT[2]], ['Store tills', TO[2], PORT[4]], ['Store tills', 'DB-01', PORT[3]], ['Internet', 'DB-01', PORT[3]], ['Internet', 'FS-01', PORT[2]], ['Internet', 'WEB-01', PORT[4]], ['DB-01', 'Internet', PORT[1]], ['FS-01', 'Internet', PORT[1]]];
const GUESTNO = [['Guest network', 'FS-01', PORT[2]], ['Guest network', 'DB-01', PORT[3]], ['Guest network', 'FS-01', PORT[1]], ['Guest network', 'DB-01', PORT[1]], ['Guest network', 'FS-01', PORT[4]]];
const wifi = (s, n) => by(s.wifi, n);
const network = {
  id: 'lab-network', title: 'Secure the firewall and the Wi-Fi', obj: '4-1a', mins: 20, portal: 'Network center',
  brief: 'Two years ago, somebody added a firewall rule that allows everything, "only for a day". It is still there, and guests share the office network. Close both holes. The shop and the tills must <b>keep working</b>.',
  state: {
    rules: [
      { name: 'Customers to the shop', act: 'Allow', from: 'Internet', to: 'WEB-01', port: PORT[1], on: true }, { name: 'Office to the web', act: 'Allow', from: 'Office network', to: 'Internet', port: PORT[1], on: true },
      { name: 'TEMP allow all', act: 'Allow', from: 'Any', to: 'Any', port: 'Any', on: true }],
    wifi: [
      { name: 'Birchline-Staff', sec: 'WPA2-Personal: one shared password', net: 'Office network', apart: false, portal: false, server: '', proof: '' },
      { name: 'Birchline-Guest', sec: 'Open: no password', net: 'Office network', apart: false, portal: false, server: '', proof: '' }],
    nac: { checks: ['Antivirus runs'], fail: 'Office network, with a message to the user' },
  },
  nav: [['Firewall', [['rules', 'Rules'], ['hits', 'Traffic of TEMP allow all']]], ['Wi-Fi', [['wifi', 'Wireless networks'], ['nac', 'Device health check']]], ['Plan', [['map', 'Networks and servers'], ['wish', 'Security standard']]]],
  start: 'rules',
  pages: {
    rules: {
      title: 'Firewall rules', text: 'Read from top to bottom, and the first match decides. What no rule allows is <b>denied</b>. New rules go to the end of the list. The firewall is stateful, and it answers DNS for all networks by itself.',
      acts: [{ l: 'Add rule', blade: 'rule' }], list: { from: 'rules', name: 'name', cols: [['Rule', (r, s) => `${(s.rules.indexOf(r) + 1) * 10}: ${r.name}`], ['Action', 'act'], ['From', 'from'], ['To', 'to'], ['Service', 'port'], ['Status', r => (r.on ? 'On' : 'Off')]] },
      row: { acts: [{ l: 'Edit rule', blade: 'edit' },
        { l: 'Move up', when: (r, s) => s.rules.indexOf(r) > 0, do: (r, s) => { const i = s.rules.indexOf(r); [s.rules[i - 1], s.rules[i]] = [r, s.rules[i - 1]]; return `The rule is number ${i * 10} now.`; } },
        { l: 'Turn off', when: r => r.on, do: r => { r.on = false; return `${r.name} is off.`; } }, { l: 'Turn on', when: r => !r.on, do: r => { r.on = true; return `${r.name} is on.`; } },
        { l: 'Delete', do: (r, s) => { s.rules.splice(s.rules.indexOf(r), 1); return `${r.name} is deleted.`; } }] },
    },
    hits: { title: 'Traffic of TEMP allow all', text: 'Everything that only this rule let through in the last 30 days. Omar asked around and wrote down the reasons.', html: () => T(['From', 'To', 'Service', 'Times', 'Reason'], [
      ['WEB-01', 'DB-01', '5432', '91,200', 'The shop reads its books and orders'], ['Office network', 'FS-01', '445', '33,040', 'Shared folders of the staff'], ['Store tills', '198.51.100.60', '443', '8,815', 'Card payments, cardpay.example'],
      ['Office network', 'DB-01', '5432', '6', 'Nora tried something in November. Not needed any more'], ['WEB-01', '203.0.113.99', '443', '3', 'Nobody knows'], ['Office network, a phone on Birchline-Guest', 'FS-01', '445', '14', 'A visitor looked around in our folders']]) },
    wifi: {
      title: 'Wireless networks', list: { from: 'wifi', name: 'name', cols: [['Name', 'name'], ['Security', 'sec'], ['Leads to', 'net']] },
      row: { html: r => `<dl class="po-dl">${[['Devices can see each other', r.apart ? 'No' : 'Yes'], ['Page with terms before access', r.portal ? 'Yes' : 'No'], ...(r.server ? [['Authentication server', r.server], ['Proof', r.proof]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`, acts: [{ l: 'Edit network', blade: 'wifi' }] },
    },
    nac: { title: 'Device health check', form: 'nac' },
    map: { title: 'Networks and servers', html: () => T(['Name', 'Address', 'What it is'], [['Office network', '10.20.5.0/24', 'Laptops of the staff'], ['Guest network', '10.20.90.0/24', 'Ready, but nothing uses it yet'], ['Quarantine network', '10.20.99.0/24', 'Reaches only the update server and the help page'], ['Store tills', '10.20.40.0/24', 'Checkouts in the three stores'], ['WEB-01', '172.16.50.10', 'The online shop'], ['DB-01', '10.20.1.30', 'Database of the shop'], ['FS-01', '10.20.1.21', 'File server'], ['RAD-01', '10.20.1.12', 'Authentication server (RADIUS)'], ['AP-01 to AP-06', '10.20.2.0/24', 'Access points']]) },
    wish: { title: 'Security standard', html: () => UL(['<b>Firewall:</b> a rule names who, to where, and which service. No "Any" for a whole rule.', '<b>Guests:</b> open Wi-Fi, but a page with our terms comes first. Guests reach websites over HTTPS and nothing inside. They can\'t see each other\'s devices.', '<b>Staff Wi-Fi:</b> newest WPA with 802.1X. Every laptop has a certificate. A password that somebody knows or steals must not be enough.', '<b>Health check:</b> disk encryption, updates, and antivirus. A laptop that fails can only repair itself.']) },
  },
  blades: (() => {
    const f = [text('name', 'Name'), pick('act', 'Action', ['Allow', 'Deny']), pick('from', 'From', FROM), pick('to', 'To', TO), pick('port', 'Service', PORT)];
    return {
      rule: form('Add rule', f, { into: 'rules', after: (s, v) => { v.on = true; } }), edit: form('Edit rule', f),
      wifi: form('Edit network', [
        pick('sec', 'Security', ['Open: no password', 'WPA2-Personal: one shared password', 'WPA3-Personal: one shared password', 'WPA3-Enterprise: 802.1X']),
        pick('server', 'Authentication server', ['AP-01', 'fw01', 'RAD-01', 'FS-01'], { show: v => v.sec.includes('802.1X') }), pick('proof', 'How a device proves who it is', ['User name and password (PEAP)', 'Certificate on the device (EAP-TLS)', 'Hardware address (MAC)'], { show: v => v.sec.includes('802.1X') }),
        pick('net', 'Leads to', ['Office network', 'Guest network', 'Store tills', 'Quarantine network']), tog('apart', 'Keep the devices apart from each other'), tog('portal', 'Show a page with terms first (captive portal)')]),
      nac: form('Device health check', [many('checks', 'A laptop needs', ['Antivirus runs', 'Updates installed', 'Disk encrypted', 'Company wallpaper']), pick('fail', 'A laptop that fails goes to', ['Office network, with a message to the user', 'Guest network', 'Quarantine network'])], { bind: 'nac' }),
    };
  })(),
  tasks: [
    { t: 'Find out what the business <b>really needs</b> from <b>TEMP allow all</b>, and write a narrow rule for each of these connections.', obj: '4-1a', test: s => { const r = s.rules.filter(x => !wide(x)); return NEED.every(x => passes(r, x)) && !NEVER.some(x => passes(r, x)); },
      why: 'Three connections had a reason. Each got one rule with who, to where, and which service. The tills reach one address, and not the whole internet.', hint: 'Read the traffic of the rule. Which lines have a reason that still counts? Each needs a rule with exactly its source, target, and service, and nothing wider.',
      how: [['Shop to its database', 'WEB-01', 'DB-01', PORT[3]], ['Office to shared folders', 'Office network', 'FS-01', PORT[2]], ['Tills to card payments', 'Store tills', TO[2], PORT[1]]].flatMap(([n, a, b, p]) => [['go', 'rules'], ['act', 'Add rule'], ['set', 'name', n], ['set', 'act', 'Allow'], ['set', 'from', a], ['set', 'to', b], ['set', 'port', p], ['save']]) },
    { t: 'Now end the rule that allows <b>everything</b>. Shop, shared folders, and tills still work.', obj: '4-1a', test: s => [...NEED, ...BASE].every(x => passes(s.rules, x)) && !s.rules.some(r => r.on && wide(r)) && !NEVER.some(x => passes(s.rules, x)),
      why: 'First the narrow rules, then the wide one goes. The other way round, the shop would have been down in between.', hint: 'Is the wide rule still on? If it is gone and this is not done, one of the needed connections has no rule, or another rule is too wide.', how: [['go', 'rules'], ['row', 'TEMP allow all'], ['act', 'Turn off']] },
    { t: 'Give <b>guests</b> what the security standard says. They need the Wi-Fi settings <b>and</b> a way to the web.', obj: '4-1a', test: s => { const w = wifi(s, 'Birchline-Guest'); return w.net === 'Guest network' && w.sec.startsWith('Open') && w.apart && w.portal && passes(s.rules, ['Guest network', 'Internet', PORT[1]]) && !passes(s.rules, ['Guest network', 'Internet', PORT[4]]) && !GUESTNO.some(x => passes(s.rules, x)); },
      why: 'Their own network keeps visitors away from the shared folders. The target Internet, and not Any, keeps the inside closed.', hint: 'Four things: which network the Wi-Fi leads to, the page with terms, devices apart, and a firewall rule. Would your rule also let guests reach a server inside?',
      how: [['go', 'wifi'], ['row', 'Birchline-Guest'], ['act', 'Edit network'], ['set', 'net', 'Guest network'], ['set', 'apart', true], ['set', 'portal', true], ['save'], ['go', 'rules'], ['act', 'Add rule'], ['set', 'name', 'Guests to the web'], ['set', 'act', 'Allow'], ['set', 'from', 'Guest network'], ['set', 'to', 'Internet'], ['set', 'port', PORT[1]], ['save']] },
    { t: 'People who left still know the password of the <b>staff Wi-Fi</b>. Change it so that each device proves <b>by itself</b> who it is, as the standard asks.', obj: '4-1a', test: s => { const w = wifi(s, 'Birchline-Staff'); return w.sec.startsWith('WPA3-Enterprise') && w.server === 'RAD-01' && w.proof.startsWith('Certificate') && w.net === 'Office network'; },
      why: 'With 802.1X there is no shared secret to take along. The access point only passes the question on, and the RADIUS server decides.', hint: 'Which security type uses 802.1X? The access point asks, but which server knows the answer? And which proof can\'t be told to somebody else?',
      how: [['go', 'wifi'], ['row', 'Birchline-Staff'], ['act', 'Edit network'], ['set', 'sec', 'WPA3-Enterprise: 802.1X'], ['set', 'server', 'RAD-01'], ['set', 'proof', 'Certificate on the device (EAP-TLS)'], ['save']] },
    { t: 'A laptop can be ours and still be <b>unhealthy</b>. Check what the standard names, and send laptops that fail to a place where they can only <b>repair themselves</b>.', obj: '4-1a', test: s => same(s.nac.checks, ['Antivirus runs', 'Updates installed', 'Disk encrypted']) && s.nac.fail === 'Quarantine network',
      why: '802.1X says whose laptop it is. The health check says whether it is safe. You need both answers.', hint: 'The standard names three checks. On the page Networks and servers, find the network that reaches only the update server.',
      how: [['go', 'nac'], ['set', 'checks', ['Antivirus runs', 'Updates installed', 'Disk encrypted']], ['set', 'fail', 'Quarantine network'], ['save']] },
  ],
  keep: [{ t: 'customers must reach the shop, and the office must reach websites.', test: s => BASE.every(x => passes(s.rules, x)) }],
};

export default [access, mobile, dlp, mail, vulns, alerts, incident, network];
