// The list of every command of a course, one topic at a time. A reader picks an area, then one of its topics, each with
// a line that says what it is about, and the commands of that topic show beside it. Where the page is narrow, one
// drop-down menu holds all topics. Topics and commands are always A to Z.
// Every course uses it, so the lists work the same way everywhere. js/cmdtips.js explains a command on hover or tap.
import { glideTo } from './motion.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const az = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });
// Get-Team, New-Team and Set-Team stay together: a PowerShell command is sorted by what it works on.
const thing = c => c.replace(/^[A-Z][a-z]+-(?=[A-Z])/, '');

// areas: AREAS of the course's commands.js, [area, [[topic, what it is about], ...]], where each topic is a group of COMMANDS
// o: { no: name => true when this page can't run it, what: 'commands', note: what pointing at one shows, out: what an outlined one means, noun: true to sort by what a PowerShell command works on }
export function commandList(el, COMMANDS, areas, { no = () => false, what = 'commands', note, out = '', noun } = {}) {
  const lists = new Map(COMMANDS), all = COMMANDS.reduce((n, [, l]) => n + l.length, 0);
  const sorted = areas.map(([area, topics]) => [area, [...topics].sort((a, b) => az(a[0], b[0]))]), topics = sorted.flatMap(([, t]) => t);
  const names = t => lists.get(t).map(c => c[0]).sort((a, b) => (noun && az(thing(a), thing(b))) || az(a, b)), at = t => topics.indexOf(t);
  el.classList.add('cmdl');
  el.innerHTML = `<div class="cmdl-in"><div class="cmdl-h"><h3>Or browse all ${all} ${what} by topic</h3><p><span class="cmdl-w">Pick an area, then a topic. Its ${what} show on the right.</span><span class="cmdl-s">Pick a topic. Its ${what} show below it.</span></p></div>
<div class="cmdl-a" role="group" aria-label="Areas">${sorted.map(([a]) => `<button type="button">${esc(a)}</button>`).join('')}</div>
<div class="cmdl-i">${sorted.map(([a, t]) => `<div role="group" aria-label="${esc(a)}">${t.map(x => `<button type="button" data-i="${at(x)}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></button>`).join('')}</div>`).join('')}</div>
<label class="cmdl-s"><span>Topic</span><select>${sorted.map(([a, t]) => `<optgroup label="${esc(a)}">${t.map(x => `<option value="${at(x)}">${esc(x[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>
<div class="cmdl-p">${topics.map(t => { const c = names(t[0]); return `<section aria-label="${esc(t[0])}"><h4>${esc(t[0])}</h4><p class="cmdl-s">${esc(t[1])}</p><div class="ps-k">${c.map(x => `<code${no(x) ? ' class="no"' : ''}>${esc(x)}</code>`).join('')}</div><p>${note}${c.some(no) ? ` ${out}` : ''}</p></section>`; }).join('')}</div></div>`;
  const q = s => [...el.querySelectorAll(s)], tabs = q('.cmdl-a button'), groups = q('.cmdl-i>div'), picks = q('.cmdl-i button'), panes = q('.cmdl-p section'), sel = el.querySelector('select');
  const on = (list, i) => list.forEach((x, k) => { x.classList.toggle('on', k === i); if (x.matches('button')) x.setAttribute('aria-pressed', k === i); });
  const go = i => { const a = sorted.findIndex(([, t]) => t.includes(topics[i])); on(tabs, a); on(groups, a); on(picks, i); on(panes, i); sel.value = i; };
  tabs.forEach((b, i) => { b.onclick = () => go(at(sorted[i][1][0])); });
  picks.forEach((b, i) => { b.onclick = () => go(i); });
  sel.onchange = () => go(+sel.value);
  go(0);
}

// Brings the search box and the list under it into view, for a button near a console.
export function toSearch(v) { const i = v.querySelector('#cfindq'); glideTo(i.closest('.cfind')); i.focus({ preventScroll: true }); }
