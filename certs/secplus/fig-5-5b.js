// Lesson 5.5b: one attack in three models. The reader gives each piece of evidence its place in the model.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The Diamond Model as a picture. corners: [adversary, infrastructure, capability, victim], each [name, HTML]
const shape = corners => `<div class="l55b-d"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 8L88 50L50 92L12 50ZM50 8V92M12 50H88"/></svg>${corners.map(([k, t], i) => `<div class="c${i}"><b>${esc(k)}</b><span>${t}</span></div>`).join('')}</div>`;
// d: { title, corners, end }
export function diamond(el, d) {
  el.innerHTML = `<div class="fig l55b"><div class="bar"><b>${esc(d.title)}</b></div>${shape(d.corners)}<div class="cap">${d.end}</div></div>`;
}

// d: { title, tasks: [{ id, t, q, kind: 'line' or 'diamond', places: [names in order], rows: [{ k: evidence, right: place, why: hint when wrong }], idle, note }], end }
export function mapattack(el, d) {
  const done = id => store.get().labs['5-5b:' + id], T = d.tasks;
  let cur = Math.max(0, T.findIndex(t => !done(t.id)));
  el.innerHTML = `<div class="fig l55b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Models">${T.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${T.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div data-body></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div><div class="cap">${d.end}</div></div>`;
  const body = el.querySelector('[data-body]'), msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const sel = () => [...body.querySelectorAll('select')], idle = () => say('', 'Not checked yet', T[cur].idle), clear = () => body.querySelectorAll('[data-r]').forEach(r => { r.className = ''; });
  // The model above the rows lights up where the reader has placed something.
  function light() {
    const n = {}; sel().forEach(x => { if (x.value) n[x.value] = (n[x.value] || 0) + 1; });
    body.querySelectorAll('[data-p]').forEach(x => { const c = n[x.dataset.p] || 0; x.classList.toggle('on', !!c); x.querySelector('small').textContent = c || ''; });
    body.querySelectorAll('.l55b-d>div').forEach((x, i) => { const c = n[T[cur].places[i]] || 0; x.classList.toggle('on', !!c); x.querySelector('span').textContent = c === 1 ? '1 clue' : `${c} clues`; });
  }
  function nav() { el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(T[i].id)); b.setAttribute('aria-selected', i === cur); }); }
  function go(i) {
    cur = i; const t = T[i]; nav();
    el.querySelectorAll('[data-q]').forEach((q, k) => { q.classList.toggle('on', k === i); q.setAttribute('aria-hidden', k !== i); });
    body.innerHTML = (t.kind === 'diamond' ? shape(t.places.map(p => [p, '0 clues'])) : `<ol class="l55b-s">${t.places.map((p, k) => `<li data-p="${esc(p)}"><i>${k + 1}</i><span>${esc(p)}</span><small></small></li>`).join('')}</ol>`)
      + `<div class="l55b-r">${t.rows.map((r, k) => `<div data-r="${k}"><span data-noacr>${esc(r.k)}</span><select aria-label="Place of clue ${k + 1}"><option value="">Choose</option>${t.places.map(p => `<option>${esc(p)}</option>`).join('')}</select></div>`).join('')}</div>`;
    sel().forEach(x => { x.onchange = () => { x.closest('[data-r]').className = ''; light(); idle(); }; });
    light(); idle();
  }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = T[cur], v = sel().map(x => x.value), bad = t.rows.findIndex((r, i) => v[i] && v[i] !== r.right), open = v.filter(x => !x).length;
    body.querySelectorAll('[data-r]').forEach((r, i) => { r.className = v[i] ? (v[i] === t.rows[i].right ? 'ok' : 'bad') : ''; });
    if (bad >= 0) return say('bad', `Clue ${bad + 1} is not "${v[bad]}"`, t.rows[bad].why);
    if (open) return say('tip', open === v.length ? 'Nothing to check yet' : 'Right so far', open === v.length ? 'Give the first clue a place.' : `${open} still ${open === 1 ? 'has' : 'have'} no place.`);
    if (!done(t.id)) store.set(s => { s.labs['5-5b:' + t.id] = Date.now(); });
    nav(); say('ok', 'Right', t.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { sel().forEach((x, i) => { x.value = T[cur].rows[i].right; }); clear(); light(); say('tip', 'The finished map', 'Read each clue next to its place, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
