// The part of the Terminal lab page below the consoles: the search for commands, and the list of all of them by what
// they are for. Loaded only by a course with `commands` and `jobs` whose lines name the console they run in.
import { makeSearch, findBox } from './cmdsearch.js';
import { commandList, toSearch } from './cmdlist.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 'w> ipconfig\nl> ip addr' as blocks of lines for one console.
export function blocks(script) {
  const out = [];
  for (const line of script.split('\n')) {
    const at = line[0], cmd = line.slice(3), last = out[out.length - 1];
    if (last?.at === at) last.lines.push(cmd); else out.push({ at, lines: [cmd] });
  }
  return out;
}

// run(at, lines) types the lines into the right console.
export async function commandHelp(el, cert, run) {
  const { COMMANDS, AREAS, PLACES, NOT_HERE, IN_NETLAB, moduleOf, match } = await cert.commands(), { JOBS, WORDS, RULES } = await cert.jobs();
  el.innerHTML = `<h2>Find a command</h2><div id="labfind"></div><div id="lablist"></div>`;
  commandList(el.querySelector('#lablist'), COMMANDS, AREAS, { no: c => NOT_HERE.has(c), note: 'Point at a command, or tap it, to see what it does and where it runs.', out: 'Outlined ones are in the lessons, but these consoles don\'t have them.' });
  const find = el.querySelector('#labfind');
  findBox(find, el.querySelector('#lablist'), {
    search: makeSearch({ COMMANDS, JOBS, WORDS, RULES }),
    hint: 'Key words, a goal, or a command',
    eg: ['what is my IP address', 'is a port open', 'which switch port is a PC on', 'flush DNS', 'move a PC to another VLAN'],
    intro: 'Names and addresses belong to the practice network. Put your own in their place.',
    job: 'job', none: '"gateway", "VLAN" or "DNS"',
    code: q => `<div class="cl-j">${blocks(q).map(b => `<div class="cl-r"><span class="cl-p">${PLACES[b.at]}</span><div class="cl-c">${b.lines.map(l => `<code>${esc(l)}</code>`).join('')}</div>${b.lines.some(l => NOT_HERE.has(match(l))) ? (b.lines.some(l => IN_NETLAB.has(match(l))) ? '<small>Runs in the <a href="#netlab">network lab</a></small>' : '<small>Not in this lab</small>') : `<button type="button" class="btn sm" data-run="${esc(b.at + b.lines.join('\n'))}" aria-label="Run in ${PLACES[b.at]}">Run</button>`}</div>`).join('')}</div>`,
    where: moduleOf, can: () => false, copy: false,
  });
  const jump = document.querySelector('.scen-t [data-a=find]'); if (jump) jump.onclick = () => toSearch(el);
  find.addEventListener('click', e => { const b = e.target.closest('[data-run]'); if (b) run(b.dataset.run[0], b.dataset.run.slice(1).split('\n')); });
}
