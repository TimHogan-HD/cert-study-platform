// Figure for lesson 2.1g: put the alerts of the practice case in order, connect them, and fill the gap that no alert covers.
// Times, titles and evidence are the rows of AlertInfo and AlertEvidence in data.js.
// store.js is loaded on first use, because tools/check.js reads the lessons without a page.
const save = key => import('../../js/store.js').then(({ store }) => store.set(s => { s.labs[key] ||= Date.now(); }));

const LANE = [['Email', '--d1'], ['Identity', '--d5'], ['Device', '--d3'], ['Server', '--d4']];
// In the order in which things happened. links: what each one shares with the one before it.
export const ALERTS = [
  { n: 'Email messages containing malicious URL removed after delivery', at: '08:42', real: 'The email came at 08:12', lane: 0, ev: 'Link to contoso-billing.example. The emails arrived at 08:12.' },
  { n: 'A potentially malicious URL click was detected', at: '08:33', real: 'Clicked at 08:31', lane: 0, ev: 'priya.nair. Link to contoso-billing.example', link: ['url'], say: 'Same link: contoso-billing.example' },
  { n: 'Stolen session cookie replay detected', at: '08:36', real: 'Signed in at 08:34', lane: 1, ev: 'priya.nair. Address 203.0.113.45', link: ['priya'], say: 'Same user: priya.nair' },
  { n: 'Possible BEC-related inbox rule', at: '08:58', real: 'Rule made at 08:50', lane: 1, ev: 'priya.nair. Address 203.0.113.45', link: ['priya', 'ip'], say: 'Same user, same address' },
  { n: 'Suspicious PowerShell command line', at: '13:07', real: 'Ran at 13:05', lane: 2, ev: 'sam.ortiz on AP-LT-07. File RemoteSupport.exe', link: ['none'], say: 'Nothing in common' },
  { n: 'Possible Kerberoasting attack', at: '14:53', real: 'Tickets asked for at 14:48', lane: 1, ev: 'sam.ortiz from AP-LT-07. Target svc-backup', link: ['sam', 'laptop'], say: 'Same user, same laptop' },
  { n: 'DCSync attack (replication of directory services)', at: '17:28', real: 'Copied at 17:25', lane: 1, ev: 'svc-backup from JUMP-02, against DC-01', link: ['svc'], say: 'Same account: svc-backup' },
  { n: 'Suspicious Volume Shadow Copy Activity', at: '18:03', real: 'Ran at 18:02', lane: 3, ev: 'svc-backup on FILE-01', link: ['svc'], say: 'Same account: svc-backup' },
];
const HERRING = { n: 'Suspicious PowerShell command line', at: 'Dec 9, 11:20', lane: 3, ev: 'svc-backup on FILE-01. Same command as every weekday at 01:30, started by BackupAgent.exe' };
export const POOL = [2, 8, 5, 0, 7, 3, 1, 6, 4];
const card = i => ALERTS[i] || HERRING;
const LINKS = [['url', 'Link'], ['priya', 'priya.nair'], ['ip', '203.0.113.45'], ['sam', 'sam.ortiz'], ['laptop', 'AP-LT-07'], ['svc', 'svc-backup'], ['none', 'Nothing']];
const GAPS = [
  ['SigninLogs', 'Mei Tanaka signs in from Winnipeg on Friday', false, 'True, and harmless. It is three days earlier, and Mei was traveling.'],
  ['CloudAppEvents', '09:26. Priya\'s account agrees to the app Invoice Sync', false, 'This was the thief, and it had no alert either. But it leads to the mailbox, not to Sam.'],
  ['EmailEvents', '13:02. Priya\'s account sends Sam an email with a "remote support tool"', true, 'That is the missing step. The email came from inside, from a trusted colleague, so nothing raised an alert.'],
  ['DeviceLogonEvents', '13:01. Sam signs in to AP-LT-07', false, 'It explains why Sam is on this laptop. It does not explain where the file came from.'],
];
const EXTRA = [['09:26', 'Priya\'s account agrees to the app Invoice Sync', 'CloudAppEvents'], ['09:28', 'Tom Reyes, an administrator, approves the app', 'CloudAppEvents'], ['13:02', 'Priya\'s account sends Sam the tool', 'EmailEvents'], ['16:10', 'svc-backup signs in to JUMP-02', 'DeviceLogonEvents'], ['16:21', 'svc-backup signs in to FILE-01', 'DeviceLogonEvents'], ['17:34', 'FILE-01 sends out 3.9 GB', 'CommonSecurityLog']];

