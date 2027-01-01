// The row of labs of a practice page, the same in every course: a card per lab with its number and its name, in one line
// under the page's heading. More than ten labs are split into groups, and the tabs above the row say what each group is for.
//   labRow(el, groups, { open(id), done(id), tabs: where the group tabs go, or else above the row })
//   groups: [{ t: what the group is for, labs: [{ id, t: what the lab is for, free: true for free practice, which has no number }] }]
// It returns show(id), which marks the lab that is open, and marks(), which draws the check marks again.
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const labName = (labs, l) => (l.free ? l.t : `Lab ${labs.filter(x => !x.free).indexOf(l) + 1}: ${l.t}`);

export function labRow(el, groups, { open, done = () => false, tabs }) {
  let g = null, at = null, tap = false; // tap: the reader sees the card, so the row stays where it is
  const head = groups.length > 1 && `<div class="lr-g" role="group" aria-label="Kinds of labs">${groups.map((x, i) => `<button data-g="${i}">${esc(x.t)}</button>`).join('')}</div>`;
  el.classList.add('lr'); el.innerHTML = `${head && !tabs ? head : ''}<div class="lr-r" role="group" aria-label="Labs"></div>`; if (head && tabs) tabs.innerHTML = head;
  const row = el.querySelector('.lr-r'), kinds = [...(tabs || el).querySelectorAll('.lr-g button')];
  const marks = () => row.querySelectorAll('button').forEach(b => { const on = b.dataset.lab === at; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.classList.toggle('done', !!done(b.dataset.lab)); });
  const has = (x, id) => x.labs.some(l => l.id === id);
  function show(id, want = g && has(g, id) ? g : groups.find(x => has(x, id))) {
    at = id;
    if (want !== g) {
      g = want; row.style.setProperty('--n', g.labs.length); row.scrollLeft = 0;
      row.innerHTML = g.labs.map(l => { const n = labName(g.labs, l).split(':')[0]; return `<button data-lab="${esc(l.id)}" aria-label="${esc(labName(g.labs, l))}"><b>${l.free ? 'No task' : n}</b><span>${esc(l.t)}</span></button>`; }).join('');
      kinds.forEach((b, i) => { const on = groups[i] === g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    marks();
    const b = row.querySelector('.on'); if (b && !tap && (b.offsetLeft < row.scrollLeft || b.offsetLeft + b.offsetWidth > row.scrollLeft + row.clientWidth)) row.scrollLeft = b.offsetLeft - 12; // a narrow page shows only some of the cards
  }
  row.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.lab !== at) { tap = true; open(b.dataset.lab); tap = false; } });
  // A tab opens the first lab of its group that is not done.
  kinds.forEach((b, i) => { b.onclick = () => { const x = groups[i], l = x.labs.filter(y => !y.free); if (x !== g) { const id = (l.find(y => !done(y.id)) || l[0]).id; show(id, x); open(id); } }; });
  return { show, marks };
}

// The row of a console page: the exercises of a course's lessons (certs/<key>/exercises.js), and free practice first in every group.
// d: { free: name of free practice, key: prefix under which a task is saved, open(the exercise's data, or nothing for free practice) }
export async function exerciseRow(el, cert, d) {
  const got = new Map(), id = ([a, b]) => `${a}/${b}`, groups = (await cert.exercises()).map(g => ({ t: g.t, labs: [{ id: 'free', t: d.free, free: true }, ...g.labs.map(l => ({ id: id(l), t: l[2], from: l }))] }));
  const all = groups.flatMap(g => g.labs.map(l => ({ l, name: labName(g.labs, l) }))), load = async k => { const [o, x] = all.find(a => a.l.id === k).l.from; const t = (await cert.lessons[o]()).default.data[x]; got.set(k, t); return t; };
  let now;
  const row = labRow(el, groups, { done: k => got.get(k)?.tasks.every(t => store.get().labs[d.key + t.id]), async open(k) {
    now = k; row.show(k); if (k === 'free') return d.open();
    const t = await load(k); if (now === k) d.open({ ...t, title: all.find(a => a.l.id === k).name });
  } });
  row.show('free'); d.open(); el.addEventListener('click', () => row.marks());
  Promise.all(all.filter(a => a.l.from).map(a => load(a.l.id))).then(row.marks); // the check marks
  return { ...row, show(k) { now = k; row.show(k); } };
}
