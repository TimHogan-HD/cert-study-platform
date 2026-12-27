// Figures for the security operations courses: the rule tuner, the look-back chart, step lists, and the practice
// live response console. Loaded only by pages that use them (see WIDGETS).
import { run } from './kql/engine.js';
import { paint } from './kql/console.js';
import { DB } from '../certs/sc200/data.js';
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fig = (cls, title, extra = '') => `<div class="fig ${cls}"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;
const MIN = 6e4, HOUR = 60 * MIN, DAY = 24 * HOUR;

/* ---------- a chain of steps, read top to bottom ---------- */
// d: { title, rows: [[label, heading, text, colour]], end }
export function steps(el, d) {
  el.innerHTML = `${fig('sq', d.title)}<ol>${d.rows.map(([k, h, t, c]) => `<li style="--c:${c || 'var(--ac)'}"><span>${esc(k)}</span><div><b>${esc(h)}</b><p>${t}</p></div></li>`).join('')}</ol>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

/* ---------- which run sees which event ---------- */
// Times are minutes after 08:00. d: { title, from, to, events: [{ n, at, seen, c: colour }], plans: [{ t, text, runs: [[start, end, [events it alerts on]]], out: [[text, good]] }], end }
export function windows(el, d) {
  const x = m => `${(m - d.from) / (d.to - d.from) * 100}%`, ticks = [];
  for (let m = d.from; m <= d.to; m += 5) ticks.push(m);
  const clock = m => `08:${String(m).padStart(2, '0')}`;
  const lines = d.events.map((e, i) => `<i class="wn-e" style="left:${x(e.at)};--c:var(${e.c})"></i>`).join('');
  el.innerHTML = `${fig('wn', d.title)}<div class="wn-key">${d.events.map(e => `<span style="--c:var(${e.c})"><i></i><b>${esc(e.n)}</b> happens ${clock(e.at)}, arrives ${clock(e.seen)}</span>`).join('')}</div>
${d.plans.map(p => `<div class="wn-p"><h4>${esc(p.t)}</h4><p>${p.text}</p><div class="wn-t">${lines}${p.runs.map(([a, b, hit]) => `<div class="wn-r"><span>Run at ${clock(b)}</span><div style="left:${x(a)};width:${(b - a) / (d.to - d.from) * 100}%">${hit.map(h => `<em style="--c:var(${d.events[h].c})">${esc(d.events[h].n)}</em>`).join('')}</div></div>`).join('')}<div class="wn-a">${ticks.map(m => `<span style="left:${x(m)}">${clock(m)}</span>`).join('')}</div></div>
<div class="wn-o">${p.out.map(([t, ok]) => `<span class="${ok ? 'ok' : 'bad'}">${esc(t)}</span>`).join('')}</div></div>`).join('')}<div class="cap">${d.end}</div></div>`;
}

/* ---------- the rule tuner ---------- */
const SET = {
  every: { t: 'Run query every', o: [[5 * MIN, '5 min'], [HOUR, '1 hour'], [DAY, '1 day']] },
  back: { t: 'Look up data from the last', o: [[5 * MIN, '5 min'], [HOUR, '1 hour'], [6 * HOUR, '6 hours'], [DAY, '1 day']] },
  least: { t: 'Accounts tried by one address', o: [[3, '3 or more'], [10, '10 or more'], [30, '30 or more']] },
  group: { t: 'Group alerts into one incident', o: [[0, 'Off'], [5 * HOUR, 'For 5 hours'], [DAY, 'For 1 day']] },
  stop: { t: 'Stop running after an alert', o: [[0, 'Off'], [DAY, 'For 1 day']] },
};
const T0 = Date.parse('2026-12-13T00:00:00Z'), T1 = T0 + 30 * HOUR, DELAY = 5 * MIN;
const ruleQuery = n => `SigninLogs\n| where ResultType != "0"\n| summarize Tries = count(), Accounts = dcount(UserPrincipalName),\n    TimeGenerated = max(TimeGenerated) by IPAddress\n| where Accounts >= ${n}`;

