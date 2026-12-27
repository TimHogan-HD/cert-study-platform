// Two figures of lesson 1.4c: the coverage matrix of the practice company, and the tuning of an anomaly rule.
// Technique names and numbers are from MITRE ATT&CK. The company, its rules, and the scores are invented.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const save = k => { if (!store.get().labs[k]) store.set(x => { x.labs[k] = Date.now(); }); }, done = k => store.get().labs[k];
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- coverage ---------- */
export const GRID = [
  ['Initial Access', { T1566: 'Phishing', T1078: 'Valid Accounts', T1190: 'Exploit Public-Facing Application' }],
  ['Execution', { T1059: 'Command and Scripting Interpreter', T1204: 'User Execution' }],
  ['Persistence', { T1098: 'Account Manipulation', T1547: 'Boot or Logon Autostart Execution' }],
  ['Defense Evasion', { T1564: 'Hide Artifacts', T1562: 'Impair Defenses' }],
  ['Credential Access', { T1110: 'Brute Force', T1003: 'OS Credential Dumping', T1528: 'Steal Application Access Token' }],
  ['Discovery', { T1087: 'Account Discovery' }],
  ['Lateral Movement', { T1021: 'Remote Services' }],
  ['Collection', { T1114: 'Email Collection' }],
  ['Command and Control', { T1071: 'Application Layer Protocol' }],
  ['Exfiltration', { T1567: 'Exfiltration Over Web Service' }],
  ['Impact', { T1490: 'Inhibit System Recovery', T1486: 'Data Encrypted for Impact' }],
];
const NAME = Object.assign({}, ...GRID.map(g => g[1]));
// on: runs today. data: false when the logs it reads do not arrive. kind "custom" is a custom detection, which the page does not count.
export const RULES = [
  { id: 'spray', t: 'Password spray', kind: 'Scheduled', on: 1, tag: 'T1110' },
  { id: 'risk', t: 'Sign-in with high risk', kind: 'NRT', on: 1, tag: 'T1078' },
  { id: 'glass', t: 'Emergency account used', kind: 'NRT', on: 1, tag: 'T1078' },
  { id: 'mail', t: 'Mail from a known bad domain', kind: 'Scheduled', on: 1, tag: 'T1566' },
  { id: 'enc', t: 'Encoded PowerShell', kind: 'Scheduled', on: 1, tag: 'T1059' },
  { id: 'web', t: 'Attack on the web server', kind: 'Scheduled', on: 1, tag: 'T1190' },
  { id: 'bad', t: 'Traffic to a known bad address', kind: 'Scheduled', on: 1, tag: 'T1071' },
  { id: 'dcs', t: 'Directory copied by a user (DCSync)', kind: 'Scheduled', on: 1, tag: 'T1003' },
  { id: 'inbox', t: 'Inbox rule that hides mail', kind: 'Scheduled, your own', on: 1, tag: '' },
  { id: 'auto', t: 'New program that starts by itself', kind: 'Custom detection', on: 1, tag: 'T1547', custom: 1 },
  { id: 'rdp', t: 'Remote desktop to a server from a laptop', kind: 'Template', tag: 'T1021' },
  { id: 'vss', t: 'Windows backup copies deleted', kind: 'Template', tag: 'T1490' },
  { id: 'nas', t: 'Snapshots deleted on the storage box', kind: 'Template', tag: 'T1490', data: 0 },
  { id: 'ren', t: 'Many files renamed in a minute', kind: 'Template', tag: 'T1486' },
  { id: 'enc2', t: 'Encoded PowerShell, second version', kind: 'Template', tag: 'T1059' },
  { id: 'cons', t: 'User gives an app access to mail', kind: 'Template', tag: 'T1528' },
  { id: 'read', t: 'App reads many messages', kind: 'Template', tag: 'T1114' },
  { id: 'up', t: 'Large upload to a file sharing site', kind: 'Template', tag: 'T1567', data: 0 },
];
export const THREATS = [
  { id: 'ransom', t: 'Ransomware', q: 'The management asks: <b>are we ready for ransomware?</b> Make sure that every technique of this threat has a rule that works. Your team has time to tune <b>three</b> new rules.', need: ['T1078', 'T1059', 'T1003', 'T1021', 'T1490', 'T1486'], max: 3, want: ['rdp', 'vss', 'ren'], tag: '', ok: 'Three new rules close three gaps. On Monday, all three things happened at Contoso Freight: remote desktop to a server, deleted backup copies, and renamed files.' },
  { id: 'fraud', t: 'Payment fraud', q: 'After the case of Priya, the finance team asks about <b>payment fraud by email</b>. Cover every technique of this threat. You may turn on <b>two</b> new rules. One gap needs no new rule at all.', need: ['T1566', 'T1078', 'T1564', 'T1528', 'T1114'], max: 2, want: ['cons', 'read'], tag: 'T1564', ok: 'The rule about inbox rules was running all the time. It only lacked its technique, so the page could not count it.' },
];
const works = r => r.data !== 0;

