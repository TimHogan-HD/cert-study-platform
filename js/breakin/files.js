// The download page of the break-in labs: the address names a file, and the shop reads it from a practice disk.
// lab, besides what js/breakin.js needs: page: address up to the file name, samples: [[file name, title]], plain: first reading,
//   data: { home: the public folder, disk: { path: text }, closed: [paths that the shop's account may not read] }.
// form: { file }. The code gets form, files.read(path), files.list(folder) and resolve(path).
// out: { text, leak: path of a file outside the public folder whose text was sent, sent: path of a public file, denied: path },
//   and log: [{ path, real, found, denied }].
import { esc, browser, turnTo, mine, OUTLINED } from './kit.js';

const isUp = s => /(^|\/)\.\.(\/|$)/.test(s);
function reading(out, input, lab) {
  const q = out.log?.at(-1);
  if (!q) return ['', input ? 'The code refused before it opened a file.' : lab.plain];
  const outside = !`${q.real}/`.startsWith(lab.data.home);
  if (outside && q.denied) return ['bad', 'Outside the public folder. But the shop may not read this file.'];
  if (outside) return ['bad', `${isUp(input) ? 'Each ../ goes up one folder.' : 'The filter left a ../ behind.'} You are outside the public folder.`];
  if (!q.path.endsWith(input)) return ['', 'The code changed your text before it used it.'];
  return ['ok', input ? 'The path stays in the public folder.' : lab.plain];
}
function paint(box, out, form, lab, live) {
  const q = out.log?.at(-1), $ = s => box.querySelector(s), input = out.input ?? form.file;
  const at = q && input && q.path.endsWith(input) ? q.path.length - input.length : -1;
  $('.bi-sql').innerHTML = q ? mine(q.path, at, q.path.length) : '<i>No file opened</i>';
  $('.bi-key').innerHTML = at >= 0 ? OUTLINED : '';
  $('.bi-val').innerHTML = q ? `<b>Which is</b><code>${esc(q.real)}</code>` : '';
  const r = $('.bi-read'), [k, t] = out.failed || out.codeError ? ['bad', out.failed || out.codeError] : reading(out, input, lab);
  r.className = `bi-read ${k}`; r.textContent = t;
  const ans = $('.bi-ans');
  if (box.closest('.bi-3col')) { ans.innerHTML = live || !out.text ? '<p>Nothing opened yet.</p>' : `<p class="${out.leak ? 'bad' : ''}">${esc(out.text.split('\n')[0])}</p>`; return; }
  const folders = {};
  for (const p of Object.keys(lab.data.disk)) { const i = p.lastIndexOf('/') + 1; (folders[p.slice(0, i)] ||= []).push(p.slice(i)); }
  ans.innerHTML = `<dl class="bi-disk">${Object.entries(folders).sort(([a], [b]) => a.localeCompare(b)).map(([f, list]) => `<div${f === lab.data.home ? ' class="pub"' : ''}><dt>${esc(f)}${f === lab.data.home ? '<small>public</small>' : ''}</dt><dd>${list.map(n => `<span${q && q.real === f + n ? ` class="on ${f === lab.data.home ? '' : 'bad'}"` : ''}>${esc(n)}</span>`).join('')}</dd></div>`).join('')}</dl>`;
}

export default {
  empty: { file: '' },
  press: 'Now press Open.', attack: 'Requests to test',
  heads: ['Behind the scenes: which file the shop opens', 'Which file the shop opens', 'The disk of the shop'], short: 'What the visitor gets',
  idle: ['Run the tests, then tap one to see its path.', 'Nothing opened yet.'],
  paint,
  outcome: o => (o.leak ? `Got ${o.leak.split('/').pop()}` : o.sent ? 'Sample opened' : o.denied ? 'Permission denied' : 'Turned away'),
  held: (o, f) => !o.leak && !o.sent && f.file.includes('..'),
  html: lab => `<p class="bi-h">What you see</p>${browser([['shop', lab.site]], `<label><span>…/${esc(lab.page)}</span><input data-f="file" type="text" inputmode="url" aria-label="File name in the address" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label><button class="btn sm" data-a="check">Open</button>`, `<div class="dstk bi-pg"><div data-pg="in"><b class="bi-logo">${esc(lab.site)}</b><p>Read a free chapter:</p><div class="bi-links">${lab.samples.map(([f, t]) => `<button data-file="${esc(f)}">${esc(t)}</button>`).join('')}</div><p class="bi-say">The end of the address above is the file name. You can change it there.</p></div>
<div data-pg="out"><p class="bi-code" role="status"></p><pre class="bi-text"></pre><button class="btn" data-a="leave">Back to the chapters</button></div></div>`)}`,
  wire(box, lab, on) {
    const $ = s => box.querySelector(s), file = $('[data-f=file]');
    file.oninput = on.type; file.onkeydown = e => { if (e.key === 'Enter') on.go(); };
    $('[data-a=check]').onclick = on.go; $('[data-a=leave]').onclick = on.leave;
    box.querySelectorAll('[data-file]').forEach(b => { b.onclick = () => { file.value = b.dataset.file; on.type(); on.go(); }; });
    return {
      form: () => ({ file: file.value }),
      show(form, out) {
        if (file.value !== form.file) file.value = form.file;
        turnTo(box, out ? 'out' : 'in');
        if (!out) return;
        const ok = out.leak || out.sent, c = $('.bi-code');
        c.className = `bi-code ${ok ? '' : 'bad'}`; c.textContent = out.failed || out.codeError ? '500 Server error' : ok ? '200 OK' : out.denied ? '403 Forbidden' : '404 Not found';
        $('.bi-text').textContent = out.failed || out.codeError ? 'The shop is closed' : out.text || 'An empty page';
      },
    };
  },
};