// Runs the rule's query once for each scheduled time, on the rows that its look-back would reach.
export function simulate(s) {
  const tb = DB.tables.SigninLogs, ti = tb.cols.findIndex(c => c[0] === 'TimeGenerated'), runs = [], alerts = [], incidents = [];
  let quiet = 0;
  for (let t = T0 + s.every; t + DELAY <= T1; t += s.every) {
    if (t < quiet) continue;
    const rows = tb.rows.filter(r => r[ti] > t - s.back && r[ti] <= t);
    const hit = rows.length ? run(ruleQuery(s.least), { ...DB, now: t, tables: { ...DB.tables, SigninLogs: { ...tb, rows } } }).rows : [];
    const at = t + DELAY; runs.push([at, hit.length]);
    if (!hit.length) continue;
    alerts.push(at); if (s.stop) quiet = t + s.stop;
    if (!s.group || !incidents.length || at - incidents.at(-1) > s.group) incidents.push(at);
  }
  return { runs, alerts, incidents };
}
const START = Date.parse('2026-12-13T02:10:00Z');
const clock = t => new Date(t).toISOString().slice(11, 16), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function verdict(s, r) {
  if (s.back < s.every) return ['bad', 'Sentinel refuses this', 'The look-back must be at least as long as the time between runs. Otherwise nobody checks the gap.'];
  if (!r.alerts.length) return ['bad', 'The attack is missed', s.least === 30 ? 'The attacker tried 26 accounts, so a limit of 30 is never reached.' : 'Each run sees only the few accounts tried in its own window. The limit counts per run and never adds up over runs.'];
  const late = Math.round((r.alerts[0] - START) / HOUR);
  if (late > 3) return ['warn', `Found, ${late} hours after it began`, 'Correct, and too late to stop much. Run the rule more often.'];
  if (r.incidents.length > 1) return ['warn', `Found, but it makes ${r.incidents.length} incidents`, s.back > s.every ? 'The look-back is longer than the time between runs, so many runs see the same attack again.' : 'Several runs in a row each see a piece of the same attack. A higher limit or grouping brings it down to one.'];
  if (r.alerts.length > 1) return ['ok', `One incident, from ${r.alerts.length} alerts`, 'Grouping keeps the queue short. The extra alerts are still inside the incident.'];
  return ['ok', 'One alert, one incident', s.stop ? 'It is quiet, but the rule is now off for a day. A second attacker in that time would not be seen.' : 'Soon after the attack, and only once. This is what a tuned rule looks like.'];
}
// d: { title, start: { every, back, least, group, stop }, end }
export function ruletuner(el, d) {
  const s = { ...d.start }, fails = DB.tables.SigninLogs, ti = fails.cols.findIndex(c => c[0] === 'TimeGenerated'), ri = fails.cols.findIndex(c => c[0] === 'ResultType');
  const x = t => `${((t - T0) / (T1 - T0) * 100).toFixed(2)}%`;
  const ev = fails.rows.filter(r => r[ti] >= T0 && r[ti] < T1 && r[ri] !== '0').map(r => `<i style="left:${x(r[ti])}"></i>`).join('');
  const hours = [0, 6, 12, 18, 24, 30].map(h => `<span style="left:${h / 30 * 100}%">${h === 24 ? 'Mon' : h === 0 ? 'Sun' : `${String(h % 24).padStart(2, '0')}:00`}</span>`).join('');
  el.innerHTML = `${fig('rt', d.title, '<span class="hintx">Real queries on the practice data</span>')}
<div class="rt-set">${Object.entries(SET).map(([k, o]) => `<div><span id="rt-${k}">${o.t}</span><div class="seg" role="group" aria-labelledby="rt-${k}">${o.o.map(([v, t]) => `<button data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div></div>`).join('')}</div>
<div class="rt-line"><b>Failed sign-ins</b><div class="rt-t ev">${ev}</div><b>Runs of the rule</b><div class="rt-t rn"></div><b>Incidents</b><div class="rt-t in"></div><b></b><div class="rt-ax">${hours}</div></div>
<div class="rt-n"><div><b data-n="runs"></b><span>runs</span></div><div><b data-n="alerts"></b><span>alerts</span></div><div><b data-n="incidents"></b><span>incidents</span></div><div><b data-n="first"></b><span>first alert</span></div></div>
<div class="kq-msg" role="status"></div><details class="kq-sch"><summary>The query this rule runs</summary><div class="kf"><pre></pre></div></details>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  function draw() {
    el.querySelectorAll('[data-k]').forEach(b => { const on = +b.dataset.v === s[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const r = s.back < s.every ? { runs: [], alerts: [], incidents: [] } : simulate(s), [kind, head, text] = verdict(s, r);
    el.querySelector('.rn').innerHTML = r.runs.map(([t, n]) => `<i${n ? ' class="hit"' : ''} style="left:${x(t)}"></i>`).join('');
    el.querySelector('.in').innerHTML = r.incidents.map(t => `<i style="left:${x(t)}"></i>`).join('');
    for (const k of ['runs', 'alerts', 'incidents']) el.querySelector(`[data-n=${k}]`).textContent = r[k].length;
    el.querySelector('[data-n=first]').textContent = r.alerts.length ? `${r.alerts[0] - T0 >= DAY ? 'Mon' : 'Sun'} ${clock(r.alerts[0])}` : 'None';
    const m = el.querySelector('.kq-msg'); m.className = `kq-msg ${kind === 'warn' ? 'tip' : kind}`; m.innerHTML = `<b>${esc(head)}</b><span>${esc(text)}</span>`;
    el.querySelector('.kf pre').innerHTML = paint(ruleQuery(s.least));
  }
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = +b.dataset.v; draw(); }; });
  draw();
}

