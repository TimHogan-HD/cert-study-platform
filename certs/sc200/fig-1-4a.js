// The rule wizard of lesson 1.4a. The query is run on the practice data, and the outcome is worked out from its rows.
import { run } from '../../js/kql/engine.js';
import { paint } from '../../js/kql/console.js';
import { assist } from '../../js/kql/editor.js';
import { ctable } from '../../js/components.js';
import { store } from '../../js/store.js';
import { DB } from './data.js';
import { TABLES } from './schema.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const START = '// PowerShell with a hidden command\nDeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine contains "-enc"\n| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName';
export const ANSWER = 'DeviceProcessEvents\n| where FileName =~ "powershell.exe"\n| where ProcessCommandLine contains "-enc"\n| where InitiatingProcessFileName != "BackupAgent.exe"\n| project Timestamp, DeviceId, ReportId, DeviceName, AccountName, InitiatingProcessFileName';
const FIELDS = {
  freq: ['Frequency', [['24', 'Every 24 hours'], ['3', 'Every 3 hours'], ['1', 'Every hour'], ['nrt', 'Continuous (NRT)']]],
  asset: ['Impacted asset', [['none', 'None'], ['dev', 'Device: DeviceId'], ['name', 'Device: DeviceName']]],
  act: ['Automated action', [['none', 'None'], ['scan', 'Run antivirus scan'], ['iso', 'Isolate device'], ['user', 'Disable user']]],
  scope: ['Scope', [['all', 'All devices'], ['lt', 'Group Laptops only']]],
};
// What the portal would accept for this query. Each entry: [label, works, what to do]
export function lint(q) {
  const bare = q.replace(/"[^"]*"/g, '""'), code = bare.replace(/\/\/.*/g, '');
  let cols = [], err = null; try { cols = run(q, DB).cols.map(c => c.n); } catch (e) { if (e.hint === undefined) throw e; err = e; }
  const has = c => cols.includes(c), tables = Object.keys(TABLES).filter(t => new RegExp(`\\b${t}\\b`).test(code));
  const slow = /\/\//.test(bare) ? 'The query has a comment line, which starts with //' : /\b(join|union|lookup|externaldata)\b/.test(code) || tables.length > 1 ? 'The query uses more than one table' : '';
  return { err, cols, slow, list: [
    ['Alert has the right time', has('Timestamp'), 'Return Timestamp'],
    ['Alert is tied to one event', has('DeviceId') && has('ReportId'), `Return ${['DeviceId', 'ReportId'].filter(c => !has(c)).join(' and ')}`],
    ['Action on a device', has('DeviceId'), 'Return DeviceId'],
    ['Action on a user', has('AccountSid') || has('AccountObjectId'), 'Return AccountSid or AccountObjectId'],
    ['Continuous frequency', !err && !slow, slow],
  ] };
}