// d: { title, end }
export function coverage(el, d) {
  let cur = Math.max(0, THREATS.findIndex(t => !done('attack:14c-' + t.id))), on, tag, sim, all, sel;
  const counted = (r, id) => (r.id === 'inbox' ? tag : r.tag) === id && !r.custom;
  const active = id => RULES.filter(r => on.has(r.id) && counted(r, id)), extra = () => [...on].filter(x => !RULES.find(r => r.id === x).on);
  el.innerHTML = `<div class="fig l14c"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Threats">${THREATS.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="dstk kq-q">${THREATS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l14c-v"><div class="seg" role="group" aria-label="Rules to count"><button data-s="0">Active rules</button><button data-s="1">Add simulated rules</button></div><div class="seg" role="group" aria-label="Techniques to show"><button data-z="0">This threat</button><button data-z="1">All techniques</button></div></div>
<div class="l14c-g"></div><div class="l14c-k"><span class="n0"><i></i>No rule</span><span class="n1"><i></i>One rule</span><span class="n2"><i></i>Two or more</span><span class="sm"><i></i>Only simulated</span></div>
<div class="l14c-d" role="status"></div>
<div class="l14c-r"><div><h4>Running now</h4>${RULES.filter(r => r.on).map(line).join('')}</div><div><h4>Available templates <small></small></h4>${RULES.filter(r => !r.on).map(line).join('')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  function line(r) {
    const s = `<span><b>${esc(r.t)}</b><small>${r.kind}${r.id === 'inbox' ? '' : `, ${r.tag}`}${works(r) ? '' : '. <em>Its logs are not connected</em>'}</small></span>`;
    if (r.on) return `<div class="l14c-i">${s}${r.id === 'inbox' ? `<label>Technique <select data-t><option value="">Not set</option>${['T1564', 'T1114', 'T1110'].map(x => `<option value="${x}">${x} ${NAME[x]}</option>`).join('')}</select></label>` : ''}</div>`;
    return `<button class="l14c-i" role="switch" data-r="${r.id}">${s}<i></i></button>`;
  }
  const $ = x => el.querySelector(x), msg = $('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  function draw() {
    const T = THREATS[cur];
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done('attack:14c-' + THREATS[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-s]').forEach(b => { const x = !!+b.dataset.s === sim; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    el.querySelectorAll('[data-z]').forEach(b => { const x = !!+b.dataset.z === all; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    $('.l14c-g').innerHTML = GRID.map(([t, c]) => `<div><b>${t}</b><div>${Object.entries(c).map(([id, n]) => {
      if (!all && !T.need.includes(id)) return `<span class="no"><span><code>${id}</code> ${n}</span><b></b></span>`;
      const a = active(id).length, s = RULES.filter(r => !on.has(r.id) && counted(r, id)).length;
      return `<button data-c="${id}" class="n${Math.min(a, 2)}${!a && sim && s ? ' sm' : ''}${sel === id ? ' on' : ''}" aria-pressed="${sel === id}"><span><code>${id}</code> ${n}</span><b>${a}${sim && s ? `+${s}` : ''}</b></button>`;
    }).join('')}</div></div>`).join('');
    el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { sel = b.dataset.c; draw(); el.querySelector(`[data-c="${sel}"]`).focus({ preventScroll: true }); }; });
    el.querySelectorAll('[data-r]').forEach(b => { const x = on.has(b.dataset.r); b.classList.toggle('on', x); b.setAttribute('aria-checked', x); });
    $('[data-t]').value = tag; $('.l14c-r h4 small').textContent = `${extra().length} of ${T.max} turned on`;
    if (!sel) $('.l14c-d').innerHTML = '<p>Select a technique to see the rules behind its number.</p>';
    else {
      const a = active(sel), o = RULES.filter(r => !on.has(r.id) && counted(r, sel));
      $('.l14c-d').innerHTML = `<p><b>${sel} ${NAME[sel]}</b></p><p>Active: ${a.map(r => `${esc(r.t)}${works(r) ? '' : ' (gets no logs)'}`).join(', ') || 'none'}</p><p>Available: ${o.map(r => esc(r.t)).join(', ') || 'none'}</p>${sel === 'T1547' ? '<p>A custom detection covers this one, but the page does not count it.</p>' : ''}`;
    }
  }
  const idle = () => say('', 'Not checked yet', 'Find the empty techniques of this threat, then close them.');
  function go(i) { cur = i; on = new Set(RULES.filter(r => r.on).map(r => r.id)); tag = ''; sim = false; all = false; sel = null; draw(); idle(); }
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { sim = !!+b.dataset.s; draw(); if (sim) say('tip', 'Simulated is not protection', 'It shows what you could cover with templates that you have. None of them runs yet.'); else idle(); }; });
  el.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { all = !!+b.dataset.z; draw(); }; });
  el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { const r = b.dataset.r; on.has(r) ? on.delete(r) : on.add(r); sel = RULES.find(x => x.id === r).tag; if (!all && !THREATS[cur].need.includes(sel)) all = true; draw(); idle(); }; });
  $('[data-t]').onchange = e => { tag = e.target.value; if (tag) { sel = tag; if (!THREATS[cur].need.includes(tag)) all = true; } draw(); idle(); };
  $('[data-a=check]').onclick = () => {
    const T = THREATS[cur], x = extra().map(id => RULES.find(r => r.id === id)), dead = x.find(r => !works(r)), off = x.find(r => !T.need.includes(r.tag)), dup = x.find(r => RULES.some(o => o.on && !o.custom && o.tag === r.tag));
    if (dead) return say('bad', 'Covered on paper only', `"${dead.t}" makes the technique look covered. But its logs are not connected, so it can never find anything.`);
    if (tag && tag !== 'T1564') return say('bad', 'Wrong technique on a rule', 'An inbox rule that moves mail out of sight hides the attack. The matching technique is T1564, Hide Artifacts.');
    if (dup) return say('bad', 'That technique already has a rule', `"${dup.t}" costs time to tune and closes no gap. A second rule can help later. First close the empty ones.`);
    if (off) return say('bad', 'Good rule, other threat', `"${off.t}" covers ${off.tag}, which is not a part of this threat. Spend your time on the empty techniques.`);
    const gap = T.need.filter(id => !active(id).some(works));
    if (gap.length) return say('bad', `${many(gap.length, 'technique')} still empty`, gap[0] === 'T1564' && gap.length === 1 ? 'T1564, Hide Artifacts. Look at the rules that run already. One of them does exactly this, but has no technique.' : `Next: ${gap.find(g => g !== 'T1564') || gap[0]}, ${NAME[gap.find(g => g !== 'T1564') || gap[0]]}. Look for a template that has its logs.`);
    save('attack:14c-' + T.id); draw(); say('ok', 'Right. No gap left for this threat', T.ok);
  };
  $('[data-a=show]').onclick = () => { const T = THREATS[cur]; go(cur); T.want.forEach(x => on.add(x)); tag = T.tag; draw(); say('tip', 'One way to do it', 'Compare the numbers with those before, then check.'); };
  $('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

/* ---------- tuning an anomaly rule ---------- */
// [device, talks to, why it is regular, score, real attack]
export const SEEN = [
  ['AP-LT-07', '203.0.113.80', 'The harmful program from Monday', .91, 1],
  ['FILE-01', 'Backup service', 'Copies to the cloud', .72, 0],
  ['WEB-01', 'Uptime service', 'Reports that it is alive', .66, 0],
  ['DOCK-SCAN-01', 'Time server', 'Sets its clock', .58, 0],
  ['HR-LT-01', 'Mail service', 'Asks for new mail', .47, 0],
  ['OPS-LT-19', 'Update service', 'Asks for updates', .35, 0],
];
const BASE = .4, STEPS = [.4, .6, .8, .95];
export function anomaly(el, d) {
  let s; const KEY = 'anomaly:14c';
  el.innerHTML = `<div class="fig l14c-a"><div class="bar"><b>${esc(d.title)}</b></div><p class="l14c-q">${d.q}</p><div class="l14c-two"><div data-l="o"></div><div data-l="c"></div></div>
<div class="scroll"><table class="l14c-t"><thead><tr><th>Regular traffic</th><th>Score</th><th>Original</th><th>Copy</th></tr></thead><tbody></tbody></table></div><div class="kq-bar"><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = x => el.querySelector(x), msg = $('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  const mode = p => `<span class="tag ${p ? 'ok' : ''}">${p ? 'Production' : 'Flighting (test)'}</span>`;
  function draw() {
    $('[data-l=o]').innerHTML = `<h4>Detect machine generated network beaconing behavior</h4><p>${mode(!s.prod)} <span class="tag">Enabled</span></p><p>Threshold ${BASE}. Made by Microsoft.</p><div class="b"><button class="btn sm" data-o="edit">Change threshold</button><button class="btn sm" data-o="dup">Duplicate</button></div>`;
    $('[data-l=c]').innerHTML = s.copy ? `<h4>Detect machine generated network beaconing behavior - Customized</h4><p>${mode(s.prod)} <span class="tag">${s.on ? 'Enabled' : 'Disabled'}</span></p><p id="l14c-th">Threshold</p><div class="seg" role="group" aria-labelledby="l14c-th">${STEPS.map(x => `<button data-h="${x}" class="${x === s.th ? 'on' : ''}" aria-pressed="${x === s.th}">${x}</button>`).join('')}</div><div class="b"><button class="btn sm" data-o="on">${s.on ? 'Disable' : 'Enable'}</button><button class="btn sm" data-o="prod">Set to Production</button></div>` : '<h4>No copy yet</h4><p>Your own version of the rule will show here.</p>';
    $('tbody').innerHTML = SEEN.map(([a, b, w, n]) => `<tr><td><b>${a}</b> to ${b}<small>${w}</small></td><td>${n}</td><td>${n >= BASE ? '<span class="y">Found</span>' : 'No'}</td><td>${!s.copy || !s.on ? 'Not running' : n >= s.th ? '<span class="y">Found</span>' : 'No'}</td></tr>`).join('');
    el.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { s.th = +b.dataset.h; if (s.prod) s.prod = false; draw(); result(); }; });
    el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => act[b.dataset.o](); });
  }
  const count = () => SEEN.filter(x => x[3] >= s.th).length;
  function result() {
    if (!s.on) return say('tip', 'Threshold set, but the copy does not run', 'A new copy is disabled. Enable it to see what it would find.');
    if (s.th > .91) return say('bad', 'Too high: the real attack is gone', 'AP-LT-07 has a score of 0.91. A threshold above that finds nothing at all.');
    if (count() > 1) return say('tip', `The copy still finds ${count()}`, `${count() - 1} of them ${count() === 2 ? 'is' : 'are'} normal work. Raise the threshold and compare again.`);
    say('tip', 'Only the real attack is left', 'The copy still runs in test mode, next to the original. Now put it into production.');
  }
  const act = {
    edit: () => say('bad', 'Not possible', 'You cannot change a rule that Microsoft made. You can only switch it between production and test mode. Duplicate it, then change the copy.'),
    dup: () => { if (s.copy) return say('bad', 'The second copy fails', 'Each anomaly rule can have only one copy of yours. Change the one you have.'); s.copy = true; draw(); say('tip', 'You have a copy', 'It is disabled and in test mode. The original goes on as before. Now choose a threshold for the copy.'); },
    on: () => { s.on = !s.on; if (!s.on) s.prod = false; draw(); s.on ? result() : say('tip', 'The copy is disabled', 'It finds nothing now. The original still runs.'); },
    prod: () => {
      if (!s.on) return say('bad', 'Compare first', 'The copy is disabled, so you have not seen a single result of it. Enable it and compare the two columns.');
      if (count() !== 1) return say('bad', 'Not ready for production', count() ? `It still finds ${count() - 1} normal ${count() === 2 ? 'connection' : 'connections'}. Raise the threshold first.` : 'It finds nothing, not even the real attack. Lower the threshold first.');
      s.prod = true; save(KEY); draw(); say('ok', 'Right. The copy is in production', 'The original went into test mode by itself, because two versions cannot be in production. The backup server no longer shows up, and the attack still does.');
    },
  };
  $('[data-a=hint]').onclick = () => say('tip', 'Hint', !s.copy ? 'You cannot change the original. Duplicate it.' : !s.on ? 'Enable the copy, so that you can compare the two columns.' : count() !== 1 ? 'The attack has a score of 0.91, the next one 0.72. Choose a threshold between them.' : s.prod ? 'You are done.' : 'Set the copy to production.');
  const reset = () => { s = { copy: false, on: false, prod: false, th: BASE }; draw(); say('', 'The rule is too loud', 'It finds five regular connections. Four of them are normal work.'); };
  $('[data-a=reset]').onclick = reset;
  reset();
}
