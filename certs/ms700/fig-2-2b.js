// Lesson 2.2b: a chat window that changes with the messaging policy of the person who looks at it.
import { board, seg } from './fig-1-4a.js';
const WHO = { b: ['Ben', 'Shop Staff'], a: ['Ana', 'Shop Managers'] };
const PLACE = { small: ['Chat of 4 people', 'Rota this week'], big: ['Chat of 40 people', 'All shops'], ch: ['Channel', 'Shop Floor > General'] };
const P = x => ({ edit: true, del: true, own: false, gif: true, urg: true, read: 'user', voice: 'both', ...x });
const S = (x = {}) => ({ who: 'b', at: 'small', oce: true, b: P(x.b), a: P(x.a), ...x.top });
// What a person can do in a place: { key: [shows, the reason] }.
export function can(s, who, at) {
  const p = s[who], ch = at === 'ch', off = 'Off in the policy', yes = 'On in the policy';
  const on = v => [v, v ? yes : off];
  return {
    edit: on(p.edit), del: on(p.del),
    other: !ch ? [false, 'Only for team owners, in channels'] : who !== 'a' ? [false, `${WHO[who][0]} does not own the team`] : on(p.own),
    gif: !p.gif ? [false, off] : s.oce ? [true, yes] : [false, 'Connected experiences are off'],
    urg: ch ? [false, 'Only in chats'] : at === 'big' ? [false, 'Not with more than 20 people'] : on(p.urg),
    voice: p.voice === 'no' ? [false, off] : ch && p.voice === 'chat' ? [false, 'The policy allows it in chats only'] : [true, yes],
    read: ch ? [false, 'Only in chats'] : at === 'big' ? [false, 'Not with more than 20 people'] : p.read === 'none' ? [false, off] : p.read === 'all' ? [true, 'On, and nobody can switch it off'] : [true, 'On, but each user may switch it off'],
  };
}
const LABEL = { edit: 'Edit own message', del: 'Delete own message', other: 'Delete a message of others', gif: 'Send a GIF', urg: 'Mark as urgent', voice: 'Record a voice message', read: 'See who has read it' };
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
// Only the named keys of a policy may differ from the start.
const only = (s, g, who, keys) => Object.keys(s[who]).every(k => keys.includes(k) || s[who][k] === g[who][k]);
const other = 'You changed more than the goal asks for. Compare with the start.';
const GOALS = [
  { t: 'No changes', q: 'The shops agree on prices in chats. <b>Ben and the other shop staff must not be able to change or remove what they have sent.</b> The managers keep their rights.', s: S(), a: { 'b.edit': false, 'b.del': false },
    test: s => { const g = S(); return s.b.edit || s.b.del ? `Ben can still ${s.b.edit ? 'edit' : 'delete'} a sent message.` : !same(s.a, g.a) ? 'The managers should keep their rights.' : !only(s, g, 'b', ['edit', 'del']) || !s.oce ? other : ''; }, ok: 'Two switches. It is Ben who acts, so it is Ben\'s policy that counts.' },
  { t: 'Bad post', q: 'Ben wrote something rude in the channel General. Ana owns the team, but <b>cannot delete Ben\'s post. Make it possible.</b>', s: S({ top: { at: 'ch', who: 'a' } }), a: { 'a.own': true, who: 'a', at: 'ch' },
    test: s => { const g = S(); return !s.a.own ? s.b.own ? 'You changed Ben\'s policy. Who wants to delete the post?' : 'Look at the channel as Ana. Which line is off?' : !same(s.b, g.b) || !only(s, g, 'a', ['own']) || !s.oce ? other : ''; }, ok: 'This switch is off by default. Without it, not even a team owner can remove the posts of others.' },
  { t: 'No GIFs', q: 'Ben complains that there is no GIF button. The policy allows Giphy. <b>Find the reason, and repair it.</b>', s: S({ top: { oce: false } }), a: { oce: true },
    test: s => { const g = S(); return !s.oce ? 'The policy already says yes. Read the reason next to the GIF line.' : !same(s.b, g.b) || !same(s.a, g.a) ? 'GIFs are back, but the policies were fine. Put them back.' : ''; }, ok: 'Giphy also needs Optional Connected Experiences, a privacy setting of Microsoft 365. The same is true for link previews.' },
  { t: 'Was it read?', q: 'In small chats, <b>Ana and Ben must always see whether a message was read. Nobody may switch that off.</b>', s: S({ b: { read: 'none' } }), a: { 'a.read': 'all', 'b.read': 'all' },
    test: s => { const g = S(), bad = ['a', 'b'].find(k => s[k].read !== 'all'); return bad ? s[bad].read === 'none' ? `${WHO[bad][0]} has no read receipts at all.` : `${WHO[bad][0]} can still switch them off.` : !only(s, g, 'a', ['read']) || !only(s, g, 'b', ['read']) || !s.oce ? other : ''; }, ok: 'For a whole company, every messaging policy needs the same value. In the chat of 40 people, it still does nothing.' },
  { t: 'Calm channel', q: '<b>Voice messages only in chats, never in channels. And no more urgent messages.</b> This is for Ben and the shop staff.', s: S(), a: { 'b.voice': 'chat', 'b.urg': false },
    test: s => { const g = S(); return s.b.voice === 'both' ? 'Look at the channel as Ben. Voice messages still work there.' : s.b.voice === 'no' ? 'Now voice messages are gone from chats too.' : s.b.urg ? 'Ben can still mark a message as urgent.' : !same(s.a, g.a) ? 'This was only for the shop staff.' : !only(s, g, 'b', ['voice', 'urg']) || !s.oce ? other : ''; }, ok: 'Voice messages have three values, not two. An urgent message rings every 2 minutes, for 20 minutes.' },
];
const YN = [['true', 'On'], ['false', 'Off']];
const FIELDS = [['edit', 'Edit sent messages', YN], ['del', 'Delete sent messages', YN], ['own', 'Owners can delete sent messages', YN], ['gif', 'Use Giphy in conversations', YN], ['urg', 'Send urgent messages', YN], ['read', 'Read receipts', [['user', 'User controlled'], ['all', 'On for everyone'], ['none', 'Off']]], ['voice', 'Create voice messages', [['both', 'Chats and channels'], ['chat', 'Chats only'], ['no', 'Off']]]];
export function chatwindow(el) {
  board(el, { cls: 'l22b', title: 'One chat window, two policies', hint: 'Shop staff and store managers', idle: 'Change a policy, and look at the window as Ben and as Ana. Then check.', goals: GOALS,
    cap: 'A crossed-out button is not available to this person. The list below it says why. In real life, a changed policy can take hours to arrive.',
    html: `<div class="l22b-top"><div><h4>Look at Teams as</h4>${seg('who', Object.entries(WHO).map(([k, [n, p]]) => [k, `${n}, policy ${p}`]), 'Person')}</div><div><h4>Where</h4>${seg('at', Object.entries(PLACE).map(([k, [n]]) => [k, n]), 'Place')}</div></div>
<div class="l22b-in"><div class="l22b-p"><h4></h4><div data-f></div><h4>Microsoft 365 privacy settings</h4><div><span>Optional Connected Experiences</span>${seg('oce', YN, 'Optional Connected Experiences')}</div></div>
<div class="l22b-c"><h4></h4><div class="l22b-m"></div><ul></ul></div></div>`,
    draw(s, root) {
      const [n, p] = WHO[s.who], c = can(s, s.who, s.at), them = s.who === 'b' ? 'Ana' : 'Ben', chip = (k, t) => `<i class="${c[k][0] ? '' : 'no'}">${t}</i>`;
      root.querySelector('.l22b-p h4').textContent = `Messaging policy ${p}`;
      root.querySelector('[data-f]').innerHTML = FIELDS.map(([k, t, o]) => `<div><span>${t}</span>${seg(`${s.who}.${k}`, o, t)}</div>`).join('');
      root.querySelector('.l22b-c h4').innerHTML = `${PLACE[s.at][1]}<small>as ${n} sees it</small>`;
      root.querySelector('.l22b-m').innerHTML = `<div><b>${them}</b><p>Who opens the shop on Monday?</p><div>${chip('other', 'Delete')}</div></div><div class="me"><b>${n}, you</b><p>I do. The new price is 19.</p><div>${chip('edit', 'Edit')}${chip('del', 'Delete')}${chip('read', 'Seen')}</div></div><div class="box"><p>Type a message</p><div>${chip('gif', 'GIF')}${chip('voice', 'Voice')}${chip('urg', 'Urgent')}</div></div>`;
      root.querySelector('.l22b-c ul').innerHTML = Object.entries(LABEL).map(([k, t]) => `<li class="${c[k][0] ? 'ok' : ''}"><b>${t}</b><span>${c[k][1]}</span></li>`).join('');
    } });
}
