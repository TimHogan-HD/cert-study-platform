// Figures for lesson 2.1c: walk the attack path with real evidence, and the two passwords of KRBTGT.
import { run, show } from '../../js/kql/engine.js';
import { DB } from './data.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, end, steps: [{ id, t: tab, path: [when, from, to], q: query for the evidence, intro, found: short name once known,
//   ask: [{ t: question, o: [[option, why]], a: index }] }] }
export function adpath(el, d) {
  const got = d.steps.map(s => s.ask.map(() => null)), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  let cur = 0, store = null;
  import('../../js/store.js').then(m => { store = m.store; const l = store.get().labs; d.steps.forEach((s, i) => { if (l['adpath:' + s.id]) got[i] = s.ask.map(a => a.a); }); draw(); idle(); });
  const ev = d.steps.map(s => run(s.q, DB)), right = i => d.steps[i].ask.every((a, k) => got[i][k] === a.a);
  el.innerHTML = `<div class="fig l21c-p"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">From the practice data</span></div>
<ol class="l21c-w">${d.steps.map(s => `<li><span>${esc(s.path[0])}</span><b>${esc(s.path[1])}</b><i aria-hidden="true"></i><b>${esc(s.path[2])}</b><em></em></li>`).join('')}</ol>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Steps">${d.steps.map((s, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(s.t)}</span></button>`).join('')}</div></div>
<div class="dstk">${d.steps.map((s, i) => `<div data-s="${i}"><p class="l21c-q">${s.intro}</p>${ev[i].rows.slice(0, 2).map(r => `<dl>${ev[i].cols.map((c, k) => `<div><dt>${esc(c.n)}</dt><dd>${esc(show(r[k], c.t))}</dd></div>`).join('')}</dl>`).join('')}
${s.ask.map((a, k) => `<h4>${esc(a.t)}</h4><div class="l21c-o">${a.o.map(([t], n) => `<button data-q="${k}" data-n="${n}">${esc(t)}</button>`).join('')}</div>`).join('')}</div>`).join('')}</div>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="next">Next step</button><button class="btn" data-a="reset">Start over</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', right(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('.l21c-w li').forEach((li, i) => { const ok = got[i][0] === d.steps[i].ask[0].a; li.className = `${ok ? d.steps[i].calm ? 'calm' : 'hot' : ''}${i === cur ? ' on' : ''}`; li.querySelector('em').textContent = ok ? d.steps[i].found : 'What is this?'; });
    el.querySelectorAll('[data-s]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); x.querySelectorAll('[data-q]').forEach(b => { const g = got[i][b.dataset.q], a = d.steps[i].ask[b.dataset.q].a, on = g === +b.dataset.n; b.className = on ? (g === a ? 'ok' : 'bad') : ''; b.setAttribute('aria-pressed', on); }); });
  }
  const idle = () => { const n = d.steps.filter((_, i) => right(i)).length; n === d.steps.length ? say('ok', 'The whole path is clear', 'Five entries: four belong to one attack, and one is daily business.') : say('', `Step ${cur + 1} of ${d.steps.length}`, right(cur) ? 'Solved.' : 'Read the entry, then answer both questions.'); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => { cur = i; draw(); idle(); }; });
  el.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => {
    const k = +b.dataset.q, n = +b.dataset.n, a = d.steps[cur].ask[k], ok = n === a.a; got[cur][k] = n; draw();
    if (right(cur) && store) store.set(s => { s.labs['adpath:' + d.steps[cur].id] = Date.now(); });
    say(ok ? 'ok' : 'bad', ok ? (right(cur) ? 'Right, step solved' : 'Right') : 'Not this one', a.o[n][1]);
  }; });
  el.querySelector('[data-a=next]').onclick = () => { cur = (cur + 1) % d.steps.length; draw(); idle(); };
  el.querySelector('[data-a=reset]').onclick = () => { got.forEach(g => g.fill(null)); cur = 0; draw(); idle(); };
  draw(); idle();
}

// The two passwords that Active Directory keeps for KRBTGT. d: { title, rows: [{ t, now: [key, stolen], before: [key, stolen], forged, real }], end }
export function krbkeys(el, d) {
  const key = ([n, bad], l) => `<div class="${bad ? 'bad' : ''}"><small>${l}</small><b>${esc(n)}</b><span>${bad ? 'Stolen' : 'Secret'}</span></div>`;
  el.innerHTML = `<div class="fig l21c-k"><div class="bar"><b>${esc(d.title)}</b></div><ol>${d.rows.map(r => `<li><h4>${esc(r.t)}</h4><div class="l21c-s">${key(r.now, 'Current password')}${key(r.before, 'The one before')}</div><p><span class="${r.forged[0] ? 'cut' : 'kt-y'}">Forged ticket ${r.forged[0] ? 'works' : 'refused'}</span> ${r.forged[1]}</p></li>`).join('')}</ol><div class="cap">${d.end}</div></div>`;
}
