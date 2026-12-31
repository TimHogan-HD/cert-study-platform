// The Commands page: a search by goal, and all commands of the course by what they are for. The texts are in commands.js
// and jobs.js. There is no console here, so nothing can be run.
import { makeSearch, findBox } from '../../js/cmdsearch.js';
import { blocks } from '../../js/cmdlab.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function commandsPage(v, cert) {
  const { COMMANDS, PLACES, moduleOf } = await cert.commands(), { JOBS, WORDS, RULES } = await cert.jobs();
  v.innerHTML = `<div class="wrap" style="max-width:980px"><div class="head"><h1>Commands and tools</h1><p class="lead">Say what you want to do, and get the command. Questions can show a command and its output, so learn what each one is for.</p></div>
<div id="cfind"></div><div id="clist"><p class="ps-kl">Point at a command, or tap it, to see what it does and where it runs.</p><div class="ps-ks">${COMMANDS.map(([name, a]) => `<section><h2 style="font-size:16px;margin:0 0 10px">${esc(name)}</h2><div class="ps-k">${a.map(([c]) => `<code>${esc(c)}</code>`).join('')}</div></section>`).join('')}</div></div></div>`;
  findBox(v.querySelector('#cfind'), v.querySelector('#clist'), {
    search: makeSearch({ COMMANDS, JOBS, WORDS, RULES }),
    hint: 'Key words, a goal, or a command',
    eg: ['failed sign-ins', 'was this file changed', 'copy a disk as evidence', 'when does a certificate expire', 'open ports'],
    intro: 'Names and addresses belong to the made-up company of this course. Scan only networks where you have permission.',
    job: 'job', none: '"hash", "certificate" or "log"',
    code: q => `<div class="cl-j">${blocks(q).map(b => `<div class="cl-r"><span class="cl-p">${PLACES[b.at]}</span><div class="cl-c">${b.lines.map(l => `<code>${esc(l)}</code>`).join('')}</div></div>`).join('')}</div>`,
    where: moduleOf, can: () => false, copy: false,
  });
}
