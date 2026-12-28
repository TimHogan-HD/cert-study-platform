// Lesson 2.3a: the gates an app passes on its way to a person, and a preview of the store page.
import { board, seg } from './fig-1-4a.js';

/* ---------- does the app reach the person? ---------- */
// org: default for third-party apps. avail: def (nobody saved it), all, some, none. pin: who gets the app in the app bar by a setup policy.
const PEOPLE = { ana: ['Ana', 'store manager', 'All Retail'], hugo: ['Hugo', 'designer', 'Marketing'], pat: ['Pat', 'guest from Fabrikam', 'Project Falcon'] };
const GROUPS = ['All Retail', 'Marketing', 'Project Falcon'];
export function gates(s, k) {
  const g = PEOPLE[k][2], guest = k === 'pat', member = s.who.includes(g);
  const avail = s.avail === 'def' ? [s.org, s.org ? 'The org-wide default is on' : 'The org-wide default is off'] : s.avail === 'all' ? [true, 'Everyone may use it'] : s.avail === 'none' ? [false, 'Set to No one'] : guest ? [false, member ? 'In the group, but a guest' : 'Not in a chosen group'] : [member, member ? `In ${g}` : 'Not in a chosen group'];
  return [['Status', !s.block, s.block ? 'Blocked for all' : 'Allowed'], ['Availability', ...avail], ['Consent', s.con, s.con ? 'An admin approved the data access' : 'Data access waits for an admin']];
}
export const reach = (s, k) => gates(s, k).every(x => x[1]);
export const pinned = (s, k) => reach(s, k) && (s.pin === 'all' || (s.pin === 'shop' && k === 'ana'));
const S = (x = {}) => ({ org: true, block: false, avail: 'def', who: [], role: 'teams', con: true, pin: 'none', ...x });
const GOALS = [
  { t: 'One team wants it', q: 'Contoso reviews every third-party app first, so the default is off. <b>Marketing may use Boards now, and nobody else.</b> Other new apps must stay away.', s: S({ org: false }), a: { avail: 'some', who: ['Marketing'] },
    test: s => (s.org ? 'The default would let in every new app too. Change only this one.' : !reach(s, 'hugo') ? 'Hugo is in Marketing. Which gate stops him?' : reach(s, 'ana') || reach(s, 'pat') ? 'Somebody outside Marketing can use it now.' : ''), ok: 'You saved this app by hand, so it no longer follows the default. All untouched apps still do.' },
  { t: 'The guest', q: 'Boards is needed in Project Falcon, also by the guest Pat. Pat is in the group, yet cannot use the app. <b>Let everybody in the project use it.</b> It is not secret.', s: S({ avail: 'some', who: ['Project Falcon'] }), a: { avail: 'all' },
    test: s => (reach(s, 'pat') ? (s.avail !== 'all' ? 'It works through the default, which can change at any time. Save the choice for this app.' : '') : s.avail === 'some' ? 'A list of groups never counts for guests, whatever group Pat is in.' : 'Pat still cannot use it. Read the red gate.'), ok: 'Only <b>Everyone</b> includes guests. The price is that all employees may use it too.' },
  { t: 'Since the update', q: 'Yesterday Boards worked. Tonight the developer brought an update that wants to read calendars. <b>Now everybody sees a request for approval. Repair it.</b>', s: S({ avail: 'all', con: false }), a: { role: 'global', con: true },
    test: s => (!s.con ? (s.role === 'teams' ? 'The data access is not approved. As a Teams Administrator, you can only read the request.' : 'You have the right role. Now approve the data access.') : s.avail !== 'all' || s.block ? 'Status and availability were fine. Put them back.' : ''), ok: 'New permissions need new consent, and in the Teams admin center only a <b>Global Administrator</b> gives it.' },
  { t: 'Pinned, but missing', q: 'The setup policy for shop staff pins Boards. Ana still does not see it. <b>Put it in her app bar.</b> Marketing keeps using it from the store.', s: S({ avail: 'some', who: ['Marketing'], pin: 'shop' }), a: { who: ['Marketing', 'All Retail'] },
    test: s => (!pinned(s, 'ana') ? (reach(s, 'ana') ? 'Ana can use it now, but nothing puts it in her app bar.' : 'A pin is only an arrangement. Is Ana allowed to use the app at all?') : !reach(s, 'hugo') ? 'Marketing lost the app.' : pinned(s, 'hugo') ? 'Hugo has it in his app bar now. Only the shop staff should.' : s.avail !== 'some' ? 'It works, but now the whole company and all guests may use it. A smaller change does it.' : ''), ok: 'Pinning opens no gate. First make the app available, then the setup policy can place it.' },
  { t: 'Stop it today', q: 'A security hole in Boards is in the news. <b>Nobody may use it until it is repaired.</b> Afterwards, everything must be as before, without looking up who had it.', s: S({ avail: 'some', who: ['Marketing', 'All Retail'] }), a: { block: true },
    test: s => (reach(s, 'ana') || reach(s, 'hugo') ? (s.org ? 'Somebody can still use it. One closed gate is enough, if it is the right one.' : 'The default does not touch an app that you saved by hand.') : !s.con ? 'Without consent, the app may still show, and users can ask for it. Close the gate that stops it for good.' : !s.block ? 'It is closed, but your list of groups is gone. Which gate closes without touching the list?' : s.avail !== 'some' || s.who.length !== 2 ? 'Blocked is right. The groups should have stayed as they were.' : ''), ok: 'Block stops the app for all, and the list stays. After the repair, you only allow it again.' },
];
const line = (h, t, c) => `<div><div><b>${h}</b><small>${t}</small></div><div>${c}</div></div>`;
export function appgates(el) {
  board(el, { cls: 'l23a', title: 'Does the app reach the person?', hint: 'Fabrikam Boards, a third-party app', idle: 'Change the settings, and watch the three people. Then check.', goals: GOALS,
    cap: 'To let an app in, every gate must be open. To stop it, one closed gate is enough. In real life, a change can take up to 24 hours.',
    html: `<div class="l23a-f">${line('Default for third-party apps', 'Org-wide app settings', seg('org', [['true', 'On'], ['false', 'Off']], 'Default for third-party apps'))}${line('Status of Boards', 'Manage apps', seg('block', [['false', 'Allowed'], ['true', 'Blocked']], 'Status'))}${line('Available to', 'Manage apps, Users and groups', seg('avail', [['def', 'Never edited'], ['all', 'Everyone'], ['some', 'Specific groups'], ['none', 'No one']], 'Availability') + `<div class="l14a-d">${GROUPS.map(g => `<button data-tog="who=${g}">${g}</button>`).join('')}</div>`)}${line('Consent to data access', 'Manage apps, Permissions', `<div class="l23a-c">${seg('role', [['teams', 'Teams Administrator'], ['global', 'Global Administrator']], 'You are signed in as')}${seg('con', [['false', 'Waiting'], ['true', 'Approved']], 'Consent')}</div>`)}${line('Pinned by a setup policy', 'Setup policies', seg('pin', [['none', 'For nobody'], ['shop', 'For shop staff'], ['all', 'For everybody']], 'Pinned'))}</div><div class="l23a-r"></div>`,
    draw(s, root) {
      root.querySelectorAll('[data-tog]').forEach(b => { b.disabled = s.avail !== 'some'; });
      root.querySelectorAll('[data-set^="con="]').forEach(b => { b.disabled = s.role !== 'global'; });
      root.querySelector('.l23a-r').innerHTML = Object.entries(PEOPLE).map(([k, [n, job]]) => {
        const g = gates(s, k), i = g.findIndex(x => !x[1]), yes = i < 0;
        return `<div class="${yes ? 'ok' : 'bad'}"><h4>${n}<small>${job}</small></h4><ol>${g.map(([h, ok, why]) => `<li class="${ok ? 'ok' : 'bad'}"><b>${h}: ${ok ? 'open' : 'closed'}</b>${why}</li>`).join('')}</ol><p>${yes ? (pinned(s, k) ? 'In the app bar' : 'Can add it') : i === 2 ? 'Must wait for approval' : 'Cannot use it'}</p></div>`;
      }).join('');
    } });
}

