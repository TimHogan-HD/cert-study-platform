// Study plan: pick an exam date and weekly hours; get a week-by-week schedule.
// Order: learn every objective (domain order, with review and drills between domains),
// then practice (PBQs, short exams, weak objectives), then two full exams with review.
// Weak spots come from lesson quiz scores and the latest practice exam.
import { store } from './store.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;
const fmtD = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const hm = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function tasks(cert, mins, st) {
  const T = [], add = (id, kind, title, m, href, why) => T.push({ id, kind, title, m, href, why });
  const weak = new Set();
  for (const o of cert.objectives) { const q = st.quiz[o.id]; if (q && q.best < 70) weak.add(o.id); }
  const lastEx = (st.exams || []).slice(-1)[0];
  if (lastEx && lastEx.obj) for (const [k, v] of Object.entries(lastEx.obj)) if (v < 60) weak.add(k);
  for (const d of cert.domains) {
    for (const o of cert.objectives.filter(o => o.d === d.n)) {
      if (st.done[o.id]) continue;
      add(`L-${o.id}`, 'learn', `${o.id.replace('-', '.')} ${o.title}`, (mins[o.id] || 25) + 15, `#obj-${o.id}`, 'Lesson, then its quiz and flashcards');
    }
    if (d.n === 1) { add('S-1', 'drill', 'Subnetting: work through every question type', 45, '#subnet', 'Method and practice for each type'); add('P-1', 'drill', 'Port trainer until 90% on the common ports', 20, '#ports'); }
    add(`R-d${d.n}`, 'review', `Domain ${d.n} review: flashcards and quiz retakes`, 25, '#cards', `${d.weight}% of the exam`);
  }
  add('PB-1', 'pbq', 'PBQ lab: two network simulations', 30, '#pbq', 'Router ACL and host settings');
  add('EX-s1', 'exam', 'Quick 20 practice exam', 25, '#exam');
  add('PB-2', 'pbq', 'PBQ lab: firewall rules and switch ports', 30, '#pbq');
  add('PB-3', 'pbq', 'PBQ lab: drag-and-drop and exhibit items', 30, '#pbq');
  for (const id of [...weak].sort()) { const o = cert.objectives.find(x => x.id === id); if (o) add(`W-${id}`, 'weak', `Weak spot: ${id.replace('-', '.')} ${o.title}`, 30, `#obj-${id}`, 'Below target on its quiz or your last practice exam'); }
  add('EX-s2', 'exam', 'Quick 20 practice exam', 25, '#exam');
  add('A-1', 'review', 'Acronym list in quiz mode', 30, '#acronyms');
  add('EX-f1', 'exam', 'Full practice exam (90 minutes, timed)', 100, '#exam', 'Treat it like the real thing');
  add('EX-r1', 'review', 'Review every miss from the full exam, then study the "Study next" list', 60, '#exam');
  add('EX-f2', 'exam', 'Second full practice exam', 100, '#exam', 'Aim for 800 or higher before exam day');
  add('EX-r2', 'review', 'Final review: weak objectives and flashcards', 45, '#cards');
  return { T, weak };
}

function schedule(T, start, end, hours) {
  const days = Math.max(1, Math.round((end - start) / DAY)), W = Math.max(1, Math.ceil(days / 7));
  const total = T.reduce((a, t) => a + t.m, 0), cap = hours * 60;
  const per = Math.min(cap, Math.ceil(total / W)); // spread evenly when there is slack
  const weeks = Array.from({ length: W }, (_, i) => ({ i, from: new Date(+start + i * 7 * DAY), to: new Date(Math.min(+end - DAY, +start + (i * 7 + 6) * DAY)), items: [], m: 0 }));
  let w = 0;
  for (const t of T) {
    while (w < W - 1 && weeks[w].m > 0 && weeks[w].m + t.m > per * 1.15) w++;
    weeks[w].items.push(t); weeks[w].m += t.m;
  }
  return { weeks, total, days, W, need: Math.ceil(total / W / 60), over: total > W * cap };
}

