// The response desk of lessons 2.1b and 2.1d: take steps in any order and see what the attacker can still do.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PILL = { bad: ['Yes', 'bad'], warn: ['Maybe', 'warn'], ok: ['No', 'ok'], up: ['Yes', 'ok'], down: ['No', 'bad'], part: ['Partly', 'warn'] };

// d: { title, end, cases: [{ id, t: short name, q: the situation, facts: [[label, HTML]], who: heading over the rows,
//   acts: [{ k, t: button, say: text or s => text }],
//   rows: [{ t: question, f: s => [state, text] }],       state is a key of PILL
//   need: { act: why it is still missing, or s => text or '' }, ban: { act: why it was wrong },
//   order: s => text or '' (done, but in a bad order), solve: [acts], note: text when right }] }
// s.has(act), s.before(a, b): a was done, and earlier than b.
export function respond(el, d) {
  const did = d.cases.map(() => []), val = (x, s) => (typeof x === 'function' ? x(s) : x);
  let cur = 0, saved = {}, store = null;
  import('../../js/store.js').then(m => { store = m.store; saved = store.get().labs; nav(); });
  const view = i => { const a = did[i]; return { has: k => a.includes(k), before: (x, y) => a.includes(x) && (!a.includes(y) || a.indexOf(x) < a.indexOf(y)), last: a.at(-1), n: a.length }; };
  el.innerHTML = `<div class="fig rsp"><div class="bar"><b>${esc(d.title)}</b></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Situations">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div></div>
<div class="dstk">${d.cases.map((c, i) => `<div class="rsp-c" data-c="${i}"><p class="rsp-q">${c.q}</p><dl>${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
<div class="rsp-2"><div><h4>Your steps, in order</h4><div class="rsp-a">${c.acts.map(a => `<button data-k="${a.k}"><i></i><span>${esc(a.t)}</span></button>`).join('')}</div></div>
<div><h4>${esc(c.who || 'What the attacker can do now')}</h4><ul class="rsp-r">${c.rows.map(r => `<li><b>${esc(r.t)}</b><em></em><span></span></li>`).join('')}</ul></div></div></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check my work</button><button class="btn" data-a="undo">Undo last step</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  function nav() { el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!saved['respond:' + d.cases[i].id]); b.setAttribute('aria-selected', i === cur); }); }
  function draw() {
    nav();
    d.cases.forEach((c, i) => {
      const box = el.querySelector(`[data-c="${i}"]`), s = view(i); box.classList.toggle('on', i === cur); box.setAttribute('aria-hidden', i !== cur);
      box.querySelectorAll('[data-k]').forEach(b => { const n = did[i].indexOf(b.dataset.k); b.classList.toggle('on', n >= 0); b.setAttribute('aria-pressed', n >= 0); b.querySelector('i').textContent = n >= 0 ? n + 1 : ''; });
      box.querySelectorAll('.rsp-r li').forEach((li, k) => { const [st, text] = c.rows[k].f(s), [w, cls] = PILL[st]; li.className = cls; li.querySelector('em').textContent = w; li.querySelector('span').innerHTML = text; });
    });
  }
  const idle = () => say('', 'Nothing done yet', 'Take one step at a time, and watch the list change.');
  function act(k) {
    const c = d.cases[cur], a = did[cur];
    if (a.includes(k)) { say('', 'Already done', 'To change the order, undo your last step or start over.'); return; }
    a.push(k); draw();
    const x = c.acts.find(y => y.k === k); say('', `Step ${a.length}: ${x.t}`, val(x.say, view(cur)));
  }
  function check() {
    const c = d.cases[cur], s = view(cur), name = k => c.acts.find(y => y.k === k).t;
    if (!s.n) return say('tip', 'Nothing done yet', 'Take your first step, then check.');
    for (const k of Object.keys(c.ban || {})) if (s.has(k)) return say('bad', `Not here: ${name(k)}`, c.ban[k]);
    const miss = Object.entries(c.need).map(([k, w]) => [k, s.has(k) ? '' : val(w, s)]).filter(x => x[1]);
    if (miss.length) return say('bad', miss.length === 1 ? 'One thing is missing' : `${miss.length} things are missing`, miss[0][1]);
    const o = c.order?.(s); if (o) return say('tip', 'Done, but in a risky order', o);
    if (store && !saved['respond:' + c.id]) store.set(x => { x.labs['respond:' + c.id] = Date.now(); });
    saved = store ? store.get().labs : saved; nav(); say('ok', 'Right', c.note);
  }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; draw(); did[i].length ? say('', 'Where you left it', 'Go on, or check your work.') : idle(); }; });
  el.querySelectorAll('.rsp-c').forEach(box => box.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => act(b.dataset.k); }));
  el.querySelector('[data-a=check]').onclick = check;
  el.querySelector('[data-a=undo]').onclick = () => { did[cur].pop(); draw(); did[cur].length ? say('', 'Undone', 'The list shows the state before that step.') : idle(); };
  el.querySelector('[data-a=show]').onclick = () => { did[cur] = [...d.cases[cur].solve]; draw(); say('tip', 'One good order', 'The numbers show the steps. Check it to read why.'); };
  el.querySelector('[data-a=reset]').onclick = () => { did[cur] = []; draw(); idle(); };
  draw(); idle();
}
