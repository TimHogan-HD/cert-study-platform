// Firewall log labs: read a log, find the traffic that should not pass, and change the rules until only that traffic stops.
// The rules are judged by the firewall of the network lab (js/netlab/firewall.js) and edited in its form (js/netlab/fwpanel.js).
// A course's practice page passes its labs to fwlogPage() (certs/secplus/fwlogs.js):
// { id: prefix for finished steps, title, labs: [{ id, t: what the lab is for, make(r) }], endTab, end: HTML of the second tab }
// make(r) draws new addresses and times with the random helper r, and returns:
//   start: [hour, minutes the log covers], nets: [{ port, role, alias: short name, ip, prefix, name, d: what is in it }], hosts: { ip: name },
//   addrs: { name: 'ip/prefix' }, rules: [{ name, from, to, src, dst, svc, act, nat }],
//   flows: [{ k: kind, n: how many, src, dst, to: ['tcp/443'], sent, got: [from, to] in bytes, every: seconds, when it comes at a fixed
//     time, burst: seconds, when it comes at once, bad: true when it should not pass, why: why this line is the wrong choice }]; src, dst and to are lists to draw from
//   ask: [step 1, step 2], hint and note: for step 1, find: the filter that shows the answer,
//   tests: [{ t, k: [kinds of flows], more: [[src, dst, 'tcp/443']], pass }], fix(d): a repair, tip: the repair in words, done: text at the end }
// Nothing looks at how the reader writes the rules: what counts is which traffic passes afterwards, so any way that works is right.
import { decide, SERVICES } from './netlab/firewall.js';
import { inNet, isPrivate } from './net/ip.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- the log and the rules, without a page (check.js uses this too) ---------- */
export function random(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = { int: (from, to) => from + Math.floor(next() * (to - from + 1)), pick: l => l[r.int(0, l.length - 1)], take(l, n) { const from = [...l]; return Array.from({ length: n }, () => from.splice(r.int(0, from.length - 1), 1)[0]); } };
  return r;
}
const packet = (src, dst, to) => { const [proto, port] = to.split('/'); return { src, dst, [proto]: { dport: +port } }; };
const NAMED = Object.entries(SERVICES).filter(([n]) => !/^ALL/.test(n));
export const service = to => NAMED.find(([, f]) => f(packet('', '', to)))?.[0] || to;
const portOf = (d, ip) => Object.keys(d.ifs).find(p => d.ifs[p].role !== 'wan' && inNet(ip, d.ifs[p].ip, d.ifs[p].prefix)) || Object.keys(d.ifs).find(p => d.ifs[p].role === 'wan');

/* What the firewall does with a new conversation: { pass, r: the rule that decides, later: a deny rule further down that never
   gets its turn, lost: it may leave, but no reply can come back }. */
