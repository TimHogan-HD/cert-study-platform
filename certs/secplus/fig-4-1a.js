// The firewall rule builder of lesson 4.1a. Rules are read from top to bottom, the first match decides, and the last rule denies all.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MAP = [['Office PCs', '10.20.5.0/24'], ['Guest Wi-Fi', '10.20.90.0/24'], ['All servers', '10.20.1.0/24'], ['WEB-01', '172.16.50.10'], ['DB-01', '10.20.1.30'], ['FS-01', '10.20.1.21'], ['WS-HELP-01', '10.20.5.31'], ['Attacker', '203.0.113.44']];
// Places: [name, what belongs to it]. A place matches when the address starts with one of its parts.
const NETS = {
  any: ['Any', ['']], staff: ['Office PCs', ['10.20.5.']], guest: ['Guest Wi-Fi', ['10.20.90.']], srv: ['All servers', ['10.20.1.']],
  help: ['WS-HELP-01', ['=10.20.5.31']], web: ['WEB-01', ['=172.16.50.10']], db: ['DB-01', ['=10.20.1.30']], bad: ['Attacker', ['=203.0.113.44']],
};
const PORTS = { any: 'Any', 443: '443 HTTPS', 22: '22 SSH', 445: '445 files', 5432: '5432 database' };
const inside = (net, ip) => NETS[net][1].some(p => (p[0] === '=' ? ip === p.slice(1) : ip.startsWith(p)));
const hit = (r, t) => inside(r.s, t.s) && inside(r.d, t.d) && (r.p === 'any' || +r.p === t.p);
const R = (a, s, d, p) => ({ a, s, d, p: String(p) });
const W = '198.51.100.23', WEB = '172.16.50.10', DB = '10.20.1.30', FS = '10.20.1.21';

const TASKS = [
  { id: '41a-shop', t: 'Open the shop', q: 'Customers reach the shop on WEB-01 over HTTPS. The shop reaches its database. <b>Nothing else</b> gets through.', rules: [],
    want: [R('allow', 'any', 'web', 443), R('allow', 'web', 'db', 5432)],
    tests: [['A customer opens the shop', W, WEB, 443, 1], ['An outsider tries SSH on the shop', W, WEB, 22, 0], ['The shop asks its database', WEB, DB, 5432, 1], ['An outsider tries the database', W, DB, 5432, 0], ['The shop server tries the files', WEB, FS, 445, 0], ['The shop server tries FS-01 on 5432', WEB, FS, 5432, 0]],
    note: 'Two narrow rules are enough. If attackers take over WEB-01, they reach one port of one server, and not the whole network. That is segmentation at work.' },
  { id: '41a-order', t: 'Wrong order', q: 'Guests can open the file server, although a rule forbids it. Repair this. Guests keep the internet.', rules: [R('allow', 'guest', 'any', 'any'), R('deny', 'guest', 'srv', 'any'), R('allow', 'staff', 'srv', 445)],
    want: [R('deny', 'guest', 'srv', 'any'), R('allow', 'guest', 'any', 'any'), R('allow', 'staff', 'srv', 445)],
    tests: [['A guest opens a website', '10.20.90.14', W, 443, 1], ['A guest opens the file server', '10.20.90.14', FS, 445, 0], ['A guest opens an admin page', '10.20.90.14', DB, 443, 0], ['Lena opens a shared folder', '10.20.5.22', FS, 445, 1]],
    note: 'The broad rule stood on top and matched first, so the deny was never read. Put the special case <b>above</b> the general one.' },
  { id: '41a-ssh', t: 'Too open', q: 'The log is full of outsiders guessing SSH passwords on WEB-01. Only <b>WS-HELP-01</b> needs SSH there. Fix the rules.', rules: [R('allow', 'any', 'web', 443), R('allow', 'any', 'web', 22)],
    want: [R('allow', 'any', 'web', 443), R('allow', 'help', 'web', 22)],
    tests: [['A customer opens the shop', W, WEB, 443, 1], ['An outsider tries SSH', '192.0.2.77', WEB, 22, 0], ['Omar signs in from WS-HELP-01', '10.20.5.31', WEB, 22, 1], ['Another office PC tries SSH', '10.20.5.22', WEB, 22, 0]],
    note: 'The service was right, but the source was too wide. <b>Any</b> as a source means the whole internet. Least privilege applies to rules too.' },
  { id: '41a-out', t: 'Way out', q: 'An infected laptop reports to <b>203.0.113.44</b> over HTTPS. Block this address for everybody. All other websites keep working.', rules: [R('allow', 'staff', 'any', 443)],
    want: [R('deny', 'any', 'bad', 'any'), R('allow', 'staff', 'any', 443)],
    tests: [['Lena opens a website', '10.20.5.22', W, 443, 1], ['WS-ACCT-07 calls the attacker', '10.20.5.17', '203.0.113.44', 443, 0], ['WS-HELP-01 calls the attacker', '10.20.5.31', '203.0.113.44', 443, 0]],
    note: 'Port 443 has to stay open for the web, so the port can\'t tell good from bad. Here the <b>address</b> can. For a better answer, a Layer 7 firewall looks inside.' },
];

