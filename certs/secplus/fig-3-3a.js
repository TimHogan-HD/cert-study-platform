// The data desk of lesson 3.3a: choose how each field of a customer table is protected, and see what the receiver gets.
// Hashes (SHA-256) and encrypted values (AES-GCM) are real and come from the browser's own cryptography.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = globalThis.crypto?.subtle, enc = s => new TextEncoder().encode(s), rnd = n => crypto.getRandomValues(new Uint8Array(n));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const cut = s => `${s.slice(0, 16)}...`;
const WAYS = [['keep', 'Leave as it is'], ['drop', 'Filter out'], ['mask', 'Mask'], ['hash', 'Hash with salt'], ['token', 'Tokenize'], ['crypt', 'Encrypt'], ['deid', 'Deidentify'], ['move', 'Rearrange']];

// d: { title, fields: [{ k, t: name, v: [values], mask: [], deid: [] }], tasks: [{ id, t, q, want: { field: way, or [ways that count] }, why: { 'field|way' or way: text }, note }], end }
export function datadesk(el, d) {
  const done = id => store.get().labs['desk:' + id], key = S?.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s = {};
  el.innerHTML = `<div class="fig l33a"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Receivers">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="l33a-r"><div class="l33a-h"><span>Field</span><span>Customer typed</span><span>Your method</span><span>What the receiver gets</span></div>${d.fields.map(f => `<div data-r="${f.k}"><b>${esc(f.t)}</b><span data-l="Customer typed">${f.v.map(x => `<code>${esc(x)}</code>`).join('')}</span><select data-k="${f.k}" aria-label="Method for ${esc(f.t)}">${WAYS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><span data-l="Receiver gets" data-o="${f.k}"></span></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Choose a method for each field, and watch what the receiver gets.');
  const make = {
    keep: f => f.v, drop: f => f.v.map(() => ''), mask: f => f.mask, deid: f => f.deid,
    move: f => f.v.map(x => [...x].reverse().join('')), token: f => f.v.map(() => `tok_${hex(rnd(5))}`),
    hash: f => Promise.all(f.v.map(async x => cut(hex(await S.digest('SHA-256', enc(hex(rnd(8)) + x)))))),
    crypt: f => Promise.all(f.v.map(async x => cut(btoa(String.fromCharCode(...new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: rnd(12) }, await key, enc(x)))))))),
  };
  async function field(f) { const way = s[f.k], v = !S && /hash|crypt/.test(way) ? f.v.map(() => 'needs HTTPS') : await make[way](f); if (s[f.k] === way) el.querySelector(`[data-o="${f.k}"]`).innerHTML = v.map(x => (x ? `<code>${esc(x)}</code>` : '<code class="no">not sent</code>')).join(''); }
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    d.fields.forEach(f => { el.querySelector(`[data-k="${f.k}"]`).value = s[f.k]; field(f); });
  }
  // Every row has the room of its longest result from the start.
  new ResizeObserver(() => d.fields.forEach(f => {
    const row = el.querySelector(`[data-r="${f.k}"]`), out = row.querySelector('[data-o]'), was = out.innerHTML;
    row.style.minHeight = '';
    row.style.minHeight = `${Math.max(...[f.v, f.mask, f.deid, f.v.map(() => cut('0'.repeat(16)))].filter(Boolean).map(v => { out.innerHTML = v.map(x => `<code>${esc(x)}</code>`).join(''); return row.offsetHeight; }))}px`;
    out.innerHTML = was;
  })).observe(el);
  const clear = () => el.querySelectorAll('[data-r]').forEach(r => { r.className = ''; });
  function go(i) { cur = i; s = Object.fromEntries(d.fields.map(f => [f.k, 'keep'])); clear(); draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(x => { x.onchange = () => { s[x.dataset.k] = x.value; clear(); field(d.fields.find(f => f.k === x.dataset.k)); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = d.tasks[cur], bad = d.fields.filter(f => ![].concat(t.want[f.k]).includes(s[f.k]));
    d.fields.forEach(f => { el.querySelector(`[data-r="${f.k}"]`).className = bad.includes(f) ? 'bad' : 'ok'; });
    if (bad.length) { const f = bad[0]; return say('bad', `Look at ${f.t.toLowerCase()} again`, t.why[`${f.k}|${s[f.k]}`] || t.why[f.k]); }
    if (!done(t.id)) store.set(x => { x.labs['desk:' + t.id] = Date.now(); });
    el.querySelectorAll('.kq-nav button')[cur].classList.add('done'); say('ok', 'Right', t.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { for (const f of d.fields) s[f.k] = [].concat(d.tasks[cur].want[f.k])[0]; clear(); draw(); say('tip', 'One way to do it', 'Look at what the receiver gets, then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
