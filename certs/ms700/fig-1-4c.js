// Lesson 1.4c: two tenants, and the settings on both sides that let people into a shared channel of the other company.
import { board, seg } from './fig-1-4a.js';
const CO = { c: ['Contoso', 'Fabrikam', 'Ines', 'Suppliers'], f: ['Fabrikam', 'Contoso', 'Pat', 'Design Review'] };
// Can a person of the company `home` take part in a shared channel of the company `host`? One entry for each check: [open, where, what].
export function join(s, host) {
  const home = host === 'c' ? 'f' : 'c', H = s[host], G = s[home], [h] = CO[host], [g, , who] = CO[home];
  return [
    [H.inv, `${h}: channel policy`, H.inv ? 'Its people may invite outsiders' : 'Its people may not invite outsiders'],
    [H.in, `${h}: inbound`, `${g} is ${H.in ? 'allowed in' : 'blocked'}`],
    [G.out, `${g}: outbound`, G.out ? `Its people may go to ${h}` : `Its people may not go to ${h}`],
    [G.join, `${g}: channel policy`, G.join ? `${who} may join channels outside` : `${who} may not join channels outside`],
    [!H.ca || H.trust, `${h}: sign-in check`, !H.ca ? 'No MFA rule for outsiders' : H.trust ? `Accepts the MFA of ${g}` : `Asks for MFA, and does not accept that of ${g}`],
  ];
}
const T = (x = {}) => ({ in: false, out: false, trust: false, inv: true, join: true, ca: false, ...x }), OPEN = { in: true, out: true };
const ok = (s, h) => join(s, h).every(x => x[0]), why = (s, h) => { const x = join(s, h).find(y => !y[0]); return `${CO[h][0] === 'Contoso' ? 'Pat' : 'Ines'} is still stopped at <b>${x[1]}</b>.`; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const G = [
  { t: 'Let Fabrikam in', q: 'Everything is at its default. <b>Pat must take part in Contoso\'s shared channel Suppliers.</b> Nobody asked for the other direction, so leave it closed.', s: { c: T(), f: T() }, a: { 'c.in': true, 'f.out': true },
    test: s => (!ok(s, 'c') ? why(s, 'c') : s.c.out || s.f.in ? 'Pat is in. But you also opened a setting for the other direction. Close it.' : s.c.trust || s.f.trust ? 'Nobody asks for MFA here, so there is nothing to trust yet.' : !s.c.inv || !s.f.join ? 'Put the channel policies back.' : ''), ok: 'In at Contoso, out at Fabrikam. The Teams policies are on by default, and Entra is blocked by default.' },
  { t: 'Stopped at sign-in', q: 'Contoso now asks all outsiders for a second proof (MFA). <b>Since then, Pat is blocked, although Pat uses MFA at Fabrikam every day.</b> Security wants to keep the rule.', s: { c: T({ in: true, ca: true }), f: T({ out: true }) }, a: { 'c.trust': true },
    test: s => (!s.c.ca ? 'The rule must stay. How can Contoso believe the proof that Pat gave at Fabrikam?' : !ok(s, 'c') ? why(s, 'c') : s.f.trust || s.c.out || s.f.in ? 'Pat is in, but you changed more than the goal needs.' : ''), ok: 'Pat has no account at Contoso, so Pat cannot register for MFA there. Contoso has to accept the proof from Fabrikam.' },
  { t: 'And the way back', q: 'Pat works in Suppliers. Now Fabrikam invites Ines to its channel Design Review. <b>Make that direction work too.</b>', s: { c: T({ in: true, join: false }), f: T({ out: true }) }, a: { 'c.out': true, 'c.join': true, 'f.in': true },
    test: s => (!ok(s, 'f') ? why(s, 'f') : !ok(s, 'c') ? why(s, 'c') : s.c.trust || s.f.trust ? 'Nobody asks for MFA here, so there is nothing to trust yet.' : ''), ok: 'Each direction has its own pair: outbound at home, inbound at the host. And Ines needs a policy that lets her join.' },
  { t: 'Stay at home', q: 'Everything is open. Legal decides: <b>people from Contoso must not take part in Fabrikam\'s channels.</b> Pat stays in Suppliers. You are only the administrator of Contoso.', s: { c: T(OPEN), f: T(OPEN) }, a: { 'c.out': false },
    test: s => (!same(s.f, T(OPEN)) ? 'You cannot change anything at Fabrikam. Which setting at Contoso does it?' : ok(s, 'f') ? `Ines can still join. ${s.c.inv ? '' : 'Inviting is about your own channels. '}Think of your people going <b>out</b>.` : !ok(s, 'c') ? `Ines stays at home, but ${why(s, 'c')}` : !s.c.inv ? 'Contoso may keep inviting to its own channels. Put that back.' : ''), ok: 'Outbound at Contoso closes it for everybody. The policy Join external shared channels does it too, and can differ for each user.' },
];
const panel = k => { const [n, o] = CO[k], r = (key, t, a, b) => `<div><span>${t}</span>${seg(`${k}.${key}`, [['true', a], ['false', b]], `${n}: ${t}`)}</div>`;
  return `<div class="l14c-co"><h4>${n}</h4><b>Entra: B2B direct connect with ${o}</b>${r('in', `Inbound: ${o} comes to us`, 'Allow', 'Block')}${r('out', `Outbound: we go to ${o}`, 'Allow', 'Block')}${r('trust', `Trust MFA from ${o}`, 'Yes', 'No')}<b>Entra: Conditional Access</b>${r('ca', 'Outsiders need MFA', 'Yes', 'No')}<b>Teams policy, shared channels</b>${r('inv', 'Invite external users', 'On', 'Off')}${r('join', 'Join external channels', 'On', 'Off')}</div>`; };
export function twotenants(el) {
  board(el, { cls: 'l14c', title: 'Inbound and outbound access', hint: 'You run both tenants', idle: 'Follow the five checks from top to bottom. Then check.', goals: G,
    cap: 'Suppliers belongs to Contoso, and Design Review to Fabrikam. A new setting in Entra can take up to 6 hours in real life. Here it counts at once.',
    html: `<div class="l14c-in">${panel('c')}${panel('f')}</div><div class="l14c-r"></div>`,
    draw(s, root) {
      root.querySelector('.l14c-r').innerHTML = ['c', 'f'].map(h => { const all = join(s, h), stop = all.findIndex(x => !x[0]), [n, , , ch] = CO[h], who = CO[h === 'c' ? 'f' : 'c'][2]; return `<div class="${stop < 0 ? 'ok' : 'bad'}"><h4>${who} into ${n}'s ${ch}<span>${stop < 0 ? 'Gets in' : 'Stopped'}</span></h4><ol>${all.map(([, a, b], i) => `<li class="${stop >= 0 && i > stop ? 'off' : i === stop ? 'bad' : 'ok'}"><b>${a}</b>${stop >= 0 && i > stop ? 'Not reached' : b}</li>`).join('')}</ol></div>`; }).join('');
    } });
}
