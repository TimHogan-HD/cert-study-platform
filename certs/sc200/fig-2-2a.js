// Figure for lesson 2.2a: the timeline of AP-LT-07, made from the Device tables of the practice data, with the filters
// and flags of the real page. store.js is loaded on first use, because tools/check.js reads the lessons without a page.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const save = key => import('../../js/store.js').then(({ store }) => store.set(s => { s.labs[key] ||= Date.now(); }));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LAPTOP = 'ap-lt-07.contoso.com', KINDS = [['Process', '--d1'], ['Network', '--d2'], ['File', '--d3'], ['Registry', '--d5'], ['Sign-in', '--ink2'], ['Alert', '--bad']];
const T = s => Date.parse(`2026-12-${s}Z`), DAY = 864e5;
const RANGES = [['All 30 days', T('08T00:00:00'), T('16T00:00:00')], ['Monday', T('14T00:00:00'), T('15T00:00:00')], ['12:45 to 13:15', T('14T12:45:00'), T('14T13:15:00')]];
const clock = t => new Date(t).toISOString().slice(11, 19), date = t => `Dec ${new Date(t).getUTCDate()}`;
const rows = name => { const t = DB.tables[name]; return t.rows.map(r => new Proxy(r, { get: (x, c) => x[t.cols.findIndex(k => k[0] === c)] })); };

export function events() {
  const on = n => rows(n).filter(r => r.DeviceName === LAPTOP), l = s => String(s).toLowerCase();
  const list = [
    ...on('DeviceProcessEvents').map(r => ({ t: r.Timestamp, k: 'Process', who: r.AccountName, by: r.InitiatingProcessFileName, name: r.FileName, text: `${r.InitiatingProcessFileName} started <b>${esc(r.FileName)}</b>`, facts: [['Command line', r.ProcessCommandLine], ['Folder', r.FolderPath], ['Rights', r.ProcessIntegrityLevel]] })),
    ...on('DeviceNetworkEvents').map(r => ({ t: r.Timestamp, k: 'Network', who: r.InitiatingProcessAccountName, by: r.InitiatingProcessFileName, url: r.RemoteUrl, ip: r.RemoteIP, text: `${r.InitiatingProcessFileName} connected to <b>${esc(r.RemoteUrl)}</b>`, facts: [['Remote address', `${r.RemoteIP}, port ${r.RemotePort}`], ['Result', 'Connection succeeded']] })),
    ...on('DeviceFileEvents').map(r => ({ t: r.Timestamp, k: 'File', who: r.InitiatingProcessAccountName, by: r.InitiatingProcessFileName, name: r.FileName, sha: r.SHA1, text: `${r.InitiatingProcessFileName} ${r.ActionType === 'FileCreated' ? 'created' : 'changed'} <b>${esc(r.FileName)}</b>`, facts: [['Path', r.FolderPath], ['SHA1', r.SHA1]] })),
    ...on('DeviceRegistryEvents').map(r => ({ t: r.Timestamp, k: 'Registry', who: r.InitiatingProcessAccountName, by: r.InitiatingProcessFileName, name: r.RegistryValueName, text: `${r.InitiatingProcessFileName} set the value <b>${esc(r.RegistryValueName)}</b>`, facts: [['Key', r.RegistryKey], ['Data', r.RegistryValueData]] })),
    ...on('DeviceLogonEvents').map(r => ({ t: r.Timestamp, k: 'Sign-in', who: r.AccountName, text: `<b>${esc(r.AccountName)}</b> ${r.ActionType === 'LogonSuccess' ? 'signed in' : 'failed to sign in'}`, facts: [['Type', r.LogonType === 'Interactive' ? 'Interactive: at the keyboard' : r.LogonType]] })),
    ...rows('AlertEvidence').filter(r => r.DeviceName === LAPTOP && r.EntityType === 'Machine').map(r => ({ t: r.Timestamp, k: 'Alert', who: '', text: `Alert: <b>${esc(r.Title)}</b>`, facts: [['Severity', r.Severity], ['Product', r.ServiceSource]] })),
  ].sort((a, b) => a.t - b.t);
  const procs = list.filter(e => e.k === 'Process');
  for (const e of list) { // the chain of programs that led to the event
    const up = []; let by = e.by, t = e.t;
    while (by && up.length < 5) { up.unshift(by); const p = procs.filter(x => l(x.name) === l(by) && x.who === e.who && x.t <= t).at(-1); by = p && p !== e ? p.by : ''; t = p?.t; }
    e.tree = up;
  }
  return list;
}
const mon = e => e.t >= T('14T13:04:00') && e.t < T('14T18:00:00'), rs = 'RemoteSupport.exe';
const STORY = [
  ['How did the file get here?', e => e.k === 'File' && e.name === rs, 'Outlook saved it. So look for the email.'],
  ['Who started it?', e => e.k === 'Process' && e.name === rs, 'Explorer started it: a person opened the file.'],
  ['What did it start?', e => e.k === 'Process' && e.by === rs, 'Hidden PowerShell with an encoded command.'],
  ['How does it survive a restart?', e => e.k === 'Registry' && e.by === rs, 'A Run value starts it at every sign-in.'],
  ['Where does it call?', e => e.url === 'support-relay.example', 'Every five minutes, one connection each.'],
  ['What was the attacker looking for?', e => e.k === 'Process' && e.by === 'PowerShell.exe' && mon(e), 'Admins, servers, and svc-backup.'],
];
const noise = e => (/inventory/.test(e.facts[0][1]) ? 'inventory.ps1 is PowerShell too, but it runs every morning at 06:10 from the IT folder. It is not part of this.' : e.k === 'Alert' ? 'An alert is the result, not a cause. Flag the events that led to it.' : e.k === 'Sign-in' ? 'It is true that this sign-in happened, but it answers none of the six questions.' : 'One of your flags is on normal work. Compare who did it, and which program started it.');
const PIV = {
  sha: ['This file on all devices', e => `DeviceFileEvents\n| where SHA1 == "${e.sha}"\n| summarize Times = count(), First = min(Timestamp) by DeviceName`],
  ip: ['This address on all devices', e => `DeviceNetworkEvents\n| where RemoteIP == "${e.ip}"\n| summarize Times = count(), First = min(Timestamp), Last = max(Timestamp) by DeviceName`],
  from: ['Sign-ins that came from this laptop', () => 'DeviceLogonEvents\n| where RemoteDeviceName == "ap-lt-07"\n| project Timestamp, DeviceName, AccountName, LogonType'],
};
const NEXT = [['IT-LT-02', false, 'That is Sam\'s own laptop. None of the three searches found anything on it.'], ['JUMP-02', true, 'svc-backup came to JUMP-02 from this laptop at 16:10. The file never went there, so a search for the file alone would have ended too early.'], ['No other device', false, 'The file and the address were seen only here. But an account can move on without the file: look at the third search.'], ['DC-01', false, 'It will matter later, but nothing here points to it yet. Follow the trail one step at a time.']];

