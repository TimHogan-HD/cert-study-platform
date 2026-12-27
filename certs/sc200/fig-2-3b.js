// Figures for lesson 2.3b, both drawn from the MicrosoftGraphActivityLogs rows of the practice data.
// graphapps: read what four apps did and judge each. graphstop: choose actions, and see which calls still go through.
// store.js is loaded on first use, because tools/check.js reads the lessons without a page.
import { DB } from './data.js';
const save = key => import('../../js/store.js').then(({ store }) => store.set(s => { s.labs[key] ||= Date.now(); }));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = s => Date.parse(`2026-12-${s}Z`), FROM = T('14T00:00:00'), TO = T('15T09:00:00'), NOON = T('14T12:00:00');
const clock = t => new Date(t).toISOString().slice(11, 16), PRIYA = '533d322d-e86d-17d2-9748-e610025d5295';

const APPS = [
  { ua: 'Teams/24', tab: 'App 1', name: 'Teams', c: '--d1', kind: 0, why: 'Twelve users, the office address, and small everyday calls. This is Teams.' },
  { ua: 'HR-Sync/3.1', tab: 'App 2', name: 'HR Sync', c: '--d2', kind: 0, why: 'It lists all users, which looks like the thief. But it does so every night at 02:00, from your own server, with a certificate. A known job.' },
  { ua: 'python-requests/2.32', tab: 'App 3', name: 'Thief\'s tool', c: '--d3', kind: 1, why: 'A script with Priya\'s sign-in lists users, groups, and admin roles in six minutes, and then tries to change a role.' },
  { ua: 'InvoiceSync/1.0', tab: 'App 4', name: 'Invoice Sync', c: '--bad', kind: 2, why: 'It started on Monday, has no user, and asks for new mail in one mailbox every 30 minutes, also at night.' },
];
const KINDS = ['Normal', 'Thief\'s tool, used by hand', 'Planted app, runs by itself'];
export function calls() {
  const t = DB.tables.MicrosoftGraphActivityLogs, at = n => t.cols.findIndex(k => k[0] === n);
  const o = t.rows.map(r => Object.fromEntries(['TimeGenerated', 'AppId', 'IPAddress', 'UserAgent', 'UserId', 'ClientAuthMethod', 'Roles', 'Scopes', 'RequestMethod', 'RequestUri', 'ResponseStatusCode'].map(n => [n, r[at(n)]])));
  return APPS.map(a => o.filter(r => r.UserAgent === a.ua).sort((x, y) => x.TimeGenerated - y.TimeGenerated));
}
const path = u => decodeURI(u).replace('https://graph.microsoft.com/v1.0', '').replace(/skiptoken=\d+/, 'skiptoken=…').replace(/gt \S+Z/, 'gt …').replace(PRIYA, '<Priya>').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<id>');
const lane = (rows, c, off = () => false) => `<div class="l23b-t" style="--c:var(${c})" aria-hidden="true">${rows.filter(r => r.TimeGenerated >= FROM && r.TimeGenerated < TO).map(r => `<i style="left:${((r.TimeGenerated - FROM) / (TO - FROM) * 100).toFixed(2)}%"${off(r) ? ' class="off"' : ''}></i>`).join('')}</div>`;
const axis = '<div class="l23b-x" aria-hidden="true">' + [[0, 'Monday'], [6, '06:00'], [12, '12:00'], [18, '18:00'], [24, 'Tuesday'], [30, '06:00']].map(([h, t]) => `<span style="left:${(h / 33 * 100).toFixed(2)}%">${t}</span>`).join('') + '</div>';
const sayer = el => (k, h, t) => { const m = el.querySelector('.kq-msg'); m.className = `kq-msg ${k}`; m.innerHTML = `<b>${h}</b><span>${t}</span>`; };