// d: { title, q: goal, end }
export function detect(el, d) {
  let s, made, okd; const KEY = 'detect:14a';
  el.innerHTML = `<div class="fig l14a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Runs on the practice data</span></div><p class="l14a-q">${d.q}</p>
<h4>1. The query</h4><div class="kq-ed" style="--rows:9"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Query of the rule"></textarea></div><button class="kq-live" disabled></button>
<div class="l14a-l" aria-label="What this query allows"></div>
<h4>2. The settings</h4><div class="fm-f">${Object.entries(FIELDS).map(([k, [t, o]]) => `<div><div class="fm-l"><b id="l14a-${k}">${t}</b></div><div class="fm-o" role="radiogroup" aria-labelledby="l14a-${k}">${o.map(([v, x]) => `<button role="radio" data-k="${k}" data-v="${v}">${x}</button>`).join('')}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="make">Create rule</button><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>
<h4>3. The first run</h4><div class="l14a-n"></div><div class="l14a-r" tabindex="0" aria-label="What the rule did"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const $ = x => el.querySelector(x), ta = $('textarea'), pre = $('.kq-ed pre'), msg = $('.kq-msg');
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  const allowed = (L, k, v) => (k === 'freq' ? v !== 'nrt' || L.list[4][1] : k === 'asset' ? v === 'none' || L.cols.includes(v === 'dev' ? 'DeviceId' : 'DeviceName') : k === 'act' ? v === 'none' || (v === 'user' ? L.list[3][1] : L.list[2][1]) : true);
  let help = null;
  function draw() {
    help?.sync(); pre.innerHTML = paint(ta.value, help?.marks()) + '\n'; pre.scrollTop = ta.scrollTop;
    const L = lint(ta.value);
    $('.l14a-l').innerHTML = L.list.map(([t, ok, why]) => `<div class="${ok ? 'ok' : ''}"><i></i><span><b>${t}</b><small>${ok ? 'Works with this query' : L.err ? 'The query has an error' : esc(why)}</small></span></div>`).join('');
    el.querySelectorAll('[data-k]').forEach(b => { const { k, v } = b.dataset, can = allowed(L, k, v); if (!can && s[k] === v) s[k] = null; b.disabled = !can; });
    el.querySelectorAll('[data-k]').forEach(b => { const on = s[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    if (!made) { $('.l14a-n').innerHTML = [['', 'matches'], ['', 'alerts'], ['', 'devices isolated']].map(([, t]) => `<div><b>0</b><span>${t}</span></div>`).join(''); $('.l14a-r').innerHTML = '<p>A new rule runs at once and looks at the past 30 days. What it finds and does shows here.</p>'; }
    return L;
  }
  const idle = () => say('', okd ? 'Saved as done' : 'Not created yet', 'Look at the list under the query. It shows what the portal will allow.');
  const change = () => { made = false; draw(); idle(); };
  function make() {
    const L = draw(); made = false;
    if (L.err) return say('bad', L.err.message, L.err.hint);
    const open = Object.keys(FIELDS).find(k => !s[k]); if (open) return say('tip', 'One setting is missing', `Choose: ${FIELDS[open][0]}.`);
    const r = run(ta.value, DB), i = n => r.cols.findIndex(c => c.n === n), di = i('DeviceName'), id = i('DeviceId');
    const names = Object.fromEntries(DB.tables.DeviceInfo.rows.map(x => [x[DB.tables.DeviceInfo.cols.findIndex(c => c[0] === 'DeviceId')], x[DB.tables.DeviceInfo.cols.findIndex(c => c[0] === 'DeviceName')]]));
    const dev = x => String((di >= 0 && x[di]) || (id >= 0 && names[x[id]]) || 'unknown').split('.')[0].toUpperCase();
    const rows = r.rows.filter(x => s.scope === 'all' || /-LT-/.test(dev(x))), ti = i('Timestamp'), show = n => (i(n) < 0 ? null : n);
    if (ti >= 0) rows.sort((a, b) => a[ti] - b[ti]);
    if (!rows.length) return say('bad', 'No matches', 'The rule would never raise an alert. The attack of Monday should be in here.');
    // Matches with the same entities become one alert.
    const who = x => dev(x) + (i('AccountName') < 0 ? '' : x[i('AccountName')]), keys = [...new Set(rows.map(who))], cut = s.act === 'iso' ? [...new Set(rows.map(dev))] : [];
    const extra = ['AccountName', 'InitiatingProcessFileName'].filter(show), head = ['Time', 'Device', ...extra.map(e => (e === 'AccountName' ? 'Account' : 'Started by')), 'Alert', 'Action'];
    made = true;
    $('.l14a-n').innerHTML = [[rows.length, 'matches'], [Math.min(150, keys.length), 'alerts'], [cut.length, 'devices isolated']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
    $('.l14a-r').innerHTML = ctable(head, rows.slice(0, 40).map(x => [ti < 0 ? 'unknown' : new Date(x[ti]).toISOString().slice(5, 16).replace('T', ' '), `<b>${esc(dev(x))}</b>`, ...extra.map(e => esc(x[i(e)])), `Number ${keys.indexOf(who(x)) + 1}`, { iso: '<span class="l14a-cut">Isolated</span>', scan: 'Scan', user: 'User disabled', none: 'None' }[s.act]]));
    const all = new Set(rows.map(dev)), hit = all.has('AP-LT-07'), wrong = [...all].filter(x => x !== 'AP-LT-07');
    if (!hit) return say('bad', 'The real attack is missed', 'On Monday at 13:05 a hidden PowerShell ran on AP-LT-07. This query no longer finds it.');
    if (wrong.length && s.act === 'iso') return say('bad', wrong.includes('FILE-01') ? 'You cut off the file server' : `You also cut off ${wrong[0]}`, 'Nobody at Contoso Freight can open a shared file now. Look at which program started PowerShell there, and leave that program out in the query.');
    if (wrong.length) return say('bad', `${wrong.length === 1 ? wrong[0] : 'Other devices'} would raise alerts too`, 'Look at the account and at what started PowerShell there. It is a job that runs every night.');
    if (!L.list[0][1] || !L.list[1][1]) return say('bad', 'The alert does not lead to the event', `${!L.list[1][1] ? L.list[1][2] : L.list[0][2]}. Without it, an analyst cannot open the exact event in the device timeline.`);
    if (s.act !== 'iso') return say('bad', s.act === 'none' ? 'An alert, but no action' : s.act === 'scan' ? 'A scan does not cut the device off' : 'The user is locked out, the device is not', 'The goal is to cut off the computer at once. That is the action Isolate device.');
    if (s.asset === 'none') return say('bad', 'No asset is named', 'Choose the device as impacted asset. Then Defender can join this alert with others about the same device.');
    if (s.scope === 'lt') return say('tip', 'Quiet, but blind on servers', 'The goal says any computer. A server is outside the group Laptops, so an attack there is not seen. Fix the query, not the scope.');
    if (s.freq !== 'nrt') return say('tip', 'It works, but not fast', `The next attack could wait up to ${s.freq === '1' ? 'an hour' : `${s.freq} hours`}. Read what still blocks the continuous frequency, if anything.`);
    okd = true; if (!store.get().labs[KEY]) store.set(x => { x.labs[KEY] = Date.now(); });
    say('ok', 'Right. One alert, one laptop isolated', 'The rule checks each event as it arrives. The backup runs on, and every computer is watched.');
  }
  function reset() { s = { freq: null, asset: null, act: null, scope: 'all' }; ta.value = START; okd = !!store.get().labs[KEY]; made = false; draw(); idle(); }
  ta.addEventListener('input', () => { made = false; idle(); }); help = assist(ta, pre, $('.kq-live'), draw); ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; change(); }; });
  $('[data-a=make]').onclick = make;
  $('[data-a=hint]').onclick = () => { const L = lint(ta.value); say('tip', 'Hint', L.err ? L.err.hint : L.slow.includes('comment') ? 'Delete the first line. A comment alone blocks the continuous frequency.' : !L.list[1][1] ? 'In the last line, after project, add DeviceId and ReportId.' : !/BackupAgent/i.test(ta.value) ? 'Create the rule once and read the table below. The column Started by tells the two cases apart. Then add: | where InitiatingProcessFileName != "BackupAgent.exe"' : 'The query is ready. Choose the fastest frequency, the device as asset, and isolation.'); };
  $('[data-a=show]').onclick = () => { ta.value = ANSWER; s = { freq: 'nrt', asset: 'dev', act: 'iso', scope: 'all' }; made = false; draw(); say('tip', 'One way to do it', 'Read the query and the settings, then create the rule.'); };
  $('[data-a=reset]').onclick = reset;
  reset();
}
