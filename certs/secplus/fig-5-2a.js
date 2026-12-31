// The risk register desk of lesson 5.2a: score a risk before and after its controls, name the owner, choose the treatment.
import { store } from '../../js/store.js';
import { riskgrid } from './fig-5-2b.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const band = n => (n >= 15 ? 'high' : n >= 8 ? 'medium' : 'low');
const TREAT = ['Transfer', 'Accept', 'Avoid', 'Mitigate'];
const S = [['l1', 'Likelihood', 'Before any control'], ['i1', 'Impact', 'Before any control'], ['l2', 'Likelihood', 'With today\'s controls'], ['i2', 'Impact', 'With today\'s controls']];

// d: { title, scale: { l: [5 texts], i: [5 texts] }, cases: [{ id, t, q, facts: [[label, text]], owners: [[name, why not, or '' for the right one]],
//      want: [l1, i1, l2, i2], why: { l1, i1, l2, i2 }, treat, not: { Treatment: why not }, note }], end }
export function regdesk(el, d) {
  const done = id => store.get().labs['reg:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), v = {};
  el.innerHTML = `<div class="fig l52a"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Risks">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l52a-f">${d.cases.map((c, i) => `<dl data-q="${i}">${c.facts.map(([k, t]) => `<div><dt>${esc(k)}</dt><dd>${t}</dd></div>`).join('')}</dl>`).join('')}</div>
<div class="l52a-g"><div class="l52a-s"><p>The scale of this company</p><table><thead><tr><th></th><th>Likelihood</th><th>Impact</th></tr></thead><tbody>${[4, 3, 2, 1, 0].map(k => `<tr><th scope="row">${k + 1}</th><td>${esc(d.scale.l[k])}</td><td>${esc(d.scale.i[k])}</td></tr>`).join('')}</tbody></table></div>
<div class="l52a-i"><div data-r="owner"><p>Risk owner</p><div class="dstk">${d.cases.map((c, i) => `<div class="l52a-c" data-q="${i}">${c.owners.map(([n]) => `<button class="chip" data-o="${esc(n)}">${esc(n)}</button>`).join('')}</div>`).join('')}</div></div>
${S.map(([k, t, h], j) => `${j % 2 ? '' : `<p>${h}</p>`}<div class="l52a-n" data-r="${k}"><span id="l52a-${k}">${t}</span><div role="radiogroup" aria-labelledby="l52a-${k}">${[1, 2, 3, 4, 5].map(n => `<button role="radio" data-s="${k}" data-n="${n}" aria-label="${h}, ${t} ${n}">${n}</button>`).join('')}</div></div>`).join('')}
<div data-r="treat"><p>Treatment</p><div class="l52a-c">${TREAT.map(t => `<button class="chip" data-t="${t}">${t}</button>`).join('')}</div></div></div>
<div class="l52a-m"><div class="rg"></div><ul><li><b>A</b><span>Before any control</span><em data-e="1"></em></li><li><b>B</b><span>With today's controls</span><em data-e="2"></em></li></ul></div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Fill in the entry from top to bottom. You can check after each step.');
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach(x => { const on = +x.dataset.q === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll('[data-o],[data-t]').forEach(b => { const on = b.dataset.o ? b.dataset.o === v.owner : b.dataset.t === v.treat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    el.querySelectorAll('[data-s]').forEach(b => { const on = +b.dataset.n === v[b.dataset.s]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const grid = document.createElement('div'), risks = [];
    if (v.l1 && v.i1) risks.push(['A', '', v.l1, v.i1]);
    if (v.l2 && v.i2) risks.push(['B', '', v.l2, v.i2]);
    riskgrid(grid, { title: '', risks, end: '' }); grid.querySelector('.rg-l').remove(); el.querySelector('.l52a-m .rg').innerHTML = grid.querySelector('.rg').innerHTML;
    [1, 2].forEach(n => { const l = v['l' + n], i = v['i' + n]; el.querySelector(`[data-e="${n}"]`).textContent = l && i ? `${l} x ${i} = ${l * i}, ${band(l * i)}` : 'not scored'; });
  }
  const clear = () => el.querySelectorAll('[data-r]').forEach(r => r.classList.remove('ok', 'bad')), mark = (k, c) => el.querySelector(`[data-r="${k}"]`).classList.add(c);
  function go(i) { cur = i; v = {}; clear(); draw(); idle(); }
  const set = (k, x) => { v[k] = x; clear(); draw(); idle(); };
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => set('owner', b.dataset.o); });
  el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => set('treat', b.dataset.t); });
  el.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => set(b.dataset.s, +b.dataset.n); });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur]; clear();
    const own = c.owners.find(o => o[0] === v.owner);
    if (own?.[1]) { mark('owner', 'bad'); return say('bad', 'Another owner', own[1]); }
    if (own) mark('owner', 'ok');
    for (const [j, [k, t, h]] of S.entries()) if (v[k] && v[k] !== c.want[j]) { mark(k, 'bad'); return say('bad', `${t}, ${h.toLowerCase()}: ${v[k]} is too ${v[k] > c.want[j] ? 'high' : 'low'}`, c.why[k]); } else if (v[k]) mark(k, 'ok');
    if (v.treat && v.treat !== c.treat) { mark('treat', 'bad'); return say('bad', 'Another treatment fits better', c.not[v.treat]); }
    if (v.treat) mark('treat', 'ok');
    const open = !v.owner ? 'the risk owner' : S.find(([k]) => !v[k]) ? (([, t, h]) => `${t.toLowerCase()}, ${h.toLowerCase()}`)(S.find(([k]) => !v[k])) : !v.treat ? 'the treatment' : '';
    if (open) return say('tip', Object.keys(v).length ? 'Right so far' : 'Nothing to check yet', `Next: ${open}.`);
    if (!done(c.id)) store.set(s => { s.labs['reg:' + c.id] = Date.now(); });
    draw(); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = d.cases[cur]; v = { owner: c.owners.find(o => !o[1])[0], treat: c.treat }; S.forEach(([k], j) => { v[k] = c.want[j]; }); clear(); draw(); say('tip', 'The finished entry', 'Compare each number with the facts and the scale, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
