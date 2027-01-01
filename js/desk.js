// The incident desk (#desk): one incident, worked from the queue to closing it. The reader takes it, finds with queries what the
// alerts miss, and stops, cleans and recovers. A course brings the incident as `incident` in certs/index.js, and the format is at
// the top of certs/sc200/incident.js. Tasks are judged by what is true now, never by the way there.
//
// The screen has the five steps in a row, the task on the left, and four views on the right: the queue, the attack in order, the
// query console, and the actions with what the attacker can still do. Nothing changes its size when a step, a task or a view does.
import { store } from './store.js';
import { kql } from './kql/console.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'desk-work', VIEWS = ['Incidents', 'Attack story', 'Query console', 'Actions'];

export async function deskPage(v, cert) {
  const M = await cert.incident(), { incident, settle, OWNERS, STATUS, CLASSES } = M;
  const old = store.get().labs[KEY], fresh = () => ({ seed: Math.floor(Math.random() * 1e9), step: 0, at: [0, 0, 0, 0, 0], s: null });
  let w = old?.seed ? structuredClone(old) : fresh(), later;
  const keep = () => { clearTimeout(later); store.set(x => { x.labs[KEY] = { ...structuredClone(w), t: Date.now() }; }); };

  function draw() {
    const I = incident(w.seed), s = w.s ||= I.start(), box = { view: 0, group: I.groups[0], pick: {}, inc: I.queue[0].id };
    for (const g of I.groups) box.pick[g] = I.entities.find(e => e.g === g).id;
    const tasks = () => I.steps[w.step].tasks, now = () => tasks()[w.at[w.step]], el = id => I.entities.find(e => e.id === id);
    const all = I.steps.flatMap(x => x.tasks), ALERTS = I.queue.find(q => q.id === 'main');
    v.innerHTML = `<div class="wrap one" data-phone="scroll"><div class="one-h"><h1>Incident desk</h1><p>Work one attack from the first alert to closing it</p><button class="btn sm" data-a="new">New incident</button></div>
<div class="lr ds-st"><div class="lr-r" role="group" aria-label="Steps of this incident" style="--n:${I.steps.length}">${I.steps.map((x, i) => `<button data-lab="${i}"><b>Step ${i + 1}</b><span>${esc(x.t)}</span></button>`).join('')}</div></div>
<div class="ds fig one-b"><div class="ds-l">
<div class="kq-task">${I.steps.map((x, k) => `<div class="kq-nav" data-nav="${k}" role="tablist" aria-label="Tasks of step ${k + 1}">${x.tasks.map((t, i) => `<button role="tab" data-n="${i}" aria-label="Task ${i + 1}: ${esc(t.t)}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>`).join('')}
<div class="dstk kq-q">${all.map(t => `<div data-q="${t.id}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="ds-f"></div><div class="kq-bar"><button class="btn" data-a="next">Next task</button><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="show">Show answer</button></div><div class="kq-msg" role="status"></div></div>
<div class="ds-r"><div class="ds-t"><div class="seg" role="tablist" aria-label="Views">${VIEWS.map((t, i) => `<button role="tab" data-tab="${i}">${t}</button>`).join('')}</div><span>Practice data. Now: Dec 15, 09:00 UTC</span></div>
<div class="ds-v"><div class="ds-i"></div>
<div class="ds-s" data-list><ol></ol></div>
<div class="ds-q kq-frame"></div>
<div class="ds-a"><div class="ds-e"><div class="ds-g" role="group" aria-label="Kinds of evidence">${I.groups.map(g => `<button data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>${I.groups.map(g => `<div class="ds-el" data-of="${esc(g)}">${I.entities.filter(e => e.g === g).map(e => `<button data-m="${e.id}"><b>${esc(e.name)}</b><span></span></button>`).join('')}</div>`).join('')}<div class="ds-c"></div></div>
<div class="ds-risk"><h2>The attacker can still</h2><ul>${I.risks.map(r => `<li><b></b><span>${esc(r.h)}</span></li>`).join('')}</ul></div></div></div></div></div></div>`;
    const $ = q => v.querySelector(q), $$ = q => [...v.querySelectorAll(q)];
    const on = (q, is) => $$(q).forEach(b => { const x = is(b); b.classList.toggle('on', x); b.setAttribute(b.getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-pressed', x); });
    const say = (kind, head, text = '') => { const m = $('.ds-l>.kq-msg'); m.className = `kq-msg ${kind}`; m.innerHTML = `<b>${esc(head)}</b>${text ? `<span>${text}</span>` : ''}`; m.scrollTop = 0; };

    /* ---------- the task ---------- */
    const view = n => { box.view = n; $$('.ds-v>*').forEach((x, i) => x.classList.toggle('on', i === n)); on('.ds-t [data-tab]', b => +b.dataset.tab === n); };
    const words = ([op, a, b]) => (op === 'act' ? `${esc(el(a).g)} &gt; <b>${esc(el(a).name)}</b>: ${esc(b)}` : `Select incident ${I.queue.find(q => q.id === a).no}, then ${Object.entries(b).map(([k, x]) => `${{ owner: 'Assigned to', status: 'Status', cls: 'Classification' }[k]}: <b>${esc(x)}</b>`).join(', ')}. Save.`);
    function marks() {
      $$('.ds-st button').forEach((b, i) => { b.classList.toggle('done', I.steps[i].tasks.every(t => s.done[t.id])); });
      $$('.kq-nav').forEach((n, k) => [...n.children].forEach((b, i) => b.classList.toggle('done', !!s.done[I.steps[k].tasks[i].id])));
      const t = now(), got = s.found[t.id] || [];
      $('.ds-f').innerHTML = t.find ? t.find.map((f, i) => `<span${got[i] !== undefined ? ' class="ok"' : ''}>${esc(got[i] !== undefined ? t.find[got[i]].at(t.find.length > 1 ? -1 : 0) : t.find.length > 1 ? `Address ${i + 1}` : 'Your answer: tap it in the result')}</span>`).join('') : `<span${s.done[t.id] ? ' class="ok">Done' : '>Not done yet'}</span>`;
      $('[data-a=next]').classList.toggle('pri', !!s.done[t.id]); $('[data-a=next]').disabled = w.step === I.steps.length - 1 && w.at[w.step] === tasks().length - 1;
      $('.ds-s ol').innerHTML = I.story.map(x => (x.need && !s.done[x.need] ? `<li class="gap"><time>${x.t}</time><span>Not found yet. Step 2, task ${I.steps[1].tasks.findIndex(t => t.id === x.need) + 1}</span><em></em></li>` : `<li${x.need ? ' class="you"' : ''}><time>${x.t}</time><span>${esc(x.h)}</span><em>${x.need ? 'You found this' : `${esc(x.src)}, ${esc(x.sev)}`}</em></li>`)).join('');
    }
    function task() {
      const t = now(); on('.ds-st button', b => +b.dataset.lab === w.step); $$('.kq-nav').forEach((n, k) => n.classList.toggle('now', k === w.step));
      on('.kq-nav.now button', b => +b.dataset.n === w.at[w.step]); $$('[data-q]').forEach(x => { const is = x.dataset.q === t.id; x.classList.toggle('on', is); x.setAttribute('aria-hidden', !is); });
      marks(); view(t.tab); if (t.find) con.set(s.text[t.id] || '');
      if (s.done[t.id]) say('ok', 'Done', esc(t.note)); else say('', t.find ? 'Write a query and run it' : `Work in: ${VIEWS[t.tab]}`, t.find ? 'Then tap the value that answers the question.' : t.tab ? 'Each action counts at once. A wrong one is explained, and changes nothing.' : 'Select an incident, change its fields, and save.');
    }
    // After every change: which tasks are right now, and the message for the one on show.
    function check(msg) {
      const was = { ...s.done }; settle(I, s); marks(); keep();
      if (s.done[now().id] && !was[now().id]) return say('ok', all.every(t => s.done[t.id]) ? 'Right. The incident is closed.' : 'Right', `${msg ? `${esc(msg)} ` : ''}${esc(now().note)}`);
      if (msg) say('tip', s.done[now().id] ? 'Done' : 'Saved. The task is not finished yet.', esc(msg));
    }
    const go = (step, at = w.at[step]) => { w.step = step; w.at[step] = at; task(); keep(); };
    $$('.ds-st button').forEach((b, i) => { b.onclick = () => go(i); });
    $$('.kq-nav button').forEach(b => { b.onclick = () => go(w.step, +b.dataset.n); });
    $$('.ds-t [data-tab]').forEach(b => { b.onclick = () => view(+b.dataset.tab); });
    $('[data-a=next]').onclick = () => (w.at[w.step] < tasks().length - 1 ? go(w.step, w.at[w.step] + 1) : go(w.step + 1, 0));
    $('[data-a=hint]').onclick = () => say('tip', 'Hint', esc(now().hint));
    $('[data-a=show]').onclick = () => {
      const t = now(); view(t.tab);
      if (t.find) { con.set(t.a, true); s.text[t.id] = t.a; return say('tip', 'One way to find it', `The query is in the console. Tap ${t.find.map(f => `<b>${esc(f[0])}</b>`).join(', ')}.`); }
      say('tip', 'One way to do it', `<ol>${t.how.map(x => `<li>${words(x)}</li>`).join('')}</ol>`);
    };
    $('[data-a=new]').onclick = () => { if (Object.keys(s.done).length && !confirm('Start a new incident with other people and devices? Your work on this one is lost.')) return; w = fresh(); draw(); keep(); $('[data-a=new]').focus({ preventScroll: true }); };

    /* ---------- the query console ---------- */
    const con = kql($('.ds-q'), { frame: 8, db: I.db, start: '', tap(text, cell) {
      const t = now(); if (!t.find) return say('', 'This task needs no value', `Work in: ${VIEWS[t.tab]}.`);
      if (!text.trim()) return;
      const is = text.trim().toLowerCase(), i = t.find.findIndex(f => f.some(x => x.toLowerCase() === is)), got = s.found[t.id] ||= [];
      if (i < 0) return s.done[t.id] ? 0 : say('bad', `${text.trim().slice(0, 60)} is not the answer`, 'Look at the columns beside it, and compare the rows.');
      cell.classList.add('hit'); if (!got.includes(i)) got.push(i);
      check(); if (!s.done[t.id]) say('tip', `Right, ${got.length} of ${t.find.length}`, 'Tap the next one.');
    } });
    $('.ds-q textarea').addEventListener('input', e => { if (now().find) { s.text[now().id] = e.target.value; clearTimeout(later); later = setTimeout(keep, 600); } });

    /* ---------- the queue ---------- */
    const opt = (list, x) => list.map(o => `<option${o === x ? ' selected' : ''}>${esc(o)}</option>`).join('');
    function queue() {
      const q = I.queue.find(x => x.id === box.inc), st = s.inc[q.id];
      $('.ds-i').innerHTML = `<div class="ds-ql" role="group" aria-label="Incidents">${I.queue.map(x => `<button data-m="${x.id}"><i class="sev ${x.sev}">${x.sev}</i><b>${x.no}: ${esc(x.title)}</b><span>${x.alerts} alert${x.alerts > 1 ? 's' : ''}</span><span>${x.last}</span><em>${s.inc[x.id].status}</em></button>`).join('')}</div>
<div class="ds-m"><div class="dstk">${I.queue.map(x => `<div${x === q ? ' class="on"' : ' aria-hidden="true"'}><h2>Incident ${x.no}</h2><ul>${x.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`).join('')}</div><div><label>Assigned to<select data-k="owner">${opt(OWNERS, st.owner)}</select></label><label>Status<select data-k="status">${opt(STATUS, st.status)}</select></label><div class="ds-m2"><label>Classification<select data-k="cls">${opt(CLASSES, st.cls)}</select></label><button class="btn pri" data-a="save">Save</button></div></div></div>`;
      on('.ds-ql button', b => b.dataset.m === q.id);
      $$('.ds-ql button').forEach(b => { b.onclick = () => { box.inc = b.dataset.m; queue(); $(`.ds-ql [data-m=${box.inc}]`).focus({ preventScroll: true }); }; });
      $('.ds-i [data-a=save]').onclick = () => {
        const x = Object.fromEntries($$('.ds-i [data-k]').map(f => [f.dataset.k, f.value])), wrong = q.check(x, s, st);
        if (/^Not saved/.test(wrong)) return say('bad', 'Not saved', esc(wrong.replace(/^Not saved\. /, '')));
        Object.assign(st, x); queue(); check(wrong.replace(/^Saved, but/, 'But') || `Incident ${q.no}: ${x.owner}, ${x.status}.`);
      };
    }

    /* ---------- the actions ---------- */
    function actions() {
      const e = el(box.pick[box.group]);
      on('.ds-g button', b => b.dataset.g === box.group); $$('.ds-el').forEach(x => x.classList.toggle('on', x.dataset.of === box.group)); on('.ds-el button', b => b.dataset.m === box.pick[box.group]);
      $$('.ds-el button').forEach(b => { b.querySelector('span').textContent = el(b.dataset.m).now(s); });
      $('.ds-c').innerHTML = `<p>${esc(e.about)}.</p><div>${e.acts.map((a, i) => `<button class="btn" data-act="${i}"${a.off?.(s) ? ' disabled' : ''}>${esc(a.l)}</button>`).join('')}</div>`;
      $$('.ds-c [data-act]').forEach(b => { b.onclick = () => {
        const r = e.acts[b.dataset.act].do(s);
        if (r.no) return say('bad', e.acts[b.dataset.act].l, esc(r.no));
        actions(); check(r); ($(`.ds-c [data-act="${b.dataset.act}"]:enabled`) || $('.ds-el .on')).focus({ preventScroll: true });
      }; });
      $$('.ds-risk li').forEach((li, i) => { const x = I.risks[i].open(s); li.className = x ? 'yes' : 'no'; li.firstChild.textContent = x ? 'Yes' : 'No'; });
    }
    $$('.ds-g button').forEach(b => { b.onclick = () => { box.group = b.dataset.g; actions(); }; });
    $$('.ds-el button').forEach(b => { b.onclick = () => { box.pick[box.group] = b.dataset.m; actions(); }; });
    queue(); actions(); task();
  }
  draw();
}