export function judge(d, [src, dst, to]) {
  const q = { from: portOf(d, src), to: portOf(d, dst), p: packet(src, dst, to) }, r = decide(d, q), ok = r?.act === 'accept';
  const lost = ok && d.ifs[q.to].role === 'wan' && isPrivate(src) && !r.nat, below = ok && d.policies.slice(d.policies.indexOf(r) + 1).filter(x => x.act === 'deny');
  return { ...q, pass: ok && !lost, r, lost, later: below && decide({ ...d, policies: below }, q) };
}
export function build(lab, seed) {
  const r = random(seed), w = lab.make(r), d = { label: 'FW1', ifs: {}, addrs: {}, vips: {}, routes: [], policies: [] };
  for (const n of w.nets) d.ifs[n.port] = { ip: n.ip, prefix: n.prefix, role: n.role, alias: n.alias };
  for (const [n, a] of Object.entries(w.addrs)) { const [ip, p] = a.split('/'); d.addrs[n] = { ip, prefix: +p }; }
  w.rules.forEach((x, i) => d.policies.push({ id: i + 1, name: x.name, from: [x.from], to: [x.to], src: [x.src || 'all'], dst: [x.dst || 'all'], svc: x.svc || ['ALL'], act: x.act || 'accept', ...(x.nat ? { nat: true } : {}) }));
  const [hour, mins] = w.start, lines = [];
  for (const f of w.flows) {
    const at = f.burst ? r.int(600, mins * 60 - 900) : r.int(5, f.every || 60);
    for (let i = 0; i < f.n; i++) {
      const src = r.pick(f.src), dst = r.pick(f.dst), to = f.to.length > 1 && f.burst ? f.to[i % f.to.length] : r.pick(f.to), v = judge(d, [src, dst, to]);
      const t = f.every ? at + i * f.every : f.burst ? at + Math.floor(i * f.burst / f.n) : r.int(0, mins * 60 - 1);
      lines.push({ t: hour * 3600 + t, k: f.k, src, dst, to, sport: r.int(49200, 65500), from: v.from, out: v.to, pass: v.pass, pol: v.r?.id || 0, sent: v.pass ? r.int(...f.sent) : 0, got: v.pass ? r.int(...f.got) : 0 });
    }
  }
  lines.sort((a, b) => a.t - b.t);
  const two = n => String(n).padStart(2, '0');
  lines.forEach((l, i) => {
    const [proto, port] = l.to.split('/'), s = l.t % 86400; l.n = i; l.time = [s / 3600, s / 60 % 60, s % 60].map(x => two(Math.floor(x))).join(':');
    l.raw = `time=${l.time} srcip=${l.src} srcport=${l.sport} srcintf="${l.from}" dstip=${l.dst} dstport=${port} dstintf="${l.out}" proto=${proto === 'tcp' ? 6 : 17} action="${l.pass ? 'accept' : 'deny'}" policyid=${l.pol} service="${service(l.to)}" sentbyte=${l.sent} rcvdbyte=${l.got}`;
    l.f = Object.fromEntries(l.raw.split(' ').map(x => x.replace(/"/g, '').split('=')));
  });
  const net = ip => w.nets.find(n => n.role !== 'wan' && inNet(ip, n.ip, n.prefix)), who = ip => w.hosts[ip] || (net(ip) ? `${net(ip).one || 'Device'} ${ip.split('.')[3]}` : 'an internet address');
  return { ...w, d, lines, who, bad: new Set(w.flows.filter(f => f.bad).map(f => f.k)), why: Object.fromEntries(w.flows.map(f => [f.k, f.why])) };
}
/* Tries the rules: for every test { ok, miss: [what went wrong first, its verdict] }. */
export const trial = (w, d) => w.tests.map(t => {
  for (const q of [...w.lines.filter(l => t.k.includes(l.k)).map(l => [l.src, l.dst, l.to]), ...(t.more || [])]) { const v = judge(d, q); if (v.pass !== t.pass) return { ok: false, miss: [q, v] }; }
  return { ok: true };
});
/* Filter words are all needed. field=value is compared whole, other words anywhere in the line, and a minus in front means "not". */
export const filter = text => { const ws = text.toLowerCase().split(/\s+/).filter(w => w && w !== '-'); return l => ws.every(w => { const no = w[0] === '-', x = (no ? w.slice(1) : w).replace(/"/g, ''), [k, v] = x.split('='); return (v && k in l.f ? l.f[k].toLowerCase() === v : l.raw.toLowerCase().replace(/"/g, '').includes(x)) !== no; }); };

/* ---------- the page ---------- */
const bytes = n => { for (const [u, s] of [['GB', 1e9], ['MB', 1e6], ['kB', 1e3]]) if (n >= s) return `${(n / s).toFixed(n < s * 10 ? 1 : 0)} ${u}`; return `${n} B`; };
const COUNT = [['srcip', 'source'], ['dstip', 'destination'], ['service', 'service'], ['policyid', 'rule']];

export const fwlogPage = (lab, { store, labRow, tabHead, pageTabs, halves, fwPanel }) => v => {
  const key = (l, i) => `${lab.id}:${l.id}:${i + 1}`, has = k => !!store.get().labs[k], solved = l => [0, 1].every(i => has(key(l, i)));
  const kept = new Map(); // what the reader did in each lab, until the page is left
  const fresh = l => { const w = build(l, (Math.random() * 2 ** 32) >>> 0); return { w, d: structuredClone(w.d), k: 0, pick: null, tests: null, won: [], view: ['log', 'rules'], find: '', by: '', raw: false }; };
  // The texts of every lab lie on top of each other (.dstk), so nothing moves from one lab or step to the next.
  const stack = lab.labs.map((l, i) => { const st = fresh(l); kept.set(l.id, st); return i; });
  const quest = i => kept.get(lab.labs[i].id).w.ask, rows = (w, res) => w.tests.map((t, j) => `<li class="${res ? (res[j].ok ? 'ok' : 'bad') : ''}"><span>${t.t}</span><b>${res ? (res[j].ok === t.pass ? 'Passes' : 'Stops') : t.pass ? 'Must pass' : 'Must stop'}</b></li>`).join('');
  v.innerHTML = `<div class="wrap one nl fl" data-phone="scroll">${tabHead(esc(lab.title), ['Labs', lab.endTab])}<div class="one-b one-t"><div class="cs-pg"><div class="cs-labs"></div>
<div class="cs-two" data-t="0">${halves('Task', 'Firewall')}<div class="fig cs">
<div class="kq-task"><div class="cs-st" role="group" aria-label="Steps"><button data-n="0">1. Find the traffic</button><button data-n="1">2. Change the rules</button></div><div class="dstk kq-q">${stack.flatMap(i => [0, 1].map(k => `<div data-q="${i}-${k}"></div>`)).join('')}</div></div>
<div class="dstk cs-o"><div class="cs-pk" data-o="pk"><p><b></b><span></span></p></div>${stack.map(i => `<ul class="fl-t" data-o="${i}"></ul>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check"></button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>
<div class="cs-pa"><div class="pa"><div class="fl-v"><div class="seg" role="group" aria-label="What to show">${[['log', 'Log'], ['rules', 'Rules'], ['nets', 'Addresses']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div><span></span></div>
<div class="fl-log"><div class="pa-f"><input type="search" placeholder="Filter, such as: deny -443" aria-label="Filter the lines" autocomplete="off" autocapitalize="off" spellcheck="false"><select aria-label="Show as"><option value="">Every line</option>${COUNT.map(([k, t]) => `<option value="${k}">Count by ${t}</option>`).join('')}<option value="big">Most data first</option></select><button class="btn" data-a="raw" aria-pressed="false">Raw text</button></div>
<div class="fl-r hd"><span>Time</span><span>Source</span><span>Destination</span><span>Service</span><span>Sent</span><span>Received</span><span>Action</span><span>Rule</span></div><div class="fl-l" data-list tabindex="0" role="group" aria-label="Log lines"></div></div>
<div class="fl-rules" data-list></div><div class="fl-nets" data-list></div></div></div></div></div><div class="one-s">${lab.end}</div></div></div>`;
  pageTabs(v);
  const $ = s => v.querySelector(s), all = s => [...v.querySelectorAll(s)], msg = $('.cs>.kq-msg'), box = $('.pa-f input'), sel = $('.pa-f select'), list = $('.fl-l'), go = $('[data-a=check]');
  const put = (i, res) => { const { w } = kept.get(lab.labs[i].id); [0, 1].forEach(k => { $(`[data-q="${i}-${k}"]`).innerHTML = `<p>${w.ask[k]}</p>`; }); $(`.fl-t[data-o="${i}"]`).innerHTML = rows(w, res); };
  stack.forEach(i => put(i));
  let l, st;
  const at = () => lab.labs.indexOf(l), say = (cls, h, t) => { msg.className = `kq-msg ${cls}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; msg.scrollTop = 0; };
  const turn = (f, k, now) => all(f).forEach(x => { const on = x.dataset[k] === now; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
  const press = (f, k, now) => all(f).forEach(x => { const on = x.dataset[k] === String(now); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  const up = t => t[0].toUpperCase() + t.slice(1), line = q => `${up(esc(st.w.who(q[0])))} (${q[0]}) to ${q[1]}, ${service(q[2])}`, rule = r => `rule "${esc(r.name || r.id)}"`;

  function idle() { if (st.k) say('', 'Your rules', 'Open a rule to change it, or add one. Then test them.'); else say('', 'Your answer', 'Choose a line in the log, then check it.'); }
  function marks() {
    row.show(l.id); press('.cs-st button', 'n', st.k); all('.cs-st button').forEach((b, i) => b.classList.toggle('done', has(key(l, i))));
    const last = st.k && l === lab.labs.at(-1), won = st.won[st.k] && !last; go.dataset.go = won ? 'next' : ''; go.textContent = won ? (st.k ? 'Next lab' : 'Next step') : st.k ? 'Test the rules' : 'Check this line'; go.disabled = !st.k && !st.pick;
  }
  function chosen() { const p = st.pick; $('.cs-pk b').textContent = p ? `Line of ${p.time}` : 'No line chosen'; $('.cs-pk span').innerHTML = p ? `From ${esc(st.w.who(p.src))} to ${esc(st.w.who(p.dst))}, ${service(p.to)}. The firewall ${p.pass ? 'let it pass' : 'stopped it'}.` : 'Tap a line in the log.'; }
  function log() {
    const fits = filter(st.find), hit = st.w.lines.filter(fits), count = COUNT.some(c => c[0] === st.by); $('.fl-v span').textContent = `${hit.length} of ${st.w.lines.length} lines`;
    $('.fl-log').classList.toggle('sum', count); $('[data-a=raw]').setAttribute('aria-pressed', st.raw); $('[data-a=raw]').disabled = count; $('.fl-log').classList.toggle('raw', st.raw && !count);
    if (count) {
      const n = new Map(); for (const x of hit) { const k = x.f[st.by], o = n.get(k) || { c: 0, sent: 0 }; o.c++; o.sent += x.sent; n.set(k, o); }
      const top = [...n].sort((a, b) => b[1].c - a[1].c), name = k => (st.by.endsWith('ip') ? st.w.who(k) : st.by === 'policyid' ? esc(k === '0' ? 'Hidden last rule' : st.w.d.policies.find(p => p.id === +k).name) : '');
      list.innerHTML = top.map(([k, o]) => `<button data-v="${esc(k)}"><b>${esc(k)}</b><span>${name(k)}</span><i><u style="width:${o.c / top[0][1].c * 100}%"></u></i><em>${o.c} line${o.c === 1 ? '' : 's'}</em><em>${bytes(o.sent)} sent</em></button>`).join('');
    } else {
      if (st.by) hit.sort((a, b) => b.sent - a.sent);
      list.innerHTML = hit.map(x => {
        const on = `data-l="${x.n}" aria-pressed="${x === st.pick}"${x === st.pick ? ' class="fl-r on"' : ' class="fl-r"'}`, now = st.tests ? judge(st.d, [x.src, x.dst, x.to]).pass : x.pass;
        return st.raw ? `<button ${on}><code>${esc(x.raw)}</code></button>` : `<button ${on}><span>${x.time}</span><span>${x.src}</span><span>${x.dst}</span><span>${service(x.to)}</span><span>${bytes(x.sent)}</span><span>${bytes(x.got)}</span><span class="${now ? 'ok' : 'no'}">${now === x.pass ? '' : 'Now '}${now ? 'accept' : 'deny'}</span><span>${x.pol}</span></button>`;
      }).join('');
    }
    if (!hit.length) list.innerHTML = '<p>No line fits this filter. Take a word out.</p>';
  }
  function rules() { fwPanel($('.fl-rules'), { d: st.d, rulesOnly: true, sim: { used: (_, id) => st.w.lines.filter(x => x.pol === id).length }, changed() { st.tests = null; st.won[1] = false; put(at()); log(); rules(); marks(); idle(); } }); }
  function nets() {
    const { w } = st, known = ip => Object.entries(w.hosts).filter(([a]) => inNet(a, ip.ip, ip.prefix));
    const out = Object.entries(w.hosts).filter(([a]) => !w.nets.some(n => inNet(a, n.ip, n.prefix)));
    $('.fl-nets').innerHTML = `<table class="t"><thead><tr><th>Port</th><th>Network</th><th>What is in it</th></tr></thead><tbody>${w.nets.map(n => `<tr><td>${n.port}</td><td>${n.role === 'wan' ? 'Every other address' : `${n.ip.replace(/\d+$/, x => x - 1)}/${n.prefix}`}</td><td><b>${n.name}.</b> ${n.d}${(n.role === 'wan' ? out : known(n)).map(([a, t]) => `<br>${a} is ${esc(t)}`).join('')}</td></tr>`).join('')}</tbody></table>`;
  }
  function view(k) { st.view[st.k] = k; press('.fl-v button', 'm', k); [['log', '.fl-log'], ['rules', '.fl-rules'], ['nets', '.fl-nets']].forEach(([n, s]) => $(s).classList.toggle('on', n === k)); $('.fl-v span').classList.toggle('on', k === 'log'); }
  function step(k) { st.k = k; turn('[data-q]', 'q', `${at()}-${k}`); turn('[data-o]', 'o', k ? String(at()) : 'pk'); view(st.view[k]); chosen(); marks(); st.won[k] ? won() : idle(); }
  function open(id) { l = lab.labs.find(x => x.id === id); st = kept.get(id); box.value = st.find; sel.value = st.by; list.scrollTop = 0; rules(); nets(); log(); step(st.k); }
  const won = () => say('ok', 'Right', st.k ? st.w.done : st.w.note);
  const win = () => { const id = key(l, st.k); st.won[st.k] = true; if (!has(id)) store.set(s => { s.labs[id] = Date.now(); }); marks(); won(); };
  function check() {
    const { w } = st;
    if (!st.k) { if (w.bad.has(st.pick.k) && st.pick.pass) return win(); return say('bad', 'This line is not the one', w.bad.has(st.pick.k) ? 'The right source, but the firewall already stopped this one. Look for a line with "accept".' : `${w.why[st.pick.k]} ${w.hint}`); }
    st.tests = trial(w, st.d); put(at(), st.tests); log();
    const miss = st.tests.find(t => !t.ok); if (!miss) return win();
    const [q, x] = miss.miss; st.won[1] = false; marks();
    if (x.pass) say('bad', 'Unwanted traffic still passes', `${line(q)}: ${rule(x.r)} allows it.${x.later ? ` Your ${rule(x.later)} would stop it, but it stands further down.` : ''}`);
    else if (x.lost) say('bad', 'No reply comes back', `${line(q)}: ${rule(x.r)} lets it out without NAT. The source address is private, so replies can't find it.`);
    else say('bad', 'Needed traffic is blocked', `${line(q)}: ${x.r ? `${rule(x.r)} denies it` : 'no rule allows it, so the hidden last rule denies it'}.`);
  }
  function show() {
    const { w } = st; st.won[st.k] = false;
    if (st.k) { st.d = structuredClone(w.d); w.fix(st.d); st.tests = null; put(at()); rules(); log(); view('rules'); marks(); return say('tip', 'One way to do it', w.tip); }
    st.find = box.value = w.find; st.by = sel.value = ''; st.pick = w.lines.find(x => filter(w.find)(x) && w.bad.has(x.k) && x.pass); view('log'); log(); chosen(); marks(); list.querySelector('.on').scrollIntoView({ block: 'nearest' });
    say('tip', 'This line shows it', `The filter <code>${esc(w.find)}</code> finds it. Check the line to read why.`);
  }
  const row = labRow($('.cs-labs'), [{ t: lab.title, labs: lab.labs }], { open, done: id => solved(lab.labs.find(x => x.id === id)) });
  $('.cs-two').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.closest('.fl-rules')) return; const s = b.dataset;
    if (s.n) step(+s.n); else if (s.m) view(s.m);
    else if (s.l) { st.pick = st.w.lines[s.l]; press('.fl-l button', 'l', s.l); st.won[0] = false; if (!st.k) { chosen(); marks(); idle(); } }
    else if (s.v) { st.find = box.value = `${st.find.trim()} ${st.by}=${s.v}`.trim(); st.by = sel.value = ''; list.scrollTop = 0; log(); list.focus({ preventScroll: true }); }
    else if (s.a === 'raw') { st.raw = !st.raw; log(); } else if (s.a === 'show') show();
    else if (s.a === 'reset') { store.set(x => { [0, 1].forEach(i => delete x.labs[key(l, i)]); }); kept.set(l.id, fresh(l)); put(at()); open(l.id); }
    else if (s.go === 'next') { if (st.k) open(lab.labs[at() + 1].id); else step(1); } else if (s.a === 'check') check();
  });
  box.oninput = () => { st.find = box.value; list.scrollTop = 0; log(); }; sel.onchange = () => { st.by = sel.value; list.scrollTop = 0; log(); };
  open((lab.labs.find(x => !solved(x)) || lab.labs[0]).id);
};