/* ---------- practice live response console ---------- */
const PATH = 'C:\\Users\\sam.ortiz\\Downloads\\RemoteSupport.exe', KEY = 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run', TASK = 'Updates\\RemoteSupport';
const BASIC = { processes: 'Running programs', connections: 'Network connections', persistence: 'Everything that starts by itself', registry: 'Values in a registry key', scheduledtasks: 'Scheduled tasks', startupfolders: 'Files in startup folders', fileinfo: 'Details of one file', findfile: 'Find a file by name', getfile: 'Download a file', cls: 'Clear the screen', help: 'This list' };
const ADVANCED = { analyze: 'Ask Defender for a verdict', remediate: 'Stop or remove something', undo: 'Put back what was remediated', library: 'Scripts ready to run', run: 'Run a script from the library' };
const table = (head, rows) => { const w = head.map((h, i) => Math.max(h.length, ...rows.map(r => String(r[i]).length))); const line = r => r.map((c, i) => (i === r.length - 1 ? c : String(c).padEnd(w[i]))).join('  '); return [`\u0001${line(head)}`, ...rows.map(line)].join('\n'); };

// The state of the laptop. exec() returns text; lines that start with \u0001 are headings, \u0002 are errors, \u0003 are good news.
export function makeDevice() {
  const cols = DB.tables.DeviceFileEvents.cols, f = DB.tables.DeviceFileEvents.rows.find(r => r[cols.findIndex(c => c[0] === 'FileName')] === 'RemoteSupport.exe'), sha = f[cols.findIndex(c => c[0] === 'SHA1')];
  const st = { proc: true, file: true, reg: true, task: true, saved: false, gone: [], seen: {}, advanced: false };
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const drop = (kind, id) => { st.gone.push([kind, id]); };
  const procs = () => [['612', 'svchost.exe', 'SYSTEM', 'services.exe'], ['2988', 'MsSense.exe', 'SYSTEM', 'services.exe'], ['4120', 'explorer.exe', 'sam.ortiz', 'userinit.exe'], ['5316', 'OUTLOOK.EXE', 'sam.ortiz', 'explorer.exe'], ...(st.proc ? [['7312', 'RemoteSupport.exe', 'sam.ortiz', 'explorer.exe'], ['7344', 'PowerShell.exe', 'sam.ortiz', 'RemoteSupport.exe']] : [])];
  function persistence() {
    st.seen.after = !st.reg && !st.task;
    const list = [['Registry', 'SecurityHealth', 'C:\\Windows\\System32\\SecurityHealthSystray.exe'], ...(st.reg ? [['Registry', 'RemoteSupport', PATH]] : []), ['Scheduled task', 'Backup\\Nightly', 'C:\\Program Files\\Backup\\BackupAgent.exe'], ...(st.task ? [['Scheduled task', TASK, PATH]] : [])];
    return list.map(([k, n, f]) => `\u0001${k}\n  ${n}\n  starts ${f}`).join('\n');
  }
  const regValue = v => { const m = v.replace(/\\\\/g, '\\'); return same(m, `${KEY}\\RemoteSupport`); };
  const none = p => `\u0002${p ? `Not found: ${p}` : 'Name what you want to look at. Try help.'}`;
  function remediate([kind = '', ...rest]) {
    const id = rest.join(' '); kind = kind.toLowerCase();
    if (kind === 'list') return st.gone.length ? table(['Type', 'Entity'], st.gone) : 'Nothing has been remediated.';
    if (kind === 'process') {
      if (!st.proc || !['7312', '7344'].includes(id)) return ['612', '2988', '4120', '5316'].includes(id) ? '\u0002That is a normal program. Stopping it would hurt the user, not the attacker.' : none(id);
      if (id === '7344') return '\u0002That PowerShell was started by RemoteSupport.exe, and would come back. Stop its parent, process 7312.';
      st.proc = false; st.file = false; drop('process', '7312 RemoteSupport.exe'); drop('file', PATH);
      return `\u0003Process 7312 stopped. Its file was deleted: ${PATH}`;
    }
    if (kind === 'file') {
      if (!st.file || !same(id, PATH)) return none(id);
      if (st.proc) return '\u0002The file is in use by process 7312. Remediate the process, which also deletes its file.';
      st.file = false; drop('file', PATH); return `\u0003File deleted: ${PATH}`;
    }
    if (kind === 'registry') { if (!st.reg || !regValue(id)) return none(id); st.reg = false; drop('registry', `${KEY}\\RemoteSupport`); return '\u0003Registry value deleted: RemoteSupport'; }
    if (kind === 'scheduledtask') { if (!st.task || !same(id, TASK)) return none(id); st.task = false; drop('scheduledtask', TASK); return `\u0003Scheduled task removed: ${TASK}`; }
    return '\u0002Use: remediate process | file | registry | scheduledtask, then what to remove.';
  }
  function undo([kind = '', ...rest]) {
    const id = rest.join(' '), i = st.gone.findIndex(([k, v]) => k === kind.toLowerCase() && (same(v, id) || (k === 'registry' && regValue(id))));
    if (i < 0 || kind === 'process') return none(id);
    st.gone.splice(i, 1); st[{ file: 'file', registry: 'reg', scheduledtask: 'task' }[kind.toLowerCase()]] = true;
    return `Restored: ${id}`;
  }
  function exec(line) {
    const w = (line.match(/"[^"]*"|\S+/g) || []).map(x => x.replace(/^"|"$/g, '')).filter(x => !['-auto', '&'].includes(x)), c = (w.shift() || '').toLowerCase();
    const arg = w.filter(x => !/^-(name|pid|type|id|path)$/.test(x)), a = arg.join(' ');
    if (!c) return '';
    if (ADVANCED[c] && !st.advanced) return `\u0002${c} is an advanced command. Your role allows basic live response only.`;
    switch (c) {
      case 'help': return `\u0001Basic\n${Object.entries(BASIC).map(([k, v]) => `${k.padEnd(16)}${v}`).join('\n')}\n\u0001Advanced${st.advanced ? '' : ' (not allowed for your role)'}\n${Object.entries(ADVANCED).map(([k, v]) => `${k.padEnd(16)}${v}`).join('\n')}`;
      case 'processes': { const p = procs().filter(r => !a || same(r[1], a) || r[0] === a); if (p.some(r => r[0] === '7312')) st.seen.proc = true; return p.length ? table(['PID', 'Name', 'Account', 'Started by'], p) : none(a); }
      case 'connections': return table(['PID', 'Name', 'Remote address', 'State'], [['2988', 'MsSense.exe', 'Microsoft Defender service', 'Established'], ...(st.proc ? [['7312', 'RemoteSupport.exe', '203.0.113.80:443', 'Trying, blocked by isolation']] : [])]);
      case 'persistence': st.seen.persist = true; return persistence();
      case 'registry': if (!a) return none(); if (!same(a.replace(/\\+$/, ''), KEY) && !regValue(a)) return none(a); return table(['Value', 'Data'], [...(regValue(a) ? [] : [['SecurityHealth', 'C:\\Windows\\System32\\SecurityHealthSystray.exe']]), ...(st.reg ? [['RemoteSupport', PATH]] : [])]);
      case 'scheduledtasks': return table(['Name', 'Runs', 'When'], [['Backup\\Nightly', 'BackupAgent.exe', 'Daily, 01:30'], ...(st.task ? [[TASK, PATH, 'When anyone signs in']] : [])]);
      case 'startupfolders': return 'No files in startup folders.';
      case 'findfile': return a && 'remotesupport.exe'.includes(a.toLowerCase()) && st.file ? PATH : none(a);
      case 'fileinfo': return st.file && same(a, PATH) ? table(['Property', 'Value'], [['Path', PATH], ['Created', '2026-12-14 13:04:41 UTC'], ['Signed by', 'Nobody (unsigned)'], ['SHA1', sha]]) : none(a);
      case 'getfile': if (!st.file || !same(a, PATH)) return a && same(a, PATH) ? '\u0002The file is gone. Once it is remediated, there is no copy to download.' : none(a); st.saved = true; return '\u0003Downloaded: RemoteSupport.exe';
      case 'analyze': return (st.file && same(a, `file ${PATH}`)) || (st.proc && same(a, 'process 7312')) ? table(['Entity', 'Verdict'], [['RemoteSupport.exe', 'Malicious']]) : none(a);
      case 'remediate': return remediate(arg);
      case 'undo': return undo(arg);
      case 'library': return 'collect-browser-history.ps1\nreset-proxy.ps1';
      case 'run': return ['collect-browser-history.ps1', 'reset-proxy.ps1'].includes(a) ? `${a} finished.` : '\u0002That script is not in the library. Upload it first.';
      case 'collect': case 'scan': case 'isolate': case 'release': return `\u0002${c} does not work on Windows devices. Use the button on the device page.`;
      default: return `\u0002Unknown command: ${c}. Try help.`;
    }
  }
  return { st, exec };
}
const R = `remediate registry ${KEY}\\\\RemoteSupport`, LR = [
  ['22b-look', 'Look', 'Which program is the attacker\'s? List what is running and check who started what.', s => s.seen.proc, ['processes'], 'RemoteSupport.exe, process 7312. It also started PowerShell.'],
  ['22b-stay', 'Comebacks', 'How would it come back after a restart? Show everything that starts by itself.', s => s.seen.persist, ['persistence'], 'Two ways: a registry value and a scheduled task. Removing only one is a common mistake.'],
  ['22b-keep', 'Evidence', 'Save a copy of the file before you change anything.', s => s.saved, [`getfile ${PATH}`], 'Now the file can be studied later, even after you delete it.'],
  ['22b-stop', 'Stop it', 'Stop process 7312. The first try is refused: read why, then change your role.', s => !s.proc, ['remediate process 7312'], 'Stopping a process with remediate also deletes its file. That is why the copy came first.'],
  ['22b-root', 'Clean up', 'Remove both ways back: the registry value and the scheduled task.', s => !s.reg && !s.task, [R, `remediate scheduledtask ${TASK}`], 'Both are gone. If you removed the wrong thing, undo puts it back.'],
  ['22b-prove', 'Prove it', 'Show again what starts by itself, to prove that it is clean.', s => s.seen.after, ['persistence'], 'Clean. Keep the laptop isolated until the accounts used on it are safe too.'],
];
// d: { title }
export function liveresp(el, d) {
  let dev = makeDevice(), out = '', hist = [], hi = 0;
  const done = i => LR[i][3](dev.st);
  el.innerHTML = `${fig('lr', d.title, '<div class="seg" role="group" aria-label="Your role"><button data-r="0">Basic role</button><button data-r="1">Advanced role</button></div>')}
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${LR.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t[1]}</span></button>`).join('')}</div><div class="dstk kq-q">${LR.map((t, i) => `<div data-q="${i}"><p>${t[2]}</p></div>`).join('')}</div></div>
<div class="termbox"><div class="termtabs"><button class="on" type="button"><span class="led"></span>AP-LT-07, isolated</button></div><div class="term" tabindex="-1"></div></div>
<div class="kq-bar"><button class="btn" data-a="show">Show command</button><button class="btn" data-a="help">List commands</button><button class="btn" data-a="reset">Start over</button><span class="kq-key">Practice version. The real screen is laid out differently.</span></div><div class="kq-msg" role="status"></div></div>`;
  const term = el.querySelector('.term'), msg = el.querySelector('.kq-msg');
  let cur = 0;
  const say = (kind, h, t) => { msg.className = `kq-msg ${kind}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  const fmt = s => s.split('\n').map(l => { const k = { '\u0001': 'd', '\u0002': 'e', '\u0003': 'pr' }[l[0]]; return k ? `<span class="${k}">${esc(l.slice(1))}</span>` : esc(l); }).join('\n');
  function draw(value = '') {
    term.innerHTML = `<span class="d">Connected to ap-lt-07.contoso.com. Monday, December 14, 13:20 UTC.\nType a command, or help.</span>\n${out}<div class="inl"><span class="pr">C:\\&gt; </span><input aria-label="Live response command" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></div>`;
    term.querySelector('input').value = value; term.scrollTop = term.scrollHeight;
  }
  function nav() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); });
    el.querySelectorAll('[data-r]').forEach(b => { const on = !!+b.dataset.r === dev.st.advanced; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  const idle = () => say('', `Task ${cur + 1} of ${LR.length}`, 'Type in the console, or select Show command.');
  function exec(line) {
    if (/^\s*cls\s*$/i.test(line)) { out = ''; draw(); return; }
    const had = LR.map((_, i) => done(i)), r = dev.exec(line);
    if (line.trim()) hist.push(line); hi = hist.length;
    out += `<span class="pr">C:\\&gt; </span>${esc(line)}\n${r ? `${fmt(r)}\n` : ''}`; draw();
    const now = LR.findIndex((_, i) => done(i) && !had[i]);
    if (now >= 0) {
      store.set(s => { s.labs['lr:' + LR[now][0]] = Date.now(); });
      const next = LR.findIndex((_, i) => !done(i));
      say('ok', next < 0 ? 'All six done' : `Task ${now + 1} done`, now === 3 && !dev.st.saved ? 'It is stopped, and its file is deleted. You kept no copy, so there is nothing left to study. Start over to do it in the right order.' : LR[now][5]);
      if (next >= 0) cur = next;
    } else if (r.includes('advanced command')) say('tip', 'Refused', 'Looking needs the basic role. Changing the device needs the advanced one. Switch your role above the tasks.');
    else if (r.startsWith('\u0002')) say('bad', 'That did not work', 'Read the red line in the console. Nothing on the laptop changed.');
    else idle();
    nav();
  }
  term.addEventListener('keydown', e => {
    if (e.key === 'Enter') { exec(e.target.value); term.querySelector('input').focus({ preventScroll: true }); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(0, Math.min(hist.length, hi + (e.key === 'ArrowUp' ? -1 : 1))); e.target.value = hist[hi] || ''; }
  });
  term.addEventListener('mouseup', () => { if (!String(getSelection())) term.querySelector('input').focus({ preventScroll: true }); });
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => { cur = i; nav(); idle(); }; });
  el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { dev.st.advanced = !!+b.dataset.r; nav(); }; });
  el.querySelector('[data-a=show]').onclick = () => { const c = LR[cur][4], left = cur === 4 && !dev.st.reg ? c[1] : c[0]; draw(left); term.querySelector('input').focus({ preventScroll: true }); say('tip', 'Ready to run', 'The command is in the console. Press Enter to run it.'); };
  el.querySelector('[data-a=help]').onclick = () => exec('help');
  el.querySelector('[data-a=reset]').onclick = () => { dev = makeDevice(); out = ''; cur = 0; draw(); nav(); idle(); };
  draw(); nav(); idle();
}