// d: { title, end }
export function rulelab(el, d) {
  const done = id => store.get().labs['rules:' + id], max = 5;
  let cur = Math.max(0, TASKS.findIndex(t => !done(t.id))), rules = [], shown = false;
  el.innerHTML = `<div class="fig l41a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">fw01</span></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Tasks">${TASKS.map((t, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${t.t}</span></button>`).join('')}</div><div class="dstk kq-q">${TASKS.map((t, i) => `<div data-q="${i}"><p>${t.q}</p></div>`).join('')}</div></div>
<h4>Who is who</h4><dl class="l41a-m">${MAP.map(([n, a]) => `<div><dt>${n}</dt><dd>${a}</dd></div>`).join('')}</dl>
<h4>Rules, read from top to bottom</h4><div class="l41a-r"></div>
<h4>Test traffic</h4><div class="l41a-t" aria-live="polite"></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Change the rules, then check. The test traffic shows which rule decided.');
  const opts = (o, v) => Object.entries(o).map(([k, x]) => `<option value="${k}"${k === String(v) ? ' selected' : ''}>${esc(Array.isArray(x) ? x[0] : x)}</option>`).join('');
  const judge = t => { const n = rules.findIndex(r => hit(r, t)); return { n, open: n >= 0 && rules[n].a === 'allow' }; };
  const tests = () => TASKS[cur].tests.map(([l, s, dst, p, ok]) => { const t = { l, s, d: dst, p, ok: !!ok }; return { ...t, ...judge(t) }; });
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(TASKS[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((x, i) => { x.classList.toggle('on', i === cur); x.setAttribute('aria-hidden', i !== cur); });
    el.querySelector('.l41a-r').innerHTML = rules.map((r, i) => `<div class="${r.a}" data-n="${i}"><b>${(i + 1) * 10}</b>${[['a', 'Action', { allow: 'Allow', deny: 'Deny' }], ['s', 'From', NETS], ['d', 'To', NETS], ['p', 'TCP port', PORTS]].map(([k, l, o]) => `<label><span>${l}</span><select data-k="${k}" aria-label="${l} of rule ${(i + 1) * 10}">${opts(o, r[k])}</select></label>`).join('')}<span class="x"><button data-m="up" aria-label="Move rule ${(i + 1) * 10} up" ${i ? '' : 'disabled'}>↑</button><button data-m="down" aria-label="Move rule ${(i + 1) * 10} down" ${i < rules.length - 1 ? '' : 'disabled'}>↓</button><button data-m="del" data-grow="ok" aria-label="Delete rule ${(i + 1) * 10}">×</button></span></div>`).join('') +
      `<p><button class="btn sm" data-m="add" data-grow="ok" ${rules.length < max ? '' : 'disabled'}>Add a rule</button><span><b>Last rule, always there:</b> deny everything else</span></p>`;
    el.querySelector('.l41a-t').innerHTML = tests().map(t => `<div class="${shown ? (t.open === t.ok ? 'ok' : 'bad') : ''}"><b>${esc(t.l)}</b><code>${t.s} to ${t.d}:${t.p}</code><span>Should be <b>${t.ok ? 'allowed' : 'blocked'}</b></span><span>${shown ? `${t.open ? 'Allowed' : 'Blocked'}: ${t.n < 0 ? 'last rule' : `rule ${(t.n + 1) * 10}`}` : 'Not tested yet'}</span></div>`).join('');
    el.querySelectorAll('.l41a-r [data-k]').forEach(x => { x.onchange = () => { rules[+x.closest('[data-n]').dataset.n][x.dataset.k] = x.value; edit(); }; });
    el.querySelectorAll('.l41a-r [data-m]').forEach(b => { b.onclick = () => {
      const i = +(b.closest('[data-n]')?.dataset.n ?? -1), m = b.dataset.m;
      if (m === 'add') rules.push(R('allow', 'any', 'any', 'any')); else if (m === 'del') rules.splice(i, 1); else { const j = m === 'up' ? i - 1 : i + 1; [rules[i], rules[j]] = [rules[j], rules[i]]; }
      edit();
    }; });
  }
  const edit = () => { shown = false; draw(); idle(); };
  function why(t) {
    if (t.open && !t.ok) { const r = rules[t.n]; return r.s === 'any' && r.d === 'any' ? `Rule ${(t.n + 1) * 10} allows anything to go anywhere. Say exactly who may go where.` : rules.slice(t.n + 1).some(x => x.a === 'deny' && hit(x, t)) ? `Rule ${(t.n + 1) * 10} matches first, so the deny below it is never read. What does that say about their order?` : `Rule ${(t.n + 1) * 10} lets this pass. Is it too wide, or does it need a narrower rule above it?`; }
    return t.n < 0 ? 'No rule matches, so the last rule blocks it. Which rule is missing?' : `Rule ${(t.n + 1) * 10} blocks it. Does it have to block this much?`;
  }
  function go(i) { cur = i; rules = structuredClone(TASKS[i].rules); edit(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelector('[data-a=check]').onclick = () => {
    const t = TASKS[cur], res = tests(), bad = res.filter(x => x.open !== x.ok); shown = true;
    if (!bad.length && !done(t.id)) store.set(s => { s.labs['rules:' + t.id] = Date.now(); });
    draw();
    if (bad.length) return say('bad', `${res.length - bad.length} of ${res.length} right`, `<b>${esc(bad[0].l)}:</b> ${why(bad[0])}`);
    say('ok', 'Right', t.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { rules = structuredClone(TASKS[cur].want); shown = false; draw(); say('tip', 'One way to do it', 'Read the rules from the top, then check them.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
