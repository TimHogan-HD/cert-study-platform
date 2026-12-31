// Lesson 1.3b: the certificate desk (a case file), and the chain of trust.
export { casefile as certdesk } from './casefile.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, links: [{ c: colour, t: role, n: name on the certificate, rows: [[label, value]] }], end }. Each one signs the next.
export function chain(el, d) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><ol class="l13b-c">${d.links.map((x, i) => `${i ? '<li class="l13b-a" aria-hidden="true"><span>signs</span></li>' : ''}<li style="--c:${x.c}"><b data-noacr>${esc(x.t)}</b><code>${esc(x.n).replace(/\./g, '.<wbr>')}</code><dl>${x.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></li>`).join('')}</ol><div class="cap">${d.end}</div></div>`;
}
