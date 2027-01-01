// Performance-based question engine and the PBQ lab page.
// mountPbq(el, q, { exam }) renders one PBQ and returns { grade(), answered() }.
// grade() returns { earned, total } with partial credit per cell (labs are all or nothing).
import { getLab, mountConsole } from './terminal.js';
import { SCENARIOS } from './net/model.js';
import { store } from './store.js';
import { mountSim } from './sim.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s ?? '').toLowerCase().replace(/\s+/g, '');

export function mountPbq(el, q, opts = {}) {
  const exam = !!opts.exam;
  if (q.type === 'lab') return mountLab(el, q, opts);
  if (q.type === 'sim') return mountSim(el, q, { ...opts, onScore: pct => save(q.id, pct) });
  const ans = opts.state || {}; // key "r-c" -> value
  const pool = q.dnd ? q.rows.flatMap(r => r.cells).find(c => c.opts).opts : [];
  let shown = false;
  // A row { head: [...] } starts a new part of the grid with its own column names.
  const colsOf = r => { while (r >= 0 && !q.rows[r].head) r--; return r < 0 ? q.cols : q.rows[r].head; };
  const cellHtml = (c, r, k) => {
    const key = `${r}-${k}`;
    if (c.fixed != null) return `<span class="pbq-fx">${esc(c.fixed)}</span>`;
    if (q.dnd) return `<button type="button" class="dnd-slot" data-key="${key}" aria-label="Drop target for ${esc(q.rows[r].label)}"></button>`;
    if (c.input) return `<input class="pbq-in" data-key="${key}" placeholder="${esc(c.ph || '')}" value="${esc(ans[key] ?? '')}" autocomplete="off" spellcheck="false">`;
    return `<select class="pbq-sel" data-key="${key}"><option value="">Select…</option>${c.opts.map((o, i) => `<option value="${i}" ${String(ans[key]) === String(i) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  };
  el.innerHTML = `<div class="pbq">
    <div class="pbq-brief"><p>${q.brief}</p>${q.exhibit ? `<div class="pbq-exhibit"><div class="pbq-exl">Exhibit</div>${q.exhibit}</div>` : ''}</div>
    ${q.dnd ? `<div class="dnd-pool" aria-label="Items to place">${shuffle(pool.map((o, i) => i)).map(i => `<button type="button" class="dnd-chip" draggable="true" data-i="${i}">${esc(pool[i])}</button>`).join('')}</div><p class="pbq-note">Drag each item onto its target, or tap an item and then tap the target. Tap a placed item to remove it.</p>` : ''}
    <div class="pbq-grid" style="--n:${q.cols.length}${q.widths ? `;--w:${q.widths}` : ''}"><div class="pbq-hd">${q.cols.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    ${q.rows.map((row, r) => row.head ? `<div class="pbq-hd pbq-part${row.head.length > 2 && !row.head.slice(2).join('') ? ' one' : ''}">${row.head.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : `<div class="pbq-row${row.cells.length === 1 && q.cols.length > 2 ? ' one' : ''}" data-r="${r}"><span class="pbq-lb">${esc(row.label)}</span>${row.cells.map((c, k) => `<span class="pbq-c" data-l="${esc(colsOf(r)[k + 1] || '')}">${cellHtml(c, r, k)}</span>`).join('')}</div>`).join('')}</div>
    <div class="pbq-bar">${exam ? '' : '<button class="btn pri" data-a="check">Check answers</button>'}<button class="btn" data-a="reset">Reset All Answers</button><span class="pbq-score" aria-live="polite"></span></div>
    <div class="pbq-fb"></div></div>`;
  el.querySelectorAll('input[data-key],select[data-key]').forEach(i => i.oninput = i.onchange = () => { ans[i.dataset.key] = i.value; opts.onChange && opts.onChange(ans); if (shown) clearMarks(); });
  if (q.dnd) dnd();
  const cells = () => q.rows.flatMap((row, r) => (row.cells || []).map((c, k) => ({ c, key: `${r}-${k}`, r })).filter(x => x.c.fixed == null));
  const ok = ({ c, key }) => c.input ? c.a.some(a => norm(a) === norm(ans[key])) : String(ans[key]) === String(c.a);
  function grade() { const all = cells(); const earned = all.filter(ok).length; return { earned, total: all.length }; }
  function clearMarks() { shown = false; el.querySelectorAll('.pbq-c').forEach(x => x.classList.remove('right', 'wrong')); el.querySelector('.pbq-fb').innerHTML = ''; const s = el.querySelector('.pbq-score'); if (s) s.textContent = ''; }
  function reveal() {
    shown = true;
    const notes = [];
    for (const x of cells()) {
      const good = ok(x), span = el.querySelector(`[data-key="${x.key}"]`).closest('.pbq-c');
      span.classList.toggle('right', good); span.classList.toggle('wrong', !good);
      if (!good) notes.push(`<li><b>${esc(q.rows[x.r].label)}</b>${q.cols.length > 2 ? ` · ${esc(colsOf(x.r)[+x.key.split('-')[1] + 1])}` : ''}: ${esc(x.c.input ? x.c.a[0] : x.c.opts[x.c.a])}${x.c.why ? ` <span>${esc(x.c.why)}</span>` : ''}</li>`);
    }
    const g = grade();
    el.querySelector('.pbq-fb').innerHTML = notes.length ? `<div class="pbq-fix"><b>Correct answers for the cells you missed</b><ul>${notes.join('')}</ul></div>` : `<div class="pbq-fix ok"><b>All correct.</b></div>`;
    return g;
  }
  function dnd() {
    const chips = [...el.querySelectorAll('.dnd-chip')], slots = [...el.querySelectorAll('.dnd-slot')];
    let pick = null;
    const paint = () => {
      const used = new Set(Object.values(ans).map(String));
      chips.forEach(c => { c.hidden = !q.reuse && used.has(c.dataset.i); c.classList.toggle('on', pick === c.dataset.i); });
      slots.forEach(b => { const v = ans[b.dataset.key]; b.textContent = v != null && v !== '' ? pool[+v] : 'Drop here'; b.classList.toggle('full', v != null && v !== ''); });
    };
    const place = (key, i) => { if (!q.reuse) for (const k in ans) if (String(ans[k]) === String(i)) delete ans[k]; ans[key] = String(i); pick = null; opts.onChange && opts.onChange(ans); if (shown) clearMarks(); paint(); };
    chips.forEach(c => {
      c.onclick = () => { pick = pick === c.dataset.i ? null : c.dataset.i; paint(); };
      c.ondragstart = e => { e.dataTransfer.setData('text/plain', c.dataset.i); e.dataTransfer.effectAllowed = 'move'; };
    });
    slots.forEach(b => {
      b.onclick = () => { if (pick != null) place(b.dataset.key, pick); else if (ans[b.dataset.key] != null) { delete ans[b.dataset.key]; opts.onChange && opts.onChange(ans); if (shown) clearMarks(); paint(); } };
      b.ondragover = e => { e.preventDefault(); b.classList.add('over'); };
      b.ondragleave = () => b.classList.remove('over');
      b.ondrop = e => { e.preventDefault(); b.classList.remove('over'); const i = e.dataTransfer.getData('text/plain'); if (i !== '') place(b.dataset.key, i); };
    });
    el._dndPaint = paint; paint();
  }
  if (!exam) el.querySelector('[data-a=check]').onclick = () => {
    const g = reveal(); const pct = Math.round(g.earned / g.total * 100);
    el.querySelector('.pbq-score').innerHTML = `<b>${g.earned} of ${g.total}</b> correct (${pct}%)`;
    save(q.id, pct);
  };
  el.querySelector('[data-a=reset]').onclick = () => {
    if (Object.keys(ans).length && !confirm('Reset this question? Your answers to it will be cleared.')) return;
    for (const k in ans) delete ans[k]; el.querySelectorAll('input[data-key],select[data-key]').forEach(i => i.value = ''); if (el._dndPaint) el._dndPaint(); clearMarks(); opts.onChange && opts.onChange(ans);
  };
  return { grade, reveal, answered: () => cells().every(x => ans[x.key] != null && ans[x.key] !== '') };
}

function save(id, pct) { store.set(s => { s.pbq = s.pbq || {}; const o = s.pbq[id] || { best: 0 }; s.pbq[id] = { best: Math.max(o.best, pct), last: pct, t: Date.now() }; }); }

function mountLab(el, q, opts) {
  const scen = SCENARIOS.find(s => s.id === q.scen);
  const lb = getLab('pbq-' + q.id + (opts.exam ? '-x' : ''), !opts.keep); if (!opts.keep) scen.apply(lb.net);
  el.innerHTML = `<div class="pbq"><div class="pbq-brief"><div class="task">${esc(scen.brief)}</div><p class="pbq-note">Use the consoles below. Switch devices with the tabs. Type <code>help</code> on any device for its commands.${opts.exam ? ' Your fix is graded when you submit the exam.' : ''}</p></div><div class="pbq-con"></div>${opts.exam ? '' : `<div class="pbq-bar"><button class="btn pri" data-a="check">Check my fix</button><button class="btn" data-a="reset">Reset lab</button><span class="pbq-score" aria-live="polite"></span></div>`}<div class="pbq-fb"></div></div>`;
  mountConsole(el.querySelector('.pbq-con'), { lab: lb, start: scen.start });
  const grade = () => ({ earned: scen.check(lb.net, lb.E) ? 1 : 0, total: 1 });
  const reveal = () => { const g = grade(); el.querySelector('.pbq-fb').innerHTML = g.earned ? '<div class="pbq-fix ok"><b>Fixed.</b> The network check passes.</div>' : `<div class="pbq-fix"><b>Not fixed yet.</b><ul>${scen.hint.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>`; return g; };
  if (!opts.exam) {
    el.querySelector('[data-a=check]').onclick = () => { const g = reveal(); el.querySelector('.pbq-score').innerHTML = g.earned ? '<b>Pass</b>' : '<b>Not yet</b>'; store.set(s => { s.pbq = s.pbq || {}; const o = s.pbq[q.id] || { best: 0 }; s.pbq[q.id] = { best: Math.max(o.best, g.earned * 100), last: g.earned * 100, t: Date.now() }; }); };
    el.querySelector('[data-a=reset]').onclick = () => mountLab(el, q, opts);
  }
  return { grade, reveal, answered: () => true };
}

// ---------- PBQ lab page ----------
export async function pbqPage(el, cert) {
  const PBQS = await cert.pbqs(), txt = cert.pbqText || {}; // a course can replace the texts of this page
  function list() {
    const st = store.get().pbq || {};
    const card = (q, i) => { const s = st[q.id]; return `<button class="pbq-card${s?.best === 100 ? ' done' : ''}" data-id="${q.id}"><span class="pbq-n">${q.type === 'grid' ? 'Question' : 'Lab'} ${i + 1}</span><b>${esc(q.title)}</b><span class="pbq-k"><i style="background:light-dark(var(--t${q.obj[0]}),var(--n${q.obj[0]}))">${q.obj.replace('-', '.')}</i>${q.type === 'lab' ? 'Deep lab' : q.type === 'sim' ? 'Simulation' : q.dnd ? 'Drag and drop' : 'Exhibit and answer grid'} · about ${q.mins} min</span><span class="pbq-best">${s ? `Best ${s.best}%` : 'Not attempted'}</span></button>`; };
    const grp = (h, p, qs) => !qs.length ? '' : `<h2 class="pbq-h">${h}</h2><p class="pbq-hp">${p}</p><div class="pbq-cards">${qs.map(card).join('')}</div>`;
    el.innerHTML = `<div class="wrap" style="max-width:980px"><div class="head"><h1>PBQ lab</h1><p class="lead">${txt.lead || 'Performance-based questions (PBQs) ask you to do something, not just pick an answer. CompTIA says partial credit may be given, so answer every part. Candidates report 5 or 6 of them at the start of the exam, and they take the most time.'}</p></div>
      ${grp('Network simulations', txt.sim || 'Built like CompTIA\'s official sample: click devices on a diagram, run a few commands, and fix settings in tabbed windows. The command prompt supports only what the task needs, as on the exam.', PBQS.filter(q => q.type === 'sim'))}
      ${grp('Exhibits, matching, and ordering', txt.grid || 'Read an exhibit and fill in or place the answers. Some use drag and drop.', PBQS.filter(q => q.type === 'grid'))}
      ${grp('Deep labs', 'A full command line on every device, including Cisco IOS configuration. Harder than the exam, and good for really learning the fix.', PBQS.filter(q => q.type === 'lab'))}</div>`;
    el.querySelectorAll('[data-id]').forEach(b => b.onclick = () => open(PBQS.find(q => q.id === b.dataset.id)));
  }
  function open(q) {
    el.innerHTML = `<div class="wrap" style="max-width:${q.type === 'sim' ? 1100 : 980}px"><div class="head"><button class="btn sm" data-a="back" style="align-self:flex-start;justify-self:start;width:auto">← All PBQs</button><h1 style="margin-top:12px">${esc(q.title)}</h1><p class="lead">${/[a-z]$/.test(q.obj) ? 'Lesson' : 'Objective'} ${q.obj.replace('-', '.')} · about ${q.mins} minutes</p></div><div class="pbq-host"></div></div>`;
    el.querySelector('[data-a=back]').onclick = list;
    mountPbq(el.querySelector('.pbq-host'), q);
    scrollTo(0, 0);
  }
  list();
}
