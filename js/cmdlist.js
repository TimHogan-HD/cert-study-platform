// The list of every command of a course, one category at a time: the categories on the left and the picked one beside
// them, or a drop-down menu above it where the page is narrow. Categories and commands are always A to Z.
// Every course uses it, so the lists work the same way everywhere. js/cmdtips.js explains a command on hover or tap.
import { glideTo } from './motion.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const az = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });
// Get-Team, New-Team and Set-Team stay together: a PowerShell command is sorted by what it works on.
const thing = c => c.replace(/^[A-Z][a-z]+-(?=[A-Z])/, '');

// o: { no: name => true when this page can't run it, note: line below the commands, noun: true to sort by what a PowerShell command works on }
export function commandList(el, COMMANDS, { no = () => false, note = '', noun } = {}) {
  const groups = [...COMMANDS].sort((a, b) => az(a[0], b[0])).map(([g, list]) => [g, list.map(c => c[0]).sort((a, b) => (noun && az(thing(a), thing(b))) || az(a, b))]);
  el.classList.add('cmdl');
  el.innerHTML = `<div class="cmdl-in"><div class="cmdl-i" role="group" aria-label="Categories" style="--n:${Math.ceil(groups.length / 2)}">${groups.map(([g], i) => `<button type="button" data-i="${i}">${esc(g)}</button>`).join('')}</div>
<label class="cmdl-s"><span>Category</span><select>${groups.map(([g, a], i) => `<option value="${i}">${esc(g)} (${a.length})</option>`).join('')}</select></label>
<div class="cmdl-p">${groups.map(([g, a]) => `<section aria-label="${esc(g)}"><div class="ps-k">${a.map(c => `<code${no(c) ? ' class="no"' : ''}>${esc(c)}</code>`).join('')}</div></section>`).join('')}</div><p class="cmdl-n">${note}</p></div>`;
  const tabs = [...el.querySelectorAll('.cmdl-i button')], panes = el.querySelectorAll('.cmdl-p section'), sel = el.querySelector('select');
  const go = i => { tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); panes.forEach((p, k) => p.classList.toggle('on', k === i)); sel.value = i; };
  tabs.forEach((b, i) => { b.onclick = () => go(i); });
  sel.onchange = () => go(+sel.value);
  go(0);
}

// Brings the search box and the list under it into view, for a button near a console.
export function toSearch(v) { const i = v.querySelector('#cfindq'); glideTo(i.closest('.cfind')); i.focus({ preventScroll: true }); }
