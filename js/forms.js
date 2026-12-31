// Figures that any course can use and that need no practice data: step lists, a settings screen to fill in, and picking
// the rows that belong. Loaded only by pages that use them (see WIDGETS).
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fig = (cls, title, extra = '') => `<div class="fig ${cls}"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- a chain of steps, read top to bottom ---------- */
// d: { title, rows: [[label, heading, text, colour]], end }
export function steps(el, d) {
  el.innerHTML = `${fig('sq', d.title)}<ol>${d.rows.map(([k, h, t, c]) => `<li style="--c:${c || 'var(--ac)'}"><span>${esc(k)}</span><div><b>${esc(h)}</b><p>${t}</p></div></li>`).join('')}</ol>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
}

/* ---------- a settings screen to fill in ---------- */
// One or more goals, one set of fields. Check says which settings are right and why the others are not.
// d: { title, fields: [{ k, t: label, o: [[value, text]], multi, help, when: { otherField: value or [values] } }],
//      tasks: [{ id, t: short name, q: goal, start: { k: value }, want: { k: value, or [values that all count as right]; for a multi field the exact set },
//      why: { k: text when wrong }, note: text when right }], end }
export function form(el, d) {
  const done = id => store.get().labs['form:' + id], same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s = {};
  el.innerHTML = `${fig('fm', d.title)}<div class="kq-task">${d.tasks.length > 1 ? `<div class="kq-nav" role="tablist" aria-label="Goals">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>` : ''}
<div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="fm-f">${d.fields.map(f => `<div data-f="${f.k}"><div class="fm-l"><b id="fm-${f.k}">${esc(f.t)}</b>${f.help ? `<small>${f.help}</small>` : ''}</div><div class="fm-o" role="${f.multi ? 'group' : 'radiogroup'}" aria-labelledby="fm-${f.k}">${f.o.map(([v, t]) => `<button role="${f.multi ? 'checkbox' : 'radio'}" data-k="${f.k}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const live = f => !f.when || Object.entries(f.when).every(([k, v]) => [].concat(v).some(x => [].concat(s[k] ?? []).includes(x)));
  const right = f => { const w = d.tasks[cur].want[f.k]; return w === undefined || (f.multi ? same(s[f.k] || [], [].concat(w)) : [].concat(w).includes(s[f.k])); };
  function draw(marks) {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    for (const f of d.fields) {
      const box = el.querySelector(`[data-f="${f.k}"]`), on = live(f); box.classList.toggle('off', !on);
      box.classList.toggle('ok', !!marks && on && d.tasks[cur].want[f.k] !== undefined && right(f)); box.classList.toggle('bad', !!marks && on && !right(f));
      box.querySelectorAll('button').forEach(b => { const x = [].concat(s[f.k] ?? []).includes(b.dataset.v); b.classList.toggle('on', x); b.setAttribute('aria-checked', x); b.disabled = !on; });
    }
  }
  const idle = () => say('', 'Not checked yet', 'Choose the settings, then check them.');
  function go(i) { cur = i; s = structuredClone(d.tasks[i].start || {}); draw(); idle(); }
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { k, v } = b.dataset, f = d.fields.find(x => x.k === k); if (f.multi) { const a = s[k] || []; s[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; } else s[k] = v; draw(); idle(); }; });
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], bad = d.fields.filter(f => live(f) && !right(f));
    if (!bad.length) { if (!done(t.id)) store.set(x => { x.labs['form:' + t.id] = Date.now(); }); draw(true); return say('ok', 'Right', t.note || ''); }
    draw(true); say('bad', `${many(bad.length, 'setting')} to change`, `<b>${esc(bad[0].t)}:</b> ${t.why?.[bad[0].k] || (nilv(s[bad[0].k]) ? 'Nothing is chosen yet.' : 'This does not do what the goal asks.')}`);
  };
  el.querySelector('[data-a=show]').onclick = () => { const t = d.tasks[cur]; s = structuredClone(t.start || {}); for (const f of d.fields) if (t.want[f.k] !== undefined) s[f.k] = f.multi ? [].concat(t.want[f.k]) : [].concat(t.want[f.k])[0]; draw(); say('tip', 'One way to do it', 'Read the settings, then check them.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
const nilv = v => v === undefined || v === '' || (Array.isArray(v) && !v.length);

/* ---------- pick the rows that belong ---------- */
// d: { id, title, q: what to look for, cols: [names], rows: [{ c: [cells, HTML], hit: true or false, why }], ok: text when all are right, end }
export function triage(el, d) {
  const pick = new Set();
  el.innerHTML = `${fig('tg', d.title, `<span class="hintx">Tap the rows that belong</span>`)}<p class="tg-q">${d.q}</p><div class="tg-r">${d.rows.map((r, i) => `<div class="tg-i"><button data-r="${i}" aria-pressed="false" style="--n:${d.cols.length}"><i></i>${r.c.map((c, k) => `<span><small>${esc(d.cols[k])}</small><em>${c}</em></span>`).join('')}</button><p>${r.why}</p></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), items = [...el.querySelectorAll('.tg-i')], total = d.rows.filter(r => r.hit).length;
  const say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const reset = () => { pick.clear(); items.forEach(x => { x.className = 'tg-i'; x.firstElementChild.setAttribute('aria-pressed', false); }); say('', 'Not checked yet', `${many(total, 'row')} belong${total === 1 ? 's' : ''}.`); };
  items.forEach((x, i) => { x.firstElementChild.onclick = () => { pick.has(i) ? pick.delete(i) : pick.add(i); x.className = `tg-i${pick.has(i) ? ' on' : ''}`; x.firstElementChild.setAttribute('aria-pressed', pick.has(i)); }; });
  el.querySelector('[data-a=reset]').onclick = reset;
  el.querySelector('[data-a=check]').onclick = () => {
    const found = d.rows.filter((r, i) => r.hit && pick.has(i)).length, extra = d.rows.filter((r, i) => !r.hit && pick.has(i)).length;
    items.forEach((x, i) => { x.className = `tg-i${pick.has(i) ? ' on' : ''}${pick.has(i) ? (d.rows[i].hit ? ' ok' : ' bad') : ''}`; });
    if (found === total && !extra) { items.forEach((x, i) => x.classList.add(d.rows[i].hit ? 'ok' : 'no')); store.set(s => { s.labs['triage:' + d.id] ||= Date.now(); }); return say('ok', 'All of them, and nothing else', d.ok || ''); }
    say('bad', `${found} of ${total} found${extra ? `, ${extra} that ${extra === 1 ? 'does' : 'do'} not belong` : ''}`, extra ? 'Read the reason under the red rows.' : 'There is more to find.');
  };
  reset();
}
