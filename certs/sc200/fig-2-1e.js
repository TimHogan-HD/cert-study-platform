// Figure for lesson 2.1e: two settings and a role decide where a Purview alert shows up.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, end, sets: [{ k, t, help, o: [[value, text]] }], places: [heading], signals: [{ t, sub, at: s => [[seen, text] per place] }],
//   tasks: [{ id, t, q, start: {}, want: {}, why: { k: text }, note }] }
export function signals(el, d) {
  const st = d.tasks.map(t => ({ ...t.start }));
  let cur = 0, saved = {}, store = null;
  import('../../js/store.js').then(m => { store = m.store; saved = store.get().labs; draw(); });
  el.innerHTML = `<div class="fig l21e-s"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>
<div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l21e-f">${d.sets.map(f => `<div role="group" aria-label="${esc(f.t)}"><b>${esc(f.t)}</b><small>${esc(f.help)}</small><p>${f.o.map(([v, t]) => `<button data-k="${f.k}" data-v="${v}">${esc(t)}</button>`).join('')}</p></div>`).join('')}</div>
<div class="l21e-g">${d.signals.map((g, i) => `<div data-g="${i}"><h4>${esc(g.t)}</h4><p>${esc(g.sub)}</p><ul>${d.places.map(p => `<li><b>${esc(p)}</b><em></em><span></span></li>`).join('')}</ul></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check my work</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!saved['signals:' + d.tasks[i].id]); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const v = st[cur][b.dataset.k] === b.dataset.v; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); });
    el.querySelectorAll('[data-g]').forEach(g => { const at = d.signals[g.dataset.g].at(st[cur]); g.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('yes', at[i][0]); li.querySelector('em').textContent = at[i][0] ? 'You see it' : 'Not here'; li.querySelector('span').textContent = at[i][1]; }); });
  }
  const idle = () => say('', 'Change a setting', 'The two lists show what this person sees.');
  function check() {
    const t = d.tasks[cur], bad = d.sets.find(f => st[cur][f.k] !== t.want[f.k]);
    if (bad) return say('tip', bad.t, t.why[bad.k]);
    if (store) { store.set(s => { s.labs['signals:' + t.id] = Date.now(); }); saved = store.get().labs; }
    draw(); say('ok', 'Right', t.note);
  }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; draw(); idle(); }; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { st[cur][b.dataset.k] = b.dataset.v; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = check;
  el.querySelector('[data-a=show]').onclick = () => { st[cur] = { ...d.tasks[cur].want }; draw(); say('', 'One answer', d.tasks[cur].note); };
  el.querySelector('[data-a=reset]').onclick = () => { st[cur] = { ...d.tasks[cur].start }; draw(); idle(); };
  draw(); idle();
}
