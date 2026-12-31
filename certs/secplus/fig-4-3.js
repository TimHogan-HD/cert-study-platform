// Lesson 4.3: work a scan report from the first look to the rescan.
import { esc, tasks } from './fig-tasks.js';

// The findings of the December scan. CVE numbers are left out, because all of this is made up.
const F = [
  { id: 'vpn', h: 'VPN-01', w: 'VPN gateway: sign-in can be skipped', s: 8.6, e: 'Internet', x: 'Used in attacks', o: 'Patch is out' },
  { id: 'lab', h: 'TEST-04', w: 'Database: remote code execution', s: 9.8, e: 'Isolated test network', x: 'No attack known', o: 'Patch is out. No real data' },
  { id: 'web', h: 'WEB-01', w: 'Shop software: code can be uploaded', s: 9.1, e: 'Internet', x: 'Attack code is public', o: 'Patch breaks the payment page. Fix in 3 weeks' },
  { id: 'db', h: 'DB-01', w: 'Old encryption TLS 1.0 allowed', s: 5.9, e: 'Internal servers', x: 'No attack known', o: 'A setting, no patch needed' },
  { id: 'fs', h: 'FS-01', w: 'File sharing: remote code execution', s: 8.8, e: 'All office PCs', x: 'Used in attacks', o: 'Patch is out' },
  { id: 'ssh', h: 'BK-01', w: 'OpenSSH: old version number', s: 7.8, e: 'Internal servers', x: 'Attack code is public', o: 'Scan without sign-in, only the banner was read' },
];
const P = [
  { id: 'rank', t: 'Prioritize', q: 'You can fix three findings this week. <b>Tap them in the order</b> in which you fix them.' },
  { id: 'false', t: 'Verify first', q: 'One finding may be a <b>false positive</b>. Tap it, and then choose how you find out.' },
  { id: 'fix', t: 'Remediate', q: 'Choose the right treatment for <b>each</b> of these four findings.' },
  { id: 'scan', t: 'Rescan', q: 'Four tickets say "done". This is the new scan. <b>Which two are not fixed?</b>' },
];
const HOW = [['login', 'Scan again with a sign-in'], ['pen', 'Restart the server'], ['del', 'Delete the finding']];
const TREAT = [['patch', 'Patch'], ['conf', 'Change the setting'], ['comp', 'Compensating control'], ['exc', 'Exception, signed, with an end date']], NEED = { vpn: 'patch', web: 'comp', db: 'conf', lab: 'exc' };
const TEXT = { vpn: 'The patch is out, and the gateway can restart tonight.', web: 'The patch breaks the payment page. The right one comes in three weeks.', db: 'The server still accepts an old protocol that nobody needs.', lab: 'The test network is cut off and is taken down in January. The owner wants to leave it.' };
const RE = [['VPN-01', 'Ticket: patched and restarted', 'Not found. Version is new', 0], ['FS-01', 'Ticket: patch installed, no restart yet', 'Found again. Old files still in memory', 1], ['DB-01', 'Ticket: TLS 1.0 turned off', 'Not found. TLS 1.2 and 1.3 only', 0], ['WEB-01', 'Ticket: rule set in the web application firewall', 'No answer. Host was offline during the scan', 1]];

const card = (f, kind) => `<button class="l43-r" data-do="${f.id}" aria-pressed="false"><i></i><span class="l43-s ${f.s >= 9 ? 'c' : f.s >= 7 ? 'h' : 'm'}"><b>${f.s.toFixed(1)}</b>${f.s >= 9 ? 'Critical' : f.s >= 7 ? 'High' : 'Medium'}</span><span><b>${f.h}</b>${esc(f.w)}</span><span><small>Reachable from</small>${f.e}</span><span><small>${kind === 'false' ? 'How it was found' : 'Known attacks'}</small>${kind === 'false' ? (f.id === 'ssh' ? 'No sign-in, read the banner' : f.id === 'db' ? 'No sign-in, TLS 1.0 worked' : 'Sign-in, read the version') : f.x}</span></button>`;
const opts = (k, list) => `<div class="fm-o">${list.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div>`;
const PANEL = [
  `<div class="l43-l">${F.map(f => card(f)).join('')}</div>`,
  `<div class="l43-l">${F.map(f => card(f, 'false')).join('')}</div><div class="fm-f"><div data-f="how"><div class="fm-l"><b>How do you find out?</b></div>${opts('how', HOW)}</div></div>`,
  `<div class="fm-f">${Object.keys(NEED).map(k => { const f = F.find(x => x.id === k); return `<div data-f="${k}"><div class="fm-l"><b>${f.h}</b><small>${TEXT[k]}</small></div>${opts(k, TREAT)}</div>`; }).join('')}</div>`,
  `<div class="l43-l">${RE.map(([h, t, r]) => `<button class="l43-r re" data-do="${h}" aria-pressed="false"><i></i><span><b>${h}</b>${t}</span><span><small>New scan</small>${r}</span></button>`).join('')}</div><p class="exw-h">The new scan, as the scanner wrote it</p><pre class="code">VPN-01  credentials=ok    findings=0\nFS-01   credentials=ok    findings=1  CVSS 8.8\nDB-01   credentials=ok    findings=0\nWEB-01  host unreachable, not scanned</pre>`,
];
const BAD = {
  lab: '9.8 is the highest score. But nobody outside reaches this server, no attack is known, and it holds no real data.', db: 'No attack is known, and only internal servers reach it. Others are more urgent.', ssh: 'First you should know whether this one is real at all. The scanner read only a version number.',
};

