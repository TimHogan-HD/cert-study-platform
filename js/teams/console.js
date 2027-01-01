// The PowerShell console and code blocks of the Teams course. Loaded only by pages that use them (see WIDGETS).
import { run, format, PsError, COMMANDS } from './ps.js';
import { CMDS } from './cmds.js';
import './cmds-governance.js';
import './cmds-external.js';
import './cmds-voice.js';
import './cmds-security.js';
import './cmds-monitor.js';
import './cmds-meetings.js';
import './cmds-messages.js';
import { makeTenant } from '../../certs/ms700/tenant.js';
import { COMMANDS as TEXTS } from '../../certs/ms700/commands.js';
import { store } from '../store.js';
import { makeSearch, findBox } from '../cmdsearch.js';
import { commandList, toSearch } from '../cmdlist.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ALL = ['teams', 'graph', 'exchange', 'purview', 'sharepoint'];

/* ---------- colours, as in an editor ---------- */
const TOKEN = /(#(?!EXT#).*$)|("(?:[^"`]|`.|"")*"|'(?:[^']|'')*')|(\$\w+)|(^|[\s(|={;])([A-Z][a-z]+-[A-Za-z]\w*)|(\s-[A-Za-z]\w*)|(\b\d+(?:\.\d+)?\b)/gm;
export function paint(src) {
  let out = '', at = 0;
  for (const m of src.matchAll(TOKEN)) {
    const lead = m[4] || '', cls = m[1] ? 'n' : m[2] ? 's' : m[3] ? 't' : m[5] ? 'o' : m[6] ? 'f' : 'd';
    out += esc(src.slice(at, m.index) + lead) + `<i class="${cls}">${esc(m[0].slice(lead.length))}</i>`; at = m.index + m[0].length;
  }
  return out + esc(src.slice(at));
}
const code = q => `<pre class="kc ps-c">${q.split('\n').map(l => `<span style="--i:${l.search(/\S|$/) + 2}">${paint(l) || ' '}</span>`).join('')}</pre>`;
const text = blocks => blocks.map(b => format(b)).join('\n\n').split('\n').map(l => (l[0] === '\u0001' ? `<b>${esc(l.slice(1))}</b>` : esc(l).replace(/\u0002(.*?)\u0002/g, '<b>$1</b>'))).join('\n');

const HELP = new Map(TEXTS.flatMap(g => g[1]).map(([n, t]) => [n.toLowerCase(), t]));

/* ---------- running a script on a fresh practice company ---------- */
export function makeContext(setup, off) {
  const ctx = { t: makeTenant(), help: HELP, connected: new Set(off ? [] : ALL), files: { 'people.txt': ['ana.lima@contoso.com', 'ben.okafor@contoso.com', 'kira.patel@contoso.com'], 'staff.csv': [{ UserPrincipalName: 'ben.okafor@contoso.com' }, { UserPrincipalName: 'carla.reyes@contoso.com' }, { UserPrincipalName: 'dan.whitlock@contoso.com' }] } };
  if (setup) { run(setup, CMDS, ctx); ctx.vars = {}; }
  return ctx;
}
const state = c => { const sort = o => (Array.isArray(o) ? (o.every(x => typeof x === 'string') ? [...o].sort() : o.map(sort).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o); return JSON.stringify(sort({ ...c.t, batches: 0, files: c.saved?.length || 0, on: [...c.connected] })); };
const bag = (rows, k) => JSON.stringify(rows.map(r => JSON.stringify(k ? r[Object.keys(r).find(x => x.toLowerCase() === k.toLowerCase())] : r?.__id ?? r)).sort());
// A task that changes something is right when the company ends up the same. One that only looks is right when it shows the
// same things, with at least the properties that the answer shows. Extra properties are fine.
export function solved(task, ctx, last) {
  const want = makeContext(task.setup, task.off), before = state(want), r = run(task.a, CMDS, want).last;
  if (state(want) !== before) return state(ctx) === state(want);
  if (last.length !== r.length || !r.length || bag(last) !== bag(r)) return false;
  return (task.need || []).every(k => bag(last, k) === bag(r, k));
}

// d: the script, or { q, title, out: true to show what the practice company answers, setup }
export function pscode(el, d) {
  const q = d.q || d, res = d.out ? text(run(q, CMDS, makeContext(d.setup)).out) : '';
  el.innerHTML = d.title || res ? `<div class="kc-w">${d.title ? `<h4>${esc(d.title)}</h4>` : ''}${code(q)}${res ? `<pre class="ps-o">${res}</pre>` : ''}</div>` : code(q);
}

const COMPANY = () => {
  const t = makeTenant(), li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`, who = g => [...g.owners, ...g.members].map(u => t.users.find(x => x.upn === u).name.split(' ')[0]).join(', ');
  const of = k => t.groups.filter(g => g.kind === k).map(g => `<b>${g.name}</b> ${who(g) || `holds the group ${g.nested}`}`);
  return `<div class="ps-t"><div><h4>People</h4>${li(t.users.map(u => `<code>${esc(u.mail || u.upn)}</code> ${u.type === 'Guest' ? 'guest' : esc(u.title)}`))}</div><div><h4>Teams</h4>${li(of('team'))}<h4>Group without a team</h4>${li(of('m365'))}<h4>Security groups</h4>${li(of('security'))}</div></div>`;
};

// d: { title, tasks: [{ id, t: short name, q: goal (HTML), s: starting script, a: answer, need: [properties to show], hint, note, setup: script run first, off: true when not signed in }], start,
//   frame: rows of the editor on the practice page, as in js/kql/console.js }
export function pwsh(el, d) {
  const tasks = d.tasks || [], lines = Math.max(4, ...tasks.flatMap(t => [t.s, t.a]).concat(d.start || '').map(q => (q || '').split('\n').length + 1)), done = id => store.get().labs['ps:' + id];
  let cur = Math.max(0, tasks.findIndex(t => !done(t.id))), ctx;
  el.innerHTML = `<div class="fig kq ps"><div class="bar"><b>${esc(d.title || 'PowerShell console')}</b><span class="hintx">A made-up company. Nothing can break</span></div>
${tasks.length ? `<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>
<div class="dstk kq-q">${tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>` : d.frame ? '<div class="kq-task"><div class="kq-q kq-free"><p>Write any command and run it. For a task, pick an exercise above.</p></div></div>' : ''}
<div class="kq-ed" style="--rows:${d.frame || Math.min(lines, 14)}"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="PowerShell commands"></textarea></div>
<div class="kq-bar"><button class="btn pri" data-a="run">Run</button>${tasks.length ? '<button class="btn" data-a="hint">Hint</button><button class="btn" data-a="answer">Show answer</button>' : d.frame ? '<button class="btn" disabled>Hint</button><button class="btn" disabled>Show answer</button>' : ''}<button class="btn" data-a="reset">Start over</button><span class="kq-key">Ctrl and Enter also runs it</span></div>
<div class="kq-msg" role="status"></div><pre class="ps-o" tabindex="0" aria-label="Output"></pre>
<details class="kq-sch"><summary>Who and what is in the practice company</summary>${COMPANY()}</details></div>`;
  const $ = s => el.querySelector(s), ta = $('textarea'), pre = $('.kq-ed pre'), msg = $('.kq-msg'), out = $('.ps-o');
  const draw = () => { pre.innerHTML = paint(ta.value) + '\n'; pre.scrollTop = ta.scrollTop; }, set = q => { ta.value = q; draw(); };
  const say = (kind, head, t = '') => { msg.className = `kq-msg ${kind}`; msg.innerHTML = `<b>${esc(head)}</b>${t ? `<span>${t}</span>` : ''}`; };
  const fresh = () => { ctx = makeContext(tasks[cur]?.setup, tasks[cur]?.off); out.innerHTML = '<span>Output shows here.</span>'; say('', 'Ready', 'Write the command, then run it. Changes stay until you start over.'); };
  function nav() { el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(tasks[i].id)); b.setAttribute('aria-selected', i === cur); }); el.querySelectorAll('[data-q]').forEach((q, i) => q.classList.toggle('on', i === cur)); }
  function go(i) { cur = i; nav(); set(tasks[i].s || ''); fresh(); }
  function exec() {
    const t = tasks[cur]; let r;
    try { r = run(ta.value, CMDS, ctx); } catch (e) {
      if (!(e instanceof PsError)) throw e;
      out.innerHTML = `<span class="e">${esc(e.message)}</span>`;
      return say('bad', 'PowerShell stopped', `${ta.value.trim().includes('\n') && e.line ? `Line ${e.line}. ` : ''}${esc(e.hint) || 'Read the red line.'}`);
    }
    out.innerHTML = text(r.out) || '<span>No output. Commands that change something often say nothing.</span>'; out.scrollTop = out.scrollLeft = 0;
    if (t && solved(t, ctx, r.last)) { if (!done(t.id)) store.set(s => { s.labs['ps:' + t.id] = Date.now(); }); nav(); say('ok', 'Right', t.note || ''); } else say('', 'It ran', t ? 'This does not reach the goal yet. If you changed the wrong thing, start over.' : '');
  }
  ta.addEventListener('input', draw);
  ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } });
  $('[data-a=run]').onclick = exec;
  $('[data-a=reset]').onclick = () => { if (tasks.length) go(cur); else { set(d.start || ''); fresh(); } };
  if (!tasks.length) { set(d.start || ''); return fresh(); }
  $('[data-a=hint]').onclick = () => say('tip', 'Hint', tasks[cur].hint);
  $('[data-a=answer]').onclick = () => { set(tasks[cur].a); fresh(); say('tip', 'One way to do it', 'Read it, then run it.'); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  go(cur);
}

// The practice page: every task from the finished lessons, or a free console. The catalog points here.
export async function pwshPage(v, cert) {
  const { COMMANDS: LIST, AREAS } = await cert.commands(), { JOBS, WORDS, RULES } = await cert.jobs(), runs = new Set([...Object.values(CMDS).map(c => c.name), ...COMMANDS].map(x => x.toLowerCase()));
  v.innerHTML = `<div class="wrap"><div class="head lab"><h1>PowerShell console</h1><p class="lead">Practice the commands of a Teams administrator on Contoso, a made-up company. Nothing leaves your browser, and nothing can break.</p></div>
<div class="kq-pick"><label for="psset">Exercises</label><select id="psset"><option value="free">Write your own commands</option></select><button class="btn" data-a="find">Find a command</button></div><div id="psbox" class="kq-frame"></div>
<h2>Find a command</h2><div id="psfind"></div><div id="pslist"></div><div class="callout note"><b>Practice output</b> The real modules know more commands and settings, and their output can look different.</div></div>`;
  const box = v.querySelector('#psbox'), sel = v.querySelector('#psset'), sets = [];
  const pick = () => pwsh(box, { ...(sel.value === 'free' ? { start: 'Get-Team | Sort-Object DisplayName' } : sets[sel.value][2]), frame: 6 });
  sel.onchange = pick; pick();
  // A script gets the Try it button when it runs from start to end on a fresh practice company.
  const ok = new Map(), can = q => { if (!ok.has(q)) { try { run(q, CMDS, makeContext()); ok.set(q, true); } catch { ok.set(q, false); } } return ok.get(q); };
  commandList(v.querySelector('#pslist'), LIST, AREAS, { no: c => !runs.has(c.toLowerCase()), noun: true, note: 'Point at a command, or tap it, to see what it does.', out: 'Outlined ones are in the lessons, but this console can\'t run them.' });
  v.querySelector('[data-a=find]').onclick = () => toSearch(v);
  findBox(v.querySelector('#psfind'), v.querySelector('#pslist'), {
    search: makeSearch({ COMMANDS: LIST, JOBS, WORDS, RULES }), code, can,
    hint: 'Key words, a goal, or a command',
    eg: ['stop people from recording', 'who owns a team', 'give someone a phone number', 'block a company', 'someone left the company'],
    intro: 'Names such as Marketing or ana.lima@contoso.com belong to the practice company. Put your own in their place.',
    pick(q) { sel.value = 'free'; pwsh(box, { frame: 6, start: q }); box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); box.querySelector('textarea').focus({ preventScroll: true }); },
  });
  // The console is usable at once; the exercises of every lesson join the list when they have loaded.
  const all = await Promise.all(Object.entries(cert.lessons).map(async ([id, load]) => [id, (await load()).default]));
  sets.push(...all.flatMap(([id, L]) => Object.entries(L.data).filter(([k, x]) => x?.tasks?.[0]?.a && L.sections.some(s => s.html.includes(`data-w="pwsh" data-d="${k}"`))).map(([, x]) => [id, L, x])));
  for (const d of cert.domains) { const o = sets.map((x, i) => (x[0][0] === String(d.n) ? `<option value="${i}">${esc(`${x[0].replace('-', '.')} ${x[2].title}`)}</option>` : '')).join(''); if (o) sel.insertAdjacentHTML('beforeend', `<optgroup label="${esc(`${d.n}.0 ${d.name}`)}">${o}</optgroup>`); }
}
