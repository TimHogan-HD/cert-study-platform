// The risk calculator of lesson 5.2b: work out SLE and ALE, then decide whether a control is worth its price.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = n => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US')}`;
const read = v => { const x = v.replace(/[$,\s]/g, ''); return /^-?\d+(\.\d+)?$/.test(x) ? +x : null; };
const F = [['sle', 'SLE', 'One event costs'], ['ale', 'ALE today', 'Loss in an average year'], ['after', 'ALE with the control', 'Loss that is left'], ['value', 'Value of the control in a year', 'Loss saved, minus its yearly cost']];

// d: { title, cases: [{ id, t, q, av, ef, every: text for how often, aro, control: text, cost, ef2, aro2, decide: 'buy' or 'skip', note }], end }
export function riskcalc(el, d) {
  const done = id => store.get().labs['risk:' + id];
  const sums = c => { const sle = c.av * c.ef, ale = sle * c.aro, after = c.av * (c.ef2 ?? c.ef) * (c.aro2 ?? c.aro); return { sle, ale, after, value: ale - after - c.cost }; };
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), buy = '';
  el.innerHTML = `<div class="fig l52b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l52b-f">${d.cases.map((c, i) => `<dl data-f="${i}">${[['Asset value', usd(c.av)], ['Lost in one event', c.ef === 1 ? 'All of it' : `${c.ef * 100}%`], ['How often', c.every], ['The control', c.control], ['Its yearly cost', usd(c.cost)], ['With the control', c.left]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`).join('')}</div>
<div class="l52b-i">${F.map(([k, t, s]) => `<div data-r="${k}"><label for="l52b-${k}"><b>${t}</b><small>${s}</small></label><input id="l52b-${k}" data-k="${k}" placeholder="$" autocomplete="off"></div>`).join('')}</div>
<div class="l52b-d"><p>What do you recommend?</p><button class="chip" data-b="buy">Buy the control</button><button class="chip" data-b="skip">Do not buy it</button></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; }, inp = k => el.querySelector(`[data-k="${k}"]`);
  const idle = () => say('', 'Not checked yet', 'Fill in the four amounts and choose. You can check after each one.');
  // Why a number is wrong: the usual mistakes are recognized by their result.
  function why(k, v, c) {
    const w = sums(c), years = 1 / c.aro;
    if (v === null) return 'Enter an amount in dollars, such as 1200.';
    if (k === 'sle') return v === c.av ? `That is the whole asset. One event destroys only ${c.ef * 100}% of it.` : v === w.ale ? 'That is a yearly amount. The SLE is the cost of <b>one</b> event.' : 'Multiply the asset value by the share that one event destroys.';
    if (k === 'ale') return v === w.sle ? 'That is one event. How many events are there in an average year?' : c.aro < 1 && v === w.sle * years ? `Once in ${years} years is not ${years} times a year. Divide 1 by ${years} to get the ARO.` : 'Multiply the SLE by the number of events in a year.';
    if (k === 'after') return v === w.ale ? 'That is today\'s loss. What does the control change: the damage, or how often it happens?' : v === c.cost ? 'That is what the control costs. Here you need the loss that is <b>left</b> with it.' : 'Do the same sum again, with the numbers that hold once the control is in place.';
    return v === w.ale - w.after ? 'That is the loss you save. Now take off what the control costs in a year.' : v === -w.value ? 'The amount is right, but look at the sign. Is the saving larger than the cost, or smaller?' : 'Take ALE today, minus ALE with the control, minus the yearly cost.';
  }
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-f]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.f) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll('[data-b]').forEach(b => { b.classList.toggle('on', b.dataset.b === buy); b.setAttribute('aria-pressed', b.dataset.b === buy); });
  }
  const clear = () => el.querySelectorAll('[data-r]').forEach(r => { r.className = ''; });
  function go(i) { cur = i; buy = ''; F.forEach(([k]) => { inp(k).value = ''; }); clear(); draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(x => { x.oninput = () => { x.closest('[data-r]').className = ''; idle(); }; });
  el.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => { buy = b.dataset.b; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], w = sums(c), used = F.filter(([k]) => inp(k).value.trim()), bad = used.filter(([k]) => { const v = read(inp(k).value); return v === null || Math.abs(v - w[k]) > .5; });
    clear(); used.forEach(f => { el.querySelector(`[data-r="${f[0]}"]`).className = bad.includes(f) ? 'bad' : 'ok'; });
    if (bad.length) return say('bad', `Look at ${bad[0][1]} again`, why(bad[0][0], read(inp(bad[0][0]).value), c));
    if (used.length < F.length) return say('tip', used.length ? 'Right so far' : 'Nothing to check yet', used.length ? `Next: ${F.find(f => !used.includes(f))[1]}.` : 'Start with the SLE.');
    if (buy !== c.decide) return say('bad', buy ? 'The numbers say something else' : 'Your numbers are right', buy ? 'Look at the last amount. Below zero, the control costs more than it saves.' : 'Now choose what you recommend.');
    if (!done(c.id)) store.set(s => { s.labs['risk:' + c.id] = Date.now(); });
    draw(); say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { const c = d.cases[cur], w = sums(c); F.forEach(([k]) => { inp(k).value = usd(w[k]); }); buy = c.decide; clear(); draw(); say('tip', 'The finished sums', 'Follow each amount from the facts above, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}

// Bars of yearly loss. d: { title, rows: [[label, amount, colour]], end }
export function lossbars(el, d) {
  const top = Math.max(...d.rows.map(r => r[1]));
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="l52b-b">${d.rows.map(([l, n, c]) => `<div><span>${esc(l)}</span><i><u style="width:${n / top * 100}%;--c:${c}"></u></i><b>${usd(n)}</b></div>`).join('')}</div><div class="cap">${d.end}</div></div>`;
}

// A five by five risk matrix. d: { title, risks: [[letter, name, likelihood 1 to 5, impact 1 to 5]], end }
export function riskgrid(el, d) {
  const band = n => (n >= 15 ? 'h' : n >= 8 ? 'm' : 'l'), at = (l, i) => d.risks.filter(r => r[2] === l && r[3] === i);
  el.innerHTML = `<div class="fig"><div class="bar"><b>${esc(d.title)}</b></div><div class="rg"><table class="rg-t"><tbody>${[5, 4, 3, 2, 1].map(l => `<tr><th scope="row">${l}</th>${[1, 2, 3, 4, 5].map(i => `<td class="${band(l * i)}"><small>${l * i}</small>${at(l, i).map(r => `<b>${esc(r[0])}</b>`).join('')}</td>`).join('')}</tr>`).join('')}<tr><th></th>${[1, 2, 3, 4, 5].map(i => `<th scope="col">${i}</th>`).join('')}</tr></tbody></table>
<div class="rg-y">Likelihood, up</div><div class="rg-x">Impact, to the right</div>
<ul class="rg-l">${[...d.risks].sort((a, b) => b[2] * b[3] - a[2] * a[3]).map(r => `<li><b class="${band(r[2] * r[3])}">${esc(r[0])}</b><span>${esc(r[1])}</span><em>${r[2]} x ${r[3]} = ${r[2] * r[3]}</em></li>`).join('')}</ul></div><div class="cap">${d.end}</div></div>`;
}
