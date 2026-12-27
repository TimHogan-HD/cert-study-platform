// Figure of lesson 1.3b: a data collection rule builder with a checker for simple XPath filters.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const done = id => store.get().labs['dcr:' + id];

/* ---------- XPath: Log!*[System[(EventID=1 or EventID=2)]] and *[EventData[Data[@Name='X']='y']] ---------- */
const LOGS = ['Security', 'System', 'Application'], bad = m => { throw new Error(m); };
// Returns { log, test(event) } or { error }. An event is { id, data: { name: value } }.
export function xpath(text) {
  const src = text.trim(), cut = src.indexOf('!');
  try {
    if (!src) bad('The box is empty. Write a log name, an exclamation mark, and a filter.');
    if (/^\s*SecurityEvent\b|\|\s*where/i.test(src)) bad('This is a query for Sentinel. A data collection rule needs XPath.');
    if (cut < 0) bad('The log name is missing. Begin with Security! and then the filter.');
    const log = LOGS.find(l => l.toLowerCase() === src.slice(0, cut).trim().toLowerCase()); if (!log) bad(`This practice server has no log named ${src.slice(0, cut) || '(empty)'}. Use Security, System, or Application.`);
    const fn = src.match(/\b(contains|starts-with|ends-with|matches)\s*\(/); if (fn) bad(`${fn[1]}() is not allowed. Compare the whole value with an equals sign.`);
    if (/==/.test(src)) bad('XPath uses one equals sign, not two.');
    if (/[‘’“”]/.test(src)) bad('These are curly quotation marks. Use straight ones.');
    const re = /\s*(<=|>=|!=|[=<>()[\]*@]|'[^']*'|"[^"]*"|\d+|[A-Za-z_][\w.-]*)/y, tk = []; re.lastIndex = cut + 1;
    while (src.slice(re.lastIndex).trim()) { const at = re.lastIndex, m = re.exec(src); if (!m) bad(`Not expected here: ${src.slice(at).trim().slice(0, 12)}`); tk.push(m[1]); }
    let i = 0; const is = t => tk[i] === t, eat = t => (is(t) ? i++ : bad(tk[i] === undefined ? `The filter ends too early. Missing: ${t}` : `Expected ${t} but found ${tk[i]}`));
    const lit = () => { const v = tk[i++]; if (v === undefined) bad('The filter ends too early. A value is missing.'); return /^['"]/.test(v) ? v.slice(1, -1) : /^\d+$/.test(v) ? v : bad(`Put text between single quotation marks: '${v}'`); };
    const op = () => (/^(<=|>=|!=|=|<|>)$/.test(tk[i] || '') ? tk[i++] : bad(tk[i] === ']' || tk[i] === undefined ? 'Say which value you want, such as EventID=4625.' : `Expected an equals sign but found ${tk[i]}`));
    const cmp = (a, o, b) => { if (a === undefined) return false; const n = +a, m = +b, same = isNaN(n) || isNaN(m) ? String(a) === b : n === m; return { '=': same, '!=': !same, '<': n < m, '>': n > m, '<=': n <= m, '>=': n >= m }[o]; };
    const list = leaf => { const and = () => { let l = leaf(); while (is('and')) { i++; const a = l, b = leaf(); l = e => a(e) && b(e); } return l; }; let l = and(); while (is('or')) { i++; const a = l, b = and(); l = e => a(e) || b(e); } return l; };
    const group = leaf => () => { if (!is('(')) return leaf(); i++; const x = list(group(leaf)); eat(')'); return x; };
    const sys = () => { const n = tk[i++]; if (n !== 'EventID') bad(`This practice checker knows only EventID inside System, not ${n ?? 'nothing'}.`); const o = op(), v = lit(); return e => cmp(e.id, o, v); };
    const dat = () => { if (!is('Data')) bad(`Inside EventData, write Data[@Name='...']='...'`); i++; eat('['); eat('@'); if (tk[i++] !== 'Name') bad('Write Name with a capital N after the @ sign.'); eat('='); const n = lit(); eat(']'); const o = op(), v = lit(); return e => cmp(e.data?.[n], o, v); };
    const part = () => { const n = tk[i++]; if (n === 'System' || n === 'EventData') { eat('['); const x = list(group(n === 'System' ? sys : dat)); eat(']'); return x; } if (n === 'EventID') bad('EventID belongs inside System, like this: *[System[(EventID=4625)]]'); bad(`Expected System or EventData but found ${n ?? 'nothing'}`); };
    const star = () => { eat('*'); if (!is('[')) return () => true; i++; const x = list(group(part)); eat(']'); return x; };
    const test = list(group(star)); if (i < tk.length) bad(is(']') || is(')') ? 'There is one closing bracket too many.' : `Not expected here: ${tk[i]}`);
    return { log, test };
  } catch (e) { return { error: e.message }; }
}

/* ---------- the builder ---------- */
// d: { title, events: [{ k, id, t: meaning, vol, dc: only on domain controllers, min, com, all, data }],
//      rules: [[name, [event keys]]], tasks: [{ id, t, q, start, need: [keys], allow: [keys], show, note }], end }
const SETS = [['min', 'Minimal'], ['com', 'Common'], ['all', 'All'], ['cus', 'Custom']];
export function arrive(d, s) {
  const x = s.set === 'cus' ? xpath(s.x) : null, dc = s.on.includes('dc') && s.arc, az = s.on.includes('az');
  const got = new Set(d.events.filter(e => (e.dc ? dc : dc || az) && (x ? !x.error && x.log === 'Security' && x.test(e) : s.set === 'all' || (s.set && e[s.set]))).map(e => e.k));
  return { got, x, dc, az, vol: d.events.reduce((n, e) => n + (got.has(e.k) ? e.vol : 0), 0) };
}
export function dcr(el, d) {
  let cur = Math.max(0, d.tasks.findIndex(t => !done(t.id))), s; const total = d.events.reduce((n, e) => n + e.vol, 0);
  const opt = (k, v, t) => `<button data-k="${k}" data-v="${v}">${t}</button>`, line = (t, help, o) => `<div><div class="fm-l"><b>${t}</b><small>${help}</small></div><div class="fm-o">${o}</div></div>`;
  el.innerHTML = `<div class="fig l13b"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Practice numbers, not real ones</span></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Goals">${d.tasks.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(t.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.tasks.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<div class="fm-f">${line('Machines', 'You can choose both', opt('on', 'az', 'Servers in Azure') + opt('on', 'dc', 'Domain controllers in our building'))}${line('Azure Arc', 'For machines outside Azure', opt('arc', '', 'Not installed') + opt('arc', '1', 'Installed on the domain controllers'))}${line('Which events', 'The tab Collect', SETS.map(([v, t]) => opt('set', v, t)).join(''))}</div>
<div class="l13b-x"><label for="l13b-x">XPath filter, for Custom only</label><textarea id="l13b-x" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div>
<div class="kq-msg" role="status"></div><div class="l13b-v"><b>Volume</b><i><i></i></i><span></span></div>
<ul class="l13b-e">${d.events.map(e => `<li data-e="${e.k}"><code>${e.id}</code><span>${esc(e.t)}${e.dc ? '<small>Domain controllers only</small>' : ''}</span><b></b></li>`).join('')}</ul>
<div class="l13b-r"><h4>What your rules can see</h4><ul>${d.rules.map((r, i) => `<li data-r="${i}"><span>${esc(r[0])}<small>${esc(r[2])}</small></span><b></b></li>`).join('')}</ul></div>
<div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="next">Next goal</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), box = el.querySelector('textarea'), pill = (b, y) => { b.className = y ? 'kt-y' : 'kt-x'; b.textContent = y ? 'Yes' : 'No'; };
  const names = ks => { const l = [...new Set(ks.map(k => d.events.find(e => e.k === k).id))]; return l.length > 3 ? `${l.slice(0, 3).join(', ')}, and more` : l.join(', '); };
  function draw() {
    const t = d.tasks[cur], r = arrive(d, s), miss = t.need.filter(k => !r.got.has(k)), extra = [...r.got].filter(k => !t.allow.includes(k));
    let m;
    if (!s.on.length) m = ['', 'Choose the machines', 'A data collection rule does nothing until it is linked to a machine.'];
    else if (!s.set) m = ['', 'Choose the events', 'Then look at what arrives.'];
    else if (r.x?.error) m = ['bad', 'This filter will not work', r.x.error];
    else if (s.on.includes('dc') && !s.arc && !r.az) m = ['bad', 'Azure cannot see these machines', 'They are outside Azure. They need Azure Arc before the agent can be installed.'];
    else if (r.x && r.x.log !== 'Security') m = ['bad', 'Valid, but the wrong log', `This reads the ${r.x.log} log. All these events are in the Security log.`];
    else if (t.on && t.on.some(o => !(o === 'dc' ? r.dc : r.az))) m = ['tip', 'A machine is missing', t.on.includes('dc') && !r.dc ? 'The goal includes the domain controllers. Are they chosen, and does Azure know them?' : 'The goal includes the servers in Azure.'];
    else if (miss.length) m = ['bad', 'Something is missing', `Not arriving: ${names(miss)}.`];
    else if (extra.length) m = ['tip', 'It works, but brings more than asked', `Also arriving: ${names(extra)}. You pay for each event.`];
    else m = ['ok', 'Exactly what was asked', t.note];
    if (m[0] === 'ok' && !done(t.id)) store.set(x => { x.labs['dcr:' + t.id] = Date.now(); });
    msg.className = `kq-msg ${m[0]}`; msg.innerHTML = `<b>${esc(m[1])}</b><span>${esc(m[2])}</span>`;
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.tasks[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const { k, v } = b.dataset, on = k === 'on' ? s.on.includes(v) : s[k] === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    box.readOnly = s.set !== 'cus'; box.parentNode.classList.toggle('off', s.set !== 'cus'); if (box.value !== s.x) box.value = s.x;
    const pc = Math.round(r.vol / total * 100); el.querySelector('.l13b-v i i').style.width = `${r.vol ? Math.max(1, pc) : 0}%`; el.querySelector('.l13b-v span').textContent = !r.vol ? 'Nothing' : pc < 1 ? 'Under 1% of everything' : `${pc}% of everything`;
    d.events.forEach(e => { const li = el.querySelector(`[data-e="${e.k}"]`); li.classList.toggle('in', r.got.has(e.k)); pill(li.querySelector('b'), r.got.has(e.k)); });
    d.rules.forEach((x, i) => pill(el.querySelector(`[data-r="${i}"] b`), x[1].every(k => r.got.has(k))));
  }
  const go = i => { cur = i; s = { on: [], arc: '', set: '', x: "Security!*[System[(EventID=4625)]]", ...structuredClone(d.tasks[i].start || {}) }; draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const { k, v } = b.dataset; if (k === 'on') s.on = s.on.includes(v) ? s.on.filter(x => x !== v) : [...s.on, v]; else s[k] = v; draw(); }; });
  box.oninput = () => { s.x = box.value; draw(); };
  el.querySelector('[data-a=show]').onclick = () => { s = { ...s, ...structuredClone(d.tasks[cur].show) }; draw(); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % d.tasks.length);
  go(cur);
}
