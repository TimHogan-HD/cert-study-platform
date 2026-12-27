// Figure for lesson 2.1d: turn Defender for Cloud plans on and see which steps of an attack raise an alert.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, end, plans: [[key, name]], steps: [[time, what the attacker does, plan key, alert, severity]],
//   tasks: [{ id, t, q, want: [plan keys], miss: { key: why it is needed }, note }] }
export function planboard(el, d) {
  const on = d.tasks.map(() => new Set()), name = k => d.plans.find(p => p[0] === k)[1];
  let cur = 0, saved = {}, store = null;
  import('../../js/store.js').then(m => { store = m.store; saved = store.get().labs; draw(); });
  el.innerHTML = `<div class="fig l21d-p"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div>
<div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l21d-s">${d.plans.map(([k, t]) => `<button role="switch" data-k="${k}"><i></i><span>${esc(t)}</span></button>`).join('')}</div>
<ol class="l21d-t">${d.steps.map(s => `<li><time>${esc(s[0])}</time><b>${esc(s[1])}</b><div class="dstk"><span><em>${esc(s[4])}</em> ${esc(s[3])}</span><span>No alert</span></div></li>`).join('')}</ol>
<div class="kq-bar"><button class="btn pri" data-a="check">Check my work</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const seen = () => d.steps.filter(s => on[cur].has(s[2])).length;
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!saved['plans:' + d.tasks[i].id]); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const v = on[cur].has(b.dataset.k); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); });
    el.querySelectorAll('.l21d-t li').forEach((li, i) => { const v = on[cur].has(d.steps[i][2]); li.classList.toggle('seen', v); li.querySelectorAll('.dstk span').forEach((x, k) => { x.classList.toggle('on', v === !k); x.setAttribute('aria-hidden', v !== !k); }); });
  }
  const count = () => say('', `You see ${seen()} of ${d.steps.length} steps`, 'The attack stays the same. Only what you hear about it changes.');
  const win = (h, t) => { const id = d.tasks[cur].id; if (store) { store.set(s => { s.labs['plans:' + id] = Date.now(); }); saved = store.get().labs; } draw(); say('ok', h, t); };
  function check() {
    const t = d.tasks[cur], s = on[cur], lack = t.want.find(k => !s.has(k)), extra = [...s].find(k => !t.want.includes(k));
    if (!s.size) return say('tip', 'All plans are off', 'Turn on at least one plan, then check.');
    if (lack) return say('tip', 'You would miss something', t.miss[lack]);
    if (extra) return say('tip', 'One plan too many', `${esc(name(extra))} costs money and does not help with this task.`);
    win('Right', t.note);
  }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; draw(); count(); }; });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const s = on[cur], k = b.dataset.k; s.has(k) ? s.delete(k) : s.add(k); draw(); count(); }; });
  el.querySelector('[data-a=check]').onclick = check;
  el.querySelector('[data-a=show]').onclick = () => { on[cur] = new Set(d.tasks[cur].want); draw(); say('', 'One answer', d.tasks[cur].note); };
  el.querySelector('[data-a=reset]').onclick = () => { on[cur].clear(); draw(); count(); };
  draw(); count();
}
