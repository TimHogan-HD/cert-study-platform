// Lesson 1.2: the desk of the change advisory board (a case file), and the maintenance window as a time line.
export { casefile as cabdesk } from './casefile.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, ticks: [text], rows: [{ t: name, ok, parts: [[label, hours, colour or '' for free time]], point: [hours from the start, text], note }], end }
export function winbar(el, d) {
  const n = d.ticks.length - 1, at = h => `${h / n * 100}%`;
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div>${d.rows.map(r => `<div class="l12-w"><p><b>${esc(r.t)}</b><em class="${r.ok ? 'ok' : 'bad'}">${r.ok ? 'Fits' : 'Does not fit'}</em></p>
<div class="l12-b">${r.parts.map(([l, h, c]) => `<span style="width:${at(h)};${c ? `--c:${c}` : ''}"${c ? '' : ' class="free"'}>${esc(l)}</span>`).join('')}<i style="left:${at(r.point[0])}"></i></div>
<div class="l12-t">${d.ticks.map((t, i) => `<span style="left:${at(i)}">${esc(t)}</span>`).join('')}</div><p class="l12-n"><b>${esc(r.point[1])}</b> ${r.note}</p></div>`).join('')}<div class="cap">${d.end}</div></div>`;
}
