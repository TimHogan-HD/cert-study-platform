// Case files of lesson 2.2: read the evidence, then name the actor, the motive, and the position.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, actors: [names], cases: [{ id, t, q, log: text, facts: [HTML], actor, motive, side: 'Inside' or 'Outside', motives: [names],
//      near: { any wrong answer: why not }, hint: { actor, motive, side }, note }], end }
export function casefile(el, d) {
  const done = id => store.get().labs['actor:' + id];
  const F = [['actor', 'Who is behind it?', () => d.actors], ['motive', 'What do they want?', c => c.motives], ['side', 'Where do they start?', () => ['Inside', 'Outside']]];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), s = {};
  el.innerHTML = `<div class="fig l22"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l22-e">${d.cases.map((c, i) => `<div data-f="${i}"><pre>${esc(c.log)}</pre><ul>${c.facts.map(f => `<li>${f}</li>`).join('')}</ul></div>`).join('')}</div>
${F.map(([k, t]) => `<div class="l22-r" data-r="${k}"><b id="l22-${k}">${t}</b><div role="radiogroup" aria-labelledby="l22-${k}"></div></div>`).join('')}
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Read the evidence, then choose one answer in each row.');
  function draw(marks) {
    const c = d.cases[cur];
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    F.forEach(([k, , opts]) => {
      const box = el.querySelector(`[data-r="${k}"]>div`);
      box.innerHTML = opts(c).map(o => `<button class="chip${s[k] === o ? ` on${marks ? (o === c[k] ? ' ok' : ' bad') : ''}` : ''}" role="radio" aria-checked="${s[k] === o}">${esc(o)}</button>`).join('');
      box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { s[k] = opts(c)[i]; draw(); idle(); el.querySelectorAll(`[data-r="${k}"] button`)[i].focus({ preventScroll: true }); }; });
    });
  }
  function go(i) { cur = i; s = {}; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], used = F.filter(([k]) => s[k]), bad = used.find(([k]) => s[k] !== c[k]), open = F.find(([k]) => !s[k]);
    draw(true);
    if (bad) return say('bad', `${s[bad[0]]}? Look again`, c.near?.[s[bad[0]]] || c.hint[bad[0]]);
    if (open) return say('tip', used.length ? 'Right so far' : 'Nothing to check yet', used.length ? `Next: ${open[1].toLowerCase()}` : c.hint.actor);
    if (!done(c.id)) store.set(x => { x.labs['actor:' + c.id] = Date.now(); });
    draw(true); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = d.cases[cur]; s = { actor: c.actor, motive: c.motive, side: c.side }; draw(); say('tip', 'The most likely answer', 'Find the line of evidence for each choice, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

// Where the actors stand. d: { title, cols: [names], rows: [[side, text, [[names in column 1], ...]]], end }
export function actormap(el, d) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="l22-m"><i></i>${d.cols.map(c => `<b>${c}</b>`).join('')}${d.rows.map(([h, t, cells]) => `<div class="l22-h"><b>${esc(h)}</b><span>${t}</span></div>${cells.map((x, i) => `<div class="l22-c" data-l="${esc(d.cols[i])}">${x.map(([n, c]) => `<span style="--c:${c}">${esc(n)}</span>`).join('') || '<em>Rare</em>'}</div>`).join('')}`).join('')}</div><div class="cap">${d.end}</div></div>`;
}