export function attackmap(el, d) {
  let stage = 0, put = [], links = {}, at = 1, gap = null, checked = false, msg = null, far = 0;
  const fresh = () => { stage = 0; put = []; links = {}; at = 1; gap = null; checked = false; msg = null; far = 0; };
  el.innerHTML = `<div class="fig l21g"><div class="bar"><b>${d.title}</b></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Parts">${['Order', 'Connect', 'Fill the gap'].map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t}</span></button>`).join('')}</div>
<div class="dstk kq-q"><div data-q="0"><p>Tap the alerts in the order in which <b>things happened</b>. Eight belong to this attack, one does not.</p></div><div data-q="1"><p>What does each alert share with the one above it? Choose it for the marked line. The facts are on the cards.</p></div><div data-q="2"><p>Two alerts have nothing in common, so something is missing between them. Which event is it?</p></div></div></div>
<div class="l21g-w"><div class="l21g-m">${ALERTS.map((x, i) => `${i ? `<button class="l21g-l" data-l="${i}"></button>` : ''}<div class="l21g-s" data-s="${i}"></div>`).join('')}</div>
<div class="l21g-p"><div data-p="0"><div class="l21g-c">${POOL.map(i => `<button data-c="${i}"><b>${card(i).n}</b><span>${card(i).ev}</span><small>Alert at ${card(i).at}</small></button>`).join('')}</div></div>
<div data-p="1"><div class="l21g-k">${LINKS.map(([k, t]) => `<button class="btn" data-k="${k}">${t}</button>`).join('')}</div></div>
<div data-p="2"><div class="l21g-c">${GAPS.map(([t, x], i) => `<button data-g="${i}"><b>${x}</b><span><code>${t}</code></span></button>`).join('')}</div><div class="l21g-x"><p><b>All the steps that no alert covered.</b> You find them only in the tables.</p><ul>${EXTRA.map(([t, x, b]) => `<li><b>${t}</b><span>${x}</span><code>${b}</code></li>`).join('')}</ul></div></div></div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="undo">Take back the last one</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const $ = s => el.querySelector(s), ordered = () => put.length === 8 && put.every((x, i) => x === i), linked = () => ALERTS.every((x, i) => !i || x.link.includes(links[i])), done = [ordered, linked, () => GAPS[gap]?.[2] === true];
  function draw() {
    $('.l21g').dataset.stage = stage;
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === stage); b.classList.toggle('done', i < far || (i === stage && checked && done[i]())); b.disabled = i > far; b.setAttribute('aria-selected', i === stage); });
    for (const k of ['q', 'p']) el.querySelectorAll(`[data-${k}]`).forEach((x, i) => { x.classList.toggle('on', i === stage); x.setAttribute('aria-hidden', i !== stage); });
    el.querySelectorAll('[data-s]').forEach((s, i) => {
      const id = put[i]; if (id === undefined) { s.className = 'l21g-s'; s.style = ''; s.innerHTML = `<span>${i + 1}</span>`; return; }
      const x = card(id), bad = !stage && checked && id !== i; s.className = `l21g-s on${bad ? ' bad' : ''}`; s.style = `--c:var(${LANE[x.lane][1]});--o:${x.lane}`;
      s.innerHTML = `<span>${LANE[x.lane][0]}</span><div><b>${x.n}</b><small>${stage === 2 ? x.real : x.ev}</small></div>`;
    });
    el.querySelectorAll('[data-l]').forEach(b => {
      const i = +b.dataset.l, v = links[i], hot = stage === 1 && i === at, bad = stage === 1 && checked && !ALERTS[i].link.includes(v), fill = stage === 2 && i === 4;
      b.disabled = stage !== 1; b.className = `l21g-l${hot ? ' hot' : ''}${bad ? ' bad' : ''}${fill || (stage && v === 'none') ? ' gap' : ''}`;
      b.textContent = !stage ? '' : fill && done[2]() ? '13:02. An email from Priya\'s account brings Sam the file' : fill ? 'Nothing in common. What is missing here?' : stage === 2 ? ALERTS[i].say : v ? LINKS.find(x => x[0] === v)[1] : 'What do they share?';
    });
    el.querySelectorAll('[data-c]').forEach(b => { const p = put.indexOf(+b.dataset.c); b.disabled = p >= 0 || put.length === 8; b.classList.toggle('used', p >= 0); b.dataset.n = p >= 0 ? p + 1 : ''; });
    el.querySelectorAll('[data-g]').forEach((b, i) => { b.className = i === gap ? (GAPS[i][2] ? 'ok' : 'bad') : ''; });
    $('.l21g-x').style.visibility = stage === 2 && done[2]() ? 'visible' : 'hidden';
    $('[data-a=check]').disabled = stage === 2 || (stage ? Object.keys(links).length < 7 : put.length < 8);
    $('[data-a=undo]').disabled = stage > 0 || !put.length;
    const m = msg || ['', stage === 2 ? 'Choose an event' : 'Not checked yet', stage === 2 ? 'Each card names the table where the event is.' : stage ? `${Object.keys(links).length} of 7 lines have an answer.` : `${put.length} of 8 places are filled.`];
    $('.kq-msg').className = `kq-msg ${m[0]}`; $('.kq-msg').innerHTML = `<b>${m[1]}</b><span>${m[2]}</span>`;
  }
  const next = b => { const x = document.createElement('button'); x.className = 'btn sm'; x.dataset.a = 'go'; x.textContent = b; x.onclick = () => { stage++; far = Math.max(far, stage); checked = false; msg = null; draw(); $('.l21g').scrollIntoView({ block: 'start' }); }; $('.kq-msg').append(x); };
  el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { put.push(+b.dataset.c); checked = false; msg = null; draw(); }; });
  el.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { at = +b.dataset.l; draw(); }; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { links[at] = b.dataset.k; checked = false; msg = null; for (let i = 1; i <= 7; i++) { const j = (at + i - 1) % 7 + 1; if (!links[j]) { at = j; break; } } draw(); }; });
  el.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { gap = +b.dataset.g; const g = GAPS[gap]; msg = [g[2] ? 'ok' : 'bad', g[2] ? 'The chain is complete' : 'Not this one', g[3]]; checked = true; if (g[2]) save('map:21g'); draw(); }; });
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => { stage = i; checked = i < 2 && done[i](); msg = null; draw(); }; });
  $('[data-a=undo]').onclick = () => { put.pop(); checked = false; msg = null; draw(); };
  $('[data-a=reset]').onclick = () => { fresh(); draw(); };
  $('[data-a=check]').onclick = () => {
    checked = true; const ok = done[stage]();
    if (stage === 0) {
      const n = put.filter((x, i) => x === i).length;
      msg = ok ? ['ok', 'That is how it happened', 'Email, identity, device, identity, server: four areas in one day.'] : put.includes(8) ? ['bad', 'One alert is not part of this', 'The one from December 9 shares an account with the attack, and nothing else. It is the nightly backup job.'] : put[0] !== 0 && put.indexOf(0) > 0 ? ['bad', `${n} of 8 are in the right place`, 'Look at the emails. The alert is from 08:42, when they were removed. They <b>arrived</b> at 08:12, before anyone could click.'] : ['bad', `${n} of 8 are in the right place`, 'Compare the times on the cards. Take back the red ones, or start over.'];
    } else {
      const bad = ALERTS.findIndex((x, i) => i && !x.link.includes(links[i])); if (bad > 0) at = bad;
      msg = ok ? ['ok', 'Everything connects, except in one place', 'Between the inbox rule and PowerShell there is no shared user, address, or device. That is also why Defender may show two incidents.'] : ['bad', 'Not all of them are right', `Compare "${ALERTS[bad].n}" with the alert above it. Which name or address is on both cards?`];
    }
    draw(); if (ok) next(stage ? 'Find the missing step' : 'Connect them');
  };
  draw();
}