function facts(rows, a) {
  const f = rows[0], n = new Set(rows.map(r => r.UserId)).size, g = new Map();
  for (const r of rows) { const k = `${r.RequestMethod} ${path(r.RequestUri)}|${r.ResponseStatusCode}`; g.set(k, (g.get(k) || 0) + 1); }
  const who = !f.UserId ? 'No user. The app signs in as itself' : n > 1 ? `${n} different users` : f.UserId === PRIYA ? 'Priya Nair' : f.UserId;
  return `<dl><div><dt>UserAgent (the program)</dt><dd>${f.UserAgent}</dd></div><div><dt>IPAddress</dt><dd>${f.IPAddress}${f.IPAddress.startsWith('192.0.2.') ? ', your office' : ', not yours'}</dd></div><div><dt>UserId</dt><dd>${who}</dd></div><div><dt>${f.Roles ? 'Roles' : 'Scopes'}</dt><dd>${f.Roles || f.Scopes}</dd></div><div><dt>ClientAuthMethod</dt><dd>${['0, no secret', '1, client secret', '2, certificate'][f.ClientAuthMethod]}</dd></div><div><dt>First and last call</dt><dd>Dec ${new Date(f.TimeGenerated).getUTCDate()}, ${clock(f.TimeGenerated)} to Dec ${new Date(rows.at(-1).TimeGenerated).getUTCDate()}, ${clock(rows.at(-1).TimeGenerated)}</dd></div></dl>
<table><thead><tr><th>Calls</th><th>Request</th><th>Result</th></tr></thead><tbody>${[...g].map(([k, v]) => { const [u, s] = k.split('|'); return `<tr${s !== '200' ? ' class="no"' : ''}><td>${v}</td><td>${esc(u)}</td><td>${s}</td></tr>`; }).join('')}</tbody></table>`;
}