function check(s, i) {
  if (i === 0) {
    const n = s.list.length, wrong = s.list.find(x => BAD[x]);
    if (wrong) return { h: `Not ${F.find(f => f.id === wrong).h} this week`, t: BAD[wrong] };
    if (n < 3) return { tip: true, h: n ? 'Right so far' : 'Nothing chosen yet', t: `Choose ${3 - n} more. Ask of each: who can reach it, and is it already used in attacks?` };
    if (s.list[0] === 'fs') return { h: 'Look at who can reach it', t: 'FS-01 is urgent too. But attackers on the <b>internet</b> can\'t reach it directly. Which one can they reach today?' };
    if (s.list[0] === 'web') return { h: 'Close: compare the first two', t: 'Both stand on the internet. For the shop, attack code exists. For the other one, attacks are already <b>happening</b>.' };
    if (s.list[1] === 'fs') return { h: 'The first one is right', t: 'Now compare the other two. Which one stands open to the whole internet?' };
    return { ok: true, t: 'Reachable and already attacked goes first, then reachable with public attack code, then attacked but only inside. The 9.8 on the isolated server can wait.' };
  }
  if (i === 1) {
    const p = s.list[0];
    if (!p) return { tip: true, h: 'Tap a finding first', t: 'Look at the last column. Which finding rests on the weakest evidence?' };
    if (p !== 'ssh') return { h: 'This evidence is good', t: p === 'db' ? 'The scanner really connected with TLS 1.0. That is a test, not a guess.' : 'The scanner signed in and read the installed version. That is hard to get wrong.' };
    if (!s.how) return { tip: true, h: 'Right finding', t: 'Now choose how you find out.' };
    if (s.how !== 'login') return { marks: { how: false }, h: 'This does not tell you', t: s.how === 'del' ? 'Then you will never know. It would become a <b>false negative</b> if the weakness is real.' : 'After a restart, the version number is the same. Who can read the list of installed patches?' };
    return { ok: true, marks: { how: true }, t: 'Linux makers often repair a bug and keep the old version number. With a sign-in, the scanner reads the installed package and knows for sure.' };
  }
  if (i === 2) {
    const marks = {}, bad = Object.keys(NEED).filter(k => s[k] && !(marks[k] = s[k] === NEED[k])), open = Object.keys(NEED).filter(k => !s[k]);
    const why = { vpn: 'Nothing speaks against the patch here, and only it removes the weakness.', web: s.web === 'exc' ? 'Attack code is public, and the shop is on the internet. Three weeks without protection are too long.' : 'The patch would stop the payments today. What protects the shop until the right one comes?', db: 'There is nothing to install. The old protocol only has to be turned off.', lab: 'The owner has decided to leave it for a few weeks. How is such a decision made properly?' };
    if (bad.length) return { marks, h: `Look at ${F.find(f => f.id === bad[0]).h} again`, t: why[bad[0]] };
    if (open.length) return { marks, tip: true, h: open.length === 4 ? 'Nothing to check yet' : 'Right so far', t: `Next: ${F.find(f => f.id === open[0]).h}.` };
    return { ok: true, marks, t: 'The shop gets a rule in the web application firewall until the patch is ready. The exception is written down, signed by the owner, and ends in January.' };
  }
  const want = RE.filter(r => r[3]).map(r => r[0]), bad = s.list.find(x => !want.includes(x));
  if (bad) return { h: `${bad} is fixed`, t: 'The scan reached the host and did not find the weakness any more. This ticket can be closed.' };
  if (s.list.length < 2) return { tip: true, h: s.list.length ? 'Right, and one more' : 'Nothing chosen yet', t: 'Read the last column. Where did the scan <b>prove</b> that the weakness is gone?' };
  return { ok: true, t: 'FS-01 needs its restart. WEB-01 was not tested at all: no answer is <b>not</b> the same as no finding. Both tickets stay open until a scan proves it.' };
}
const SHOW = [() => ({ list: ['vpn', 'web', 'fs'] }), () => ({ list: ['ssh'], how: 'login' }), () => ({ list: [], ...NEED }), () => ({ list: ['FS-01', 'WEB-01'] })], MAX = [3, 1, 0, 4];

export function scanwork(el, d) {
  tasks(el, { cls: 'l43', title: d.title, hint: 'Scan of December 14', key: 'scan', end: d.end, idle: 'Read the evidence first. Then choose, and check.',
    tasks: P.map((p, i) => ({ id: `43-${p.id}`, t: p.t, q: p.q, panel: PANEL[i] })), fresh: () => ({ list: [] }), show: i => SHOW[i](), check,
    act(s, v, i) { if (s.list.includes(v)) s.list = s.list.filter(x => x !== v); else if (MAX[i] === 1) s.list = [v]; else if (s.list.length < MAX[i]) s.list = [...s.list, v]; },
    paint(p, s, i) { p.querySelectorAll('[data-do]').forEach(b => { const n = s.list.indexOf(b.dataset.do); b.classList.toggle('on', n >= 0); b.setAttribute('aria-pressed', n >= 0); b.firstElementChild.textContent = n < 0 ? '' : i === 0 ? n + 1 : '\u2713'; }); } });
}