/* ---------- a settings screen to fill in ---------- */
// One or more goals, one set of fields. Check says which settings are right and why the others are not.
// d: { title, fields: [{ k, t: label, o: [[value, text]], multi, help, when: { otherField: value or [values] } }],
//      tasks: [{ id, t: short name, q: goal, start: { k: value }, want: { k: value, or [values that all count as right]; for a multi field the exact set },
//      why: { k: text when wrong }, note: text when right }], end }
export function form(el, d) {
  const done = id => store.get().labs['form:' + id], same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s = {};
  el.innerHTML = `${fig('fm', d.title)}<div class="kq-task">${d.tasks.length > 1 ? `<div class="kq-nav" role="tablist" aria-label="Goals">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>` : ''}
<div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="fm-f">${d.fields.map(f => `<div data-f="${f.k}"><div class="fm-l"><b id="fm-${f.k}">${esc(f.t)}</b>${f.help ? `<small>${f.help}</small>` : ''}</div><div class="fm-o" role="${f.multi ? 'group' : 'radiogroup'}" aria-labelledby="fm-${f.k}">${f.o.map(([v, t]) => `<button role="${f.multi ? 'checkbox' : 'radio'}" data-k="${f.k}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const live = f => !f.when || Object.entries(f.when).every(([k, v]) => [].concat(v).some(x => [].concat(s[k] ?? []).includes(x)));
  const right = f => { const w = d.tasks[cur].want[f.k]; return w === undefined || (f.multi ? same(s[f.k] || [], [].concat(w)) : [].concat(w).includes(s[f.k])); };
  function draw(marks) {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    for (const f of d.fields) {
      const box = el.querySelector(`[data-f="${f.k}"]`), on = live(f); box.classList.toggle('off', !on);
      box.classList.toggle('ok', !!marks && on && d.tasks[cur].want[f.k] !== undefined && right(f)); box.classList.toggle('bad', !!marks && on && !right(f));
      box.querySelectorAll('button').forEach(b => { const x = [].concat(s[f.k] ?? []).includes(b.dataset.v); b.classList.toggle('on', x); b.setAttribute('aria-checked', x); b.disabled = !on; });
    }
  }
  const idle = () => say('', 'Not checked yet', 'Choose the settings, then check them.');
  function go(i) { cur = i; s = structuredClone(d.tasks[i].start || {}); draw(); idle(); }
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { k, v } = b.dataset, f = d.fields.find(x => x.k === k); if (f.multi) { const a = s[k] || []; s[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; } else s[k] = v; draw(); idle(); }; });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], bad = d.fields.filter(f => live(f) && !right(f));
    if (!bad.length) { if (!done(t.id)) store.set(x => { x.labs['form:' + t.id] = Date.now(); }); draw(true); return say('ok', 'Right', t.note || ''); }
    draw(true); say('bad', `${many(bad.length, 'setting')} to change`, `<b>${esc(bad[0].t)}:</b> ${t.why?.[bad[0].k] || (nilv(s[bad[0].k]) ? 'Nothing is chosen yet.' : 'This does not do what the goal asks.')}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { const t = d.tasks[cur]; s = structuredClone(t.start || {}); for (const f of d.fields) if (t.want[f.k] !== undefined) s[f.k] = f.multi ? [].concat(t.want[f.k]) : [].concat(t.want[f.k])[0]; draw(); say('tip', 'One way to do it', 'Read the settings, then check them.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
const nilv = v => v === undefined || v === '' || (Array.isArray(v) && !v.length);

/* ---------- pick the rows that belong ---------- */
// d: { id, title, q: what to look for, cols: [names], rows: [{ c: [cells, HTML], hit: true or false, why }], ok: text when all are right, end }
export function triage(el, d) {
  const pick = new Set();
  el.innerHTML = `${fig('tg', d.title, `<span class="hintx">Tap the rows that belong</span>`)}<p class="tg-q">${d.q}</p><div class="tg-r">${d.rows.map((r, i) => `<div class="tg-i"><button data-r="${i}" aria-pressed="false" style="--n:${d.cols.length}"><i></i>${r.c.map((c, k) => `<span><small>${esc(d.cols[k])}</small>${c}</span>`).join('')}</button><p>${r.why}</p></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), items = [...el.querySelectorAll('.tg-i')], total = d.rows.filter(r => r.hit).length;
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const reset = () => { pick.clear(); items.forEach(x => { x.className = 'tg-i'; x.firstElementChild.setAttribute('aria-pressed', false); }); say('', 'Not checked yet', `${many(total, 'row')} belong${total === 1 ? 's' : ''}.`); };
  items.forEach((x, i) => { x.firstElementChild.onclick = () => { pick.has(i) ? pick.delete(i) : pick.add(i); x.className = `tg-i${pick.has(i) ? ' on' : ''}`; x.firstElementChild.setAttribute('aria-pressed', pick.has(i)); }; });
  el.querySelector('[data-a=reset]').onclick = reset;
  el.querySelector('[data-a=check]').onclick = () => {
    const found = d.rows.filter((r, i) => r.hit && pick.has(i)).length, extra = d.rows.filter((r, i) => !r.hit && pick.has(i)).length;
    items.forEach((x, i) => { x.className = `tg-i${pick.has(i) ? ' on' : ''}${pick.has(i) ? (d.rows[i].hit ? ' ok' : ' bad') : ''}`; });
    if (found === total && !extra) { items.forEach((x, i) => x.classList.add(d.rows[i].hit ? 'ok' : 'no')); store.set(s => { s.labs['triage:' + d.id] ||= Date.now(); }); return say('ok', 'All of them, and nothing else', d.ok || ''); }
    say('bad', `${found} of ${total} found${extra ? `, ${extra} that ${extra === 1 ? 'does' : 'do'} not belong` : ''}`, extra ? 'Read the reason under the red rows.' : 'There is more to find.');
  };
  reset();
}