export function devicetimeline(el, d) {
  const all = events(); let tab = 0, sel = null, range = 0, kinds = new Set(KINDS.map(k => k[0])), only = false, q = '', flags = new Set(), ran = new Set(), answer = null, msg = null, piv = null, solved = false;
  el.innerHTML = `<div class="fig l22a"><div class="bar"><b>${d.title}</b></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Parts">${['Flag the story', 'Follow it'].map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t}</span></button>`).join('')}</div>
<div class="dstk kq-q"><div data-q="0"><p>The alert came on Monday at 13:07. Find the <b>six events</b> that answer the questions below, and flag one for each. Use the filters.</p></div><div data-q="1"><p>Is it only this laptop? Open the file event, the connection, and any other event, and run the <b>three searches</b>. Then choose the next device.</p></div></div></div>
<div class="l22a-f"><input type="search" placeholder="Search" aria-label="Search the timeline"><div class="seg" role="group" aria-label="Time range">${RANGES.map((r, i) => `<button data-r="${i}">${r[0]}</button>`).join('')}</div><div class="l22a-k" role="group" aria-label="Kind of event">${KINDS.map(([k, c]) => `<button data-kd="${k}" style="--c:var(${c})"><i></i>${k}</button>`).join('')}<button data-fl style="--c:var(--ac)">Flagged only</button></div></div>
<div class="l22a-b" aria-hidden="true"></div><p class="l22a-n"></p><div class="l22a-l" tabindex="0" aria-label="Events"></div>
<div class="l22a-d"></div>
<div class="dstk l22a-g"><div data-p="0"><ol>${STORY.map(s => `<li><b>${s[0]}</b><span></span></li>`).join('')}</ol></div><div data-p="1"><p>Which device do you look at next?</p><div>${NEXT.map((n, i) => `<button class="btn" data-n="${i}">${n[0]}</button>`).join('')}</div></div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check my flags</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const $ = s => el.querySelector(s), color = k => KINDS.find(x => x[0] === k)[1];
  const visible = () => all.filter(e => e.t >= RANGES[range][1] && e.t < RANGES[range][2] && kinds.has(e.k) && (!only || flags.has(e)) && (!q || `${e.text} ${e.who} ${e.facts.map(f => f[1]).join(' ')}`.replace(/<\/?b>/g, '').toLowerCase().includes(q)));
  const hits = () => STORY.map(([, f]) => [...flags].find(f)), extra = () => [...flags].filter(e => !STORY.some(([, f]) => f(e)));
  function details() {
    const e = sel; if (!e) { $('.l22a-d').innerHTML = '<p class="l22a-e">Select an event to see its details, the programs behind it, and what you can search for.</p>'; return; }
    const keys = [e.sha && 'sha', e.ip && 'ip', 'from'].filter(Boolean);
    $('.l22a-d').innerHTML = `<h4>${date(e.t)}, ${clock(e.t)}. ${e.text}</h4><div class="l22a-2"><dl>${e.who ? `<div><dt>Account</dt><dd>${esc(e.who)}</dd></div>` : ''}${e.facts.filter(f => f[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><div><dt>Process tree</dt>${e.tree.length ? [...e.tree, e.k === 'Process' ? e.name : ''].filter(Boolean).map((x, i) => `<code style="margin-left:${i * 14}px">${esc(x)}</code>`).join('') : '<dd>None for this event</dd>'}</div></div>
<div class="l22a-h">${keys.map(k => `<button class="btn sm" data-h="${k}">${PIV[k][0]}</button>`).join('')}</div>${piv ? `<div class="l22a-o"><pre>${esc(piv.q)}</pre><table><thead><tr>${piv.r.cols.map(c => `<th>${c.n}</th>`).join('')}</tr></thead><tbody>${piv.r.rows.map(r => `<tr>${r.map((v, i) => `<td>${esc(show(v, piv.r.cols[i].t)).replace('.contoso.com', '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}`;
    el.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { const k = b.dataset.h, src = PIV[k][1](e); piv = { q: src, r: run(src, DB) }; if (k === 'from' || (k === 'sha' ? e.name === rs : e.url === 'support-relay.example')) ran.add(k); msg = null; details(); state(); }; });
  }
  function list() {
    const v = visible(), [, a, b] = RANGES[range];
    $('.l22a-n').textContent = `${v.length} of ${all.length} events${range ? '' : '. The practice data covers the last 8 days'}`;
    $('.l22a-b').innerHTML = v.map(e => `<i style="left:${((e.t - a) / (b - a) * 100).toFixed(2)}%;--c:var(${flags.has(e) ? '--ac' : color(e.k)})"${flags.has(e) || e.k === 'Alert' ? ' class="big"' : ''}></i>`).join('') + (range === 0 ? Array.from({ length: 8 }, (_, i) => `<span class="d" style="left:${i / 8 * 100}%">${date(a + i * DAY)}</span>`).join('') : [0, 1, 2, 3].map(i => `<span style="left:${i / 4 * 100}%">${clock(a + (b - a) * i / 4).slice(0, 5)}</span>`).join(''));
    let last = '';
    $('.l22a-l').innerHTML = v.map(e => { const i = all.indexOf(e), day = date(e.t), h = day !== last ? `<h5>${day}</h5>` : ''; last = day; return `${h}<div class="l22a-r${e === sel ? ' on' : ''}" style="--c:var(${color(e.k)})"><button class="fl" data-f="${i}" aria-pressed="${flags.has(e)}" aria-label="Flag this event"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 14V2.5h8l-2 3 2 3H4"/></svg></button><button class="ev" data-e="${i}"><time>${clock(e.t)}</time><span><i>${e.k}</i> ${e.text}</span><small>${esc(e.who)}</small></button></div>`; }).join('') || '<p class="l22a-e">Nothing matches these filters.</p>';
    el.querySelectorAll('[data-f]').forEach(x => { x.onclick = () => { const e = all[x.dataset.f]; flags.has(e) ? flags.delete(e) : flags.add(e); msg = null; solved = false; keep(list); state(); }; });
    el.querySelectorAll('[data-e]').forEach(x => { x.onclick = () => { sel = all[x.dataset.e]; piv = null; keep(list); details(); }; });
  }
  const keep = f => { const y = $('.l22a-l').scrollTop; f(); $('.l22a-l').scrollTop = y; };
  function state() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === tab); b.classList.toggle('done', i ? NEXT[answer]?.[1] === true : solved); b.setAttribute('aria-selected', i === tab); });
    for (const k of ['q', 'p']) el.querySelectorAll(`[data-${k}]`).forEach((x, i) => { x.classList.toggle('on', i === tab); x.setAttribute('aria-hidden', i !== tab); });
    el.querySelectorAll('[data-r]').forEach((b, i) => { b.classList.toggle('on', i === range); b.setAttribute('aria-pressed', i === range); });
    el.querySelectorAll('[data-kd]').forEach(b => { const on = kinds.has(b.dataset.kd); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('[data-fl]').classList.toggle('on', only); $('[data-fl]').setAttribute('aria-pressed', only);
    const h = hits(); el.querySelectorAll('.l22a-g li').forEach((li, i) => { li.className = h[i] && solved ? 'ok' : ''; li.lastElementChild.textContent = solved && h[i] ? `${clock(h[i].t)}. ${STORY[i][2]}` : 'Not answered yet'; });
    el.querySelectorAll('[data-n]').forEach((b, i) => { b.disabled = ran.size < 3; b.className = `btn${answer === i ? (NEXT[i][1] ? ' ok' : ' no') : ''}`; });
    $('[data-a=check]').disabled = tab === 1;
    const m = msg || (tab ? ['', `${ran.size} of 3 searches done`, ran.size < 3 ? 'The file event has a search for the file, a connection has one for its address, and every event has one for sign-ins from this laptop.' : 'Now choose the next device.'] : ['', `${flags.size} flagged`, 'Flag the event with the small flag at the start of its line.']);
    $('.kq-msg').className = `kq-msg ${m[0]}`; $('.kq-msg').innerHTML = `<b>${m[1]}</b><span>${m[2]}</span>`;
  }
  const draw = () => { list(); details(); state(); };
  $('input').oninput = e => { q = e.target.value.trim().toLowerCase(); list(); };
  el.querySelectorAll('[data-r]').forEach((b, i) => { b.onclick = () => { range = i; list(); state(); }; });
  el.querySelectorAll('[data-kd]').forEach(b => { b.onclick = () => { const k = b.dataset.kd; kinds.has(k) ? kinds.delete(k) : kinds.add(k); list(); state(); }; });
  $('[data-fl]').onclick = () => { only = !only; list(); state(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => { tab = i; msg = null; state(); }; });
  el.querySelectorAll('[data-n]').forEach((b, i) => { b.onclick = () => { answer = i; msg = [NEXT[i][1] ? 'ok' : 'bad', NEXT[i][1] ? 'Right' : 'Not this one', NEXT[i][2]]; if (NEXT[i][1]) save('timeline:22a-follow'); state(); }; });
  $('[data-a=check]').onclick = () => {
    const h = hits(), n = h.filter(Boolean).length, x = extra(), miss = STORY[h.findIndex(v => !v)];
    solved = n === 6 && !x.length;
    msg = solved ? ['ok', 'That is the whole story', 'Six events out of more than a hundred. Turn on Flagged only to read it from top to bottom.'] : x.length ? ['bad', `${n} of 6 questions answered, ${x.length} flag${x.length > 1 ? 's' : ''} too many`, noise(x[0])] : ['bad', `${n} of 6 questions answered`, `Still open: ${miss[0]}`];
    if (solved) save('timeline:22a-flag'); state();
  };
  $('[data-a=reset]').onclick = () => { tab = 0; sel = null; range = 0; kinds = new Set(KINDS.map(k => k[0])); only = false; q = ''; $('input').value = ''; flags = new Set(); ran = new Set(); answer = null; msg = null; piv = null; solved = false; draw(); };
  draw();
}
