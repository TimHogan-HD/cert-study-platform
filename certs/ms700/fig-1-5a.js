// Lesson 1.5a: the license desk, provisioning a phone from afar, and update rings.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The frame of a figure with goals; lesson 1.5b uses it too. A button with data-k and data-v sets that part of the state (a list when it is one).
// d: { cls, title, hint, goals: [{ t, q, s: start state, a: what the answer changes, ok }], body: html, draw(el, s, checked, i), test(s, i): '' or what is wrong, act(name, s): a message, end, idle }
export function lab(el, d) {
  let cur = 0, s, checked = false;
  const done = new Set();
  el.innerHTML = `<div class="fig ${d.cls}"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">${esc(d.hint || '')}</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.goals.map((g, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${g.t}</span></button>`).join('')}</div><div class="dstk kq-q">${d.goals.map((g, i) => `<div data-q="${i}"><p>${g.q}</p></div>`).join('')}</div></div>
${d.body}<div class="kq-bar"><button class="btn pri" data-a="check">${d.check || 'Check'}</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw() {
    el.querySelectorAll('.kq-nav [data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', done.has(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur));
    d.draw(el, s, checked, cur);
    el.querySelectorAll('[data-k]').forEach(b => { const on = [].concat(s[b.dataset.k] ?? []).includes(b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  const idle = () => say('', 'Not checked yet', d.idle);
  const go = i => { cur = i; s = structuredClone(d.goals[i].s); checked = false; draw(); idle(); };
  const check = () => { const bad = d.test(s, cur); checked = true; if (!bad) done.add(cur); draw(); say(bad ? 'bad' : 'ok', bad ? 'Not yet' : 'Right', bad || d.goals[cur].ok); };
  el.querySelector('.fig').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const { i, k, v, a, act } = b.dataset;
    if (i !== undefined) return go(+i);
    if (k) { if (Array.isArray(s[k])) s[k] = s[k].includes(v) ? s[k].filter(x => x !== v) : [...s[k], v]; else s[k] = v; checked = false; draw(); return idle(); }
    if (act) { const r = d.act(act, s); if (!d.test(s, cur)) return check(); checked = false; draw(); return say(r[0], r[1], r[2]); }
    if (a === 'check') return check();
    if (a === 'reset') return go(cur);
    if (a === 'show') { s = { ...structuredClone(d.goals[cur].s), ...structuredClone(d.goals[cur].a) }; checked = false; draw(); say('tip', 'One answer', 'Compare it with the start, then check it.'); }
  };
  go(0);
}

/* ---------- the license desk ---------- */
const TPS = 'Teams Phone Standard', FL = 'Teams Phone for Frontline', CP = 'Domestic Calling Plan', SH = 'Teams Shared Space', RB = 'Teams Rooms Basic', RP = 'Teams Rooms Pro', E3 = 'Microsoft 365 E3', RA = 'Teams Phone Resource Account', PG = 'Pay-As-You-Go Calling Plan';
const noShared = 'Shared Space is for shared phones and panels, not for a person.', noCP = 'The other operator carries the calls. A Calling Plan is Microsoft\'s own phone service.', noPerson = 'A license for people does not belong on a phone menu.';
// w: licenses the account needs, with what is missing without each. x: why another one is wrong. ok: why the answer is right.
const STAFF = [
  { k: 'mona', n: 'Mona, finance chief', d: 'Has Microsoft 365 E5' }, { k: 'farid', n: 'Farid, accountant', d: 'Has E3 and Teams Enterprise' }, { k: 'ben', n: 'Ben, sales associate', d: 'Has Microsoft 365 F3' }, { k: 'liam', n: 'Liam, support lead', d: 'Has E5, calls only colleagues' },
];
export const DESK = [
  { pal: [TPS, FL, CP, SH], rows: [
    { ...STAFF[0], w: { [CP]: 'She has Teams Phone, but no operator yet. Who carries the call?' }, x: { [TPS]: 'You would pay twice. Look at what E5 already holds.', [FL]: 'This is for F1 and F3 workers, and E5 has Teams Phone.', [SH]: noShared }, ok: 'E5 has Teams Phone. Only the minutes were missing.' },
    { ...STAFF[1], w: { [TPS]: 'E3 has no Teams Phone, so there is no dial pad.', [CP]: 'He has a dial pad, but no operator. Who carries the call?' }, x: { [FL]: 'This one needs a frontline license, F1 or F3.', [SH]: noShared }, ok: 'Teams Phone for the dial pad, a Calling Plan for the way out.' },
    { ...STAFF[2], w: { [FL]: 'He has no license that fits a frontline worker yet.', [CP]: 'He has no operator. Who carries the call?' }, x: { [TPS]: 'It is meant for office licenses. F3 has a version of its own.', [SH]: noShared }, ok: 'The frontline version of Teams Phone, and a Calling Plan.' },
    { ...STAFF[3], w: {}, x: { [CP]: 'Calls between colleagues stay inside Teams. No operator is involved.', [TPS]: 'E5 already holds it.', [FL]: 'E5 already holds Teams Phone.', [SH]: noShared }, ok: 'Nothing to add. Teams calls between colleagues need no operator.' }] },
  { pal: [TPS, FL, CP, SH], rows: [
    { ...STAFF[0], w: {}, x: { [CP]: noCP, [TPS]: 'E5 already holds it.', [FL]: 'E5 already holds Teams Phone.', [SH]: noShared }, ok: 'Nothing to add. E5 has Teams Phone, and the operator does the rest.' },
    { ...STAFF[1], w: { [TPS]: 'The operator carries calls, but Teams still needs its phone part.' }, x: { [CP]: noCP, [FL]: 'This one needs F1 or F3.', [SH]: noShared }, ok: 'Teams Phone stays. The operator replaces the Calling Plan.' },
    { ...STAFF[2], w: { [FL]: 'The operator carries calls, but Teams still needs its phone part.' }, x: { [CP]: noCP, [TPS]: 'F3 has a version of its own.', [SH]: noShared }, ok: 'Teams Phone for Frontline stays. Nothing else.' },
    { ...STAFF[3], w: {}, x: { [CP]: 'Calls between colleagues stay inside Teams. No operator is involved.', [TPS]: 'E5 already holds it.', [FL]: 'E5 already holds Teams Phone.', [SH]: noShared }, ok: 'He never needed an operator, so nothing changes for him.' }] },
  { pal: [SH, RB, RP, E3], rows: [
    { k: 'lobby', n: 'Phone in the lobby', d: 'Calls inside the company', w: { [SH]: 'The phone has no license for a shared place.' }, x: { [RB]: 'This is for room systems, not phones.', [RP]: 'It would show the meeting screen, with a calendar.', [E3]: 'A person\'s license shows a person\'s screen: calendar and all.' }, ok: 'One license for one phone, and Teams Phone is in it.' },
    { k: 'panel', n: 'Panel at the training room', d: 'No room system inside', w: { [SH]: 'The panel has no license for a shared place.' }, x: { [RB]: 'Rooms Basic does not cover panels at all.', [RP]: 'It works, but you pay for a room system that is not there.', [E3]: 'It is made for a person.' }, ok: 'A panel alone is a shared device.' },
    { k: 'small', n: 'Small meeting room', d: 'Room system, one of 12, no phone number', w: { [RB]: 'The room system has no license that fits.' }, x: { [SH]: 'Shared Space does not work on Teams Rooms devices.', [RP]: 'It works, but nothing here needs more than the free license.', [E3]: 'Licenses for people are not allowed on shared meeting devices.' }, ok: 'Free, and you are below 25 rooms.' },
    { k: 'board', n: 'Boardroom', d: 'Room system and a panel, same account', w: { [RP]: 'The panel changes the answer. Which room license covers it?' }, x: { [RB]: 'Rooms Basic allows one room system and no panel.', [SH]: 'Shared Space does not work on an account of a room system.', [E3]: 'Licenses for people are not allowed on shared meeting devices.' }, ok: 'One account, one license, and both devices are covered.' }] },
  { pal: [RA, PG, TPS, CP], rows: [
    { k: 'menu', n: 'Main menu', d: 'Auto attendant. It answers and passes on calls inside Teams', w: { [RA]: 'The menu has no license.' }, x: { [PG]: 'It never calls out, and answering costs nothing.', [TPS]: noPerson, [CP]: 'It never calls out.' }, ok: 'Free, but it must be ordered and assigned.' },
    { k: 'queue', n: 'Support queue', d: 'When it is full, it calls a mobile number outside', w: { [RA]: 'The queue has no license.', [PG]: 'The queue itself makes that outside call. What pays for it?' }, x: { [TPS]: noPerson, [CP]: 'A phone menu pays by the minute. This plan is for people.' }, ok: 'The account that places the call needs the paid plan, not the agents.' },
    { k: 'staff', n: 'Each of 200 warehouse workers', d: 'Has E3. Rarely calls out, shows the shared number', w: { [TPS]: 'They still need Teams Phone to call at all.' }, x: { [CP]: '200 plans for a few calls. The shared account pays instead.', [PG]: 'The shared account pays, not each worker.', [RA]: 'Never put this on a person.' }, ok: 'With Shared Calling, a person needs only Teams Phone.' },
    { k: 'share', n: 'Account behind the shared number', d: 'All the warehouse calls go out through it', w: { [RA]: 'Its own license is missing.', [PG]: 'The number comes from Microsoft, so the calls need a plan.' }, x: { [TPS]: noPerson, [CP]: 'A phone menu pays by the minute. This plan is for people.' }, ok: 'This one account pays for all 200.' }] },
];
const verdict = (r, have) => Object.entries(r.x).find(([l]) => have.includes(l))?.[1] || Object.entries(r.w).find(([l]) => !have.includes(l))?.[1] || '';
const none = g => Object.fromEntries(DESK[g].rows.map(r => [r.k, []])), best = g => Object.fromEntries(DESK[g].rows.map(r => [r.k, Object.keys(r.w)]));
export function licdesk(el) {
  lab(el, {
    cls: 'l15a', title: 'Choose the licenses', hint: 'Tap a license to add or remove it', check: 'Check the desk', idle: 'Add what is missing, and nothing more. Then check.',
    goals: [
      { t: 'People', q: 'Mona, Farid and Ben must call customers on ordinary phone numbers. <b>Microsoft is the phone operator.</b>', s: none(0), a: best(0), ok: 'Three things for each call: Teams, Teams Phone, and an operator.' },
      { t: 'Other operator', q: 'Contoso signs with a phone company through <b>Operator Connect</b>. Take away what nobody needs any more.', s: best(0), a: best(1), ok: 'The way out changed, so only the Calling Plan went.' },
      { t: 'Shared places', q: 'License the place, not a person. <b>One of these four can stay free.</b>', s: none(2), a: best(2), ok: 'First ask which device it is, then whether a panel or a number is involved.' },
      { t: 'Phone menus', q: 'All numbers here are <b>Microsoft numbers</b>. Who really places the outside call?', s: none(3), a: best(3), ok: 'The license follows the account that places the call.' },
    ],
    body: `<div class="dstk">${DESK.map((g, i) => `<div data-g="${i}">${g.rows.map(r => `<div class="l15a-r"><div><b>${r.n}</b>${r.d}</div><div class="l15a-c">${g.pal.map(l => `<button class="chip" data-k="${r.k}" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</div><div class="dstk l15a-v"><p data-t="">Not checked</p>${[...new Set([...Object.values(r.w), ...Object.values(r.x)])].map(t => `<p class="bad" data-t="${esc(t)}">${t}</p>`).join('')}<p class="ok" data-t="ok">${r.ok}</p></div></div>`).join('')}</div>`).join('')}</div>`,
    draw(root, s, checked, cur) {
      root.querySelectorAll('[data-g]').forEach((g, i) => { g.classList.toggle('on', i === cur); g.querySelectorAll('.l15a-r').forEach((x, j) => { const t = i === cur && checked ? verdict(DESK[i].rows[j], s[DESK[i].rows[j].k]) || 'ok' : ''; x.querySelectorAll('[data-t]').forEach(p => p.classList.toggle('on', i === cur && p.dataset.t === t)); }); });
    },
    test(s, i) { const n = DESK[i].rows.filter(r => verdict(r, s[r.k])).length; return n ? `${n} of ${DESK[i].rows.length} accounts are not right yet. The reason stands next to each one.` : ''; },
  });
}

/* ---------- provision a phone from afar ---------- */
const VC = '482915', SC = 'H7KQ2MXRD', DEV = 'lobby-phone-01', ME = 'noor.aziz';
const STATE = s => (s.phone === 'in' ? 'Signed in' : s.phone === 'ready' ? 'Ready for provisioning' : s.mac ? 'Awaiting activation' : 'Not listed');
export function provlab(el) {
  const base = { mac: false, vc: '', phone: 'new', sc: false, login: false, who: '', block: 'spare' };
  const fine = (t, h = 'Done') => ['', h, t], bad = (t, h = 'That does not work') => ['bad', h, t];
  const codes = to => `<div class="l15a-c"><button class="btn" data-act="${to}-v">6-digit code</button><button class="btn" data-act="${to}-s">Sign-in code</button></div>`;
  lab(el, {
    cls: 'l15a', title: 'Put a phone into service from your desk', hint: 'You are Noor. The phone is in Denver', check: 'Is it in service?', idle: 'Use the buttons in the three places. Each step answers here.',
    goals: [
      { t: 'New phone', q: 'A new phone lies in a box in Denver. Nobody there may learn a password. <b>Bring it into service.</b>', s: base, a: { mac: true, vc: 'ok', phone: 'in', sc: true, login: true, who: DEV }, ok: 'The installer typed six digits and never saw a password. Now add the phone to a group and give it a template.' },
      { t: 'Code refused', q: 'You added this phone and made a code on Friday. It is Monday, and <b>the phone refuses the code.</b>', s: { ...base, mac: true, vc: 'old' }, a: { vc: 'ok', phone: 'in', sc: true, login: true, who: DEV }, ok: 'A verification code lives 24 hours. The device stays listed, so you only needed a new code.' },
      { t: 'New policy', q: 'Since the security team changed a policy, <b>remote sign-in fails at every site.</b> This phone is ready and waits.', s: { ...base, mac: true, vc: 'ok', phone: 'ready', block: 'all' }, a: { block: 'spare', phone: 'in', sc: true, login: true, who: DEV }, ok: 'The page microsoft.com/devicelogin is the device code flow. Block it for everybody, and no phone can be signed in this way.' },
    ],
    body: `<div class="l15a-p"><div><h4>1. Pro Management portal</h4><p>Planning &gt; Android devices</p><dl><dt>Device</dt><dd><code>00-00-5E-00-53-0A</code></dd><dt>State</dt><dd data-o="state"></dd><dt>Verification code</dt><dd data-o="vc"></dd><dt>Sign-in code</dt><dd data-o="sc"></dd></dl><div class="l15a-c"><button class="btn" data-act="mac">Add</button><button class="btn" data-act="vc">Generate verification code</button><button class="btn" data-act="sc">Sign in a user</button></div></div>
<div><h4>2. The phone in Denver</h4><p>Settings &gt; Provision device</p><div class="l15a-s" data-o="phone"></div><p>The installer types:</p>${codes('ph')}</div>
<div><h4>3. Your browser</h4><p>microsoft.com/devicelogin</p><div class="l15a-s" data-o="web"></div><p>You type:</p>${codes('web')}<p>Then you sign in as:</p><div class="l15a-c"><button class="btn" data-act="dev">${DEV}</button><button class="btn" data-act="me">${ME}</button></div></div></div>
<div class="l15a-b"><b>Conditional Access: block device code flow for</b><div class="seg" role="group" aria-label="Block device code flow for"><button data-k="block" data-v="all">Everybody</button><button data-k="block" data-v="spare">All but device accounts</button></div></div>`,
    draw(root, s) {
      const o = { state: STATE(s), vc: s.vc ? `<code>${VC}</code>${s.vc === 'old' ? ' made 3 days ago' : ' valid 24 hours'}` : 'None yet', sc: s.sc ? `<code>${SC}</code>` : 'None yet', phone: s.phone === 'in' ? `<b>${s.who}</b>Ready for calls` : s.phone === 'ready' ? '<b>Provisioned</b>Waiting for sign-in' : '<b>Enter the code</b>from your administrator', web: s.phone === 'in' ? '<b>Signed in</b>You can close this page' : s.login ? '<b>Code accepted</b>Choose an account' : '<b>Enter code</b>shown for your device' };
      root.querySelectorAll('[data-o]').forEach(x => { x.innerHTML = o[x.dataset.o]; });
    },
    act(a, s) {
      if (s.phone === 'in') return bad('This phone is signed in already. Start over to try another way.', 'Nothing to do');
      if (a === 'mac') { if (s.mac) return bad('The portal refuses a duplicate. The device is listed already, so what is really missing?'); s.mac = true; return fine('The phone is listed and waits: Awaiting activation. It does not know this yet.'); }
      if (a === 'vc') { if (!s.mac) return bad('A code belongs to a device in the list. Add the device first.'); if (s.phone === 'ready') return bad('This phone has proved itself already. What comes after activation?', 'Not needed'); s.vc = 'ok'; return fine('You read these six digits to the installer. They are valid for 24 hours.'); }
      if (a === 'sc') { if (s.phone !== 'ready') return bad('First the phone must prove that it is the listed one. The person on site does that part.'); s.sc = true; return fine('The portal shows a second code. This one is for you, not for the installer.'); }
      if (a === 'ph-v') { if (!s.vc) return bad('You have not made this code yet.'); if (s.vc === 'old') return bad('The phone refuses it. How old is this code?'); if (s.phone === 'ready') return bad('The phone has this code already. The next step is at your desk.', 'Not needed'); s.phone = 'ready'; return fine('The phone and the portal have found each other: Ready for provisioning.'); }
      if (a === 'ph-s') return bad(s.sc ? 'The phone wants its own six digits. This code signs an account in, and that happens in a browser.' : 'You have not made this code yet.');
      if (a === 'web-v') return bad(s.vc ? 'This page signs an account in. The six digits only prove which phone it is.' : 'You have not made this code yet.');
      if (a === 'web-s') { if (!s.sc) return bad('You have not made this code yet. The portal gives it to you after activation.'); s.login = true; return fine('The page knows which phone you mean. Now, whose phone is it?'); }
      if (!s.login) return bad('The page asks for a code first.');
      if (a === 'me') return bad('Then the lobby phone would be yours, with your chats and your voicemail. Use the account of the device.');
      if (s.block === 'all') return bad('Sign-in blocked by policy. The code and the account are right, so look at Conditional Access.');
      s.phone = 'in'; s.who = DEV; return fine('');
    },
    test: s => (s.phone === 'in' && s.who === DEV ? '' : `The phone is not signed in. The portal says: ${STATE(s)}.`),
  });
}

/* ---------- update rings ---------- */
const DEVS = [['test', 'Two test phones', 'In the IT room'], ['shop', '40 shop phones', 'Used all day'], ['lobby', '12 lobby phones', 'Shared by visitors'], ['board', 'Boardroom phone', 'Used by the directors']], RINGS = [['Staging', 'Day 0 to 6'], ['General', 'Day 7 to 13'], ['Executive', 'Day 14 to 20']];
export function ringlab(el) {
  const right = { test: '0', shop: '1', lobby: '1', board: '2' }, rings = s => Object.keys(right).every(k => s[k] === right[k]);
  lab(el, {
    cls: 'l15a', title: 'Who gets the update first?', hint: 'Updates install between 12 AM and 5 AM', idle: 'Choose a ring for each row, and what to do with the update.',
    goals: [
      { t: 'After the move', q: 'All phones came over from the Teams admin center, and all landed in General. <b>A bad update must hit IT first, and the directors last.</b>', s: { test: '1', shop: '1', lobby: '1', board: '1', act: 'run' }, a: right, ok: 'Now a fault shows up in the IT room a week before it could reach a shop.' },
      { t: 'Bad release', q: 'Day 3: a new release breaks the headsets on the test phones. <b>Stop it, but let other fixes through.</b>', s: { ...right, act: 'run' }, a: { act: 'one' }, ok: 'Only this update stops, and it stays stopped until you resume it.' },
      { t: 'Urgent fix', q: 'A good release cures a fault that cuts off the boardroom. The directors need it at 3 PM. <b>They are in a call right now.</b>', s: { ...right, act: 'run' }, a: { act: 'force' }, ok: 'A forced update does not wait for the ring or the night. When free means after the call.' },
    ],
    body: `<div class="l15a-g">${DEVS.map(([k, n, d]) => `<div><div><b>${n}</b>${d}</div>${RINGS.map(([r, t], i) => `<button data-k="${k}" data-v="${i}"><b>${r}</b>${t}</button>`).join('')}</div>`).join('')}</div>
<div class="l15a-b"><b>What to do with this update</b><div class="l15a-c">${[['run', 'Let it run'], ['one', 'Pause this update'], ['all', 'Pause all updates'], ['force', 'Force it on the boardroom, when free']].map(([v, t]) => `<button class="chip" data-k="act" data-v="${v}">${t}</button>`).join('')}</div></div>`,
    draw() {},
    test(s, i) {
      if (i === 0) return s.test !== '0' ? 'Where do you want to see a fault first?' : s.board !== '2' ? 'The directors should be last. Which ring starts on day 14?' : !rings(s) ? 'Shops and visitors belong in the middle: after the test, before the directors.' : s.act !== 'run' ? 'The rings are right. Nothing is wrong with the update, so let it run.' : '';
      if (i === 1) return s.act === 'all' ? 'This also holds back security fixes. And it ends by itself after 2 weeks, with the bad update still waiting.' : s.act === 'force' ? 'That would bring the fault to the boardroom.' : s.act !== 'one' ? 'On day 7 it reaches the shops and the lobby. Moving rings only changes who suffers.' : !rings(s) ? 'The rings were fine. Put them back.' : '';
      return s.act === 'force' ? (rings(s) ? '' : 'The rings were fine. Put them back.') : s.board === '0' ? 'Even in Staging, it installs at night. They need it at 3 PM.' : 'With this, the boardroom waits for its ring, two weeks from now.';
    },
    end: 'Default rings after a release. You can change the days, up to 60 in total, and add rings of your own.',
  });
}
