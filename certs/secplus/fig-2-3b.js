// The attack surface map of lesson 2.3b: a clue comes in, the reader finds the place on the map and closes it.
import { store } from '../../js/store.js';
import { tone } from '../../js/components.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, zones: [[name, text, [place ids], columns]], places: { id: { t: name, s: small text, v: vector, c: colour, why: why a clue does not fit it } },
//      clues: [{ id, t, q, log, fact, at: place id, near: { place id: why not }, fix: [[text, right?, why]], note }], end }
export function surface(el, d) {
  const done = id => store.get().labs['map:' + id];
  let cur = Math.max(0, d.clues.findIndex(c => !done(c.id))), at = '', fix = -1;
  el.innerHTML = `<div class="fig l23b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Clues">${d.clues.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.clues.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l23b-e">${d.clues.map((c, i) => `<div data-f="${i}"><pre>${esc(c.log)}</pre><p>${c.fact}</p></div>`).join('')}</div>
<b class="l23b-t">1. Where does the attacker get in? Tap the place.</b>
<div class="l23b-m" data-noacr>${d.zones.map(([n, t, ps, k]) => `<div class="l23b-z" style="--k:${k || 1}"><p><b>${esc(n)}</b> ${esc(t)}</p><div>${ps.map(p => `<button data-p="${p}" aria-pressed="false" style="--c:${d.places[p].c}"><b>${esc(d.places[p].t)}</b><small>${esc(d.places[p].s)}</small><i>${esc(d.places[p].v)}</i></button>`).join('')}</div></div>`).join('')}</div>
<b class="l23b-t" id="l23b-x">2. What closes this way?</b><div class="l23b-x" role="radiogroup" aria-labelledby="l23b-x"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status" data-noacr></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), box = el.querySelector('.l23b-x'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Tap a place on the map, then choose what closes it.');
  function draw(marks) {
    const c = d.clues[cur];
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.clues[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const v = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', v); x.setAttribute('aria-hidden', !v); });
    el.querySelectorAll('[data-p]').forEach(b => {
      const p = b.dataset.p, v = p === at, solved = d.clues.some(k => k.at === p && done(k.id));
      b.className = `${solved ? 'found' : ''}${v ? ` on${marks ? (p === c.at ? ' ok' : ' bad') : ''}` : ''}`; b.setAttribute('aria-pressed', v);
    });
    box.innerHTML = c.fix.map(([t, ok], i) => `<button class="chip${i === fix ? ` on${marks ? (ok ? ' ok' : ' bad') : ''}` : ''}" role="radio" aria-checked="${i === fix}">${esc(t)}</button>`).join('');
    box.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { fix = i; draw(); idle(); box.children[i].focus({ preventScroll: true }); }; });
  }
  function go(i) { cur = i; at = ''; fix = -1; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { at = b.dataset.p; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.clues[cur];
    draw(true);
    if (!at) return say('tip', 'No place chosen yet', 'Read the clue: which device or door does it name?');
    if (at !== c.at) return say('bad', `${d.places[at].t}? Look again`, c.near?.[at] || d.places[at].why);
    if (fix < 0) return say('tip', 'That is the place', `Vector: <b>${d.places[at].v}</b>. Now choose what closes it.`);
    if (!c.fix[fix][1]) return say('bad', 'Right place, but this does not close it', c.fix[fix][2]);
    if (!done(c.id)) store.set(s => { s.labs['map:' + c.id] = Date.now(); });
    draw(true); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = d.clues[cur]; at = c.at; fix = c.fix.findIndex(f => f[1]); draw(); say('tip', 'Place and control', 'Look at the clue once more: what leads to this place? Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  el.querySelectorAll('[data-p]').forEach(b => { b.style.setProperty('--t', tone(d.places[b.dataset.p].c, 40)); });
  go(cur);
}