export async function planPage(el, cert) {
  const ids = Object.keys(cert.lessons);
  const mods = await Promise.all(ids.map(id => cert.lessons[id]().then(m => m.default).catch(() => null)));
  const mins = {}; mods.forEach((m, i) => { if (m) mins[ids[i]] = m.minutes || 25; });
  function draw() {
    const st = store.get(), P = st.plan || {};
    const start = today();
    const end = P.date ? new Date(P.date + 'T00:00:00') : null;
    const hours = P.hours || 6;
    const form = `<div class="pl-form"><label><span>Exam date</span><input type="date" data-k="date" value="${esc(P.date || '')}" min="${iso(new Date(+start + DAY))}"></label><label><span>Study time per week</span><select data-k="hours">${[2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map(h => `<option value="${h}" ${h === hours ? 'selected' : ''}>${h} hours</option>`).join('')}</select></label>${P.date ? '<button class="btn sm" data-a="clear">Clear plan</button>' : ''}</div>`;
    let body = '';
    if (!end || end <= start) {
      body = `<div class="pl-empty"><p>Pick your exam date and how much time you can study each week. The plan covers every objective in exam order, adds reviews between domains, and finishes with PBQ practice and two timed full exams. It moves your weak objectives into the schedule as you take quizzes and practice exams.</p><p class="pl-mut">No date yet? Most people book the exam about 6 to 10 weeks out.</p></div>`;
    } else {
      const { T, weak } = tasks(cert, mins, st);
      const done = id => !!(P.done || {})[id] || (id.startsWith('L-') && st.done[id.slice(2)]);
      // Schedule only what is left, from today. Tasks checked off in the last 7 days stay visible in week 1.
      const S = schedule(T.filter(t => !done(t.id)), start, end, hours);
      const recent = T.filter(t => (P.done || {})[t.id] > Date.now() - 7 * DAY);
      S.weeks[0].items.unshift(...recent);
      const nDone = T.filter(t => done(t.id)).length;
      const learned = cert.objectives.filter(o => st.done[o.id]).length;
      body = `<div class="pl-sum">
        <div><b>${S.days}</b><span>days to the exam</span></div>
        <div><b>${hm(S.total)}</b><span>of study left</span></div>
        <div><b>${learned}/${cert.objectives.length}</b><span>objectives finished</span></div>
        <div><b>${nDone}/${T.length}</b><span>plan tasks done</span></div></div>
        ${S.over ? `<div class="callout trap"><b>This won't fit.</b>At ${hours} hours a week you'd need about ${S.need} hours a week to finish by ${fmtD(end)}. Raise the weekly hours or move the date. The weeks below are packed past your limit.</div>` : ''}
        ${weak.size ? `<p class="pl-mut">Weak spots added from your scores: ${[...weak].sort().map(w => `<a href="#obj-${w}">${w.replace('-', '.')}</a>`).join(', ')}.</p>` : ''}
        <div class="pl-weeks">${S.weeks.map(w => { const left = w.items.filter(t => !done(t.id)).reduce((a, t) => a + t.m, 0); return `<section class="pl-week${w.i === 0 ? ' now' : ''}"><header><b>${w.i === 0 ? 'This week' : `Week ${w.i + 1}`}</b><span>${fmtD(w.from)} – ${fmtD(w.to)}</span><span class="pl-m">${w.items.length ? (left ? `${hm(left)} left` : 'Done') : 'Buffer'}</span></header>
          ${w.items.length ? `<ul>${w.items.map(t => `<li class="${done(t.id) ? 'done' : ''}"><label class="pl-ck"><input type="checkbox" data-t="${t.id}" ${done(t.id) ? 'checked' : ''} ${t.id.startsWith('L-') && st.done[t.id.slice(2)] ? 'disabled title="Finished in the lesson"' : ''}><span class="sr">Mark done</span></label><span class="pl-k ${t.kind}">${{ learn: 'Learn', drill: 'Drill', review: 'Review', pbq: 'PBQ', exam: 'Exam', weak: 'Weak spot' }[t.kind]}</span><a href="${t.href}">${esc(t.title)}</a><span class="pl-t">${hm(t.m)}</span>${t.why ? `<small>${esc(t.why)}</small>` : ''}</li>`).join('')}</ul>` : '<p class="pl-mut">Nothing scheduled. Use it to catch up or rest.</p>'}</section>`; }).join('')}
          <section class="pl-week exam"><header><b>Exam day</b><span>${end.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span></header><p class="pl-mut">PBQs usually come first and take the longest. Flag any that stall you, answer the multiple choice, then come back.</p></section></div>`;
    }
    el.innerHTML = `<div class="wrap" style="max-width:980px"><div class="head"><h1>Study plan</h1><p class="lead">A week-by-week schedule from today to exam day, built from the official objectives and adjusted to your scores.</p></div>${form}${body}</div>`;
    el.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { store.set(s => { s.plan = s.plan || { done: {} }; s.plan[i.dataset.k] = i.dataset.k === 'hours' ? +i.value : i.value; s.plan.t = Date.now(); }); draw(); });
    el.querySelectorAll('[data-t]').forEach(c => c.onchange = () => { store.set(s => { s.plan = s.plan || { done: {} }; s.plan.done = s.plan.done || {}; if (c.checked) s.plan.done[c.dataset.t] = Date.now(); else delete s.plan.done[c.dataset.t]; s.plan.t = Date.now(); }); draw(); });
    const cl = el.querySelector('[data-a=clear]'); if (cl) cl.onclick = () => { if (confirm('Clear your exam date and checked tasks?')) { store.set(s => { s.plan = null; }); draw(); } };
  }
  draw();
}
