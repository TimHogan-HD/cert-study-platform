// Lesson 5.5a: the way to a SOC 2 report on a calendar. A Type 1 is one day, a Type 2 is a stretch of months.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, months: [names], rows: [[name, what happens, first month 0.., last month, colour, one day?]], end }
export function soctime(el, d) {
  const n = d.months.length;
  el.innerHTML = `<div class="fig l55a" style="--n:${n}"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="l55a-r l55a-m" aria-hidden="true"><span></span><div>${d.months.map(m => `<i>${esc(m)}</i>`).join('')}</div></div>
${d.rows.map(([k, t, a, b, c, day]) => `<div class="l55a-r"><span><b>${esc(k)}</b>${esc(t)}</span><div><u class="${day ? 'day' : ''}" style="--c:${c};grid-column:${a + 1}/${b + 2}">${esc(day || (b - a < 3 ? '' : `${d.months[a]} to ${d.months[b]}`))}</u></div></div>`).join('')}
<div class="cap">${d.end}</div></div>`;
}