/* ---------- Customize store: a preview of the page Built for your org ---------- */
// Fixed colours, because the preview shows what an administrator would choose.
const BACK = [['Teams default', '#e8ebfa'], ['Dark blue', '#123a63'], ['Yellow', '#ffd23f']], INK = [['Black', '#1a1a1a'], ['White', '#ffffff']];
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function storelook(el) {
  const s = { logo: 1, back: 1, ink: 0 }, opts = (k, h, a) => `<div><b>${h}</b><div class="seg" role="group" aria-label="${h}">${a.map((x, i) => `<button data-k="${k}" data-v="${i}">${x}</button>`).join('')}</div></div>`;
  el.innerHTML = `<div class="fig l14 l23a-s"><div class="bar"><b>Customize store: a preview</b><span class="hintx">Make the name readable</span></div><div class="l23a-o">${opts('logo', 'Organization logo', ['None', 'Contoso'])}${opts('back', 'Background', BACK.map(x => x[0]))}${opts('ink', 'Text color of the name', INK.map(x => x[0]))}</div>
<div class="l23a-p"><div><span>Built for Contoso</span><i>CONTOSO</i></div><ul><li><b>Shelf Check</b>Count goods on the shelf</li><li><b>Rota Board</b>See who works when</li></ul></div><div class="cap dstk"><div><b>Easy to read.</b> Light and dark are far enough apart.</div><div><b>Hard to read.</b> Change the text color or the background.</div></div></div>`;
  const draw = () => {
    const b = BACK[s.back][1], t = INK[s.ink][1], [x, y] = [lum(b), lum(t)].sort((p, q) => q - p), good = (x + 0.05) / (y + 0.05) >= 4.5, top = el.querySelector('.l23a-p>div');
    top.style.background = b; top.style.color = t; top.querySelector('i').style.visibility = s.logo ? 'visible' : 'hidden';
    el.querySelectorAll('[data-k]').forEach(q => { const on = s[q.dataset.k] === +q.dataset.v; q.classList.toggle('on', on); q.setAttribute('aria-pressed', on); });
    el.querySelectorAll('.cap>div').forEach((q, i) => q.classList.toggle('on', !i === good));
  };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = +b.dataset.v; draw(); }; });
  draw();
}
