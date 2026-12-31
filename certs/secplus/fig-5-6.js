// Lesson 5.6: the results of a phishing test, and the exercise that turns them into training.
import { tasks, choices, judge } from './fig-tasks.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => Math.round(a / b * 100);

// Two bars for each team. d: { title, names: [label of bar 1, label of bar 2], colors, rows: [[team, delivered, first, second]], end }
export function phishbars(el, d) {
  el.innerHTML = `<div class="fig l56"><div class="bar"><b>${esc(d.title)}</b></div><div class="l56-k">${d.names.map((n, i) => `<span style="--c:${d.colors[i]}">${esc(n)}</span>`).join('')}</div>
<div class="l56-b">${d.rows.map(([t, all, ...v]) => `<div><span><b>${esc(t)}</b>${all} emails arrived</span><div>${v.map((x, i) => `<p style="--c:${d.colors[i]}"><i><u style="width:${pct(x, all)}%"></u></i><b>${x} of ${all}</b></p>`).join('')}</div></div>`).join('')}</div><div class="cap">${d.end}</div></div>`;
}

// d: { title, tasks: [{ id, t, q, nums: [[key, label, help, right, { wrong number: why }, why otherwise]], rows: [[key, label, help, [[value, text]]]],
//      want: { key: value }, why: { key: text or { value: text } }, note }], end }
export function phishplan(el, d) {
  const read = v => { const x = String(v ?? '').replace(/[%\s]/g, ''); return /^\d+(\.\d+)?$/.test(x) ? +x : null; };
  tasks(el, {
    cls: 'l56', title: d.title, key: '5-6', end: d.end, idle: 'Read the numbers above, make your choices, then check them.',
    tasks: d.tasks.map((t, i) => ({ ...t, panel: `${t.nums ? `<div class="l56-n">${t.nums.map(([k, l, h]) => `<div data-f="${k}"><label for="l56-${i}-${k}"><b>${l}</b><small>${h}</small></label><input id="l56-${i}-${k}" data-n="${k}" placeholder="%" autocomplete="off"></div>`).join('')}</div>` : ''}${choices(t.rows)}` })),
    fresh: () => ({}),
    show: i => ({ ...d.tasks[i].want, ...Object.fromEntries((d.tasks[i].nums || []).map(n => [n[0], `${n[3]}%`])) }),
    paint: (p, s) => p.querySelectorAll('[data-n]').forEach(x => { if (x.value !== (s[x.dataset.n] ?? '')) x.value = s[x.dataset.n] ?? ''; x.oninput = () => { s[x.dataset.n] = x.value; x.closest('[data-f]').classList.remove('ok', 'bad'); }; }),
    check(s, i) {
      const t = d.tasks[i], marks = {};
      for (const [k, l, , right, why, other] of t.nums || []) {
        if (!String(s[k] ?? '').trim()) return { marks, tip: true, h: 'A number is missing', t: `Next: <b>${l}</b>.` };
        const v = read(s[k]); marks[k] = v !== null && Math.abs(v - right) < .6;
        if (!marks[k]) return { marks, h: `Look at "${l}" again`, t: v === null ? 'Enter a percentage, such as 12.' : why[Math.round(v)] || other };
      }
      const r = judge(s, t.want, t.why, t.note, Object.fromEntries(t.rows.map(x => [x[0], x[1]])));
      return { ...r, h: r.tip && t.nums ? 'Right so far' : r.h, marks: { ...marks, ...r.marks } };
    },
  });
}