export function graphapps(el, d) {
  const all = calls(), say = sayer(el); let cur = 0, pick = [], ok = false;
  el.innerHTML = `<div class="fig l23b"><div class="bar"><b>${d.title}</b></div><p class="l23b-q">The log shows only the ID of an app, not its name. Read what each of the four apps did, and <b>decide what it is</b>.</p>
<div class="l23b-l" role="tablist" aria-label="Apps">${APPS.map((a, i) => `<button role="tab" data-i="${i}"><b>${a.tab}</b>${lane(all[i], a.c)}<small></small></button>`).join('')}${axis}</div>
<div class="dstk l23b-d">${APPS.map((a, i) => `<div data-p="${i}">${facts(all[i], a)}</div>`).join('')}</div>
<div class="l23b-k"><b>What is it?</b><div>${KINDS.map((k, i) => `<button class="btn" data-k="${i}">${k}</button>`).join('')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check all four</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur); b.querySelector('b').textContent = ok ? APPS[i].name : APPS[i].tab; b.querySelector('small').textContent = pick[i] === undefined ? 'Not judged yet' : KINDS[pick[i]].split(',')[0]; });
    el.querySelectorAll('[data-p]').forEach((p, i) => { p.classList.toggle('on', i === cur); p.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach((b, i) => { b.classList.toggle('sel', pick[cur] === i); b.setAttribute('aria-pressed', pick[cur] === i); });
  }
  const idle = () => say('', `${pick.filter(x => x !== undefined).length} of 4 judged`, 'Each colored line is one call. Look at who, from where, when, and what.');
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => { cur = i; draw(); }; });
  el.querySelectorAll('[data-k]').forEach((b, i) => { b.onclick = () => { pick[cur] = i; ok = false; idle(); draw(); }; });
  el.querySelector('[data-a=reset]').onclick = () => { pick = []; cur = 0; ok = false; idle(); draw(); };
  el.querySelector('[data-a=check]').onclick = () => {
    const open = APPS.findIndex((_, i) => pick[i] === undefined);
    if (open >= 0) { cur = open; draw(); return say('bad', `${APPS[open].tab} is not judged yet`, 'It is selected now. Read its calls, then choose.'); }
    const bad = APPS.findIndex((a, i) => pick[i] !== a.kind);
    if (bad >= 0) { cur = bad; draw(); return say('bad', `Look again at ${APPS[bad].tab}`, APPS[bad].why); }
    ok = true; save('graph:23b-apps'); draw(); say('ok', 'All four are right', 'HR Sync and the thief\'s tool ask for the same thing, the list of users. Address, time, and sign-in tell them apart.');
  };
  idle(); draw();
}

/* ---------- graphstop ---------- */
// A disabled app gets no new token, but the last one runs out 60 to 90 minutes after it was issued. Here that is at 13:00.
const TOKEN = NOON + 36e5;
export const ACTS = [
  ['reset', 'Reset Priya\'s password', 'The thief cannot sign in with it again.'],
  ['revoke', 'Revoke Priya\'s sessions', 'Stolen sessions end. Teams asks her to sign in again.'],
  ['app', 'Disable the app Invoice Sync', 'The app gets no new token.'],
  ['hr', 'Disable the app HR Sync', 'The nightly job of the HR team stops.'],
  ['fw', 'Block 203.0.113.91 on your firewall', 'Computers in your office cannot reach this address.'],
];
export function graphstop(el, d) {
  const all = calls(), say = sayer(el), on = new Set();
  const off = { 'HR-Sync/3.1': r => on.has('hr') && r.TimeGenerated > TOKEN, 'InvoiceSync/1.0': r => on.has('app') && r.TimeGenerated > TOKEN };
  el.innerHTML = `<div class="fig l23b"><div class="bar"><b>${d.title}</b></div><p class="l23b-q">It is Monday, 12:00. You know about all four apps. Choose <b>every action that is needed</b>, and none that does harm or nothing. The lines change with your choice.</p>
<div class="l23b-l still"><div class="l23b-n" aria-hidden="true"></div>${APPS.map((a, i) => `<div data-l="${i}"><b>${a.name}</b><span></span><small></small></div>`).join('')}${axis}</div>
<div class="l23b-a">${ACTS.map(a => `<button data-s="${a[0]}" aria-pressed="false"><b>${a[1]}</b><small>${a[2]}</small></button>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const left = i => all[i].filter(r => r.TimeGenerated > NOON && !off[APPS[i].ua]?.(r)).length;
  function draw() {
    el.querySelectorAll('[data-l]').forEach((l, i) => { l.querySelector('span').innerHTML = lane(all[i], APPS[i].c, off[APPS[i].ua]); const n = left(i); l.querySelector('small').textContent = `${n} ${n === 1 ? 'call' : 'calls'} after 12:00`; });
    el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', on.has(b.dataset.s)));
  }
  const idle = () => say('', on.size ? `Invoice Sync: ${left(3)} more calls` : 'Nothing done yet', on.size ? 'Check when you are done choosing.' : `Invoice Sync will read Priya's mail ${left(3)} more times.`);
  el.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { const k = b.dataset.s; on.has(k) ? on.delete(k) : on.add(k); draw(); idle(); }; });
  el.querySelector('[data-a=reset]').onclick = () => { on.clear(); draw(); idle(); };
  el.querySelector('[data-a=check]').onclick = () => {
    if (!on.has('app')) return say('bad', 'The mail is still being read', `${on.has('fw') ? 'The app runs on the thief\'s server and talks to Microsoft. Its calls never pass your firewall.' : on.has('reset') || on.has('revoke') ? 'Invoice Sync does not use Priya\'s password or session. It signs in with its own secret.' : 'Find the app that keeps calling, and stop that app itself.'}`);
    if (on.has('fw')) return say('bad', 'One action does nothing here', 'The app runs on the thief\'s server and talks to Microsoft. Its calls never pass your firewall.');
    if (on.has('hr')) return say('bad', 'One action does harm', 'HR Sync is a normal job from your own server. Without it, new employees have no account tomorrow.');
    if (!on.has('revoke')) return say('bad', 'The app is stopped, but the thief is not', 'The thief still has Priya\'s stolen session, and can use it to approve the next app.');
    if (!on.has('reset')) return say('bad', 'The app is stopped, but the thief can return', 'The thief typed Priya\'s password on the fake page. It must be changed as well.');
    save('graph:23b-stop'); say('ok', 'All ways in are closed', 'Two calls still went through, because a token that was already given out works until it runs out, normally after 60 to 90 minutes.');
  };
  draw(); idle();
}
