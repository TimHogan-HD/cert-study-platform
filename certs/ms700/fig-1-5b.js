// Lesson 1.5b: a Teams Room with faults to repair, and where the call of a virtual desktop runs.
import { lab } from './fig-1-5a.js';

/* ---------- repair the room ---------- */
const FIELDS = [
  ['Mailbox', [['auto', 'Invitations', [['accept', 'Accept by itself'], ['tent', 'Leave tentative']]], ['text', 'Text of the invitation', [['keep', 'Keep'], ['del', 'Delete']]], ['ext', 'Invitations from outside', [['yes', 'Process'], ['no', 'Ignore']]]]],
  ['Account', [['pw', 'Password', [['never', 'Never expires'], ['exp', 'Expires after 90 days']]], ['chg', 'Change at first sign-in', [['off', 'No'], ['on', 'Yes']]]]],
  ['License', [['lic', 'On the room account', [['basic', 'Rooms Basic'], ['pro', 'Rooms Pro'], ['e3', 'Microsoft 365 E3']]]]],
  ['Conditional Access', [['ca', 'What rooms must prove', [['mfa', 'Approve a prompt'], ['freq', 'Sign in every 8 hours'], ['comp', 'Compliant device, trusted place']]]]],
];
const GOOD = { auto: 'accept', text: 'keep', ext: 'yes', pw: 'never', chg: 'off', lic: 'pro', ca: 'comp' };
const HINT = {
  auto: 'The invitation waits for a yes, and the room has no person to say it.', text: 'The meeting is in the calendar, but the link to join it is gone. Where was that link?', ext: 'Invitations from other companies never reach the calendar.',
  pw: 'Everything works today. What happens to this room in 90 days?', chg: 'The screen asks for a new password, and there is nobody to choose one.',
  lic: { basic: 'This license has no Teams Phone in it, so there is no dial pad.', e3: 'A license for people is not allowed on a room device.' },
  ca: { mfa: 'The screen waits for an approval. Whose phone would show it?', freq: 'The room signs out during the day, and nobody signs it in again.' },
};
export const screen = s => (s.chg === 'on' ? ['Choose a new password', 'This account must change its password now.'] : s.ca === 'mfa' ? ['Approve the sign-in', 'We sent a request to your phone.'] : s.pw === 'exp' ? ['Sign in', 'The password has expired.'] : s.ca === 'freq' ? ['Sign in', 'Your organization asks you to sign in again.'] : s.lic === 'e3' ? ['License problem', 'This license is not meant for a room.'] : null);
const wrong = s => Object.keys(GOOD).filter(k => s[k] !== GOOD[k]);
export function roomlab(el) {
  let shown = null;
  lab(el, {
    cls: 'l15a l15b', title: 'Repair the room', hint: 'Room Harbor, mtr-harbor@contoso.com', check: 'Test the room', idle: 'Read the screen, change the setting behind it, then test the room.',
    goals: [
      { t: 'No Join button', q: 'Meetings appear, but nobody can join them from the console. A supplier\'s Zoom invitation does not even arrive. <b>Find both faults.</b>', s: { ...GOOD, text: 'del', ext: 'no' }, a: { text: 'keep', ext: 'yes' }, ok: 'The link sits in the text of the invitation. For Zoom, also switch on third-party join on the device.' },
      { t: 'New room', q: 'The room was set up in a hurry this morning, and never worked. <b>It has three faults.</b> One hides the next.', s: { ...GOOD, chg: 'on', lic: 'e3', auto: 'tent' }, a: { chg: 'off', lic: 'pro', auto: 'accept' }, ok: 'Password, license, calendar: check them in this order, because each one hides what comes after it.' },
      { t: 'Day 90', q: 'The room worked for three months. This morning it is signed out, like every room set up that week. <b>Make it stay signed in.</b>', s: { ...GOOD, pw: 'exp' }, a: { pw: 'never' }, ok: 'A room cannot answer a reminder to change its password.' },
      { t: 'New rule', q: 'Security now wants a second proof for every sign-in, and all rooms went dark. <b>Keep a second proof, but one that a room can give.</b>', s: { ...GOOD, ca: 'mfa' }, a: { ca: 'comp' }, ok: 'The device itself and its place are the proof. The rooms leave the policy that sends prompts.' },
      { t: 'Phone calls', q: 'The room joins meetings well. Now the team wants to <b>call customers on ordinary phone numbers</b> from the console.', s: { ...GOOD, lic: 'basic' }, a: { lic: 'pro' }, ok: 'Rooms Pro has Teams Phone in it, and Conditional Access too. The room still needs a number and an operator.' },
    ],
    body: `<div class="l15b-o"><div class="l15b-d"><div><b>Harbor</b><span data-o="st"></span></div><ul data-o="cal"></ul></div></div><div class="l15b-f">${FIELDS.map(([h, fs]) => `<div><h4>${h}</h4>${fs.map(([k, t, o]) => `<p>${t}</p><div class="l15a-c">${o.map(([v, x]) => `<button class="chip" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div>`).join('')}</div>`).join('')}</div>`,
    draw(root, s, checked, cur) {
      const first = !shown || shown.cur !== cur || JSON.stringify(s) === shown.start;
      if (first) shown = { cur, start: JSON.stringify(s), s: structuredClone(s) }; else if (checked) shown.s = structuredClone(s);
      const v = shown.s, bad = screen(v), li = (t, a, ok) => `<li class="${ok ? 'on' : ''}"><span>${t}</span><b>${a}</b></li>`;
      root.querySelector('[data-o=st]').textContent = JSON.stringify(s) === JSON.stringify(v) ? (bad ? 'Signed out' : 'Signed in') : 'Changed, not tested yet';
      const join = v.auto === 'tent' ? 'Tentative' : v.text === 'del' ? 'No Join button' : 'Join';
      root.querySelector('[data-o=cal]').innerHTML = bad ? `<li class="l15b-x"><span><b>${bad[0]}</b>${bad[1]}</span></li>`
        : li('10:00 Weekly planning, Ana Lima', join, join === 'Join') + li('11:30 Supplier call, from outside', v.ext === 'no' ? 'Not booked' : join, v.ext === 'yes' && join === 'Join') + li('Call a phone number', v.lic === 'pro' ? 'Dial pad' : 'Not available', v.lic === 'pro');
    },
    test(s) {
      const w = wrong(s); if (!w.length) return '';
      // The screen hides later faults, so name the one that a tester would meet first.
      const k = ['chg', 'ca', 'pw', 'lic', 'auto', 'text', 'ext'].find(x => w.includes(x)), h = HINT[k];
      return typeof h === 'string' ? h : h[s[k]];
    },
    end: 'The device shows the symptom. The cause sits in one of four places: mailbox, account, license, or Conditional Access.',
  });
}

/* ---------- where the call runs ---------- */
// kind: opt (media on the user's device), silent (its ports are closed), back (media in the virtual desktop), none (no call)
const box = (x, y, w, t, sub, hot) => `<rect x="${x}" y="${y}" width="${w}" height="54" rx="9" class="${hot || ''}"/><text x="${x + w / 2}" y="${y + 23}" class="t">${t}</text><text x="${x + w / 2}" y="${y + 42}">${sub}</text>`;
const map = kind => {
  const media = kind === 'opt' || kind === 'silent' ? `<path class="m ${kind}" d="M70 136V54"/>` : kind === 'back' ? '<path class="m back" d="M250 136V54M132 163H188"/>' : '';
  const tag = (x, y, w, t, c) => `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="23" rx="5" class="l"/><text x="${x}" y="${y + 4}" class="${c || ''}">${t}</text>`;
  return `<svg viewBox="0 0 320 236" role="img" aria-label="Path of audio and video"><path class="p" d="M132 ${kind === 'back' ? 176 : 163}H188"/>${kind === 'back' ? '' : '<path class="p" d="M250 136V54"/>'}${media}
${box(0, 1, 319, 'Microsoft 365 and the other person', 'Teams call')}${box(1, 136, 131, 'User\'s device', kind === 'opt' || kind === 'silent' ? 'runs the call' : 'shows a picture', kind === 'opt' ? 'hot' : '')}${box(188, 136, 131, 'Virtual desktop', kind === 'back' ? 'runs the call' : 'runs Teams', kind === 'back' ? 'warm' : '')}
${kind === 'opt' ? tag(70, 96, 124, 'Audio and video', 'b') : kind === 'silent' ? tag(70, 96, 124, 'Blocked', 'r') : kind === 'back' ? tag(250, 96, 124, 'Audio and video', 'r') : tag(70, 96, 124, 'No call', 'r')}${kind === 'back' ? tag(160, 222, 270, 'Audio and video, sent a second time', 'r') : tag(250, 96, 124, 'Chat, signals') + tag(160, 222, 270, 'Only a picture of the desktop')}</svg>`;
};
export function vdimap(el) {
  el.innerHTML = `<div class="fig l15b"><div class="bar"><b>Where the call runs</b><span class="hintx">Thick line: audio and video</span></div><div class="l15b-m"><div><h4>With optimization</h4>${map('opt')}<ul><li>One short way for sound and video</li><li>The server only runs the app</li><li>Supported</li></ul></div><div><h4>Without optimization</h4>${map('back')}<ul><li>Everything passes the server twice</li><li>Every call costs server power</li><li>Not supported for calls</li></ul></div></div><div class="cap">The other person's sound comes back on the same lines. The user sees Teams in the same window both times.</div></div>`;
}
const kindOf = s => (s.client === 'app' ? (s.net === 'user' ? 'opt' : 'silent') : s.pol === 'only' ? 'none' : 'back');
const SAY = { opt: ['AVD SlimCore Media Optimized', 'Good sound and video'], silent: ['AVD SlimCore Media Optimized', 'The call connects, but there is no sound'], back: ['Warning: not optimized', 'Slow video, busy servers'], none: ['Warning: not optimized', 'Chat works. Calls and meetings are off'] };
export function vdilab(el) {
  lab(el, {
    cls: 'l15a l15b', title: 'Repair the virtual desktop', hint: 'Azure Virtual Desktop, Windows laptops', idle: 'Change a setting and watch the thick line. Then check.',
    goals: [
      { t: 'No sound', q: 'In the head office, calls from virtual desktops are fine. <b>In the new branch, they connect, but nobody hears anything.</b>', s: { client: 'app', net: 'server', pol: 'def' }, a: { net: 'user' }, ok: 'An optimized call starts at the laptop. So the network of the laptop needs the ports, not that of the server.' },
      { t: 'Jerky video', q: 'At home, video is jerky, and Teams shows a warning icon. <b>The people must be able to call, with good quality.</b>', s: { client: 'old', net: 'user', pol: 'def' }, a: { client: 'app' }, ok: 'The plug-in in the client is what hands the call over to the laptop. Without it, the server does the work.' },
      { t: 'Protect servers', q: 'Contractors use old computers that you <b>cannot change</b>. Their calls slow the servers down for everybody. <b>No call may run on the servers.</b> Chat must go on.', s: { client: 'old', net: 'user', pol: 'def' }, a: { pol: 'only' }, ok: 'The policy only acts when a user is not optimized. On a good client, the same person can still call.' },
    ],
    body: `<div class="l15b-v" data-noacr><div data-o="map"></div><div><p class="l15b-t">Teams shows</p><p data-o="b"></p><p class="l15b-t">The user gets</p><p data-o="q"></p></div></div><div class="l15b-f">${[['client', 'Client on the laptop', [['app', 'Current Windows App'], ['old', 'Old client, no plug-in']]], ['net', 'UDP 3478 to 3481 is open from', [['user', 'The user\'s network'], ['server', 'Only the server network']]], ['pol', 'Teams VDI policy', [['def', 'Default'], ['only', 'Calls only when optimized']]]].map(([k, t, o]) => `<div><h4>${t}</h4><div class="l15a-c">${o.map(([v, x]) => `<button class="chip" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div>`,
    draw(root, s) { const k = kindOf(s); root.querySelector('[data-o=map]').innerHTML = map(k); root.querySelector('[data-o=b]').textContent = SAY[k][0]; root.querySelector('[data-o=q]').textContent = SAY[k][1]; },
    test(s, i) {
      const k = kindOf(s);
      if (i === 2) return s.client !== 'old' ? 'These computers cannot be changed. Which setting is in your hands?' : k === 'back' ? 'The thick line still passes the server. What stops calls only for people who are not optimized?' : s.net !== 'user' ? 'The ports were fine. Put them back.' : '';
      if (k === 'none') return 'Now nobody is on the server, but these people cannot call at all.';
      if (k === 'back') return 'The virtual desktop runs the call. What is missing on the laptop?';
      if (k === 'silent') return 'The laptop runs the call. From which network must it reach Microsoft 365?';
      return s.pol !== 'def' ? 'This works, but the policy change was not needed. Put it back.' : '';
    },
  });
}
